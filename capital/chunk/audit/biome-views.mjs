// Same acceptance coverage on every map. No world construction on import.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const fields=['x','y','z','dist','yaw','pitch','fov'];
const need={standing:1,seat:1,window:1,bot:2,road:2,roof:2,aerial:1,landmark:1};
const interior=['standing','seat','window','bot'];
const json=file=>JSON.parse(readFileSync(file,'utf8'));
export function freeze(angle){
 const pose=Object.fromEntries(fields.map(k=>[k,angle[k]??(k==='dist'?0:undefined)]));
 assert(fields.every(k=>Number.isFinite(pose[k]))&&pose.dist>=0&&pose.fov>0&&pose.fov<180,'Check camera');
 return pose;
}
export function inventory(set){
 assert(typeof set.rain==='boolean'&&Number.isSafeInteger(set.seed));
 const used=new Set(),places=new Set(),homes=new Set(),counts={},jobs=[];
 for(const view of set.views){
   const {id,role,pose,site,inside}=view;
   assert(/^[A-Za-z][A-Za-z0-9]*$/.test(id)&&!used.has(id),'Duplicate or invalid name '+id);
   assert(Object.hasOwn(need,role)||role==='watch','Unknown view role');
   assert(typeof site==='string'&&site.length&&typeof inside==='boolean');
   if(role!=='watch')assert.equal(inside,interior.includes(role),id);
   if(['standing','seat','window'].includes(role))homes.add(site);
   if(role==='bot')assert(view.aboveFloor>0&&view.aboveFloor<=1&&pose.dist===0,'Check robot height');
   const sig=JSON.stringify(freeze(pose));
   assert(!places.has(sig),'Duplicate physical pose '+id);
   places.add(sig);used.add(id);counts[role]=(counts[role]||0)+1;
   for(const wet of set.rain&&!inside?[false,true]:[false])for(const mood of ['day','night']){
     const name=id+'-'+mood+(wet?'-rain':'');
     jobs.push({name,id,role,inside,mood,wet,site,pose});
   }
 }
 for(const [role,n] of Object.entries(need))assert(counts[role]>=n,'Absent '+role);
 assert.equal(homes.size,1,'Use one home in all three core views');
 return jobs;
}
// Read-only check when registering cameras on a new private build. Use
// explicit time and indoor status with go(), even for a night-only preset.
export function namesFor(set,poses){
 const output={};
 for(const v of set.views)if(v.source==='world'){
   assert(poses[v.key],v.key+' missing');
   assert.deepEqual(freeze(poses[v.key]),v.pose,'Pose drift at '+v.key);
 }
 for(const v of inventory(set))if(!v.wet){
   const key='review-'+v.name;
   assert(!poses[key],'Existing name '+key);
   output[key]={...v.pose,mood:v.mood,indoor:v.inside};
 }
 return output;
}
function test(set){
 const jobs=inventory(set);
 for(const view of set.views){
   const group=jobs.filter(t=>t.id===view.id);
   assert.deepEqual(group.map(q=>[q.mood,q.wet]),set.rain&&!view.inside?
    [['day',false],['night',false],['day',true],['night',true]]:[['day',false],['night',false]]);
 }
 const original=Object.fromEntries(set.views.filter(t=>t.source==='world').map(v=>[v.key,v.pose]));
 assert.equal(Object.keys(namesFor(set,original)).length,2*set.views.length);
 for(const role of Object.keys(need))assert.throws(()=>inventory({...set,views:set.views.filter(v=>v.role!==role)}));
 for(const edit of [
   v=>{v[0].pose={...v[1].pose}},v=>{v[0].id=v[1].id},v=>{v.find(t=>t.role==='seat').site='wrong'},
   v=>{v.find(t=>t.role==='bot').aboveFloor=1.7},v=>{v.find(t=>t.role==='road').inside=true},
   v=>{v[0].pose.x=NaN}
 ]){
  const broken=structuredClone(set);edit(broken.views);assert.throws(()=>inventory(broken));
 }
 const first=Object.keys(original)[0],wrong=structuredClone(original);
 wrong[first].pitch+=1;assert.throws(()=>namesFor(set,wrong));
 delete wrong[first];assert.throws(()=>namesFor(set,wrong));
 console.log('Verified required roles, rain coverage and 17 deliberate faults.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [name,...opts]=process.argv.slice(2);
 assert(/^[a-z]+$/.test(name));
 const set=json(new URL('./views/'+name+'.json',import.meta.url));
 assert.equal(set.biome,name);
 const jobs=inventory(set);
 console.log(name,set.seed,set.views.length,'poses',jobs.length,'captures including',jobs.filter(t=>t.wet).length,'wet');
 if(opts.includes('--self-test'))test(set);
 if(opts.includes('--source')){
   const {ready}=await import('./school-court-base.mjs');ready();
   assert(process.env.ROOT&&existsSync(process.env.ROOT+'/src/chunk'));
   const {load}=await import('./load.mjs'),{cameras}=await import('./audit-cameras.mjs');
   const L=await load(name,set.seed),eyes=cameras(L.world,name),move=L.cameraCollision(L.W);
   const made=namesFor(set,eyes);
   for(const v of set.views)if(v.pose.dist===0){
     const {x,y,z}=v.pose,p=[x,y,z],q=move(p,p);
     const shift=Math.hypot(...p.map((k,i)=>k-q[i]));
     console.log(v.id,'shift mm',Math.round(1000*shift));
     assert(shift<.025,v.id+' drift');
   }
   console.log(Object.keys(made).length,'day and night names ready for a private study');
 }
}
