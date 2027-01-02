// Matched static depth at the accepted eyes, then isolated close checks.
// No new poses are registered in the page.
import {join} from 'node:path';
import {ready,json,save} from './school-court-base.mjs';
import {home,base} from './ward-street-survey.mjs';
ready();
const {folder,root}=json(join(home,'private.json'));
process.env.ROOT=root;
process.argv.splice(2,100,'city',folder,'size=1120x630','range=150','seed=8');
const {world,render,paint,png,views,instance}=await import('./geometry.mjs');
const lenses={};
function aim(name,x,y,z,X,Y,Z,fov){
 const r=180/Math.PI;
 lenses[name]={x,y,z,yaw:r*Math.atan2(x-X,z-Z),pitch:r*Math.atan2(y-Y,Math.hypot(x-X,z-Z)),dist:0,fov};
}
aim('menu',233.57,11.78,7595.14,236.974,11.816,7595.24,43);
aim('hedge',110.18,11.68,7634.47,107.453,10.813,7633.39,47);
aim('leaves',164.354,11.754,7737.133,162.29,10.91,7735.08,50);
aim('droplight',113.707,13.87,7628.02,116.517,15.688,7628.31,43);
aim('shade',111.18,14.47,7625.798,108.742,15.52,7625.13,39);
for(const k of ['schoolBend','schoolLane','schoolGreen'])lenses[k]=views[k];
const counts={},labels=new Map(world.schoolLanes.parts.map(t=>[t.id,t.label]));
for(const [k,cam] of Object.entries(lenses)){
 ready();render(cam);
 const stat=counts[k]={};
 for(const i of instance){
   const text=labels.get(i);
   if(/^ward /.test(text)||/^rooms (bulb|shade)$/.test(text))stat[text]=(stat[text]??0)+1;
   else if([266844,266845,266881,265359,265361,265363,265365].includes(i))stat[i]=(stat[i]??0)+1;
 }
 const {raw}=paint();png(join(folder,k+'.png'),raw);
 console.log(k,stat);
}
save(join(folder,'screens.json'),{lenses,counts});
