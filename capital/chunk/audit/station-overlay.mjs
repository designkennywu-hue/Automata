// Imported only inside the private build. The two worlds share the same
// movement limits. All approaches and the operational rail remain active.
import spec from './exchange.json';
import {lay} from '../meshes.js';
const stats={peopleOmitted:0,vehiclesOmitted:0,croppedPaths:0,replaced:{},oldRoads:0};
let phase='';
export function enter(key){phase=key}
function within(x,z){const v=z-6360;return Math.abs(x)<235.4&&v>-1186&&v<-898}
export function remove(mesh,x,z,w,h,d){
  if(!spec.after||!phase||phase!=='climbs'&&phase!=='forecourt'&&!within(x,z))return false;
  if(phase==='valley'){
    // The original water trough and retaining walls continue beyond this cut.
    if(d>300||Math.abs(x)===9.6&&d>39||Math.abs(x)===7.9&&d>39)return false;
  }
  stats.replaced[phase]=(stats.replaced[phase]||0)+1;
  return true;
}
export function people(rows){
  if(phase!=='valley')return rows;
  const keep=rows.filter(([x,_,z])=>!within(x,z));
  stats.peopleOmitted+=rows.length-keep.length;
  return keep;
}
export function oldRoad(mat,P){
  if(!spec.after||mat!=='street')return false;
  if(phase==='track'){stats.supplyAsphalt=(stats.supplyAsphalt||0)+1;return true}
  const a=P[0],b=P.at(-1);
  const inside=within((a[0]+b[0])/2,6360+(a[2]+b[2])/2);
  if(inside)stats.oldRoads++;
  return inside;
}
// Restrict the original local ground paths to their unchanged portions.
// Leave through trains and elevated vehicles alone. Preserve RNG and the
// initial positions of all cars outside the private study.
export function crop(D,a,b,first,add){
  const dx=b[0]-a[0],dv=b[1]-a[1],L=Math.hypot(dx,dv);
  const kept=[];
  if(dx===0&&Math.abs(a[0])<235.4){
    for(const [l,r] of [[0,a[1]+898],[a[1]+1186,L]])if(r-l>10)kept.push([l,r]);
  }else if(dv===0&&a[1]>-1186&&a[1]<-898){
    const start=235.4-Math.abs(a[0]);
    if(start<=0||start>=L)return;
    kept.push([start,L]);
  }else return;
  const point=s=>[a[0]+s*dx/L,.1,a[1]+s*dv/L];
  const intervals=kept.map(([l,r])=>[l,r,add([point(l),point(r)])]);
  stats.croppedPaths++;
  for(const car of D.movers.splice(first)){
    const seg=intervals.find(([l,r])=>car.s>=l&&car.s<=r);
    if(seg)D.movers.push({...car,path:seg[2],s:car.s-seg[0]});
    else stats.vehiclesOmitted++;
  }
}
export function finish(w){
  Object.assign(w.shots,spec.views);
  w.exchange=stats;
  if(!spec.after)return;
  const data=[],draws=[];
  const [U,Y,V]=spec.frame.originXYZ;
  const material=8192+16;
  function instance(x,y,z,a,b,d,tone){
    data.push(U+x,Y+y,V+z,0,a,b,d,material,...spec.palette[tone],.26);
  }
  for(const g of Object.values(spec.groups)){
    const first=data.length/12;
    for(const b of g.boxes)instance((b.x+b.X)/2,b.y,(b.v+b.V)/2,b.X-b.x,b.h-b.y,b.V-b.v,b.mat);
    if(g.boxes.length)draws.push({mesh:'box',first,count:g.boxes.length});
    for(const m of g.meshes){
      // All points are stored relative to the bridge origin rather than
      // in world metres. Centre the bridge exactly once.
      const [u,y,v]=m.origin||[0,0,spec.frame.bridgeV];
      const faces=m.faces.map(({P,N})=>({P:P.map(([x,h,z])=>[x-u,h-y,z-v]),N}));
      lay(m.name,faces);
      draws.push({mesh:m.name,first:data.length/12,count:1});
      instance(u,y,v,1,1,1,m.mat);
    }
  }
  const base=w.data.length/12;
  const d=new Float32Array(w.data.length+data.length);
  d.set(w.data);d.set(data,w.data.length);
  w.data=d;w.copies=d.length/12;
  for(const q of draws)w.draws.push({...q,first:q.first+base});
  stats.first=base;stats.instances=d.length/12-base;
}
// Keep the same crew above the same fraction of the old run. Move from
// two steep ramps to the upper and lower of four, avoiding the kerbs.
export function worker(u,y,v,a,coat){
  if(phase!=='climbs'||!spec.after)return [u,y,v,a,coat];
  const high=v>-563,first=high?-550.6:-575.4;
  const xx=96+(Math.abs(u)-66)*200/240;
  const floor=Math.floor(xx),t=xx-floor;
  const z=high?-550.6:-625.6;
  const level=dx=>spec.ramp.find(p=>p[0]===floor+dx&&p[1]===z)[2];
  stats.crewRelocated=(stats.crewRelocated||0)+1;
  return [Math.sign(u)*xx,(1-t)*level(0)+t*level(1),v-first+z,a,coat];
}
export function rampApron(){return spec.after?1.00:1.30}
export function reroute(D,id,add){
  if(!spec.after)return;
  const path=spec.ramp,half=s=>path.map(([x,z,h])=>[s*x,h,z]);
  const east=half(1).reverse(),west=half(-1);
  const P=[[5,70.12,-62],...east,...west,[-5,70.12,-62],[5,70.12,-62]];
  // Preserve the smooth hangar turn and add a 7 m bend at either end
  // of the headwall crossing. The proposal's through road leads on to
  // the square. The service truck route remains a closed circuit.
  const corners=new Set([0,east.length,east.length+1,P.length-2]);
  P.pop();
  const q=[];
  for(let i=0;i<P.length;i++){
    const p=P[i];
    if(!corners.has(i)){q.push(p);continue}
    const towards=a=>{
      const l=Math.hypot(p[0]-a[0],p[2]-a[2]),k=Math.min(l*.49,i===0||i===P.length-1?4.9:7)/l;
      return p.map((v,j)=>v+(a[j]-v)*k);
    };
    const a=towards(P.at(i-1)),b=towards(P[(i+1)%P.length]);
    for(let k=0;k<=9;k++){
      const t=k/9;
      q.push(p.map((v,j)=>(1-t)**2*a[j]+2*t*(1-t)*v+t*t*b[j]));
    }
  }
  q.push(q[0]);
  const path2=add(q,true),factor=D.tables[path2].L/D.tables[id].L;
  const positions=new Set();
  for(const car of D.movers)if(car.path===id){positions.add(car.s);car.path=path2;car.s*=factor}
  stats.supply={trucks:positions.size,lengths:[D.tables[id].L,D.tables[path2].L]};
}

// Clip just the two paver edges bordering the upper lane, keeping the
// original random calls so the aircraft and other apron crews stay put.
export function tile(a,b,p,q,y){
  if(spec.after&&y===70&&p>=-534&&q<=-513){
    if(a===56)a=64;
    if(b===-56)b=-64;
  }
  return [(a+b)/2,y-.1,(p+q)/2,b-a-.5];
}
