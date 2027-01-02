// Second tenants for the harbour berths, hillside and hotel strip. Each
// uses a surveyed footprint. +Z is the side facing the street.
export function workyards({ box4, wall, parapet, band, row, railOn, box, tube, lamp, banner, drain, awning, tank, cooler, mast, WIN, DOOR,
  dome, circle, lathe, planter, pergola, fan }) {
  const sash = { ...WIN, w: 1.48, h: 1.64, bars: [1, 1, 'wood'] };
  const sides = (o, x, a, b, n, y, w = 1.5) => [-x, x].flatMap(u =>
    row(o, [u, a], [u, b], n, { ...sash, y, w }));
  const crate = (x, y, z, w = 1.34) => {
    box('wood', x - w / 2, y, z - .5, x + w / 2, y + .83, z + .5);
    for (const a of [x - w * .32, x + w * .32]) box('steel', a - .03, y, z - .51, a + .03, y + .845, z + .51);
  };
  const veranda = (x0, x1, y, z, depth) => {
    const f = z + depth;
    box('wall2', x0, y - .24, z - .12, x1, y, f, 1);
    railOn(x0, f - .12, x1, f - .12, y);
    for (const a of [x0, x1]) railOn(a, z, a, f - .12, y);
  };
  return {
    // Pottery workshop. The kiln is separate from the timber shelf
    // carrying newly fired pots in the window reveal.
    marketG() {
      const o = box4(-4.35, -4.67, 4.35, 3.7, .79);
      wall(o, -3, 4.15, { top: 1, holes: [
        { ...DOOR, s: o.near(-2.44, 3.7) },
        { s: o.near(1.25, 3.7), w: 4.1, y: .84, h: 2.65, deep: 1.16, back: 'hole', arch: 1, rise: .82 },
        ...sides(o, 4.35, -2.7, 1.4, 2, 1.45, 1)
      ] });
      parapet('wall', o, 4.15, .57, 0);
      dome('wall2', -1.38, 4.13, -.36, 2.46, 2.26, { n: 22, m: 6 });
      lathe('rust', 2.75, 4.11, -2.64, [[.74, 0], [.51, 2.16], [.63, 2.29], [.63, 2.44], [.38, 2.52], [.38, 2.18]]);
      for (const y of [.87, 1.93]) {
        box('wood', -.82, y - .07, 2.92, 3.32, y, 3.82);
        for (let j = 0; j < 5; j++) {
          const h = (j % 3) * .126, x = -.34 + j * .805;
          lathe((j + Math.round(y)) % 3 ? 'wall2' : 'tile', x, y, 3.52,
            [[.18, 0], [.32, .22], [.29, .35 + h], [.13, .42 + h], [.16, .51 + h], [.093, .51 + h], [.09, .43 + h]],
            { far: 0, turn: .79 });
        }
      }
      awning(-1.04, 3.46, 3.66, 3.69, 4.91, .36, { poles: 0 });
      lamp(o, o.near(-1.39, 3.7), 2.85);
    },
    // Coastal bathhouse. A terraced, flowered courtyard under twin
    // lantern domes distinguishes it from the other white villas.
    whiteF() {
      const o = box4(-5.54, -5.48, 5.54, 4.4, 1.12);
      wall(o, -3, 4.62, { top: 1, holes: [
        ...row(o, [-2.78, 4.4], [2.78, 4.4], 3, i => i === 1 ? { ...DOOR, w: 1.82, h: 3.2 } :
          { ...WIN, y: 1.28, w: 1.78, h: 2.17, arch: 1, edge: .16 }),
        ...sides(o, 5.54, -3.35, 2.21, 3, 1.69, 1.25)
      ] });
      band('wall2', o, 4.17, 4.68, -.03, .21);
      for (const [x, z, r, h] of [[-2.14, -.35, 2.51, 7.54], [2.38, -2.46, 1.87, 6.22]]) {
        const drum = circle(x, z, r);
        wall(drum, 4.61, h, { holes: fan(drum, -2.69, 2.69, 7, { ...WIN, y: h - 1.34, w: .62, h: .94, arch: 1 }) });
        band('trim', drum, h - .26, h, -.02, .19);
        dome('wall', x, h - .02, z, r + .03, r * .76, { n: 22, m: 6 });
      }
      pergola(1.06, .28, 4.66, 3.37, 4.62, 2.45, { cloth: 'cloth2', n: 4 });
      planter(-4.11, 2.75, -.94, 3.69, 4.62, .51, 4);
      for (const x of [-2.8, 2.8]) {
        box('wall2', x - .88, -.81, 4.37, x + .88, .07, 5.05);
        planter(x - 1, 4.47, x + 1, 5.1, .06, .48, 3);
      }
    },
    // Street bakery and mill. A long tray counter looks out beneath a
    // scalloped row of shaded arches. The lift house is set back to one side.
    lowF() {
      const o = box4(-6.15, -5.28, 6.15, 3.95, .47);
      wall(o, -3, 4.46, { top: 1, holes: [
        ...row(o, [-4.37, 3.95], [4.37, 3.95], 4, i => i === 0 ? DOOR :
          { ...sash, arch: 1, y: .72, w: 2.34, h: 2.43, rise: .69, bars: [2, 1] }),
        ...sides(o, 6.15, -3.2, 2.1, 3, 1.5)
      ] });
      parapet('wall', o, 4.46, .52, .06);
      awning(-2.88, 5.62, 3.76, 3.89, 5.32, .52, { ground: -1.1 });
      box('wood', -2.43, -.83, 4.06, 5.11, .88, 4.65);
      box('stone', -2.58, .86, 4.01, 5.26, .95, 4.83);
      for (const x of [-1.42, .37, 2.15, 3.84]) {
        box('wood', x - .6, .95, 4.11, x + .6, 1.03, 4.68);
        for (const a of [-.39, 0, .39]) dome('wall2', x + a, 1.02, 4.4, .18, .14, { n: 6, m: 2 });
      }
      const loft = box4(1.31, -4.53, 5.65, 1.62, .83);
      wall(loft, 4.46, 8.74, { top: 1, holes: [
        { ...sash, y: 5.61, s: loft.near(3.32, 1.62) }, { ...DOOR, y: 4.53, s: loft.near(1.31, -.9) }
      ] });
      band('wall2', loft, 8.42, 8.82, -.1, .21);
      lathe('trim', -3.84, 4.45, -.5, [[.84, 0], [.57, 3.22], [.71, 3.35], [.71, 3.64], [.41, 3.64], [.41, 3.27]]);
      lamp(o, o.near(-3.18, 4), 2.68);
    },
    // The citadel's wind tower. Deep stone air slots above an occupied
    // portico and a circular stair with a copper cap.
    citadelF() {
      const o = box4(-5.92, -6.4, 5.92, 5.2, .92);
      wall(o, -3, 6.84, { top: 1, holes: [
        { ...DOOR, y: .38, w: 2.51, h: 4.53, s: o.near(0, 5.2), deep: 1.14 },
        ...[-3.4, 3.4].map(x => ({ ...WIN, y: 2.33, s: o.near(x, 5.2), h: 2.64, arch: 1, edge: .17 })),
        ...sides(o, 5.92, -4.18, 3, 3, 2.33, 1.14)
      ] });
      parapet('wall2', o, 6.84, .83, 0);
      for (const x of [-1.84, 1.84]) lamp(o, o.near(x, 5.2), 3.78);
      const drum = circle(-1.35, -.17, 3.72);
      wall(drum, 6.8, 13.65, { top: 1, holes: fan(drum, -2.84, 2.84, 12, { ...WIN, y: 8.75, h: 3.22, arch: 1 }) });
      band('wall2', drum, 12.84, 13.75, -.07, .48);
      dome('copper', -1.35, 13.64, -.17, 3.66, 3.17);
      const stack = box4(1.25, -5.86, 5.24, -1.7, .28);
      const apertures = [[1.25, -3.78], [5.24, -3.78], [3.25, -5.86], [3.25, -1.7]];
      wall(stack, 6.82, 20.6, { top: 1, holes: apertures.map(([x,z]) => ({
        ...WIN, s: stack.near(x,z), y: 15.12, h: 4.46, w: 2.16, deep: .77, back: 'hole', bars: [3, 0, 'wall2']
      })) });
      band('wall2', stack, 19.98, 20.75, -.07, .4); band('trim', stack, 14.36, 14.86, -.03, .24);
      banner(o, o.near(4.53, 5.2), 6.44, .88, 4.1, 0);
    },
    // Receiving depot with three individual reefer bays, a raised loading
    // apron, and a glazed dispatch office over the last bay.
    dockE() {
      const o = box4(-16.5, -12.4, 16.5, 7.4, .5);
      wall(o, -3, 8.2, { top: 1, holes: [
        ...row(o, [-12, 7.4], [4, 7.4], 3, { w: 5.8, y: 1.02, h: 4.5, deep: 1, back: 'door', edge: .25 }),
        { ...DOOR, s: o.near(11, 7.4), y: 1.02 }, { ...sash, s: o.near(14, 7.4), y: 2 },
        ...sides(o, 16.5, -9, 4, 4, 5.5, 2.4),
        ...row(o, [-13, -12.4], [13, -12.4], 8, { ...sash, y: 4, w: 2.1 })
      ] });
      band('wall2', o, 7.5, 8.25, -.1, .19);
      box('stone', -15.7, -1, 7.36, 15.6, 1.04, 12.05, 1);
      box('wall2', -16, 5.91, 7.3, 15.75, 6.15, 12.21, 1);
      for (const x of [-15.3, -8, 0, 8, 15.3]) {
        box('rust', x - .12, 1, 11.6, x + .12, 5.92, 11.84);
        tube('rust', [[x, 4, 11.7], [x, 5.91, 9.7]], .105, 4);
        lamp(o, o.near(x, 7.4), 4.3);
      }
      for (const x of [-12, -4, 4]) {
        for (let j = 0; j < 9; j++) box('steel', x - 2.91, 1.43 + .46 * j, 6.42, x + 2.91, 1.47 + .46 * j, 6.51);
        for (const a of [x - 2, x + 2]) box('dark', a - .22, .13, 12, a + .22, .96, 12.26);
      }
      for (let j = 0; j < 6; j++) box('stone', 15.5 + j * .25, -.45, 8.4, 15.75 + j * .25, 1 - j * .17, 10.6);
      const office = box4(5, -4, 15.5, 6.9);
      wall(office, 8.18, 12.22, { top: 1, holes: row(office, [7.1, 6.9], [13.4, 6.9], 3, { ...sash, w: 2.5, y: 9.2 }) });
      parapet('wall', office, 12.22, .31, 0);
      cooler(-9, 8.2, 2, 3, 2, 1.4); cooler(-9, 8.2, -1, 3, 2, 1.4);
      crate(6, 1.04, 9.5); crate(7.4, 1.04, 9.4); crate(6.2, 1.87, 9.5); crate(-12, 1.04, 11);
    },
    // Covered auction yard with a low canopy, central sorting benches,
    // wash troughs and ice tanks. A clear aisle leads to the rear office.
    dockF() {
      const o = box4(-11.5, -10.4, 11.5, -2.6);
      wall(o, -3, 6.1, { top: 1, holes: [
        ...row(o, [-9.5, -2.6], [9.5, -2.6], 7, i => i === 3 ? DOOR : { ...sash, w: 2.23, y: 1.1 }),
        ...sides(o, 11.5, -8, -5, 2, 1.3)
      ] });
      parapet('wall2', o, 6.1, .53, .1);
      tank(-7, 6.1, -6.3, 2.2, 3); tank(-2, 6.1, -6.3, 2, 2.6);
      box('wall2', -11.4, -1.2, -2.8, 11.4, .16, 10.3, 1);
      box('copper', -11.6, 4.49, -2.7, 11.6, 4.74, 10.6, 1);
      for (const x of [-10.8, -3.6, 3.6, 10.8]) {
        for (const z of [.8, 9.6]) {
          box('wood', x - .13, .15, z - .13, x + .13, 4.5, z + .13);
          for (const a of [-1, 1]) if (Math.abs(x + a * 1.65) < 11.5)
            tube('wood', [[x, 3.1, z], [x + a * 1.65, 4.43, z]], .12, 4);
        }
        box('wood', x - .13, 4.24, -2.6, x + .13, 4.5, 10.4);
      }
      for (const x of [-7.22, 7.22]) {
        for (const z of [2, 6.3]) {
          box('stone', x - 2.64, .16, z - .56, x + 2.64, 1, z + .56);
          box('tile', x - 2.8, .97, z - .68, x + 2.8, 1.12, z + .68);
          for (const u of [x - 1.4, x, x + 1.4]) {
            box('steel', u - .55, 1.12, z - .44, u + .55, 1.24, z + .44);
            box('water', u - .48, 1.24, z - .37, u + .48, 1.25, z + .37);
          }
          box('lit', x - 1.8, 4.38, z, x + 1.8, 4.5, z + .24);
        }
        crate(x, .16, 8.75);
      }
    },
    // Pilot station. A narrow stair tower supports the cantilevered
    // watch room, with a gallery above the boatshed.
    dockG() {
      const o = box4(-7.65, -9.6, 7.65, 8.2, .65);
      wall(o, -3, 5.2, { top: 1, holes: [
        { ...DOOR, s: o.near(-4, 8.2) },
        { s: o.near(2, 8.2), w: 6.4, h: 4, y: .16, deep: .7, back: 'door', edge: .31, arch: 1, rise: .76 },
        ...sides(o, 7.65, -6, 5, 4, 1.6)
      ] });
      lamp(o, o.near(-5.5, 8.2), 2.9);
      const stair = box4(-6.5, -6.3, 1.5, 3, .9);
      wall(stair, 5.19, 10.86, { role: 'wall2', top: 1, holes: [
        { ...DOOR, s: stair.near(-3, 3), y: 5.21 }, ...row(stair, [-6.5, -4], [-6.5, 1], 3, i => ({ ...WIN, h: 1.6, y: 6.34 + i * .8 }))
      ] });
      const cab = box4(-7.11, -6.9, 4.1, 5.95, 1.03);
      box('wall', -7.22, 10.55, -7, 4.21, 10.95, 6.05, 1);
      wall(cab, 10.92, 14.48, { top: 1, holes: [
        ...row(cab, [-4.9, 6], [1.9, 6], 3, { ...sash, w: 2.92, y: 11.73 }),
        ...[-7.11, 4.1].flatMap(x => row(cab, [x, -4.4], [x, 3.4], 3, { ...sash, w: 3.4, y: 11.73 }))
      ] });
      band('wall2', cab, 14.07, 14.5, -.03, .63);
      veranda(-7.3, 4.3, 10.77, 5.94, 1.65);
      mast(-4.7, 14.48, -2, 4.2);
      drain(-6.1, -9.69, -.2, 5.2);
      for (const x of [-6.4, 3.4]) tube('steel', [[x, 5.2, 4.2], [x, 10.6, 5.3]], .19, 6);
    },
    // Marine chandlery with twin cloth shades and a rack of timber spars.
    dockH() {
      const o = box4(-6.42, -6.61, 6.42, 4.9, .52);
      wall(o, -3, 7.8, { top: 1, holes: [
        { ...DOOR, s: o.near(-3.8, 4.9) },
        { s: o.near(1.3, 4.9), y: .92, h: 2.38, w: 5.35, deep: .79, bars: [3, 1] },
        ...row(o, [-4, 4.9], [4, 4.9], 4, { ...sash, y: 5 }),
        ...sides(o, 6.42, -4, 2, 3, 2)
      ] });
      parapet('wall2', o, 7.8, .76, 0);
      awning(-5.5, -2.3, 3.7, 4.87, 6.5, .56, { poles: 0 });
      awning(-1.9, 4.3, 3.7, 4.87, 6.5, .56, { poles: 0 });
      box('stone', -2, -1.04, 4.8, 5.98, .04, 6.53, 1);
      for (const x of [-.8, 3.1]) box('wood', x - .13, 0, 5.4, x + .13, .5, 6.4);
      for (let i = 0; i < 5; i++) tube('wood', [[-1.8, .62, 5.45 + i * .216], [4.1 - i * .21, .62, 5.45 + i * .216]], .104, 6);
      lamp(o, o.near(-2.46, 5), 2.5); drain(5.73, 5, -.1, 7.8);
      crate(5.1, .04, 5.66);
    },
    // Three suites over the hotel restaurant. The seaward side is open
    // behind a deep grille of vertical sun fins.
    stripE() {
      const o = box4(-8.66, -7.6, 8.66, 5.2, .72);
      wall(o, -3, 13.87, { top: 1, holes: [
        ...row(o, [-5.32, 5.2], [5.32, 5.2], 3, i => ({ w: 4.2, h: 3.53, y: .12, deep: .7, arch: 1, rise: .68, bars: [2, 1, 'wood'], back: i === 1 ? 'door' : 'pane' })),
        ...[5.1, 8.3, 11.5].flatMap(y => [
          ...row(o, [-5.32, 5.2], [5.32, 5.2], 3, { ...sash, w: 4.3, y: y - .56, h: 2.24 }),
          ...sides(o, 8.66, -5.1, 2.6, 3, y)
        ])
      ] });
      parapet('wall2', o, 13.87, .38, .14);
      for (const y of [4.45, 7.65, 10.85]) veranda(-8.17, 8.17, y, 5.2, 2.18);
      for (const x of [-8, -2.66, 2.66, 8]) {
        box('wall2', x - .2, -.3, 6.81, x + .2, 4.35, 7.18, 1);
        box('trim', x - .11, 4.25, 6.64, x + .11, 14, 7.65, 1);
      }
      box('wall2', -8.3, 13.8, 5, 8.3, 14.11, 7.63, 1);
      banner(o, o.near(7.78, 5.2), 3.86, .88, 2.25, 0);
      cooler(4, 13.87, -4, 1.62, 1.7); cooler(6, 13.87, -4, 1.62, 1.7);
    },
    // A stepped hillside house with an upper drying terrace.
    hillE() {
      const o = box4(-5.8, -5.5, 5.8, 4.79, .46);
      wall(o, -3, 4.03, { top: 1, holes: [
        { ...DOOR, s: o.near(0, 4.8) },
        ...[-3.26, 3.26].map(x => ({ ...sash, y: 1.21, s: o.near(x, 4.8) })),
        ...sides(o, 5.8, -3, 2, 2, 1.5)
      ] });
      const room = box4(-5.38, -5.03, .7, 2.65, .74);
      wall(room, 4.02, 7.79, { top: 1, holes: [
        { ...DOOR, s: room.near(.7, -.26), y: 4.07 },
        ...row(room, [-3.7, 2.65], [-1.1, 2.65], 2, { ...WIN, y: 5.2, arch: 1 })
      ] });
      parapet('wall2', o, 4.03, .75, 0, .24);
      parapet('wall', room, 7.79, .37, 0);
      for (const z of [-3.3, 2.73]) box('wood', 3.37, 4.02, z - .05, 3.47, 6.23, z + .05);
      tube('wood', [[3.42, 6.16, -3.34], [3.42, 6.16, 2.75]], .029, 4);
      for (let i = 0; i < 3; i++) box(i === 1 ? 'cloth2' : 'cloth', 3.38, 5.32 - i * .11, i * 1.4 - 2.32, 3.46, 6.17, i * 1.4 - 1.22);
      lamp(o, o.near(-1.47, 4.8), 2.45); drain(5, 4.88, -.1, 4.02);
    }
  };
}
