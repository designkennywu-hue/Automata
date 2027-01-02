// Cloud Towers: the twelve linked towers lifted from the Capital's canyon (chunk/lift.mjs), standing in a low, dense city grown for them.
import ASSET from '../../chunk/library/towers.json' with { type: 'json' }; import { buildSquare as city } from './dense.js'; import { CX, CZ, LEVEL } from './flat.js';
import {towerReturns} from './tower-returns.js';
import {valleyJunctions} from './cloud-junctions.js';
import { transitHall, skyway } from './towers-galleries.js';
const pale = [.36, .352, .335], ink = [.045, .05, .055];
// The exported skyline used a common depth for lights and projecting fins.
// On stepped wings that left fittings hanging in front of bare air. Project
// each one back to a stone volume at its own height in the tower's frame.
// Do this once on the exported coordinates, before apartment cutouts.
export function mountCladding({bases,parts}){
  const fitted=parts.slice(),mounts=[],strips=[];
  for(const [cx,cz,a,width] of bases){
    const c=Math.cos(a),s=Math.sin(a),walls=[],panels=[];
    for(const [i,[mesh,x,y,z,rot,w,h,d,mat]] of parts.entries()){
      if(mesh!=='box'||rot!==a||Math.hypot(x-cx,z-cz)>width)continue;
      const u=(x-cx)*c-(z-cz)*s,v=(x-cx)*s+(z-cz)*c;
      const r={i,u,v,y,w,h,d,mat};
      if(mat==='stone')walls.push(r);
      else if(mat==='glow'||mat==='plain')panels.push(r);
    }
    for(const p of panels){
      const side=Math.sign(p.v),surface=Math.abs(p.v)-p.d/2;
      let face=-Infinity,host;
      for(const w of walls){
        if(Math.abs(p.u-w.u)>=(p.w+w.w)*.5-.05||p.y>=w.y+w.h-.05||w.y>=p.y+p.h-.05)continue;
        const back=w.v*side-w.d/2,front=w.v*side+w.d/2;
        if(back>=surface+p.d||front<=face)continue;
        face=front;host=w;
      }
      if(!host||face>=surface)continue;
      const shift=side*(face-surface-.105);
      const row=fitted[p.i]=parts[p.i].slice();
      row[1]+=s*shift;row[3]+=c*shift;
      // Recess the amber strip in a much darker steel fascia. Its back
      // overlaps the wall and the lip projects below the luminous face.
      if(p.mat==='glow'){
        const [,x,y,z]=row;
        fitted.push(['box',x-.162*side*s,y,z-.162*side*c,a,p.w,p.h,.827,'plain',...ink,.172]);
        row[1]+=.369*side*s;row[3]+=.369*side*c;
        row[2]+=.955;row[5]-=.631;row[6]=.794;row[7]=.328;
        // A full-height structural rib sometimes crosses the projected
        // fascia. Keep the lit ends back from the steel on both sides.
        let lit=[[p.u-row[5]/2,p.u+row[5]/2]];
        for(const f of panels){
          if(f.d!==2||f.mat!=='plain'||p.y>=f.y+f.h||p.y+p.h<=f.y||
            Math.abs(f.v-(p.v+shift+.369*side))>=1.164)continue;
          const a=f.u-f.w/2-.205,b=f.u+f.w/2+.205;
          lit=lit.flatMap(([l,r])=>[[l,Math.min(a,r)],[Math.max(b,l),r]]).filter(([l,r])=>r-l>.256);
        }
        const back=fitted.length-1,source=row.slice();
        for(const [n,[l,r]] of lit.entries()){
          const piece=n?source.slice():row,offset=(l+r)/2-p.u;
          piece[1]+=c*offset;piece[3]-=s*offset;piece[5]=r-l;
          if(n)fitted.push(piece);
          strips.push([n?fitted.length-1:p.i,back]);
        }
        mounts.push([back,host.i]);
      }else mounts.push([p.i,host.i]);
    }
  }
  return {parts:fitted,mounts,strips};
}
const cladding=mountCladding(ASSET);
export function cloudTowers(seed) {
  const B = ASSET.bases.map(([x, z, a, w, r]) => ({ x: CX + x, z: CZ + z, a, w, r, c: Math.cos(a), s: Math.sin(a) })), local = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return [dx * b.c - dz * b.s, dx * b.s + dz * b.c]; };
  const on = (b, x, z, m = 0) => { const [u, v] = local(b, x, z); return Math.abs(u) < b.w * .7 + m && Math.abs(v) < b.w * .615 + m; }, stats = { piers: 0, skipped: 0, raised: 0 }; let street;
  const world = city(seed, { junctions: valleyJunctions, w: 2250, d: 640, parks: 3, centres: [[CX, CZ + 9000]], block: (x, z, m) => B.some(b => on(b, x, z, m + 2)), extra: ({ K, D, T, places }) => {
    const { put } = K, { H, onStreet } = D, Y = LEVEL;
    // the street view stands on an open crossing and looks up at the tallest tower
    { const b = B[4], v = T.used.map(i => T.V[i]).filter(p => !H.near(p.x, p.z, 12) && !B.some(q => on(q, p.x, p.z, 30))).map(p => [Math.abs(Math.hypot(p.x - b.x, p.z - b.z) - 420), p]).sort((p, q) => p[0] - q[0])[0][1]; street = { x: v.x, y: Y + 9, z: v.z, dist: 0, yaw: Math.atan2(v.x - b.x, v.z - b.z) * 180 / Math.PI, pitch: -24, fov: 72, mood: 'day' }; }
    for (const [i, b] of B.entries()) {
      // the plinth clears any fast road or railway that runs beneath it
      let rise = b.r - 4; for (const l of H.lines) l.xz.forEach(([x, z], k) => { if (l.y && on(b, x, z, l.half + 4)) rise = Math.max(rise, l.y[k] - Y + 10); }); if (rise > b.r - 4) stats.raised++; b.top = rise + 4;
      const piers = [], f = (mesh, u, y, v, w, h, d, mat, col) => put(mesh, b.x + u * b.c + v * b.s, Y + y, b.z + v * b.c - u * b.s, w, h, d, mat, col, { rot: b.a }), n = Math.ceil(b.w / 15);
      for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) { const u = ((p + .5) / n - .5) * b.w * 1.26, v = ((q + .5) / n - .5) * b.w * 1.1; let done = false;
        for (const d of (p + q) % 3 ? [6, 3] : [12, 6, 3]) { const free = [-1, 0, 1].every(e => [-1, 0, 1].every(g => { const U = u + e * d / 2, V = v + g * d / 2, x = b.x + U * b.c + V * b.s, z = b.z + V * b.c - U * b.s; return !onStreet(x, z) && !H.near(x, z, 1.5); })); if (!free) continue; piers.push([u, v, d]); f('box', u, 0, v, d, rise, d, 'stone', pale); f('box', u, rise - 1.3, v, d + 1.6, 1.3, d + 1.6, 'raw', pale); if (d === 12) for (const e of [-1, 1]) { f('box', u, .6, v + 6 * e, 9, 5, .2, 'office', ink); f('box', u, 5.6, v + 6 * e, 10, .3, 1.8, 'ribs', pale); } done = true; break; }
        done ? stats.piers++ : stats.skipped++; }
      transitHall(K, b, i, Y, piers);
      f('box', 0, rise, 0, b.w * 1.38, 3, b.w * 1.21, 'raw', pale); f('box', 0, rise + 3, 0, b.w * 1.4, 1, b.w * 1.23, 'slots', ink); places.unshift(['Tower ' + (B.length - i), B[B.length - 1 - i].x, B[B.length - 1 - i].z]);
    }
    for (const [mesh, x, y0, z, rot, w, h0, d, mat, r, g, l, seed] of cladding.parts) { let y = y0, h = h0; const X = CX + x, Z = CZ + z, b = B.find(b => on(b, X, Z)); if (b && y < b.top) { h -= b.top - y; y = b.top; } if (h > 0) put(mesh, X, Y + y, Z, w, h, d, mat, [r, g, l], { rot, seed: seed ?? undefined }); }
    for (const [mesh,x,y,z,a,w,h,d,mat] of ASSET.parts) {
      if (mesh==='box' && mat==='stone' && w===24 && h===26 && d>210)
        skyway(K,CX+x,Y+y,CZ+z,a,d);
    }
    towerReturns(put,ASSET.parts,CX,Y,CZ);
  } });
  const day = 'day', dawn = 'dawn'; world.stats = stats;
  world.shots = { poster: { x: -250, y: 330, z: 6800, dist: 3300, yaw: 205, pitch: 17, fov: 44, mood: dawn }, street, bridges: { x: -650, y: 520, z: 6800, dist: 1250, yaw: 150, pitch: 8, fov: 48, mood: day }, evening: { x: 100, y: 260, z: 6800, dist: 2500, yaw: 128, pitch: 9, fov: 40, mood: dawn }, above: { x: 0, y: 20, z: 6800, dist: 5200, yaw: 180, pitch: 74, fov: 44, mood: day } };
  const b = B[4];
  world.shots.gallery = { x: b.x + 19, y: LEVEL + 117, z: b.z + .4 * b.w + 39, dist: 0, yaw: 17, pitch: 5, fov: 58, mood: 'dawn' };
  return world;
}
