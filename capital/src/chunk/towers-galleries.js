// The towers' transit halls are on the public (+v) face. Keep the lifts and
// service galleries out of the high bridge band and within existing pier pads.
const steel = [.062, .075, .081], glass = [.031, .054, .066], chalk = [.41, .403, .38];
const trim = [[.29, .15, .078], [.106, .188, .193], [.25, .27, .25], [.235, .197, .114]];
const light = [[1, .57, .30], [.62, .87, .98], [1, .85, .63], [.90, .71, .42]];
export function transitHall(K, b, id, eye, piers) {
  const { c, s, a, w } = b, metal = trim[id % 4], lit = light[id % 4];
  // Set instance seeds here. Dressing a hall must not reroll the surrounding city.
  let state = 307 + id;
  const part = (u, y, v, W, h, d, mat, col, seed, near, mesh = 'box', turn = 0) =>
    K.put(mesh, b.x + u * c + v * s, eye + y, b.z + v * c - u * s, W, h, d, mat, col,
      { rot: a + turn, seed: seed ?? ((state = state * 16807 % 2147483647) / 2147483647), near });
  const rise = b.top - 4;
  for (const [j, [u, v, width]] of piers.entries()) {
    if (width < 6) continue;
    const k = (id + j * 3) % 5, face = v + width / 2, sign = k === 4 ? steel : metal;
    part(u, .18, face + .03, width * .86, .34, .19, 'raw', steel, null, 420);
    if (width === 12) {
      // Pair of glazed lift doors in the joint of the old curtain wall.
      const x = u + (k - 2) * .93;
      part(x, .042, face + .11, 3.68, 3.74, .25, 'ribs', sign, null, 420);
      for (const side of [-1, 1]) {
        part(x + side * .744, .06, face + .246, 1.45, 2.97, .13, 'plain', glass, null, 420);
        part(x + side * .48, 1.06, face + .346, .035, .93, .055, 'plain', chalk, null, 180);
        part(x + side * 1.66, 2.1, face + .243, .072, 1.17, .054, 'glow', lit, 1.35, 420);
      }
      part(x, 3.13, face + .36, 3.1, .05, .16, 'glow', lit, 2.1, 420);
      part(x, 3.2, face + .31, 3.5, .18, .76, 'plain', steel, null, 420);
      part(x, 3.38, face + .26, .58, .21, .09, 'plain', glass, null, 180);
      for (let n = 0; n <= id % 4; n++) part(x - .17 + .11 * n, 3.412, face + .32, .044, .13, .03, 'glow', lit, 1.2, 180);
    } else if (k < 2) {
      const y = rise - 2.3;
      part(u - 1.96, .2, face + .05, .2, y, .22, 'plain', sign, null, 420);
      part(u - 1.61, .2, face + .05, .075, y, .13, 'plain', steel, null, 420);
      part(u, 1.4, face + .08, 1.55, 1.2, .25, 'ribs', sign, null, 420);
      part(u, 2.78, face + .08, 1.25, .046, .15, 'glow', lit, .95, 420);
    } else {
      part(u, 2.6 + k * .7, face, 5.97, .36, .18, 'plain', metal, null, 420);
      part(u + 2, .36, face, .5, rise - 2.1, .28, 'ribs', steel, null, 420);
    }
  }

  // One façade for each vertical circulation system. Lounges, winter
  // gardens and express lift banks have different sections and rhythms.
  const levels = [[112, 194], [87, 133, 244], [173], [92, 219, 240]][id % 4];
  const v = w * .4, span = w * [.48, .56, .42, .62][id % 4], axis = w * .12;
  const y1 = levels.at(-1) + 29 + (id % 3) * 19;
  part(axis, b.top, v + .48, span, y1 - b.top, 1.5, 'ribbon', glass, null, 4200);
  const bays = 3 + id % 4;
  for (let j = 0; j <= bays; j++) {
    const x = axis + (j / bays - .5) * span, h = y1 - b.top - (j % 3) * 7;
    part(x, b.top, v + 1.44, .82, h, 1.55, 'ribs', j % 2 ? steel : metal, null, 4200);
    if (j === 0 || j === bays) part(x, b.top + 1, v + 2.26, .11, h - 1.7, .11, 'glow', lit, .82, 1700);
  }
  for (const [n, y] of levels.entries()) {
    const type = (id + n * 2) % 3, W = span * [1.06, 1.23, .84][type];
    const depth = [10, 15, 8][type], H = [5.6, 8.7, 4.6][type], x = axis + span * (n % 2 - .5) * .17;
    const deck = (u, h, z, ...args) => part(x + u, y + h, v + z, ...args);
    deck(0, -1.2, depth / 2, W + 1, 1.2, depth + 1, 'raw', chalk, null, 4200);
    deck(0, -1.68, depth * .44, W * .96, .48, depth * .97, 'plain', steel, null, 4200);
    deck(0, H, depth * .43, W + .6, .9, depth * .94, 'ribs', metal, null, 4200);
    deck(0, H - .16, depth * .88, W - 1, .12, .25, 'glow', lit, 1.9, 1700);
    const runs = Math.ceil(W / 5);
    for (let j = 0; j <= runs; j++) {
      const u = W * (j / runs - .5);
      deck(u, 0, depth * .81, .24, H, .34, 'plain', steel, null, 1700);
      deck(u, 0, depth + .27, .065, 1.14, .065, 'plain', steel, null, 420);
      if (j === runs) continue;
      if (type === 2 || (type === 0 && j % 3 === 0)) {
        const m = u + W / runs / 2;
        deck(m, 0, depth * .55, W / runs - .18, H, depth * .49, 'office', glass, null, 1700);
        deck(m, H - 1.2, depth * .80, W / runs - .5, .23, .17, 'glow', lit, .78, 800);
      } else if (type === 1 && (j + n) % 3 !== 2) {
        const m = u + W / runs / 2, t = (j * 13 + id * 5 + n * 3) % 7;
        const z = depth * (.59 + t * .018), r = 2.6 + t * .24, height = 4.7 + (t * 5 % 6) * .47;
        deck(m, 0, z, 3.44, .64, 2.82, 'raw', metal, null, 800);
        deck(m, .58, z, 3.52, .16, 2.94, 'plain', chalk, null, 800);
        deck(m, .73, z, 3.22, .036, 2.66, 'plain', steel, null, 420);
        deck(m, .74, z, r, height, r, 'leaf', [.066 + .004 * t, .116, .049], null, 800, 'leaf', j * 1.3);
        // Low planting masks the root ball and breaks the line of pots.
        for (let p = 0; p < 3; p++) {
          const X = m + (p - 1) * .9, size = 1.36 + (t + p) % 3 * .32;
          deck(X, .28, z + .72, 1.62, size, 1.44, 'leaf', [.095, .16, .055], null, 420, 'leaf', p * 2);
        }
      } else {
        // A long seat faces the sky. Leave the outer circulation strip clear.
        const m = u + W / runs / 2, z = depth * .71;
        for (const side of [-1, 1]) deck(m + side * 1.14, 0, z, .18, .42, .62, 'raw', steel, null, 420);
        deck(m, .42, z, 3.14, .11, .77, 'plain', metal, null, 420);
        deck(m, .52, z - .32, 3.14, .44, .11, 'plain', metal, null, 420);
      }
    }
    for (const h of [.38, 1.09]) deck(0, h, depth + .27, W, .065, .065, 'plain', steel, null, 420);
    for (const side of [-1, 1]) {
      const u = side * W / 2;
      deck(u, 0, depth * .42, .36, H, depth * .84, 'ribs', metal, null, 1700);
      deck(u, 1.09, depth * .92, .065, .065, depth * .16 + .59, 'plain', steel, null, 420);
      for (let j = 0; j < 3; j++) deck(u * .78, -3.2 - j * 1.57, depth * (.445 - j * .103), 1.44, 1.58, depth * (.89 - j * .206), 'raw', chalk, null, 1700);
    }
  }
}

