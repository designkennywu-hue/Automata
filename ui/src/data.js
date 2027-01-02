// Sample data for the screens, in the shape Plan/career/RULEBOOK.md asks for. Real: the models, their parts and their damage (drone/src). First guesses, to be
// replaced when the career is built: bars, weights, limits, prices, jobs, stock. Company names are placeholders until Kenny approves them.
export const BARS = ['Speed', 'Control', 'Strength', 'Battery', 'Range', 'Load'];
// move: how it gets about, for the filters. kg: as it leaves the maker. limit: the most it may weigh with parts. lic: the licence it needs
const d = (name, maker, move, kg, limit, lic, bars, says) => ({ name, maker, move, kg, limit, lic, bars, says });
export const DRONES = {
  prowl: d('Prowl', 'Oru Kinetics', 'ground', 32, 39, 'Open', [58, 74, 52, 46, 44, 30], 'Four legs and a cat\'s balance. Jumps gaps, lands softly and fits through a doorway.'),
  crawl: d('Crawl', 'Oru Kinetics', 'climb', 12, 15, 'Open', [28, 66, 34, 40, 28, 16], 'Six legs that hold any wall. Climbs, clings and leaps where there is no street.'),
  scout: d('Scout', 'Tessel', 'air', 14, 17, 'Air', [54, 70, 26, 38, 66, 24], 'Hovers where you leave it. The steady one for looking, following and photographs.'),
  palm: d('Palm', 'Tessel', 'air', .4, .46, 'Open', [46, 88, 12, 18, 22, 4], 'Fits in a hand and flips on command. Goes through an open window without a scratch.'),
  strike: d('Strike', 'Aurelian Arsenal', 'air', 210, 236, 'Air', [80, 60, 56, 58, 78, 34], 'A flying wing. Glides in silence, then lights its booster and is gone.'),
  valkyrie: d('Valkyrie', 'Aurelian Arsenal', 'air', 6200, 6900, 'Restricted', [88, 62, 72, 72, 84, 66], 'A full-size jet. Two engines, no patience, and nowhere in the city to park.'),
  rover: d('Rover', 'Brannock Heavy', 'ground', 950, 1240, 'Road', [44, 48, 74, 74, 56, 74], 'Four wheeled legs, a cab and an arm. Lifts what the others drive around.'),
  dash: d('Dash', 'Vector', 'ground', 620, 700, 'Road', [78, 68, 46, 60, 62, 26], 'Low, light and always sliding a little. Seven gears and a boost.'),
  car: d('Vector GT', 'Vector', 'ground', 1350, 1500, 'Road', [84, 80, 58, 66, 74, 38], 'The road car. Settled at speed and expensive to scratch.'),
  taxi: d('Taxi', 'Halden Civic', 'ground', 1100, 1420, 'Road', [62, 64, 68, 78, 72, 74], 'Lifts its canopy, takes a fare and drives gently. The city runs on these.'),
  delivery: d('Delivery', 'Halden Civic', 'ground', 38, 58, 'Open', [30, 58, 42, 70, 48, 60], 'A white pod on two big wheels. Kerbs, crowds and parcels are its whole life.'),
  vacuum: d('Vacuum', 'Tessel', 'ground', 4, 5, 'Open', [22, 72, 28, 50, 14, 10], 'Knows every chair leg. Cleans a floor, empties itself and goes back to sleep.') };
export const ORDER = Object.keys(DRONES), LICENCES = ['Open', 'Carrier', 'Road'];

