// Things a drone can knock about, each with the stiffness of what it is made of.
// People are dense, soft pulp: heavy for their size, they hardly bounce, and they keep the shape of what hit them, pressed in where struck and folded around it.
// Parked cars are hollow corrugated board: light, they fly, and crumple where a wall gives way.
// Trees and street poles stay rooted. A trunk is a stiff wooden beam fixed in the ground: a blow moves it a few centimetres and it trembles at its own low note, unless the blow is enough to snap it.
// A steel pole rings a little longer, and a hard blow bends it at the foot for good.
// Only what a drone touches is moved, and only a few things at a time, so the rest of the city costs nothing.
import { CRAWL_SIZE } from '../../drone/src/world.js';
import { stepProps, yawed, turn } from '../../drone/src/props.js'; import { MESH, VERT, INDEX } from './meshes.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// what each thing is made of
export const PULP = { density: 750 /* kg/m³, moulded pulp is 600 to 1200 */, fill: .15 /* of its box that is body */, back: .05, yield: 45e3 /* Pa before it gives */, most: .55 /* of its thickness that can be pressed in */ };
export const BOARD = { kg: .55 /* per m², single-wall C-flute */, crush: 600 /* N per metre of wall */, back: .3, most: .62, tear: 9 /* J per kg before it rips */ };
export const AIR = { rho: 1.2, cd: 1.2 };
export const WOOD = { E: 9e9 /* Pa, green wood */, rupture: 50e6 /* Pa */, density: 900, damping: .05 /* measured under 0.05 */, leaves: .55 /* a crown's weight lowers the note */, drag: .04 /* the crown catching the air */ };
export const STEEL = { E: 200e9, yield: 250e6, density: 7850, wall: .006, damping: .02 };
// the drone gives too: a crash is a pulse of about a tenth of a second, so a body of mass M is a spring of about M·(2π·6 Hz)² in front of what it hits
const BUMPER = (TAU * 6) ** 2;
// what the drones weigh, so a light one dents a person and a heavy one throws them
export const MASS = { scout: 1.5, crawl: 12, prowl: 30, rover: 220, dash: 350, car: 1400, strike: 450, valkyrie: 2600, vacuum: 4, delivery: 90, palm: .3, taxi: 1500 };
const PEOPLE = /^(ring(coat|legs|head|hair|skirt|hat)|person|arms_soldier_[a-z]+|cx(rider|helmet))$/, CARS = /^(car|coach|van[ABC]|haul[ABC]|arms_(truck|tank|loader)_[a-z]+)$/;
const TREES = /^(leaf|pine|oak|oakwood|palm(trunk|crown|dead)|ringlime|ringcherry|monpark(slim)?(wood|leaf)|gd(wood|round)(leaf|stem|wood))/, POLES = /(pole|lamp|mast|post|bollard|hydrant)/, TRUNK = { leaf: .036, pine: .041 };
const CAP = 32, CELL = 8, REACH = { scout: .5, crawl: .4 * CRAWL_SIZE, prowl: .33, rover: 1.1, dash: 1.1, car: 1.4, strike: 1.3, valkyrie: 4, vacuum: .33, delivery: .36, palm: .15, taxi: 1.4 };
const bounds = new Map(), box = name => { let b = bounds.get(name); if (b) return b; const m = MESH[name], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = m.first; i < m.first + m.count; i++) { const o = INDEX[i] * 6; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], VERT[o + k]); hi[k] = Math.max(hi[k], VERT[o + k]); } } bounds.set(name, b = { lo, hi }); return b; };
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const axisAngle = (ax, a) => { const l = Math.hypot(...ax); if (l < 1e-9 || !a) return [0, 0, 0, 1]; const s = Math.sin(a / 2) / l; return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(a / 2)]; };
const unturn = (q, v) => turn([-q[0], -q[1], -q[2], q[3]], v);
// the engine reads a turned thing's yaw, pitch and roll from one number, 256 steps each (flag 1024)
const step256 = a => ((Math.round(a / TAU * 256) % 256) + 256) % 256;
// a small lean is kept sixteen times finer, centred on upright, so a stiff trunk's tremble is smooth (flag 2048, up to about 11 degrees)
const FINE = TAU / 256 / 16, fineStep = a => clamp(Math.round(a / FINE) + 128, 0, 255);
const angles = ([x, y, z, w]) => [Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)), Math.asin(clamp(-2 * (y * z - w * x), -1, 1)), Math.atan2(2 * (x * y + w * z), 1 - 2 * (x * x + z * z))];
const pack = q => { const [yaw, pitch, roll] = angles(q); return step256(yaw) + 256 * step256(pitch) + 65536 * step256(roll); };
const small = q => { const [, pitch, roll] = angles(q); return Math.max(Math.abs(pitch), Math.abs(roll)) < FINE * 126; };
const packFine = q => { const [yaw, pitch, roll] = angles(q); return step256(yaw) + 256 * fineStep(pitch) + 65536 * fineStep(roll); };
// writes a turned row: fine when it leans only a little, coarse otherwise
const orient = (r, q, flags) => { const fine = small(q); r[3] = fine ? packFine(q) : pack(q); r[7] = (flags & ~2048) | 1024 | (fine ? 2048 : 0); };
const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s]; };

