import { cornerShop, smallMerchant } from './corner-shops.js';
import { drapery } from './elevation-parts.js';

// Extra street-scale geometry has its own random stream. A change to a shop
// window must never move the next house, a junction or a parked car.
export function frontage(f, u = 0) {
  const [x, z] = f.at(u, 0);
  let state = (Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(z * 100), 19349663)) >>> 0;
  const roll = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const pick = a => a[Math.floor(roll() * a.length)];
  const box = (x, y, z, w, h, d, mat, col, near = 175, seed = roll()) =>
    f('box', x, y, z, w, h, d, mat, col, { near, seed });
  // A neighbourhood is wider than a building plot. Let some owners dissent.
  const district = Math.sin(x / 97 + .7 * Math.sin(z / 83)) + .73 * Math.cos(z / 65 + x / 230);
  return { roll, pick, box, district };
}

const stone = [.32, .29, .25], ink = [.043, .048, .052], trim = [.45, .42, .37];
const cedar = [.21, .115, .06], bronze = [.27, .17, .075], steel = [.24, .26, .26];

// City shop bays. Keep the arcade line marked by the old columns. Open
// the space behind it, leaving a clear approach on either the left or right.
export function storefront(f, y, L, D, arcade, locate) {
  const { box, pick, roll, district } = frontage(f);
  const aisle = arcade ? 3.2 : .6, top = arcade ? 4.2 : 3.3;
  const depth = Math.min(D - aisle - .65, 3.90 + roll() * 3.2);
  const street = -D / 2, start = street + aisle;
  const local = district > .45 ? 'food' : district < -.55 ? 'work' : 'shop';
  const service=locate?.(f,L,D,arcade,depth);
  const type = service ? (service==='freshway'?'shop':'food') : roll() < .55 ? local : pick(['food', 'work', 'shop', 'cafe']);
  const accent = pick({
    food: [[.35, .058, .024], [.55, .22, .035], [.075, .13, .11]],
    work: [[.045, .11, .14], [.125, .15, .155], [.25, .255, .22]],
    shop: [[.20, .14, .10], [.12, .22, .19], [.31, .30, .23]],
    cafe: [[.24, .10, .065], [.11, .085, .058], [.052, .10, .09]]
  }[type]);
  const open = !!service || depth > 3.85 && L >= 4.6 && roll() < (arcade ? .9 : .68);
  const flip = roll() > .5 ? 1 : -1;
  const run = L / 2;
  // These slab edges read in silhouette when orbiting the block.
  if (arcade) {
    box(0, y + top - .39, street + .32, L, .39, .85, 'raw', accent, 800);
    if (roll() < .63) box(0, y + top - .51, street + .08, L, .13, .52, 'plain', steel, 420);
  }
  if (!open) {
    // Recessed but closed. Transoms, metal shutters and a hinged side door.
    const w = L - .76, panel = flip * (w / 2 - .62);
    box(panel, y, start - .16, 1.24, 2.42, .16, 'plain', accent, 420);
    box(panel, y + .78, start - .26, .89, 1.4, .08, 'plain', ink);
    box(panel + .47 * flip, y + .85, start - .33, .05, .45, .08, 'plain', trim);
    if (type === 'work') {
      box(-.61 * flip, y + .02, start - .17, w - 1.23, top - .76, .17, 'ribs', steel, 420);
    } else {
      const n = Math.ceil(w / 2.1);
      for (let i = 1; i < n; i++) box(w * (i / n - .5), y, start - .14, .085, top - .6, .12, 'plain', ink);
      box(0, y + 2.31, start - .16, w, .1, .13, 'plain', ink);
    }
    return null;
  }

  const rear = start + depth, spine = flip * (run - .17), warm = type === 'food' || type === 'cafe';
  const finish = warm ? cedar : pick([ink, steel, accent]);
  const side = pick([stone, trim, [.20, .195, .17]]);
  const wallSpan = depth + (arcade ? 0 : aisle);
  const counter = type === 'work' ? 1.15 : .93;
  const width = Math.min(L - 2.86, 2.55 + roll() * 2.5);
  const cx = flip * (run - .60 - width / 2);
  // All surfaces terminate behind the kerb, within the plot.
  for (const s of [-1, 1]) {
    box(s * (run - .1), y, rear - wallSpan / 2, .2, top, wallSpan, 'raw', side, 420);
    box(s * (run - .17), y, start - .04, .33, top, .3, 'plain', finish, 420);
  }
  box(0, y - .04, rear - wallSpan / 2, L, .09, wallSpan, warm ? 'parquet' : 'ceramic', warm ? [.245, .18, .121] : stone, 420);
  box(0, y + top - .16, rear - wallSpan / 2, L, .15, wallSpan, 'raw', side, 420);
  box(0, y + top - .65, start, L - .4, .56, .3, 'plain', accent, 420);
  const v = start + depth * .51;
  const [x, z] = f.at(-flip * 1.25, start - (arcade ? 1.68 : .87));
  const [X, Z] = f.at(cx, v + .24);
  const target = f.at(cx * .59, v + .36);
  const shot = { x, y: y + 1.65, z, dist: 0, yaw: Math.atan2(x - target[0], z - target[1]) * 180 / Math.PI, pitch: 5, fov: 71, mood: 'day' };
  const clearance = type === 'shop' && L > 8.5 && depth > 5.2 ? 1.84 : 1.27;
  const unit = { localService:service, rear, type, depth, width: L, entrance: f.at(-flip * (run - clearance), start - .6), shot, lamp: [X, y + top - 1, Z] };
  const workshop = type === 'work' && roll() < .19;
  const plan = service || (type === 'shop' ? pick(['ceramics', 'vinyl', 'press', 'linen', 'gallery']) :
    type === 'work' ? (workshop ? 'repair' : pick(['radio', 'drill', 'repair'])) :
    type === 'cafe' ? pick(['espresso', 'bistro', 'diner']) :
    pick(['diner', 'bakery', 'counter', 'bistro', 'produce']));
  const small=service==='freshway'?'freshway':service?null:smallMerchant(plan,L,depth,roll);
  if(small){
    unit.merchant=small;
    cornerShop(f,unit,{y,start,flip,top,roll,arcade});
    return unit;
  }
  unit.merchant=plan;
  const sign = { ceramics: 47, vinyl: 49, press: 42, linen: 15, gallery: 46, repair: 63, radio: 44, drill: 43,
    diner: 36, bakery: 33, counter: 1, bistro: type === 'cafe' ? 45 : 5, produce: 3, espresso: 45 }[plan];
  const sw = arcade ? 2.14 : 1.91, fascia = arcade ? start - .18 : street - .83;
  const sx = (L - sw - 1) * .35 * flip;
  box(sx, y + (arcade ? 3.56 : 2.779), fascia, sw, sw / 4, .067, 'shopSign', accent, 420, sign);
  box(0, y + .05, rear - .12, L - .41, 2.55, .22, warm ? 'ceramic' : 'metal', finish, 420);
  box(-flip * (run - .95), y + .05, rear - .28, 1.12, 2.15, .14, 'plain', accent);
  if (!['ceramics', 'repair', 'counter', 'espresso'].includes(plan)) {
    merchant(f, { plan, box, y, run, flip, start, depth, top, accent, finish, sign, pick, roll });
    return unit;
  }
  const lamps = Math.min(4, Math.max(1, Math.floor(width / 1.1)));
  for (let i = 0; i < lamps; i++) {
    const u = cx + width * ((i + .5) / lamps - .5);
    const v = start + depth * .33, drop = top * .23;
    box(u, y + top - drop, v, .036, drop - .1, .035, 'plain', ink);
    if (warm) f('inShade', u, y + top - drop - .17, v, .45, .24, .45, 'brass', bronze, { seed: roll(), near: 175 });
    else box(u, y + top - drop - .13, v, .34, .15, .34, 'metal', finish);
    box(u, y + top - drop - .19, v, .29, .07, .29, 'glow', warm ? [1, .69, .31] : [.88, .94, 1], 420, 3.4);
  }
  // Leave a full-height side aisle around the service counter.
  box(cx, y + .05, v, width, counter - .05, .78, warm ? 'wood' : 'ribs', finish, 420);
  box(cx, y + counter, v, width + .13, .075, .91, 'marble', warm ? trim : ink, 420);
  box(cx, y + .075, v - .41, width, .11, .09, 'plain', ink);
  box(cx + flip * (width * .32), y + counter + .08, v - .08, .36, .32, .26, 'plain', ink);
  // Back wall: shelves use real partitions and a warm recessed light strip.
  const rows = type === 'work' ? 2 : 3, rack = Math.min(L - 2, width + .44);
  for (let j = 0; j < rows; j++) {
    const h = y + .6 + j * .62;
    box(cx, h, rear - .44, rack, .065, .48, warm ? 'wood' : 'metal', side);
    if (j === 0 || !warm) {
      const bins = Math.floor(rack / .46);
      for (let i = 0; i < bins; i++) {
        if (roll() < .17) continue;
        const b = rack / bins, u = cx + b * (i + .5 - bins / 2);
        box(u, h + .07, rear - .44, b * (.56 + roll() * .37), .13 + .29 * roll(), .3, 'plain', pick([accent, trim, cedar, steel, stone, bronze]));
      }
    }
  }
  box(cx, y + 2.25, rear - .52, rack, .06, .15, 'glow', [1, .76, .5], 420, 1.45);
  if (warm) {
    for (let i = 0; i < lamps; i++) {
      const u = cx + width * ((i + .5) / lamps - .5);
      box(u, y + .05, v - .95, .11, .57, .11, 'plain', ink);
      if (type === 'cafe') f('inStool', u, y + .62, v - .95, .44, .09, .44, 'linen', pick([accent, cedar]), { seed: roll(), near: 175 });
      else box(u, y + .62, v - .95, .42, .09, .39, 'wood', pick([accent, cedar]));
      box(u, y + .06, v - .95, .34, .05, .31, 'plain', ink);
    }
  } else {
    box(spine - flip * .18, y + .34, v, .23, 1.87, depth * .7, 'ribs', accent);
    if (type === 'shop') {
      const u = -flip * (run - .475);
      box(u, y + .05, start + .58, .56, .82, .68, 'stone', side);
      f('inJar', u, y + .87, start + .58, .374, .49, .374, 'china', accent, { seed: roll(), near: 114 });
    }
  }
  // Furnishings change with the use of the bay. The short-range models
  // share the interior kit's turned profiles and its surface treatments.
  const place = (mesh, u, h, z, w, H, d, mat, col) =>
    f(mesh, u, y + h, z, w, H, d, mat, col, { seed: roll(), near: 114 });
  const deck = counter + .075;
  // Wider tenancies have a separate display area between the staff door
  // and shelving. The approach stays open even when the counter is long.
  const free = L - .6 - width, bay = free - 2.76;
  if (bay > 1.6 && depth > 4.5) {
    const u = flip * (2.53 + bay / 2 - run), b = Math.min(bay, 4.7);
    const front = rear - .85, frame = warm ? 'wood' : 'metal';
    box(u, y + .04, rear - .53, b, .78, .61, frame, accent);
    box(u, y + .82, rear - .55, b + .08, .075, .7, 'marble', trim);
    const n = Math.ceil(b / .82), dw = b / n;
    for (let j = 0; j < n; j++) {
      const a = u + dw * (j + .5 - n / 2);
      box(a, y + .11, front, dw - .032, .68, .06, frame, finish);
      box(a, y + .66, front - .05, .21, .035, .07, 'metal', steel);
      if (warm) {
        const size = .23 + .14 * roll(), h = size * (.9 + .43 * roll());
        place('inJar', a, .90, rear - .55, size, h, size, 'china', pick([ink, trim, accent, steel]));
        box(a, y + .91 + h, rear - .55, size * .49, .04, size * .49, 'wood', bronze);
      } else if (roll() < .73) {
        box(a, y + .90, rear - .55, dw * .72, .27 + .22 * roll(), .43, frame, pick([ink, trim, steel]));
      }
    }
    const title = type === 'cafe' ? 53 : type === 'food' ? 52 : sign;
    const w = Math.min(2.73, b * .84);
    box(u, y + 1.53, rear - .29, w + .16, w / 4 + .17, .13, frame, warm ? bronze : steel);
    box(u, y + 1.62, rear - .39, w, w / 4, .08, 'shopSign', ink, 175, title);
    if (warm && depth > 5.6) {
      // A menu under a brass picture light on the return wall.
      const edge = flip * (run - .27), z = start + depth * .52;
      box(edge, y + .34, z, .13, 1.84, 2.41, 'wood', finish);
      box(edge - flip * .071, y + .44, z, .078, 1.64, 2.2, 'plain', ink);
      for (let i = 0; i < 6; i++) {
        const len = .86 + .57 * roll();
        box(edge - flip * .123, y + .72 + i * .213, z + flip * (.89 - len / 2), .034, .045, len, 'plain', trim);
        box(edge - flip * .123, y + .72 + i * .213, z - flip * .85, .034, .045, .145, 'plain', trim);
      }
      box(edge - flip * .095, y + 2.17, z, .35, .094, 2.44, 'brass', bronze);
      box(edge - flip * .21, y + 2.12, z, .089, .068, 2.24, 'glow', [1, .73, .48], 175, 1.8);
    } else if (type === 'work') {
      // Tool rail and long handled spanners mounted on a ribbed backboard.
      const edge = flip * (run - .51), z = start + depth * .61;
      box(edge, y + 1.99, z, .089, .087, 1.58, 'metal', steel);
      for (let i = -2; i <= 2; i++) {
        const len = .45 + roll() * .64;
        box(edge - flip * .05, y + 1.96 - len, z + i * .313, .07, len, .061, 'metal', trim);
        box(edge - flip * .05, y + 1.87 - len, z + i * .313, .085, .18, .089, 'metal', pick([cedar, accent, ink]));
      }
    }
  }
  if (type === 'work') {
    // Bench vice, parts drawers and a folding task lamp.
    const edge = cx - flip * width * .29, tool = pick([accent, [.21, .035, .023], [.064, .12, .163]]);
    box(edge, y + deck, v - .13, .35, .19, .45, 'metal', tool);
    for (const q of [-1, 1]) box(edge, y + deck + .18, v - .13 + q * .13, .45, .16, .095, 'metal', steel);
    box(edge, y + deck + .04, v - .38, .044, .28, .06, 'metal', trim);
    box(cx, y + deck, v + .30, .058, .78, .058, 'metal', ink);
    box(cx, y + deck + .72, v + .30, .69, .08, .075, 'metal', steel);
    box(cx - .29 * flip, y + deck + .63, v + .3, .19, .123, .21, 'metal', tool);
    const bins = Math.min(5, Math.floor(width / .67));
    for (let i = 0; i < bins; i++) {
      const u = cx + width * ((i + .5) / bins - .5);
      box(u, y + .23, v - .41, width / bins - .04, .77, .075, 'metal', tool);
      box(u, y + .82, v - .46, .22, .042, .071, 'metal', steel);
    }
  } else if (type === 'cafe') {
    // Espresso boiler under a rail of cups, a curved shade over the pass.
    const u = cx - flip * width * .2;
    box(u, y + deck, v + .03, .72, .37, .43, 'metal', ink);
    box(u, y + deck + .37, v, .77, .175, .54, 'brass', bronze);
    for (const q of [-1, 1]) {
      place('inCup', u + q * .17, deck + .55, v, .11, .108, .11, 'china', trim);
      box(u + q * .15, y + deck + .25, v - .23, .063, .22, .13, 'metal', steel);
    }
    place('inJar', cx + flip * width * .1, deck, v, .181, .27, .18, 'china', accent);
    for (let i = 0; i < 4; i++) place('inBread', cx + (i - 1.5) * .41, 1.29, rear - .44,
      .27, .18, .23, 'wood', pick([bronze, cedar]));
  } else if (type === 'food') {
    // Hanging cloth strips at the service side only. Keep the entrance high.
    const strip = width / 5, base = y + top - .62;
    box(cx, base - .04, start - .12, width + .22, .075, .067, 'wood', ink);
    for (let i = -2; i <= 2; i++) {
      const h = .35 + roll() * .145;
      box(cx + i * strip, base - h, start - .12, strip - .024, h, .044, 'linen', i === 0 ? trim : accent);
    }
    for (let i = -1; i <= 1; i++) {
      const u = cx + (i - .67) * width * .17;
      place('inCup', u, deck, v - .14, .225, .10, .225, 'china', trim);
      box(u, y + deck + .084, v - .14, .155, .008, .11, 'wood', bronze);
    }
  } else {
    // A different display height for each plinth along the shop window.
    for (let i = 0; i < 3; i++) {
      const h = .07 + roll() * .23, u = cx + (i - 1.5) * width * .156;
      const d = .205 + roll() * .113;
      box(u, y + deck, v, d + .08, h, .4, 'wood', pick([trim, cedar, ink]));
      place('inJar', u, deck + h, v, d, .22 + roll() * .31, d, 'china', pick([accent, trim, steel, ink]));
    }
    if (L > 8.5 && depth > 5.2) {
      const edge = -flip * (run - .53);
      box(edge, y + .05, v, .50, 1.73, depth * .54, 'wood', finish);
      for (const h of [.65, 1.18, 1.73]) box(edge, y + h, v, .75, .09, depth * .55, 'wood', trim);
    }
  }
  return unit;
}

