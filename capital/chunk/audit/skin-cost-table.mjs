// Run after the two T-063 parts finish. Recalculate each number from
// the time series and stop if the stored summary was from another run.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {summarizeCost,rowsForCost,costHeader} from './skin-cost.mjs';
const base='chunk/shots/wall/timeCost21',read=f=>JSON.parse(readFileSync(f));
const rows=[];
let qualifies=false;
for(const [part,dir] of [['standing',base],['flight',base+'-flight']]){
 const f=dir+'/'+part;
 const raw=read(f+'-frames.json'),stats=summarizeCost(raw,part==='flight');
 assert.deepEqual(stats,read(f+'.json'));
 if(stats.gate)qualifies=stats.gate.meetsGate;
 rows.push(...rowsForCost(stats));
}
const text=[
 '# Wall · main thread cost of hidden panels · T-063','',
 'Milliseconds per game frame at 1920 × 1080, Wall seed 8. Each pair reads off / on. A positive net gain is faster with the skip enabled. The decision cost is already included.','',
 ...costHeader,...rows,'',
 qualifies?'Gate meets the one millisecond and repeatability thresholds. Claude decides on the next test.':'Park the skip. Gate did not clear both the one millisecond minimum and the repeatability test.','',
 'Repeat span is the range of block medians. The largest span also includes the range of adjacent off-minus-on differences. The net uses pooled medians. The decision uses unrounded values.','',
 'Each static lens alternates six four-second blocks. Scout repeats the T-057 lateral movement pattern eight times over at least 65.6 seconds. It gets a longer post-launch warm-up. Every block includes acceleration and braking. Full frame records and exact commands are retained alongside the run.','',
 'The interval starts at entry to the animation callback and ends when the game submits the command buffer. It measures CPU work, including any waits during submission. The shared trial page keeps the same write checks in both modes. Headless CPU timing does not establish visible frame rate or GPU cost.',''
].join('\n');
console.log(text);
if(process.argv.includes('--save'))writeFileSync('research/skin-time.md',text);
