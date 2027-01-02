// From capital: node chunk/audit/edge-blocks-b6.mjs [--page] [--pictures]
import {makeEdge} from './edge-blocks.mjs';
import {workshop} from './edge-blocks-b6-workshop.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const folder='/tmp/astra-b6/edge';
mkdirSync(folder,{recursive:true});
const edge=await makeEdge(workshop);
const {study,extra,entries,scene,physical,cost,at,clearance,repo}=edge;
const tests=study.tests;
const old=JSON.parse(readFileSync(join(repo,'research/edge-blocks.json')));
for(const [key,route] of Object.entries(old.routes))assert.deepEqual(study.routes[key].map(p=>p.map(n=>+n.toFixed(5))),route,key);
// Preserve the actual B5 camera positions, routes and physical ground cuts.
const recorded=obj=>JSON.parse(JSON.stringify(obj,(k,v)=>typeof v==='number'?+v.toFixed(5):v));
for(const [name,cam] of Object.entries(old.shots))assert.deepEqual(recorded(study.shots[name]),cam,name);
assert.deepEqual(recorded(tests.sections),old.tests.sections);
const rectangles=[...extra.paths,...extra.yards.flatMap(p=>p.tiles)];
for(const [i,b] of rectangles.entries())for(const t of [...rectangles.slice(0,i),...study.lanes]){
  assert(Math.min(b.U,t.U)<=Math.max(b.u,t.u)||Math.min(b.V,t.V)<=Math.max(b.v,t.v),'overlapping paving '+JSON.stringify([b,t]));
}
const area=b=>(b.U-b.u)*(b.V-b.v);
for(const b of study.boxes.filter(t=>['stock','shed frame'].includes(t.id))){
  assert(extra.yards.some(t=>t.u<=b.u&&t.U>=b.U&&t.v<=b.v&&t.V>=b.V),'outside yard '+JSON.stringify(b));
}
tests.yardArea=extra.yards.reduce((a,y)=>a+area(y),0);
tests.newHardstanding=rectangles.reduce((a,y)=>a+area(y),0);
tests.landmark={};
const bulb=extra.pendants.find(p=>p.id==='festival lantern');
const [xx,zz]=at(bulb.u,bulb.v),road=scene.W.floor(xx,zz,10.6);
const up=physical.ray([xx,road+.02,zz],[0,1,0],20);
tests.underTassel=up.p[1]-road;
assert(tests.underTassel>6&&tests.underTassel<6.1,'under tassel '+tests.underTassel);
// Perspective-clipped first hits, on the middle diameter of each shade.
// Fractions here are samples of a target, never pixel coverage estimates.
for(const name of ['junction','trainWest','terrace','workbench','streetAir']){
  const cam=study.shots[name],answer=tests.landmark[name]={};
  const EPS=Math.PI/180,yaw=cam.yaw*EPS,pitch=cam.pitch*EPS,fy=Math.tan(cam.fov*.5*EPS);
  const origin=[cam.x,cam.y,cam.z];
  for(const obj of (['terrace','workbench'].includes(name)?extra.pendants.filter(p=>p.id==='samples'):[bulb])){
    const target=new Set(entries.filter(e=>e.id===obj.id&&e.mesh.startsWith('edgestudy')).map(e=>e.mesh));
    const [x0,z0]=at(obj.u,obj.v),dx=x0-cam.x,dz=z0-cam.z,len=Math.hypot(dx,dz);
    const key=obj.col,probe=answer[key]={tested:0,inFrame:0,hits:0};
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const step=i*obj.r/5;
      const x=dx+step*dz/len,z=dz-step*dx/len,y=10+(obj.top+obj.bottom)/2+j*(obj.top-obj.bottom)/10-cam.y;
      const a=-Math.sin(yaw)*x-Math.cos(yaw)*z,depth=Math.cos(pitch)*a-Math.sin(pitch)*y;
      probe.tested++;
      if(depth<.16||Math.abs(Math.cos(yaw)*x-Math.sin(yaw)*z)>fy*depth*16/9||
        Math.abs(Math.sin(pitch)*a+Math.cos(pitch)*y)>fy*depth)continue;
      probe.inFrame++;
      const d=Math.hypot(x,y,z),hit=physical.ray(origin,[x/d,y/d,z/d],d+.002);
      if(hit&&target.has(hit.b.name))probe.hits++;
    }
  }
  assert(Object.values(answer).some(q=>q.hits>=8),'hidden in '+name);
}
console.log('First hits',JSON.stringify(tests.landmark),'height',tests.underTassel,'areas',tests.yardArea,tests.newHardstanding);
tests.rearSetbacks=extra.yards.map(b=>[b.name,clearance(b)]);
for(const [name,value] of tests.rearSetbacks)assert(value>15,name+' '+value);
tests.cost.terrace=cost(entries.slice(extra.mark,extra.mark2));
tests.cost.yards=cost(entries.slice(extra.mark2,extra.mark2+entries.slice(extra.mark2).findIndex(p=>p.id==='beds')));
const details={...study,yards:extra.yards,paths:extra.paths,pendants:extra.pendants};
const file=join(repo,'research/edge-blocks-b6');
writeFileSync(file+'.json',JSON.stringify(details,(k,v)=>typeof v==='number'?+v.toFixed(5):v,2)+'\n');
console.log(JSON.stringify({routes:Object.keys(tests.routes).length,eyes:tests.eyes,cost:tests.cost,setbacks:tests.rearSetbacks}));
if(process.argv.includes('--page')){
  const {buildPage}=await import('./edge-blocks-b6-page.mjs');
  buildPage(edge,folder);
}
if(process.argv.includes('--pictures')){
  const {render}=await import('./edge-blocks-render.mjs');
  await render({...edge,shots:study.shots,proof:folder});
}
if(process.argv.includes('--pictures')&&!process.argv.includes('--quick')&&!process.argv.some(s=>s.startsWith('--views='))){
  const {evidence}=await import('./edge-blocks-b6-sheet.mjs');
  evidence({study:details,survey:edge.survey,repo},folder);
}
