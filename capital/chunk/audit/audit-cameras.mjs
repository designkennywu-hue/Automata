// Keep offline probes on the same presets as the three page builds. The
// build script owns the preset literals and is not safe to import (writes pages).
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8');
const presets = {};
for (const [,test,body] of source.matchAll(/(?:(suburb|city) \? |: )`export const SHOTS = (\{[^`]+\});`/g)) {
  const json = body.replace(/(\w+)\s*:/g,'"$1":').replaceAll("'",'"');
  presets[test || 'town'] = JSON.parse(json);
}
if (!['town','city','suburb'].every(k=>presets[k]?.poster)) throw Error('Check page preset format in build.mjs');
export function cameras(world,biome) {
  const shots = {...(world.shots ?? presets[biome]), ...world.shotsExtra};
  for(const [k,v] of Object.entries(shots)) {
    const s = { ...v, fov:v.fov??34, dist:v.dist??0 };
    if (![s.x,s.y,s.z,s.dist,s.yaw,s.pitch,s.fov].every(Number.isFinite)) throw Error('Invalid camera '+k);
    shots[k]=s;
  }
  return shots;
}
