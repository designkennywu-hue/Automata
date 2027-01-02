// Monument stores kilometres of paving and banks in coordinates relative
// to a single origin. An origin-centred radius would include both shores
// even for patches several kilometres away. These are the unanimated
// surface flags emitted by monument-river, monument-stream and the lanes.
const riverSheet = /^(?:rvlong\d+|stsheet\d+|lanepad2?|lanebed)$/;
const oldTownPlanting = /^ring(?:vine|hedge|(?:cherry|lime)[01](?:wood|leaf))$/;
const fixedSurfaces = new Set([16, 17, 19, 28, 29, 81]);
function sheetSpan(d, data, mesh, vertices, indices) {
  const j = d.first * 12;
  if (!mesh?.count || data[j+3] !== 0 || data[j+4] !== 1 || data[j+5] !== 1 ||
      data[j+6] !== 1 || !fixedSurfaces.has(data[j+7])) return d;
  let x0=Infinity, y0=Infinity, z0=Infinity, x1=-Infinity, y1=-Infinity, z1=-Infinity;
  for (let i=mesh.first, end=i+mesh.count; i<end; i++) {
    const v=6*indices[i], x=vertices[v], y=vertices[v+1], z=vertices[v+2];
    x0=Math.min(x0,x); y0=Math.min(y0,y); z0=Math.min(z0,z);
    x1=Math.max(x1,x); y1=Math.max(y1,y); z1=Math.max(z1,z);
  }
  const x=data[j]+(x0+x1)*.5, y=data[j+1]+(y0+y1)*.5, z=data[j+2]+(z0+z1)*.5;
  const rx=(x1-x0)*.5+.24, ry=(y1-y0)*.5+.24, rz=(z1-z0)*.5+.24;
  const r=Math.hypot(rx,ry,rz);
  if (!Number.isFinite(r+x+y+z)) return d;
  // A single eye span uses the room pass's existing rejection path. Keep
  // d.r unset so both shadow cascades and indirect light stay unchanged.
  const first=d.first, end=first+1;
  const part={first,end,x,y,z,rx,ry,rz,r,sheet:true};
  return {...d,room:{parts:[part],first,end}};
}