// on: the kind of place it fits. kg: a share of the drone's own weight. fx: change to the six bars. kind: from the rulebook (better, ability, trade)
// also: the same part on a drone whose battery, drive unit and armour are modules of their own
const ALSO = { cell: 'battery', motor: 'drive', shell: 'plate', plate: 'plate' }, p = (sym, name, on, kind, kg, fx, says, does) => ({ sym, name, on, kind, kg, fx, says, does });
export const PARTS = {
  grip: p('Gp', 'Grip pads', 'leg', 'Better', .02, { Control: 14 }, 'Holds wet stone and stops shorter.'),
  tendon: p('Lt', 'Long tendons', 'leg', 'Trade', .03, { Speed: 16, Battery: -8 }, 'Longer stride and higher jumps. Drains the battery sooner.'),
  bearing: p('Tb', 'True bearings', 'wheel', 'Better', .01, { Control: 14 }, 'Rolls straight and stops where you ask.'),
  hub: p('Mh', 'Motor hubs', 'wheel', 'Trade', .06, { Speed: 15, Battery: -9 }, 'A motor in every wheel. Quicker away, shorter trips.'),
  quiet: p('Qb', 'Quiet blades', 'rotor', 'Better', .01, { Control: 8, Battery: 8 }, 'Bites cleaner air. Steadier, and neighbours stop complaining.'),
  wide: p('Wr', 'Wide rotors', 'rotor', 'Trade', .05, { Load: 18, Speed: -8 }, 'Carries more. Slower to change its mind.'),
  swept: p('Sw', 'Swept tips', 'wing', 'Trade', .02, { Speed: 10, Control: -7 }, 'Less drag, less forgiveness.'),
  long: p('Lw', 'Long tips', 'wing', 'Trade', .04, { Range: 14, Speed: -7 }, 'Glides further on the same charge. Slower at the top.'),
  tab: p('Qt', 'Quick tabs', 'fin', 'Better', .01, { Control: 12 }, 'Turns in sooner.'),
  cell: p('Dc', 'Dense cells', 'engine', 'Trade', .09, { Battery: 26 }, 'Much longer trips for a good deal of weight.'),
  motor: p('Fm', 'Fast motor', 'engine', 'Trade', .05, { Speed: 18, Battery: -10 }, 'Everything happens sooner, including the flat battery.'),
  sensor: p('Ws', 'Wide sensor', 'eye', 'Better', .02, { Control: 8, Range: 8 }, 'Sees round the edges and warns you earlier.'),
  relay: p('Ra', 'Relay aerial', 'eye', 'Better', .02, { Range: 24 }, 'Keeps the link behind one more row of buildings.'),
  shell: p('Cs', 'Carbon shell', 'core', 'Trade', -.12, { Speed: 6, Strength: -14 }, 'Takes weight off. Breaks more easily.'),
  plate: p('Pa', 'Plate armour', 'core', 'Trade', .12, { Strength: 26 }, 'Shrugs off a wall. You will feel the weight.'),
  bar: p('Cb', 'Crash bar', 'nose', 'Better', .03, { Strength: 14 }, 'Takes the first hit so the front does not.'),
  box: p('Cg', 'Cargo box', 'tool', 'New ability', .07, { Load: 20 }, 'Carries a meal or a parcel, level and warm.', 'cargo'),
  washer: p('Wk', 'Washer kit', 'tool', 'New ability', .08, { Battery: -8 }, 'Wets, scrubs and dries a strip of floor.', 'wash'),
  winch: p('Wn', 'Winch', 'tool', 'New ability', .06, { Load: 26 }, 'Hauls loads the legs or wheels cannot.', 'haul') };
for (const [id, t] of Object.entries(ALSO)) PARTS[id].also = t;
// how each kind of part works, in a sentence or two
export const WORKS = {
  leg: 'A motor at the hip swings the leg and a second one at the knee folds it. Springs in the shin take the landing.', wheel: 'A motor turns the hub, and the tyre grips the ground. The arm behind it soaks up bumps.', caster: 'Swivels freely to follow wherever the driven wheels push.',
  rotor: 'Blades push air down inside the ring. Each one speeds up or slows down on its own, and that is how the drone tilts and turns.', wing: 'Air moves faster over the top than underneath, which lifts it. The back edge tips to roll.', fin: 'Keeps the back in line with the front, and leans to help it turn.',
  eye: 'Cameras and distance sensors. Everything the drone knows about what is ahead starts here.', nose: 'Meets the air and the obstacles first. It is made to give way before the frame does.', engine: 'Turns the charge into movement. If this breaks, nothing moves.',
  battery: 'Holds the charge. It comes out in one block, and the plug meets when the next one goes in.', drive: 'The motor and the computer on one plate. It sends power to every joint and keeps the balance.', plate: 'A cover held by bolts along its edge. It takes the knocks, and comes off first when anything inside needs work.',
  core: 'The frame every other part bolts to, with the computer sealed inside.', arm: 'Reaches, grips and lifts. Shoulder, elbow and claw each have their own motor.', suck: 'Spins and flicks dust from the edge into the path of the suction.', lid: 'Hinged at one side and held shut by a small motor.', mount: 'A rail with power and data. One tool clips on and starts working.' };
