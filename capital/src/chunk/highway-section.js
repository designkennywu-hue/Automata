// A swept section for the dense city's elevated roads. Offsets are measured
// across the road, heights relative to asphalt. Keep the lowest flange at the
// original clearance plane so the route solver and pier positions still work.
export function viaductSection(L, deep, P, face, frame, feet) {
  const h = L.half, way = L.kind === 'way', slab = way ? .52 : .42;
  const count = way ? 4 : L.kind === 'ramp' ? 1 : 2;
  const spacing = 2 * h / count;
  const centres = Array.from({ length: count }, (_, k) => (k + .5) * spacing - h);
  // The section runs left to right as seen looking along increasing station.
  // A rise in the profile produces an outward normal to the right.
  const section = [[-h, -slab]];
  for (const z of centres) {
    const a = spacing * .275, b = spacing * .21;
    section.push([z-a, -slab], [z-b, -deep], [z+b, -deep, 'steel'], [z+a, -slab]);
  }
  section.push([h, -slab]);
  const fixed = { seed: .43 }, near = { seed: .31, near: 260 };
  const grey = [.225, .232, .22], dark = [.052, .057, .06], zinc = [.39,.38,.34];
  function soffit(i, j) {
    for (let k = 1; k < section.length; k++) {
      const [a, y] = section[k-1], [b, v, mat = 'deck'] = section[k];
      face(mat, P(i,a,y), P(j,a,y), P(j,b,v), P(i,b,v));
    }
    if (!way) return;
    // Recessed transverse diaphragms follow the local tangent at each joint.
    const [x, z] = L.xz[i], f = frame(x,z,Math.atan2(-L.t[i][1], L.t[i][0]));
    f('box',0,L.y[i]-1.47,0,.22,1.01,1.69*h,'plain',grey,near);
    f('box',0,L.y[i]-1.48,0,.39,.09,1.69*h,'plain',zinc,near);
    // Drainage channels suspended below the outer cantilevers.
    for (const side of [-1,1]) {
      const c = side*(h-.72), a = c-.12, b = c+.12;
      const channel = [[a,-slab],[a,-.77],[b,-.77],[b,-slab]];
      for (let k=1; k<channel.length; k++) {
        const u = channel[k-1], v = channel[k];
        face('steel',P(i,...u),P(j,...u),P(j,...v),P(i,...v));
      }
      f('box',0,L.y[i]-.82,c,.14,.34,.32,'plain',dark,near);
    }
  }
  // The cap transfers load from four individual bearing pads to the two shafts.
  // Explicit seeds on new pieces preserve the city's downstream random stream.
  function support(f, y, base, raw, shafts=[-h*.32,h*.32]) {
    const seat = y-deep;
    for(const z of shafts){
      const side=z<0?-1:1;
      feet.add(...f.at(0,z),2.17);
      f('box',0,base-3,z,2.3,seat-base+1.7,3.38,'raw',raw);
      f('splay',0,seat-2.42,z,2.55,1.01,5.44,'raw',raw,fixed);
      if (seat-base > 5.2) {
        f('box',0,base-.1,z,2.43,1.58,3.51,'raw',grey,fixed);
        f('box',0,base+1.43,z,2.46,.12,3.54,'plain',dark,near);
        // Reflective safety bands and an exposed downpipe on the traffic face.
        f('box',0,base+1.06,z,2.45,.14,3.53,'plain',[.72,.34,.044],near);
        // The collector passes around the cap to reach the edge channel.
        const pipe=z+side*1.79, edge=side*(h-.72), bend=seat-.91;
        f('box',-.79,base-.08,pipe,.17,bend-base+.16,.17,'plain',zinc,near);
        f('box',-1.11,bend-.08,pipe,.78,.17,.17,'plain',zinc,near);
        f('box',-1.43,bend-.08,(pipe+edge)/2,.17,.17,Math.abs(edge-pipe)+.15,'plain',zinc,near);
        f('box',-1.43,bend,edge,.17,y-bend-.6,.17,'plain',zinc,near);
        for (const b of [base+1.64,seat-2.56]) f('box',-.79,b,pipe,.24,.09,.27,'plain',dark,near);
      }
    }
    f('box',0,seat-1.5,0,2.7,1.19,h*1.8,'raw',raw);
    for (const z of centres) {
      f('box',0,seat-.34,z,1.82,.16,2.24,'stone',grey,fixed);
      f('box',0,seat-.19,z,1.43,.29,1.84,'plain',dark,fixed);
    }
  }
  function joint(i,q) {
    if (!way || i%8!==3) return;
    const f=frame(...L.xz[i],Math.atan2(-L.t[i][1],L.t[i][0]));
    f('box',0,L.y[i]-slab,q*(h-.012),.092,1.57,.092,'plain',dark,near);
    f('box',0,L.y[i]+1.03,q*(h-.115),.16,.045,.31,'plain',grey,near);
  }
  return { slab, soffit, support, joint };
}

// Query the nearby deck segments, including their grades. A short-radius test
// at the centre of each arm covers both the mast and the fixture over the lane.
export function overhead(H, L, [x,y,z], radius, preferred) {
  let cap=preferred;
  for (const [O,j] of H.around(x,z)) {
    if (O===L || !O.xz[j+1]) continue;
    const [u,v]=O.xz[j], dx=O.xz[j+1][0]-u, dz=O.xz[j+1][1]-v;
    const t=Math.max(0, Math.min(1, ((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
    if (Math.hypot(x-u-t*dx,z-v-t*dz) > O.half+radius+.24) continue;
    const rise=O.y[j]+t*(O.y[j+1]-O.y[j])-y;
    // Ignore neighbouring sections of the same interchange at the merge.
    if (rise>3.8) cap=Math.min(cap, rise-(O.kind==='way'?1.9:1.45)-.18-radius*.09);
  }
  return cap;
}

// A sparse index of footings. The furnishing pass still rolls its item, paint
// and seed for each bay, then omits the entire item if a support occupies it.
export function pierFootprints() {
  const cells = new Map(), stride = 16;
  const key=(x,z)=>Math.floor(x/stride)*10007+Math.floor(z/stride);
  function add(x,z,r) {
    const k=key(x,z);
    if (!cells.has(k)) cells.set(k,[]);
    cells.get(k).push([x,z,r]);
  }
  function occupied(x,z,r) {
    for (let i=-1; i<=1; i++) for (let j=-1; j<=1; j++) {
      const cell=cells.get(key(x+stride*i,z+stride*j));
      if (cell?.some(([a,b,s])=>(a-x)**2+(b-z)**2 < (s+r)**2)) return true;
    }
    return false;
  }
  return { add, occupied };
}
