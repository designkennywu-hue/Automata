// How a model made of several meshes is written down and set in place. A kit is a list of parts: [mesh, role, near?]. Every part shares the model's origin: middle of the plot, floor at y 0, front towards +z, in metres.
import { MATS, KIND } from './cove-look.js';
// role: [material, colour, kind of surface]. 'wall', 'wall2' and 'cloth' take their colour from the building they are on
export const ROLES = {
  wall: ['field', null, KIND.plaster], wall2: ['field', null, KIND.plaster], cloth: ['field', null, KIND.cloth], cloth2: ['field', [.72, .62, .44], KIND.cloth],
  trim: ['field', [.62, .54, .42], KIND.plaster], stone: ['field', [.50, .44, .35], KIND.deck], tile: ['field', [.05, .30, .32], KIND.tile], paving: ['field', [.46, .385, .285], KIND.road],
  pane: ['field', [.03, .035, .04], KIND.pane], hole: ['plain', [.016, .014, .013], 0], wood: ['field', [.24, .145, .080], KIND.wood], door: ['field', [.06, .25, .26], KIND.wood],
  copper: ['field', [.16, .36, .31], KIND.steel], steel: ['field', [.42, .40, .36], KIND.steel], rust: ['field', [.44, .20, .09], KIND.steel], teal: ['field', [.030, .225, .250], KIND.steel], orange: ['field', [.78, .235, .030], KIND.steel], yellow: ['field', [.88, .41, .030], KIND.steel], dark: ['plain', [.028, .032, .034], 0], brass: ['plain', [.55, .36, .12], 0],
  leaf: ['leaf', [.12, .155, .055], 0], bark: ['plain', [.16, .11, .075], 0], lit: ['glow', [1, .60, .26], 1.6], litcool: ['glow', [.25, .80, .85], .9], water: ['field', [.02, .3, .27], KIND.sea],
};
// wall colours by style, most common first
export const TINTS = {
  market: [[.66, .50, .32], [.72, .58, .40], [.60, .43, .27], [.78, .68, .52], [.55, .36, .22]], white: [[.86, .82, .73], [.90, .86, .78], [.82, .75, .63], [.84, .72, .56]], hill: [[.74, .63, .47], [.80, .72, .58], [.66, .47, .33], [.70, .56, .40], [.60, .62, .55]], low: [[.62, .47, .32], [.70, .56, .40], [.56, .37, .25], [.50, .46, .38], [.66, .42, .26]],
  avenue: [[.60, .335, .195], [.66, .40, .25], [.54, .29, .165], [.68, .48, .32]], citadel: [[.54, .265, .150], [.60, .32, .19], [.49, .235, .135], [.62, .40, .26]], strip: [[.76, .69, .57], [.82, .78, .69], [.70, .56, .42], [.60, .66, .62]], dock: [[.52, .46, .37], [.60, .50, .37], [.44, .33, .25], [.42, .47, .44]],
};
export const CLOTHS = [[.74, .28, .07], [.80, .46, .10], [.62, .12, .06], [.80, .70, .50], [.08, .30, .32], [.52, .16, .12], [.70, .56, .34], [.78, .34, .05]];
// put: the biome's own (mesh, x, y, z, w, h, d, material, colour, options). far: how far off small parts still show
export function stand(put, kit, x, y, z, rot, o = {}) { const { wall = [.66, .50, .32], wall2 = wall.map(c => c * .82), cloth = CLOTHS[0], cloth2, seed = .5, k = 1, near = 4200, flat, sx = k, sz = k } = o; const own = { wall, wall2, cloth, cloth2 }; for (const [mesh, role, far] of kit) { const R = ROLES[role]; if (!R) throw new Error('no role ' + role); const f = .05 + .9 * seed; put(mesh, x, y, z, sx, k, sz, R[0], own[role] || R[1], { rot, near: far || near, flat, soft: o.soft || role.startsWith('cloth'), seed: R[0] === 'glow' ? R[2] : R[2] ? R[2] + f : seed }); } }
export { MATS, KIND };