// Coordinates are measured in from the trading wall and back from the
// threshold. Mirror the entire fit-out with the door. The last 2.26 m
// remain clear to the staff door even on a 4.6 m frontage.
function merchant(f, { plan, box, y, run, flip, start, depth, top, accent, finish, sign, pick, roll }) {
  const x = u => flip * (run - u);
  const put = (u, h, z, w, H, d, mat, col, near, seed) =>
    box(x(u), y + h, start + z, w, H, d, mat, col, near, seed);
  const prop = (mesh, u, h, z, w, H, d, mat, col) =>
    f(mesh, x(u), y + h, start + z, w, H, d, mat, col, { seed: roll(), near: 114 });
  const edge = 2 * run - 2.26, span = Math.min(edge - .36, 8.2);
  const end = .3 + span, mid = .3 + span / 2, back = depth - .25;
  const ochre = [.52, .25, .05], clay = [.32, .078, .043], blue = [.038, .092, .126];
  const cream = [.64, .57, .46], sage = [.126, .212, .154], paper = [blue, cream, sage, ochre, clay, ink, accent];
  const till = (u, z, w) => {
    put(u, .05, z, w - .09, .13, .58, 'metal', ink);
    put(u, .18, z, w, .73, .68, 'wood', cedar);
    put(u, .91, z, w + .08, .065, .77, 'marble', trim);
    put(u + .14, .975, z, .34, .087, .27, 'metal', ink);
    put(u + .14, 1.06, z, .28, .185, .06, 'metal', steel);
  };
  const rail = (u, z, w, h) => {
    for (const q of [-.37, .37]) put(u + w * q, h, z, .026, top - .15 - h, .026, 'metal', ink);
    put(u, h, z, w, .085, .123, 'metal', ink);
    put(u, h - .025, z, w - .12, .03, .082, 'glow', [.91, .91, 1], 175, 2.15);
  };
  const tag = (u, h, z, w, id) => {
    put(u, h - .055, z, w + .11, w / 4 + .11, .09, 'wood', bronze);
    put(u, h, z - .062, w, w / 4, .049, 'shopSign', ink, 175, id);
  };
  const pendant = (u, z, h, w) => {
    put(u, h + .19, z, .022, top - h - .33, .022, 'metal', ink);
    prop('inShade', u, h, z, w, .21, w, 'brass', bronze);
    put(u, h - .02, z, w * .63, .052, w * .63, 'glow', [1, .69, .39], 175, 2.65);
  };
  // In double and triple bays, tie a second service station to the rear
  // wall. Keep large windows open to the street, with a path at each end.
  if (edge > end + 1.35) {
    const w = edge - end - .65, u = end + .46 + w / 2;
    put(u, .05, back - .39, w, .84, .74, 'wood', finish);
    put(u, .89, back - .39, w + .06, .074, .77, 'marble', cream);
    tag(u, 1.58, back - .04, Math.min(2.4, w * .9), sign);
    for (let i = 0, n = Math.min(7, Math.ceil(w / .94)); i < n; i++) {
      const a = u + w * ((i + .5) / n - .5);
      put(a, .14, back - .78, w / n - .03, .71, .054, 'wood', accent);
      put(a, .75, back - .83, .16, .046, .06, 'brass', bronze);
    }
  }
  // A shallow fitted return is clear of the customer aisle. Mirror,
  // printed panels or acoustic lining share the same brass edge detail.
  const len = Math.min(depth - 1.47, 4.4);
  const panels = plan === 'linen' ? 1 : Math.min(4, Math.floor(len / .96));
  const height = plan === 'linen' ? 1.91 : 1.084;
  for (let i = 0; i < panels; i++) {
    const z = 1.01 + len * (i + .5) / panels, b = Math.min(1.28, len / panels - .086);
    const h = plan === 'linen' ? .37 : 1.071;
    const metal = plan === 'linen' || plan === 'drill';
    put(2 * run - .249, h, z, .102, height, b, 'wood', bronze);
    put(2 * run - .307, h + .041, z, .043, height - .082, b - .086, metal ? 'metal' : 'linen', metal ? [.33,.397,.425] : pick(paper));
    if (!metal) {
      put(2 * run - .336, h + .153, z, .024, height * .44, b * .48, 'linen', cream, 114);
      put(2 * run - .336, h + .804, z, .024, .082, b * .69, 'linen', cream, 114);
    }
  }
  if (plan === 'press' || plan === 'vinyl') {
    const books = plan === 'press', w = Math.min(5, span), unit = w / Math.ceil(w / 1.25);
    // Bookcase modules with independently filled shelves, or a raised
    // sleeve wall over low record bins. No shared glassware display.
    put(mid, .05, back - .19, w, .43, .41, 'wood', cedar);
    put(mid, .48, back - .044, w, 1.74, .09, 'wood', ink);
    for (let i = 0; i <= Math.ceil(w / 1.25); i++) {
      put(mid - w / 2 + i * unit, .47, back - .2, .046, 1.79, .42, 'wood', cedar);
    }
    const rows = books ? 4 : 3, n = Math.min(books ? 13 : 9, Math.floor(w / (books ? .18 : .42)));
    const pitch = w / n;
    for (let j = 0; j < rows; j++) {
      const h = .47 + j * 1.74 / rows;
      put(mid, h, back - .21, w, .046, .44, 'wood', bronze);
      for (let i = 0; i < n; i++) {
        if (roll() < .15) continue;
        const u = mid + (i + .5 - n / 2) * pitch, width = books ? pitch * .86 : .34;
        put(u, h + .046, back - .259, width, books ? .21 + .16 * roll() : .34, books ? .24 : .073, 'linen', pick(paper), 114);
        if (!books && roll() < .56) put(u, h + .094, back - .308, .26, .081, .028, 'plain', pick(paper), 114);
      }
    }
    put(mid, 2.21, back - .24, w + .08, .087, .48, 'wood', cedar);
    if (books) {
      till(end - .59, depth * .55, 1.08);
      const u = .77, z = depth * .29;
      put(u, .05, z, .67, .71, 1.17, 'wood', finish);
      put(u, .76, z, .83, .06, 1.25, 'wood', bronze);
      for (let i = -1; i <= 1; i++) {
        const q = 2 + Math.floor(roll() * 4);
        for (let j = 0; j < q; j++) put(u + .057 * roll(), .82 + j * .065, z + .37 * i, .43, .064, .31, 'linen', pick(paper), 114);
      }
      rail(mid, depth * .44, Math.min(w, 2.84), top - .74);
    } else {
      const q = Math.min(4, Math.max(2, Math.floor(span / .7))), bw = Math.min(span / q, .76);
      const u0 = end - q * bw, z = .87 + .19 * depth;
      const deep = depth > 6 && span > 3.31;
      for (let i = 0; i < q; i++) {
        const u = deep ? 1.1 : u0 + bw * (i + .5), h = .61 + (i % 2) * .082;
        const v = deep ? 1.14 + .942 * i : z;
        put(u, .05, v, bw - .07, h - .05, .84, 'wood', cedar);
        put(u, h, v, bw - .01, .153, .92, 'wood', finish);
        for (let j = -2; j <= 2; j++) {
          put(u, h + .153, v + j * .16, .356, .29 + j * .034, .14, 'linen', pick(paper), 114);
        }
        put(u, h + .199, v - .404, .254, .135, .034, 'plain', cream, 114);
      }
      tag(mid, 2.31, back - .09, Math.min(1.88, w - .23), 62);
      if (deep) {
        till(end - .71, z + .32, 1.26);
        rail(mid, z, Math.min(span, 3.44), 2.3);
      } else {
        pendant(end - .51, z, 2.12, .5);
        pendant(u0 + .52, z, 2.24, .36);
      }
    }
  } else if (plan === 'linen') {
    // A fabric shop. The pleated curtain is hung from a brass rail with
    // a gap for the changing cubicle. The window holds sample lengths.
    drapery();
    const w = Math.min(span * .61, 1.83);
    put(.31 + w, .05, back - .7, .087, 2.16, 1.41, 'wood', finish);
    put(.28 + w / 2, 2.16, back - 1.36, w + .14, .058, .076, 'brass', bronze);
    for (let i = 0; i < 9; i++) {
      put(.32 + (i + .5) * w * .076, .16, back - 1.34 - .06 * (i % 2), w * .091, 2.01, .091, 'linen', i % 2 ? accent : sage);
    }
    const m = Math.min(3, span), u = end - m / 2, z = .63 + .13 * depth;
    const h = 1.68 + .27 * roll(), n = Math.min(9, Math.floor(m / .25));
    for (const s of [-1, 1]) {
      put(u + s * (m / 2 - .08), .05, z, .054, h, .055, 'brass', bronze);
      put(u + s * (m / 2 - .08), .05, z, .091, .075, .79, 'metal', ink);
    }
    put(u, h, z, m, .062, .054, 'brass', bronze);
    for (let i = 0; i < n; i++) {
      const a = u + (i + .5 - n / 2) * (m - .3) / n, len = .72 + .53 * roll(), c = pick(paper);
      const turn = (roll() - .5) * .35;
      f('shopHanger', x(a), y + h - .255, start + z, .054, .28, .471, 'wood', cedar, { seed: roll(), turn, near: 114 });
      f('shopCoat', x(a), y + h - len - .12, start + z, .132, len, .494, 'linen', c, { seed: roll(), turn, near: 114 });
    }
    rail(u, z, m, 2.34);
    const table = span - w - .28;
    if (table > .91) {
      till(end - .5, back - .89, .93);
      tag(end - .5, 1.57, back - .07, .92, sign);
    }
  } else if (plan === 'gallery') {
    // Framed diptych, separate plinths and one long bench on deep plots.
    const w = Math.min(span, 4.8), n = w > 3.65 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const u = mid + (i + .5 - n / 2) * w / n, b = w / n - .19;
      const c = pick([clay, ink, sage, blue]), high = .39 + .6 * roll();
      put(u, .58, back - .056, b, 1.67, .124, 'wood', ink);
      put(u, .625, back - .122, b - .091, 1.58, .034, 'linen', cream);
      put(u, .788, back - .15, b - .34, 1.247, .028, 'linen', c);
      put(u, .79, back - .167, b - .34, high, .025, 'linen', pick([bronze, ochre, accent]));
      put(u - b * .097, 1.46, back - .19, b * .136, .471, .024, 'linen', pick([clay, cream, blue]));
      put(u, 2.28, back - .14, .036, .16, .32, 'brass', bronze);
      put(u, 2.27, back - .31, .49, .063, .067, 'glow', [1, .82, .56], 175, 1.92);
    }
    for (let i = 0; i < 3; i++) {
      const h = .44 + i * .21, u = mid + (i - 1) * Math.min(span * .31, 1.13);
      const z = depth * (.29 + .12 * ((i + 1) % 2));
      put(u, .05, z, .51, h, .53, 'marble', trim);
      prop(i === 1 ? 'inDish' : 'inJar', u, h + .05, z, .418, i === 1 ? .186 : .55 + .22 * roll(), .419, 'china', pick([blue, cream, clay]));
    }
    if (depth > 5.7) {
      for (const s of [-1, 1]) put(mid + s * .64, .05, back - 1.64, .13, .37, .41, 'metal', ink);
      put(mid, .42, back - 1.64, 1.72, .11, .51, 'wood', cedar);
    }
  } else if (plan === 'diner' || plan === 'bistro') {
    // Tables face across the window. A continuous back banquette or
    // paired opposing booths replace island stools.
    const booth = plan === 'diner' || span < 7, n = Math.min(3, Math.floor((span + .18) / 2.39) || 1);
    const pitch = Math.min(2.69, span / n), z = Math.min(2.1, depth * .352);
    const fabric = pick([clay, blue, sage, accent]);
    for (let i = 0; i < n; i++) {
      const u = mid + (i + .5 - n / 2) * pitch;
      if (booth) for (const s of [-1, 1]) {
        const a = u + s * (pitch * .5 - .35);
        put(a, .05, z, .59, .36, 1.18, 'wood', cedar);
        prop('inSeat', a, .41, z, .58, .14, 1.21, 'linen', fabric);
        prop('inSeat', a + s * .224, .46, z, .192, .76, 1.19, 'linen', fabric);
        put(a + s * .223, 1.199, z, .171, .049, 1.17, 'wood', cedar);
      } else {
        put(u, .05, z + .66, pitch - .16, .364, .54, 'wood', finish);
        prop('inSeat', u, .41, z + .63, pitch - .138, .126, .57, 'linen', fabric);
        prop('inSeat', u, .47, z + .88, pitch - .16, .63, .146, 'linen', fabric);
        for (const s of [-1, 1]) {
          put(u + s * .32, .05, z - .59, .097, .46, .084, 'metal', ink);
          put(u + s * .32, .05, z - .59, .34, .05, .34, 'metal', ink);
          prop('inStool', u + s * .32, .51, z - .59, .39, .11, .39, 'linen', fabric);
        }
      }
      put(u, .05, z, .47, .042, .51, 'metal', ink);
      put(u, .09, z, .12, .651, .127, 'metal', ink);
      put(u, .74, z, booth ? .67 : 1.06, .074, booth ? 1.07 : .63, 'marble', cream);
      for (const s of [-1, 1]) {
        prop('inDish', u + s * .17, .814, z, .229, .037, .226, 'china', trim);
        prop('inCup', u + s * .21, .814, z + s * .197, .13, .127, .128, 'china', accent);
      }
      pendant(u, z, 2.06 + .1 * (i % 2), .47);
    }
    const w = Math.min(5.62, span);
    put(mid, .05, back - .36, w, .88, .72, 'ribs', accent);
    put(mid, .93, back - .36, w + .06, .085, .78, 'marble', trim);
    tag(mid, 1.74, back - .052, Math.min(w - .18, 2.54), 52);
    put(mid - w * .24, 1.015, back - .42, .76, .41, .49, 'metal', steel);
    put(mid - w * .24, 1.425, back - .42, .816, .135, .57, 'brass', bronze);
    for (let i = -1; i <= 1; i++) {
      prop('inCup', mid + w * .23 + .17 * i, 1.015, back - .43, .147, .13, .148, 'china', cream);
    }
  } else if (plan === 'bakery' || plan === 'produce') {
    const bake = plan === 'bakery', w = Math.min(span, bake ? 3.88 : 3.13);
    const z = depth * .32, n = Math.min(bake ? 7 : 9, Math.floor(w / (bake ? .38 : .235)));
    const c = bake ? [bronze, ochre, cedar] : [clay, sage, ochre];
    put(mid, .05, z, w - .19, .43, 1.39, 'wood', finish);
    for (let i = 0; i < 3; i++) {
      const h = .48 + i * .198, q = z + (i - 1) * .452;
      put(mid, .48, q, w, h - .39, .452, 'wood', cedar);
      put(mid, h + .084, q - .203, w, .094, .062, 'wood', bronze);
      for (let j = 0; j < n; j++) {
        const u = mid + (j + .5 - n / 2) * w / n;
        const d = bake ? .23 + .069 * roll() : .156 + .05 * roll();
        prop(bake ? 'inBread' : 'inFruit', u, h + .09, q, d, bake ? .153 : d, d, bake ? 'wood' : 'plain', bake ? pick(c) : c[(i + Math.floor(j * 2 / n)) % 3]);
      }
      put(mid + w * (i - 1) * .32, h + .109, q - .249, .174, .124, .037, 'plain', cream, 114);
    }
    for (const s of [-1, 1]) put(mid + s * (w * .5 - .028), .05, z, .06, 1.14, 1.42, 'wood', cedar);
    if (bake) {
      // Blackened steel oven, firebrick surround and an extraction hood.
      put(mid, .05, back - .44, w, 1.73, .88, 'ceramic', accent);
      for (const h of [.37, 1.03]) {
        put(mid, h, back - .904, w * .76, .513, .119, 'metal', steel);
        put(mid, h + .067, back - .969, w * .69, .342, .038, 'metal', ink);
        put(mid, h + .397, back - 1.03, w * .43, .065, .115, 'brass', bronze);
      }
      put(mid, 1.78, back - .43, w + .08, .22, .91, 'metal', steel);
      put(mid, 2, back - .42, .68, top - 2.15, .73, 'ribs', ink);
      rail(mid, z, w * .9, 2.21);
    } else {
      for (const s of [-1, 1]) {
        const u = mid + s * w * .28;
        prop('inCask', u, .05, back - .53, .777, 1.018, .793, 'wood', cedar);
        pendant(u, z, 2.1, .413);
      }
      tag(mid, 1.67, back - .07, Math.min(2.6, w - .18), sign);
    }
    if (span - w > 2.53) till(end - .56, z + .47, 1.02);
  } else {
    // Repair bench along the return with a tool wall, drawer bank and
    // separate serviced appliance. The shorter front arm faces the street.
    const w = Math.min(4.63, span), z = .74 + .106 * depth;
    put(.69, .05, (z + back) / 2, .74, .793, back - z, 'metal', accent);
    put(.69, .843, (z + back) / 2, .821, .089, back - z, 'wood', cedar);
    put(.31, .95, (z + back) / 2, .137, 1.17, back - z, 'ribs', steel);
    put(.436, 1.96, (z + back) / 2, .096, .078, back - z, 'metal', ink);
    const count = Math.min(9, Math.floor((back - z) / .31));
    for (let i = 0; i < count; i++) {
      const a = z + (back - z) * (i + .5) / count, h = .41 + .29 * roll();
      put(.498, 1.96 - h, a, .054, h + .036, .072, 'metal', trim);
      put(.51, 1.87 - h, a, .071, .222, .095, 'metal', pick([blue, clay, ink]));
    }
    const u = .3 + w / 2;
    put(u, .85, z - .34, w, .12, .76, 'wood', cedar);
    for (const s of [-1, 1]) {
      const a = u + s * (w * .5 - .426);
      put(a, .05, z - .34, .69, .8, .69, 'metal', finish);
      for (let j = 0; j < 4; j++) {
        put(a, .14 + j * .17, z - .712, .616, .147, .068, 'metal', accent);
        put(a, .21 + j * .17, z - .764, .243, .046, .076, 'metal', trim);
      }
    }
    if (plan === 'radio') {
      for (let i = 0; i < 2; i++) {
        const a = u + (i - .5) * .782;
        put(a, .97, z - .34, .71, .49, .461, 'wood', bronze);
        put(a, 1.04, z - .58, .59, .21, .05, 'ribs', ink);
        put(a, 1.31, z - .58, .58, .066, .06, 'plain', cream);
        for (const s of [-1, 1]) put(a + s * .26, 1.3, z - .63, .072, .09, .071, 'metal', trim);
      }
      rail(u, z, w - .24, top - .76);
    } else {
      put(u, .97, z - .34, .67, .121, .587, 'metal', steel);
      put(u, 1.091, z - .127, .116, .942, .115, 'metal', steel);
      put(u, 1.802, z - .327, .31, .331, .593, 'metal', blue);
      put(u, 1.587, z - .516, .111, .223, .112, 'metal', ink);
      put(u, 1.38, z - .516, .04, .213, .042, 'metal', trim);
      pendant(u + .61, z, 2.16, .37);
    }
    if (span > w + 1.32) till(end - .59, z + .96, 1.08);
    tag(mid, 1.43, back - .08, Math.min(2.11, span - .22), sign);
  }
}