export const STOCK = { grip: 1, tendon: 1, bearing: 2, hub: 1, quiet: 1, wide: 1, swept: 1, long: 1, tab: 2, cell: 2, motor: 1, sensor: 2, relay: 1, shell: 1, plate: 1, bar: 1, box: 1, washer: 1, winch: 1 };

// Placeholder clients and jobs. kind: person or business. mark: a logo from art.js, or initials for a person
export const CLIENTS = {
  noodle: { name: 'Lantern Noodles', kind: 'Business', mark: 'bowl', tint: '#c2410c', jobs: 31 }, ines: { name: 'Ines Varga', kind: 'Person', mark: 'IV', tint: '#3f6212', jobs: 2 },
  grocer: { name: 'Market Lane Grocer', kind: 'Business', mark: 'leaf', tint: '#0f766e', jobs: 18 }, halden: { name: 'Halden Civic', kind: 'Business', mark: 'box', tint: '#1d4ed8', jobs: 240 },
  tomas: { name: 'Tomas Reed', kind: 'Person', mark: 'TR', tint: '#7e22ce', jobs: 5 }, kiln: { name: 'Kiln Studio', kind: 'Business', mark: 'star', tint: '#9f1239', jobs: 9 },
  bea: { name: 'Bea Lindqvist', kind: 'Person', mark: 'BL', tint: '#a16207', jobs: 1 }, pharm: { name: 'Corner Pharmacy', kind: 'Business', mark: 'drop', tint: '#0369a1', jobs: 12 },
  vale: { name: 'Vale and Partners', kind: 'Business', mark: 'letter', tint: '#334155', jobs: 27 } };
