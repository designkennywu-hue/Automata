// node capital/tools/check-road-ends.mjs [--dam] — check road ends near X2398 Z4499 and optionally sweep all roads across the canal band.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT=resolve(process.env.CAPITAL_ROOT||resolve(dirname(fileURLToPath(import.meta.url)),'..'));
const mod=p=>import(pathToFileURL(resolve(ROOT,p)).href);
const [square,walk,reachMod,land,canal,city]=await Promise.all([
  mod('src/square.js'),mod('src/walk.js'),mod('src/reach.js'),mod('src/land.js'),mod('src/canalcity.js'),mod('src/city.js')
]);
const {buildSquare}=square,{footing}=walk,{reach}=reachMod,{height}=land,{planDeep}=canal,{PLAN}=city;
const X=2398,Z=4499,R=80,D=planDeep(PLAN.canal,PLAN.floor),world=buildSquare();
const W=reach(world,footing(world),(x,z)=>Math.max(height(x,z),world.plan.ground.at(x,z)?.y??-320));
function boxAt(x,z,deck){
  const data=world.data,out=[];
  for(const d of world.draws){
    if(d.mesh!=='box'||d.mover||hypot(x-d.x,z-d.z)>d.r+3)continue;
    for(let id=d.first;id<d.first+d.count;id++){
      const o=id*12,c=Math.cos(data[o+3]),s=Math.sin(data[o+3]),dx=x-data[o],dz=z-data[o+2],u=(dx*c-dz*s)/data[o+4],v=(dx*s+dz*c)/data[o+6],bottom=data[o+1],top=bottom+data[o+5];
      if(Math.abs(u)<=.5&&Math.abs(v)<=.5&&top>deck+.25&&bottom<deck+3.5)
        out.push({mesh:d.mesh,bottom:+bottom.toFixed(2),top:+top.toFixed(2),height:+data[o+5].toFixed(2),center:[+data[o].toFixed(1),+data[o+2].toFixed(1)],size:[+data[o+4].toFixed(1),+data[o+5].toFixed(1),+data[o+6].toFixed(1)]});
    }
  }
  return out;
}
const lines=[...D.roads.map((r,i)=>({id:`road:${i}`,kind:'road',p:r.p,half:r.half??r.w/2,route:r})),
  ...D.streets.map((r,i)=>({id:`street:${r.id??i}`,kind:r.kind??'street',p:r.p,half:r.w/2,blind:!!r.blind,route:r}))];
