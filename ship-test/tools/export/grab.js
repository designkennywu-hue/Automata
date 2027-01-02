const fs = require('fs'), O = process.env.OUT, put = (n, a) => { fs.writeFileSync(O + '/' + n, Buffer.from(a.buffer, a.byteOffset, a.byteLength)); console.log(n, (a.byteLength / 1e6).toFixed(1) + ' MB'); };
fs.mkdirSync(O, { recursive: true }); const vb = [], ib = [], tex = new Map(), size = new Map();
const cb = GPUDevice.prototype.createBuffer, wb = GPUQueue.prototype.writeBuffer, wt = GPUQueue.prototype.writeTexture, ct = GPUDevice.prototype.createTexture, copy = GPUQueue.prototype.copyExternalImageToTexture;
GPUDevice.prototype.createBuffer = function (d) { const b = cb.call(this, d); if (d.usage & GPUBufferUsage.VERTEX) vb.push(b); if (d.usage & GPUBufferUsage.INDEX) ib.push(b); return b; };
const first = new Map(); GPUQueue.prototype.writeBuffer = function (b, o, d, ...r) { if ((vb.includes(b) || ib.includes(b)) && !first.has(b)) first.set(b, d.slice()); return wb.call(this, b, o, d, ...r); };
GPUDevice.prototype.createTexture = function (d) { const t = ct.call(this, d); size.set(t, d); return t; };
GPUQueue.prototype.writeTexture = function (at, d, l, s) { const D = size.get(at.texture); if (D && !(at.mipLevel)) { const z = Array.isArray(at.origin) ? at.origin[2] : at.origin?.z ?? 0, k = tex.get(at.texture) || tex.set(at.texture, []).get(at.texture); k.push([z || 0, d.slice()]); } return wt.call(this, at, d, l, s); };
GPUQueue.prototype.copyExternalImageToTexture = function (a, b, s) { const D = size.get(b.texture); console.log('image texture', JSON.stringify(D), JSON.stringify(b.origin || 0), b.mipLevel || 0); if (!b.mipLevel) { const q = a.source, c = new OffscreenCanvas(q.width, q.height), x = c.getContext('2d'); x.drawImage(q, 0, 0); const k = tex.get(b.texture) || tex.set(b.texture, []).get(b.texture); k.push([b.origin?.[2] ?? b.origin?.z ?? 0, new Uint8Array(x.getImageData(0, 0, q.width, q.height).data.buffer)]); } return copy.call(this, a, b, s); };
const wait = setInterval(async () => { if (!window.__cap) return; clearInterval(wait); try { await out(); console.log('EXPORT OK'); } catch (e) { console.log('EXPORT FAILED ' + e.stack); } window.close(); }, 200);
async function out() {
  const c = __cap, w = c.world, E = c.E, M = E.MESHES; const [V, I] = [first.get(vb[0]), first.get(ib[0])]; put('verts.bin', V); put('index.bin', I);
  // the city's own numbers: 12 for every copy of every shape
  put('inst.bin', w.data);
  const names = {}; for (const k in M) names[k] = [M[k].first, M[k].count, M[k].botanical ? 1 : 0];
  const seen = new Set(), draws = []; for (const d of E.DRAWS) draws.push([d.mesh, d.first, d.count, d.near ?? 0, d.x ?? 0, d.y ?? 0, d.z ?? 0, d.r ?? 0, d.mover ? 1 : 0, d.live !== undefined ? 1 : 0, d.crown ? 1 : 0, d.hiddenFrom ? 1 : 0, d.rx ?? 0, d.ry ?? 0, d.rz ?? 0]);
  const lists = [...tex].map(([t, l], i) => { const D = size.get(t), f = 'tex' + i + '.bin'; l.sort((a, b) => a[0] - b[0]); put(f, new Uint8Array(Buffer.concat(l.map(e => Buffer.from(e[1].buffer, e[1].byteOffset, e[1].byteLength))))); return { file: f, label: D.label, size: D.size, format: D.format, dim: D.dimension || '2d', layers: l.length }; });
  const T = w.traffic, cars = T.movers.map(v => { const d = E.DRAWS.find(d => d.mover && d.mesh === v.mesh); return [v.mesh, v.path, v.s, v.v, v.dir, v.off, v.y]; }), order = {}; for (const v of T.movers) (order[v.mesh] ??= []).push(1);
  // what each path is, in the order cars know it
  const paths = {}; for (const k of new Set(T.movers.map(v => v.path))) { const t = T.tables[k]; paths[k] = { L: t.L, closed: !!t.closed, s: [...t.s], p: [...t.pts] }; }
  // the collision map the vehicles use: which copies are solid, and which square each stands in
  const q = c.W.raw; put('solid_from.bin', q.from); put('solid_list.bin', q.list); put('solid_kind.bin', q.kind);
  const wide = new Set(); for (let x = -9000; x < 9000; x += 240) for (let z = -9000; z < 14000; z += 240) for (const id of q.wide(x, z)) wide.add(id);
  c.go('poster', true); c.walk(true); await new Promise(r => setTimeout(r, 1500)); const h = c.me.home, scout = c.pilot;
  fs.writeFileSync(O + '/city.json', JSON.stringify({ names, draws, lights: [...w.lights], moods: w.moods, S: { ...c.S }, shots: Object.fromEntries([...document.querySelectorAll('#shots button')].map(b => [b.dataset.s, (c.go(b.dataset.s, true), { ...c.goal })])), cars, paths, home: h, grid: { C: q.C, X0: q.X0, Z0: q.Z0, NX: q.NX, NZ: q.NZ }, wide: [...wide], barriers: q.barriers.map(b => [b.cx, b.cz, b.c, b.s, b.hw, b.hd, b.y0, b.y1, b.tilt ? [b.tilt(b.cx - b.s * -b.hd, b.cz - b.c * b.hd), b.tilt(b.cx, b.cz)] : 0]), textures: lists }));
  console.log('draws', draws.length, 'paths', Object.keys(paths).length, 'barriers', q.barriers.length, 'wide', wide.size, 'home', JSON.stringify(h), 'keys', Object.keys(M).filter(k => /Close|Middle|Far/.test(k)).length);
}
