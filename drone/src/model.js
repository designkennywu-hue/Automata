// The survey drone, from the blueprint: four guarded rotors, a cream shell, a mapping camera slung under the nose (-z).
import * as T from 'three'; import { tag, hollow, unit, bolts, socket, motor, brain, pack, finish, taking } from './modules.js';
// the same kind of surfaces as every other drone: real paint, plastic and metal, no ink lines
const mat = (color, roughness, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o }), CREAM = mat(0xc8b797, .46, .04), DARK = mat(0x3c3f45, .46, .3, { userData: { stuff: 'CARBON' } }), BLACK = mat(0x1e2024, .6, .2), ORANGE = mat(0xf0801f, .42, .05), GLOW = new T.MeshBasicMaterial({ color: 0xffa02e }), GLASS = new T.MeshPhysicalMaterial({ color: 0x2a1408, roughness: .06, clearcoat: 1, emissive: 0x5a2000 });
const PARTS = { hull: mat(0x54585f, .55, .3), dark: DARK, steel: mat(0x8b8f94, .38, .6), round: mat(0x6a6e75, .42, .5) };
// the same model built a step at a time (stepsDrone), so a page can spread the work over a few pictures, or all at once (buildDrone)
export const buildDrone = (kits = false) => finish(stepsDrone(kits));
export function* stepsDrone(kits = false) {
  const root = new T.Group(), body = new T.Group(), rotors = []; root.add(body); root.userData.modular = true; yield;
  const add = (g, m, p, to = body) => { const o = new T.Mesh(g, m); o.position.set(...p); o.castShadow = true; to.add(o); return o; }; yield;
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), lathe = (P, n = 56, a, b) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n, a, b), cyl = (r0, r1, h, n = 28) => new T.CylinderGeometry(r0, r1, h, n); yield;
  const slab = (P, h, b) => { const s = new T.Shape(P.map(p => new T.Vector2(p[0], -p[1]))), g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return g; }, both = P => [...P, ...P.map(([x, z]) => [-x, z]).reverse()]; yield;
  // shell
  add(hollow(slab(both([[.13, -.62], [.17, -.50], [.17, -.36], [.31, -.15], [.31, .15], [.17, .36], [.17, .50], [.13, .62]]), .14, .045), .022), CREAM, [0, -.09, 0]); yield;
  add(slab(both([[.10, -.42], [.20, -.14], [.20, .16], [.10, .44]]), .05, .04), CREAM, [0, .10, 0]); yield;
  add(slab(both([[.10, -.18], [.115, -.16], [.115, .28], [.10, .30]]), .012, .006), DARK, [0, .185, 0]); yield;
  for (let i = 0; i < 5; i++) add(box(.13, .008, .014), BLACK, [0, .208, .12 + i * .032]); yield;
  add(box(.13, .02, .03), ORANGE, [0, .188, -.29]); add(box(.11, .02, .03), ORANGE, [0, .185, .40]); yield;
  add(box(.15, .03, .03), GLOW, [0, .025, -.66]); add(box(.13, .03, .03), GLOW, [0, .025, .66]); add(box(.17, .025, .05), BLACK, [0, .095, -.60]); yield;
  for (const e of [-1, 1]) { add(box(.03, .09, .17), DARK, [e * .355, .0, 0]); add(box(.05, .025, .08), BLACK, [e * .27, .1, -.03]); tag(add(box(.10, .05, .5), DARK, [e * .12, -.165, .05]), 'Mount'); } yield;
  // the shell comes apart on its joints: the tail is the end of the battery, the back lifts off, and a rail is bolted underneath
  yield* taking(root, 'Battery', [[[0, 0, 1], .42]]); yield; yield* taking(root, 'Top cover', [[[0, 1, 0], .062], [[0, 0, -1], .41]], { small: .2 }); yield;
  pack(body, 'Battery', [0, -.02, .17], { w: .22, h: .12, l: .50, end: .495, M: PARTS }, kits); { const B = unit(body, 'Drive unit', [0, -.03, -.23], PARTS); brain(B, [0, .02, 0], .24, .09, .22); B.box('steel', .28, .02, .28, [0, -.05, 0]); bolts(B, [[-.12, -.036, -.12], [.12, -.036, -.12], [-.12, -.036, .12], [.12, -.036, .12]], .012); B.done(); } yield;
  { const B = unit(body, 'Mount', [0, -.145, .05], PARTS); B.box('hull', .34, .02, .56, [0, .01, 0]).box('steel', .30, .02, .05, [0, -.03, -.16]).box('steel', .30, .02, .05, [0, -.03, .16]); bolts(B, [[-.155, 0, -.25], [.155, 0, -.25], [-.155, 0, .25], [.155, 0, .25]], .014); B.done(); } yield;
  // rotors: guard, liner, hub, blades
  const guard = lathe([[.335, -.10], [.375, -.105], [.405, -.075], [.415, .02], [.395, .065], [.36, .088], [.325, .080], [.318, .05], [.318, -.085], [.335, -.10]]), liner = lathe([[.3165, -.09], [.3165, .066]]), arc = lathe([[.408, .042], [.399, .068], [.364, .0925]], 14, -.35, .7), LINE = mat(0x4a4d54, .6, .2, { side: T.DoubleSide }), blade = box(.225, .007, .075); blade.rotateX(.42); blade.translate(.165, 0, 0); yield;
  const haze = new T.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }); ORANGE.side = T.DoubleSide; yield;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = new T.Group(); p.position.set(sx * .60, .01, sz * .565); body.add(p); const name = `${sz < 0 ? 'Front' : 'Back'} ${sx < 0 ? 'left' : 'right'} rotor`; tag(p, name); add(guard, CREAM, [0, 0, 0], p); add(liner, LINE, [0, 0, 0], p); add(arc, ORANGE, [0, 0, 0], p).rotation.y = Math.atan2(sx, sz * .7);
    for (const [a, m] of [[Math.atan2(sx * .28, sz), GLOW], [Math.atan2(sx, sz * .12), DARK]]) { const q = new T.Group(); q.rotation.y = a; p.add(q); add(box(.15, .075, .02), BLACK, [0, -.025, .408], q); if (m === GLOW) add(box(.10, .036, .02), GLOW, [0, -.025, .415], q); }
    add(box(.12, .02, .05), GLOW, [0, -.112, .30 * sz], p); for (let i = 0; i < 3; i++) { const s = add(box(.64, .014, .022), BLACK, [0, -.075, 0], p); s.rotation.y = i * Math.PI / 3; }
    add(cyl(.066, .08, .13), DARK, [0, -.01, 0], p); add(cyl(.07, .07, .012), ORANGE, [0, .04, 0], p); const spin = new T.Group(); p.add(spin); add(cyl(.062, .066, .035), DARK, [0, .068, 0], spin); for (let i = 0; i < 5; i++) { const b = new T.Group(); b.rotation.y = i * Math.PI * .4; spin.add(b); add(blade, DARK, [0, .02, 0], b); }
    const disc = add(new T.RingGeometry(.07, .312, 40).rotateX(-Math.PI / 2), haze, [0, .03, 0], p); disc.castShadow = false; rotors.push({ spin, way: sx * sz });
    const arm = add(box(.13, .11, .17), CREAM, [sx * .195, -.005, sz * .43]); arm.rotation.y = -sx * sz * .2; tag(arm, name); const B = unit(body, name, [sx * .195, -.005, sz * .43], PARTS, [0, -sx * sz * .2, 0]); socket(B, [-sx * .068, 0, 0], .05, 'x'); B.done(); } yield;
  // the mapping camera hangs on a gimbal, so it stays level while the drone leans
  tag(add(cyl(.10, .13, .10), DARK, [0, -.165, -.52]), 'Camera'); { const B = unit(body, 'Camera', [0, -.13, -.52], PARTS); socket(B, [0, .01, 0], .12, 'y'); B.done(); } const gimbal = new T.Group(); gimbal.position.set(0, -.27, -.56); root.add(gimbal); add(new T.SphereGeometry(.185, 36, 24), CREAM, [0, 0, 0], gimbal); yield;
  const face = new T.Group(); face.rotation.x = -Math.PI / 2; gimbal.add(face); add(cyl(.128, .15, .07, 36), DARK, [0, .155, 0], face); add(cyl(.10, .10, .05, 36), BLACK, [0, .175, 0], face); add(cyl(.088, .088, .006, 36), ORANGE, [0, .199, 0], face); add(new T.SphereGeometry(.08, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .5, 1), GLASS, [0, .197, 0], face); add(new T.SphereGeometry(.016, 10, 8), GLOW, [-.03, .232, -.03], face); yield;
  for (const e of [-1, 1]) { add(box(.022, .03, .075), GLOW, [e * .128, .165, 0], face); add(box(.02, .10, .05), DARK, [e * .182, 0, .02], gimbal); }
  return { root, body, gimbal, rotors, haze, eye: new T.Vector3(0, -.27, -.80) }; }
