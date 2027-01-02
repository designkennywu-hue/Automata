// node capital/tools/check-hall.mjs [--before|--ferry|--gate] — test exchange hall walk paths or its four baseline street entrances.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT=resolve(process.env.CAPITAL_ROOT||resolve(dirname(fileURLToPath(import.meta.url)),'..'));
const mod=p=>import(pathToFileURL(resolve(ROOT,p)).href);
const [square,walk,reachMod,land,canal,city]=await Promise.all([
  mod('src/square.js'),mod('src/walk.js'),mod('src/reach.js'),mod('src/land.js'),mod('src/canalcity.js'),mod('src/city.js')
]);
const {buildSquare}=square,{footing}=walk,{reach}=reachMod,{height}=land,{planDeep}=canal,{PLAN}=city;
const world=buildSquare(),D=planDeep(PLAN.canal,PLAN.floor),W=reach(world,footing(world),(x,z)=>Math.max(height(x,z),world.plan.ground.at(x,z)?.y??-320));
const step=.16,lat=[-.42,0,.42],failures=[];
function samplePath(name,path){
  let samples=0,maxStep=0,prev=[null,null,null];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz),n=Math.max(1,Math.ceil(len/step));
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,x=a[0]+dx*t,y=a[1]+dy*t,z=a[2]+dz*t;samples++;
      for(let q=0;q<lat.length;q++){
        const off=lat[q],u=x-dz/(Math.hypot(dx,dz)||1)*off,v=z+dx/(Math.hypot(dx,dz)||1)*off;
        const floor=W.floor(u,v,y+.28,0),err=Number.isFinite(floor)?Math.abs(floor-y):Infinity;
        if(err>=.28)failures.push({id:name,type:'floor',x:+u.toFixed(2),z:+v.toFixed(2),foot:+y.toFixed(2),floor:Number.isFinite(floor)?+floor.toFixed(2):null,error:Number.isFinite(err)?+err.toFixed(2):null});
        if(prev[q]!==null){const jump=Number.isFinite(floor)?Math.abs(floor-prev[q]):Infinity;maxStep=Math.max(maxStep,jump);if(jump>.23)failures.push({id:name,type:'step',x:+u.toFixed(2),z:+v.toFixed(2),step:Number.isFinite(jump)?+jump.toFixed(2):null});}
        prev[q]=floor;
        if(W.solid(u,v,y+.23,y+1.85))failures.push({id:name,type:'headroom',x:+u.toFixed(2),z:+v.toFixed(2),foot:+y.toFixed(2),clearance:1.85});
      }
    }
  }
  return {id:name,samples,spanM:+(path.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-path[i][0],p[2]-path[i][2]),0)).toFixed(1),maxStepM:+maxStep.toFixed(2)};
}
function entrancePaths(){
  const pool=D.spots.pool,radius=pool.r+4,targets=[-Math.PI/2,0,Math.PI/2,Math.PI],candidates=[];
  for(const street of D.streets){
    if(street.p.length<2||street.kind==='walk')continue;
    let along=0;
    for(let i=1;i<street.p.length;i++){
      const a=street.p[i-1],b=street.p[i],dx=b[0]-a[0],dz=b[1]-a[1],seg=Math.hypot(dx,dz),A=dx*dx+dz*dz,B=2*((a[0]-pool.x)*dx+(a[1]-pool.z)*dz),C=(a[0]-pool.x)**2+(a[1]-pool.z)**2-radius*radius,disc=B*B-4*A*C;
      if(disc>=0&&A>0)for(const t of [(-B-Math.sqrt(disc))/(2*A),(-B+Math.sqrt(disc))/(2*A)])if(t>=0&&t<=1){const x=a[0]+t*dx,z=a[1]+t*dz;candidates.push({street,along:along+t*seg,angle:Math.atan2(z-pool.z,x-pool.x)});}
      along+=seg;
    }
  }
  const pointAt=(street,s)=>{let pos=0;for(let i=1;i<street.p.length;i++){const a=street.p[i-1],b=street.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(pos+l>=s){const t=(s-pos)/(l||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}pos+=l;}return street.p.at(-1);};
  const used=new Set(),out=[];
  for(let k=0;k<targets.length;k++){
    const target=targets[k],choices=candidates.filter(c=>!used.has(c.street.id)).sort((a,b)=>Math.abs(Math.atan2(Math.sin(a.angle-target),Math.cos(a.angle-target)))-Math.abs(Math.atan2(Math.sin(b.angle-target),Math.cos(b.angle-target))));
    const c=choices[0];if(!c)continue;used.add(c.street.id);const from=Math.max(0,c.along-4),to=Math.min(c.street.p.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-c.street.p[i][0],p[1]-c.street.p[i][1]),0),c.along+4),n=Math.max(1,Math.ceil((to-from)/step)),y=D.level+.2,path=[];
    for(let i=0;i<=n;i++){const [x,z]=pointAt(c.street,from+(to-from)*i/n);path.push([x,y,z]);}
    out.push({name:`entrance-${['north','east','south','west'][k]} street:${c.street.id}`,path,street:c.street.id,atRadius:radius});
  }
  return out;
}
let paths=[],mode;
if(process.argv.includes('--gate')){
  const {channel:p}=world.plan.outer.sections;
  const {default:map}=await modMap();
  async function modMap(){return import(pathToFileURL(resolve(ROOT,'src/world-map.json')).href,{with:{type:'json'}})}
  if(p.length*2!==map.cave.canal.length)failures.push({type:'truncated'});
  let samples=0;
  for(const route of [p,p.slice().reverse()])for(let i=1;i<route.length;i++){
    const [x,y,z]=route[i-1],b=route[i],dx=b[0]-x,dz=b[2]-z,L=Math.hypot(dx,dz);
    if(!L||Math.abs(b[1]-y)>.06*L)failures.push({type:'grade',x,z});
    for(let j=0;j<=Math.ceil(L);j++)for(const d of [-3,0,3]){
      const t=j/Math.ceil(L),u=x+dx*t-dz*d/L,v=z+dz*t+dx*d/L,h=land.caveGround(u,v)+.53;
      if(W.solid(u,v,h+.05,h+5))failures.push({type:'gate',x:+u.toFixed(2),z:+v.toFixed(2)});
      samples++;
    }
  }
  console.log(JSON.stringify({samples,failures:failures.length,first:failures.slice(0,4),ends:[p[0],p.at(-1)]}));
  process.exit(failures.length?1:0);
}
if(process.argv.includes('--ferry')){
  mode='ferry';
  const s=world.plan.outer.sections;
  paths=s.ferries.flatMap(({path},i)=>[{name:'pier'+i,path},{name:'return'+i,path:path.slice().reverse()}]);
  for(const link of world.plan.outer.caveRoutes.filter(r=>r.steps)){
    paths.push({name:link.id,path:link.steps},{name:link.id+'.back',path:link.steps.slice().reverse()});
  }
  if(s.wells.length!==7||s.columns.length!==55||!s.wells.every(w=>w.collectors.length===3))failures.push({id:'structure count'});
}
else if(process.argv.includes('--before')){mode='before';paths=entrancePaths();}
else{mode='exchange';const exchange=world.plan.exchange;if(exchange?.paths)paths=Object.entries(exchange.paths).map(([id,path])=>({name:id,path}));}
const results=paths.map(p=>({...samplePath(p.name,p.path),...(p.street!==undefined?{street:p.street,atRadius:p.atRadius}: {})}));
const byType={},byPath={};for(const f of failures){byType[f.type]=(byType[f.type]||0)+1;byPath[f.id]=(byPath[f.id]||0)+1;}
console.log(JSON.stringify({mode,exchangeAvailable:!!world.plan.exchange,entrances:mode==='before'?paths.length:undefined,paths:results.length,samples:results.reduce((n,p)=>n+p.samples,0),failures:failures.length,byType,byPath,firstFailures:failures.slice(0,10)}));
if(!paths.length||failures.length)process.exitCode=1;