// The exported concrete box carries a 35 m deep side girder on each edge.
// Dress the outer faces between the existing 70 m diaphragms. Keep the
// underside work within the recess and leave the roof line untouched.
export function skyway(K,x,y,z,a,length) {
  const c=Math.cos(a),s=Math.sin(a);
  const part=(u,h,v,w,t,d,mat,col,seed=.37,near)=>
    K.put('box',x+u*c+v*s,y+h,z+v*c-u*s,w,t,d,mat,col,{rot:a,seed,near});
  for(const side of [-1,1]){
    const edge=side*15;
    // Negative ribbon seed selects continuous concourse lighting.
    part(edge,8,0,.82,9,length,'ribbon',glass,-.59);
    for(const h of [7.45,17])part(side*15.28,h,0,1.12,.57,length,'plain',steel);
    part(side*15.52,12.35,0,.38,.42,length,'plain',steel);
    part(side*15.55,16.74,0,.26,.18,length,'glow',light[0],.69);
    part(side*8,-1.4,0,1.2,1.46,length,'plain',steel);
  }
  for(let v=-length/2+7;v<length/2-1;v+=7){
    const n=Math.round((v+length/2)/7);
    if(n%10===0)continue;
    for(const side of [-1,1])
      part(side*15.46,8,v,.48,9,.36,'plain',steel,.35,960);
    if(n%2===0)part(0,-1.85,v,22,1.89,.58,'plain',steel,.39,820);
  }
}
