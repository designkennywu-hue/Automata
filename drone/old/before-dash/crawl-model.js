// The Crawl drone, from the reference picture: a black armoured wedge on six arched legs with spiked feet. Front is -z.
import * as T from 'three'; import { HIPS, REACH } from './crawl.js';
const mat = (color, metalness, roughness, o = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...o }), PLATE = mat(0x2b3034, .35, .5, { flatShading: true }), DARK = mat(0x15171a, .3, .6), STEEL = mat(0x4a4f52, .55, .38), WORN = mat(0x7a7358, .5, .45), LENS = mat(0x0b0d10, .2, .12);
export function buildCrawler() {
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const put = (g, m, p, to, r) => { const o = new T.Mesh(g, m); o.position.set(...p); if (r) o.rotation.set(...r); o.castShadow = o.receiveShadow = true; to.add(o); return o; }, box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), Y = new T.Vector3(0, 1, 0);
  const seam = (a, b, to, r = .0055) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), o = put(cyl(r, r, p.distanceTo(q), 6), WORN, p.clone().add(q).multiplyScalar(.5).toArray(), to); o.quaternion.setFromUnitVectors(Y, q.sub(p).normalize()); return o; };
  // flat plates joined ring to ring; every ring has the same number of corners
  const loft = R => { const P = [], n = R[0].length, tri = (a, b, c) => P.push(...a, ...b, ...c); for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) { const a = R[i][k], b = R[i][(k + 1) % n], c = R[i + 1][(k + 1) % n], d = R[i + 1][k]; tri(a, c, b); tri(a, d, c); } for (const [r, w] of [[R[0], 1], [R.at(-1), 0]]) for (let k = 1; k + 1 < n; k++) w ? tri(r[0], r[k], r[k + 1]) : tri(r[0], r[k + 1], r[k]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const ring = (z, tw, ty, sw, sy, bw, by) => [[-tw, ty, z], [-sw, sy, z], [-bw, by, z], [bw, by, z], [sw, sy, z], [tw, ty, z]];
  const hull = [ring(-.70, .085, .05, .115, -.03, .09, -.17), ring(-.48, .11, .17, .24, .02, .15, -.21), ring(.12, .235, .32, .43, .06, .23, -.2), ring(.46, .17, .30, .37, .05, .2, -.15), ring(.62, .10, .20, .22, .03, .13, -.09)];
  put(loft(hull), PLATE, [0, 0, 0], body);
  for (let i = 0; i + 1 < hull.length; i++) for (const k of [0, 1, 4, 5]) seam(hull[i][k], hull[i + 1][k], body); for (const R of hull) { seam(R[0], R[5], body); seam(R[0], R[1], body); seam(R[5], R[4], body); }
  for (const R of hull.slice(0, 4)) for (const e of [-1, 1]) put(cyl(.015, .017, .014, 10), STEEL, [e * (R[5][0] - .03), R[5][1] + .005, R[5][2] + .035], body);
  // nose plate, latch, and the machinery showing under the back
  put(box(.13, .055, .02), DARK, [0, -.015, -.705], body); put(box(.10, .028, .012), LENS, [0, -.015, -.717], body); put(box(.13, .02, .10), STEEL, [0, .315, .33], body); put(box(.06, .012, .045), DARK, [0, .329, .33], body); put(box(.30, .1, .8), DARK, [0, -.2, .02], body);
  for (const e of [-1, 1]) { for (let i = 0; i < 4; i++) put(cyl(.04, .04, .1, 14), i % 2 ? STEEL : DARK, [e * (.12 + i * .025), .06 - i * .05, .60 - i * .02], body, [Math.PI / 2, 0, 0]); put(new T.TorusGeometry(.09, .018, 8, 18, 3.6), DARK, [e * .27, .1, .5], body, [0, Math.PI / 2, 0]); }
  // legs: every part points down its own +z
  const [A, B] = REACH, taper = (w0, h0, w1, h1, z0, z1) => { const q = (w, h, z) => [[-w, h * .55, z], [-w, -h, z], [w, -h, z], [w, h * .55, z], [w * .55, h, z], [-w * .55, h, z]]; return loft([q(w0, h0, z0), q(w1, h1, z1)]); };
  const legs = Array.from({ length: 6 }, () => { const thigh = new T.Group(), shin = new T.Group(); root.add(thigh, shin);
    put(new T.SphereGeometry(.078, 18, 12), DARK, [0, 0, 0], thigh); put(cyl(.05, .05, .17), STEEL, [0, 0, .02], thigh, [0, 0, Math.PI / 2]); put(taper(.045, .05, .062, .068, .07, A - .1), PLATE, [0, 0, 0], thigh); put(box(.10, .03, .24), DARK, [0, -.06, .30], thigh); seam([-.05, .055, .12], [-.062, .068, A - .12], thigh, .004); seam([.05, .055, .12], [.062, .068, A - .12], thigh, .004);
    put(cyl(.078, .078, .19, 22), DARK, [0, 0, A], thigh, [0, 0, Math.PI / 2]); put(cyl(.05, .05, .21, 18), STEEL, [0, 0, A], thigh, [0, 0, Math.PI / 2]); put(cyl(.022, .022, .222, 12), DARK, [0, 0, A], thigh, [0, 0, Math.PI / 2]);
    put(taper(.07, .085, .078, .10, -.07, .09), PLATE, [0, .035, 0], shin); put(box(.07, .07, .2), DARK, [0, 0, .12], shin); put(taper(.082, .078, .06, .055, .16, .60), PLATE, [0, .005, 0], shin); for (const e of [-1, 1]) { seam([e * .046, .084, .17], [e * .034, .061, .59], shin, .004); put(box(.014, .05, .26), DARK, [e * .078, -.015, .36], shin); } for (const z of [.2, .55]) put(cyl(.012, .012, .012, 10), STEEL, [0, .08 - z * .03, z], shin);
    put(cyl(.032, .032, .16, 12), STEEL, [0, 0, .66], shin, [Math.PI / 2, 0, 0]); put(taper(.05, .05, .012, .012, .71, B - .02), PLATE, [0, 0, 0], shin); put(cyl(.014, .008, .03, 8), DARK, [0, 0, B - .012], shin, [Math.PI / 2, 0, 0]); return { thigh, shin }; });
  return { root, body, legs }; }
