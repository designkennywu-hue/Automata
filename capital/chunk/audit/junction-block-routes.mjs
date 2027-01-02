// Replay all B6 waypoints on the retained City including its real rail.
import {extra as bays} from './junction-block-bays.mjs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {repo,work,json,save,base,world,local,plan,X,O,utils} from './junction-block-base.mjs';
const active=json(join(work,'paths.json'));
process.env.ROOT=active.root;
const {load}=await import(join(repo,'chunk/audit/load.mjs'));
const {roundTrip}=await import(join(repo,'chunk/audit/civic-routes.mjs'));
const {cameras}=await import(join(repo,'chunk/audit/audit-cameras.mjs'));
const L=await load('city',8),{world:w,W}=L;
const shots=cameras(w,'city'),a=Object.keys(shots).filter(k=>!shots[k].indoor&&!w.parkStops?.some(([id])=>id===k));
const cam=cameras(w,'city').junctionStart,drop=L.dropSpot({W,land:W.ground,cam,eye:[cam.x,cam.y,cam.z]});
const old=json(join(work,'survey.json'));
assert(w.junction63);
const info={junction:w.junction63,slot:a.indexOf('junctionStart'),drop,movers:w.traffic.movers.length,draws:w.draws.length,
  people:w.people,lights:w.lights.length,paths:w.traffic.tables.length,step:1/120,routes:{},more:{},errors:[]};
assert.equal(info.movers,old.vehicles);assert.equal(info.people,old.people);assert.equal(info.lights,old.lights);assert.equal(info.paths,old.trafficTables);
assert.deepEqual(info.junction.lifts,old.lanes.map(q=>q.i));
console.log('start',info);
const f={at:(u,v)=>world([u,v]),local:(x,z)=>local([x,z]),y:10.02};
const route=(key,path,table='routes')=>{
  const x=path[0][0];
  const [[u,y],[v,h]]=utils.pairs(base.profile).find(([[u],[v]])=>u<=x&&v>=x)??base.profile.slice(0,2);
  const expected=10+y+(h-y)*Math.max(0,Math.min(1,(x-u)/(v-u)));
  try{info[table][key]=roundTrip(L,f,path,expected)}
  catch(e){info[table][key]={error:e.message};info.errors.push(key+' '+e.message)}
  console.log(key,info[table][key]);
};
const extra={...bays,
  meadow:[local([X-17,plan.mouths[1].z]),local([X,plan.mouths[1].z]),local([O,plan.mouths[1].z]),...plan.routes.B8],
  footway:plan.walk,
  approachB1:[...plan.walk.slice(0,5),...plan.routes.B1.slice(0,-1)],
  approachB2:[...plan.walk.slice(0,5),...plan.routes.B2.slice(0,-1)],
  approachC1:[...plan.walk.slice(0,6),...plan.routes.C1.slice(0,-1)],
  approachC2:[...plan.walk.slice(0,6),...plan.routes.C2.slice(0,-1)]
};
const requested=process.argv.slice(2);
if(!requested.length){
  // Route through the closed workshop wall, past its genuine gate.
  // The solver must reject this without any editor-only barriers.
  const blocked=[...base.routes.gateB1,[22,-13.2]];
  try{roundTrip(L,f,blocked,10.02)}
  catch(e){info.blocked=e.message}
  assert.match(info.blocked||'',/Lost support or hit geometry|Stopped at/);
  console.log('Negative control',info.blocked);
}
for(const [table,paths] of [['routes',base.routes],['more',extra]]){
  for(const [k,p] of Object.entries(paths))if(!requested.length||requested.includes(k))route(k,p,table);
}
save(join(active.folder,requested.length?'part.json':'routes.json'),info);
console.log(Object.keys(info.routes).length,'B6 returns attempted and',Object.keys(info.more).length,'more',info.errors);
if(!requested.length)assert.equal(Object.keys(info.routes).length,44);
assert.deepEqual(info.errors,[]);
