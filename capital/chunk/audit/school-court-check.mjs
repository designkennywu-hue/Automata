// City 8, T-062. Never install a path into the game. Read staged worlds
// separately so old/new geometry, resets and indexed collisions stay apart.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {out,json,save,views,plan,A,east,fields,ready} from './school-court-base.mjs';
import {base,plan as verge,world,local,X,O,utils} from './junction-block-base.mjs';
import {extra as bays} from './junction-block-bays.mjs';
import {cameras} from './audit-cameras.mjs';
const tag=process.argv[2],night=tag==='night',schoolControl=tag==='quarter-control',quarter=tag==='quarter'||schoolControl,ward=tag==='ward'||quarter,union=tag==='union'||ward,lived=tag==='lived',fronts=tag==='fronts'||lived,
 lanes=tag==='lanes'||union||fronts,steps=tag==='steps'||lanes,theatre=tag==='theatre',joined=tag==='joined'||theatre||union,after=tag==='after'||night||steps||joined;
assert(after||tag==='before');ready();
const paths=schoolControl?'/tmp/astra-b27/current/school.json':quarter?'/tmp/astra-b27/current/paths.json':ward?'/tmp/astra-b26/ward/paths.json':union?(await import('./city-union-survey.mjs')).file:lived?'/tmp/astra-b25/lived/paths.json':fronts?'/tmp/astra-b24/fronts/paths.json':
 lanes?(await import('./school-lanes-stage.mjs')).file:theatre?(await import('./city-join-theatre.mjs')).testFile:
 joined?(await import('./city-join-stage.mjs')).file:steps?(await import('./school-steps-stage.mjs')).file:
 night?join((await import('./school-court-night.mjs')).home,'paths.json'):join(out,tag+'.json');
const {root,folder}=json(paths),ref=json(join(out,'control.json'));
process.env.ROOT=root;
const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
const L=await load('city',8),{world:w,W}=L;
const shots=cameras(w,'city'),buttons=Object.keys(shots).filter(k=>!shots[k].indoor&&!w.parkStops?.some(([id])=>id===k));
const cam=shots.courtStart,drop=L.dropSpot({W,land:W.ground,cam,eye:[cam.x,cam.y,cam.z]});
for(const [k,v] of Object.entries(views))assert.deepEqual(shots[k],v);
const retail=w.retail.filter(t=>plan.protectedSites.some(s=>s.id===t.id)),gates=w.T.P[32].publicPark.gates;
const ledger=retail.map(r=>[r.id,r.x,r.z,r.width,r.depth,r.use]);
assert.deepEqual(ledger,ref.ledger);assert.equal(ledger.length,36);
assert.deepEqual(gates,ref.gates);assert.equal(gates.length,14);
const activity={count:w.traffic.movers.length,paths:w.traffic.tables.length,people:w.people};
for(const k in activity)assert.equal(activity[k],ref[k]);
const info={slot:buttons.indexOf('courtStart'),drop,activity,draws:w.draws.length,
  step:1/120,straight:{},doors:{},gates:{},approach:{},new:{},rim:{},floors:{},errors:[],changes:w.eastStudy,edge:w.junction63};
