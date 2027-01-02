// City T-064. Only stage on the private, completed school page.
// A signed-off plot must still occupy its surveyed address. No fallback
// to the nearest plot, new seeds, table offsets or reroll of the block.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {snapshot} from './junction-block-base.mjs';
import {repo,ready,json,read,save,views,plan} from './school-court-base.mjs';
export const home='/tmp/astra-b22/steps',file=join(home,'paths.json');
export const study=join(repo,'research/school-steps.json');
function eye(x,z,X,Z,pitch,fov=72){
 return {x,z,y:11.87,dist:0,yaw:Math.atan2(x-X,z-Z)*180/Math.PI,pitch,fov,mood:'day'};
}
export const lanes={
 schoolLane:eye(169.06,7746,169.8,7722,-8),
 schoolBend:eye(230,7588.8,270,7588,-7),
 schoolGreen:eye(111.3,7638,115.8,7609,-9)
};
for(const [k,v] of Object.entries(lanes))lanes[k+'Night']={...v,mood:'night'};

// Promote only the street wing. The original generators still make the
// ground shop, panel, gallery, cap, gables and rooftop services. Keep
// the previous batching even where a taller row crosses a size boundary.
function schoolFace(f,id,x,z,a,log){
 const step=schoolHeights[id];
 if(!step||Math.hypot(x-step.x,z-step.z)>.001||Math.abs(a-step.a)>.00001)return f;
 const {roof,delta,width,depth,kind,door}=step;
 const close=(x,y)=>Math.abs(x-y)<.002;
 const put=(mesh,u,y,v,w,h,d,mat,c,o={})=>{
   const size=Math.max(w,h,d),[X,Z]=f.at(u,v),was=[X,y,Z,w,h,d];
   let edit=false;
   if(y>=roof-.002){
     y+=delta;
   }else if(mesh==='box'){
     if(close(w,width)&&close(d,depth)&&close(y+h,roof)){
       h+=delta;
       edit=true;
     }else if(kind==='loft'&&mat==='ribbon'&&close(y+h,roof-1)&&close(d,.24)){
       h+=delta;
       edit=true;
     }else if(kind==='shutter'&&close(w,.12)&&close(d,1.8)&&close(y+h,roof+1)){
       h+=delta;
       edit=true;
     }else if(kind==='loft'&&mat==='ribs'&&close(y,10.38)&&close(h,3)&&close(d,.2)){
       // One closed leaf in place of the corrugated strip. The threshold
       // sits on the existing paving. No new public interior or lease.
       u=door; v=-depth/2-.012; y=10.18;
       w=1.08;h=2.28;d=.026;mat='plain';c=[.077,.105,.095];
       edit=true;
     }
   }
   if(edit||y!==was[1]){
     const [x1,z1]=f.at(u,v);
     (log.stepSurvey??=[]).push({mesh,id,was,now:[x1,y,z1,w,h,d],door:mat==='plain'&&d===.026,
       brick:(id===3754||id===3755)&&close(w,width)&&close(d,depth)&&mat==='plaster'});
   }
   if(edit&&o.near==null)o={...o,near:size<1.6?420:size<3.2?800:size<7?1700:''};
   return f(mesh,u,y,v,w,h,d,mat,c,o);
 };
 return Object.assign(put,f);
}
function once(code,a,b){
 assert.equal(code.split(a).length,2,a);
 return code.replace(a,b);
}
// Facade motifs are allocated against a fixed district-wide budget.
// Survey the original street fronts so a taller house cannot evict
// cornices, shades or door panels on unrelated streets.
function holdFronts(world){
 const edits=world.log.stepSurvey,changed=new Map();
 const key=(name,x,z)=>name+':'+Math.round(x*100)+':'+Math.round(z*100);
 const slots=new Map(),dims=[0,1,2,4,5,6],D=world.data;
 for(const edit of edits){
   const [x,,z]=edit.now,k=key(edit.mesh,Math.fround(x),Math.fround(z));
   if(!slots.has(k))slots.set(k,[]);
   slots.get(k).push(edit);
 }
 for(const draw of world.draws){
   if(draw.mover||draw.tenant||!['box','gable','frust','cyl'].includes(draw.mesh))continue;
   for(let j=draw.first;j<draw.first+draw.count;j++){
     const i=j*12;
     if(D[i]<30||D[i]>310||D[i+2]<7530||D[i+2]>7790)continue;
     const list=slots.get(key(draw.mesh,D[i],D[i+2]));
     if(!list)continue;
     const at=list.findIndex(t=>dims.every((k,r)=>Math.abs(t.now[r]-D[i+k])<.001));
     if(at<0)continue;
     const t=list.splice(at,1)[0];
     changed.set(i,t);
     dims.forEach((k,r)=>D[i+k]=t.was[r]);
     if(t.door)D[i+7]=129;
   }
 }
 if(changed.size!==edits.length)throw Error('School survey mismatch '+changed.size+' / '+edits.length);
 return ()=>{
   const out=world.data;
   for(const [i,t] of changed){
     dims.forEach((k,r)=>out[i+k]=t.now[r]);
     if(t.door)out[i+7]=0;
     if(t.brick){
       out[i+7]=(out[i+7]&~32767)|73;
       out.set(t.id===3754?[.32,.129,.084]:[.285,.105,.068],i+8);
     }
   }
   delete world.log.stepSurvey;
 };
}
export function design(root,lots){
 const heights={};
 for(const {id,kind,x,z,a,extension:[,,,width,depth,roof,top],door} of lots){
   assert(top>roof&&plan.plots.some(t=>t.id===id));
   heights[id]={x,z,a,kind,width,depth,roof,delta:top-roof,door:door.probe.u};
 }
 assert.equal(Object.keys(heights).length,30);
 const path=join(root,'src/chunk/dense.js');
 let code=read(path);
 code=once(code,'const f = Q.frame(x, z, a), y = Y0 + LANE + .05, c =',
                'const f = schoolFace(Q.frame(x, z, a),log.plots.length,x,z,a,log), y = Y0 + LANE + .05, c =');
 code=once(code,'const front=Q.frame(...f.at(0,(d-D)/2),a);',
                'const front=schoolFace(Q.frame(...f.at(0,(d-D)/2),a),log.plots.length-1,x,z,a,log);');
 writeFileSync(path,'const schoolHeights='+JSON.stringify(heights)+';\n'+schoolFace.toString()+'\n'+code);
}
export function stage(){
 ready();
 const {survey,lots}=json(study);
 assert.equal(lots.length,30);
 assert(existsSync(join(repo,'research/school-steps.png')));
 const before=survey.source,source=join(before,'capital');
 assert.equal(json(join(before,'walks.json')).errors.length,0);
 mkdirSync(home,{recursive:true});
 const folder=mkdtempSync(join(home,'rise-')),root=snapshot(folder,source),pages=join(folder,'pages');
 mkdirSync(pages);
 design(root,lots);
 const entry=join(root,'src/chunk/interiors.js');
 const interiors=once(read(entry),'  elevations(world,name);',
   "  const release=name==='city'&&world.log.stepSurvey?holdFronts(world):null;\n  elevations(world,name);\n  release?.();");
 writeFileSync(entry,holdFronts.toString()+'\n'+once(interiors,'...world.shotsExtra,...v};','...world.shotsExtra,...v,...'+JSON.stringify(lanes)+'};'));
 ready();
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 save(file,{root,source,folder,pages,before,views:{...views,...lanes}});
 console.log(folder);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage();