export const TRADES = { all: 'All', Delivery: 'Delivery', Inspection: 'Inspection', Cleaning: 'Cleaning', Heavy: 'Heavy' };
// opens: the place in the career tree that must be open. needs: one of these is enough. born: drones that can do it as they are. art: the drone and the things in the card's picture. judged: what the review looks at
export const JOBS = [
  { id: 'soup', opens: 'meals', trade: 'Delivery', by: 'noodle', name: 'Soup across town', from: 'Thread Lane', to: 'Market Lane', pay: 220, mins: 14, km: 1.8, posted: '12 min ago', says: 'Two bowls, 2.4 kg. Arrive upright and warm.', judged: 'Warm, level, on time', needs: 'a cargo box', does: 'cargo', born: ['delivery', 'taxi'], art: ['delivery', 'bowl', '#ea6a2a'] },
  { id: 'cat', opens: 'lost', trade: 'Inspection', by: 'bea', name: 'Cat on the roof', from: 'Thread Lane', to: 'the bakery roof', pay: 160, mins: 7, km: .3, posted: '20 min ago', says: 'Grey, nervous, answers to Button. Find her and stay close without scaring her.', judged: 'Quiet, patient', needs: 'a climber', born: ['prowl', 'crawl'], art: ['prowl', 'star', '#d99a1c'] },
  { id: 'gutter', opens: 'roofs', trade: 'Inspection', by: 'ines', name: 'Gutter survey', from: 'Thread Lane', to: 'the roofs above it', pay: 240, mins: 9, km: .4, posted: '1 h ago', says: 'Find where the rain gets in, four storeys up.', judged: 'Clear pictures, every joint', needs: 'a climber or a small flyer', born: ['crawl', 'scout', 'palm'], art: ['crawl', 'leaf', '#4d8a2f'] },
  { id: 'floor', opens: 'floors', trade: 'Cleaning', by: 'grocer', name: 'Floor before opening', from: 'Market Lane', to: 'the shop floor', pay: 180, mins: 8, km: .6, posted: '1 h ago', says: 'Dry and clean before the shutters go up.', judged: 'Spotless, dry, finished by seven', needs: 'a washer kit', does: 'wash', born: ['vacuum'], art: ['vacuum', 'bubble', '#159a8c'] },
  { id: 'six', opens: 'parcels', trade: 'Delivery', by: 'halden', name: 'Six doors, six parcels', from: 'Old Town depot', to: 'six addresses', pay: 310, mins: 22, km: 3.4, posted: '2 h ago', says: 'A short round for a sick colleague. Lightest parcel first, stairs at number four.', judged: 'All six, undamaged', needs: 'a cargo box', does: 'cargo', born: ['delivery', 'taxi'], art: ['taxi', 'box', '#2f6be0'] },
  { id: 'fare', opens: 'fares', trade: 'Delivery', by: 'tomas', name: 'Late train, one bag', from: 'Garden Steps', to: 'Maia Central', pay: 260, mins: 11, km: 5.2, posted: '2 h ago', says: 'One passenger, one bag, and a train at 23:40. Gentle on the corners, please.', judged: 'On time, smooth', needs: 'a seat for a passenger', born: ['taxi', 'car'], art: ['car', 'star', '#8b4bd8'] },
  { id: 'papers', opens: 'express', trade: 'Delivery', by: 'vale', name: 'Papers by five', from: 'Old Town', to: 'the Exchange', pay: 280, mins: 6, km: 4.1, posted: '3 h ago', says: 'One sealed envelope. It is worthless at one minute past.', judged: 'Fast, sealed', needs: 'something quick', born: ['dash', 'car', 'prowl'], art: ['dash', 'letter', '#4b6480'] },
  { id: 'kiln', opens: 'loads', trade: 'Heavy', by: 'kiln', name: 'Move the small kiln', from: 'Kiln Studio', to: 'Bridge Row', pay: 420, mins: 26, km: 2.2, posted: '5 h ago', says: 'It weighs 90 kg and cracks if dropped. Two kerbs and a ramp on the way.', judged: 'No bumps, no cracks', needs: 'a winch', does: 'haul', born: ['rover'], art: ['rover', 'star', '#cf3a5c'] },
  { id: 'shutter', opens: 'fronts', trade: 'Cleaning', by: 'pharm', name: 'Shutter wash', from: 'Bridge Row', to: 'the front shutters', pay: 150, mins: 10, km: .9, posted: '8 h ago', says: 'Paint and pollen, waist height and down. Quietly, there is a bedroom above.', judged: 'Clean, quiet', needs: 'a washer kit', does: 'wash', born: ['vacuum'], art: ['vacuum', 'drop', '#1c8fc7'] } ];
// Placeholder career record. Not shown since the profile left the Career page on 1 Jan 2027; kept for when it has a new home
export const PROFILE = { name: 'Your name', title: 'Independent drone operator', about: 'Small deliveries and awkward places. Careful with soup.', stats: [['Jobs', '24'], ['On time', '96%'], ['Regulars', '5']],
  work: [['Independent operator', 'Self-employed', 'Now, 3 months', '24 jobs across the City and Old Town.'], ['Parcel rounds, part-time', 'Halden Civic', '6 weeks', 'Morning rounds on a company Delivery.'], ['Night cleaner', 'Lantern Noodles', '2 months', 'First paid work, with a second-hand Vacuum.']],
  won: [['bowl', 'Not a drop', 'Ten hot meals, none spilled', 1], ['star', 'First five stars', 'A perfect review', 1], ['box', 'Regular', 'Five clients came back', 1], ['leaf', 'Above the street', 'Work on 20 roofs', .6], ['letter', 'Under the wire', 'Ten jobs with a minute to spare', .3]] };
export const HOME = { street: 'Thread Lane', city: 'Maia', district: 'City district' };
// what the save starts with, so every state can be seen
export const START = { got: ['vacuum', 'delivery', 'prowl'], credits: 640, drone: 'prowl', own: {
  prowl: { hurt: { 'Front left leg': .62, 'Back armour': .18 }, fit: { leg: 'grip' } }, rover: { hurt: { 'Front right wheel': .34 }, fit: { arm: 'winch' } }, dash: { hurt: { Nose: .81, 'Front left wheel': 1 }, fit: {} }, scout: { hurt: { 'Back right rotor': .28 }, fit: { eye: 'relay' } }, taxi: { hurt: { Motor: .22 }, fit: {} } } };