assert.equal(info.slot,5);assert.deepEqual(drop.p,[cam.x,cam.y,cam.z]);
if(after)assert.deepEqual(w.junction63.lifts,[94,96]);
const ground={at:(x,z)=>[x,z],local:(x,z)=>[x,z]};
function test(table,key,frame,path,y){
  ready();
  let row;
  try {row=roundTrip(L,frame,path,y)}
  catch(e){row={error:e.message};info.errors.push([table,key,e.message])}
  info[table][key]=row;
}
for(const key of ['courtStart','schoolRoad','schoolYard']){
 const {x,y,z}=shots[key],h=W.floor(x,z,y-.7,.01);
 assert(y-h>1.51&&y-h<1.9,key);
 assert(!W.solid(x,z,h+.2,y),key);
 info.floors[key]=h;
}
// Use actual shop floor box orientation. Every recorded entrance is 0.6 m
// in front of the opening. Probe across it, not just the address coordinate.
const slabs=[];
for(const d of w.draws)if(d.mesh==='box')for(let k=d.first;k<d.first+d.count;k++){
 const [x,y,z,a,b,h,l]=w.data.subarray(12*k,12*k+7);
 if(x<13||x>316||z<7550||z>7800||Math.abs(h-.09)>.001||b<1)continue;
 slabs.push({x,y,z,a,b,h,l});
}
// Three approaches bend around unchanged obstacles. Same paths on both
// builds, chosen on the baseline. Positive offset is along floor local +U.
const bends={'bay-2267-76134':1.5,'bay-2646-77468':3.5,'bay-1466-77762':-1.5};
for(const r of retail){
 const candidates=slabs.filter(t=>Math.abs(t.b-r.width)<.005&&t.l>=r.depth-.1).map(t=>{
   const s=Math.sin(t.a),c=Math.cos(t.a),dx=t.x-r.x,dz=t.z-r.z,
     u=c*dx-s*dz,v=s*dx+c*dz;
   return {s,c,u,v,slab:t,err:Math.abs(Math.abs(v)-(.6+r.depth*.5))+.4*Math.abs(Math.abs(u)-(t.b*.5-1.27))};
 }).sort((a,b)=>a.err-b.err);
 const q=candidates[0];
 if(!q||q.err>3){info.errors.push(['door-frame',r.id,q?.err]); continue}
 assert(q.v>0&&q.err<.53,r.id);
 const at=(d,u=0)=>[r.x+d*q.s+u*q.c,r.z+d*q.c-u*q.s];
 // Preserve the initial, short, orthogonal test as a separate diagnostic.
 try{info.straight[r.id]=roundTrip(L,ground,[at(-.55),at(.15),at(1.45)],r.y)}
 catch(e){info.straight[r.id]={error:e.message}}
 const bend=bends[r.id]||0,route=[at(-3,bend),...(bend?[at(.3,bend)]:[]),at(.4),at(1.45)];
 const [x,z]=route[0];
 assert(!W.solid(x,z,10.4,11.2),r.id);
 test('doors',r.id,ground,route,r.y);
 const result=info.doors[r.id];
 if(!result.error){
   const [X,Z]=result.turnPoint;
   result.inside=(X-r.x)*q.s+(Z-r.z)*q.c-.6;
   assert(result.inside>.45,r.id);
 }
 Object.assign(result,{frame:q,route,bend});
}
const stops=Object.entries(info.straight).filter(([,r])=>r.error).map(([k])=>k).sort();
// The current, smaller Prowl also makes the two previously blocked short approaches.
assert.deepEqual(stops,quarter?[]:['bay-2267-76134','bay-2646-77468']);
console.log('Control short stops',stops);
const retained=ref.local.filter(t=>t.v>8&&t.v<27&&Math.abs(t.u)<61&&t.r[1]<14.407&&!['turfBlades','leaf','pine'].includes(t.m));
const address=new Map(retained.map(t=>[t.i,t]));
// In the joined version the native park, street clipping and fleet sizes
// differ. Require exactly the same mesh and twelve floats, including the
// seed, but resolve the location of these retained parts from their data.
const packed=(m,r)=>m+'|'+r.join('|');
const search=new Map();
if(joined)for(const t of retained){
 const k=packed(t.m,t.r);
 if(!search.has(k))search.set(k,[]);
 search.get(k).push(t.i);
}
for(const d of w.draws)if(!d.mover)for(let i=d.first;i<d.first+d.count;i++){
 const j=joined?search.get(packed(d.mesh,w.data.subarray(12*i,12*i+12)))?.pop():i;
 const r=address.get(j); if(!r)continue;
 assert.equal(d.mesh,r.m);
 assert.deepEqual([...w.data.subarray(12*i,12*i+12)],r.r);
 address.delete(j);
}
assert(!address.size);
info.bistroRecords=retained.length;
for(const [i,[x,z]] of gates.entries()){
 const p=plan.park.lot;
 const [a,b]=p.map((a,j)=>[a,p[(j+1)%p.length]]).find(([[s,t],[S,T]])=>Math.abs((S-s)*(z-t)-(T-t)*(x-s))<.001);
 const r=Math.hypot(...a.map((v,k)=>v-b[k]));
 const at=d=>[x-d*(b[1]-a[1])/r,z+d*(b[0]-a[0])/r];
 test('gates',i,ground,[at(-1.75),[x,z],at(1.75)],10.2);
}
const byDoor=[[20,0],[0,0],[-65,0]].map(t=>east.at(...t));
test('approach','zebra',ground,[...byDoor,A.links[11].line[0],...A.links[9].line.toReversed()],10.228);
test('approach','grove',east,[[-65,0],[0,0],[65,0]],10.228);
if(after){
 const cases={
   throughHall:[[0,0],[0,-17],[12,-17],[20,-17],[20,-7],[20,0]],
   stage:[[20,0],[20,-17],[4,-17],[-10,-21],[-12,-21]],
   service:[[-6.5,-34],[-6.5,-20],[0,-20],[0,0]],
   road:[[3.5,-34],[3.5,-17],[20,-17],[20,0]],
   westWing:[[-37,0],[-37,-13]],
   eastWing:[[44,0],[44,-11]],
   bistro:[[0,-17],[0,0],[0,9.5]],
 };
 for(const [k,p] of Object.entries(cases))test('new',k,east,p,10.2);
 const orchards={willow:[[284,-103],[284,-253],[272,-253]],sapling:[[284,-103],[284,-253],[297,-253]],nursery:[[284,-103],[284,-335]]};
 for(const [k,p] of Object.entries(orchards))test('new',k,fields,p,10.28);
 try{roundTrip(L,east,[[-32,0],[-32,-18]],10.228)}
 catch(e){info.blocked=e.message}
 assert.match(info.blocked||'',/Lost support or hit geometry|Stopped at/);
 // Original B17 return set on the unmodified waypoints.
 const rim={at:(u,v)=>world([u,v]),local:(x,z)=>local([x,z])};
 const extra={...bays,
   meadow:[local([X-17,verge.mouths[1].z]),local([X,verge.mouths[1].z]),local([O,verge.mouths[1].z]),...verge.routes.B8],
   footway:verge.walk};
 for(const k of ['B1','B2','C1','C2'])extra['approach'+k]=[...verge.walk.slice(0,k[0]==='B'?5:6),...verge.routes[k].slice(0,-1)];
 const all={...base.routes,...extra};assert.equal(Object.keys(all).length,52);
 for(const [k,p] of Object.entries(all)){
   const x=p[0][0],[[u,y],[v,h]]=utils.pairs(base.profile).find(([[a],[b]])=>a<=x&&b>=x)??base.profile.slice(0,2);
   test('rim',k,rim,p,10+y+(h-y)*Math.max(0,Math.min(1,(x-u)/(v-u))));
 }
}
save(join(folder,'walks.json'),info);
console.log(folder,info.activity,info.changes,info.slot,info.floors,info.blocked);
for(const key of ['doors','gates','approach','new','rim'])console.log(key,Object.keys(info[key]).length);
console.log(info.errors);
if(info.errors.length)process.exitCode=1;
