// B24, T-077. Additions for one private engine copy only. The dedicated
// commit and all shared files belong to the lead.
import {replaceOnce} from './idle-city-base.mjs';
export const originalEngine='01aac2b76ce561e58d618ce2467093dcaf1d4c6b833f430949988a82ab4c5bd4';
export function parkUnusedVehicles(world, draws, parts) {
  const vehicles = new Set(['scout','crawl','strike','prowl','rover','dash','valkyrie','car','vacuum','delivery','palm','taxi']);
  const model = d => d.mesh.startsWith('drone-');
  const source = world.draws.filter(model), rows = draws.filter(model);
  if (!parts.length || rows.length !== parts.length || source.length !== parts.length) return;
  const first = rows[0].first, counts = new Map(), parked = [];
  const dot = new Float32Array([0,-900,0,0,.01,.01,.01,16,0,0,0,1]);
  if (!Number.isSafeInteger(first) || first < 0 || (first + rows.length) * 12 > world.data.length) return;
  for (let i = 0; i < rows.length; i++) {
    const d = rows[i], p = parts[i], kind = p.kind, n = counts.get(kind) || 0;
    if (d !== source[i] || d.mesh !== p.name || d.mesh !== 'drone-' + kind + '-' + n ||
        d.first !== first + i || d.count !== 1 || d.mover || d.room || d.r ||
        'live' in d || 'back' in d || !Object.isExtensible(d) ||
        !dot.every((v, j) => world.data[d.first * 12 + j] === v)) return;
    counts.set(kind, n + 1);
    if (vehicles.has(kind)) parked.push(d);
  }
  for (const kind of vehicles) if (!counts.has(kind)) return;
  for (const d of parked) d.live = d.back = 0;
}
export function patchEngine(source){
  const patch="import { PARTS as parkedParts } from './models.js';\n"+
    "// Validate the entire parked allocation before changing any count. Only\n"+
    "// vehicle parts start hidden. createRows owns each one from first launch.\n"+
    parkUnusedVehicles.toString()+'\n';
  const a="const SM = 3072, HDR = 'rgba16float', DEPTH = 'depth32float';", b='  const draws = drawRanges(world, MESH, VERT, meshIndices);';
  return replaceOnce(replaceOnce(source,a,patch+a),b,b+"\n  if (new URLSearchParams(location.search).get('idleRest') !== 'off') parkUnusedVehicles(world, draws, parkedParts);");
}
