// Run from capital/ with node chunk/audit/district-tours.mjs [square future monument].
// Play every connection with the real inspection-camera sweep at two rates.
import {load} from './load.mjs';
import {strict as assert} from 'node:assert';
const counts={city:20,square:9,wall:10,under:8,coast:9,monument:17,oldtown:13,future:14,suburb:10,towers:13,town:9};
const requested=[...new Set(process.argv.slice(2))],rates=[24,60];
const biomes=requested.length?requested:Object.keys(counts);
for(const key of biomes)assert(Object.hasOwn(counts,key),'Unknown district tour biome '+key);
let passed=0;
for(const biome of biomes){
  const {world:w,W,cameraCollision}=await load(biome);
  const move=cameraCollision(W),links=w.districtTours;
  console.log(biome,links.length);
  let running=false,landed;
  w.tourState=(active,upper,delivery,district)=>{if(active)assert(district);running=active};
  w.onInteriorView=key=>landed=key;
  for(const [i,link] of links.entries()){
    const cam={},goal={};
    w.previewDistrict(i,cam,goal);
    assert(running);
    w.cancelVisit();assert(!running);
    for(const fps of rates){
      landed=null;
      w.previewDistrict(i,cam,goal);
      let worst=0,n=0;
      while(running&&n++<fps*(link.metres/1.5+6))w.advanceVisit(cam,goal,1/fps,(p,q)=>{
        const result=move(p,q),d=Math.hypot(...result.map((k,j)=>k-q[j]));
        worst=Math.max(d,worst);
        return result;
      });
      const [x,z,y]=link.track.at(-1),offset=Math.hypot(cam.x-x,cam.z-z,cam.y-y-1.65);
      if(landed===link.target&&!running&&worst<.06&&offset<.06)passed++;
      console.log(link.name,fps,landed,worst.toFixed(4),offset.toFixed(4));
    }
  }
  assert.equal(links.length,counts[biome],biome+' route count');
}
assert.equal(passed,biomes.reduce((total,key)=>total+counts[key]*rates.length,0));
console.log('Passed',passed);
