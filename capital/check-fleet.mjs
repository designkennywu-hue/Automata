// Runs each walking and driving drone through the city with random sticks: never lost, never inside a wall, never too slow.   node check-fleet.mjs
import { buildSquare } from './src/square.js'; import { footing } from './src/walk.js'; import { reach } from './src/reach.js'; import { height } from './src/land.js'; import { grounds } from './src/ground.js';
import { createCrawl, crawl, limbs, plan as leap, CRAWL } from '../drone/src/crawl.js'; import { createProwl, prowl, feet, plan, PROWL } from '../drone/src/prowl.js'; import { createStrike, glide } from '../drone/src/strike.js'; import { createRover, rove, wheels, ROVER } from '../drone/src/rover.js'; import { createDash, dash, rollers, DASH } from '../drone/src/dash.js'; import { under, nearest, close } from '../drone/src/solid.js';
const world = buildSquare(), land = (x, z) => Math.max(height(x, z), world.plan.ground.at(x, z)?.y ?? (z > 3100 && z < 5500 ? -320 : 0)), B = grounds(reach(world, footing(world), land)); let bad = 0;
const deep = p => { let d = 0, w = null; for (const b of close(B, p[0], p[2])) if (!b.tris && !b.cliff) { const q = nearest(b, p)[0]; if (-q > d) { d = -q; w = b; } } return [d, w]; };
const KIND = { crawl: [p => createCrawl([p[0], p[1] + CRAWL.height, p[2]]), (c, s) => crawl(c, s, B, 1 / 120), (c, t) => { limbs(c, B, 1 / 60, t); if (c.charge) leap(c, B, c.aimed); }], prowl: [p => createProwl([p[0], p[1] + PROWL.stand, p[2]]), (c, s) => prowl(c, s, B, 1 / 120), c => { feet(c, B, 1 / 60); if (c.charge) plan(c, B, c.aimed); }], strike: [p => createStrike([p[0], p[1] + 60, p[2]], [0, 0, -30], 0, false), (c, s) => glide(c, { look: s.look, tilt: Math.sin(s.look * 3) * .4, boost: s.sport }, B, 1 / 120), () => { }], rover: [p => createRover([p[0], p[1] + ROVER.ride, p[2]]), (c, s) => rove(c, s, B, [], 1 / 120), c => wheels(c, B, 1 / 60)], dash: [p => createDash([p[0], p[1] + DASH.ride, p[2]]), (c, s) => dash(c, s, B, [], 1 / 120), c => rollers(c, B, 1 / 60)] };
// Keep the full seeded run order even for a single district's movement trace.
const traceArea = process.env.TRACE_AREA;
let emitted = 0;
let seed = 9; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const AT = process.env.AT ? JSON.parse(process.env.AT) : [['quarter', 205, 6400], ['station', 372, 6484], ['suburb', 2030, 8000], ['town', 4330, 6500], ['canal city', 1500, 3800], ['square', 0, 100], ['hills', -5640, 8760]];
for (const [k, [make, step, show]] of Object.entries(KIND)) if (!process.env.K || process.env.K === k) for (const [name, cx, cz] of AT) { let t0 = performance.now(), worst = 0, frames = 0, inside = 0, lost = 0, jump = 0, far = 0, note = '', slow = 0;
  for (let i = 0; i < 6; i++) { const x = cx + (R() - .5) * 200, z = cz + (R() - .5) * 200, c = make([x, under(B, x, z, 1e4), z]); let s = {}; for (let f = 0; f < 60 * 14; f++) { if (f % 50 === 0) { const look = R() * 6.28, t = (R() - .5) * .8; s = { f: R() > .2 ? 1 : -1, r: R() * 2 - 1, look, sport: R() > .5, jump: R() > .7, slide: R() > .8, drop: R() > .97, aim: null, t }; } s.aim = c.aimed = { o: [c.p[0], c.p[1] + 1.5, c.p[2]], d: [-Math.sin(s.look) * Math.cos(s.t), Math.sin(s.t), -Math.cos(s.look) * Math.cos(s.t)] };
      const trace = name === traceArea && emitted < 20;
      const speedBefore = trace ? Math.hypot(...c.v) : 0, floorBefore = c.floor;
      const was = c.p, a = performance.now(); step(c, s); step(c, s); show(c, f / 60); const ms = performance.now() - a; if (f > 5) { worst = Math.max(worst, ms); if (ms > 8) slow++; } frames++; if (!c.p.every(Number.isFinite)) throw Error(k + ' not a number at ' + name); const l = Math.hypot(...c.p.map((v, q) => v - was[q])), V = Math.hypot(...c.v); if (f > 2 && l > V / 60 + .5 && !c.climb) { jump++;
        if (trace) {
          emitted++;
          // Same contact probe as spawn. Extend the segment to show which side has support.
          const probeHeight = Math.max(was[1], c.p[1]) + .1;
          const support = Array.from({length:9}, (_,j) => {
            const t = (j-4)/2;
            return under(B, was[0]+(c.p[0]-was[0])*t, was[2]+(c.p[2]-was[2])*t, probeHeight);
          });
          console.log('movement', JSON.stringify({
            area: name, vehicle: k, run: i, frame: f, from: was, to: c.p, distance: l,
            dy: c.p[1] - was[1], floorBefore, floorAfter: c.floor, support, speedBefore, speedAfter: V,
            jump: s.jump, drop: s.drop, slide: s.slide, grip: c.grip
          }, (_,v) => typeof v === 'number' ? +v.toFixed(3) : v));
        }
        note ||= `jump ${l.toFixed(2)} at ${was.map(v => v.toFixed(1))}`; } const [d, w] = deep(c.p); if (process.env.V && (d > .25 && !c.wasIn || f > 2 && l > V / 60 + .5 && !c.climb)) console.log('   ', k, name, `run ${i} frame ${f} l ${l.toFixed(2)} deep ${d.toFixed(2)} grip ${c.grip} floor ${c.floor?.toFixed(2)} from ${was.map(v => v.toFixed(2))} to ${c.p.map(v => v.toFixed(2))} v ${c.v.map(v => v.toFixed(1))}`, w && JSON.stringify({ ...w, tilt: !!w.tilt }, (q, v) => typeof v === 'number' ? +v.toFixed(2) : v)); c.wasIn = d > .25; if (d > .25) { inside++; note ||= `inside ${d.toFixed(2)} at ${c.p.map(v => v.toFixed(1))}`; } if (c.p[1] < B.land(c.p[0], c.p[2]) - .5) lost++; far = Math.max(far, Math.hypot(c.p[0] - x, c.p[2] - z)); } }
  const ms = (performance.now() - t0) / frames, ok = inside < frames * .004 && !lost && jump < 8 && ms < 4 && far > 10; if (!ok) bad++; console.log(`${ok ? 'pass' : 'FAIL'}  ${k.padEnd(6)} ${name.padEnd(10)} ${ms.toFixed(2)} ms, worst ${worst.toFixed(0)}, slow ${slow}, inside ${inside}, under ground ${lost}, jumps ${jump}, went ${far.toFixed(0)} m  ${ok ? '' : note}`); }
console.log(bad ? `${bad} failed` : 'All checks passed.'); process.exit(bad ? 1 : 0);
