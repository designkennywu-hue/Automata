// Map B16 geometry to actual City ground. Preserve the real grass, walks,
// road and all original tower components. This emits a source patch manifest
// for a frozen seed-8 snapshot, never a replacement district.
import assert from 'node:assert/strict';
import {out,old,json,write} from './passage-city-stage.mjs';
import {frame} from './passage-model.mjs';
const {max,min,abs,hypot}=Math;
const survey=json(out+'/survey.json'),context=json(out+'/vicinity.json'),parts=json(old+'/changes.json');
const src=json(old+'/capital/src/chunk/campus-mass.json'),expected=survey.expected;
assert.deepEqual(survey.misses,[]);assert.deepEqual(survey.duplicates,[]);assert.deepEqual(survey.lost,[]);
assert.deepEqual(survey.routes.map(t=>t.hits.length),[6,0,9,2]);
assert.equal(survey.treeMoves.length,48);
const west=frame(1674),east=frame(1677);
const raw=t=>src.data.slice(t.k*12,t.k*12+12);
const index=new Map(context.map(t=>[t.i,t])),actual=i=>index.get(survey.ids[i]);
const modify=[],remove=[],groups=new Map(),covers=[];
const add=(f,tag,row,mesh='box',from=null)=>{
 assert(row.length===12&&row.every(Number.isFinite)&&row[4]>0&&row[5]>0&&row[6]>0,tag);
 const [u,v]=f.local(row[0],row[2]);
 const name=[f.id,mesh,Math.floor(u/24),Math.floor(v/22)].join('/');
 if(!groups.has(name))groups.set(name,[]);
 groups.get(name).push({id:f.id,tag,row,mesh,u,v,from});
};
function box(f,tag,l,r,d,D,y,H,tone){
 const [x,z]=f.at((l+r)/2,(d+D)/2);
 add(f,tag,[x,10+y,z,f.A,r-l,H-y,D-d,8197,...tone,.521]);
}
function adjust(t,row){modify.push({i:t.i,row});}
function move(t){const row=t.source.slice(),p=t.p;row[0]+=t.to[0]-p[0];row[2]+=t.to[1]-p[1];adjust(t,row);}
for(const t of survey.treeMoves)move(t);
const input=west.parts.filter(t=>t.u>=0&&t.u<west.q.length&&t.v>=-.15&&t.v<13.25);
for(const t of input){
 const source=actual(t.i);
 assert(source&&source.m===t.mesh);
 const records=parts.sites[west.id].filter(q=>q.tag==='original '+t.i);
 if(t.i===193386){
  for(const [l,r] of [[0,west.lo],[west.hi,west.q.length]]){
   const p=source.source.slice();[p[0],p[2]]=west.at((l+r)/2,t.v);p[4]=r-l;
   if(l===0)adjust(source,p);else add(west,'saved trading floor',p);
  }
 }else if(!records.length)remove.push(source.i);
 else{
   const changed=records.filter(z=>raw(z).some((v,i)=>Math.abs(v-t.source[i])>1e-6));
   if(!changed.length)continue;
   assert.equal(changed.length,records.length);
   adjust(source,raw(changed[0]));
   for(const q of changed.slice(1))add(west,q.tag,raw(q),q.mesh,q.k);
 }
}
const palette={[-2]:8201,[-3]:8393,[-6]:8197,[-10]:8197,[-11]:8196,[-12]:8192,[-14]:7};
function native(t){
 const row=raw(t);
 if(row[7]===8208){
   assert(palette[row[11]],t.tag);row[7]=palette[row[11]];row[11]=row[7]===7?.658:((t.k*31)%113+1)/114;
 }
 return row;
}
const ash=[.251,.277,.265],stone=[.45,.434,.406],slate=[.145,.17,.161],line=[.89,.518,.106];
function floor(f,l,r,d,D,top,tone,tag){
 box(f,tag,l,r,d,D,.191,top,tone);covers.push({id:f.id,l,r,d,D});
}
for(const f of [west,east]){
 const id=f.id,diner=f===west,a=f.lo,b=f.hi,m=f.mid;
 // Omit the mock-up's broad sloping aprons. The actual ground is at
 // 10.20, walk at 10.228 and kerb paving at 10.17. The parquet remains.
 const strips=[[a,a+1.89,stone],[a+1.89,a+2,line],[a+2,b,slate]];
 for(const [l,r,t] of strips){
   if(diner){
     floor(f,l,r,-4.9,3.2,.243,t,'front track');
     floor(f,l,r,3.2,8.41944,.26,t,'service passage');
     floor(f,l,r,8.41944,18.2,.243,t,'rear track');
   }else floor(f,l,r,-4.7,17.7,.24,t,'nursery walk');
 }
 if(diner){
   // Retain the existing path to the radio. Add hardstanding only
   // at the counter, and keep the existing City kerb under the lockers.
   floor(f,27.9,47,-35.206,-29.74,.245,ash,'listening terrace');
   // Carry the arcade posts and the returned rear walls to the existing lawn.
   for(const [l,r] of [[a-.65,a],[b,b+.65]])floor(f,l,r,0,.8,.21,stone,'post footing');
   for(const [l,r] of [[a-.30,a],[b,b+.30]])floor(f,l,r,8.41944,13,.21,ash,'rear support');
 }else{
   floor(f,m-1.4,m+1.4,-40.47,-4.7,.24,stone,'garden path');
   floor(f,m+1.4,m+1.52,-40.47,-4.7,.24,line,'border');
   floor(f,33.81,42.48,-51.24,-43.27,.244,stone,'potting deck');
   covers.push({id,l:b+.18,r:b+4.72,d:.8,D:12.33});
 }
 for(const t of parts.sites[id]){
   if(t.tag.startsWith('original ')||!['box','pine','leaf'].includes(t.mesh))continue;
   const row=native(t),[u,v]=f.local(row[0],row[2]);
   const foot=y=>{row[5]+=row[1]-(10+y);row[1]=10+y;};
   if(diner){
     if(['bay feet','far foot'].includes(t.tag))foot(.2);
     // Lift the collection gateway beam by 120 mm to retain the
     // high-clearance probe over the raised, real terrain.
     if(['bay upright','apron pier'].includes(t.tag))row[5]+=.12;
     if(['bay crown','bay cap','gateway lintel','edge inlay','collection marker','tray fin','bay lamp'].includes(t.tag))row[1]+=.12;
   }else{
     if(['return bin','bin','marker','seat base'].includes(t.tag))foot(.2);
   }
   add(f,t.tag,row,t.mesh,t.k);
 }
 for(const t of parts.ends[id].records){
   if(/^garden (tree|move)/.test(t.tag))continue;
   if(['pickup path','road sample','kerb edge','radio walk','west branch','diner walk','listening terrace','garden path','border','cross garden','potting deck'].includes(t.tag))continue;
   const row=native(t),[u,v]=f.local(row[0],row[2]);
   const lift=diner?(v>0?.17-.028:.245-.028):(v< -43?.244-.028:.20);
   row[1]+=lift;
   if(t.tag==='waiting roof'){
     // Hold the front gutter and set the rear edge back 200 mm.
     [row[0],row[2]]=f.at(u,v-.1);row[6]-=.20;
   }
   if(t.tag==='radio wall'){
     // Keep its display face fixed. A 230 mm return cut removes the
     // conflict with both the canopy and the brick nosing above it.
     [row[0],row[2]]=f.at(u,v+.115);row[6]-=.23;
   }
   add(f,t.tag,row,t.mesh,t.k);
 }
}
const lamps=src.lights.slice(-parts.lamps.length*12),fixtures=[];
for(const [i,t] of parts.lamps.entries()){
 const lift=t.name==='meal collection'?.12:t.name==='pickup bench'||t.name==='courier lamp'?.142:
 t.name.startsWith('tuning table')?.217:t.name==='garden threshold'?.20:t.name==='potting light'?.216:0;
 const k=i*12;lamps[k+1]+=lift;
 fixtures.push({...t,at:lamps.slice(k,k+3),index:expected.lamps+i});
}
const rows=[...groups.values()].flat(),find=tag=>rows.find(t=>t.tag===tag);
const roof=find('waiting roof'),radio=find('radio wall');
const cap=survey.canopy.reduce((p,b)=>max(p,b.tip),-Infinity),radioFace=radio.v-radio.row[6]*.5;
const kerb=min(...survey.kerb.filter(t=>t.u>=31.9&&t.u<=37.3).map(t=>t.v)),rear=roof.v+roof.row[6]*.5;
const trims={kerb,rear,roofMargin:kerb-rear,cap,radioFace,canopyMargin:radioFace-cap};
assert(trims.roofMargin>.12&&trims.canopyMargin>.05);
for(const t of rows){
 if(t.mesh!=='box'||t.row[1]>10.265)continue;
 covers.push({id:t.id,l:t.u-t.row[4]/2,r:t.u+t.row[4]/2,d:t.v-t.row[6]/2,D:t.v+t.row[6]/2});
}
// A lawn tile's geometry occupies a square in world XZ, independently of
// its random blade angle. Leave unchanged grass beneath the new pavement.
const turf=[];
for(const q of context)if(q.m==='turfBlades'){
 const [x,y,z,,size]=q.source;
 const f=x< -400?west:east,[u,v]=f.local(x,z);
 const edge=size*.5*(abs(f.U[0])+abs(f.U[1]))+.035;
 if(covers.some(t=>t.id===f.id&&t.l<u+edge&&t.r>u-edge&&t.d<v+edge&&t.D>v-edge)){
  remove.push(q.i);turf.push(q.i);
 }
}
const newDraws=[],append=[],names=[];
for(const group of groups.values()){
 const first=expected.copies+append.length/12;
 const [x,y,z]=[0,1,2].map(k=>group.reduce((sum,t)=>sum+t.row[k]+(k===1?t.row[5]*.5:0),0)/group.length);
 const r=max(...group.map(t=>hypot(x-t.row[0],y-t.row[1]-t.row[5]*.5,z-t.row[2])+hypot(...t.row.slice(4,7))*.5))+.3;
 newDraws.push({mesh:group[0].mesh,x,y,z,r,first,count:group.length});
 for(const {id,tag,row,u,v,from} of group){
  names.push({id,tag,u,v,from,k:expected.copies+append.length/12});append.push(...row);
 }
}
console.log('clearance',trims,'appends',names.length,'draws',newDraws.length,'changes',modify.length,'retired',remove.length,'turf',turf.length);
assert.equal(new Set([...modify.map(t=>t.i),...remove]).size,modify.length+remove.length);
assert.equal(lamps.length,180);
write(out+'/edits.json',{expected,remove,modify,newDraws,append,lamps});
write(out+'/changes.json',{names,trims,turf,paths:parts.paths,fixtures});
