// The country around the Capital: why the land is the way it is, and where each landscape stands. Metres; north is -z; the sea is at -60.
export const B = [-21000, -18000, 21000, 24000], SEA = -60;
// Causes. The ocean lies south. One range was pushed up in the east, where a plate presses in; it catches the wet sea wind. Behind it and far from the sea, the north-west is dry.
// The canyon is a rift: it starts as a gorge in the eastern limestone, passes under the city and ends in a basin below sea level, so its water never reaches the sea.
export const RANGES = [
  { n: 'Eastern range', w: 2500, p: [[14700, 13200, 1300], [16600, 9800, 2200], [18200, 5200, 2500], [18000, 200, 2100], [16600, -4200, 1500], [13600, -8600, 1700], [10800, -12600, 1500], [7600, -16800, 1000]] },
  { n: 'East spur', w: 1900, p: [[18200, 5200, 2300], [21500, 3800, 1500]] }, { n: 'Horn ridge', w: 1500, p: [[16600, 9800, 1900], [19800, 12800, 1500], [20500, 17500, 800]] },
  { n: 'Dry plateau', w: 4300, p: [[-19500, -7500, 110], [-14800, -11200, 120], [-10500, -15500, 130]] }, { n: 'Fog coast hills', w: 1900, p: [[-21000, 11500, 290], [-16000, 10200, 260], [-11200, 9200, 160]] },
  { n: 'Green downs', w: 2300, p: [[-5200, -7600, 60], [500, -8600, 95], [5200, -7400, 80]] }];