const hypot=Math.hypot, nearest=(x,z,line)=>{let best=Infinity;for(let i=1;i<line.p.length;i++){const a=line.p[i-1],b=line.p[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));best=Math.min(best,hypot(x-a[0]-t*dx,z-a[1]-t*dz));}return best;};
const closeLines=lines.filter(l=>l.p?.length>1&&nearest(X,Z,l)<=R);
const ends=[];
for(const line of closeLines)for(const end of [0,line.p.length-1]){
  const p=line.p[end],dist=hypot(p[0]-X,p[1]-Z);if(dist>R)continue;
  const q=line.p[end===0?1:end-1],dx=p[0]-q[0],dz=p[1]-q[1],len=hypot(dx,dz)||1,tx=dx/len,tz=dz/len;
  const opening=closeLines.filter(o=>o!==line).map(o=>({id:o.id,d:nearest(p[0],p[1],o)})).sort((a,b)=>a.d-b.d)[0];
  let wallHits=0,wallMin=Infinity,wallAt=null;
  for(const along of [1,2,4,7])for(let j=-2;j<=2;j++){
    const off=j*(line.half*.72/2),x=p[0]+tx*along-tz*off,z=p[1]+tz*along+tx*off;
    if(W.solid(x,z,D.level+.25,D.level+3.5)){wallHits++;if(along<wallMin){wallMin=along;wallAt={x:+x.toFixed(1),z:+z.toFixed(1),offset:+off.toFixed(1)};}}
  }
  const hasOpening=opening?.d<=line.half+4,hasWall=wallHits>0;
  const status=line.blind&&!hasOpening?'intentional-blind':hasWall?'wall-face':hasOpening?'opening':'unserved';
  ends.push({id:line.id,end,p:p.map(v=>+v.toFixed(1)),distanceToFocus:+dist.toFixed(1),half:+line.half.toFixed(1),blind:line.blind??false,nearestOther:opening?{id:opening.id,d:+opening.d.toFixed(1)}:null,status,wallHits,wallAt});
}
const routeHits=[],floorMisses=[];
for(const line of closeLines){
  for(let i=1;i<line.p.length;i++){
    const a=line.p[i-1],b=line.p[i],seg=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(seg/3));
    for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(hypot(x-X,z-Z)>R)continue;
      const dx=(b[0]-a[0])/(seg||1),dz=(b[1]-a[1])/(seg||1);
      for(const side of [-2,-1,0,1,2]){const off=side*Math.max(0,line.half-.9)/2,u=x-dz*off,v=z+dx*off,deck=D.level+.2,actual=W.floor(u,v,deck+.6,.5),solid=W.solid(u,v,deck+.25,deck+3.5);
        if(!Number.isFinite(actual)||Math.abs(actual-deck)>1.5)floorMisses.push({id:line.id,x:+u.toFixed(1),z:+v.toFixed(1),deck:+deck.toFixed(2),floor:Number.isFinite(actual)?+actual.toFixed(2):null});
        if(solid)routeHits.push({id:line.id,x:+u.toFixed(1),z:+v.toFixed(1),deck:+deck.toFixed(2),objects:boxAt(u,v,deck)});
      }
    }
  }
}
function checkDam(){
  const failures=[],byClass={},perRoad=[];let roadsCrossing=0,samples=0,solidHits=0,surfaceMisses=0;
  for(const [ri,r] of D.roads.entries()){
    const line={id:`road:${ri}`,p:r.p,half:r.half??r.w/2};let local=0,localSolid=0,localFloor=0;
    for(let i=1;i<line.p.length;i++){
      const a=line.p[i-1],b=line.p[i],seg=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(seg/3));
      for(let k=i===1?0:1;k<=n;k++){
        const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        if(Math.abs(z-PLAN.canal(x))>120)continue;
        local++;
        const dx=(b[0]-a[0])/(seg||1),dz=(b[1]-a[1])/(seg||1);
        for(const side of [-2,-1,0,1,2]){
          const off=side*Math.max(0,line.half-.45)/2,u=x-dz*off,v=z+dx*off,deck=D.level+.2,actual=W.floor(u,v,deck+.6,.5),solid=W.solid(u,v,deck+.25,deck+3.5);
          samples++;
          if(!Number.isFinite(actual)||Math.abs(actual-deck)>1.5){surfaceMisses++;localFloor++;failures.push({road:line.id,type:'surface-miss',x:+u.toFixed(1),z:+v.toFixed(1),deck:+deck.toFixed(2),floor:Number.isFinite(actual)?+actual.toFixed(2):null});}
          if(solid){solidHits++;localSolid++;const objects=boxAt(u,v,deck),height=Math.max(0,...objects.map(o=>o.top-deck)),wide=objects.some(o=>Math.max(o.size[0],o.size[2])>8);const type=objects.length?(wide&&height>3?'wall':height>3?'pier':height>.5?'roadside-prop':'low-solid'):'unresolved-solid';byClass[type]=(byClass[type]||0)+1;failures.push({road:line.id,type,x:+u.toFixed(1),z:+v.toFixed(1),deck:+deck.toFixed(2),objects});}
        }
      }
    }
    if(local){roadsCrossing++;perRoad.push({road:line.id,half:+line.half.toFixed(1),stations:local,solid:localSolid,surfaceMisses:localFloor});}
  }
  return {band:'abs(z-PLAN.canal(x)) <= 120m',roadsCrossing,samples,solidHits,surfaceMisses,byClass,perRoad,failures:failures.slice(0,20),failed:solidHits+surfaceMisses};
}
const dam=process.argv.includes('--dam')?checkDam():undefined;
const failedEnds=ends.filter(e=>e.status==='unserved'||e.status==='wall-face'),solidByLine={};for(const h of routeHits){const g=solidByLine[h.id]??={samples:0,objects:[]};g.samples++;for(const o of h.objects)if(!g.objects.some(p=>JSON.stringify(p)===JSON.stringify(o)))g.objects.push(o);}
const firstFailures=[...failedEnds.slice(0,12),...routeHits.slice(0,8),...floorMisses.slice(0,8)];
console.log(JSON.stringify({root:ROOT,focus:[X,Z],radius:R,source:{roadPlanning:'src/canal-plan.js:93-105',builtRoads:'src/canalcity.js:66',headlessWorld:'src/square.js:1; src/reach.js:1'},lines:closeLines.length,endpoints:ends.length,solidIntersections:routeHits.length,solidByLine,floorMisses:floorMisses.length,endStatus:{wallFace:ends.filter(e=>e.status==='wall-face').length,opening:ends.filter(e=>e.status==='opening').length,intentionalBlind:ends.filter(e=>e.status==='intentional-blind').length,unserved:ends.filter(e=>e.status==='unserved').length},failed:failedEnds.length+routeHits.length+floorMisses.length,firstFailures,...(dam?{dam}: {})}));
if(failedEnds.length||routeHits.length||floorMisses.length||dam?.failed)process.exitCode=1;