// Draft career map. Seven kinds of work spread out from the player, and any of them can be started first. Inside a branch: drones, parts and licences are bought, and work opens by itself once what it needs is yours.
// from: what must be open first, and where its line starts. and: one more thing, often from another branch. at: which ring it is on, counted from the inner one, and degrees to the side of its branch (plus is clockwise). level: how hard the work is, 1 to 4
// turn: where the branch points, in degrees from straight up
export const BRANCHES = {
  Flying: { turn: 0, tint: '#1668b8', says: 'See it from above. Small toys need no licence, real flyers do.' }, Defence: { turn: 28, tint: '#5b6a23', says: 'State contracts. Few people are cleared, and mistakes are remembered.' },
  Racing: { turn: 56, tint: '#c2203f', says: 'Speed for its own sake: streets at night, then proper tracks.' }, Heavy: { turn: 84, tint: '#8a5d00', says: 'Lifting, pulling and moving what nobody can carry.' },
  Cleaning: { turn: -84, tint: '#0c8278', says: 'Steady work that is always there. Floors first, then the city itself.' }, Inspection: { turn: -56, tint: '#7040d0', says: 'Find things, check things and climb where there is no street.' },
  Delivery: { turn: -28, tint: '#c84e12', says: 'Carry it there in one piece. Parcels, meals and, later, people.' } };