// Partition static instance runs without ever permuting the instance buffer.
// The same indices are held by collision, the street editor and moving props.
// Bounds include both levels of detail and all close tree/car silhouettes.
export function drawRanges(world, meshes, vertices, indices, close = false) {
  const D = world.data, result = [], shapes = new Map();
  // Test active draws, not the shared mesh registry of previously loaded worlds.
  const monument = close && world.draws.some(d => d.mesh === 'rvlong0');
  const skyline = close && world.level80 && world.skylineVisibility;
  function shape(name) {
    if (shapes.has(name)) return shapes.get(name);
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    const variants = [name, name + '~'];
    if (close) variants.push(name + 'Close', name + 'Close0', name + 'Close1', name + 'Close2', name + 'Middle', name + 'Middle0', name + 'Middle1', name + 'Middle2');
    if (close && (name==='leaf'||name==='pine')) variants.push(name+'Far0');
    if (close && /^(parkBush|fbush|gbush|shrub[01]|ringbush)$/.test(name)) variants.push('bushClose0','bushMiddle0','bushFar0');
    for (const key of variants) {
      const m = meshes[key];
      if (!m) continue;
      for (let i = m.first; i < m.first + m.count; i++) {
        const v = 6 * indices[i], x = vertices[v], y = vertices[v + 1], z = vertices[v + 2];
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); z0 = Math.min(z0, z);
        x1 = Math.max(x1, x); y1 = Math.max(y1, y); z1 = Math.max(z1, z);
      }
    }
    const m = x0 === Infinity ? null : { x: Math.max(-x0,x1), z: Math.max(-z0,z1), bottom: y0, top: y1 };
    shapes.set(name, m);
    return m;
  }
  for (const d of world.draws) {
    if (monument && !d.r && d.count===1 && !d.fixed && !d.mover && d.live===undefined &&
        !d.near && !d.room && riverSheet.test(d.mesh)) {
      result.push(sheetSpan(d,D,meshes[d.mesh],vertices,indices));
      continue;
    }
    // Some batches carry live counts, authored tile bounds, or trajectories
    // in the transform slots. Keep those objects intact and updateable.
    if (!d.r || !d.count || d.fixed || d.mover || d.live !== undefined || d.mesh.startsWith('drone')) {
      result.push(d); continue;
    }
    const m = shape(d.mesh);
    if (!m) { result.push(d); continue; }
    const tree = d.mesh === 'leaf' || d.mesh === 'pine', car = d.mesh === 'car';
    const fine = d.near && d.near <= 260;
    const radialError=d.tenant && meshes[d.mesh]?.radialError;
    let diameter=0;
    // Most blocks are already coherent in plot order. Only break a run
    // where the next plot would make a close mesh visible a street away.
    const span = tree ? (close ? 69 : 235) : car && close ? 96 : fine ? 96 :
      d.elevation || d.near && d.near <= 550 ? 162 : Infinity;
    const minimum = tree || car ? 8 : fine || d.elevation ? 20 : 64;
    let first = d.first, x0, y0, z0, x1, y1, z1;
    // The near room meshes are already batched by material range. Keep the
    // original range for distance, LOD and shadows, but record small runs
    // of neighbouring props for the eye pass. Costly curved pieces warrant
    // finer runs than simple boxes. Skip moving and transformed instances.
    const shadow = close && d.splitShadow;
    // Mill Road: the long orchard and vineyard runs can span both sides
    // of the camera. Trim the ends for the eye only. Keep two rows of
    // vines together, shorter hedge runs, and one bound per costly tree.
    // Parent batches still control distance, silhouette LOD and shadows.
    const garden = close && !shadow && !d.room && !d.tenant && oldTownPlanting.test(d.mesh);
    // Cloud Towers groups hundreds of facade and structure instances in
    // a city tile. Trim only the ends visible to the eye, retaining all
    // original boundaries for shadows, distance tests and profile LOD.
    const tower = skyline && !shadow && !d.room && !d.tenant && (d.mesh === 'box' || d.mesh === 'cyl');
    const step = shadow ? (d.mesh === 'box' ? 12 : meshes[d.mesh].count > 480 ? 1 : 4) :
      tower ? (d.mesh === 'cyl' ? 16 : 64) :
      garden ? (d.mesh === 'ringvine' ? 20 : d.mesh === 'ringhedge' ? 3 : 1) :
      close && d.tenant && fine && /^(box$|cyl$|in[A-Z])/.test(d.mesh) ?
      (d.mesh === 'box' ? 14 : d.mesh === 'cyl' ? 4 : meshes[d.mesh].count > 480 ? 2 : 6) : 0;
    let parts = step && d.count >= step*2 ? [] : null;
    let at = first, ax, ay, az, bx, by, bz;
    function part(end) {
      if (!parts || end === at) return;
      const x = (ax+bx)*.5, y = (ay+by)*.5, z = (az+bz)*.5;
      // Extra angular slack for projection jitter at the furthest cutoff.
      // Plants use the same clip-space jitter allowance as distant sheets,
      // plus wind slack beyond the base instance bounds for breeze() tips.
      const pad = garden ? .43 : tower ? .24 : shadow ? .04 : .04 + d.near*.002;
      const rx = bx-x+pad, ry = by-y+pad, rz = bz-z+pad;
      const bounds = {first:at, end, x,y,z, rx,ry,rz, r:Math.sqrt(rx*rx+ry*ry+rz*rz)};
      if (garden || tower) bounds.sheet = true;
      parts.push(bounds);
      at = end;
    }
    function flush(end) {
      const rx = (x1 - x0) * .5, ry = (y1 - y0) * .5, rz = (z1 - z0) * .5;
      const batch = { ...d, first, count: end - first, x: x0 + rx, y: y0 + ry, z: z0 + rz,
        rx, ry, rz, r: Math.sqrt(rx * rx + ry * ry + rz * rz), eye2: 0, nearest2: 0, far: false };
      if (tower && !d.near && !d.hiddenFrom) batch.skylineHidden = skyline;
      // A single cutoff for each contiguous run. With reach >= .36/tan(fov/2),
      // this budgets under one pixel of radial change on axis at 1440p.
      // Compare to the nearest point of the padded bounds, not the centre.
      if(radialError){
        batch.profileDistance=Math.max(17,2100*diameter*radialError);
        diameter=0;
      }
      if (parts) {
        part(end);
        if (parts.length > 1) batch[shadow ? 'casters' : 'room'] = {parts, first, end};
        if (end < d.first+d.count) parts = [];
      }
      result.push(batch);
      first = end;
    }
    for (let i = first, end = d.first + d.count; i < end; i++) {
      const j = i * 12, x = D[j], y = D[j + 1], z = D[j + 2], a = D[j + 3];
      const w = D[j + 4], h = D[j + 5], l = D[j + 6], flags = D[j + 7] | 0;
      const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
      const wx = Math.abs(w) * m.x, wz = Math.abs(l) * m.z;
      // Allow for the slight hand-built size jitter and shader movement.
      const pad = tree || car ? 1.3 : .24;
      let rx = c * wx + s * wz + pad, rz = s * wx + c * wz + pad;
      let lo = Math.min(h * m.bottom, h * m.top) - pad, hi = Math.max(h * m.bottom, h * m.top) + pad;
      if (flags & 1024) {
        rx = rz = hi = Math.hypot(wx, wz, Math.max(-lo, hi)) + 1;
        lo = -hi;
      } else if ((flags & 15) === 10) {
        rx += 9; rz += 9; lo -= 30;
      } else if ((flags & 15) === 8) {
        rx += Math.abs(w) * .13; rz += Math.abs(w) * .13;
      }
      if (i - first >= minimum && (x + rx - x0 > span || x1 - x + rx > span ||
          z + rz - z0 > span || z1 - z + rz > span)) flush(i);
      if(radialError)diameter=Math.max(diameter,Math.abs(w),Math.abs(l));
      if (parts) {
        const material = flags & 15;
        if ((flags & (32|256|1024)) || material===6 || material===8 || material===10 || material===14) {
          parts = null;
        } else {
          if (i === at) {
            ax=x-rx; ay=y+lo; az=z-rz; bx=x+rx; by=y+hi; bz=z+rz;
          } else {
            ax=Math.min(ax,x-rx); ay=Math.min(ay,y+lo); az=Math.min(az,z-rz);
            bx=Math.max(bx,x+rx); by=Math.max(by,y+hi); bz=Math.max(bz,z+rz);
          }
          if (i+1-at === step) part(i+1);
        }
      }
      if (i === first) {
        x0 = x - rx; y0 = y + lo; z0 = z - rz; x1 = x + rx; y1 = y + hi; z1 = z + rz;
      } else {
        x0 = Math.min(x0, x - rx); y0 = Math.min(y0, y + lo); z0 = Math.min(z0, z - rz);
        x1 = Math.max(x1, x + rx); y1 = Math.max(y1, y + hi); z1 = Math.max(z1, z + rz);
      }
    }
    flush(d.first + d.count);
  }
  return result;
}

