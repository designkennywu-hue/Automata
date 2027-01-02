// Two fixed CPU frames. Recover contributing IDs and true eye distances
// for the dark samples at the kerb. The renderer itself is unmodified.
import {work,json,save,repo} from './junction-block-base.mjs';
import {join,resolve} from 'node:path';
const dir=process.argv[2]?resolve(process.argv[2]):json(join(work,'paths.json')).folder;
if(!dir.startsWith(work+'/after-'))throw Error('Expected a private candidate');
process.env.ROOT=join(dir,'capital');
process.argv=[process.execPath,'raster','city',dir,'seed=8','range=1700','size=960x540','bakeryCourt','vergePlot'];
const {world:w,views,render,paint,instance,depth,width}=await import(join(repo,'chunk/audit/geometry.mjs'));
const data={};
for(const [key,x,y] of [['bakeryCourt',835,370],['vergePlot',83,340]]){
  const contributions=[];
  const spot=i=>Math.abs(i%width-x)<40&&Math.abs(Math.floor(i/width)-y)<11;
  render(views[key],(i,id,q)=>{if(spot(i))(contributions[i]??=[]).push([id,1/q])});
  const raw=paint().raw;
  const stats={};
  for(const [idx,list] of Object.entries(contributions)){
    const i=+idx,id=instance[i],s=stats[id]??={n:0,mesh:w.draws.find(d=>d.first<=id&&id<d.first+d.count)?.mesh,
      tint:[...w.data.slice(id*12+7,id*12+12)],dark:0,min:255,count:0};
    s.n++;
    const j=1+3*i+Math.floor(i/width),rgb=[...raw.slice(j,j+3)];
    if(Math.max(...rgb)<62)s.dark++;
    if(Math.max(...rgb)<s.min)Object.assign(s,{min:Math.max(...rgb),darkest:[i%width,Math.floor(i/width)],rgb,z:1/depth[i],list});
    if(list.some(([k,z])=>k!==id&&Math.abs(z-1/depth[i])<.003))s.count++;
  }
  data[key]=stats;
  console.log(key,JSON.stringify(stats).slice(0,1300));
}
save(join(dir,'pixels.json'),data);
