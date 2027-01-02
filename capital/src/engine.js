import {holdSun,inBounce} from './sun-capture.js';
import {shopGlass} from './chunk/shop-glass.js';
import {roomNear} from './room-camera.js';
import { drawRanges, markRanges, cameraTest, visibleRoomSpan } from './draw-ranges.js';
import {signTexture} from './canal-signs.js';
import * as SH from './shaders.js'; import { geometry, MESH, VERT, INDEX as meshIndices } from './meshes.js'; import { WALL } from './square.js'; import { STRIPS, SIZE } from './textures.js'; import { MOVE, BLUR, MIST, BITS } from './rush.js';
import { PARTS as parkedParts } from './models.js';
// Validate the entire parked allocation before changing any count. Only
// vehicle parts start hidden. createRows owns each one from first launch.
function parkUnusedVehicles(world, draws, parts) {
  const vehicles = new Set(['scout','crawl','strike','prowl','rover','dash','valkyrie','car','vacuum','delivery','palm','taxi']);
  const model = d => d.mesh.startsWith('drone-');
  const source = world.draws.filter(model), rows = draws.filter(model);
  if (!parts.length || rows.length !== parts.length || source.length !== parts.length) return;
  const first = rows[0].first, counts = new Map(), parked = [];
  const dot = new Float32Array([0,-900,0,0,.01,.01,.01,16,0,0,0,1]);
  if (!Number.isSafeInteger(first) || first < 0 || (first + rows.length) * 12 > world.data.length) return;
  for (let i = 0; i < rows.length; i++) {
    const d = rows[i], p = parts[i], kind = p.kind, n = counts.get(kind) || 0;
    if (d !== source[i] || d.mesh !== p.name || d.mesh !== 'drone-' + kind + '-' + n ||
        d.first !== first + i || d.count !== 1 || d.mover || d.room || d.r ||
        'live' in d || 'back' in d || !Object.isExtensible(d) ||
        !dot.every((v, j) => world.data[d.first * 12 + j] === v)) return;
    counts.set(kind, n + 1);
    if (vehicles.has(kind)) parked.push(d);
  }
  for (const kind of vehicles) if (!counts.has(kind)) return;
  for (const d of parked) d.live = d.back = 0;
}
const SM = 3072, HDR = 'rgba16float', DEPTH = 'depth32float';
export const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
export const view = (e, r, u, f) => new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]);
function noise3() { // tiling noise, four scales in one texture, with its own smaller copies
  const N = 64, P = [4, 8, 16, 32], out = new Float32Array(N ** 3 * 4); let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, sm = t => t * t * (3 - 2 * t);
  P.forEach((p, ch) => { const g = Float32Array.from({ length: p ** 3 }, R), at = (x, y, z) => g[(x % p) + (y % p) * p + (z % p) * p * p]; for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * p, v = y / N * p, w = z / N * p, a = Math.floor(u), b = Math.floor(v), c = Math.floor(w), fu = sm(u - a), fv = sm(v - b), fw = sm(w - c), L = (p, q, t) => p + (q - p) * t; out[(x + y * N + z * N * N) * 4 + ch] = L(L(L(at(a, b, c), at(a + 1, b, c), fu), L(at(a, b + 1, c), at(a + 1, b + 1, c), fu), fv), L(L(at(a, b, c + 1), at(a + 1, b, c + 1), fu), L(at(a, b + 1, c + 1), at(a + 1, b + 1, c + 1), fu), fv), fw); } });
  const levels = []; let cur = out, n = N; for (;;) { levels.push({ n, d: Uint8Array.from(cur, v => v * 255) }); if (n === 1) break; const m = n / 2, nx = new Float32Array(m ** 3 * 4); for (let z = 0; z < m; z++) for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let c = 0; c < 4; c++) { let t = 0; for (let i = 0; i < 8; i++) t += cur[((x * 2 + (i & 1)) + (y * 2 + (i >> 1 & 1)) * n + (z * 2 + (i >> 2)) * n * n) * 4 + c]; nx[(x + y * m + z * m * m) * 4 + c] = t / 8; } cur = nx; n = m; } return levels; }