export function cardboard(E, W, world) {
  const D = world.data, grid = new Map(), cards = [], sway = []; let ready = false, was = null, wasV = [0, 0, 0], clock = 0;
  // every person, parked car, tree and pole, gathered with the pieces it is drawn from
  function index() { ready = true; const groups = new Map();
    for (const d of world.draws) { if (d.mover || !d.count || !MESH[d.mesh]) continue; const cls = PEOPLE.test(d.mesh) ? 'person' : CARS.test(d.mesh) ? 'car' : TREES.test(d.mesh) ? 'tree' : POLES.test(d.mesh) || d.mesh === 'cyl' ? 'pole' : null; if (!cls) continue;
      for (let i = d.first; i < d.first + d.count; i++) { const o = i * 12; if (cls === 'pole' && !(D[o + 5] > 2.5 && D[o + 5] < 14 && Math.max(D[o + 4], D[o + 6]) < .7)) continue; /* a street pole, not a column */ const k = cls + Math.round(D[o] * 5) + ',' + Math.round(D[o + 2] * 5); let g = groups.get(k); if (!g) groups.set(k, g = { cls, ids: [], mesh: [] }); g.ids.push(i); g.mesh.push(d.mesh); } }
    for (const g of groups.values()) { const i0 = g.ids[0] * 12, x = D[i0], z = D[i0 + 2], yaw = D[i0 + 3]; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      g.part = g.ids.map((id, j) => { const o = id * 12, b = box(g.mesh[j]), s = [D[o + 4], D[o + 5], D[o + 6]], off = rotY([D[o] - x, 0, D[o + 2] - z], -yaw), a = [0, 0, 0], c = [0, 0, 0]; for (let k = 0; k < 3; k++) { const e = k === 1 ? D[o + 1] : off[k], u = b.lo[k] * s[k] + e, v = b.hi[k] * s[k] + e; a[k] = Math.min(u, v); c[k] = Math.max(u, v); lo[k] = Math.min(lo[k], a[k]); hi[k] = Math.max(hi[k], c[k]); } return { lo: a, hi: c }; });
      Object.assign(g, { x, z, yaw, lo, hi, half: [0, 1, 2].map(k => Math.max(.05, (hi[k] - lo[k]) / 2)) });
      // trunk thickness: the tree models with a known trunk say it, the others go by crown width (a trunk is roughly a fifteenth of its crown); a pole is its own width
      if (g.cls === 'tree') g.d = TRUNK[g.mesh[0]] ? 2 * TRUNK[g.mesh[0]] * D[i0 + 4] : clamp(.14 * Math.max(g.half[0], g.half[2]), .08, 1.2); if (g.cls === 'pole') g.d = clamp(Math.min(g.hi[0] - g.lo[0], g.hi[2] - g.lo[2]), .06, .45);
      const key = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); (grid.get(key) || grid.set(key, []).get(key)).push(g); } }
  // how far a point is outside a group's box
  const gap = (g, p) => { const q = rotY([p[0] - g.x, 0, p[2] - g.z], -g.yaw); let s = 0; for (const [k, v] of [[0, q[0]], [1, p[1]], [2, q[2]]]) { const e = Math.max(g.lo[k] - v, v - g.hi[k], 0); s += e * e; } return Math.sqrt(s); };
  const near = (p, r) => { const out = [], n = Math.ceil((r + 6) / CELL), cx = Math.floor(p[0] / CELL), cz = Math.floor(p[2] / CELL); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const g of grid.get(cx + i + ',' + (cz + j)) || []) out.push(g); return out; };
  const draw = id => E.drawOf?.(id);

  // ---- loose bodies: soft pulp people and hollow board cars
  function loosen(g) { if (cards.length >= CAP) { const k = cards.findIndex(o => o.rest > .4 && !o.held); if (k < 0) return null; cards.splice(k, 1); }
    for (const id of g.ids) W.raw.drop?.(id);
    const h = g.half, soft = g.cls === 'person', m = soft ? 8 * h[0] * h[1] * h[2] * PULP.fill * PULP.density : 8 * (h[0] * h[1] + h[1] * h[2] + h[0] * h[2]) * BOARD.kg, mid = [(g.lo[0] + g.hi[0]) / 2, (g.lo[1] + g.hi[1]) / 2, (g.lo[2] + g.hi[2]) / 2], c = rotY([mid[0], 0, mid[2]], g.yaw);
    const o = { card: true, kind: 'card', soft, g, size: [...h], full: h, dent: [0, 0, 0], m, r: (h[0] + h[1] + h[2]) / 3, I: m * (h[0] ** 2 + h[1] ** 2 + h[2] ** 2) * .4, p: [g.x + c[0], mid[1], g.z + c[2]], v: [0, 0, 0], w: [0, 0, 0], q: yawed(g.yaw), held: false, rest: 0, hit: 0, seed: Math.random() * 9, base: g.ids.map(id => D.slice(id * 12, id * 12 + 12)), draws: g.ids.map(draw) };
    o.parts = g.ids.map((id, j) => { const r = id * 12, off = rotY([D[r] - o.p[0], D[r + 1] - o.p[1], D[r + 2] - o.p[2]], -g.yaw), P = g.part[j]; return { off, yaw: D[r + 3] - g.yaw, lo: P.lo[1] - mid[1], hi: P.hi[1] - mid[1], dent: [0, 0, 0], shift: [0, 0, 0] }; });
    g.loose = o; cards.push(o); return o; }
  // a blow from something of mass M moving at v, landing at height y: the momentum is shared, and what energy is left over goes into the material
  function blow(o, v, M, y, events) { const rel = [v[0] - o.v[0], v[1] - o.v[1], v[2] - o.v[2]], s = Math.hypot(...rel); if (s < .25) return; const n = rel.map(e => e / s), e = o.soft ? PULP.back : BOARD.back, mu = M * o.m / (M + o.m);
    const J = (1 + e) * mu * s; o.v = o.v.map((x, i) => x + n[i] * J / o.m); o.v[1] += J / o.m * (o.soft ? .06 : .2);
    // struck high it topples over the blow, struck low its feet go out from under it
    const arm = y - o.p[1]; o.w = o.w.map((x, i) => x + [arm * n[2], 0, -arm * n[0]][i] * J / o.I + (Math.random() - .5) * s * (o.soft ? .1 : .5)); o.rest = 0;
    press(o, n, y, .5 * mu * s * s * (1 - e * e), Math.max(.2, M ** (1 / 3) * .25), events); }
  // energy into shape. Pulp gives at its yield stress over the area that met it; board gives as its walls buckle
  function press(o, n, y, U, contact, events) { if (U < 1) return; const ln = unturn(o.q, n), hy = unturn(o.q, [0, y - o.p[1], 0])[1], h = o.full;
    if (!o.soft) { const L = ln.map(Math.abs), a = L.indexOf(Math.max(...L)), deep = U / (BOARD.crush * 4 * (h[(a + 1) % 3] + h[(a + 2) % 3])); for (const pt of o.parts) pt.dent[a] = Math.min(BOARD.most, pt.dent[a] + deep / (2 * h[a])); }
    else { // the part the blow lands on takes most of it and the parts beside it less; everything above is pushed over with it, so the body folds there
      const A = Math.min(contact * contact, 4 * h[0] * h[1]), deep = U / (PULP.yield * A);
      for (const pt of o.parts) { const far = Math.max(0, pt.lo - hy, hy - pt.hi), k = Math.exp(-far / .25); for (let a = 0; a < 3; a++) { const t = Math.abs(ln[a]); if (t > .05) pt.dent[a] = Math.min(PULP.most, pt.dent[a] + deep * k * t / (2 * h[a])); }
        const fold = deep * k * 1.5 * (pt.lo > hy - .1 ? 1 : .3); for (let a = 0; a < 3; a++) pt.shift[a] = clamp(pt.shift[a] + ln[a] * fold * (a === 1 ? .4 : 1), -h[a] * .6, h[a] * .6); } }
    for (let a = 0; a < 3; a++) o.dent[a] = o.parts.reduce((s, pt) => s + pt.dent[a], 0) / o.parts.length; o.size = h.map((x, a) => x * (1 - o.dent[a])); o.r = (o.size[0] + o.size[1] + o.size[2]) / 3; o.bent = true;
    events.push({ k: o.soft ? 'squish' : 'thud', p: o.p, e: U }); if (!o.soft && U > BOARD.tear * 25 * o.m && !o.torn) { o.torn = true; events.push({ k: 'tear', p: o.p, e: U }); } }
  function air(o, dt, t) { if (o.held) return; const s = Math.hypot(...o.v); if (s < .05) return; const h = o.size, A = 4 * (h[0] * h[1] + h[1] * h[2] + h[0] * h[2]) / 3, k = .5 * AIR.rho * AIR.cd * A / o.m * s * dt; o.v = o.v.map(e => e / (1 + k));
    // a light box sways and tips as it falls (flutter, then tumble); a heavy soft body just drops
    if (!o.soft && o.v[1] < -1 && !o.rest) { const side = [o.v[2], 0, -o.v[0]], l = Math.hypot(...side) || 1, f = Math.sin(t * 5 + o.seed * 7) * s * dt; o.w = o.w.map((e, i) => e + side[i] / l * f * 3); o.v[0] += Math.cos(t * 4 + o.seed) * s * .35 * dt; o.v[2] += Math.sin(t * 3.3 + o.seed) * s * .35 * dt; } }

  // ---- trees and poles: a beam fixed in the ground. Where a blow lands at height y it is as stiff as k = 3EI/y³
  // Test the path against the stem separately from the soft crown. Keep each
  // contact latched until clear, including during a pause or solver jitter.
  const touching = new Map();
  let previousKind;
  function contact(g, start, p, r, v, M, events) {
    const tree = g.cls === 'tree', h = g.hi[1]-g.lo[1];
    if (g.down || h < .1) return;
    const x = start[0]-g.x, z = start[2]-g.z, dx = p[0]-start[0], dz = p[2]-start[2];
    const R = g.d*.5+r+.035, old = touching.get(g) || 0;
    const a = dx*dx+dz*dz, b = x*dx+z*dz, c = x*x+z*z-R*R;
    const t = c <= 0 ? 0 : a && b < 0 && b*b >= a*c ? (-b-Math.sqrt(b*b-a*c))/a : 2;
    const y0 = start[1]-g.lo[1], dy = p[1]-start[1], y = y0+dy*t;
    const stem = t<=1 && y>=-r && y<=(tree ? h*.79 : h)+r;
    const dist = Math.hypot(x+dx,z+dz), endY = y0+dy;
    let mask = dist<R+.23 && endY>=-r-.2 && endY<h+r ? old&1 : 0;
    if (stem) {
      const nx=x+t*dx, nz=z+t*dz, l=Math.hypot(nx,nz)||1;
      const speed=-(v[0]*nx+v[2]*nz)/l;
      if (!(old&1) && speed>.7) strike(g,[g.x+nx,g.lo[1]+y,g.z+nz],[-nx/l,0,-nz/l],speed,M,events);
      if(dist<R+.23) mask |= 1;
    }
    if (tree && !g.down) {
      const pine=g.mesh[0]==='pine', palm=g.mesh.some(m=>m.startsWith('palm'));
      const width=Math.max(g.half[0],g.half[2])+r, depth=h*(palm?.16:pine?.4:.32)+r;
      const cy=y0-h*(palm?.84:pine?.54:.68), ratio=(width/depth)**2;
      const u=clamp(-(b+cy*dy*ratio)/(a+dy*dy*ratio||1),0,1);
      const q=Math.hypot((x+dx*u)/width,(z+dz*u)/width,(cy+dy*u)/depth);
      if(q<1 || (old&2 && q<1.13)){
        mask |= 2;
        const speed=Math.hypot(...v);
        if(!(old&2) && !stem && speed>1) {
          const dir=[v[2]/speed,-v[0]/speed];
          if(Math.hypot(...dir)<.1) dir[0]=1;
          shake(g,clamp(.002*speed*Math.cbrt(r),.003,.033),dir);
          events.push({k:'rustle',p,e:Math.min(250,speed*7)});
        }
      }
    }
    if(mask) touching.set(g,mask); else touching.delete(g);
  }
  function strike(g,p,dir,sp,M,events) {
    const tree=g.cls==='tree', h=g.hi[1]-g.lo[1], y=clamp(p[1]-g.lo[1],.3,h);
    const d = g.d, I = tree ? Math.PI * d ** 4 / 64 : Math.PI / 64 * (d ** 4 - Math.max(0, d - 2 * STEEL.wall) ** 4), E = tree ? WOOD.E : STEEL.E, k = 3 * E * I / y ** 3;
    // drone and trunk are two springs in a row: the peak force is v·√(M·k) for the pair, the trunk moves F/k, and the bending stress at the root is F·y·(d/2)/I
    const kd = M * BUMPER, both = 1 / (1 / kd + 1 / k), U = .5 * M * sp * sp, F = sp * Math.sqrt(M * both), x = F / k, stress = F * y * (d / 2) / I, limit = tree ? WOOD.rupture : STEEL.yield;
    // its own note: the first bending mode of a cantilever, slowed by the crown's weight
    const lin = tree ? WOOD.density * Math.PI * d * d / 4 / WOOD.leaves : STEEL.density * Math.PI * d * STEEL.wall; g.f = clamp(3.516 / TAU * Math.sqrt(E * I / (lin * h ** 4)), .25, tree ? 3 : 12); g.zeta = tree ? WOOD.damping + WOOD.drag : STEEL.damping;
    g.tilt ??= [0, 0]; g.spin ??= [0, 0]; g.set ??= [0, 0]; const a = Math.min(tree ? .024 : .15, 1.5 * x / y) * g.f * TAU; g.spin[0] += dir[2] * a; g.spin[1] -= dir[0] * a;
    if (stress > limit && tree) { g.down = true; g.fall = [dir[2], -dir[0]]; g.th = 0; g.om = clamp(sp*y/h**2,.14,1.6); for (const id of g.ids) W.raw.drop?.(id); events.push({ k: 'snap', p, e: U, diameter:d }); }
    else if (stress > limit) { // past yield the steel stays bent: what energy is left over goes into a hinge at the foot, rotating it by U / Mp
      const Fy = limit * I / (y * d / 2), over = U - Fy * Fy / (2 * both), turnBy = clamp(over / (limit * d * d * STEEL.wall), 0, 1.1 - Math.hypot(...g.set)); g.set[0] += dir[2] * turnBy; g.set[1] -= dir[0] * turnBy; g.dent = Math.min(.3, (g.dent || 0) + turnBy * .4); events.push({ k: 'clang', p, e: over }); }
    else events.push({ k: tree ? 'knock' : 'ping', p, e: U, diameter:d });
    shake(g,tree ? Math.min(.027,.0008*Math.sqrt(U)/(1+4*d)) : 0,[dir[2],-dir[0]]);
  }
  function shake(g,amp,dir) {
    g.tilt ??= [0,0]; g.spin ??= [0,0]; g.set ??= [0,0];
    g.f ??= 1; g.zeta ??= .1;
    g.branch ??= [0,0]; g.rate ??= [0,0];
    g.bw = TAU * (2.1 + 1.6/(1+g.half[1]*.45));
    for(let j=0;j<2;j++) g.rate[j]+=dir[j]*amp*g.bw;
    if(!g.base){ g.base=g.ids.map(id=>D.slice(id*12,id*12+12)); g.draws=g.ids.map(draw); }
    if(!sway.includes(g)) sway.push(g);
  }
  // Short tapered sections keep space beneath a leaning log passable.
  function logCollider(g,B,h) {
    const s=-g.fall[1], c=g.fall[0], length=h*.68*Math.sin(g.th);
    const slope=Math.cos(g.th)/Math.sin(g.th), hd=length/8;
    for(let j=0;j<4;j++){
      const along=(2*j+1)*hd, hw=g.d*(.5-.055*j);
      const cx=g.x+s*along, cz=g.z+c*along, cy=g.lo[1]+along*slope;
      const ex=Math.abs(s)*hd+Math.abs(c)*hw, ez=Math.abs(c)*hd+Math.abs(s)*hw;
      const dy=hw+Math.abs(slope)*hd;
      B.addLog?.({cx,cz,c,s,hw,hd,x0:cx-ex,x1:cx+ex,z0:cz-ez,z1:cz+ez,y0:cy-dy,y1:cy+dy,
        tilt:(x,z)=>cy+slope*((x-cx)*s+(z-cz)*c)+hw});
    }
  }
  function springs(dt,B,events) {
    for(let i=sway.length-1;i>=0;i--){
      const g=sway[i], w=g.f*TAU, h=2*g.half[1];
      const steps=Math.ceil(dt*180), ds=dt/steps;
      for(let j=0;j<steps;j++){
        if(g.down){
          g.om+=1.5*9.81/h*Math.sin(g.th+.04)*ds;
          g.th+=g.om*ds;
          const reach=.72*h*Math.sin(g.th), x=g.x-g.fall[1]*reach,z=g.z+g.fall[0]*reach;
          const ground=B.land?.(x,z) ?? g.lo[1];
          const clearance=Math.min(.24*h,.65*Math.max(g.half[0],g.half[2]));
          if(g.th>1.67 || (g.th>.4 && g.lo[1]+.72*h*Math.cos(g.th)<=ground+clearance)){
            g.landed=true;
            g.th-=g.om*ds;
            logCollider(g,B,h);
            events.push({k:'landTree',p:[x,ground,z],e:g.om*g.om*h*h*g.d*12});
            break;
          }
          g.tilt=[g.fall[0]*g.th,g.fall[1]*g.th];
        } else for(let k=0;k<2;k++){
          const acc=-w*w*(g.tilt[k]-g.set[k])-2*g.zeta*w*g.spin[k];
          g.spin[k]+=acc*ds; g.tilt[k]+=g.spin[k]*ds;
          // Branches lag the acceleration of the stem and dissipate faster.
          g.rate[k]-=(g.bw**2*g.branch[k]+.52*g.bw*g.rate[k]+.28*acc)*ds;
          g.branch[k]+=g.rate[k]*ds;
        }
      }
      const quiet=g.down ? g.landed : Math.hypot(...g.spin,...g.rate)<.002 &&
        Math.hypot(g.tilt[0]-g.set[0],g.tilt[1]-g.set[1],...g.branch)<.0004;
      g.ids.forEach((id,n)=>{
        const b=g.base[n], r=b.slice();
        if(quiet && !g.down && !g.set[0] && !g.set[1]) return E.move(id,b);
        const crown=!g.down && g.cls==='tree' && !/wood|stem|trunk/.test(g.mesh[n]);
        const ax=g.tilt[0]+(crown?g.branch[0]:0), az=g.tilt[1]+(crown?g.branch[1]:0);
        if(!g.down && TRUNK[g.mesh[n]]){
          // Unit trees share one mesh. Encode yaw and two signed bend components
          // exactly in 24 bits. The shader keeps roots fixed in both passes.
          const bend=v=>clamp(Math.round(v*1250)+64,0,127);
          r[7]|=4194304;
          r[3]=(Math.round(b[3]*1024/TAU)&1023)+(bend(-az)<<10)+(bend(ax)<<17);
        } else {
          const q=axisAngle([ax,0,az],Math.hypot(ax,az));
          const off=turn(q,[b[0]-g.x,b[1]-g.lo[1],b[2]-g.z]);
          r[0]=g.x+off[0]; r[1]=g.lo[1]+off[1]; r[2]=g.z+off[2];
          orient(r,qmul(q,yawed(b[3])),b[7]);
          if(g.dent && !n) r[4]*=1-g.dent*.3;
          const d=g.draws[n];
          if(g.down && d) d.r=Math.max(d.r,Math.hypot(g.x-d.x,g.lo[1]-d.y,g.z-d.z)+h*1.3);
        }
        E.move(id,r);
      });
      if(quiet) sway.splice(i,1);
    }
  }

  // ---- drawing a loose body where it now is, in the shape it has been pressed into
  function show(o) { const tint = o.soft ? 0 : Math.min(.35, (o.dent[0] + o.dent[1] + o.dent[2]) * .5), body = o.size.map((s, a) => s / o.full[a]);
    o.parts.forEach((pt, j) => { const b = o.base[j], dn = pt.dent, bulge = o.soft ? .3 : .12, sc = dn.map((e, k) => (1 - e) * (1 + bulge * (dn[(k + 1) % 3] + dn[(k + 2) % 3]))), r = b.slice(), off = turn(o.q, [pt.off[0] * body[0] + pt.shift[0], pt.off[1] * body[1] + pt.shift[1], pt.off[2] * body[2] + pt.shift[2]]);
      r[0] = o.p[0] + off[0]; r[1] = o.p[1] + off[1]; r[2] = o.p[2] + off[2]; orient(r, qmul(o.q, yawed(pt.yaw)), b[7]); r[4] = b[4] * sc[0]; r[5] = b[5] * sc[1]; r[6] = b[6] * sc[2];
      // where a box is crumpled the brown board shows through the print
      r[8] = b[8] + (.55 - b[8]) * tint; r[9] = b[9] + (.42 - b[9]) * tint; r[10] = b[10] + (.27 - b[10]) * tint; E.move(o.g.ids[j], r); const d = o.draws[j]; if (d) { const e = Math.hypot(r[0] - d.x, r[1] - d.y, r[2] - d.z) + 4; if (e > d.r) d.r = e; } }); }
  // one picture: what the drone at p touches; then everything that is moving moves
  function step(dt, p, kind, B, push = true) { const events = []; if (!dt) return events; clock += dt; if (!ready) index(); const reset = !was || previousKind!==kind || Math.hypot(...p.map((x,i)=>x-was[i]))>Math.min(20,dt*400);
    if(reset){ touching.clear(); wasV=[0,0,0]; was=null; }
    previousKind=kind;
    const start=was||p;
    const now = was ? p.map((e, i) => (e - was[i]) / dt) : [0, 0, 0]; was = [...p];
    // the speed it came in at: a trunk stops the drone in the same moment it is struck, so a sudden stop uses the speed from just before
    const v = Math.hypot(...now) >= Math.hypot(...wasV) * .5 ? now : wasV; wasV = now; const r = REACH[kind] ?? .8, M = MASS[kind] ?? 50, sp = Math.hypot(...v);
    if (sp > .01 && sp < 400) {
      const nearby=near(p,r+dt*sp);
      for(const g of touching.keys()) if(!nearby.includes(g)) touching.delete(g);
      for(const g of nearby){
        if(g.loose || g.down) continue;
        if(g.cls==='tree'||g.cls==='pole') contact(g,start,p,r,v,M,events);
        else if(sp>.4 && gap(g,p)<=r+.25){ const o=loosen(g); if(o) blow(o,v,M,p[1],events); }
      }
    }
    for (const o of cards) { if (o.held || !push) continue; const e = [o.p[0] - p[0], o.p[1] - p[1], o.p[2] - p[2]], l = Math.hypot(...e), R = r + o.r; if (l > R || l < 1e-4) continue; const n = e.map(x => x / l); if (dot(v, n) - dot(o.v, n) > .3) blow(o, v, M, p[1], events); }
    for (const o of cards) air(o, dt, clock); const moving = cards.filter(o => !o.held && o.rest <= .4); if (moving.length) { const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) { stepProps(moving, B, dt / n);
      // landing: a soft body slumps where it meets the ground, a box only if it lands hard
      for (const o of moving) if (o.hit > (o.soft ? 2 : 4)) press(o, [0, -1, 0], o.p[1] - o.size[1], .5 * o.m * o.hit * o.hit * (o.soft ? .8 : .25), o.soft ? .45 : 1, events); }
      for (const o of moving) if (o.soft) o.w = o.w.map(e => e * (1 - Math.min(1, 3 * dt))); /* pulp soaks up its own spin */ }
    for (const o of cards) if (o.held || o.rest <= .4 || o.bent) { show(o); o.bent = false; } springs(dt,B,events); return events; }
  return { step, cards, get groups() { if (!ready) index(); return [...grid.values()].flat(); }, get count() { return cards.length + sway.length; } }; }
