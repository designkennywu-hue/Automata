// Read the actual mesh triangles and 12-float light and draw buffers in the
// two isolated worlds. No CAD or design-time labels count as geometry.
import assert from 'node:assert/strict';
import {cameras} from './audit-cameras.mjs';
import {truth} from './truth.mjs';
import {frame,ready} from './school-court-base.mjs';
const {abs,cos,sin,tan,hypot,PI,min,max}=Math;
const metric=v=>+v.toFixed(4),near=(x,y)=>abs(x-y)<.001;

function section({INDEX:I,VERT:V,MESH},mesh,r){
  const [x,y,z,a,b,h,d]=r,f=frame([x,z],a),m=MESH[mesh];
  const point=k=>{
    const i=I[k]*6,[X,Z]=f.at(V[i]*b,V[i+2]*d);
    return [X,y+V[i+1]*h,Z];
  };
  let lo=Infinity,hi=-Infinity;
  const pieces=[];
  for(let j=m.first;j<m.first+m.count;j+=3){
    const [A,B,C]=[point(j),point(j+1),point(j+2)];
    lo=min(lo,A[1],B[1],C[1]);hi=max(hi,A[1],B[1],C[1]);
    if(near(A[1],B[1])&&near(A[1],C[1])){
      const area=abs((B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0]))/2;
      if(area>1e-6)pieces.push({y:A[1],area,centre:A.map((x,j)=>(x+B[j]+C[j])/3)});
    }
  }
  const face=height=>pieces.filter(t=>near(height,t.y)),total=height=>face(height).reduce((s,t)=>s+t.area,0);
  return {lo,hi,floor:total(lo),roof:total(hi),centres:face(lo).map(t=>t.centre)};
}

export function homeProof({control,L,geometry:{shown,idRow},before,check}){
  const native=control?idRow(22170):before.home.native;
  const indices=control?[22170]:Array.from(shown.keys()).filter(i=>/^listen_walkup2028_[12]$/.test(shown.get(i)));
  const parts=[];
  for(const i of indices){
    const mesh=shown.get(i),r=idRow(i);
    if(!mesh||!L.MESH[mesh])continue;
    const {lo,hi,floor,roof,centres}=section(L,mesh,r);
    if(!centres.some(([x,,z])=>x> -654&&x< -642&&z>5937&&z<5961))continue;
    parts.push({i,mesh,lo,hi,floor,roof,mat:r[7]});
  }
  parts.sort((a,b)=>a.lo-b.lo);
  const base=native[4]*native[6],n=control?1:2;
  check(parts.length===n&&parts.every((q,j)=>near(q.lo,13.48+3.1*j)&&near(q.hi,control?19.68:16.58+3.1*j)
    &&abs(q.floor-base)<.01&&abs(q.roof-base)<.01),'2028 shell area',{base,parts});
  const projections=[22709,22710,22711,22712,22713,22714,33942,33943].map(i=>{
    const r=idRow(i);
    return [i,shown.get(i),r[1],r[5],r[7]];
  });
  if(!control)check(JSON.stringify(projections)===JSON.stringify(before.home.projections),'frontage heights 2028',projections);
  const actual=L.world.interiors.filter(f=>f.x> -655&&f.x< -640&&f.z>5936&&f.z<5962&&f.y>12).map(f=>f.property?.id);
  if(!control)check(JSON.stringify(actual)===JSON.stringify(before.home.actual),'changed home interiors',actual);
  return {native,base,parts,actual,area:parts.reduce((s,q)=>s+q.floor,0)*(control?2:1),upperStoreys:2,projections,
    note:'Exterior shell, no separate playable residence or interior stair claimed.'};
}

function screen(c,geo){
  const a=c.yaw*PI/180,p=c.pitch*PI/180,o=[c.x,c.y,c.z],k=tan(c.fov*PI/360);
  const raster=(x,y)=>{
    const h=k*(1-2*y),w=k*(2*x-1)*16/9,b=cos(p)+sin(p)*h;
    const v=[cos(a)*w-sin(a)*b,cos(p)*h-sin(p),-sin(a)*w-cos(a)*b];
    return geo.ray(o,v.map(t=>t/hypot(...v)),110);
  };
  const hits={},pixels=[],near=geo.near(o)[0];
  let close=0,lit=0,deep=0,kit=0;
  for(let i=0;i<79;i++)for(let j=0;j<45;j++){
    const hit=raster((i+.5)/79,(j+.5)/45);
    const m=hit?.b.name??'open';
    hits[m]=(hits[m]??0)+1;
    if(hit&&hit.t<.5)close++;
    if(hit&&hit.t>30)deep++;
    if(/kit|luna|western|arcade|listen|sound/i.test(m))kit++;
    if((hit?.b.mat&15)===7)lit++;
    pixels.push([m,hit?metric(hit.t):null]);
  }
  const axis=raster(.5,.5);
  const sample={near,close,deep,lit,kit,centre:[axis?.b.name,axis?.t],
    dominant:Object.entries(hits).sort((a,b)=>b[1]-a[1]).slice(0,5)};
  return {sample,pixels};
}

