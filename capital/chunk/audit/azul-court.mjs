// From capital run node chunk/audit/azul-court.mjs [seed].
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
import {truth} from './truth.mjs';
const seed=Number(process.argv[2]??8),scene=await load('oldtown',seed),{world:w,W}=scene;
const f=w.interiors.find(r=>r.type==='azulejo'),pot=w.interiors.find(r=>r.type==='pottery');
assert(f&&pot&&f.upperRoute&&f.flights.length===2);
const {test,finish}=access(scene,f,[pot]);
let n=0;
for(const t of w.districtTours){
  if(!t.target.startsWith('azul'))continue;
  test(t.name,t.track.map(([x,z])=>[x,z]),{from:t.track[0][2],to:t.track.at(-1)[2]});n++;
}
assert.equal(n,3);
const pad=w.infrastructure.find(q=>q.id==='oldtown-1-locker');
const door=[[pad.x,pad.z],[-79.707,6653.06]];
test('Locker to painting bay',[...door,...points(f)],{pad});
test('Locker via covered court',[...door,[-81.765,6651.453],[-81.765,6648.41],...points(f,f.freightRoute)],{pad});
test('Private door to window desk',points(f,f.upperRoute),{from:10.03,to:f.y+f.upperFloor});
test('Side passage to sink',points(f,[[-3.205,6.076],[-3.205,3],[-3.205,-2.891]]),{from:10.03});
test('Pattern table to service court',points(f,[...f.collect.slice().reverse(),[9.447,6.058],[9.447,-2.3]]),{to:10.03});
finish();
const model=truth(scene,[],true);
function sight(key,u,h,v,clear=false){
  const p=w.shotsExtra[key],[x,z]=f.at(u,v),vec=[x-p.x,h+f.y-p.y,z-p.z],d=Math.hypot(...vec);
  const hit=model.ray([p.x,p.y,p.z],vec.map(q=>q/d),d+.34);
  assert(clear ? !hit || hit.t>=d : hit && Math.abs(hit.t-d)<.06,
    key+' expected '+(clear?'clear passage':'tile panel')+' at '+d+' m, saw '+hit?.b.name+' at '+hit?.t+' m');
  console.log(key, clear?'clear':'panel', d.toFixed(3)+' m');
}
sight('azuldoor',-7.69,2.21,-4.44);
sight('azulfresco',-7.69,2.21,-4.44);
sight('azulfront',-7.755,5.02,4.803);
sight('azulthrough',-10.6,1.31,-1.56,true);
sight('azulseat',4.68,5.077,5.86,true);
let samples=0,min=Infinity,max=-Infinity;
for(let i=0;i<=170;i++)for(let j=0;j<=9;j++){
  const [x,z]=f.at(-7.72+i*.1,5.60+j*.1),y=W.floor(x,z,10.03,.06);
  min=Math.min(min,y);max=Math.max(max,y);samples++;
}
assert(min>=10.025 && max<=10.04,'Uneven paving on the route past the stairs');
console.log('lane',min,max,samples);
let lights;
// The renderer uploads a bank of four lights only when the selected room changes.
for(const [u,h,keys] of [
  [-9.624,3.207,['azulstudio','azulfresco']],
  [2.192,2.604,['azulreview']],
  [2.819,5.857,['azulseat','azuldesk','azulroom','azulbed','azulbath']],
  [-.974,2.564,['azulclimb','azulthrough']]
])for(const key of keys){
  const {x,y,z}=w.shotsExtra[key];
  w.lamps([x,y,z],(offset,values)=>{if(values.length===48)lights=values});
  assert(lights&&Math.abs(f.local(lights[0],lights[2])[0]-u)<.002 &&
    Math.abs(lights[1]-f.y-h)<.002,'Wrong light bank at '+key);
}
console.log('10 light selections passed');

