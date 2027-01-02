// A small corner of the City biome: a five-storey walk-up with furnished flats, a laundry under it, and the seven buildings around its lane.
// The shapes are the City's own, copied by capital/chunk/lift-block.mjs. Everything drawn here is also solid, by the same rules as in the biomes.
import * as T from 'three';
import { SHAPES, COUNT, FRONTS, SIGNS, DATA } from './city-block-data.js';
import { shell, stand, over } from './skin.js';
import { ramp } from './terrain.js';

// The lane runs north. The walk-up's street door is at AT, on the left of the lane, facing east.
const AT = [0, 168], LIFT = .14, TURN = Math.PI / 2, U = [-21.8, 25.7], V = [-13.3, 26.5];
export const cityStart = [AT[0] + 7.2, AT[1] + 33]; export const cityRunway = [AT[0] - 27, AT[1] + 33]; // the jet is wider than the lane, so it takes off beside the block
const EDGE = { x0: AT[0] + V[0], x1: AT[0] + V[1], z0: AT[1] - U[1], z1: AT[1] - U[0] };
const FINE = 1, SEEN = 62; // things smaller than a metre are only drawn from this near, and throw no shadow

function unpack() {
  const text = atob(DATA), raw = new Uint8Array(text.length); for (let i = 0; i < raw.length; i++) raw[i] = text.charCodeAt(i);
  let at = 0; const two = () => { const v = raw[at] | raw[at + 1] << 8; at += 2; return v; }, one = () => raw[at++];
  const shapes = SHAPES.map(([name, points, corners, ...b]) => { const P = new Float32Array(points * 3), N = new Float32Array(points * 3), I = new Uint32Array(corners); for (let i = 0; i < P.length; i++) P[i] = b[i % 3] + two() / 65535 * b[3 + i % 3]; for (let i = 0; i < N.length; i++) N[i] = (one() - 128) / 127; for (let i = 0; i < corners; i++) I[i] = two(); return { name, P, N, I, size: b.slice(3) }; });
  const things = Array.from({ length: COUNT }, () => { const o = { s: two(), x: two() / 1000 - 30, y: two() / 1000 - 1 + LIFT, z: two() / 1000 - 30, yaw: two() / 65535 * Math.PI * 2, size: [two() / 1000, two() / 1000, two() / 1000], rgb: [0, 0, 0].map(() => (one() / 255) ** 2) }, k = one(); o.kind = k & 15; o.solid = !!(k & 16); return o; });
  return { shapes, things };
}

