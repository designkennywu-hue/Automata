import {json,save,src} from './idle-city-base.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=src+'/chunk/shots/city/B38',root='/tmp/astra-b38/leaves/';
const keys=new Set(['waymain','waylane','junction','approach','stripes','lane','lanebed']);
const words=['# T-100 · Where the trunks land','',
 'The nearest upward-facing solid within 2.25 m of the planting anchor determines the exposed surface. The approach mesh carries the crossing paint. A trunk on an approach counts once regardless of how many painted stripes pass below it. Paving or a raised planting box above a road is listed separately.','',
 '| Biome | Plants | Crossing approaches | Other exposed road | Exposed total | Covered road below | No hit |','|---|---:|---:|---:|---:|---:|---:|'];
for(const k of ['wall','monument']){
 const b=json(root+k+'.json'),all=b.rows,road=all.filter(p=>keys.has(p.hits[0]?.[0]));
 const below=all.filter(p=>p.hits.some(r=>keys.has(r[0]))&&!road.includes(p));
 const crossings=road.filter(p=>p.hits[0][0]==='approach'),none=all.filter(p=>!p.hits.length);
 assert.equal(all.length,k==='wall'?359:355);
 const row=[k,all.length,crossings.length,road.length-crossings.length,road.length,below.length,none.length];
 words.push('| '+row.join(' | ')+' |');console.log(...row);
 save(out+'/'+k+'-placement.json',{...b,road:road.map(p=>p.id),below:below.map(p=>p.id),unknown:none.map(p=>p.id)});
}
words.push('','Garrison 2235 stands on approach, with a box 4.4 m above the nominal crown. Monument 485614 stands on exposed lanebed. Seven Monument plants have no support within the probe range and need a separate height check. No plants moved.',
 '', 'At generation, choose a verified planted verge, garden or planting bed before placing a crown. Check the trunk footprint against the topmost surface and reserve the crossing, disabled ramp, vehicle swept path and clear footway. Reject unsupported candidates. Keep the same district seed, spacing and plant count by searching the nearest suitable bed along the same block. Check overhead clearance with the full crown and wind envelope. Retain the original identity for a moved plant and its matching collision shape.','',
 'The red test only changes the colour of plant 2235. Its position, shape and shading remain fixed. Compare it with the frozen B37 closePlant pair before proposing a colour or lighting correction.');
writeFileSync(out+'/placement.md',words.join('\n')+'\n');
