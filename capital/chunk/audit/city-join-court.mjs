// T-065, joined City 8. Run the independent walk recorder first:
// node --import ./chunk/audit/passage-dom.mjs chunk/audit/school-court-check.mjs joined
// node chunk/audit/city-join-court.mjs [district-folder]
// Reads those 114 walks. Replays the six shop routes and both lamp systems.
// Reads only. All counters and exceptions go to the console.
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {file,model,school,corner} from './city-join-stage.mjs';
import {east,fields,json,ready} from './school-court-base.mjs';
import {world,local} from './junction-block-base.mjs';
import {cameras} from './audit-cameras.mjs';
import {truth} from './truth.mjs';
const folder=resolve(process.argv[2]??json(file).folder),root=join(folder,'capital');
const read=k=>readFileSync(join(root,k),'utf8');
const A=k=>json(join(school,'..',k+'.json')),B=k=>json(join(corner,'..',k+'.json'));
const ref=A('light-proof'),lantern=B('profile'),shops=B('architecture');
const frozen=json(join(corner,model)),plan=json(join(root,model));
const {paths,trials}=B('visits'),{lamps}=A('lights');
const passage=json(join(root,'src/chunk/passage-city.json'));
const passageViews=json('/tmp/astra-b21/diner/qa/after/views.json');
const {abs,min,max,sin,cos,hypot,PI,fround}=Math;
const arr=x=>new Float32Array(x),near=(a,b)=>abs(a-b)<.00001;
const xyz=c=>[c.x,c.y,c.z];
function eye(c){
 const a=c.yaw*PI/180,b=c.pitch*PI/180,r=c.dist||0;
 return [c.x+r*cos(b)*sin(a),c.y+r*sin(b),c.z+r*cos(b)*cos(a)];
}
ready();
process.env.ROOT=root;
await import('./passage-dom.mjs');
const {load}=await import('./load.mjs');
const {roundTrip}=await import('./civic-routes.mjs');
const L=await load('city',8),{world:w,W}=L,all=cameras(w,'city');
const result={folder,launch:{},views:{},visits:{},rays:{}};
const build=read('chunk/build.mjs'),ui=read('chunk/ui.js');
assert(build.includes('world.air?.(S, T, lens().eye, km)'));
assert(build.includes('world.lamps?.(cam.eye, (at, d) => dev.queue.writeBuffer(lights, at, d))'));
assert(read('chunk/rooms.mjs').includes('if(SHOTS[k].indoor) continue;'));
assert(ui.includes('of c.world.parkStops)')&&ui.includes('?.remove()'));
assert(w.interiors.length>0);
const park=new Set(w.parkStops.map(t=>t[0]));
assert.equal(park.size,27);
const buttons=Object.keys(all).filter(id=>!all[id].indoor&&!park.has(id));
for(const named of [ref.test.lenses,frozen.views,passageViews]){
 for(const [k,v] of Object.entries(named)){
   assert.deepEqual(w.shotsExtra[k],v,'Changed pose '+k);
   assert.deepEqual(all[k],{...v,dist:v.dist??0,fov:v.fov??34});
   result.views[k]=buttons.indexOf(k);assert(result.views[k]>=0,k);
 }
}
for(const [key,slot] of Object.entries({courtStart:5,junctionStart:6,'passageRun-day':122})){
 const c=all[key],p=eye(c),drop=L.dropSpot({W,land:W.ground,cam:c,eye:p});
 assert.equal(result.views[key],slot);assert.deepEqual(drop.p,p);
 assert(!W.solid(p[0],p[2],p[1]-.25,p[1]+.2));result.launch[key]={slot,p};
}
assert.equal(w.draws.filter(d=>d.mesh.startsWith('drone-')).length,694);
console.log('Launch slots',result.launch,'poses',Object.keys(result.views).length);

