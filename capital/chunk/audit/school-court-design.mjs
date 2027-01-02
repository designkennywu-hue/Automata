// East parcel only. All changes live in a disposable B18 copy. No index
// swaps, random stream changes or edits to the other housing courts.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {closeEdge} from './lantern-edge.mjs';
import {A,plan,east,views,json,rim,out,extend} from './school-court-base.mjs';
import {orchard} from './school-court-orchard.mjs';

function court({box,face}){
 const ground=10.20,floor=10.228,brick='bb6243',shade='394f57',stone='e3d3b7',inside='b58054';
 const pad=(name,l,r,s,t,tone)=>box(name,l,r,s,t,ground,floor,tone,3);
 // Two independent family blocks face the grove. The 4 m wide ground
 // recesses are clear under a transfer floor. The long wing steps up at
 // its west end and the short one addresses the practice entrance.
 function family(id,u,U,v,V,j,k,Y,w,hue){
   box(id+' west',u,j,v,V,ground,14.4,shade);
   box(id+' east',k,U,v,V,ground,14.4,shade);
   box(id+' back',j,k,v,V-3,ground,14.4,inside);
   pad(id+' entrance',j,k,V-3,V,stone);
   box(id+' homes',u,U,v,V,14.4,Y-3.1,hue,9);
   box(id+' setback',u,u+w,v,V-2,Y-3.1,Y,stone,2);
 }
 family('West',-54,-23,-28,-11,-39,-35,32.8,22,'c79e7e');
 family('East',37,54,-25,-9,42,46,26.6,13,'c9beaa');
 const south=plan.plots.find(t=>t.id===3649),v=east.local(south.x,south.z)[1],y=14.41;
 box('Bistro plate',-south.b/2,south.b/2,v-6.5,v+6.5,y,y+.28,'9f8d75');
 for(const [i,p] of A.tops.filter(t=>t.host===3649).entries()){
   const [[a],[b]]=p.p.map(r=>east.local(...r)),top=10+p.h;
   box('Bistro '+i,a,b,v-6,v+6,y+.28,top-3.1,['b58975','dec6a4','7b9a96'][i],i===1?9:2);
   box('Bistro '+i+' crown',a+(i===1?6:0),b-(i===0?5:1),v-4,v+4,top-3.1,top,stone,9);
 }
 // A 29 × 15 m short-span practice hall. The arched volume is hollow,
 // open across the end to the practice court and north to the service road.
 const head=15.35,eave=16.32;
 pad('Hall floor',-19,10,-28,-13,'cf9f72');
 const wall=(id,u,U,v,V)=>box(id,u,U,v,V,floor,head,brick);
 wall('Hall west',-19,-18.5,-28,-13);
 wall('North stage',-18.5,-9,-28,-27.45);
 wall('North pier',-4,.5,-28,-27.45);
 wall('North corner',6.5,10,-28,-27.45);
 wall('South stage',-18.5,-3,-13.55,-13);
 wall('South corner',3,10,-13.55,-13);
 wall('Court return A',9.4,10,-27.45,-25.3);
 wall('Court return B',9.4,10,-15.5,-13.55);
 for(const [s,t] of [[-28,-27.45],[-13.55,-13]]){
   box('Arcade header',-19,10,s,t,head,head+.39,shade);
   box('High light',-19,10,s,t,head+.39,eave,'ffd08a',7,.57);
 }
 for(const [u,U] of [[-19,-18.5],[9.4,10]])box('Portal beam',u,U,-27.45,-13.55,head,eave,shade);
 // Broad stage and a stepped side bench, both outside the three routes.
 box('Hall stage',-18.5,-13.2,-27.45,-13.55,floor,10.84,inside);
 box('Open terrace',12,34,-28,-27,ground,10.64,'b5886f');
 box('Open terrace back',12,34,-29,-28,ground,11.04,'b5886f');
 const w=(u,v,y)=>{const [x,z]=east.at(u,v);return [x,y,z]};
 const point=(u,k,top)=>w(u,-28+15*k/16,eave+3.19*(1-((k-8)/8)**2)+(top?.49:0));
 const faceRoof=(p,n,col='497c78')=>face('courtVault'+(col[0]==='4'?'Copper':'Stone'),col,p,n);
 const up=[0,1,0];
 for(let i=0;i<16;i++){
   for(const t of [0,1])faceRoof([point(-19,i,t),point(10,i,t),point(10,i+1,t),point(-19,i+1,t)],t?up:[0,-1,0],t?'497c78':'d9b890');
   for(const u of [-19,10])faceRoof([point(u,i,0),point(u,i,1),point(u,i+1,1),point(u,i+1,0)],[Math.sign(u),0,0]);
 }
 for(const k of [0,16])faceRoof([point(-19,k,0),point(10,k,0),point(10,k,1),point(-19,k,1)],[0,0,k?1:-1]);
 pad('Practice yard',12,34,-27,-7,'b96443');
 pad('Practice gate',18.5,21.5,-7,-1.5,stone);
 pad('Portal link',10,12,-18.5,-15.5,stone);
 pad('Door link',-1.4,1.4,-13,6.5-v,stone);
 pad('West wing path',-38.5,-35.5,-11,-1.5,stone);
 pad('East wing path',42.5,45.5,-9,-1.5,stone);
}

