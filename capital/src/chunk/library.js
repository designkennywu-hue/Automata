import {railParking} from './city-parking.js';
// The biome library: every kind of place that shares the dense city's engine page. ?biome=name picks one; no name is the plain City.
import { buildSquare as city } from './dense.js'; import { cloudTowers } from './towers-biome.js'; import { theSquare } from './square-biome.js'; import { ringTown } from './ring-biome.js'; import { canopy } from './future-biome.js'; import { bulwark } from './wall-biome.js'; import { monument } from './monument-biome.js'; import { coast } from './cove-biome.js'; import { underCity } from './under-biome.js'; import { dress } from './dress.js';
export const BIOMES = { towers: cloudTowers, square: theSquare, oldtown: ringTown, future: canopy, wall: bulwark, monument, coast, under: underCity };
export function buildSquare(seed, name = new URLSearchParams(globalThis.location?.search || '').get('biome')) {
  if(BIOMES[name])return dress(BIOMES[name](seed));
  const world=city(seed,{parking:railParking()});
  // Ease with the same clock as the sun. Keep the stored look and night grade.
  world.moods={
    day:{contrast:1.115,vivid:.145},dawn:{contrast:1.205,vivid:.235},
    night:{contrast:1.32,vivid:.34}
  };
  return dress(world);
}
