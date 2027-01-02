// T-055. Check fixtures and daylight sight lines on submitted triangles.
// Subprocess of lantern-kit-check.mjs, with independent ROOT per build.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {repo,keys,control,world,local,base,json,save,out,ready} from './lantern-kit-base.mjs';
const [tag,mode]=process.argv.slice(2),trial=json(join(out,'paths.json'))[tag];
const {folder,root}=trial,pre=tag==='before';
assert.equal(process.env.ROOT,root);ready();
const moduleOf=name=>import(join(repo,'chunk/audit/'+name+'.mjs'));
const {load}=await moduleOf('load'),{truth}=await moduleOf('truth');
const {roundTrip}=await moduleOf('civic-routes'),{profile}=await moduleOf('view-cost');
const {cameras}=await moduleOf('audit-cameras');
const L=await load('city',8),{world:w}=L;
const views=json(join(control,'model.json')).views,extras=w.shotsExtra;
for(const [id,eye] of Object.entries(views))assert.deepEqual(extras[id],eye);
const digest=x=>createHash('sha256').update(x).digest('hex');
// Compare directly with the approved B17 rows, separate from the
// inherited B17 check against the earlier City before streets were cut.
const end=w.junction63.first;
const prefix={end,rows:digest(Buffer.from(w.data.buffer,w.data.byteOffset,48*end))};
const fixed=json(join(control,'../survey.json')),baseLights=fixed.lights;
const layout=pre?null:json(join(folder,'architecture.json'));
assert.equal(digest(JSON.stringify(w.lights.slice(0,baseLights))),fixed.preserved.lights);
assert.equal(w.lights.length,baseLights);
const original=json(join(control,'capital/src/chunk/junction63.json'));
const modified=[];
const same=new Float32Array(original.data);
for(let i=0;i<same.length;i+=12){
  if(same.slice(i,i+12).some((q,j)=>q!==w.data[end*12+i+j]))modified.push(i/12);
}
const order=(a,b)=>a-b;
assert.deepEqual(modified,(layout?.shifted??[]).slice().sort(order));
assert.equal(modified.length,pre?0:6);
const powered=new Float32Array(layout?.lights.filter(l=>l.active).flatMap(l=>l.row)??[]);
const shop=w.lampZones?.find(t=>t.lanternShop);
const switching=[];
if(!pre){
 assert.equal(powered.length,96);
 assert.deepEqual(shop.lights.slice(0,powered.length),powered);
 const bank=new Float32Array(w.lights);
 const write=(offset,data)=>bank.set(data,offset/4);
 for(const key of [...keys,'off',...keys.slice().reverse()]){
   const {x,y,z}=key==='off'?{x:400000,y:40,z:400000}:extras[key];
   w.lamps([x,y,z],write);
   const slots=[];
   for(let i=0;i<bank.length;i+=12)if(bank.slice(i,i+powered.length).length===powered.length&&
     powered.every((t,j)=>bank[i+j]===t))slots.push(i/12);
   switching.push({key,slots});
   assert.equal(slots.length,key==='off'?0:1,key);
 }
}
const all=cameras(w,'city'),park=new Set(w.parkStops.map(([id])=>id));
const buttons=Object.keys(all).filter(id=>!all[id].indoor&&!park.has(id));
const indices={};
for(const name of ['junctionStart',...keys])for(const tail of ['','-day','-night']){
  const k=name+tail;
  indices[k]=buttons.indexOf(k);
  assert(indices[k]>=0);
}
assert.equal(indices.junctionStart,5);
const ui={park:park.size,buttons:buttons.length,indices};
const selected={},costs={};
for(const key of [...Object.keys(views),...keys])for(const mood of ['day','night']){
 const name=key+'-'+mood;
 assert.deepEqual(extras[name],{...extras[key],mood});
 if(keys.includes(key))selected[name]=extras[name];
}
if(mode!=='access'){
 const stats=profile({...L,world:{...w,shots:{},shotsExtra:selected}},'city',{breakdown:({view,triangles,calls})=>costs[view]={triangles,calls}});
 const movers=digest(JSON.stringify(w.traffic.movers));
 assert.equal(movers,fixed.preserved.movers);
 assert.equal(Object.keys(costs).length,keys.length*2);
 for(const key of keys)assert.deepEqual(costs[key+'-day'],costs[key+'-night']);
 const V=truth(L,[],true);
 const eyesFree={};
 for(const name of keys){
   const {x,y,z}=extras[name],point=[x,y,z];
   const [gap,body]=V.near(point);
   const floor=L.W.floor(x,z,y,.02);
   eyesFree[name]={gap,floor,kind:body?.name,elevation:y-floor};
   assert(gap>.66&&y-floor>.8&&y-floor<2.65&&!L.W.solid(x,z,y-.1,y+.1),name+' '+JSON.stringify(eyesFree[name]));
 }
 const fixture=[];
 if(!pre)for(const {id,u,v,y,row:[x,h,z]} of layout.lights){
   const a=V.ray([x,h,z],[0,1,0],.2),b=V.ray([x,h,z],[0,-1,0],10);
   fixture.push({id,u,v,y,above:a?.t,material:a?.b.mat,below:b?.t});
   assert(a&&(a.b.mat&15)===7&&Math.abs(.054-a.t)<.001&&b&&b.t>1.95,JSON.stringify(fixture.at(-1)));
 }
 // Record identical first-hit depth and material for repeated views at
 // the working lantern, through the throat and by the rail. Sample rays
 // in the camera plane at constant depth. Include both lit and unlit meshes.
 const rays={};
 function rayGrid(id,eye,u,v,y,r,h){
   const cam=extras[eye],[X,Z]=world([u,v]);
   const start=[cam.x,cam.y,cam.z],target=[X,10+y,Z];
   const yaw=cam.yaw*Math.PI/180,pitch=cam.pitch*Math.PI/180;
   const C=Math.cos(yaw),S=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch);
   const R=[C,0,-S],U=[-S*s,c,-C*s],F=[-S*c,-s,-C*c];
   const dot=(a,b)=>a.reduce((q,t,i)=>q+t*b[i],0);
   const ty=Math.tan(cam.fov*Math.PI/360);
   const seen=[],tally={};
   for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
     const a=target.map((x,k)=>x-start[k]+(i*r*R[k]+j*h*U[k])/6);
     const depth=dot(a,F);
     if(depth<=0||Math.abs(dot(a,U))>ty*depth||Math.abs(dot(a,R))>ty*depth*16/9)continue;
     const len=Math.hypot(...a),hit=V.ray(start,a.map(t=>t/len),len+80);
     const name=hit?.b.name||'clear';
     tally[name]=(tally[name]??0)+1;
     seen.push([i,j,name,hit?.b.mat,hit?+hit.t.toFixed(4):null]);
   }
   const centreDistance=Math.hypot(...target.map((q,i)=>q-start[i]));
   rays[id]={eye,u,v,y,r,h,centreDistance,count:seen.length,tally,samples:seen};
   assert.equal(seen.length,169);
   if(id.startsWith('lantern-'))assert.equal((tally.jb_paper||0)+(tally.jb_red||0),161);
   if(id==='rail')assert.equal(tally.deck,169);
   if(id.startsWith('gate'))assert(seen.every(s=>s[2]==='box'&&Math.abs(s[4]-centreDistance)<5.3));
   console.log(id,seen.length,tally);
 }
 const pendant=base.pendants.find(t=>t.id==='festival lantern');
 for(const key of ['junction','trainWest'])rayGrid('lantern-'+key,key,pendant.u,pendant.v,(pendant.bottom+pendant.top)/2,pendant.r*.79,(pendant.top-pendant.bottom)*.39);
 rayGrid('rail','junction',174,0,7.05,2,.45);
 rayGrid('lowerOpening','junction',100,0,2.3,1.6,1.5);
 rayGrid('gate','junction',305,1,3,8.25,2.2);
 rayGrid('gate-side','railRoad',305,1,3,8.25,2.2);
 const info={eyes:selected,costs,movers,ui,prefix,modified,shots:Object.keys(extras),bufferBytes:stats.bufferBytes,fixture,rays,switching,eyesFree};
 save(join(folder,'profile.json'),info);
 if(!pre){
   const original=json(join(json(join(out,'paths.json')).before.folder,'profile.json'));
   assert.deepEqual(original.ui,ui);assert.deepEqual(original.prefix,prefix);
   const behind=[];
   for(const [key,row] of Object.entries(rays)){
     const ref=original.rays[key];
     assert.equal(row.count,169);
     for(const [i,q] of row.samples.entries()){
       const b=ref.samples[i];
       if(JSON.stringify(q)===JSON.stringify(b))continue;
       // Train looks back onto the worked street. Its eight corner
       // rays pass outside the shade and meet the changed flats behind.
       const back=row.centreDistance+Math.hypot(pendant.r,(pendant.top-pendant.bottom)/2);
       assert(key==='lantern-trainWest'&&q[2]==='box'&&b[2]==='box'&&Math.min(q[4],b[4])>back,JSON.stringify({key,b,q}));
       behind.push({old:b,now:q});
     }
   }
   save(join(folder,'background.json'),behind);
 }
 console.log(tag,costs);
}
if(!pre&&mode!=='profile'){
 const f={at:(u,v)=>world([u,v]),local:(x,z)=>local([x,z]),y:10.38};
 const paths={
   stairs:[[20.75,-4.2],[20.26,-10],[20.26,-18.49],[27.79,-18.49],[27.79,-20.95],[20.90,-20.95]],
   cycle:[[20.75,4.2],[20.42,10.1],[20.42,12.1],[20.42,15.38]],
   entry:[[20.75,4.2],[20.2,10.1],[20.2,17],[20.2,19.57]],
   paper:[[24.6,-4.79],[44,-4.4],[53,-4.4],[53,-6.65]],
   cartons:[[20.75,-4.2],[46,-4.36],[46,-36.93],[25.61,-36.93],[25.61,-35.11]],
   bikeParts:[[20.75,4.2],[75,4.2],[75,37.1],[23.79,37.1],[23.79,27.21]]
 };
 const trials={},errors=[];
 for(const [id,path] of Object.entries(paths)){
   try{trials[id]=roundTrip(L,f,path)}
   catch(e){trials[id]={error:e.message};errors.push(id)}
   console.log(id,trials[id]);
 }
 save(join(folder,'visits.json'),{paths,trials});
 assert.deepEqual(errors,[]);
 assert(Math.abs(trials.stairs.turnHeight-15.18)<.01);
}