const paired=process.argv.includes('--union');
const approved=paired?json(join((await import('./city-union-survey.mjs')).src.lanes,'walks.json')):A('walks'),walks=json(join(folder,'walks.json'));
assert.equal(walks.draws,w.draws.length,'Regenerate joined walks for this candidate');
assert.deepEqual(walks.edge,w.junction63);
assert.deepEqual(walks.edge.lifts,A('walks').edge.lifts);
assert.deepEqual(walks.edge.clip,A('walks').edge.clip);
assert(w.junction63.added>=5430);
for(const [key,v] of Object.entries(approved))if(key!=='draws'&&key!=='edge')assert.deepEqual(walks[key],v,key);
result.walks=Object.fromEntries(['doors','gates','approach','new','rim'].map(k=>[k,Object.keys(walks[k]).length]));
assert.deepEqual(Object.values(result.walks),[36,14,2,10,52]);
assert.deepEqual(walks.errors,[]);
const f={at:(u,v)=>world([u,v]),local:(x,z)=>local([x,z]),y:10.38};
for(const [key,path] of Object.entries(paths)){
 ready();const trip=roundTrip(L,f,path);assert.deepEqual(trip,trials[key],key);
 result.visits[key]=trip;
}
assert.equal(Object.keys(result.visits).length,6);
assert(near(result.visits.stairs.turnHeight,15.18));
console.log('Matched walks',result.walks,'plus',Object.keys(paths));
ready();
const T=truth(L,[],true);
for(const [key,old] of Object.entries(lantern.eyesFree)){
 const c=all[key],[gap,b]=T.near(eye(c)),floor=W.floor(c.x,c.z,c.y,.02);
 assert.deepEqual({gap,kind:b?.name,floor,elevation:c.y-floor},old,key);
 assert(!W.solid(c.x,c.z,c.y-.1,c.y+.1),key);
}
const changedHosts=[];
for(const [i,{id,row,part,host}] of lamps.entries()){
 const frame=part==='hall'?east:fields,[u,h,v]=host,[x,z]=frame.at(u,v),[a,b]=frame.at(0,0);
 const p=row.slice(0,3).map(fround),head=T.ray(p,[x-a,h,z-b],.24),floor=T.ray(p,[0,-1,0],10);
 const old=ref.hosts[i];
 assert.equal(id,old.id);assert.equal(head?.b.name,old.mesh);
 assert(near(head?.t,old.offset)&&near(floor?.t,old.below),id+' changed mount or clearance');
 if(head.b.mat!==old.f)changedHosts.push([id,old.f,head.b.mat]);
}
assert.deepEqual(changedHosts,[['arcade gate B1',8277,8393],['lantern',8281,8208]]);
for(const [i,{id,row}] of shops.lights.entries()){
 const p=row.slice(0,3),head=T.ray(p,[0,1,0],.2),floor=T.ray(p,[0,-1,0],10);
 const old=lantern.fixture[i];
 assert(head&&head.b.mat===old.material&&(head.b.mat&15)===7&&near(head.t,old.above),id);
 assert(floor&&floor.t>1.95&&near(floor.t,old.below),id);
}
assert.deepEqual([lamps.length,shops.lights.length],[15,19]);
result.fixtures={school:lamps.length,shop:shops.lights.length,changedHosts};
// Replay the B20 grids. A new finish on the same face is a separate
// question from blocking sight lines or moving the face.
for(const [id,g] of Object.entries(lantern.rays)){
 const c=all[g.eye],a=c.yaw*PI/180,b=c.pitch*PI/180,[x,z]=world([g.u,g.v]);
 const R=[cos(a),0,-sin(a)],U=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)];
 const p=eye(c),goal=[x,10+g.y,z],matches={depth:0,tags:{}};
 for(const [i,j,mesh,mat,t] of g.samples){
   const vec=goal.map((x,k)=>x-p[k]+(g.r*i*R[k]+g.h*j*U[k])/6),length=hypot(...vec);
   const hit=T.ray(p,vec.map(q=>q/length),length+80);
   assert.equal(hit?.b.name??'clear',mesh,id+' '+i+','+j);
   assert.equal(hit?+hit.t.toFixed(4):null,t,id+' '+i+','+j);
   matches.depth++;
   if(hit&&hit.b.mat!==mat){const tag=mat+' to '+hit.b.mat;matches.tags[tag]=(matches.tags[tag]||0)+1}
 }
 assert.equal(matches.depth,169);
 result.rays[id]=matches;
}
console.log('Sight',result.rays);
for(const [id,r] of Object.entries(result.rays))assert.deepEqual(r.tags,id.startsWith('gate')?{'8208 to 8409':156,'8208 to 8281':13}:{},id);
// Reproduce the light upload. w.lights is the initial state. Subsequent
// frames update a persistent buffer by BYTE offset, not w.lights itself.
const zone=w.lampZones.filter(q=>q.lanternShop);
assert.equal(zone.length,1);
const shop=zone[0],dusk=w.threadLane.street.dusk;
assert.deepEqual(frozen.shopZone,plan.shopZone);
assert.deepEqual(xyz(shop),xyz(frozen.shopZone));
const powered=arr(shops.lights.filter(l=>l.active).flatMap(l=>l.row));
assert.equal(powered.length,8*12);
assert.deepEqual(powered,arr(frozen.shopZone.lights));
assert.deepEqual(shop.lights.slice(0,powered.length),powered);
const start=dusk.base/48-powered.length/12,street=dusk.base/48,
 passageFirst=w.passageTrial.firstLamp,courtFirst=w.courtLights.start/48,
 end=courtFirst+w.courtLights.count;
