// City 8 B10. Build convex volumes in world plan coordinates, levels relative
// to the court pavement. Preserve the B9 data rows outside the selected plots.
import assert from 'node:assert/strict';
import {area,edges,holds,middle,rect} from '../../src/fabric.js';
export {area,edges,holds,middle,rect};
export const add=([x,z],[a,b])=>[x+a,z+b],sub=([x,z],[a,b])=>[x-a,z-b],mul=([x,z],t)=>[x*t,z*t];
export const distance=(p,q)=>Math.hypot(...sub(p,q)),mix=(p,q,k)=>add(p,mul(sub(q,p),k));
export const cross=([x,z],[u,v])=>x*v-z*u,dot=([x,z],[u,v])=>x*u+z*v;
export const pairs=p=>p.slice(1).map((q,i)=>[p[i],q]);
export const near=(p,q,r=.001)=>distance(p,q)<=r;
export const xy=(a,b,c,d)=>rect(a,c,b,d);
export function segment(a,b){
  const d=distance(a,b),u=mul(sub(b,a),1/d),v=[-u[1],u[0]];
  const at=(x,z=0)=>add(a,add(mul(u,x),mul(v,z)));
  return {at,d,u,v,box:(x,X,z,Z)=>rect(x,X,z,Z).map(p=>at(...p)),along:p=>dot(sub(p,a),u)};
}
export const bar=(a,b,w)=>{const {box,d}=segment(a,b);return box(0,d,-w/2,w/2);};
const orient=p=>area(p)>0?p:p.slice().reverse();
export function half(p,a,n){
  const out=[];
  for(let i=0;i<p.length;i++){
    const b=p[i],c=p[(i+1)%p.length],x=dot(sub(b,a),n),y=dot(sub(c,a),n);
    if(x>=-1e-7)out.push(b);
    if((x>1e-7&&y< -1e-7)||(x< -1e-7&&y>1e-7))out.push(mix(b,c,x/(x-y)));
  }
  return out.length>2&&Math.abs(area(out))>1e-8?out:[];
}
export function intersect(p,q,remains){
  for(const e of edges(orient(q))){
    if(remains){
      const part=half(p,e.a,mul(e.in,-1));if(part.length)remains.push(part);
    }
    p=half(p,e.a,e.in);if(!p.length)break;
  }
  return p;
}
export function minus(p,q){const rest=[];return intersect(p,q,rest).length?rest:[p];}
export const ext=p=>[0,1].map(i=>[Math.min(...p.map(q=>q[i])),Math.max(...p.map(q=>q[i]))]);
export const apart=(a,b)=>a.some(([l,h],i)=>h<=b[i][0]+1e-6||l>=b[i][1]-1e-6);
export const palette={
  plaster:[.75,.672,.541],porcelain:[.823,.742,.594],paper:[.87,.792,.65],copper:[.667,.294,.159],apricot:[.792,.446,.225],
  moss:[.29,.402,.34],jade:[.15,.349,.323],ink:[.146,.227,.236],sage:[.358,.51,.477],teal:[.153,.286,.316],
  brick:[.48,.21,.145],chalk:[.796,.78,.666],citrus:[.92,.615,.206],ochre:[.839,.478,.133],sun:[1,.704,.263],
  red:[.61,.137,.064],wine:[.433,.149,.091],blue:[.167,.327,.494],cream:[.92,.847,.688],
  road:[.16,.2,.205],asphalt:[.214,.257,.254],deck:[.322,.361,.35],clay:[.585,.453,.363],dry:[.61,.57,.491],
  step:[.74,.62,.406],cool:[.425,.505,.495],white:[.822,.812,.726],iron:[.085,.135,.143],leaf:[.186,.37,.168]
};
const mat=16+8192;
function rotate(p,x,z,a){
  const c=Math.cos(a),s=Math.sin(a);
  return p.map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);
}
export function basis(base,atlas,omit){
  const state={...base,draws:[],data:[],volumes:{}},pieces=[],retained=[],dropped=[];
  function emit(d,row){
    state.draws.push({...d,first:state.data.length/12,count:1});state.data.push(...row);
  }
  const idAt=new Map(atlas.plots.map((p,i)=>[[p.x,p.z].join(),i]));
  for(const d of base.draws){
    const [x,y,z,a,b,h,l,...other]=base.data.slice(d.first*12,d.first*12+12);
    if(d.mesh==='box'){
      const id=idAt.get([x,z].join());
      if(id!==undefined&&omit.has(id)){dropped.push(id);continue;}
      if(omit.has('landing')&&Math.abs(b-5.04)<.0001&&Math.abs(l-7.9)<.0001&&h===3.6){
        dropped.push('landing');continue;
      }
      const p=rotate(rect(-b/2,b/2,-l/2,l/2),x,z,a);
      retained.push({p,lim:ext(p),y:y-10,h:y-10+h,key:id??'B9'});
    }
    emit(d,[x,y,z,a,b,h,l,...other]);
  }
  assert.deepEqual(new Set(dropped),omit);
  // The world data uses the original element IDs only for B9 drone history.
  function solid(key,pts,y,top,tint){
    const p=orient(pts),get=typeof top==='function'?top:()=>top,hh=p.map(get);
    const foot=typeof y==='function'?p.map(y):p.map(()=>y);y=Math.min(...foot);
    const h=Math.max(...hh),low=Math.min(...hh),lim=ext(p),[x,z]=middle(p),m=pieces.length;
    assert(p.length>=3&&area(p)>1e-6&&h>y+1e-5&&hh.every((q,i)=>q>=foot[i]-1e-6)&&palette[tint],key+' invalid solid '+JSON.stringify([p,y,hh,tint]));
    const rec={key,p,y,h,low,tint,lim,top:hh,foot};
    pieces.push(rec);
    // Native boxes keep stair collision identical to B5. Non-rectangular
    // footprints and true inclined slabs use their own triangulated faces.
    const lines=edges(p),box=p.length===4&&near(mix(p[0],p[2],.5),mix(p[1],p[3],.5),1e-7)&&
      Math.abs(dot(lines[0].t,lines[1].t))<1e-7&&h===low&&foot.every(r=>r===y);
    if(box){
      const a=-Math.atan2(lines[0].t[1],lines[0].t[0]),b=lines[0].l,l=lines[1].l;
      emit({mesh:'box',x,y:10+(y+h)/2,z,r:Math.hypot(b,h-y,l)/2+.015},[x,10+y,z,a,b,h-y,l,mat,...palette[tint],.29]);
    }else{
      const name='western'+m;
      state.volumes[name]={p:p.map(([u,v],i)=>[u-x,hh[i]-y,v-z,foot[i]-y])};
      const r=Math.max(...p.map(q=>Math.hypot(distance([x,z],q),(h-y)/2)));
      emit({mesh:name,x,y:10+(y+h)/2,z,r:r+.015},[x,10+y,z,0,1,1,1,mat,...palette[tint],.29]);
    }
    return rec;
  }
  return {state,solid,pieces,retained,dropped};
}
export const install=`
// A clockwise x-z cap faces up. Reverse its paired facet on the underside.
for(const [name,{p:xyzw}] of Object.entries(campus.volumes)){
  let p=xyzw;const faces=[],base=p.map(([u,,v,h])=>[u,h,v]);
  p=p.map(q=>q.slice(0,3));
  const addFace=(a,b,c,d=c)=>{
    const s=b.map((v,i)=>v-a[i]),t=c.map((v,i)=>v-a[i]);
    const n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]];
    const length=Math.hypot(...n);
    if(length<=1e-9&&d!==c)return addFace(a,c,d);
    if(length>1e-9)faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(q=>q/length))});
  };
  for(let i=1;i<p.length-1;i++){
    addFace(p[0],p[i+1],p[i]);addFace(base[0],base[i],base[i+1]);
  }
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length;addFace(base[i],p[i],p[j],base[j]);
  }
  campusLay(name,faces);
}
`;