// Orthographic near shadow, tested against the exact snapped Float32
// matrix used by the vertex pass. Orthographic w is always one. The extra
// 0.0007 in clip coordinates covers one 3072-pixel texel and float error.
// Never use camera visibility for a caster behind the observer.
export function inShadowMap(m,d) {
  const x=m[0]*d.x+m[4]*d.y+m[8]*d.z+m[12];
  const rx=Math.abs(m[0])*d.rx+Math.abs(m[4])*d.ry+Math.abs(m[8])*d.rz;
  if(Math.abs(x)>1.0007+rx)return false;
  const y=m[1]*d.x+m[5]*d.y+m[9]*d.z+m[13];
  const ry=Math.abs(m[1])*d.rx+Math.abs(m[5])*d.ry+Math.abs(m[9])*d.rz;
  return !(Math.abs(y)>1.0007+ry);
}

// Preserve a single contiguous span, even if a middle group is offscreen.
// Recompute both ends from scratch for every view, including fast flybys.
export function visibleRoomSpan(room, visible) {
  const parts = room.parts;
  let i = 0, j = parts.length-1;
  while (i <= j && !visible(parts[i])) i++;
  if (i > j) return false;
  while (j > i && !visible(parts[j])) j--;
  room.first = parts[i].first;
  room.end = parts[j].end;
  return true;
}