function moon(c,G,lane,control){
  const eye=[c.x,c.y,c.z],hits={};let count=0,ok=0;
  for(let i=-7;i<=7;i++)for(let j=-4;j<=4;j++){
    const width=Math.sqrt(.956**2-(.13*i)**2);
    const [x,z]=lane.at(lane.d-5.78-.093,-4.23+width*j*.236);
    const delta=[x-c.x,10+(c.y-11.56)+1.276+.13*i-c.y,z-c.z],d=hypot(...delta);
    const r=G.ray(eye,delta.map(v=>v/d),d+.025),name=r?.b.name??'sky';
    hits[name]=(hits[name]??0)+1;
    if(r&&name==='listen_10ArcadecwKit_lit_0'&&abs(r.t-d)<.004)ok++;
    count++;
  }
  return {samples:count,match:ok,hits};
}
function optics({control,L,geometry:{hash},check,before,geo,kit,lane,notes},mood){
  const w=L.world,shots=cameras(w,'city'),out={},move=L.cameraCollision(L.W);
  for(const name of ['stage07','arcade10','arcadeNear','arcadeBend','listenStreet']){
    const b14=kit.eyes[name+'-'+mood],actual=shots[name+'-'+mood];
    const prior=control&&b14&&{...b14,y:b14.y+.21};
    const c=actual??prior;
    if(!c){
      if(!control&&name!=='arcadeNear')check(false,'Missing '+name+'-'+mood);
      continue;
    }
    const eye=[c.x,c.y,c.z],correction=hypot(...move(eye,eye).map((v,i)=>v-eye[i]));
    const {sample,pixels}=screen(c,geo),t=out[name]={eye,mood:c.mood,frame:hash(pixels),correction,...sample};
    if(!control||name==='stage07'){
      check(c.dist===0&&c.mood===mood&&correction<=.025&&sample.near>.15&&!sample.close,name+' '+mood,t);
      if(b14){
        const keys=['x','z','dist','yaw','pitch','fov'];
        check(keys.every(k=>near(c[k],b14[k]))&&abs(c.y-b14.y)<=.25,'B14 pose '+name,c);
      }
    }
    if(name==='arcade10'){
      t.moon=moon(c,geo,lane);
      if(!control&&t.moon.match!==t.moon.samples)notes.push({key:mood+' moon visibility',...t.moon});
    }
    if(!control&&name==='listenStreet')check(sample.kit>50,'arcade visible from street',sample.kit);
    if(!control&&name==='stage07'&&t.frame!==before.views[mood][name].frame)notes.push('Changed '+mood+' stage07 raster');
  }
  return out;
}
function lighting({L,T,before,control,check,notes,geometry:{hash}},shots){
  const w=L.world,bank=w.lights.slice(),base=control?bank.length/12:before.views.lights.total;
  const out={total:bank.length/12,initial:hash(bank.subarray(0,base*12)),phases:{}};
  if(!control)check(out.initial===before.views.lights.initial,'initial inherited lamps',base);
  const eye=shots.stage07.eye;
  const cycle=[['day',.1,1.75],['night',.94,.55],['dayAgain',.1,1.75]];
  for(const [phase,windows,sky] of cycle){
    const state={windows,sky};
    w.air?.(state,{...state},eye,1);
    let writes=0;
    w.lamps(eye,(at,data)=>{
      assert(at>=0&&at%4===0&&at+data.byteLength<=bank.byteLength);
      bank.set(data,at/4);writes++;
    });
    assert(bank.every(Number.isFinite));
    const prior=hash(bank.subarray(0,base*12)),active=[];
    for(let i=base*12;i<bank.length;i+=12)if(bank[i+4]+bank[i+5]+bank[i+6]>1e-5)active.push(i/12);
    out.phases[phase]={prior,writes,extra:active.length};
    if(!control)check(prior===before.views.lights.phases[phase].prior,'inherited light bank '+phase);
  }
  if(!control){
    const samples=[];
    for(let i=base*12;i<bank.length;i+=12){
      const p=[...bank.slice(i,i+3)],above=T.ray(p,[0,1,0],.25),path=T.ray(p,[0,-1,0],bank[i+3]);
      samples.push({i:i/12,p,top:above?.t,path:path?.t});
    }
    const bad=samples.filter(t=>!t.top||t.top<.01||!t.path||t.path<.059);
    out.fixtureRange={above:min(...samples.map(t=>t.top??99)),below:min(...samples.map(t=>t.path??99))};
    out.fittings={count:samples.length,bad:bad.length,examples:bad.slice(0,3)};
    const count=w.shotsExtra['listenTix-day']?40:37;
    check(samples.length===count,'lighting count',samples.length);
    if(bad.length)notes.push({key:'downlights outside fit',count:bad.length});
  }
  return out;
}

