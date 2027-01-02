// The damage picture: an outline diagram of the vehicle from straight above, traced from its own model and cut into its parts.
// The drawing never changes; each part only takes the colour of its health.
import { BackSide } from 'three'; import { RED } from './damage.js';
const N = 396, PAD = 14, SHOWN = 132;
// look down on the whole model once: for every dot, which part is on top and how high it is
export function lookDown(W) { if (W.above) return W.above;
  const seen = W.meshes.filter(({ o }) => { const m = [].concat(o.material)[0]; if (m.side === BackSide || m.transparent && m.opacity < .05) return false; for (let q = o; q && q !== W.root; q = q.parent) if (!q.visible) return false; return true; });
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const { g } of seen) { const R = g.attributes.rest.array; for (let i = 0; i < R.length; i += 4) { x0 = Math.min(x0, R[i]); x1 = Math.max(x1, R[i]); z0 = Math.min(z0, R[i + 2]); z1 = Math.max(z1, R[i + 2]); } }
  const k = (N - PAD * 2) / Math.max(x1 - x0, z1 - z0), ox = N / 2 - (x0 + x1) / 2 * k, oz = N / 2 - (z0 + z1) / 2 * k, high = new Float32Array(N * N).fill(-1e9), id = new Int8Array(N * N).fill(-1), parts = W.rig.parts, taken = new Set(W.meshes.map(m => m.part));
  const whose = (x, y, z) => { let b = 0, m = 1e9; for (let i = 0; i < parts.length; i++) { if (taken.has(i)) continue; const [, , a, r] = parts[i], l = ((x - a[0]) / r[0]) ** 2 + ((y - a[1]) / r[1]) ** 2 * .3 + ((z - a[2]) / r[2]) ** 2; if (l < m) { m = l; b = i; } } return b; };
  for (const { g, part } of seen) { const R = g.attributes.rest.array, I = g.index?.array, n = I ? I.length : R.length / 4; for (let t = 0; t < n; t += 3) { const [a, b, c] = [0, 1, 2].map(q => (I ? I[t + q] : t + q) * 4), ax = R[a] * k + ox, az = R[a + 2] * k + oz, bx = R[b] * k + ox, bz = R[b + 2] * k + oz, cx = R[c] * k + ox, cz = R[c + 2] * k + oz, D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(D) < 1e-6) continue;
      const uy = R[b + 1] - R[a + 1], vy = R[c + 1] - R[a + 1];
      for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz))), je = Math.min(N - 1, Math.max(az, bz, cz)); j <= je; j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), ie = Math.min(N - 1, Math.max(ax, bx, cx)); i <= ie; i++) { const v = ((i - ax) * (cz - az) - (cx - ax) * (j - az)) / D, w = ((bx - ax) * (j - az) - (i - ax) * (bz - az)) / D; if (v < -1e-4 || w < -1e-4 || v + w > 1.0001) continue; const y = R[a + 1] + uy * v + vy * w, p = j * N + i; if (y <= high[p]) continue; high[p] = y; id[p] = part >= 0 ? part : -2; } } }
  for (let p = 0; p < N * N; p++) if (id[p] === -2) id[p] = whose((p % N - ox) / k, high[p], ((p / N | 0) - oz) / k);
  return W.above = { id }; }

// the parts in the red are drawn on a sheet of their own, which beats
let beat, pen2, chart, canvas, pen, names = [], now = new Int8Array(N * N);
function begin() { const style = document.createElement('style'); style.textContent = '@keyframes hurt{0%,100%{opacity:1}50%{opacity:.18}}@media(prefers-reduced-motion:reduce){canvas+canvas.hurt{animation:none!important}}'; document.head?.append(style);
  beat = document.createElement('canvas'); beat.className = 'hurt'; beat.width = beat.height = N; beat.style.cssText = `position:absolute;left:0;top:0;width:${SHOWN}px;height:${SHOWN}px;pointer-events:none;animation:hurt 1s ease-in-out infinite`; pen2 = beat.getContext('2d'); chart = document.createElement('div'); chart.style.position = 'relative';
  canvas = document.createElement('canvas'); canvas.width = canvas.height = N; canvas.style.cssText = `width:${SHOWN}px;height:${SHOWN}px;display:block`; canvas.setAttribute('role', 'img'); pen = canvas.getContext('2d');
canvas.onmousemove = e => { const i = now[(e.offsetY / SHOWN * N | 0) * N + (e.offsetX / SHOWN * N | 0)]; canvas.title = names[i] ?? ''; }; }
const hue = h => { const H = (150 - 145 * Math.min(1, h * 1.15)) / 60, L = h ? .46 : .50, C = (1 - Math.abs(2 * L - 1)) * (h ? .72 : .12), X = C * (1 - Math.abs(H % 2 - 1)), m = L - C / 2; return (H < 1 ? [C, X, 0] : H < 2 ? [X, C, 0] : [0, C, X]).map(e => (e + m) * 255); };
// each part is an outline this many dots thick, filling with its colour the more it is hurt
const R = 4, NEAR = Array.from({ length: 12 }, (_, i) => Math.round(Math.cos(i * Math.PI / 6) * R) + Math.round(Math.sin(i * Math.PI / 6) * R) * N);
export function drawParts(W, D) { if (!chart) begin();
  const { id } = lookDown(W), tone = D.parts.map(p => hue(p.hurt)), img = pen.createImageData(N, N), A = img.data, img2 = pen2.createImageData(N, N), A2 = img2.data; now = id; names = D.parts.map(p => p.name + (p.gone ? ', torn off' : p.hurt ? `, ${Math.round(p.hurt * 100)}% damaged` : ''));
  for (let j = R; j < N - R; j++) for (let i = R; i < N - R; i++) { const p = j * N + i, m = id[p]; if (m < 0) continue; const line = NEAR.some(e => id[p + e] !== m), full = D.parts[m].hurt; if (!line && !full) continue; const o = p * 4, c = tone[m], Q = full >= RED ? A2 : A; Q[o] = c[0]; Q[o + 1] = c[1]; Q[o + 2] = c[2]; Q[o + 3] = line ? 255 : 20 + 200 * Math.min(1, full); }
  pen.putImageData(img, 0, 0); pen2.putImageData(img2, 0, 0); if (!chart.firstChild) chart.append(canvas, beat); const bad = names.filter((_, i) => D.parts[i].hurt > 0); canvas.setAttribute('aria-label', 'Damage: ' + (bad.join('; ') || 'none')); return chart; }