// Roof plant sits on the rear, away from parapets and signs. On blocks
// with larger floor plates the penthouse becomes a screened upper storey.
export function cityRoof(f, y, L, D, n, x, z, w, h, d, mat, col) {
  const { roll, pick, box, district } = frontage(f);
  const zone = district + roll() - .5;
  const offset = Math.sign(x) || 1;
  const cladding = pick([steel, ink, cedar, bronze]);
  const skin = pick([col, stone, [.32, .31, .27], [.19, .215, .21]]);
  const frame = (v, width, rise, count) => {
    box(v, y + .9 + rise, z, width + .28, .21, d + .36, 'stone', skin, 800);
    for (let i = 0; i < count; i++) {
      box(v + (i / (count - 1) - .5) * (width - .15), y + .9, z - d / 2 - .09, .11, rise, .2, 'plain', cladding, 420);
    }
  };
  if (zone > .42 && n >= 4 && L > 7) {
    const H = n > 8 ? 7 : 3.5, len = L * (.58 + .2 * roll()), v = (L - len - .35) * .47 * offset;
    f('box', v, y + .9, z, len, H, d, 'ribbon', skin);
    frame(v, len, H, Math.round(len / 1.45));
    if (H > 4) box(v, y + 4.1, z, len + .22, .21, d + .5, 'plain', cladding, 800);
  } else if (zone < -.36 && n < 7) {
    // Saw-tooth studios and pitched stair towers on lower workshop streets.
    const height = Math.max(1.8, h - .65);
    f('box', x, y + .88, z, w, height, d, 'ribs', col);
    f('gable', x, y + .88 + height, z, w + .22, d * (.23 + roll() * .2), d + .26, 'tile', cladding, { seed: roll(), near: 800 });
    box(x, y + height + .08, z - d / 2, w * .86, .48, .07, 'plain', ink, 420);
  } else {
    f('box', x, y + .4, z, w, h, d, mat, col);
    if (roll() < .43) frame(x, w, h - .5, Math.max(3, Math.round(w / .85)));
  }
  if (n > 6 && roll() < .52) {
    const side = (L / 2 - .22) * offset;
    box(side, y + .88, 0, .23, 1.07, D - .28, 'stone', skin, 800);
    box(0, y + .88, D / 2 - .16, L - .22, 1.07, .22, 'stone', skin, 800);
  }
}

