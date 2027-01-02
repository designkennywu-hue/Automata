// T-012. Read-only plan survey. No load, draw, world build or random replay.
// From capital run node chunk/audit/wall-edge-survey.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PIT,VALLEY,STATION,WEST,EAST,AXIS,WAYEND} from '../../src/chunk/wall-size.js';

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const low=read('../../src/chunk/wall-low.js'),ways=read('../../src/chunk/wall-ways.js');
const scene=read('../../src/chunk/wall-biome.js');
const old=JSON.parse(read('../../research/wall-layout.json')).plans[0];
const n=x=>Number(x.toFixed(4)),min=Math.min,max=Math.max;
const v=VALLEY.v1,z=t=>6360+t,rows=old.roads.filter(r=>r.name==='street'&&r.p[0][1]===v+10);
assert.equal(v,PIT.v1);
assert(low.includes('const C0 = -656, C1 = V.v1')&&low.includes('39.7,')&&low.includes('149.6,')&&low.includes('v = V.v1 - 4; v > end; v -= 150'));
assert(ways.includes('const lanes = [24, 128, 240, 336]')&&ways.includes('-1710, -1890]')&&ways.includes('run(z => [q * u, .1, z], v + 4.6, v - 4.6'));
assert(scene.includes('station: shot(184, 17, -1008, 0, 0, 60)'));
assert(old.name==='Garrison · current');
const ends=rows.filter(r=>r.p[1][0]===r.p[0][0]).map(r=>r.p[0][0]).sort((a,b)=>a-b);
assert.deepEqual(ends,[-336,-240,-128,-24,24,128,240,336]);

// Axis-aligned B9 envelopes, already adjusted for quarter-turns. Clip
// the union to the last east railway bed to avoid double counting.
const bed=[133,235,-1885,-1715];
const [x0,x1,z0,z1]=bed;
const plots=old.plots.filter(([x,y])=>x>128&&x<240&&y>v+10&&y< -1710);
const rect=plots.map(([x,z,w,d])=>[max(x0,x-w/2),min(x1,x+w/2),max(z0,z-d/2),min(z1,z+d/2)]).filter(([a,b,c,d])=>b>a&&d>c);
const xs=[...new Set(rect.flatMap(([x,X])=>[x,X]))].sort((a,b)=>a-b);
let area=0;
for(let i=1;i<xs.length;i++){
  const x=xs[i-1],X=xs[i];
  const bands=rect.filter(([a,b])=>x>=a&&X<=b).sort((a,b)=>a[2]-b[2]);
  let edge=z0;
  for(const [,,a,b] of bands){
    area+=(X-x)*max(0,b-max(a,edge));
    edge=max(edge,b);
  }
}
const median=a=>{a.sort((x,y)=>x-y);return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2};
const x=EAST.u(v);
const beam=old.plots.filter(([u,w,b,d])=>w+d/2>=v&&w-d/2<=-1008&&Math.abs(x-u)<=b/2);
const zNear=-656-40*(Math.ceil((-656-v)/40)-1),end=zNear-20-39.7/2;
const start=v-4-75+149.6/2;
const pitch=at=>30+(v-at)*.018;
const rowsFar=[];
for(let a=v-20;a>PIT.far.v+20;a-=pitch(a))rowsFar.push([n(a),n(pitch(a))]);
const counts={},heights={};
for(const [kind,a] of Object.entries(Object.groupBy(plots,q=>q[5]))){
  const h=a.map(p=>p[4]);
  counts[kind]=h.length;
  heights[kind]=[min(...h),n(median(h)),max(...h)];
}
console.log(JSON.stringify({
  roadEnds:{u:ends,v:v+10,Z:z(v+10),crossPadEndsZ:n(z(v+10-4.6)),farFloorZ:z(v)},
  station:{eye:[STATION.u,27,z(-1008)],railAtSeam:[x,10+EAST.y,z(v)],range:-1008-v,
    pitchBelowHorizontal:n(180/Math.PI*Math.atan2(17-EAST.y,-1008-v)),
    B9lowEnvelopesAcrossAxis:beam.length},
  eastBank:{bed,area:(x1-x0)*(z1-z0),counts,heights,
    envelopeUnion:n(area),percent:n(100*area/((x1-x0)*(z1-z0)))},
  through:[WEST,AXIS,EAST].map(r=>({u:r.u(v),width:r.half*2,rise:[v,WAYEND].map(a=>n(typeof r.y==='function'?r.y(a):r.y)),endZ:z(WAYEND)})),
  channel:{lastNearV:n(end),firstFarV:n(start),overlap:n(start-end),lastNearH:4.6+(Math.floor(-zNear/40)%3)*.25,farH:4.8},
  far:{rowCount:rowsFar.length,first:rowsFar.at(0),last:rowsFar.at(-1),distanceToWayEnd:v-WAYEND}
},null,2));
