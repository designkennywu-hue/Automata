// T-041 units. The only replacements are two plain campus placeholders.
// Locate the original projected bodies by height and footprint, and keep
// the exact upper-storey instance data in both the before and after trials.
import assert from 'node:assert/strict';
import {json} from './campus-join-model.mjs';
import {area,rect,dot,sub} from './campus-west-mesh.mjs';
export const root='/tmp/astra-b14/passages',origin='/tmp/astra-b14/shops/after';
export const model=f=>f+'/capital/src/chunk/campus-mass.json';
export const reference=json(root+'/survey.json');
const tones={
  oak:[.313,.153,.056,-12],slate:[.145,.17,.161,-6],gilt:[.628,.358,.096,-11],
  rice:[.764,.623,.456,-3],brick:[.55,.188,.091,-3],jade:[.022,.259,.19,-2],
  red:[.729,.088,.042,-2],aqua:[.171,.48,.423,-2],sky:[.10,.21,.329,-2],
  lamp:[1,.713,.351,-14],soot:[.031,.071,.067,-11],wall:[.491,.441,.386,-3],
  stone:[.45,.434,.406,-6],ash:[.251,.277,.265,-6],ochre:[.89,.518,.106,-6],
  moss:[.152,.303,.119,-3],clay:[.512,.263,.154,-6],soil:[.119,.064,.042,-10]
};
export function frame(id){
  const t=reference.sites.find(q=>q.id===id),{q,A,U,V}=t,O=q.frame.origin;
  const at=(u,d)=>[O[0]+U[0]*u+V[0]*d,O[1]+U[1]*u+V[1]*d];
  const local=(x,z)=>[dot(sub([x,z],O),U),dot(sub([x,z],O),V)];
  const [lo,hi]=t.cuts[0].band;
  return {...t,at,local,lo,hi,mid:(lo+hi)*.5};
}
export function host(spec,id,after){
  const f=frame(id),{at,A,q,parts,lo,hi,mid}=f,proxy=id===1674?3651:3654;
  const q0=spec.data.slice(proxy*12,proxy*12+12),anchor=at(q.length/2,6.5);
  assert(Math.hypot(q0[0]-anchor[0],q0[2]-anchor[1])<.0001);
  assert(Math.abs(q.length-q0[4])<.001&&q0[6]===13&&spec.draws[proxy].mesh==='box');
  const records=[],eyes={},lights=[],paths={};
  function emit(tag,row,mesh='box',replace=false){
    assert(row.length===12&&row.every(Number.isFinite),tag);
    const k=replace?proxy:spec.draws.length,[x,y,z,,w,h,d]=row,r=Math.hypot(w,h,d)/2+.05;
    spec.data.splice(k*12,replace?12:0,...row);
    spec.draws[k]={first:k,count:1,mesh,x,y:y+h/2,z,r};
    records.push({tag,k,mesh});
    return k;
  }
  function copy(t,replace=false,tweak){
    const original=t.source.slice();
    if(tweak)tweak(original);
    return emit('original '+t.i,original,t.mesh,replace);
  }
  function box(tag,l,r,d,D,y,h,tone){
    assert(l<r&&d<D&&y<h&&tones[tone],tag);
    const [x,z]=at((l+r)/2,(d+D)/2);
    return emit(tag,[x,10+y,z,A,r-l,h-y,D-d,8208,...tones[tone]]);
  }
  function plant(tag,u,v,y,w,h,evergreen=false){
    const [x,z]=at(u,v);
    return emit(tag,[x,10+y,z,A,w,h,w,8388639,.15,.316,.102,.314],evergreen?'pine':'leaf');
  }
  function lamp(name,u,v,y,r,p){
    const [x,z]=at(u,v),row=[x,10+y,z,r,p,p*.655,p*.373,.76,0,-1,0,-.50];
    lights.push({name,at:row.slice(0,3),r});spec.lights.push(...row);
  }
  function slab(tag,l,r,d,D,h,H,tone,bottom=0,end=bottom){
    // The loader stores local vertices and world translations as float32.
    // Give adjacent pieces exactly the same corners, independent of centre.
    const grid=v=>Math.round(v*65536)/65536;
    assert(l<r&&d<D&&Math.min(h,H)>=0&&Math.max(h,H)>.01);
    const [x,z]=at((l+r)/2,(d+D)/2).map(Math.fround),name='passage'+id+'_'+records.length;
    const p=rect(l,r,d,D).map(([u,v])=>{
      const [a,b]=at(u,v).map(grid);return [a-x,v===d?h:H,b-z,v===d?bottom:end];
    });
    if(area(p.map(([x,,z])=>[x,z]))<0)p.reverse();
    spec.volumes[name]={p};
    const k=emit(tag,[x,10,z,0,1,1,1,8208,...tones[tone]],name);
    spec.draws[k].r=Math.hypot(r-l,D-d,Math.max(h,H))+.05;
  }
  const eye=(key,u,v,y,s,d,h,fov)=>{
    const [x,z]=at(u,v),[a,b]=at(s,d),yaw=Math.atan2(x-a,z-b)*180/Math.PI;
    assert(!spec.views[key]);
    const pitch=Math.atan2(y-h,Math.hypot(x-a,z-b))*180/Math.PI;
    eyes[key]=spec.views[key]={x,y:10+y,z,dist:0,yaw,pitch,fov,mood:'day'};
  };
  function route(name,...points){paths[name]=points.map(p=>at(...p));}
  const selected=parts.filter(t=>t.u>=0&&t.u<q.length&&t.v>=-.15&&t.v<13.25);
  return {...f,after,emit,copy,box,plant,lamp,slab,eye,route,selected,records,eyes,lights,paths};
}