export async function createEngine(canvas, world, S) {
  // Optional plain study mode. Keep geometry, shadows, AO and temporal AA.
  const plain = world.blocks;
  const ad = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }); if (!ad) throw Error('This browser has no WebGPU.');
  const timing = ad.features.has('timestamp-query'), dev = await ad.requestDevice({ requiredFeatures: timing ? ['timestamp-query'] : [], requiredLimits: { maxStorageBufferBindingSize: Math.min(ad.limits.maxStorageBufferBindingSize, 1 << 30), maxBufferSize: Math.min(ad.limits.maxBufferSize, 1 << 30) } }), errs = []; dev.addEventListener('uncapturederror', e => { errs.push(e.error.message); console.error(e.error.message); });
  const ctx = canvas.getContext('webgpu'), fmt = navigator.gpu.getPreferredCanvasFormat(); ctx.configure({ device: dev, format: fmt, alphaMode: 'opaque' });
  const draws = drawRanges(world, MESH, VERT, meshIndices);
  if (new URLSearchParams(location.search).get('idleRest') !== 'off') parkUnusedVehicles(world, draws, parkedParts);
  const U = GPUBufferUsage, X = GPUTextureUsage, buf = (d, usage) => { const b = dev.createBuffer({ size: Math.max(d.byteLength, 32), usage: usage | U.COPY_DST }); dev.queue.writeBuffer(b, 0, d); return b; };
  const { VERTS, INDEX, skin: SKIN } = geometry(), plainMesh = {}, vb = buf(VERTS, U.VERTEX), ib = buf(INDEX, U.INDEX), inst = buf(world.data, U.STORAGE | U.COPY_SRC), lights = buf(world.lights, U.STORAGE), pillars = buf(world.pillars, U.STORAGE), ub = dev.createBuffer({ size: 528, usage: U.UNIFORM | U.COPY_DST }), casc = [0, 1].map(i => buf(new Float32Array([i, 0, 0, 0]), U.UNIFORM));
  // the drones' own parts, and where they were one picture ago
  const own = draws.filter(d => /^drone/.test(d.mesh) && !/^drone(grit|dot|ring|skid|dust|trail|streak)$/.test(d.mesh)), lo = Math.min(...own.map(d => d.first)), hi = Math.max(...own.map(d => d.first + d.count)), wasB = buf(world.data.slice(lo * 12, hi * 12), U.STORAGE), loB = buf(new Uint32Array([lo, 0, 0, 0]), U.UNIFORM), rushU = buf(new Float32Array(56), U.UNIFORM), bitB = buf(new Float32Array(BITS * 16), U.STORAGE);
  const lv = noise3(), nt = dev.createTexture({ size: [64, 64, 64], dimension: '3d', format: 'rgba8unorm', mipLevelCount: lv.length, usage: X.TEXTURE_BINDING | X.COPY_DST }); lv.forEach((l, i) => dev.queue.writeTexture({ texture: nt, mipLevel: i }, l.d, { bytesPerRow: l.n * 4, rowsPerImage: l.n }, [l.n, l.n, l.n]));
  const rep = dev.createSampler({ addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat', magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear' }), lin = dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }), cmp = dev.createSampler({ compare: 'less', magFilter: 'linear', minFilter: 'linear' });
  const mod = async (n, code) => { const m = dev.createShaderModule({ code, label: n }), i = await m.getCompilationInfo(); for (const q of i.messages) if (q.type === 'error') throw Error(`${n} line ${q.lineNum}: ${q.message}\n${code.split('\n')[q.lineNum - 1].slice(Math.max(0, q.linePos - 60), q.linePos + 60)}`); return m; };
  const vbl = [{ arrayStride: 24, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'float32x3' }] }];
  const full = async (n, code, format, blend) => { const m = await mod(n, code); return dev.createRenderPipelineAsync({ label: n, layout: 'auto', vertex: { module: m }, fragment: { module: m, targets: [{ format, blend }] } }); };
  const [geoM, shM, seeM, gatM] = await Promise.all([mod('solid', plain?.solid(SH.GEO) ?? SH.GEO), mod('shadow', SH.SHADOW), mod('sunsee', SH.SUNSEE), mod('gather', SH.GATHER)]), [movM, misM] = await Promise.all([mod('move', MOVE), mod('mist', MIST)]);
  const [geo, shp, aoP, liP, airP, taaP, dnP, upP, filmP, lensP, softP, seeP, gatP] = await Promise.all([
    dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: geoM, buffers: vbl }, fragment: { module: geoM, targets: [{ format: 'rgba8unorm' }, { format: HDR }, { format: HDR }] }, primitive: { cullMode: 'back' }, depthStencil: { format: DEPTH, depthWriteEnabled: true, depthCompare: 'greater' } }),
    dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: shM, buffers: vbl }, primitive: { cullMode: 'back' }, depthStencil: { format: DEPTH, depthWriteEnabled: true, depthCompare: 'less', depthBias: 2, depthBiasSlopeScale: 2.2 } }),
    full('gaps', SH.AO, 'r8unorm'), full('light', plain?.light(SH.LIGHT) ?? world.shelterLight?.(SH.LIGHT) ?? SH.LIGHT, HDR), full('air', SH.AIR, HDR), full('blend', SH.TAA, HDR), full('down', SH.DOWN, HDR), full('up', SH.UP, HDR, { color: { srcFactor: 'constant', dstFactor: 'one-minus-constant' }, alpha: { srcFactor: 'one', dstFactor: 'zero' } }), full('film', SH.FILM, fmt), full('lens', SH.LENS, HDR), full('gapsoft', SH.AOSOFT, 'r8unorm'),
    dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: seeM, buffers: vbl }, fragment: { module: seeM, targets: [{ format: 'rgba8unorm' }, { format: 'rgba8unorm' }] }, primitive: { cullMode: 'back' }, depthStencil: { format: DEPTH, depthWriteEnabled: true, depthCompare: 'less' } }), dev.createComputePipelineAsync({ layout: 'auto', compute: { module: gatM } })]);
  const [movP, rushP, misP] = await Promise.all([dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: movM, buffers: vbl }, fragment: { module: movM, targets: [{ format: HDR }] }, primitive: { cullMode: 'back' } }), full('blur', BLUR, HDR), dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: misM }, fragment: { module: misM, targets: [{ format: HDR, blend: { color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] } })]);
  const bg = (p, e) => dev.createBindGroup({ layout: p.getBindGroupLayout(0), entries: e.map((r, i) => r && ({ binding: i, resource: r instanceof GPUBuffer ? { buffer: r } : r })).filter(Boolean) });
  const smT = dev.createTexture({ size: [SM, SM, 2], format: DEPTH, usage: X.RENDER_ATTACHMENT | X.TEXTURE_BINDING }), smV = [0, 1].map(i => smT.createView({ dimension: '2d', baseArrayLayer: i, arrayLayerCount: 1 })), smA = smT.createView({ dimension: '2d-array' });
  // the photographed surfaces, with their own smaller copies so they melt into plain colour far away
  const levels = Math.log2(SIZE) + 1, texA = !plain && dev.createTexture({ size: [SIZE, SIZE, STRIPS.length], format: 'rgba8unorm-srgb', mipLevelCount: levels, usage: X.TEXTURE_BINDING | X.COPY_DST }), texB = !plain && dev.createTexture({ size: [SIZE, SIZE, STRIPS.length], format: 'rg8unorm', mipLevelCount: levels, usage: X.TEXTURE_BINDING | X.COPY_DST });
  if (!plain) { const lin1 = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), enc = c => Math.round(255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055)); await Promise.all(STRIPS.map(async (s, layer) => { const im = await createImageBitmap(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))], { type: 'image/jpeg' })), x = new OffscreenCanvas(SIZE * 4, SIZE).getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, SIZE * 4, SIZE).data; let n = SIZE, cur = new Float32Array(n * n * 6); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 6, p = (j * n * 4 + i) * 4; for (let c = 0; c < 3; c++) { cur[o + c] = lin1[d[p + c]]; cur[o + 3 + c] = d[p + (c + 1) * n * 4] / 255; } }
      for (let mip = 0; ; mip++) { const a = new Uint8Array(n * n * 4), b = new Uint8Array(n * n * 2); for (let i = 0; i < n * n; i++) { for (let c = 0; c < 3; c++) a[i * 4 + c] = enc(cur[i * 6 + c]); a[i * 4 + 3] = cur[i * 6 + 5] * 255; b[i * 2] = Math.round(cur[i * 6 + 3] * 255); b[i * 2 + 1] = Math.round(cur[i * 6 + 4] * 255); } const at = t => ({ texture: t, mipLevel: mip, origin: [0, 0, layer] }); dev.queue.writeTexture(at(texA), a, { bytesPerRow: n * 4 }, [n, n]); dev.queue.writeTexture(at(texB), b, { bytesPerRow: n * 2 }, [n, n]); if (n === 1) break;
        const m = n / 2, nx = new Float32Array(m * m * 6); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) for (let c = 0; c < 6; c++) { const o = (j * 2 * n + i * 2) * 6 + c; nx[(j * m + i) * 6 + c] = (cur[o] + cur[o + 6] + cur[o + n * 6] + cur[o + n * 6 + 6]) / 4; } cur = nx; n = m; } })); }
  const glassPass=await shopGlass(world,dev,mod,buf,bg,ub,SH.HEAD,HDR,DEPTH);
  const geoB = bg(geo, plain ? [ub, inst] : [ub, inst, nt.createView(), rep, texA.createView(), texB.createView(), dev.createSampler({ addressModeU: 'repeat', addressModeV: 'repeat', magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', maxAnisotropy: 4 }), signTexture(dev)]), shB = casc.map(c => bg(shp, [ub, inst, c]));
  // bounced light: a small picture from the sun, and two copies of the light grid, one read while the other is written
  const see = ['rgba8unorm', 'rgba8unorm', DEPTH].map(f => dev.createTexture({ size: [512, 512], format: f, usage: X.RENDER_ATTACHMENT | X.TEXTURE_BINDING }).createView()), grid = [0, 1].map(() => [0, 1, 2].map(() => dev.createTexture({ size: [48, 20, 48], dimension: '3d', format: HDR, usage: X.TEXTURE_BINDING | X.STORAGE_BINDING }).createView())), seeU = buf(new Float32Array(16), U.UNIFORM), gatU = buf(new Float32Array(28), U.UNIFORM), seeB = bg(seeP, [ub, inst, seeU]), gatB = [0, 1].map(k => bg(gatP, [gatU, ...see, lin, ...grid[k], ...grid[k ^ 1]])), V0 = { at: [0, -9999, 0, 1], side: 0, n: 0, tag: '', seen: '' };
  const qs = timing && dev.createQuerySet({ type: 'timestamp', count: 24 }), qb = timing && dev.createBuffer({ size: 192, usage: U.QUERY_RESOLVE | U.COPY_SRC }), rb = timing && dev.createBuffer({ size: 192, usage: U.MAP_READ | U.COPY_DST }); let reading = false;
  let W = 0, H = 0, OW = 0, OH = 0, keep = null, far = null, T = null, frame = 0, pvp = null, reset = 1;
  function size(ow, oh, k = 1) { const w = Math.max(64, Math.round(ow * k)), h = Math.max(64, Math.round(oh * k)); if (w === W && h === H && ow === OW && oh === OH) return; const same = ow === OW && oh === OH; W = w; H = h; OW = ow; OH = oh; if (!same) { canvas.width = ow; canvas.height = oh; } if (T) T.all.forEach(t => t.destroy()); if (!same && keep) keep.all.forEach(t => t.destroy());
    // the picture and its memory stay at full size; only the scene behind them changes
    if (!same) { const all = [], t2 = (ww, hh, mips = 1) => { const t = dev.createTexture({ size: [ww, hh], format: HDR, mipLevelCount: mips, usage: X.RENDER_ATTACHMENT | X.TEXTURE_BINDING }); all.push(t); return t; }, bw = ow >> 1, bh = oh >> 1, L = Math.min(7, Math.floor(Math.log2(Math.min(bw, bh))) - 1), bt = t2(bw, bh, L); keep = { all, rush: t2(ow, oh).createView(), hist: [t2(ow, oh).createView(), t2(ow, oh).createView()], bv: Array.from({ length: L }, (_, i) => bt.createView({ baseMipLevel: i, mipLevelCount: 1 })) }; reset = 1; }
    const { hist, bv } = keep, all = [], tex = (f, ww = w, hh = h, mips = 1) => { const t = dev.createTexture({ size: [ww, hh], format: f, mipLevelCount: mips, usage: X.RENDER_ATTACHMENT | X.TEXTURE_BINDING }); all.push(t); return t; }, v = t => t.createView();
    const d = v(tex(DEPTH)), a = v(tex('rgba8unorm')), n = v(tex(HDR)), e = v(tex(HDR)), ao = v(tex('r8unorm')), aoR = v(tex('r8unorm')), air = v(tex(HDR, (w + 1) >> 1, (h + 1) >> 1)), lit = v(tex(HDR)), soft = v(tex(HDR)), mv = v(tex(HDR)), { rush } = keep;
    T = { all, d, a, n, e, ao, aoR, softB: bg(softP, [ub, d, n, aoR]), air, lit, airB: bg(airP, [ub, d, null, null, null, null, smA, cmp, nt.createView(), rep, null, pillars]), hist, bv, aoB: bg(aoP, [ub, d, n]), liB: hist.map(q => grid.map(G => bg(liP, plain ? [ub, d, a, n, null, ao, smA, cmp, nt.createView(), rep] : [ub, d, a, n, e, ao, smA, cmp, nt.createView(), rep, lights, pillars, q, lin, air, ...G]))), taaB: hist.map(q => bg(taaP, [ub, plain ? lit : soft, q, d, lin, mv])), mv, rush, mvB: bg(movP, [ub, inst, wasB, loB, d]), rushB: hist.map(q => bg(rushP, [ub, rushU, q, d, mv, a, n, lin, nt.createView(), rep])), misB: bg(misP, [ub, rushU, bitB, d, nt.createView(), rep, smA, cmp]), dnR: bg(dnP, [rush, lin]), filmR: bg(filmP, [ub, rush, bv[0], lin]), soft, lensB: bg(lensP, [ub, lit, d, lin]), dn: hist.map(q => bg(dnP, [q, lin])), dnB: bv.slice(0, -1).map(q => bg(dnP, [q, lin])), upB: bv.map(q => bg(upP, [q, lin])), film: hist.map(q => bg(filmP, [ub, q, bv[0], lin])) }; }
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  // One frame. cam: {eye, right, up, fwd, fov, focus, dist}
  let then = 0; function draw(cam, time) { const fx = out.fx;
    const th = Math.tan(cam.fov / 2), as = W / H;
    const radius=cam.radius??world.cameraRadius?.(cam.eye);
    const near = radius!=null && radius<.72 ? roomNear(radius,th,as) : .3, V = view(cam.eye, cam.right, cam.up, cam.fwd), P = new Float32Array([1 / th / as, 0, 0, 0, 0, 1 / th, 0, 0, 0, 0, 0, -1, 0, 0, near, 0]), vp = mul(P, V), i = frame % (W < OW * .9 ? 32 : 16) + 1, jx = (halton(i, 2) - .5) * 2 / W, jy = (halton(i, 3) - .5) * 2 / H;
    const az = S.sunAngle * Math.PI / 180, el = S.sunHeight * Math.PI / 180, sun = norm([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]), sr = norm(cross([0, 1, 0], sun)), su = cross(sun, sr);
    // shadow reach moves in steps, so shadows hold still while you zoom. The wide one is kept between frames and redrawn only when the view leaves it.
    const stepUp = (v, base, k) => base * Math.pow(k, Math.ceil(Math.log(v / base) / Math.log(k) - 1e-6)), r0 = stepUp(Math.min(Math.max(cam.dist * .62, 45), 1300), 45, 1.18), want = Math.min(Math.max(cam.dist * 2.6, 900), 8200), wide = stepUp(want, 900, 1.3) * 1.1, cell = wide / 10;
    const shade = (r, snap) => { const c = cam.focus, a = Math.round(dot(c, sr) / snap) * snap, b = Math.round(dot(c, su) / snap) * snap, z = Math.round(dot(c, sun) / snap) * snap, D = 9000; return { r, a, b, z, sr, su, sun, at:frame, m: new Float32Array([sr[0] / r, su[0] / r, -sun[0] / (2 * D), 0, sr[1] / r, su[1] / r, -sun[1] / (2 * D), 0, sr[2] / r, su[2] / r, -sun[2] / (2 * D), 0, -a / r, -b / r, (z + D) / (2 * D), 1]) }; };
    const tag = [wide, Math.round(dot(cam.focus, sr) / cell), Math.round(dot(cam.focus, su) / cell), Math.round(dot(cam.focus, sun) / cell), Math.round(az * 1200), Math.round(el * 1200)].join();
    const soften=world.staggerSun && !reset;
    const redo=!far || frame-far.at >= (wide<2600?6:90) ||
      (far.tag!==tag && !(soften && holdSun(far,wide,cell,frame,cam.focus,sun)));
    if(redo)far={...shade(wide,cell),tag};
    const r1 = far.r, sh = [shade(r0, 2 * r0 / SM).m, far.m];
    // the light grid follows the view in whole cells; the sun's picture is redrawn only when the view leaves it, and gathering stops once it has settled
    let lookAgain = false, gather = false; const rb0 = stepUp(Math.min(Math.max(cam.dist * .62, 45), 1300), 45, 1.5), cs = 2.4 * rb0 / 48, at = [Math.round(cam.focus[0] / cs) * cs - 24 * cs, Math.round(cam.focus[1] / cs) * cs - 6 * cs, Math.round(cam.focus[2] / cs) * cs - 24 * cs, cs];
    if (S.bounce > 0) { const R = rb0 * 1.45, step = rb0 / 6, seen = [R, Math.round(dot(cam.focus, sr) / step), Math.round(dot(cam.focus, su) / step), Math.round(dot(cam.focus, sun) / step), Math.round(az * 1200), Math.round(el * 1200)].join();
      if(!V0.n)V0.at=at;
      if(seen!==V0.seen && !(soften && V0.n && holdSun(V0.shot,R,step,frame,cam.focus,sun,true))){
        lookAgain=true;V0.seen=seen;V0.shot=shade(R,step);
        dev.queue.writeBuffer(seeU,0,V0.shot.m);
      }
      const tag=at.join()+V0.seen;
      if(tag!==V0.tag){V0.tag=tag;V0.left=70;}
      // Unproject the cached colour and depth using the same basis that
      // rendered them. Mixing the old image with the new sun displaces GI.
      const basis=world.staggerSun?V0.shot:{sr,su,sun};
      if (V0.left > 0) { gather = true; V0.left--; const keep = V0.n++ ? Math.min(.95, 1 - 1 / (V0.n + 1)) : 0; dev.queue.writeBuffer(gatU, 0, new Float32Array([...at, ...V0.at, ...basis.sr, 0, ...basis.su, 0, ...basis.sun, 0, V0.shot.a, V0.shot.b, V0.shot.z, 0, V0.shot.r, frame % 4096, keep, 0])); V0.at = at; V0.side ^= 1; } } else V0.n = 0;
    const day = Math.min(1, Math.max(0, (S.sky - .6) / .6)), ship = [S.shipX, S.shipY, S.shipZ + Math.sin(time * .02) * 40, 0], g = new Float32Array(132), viv = S.style > .5, warm = viv ? day ? [1.02, .74 + .17 * S.clear, .46 + .28 * S.clear] : [.42, .74, 1.35] : [.95 + .12 * day, .80 - .05 * day, .66 - .15 * day]; g.set(vp, 0); g.set(pvp || vp, 16); g.set(sh[0], 32); g.set(sh[1], 48);
    g.set([...cam.eye, time, ...cam.right.map(v => v * th * as), cam.lens ?? S.lens, ...cam.up.map(v => v * th), cam.sharp ?? cam.dist, ...cam.fwd, S.clear, ...sun, S.sun, ...warm, S.sky, S.fog / 1000, S.fogHeight, S.fogNoise, S.snow, S.exposure, S.bloom, S.grain, S.wet, W, H, frame, near, jx, jy, r0, r1, ...ship, world.lights.length / 12, world.shafts, S.windows, reset, S.pillars, S.pillarSize, S.pillarHeight, S.torches, WALL.w / 2, WALL.z, WALL.d / 2, WALL.h, viv ? 1 : 0, S.haze, S.vivid, S.contrast, S.textures, S.grainy, S.bumps, S.bounce, ...V0.at], 64); dev.queue.writeBuffer(ub, 0, g);
    const enc = dev.createCommandEncoder(), vis = chunks => chunks; let drawn = 0, batches=0; const marks = [], stamp = n => { if (!timing) return {}; const i = marks.push(n) - 1; return { timestampWrites: { querySet: qs, beginningOfPassWriteIndex: i * 2, endOfPassWriteIndex: i * 2 + 1 } }; };
    // which blocks of the crowd are on screen, and how closely
    const folk = S.crowd > 0 ? world.chunks : [], seen = folk.filter(c => { const R = c.r / th, p = [c.x, c.y, c.z], w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15], x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]; c.far = Math.hypot(c.x - cam.eye[0], cam.eye[1], c.z - cam.eye[2]); return c.shown = w > -c.r && Math.abs(x) < w + R && Math.abs(y) < w + R; });
    // Reuse the squared eye distance across shadow and main passes.
    // Normalized side-plane distances give exact sphere/frustum tests.
    const reach=Math.max(.6,.36/th), slopeX=Math.hypot(1,1/(th*as)),slopeY=Math.hypot(1,1/th);
    const [ex,ey,ez]=cam.eye, fu=dot(cam.focus,sr),fv=dot(cam.focus,su);
    markRanges(draws, ex, ey, ez, reach);
    const inView = cameraTest(vp, slopeX, slopeY), inSun=r=>{
      const q=r>r0?far:null,u=q?q.sr:sr,v=q?q.su:su,a=q?q.a:fu,b=q?q.b:fv;
      return d=>{
        if(d.far||(d.near&&d.near<3000&&r>r0))return false;
        const dx=Math.abs(d.x*u[0]+d.y*u[1]+d.z*u[2]-a);
        const dy=Math.abs(d.x*v[0]+d.y*v[1]+d.z*v[2]-b);
        if (dx >= r+d.r || dy >= r+d.r) return false;
        if (d.rx === undefined) return true;
        return dx <= r+d.rx*Math.abs(u[0])+d.ry*Math.abs(u[1])+d.rz*Math.abs(u[2]) &&
               dy <= r+d.rx*Math.abs(v[0])+d.ry*Math.abs(v[1])+d.rz*Math.abs(v[2]);
      };
    };
    const simple={leaf:420,cyl:300,car:320},plain=d=>{
      if(!d.near||d.near>(d.mesh==='cyl'?2000:4200))return false;
      const threshold=(d.profileDistance??simple[d.mesh]??1e9)*reach;
      if (d.nearest2 !== undefined) return d.nearest2 > threshold*threshold;
      const limit=d.r+threshold;
      return d.eye2>limit*limit;
    };
    out.reach=reach;
    const solids = (p, crowd, lod, keep) => {
      p.setVertexBuffer(0, vb);
      p.setIndexBuffer(ib, 'uint32');
      // Rejoin only touching visible spans that use the exact same mesh.
      // Culling a middle span leaves a hole, never a change of instance ID.
      let pending, start = 0, count = 0, next = 0;
      function flush() {
        if (!count) return;
        p.drawIndexed(pending.count, count, pending.first, 0, start);
        batches++; drawn += pending.count / 3 * count;
        count = 0;
      }
      function put(m, n, at, room) {
        if (!n) return;
        // Join on the original span boundary. A trimmed end between two
        // visible neighbours stays in the draw, avoiding an extra call.
        if (pending !== m || at !== next) { flush(); pending = m; }
        next = at + n;
        let end = next;
        if (room && keep === inView) {
          if (!visibleRoomSpan(room, keep)) return;
          at = room.first;
          end = room.end;
        }
        if (!count) start = at;
        count = end - start;
      }
      for (const d of draws) {
        if (d.r && !keep(d)) continue;
        const low = MESH[d.mesh + '~'];
        if (d.live !== undefined) {
          put(MESH[d.mesh], d.live, d.first);
          put(low || MESH[d.mesh], d.back, d.first + d.count - d.back);
          continue;
        }
        put(low && d.r && plain(d) ? low : MESH[d.mesh], d.count, d.first, d.room);
      }
      for (const c of crowd) {
        const mesh = c.far < lod ? 'person' : c.far < lod * 4.4 ? 'dot' : c.far < 2200 ? 'speck' : 'clump';
        put(MESH[mesh], c.far < 2200 ? c.count : c.count * .5 | 0, c.first);
      }
      flush();
    };
    for (const k of redo ? [0, 1] : [0]) { const p = enc.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: smV[k], depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' }, ...stamp(k ? 'shade2' : 'shade1') }); p.setPipeline(shp); p.setBindGroup(0, shB[k]); solids(p, k ? [] : folk.filter(c => c.far < 340 && c.shown), 60, inSun(k ? r1 : r0)); p.end(); }
    if (lookAgain) { const q = V0.shot, p = enc.beginRenderPass({ colorAttachments: [0, 1].map(i => ({ view: see[i], loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] })), depthStencilAttachment: { view: see[2], depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' } }); p.setPipeline(seeP); p.setBindGroup(0, seeB); solids(p, [], 60, world.staggerSun ? d=>inBounce(q,d) : d => !(d.near && d.near < 950) && !d.mover && Math.abs(dot([d.x, d.y, d.z], sr) - q.a) < q.r + d.r && Math.abs(dot([d.x, d.y, d.z], su) - q.b) < q.r + d.r); p.end(); }
    if (gather) { const p = enc.beginComputePass(); p.setPipeline(gatP); p.setBindGroup(0, gatB[V0.side ^ 1]); p.dispatchWorkgroups(12, 5, 12); p.end(); }
    { const p = enc.beginRenderPass({ colorAttachments: [T.a, T.n, T.e].map(v => ({ view: v, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] })), depthStencilAttachment: { view: T.d, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' }, ...stamp('solids') }); p.setPipeline(geo); p.setBindGroup(0, geoB); solids(p, seen, 110, inView); p.end(); }
    const pass = (view, pipe, group, o = {}) => { const p = enc.beginRenderPass({ colorAttachments: [{ view, loadOp: o.keep ? 'load' : 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }], ...(o.t ? stamp(o.t) : {}) }); p.setPipeline(pipe); p.setBindGroup(0, group); if (o.k !== undefined) p.setBlendConstant([o.k, o.k, o.k, 1]); p.draw(3); p.end(); };
    { const p = enc.beginRenderPass({ colorAttachments: [{ view: T.mv, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }] }); p.setPipeline(movP); p.setBindGroup(0, T.mvB); p.setVertexBuffer(0, vb); p.setIndexBuffer(ib, 'uint32'); for (const d of own) { const m = MESH[d.mesh], n = d.live ?? (fx ? d.count : 0); if (n) p.drawIndexed(m.count, n, m.first, 0, d.first); } p.end(); }
    const now = frame & 1, old = now ^ 1; pass(T.aoR, aoP, T.aoB, { t: 'gaps' }); pass(T.ao, softP, T.softB); if (!plain) pass(T.air, airP, T.airB, { t: 'mist' }); pass(T.lit, liP, T.liB[old][V0.side], { t: 'light' }); glassPass?.(enc,T,cam.eye); if (!plain) pass(T.soft, lensP, T.lensB, { t: 'lens' }); pass(T.hist[now], taaP, T.taaB[old]);
    if (fx) { // the shutter stays open equally long whatever the frame rate
      const n = Math.min(fx.n, BITS), J = fx.jets, u = new Float32Array(56), gap = time - then; u.set([gap > .0005 && gap < .2 ? Math.min(4, S.motion / 60 / gap) : 0, J.length, 1, 0, OW, OH, 0, 0]); J.forEach((j, i) => u.set(j, 8 + i * 12)); dev.queue.writeBuffer(rushU, 0, u); if (n) dev.queue.writeBuffer(bitB, 0, fx.bits, 0, n * 16); pass(T.rush, rushP, T.rushB[now], { t: 'rush' });
      if (n) { const p = enc.beginRenderPass({ colorAttachments: [{ view: T.rush, loadOp: 'load', storeOp: 'store' }], ...stamp('mistbits') }); p.setPipeline(misP); p.setBindGroup(0, T.misB); p.draw(6, n); p.end(); } } then = time;
    if (!plain) { pass(T.bv[0], dnP, fx ? T.dnR : T.dn[now]); for (let q = 1; q < T.bv.length; q++) pass(T.bv[q], dnP, T.dnB[q - 1]); for (let q = T.bv.length - 1; q > 0; q--) pass(T.bv[q - 1], upP, T.upB[q], { keep: true, k: .56 }); }
    pass(ctx.getCurrentTexture().createView(), filmP, fx ? T.filmR : T.film[now], { t: 'film' }); enc.copyBufferToBuffer(inst, lo * 48, wasB, 0, (hi - lo) * 48);
    if (timing && !reading) { enc.resolveQuerySet(qs, 0, marks.length * 2, qb, 0); enc.copyBufferToBuffer(qb, 0, rb, 0, 192); }
    dev.queue.submit([enc.finish()]);
    const sample=out.frameSample;
    const measured=sample?.submit(performance.now(),drawn,batches,W,H,redo,lookAgain);
    if (timing && !reading) { reading = true; rb.mapAsync(GPUMapMode.READ).then(() => { const t = new BigUint64Array(rb.getMappedRange()); const ms = Number(t[marks.length * 2 - 1] - t[0]) / 1e6; marks.forEach((n, i) => { const v = Number(t[i * 2 + 1] - t[i * 2]) / 1e6; if (v >= 0 && v < 1000) out.steps[n] = out.steps[n] ? out.steps[n] * .9 + v * .1 : v; }); if (ms > 0 && ms < 1000) out.ms = out.ms ? out.ms * .9 + ms * .1 : ms; rb.unmap(); reading = false;
      if(measured)sample.gpu(ms); }).catch(() => { reading = false; }); }
    pvp = vp; frame++; reset = 0; out.tris = drawn; out.batches=batches;
  }
  const out = { // the drone in use wears a fine skin that can dent (models.js); with nothing given the plain shapes come back
    skin(v, i, at, names) { if (v) { dev.queue.writeBuffer(vb, SKIN.point * 24, v); dev.queue.writeBuffer(ib, SKIN.corner * 4, i.map(e => e + SKIN.point)); } for (const n of names) { const m = plainMesh[n] ??= MESH[n]; MESH[n] = !v ? m : { first: SKIN.corner + (at[n]?.[0] ?? 0), count: at[n]?.[1] ?? 0 }; } },
    reskin(at, v) { dev.queue.writeBuffer(vb, (SKIN.point + at) * 24, v); },
    fx: null, hasTimestamps: timing, frameSample: null, drawOf: i => draws.find(d => d.r && !d.mover && i >= d.first && i < d.first + d.count), moveMany(i, a) { dev.queue.writeBuffer(inst, i * 48, a); }, move(i, a) { dev.queue.writeBuffer(inst, i * 48, new Float32Array(a)); }, draw, size, dev, errs, steps: {}, ms: 0, tris: 0, cut() { reset = 1; pvp = null; }, idle: () => dev.queue.onSubmittedWorkDone(), get w() { return OW; }, get h() { return OH; }, get inner() { return [W, H]; } }; return out;
}
