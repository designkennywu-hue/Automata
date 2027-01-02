// B21 T-062. Relight B20 as a separate private page. Use only existing
// material families and lamp writes. No new vertex, draw or control.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {snapshot,base} from './junction-block-base.mjs';
import {east,fields,read,json,save,ready,views} from './school-court-base.mjs';

export const b20='/tmp/astra-b20/school/after-7hcpVK',home='/tmp/astra-b21/school';
export const patch='src/chunk/junction63.json',entry='src/chunk/interiors.js';
const old=join(b20,'capital');
const finish={brick:8261,limestone:8325,cast:8397,asphalt:8205,stripe:8333,skim:8393,
   structural:1,paint:8265,cloth:8195,glass:8203,wood:8192,emitter:7,window:9};
// B17 set 8208 on every surface. Reserve the original measured grain
// for the actual lumber and boards. Keep smooth normals on these meshes.
const byColour={
  wood:['timber','board'],brick:['brick','terra'],skim:['cream','lime','ochre','blue','teal','bay'],
  paint:['iron','beam','steel','shed','tealRoof','roof','orange','pine','sage','clay','amber','red','copper','oxblood'],
  glass:['glass'],cloth:['sail','linen']
};
const byMesh={
  asphalt:['road','gutter','rim'],stripe:['stripe','paint'],cast:['walk','stone','walkway','fill','kerb','ramp','gravel','dust','soil','verge'],
  paint:['iron','tealRoof'],glass:['pond','wet'],emitter:['paper','red','amber']
};
const lookup=(dict,item)=>Object.keys(dict).find(k=>dict[k].includes(item));
// The taller storeys, plus the two working halls across the tracks.
// Seed the ordinary City's window shader once per building.
const windows=new Map([[4,.217],[16,.552],[28,.727],[38,.375],[141,.179],[153,.317],[1864,.479],[1865,.859]]);
export function dress(m,parts){
 const labels=new Map(parts.map(t=>[t.i,t.label]));
 const finishes={},edits=[],wood=[],painted=[];
 const tones=Object.fromEntries(Object.entries(base.palette).map(([k,v])=>[v,k]));
 for(const d of m.draws)for(let i=d.first;i<d.first+d.count;i++){
   const p=i*12,was=m.data[p+7],wasSeed=m.data[p+11],label=labels.get(i);
   const rgb=m.data.slice(p+8,p+11);
   const colour=tones[rgb.map(c=>Math.round(Math.sqrt(c)*255).toString(16).padStart(2,'0')).join('')];
   const [r,g,b]=rgb;
   let type,seed=wasSeed;
   if(was===8208){
     if(windows.has(i)){
       assert(d.mesh==='box'&&m.data[p+5]>=3.05);
       type='window'; seed=windows.get(i);
     }else if(d.mesh.startsWith('jb_')){
       type=lookup(byMesh,d.mesh.slice(3));
       if(type==='emitter')seed=d.mesh==='jb_red'?1.86:2.36;
     }else{
       type=lookup(byColour,colour);
       if(i>=50&&i<=81)type='limestone'; // stair treads
     }
     assert(type,'Unclassified B17 finish '+[d.mesh,i,colour]);
   }else if(was===3){
     assert(label);
     type='cast'; // no built-in wet paving, rain remains a global effect
   }else if(was===0&&r>g*1.24&&g>b*1.09&&b<.20){
     assert(label);
     type=label==='Hall stage'?'wood':label.startsWith('Open terrace')?'limestone':
       label.endsWith(' back')?'structural':'brick';
     painted.push([i,label,type]);
   }else if(was===7){
     assert.equal(label,'High light');
     type='emitter';seed=1.24;
   }else continue;
   // The wrapping-facade path cuts windows at corners. These eight
   // volumes are flat boxes and need complete cells at both returns.
   const now=type==='window'?9:finish[type]|(was&16);
   if(type==='wood')wood.push(i);
   finishes[type]=(finishes[type]||0)+1;
   if(was===now&&wasSeed===seed)continue;
   edits.push({i,was,now,seed,what:label||colour||d.mesh,type});
   m.data[p+7]=now;m.data[p+11]=seed;
 }
 assert.equal(painted.length,13);
 assert.equal(finishes.window,8);
 assert.equal(wood.length,179);
 return {finishes,edits,wood,painted};
}
export function practicals(){
 const lamps=[];
 function light(id,f,u,v,y,reach,watts,rgb,soft,du,dy,dv,cut,host){
   const [x,z]=f.at(u,v),[X,Z]=f.at(u+du,v+dv),n=Math.hypot(du,dy,dv);
   const row=[x,y,z,reach,...rgb.map(t=>t*watts),soft,(X-x)/n,dy/n,(Z-z)/n,cut];
   assert(row.length===12&&row.every(Number.isFinite));
   lamps.push({id,part:f===east?'hall':'works',u,v,host,row});
 }
 // Three broad pools per side of the existing high lights. Cross-aim
 // from just inside each diffuser, reaching both soffit and stage.
 for(const side of [-1,1])for(const [id,u,p] of [['stage',-15,104],['centre',-4.5,88],['doors',6.8,98]]){
   light(id+(side<0?' north':' south'),east,u,-20.5+side*6.80,16.03,14.8,p,
     [1,.748,.482],21,0,-.16,-side,-.23,[0,0,side,.15]);
 }
 light('practice threshold',east,9.75,-20.5,15.23,14.8,96,[1,.80,.57],8,.79,-1,0,-.24,[0,1,0,.12]);
 // Recessed soffits, not points floating out in the service lane. For
 // every lamp record the actual host face for an independent ray check.
 const warm=[1,.71,.40],white=[.71,.86,1];
 for(const [name,u,v,h,r,p,k] of [
   ['costume gate A1',21,-204.45,15.18,10,54,1],
   ['arcade gate B1',22,-6.45,15.18,10,52,1],
   ['tile yard C10',50.5,58.8,15.08,10,51,1],
   ['delivery door C6',107,8.2,15.58,12,69,-1],
   ['scene loading E1',257,-17.2,16.94,13,86,1],
   ['bakery D1',30.5,156.15,14.58,9,41,-1],
   ['rail underpass',175,0,16.15,12,89,0],
   ['lantern',69.45,-1.6,16.3845,12,93,.15]
 ]){
   const hue=name==='lantern'?[1,.398,.098]:u>95?white:warm;
   light(name,fields,u,v,h-.12,r,p,hue,5,0,-1,k*.52,-.19,[0,1,0,.12]);
 }
 return lamps;
}
// Serialized into the disposable copy just before threadDusk computes
// its offsets. Keep all older updates and the four sheltered slots.
function courtLights(w,source){
 const start=w.lights.byteLength,bank=new Float32Array(source),gain=bank.slice();
 const air=w.air,lamps=w.lamps;
 const buffer=new Float32Array(w.lights.length+bank.length);
 let scale=0,last=0;
 for(let i=0;i<bank.length;i+=12)bank.fill(0,i+4,i+7);
 buffer.set(w.lights);buffer.set(bank,start/4);w.lights=buffer;
 w.courtLights={start,count:bank.length/12};
 w.air=(S,...args)=>{
   air?.(S,...args);
   scale=Math.max(0,Math.min(1,(S.windows-.10)/.84));
 };
 w.lamps=(eye,write)=>{
   lamps?.(eye,write);
   if(scale===last)return;
   last=scale;
   for(let i=0;i<bank.length;i+=12)for(let j=i+4;j<i+7;j++)bank[j]=scale*gain[j];
   write(start,bank);
 };
}
function stage(){
 ready();mkdirSync(home,{recursive:true});
 const folder=mkdtempSync(join(home,'night-')),root=snapshot(folder,old),pages=join(folder,'pages');
 mkdirSync(pages);
 const model=json(join(root,patch)),meta=dress(model,json(join(b20,'design.json')).parts);
 const lamps=practicals(),src=read(join(root,entry)),anchor="  if(name==='city')threadDusk(world);";
 assert.equal(src.split(anchor).length,2);
 const code="  if(name==='city')courtLights(world,"+JSON.stringify(lamps.flatMap(t=>t.row))+");\n";
 writeFileSync(join(root,entry),courtLights.toString()+'\n'+src.replace(anchor,code+anchor));
 save(join(root,patch),model);save(join(folder,'lights.json'),{...meta,lamps});
 ready();
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],
     {cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 save(join(home,'paths.json'),{root,folder,pages,views,source:old});
 console.log(folder,lamps.length,meta.finishes);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage();
