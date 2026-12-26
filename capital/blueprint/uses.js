// What a building can be for. Change a line here and re-roll: the planner reads everything from this table.
// at: which plots suit it (row, big, open). per: one for this many residents. gap: least distance between two of the same kind, in metres.
// walk: how much it wants passers-by, -1 (quiet) to 1 (busy). wide: least street width for deliveries. in: how strongly each region wants it (0 = never).
const S = (n, per, gap, walk, signs, side, o = {}) => ({ n, g: o.g || 'shop', at: 'row', per, gap, walk, signs, side, ...o });
export const USES = {
  // homes
  flats: { n: 'Flats', g: 'home', at: 'row', walk: -.3, signs: [], side: ['letterboxes', 'bicycles', 'plant pots'] },
  towerflats: { n: 'Tower flats', g: 'home', at: 'big', walk: -.1, signs: ['Haus'], side: ['entrance canopy', 'parcel lockers', 'bicycle racks', 'planters'], floors: [16, 34], in: { towers: 3, homes: 2, canals: 1.4, market: .5 } },
  // food
  grocer: S('Grocer', 1500, 170, .4, ['Lebensmittel', 'Kaufhalle', 'Frischmarkt'], ['crates', 'awning', 'trolleys', 'delivery bay'], { g: 'food', wide: 6 }),
  bakery: S('Bakery', 1300, 130, .5, ['Bäckerei', 'Backstube', 'Konditorei'], ['striped awning', 'bread crates', 'bench'], { g: 'food' }),
  noodle: S('Noodle bar', 900, 70, .6, ['Nudelhaus', 'Suppenküche', 'Garküche'], ['steam vent', 'stools', 'lantern', 'gas bottles'], { g: 'food', in: { market: 2, towers: 1.2 } }),
  cafe: S('Café', 1000, 90, .6, ['Café', 'Kaffeehaus', 'Mokkastube'], ['tables and chairs', 'chalk board', 'planter'], { g: 'food' }),
  butcher: S('Butcher', 2600, 220, .3, ['Fleischerei', 'Metzgerei'], ['tiled front', 'cold-store fan'], { g: 'food', in: { market: 1.6 } }),
  fish: S('Fishmonger', 2600, 200, .3, ['Fischhalle', 'Räucherei'], ['ice boxes', 'wet pavement', 'gulls'], { g: 'food', in: { canals: 3, market: 1.2, homes: .3, towers: 0 } }),
  bar: S('Bar', 1300, 45, .5, ['Schänke', 'Bierhalle', 'Weinstube', 'Tanzbar'], ['neon', 'kegs', 'smokers'], { g: 'fun', loud: 1, in: { market: 1.8, canals: 1.4, homes: .5 } }),
  // everyday shops
  pharmacy: S('Pharmacy', 2600, 260, .5, ['Apotheke'], ['green cross', 'ramp']),
  laundry: S('Laundry', 1500, 160, .1, ['Wäscherei', 'Reinigung'], ['steam pipe', 'laundry carts']),
  barber: S('Barber', 1500, 120, .3, ['Friseur', 'Salon'], ['striped pole', 'mirror']),
  florist: S('Florist', 3000, 260, .4, ['Blumen'], ['buckets of flowers', 'awning']),
  tailor: S('Tailor', 2200, 110, .2, ['Schneiderei', 'Stoffe', 'Hutmacher'], ['dummy in window', 'cloth rolls']),
  books: S('Bookshop', 3200, 250, .4, ['Buchhandlung', 'Antiquariat'], ['book boxes', 'lamp']),
  tools: S('Hardware shop', 2600, 200, .2, ['Eisenwaren', 'Werkzeug'], ['ladders', 'buckets', 'key sign'], { wide: 5 }),
  radio: S('Radio shop', 2000, 40, .5, ['Funk', 'Elektro', 'Radiohaus'], ['screens', 'aerials', 'cable drums'], { in: { market: 2.4, towers: .8, homes: .4 } }),
  clock: S('Clockmaker', 3600, 200, .4, ['Uhren', 'Optik'], ['hanging clock']),
  post: S('Post office', 4200, 420, .5, ['Post'], ['post box', 'parcel lockers', 'delivery bay'], { g: 'civic', wide: 6 }),
  // places the player needs. Every region gets one of each (see NEEDS)
  restaurant: S('Restaurant', 0, 200, .7, ['Gasthaus', 'Wirtshaus'], ['tables and chairs', 'menu board', 'drone zone'], { g: 'player' }),
  general: S('General shop', 0, 200, .6, ['Gemischtwaren'], ['vending machines', 'drone zone'], { g: 'player' }),
  gear: S('Drone gear shop', 0, 200, .5, ['Drohnenwerk', 'Rotorhaus'], ['test pad', 'rotor sign', 'drone zone'], { g: 'player' }),
  housing: S('Housing office', 0, 200, .4, ['Wohnungsamt'], ['notice board', 'queue rail', 'drone zone'], { g: 'player' }),
  service: S('City service point', 0, 200, .4, ['Stadtamt'], ['recycling chutes', 'pet notices', 'drone zone'], { g: 'player', wide: 6 }),
  home: { n: 'Player home', g: 'player', at: 'row', walk: -.2, signs: [], side: ['launch window', 'charging pad', 'letterboxes'] },
  // work
  office: { n: 'Offices', g: 'work', at: 'row', walk: .3, signs: ['Kontor', 'Verlag', 'Versicherung', 'Handelshaus'], side: ['brass plates', 'planters'] },
  workshop: S('Workshop', 700, 26, -.3, ['Werkstatt', 'Schlosserei', 'Druckerei', 'Tischlerei'], ['roller door', 'pallets', 'oil stains', 'van'], { g: 'work', wide: 5, loud: 1, in: { edge: 4, homes: .7, canals: 1.4, market: .6, towers: .2 } }),
  store: { n: 'Warehouse', g: 'work', at: 'row', walk: -.6, wide: 6, signs: ['Lager', 'Spedition'], side: ['loading dock', 'pallets', 'crane hook'], in: { edge: 4, canals: 2 } },
  officetower: { n: 'Office tower', g: 'work', at: 'big', walk: .6, signs: ['Haus'], side: ['plaza', 'flags', 'security post', 'taxi rank'], floors: [18, 40], in: { towers: 5, market: .5 } },
  depot: { n: 'Freight depot', g: 'work', at: 'big', walk: -.6, wide: 8, loud: 1, signs: ['Spedition', 'Frachthof'], side: ['loading docks', 'containers', 'gate', 'lorries'], floors: [2, 4], in: { edge: 4, canals: 1.2 } },
  factory: { n: 'Factory', g: 'work', at: 'big', walk: -.6, loud: 1, signs: ['Fabrik', 'Walzwerk', 'Giesserei'], side: ['chimney', 'bicycle sheds', 'gatehouse', 'pipes'], floors: [3, 6], in: { edge: 3, canals: .5 } },
  power: { n: 'Power station', g: 'work', at: 'big', walk: -.8, loud: 1, most: 1, signs: ['Kraftwerk'], side: ['fence', 'transformers', 'warning signs'], floors: [5, 8], in: { edge: 1.5 } },
  barracks: { n: 'Barracks', g: 'state', at: 'big', walk: -.5, most: 3, signs: ['Kaserne'], side: ['checkpoint', 'floodlights', 'blank wall', 'flags'], floors: [4, 7], in: { edge: 2.4 } },
  // shared buildings
  school: { n: 'School', g: 'civic', at: 'big', walk: -.4, quiet: 1, most: 2, gap: 400, signs: ['Schule'], side: ['playground', 'railings', 'crossing'], floors: [3, 5], in: { homes: 4, canals: 1.5, towers: .8 } },
  clinic: { n: 'Clinic', g: 'civic', at: 'big', walk: .1, quiet: 1, most: 1, signs: ['Klinik'], side: ['ambulance bay', 'rooftop pad'], floors: [6, 11], in: { homes: 2, towers: 1.5, market: 1 } },
  hall: { n: 'Market hall', g: 'food', at: 'big', walk: .9, most: 2, gap: 300, wide: 6, signs: ['Markthalle'], side: ['stalls', 'crates', 'loading bay'], floors: [3, 4], in: { market: 5 } },
  store2: { n: 'Department store', g: 'shop', at: 'big', walk: .9, most: 2, signs: ['Kaufhaus'], side: ['window displays', 'revolving doors'], floors: [6, 9], in: { market: 4, towers: 1 } },
  cinema: { n: 'Cinema', g: 'fun', at: 'big', walk: .8, most: 1, signs: ['Lichtspiele'], side: ['lit canopy', 'poster cases'], floors: [4, 6], in: { market: 3 } },
  hotel: { n: 'Hotel', g: 'fun', at: 'big', walk: .6, most: 2, gap: 250, signs: ['Hotel'], side: ['canopy', 'taxi rank', 'flags'], floors: [9, 18], in: { towers: 1.6, market: 2, canals: 1 } },
  baths: { n: 'Bath house', g: 'civic', at: 'big', walk: .1, most: 1, signs: ['Stadtbad'], side: ['steam', 'steps'], floors: [3, 4], in: { homes: 2, canals: 2 } },
  boats: { n: 'Boat yard', g: 'work', at: 'big', walk: -.3, loud: 1, most: 3, gap: 200, signs: ['Werft'], side: ['slipway', 'hulls', 'crane'], floors: [2, 4], in: { canals: 4 } },
  // open ground
  park: { n: 'Park', g: 'green', at: 'open', walk: -.2, signs: [], side: ['trees', 'benches', 'pond'], in: { homes: 3, canals: 2, towers: 2.5, market: .8, edge: .3 } },
  square: { n: 'Square', g: 'open', at: 'open', walk: .8, signs: [], side: ['fountain', 'benches', 'kiosk', 'plane trees'], in: { market: 2.6, towers: 1.4, homes: 1.2, canals: 1 } },
  courts: { n: 'Ball courts', g: 'open', at: 'open', walk: 0, signs: [], side: ['nets', 'floodlights', 'benches'], in: { homes: 1.6, towers: .6, market: .6 } },
  allotments: { n: 'Allotments', g: 'green', at: 'open', walk: -.5, signs: [], side: ['sheds', 'beds', 'water butts'], in: { homes: 1.6, edge: .8, canals: .6 } },
  parking: { n: 'Car park', g: 'open', at: 'open', walk: 0, signs: [], side: ['bays', 'ticket machine', 'puddles'], in: { market: 1.2, towers: 1, edge: 1.4, homes: .5 } },
  yard: { n: 'Freight yard', g: 'work', at: 'open', walk: -.7, signs: [], side: ['containers', 'crane', 'fence'], in: { edge: 4, canals: 1.2 } },
  night: { n: 'Night market', g: 'food', at: 'open', walk: 1, signs: ['Nachtmarkt'], side: ['stalls', 'lanterns', 'steam', 'plastic stools'], in: {} },
  landmark: { n: 'Landmark', g: 'landmark', at: 'any', walk: .5, signs: [], side: ['forecourt', 'steps', 'floodlights'] } };