export function design(){
 const model=json(join(rim,'src/chunk/junction63.json'));
 const original=model.data.length/12,kerb=closeEdge(model);
 const kit=extend(model);
 court(kit);
 const fields=orchard(model,kit,json(join(out,'control.json')).land);
 const parts=kit.finish();
 const sites=parts.map(({u,U,v,V})=>[u,U,v,V]);
 model.eastStudy={frame:A.frame,move:A.moved[0],sites,original};
 const roof=parts.filter(p=>p.label.startsWith('Bistro')&&!p.label.endsWith('plate'));
 assert.equal(roof.length,6);
 assert.equal(parts.find(t=>t.label==='Practice yard').U,34);
 const metrics={parts,fields,kerb,original,appended:model.data.length/12-original};
 return {model,metrics};
}

// Install after the native shops, so every tenancy is already in place.
// Replace only audited building records. Preserve all addresses, the
// original generator's building numbers and all moving instance offsets.
export function install(w,model){
 const {frame,move,sites}=model.eastStudy,[X,Z]=frame.east,a=frame.eastAngle,c=Math.cos(a),s=Math.sin(a);
 const rows=w.data,details={north:0,south:0,turf:0,tree:0},draws=[];
 function role(mesh,x,y,z){
   if(x<166||x>312||z<7610||z>7690)return;
   const u=c*(x-X)-s*(z-Z),v=s*(x-X)+c*(z-Z);
   if(mesh==='turfBlades'&&sites.some(([l,r,b,t])=>u>=l-1.1&&u<=r+1.1&&v>=b-1.1&&v<=t+1.1))return 'turf';
   if(mesh==='leaf'&&Math.hypot(x-move.from[0],z-move.from[1])<.02)return 'tree';
   if(!['box','gable','evCornice'].includes(mesh))return;
   if(Math.abs(u)<49&&v> -25&&v< -8)return 'north';
   if(Math.abs(u)<62&&v>8&&v<27&&y>=14.407)return 'south';
 }
 for(const d of w.draws){
   if(d.tenant||d.mover||!['box','gable','evCornice','leaf','turfBlades'].includes(d.mesh)){draws.push(d);continue}
   let start=d.first,end=start+d.count;
   for(let i=start;i<end;i++){
     const j=12*i,tag=role(d.mesh,rows[j],rows[j+1],rows[j+2]);
     if(!tag)continue;
     if(start<i)draws.push({...d,first:start,count:i-start});
     if(tag==='tree'){
       rows[j]=move.to[0];rows[j+1]=10.20;rows[j+2]=move.to[1];
       draws.push({...d,first:i,count:1,x:rows[j],y:rows[j+1]+rows[j+5]/2,z:rows[j+2],r:12});
     }
     details[tag]++;start=i+1;
   }
   if(start<end)draws.push(start===d.first?d:{...d,first:start,count:end-start});
 }
 if(details.north!==181||details.south!==33||details.tree!==1||!details.turf)throw Error('East site changed '+JSON.stringify(details));
 w.draws=draws;
 w.solids=w.solids.filter(q=>{
   const tag=role(q[0],q[1],q[2],q[3]);
   if(tag==='tree'){q[1]=move.to[0];q[2]=10.20;q[3]=move.to[1];return true}
   return !tag;
 });
 for(const d of model.draws)if(d.mesh==='box')for(let i=d.first;i<d.first+d.count;i++){
   if(i>=model.eastStudy.original)w.solids.push(['box',...model.data.slice(12*i,12*i+7),'plain']);
 }
 w.eastStudy=details;
}
