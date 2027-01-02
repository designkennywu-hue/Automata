// T-076. Survey the entire scope before fitting any window. Retain
// unobstructed pane pixels and projected centres for all three eyes.
import {join} from 'node:path';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {json,ready,save} from './school-court-base.mjs';
import {gather,eyes} from './school-fronts-survey.mjs';
export const dir='/tmp/astra-b25/lived';
export const before='/tmp/astra-b24/fronts/after',source=before+'/capital';
export const {views}=json('/tmp/astra-b24/fronts/paths.json');
export const file=join(dir,'paths.json');
export const capture=async(root,suffix='survey')=>{
 ready();mkdirSync(dir,{recursive:true});
 process.env.ROOT=root;
 process.argv.splice(2,100,'city',join(dir,'images'),'size=1120x630','range=150','seed=8');
 const {world,render,instance,width}=await import('./geometry.mjs');
 const survey=gather(world),rows=Object.values(survey.rows);
 const target=rows.filter(t=>t.mesh==='box'&&t.r[7]===7&&t.r[5]>.54&&t.r[4]>.27&&t.r[6]<.33);
 const tagged=target.filter(t=>t.label),apart=rows.filter(t=>t.mesh==='box'&&t.r[5]>1&&[2,9].includes(t.r[7]&15)&&!(t.r[7]&8192));
 for(const eye of eyes){
   ready();render(views[eye]);
   const ids={};
   for(const [k,i] of instance.entries())if(i>=0){
     const b=ids[i]??={id:i,n:0,x:0,y:0};b.n++;b.x+=k%width;b.y+=Math.floor(k/width);
   }
   survey[eye]=Object.values(ids).filter(t=>t.n>=3).sort((a,b)=>b.n-a.n).map(({id,n,x,y})=>[id,n,Math.round(x/n),Math.round(y/n)]);
   const day=survey[eye].filter(([i])=>apart.some(t=>t.id===i));
   console.log(eye,'flagged visible',day.length);
 }
 survey.blank=tagged.map(t=>t.id);survey.legacy=target.filter(t=>!t.label).map(t=>t.id);
 survey.prior=world.schoolLanes.parts.map(t=>[t.id,t.label]);
 save(join(dir,suffix+'.json'),survey);
 console.log('All nearby flagged luminous panels',target.length,'T076 area lights',survey.blank.length,'labels',Array.from(new Set(tagged.map(t=>t.label))));
};
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await capture(source);