// One of each in every region, so the player is never without them.
export const NEEDS = ['restaurant', 'general', 'gear', 'housing', 'service', 'home', 'post'];
export const GROUPS = { home: ['Homes', '#d9b48a'], food: ['Food', '#d9572b'], shop: ['Shops', '#e59a1f'], fun: ['Nightlife', '#b03a78'], player: ['Your places', '#0f8f86'], civic: ['Public', '#3f6fb5'], work: ['Work', '#7d7f8c'], state: ['Military', '#3b3f45'], green: ['Green', '#86a860'], open: ['Open ground', '#c9c6ba'], landmark: ['Landmarks', '#1d1f22'] };
// Each region: its own height, age, wealth and materials. mix: what a region's plain buildings hold upstairs.
export const REGIONS = {
  homes: { n: 'Home blocks', floors: [2, 5], era: [.35, .4, .2, .05], rich: .4, shops: .10, office: .03, body: ['ochre plaster', 'rose plaster', 'red brick', 'pebbledash', 'cream tile', 'green plaster', 'painted timber'], base: ['stone step', 'brick arch', 'plain door', 'low railing', 'garage door'], roof: ['clay gable', 'clay hip', 'roof garden', 'tank and hut', 'dormers', 'flat with washing'], colour: ['ochre', 'rose', 'brick', 'cream', 'moss', 'sand'], mark: [['Water tower', 46], ['Clock school', 40]] },
  market: { n: 'Market', floors: [3, 8], era: [.25, .3, .3, .15], rich: .45, shops: .42, office: .16, body: ['white tile', 'sign-covered', 'green tile', 'raw concrete', 'corrugated steel', 'yellow brick', 'balcony stack', 'glass brick'], base: ['open shopfront', 'arcade', 'roller shutter', 'stair to upstairs', 'stall counter'], roof: ['billboard', 'tank and hut', 'sheet-metal room', 'neon frame', 'aerial forest', 'roof bar'], colour: ['white', 'jade', 'mustard', 'grey', 'red', 'sky', 'cream'], mark: [['Neon arcade', 62], ['Broadcast mast', 105]] },
  canals: { n: 'Canals', floors: [3, 6], era: [.55, .25, .15, .05], rich: .5, shops: .14, office: .06, body: ['dark brick', 'tarred timber', 'whitewash', 'blue tile', 'stone and brick', 'patched steel'], base: ['water gate', 'boat store', 'stone step', 'brick arch', 'net loft door'], roof: ['stepped gable', 'hoist beam', 'slate gable', 'glass attic', 'tank and hut', 'chimney row'], colour: ['tar', 'white', 'rust', 'teal', 'stone', 'plum'], mark: [['Lock house', 52], ['Fish hall dome', 48]] },
  towers: { n: 'Towers', floors: [6, 13], era: [.05, .2, .4, .35], rich: .8, shops: .24, office: .5, body: ['blue glass', 'white fins', 'bronze glass', 'black grid', 'pale stone', 'ribbon window'], base: ['lobby', 'arcade', 'plaza steps', 'glass corner', 'bank hall'], roof: ['crown', 'landing deck', 'plant box', 'sky garden', 'mast', 'sloped cap'], colour: ['blue', 'white', 'bronze', 'black', 'silver'], mark: [['Twin crowns', 190], ['Imperial bank', 150]] },
  edge: { n: 'Outer edge', floors: [1, 4], era: [.15, .45, .3, .1], rich: .2, shops: .05, office: .06, body: ['blank concrete', 'corrugated steel', 'soot brick', 'asbestos sheet', 'patched steel'], base: ['loading dock', 'roller shutter', 'steel gate', 'blast door'], roof: ['saw-tooth', 'barrel vault', 'flat with vents', 'crane rail', 'skylights'], colour: ['grey', 'rust', 'olive', 'soot', 'yellow'], mark: [['Radar dish', 85], ['Cooling tower', 120]] } };