// Keep the ground-floor arcade on the street line. Wider blocks step back
// in two or three lifts, with the roof and each balcony following its floor.
export function apartments(f, y, L, D, floors, color, tower = false) {
  const { box, roll, pick, district } = frontage(f);
  const offset = tower ? 1 : 0, fh = 3.1, limit = Math.min(5.6, (D - offset) * .38);
  const levels = floors >= 7 && limit > 2.8 ? 3 : floors >= 3 && limit > 1.75 ? 2 : 1;
  const steps = roll() < (district > -.24 ? .81 : .43) ? levels : 1;
  const first = steps === 1 ? floors : Math.max(1, Math.floor(floors * (.47 + roll() * .22)));
  const second = Math.max(first + 1, Math.floor((first + floors) / 2));
  const cut = [0, first, ...(steps === 3 ? [second] : []), floors];
  const walls = pick([color, color.map(v => v * .77), [.254, .201, .158], [.31, .315, .319]]);
  const total = steps === 1 ? 0 : limit * (.84 + .16 * roll());
  const retreat = Array(floors).fill(0);
  f('box', 0, y, offset / 2, L, first * fh, D - offset, 'plaster', color);
  let last = offset;
  for (let i = 1; i < steps; i++) {
    const base = y + cut[i] * fh, h = (cut[i + 1] - cut[i]) * fh;
    const back = offset + total * i / (steps - 1), edge = -D / 2 + last;
    retreat.fill(back - offset, cut[i], cut[i + 1]);
    box(0, base, back / 2, L, h, D - back, i === 2 ? 'ribbon' : 'brick', walls, '');
    box(0, base - .22, edge + (back - last) / 2, L, .23, back - last + .42, 'stone', stone, 800);
    if (tower) {
      box(0, base, edge, L, .44, .2, 'stone', stone, 800);
      box(0, base + .96, edge, L, .08, .105, 'plain', ink, 420);
      const posts = Math.ceil(L / 1.85);
      for (let j = 0; j <= posts; j++)
        box((j / posts - .5) * (L - .14), base + .38, edge, .057, .61, .07, 'plain', ink);
    }
    last = back;
  }
  const move = last / 2;
  const top = (m, x, h, z, ...args) => f(m, x, h, z + move, ...args);
  top.district = f.district;
  top.at = (u, v) => f.at(u, v + move);
  return { top, depth: D - last, first, retreat };
}
