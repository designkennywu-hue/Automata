// The lower Garrison's quartermasters occupy the existing 24 × 14.8 m
// street parcels. Bake them with the other wall meshes so all their pipes,
// trim and doors instance in a handful of draws.
export function provision(b, k, P, roof) {
  const flip = k > 2 ? -1 : 1, type = k % 3, h = k > 2 ? 8.25 : 6.9;
  const x = 7.91 * flip, m = -3.73 * flip, z = 2.66, high = h + (type === 0 ? 6.65 : type === 1 ? 2.1 : 4.4);
  b.on('wall').round(m, -.81, 15.86, 7, .56, 0, h, .3, 3, 2);
  b.on('wall').round(x, .17, 7.52, 9, 1.05, 0, high, .68, 3, 2);
  b.at(x, 0, 4.64, 0, () => {
    P.door(-.72 * flip);
    P.louvre(2.12 * flip, .62, 1.5, 1.87);
    for (let y = 4.16; y < high - 1.8; y += 3.1) P.strip(0, y, 5.66, 1.39);
    b.on('acc').box(-3.07, 3.07, 3.69, 3.97, -.13, .28);
    b.on('trim').box(-1.12 * flip - .03, -1.12 * flip + .03, 1.08, 1.99, .35, .49, 'b');
    b.on('glow').box(-.54, .54, 1.96, 2.44, .356, .39, 'b');
  });
  b.at(m, 0, z, 0, () => {
    if (type === 0) {
      // A sheltered counter, armoured shutters and a row of queue rails.
      P.strip(0, 1.12, 12.4, 1.82);
      b.on('wall').box(-6.55, 6.55, 0, 1.06, .01, 1.27);
      b.on('trim').box(-6.74, 6.74, 1.04, 1.13, .01, 1.48, 'b');
      for (const u of [-5, 0, 5]) {
        for (const a of [1.71, 3.65]) b.on('trim').pipe([u, 0, a], [u, 1.08, a], .055);
        b.on('acc').bar([u, 1.05, 1.71], [u, 1.05, 3.65], .104);
        b.on('glow').box(u - .3, u + .3, 2.2, 2.61, .2, .26, 'b');
      }
    } else if (type === 1) {
      // Heavy stores. Shallow loading bay and captive trolley on a hoist.
      P.dock(0, 5.04, 2);
      for (const u of [-3.2, 3.2]) {
        b.on('trim').box(u - .12, u + .12, 5.46, 5.78, 0, 4.09, 'b');
        b.on('acc').box(u - .33, u + .33, 5.09, 5.6, 3.42, 3.83, '');
        b.on('trim').pipe([u, 5.11, 3.61], [u, 4.18, 3.61], .048);
        b.on('dark').lathe(u, 3.61, [[.18, 3.9], [.2, 4.13], [.06, 4.19]], 8);
      }
    } else {
      // A heat exchange station with a manifold beneath a service walk.
      P.louvre(3.14 * flip, .66, 6.14, 2.82);
      P.pipes(-4.6, h - .8, 2);
      P.pipes(-1.92, h - 1.3, 1);
      for (const u of [-5.94, -3.55, 0, 3.55, 5.94]) b.on('trim').pipe([u, 4.27, 1.51], [u, 5.37, 1.51], .048);
      for (const y of [4.8, 5.35]) b.on('trim').bar([-6, y, 1.51], [6, y, 1.51], .074);
      b.on('trim').box(-6, 6, 4.08, 4.29, 0, 1.63, 'b');
      b.on('acc').box(-6.13, 6.13, 4.05, 4.21, 1.62, 1.74, 'b');
    }
    const height = type === 0 ? 4.26 : h - .38;
    b.on('trim').box(-7.68, 7.68, height, height + .29, -.29, 3.85, '');
    b.on('acc').box(-7.68, 7.68, height, height + .16, 3.84, 3.97, '');
    for (const side of [-1, 1]) {
      const u = side * 7.28;
      b.on('wall').box(u - .13, u + .13, 0, height, 3.42, 3.68);
      b.on('trim').bar([u, height - 1.5, 3.58], [u, height, 1.84], .17);
      b.on('glow').box(side * 3.72 - 1.37, side * 3.72 + 1.37, height - .09, height, 2.87, 3.01, 'u');
    }
  });
  if (type === 2) {
    for (const u of [-3.6, 3.6]) {
      b.on('trim').lathe(m + u, -.4, [[1.84, h - .22], [1.84, h + 2.8], [1.49, h + 3.2]], 12);
      b.on('acc').lathe(m + u, -.4, [[1.86, h + 1.13], [1.86, h + 1.42]], 12, false);
    }
  } else {
    roof(h).vents(m, -.26, type === 0 ? 3 : 2, 1);
    roof(high).hatch(x, 1, 1.42);
  }
}