export function visuals(ctx){
  const {L,T,control,before,check,geometry:{hash}}=ctx,w=L.world;
  const shots=cameras(w,'city');
  const originalKeys=control?Object.keys(shots):before.views.keys;
  const poses=hash(originalKeys.map(k=>[k,shots[k]]));
  if(!control)check(poses===before.views.poses,'previous cameras',originalKeys.length);
  const day=optics({...ctx,geo:T},'day'),lights=lighting(ctx,day);
  const D=w.data,initial=hash(D),writes=[];
  const engine={moveMany(i,a){
    assert(i>=0&&i*12+a.length<=D.length&&a.length%12===0&&a.every(Number.isFinite));
    D.set(a,i*12);writes.push([i,a.length/12,hash(a)]);
  }};
  w.lightWindows(engine,'night');
  const nightWrites=writes.slice();
  ready();
  const night=optics({...ctx,geo:truth(L,[],true)},'night');
  w.lightWindows(engine,'day');
  check(initial===hash(D),'windows did not return to day');
  const old=control?writes:writes.filter(r=>r[0]<before.views.copies);
  const inherited=hash(old);
  if(!control)check(inherited===before.views.inherited,'night or day animation slots');
  return {poses,keys:control?originalKeys:originalKeys.length,copies:w.copies,day,night,lights,inherited,
    nightWrites:nightWrites.length,dayWrites:writes.length-nightWrites.length};
}

// Independent continuous check alongside 10 cm floor/collision samples.
// Clip each active world-space triangle to the vertical prism above the
// nominal floor. Vertical fascia and thin crossbars count even if no probe
// happens to pass through a horizontal top or bottom face.
export function headroom(T,axis,floor=10.21){
  const set=new Set(),start=axis.at(0),issues=[],lowest={all:Infinity,gate:Infinity,tracks:Infinity};
  for(let i=0;i<=Math.ceil(axis.d);i++)for(const v of [-3,0,3])
    for(const body of T.list(...axis.at(min(i,axis.d),v)))set.add(body);
  const clip=(p,k,value,sign)=>{
    const a=[];
    for(let i=0;i<p.length;i++){
      const l=p[i],r=p[(i+1)%p.length],u=(l[k]-value)*sign,v=(r[k]-value)*sign;
      if(u>=0)a.push(l);
      if((u<0)!==(v<0))a.push(l.map((x,j)=>x+(r[j]-x)*u/(u-v)));
    }
    return a;
  };
  const bounds=[[0,0,1],[0,axis.d,-1],[1,-3,1],[1,3,-1],[2,.04,1],[2,7,-1]];
  let n=0,hits=0,faults=0;
  const minima={};
  for(const b of set){
    if(b.y1<floor+.04||b.y0>floor+7)continue;
    const {I,V,order}=b.skin;
    const point=k=>{
      const i=I[k]*6,u=V[i]*b.w,v=V[i+2]*b.d;
      const x=b.px+u*b.co+v*b.si-start[0],z=b.pz-u*b.si+v*b.co-start[1];
      return [axis.u[0]*x+axis.u[1]*z,axis.v[0]*x+axis.v[1]*z,b.py+V[i+1]*b.h-floor];
    };
    for(const i of order){
      n++;
      let p=[point(i),point(i+1),point(i+2)];
      for(const [key,v,dir] of bounds){p=clip(p,key,v,dir);if(!p.length)break}
      if(!p.length)continue;
      const at=Math.min(...p.map(t=>t[0])),end=Math.max(...p.map(t=>t[0])),h=min(...p.map(t=>t[2]));
      hits++;lowest.all=min(lowest.all,h);
      if(end>axis.d-6&&at<axis.d-2)lowest.gate=min(lowest.gate,h);
      if(end>8&&at<61)lowest.tracks=min(lowest.tracks,h);
      minima[b.name]=min(minima[b.name]??Infinity,h);
      if(h<5.299){
        faults++;
        if(issues.length<5)issues.push({name:b.name,at,end,h,pt:p.find(t=>t[2]===h)});
      }
    }
  }
  return {floor,bodies:set.size,n,hits,lowest,minima,faults,issues};
}
