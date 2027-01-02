// What the Garage says about each part of each drone. Sample numbers until the career is built, like the rest of data.js.
// One entry for each kind of part on a drone: its tags, a line about it, the one thing that matters most, drawn in the way that suits it, and a few facts. Only what matters for that part is listed.
// top: [how it is drawn, label, value, amount]. fan: degrees it sees. cells: how many cells. dial: share of the best there is, 0 to 1. layers: how many layers thick. turn: degrees it can move
const s = (tags, says, top, ...facts) => ({ tags, says, top, facts });
export const SPECS = {
  prowl: {
    leg: s(['Electric', 'Sprung shin'], 'One motor swings it from the hip, another folds the knee. The shin takes the landing.', ['dial', 'Jump height', '1.4 m', .72], ['Carries', '18 kg'], ['Step', '38 cm']),
    eye: s(['Night vision', 'Turns'], 'Two cameras and a distance sensor on a moving neck.', ['fan', 'Field of view', '150°', 150], ['Sees to', '60 m'], ['In the dark', '25 m']),
    battery: s(['Slides out', 'Swappable'], 'One sealed block in the belly. The plug meets by itself when a new one goes in.', ['cells', 'Run time', '48 min', 8], ['Full charge', '35 min'], ['Weight', '5.2 kg']),
    drive: s(['Computer', 'Balance'], 'The computer and the power for every joint, on one plate.', ['dial', 'Peak power', '1.9 kW', .44], ['Balance checks', '1,000 a second']),
    plate: s(['Bolted on', 'Light'], 'Covers the back and takes the knocks. Comes off first when anything inside needs work.', ['layers', 'Impact rating', '220 J', 2], ['Weight', '1.6 kg']),
    mount: s(['Rail', 'Quick release'], 'A rail with power and data. One tool clips on and starts working.', ['dial', 'Carries', '7 kg', .3], ['Power out', '120 W']),
    core: s(['Aluminium', 'Sealed'], 'Every other part bolts to it. If this bends, nothing sits straight.', ['dial', 'Stiffness', 'High', .7], ['Bolt points', '14'], ['Water', 'Rain safe']) },
  crawl: {
    leg: s(['Clings', 'Electric'], 'Three joints and a gripping foot that holds brick, glass and steel.', ['dial', 'Grip per foot', '9 kg', .8], ['Reach', '24 cm'], ['Holds on', 'Wet walls too']),
    eye: s(['Eight lenses', 'All round'], 'A ring of small lenses, so it never has to turn round.', ['fan', 'Field of view', '300°', 300], ['Sees to', '20 m']),
    battery: s(['Swappable'], 'Sits low and close to the wall, so the drone does not tip backwards.', ['cells', 'On a wall', '32 min', 5], ['On the ground', '55 min']),
    drive: s(['Computer'], 'Works out where all six feet go next, and never lifts more than three.', ['dial', 'Step planning', '240 a second', .6], ['Joints driven', '18']),
    plate: s(['Hinged', 'Light'], 'A thin shell over the back, in case it lands there.', ['layers', 'Impact rating', '90 J', 1], ['Weight', '0.5 kg']),
    mount: s(['Rail'], 'A short rail for one small tool, kept close to the body.', ['dial', 'Carries', '2 kg', .1], ['On a ceiling', '0.8 kg']),
    core: s(['One piece', 'Sealed'], 'A short, stiff frame with a leg at every corner and two in the middle.', ['dial', 'Stiffness', 'Medium', .5], ['Thinnest gap', '19 cm']) },
  scout: {
    rotor: s(['Ring guard', 'Brushless'], 'The ring keeps fingers and branches out, and makes the air work harder.', ['dial', 'Thrust', '6.8 kg', .46], ['Noise', '62 dB'], ['Blade', '33 cm']),
    eye: s(['Steadied', 'Zoom'], 'A camera on three small motors, so the picture stays level when the drone does not.', ['fan', 'Field of view', '84°', 84], ['Zoom', '12×'], ['Picture', '8K']),
    battery: s(['Swappable', 'Heated'], 'Keeps itself warm in winter, when cold would cut the trip short.', ['cells', 'Flight time', '38 min', 6], ['Full charge', '50 min']),
    drive: s(['Computer', 'Finds home'], 'Holds position in wind and brings it back if the link drops.', ['dial', 'Holds in wind', '43 km/h', .6], ['Drift', 'Under 10 cm']),
    plate: s(['Weatherproof'], 'Keeps the rain off the electronics and lets the heat out at the back.', ['layers', 'Water', 'Heavy rain', 1], ['Weight', '0.4 kg']),
    mount: s(['Rail', 'Below'], 'Hangs one small load right under the middle, where it will not swing.', ['dial', 'Carries', '3 kg', .2], ['Power out', '60 W']),
    core: s(['Carbon', 'Folding arms'], 'Four carbon arms on one hub. Light, stiff and not fond of walls.', ['dial', 'Stiffness', 'Medium', .55], ['Weight', '2.1 kg']) },
  palm: {
    rotor: s(['Ring guard', 'Tiny'], 'Small, quick blades in a clear ring. Safe to catch in a hand.', ['dial', 'Thrust', '280 g', .12], ['Spins at', '31,000 rpm']),
    eye: s(['Fixed', 'Wide'], 'One wide lens, tilted up a little for going fast.', ['fan', 'Field of view', '155°', 155], ['Delay', '18 ms']),
    battery: s(['Clips in'], 'The size of a matchbox. Carry three.', ['cells', 'Flight time', '9 min', 2], ['Full charge', '20 min']),
    plate: s(['Snaps on'], 'A soft-edged lid that pops off in a crash and clicks back on.', ['layers', 'Survives a fall of', '4 m', 1], ['Weight', '22 g']),
    core: s(['One piece', 'Flexible'], 'Bends and springs back, which is why it is still in one piece.', ['dial', 'Flip speed', '1,100°/s', .9], ['Smallest gap', '18 cm']) },
  strike: {
    wing: s(['Radar quiet', 'Moving edge'], 'Lifts the whole drone. The back edge tips to roll and climb.', ['dial', 'Glide', '19 to 1', .78], ['Span', '1.9 m each'], ['Turn limit', '7 g']),
    fin: s(['Leaning', 'Moving edge'], 'Two leaning tails instead of one tall one, so there is less to see from the side.', ['turn', 'Moves', '±25°', 25], ['Good up to', '520 km/h']),
    eye: s(['Radar', 'Heat camera'], 'A radar behind a smooth nose that radio passes straight through.', ['fan', 'Radar sweep', '120°', 120], ['Sees to', '14 km']),
    engine: s(['Rocket boost', 'Short burst'], 'Ten seconds of a great deal of push, then it has to cool.', ['dial', 'Thrust', '3.1 kN', .7], ['Burn', '10 s'], ['Cools in', '45 s']),
    battery: s(['Flat pack'], 'Spread thin along the middle, so the wing stays slim.', ['cells', 'Gliding', '2 h 10', 10], ['Under power', '28 min']),
    plate: s(['Flush bolts', 'Radar quiet'], 'Every edge sits level with the skin. One raised bolt would show on a radar.', ['layers', 'Skin', '3 layers', 3], ['Gap at the edge', '0.3 mm']),
    core: s(['Carbon', 'One piece'], 'Wing and body are the same shape, with nothing sticking out to catch the air.', ['dial', 'Stiffness', 'Very high', .88], ['Top speed', '610 km/h']) },
  valkyrie: {
    wing: s(['Swept', 'Fuel inside'], 'Thin, swept back and full of fuel almost to the tip.', ['dial', 'Turn limit', '9 g', .95], ['Span', '4.2 m each'], ['Fuel', '640 l']),
    fin: s(['Leaning', 'Rudder'], 'Keeps the tail behind the nose, which matters at twice the speed of sound.', ['turn', 'Moves', '±30°', 30], ['Good up to', 'Mach 2']),
    eye: s(['Long radar', 'Heat camera'], 'Follows twenty things at once, most of them over the horizon.', ['fan', 'Radar sweep', '140°', 140], ['Sees to', '110 km'], ['Follows', '20 targets']),
    engine: s(['Jet', 'Afterburner', 'Steers'], 'The nozzle swivels, so the jet can point one way and fly another.', ['dial', 'Thrust', '76 kN', .97], ['Afterburner', '118 kN'], ['Nozzle', '±20°']),
    battery: s(['Backup'], 'Starts the engines, then runs the controls if both of them stop.', ['cells', 'Runs controls', '22 min', 4], ['Starts', '3 in a row']),
    plate: s(['Titanium', 'Heatproof'], 'Sits over the hottest part of the aircraft and barely notices.', ['layers', 'Stands', '780 °C', 4], ['Weight', '64 kg']),
    core: s(['Titanium', 'Armoured'], 'Engines, fuel and computer, with a skin stretched tightly over them.', ['dial', 'Top speed', 'Mach 2.1', .98], ['Ceiling', '16 km']) },
  rover: {
    wheel: s(['Motor inside', 'Leg and wheel'], 'Rolls where it is flat and steps where it is not.', ['dial', 'Climbs a step of', '55 cm', .8], ['Pull', '640 Nm'], ['Tyre', 'Mud and rock']),
    arm: s(['Gripper', 'Three joints'], 'Shoulder, elbow and claw each have their own motor.', ['dial', 'Lifts', '85 kg', .74], ['Reach', '1.7 m'], ['Precise to', '4 mm']),
    engine: s(['Generator', 'Diesel'], 'Runs at one steady speed and keeps the battery full.', ['dial', 'Output', '42 kW', .5], ['Tank', '38 l'], ['Refuel every', '14 h']),
    battery: s(['Swappable', 'Heavy'], 'Low in the frame, where the weight helps.', ['cells', 'Without the engine', '1 h 50', 12], ['Weight', '110 kg']),
    drive: s(['Computer', 'Four-wheel'], 'Shares the pull between wheels and keeps the cab level.', ['dial', 'Steepest slope', '38°', .76], ['Stays level to', '22°']),
    plate: s(['Steel', 'Turns', 'One seat'], 'A closed cab on a turntable. Takes a falling branch without complaint.', ['layers', 'Roof holds', '2.4 t', 4], ['Turns', 'All the way round'], ['Weight', '190 kg']),
    core: s(['Welded steel'], 'A plain steel box that everything else hangs from.', ['dial', 'Stiffness', 'Very high', .9], ['Wades through', '70 cm']) },
  dash: {
    wheel: s(['Soft tyre', 'Lightweight'], 'Warms up in two corners, then lets go slowly and on purpose.', ['dial', 'Grip', '1.1 g', .66], ['Width', '24 cm'], ['Lasts', '3,000 km']),
    nose: s(['Crash zone', 'Splitter'], 'Pushes the front onto the road, and crumples before you do.', ['dial', 'Push at 200 km/h', '60 kg', .5], ['Clearance', '9 cm']),
    engine: s(['Electric', 'Boost', 'Rear'], 'Seven gears and a boost that is over too soon.', ['dial', 'Power', '210 kW', .62], ['0 to 100', '3.1 s'], ['Boost', '+80 kW, 4 s']),
    battery: s(['Fast charge'], 'Gives everything at once and does not mind being refilled quickly.', ['cells', 'Distance', '180 km', 9], ['To 80%', '11 min']),
    plate: s(['Lifts up', 'Tinted'], 'One curved piece that opens forwards. No doors, no shut lines.', ['layers', 'Glass', '2 layers', 2], ['Opens', '62°']),
    mount: s(['Lockable', 'Dry'], 'A small hard case at the back. Enough for a meal, not a sofa.', ['dial', 'Holds', '40 l', .28], ['Carries', '25 kg']),
    core: s(['Tube frame', 'Low'], 'A cage of steel tube with just enough body to be allowed on the road.', ['dial', 'Stiffness', 'High', .74], ['Height', '1.02 m']) },
  car: {
    wheel: s(['Forged', 'Carbon brakes'], 'A light rim round a brake the size of a dinner plate.', ['dial', 'Grip', '1.3 g', .82], ['100 to 0', '30 m'], ['Width', '30 cm']),
    nose: s(['Crash zone', 'Air intakes'], 'Feeds air to the brakes and folds in a planned order.', ['dial', 'Push at 250 km/h', '110 kg', .68], ['Clearance', '11 cm']),
    fin: s(['Adjusts itself'], 'Lies flat for speed and stands up to help the brakes.', ['turn', 'Tilts', '0 to 38°', 38], ['Push at 250 km/h', '190 kg']),
    engine: s(['Hybrid', 'Turbo', 'Rear'], 'Petrol for the noise, electric for the gap before it arrives.', ['dial', 'Power', '515 kW', .9], ['0 to 100', '2.8 s'], ['Top speed', '328 km/h']),
    battery: s(['Hybrid'], 'Small and fierce. Fills up every time you brake.', ['cells', 'Electric only', '42 km', 5], ['Adds', '120 kW']),
    plate: s(['Vented', 'Carbon'], 'Lets the heat out and the sound with it.', ['layers', 'Weight', '9 kg', 2], ['Lets out', '60% of the heat']),
    core: s(['Carbon tub', 'Two seats'], 'Two seats in a carbon shell that has never lost an argument.', ['dial', 'Stiffness', 'Very high', .94], ['Noise inside', '66 dB']) },
  taxi: {
    wheel: s(['Quiet tyre', 'Long life'], 'Chosen so that passengers never think about it.', ['dial', 'Bump softening', '82%', .82], ['Lasts', '90,000 km'], ['Turns', '±60°']),
    lid: s(['Opens itself', 'Glass'], 'Lifts high enough to step in without bending.', ['turn', 'Opens', '74°', 74], ['Takes', '2.2 s'], ['Stops for', 'Fingers']),
    nose: s(['Soft', 'Sensors'], 'Soft enough to forgive a knee, with sensors so it never has to.', ['fan', 'Watches', '200°', 200], ['Stops from 50', '17 m']),
    engine: s(['Electric', 'Silent'], 'Smooth away from the kerb. No coffee has been lost yet.', ['dial', 'Power', '95 kW', .3], ['Noise', '38 dB']),
    battery: s(['Swappable', 'Long trips'], 'A full shift on one charge. Changed at the depot in three minutes.', ['cells', 'Distance', '520 km', 14], ['Swap', '3 min']),
    plate: s(['Luggage', 'Self-closing'], 'Covers the motor and two suitcases.', ['dial', 'Luggage', '310 l', .7], ['Weight', '14 kg']),
    core: s(['Four seats', 'Easy to clean'], 'Flat floor, wide step and seats that wipe down.', ['dial', 'Passengers', '4', .6], ['Step height', '28 cm']) },
  delivery: {
    wheel: s(['Motor inside', 'Solid tyre'], 'Big enough for a kerb, solid so it never goes flat.', ['dial', 'Climbs a kerb of', '14 cm', .3], ['Top speed', '18 km/h']),
    caster: s(['Swivels', 'No motor'], 'Follows wherever the big wheels push.', ['turn', 'Swivels', '360°', 360], ['Carries', '30 kg']),
    lid: s(['Locks', 'Opens by phone'], 'Opens only for the person the parcel is for.', ['turn', 'Opens', '85°', 85], ['Lock', 'Code or phone']),
    nose: s(['Lights', 'Soft bumper'], 'Shows people where it is going, and is soft if they do not look.', ['fan', 'Watches', '180°', 180], ['Stops in', '40 cm']),
    engine: s(['Electric', 'Quiet'], 'Slow, patient and strong enough for a ramp.', ['dial', 'Steepest ramp', '20°', .4], ['Noise', '45 dB']),
    battery: s(['Swappable'], 'A whole day of short rounds.', ['cells', 'Distance', '40 km', 7], ['Full charge', '2 h']),
    core: s(['Insulated', 'Dry'], 'Keeps soup hot, ice cream cold and both of them upright.', ['dial', 'Holds', '60 l', .42], ['Keeps warm', '45 min'], ['Carries', '20 kg']) },
  vacuum: {
    wheel: s(['Sprung', 'Rubber'], 'Drops down to keep its grip when the floor changes.', ['dial', 'Climbs a sill of', '2 cm', .15], ['Turns', 'On the spot']),
    nose: s(['Touch sensor'], 'Feels a chair leg at a whisper and goes round it.', ['fan', 'Feels', '180°', 180], ['Reacts in', '20 ms']),
    suck: s(['Spins', 'Washable'], 'Flicks crumbs out of the corner and into the air stream.', ['dial', 'Suction', '8,000 Pa', .8], ['Brush', '170 rpm']),
    eye: s(['Laser', 'Maps rooms'], 'Spins round and measures the room, chair legs included.', ['fan', 'Looks', '360°', 360], ['Sees to', '9 m'], ['Room mapped in', '4 min']),
    engine: s(['Brushless', 'Three speeds'], 'The fan that makes the suction, and most of the noise.', ['dial', 'Fan power', '65 W', .5], ['Quiet mode', '54 dB']),
    battery: s(['Charges itself'], 'Goes home on its own when it runs low, then finishes the room.', ['cells', 'Cleans', '140 m²', 4], ['Full charge', '3 h']),
    plate: s(['Lifts off'], 'Hides the dust box. Wipes clean.', ['dial', 'Dust box', '0.4 l', .4], ['Empties', 'By itself']),
    core: s(['Low'], 'Flat enough for under the sofa, where the interesting dust is.', ['dial', 'Fits under', '9.6 cm', .8], ['Weight', '1.8 kg']) } };
// how it gets about, as a tag
export const MOVES = { ground: 'Ground', climb: 'Climbs', air: 'Flies' };
// what a shop asks for the parts the career map does not sell
export const PRICES = { swept: 310, tab: 90 };
// colours to paint a drone in. The first is as the maker painted it. Kept in the save by name
export const PAINTS = { factory: ['Original', ''], white: ['White', '#eceae4'], graphite: ['Graphite', '#33373b'], sand: ['Sand', '#c2a878'], olive: ['Olive', '#5d6638'], teal: ['Teal', '#12807a'], blue: ['Blue', '#2467c4'], violet: ['Violet', '#6a4fc0'], red: ['Red', '#c0281f'], orange: ['Orange', '#ee6a1c'], yellow: ['Yellow', '#f0bf1f'] };
// patterns over the paint, in the order drone/src/coat.js numbers them
export const SKINS = ['Plain', 'Stripe', 'Camo', 'Hazard'];