export const ERAS = ['Old', 'Mid-century', 'Modern', 'New'], CORNER = ['square', 'cut', 'round', 'stepped'];
export const FAMILIES = 'Adler Albrecht Bachmann Baumann Beck Berger Binder Böhm Brandt Braun Busch Dietrich Dorn Ebert Eckhart Engel Falk Fiedler Fink Frank Fuchs Geiger Graf Gross Haas Hahn Hartmann Heller Henkel Herzog Hoffmann Horn Huber Jäger Jansen Kaiser Keller Kern Kessler Klein Koch Kolb König Kraft Kramer Kranz Kuhn Lang Lehmann Lenz Lorenz Ludwig Marx Maurer Mertens Metz Moser Müller Nagel Neumann Noll Ott Paulsen Peters Pfeiffer Pohl Raab Reich Reiter Richter Ritter Roth Sander Schäfer Schenk Schilling Schmidt Scholz Schreiber Schubert Seidel Simon Sommer Stahl Stein Stern Stolz Straub Thiel Urban Vogel Vogt Wagner Walter Weber Weiss Wendt Werner Winkler Winter Wolf Zander Ziegler Zimmer'.split(' ');
export const JOBS = { cat: { n: 'Lost cat', in: { homes: 1, market: .5, canals: .5 }, work: 200 }, photo: { n: 'Photo job', in: { homes: .7, market: 1, canals: 1, towers: 1, edge: .4 }, work: 110 }, trash: { n: 'Trash cleanup', in: { market: 1, homes: .5, canals: .5 }, work: 190 }, groceries: { n: 'Groceries', in: { market: 1, homes: .8, towers: .7, canals: .6 }, work: 90 }, inspect: { n: 'Inspection', in: { canals: 1, towers: .6, market: .4, edge: .5 }, work: 180 }, windows: { n: 'Window cleaning', in: { towers: 1, market: .3 }, work: 220 }, survey: { n: 'Imperial survey', in: { edge: 1 }, work: 180 } };
// which jobs each region opens in the design document
export const OPENS = { homes: ['cat', 'photo'], market: ['trash', 'groceries'], canals: ['inspect'], towers: ['windows'], edge: ['survey'] };
export const SPEED = 14, SPARE = 1.25; // the drone's normal speed, and how much longer a real route is than a straight line