// the shore, west to east; the sea is south of it. Between the marks 'city' the port's own shore is kept
export const COAST = [[-23000, 15600], [-19300, 16100], [-17600, 15200], [-15200, 15600], [-13400, 14100], [-10600, 13700], [-9200, 12300], [-7300, 11900], [-6000, 10700], [-4800, 10250], [-3000, 10500], [3000, 10400], [5200, 9900], [6600, 10000], [7900, 10700], [9000, 11700], [10300, 11300], [11600, 12000], [12700, 13500], [13700, 14250], [14900, 14700], [15900, 15500], [16150, 16700], [15700, 17900], [16500, 19500], [18300, 20800], [23500, 21800]];
export const ISLES = [[-5600, 17300, 1900, 210], [7300, 17000, 1700, 260], [-9800, 19200, 520, 60], [2200, 20300, 700, 90], [11200, 18600, 480, 80], [-13600, 17900, 600, 70]];
// canyon middle line: x, z, half width, floor
export const CANYON = [[-7200, 4370, 1185, -320], [-7900, 4390, 1200, -320], [-9300, 4500, 1350, -318], [-11200, 4350, 1900, -314], [-13300, 4300, 2700, -308], [-15600, 4300, 3300, -304]], GORGE = [[7200, 4370, 1185, -320], [7700, 4350, 1150, -320], [8700, 4150, 820, -318], [9900, 4450, 330, -312], [11100, 4300, 125, -300], [12400, 3650, 105, -270], [13500, 2900, 115, -215], [14600, 2050, 130, -140]];
// the Grand Canal carried on beyond the city: east it is the gorge river that feeds it, west it runs out into the marsh
export const CANALS = [[[-7380, 4642], [-7700, 4692], [-8400, 4680], [-9300, 4540], [-10300, 4360], [-11400, 4430], [-12500, 4320], [-13300, 4380]], [[7380, 3996], [7700, 3950], [8250, 3990], [8900, 4210], [9500, 4390], [10050, 4430]]];
// which way each landscape stretches (angle, how much), so none of them ends in a circle
export const STRETCH = { 55: [1.2, 1.35], 57: [0, 1.3], 58: [1, 1.25], 59: [1.35, 1.75], 60: [.61, 1.6], 61: [-.5, 1.35], 62: [.15, 1.7], 63: [1.57, 1.3], 68: [-.75, 1.7], 71: [1.9, 1.5], 72: [.35, 1.7], 69: [.1, 1.2] };
export const LAKES = [{ n: 'North lake', p: [[-3800, -18500], [-4300, -17200], [-3100, -16600], [-3500, -15700], [-1900, -15000], [-1200, -15500], [-300, -14500], [900, -14450], [1500, -15100], [2100, -16100], [3200, -15700], [3100, -16900], [4300, -17500], [4100, -18500]], y: 60 }];
// the piece of map drawn sharper at a landscape: middle and half size
export const patch = ([id, , x, z, r]) => id === 65 || id === 70 ? [x, z, 2350] : [x + (id === 53 ? 300 : 0), z + (id === 53 ? 1100 : 0), id === 69 ? 1500 : Math.min(1200, r)];
// the 20 landscapes: picture, name, middle, size of its area, why it is there, [camera x, z, height above ground, aim x, z, aim height, field of view], what blends out to its edge
export const PLACES = [
  [53, 'The Horn', 14750, 13250, 2100, 'The range ends in the sea. Waves cut its foot into a cliff.'],
  [54, 'Sky Cave', 14900, 1850, 900, 'The river goes underground through limestone. Part of the roof fell in.'],
  [55, 'Pillar Forest', 14300, -4300, 1700, 'Edge of a sandstone plateau. Rain widened the cracks until only pillars stood.'],
  [56, 'Three Bridges', 11500, 4150, 1300, 'An older cave roof, mostly fallen. Three pieces still span the gorge.'],
  [57, 'The Ring', -16800, -10300, 1500, 'Something buried in the desert wall. Wind uncovered it.'],
  [58, 'Mirror Falls', 15800, -13400, 1700, 'Rivers drop off the wet side of the range into a flooded valley.'],
  [59, 'The Old Works', 9800, -2600, 1150, 'Machines from before the Capital, past the closed zone. Forest took them back.'],
  [60, 'First Wall', -10900, -5300, 1500, 'The border before the empire grew. It still parts green land from dry.'],
  [61, 'White Citadel', -6800, -12800, 1700, 'An abandoned capital on spring-fed lakes.'],
  [62, 'Lichen Ledges', 900, -13900, 1100, 'Hard rock scraped flat by ice, above the north lake.'],
  [63, 'Horse River', 8700, -11600, 1800, 'A cold valley under the range, too wet for farms.'],
  [64, 'Blue Canyon', 9150, 11050, 1000, 'A narrow sea inlet the Capital turned into its beach resort.'],
  [65, 'Hanging Harbor', -5600, 17000, 2900, 'An island town built on ledges, facing the Capital across the water.'],
  [66, 'Pilgrim Stones', -15300, 4300, 2900, 'The canyon ends here, below sea level. Its water dries up around old rock stumps.'],
  [67, 'Steinach', 15900, 7600, 1200, 'A stone village at the foot of the only pass.'],
  [68, 'Redwood Market', -12600, 11200, 1100, 'Sea fog feeds giant trees. Traders meet in their shade.'],
  [69, 'West Cross', -11200, 200, 1400, 'Where the desert road meets the canal road. The second city.'],
  [70, 'Neon Cove', 7300, 16900, 2600, 'An island beach under cliffs, lit all night.'],
  [71, 'Redwood Gate', -17600, 11900, 1300, 'The oldest trees, and a rock arch the path runs through.'],
  [72, 'Red Roofs', 400, -8000, 1500, 'A farm village on a dry knoll above its stream.'],
  [73, 'Frost Yard', 17300, -1500, 900, 'The Garrison\'s high base. It holds the crest of the range, where every road east can be watched.'],
  [74, 'Winter Harbor', 18100, 20650, 1100, 'The Garrison\'s own port, kept far from the city and its spies, under the last ridge.'],
  [77, 'Cliff Barracks', 12500, -9500, 900, 'Barracks on a shelf above the northern valley. One road in, a sheer drop on the other side.']];
