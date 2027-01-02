// T-076 · existing B23 district. Survey the actual visible objects and
// support rows before generating any detail. No page or live browser.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {ready,json,save} from './school-court-base.mjs';
export const home='/tmp/astra-b24/fronts',base='/tmp/astra-b23/lanes/arcade-ZIbaKJ',
  source=base+'/capital',eyes=['schoolLane','schoolBend','schoolGreen'];
export const {views}=json('/tmp/astra-b23/lanes/paths.json');
export function gather(w){
 const D=w.data,rows={},lanes=w.schoolLanes;
 const parts=new Map(lanes.parts.map(part=>[part.id,part.label]));
 for(const d of w.draws)if(!d.mover&&d.live===undefined){
   for(let i=d.first;i<d.first+d.count;i++){
    const k=12*i,x=D[k],z=D[k+2];
    if(x>35&&x<350&&z>7500&&z<7815||i>=lanes.first&&i<lanes.first+lanes.parts.length){
     rows[i]={mesh:d.mesh,id:i,r:Array.from(D.subarray(k,k+12)),label:parts.get(i)};
    }
   }
 }
 const retail=w.retail.filter(t=>t.x>35&&t.x<350&&t.z>7500&&t.z<7815);
 return {rows,retail,first:lanes.first,lamps:lanes.lamp};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 ready();process.env.ROOT=source;
 process.argv.splice(2,100,'city',home,'size=960x540','range=170','seed=8');
 const {world,render,instance,width,height}=await import('./geometry.mjs');
 const survey=gather(world);
 for(const key of eyes){
   ready();const counts={};
   render(views[key]);
   for(let i=0;i<instance.length;i++){
     const id=instance[i];if(id<0)continue;
     const q=counts[id]??={n:0,x:0,y:0};
     q.n++;q.x+=i%width;q.y+=Math.floor(i/width);
   }
   const ordered=Object.entries(counts).sort(([,a],[,b])=>b.n-a.n);
   const samples=ordered.filter(([,v])=>v.n>=4).map(([id,t])=>[Number(id),t.n,Math.round(t.x/t.n),Math.round(t.y/t.n)]);
   survey[key]=samples;
   console.log(key,views[key].x,views[key].z,samples.length,'samples');
 }
 save(join(home,'survey.json'),survey);
}
