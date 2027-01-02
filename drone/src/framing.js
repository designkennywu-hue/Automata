// How the camera frames each vehicle, shared by the prototype and the city. No graphics.
// blur: how soft the far distance gets, as a share of the picture's height. A small thing seen from close up has a shallow sharp zone, anything from the Rover up has none.
// Kept light on purpose: the user found the first, stronger version too blurry and too slow.
// pull: how much further back the camera sits at top speed. push: a little more under boost.
export const FRAME = {
  palm: { blur: .0034, pull: .12, push: 0 }, vacuum: { blur: .0016, pull: .10, push: .03 }, crawl: { blur: .0011, pull: .16, push: 0 }, scout: { blur: .0010, pull: .20, push: 0 },
  delivery: { blur: .0010, pull: .10, push: .03 }, prowl: { blur: .0008, pull: .18, push: 0 }, rover: { blur: 0, pull: .18, push: .04 }, taxi: { blur: 0, pull: .14, push: .03 },
  dash: { blur: 0, pull: .13, push: .05 }, car: { blur: 0, pull: .10, push: .03 }, strike: { blur: 0, pull: .22, push: 1 }, valkyrie: { blur: 0, pull: .24, push: .07 } };
const CLEAR = { palm: 9, vacuum: 11, crawl: 15, scout: 18, delivery: 15, prowl: 18 }; // out in the open, everything nearer than this many metres stays sharp
const FEEL = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], FAR = 16;
const ease = (r, dt) => 1 - Math.exp(-r * dt), step01 = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function createFraming() {
  let kind = '', pull = 0, blur = 0, open = 1, high = 0, turn = 0; const room = FEEL.map(() => FAR);
  // rush: 0 to 1 of top speed. push: boost, 0 to 1. inside: looking out of the vehicle itself, where a pilot needs to see everything.
  // feel(direction, metres): how far it is to the nearest solid thing that way. One direction a frame is plenty
  return { step(dt, k, rush, push = 0, inside = false, feel = null) {
    const F = FRAME[k], s = rush * rush * (3 - 2 * rush), to = F.pull * s + F.push * push, b = inside ? 0 : F.blur * (1 - .6 * s), fresh = k !== kind; // at speed you need to see where you are going
    if (fresh) { kind = k; pull = 0; blur = b; }
    if (feel && F.blur) { for (let n = fresh ? FEEL.length : 1; n--;) { turn = (turn + 1) % FEEL.length; room[turn] = feel(FEEL[turn], FAR); }
      // indoors or in a tight gap: a low ceiling, or walls close on both sides
      const [up, down, e, w, n, z] = room, now = step01(up, 4, 9) * step01(Math.min(e + w, n + z), 3, 9); open += (now - open) * (fresh ? 1 : ease(1.6, dt)); high += (down - high) * (fresh ? 1 : ease(2, dt)); }
    pull += (to - pull) * ease(to > pull ? 2.2 : 1.4, dt); blur += (b - blur) * ease(3, dt); return 1 + pull; },
    get far() { return 1 + pull; }, get blur() { return blur; }, get open() { return open; },
    // how far in front of the eye the subject really is: it runs ahead of the camera at speed, and the focus has to go with it
    reach: (eye, f, p) => Math.max(.3, (p[0] - eye[0]) * f[0] + (p[1] - eye[1]) * f[1] + (p[2] - eye[2]) * f[2]),
    // where softness begins, for a subject d away. Close behind it in a room; well beyond the ground below it in the open
    from(d) { const near = d * 1.45, wide = Math.max(near, CLEAR[kind] || 0, d + high * 1.5); return near * (wide / near) ** open; },
    // what the lens shaders take: blur = lens * how much smaller 1/z is than 1/from. Nothing in front of the subject is ever blurred
    lens(d) { return blur < 2e-4 ? 0 : -blur * this.from(d); } }; }
