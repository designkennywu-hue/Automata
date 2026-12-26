// The survey drone, from the blueprint: four guarded rotors, a cream shell, a mapping camera slung under the nose (-z).
import * as T from 'three'; import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const ramp = new T.DataTexture(new Uint8Array([105, 105, 105, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
const toon = (c, o = {}) => new T.MeshToonMaterial({ color: c, gradientMap: ramp, ...o }), CREAM = toon(0xdccfb6), DARK = toon(0x3c3f45), BLACK = toon(0x1e2024), ORANGE = toon(0xf0801f), GLOW = new T.MeshBasicMaterial({ color: 0xffa02e }), GLASS = new T.MeshPhysicalMaterial({ color: 0x2a1408, roughness: .06, clearcoat: 1, emissive: 0x5a2000 });
const INK = new T.MeshBasicMaterial({ color: 0x17130f, side: T.BackSide }); INK.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(normal)*.0075;'); };
export function buildDrone() {
  const root = new T.Group(), body = new T.Group(), rotors = []; root.add(body);
  const add = (g, m, p, to = body, ink = true) => { const o = new T.Mesh(g, m); o.position.set(...p); o.castShadow = true; to.add(o); if (ink) { const h = g.clone(); h.deleteAttribute('normal'); h.deleteAttribute('uv'); const w = mergeVertices(h, 1e-4); w.computeVertexNormals(); o.add(new T.Mesh(w, INK)); } return o; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), lathe = (P, n = 56, a, b) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n, a, b), cyl = (r0, r1, h, n = 28) => new T.CylinderGeometry(r0, r1, h, n);
  const slab = (P, h, b) => { const s = new T.Shape(P.map(p => new T.Vector2(p[0], -p[1]))), g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return g; }, both = P => [...P, ...P.map(([x, z]) => [-x, z]).reverse()];
  // shell
  add(slab(both([[.13, -.62], [.17, -.50], [.17, -.36], [.31, -.15], [.31, .15], [.17, .36], [.17, .50], [.13, .62]]), .14, .045), CREAM, [0, -.09, 0]);
  add(slab(both([[.10, -.42], [.20, -.14], [.20, .16], [.10, .44]]), .05, .04), CREAM, [0, .10, 0]);
  add(slab(both([[.10, -.18], [.115, -.16], [.115, .28], [.10, .30]]), .012, .006), DARK, [0, .185, 0]);
  for (let i = 0; i < 5; i++) add(box(.13, .008, .014), BLACK, [0, .208, .12 + i * .032], body, false);
  add(box(.13, .02, .03), ORANGE, [0, .188, -.29]); add(box(.11, .02, .03), ORANGE, [0, .185, .40]);
  add(box(.15, .03, .03), GLOW, [0, .025, -.66]); add(box(.13, .03, .03), GLOW, [0, .025, .66]); add(box(.17, .025, .05), BLACK, [0, .095, -.60]);
  for (const e of [-1, 1]) { add(box(.03, .09, .17), DARK, [e * .355, .0, 0]); add(box(.05, .025, .08), BLACK, [e * .27, .1, -.03], body, false); add(box(.10, .10, .5), DARK, [e * .12, -.13, .05]); }
  // rotors: guard, liner, hub, blades
  const guard = lathe([[.335, -.10], [.375, -.105], [.405, -.075], [.415, .02], [.395, .065], [.36, .088], [.325, .080], [.318, .05], [.318, -.085], [.335, -.10]]), liner = lathe([[.3165, -.09], [.3165, .066]]), arc = lathe([[.408, .042], [.399, .068], [.364, .0925]], 14, -.35, .7), LINE = toon(0x4a4d54, { side: T.DoubleSide }), blade = box(.225, .007, .075); blade.rotateX(.42); blade.translate(.165, 0, 0);
  const haze = new T.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }); ORANGE.side = T.DoubleSide;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = new T.Group(); p.position.set(sx * .60, .01, sz * .565); body.add(p); add(guard, CREAM, [0, 0, 0], p); add(liner, LINE, [0, 0, 0], p, false); add(arc, ORANGE, [0, 0, 0], p, false).rotation.y = Math.atan2(sx, sz * .7);
    for (const [a, m] of [[Math.atan2(sx * .28, sz), GLOW], [Math.atan2(sx, sz * .12), DARK]]) { const q = new T.Group(); q.rotation.y = a; p.add(q); add(box(.15, .075, .02), BLACK, [0, -.025, .408], q); if (m === GLOW) add(box(.10, .036, .02), GLOW, [0, -.025, .415], q, false); }
    add(box(.12, .02, .05), GLOW, [0, -.112, .30 * sz], p, false); for (let i = 0; i < 3; i++) { const s = add(box(.64, .014, .022), BLACK, [0, -.075, 0], p, false); s.rotation.y = i * Math.PI / 3; }
    add(cyl(.066, .08, .13), DARK, [0, -.01, 0], p); add(cyl(.07, .07, .012), ORANGE, [0, .04, 0], p, false); const spin = new T.Group(); p.add(spin); add(cyl(.062, .066, .035), DARK, [0, .068, 0], spin); for (let i = 0; i < 5; i++) { const b = new T.Group(); b.rotation.y = i * Math.PI * .4; spin.add(b); add(blade, DARK, [0, .02, 0], b); }
    const disc = add(new T.RingGeometry(.07, .312, 40).rotateX(-Math.PI / 2), haze, [0, .03, 0], p, false); disc.castShadow = false; rotors.push({ spin, way: sx * sz });
    const arm = add(box(.13, .11, .17), CREAM, [sx * .195, -.005, sz * .43]); arm.rotation.y = -sx * sz * .2; }
  // the mapping camera hangs on a gimbal, so it stays level while the drone leans
  add(cyl(.10, .13, .13), DARK, [0, -.15, -.52]); const gimbal = new T.Group(); gimbal.position.set(0, -.27, -.56); root.add(gimbal); add(new T.SphereGeometry(.185, 36, 24), CREAM, [0, 0, 0], gimbal);
  const face = new T.Group(); face.rotation.x = -Math.PI / 2; gimbal.add(face); add(cyl(.128, .15, .07, 36), DARK, [0, .155, 0], face); add(cyl(.10, .10, .05, 36), BLACK, [0, .175, 0], face, false); add(cyl(.088, .088, .006, 36), ORANGE, [0, .199, 0], face, false); add(new T.SphereGeometry(.08, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .5, 1), GLASS, [0, .197, 0], face, false); add(new T.SphereGeometry(.016, 10, 8), GLOW, [-.03, .232, -.03], face, false);
  for (const e of [-1, 1]) { add(box(.022, .03, .075), GLOW, [e * .128, .165, 0], face, false); add(box(.02, .10, .05), DARK, [e * .182, 0, .02], gimbal); }
  return { root, body, gimbal, rotors, haze, eye: new T.Vector3(0, -.27, -.80) }; }