// ---- windows on the plain walls, worked out from the wall's size as the City does it
function fronts() {
  const box = new T.BoxGeometry().toNonIndexed(), P = box.attributes.position, N = box.attributes.normal, out = { position: [], normal: [], color: [], spot: [], wall: [], pane: [] };
  for (const [u, y, v, yaw, w, h, d, r, g, b, seed, pitch, brick, old] of FRONTS) { const c = Math.cos(yaw), s = Math.sin(yaw);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) * w, Y = (P.getY(i) + .5) * h, z = P.getZ(i) * d, nx = N.getX(i), nz = N.getZ(i); out.position.push(u + x * c + z * s, y + LIFT + Y, v + z * c - x * s); out.normal.push(nx * c + nz * s, N.getY(i), nz * c - nx * s); out.color.push(r, g, b); out.spot.push(Math.abs(nx) > .5 ? z : x, Y); out.wall.push(Math.abs(nx) > .5 ? d : w, Math.abs(N.getY(i)) > .5 ? -1 : h); out.pane.push(pitch, seed, brick, old); } }
  const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['spot', 2], ['wall', 2], ['pane', 4]]) g.setAttribute(k, new T.Float32BufferAttribute(out[k], n));
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = q => { const vary = 'varying vec2 vSpot; varying vec2 vWall; varying vec4 vPane;\n';
    q.vertexShader = 'attribute vec2 spot; attribute vec2 wall; attribute vec4 pane;\n' + vary + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot=spot; vWall=wall; vPane=pane;');
    q.fragmentShader = vary + `float chance(float n){ return fract(sin(n*12.9898)*43758.5453); } float chance2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\n` + q.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if(vWall.y>0.){ float seed=vPane.y, cw=vPane.x>0.?vPane.x:2.5+1.5*chance(seed*41.3), ch=vPane.w>.5?3.3:4.4; vec2 cell=vec2(cw,ch);
        vec2 px=max(fwidth(vSpot),vec2(.0001)); float cols=max(floor((vWall.x-.5)/cw),1.), rows=floor((vWall.y+.25)/ch);
        if(vPane.z>.5){ vec2 b=vec2(vSpot.x/.5,vSpot.y/.24); b.x+=.5*mod(floor(b.y),2.); vec2 e=abs(fract(b)-.5); vec2 pb=px/vec2(.5,.24); float joint=max(smoothstep(.47-pb.x,.47,e.x),smoothstep(.43-pb.y,.43,e.y)); diffuseColor.rgb*=1.-.28*joint*(1.-smoothstep(.2,.8,max(pb.x,pb.y))); }
        vec2 u=vec2(vSpot.x/cw+cols*.5,vSpot.y/ch), id=floor(u), fr=fract(u)-.5, hw=vec2(.17+.09*chance(seed*17.7),.24+.08*chance(seed*5.9));
        float whole=step(id.y+1.,rows+.01)*step(0.,id.x)*step(id.x+1.,cols+.01); vec2 aa=px/cell; vec2 c=clamp((hw-abs(fr))/aa+.5,0.,1.); float w=c.x*c.y*whole;
        vec2 edge=(hw-abs(fr))*cell; float frame=1.-step(.06,min(edge.x,edge.y)); frame=max(frame,1.-step(.03,abs(fr.x)*cw)); float blind=step(.62,chance2(id*1.31+seed*7.))*step(hw.y-hw.y*2.*chance2(id*2.7+seed),fr.y);
        vec3 pane=mix(vec3(.035,.05,.065)+.05*smoothstep(-hw.y,hw.y,fr.y),vec3(.30,.28,.24),blind*.8); float sill=whole*step(abs(fr.x),hw.x+.03)*step(-hw.y-.05,fr.y)*step(fr.y,-hw.y);
        diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.3*sill),mix(pane,vec3(.13,.125,.115),frame),w); }`); };
  const mesh = new T.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; return mesh;
}

// ---- shop signs, lettered once when the course is built
function sign([u, y, v, yaw, w, h, d, r, g, b, text]) {
  if (!text || typeof document === 'undefined') return null; const c = document.createElement('canvas'), k = c.getContext?.('2d'); if (!k) return null; c.width = 512; c.height = 128;
  k.fillStyle = '#11151a'; k.fillRect(0, 0, 512, 128); k.fillStyle = '#' + new T.Color(r, g, b).lerp(new T.Color(1, 1, 1), .35).getHexString(); k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '700 82px Helvetica,Arial,"PingFang TC","Microsoft JhengHei",sans-serif'; k.fillText(text, 256, 68, 470);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Group(); m.position.set(u, y + LIFT + h / 2, v); m.rotation.y = yaw;
  for (const e of [1, -1]) { const face = new T.Mesh(new T.PlaneGeometry(w * .97, h * .95), new T.MeshBasicMaterial({ map: t })); face.position.z = e * (d / 2 + .012); if (e < 0) face.rotation.y = Math.PI; m.add(face); } return m;
}

function draw(group, { shapes, things }) {
  const near = new T.Group(), whole = new T.Group(), detail = new T.LOD(); detail.addLevel(near, 0); detail.addLevel(new T.Object3D(), SEEN); group.add(whole, detail);
  const make = own => { const side = T.DoubleSide, c = { vertexColors: own, side }; return [new T.MeshLambertMaterial(c), new T.MeshStandardMaterial({ ...c, roughness: .42, metalness: .35 }), new T.MeshBasicMaterial(c), null, new T.MeshStandardMaterial({ ...c, roughness: .22 })]; }, plain = make(false), mixed = make(true);
  const sets = new Map(); for (const o of things) { if (o.kind === 3) continue; const S = shapes[o.s], fine = Math.max(...S.size.map((e, i) => e * o.size[i])) < FINE, k = o.s + '/' + o.kind + '/' + fine; if (!sets.has(k)) sets.set(k, { S, kind: o.kind, fine, list: [] }); sets.get(k).list.push(o); }
  const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), z = new T.Vector3(), C = new T.Color(), place = o => M.compose(p.set(o.x, o.y, o.z), q.setFromAxisAngle(up, o.yaw), z.fromArray(o.size.map(e => Math.max(e, .0005))));
  const loose = new Map(), geometry = S => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(S.P, 3)); g.setAttribute('normal', new T.BufferAttribute(S.N, 3)); g.setIndex(new T.BufferAttribute(S.I, 1)); return g; }, add = (m, fine, kind) => { m.receiveShadow = kind !== 2; m.castShadow = !fine && kind !== 2; (fine ? near : whole).add(m); };
  for (const { S, kind, fine, list } of sets.values()) {
    if (list.length > 5) { const m = new T.InstancedMesh(geometry(S), plain[kind], list.length); list.forEach((o, i) => { m.setMatrixAt(i, place(o)); m.setColorAt(i, C.setRGB(...o.rgb)); }); add(m, fine, kind); continue; }
    // shapes used only a few times are joined, so they cost one draw between them
    const k = kind + '/' + fine; if (!loose.has(k)) loose.set(k, { kind, fine, P: [], N: [], C: [], I: [] }); const L = loose.get(k), v = new T.Vector3(), n = new T.Matrix3(); for (const o of list) { place(o); n.getNormalMatrix(M); const from = L.P.length / 3; for (let i = 0; i < S.P.length; i += 3) { v.fromArray(S.P, i).applyMatrix4(M); L.P.push(v.x, v.y, v.z); v.fromArray(S.N, i).applyMatrix3(n).normalize(); L.N.push(v.x, v.y, v.z); L.C.push(...o.rgb); } for (const i of S.I) L.I.push(from + i); } }
  for (const L of loose.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(L.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(L.C, 3)); g.setIndex(L.I); add(new T.Mesh(g, mixed[L.kind]), L.fine, L.kind); }
  whole.add(fronts()); for (const s of SIGNS) { const m = sign(s); if (m) near.add(m); }
}

// ---- the same things as solid shapes, listed for each four metres of ground the first time something goes there
const STEP = 4, REACH = 3.6;
function solids({ shapes, things }) {
  const shells = new Map(), all = [];
  for (const o of things) { if (!o.solid) continue; const S = shapes[o.s], x = AT[0] + o.z, z = AT[1] - o.x, turn = o.yaw + TURN, [w, h, d] = o.size, round = S.name === 'cyl';
    if (S.name !== 'box' && S.name !== 'stair' && !(round && Math.abs(w - d) < .02 * Math.max(w, d))) { if (!shells.has(o.s)) { const V = new Float32Array(S.P.length * 2); for (let i = 0; i < S.P.length / 3; i++) V.set(S.P.subarray(i * 3, i * 3 + 3), i * 6); shells.set(o.s, shell(V, S.I, 0, S.I.length)); } all.push(stand(shells.get(o.s), x, o.y, z, turn, w, h, d)); continue; }
    const c = Math.cos(turn), s = Math.sin(turn), hw = w / 2, hd = d / 2, ex = Math.abs(hw * c) + Math.abs(hd * s), ez = Math.abs(hw * s) + Math.abs(hd * c), b = { x0: x - ex, x1: x + ex, y0: o.y, y1: o.y + h, z0: z - ez, z1: z + ez };
    if (round || S.name === 'stair' || Math.min(Math.abs(c), Math.abs(s)) > .002) Object.assign(b, { cx: x, cz: z, c, s, hw, hd, round }); if (S.name === 'stair') b.tilt = (X, Z) => o.y + h * Math.min(1, Math.max(0, ((X - x) * c - (Z - z) * s) / w + .512)); all.push(b); }
  return all;
}
export function cityList(boxes, all) {
  const base = boxes.list, cells = new Map(), M = 6;
  boxes.list = (x, z) => { const rest = base(x, z); if (x < EDGE.x0 - M || x > EDGE.x1 + M || z < EDGE.z0 - M || z > EDGE.z1 + M) return rest;
    const i = Math.floor(x / STEP), j = Math.floor(z / STEP), k = i * 1000 + j; let l = cells.get(k); if (l) return l; const x0 = i * STEP - REACH, x1 = (i + 1) * STEP + REACH, z0 = j * STEP - REACH, z1 = (j + 1) * STEP + REACH, fits = b => !(b.x1 < x0 || b.x0 > x1 || b.z1 < z0 || b.z0 > z1);
    l = rest.filter(fits); for (const b of all) if (fits(b) && !(b.skin && b.skin.order.length > 12 && !over(b, x0, x1, z0, z1))) l.push(b); cells.set(k, l); return l; };
}

export function city(kit) {
  const { boxes, group, mesh } = kit, w = EDGE.x1 - EDGE.x0, d = EDGE.z1 - EDGE.z0, x = (EDGE.x0 + EDGE.x1) / 2, z = (EDGE.z0 + EDGE.z1) / 2, top = LIFT - .03, run = 1.6;
  // a low plate of asphalt, with a gentle lip at each end of the lane
  const pad = new T.Mesh(new T.BoxGeometry(w, top, d), new T.MeshLambertMaterial({ color: new T.Color(.085, .088, .095) })); pad.position.set(x, top / 2, z); pad.receiveShadow = true; group.add(pad); boxes.push({ x0: EDGE.x0, x1: EDGE.x1, y0: 0, y1: top, z0: EDGE.z0, z1: EDGE.z1 });
  for (const [from, to] of [[EDGE.z1 + run, EDGE.z1], [EDGE.z0 - run, EDGE.z0]]) { boxes.push(...ramp('z', from, to, EDGE.x0, EDGE.x1, top)); const g = new T.ExtrudeGeometry(new T.Shape([[from, 0], [to, 0], [to, top]].map(p => new T.Vector2(...p))), { depth: w, bevelEnabled: false }); mesh(g.rotateY(-Math.PI / 2).translate(EDGE.x1, 0, 0), 1); }
  const data = unpack(), block = new T.Group(); block.name = 'City block'; block.position.set(AT[0], 0, AT[1]); block.rotation.y = TURN; group.add(block); draw(block, data); return solids(data);
}
