import { fitsSign } from './ring-clearance.js';
// How an Old Town house is put together: a plot of any four-sided shape, a front with timbers, windows and doors, and one of four roofs. Nothing here knows where a house stands.
import { W, R, B } from './ring-look.js'; import { LEVEL } from './flat.js';
const PI = Math.PI, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const fit = (P, x, z, a, w, d) => { const c = Math.cos(a), s = Math.sin(a), hit = (p, i) => { let q = false; for (let k = 0, j = P.length - 1; k < P.length; j = k++) if ((P[k][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[k][0]) * (p[1] - P[k][1]) / (P[j][1] - P[k][1]) + P[k][0]) q = !q; return q; }; for (let k = 1; k > .3; k -= .04) { let ok = true; for (const u of [-.5, .5]) for (const v of [-.5, .5]) { const X = u * (w * k + .25), Z = v * (d * k + .25); if (!hit([x + X * c + Z * s, z - X * s + Z * c])) ok = false; } if (ok) return k; } return .3; };
export const mid = P => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
// letters as strokes on a frame one wide and 1.4 tall
const TYPE = { A: '0,0 .5,1.4 1,0|.2,.5 .8,.5', B: '0,0 0,1.4 .7,1.4 .9,1.1 .7,.75 0,.75|.7,.75 1,.4 .7,0 0,0', C: '1,1.15 .7,1.4 .3,1.4 0,1.05 0,.35 .3,0 .7,0 1,.25', D: '0,0 0,1.4 .6,1.4 1,1 1,.4 .6,0 0,0', E: '1,0 0,0 0,1.4 1,1.4|0,.72 .75,.72', F: '0,0 0,1.4 1,1.4|0,.72 .75,.72', G: '1,1.15 .7,1.4 .3,1.4 0,1.05 0,.35 .3,0 .7,0 1,.3 1,.65 .6,.65', H: '0,0 0,1.4|1,0 1,1.4|0,.7 1,.7', I: '.5,0 .5,1.4', K: '0,0 0,1.4|1,1.4 0,.6|.3,.85 1,0', L: '0,1.4 0,0 .9,0', M: '0,0 0,1.4 .5,.6 1,1.4 1,0', N: '0,0 0,1.4 1,0 1,1.4', O: '.3,0 0,.35 0,1.05 .3,1.4 .7,1.4 1,1.05 1,.35 .7,0 .3,0', P: '0,0 0,1.4 .7,1.4 1,1.1 .7,.7 0,.7', R: '0,0 0,1.4 .7,1.4 1,1.1 .7,.7 0,.7|.5,.7 1,0', S: '1,1.2 .7,1.4 .3,1.4 0,1.1 .3,.78 .7,.65 1,.35 .7,0 .3,0 0,.2', T: '.5,0 .5,1.4|0,1.4 1,1.4', U: '0,1.4 0,.35 .3,0 .7,0 1,.35 1,1.4', V: '0,1.4 .5,0 1,1.4', W: '0,1.4 .25,0 .5,1 .75,0 1,1.4', J: '1,1.4 1,.35 .7,0 .3,0 0,.35', Q: '.3,0 0,.35 0,1.05 .3,1.4 .7,1.4 1,1.05 1,.35 .7,0 .3,0|.6,.4 1.05,-.1', X: '0,0 1,1.4|0,1.4 1,0', Y: '0,1.4 .5,.7 1,1.4|.5,.7 .5,0', Z: '0,1.4 1,1.4 0,0 1,0' };
export function builder(K) {
  const { put, bake, light, rnd } = K, pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))], jit = (c, k = .12) => { const q = 1 + (rnd() - .5) * 2 * k; return c.map(v => v * q); }, Y = LEVEL;
  // a stretch of wall seen from the street: u metres along from its left end, o metres out, y up
  const plane = (a, b) => { const l = len(a, b), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let f = [-t[1], t[0]]; const G = { a, b, l, t, f, rot: 0, at: (u, o, y) => [a[0] + t[0] * u + f[0] * o, Y + y, a[1] + t[1] * u + f[1] * o] }; G.rot = Math.atan2(-f[0], -f[1]); G.n = [f[0], 0, f[1]]; return G; };
  // the same with its outside turned away from a point
  const facing = (a, b, from) => { const G = plane(a, b), m = lerp(a, b, .5); return (m[0] - from[0]) * G.f[0] + (m[1] - from[1]) * G.f[1] < 0 ? plane(b, a) : G; };
  const wall = (G, u0, u1, y0, y1, id, o = 0, mat = 'wall') => bake(mat, id, [G.at(u0, o, y0), G.at(u1, o, y0), G.at(u1, o, y1), G.at(u0, o, y1)], G.n);
  const lid = (G, u0, u1, o0, o1, y, id, up = -1, mat = 'beam') => bake(mat, id, [G.at(u0, o0, y), G.at(u1, o0, y), G.at(u1, o1, y), G.at(u0, o1, y)], [0, up, 0]);
  // a timber between two points of the wall, standing a little proud
  const beam = (G, u0, y0, u1, y1, w, id, o = 0, d = .05) => { const l = Math.hypot(u1 - u0, y1 - y0) || 1, x = -(y1 - y0) / l * w / 2, y = (u1 - u0) / l * w / 2, P = [[u0 + x, y0 + y], [u1 + x, y1 + y], [u1 - x, y1 - y], [u0 - x, y0 - y]]; bake('beam', id, P.map(p => G.at(p[0], o + d, p[1])), G.n); for (const [i, j, s] of [[0, 1, 1], [3, 2, -1]]) bake('beam', id, [G.at(P[i][0], o, P[i][1]), G.at(P[j][0], o, P[j][1]), G.at(P[j][0], o + d, P[j][1]), G.at(P[i][0], o + d, P[i][1])], [G.t[0] * x * s, y * s, G.t[1] * x * s]); };
  const bar = (G, u0, u1, y0, y1, o0, o1, id, mat = 'beam') => { wall(G, u0, u1, y0, y1, id, o1, mat); lid(G, u0, u1, o0, o1, y1, id, 1, mat); lid(G, u0, u1, o0, o1, y0, id, -1, mat); for (const [u, s] of [[u0, -1], [u1, 1]]) bake(mat, id, [G.at(u, o0, y0), G.at(u, o1, y0), G.at(u, o1, y1), G.at(u, o0, y1)], [G.t[0] * s, 0, G.t[1] * s]); };
  const set = (mesh, G, u, o, y, w, h, d, mat, col, x = {}) => { const p = G.at(u, o, y); put(mesh, ...p, w, h, d, mat, col, { rot: G.rot + (x.turn || 0), ...x }); };
  const FLOWERS = [[.62, .035, .05], [.60, .07, .24], [.55, .10, .40], [.66, .62, .58], [.30, .09, .42], [.64, .20, .05]], GREEN = [.075, .15, .035];
  const words = (G, text, u, y, h, id, o) => { const s = h / 1.4, w = s * .82, gap = s * .42, all = text.length * (w + gap) - gap; let x = u - all / 2; for (const c of text) { if (TYPE[c]) for (const l of TYPE[c].split('|')) { const P = l.split(' ').map(p => p.split(',').map(Number)); for (let i = 0; i + 1 < P.length; i++) { const [p, q] = [P[i], P[i + 1]], e = Math.hypot((q[0] - p[0]) * w, (q[1] - p[1]) * s) || 1, k = h * .05 / e; const m = (a, b, t) => a + (b - a) * t; beamFlat(G, x + m(p[0], q[0], -k) * w, y + m(p[1], q[1], -k) * s, x + m(p[0], q[0], 1 + k) * w, y + m(p[1], q[1], 1 + k) * s, h * .12, id, o); } } x += w + gap; } return all; };
  const beamFlat = (G, u0, y0, u1, y1, w, id, o) => { const l = Math.hypot(u1 - u0, y1 - y0) || 1, x = -(y1 - y0) / l * w / 2, y = (u1 - u0) / l * w / 2; bake('beam', id, [G.at(u0 + x, o, y0 + y), G.at(u1 + x, o, y1 + y), G.at(u1 - x, o, y1 - y), G.at(u0 - x, o, y0 - y)], G.n); };
  function flowers(G, u, o, y, w, col = pick(FLOWERS)) { set('box', G, u, o + .13, y - .2, w, .2, .24, 'plain', pick([[.11, .06, .035], [.05, .06, .05], [.20, .08, .05]])); set('ringgreens', G, u, o + .13, y, w, .62, .62, 'flora', jit(GREEN), { near: 420 }); set('ringbloom', G, u, o + .13, y, w, .85, .85, 'flora', jit(col), { near: 700 }); if (rnd() < .45) set('ringbloom', G, u, o + .19, y - .16, w * .9, .65, .7, 'flora', jit(pick(FLOWERS)), { near: 420 }); }
  function window(G, u, o, y, w, h, st, x = {}) {
    set('ringpane', G, u, o + .012, y, w, h, 1, 'pane', [.03, .035, .04], { near: 1500, seed: x.seed ?? rnd(.001, .999) }); set('ringwin', G, u, o, y, w, h, .07, 'plain', st.sash, { near: 320 });
    if (st.trim !== undefined && !x.bare) { const t = .13; for (const [a, b, c, d] of [[-w / 2 - t, -w / 2, y - t, y + h + t], [w / 2, w / 2 + t, y - t, y + h + t], [-w / 2, w / 2, y + h, y + h + t]]) bake(st.trimMat || 'beam', st.trim, [G.at(u + a, o + .03, c), G.at(u + b, o + .03, c), G.at(u + b, o + .03, d), G.at(u + a, o + .03, d)], G.n); bar(G, u - w / 2 - t, u + w / 2 + t, y - t, y, o, o + .11, st.trim, st.trimMat); }
    if (st.shut && !x.noshut) set('ringshutters', G, u, o + .03, y - .02, w, h + .04, .06, 'plain', st.shut, { near: 900 }); if (x.flowers) flowers(G, u, o + .04, y - .04, w * 1.12, x.col);
  }
  function door(G, u, o, st, wide = 1.15, h = 2.25) { const arch = rnd() < .55 || wide > 2; if (arch) { set('ringarchfill', G, u, o + .015, 0, wide * 1.22, h * 1.12, 1, 'plain', [.025, .02, .016], { near: 900 }); set('ringplanks', G, u, o + .02, 0, wide * 1.22, h * 1.12, .07, 'plain', st.door, { near: 900 }); set('ringarch', G, u, o, 0, wide * 1.35, h * 1.2, .15, 'stone', [.42, .27, .20], { near: 900 }); } else { set('ringdoor', G, u, o, .1, wide, h, .1, 'plain', st.door, { near: 900 }); if (rnd() < .5) set('ringpane', G, u, o + .06, h * .66, wide * .55, h * .27, 1, 'pane', [.03, .03, .03], { near: 900 }); } set('box', G, u, o + .22, 0, wide * 1.25, .12, .5, 'stone', [.36, .30, .25]); }
  const lamp = (G, u, o, y) => { set('ringwall', G, u, o, y, 1, 1, 1, 'plain', [.016, .017, .018], { near: 420 }); set('ringwallglass', G, u, o, y, 1, 1, 1, 'glow', [1, .62, .26], { seed: 2.6, near: 1300 }); const p = G.at(u, o + .75, y - .75); light(...p, 13, [1, .56, .22], 26, { soft: .8 }); };
  const NAMES = ['VINS', 'CAVE', 'CAFE', 'TEA', 'BOOKS', 'BAKERY', 'WINSTUB', 'CHEESE', 'FLOWERS', 'TOYS', 'PRETZELS', 'CERAMICS', 'HONEY', 'WOOL'].filter(n => [...n].every(c => TYPE[c]));
  const hang = (G,u,o,y)=>{
    // Resize the projecting bracket and its enamel plate as a pair.
    // Test both the iron scrollwork and the circular/rectangular badge.
    let r=1;
    while(r>.44){
      const [x,,z]=G.at(u,o+.58*r,y);
      if(fitsSign(x,z,G.rot,.13,.59*r))break;
      r-=.08;
    }
    set('ringarm',G,u,o,y,1,1,r,'plain',[.016,.016,.018],{near:320});
    const kind=rnd(), c=pick([[.05,.16,.10],[.30,.04,.04],[.05,.10,.22],[.42,.27,.06]]);
    const p=G.at(u,o+.72*r,y-.66);
    if(kind<.5){
      put('box',...p,.05,.5,.74*r,'plain',c,{rot:G.rot,near:420});
      put('box',p[0],p[1]+.06,p[2],.058,.38,.60*r,'plain',[.52,.36,.10],{rot:G.rot,near:320});
    }else for(const [s,d,k] of [[.66,.05,c],[.50,.07,[.55,.38,.10]],[.42,.08,c]]){
      put('disc',p[0],p[1]+.63-(s+.66)*r/2,p[2],s*r,s*r,d,'plain',k,{rot:G.rot+PI/2,near:420});
    }
  };
  const awning = (G, u, o, y, w, col, whole) => { set('ringawning0', G, u, o, y, w, .85, 1.35, 'plain', col, { near: 1300 }); set('ringawning1', G, u, o, y, w, .85, 1.35, 'plain', whole ? col : [.60, .57, .49], { near: 1300 }); set('ringawnarm', G, u, o, y, w, .85, 1.35, 'plain', [.02, .02, .02]); };
  function shop(G, u, o, w, st, x = {}) { const c = x.col || pick([[.035, .12, .075], [.035, .09, .19], [.24, .035, .03], [.10, .055, .03], [.03, .17, .17], [.46, .40, .28]]), h = 2.85; set('ringpane', G, u, o + .02, 0, w, h * .8, 1, 'pane', [.05, .04, .03], { near: 1500, seed: 1.001 + rnd(.99) }); set('ringshop', G, u, o + .02, 0, w, h, .22, 'plain', c, { near: 1300 }); const light1 = c[0] + c[1] + c[2] > .8; words(G, x.name || pick(NAMES), u, h * .803, .31, light1 ? B.dark : pick([B.gold, B.cream]), o + .26); if (x.awning ?? rnd() < .6) awning(G, u, o + .2, h * .80 - .02, w * .98, pick([[.50, .06, .045], [.05, .20, .13], [.60, .40, .07], [.06, .14, .30], [.62, .20, .04]])); for (const q of [-1, 1]) if (rnd() < .7) pot(...G.at(u + q * (w / 2 + .1), o + .5, 0), rnd(.35, .5)); if (rnd() < .5) board(G, u + pick([-1, 1]) * w * .33, o + rnd(1.1, 1.6)); const p = G.at(u, o + .8, 1.9); light(...p, 9, [1, .62, .28], 12, { soft: .7 }); }
  const board = (G, u, o) => { set('ringboard', G, u, o, 0, 1, 1, 1, 'plain', [.026, .032, .028], { turn: G.turn = rnd(-.3, .3), near: 320 }); for (const [m, c] of [['chalk', [.62, .60, .54]], ['easel', [.19, .10, .05]]]) set('ring' + m, G, u, o, 0, 1, 1, 1, 'plain', c, { turn: G.turn, near: 160 }); };
  const pot = (x, y, z, s = .45, kind = rnd()) => { put('ringpot', x, y, z, s, s * .9, s, 'plain', pick([[.32, .13, .07], [.30, .28, .25], [.07, .10, .12], [.22, .10, .06]]), { near: 420 }); if (kind < .6) { put('ringbush', x, y + s * .62, z, s * 1.5, s * 1.15, s * 1.5, 'flora', jit(GREEN), { rot: rnd(6), near: 520 }); put('ringbloom', x, y + s * .85, z, s * 1.7, s * 1.9, s * 1.9, 'flora', jit(pick(FLOWERS)), { rot: rnd(6), near: 520 }); } else { put('ringbush', x, y + s * .7, z, s * 1.5, s * 2.6, s * 1.5, 'flora', [.10, .14, .07], { rot: rnd(6), near: 520 }); } };
  // the timber frame of one storey: sill, head and posts, with crossed or leaning braces in the bays that have no window
  function frame(G, u0, u1, y0, y1, bays, id, o, held) { const w = .19, s = y0 + (y1 - y0) * .36; beam(G, u0, y0 + w / 2, u1, y0 + w / 2, w * 1.15, id, o); beam(G, u0, y1 - w / 2, u1, y1 - w / 2, w, id, o); const b = (u1 - u0) / bays, n = pick([0, 1, 2]); for (let i = 0; i <= bays; i++) { const u = Math.min(u1 - w / 2, Math.max(u0 + w / 2, u0 + i * b)); beam(G, u, y0, u, y1, w, id, o, .06); } beam(G, u0, s, u1, s, w * .8, id, o, .045); for (let i = 0; i < bays; i++) { const a = u0 + i * b + .1, c = a + b - .2, end = i === 0 || i === bays - 1; if (held.has(i)) { if (n === 0) { beam(G, a, y0 + w, c, s, .12, id, o, .04); beam(G, a, s, c, y0 + w, .12, id, o, .038); } else if (n === 1) { const m = (a + c) / 2; for (const [p, q, r, t] of [[a, (y0 + s) / 2, m, s], [m, s, c, (y0 + s) / 2], [c, (y0 + s) / 2, m, y0 + w], [m, y0 + w, a, (y0 + s) / 2]]) beam(G, p, q, r, t, .10, id, o, .04); } } else { const q = i < bays / 2; if (end) { beam(G, q ? c : a, y0 + w, q ? a : c, y1 - w, .17, id, o, .042); beam(G, a, (s + y1) / 2, c, (s + y1) / 2, .12, id, o, .038); } else { beam(G, a, s, c, y1 - w, .14, id, o, .042); beam(G, a, y1 - w, c, s, .14, id, o, .04); } } } }
  const STYLES = () => { const sash = pick([[.62, .60, .55], [.58, .54, .45], [.10, .055, .03], [.62, .60, .55]]), shutters = [[.12, .24, .15], [.30, .05, .04], [.07, .17, .30], [.13, .07, .035], [.36, .40, .36], [.05, .16, .14], [.42, .20, .08]]; return { sash, shut: rnd() < .72 ? jit(pick(shutters)) : null, door: jit(pick([[.13, .065, .03], [.05, .12, .08], [.22, .04, .035], [.06, .11, .19]])), wall: pick([W.cream, W.cream, W.ochre, W.ochre, W.salmon, W.pink, W.blue, W.red, W.lilac, W.white, W.white, W.yellow, W.yellow, W.sage, W.peach, W.peach, W.sky, W.buff, W.salmon]), roof: pick([R.clay, R.pale, R.brown, R.brown, R.old, R.rust, R.rust, R.grey, R.dark]), wood: pick([B.dark, B.dark, B.dark, B.oak, B.oak, B.ox, B.grey]) }; };
  function chimney(x, z, y0, y1) { const w = rnd(.55, .8), d = rnd(.5, 1.1), a = rnd(3); put('box', x, y0, z, w, y1 - y0, d, 'plaster', [.30, .13, .085], { rot: a, near: 1500 }); put('box', x, y1, z, w + .16, .12, d + .16, 'stone', [.33, .28, .23], { rot: a, near: 520 }); const twins = d > .76 && a < 1.65, count = twins ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const off = twins ? i * .43 - .215 : 0, X = x + Math.sin(a) * off, Z = z + Math.cos(a) * off;
      const h = a < 1 ? .59 : a < 2.1 ? .39 : .74;
      put('cyl', X, y1 + .1, Z, .27, h, .27, 'plain', [.32, .13, .078], { near: 520, seed: i === 0 ? undefined : .46 });
      put('cyl', X, y1 + h + .053, Z, .33, .091, .33, 'plain', [.21, .088, .057], { near: 260, seed: .45 });
      put('cyl', X, y1 + h + .14, Z, .23, .012, .23, 'plain', [.019, .018, .017], { near: 260, seed: .37 });
    }
  }
  // The wine merchants' oriels hang over the footway, clear of doorways.
  // Their width follows one timber bay. Keep these faces in the same baked
  // block as the house and instance only the corbels and glazed casements.
  function oriel(G, u, o, y, w, h, st, amount) {
    const r = w * .5 + .155, d = .49 + amount * .39;
    const edge = o + d, base = y + .19, high = y + h - .17, id = st.wood;
    bar(G, u - r, u + r, base, high, o, edge, st.wall, 'wall');
    bar(G, u - r - .055, u + r + .055, base - .16, base + .045, o, edge + .1, id);
    bar(G, u - r, u + r, y + h * .34, y + h * .36, edge, edge + .06, id);
    bar(G, u - r - .04, u + r + .04, high - .14, high, o, edge + .105, id);
    for (const side of [-1, 1]) {
      const p = u + side * (r - .063);
      beam(G, p, base, p, high, .125, id, edge, .068);
      beam(G, u, base + .06, p, y + h * .35, .086, id, edge, .061);
      set('ringcorbel', G, p, o, base - .61, .15, .48, d + .05, 'plain', BEAMS(id), { near: 420, seed: .45 });
      const A = G.at(u + side * r, o, high), C = G.at(u + side * r, edge, high);
      const T = G.at(u + side * r, o, high + .62);
      bake('wall', st.wall, [A, C, T], [side * G.t[0], 0, side * G.t[1]]);
    }
    const left = u - r - .125, right = u + r + .125;
    slope(st.roof, [G.at(left, o, high + .67), G.at(right, o, high + .67),
      G.at(right, edge + .17, high), G.at(left, edge + .17, high)], [G.f[0], 1, G.f[1]]);
    return edge + .03;
  }
  // Gabled loft hoists, including the iron strap and a sheltered pulley.
  function hoist(G, o, y, rise, st) {
    const u = G.l / 2, b = y + rise - .4;
    bar(G, u - .108, u + .108, b - .16, b + .07, o, o + 1.26, st.wood);
    bar(G, u - .12, u + .12, b - .17, b + .08, o + 1.04, o + 1.15, B.iron);
    set('disc', G, u, o + 1.05, b - .47, .39, .39, .13, 'plain', [.034, .034, .032], { turn: PI / 2, near: 420, seed: .61 });
    for (const q of [-.12, .12]) set('box', G, u, o + 1.05 + q, b - 1.2, .026, .95, .026, 'plain', [.18, .125, .066], { near: 130, seed: .13 });
    set('box', G, u, o + 1.05, b - 1.2, .065, .065, .29, 'plain', [.041, .041, .04], { near: 130, seed: .15 });
  }
  // one front, from the paving to the eaves. Returns how far the top floor leans out
  function front(G, x, st) {
    const { floors, h0, h1, timber, lean = 0, stone } = x, L = G.l, w = Math.min(1.05, .62 + L * .05); let o = 0, y = h0; const base = stone ? pick([W.gold, W.ashlar, W.rubble]) : st.base ?? st.wall;
    wall(G, 0, L, 0, h0, base); if (!stone) bar(G, 0, L, 0, rnd(.35, .7), 0, .05, W.gold, 'wall'); const trim = { ...st, trim: st.trim ?? B.stone };
    if (x.shop) { const sw = Math.min(L - 1.3, rnd(3.2, 5.4)), left = rnd() < .5; if (L > 4.6) { const u = left ? L - .3 - sw / 2 : .3 + sw / 2; shop(G, u, 0, sw, st, x); if (L - sw > 1.7) door(G, left ? (L - sw - .3) / 2 : L - (L - sw - .3) / 2, 0, st, .95); } else shop(G, L / 2, 0, L - .5, st, x); }
    else if (x.plain) { const n = Math.floor(L / 3.2); for (let i = 0; i < n; i++) if (rnd() < .6) window(G, (i + .5) * L / n, 0, 1.05, w * .9, 1.15, trim); }
    else { const n = Math.max(2, Math.floor(L / 2.15)), d = Math.floor(rnd(n)), gate = L > 7 && rnd() < .3; for (let i = 0; i < n; i++) { const u = (i + .5) * L / n; i === d ? door(G, u, 0, st, gate ? 2.3 : 1.1, gate ? 2.45 : 2.2) : window(G, u, 0, 1.0, w, 1.3, trim, { flowers: rnd() < .4 }); } }
    const bays = Math.max(3, Math.round(L / 1.45)) | 0, held = new Set(); for (let i = bays % 2 ? 1 : 1; i < bays - (bays > 3 ? 1 : 0); i += bays > 6 && rnd() < .3 ? 1 : 2) held.add(i); if (!held.size) held.add(1); const flower = rnd() < .72, col = pick(FLOWERS), one = rnd() < .7;
    // Pick a bay by address, independent of the street plan's random stream.
    const mix = Math.sin(G.a[0] * 6.73 + G.a[1] * 7.21) * 13453.63;
    const variation = mix - Math.floor(mix);
    const bay = [...held][Math.floor(variation * held.size)];
    const orielFloor = floors > 2 && variation < .34 ? 2 : 1;
    for (let f = 1; f < floors; f++) { const y1 = y + h1, out = o + (f <= (x.jetties ?? 9) ? lean : 0); if (out > o) { lid(G, 0, L, o, out, y, st.wood); bar(G, 0, L, y - .06, y + .16, out - .02, out + .05, st.wood); for (let i = 0; i <= bays; i++) set('ringcorbel', G, Math.min(L - .1, Math.max(.1, i * L / bays)), o, y - .5, .16, .5, out - o + .04, 'plain', BEAMS(st.wood), { near: 420 }); for (const u of [0, L]) bake('wall', st.wall, [G.at(u, o - .02, y), G.at(u, out, y), G.at(u, out, y1), G.at(u, o - .02, y1)], [G.t[0] * (u ? 1 : -1), 0, G.t[1] * (u ? 1 : -1)]); }
      o = out; wall(G, 0, L, y, y1, st.wall, o); const wood = timber && f >= (x.from || 1); if (wood) frame(G, 0, L, y, y1, bays, st.wood, o, held); else if (f === 1) bar(G, 0, L, y - .08, y + .08, o, o + .07, pick([B.stone, B.cream]));
      for (const i of held) {
        const b = L / bays, u = (i + .5) * b, clear = b < w * 1.9 && wood;
        const wide = Math.min(w, b - .3), offset = o + (wood ? .02 : 0);
        const project = !x.plain && i === bay && f === orielFloor && b > 1.16 && lean < .35 &&
          (clear || !st.shut) && variation < (x.shop ? .68 : .44);
        const front = project ? oriel(G, u, offset, y, wide, h1, st, variation) : offset;
        window(G, u, front, y + h1 * .36 + (wood ? .1 : .02), wide, h1 * .47,
          wood ? { ...st, trim: undefined } : trim, { flowers: flower && rnd() < .9, col: one ? col : undefined, noshut: clear });
      }
      y = y1;
    }
    if (!x.plain) { const q = rnd(); if (q < .24) lamp(G, rnd() < .5 ? .4 : L - .4, 0, h0 + .1); else if (q < .46 && lean < .2) hang(G, rnd() < .5 ? .5 : L - .5, 0, h0 + .25); if (rnd() < .14) set('ringivy', G, rnd(.8, L - .8), 0, 0, rnd(1.4, 2.6), rnd(h0, y * .9), 1.1, 'flora', jit([.07, .15, .03]), { near: 900 }); const g = rnd() < .5 ? .1 : L - .1; set('cyl', G, g, .1, 0, .09, h0, .09, 'plain', [.16, .15, .14]); }
    return o; }
  const BEAMS = i => [[.065, .038, .024], [.135, .072, .038], [.17, .036, .025], [.15, .12, .095]][i] || [.1, .06, .04];
  const slope = (id, P, n) => { bake('roof', id, P, n); const u = P.map(p => [p[0], p[1] - .16, p[2]]); bake('beam', B.oak, u, n.map(v => -v)); };
  const rim = (p, q, id = B.oak) => { const n = [-(q[2] - p[2]), 0, q[0] - p[0]]; for (const s of [1, -1]) bake('beam', id, [p, q, [q[0], q[1] - .2, q[2]], [p[0], p[1] - .2, p[2]]], n.map(v => v * s)); };
  const ridge = (p, q, id) => { const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, n = [-(q[2] - p[2]) / l, (q[0] - p[0]) / l]; for (const s of [-1, 1]) bake('roof', id, [[p[0], p[1] + .09, p[2]], [q[0], q[1] + .09, q[2]], [q[0] + n[0] * s * .17, q[1] - .08, q[2] + n[1] * s * .17], [p[0] + n[0] * s * .17, p[1] - .08, p[2] + n[1] * s * .17]], [n[0] * s, 1, n[1] * s]); };
  function dormer(G, u, o, y, w, h, st, back) { wall(G, u - w / 2, u + w / 2, y, y + h, st.wall, o); window(G, u, o + .01, y + .22, w * .62, h * .72, { ...st, trim: undefined, shut: null }); beam(G, u - w / 2 + .06, y, u - w / 2 + .06, y + h, .13, st.wood, o); beam(G, u + w / 2 - .06, y, u + w / 2 - .06, y + h, .13, st.wood, o); for (const s of [-1, 1]) { bake('wall', st.wall, [G.at(u + s * w / 2, o, y), G.at(u + s * w / 2, o, y + h), G.at(u + s * w / 2, o - back, y + h)], [G.t[0] * s, 0, G.t[1] * s]); } const r = w * .62, e = .22, A = G.at(u, o + e, y + h + r), Z = G.at(u, o - back - r * .8, y + h + r); bake('wall', st.wall, [G.at(u - w / 2, o, y + h), G.at(u + w / 2, o, y + h), G.at(u, o, y + h + r)], G.n); for (const s of [-1, 1]) { const E1 = G.at(u + s * (w / 2 + .16), o + e, y + h - .16), E2 = G.at(u + s * (w / 2 + .16), o - back, y + h - .16); slope(st.roof, [E1, E2, Z, A], [G.t[0] * s, 1, G.t[1] * s]); } }
  // roofs over four corners A B (front) C D (behind). across: the ridge runs back from the street and shows it a gable
  function roof(Q, y, o, st, x) {
    const [a, b, c, d] = Q, F = plane(a, b), f = F.f, m = mid(Q), P = (p, h) => [p[0], Y + h, p[1]], away = (p, q) => { const n = [-(q[1] - p[1]), q[0] - p[0]], g = lerp(p, q, .5); return (g[0] - m[0]) * n[0] + (g[1] - m[1]) * n[1] < 0 ? [-n[0], -n[1]] : n; }, up = (p, q) => { const n = away(p, q), l = Math.hypot(...n); return [n[0] / l, .8, n[1] / l]; }; const over = .42, ext = (p, q, k) => { const l = len(p, q); return [p[0] + (p[0] - q[0]) / l * k, p[1] + (p[1] - q[1]) / l * k]; }, W1 = (len(a, b) + len(c, d)) / 2, D1 = (len(a, d) + len(b, c)) / 2;
    if (x.across) { const h = Math.min(W1 * .5 * x.pitch, 9), a1 = ext(ext(a, d, over + o), ext(b, c, over + o), .3), b1 = ext(ext(b, c, over + o), ext(a, d, over + o), .3), c1 = ext(ext(c, b, .3), ext(d, a, .3), .3), d1 = ext(ext(d, a, .3), ext(c, b, .3), .3), e = y - .3 * x.pitch, clip = x.clip ? .30 : 0, r0 = lerp(a1, b1, .5), r1 = lerp(d1, c1, .5), k = clip * W1 * .5 / D1 * .8, rf = lerp(r0, r1, k), rb = lerp(r1, r0, k), t = 1 - clip, L0 = lerp(a1, r0, t), R0 = lerp(b1, r0, t), L1 = lerp(d1, r1, t), R1 = lerp(c1, r1, t), top = y + h, lo = e + (top - e) * t;
      if (clip) { slope(st.roof, [P(a1, e), P(d1, e), P(L1, lo), P(L0, lo)], up(a, d)); slope(st.roof, [P(L0, lo), P(L1, lo), P(rb, top), P(rf, top)], up(a, d)); slope(st.roof, [P(b1, e), P(c1, e), P(R1, lo), P(R0, lo)], up(b, c)); slope(st.roof, [P(R0, lo), P(R1, lo), P(rb, top), P(rf, top)], up(b, c)); slope(st.roof, [P(L0, lo), P(R0, lo), P(rf, top)], up(a, b)); slope(st.roof, [P(L1, lo), P(R1, lo), P(rb, top)], up(c, d)); rim(P(L0, lo), P(R0, lo)); } else { slope(st.roof, [P(a1, e), P(d1, e), P(r1, top), P(r0, top)], up(a, d)); slope(st.roof, [P(b1, e), P(c1, e), P(r1, top), P(r0, top)], up(b, c)); }
      rim(P(a1, e), P(L0, lo), st.wood); rim(P(b1, e), P(R0, lo), st.wood); ridge(P(rf, top), P(rb, top), st.roof); // the gable: wall, timbers and a window or two
      const L = F.l, gh = h * (clip ? t : 1), u0 = L * .5 * (clip ? t : 1); bake('wall', st.wall, clip ? [F.at(0, o, y), F.at(L, o, y), F.at(L - u0, o, y + gh), F.at(u0, o, y + gh)] : [F.at(0, o, y), F.at(L, o, y), F.at(L / 2, o, y + h)], F.n); bake('wall', st.wall, [P(d, y), P(c, y), P(lerp(d, c, .5), y + h * .98)], [-f[0], 0, -f[1]]);
      for (const p of [a, b]) bake('wall', st.wall, [P(p, y), [p[0] + f[0] * o, Y + y, p[1] + f[1] * o], P(p, y - .1)], [0, 0, 1]);
      const at = q => [q / h * L / 2, L - q / h * L / 2], tie = Math.min(2.5, h * .42); if (x.timber) { beam(F, 0, y + .1, L, y + .1, .2, st.wood, o); for (const q of [tie, tie + 1.9]) if (q < gh - .4) { const [p, r] = at(q); beam(F, p, y + q, r, y + q, .17, st.wood, o); } const n = Math.max(2, Math.round(L / 1.7)); for (let i = 1; i < n; i++) { const u = i * L / n, t2 = Math.min(gh, (1 - Math.abs(u / L * 2 - 1)) * h - .15); beam(F, u, y, u, y + Math.min(t2, tie), .16, st.wood, o, .06); } beam(F, L * .22, y + .2, L * .5 - .8, y + tie - .1, .15, st.wood, o, .04); beam(F, L * .78, y + .2, L * .5 + .8, y + tie - .1, .15, st.wood, o, .04); }
      if (x.timber && h > 3.9 && !clip && Math.sin(a[0] * .15 + b[1] * .21) > .34) hoist(F, o, y, h, st);
      if (h > 3) { const n = L > 6.6 ? [-.95, .95] : [0]; for (const q of n) window(F, L / 2 + q, o + .02, y + .55, .8, Math.min(1.25, tie - .75), { ...st, trim: undefined }, { flowers: rnd() < .5, noshut: n.length > 1 }); if (h > 5.4) window(F, L / 2, o + .02, y + tie + .35, .65, .95, { ...st, trim: undefined, shut: null }); }
      { const k = fit(Q, ...m, F.rot + PI / 2, D1 - .5, W1 - .3) * .94; put('gable', m[0], Y + y - .1, m[1], (D1 - .5) * k * .9, (h - .3) * k * .94, (W1 - .3) * k, 'plain', [.05, .04, .03], { rot: F.rot + PI / 2 }); } if (rnd() < .85) { const q = lerp(r0, r1, rnd(.35, .8)); chimney(q[0] + rnd(-.8, .8), q[1] + rnd(-.8, .8), Y + y + h * .5, Y + top + rnd(.5, 1.1)); } return h; }
    const h = Math.min(D1 * .5 * x.pitch, 8.2), e = y - .34 * x.pitch, a1 = ext(a, d, over + o), b1 = ext(b, c, over + o), c1 = ext(c, b, .34), d1 = ext(d, a, .34), t = .5, r0 = lerp(a, d, t), r1 = lerp(b, c, t), top = y + h, hip = x.hip ? Math.min(.24, 1.6 / W1) : 0, s0 = lerp(r0, r1, hip), s1 = lerp(r1, r0, hip);
    slope(st.roof, [P(a1, e), P(b1, e), P(s1, top), P(s0, top)], up(a, b)); slope(st.roof, [P(d1, e), P(c1, e), P(s1, top), P(s0, top)], up(c, d)); rim(P(a1, e), P(b1, e), B.dark); for (const [p, q, r, s] of [[a1, d1, a, d], [b1, c1, b, c]]) { const g = p === a1 ? s0 : s1; if (hip) slope(st.roof, [P(p, e), P(q, e), P(g, top)], up(r, s)); else { const n = away(r, s); bake('wall', st.wall, [P(r, y), P(s, y), P(g, top - .1)], [n[0], 0, n[1]]); 
      // Give the verge board a real return. A flush vertical rim and
      // the top of the plaster gable used to occupy the same plane.
      const offset=.074/Math.max(.001,Math.hypot(...n));
      const outer=v=>[v[0]+n[0]*offset,v[1]+n[1]*offset];
      for(const end of [p,q]){
        const toe=P(outer(end),e),peak=P(outer(g),top);
        rim(toe,peak);
        bake('roof',st.roof,[P(end,e),toe,peak,P(g,top)],[0,1,0]);
      }
      const S = facing(r, s, m); if (h > 3.2) { window(S, S.l * (len(S.a, g) / (len(S.a, g) + len(S.b, g))), .02, y + .7, .7, 1.05, { ...st, trim: undefined, shut: null }); if (x.timber) { const q = 2.3 / h * S.l / 2; beam(S, 0, y + .08, S.l, y + .08, .18, st.wood); beam(S, q, y + 2.3, S.l - q, y + 2.3, .15, st.wood); beam(S, S.l * .2, y, S.l * .2, y + h * .36, .15, st.wood); beam(S, S.l * .8, y, S.l * .8, y + h * .36, .15, st.wood); } } } } ridge(P(s0, top), P(s1, top), st.roof);
    const n = Math.max(1, Math.round((F.l - 1.5) / 2.9)); if (h > 3 && x.dormers !== 0) for (let i = 0; i < n; i++) dormer(F, (i + .5) * F.l / n, o - .75, y + .55 * x.pitch * .55, 1.25, 1.25, st, 1.5);
    { const k = fit(Q, ...m, F.rot, W1 - .3, D1 - .5) * .94; put('gable', m[0], Y + y - .1, m[1], (W1 - .3) * k * (hip ? .7 : 1), (h - .3) * k * .94, (D1 - .5) * k, 'plain', [.05, .04, .03], { rot: F.rot }); } if (rnd() < .85) { const q = lerp(r0, r1, rnd(.15, .85)); chimney(q[0], q[1], Y + top - 1.3, Y + top + rnd(.6, 1.2)); } return h; }
  // the house itself. Q: front left, front right, back right, back left, as seen from inside looking out
  function house(Q, x = {}) {
    let [a, b, c, d] = Q; const m = mid(Q); { const G = plane(a, b), g = lerp(a, b, .5); if ((g[0] - m[0]) * G.f[0] + (g[1] - m[1]) * G.f[1] < 0) [a, b, c, d] = [b, a, d, c]; } Q = [a, b, c, d]; const st = { ...STYLES(), ...x.st }, G = plane(a, b), depth = Math.min(len(a, d), len(b, c)), floors = x.floors ?? pick([2, 2, 3, 3, 3]), h0 = x.h0 ?? rnd(2.95, 3.3), h1 = x.h1 ?? rnd(2.5, 2.75), timber = x.timber ?? rnd() < .62, lean = x.lean ?? (timber && rnd() < .55 ? rnd(.22, .42) : 0), eaves = h0 + h1 * (floors - 1), shape = { floors, h0, h1, timber, lean, stone: x.stone ?? rnd() < .3, from: timber && rnd() < .25 ? 2 : 1, ...x };
    const shy = rnd() < .6, o = front(G, shape, st), across = x.across ?? (G.l < 8.2 && rnd() < .62); for (const [p, q] of [[b, c], [c, d], [d, a]]) { const S = facing(p, q, m); wall(S, 0, S.l, 0, eaves, st.wall); if (S.l > 5 && rnd() < .3) set('ringivy', S, S.l * rnd(.25, .75), 0, 0, rnd(2.4, 4), rnd(3, eaves), 1.2, 'flora', jit([.07, .15, .03]), { near: 900 }); if (p !== c && !x.free && S.l > 6 && floors > 2) window(S, S.l * rnd(.35, .65), .02, h0 + h1 + .9, .8, 1.1, { ...st, trim: undefined, shut: null }); if (p === c || x.free) { const n = Math.max(1, Math.floor(S.l / 3)); for (let f = 0; f < floors; f++) { const y = f ? h0 + (f - 1) * h1 : 0; if ((x.free || shy) && timber && f) frame(S, 0, S.l, y, y + h1, Math.max(3, Math.round(S.l / 1.6)), st.wood, 0, new Set()); for (let i = 0; i < n; i++) if (rnd() < .75) window(S, (i + .5) * S.l / n, .02, y + .95, .9, 1.2, { ...st, trim: timber ? undefined : B.stone, shut: x.free || shy ? st.shut : null }, { flowers: f && rnd() < (x.free ? .5 : .28) }); } } }
    const w = Math.min(G.l, len(c, d)) - .5, lo = Math.max(1, depth - .5); const k = fit(Q, ...m, G.rot, w, lo); put('box', m[0], Y - .4, m[1], Math.max(.8, w * k), eaves + .3, lo * k, 'plain', [.05, .04, .03], { rot: G.rot });
    const h = roof(Q, eaves, o, st, { across, pitch: rnd(1.12, 1.45), clip: x.clip ?? (across && rnd() < .4), hip: x.hip, timber, dormers: x.dormers ?? (rnd() < .7 ? 1 : 0) }); return { G, st, eaves, top: eaves + h, m }; }
  // ---- towers and corner buildings on any outline
  const sides = P => { const m = mid(P); return P.map((p, i) => facing(p, P[(i + 1) % P.length], m)); }, grow = (P, k) => { const m = mid(P); return P.map(p => { const l = len(m, p); return [p[0] + (p[0] - m[0]) / l * k, p[1] + (p[1] - m[1]) / l * k]; }); }, scale = (P, k) => { const m = mid(P); return P.map(p => lerp(m, p, k)); }, round = (x, z, r, n = 8, t = PI / n) => Array.from({ length: n }, (_, i) => [x + Math.cos(t + i / n * 2 * PI) * r, z + Math.sin(t + i / n * 2 * PI) * r]);
  const shell = (P, y0, y1, id, mat = 'wall') => { for (const G of sides(P)) wall(G, 0, G.l, y0, y1, id, 0, mat); }, cap = (P, y, id, mat = 'wall', up = 1) => { const m = mid(P); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; bake(mat, id, [[m[0], Y + y, m[1]], [p[0], Y + y, p[1]], [q[0], Y + y, q[1]]], [0, up, 0]); }); }, band = (P, y0, y1, out, id, mat = 'wall') => { const E = grow(P, out); shell(E, y0, y1, id, mat); cap(E, y1, id, mat); cap(E, y0, id, mat, -1); };
  const taper = (P, y0, T, y1, id, mat = 'roof') => { const m = mid(P); P.forEach((p, i) => { const j = (i + 1) % P.length, q = P[j], g = lerp(p, q, .5), l = len(m, g); bake(mat, id, T.length === 1 ? [[p[0], Y + y0, p[1]], [q[0], Y + y0, q[1]], [T[0][0], Y + y1, T[0][1]]] : [[p[0], Y + y0, p[1]], [q[0], Y + y0, q[1]], [T[j][0], Y + y1, T[j][1]], [T[i][0], Y + y1, T[i][1]]], [(g[0] - m[0]) / l, .4, (g[1] - m[1]) / l]); }); }, spire = (P, y0, y1, id, over = .5, flare = .22) => { const E = grow(P, over), M = scale(P, .74), y = y0 + (y1 - y0) * flare; cap(E, y0, B.oak, 'beam', -1); taper(E, y0, M, y, id); taper(M, y, [mid(P)], y1, id); };
  const core = (P, y0, y1, k = .86) => { const m = mid(P), r = Math.min(...sides(P).map(G => Math.abs((G.a[0] - m[0]) * G.f[0] + (G.a[1] - m[1]) * G.f[1]))); put('cyl', m[0], Y + y0, m[1], r * 2 * k, y1 - y0, r * 2 * k, 'plain', [.05, .04, .03]); };
  return { plane, facing, wall, lid, beam, bar, set, words, flowers, window, door, lamp, hang, awning, shop, board, pot, frame, front, roof, house, dormer, chimney, sides, grow, scale, round, shell, cap, band, taper, spire, core, slope, rim, STYLES, FLOWERS, GREEN, pick, jit, lerp, len, mid, Y };
}