// The previous cutoff measured to a fraction of a bounding sphere. That can
// hide the near end of a long row while a drone is still beside its doorway.
export function markRanges(draws, x, y, z, reach) {
  for (const d of draws) if (d.near) {
    const dx = Math.abs(d.x - x), dy = Math.abs(d.y - y), dz = Math.abs(d.z - z);
    d.eye2 = dx * dx + dy * dy + dz * dz;
    const local = d.y < -100 && d.z > 150 && d.z < 5600 && !d.fixed && !d.tenant;
    const n = d.near;
    const range = local ? (n === 520 ? 240 : n === 950 ? 440 : n === 2000 ? 980 : n === 4200 ? 2200 : n) : n;
    const limit = range * reach;
    if (d.rx === undefined) {
      d.far = d.eye2 > (limit + d.r) ** 2;
    } else {
      const a = Math.max(0, dx - d.rx), b = Math.max(0, dy - d.ry), c = Math.max(0, dz - d.rz);
      d.nearest2 = a * a + b * b + c * c;
      d.far = d.nearest2 > limit * limit;
    }
    // Opaque room dividers affect only the eye. Keep shadow casters.
    if(d.hiddenFrom)d.eyeHidden=!d.far&&d.hiddenFrom(d,x,y,z);
  } else if (d.skylineHidden) d.eyeHidden = d.skylineHidden(d,x,y,z);
}

export function cameraTest(vp, slopeX, slopeY) {
  // Precompute the absolute support vectors once for all the boxes. Choose
  // the outside plane by the sign of the projected centre. Terrain tiles
  // and authored spheres retain the sphere test.
  const plane = (j,s) => [Math.abs(vp[3] - s * vp[j]), Math.abs(vp[7] - s * vp[j+4]), Math.abs(vp[11] - s * vp[j+8])];
  const l = plane(0,-1), r = plane(0,1), b = plane(1,-1), t = plane(1,1);
  return d => {
    if (d.far || d.eyeHidden) return false;
    let w = vp[3]*d.x + vp[7]*d.y + vp[11]*d.z + vp[15];
    if (w < -d.r) return false;
    // Distant sheets need an angular margin. At the renderer's minimum
    // 64-pixel dimension a half-pixel jitter is at most 1/64 of clip w.
    if (d.sheet) w += (w+d.r)/64;
    const x = vp[0]*d.x + vp[4]*d.y + vp[8]*d.z + vp[12];
    if (Math.abs(x) > w + d.r * slopeX) return false;
    const y = vp[1]*d.x + vp[5]*d.y + vp[9]*d.z + vp[13];
    if (Math.abs(y) > w + d.r * slopeY) return false;
    if (d.rx === undefined) return true;
    const u = x > 0 ? r : l, v = y > 0 ? t : b;
    return Math.abs(x) <= w + u[0]*d.rx + u[1]*d.ry + u[2]*d.rz &&
           Math.abs(y) <= w + v[0]*d.rx + v[1]*d.ry + v[2]*d.rz;
  };
}
