// The Garrison wall's measurements, shared by its parts and its light. L length, H height, TOE how far the foot may reach.
// u: metres along the wall. v: metres out from its front line (+ the lower city, - behind the wall). y: metres above the real ground.
// HALL: the armory; its three doors, each w wide and dh high, stand on its floor at height y.
export const L = 1800, H = 320, TOE = 62, HALL = { half: 350, y: 70, h: 130, deep: 200, doors: [-220, 0, 220], w: 130, dh: 96 };
export const HALLBOX = { x: 0, y0: 10 + HALL.y, z1: 6360 - 30, half: HALL.half, h: HALL.h, deep: HALL.deep, doors: HALL.doors, w: HALL.w };
// One source of truth for wheel position and tyre marks on the apron.
export const TUG = { x:403.953, y:330.003, z:6261.931, a:Math.PI*.53, halfTrack:.718 };
// the wall is one thick building: its front at v 0, its back at BACK. Its roof is the airfield.
export const BACK = -290;
// NOTCH: where the wall's roof is cut away behind the runway, from v -188 to BACK. The narrow ones are open to the ground; the wide middle one steps down in terraces.
export const NOTCH = [[-800, -745], [-600, -530], [-330, 330], [500, 570], [730, 790]], REAR = -188;
// BAY: the hangar that joins the armory's back (v0) to the valley behind (v1). Its floor is the armory's floor; clear inside half either side, h high.
export const BAY = { half: 74, v0: -230, v1: -440, y: 70, h: 60 };
// PIT: everything behind the wall stands on the real ground, y 0, down here. The far valley runs on beyond it, |u| < far.u, to far.v.
export const PIT = { u: 1350, v0: -262, v1: -1900, far: { u: 430, v: -3400 } };
// VALLEY: the low city between the two rims. RING: a half ring that spans it, standing on straight legs up to cy.
export const VALLEY = { u: 430, v0: -440, v1: -1900 }, RING = { u: 0, v: -1250, R: 415, r: 255, cy: 90, deep: 90 };
// MASSES: the building districts of the rims. Each fills u0..u1 by v1..v0 from the ground to top; between them run canyons 45 to 70 m wide, open to the ground.
export const MASSES = [['Wa', -880, -440, -360, -650, 320], ['Wb', -900, -450, -715, -1010, 285], ['Wc', -870, -440, -1075, -1440, 395], ['Wd', -880, -430, -1505, -1900, 340], ['Wx', -1350, -945, -360, -800, 350], ['Wy', -1350, -965, -865, -1260, 430], ['Wz', -1350, -940, -1325, -1900, 380],
  ['Ea', 440, 860, -360, -575, 300], ['Eb', 440, 830, -640, -1000, 318], ['Ec', 430, 880, -1065, -1400, 360], ['Ed', 450, 870, -1465, -1900, 300], ['Ex', 925, 1350, -360, -760, 400], ['Ey', 895, 1350, -825, -1240, 340], ['Ez', 945, 1350, -1305, -1900, 420]].map(([id, u0, u1, v0, v1, top]) => ({ id, u0, u1, v0, v1, top }));
// what stands on the roofs: the radar fortress on Eb, the citadel on Wa (each keeps r metres round its middle)
export const FORT = { u: 635, v: -820, y: 318, r: 165 }, CITADEL = { u: -650, v: -505, y: 320, r: 150 };
// ---- the lower city, in front: a grid. The road on u 0 is its main street; the slum GATE stands over it, the DOME fills one great block.
export const AV = [-1030, -810, -600, -382, -180, 0, 180, 400, 590, 810, 1030], ST = [108, 300, 480, 670, 860, 1050, 1240];
export const DOME = { u: -596, v: 670, r: 150, u0: -810, u1: -382, v0: 480, v1: 860 }, GATE = { u0: -180, u1: 180, v0: 670, v1: 860, w: 38, h: 78, top: 270 };
// ---- roads and tracks into the inner city. Each is given by its place across the valley at every v, and its height there.
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const WAYEND = -3380, STATION = { u: 184, v0: -1046, v1: -1166, half: 13 }, SLIP = { v0: -1004, v1: -1182 };
// WEST: the expressway, EAST: the railway, both through tunnels under the wall. AXIS: the armory's own railway, out from under the hangar. CROSS: a high road from canyon to canyon, given by u.
export const WEST = { half: 12.6, u: v => mix(-382, -184, ease((-600 - v) / 400)), y: 11 }, EAST = { half: 5.2, u: v => mix(mix(356, 380, ease(-v / 240)), 184, ease((-600 - v) / 400)), y: 9.4 };
export const AXIS = { half: 5.2, u: () => 0, y: v => 42 + .0095 * (v + 512), v0: -470 }, CROSS = { half: 6.2, y: 52, u0: -982, u1: 912, v: u => -1026 + mix(0, u < 0 ? -15 : -6, ease((Math.abs(u) - 290) / 130)), piers: [-880, -806, -732, -658, -584, -510, -438, -376, -290, -218, -150, -76, 76, 150, 218, 290, 376, 446, 520, 594, 668, 742, 816] };
// is this spot of the valley taken by one of them?
export const onWay = (u, v, r = 0) => Math.abs(u - WEST.u(v)) < WEST.half + 2.6 + r || Math.abs(u - EAST.u(v)) < EAST.half + 2.6 + r || v < STATION.v0 + 8 && v > STATION.v1 - 8 && Math.abs(u - STATION.u) < STATION.half + 4 + r || v < SLIP.v0 && v > SLIP.v1 - 4 && Math.abs(u + 184) < 21.6 + r || Math.abs(v - CROSS.v(u)) < CROSS.half + 2.4 + r || CROSS.piers.some(p => Math.abs(u - p) < 5 + r && Math.abs(v - CROSS.v(p)) < 13 + r);
