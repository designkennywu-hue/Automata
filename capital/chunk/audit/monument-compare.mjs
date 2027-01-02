// Node diagnostic. Select each actual camera's original and revised park meshes
// via the static cost replay. Render other objects identically at full detail.
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dir=process.argv[2]||'/tmp/astra-b5/park';
const selected=['fountain','poster','pondfront','parkroof','above','clearing'];
const L=await load('monument',8);
process.argv.splice(2,Infinity,'monument',dir,'size=1920x1080','range=4600','seed=8',...selected);
const {views,world,render,paint,png,instance}=await import('./geometry.mjs');
assert.equal(world.copies,L.world.copies);
const all=world.draws,ids=new Set();
const other=all.filter(d=>{
  if(!/^monpark(?:slim)?(?:wood|leaf)\d$/.test(d.mesh))return true;
  for(let j=d.first;j<d.first+d.count;j++)ids.add(j);
  return false;
});
const scores={},images={},totals={};
for(const phase of ['before','after']){
  const chosen=Object.fromEntries(selected.map(view=>[view,[]]));
  const stats=profile(L,'monument',{
    parkStudy:phase==='after',
    parkDraw(name,view,first,count,m){
      if(!chosen[view])return;
      const mesh=[name,name+'~',name+'Mid'].find(k=>L.MESH[k]===m);
      assert(mesh,'park model');
      chosen[view].push({mesh,count,first});
    },
    breakdown({view,triangles,calls,costs}){
      const trees=[...costs].reduce((s,[k,t])=>s+(/^monpark(?:slim)?(?:wood|leaf)\d$/.test(k)?t:0),0);
      (scores[view]??={})[phase]={triangles,calls,trees};
    }
  });
  totals[phase]=stats;
  const folder=join(dir,phase);mkdirSync(folder,{recursive:true});
  for(const [view,runs] of Object.entries(chosen)){
    world.draws=other.concat(runs);
    render(views[view]);
    const {raw}=paint();
    png(join(folder,view+'.png'),raw);
    let pixels=0;
    for(const i of instance)if(ids.has(i))pixels++;
    scores[view][phase].parkPixels=pixels;
    if(phase==='before'){images[view]=raw; continue}
    const ref=images[view];let changed=0,peak=0;
    for(let i=0;i<1080;i++)for(let j=0;j<1920;j++){
      const off=i*5761+1+j*3;
      const delta=Math.max(...[0,1,2].map(k=>Math.abs(raw[off+k]-ref[off+k])));
      if(delta>5)changed++;
      peak=Math.max(peak,delta);
    }
    Object.assign(scores[view],{changed,peak});console.log(view,JSON.stringify(scores[view]));
  }
}
const inc=Object.keys(scores).filter(v=>scores[v].after.triangles>scores[v].before.triangles);
writeFileSync(join(dir,'comparison.json'),JSON.stringify({inc,totals,scores},null,2)+'\n');
assert.deepEqual(inc,[]);