const buy = (from, cost, r, o, what, and) => ({ from, cost, at: [r, o], and, ...what }), work = (from, level, name, r, o, says, and) => ({ from, level, name, at: [r, o], says, and }), drone = k => ({ drone: k }), part = id => ({ part: id });
const GROW = {
  Flying: {
    palm: buy('', 120, 1, -9, drone('palm')), tight: work('palm', 1, 'Tight spaces', 2, -9, 'Shafts, lofts and rooms with one open window.'),
    quiet: buy('tight', 130, 3, -9, part('quiet')), filming: work('quiet', 2, 'Weddings and parties', 4, -9, 'Film close to people without spoiling the speeches.'),
    air: buy('', 300, 1, 5, { licence: 'Air', name: 'Air licence', says: 'Lets you fly real machines over the city for pay. Toys do not need it.' }), scout: buy('air', 700, 2, 5, drone('scout')),
    photo: work('scout', 2, 'Aerial photography', 3, 0, 'Houses, rooftops and events, from a steady height.'), sensor: buy('scout', 260, 3, 9, part('sensor')), mapping: work('sensor', 3, 'Mapping', 4, 9, 'Measure whole districts for builders and the city.'),
    strike: buy('photo', 4200, 4, 0, drone('strike')), patrol: work('strike', 3, 'Long patrols', 5, 0, 'Power lines and coast, far past where a Scout turns back.') },
  Defence: {
    clearance: buy('', 1500, 1, 0, { licence: 'Restricted', name: 'Military clearance', says: 'Background checks, an oath and a great deal of paper. Lets you work for the state.' }, 'strike'), border: work('clearance', 2, 'Border watch', 2, -7, 'Circle quietly and report. Nobody should know you were there.'),
    long: buy('border', 900, 3, -7, part('long')), farwatch: work('long', 3, 'Deep scouting', 4, -7, 'Hours out on one charge, and back before morning.'),
    valkyrie: buy('clearance', 12000, 2, 7, drone('valkyrie')), recon: work('valkyrie', 3, 'Military scouting', 3, 7, 'Fast, high and gone before they look up.'),
    plate: buy('recon', 1600, 4, 7, part('plate')), attack: work('plate', 4, 'Attack missions', 5, 7, 'The last job on the list, and the only one that shoots back.') },
  Racing: {
    dash: buy('', 900, 1, 0, drone('dash')), street: work('dash', 1, 'Street races', 2, -7, 'Short, loud and over before anyone complains.'),
    bearing: buy('street', 180, 3, -7, part('bearing')), drift: work('bearing', 2, 'Drift shows', 4, -7, 'Judged on smoke, angle and not hitting the crowd.'),
    gt: buy('dash', 1800, 2, 7, drone('car')), track: work('gt', 2, 'Track days', 3, 7, 'Clean laps against good drivers.'), motor: buy('track', 950, 4, 7, part('motor')), champ: work('motor', 4, 'Championship', 5, 7, 'One season, eight circuits, every sponsor watching.') },
  Heavy: {
    rover: buy('', 1100, 1, 0, drone('rover')), moving: work('rover', 1, 'House moves', 2, -7, 'Furniture and machines, over kerbs and up ramps.'),
    bar: buy('moving', 200, 3, -7, part('bar')), towing: work('bar', 2, 'Breakdowns', 4, -7, 'Push, pull and clear the road before the morning rush.'),
    winch: buy('rover', 260, 2, 7, part('winch')), loads: work('winch', 2, 'Heavy loads', 2, 17, 'Kilns, safes and pianos. Slow, careful, well paid.'), hubs: buy('loads', 700, 3, 17, part('hub')), sites: work('hubs', 3, 'Building sites', 4, 17, 'All day in mud, next to cranes that will not wait.') },
  Cleaning: {
    vacuum: buy('', 90, 1, 0, drone('vacuum')), floors: work('vacuum', 1, 'Floors', 2, 7, 'Shops and flats, before anyone is up.'),
    grips: buy('floors', 150, 3, 7, part('grip')), stairs: work('grips', 2, 'Stairs and ramps', 4, 7, 'Wet stone, steep steps and the back ways of Old Town.'),
    washer: buy('vacuum', 120, 2, -7, part('washer')), fronts: work('washer', 2, 'Shopfronts', 2, -17, 'Shutters, steps and windows you can reach from the street.'), cells: buy('fronts', 240, 3, -17, part('cell')), streets: work('cells', 3, 'Whole streets', 4, -17, 'A full night round on one charge, for the district.'),
    windows: work('washer', 3, 'High windows', 3, -7, 'Hang on the glass, forty floors up, and leave no streaks.', 'crawl') },
  Inspection: {
    prowl: buy('', 260, 1, 7, drone('prowl')), lost: work('prowl', 1, 'Lost and found', 2, 7, 'Cats, keys and odd noises. Patience more than speed.'),
    tendon: buy('lost', 220, 3, 7, part('tendon')), guard: work('tendon', 2, 'Night watch', 4, 7, 'Walk the fence, hear everything, wake nobody.'),
    crawl: buy('', 320, 1, -7, drone('crawl')), roofs: work('crawl', 1, 'Roofs and gutters', 2, -7, 'Walls and roofs where nobody wants to send a ladder.'),
    relay: buy('roofs', 220, 3, -11, part('relay')), under: work('relay', 2, 'Tunnels and drains', 4, -11, 'Under the city, where the signal usually gives up.'),
    shell: buy('roofs', 380, 3, -2, part('shell')), towers: work('shell', 3, 'Towers and bridges', 4, -2, 'Every bolt, all the way to the top.') },
  Delivery: {
    delivery: buy('', 180, 1, 0, drone('delivery')), parcels: work('delivery', 1, 'Parcels nearby', 2, -9, 'Short rounds in the streets around home.'), express: work('parcels', 3, 'Express', 3, -9, 'Sealed papers, medicine, anything with a deadline.', 'dash'),
    box: buy('delivery', 140, 2, 3, part('box')), meals: work('box', 2, 'Hot meals', 3, 0, 'Level, warm and quick. Kitchens remember who spills.'),
    taxi: buy('meals', 480, 4, 0, drone('taxi')), fares: work('taxi', 3, 'Passengers', 5, 0, 'The parcel talks now. Gentle on the corners.'),
    airmail: work('box', 2, 'Parcels by air', 3, 9.5, 'Over the traffic and straight to the balcony.', 'scout'), wide: buy('airmail', 420, 4, 9.5, part('wide')), freight: work('wide', 3, 'Air freight', 5, 9.5, 'Heavier boxes, rooftop to rooftop.') } };
// one flat list: the player, each branch's own place, and everything on it
export const TREE = { you: { at: [0, 0], name: 'Independent', says: 'Start anywhere. Buy a drone on any branch, and the work after it opens.' } };
for (const [b, B] of Object.entries(BRANCHES)) { const hub = b.toLowerCase() + '-work'; TREE[hub] = { hub: true, branch: b, from: 'you', at: [0, 0], name: b, says: B.says }; for (const [id, n] of Object.entries(GROW[b])) TREE[id] = { ...n, branch: b, from: n.from || hub }; }
