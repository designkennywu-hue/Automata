// The Monument district's plan, in metres. u: right of the axis. v: ahead along it, from the tunnel towards the statue (north). y: above the street.
export const AVENUES = [-590, -380, -165, 165, 380, 590], STREETS = [-480, -300, -105, 95, 290, 440, 610];
// one block is left whole for the square: U0..U1 by V0..V1 between the middles of its streets; its kerbs stand 13.8 m inside that, its lot 18.4 m
export const SQ = { u: 165, v0: -300, v1: 290, kerb: 13.8, lot: 18.4 };
// the tunnel's round mouth on the axis: r inside, its middle cy above the floor. It runs south, then bends west and comes out beside the west avenue.
export const TUNNEL = { v: -108, r: 17, cy: 9, bend: 92, straight: 34, back: -278 };
// the arches where the same structure strides over the two avenues
export const ARCH = { u: 165, half: 20.5, h: 25, v0: -262, v1: -122, leg: 12 };
export const STATUE = { u: 0, v: 208, plinth: 44, h: 156 };
// two flat bridges cross the view: middle of each at v (it may slant by dv from west to east), y of the deck's top, half width, and where they may stand on the ground
export const BRIDGES = [{ v: 122, dv: -10, y: 52, half: 6, piers: [-104, 104] }, { v: -28, dv: 26, y: 118, half: 5, piers: [] }];
export const PROMENADE = 34; // half width of the paved way down the middle, kept clear of everything but people
