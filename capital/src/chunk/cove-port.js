// Port construction in metres. The quay, its flood arches and the shops use
// the same station / height / outward-offset convention as the carved bays.
import { face } from './cove-kit.js';
import { DECK, QUAY } from './cove-plan.js';
import { front, MAIN } from './cove-form.js';

const { cos, sin, PI } = Math;
export function port({ at3, blk, wire, run, pale, glass, teal, yellow, orange, rails, glows, cool, steel }) {
  const basalt = steel('basalt', [.072, .090, .083]);
  const brass = steel('brass', [.52, .285, .087]);

  // Close the space above an elliptical opening on both sides and turn
  // the underside back to the wall. The piping follows the actual soffit.
  function arch(f, center, spring, radius, rise, top, back, lip, paint, trim) {
    const xyz = at3(f), out = [f.o[0], 0, -f.o[1]];
    const arc = Array.from({length: 17}, (_, i) => {
      const t = PI * i / 16;
      return [center - radius * cos(t), spring + rise * sin(t)];
    });
    for (let i = 1; i < arc.length; ++i) {
      const [s, y] = arc[i - 1], [t, h] = arc[i];
      for (const n of [lip, back]) {
        face(paint, [xyz(s, y, n), xyz(t, h, n), xyz(t, top, n), xyz(s, top, n)],
          n === lip ? out : out.map(a => -a));
      }
      face(paint, [xyz(s, y, back), xyz(t, h, back), xyz(t, h, lip), xyz(s, y, lip)], [0, -1, 0]);
    }
    wire(trim, f, arc.map(([s, y]) => [s, y, lip + .025]), .063, .01, 6);
  }

  // The old boat sheds under the bar. Keep the three openings free at
  // ground level and tuck the shutters and lights behind the jambs.
  for (const s of [-3.5, -.3, 2.9]) {
    arch(MAIN, s, 5.71, 1.41, 1.47, 7.83, -.65, .84, pale, brass);
    blk(teal, MAIN, s - 1.4, 5.67, -2.24, s + 1.4, 5.83, -2.1);
    blk(glows, MAIN, s - .72, 6.19, -1.96, s + .72, 6.26, -1.88);
    for (let i = 0; i < 5; i++) {
      blk(glass, MAIN, s - 1.36 + .55*i, 5.87, -2.32, s - .87 + .55*i, 6.77, -2.19);
    }
  }
  for (const s of [-5.1, -1.9, 1.3, 4.5]) {
    blk(pale, MAIN, s - .19, DECK, -.74, s + .19, 7.85, .84);
    blk(basalt, MAIN, s - .24, DECK, -.8, s + .24, 3.66, .91);
    blk(brass, MAIN, s - .26, 5.61, -.75, s + .26, 5.75, .94);
  }
  blk(teal, MAIN, -5.38, 7.68, .9, 5, 7.88, 1.24);

  // Recesses between the pilings, with a dark tide mark and an inset
  // service rail. Leave clear water around the stair and launch.
  for (const [start, end, bays] of [[-18, 29.4, 10], [53, 60, 2], [78, 112, 8]]) {
    const point = i => {
      const v = start + (end - start) * i / bays;
      return [QUAY(v), v];
    };
    for (let i = 0; i < bays; ++i) {
      const f = front(point(i), point(i + 1)), l = f.l;
      blk(basalt, f, -.04, -.46, -.33, l + .04, 2.59, .025);
      blk(teal, f, -.05, 2.23, -.18, l + .05, 2.59, .13);
      arch(f, l / 2, .62, l / 2 - .39, 1.38, 2.32, -.19, .44, basalt, teal);
      for (const s of i + 1 === bays ? [0, l] : [0]) {
        blk(pale, f, s - .39, -.32, -.24, s + .39, 2.34, .44);
        blk(basalt, f, s - .44, -.47, -.33, s + .44, .59, .52);
      }
      blk(pale, f, -.04, 2.32, -.23, l + .04, 2.51, .47);
      blk(cool, f, .8, 2.15, .445, l - .8, 2.19, .475);
      if (i % 3 === 1) {
        for (const s of [l / 2 - .26, l / 2 + .26])
          wire(rails, f, [[s, -.42, .66], [s, 2.66, .66], [s, 2.8, 0]], .035, .12, 6);
        for (let j = 0; j < 9; j++)
          blk(yellow, f, l / 2 - .28, .04 + j*.3, .64, l / 2 + .28, .085 + j*.3, .69);
      }
    }
  }

  // The feed pipes turn into a pair of sockets on the inside of the ring.
  // The expansion joints and the feeder all share the same bearing.
  for (const [x, y, r] of [[30.5, 49, 1.75], [27.6, 49.5, .55]]) {
    const base = [x, y, 101], end = [x + .8, y + .45, 112];
    run(teal, [base, end], r + .08, 14);
    run(pale, [[x, y - .72, 101.5], base, [x + .1, y + .06, 102.5]], r + .21, 16);
    run(brass, [[x + .04, y, 101.45], [x + .08, y, 101.82]], r + .28, 16);
  }
  // Harbour light seen through the gap. Its crown sits below the arch
  // from the promenade overlook. Setbacks keep sky between the two.
  const light = (paint, w, d, bottom, top, x = 269, v = 905) =>
    blk(paint, null, x - w / 2, bottom, v - d / 2, x + w / 2, top, v + d / 2);
  light(pale, 33, 34, 82, 167);
  light(glass, 25, 25, 167, 173);
  light(teal, 21, 21, 173, 181);
  light(pale, 14, 14, 181, 185);
  light(brass, 5, 5, 185, 192);
  light(glows, 3, 3, 192, 194);
  for (const x of [255, 263, 275, 283]) {
    light(glass, 3, 2.4, 109, 166, x, 887.8);
    light(pale, 1.4, 3, 119, 171, x - 1.6, 887);
  }
  for (let i = 0; i < 4; i++) {
    light(pale, 105 - 12*i, 50 - 6*i, 55 + i*12, 66 + i*12, 251, 865);
    light(glass, 102 - 12*i, 49 - 6*i, 66 + i*12, 68 + i*12, 251, 865);
  }
  // The open roof of the ferry terminal, below the lighthouse.
  for (const x of [261, 296]) light(teal, 3, 6, 90, 132, x, 832);
  for (let i = 0; i < 4; ++i)
    run(i === 3 ? orange : pale, [[260, 109 + 6*i, 832], [297, 115 + 6*i, 832]], 1.2, 6);
}