assert.deepEqual([start,street,passageFirst,courtFirst,end],[13,21,33,53,68]);
assert.equal(street+dusk.count,passageFirst);
const original=arr(w.lights),bank=original.slice(),staticPassage=arr(passage.lamps);
assert.equal(staticPassage.length,12*(courtFirst-passageFirst));
assert.deepEqual(bank.slice(passageFirst*12,courtFirst*12),staticPassage);
assert(bank.length>=end*12&&bank.length%12===0);
const fullCourt=arr(lamps.flatMap(l=>l.row));
function scaled(source,gain){
 const out=arr(source);
 for(let i=0;i<source.length;i+=12)for(let j=i+4;j<=i+6;j++)out[j]=source[j]*gain;
 return out;
}
const take=(p,q)=>bank.slice(12*p,12*q);
const dark=take(start,passageFirst);
assert.deepEqual(take(courtFirst,end),scaled(fullCourt,0));
for(let i=0;i<dark.length;i+=12)assert.deepEqual([...dark.slice(i,i+12)],[0,-900,0,1,0,0,0,1,0,-1,0,-2]);
const rooms=[...w.interiors,...w.lampZones],roomRef=new Map(rooms.map(r=>[r,r.lights.slice(0,12*(street-start))]));
assert(rooms.every(r=>r.lights.length===dark.length&&!r.jobLamps));
const pick=p=>{
 let dist=82,target=null;
 for(const r of rooms){
   const [u,v]=r.volume?r.local(p[0],p[2]):[p[0]-r.x,p[2]-r.z];
   const gap=hypot(u,v-(r.volume?.center??0),p[1]-(r.y+(r.volume?2:0)));
   if(gap<dist){dist=gap;target=r}
 }
 return target;
};
const thread=w.interiors.find(t=>t.property.id===w.threadLane.shop);
assert(thread);
const [tx,tz]=thread.at(0,thread.volume?.center??0),seat=[tx,thread.y+2,tz];
assert.equal(pick(seat),thread);
const outside=[400000,40,400000];
const countMatches=(x,y,z)=>{
 let count=0;
 for(let i=0;i<bank.length;i+=12)if(x===bank[i]&&y===bank[i+1]&&z===bank[i+2])count++;
 return count;
};
const clamp=t=>max(0,min(1,t));
const moods={day:[1.75,.06],night:[.55,1.25],baseNight:[.55,1],dawn:[1.45,.5]};
const states=[],totals={};
let current=null,previousFade,previousGain=0,previousDay=0;
function step(name,mood,expected){
 const p=name==='away'?outside:name==='thread'?seat:eye(all[name]);
 const [sky,windows]=moods[mood],who=pick(p);
 const next=who===shop?'shop':who===thread?'thread':who?'another':'none';
 if(expected==='outside')assert(who!==shop,name);
 else assert.equal(next,expected,name);
 const change=who!==current,writes=[],fade=clamp((1.75-sky)/1.2),day=clamp((sky-.55)/1.2),gain=clamp((windows-.10)/.84);
 w.air({sky,windows},{},p,.2);
 w.lamps(p,(at,data)=>{
   assert(at%48===0&&data instanceof Float32Array&&data.length%12===0);
   assert(at>=0&&at+data.byteLength<=bank.byteLength);
   const begin=at/48,size=data.length/12,key=begin+'+'+size;
   if(begin<end){
     assert(['11+2','13+20','21+12','53+15'].includes(key),key);
     writes.push(key);
   }
   totals[key]=(totals[key]||0)+1;
   assert(data.every(Number.isFinite));
   bank.set(data,at/4);
 });
 const desired=[];
 if(previousDay!==day)desired.push('11+2');
 if(previousFade!==fade)desired.push('21+12');
 if(change)desired.push('13+20');
 if(previousGain!==gain)desired.push('53+15');
 assert.deepEqual(writes,desired,name+' upload order');
 assert.deepEqual(take(0,11),original.slice(0,132));
 const pair=original.slice(132,156);
 for(const [j,power] of [67,52].entries())pair.set([power*day*.912,power*day*.966,power*day],j*12+4);
 assert.deepEqual(take(11,13),pair);
 assert.deepEqual(take(start,street),who?roomRef.get(who):dark.slice(0,powered.length));
 const full=scaled(w.threadLane.street.practicals,fade),faded=full.slice(0,12*dusk.count);
 if(paired){
   const extra=w.linenDusk;
   assert.equal(full.length,12*(dusk.count+extra.count));
   assert.deepEqual(take(extra.first,extra.first+extra.count),full.slice(faded.length));
 }else assert.deepEqual(faded,full);
 if(who)assert.deepEqual(take(street,passageFirst),faded);
 // With no active room the nearest-room allocator clears its entire
 // bank on exit. Later sky changes may repopulate only the dusk tail.
 if(!who&&change)assert.deepEqual(take(start,passageFirst),dark);
 if(!who&&!change&&previousFade!==fade)assert.deepEqual(take(street,passageFirst),faded);
 assert.deepEqual(take(passageFirst,courtFirst),staticPassage);
 assert.deepEqual(take(courtFirst,end),scaled(fullCourt,gain));
 for(let n=0;n<fullCourt.length;n+=12)assert.equal(countMatches(...fullCourt.subarray(n,n+3)),1,name);
 for(let n=0;n<powered.length;n+=12)assert.equal(countMatches(...powered.subarray(n,n+3)),who===shop?1:0,name);
 states.push({name,mood,room:next,courtGain:gain,writes});
 current=who;previousGain=gain;previousDay=day;previousFade=fade;
}
const shopsAt=['junction','junctionTurn','cycleRepair','paperArcade','lanternLanding','junctionStart'];
for(const [i,k] of shopsAt.entries()){
 step(k+'-day','day','shop');
 step(k+'-night','night','shop');
 step(k+'-night','night','shop');
 step(['schoolairNight','schoolRoadNight','schoolYardNight','courtStart','drumCourt-night','dinerLane-night'][i],i===3?'day':'night','outside');
 step(k,'dawn','shop');
 step('thread','night','thread');
 step('thread','day','thread');
 step(k,'baseNight','shop');
 step('away','baseNight','none');
}
for(const k of ['schoolRoad','schoolYard','schoolair']){
 step(k,'day','outside');step(k+'Night','night','outside');
}
assert.deepEqual(w.lights,original,'Source initializer mutated');
result.lightTest={lamps:bank.length/12,totals,states};
console.log('PASS',states.length,'settings, writes',totals);
console.log(JSON.stringify(result));
