// Cars that drive the wide roads round the camera: they keep their lane, keep their distance, wait at red and stop for a drone in front of them.
import T from './traffic.json';
const N=190,NEAR=150,FAR=390,LANE={h:[3.4,7,10.4],a:[1.75,5.15,8.5],s:[2.4]},SPEED={h:25,a:13.5,s:10.5};
const MIX=['carSedan','carHatch','carSuv','carEstate','carSedan','vanPanel','carTaxi','carHatch','carMicro','carPickup','carSuv','carCoupe','truckSmall','carSedan','bus','carEstate','carTaxi','lorry','carHatch','carRoadster'];
const PAINT=[0xe9e7e0,0xe9e7e0,0x2a2c30,0x2a2c30,0x8b9196,0xb9bdc0,0x9e2f2a,0x2f4d78,0x3c5a4a,0xc9b48c,0x6c7f92,0xd08a3a],BUS=[0x2f6f8f,0xb5483a,0x3f7d5a];
export function traffic(near,W){
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const names=Array.from({length:N},(_,i)=>MIX[i%MIX.length]),M=near.movers(names),R=T.roads.map(r=>({...r,m:r.p.length/3-1,len:(r.p.length/3-1)*r.d,stops:[]}));
 // phase: one road of a crossing goes while the other waits; an all-red pause sits between
 T.cross.forEach(([i,a,wa,j,b,wb],n)=>{const o=(n*7.3)%30;R[i].stops.push({s:a,w:wb+4,o,g:0,j,b,half:wb});R[j].stops.push({s:b,w:wa+4,o,g:1,j:i,b:a,half:wa})});R.forEach(r=>r.stops.sort((p,q)=>p.s-q.s));
 const red=(q,t)=>{const x=(t+q.o+(q.g?15:0))%30;return x>11.5};
 const at=(r,s,o,out)=>{const f=Math.max(0,Math.min(r.m-1e-6,s/r.d)),i=Math.floor(f),k=f-i,p=r.p,a=i*3,x0=p[a],y0=p[a+1],x1=p[a+3],y1=p[a+4],L=Math.hypot(x1-x0,y1-y0)||1;out.ux=(x1-x0)/L;out.uy=(y1-y0)/L;out.x=x0+(x1-x0)*k+out.uy*o;out.y=y0+(y1-y0)*k-out.ux*o;out.h=p[a+2]+(p[a+5]-p[a+2])*k;out.g=(p[a+5]-p[a+2])/L;return out};
 // points along all roads, by 200 m square, to find places for new cars
 const G=new Map();R.forEach((r,i)=>{for(let s=10;s<r.len-10;s+=20){const q=at(r,s,0,{}),k=Math.floor(q.x/200)+'_'+Math.floor(q.y/200);(G.get(k)||G.set(k,[]).get(k)).push([i,s,q.x,q.y])}});
 const cars=names.map((n,i)=>{const p=near.kinds[n],long=n==='bus'?6:n==='lorry'?5:n==='truckSmall'?3.3:2.5;M.F.set([0,0,0,0,1,1,1,i*5%997],i*12);M.I[i*12+8]=n==='bus'?BUS[i%3]:n==='carTaxi'?0xe2b23a:PAINT[Math.floor(rnd()*PAINT.length)];M.F[i*12+10]=n==='bus'?360:280;M.show(i,false);return{on:false,long,half:long,wide:(p?.solid?.[0]??1),deep:(p?.solid?.[1]??long),tall:(p?.solid?.[2]??1.5),kg:{bus:11000,lorry:9000,truckSmall:3500,vanPanel:2000}[n]||1350}}),q={};
 const lists=new Map(),key=c=>c.r*64+c.lane*2+(c.dir>0?1:0);
 function place(c,x,y,fresh){const a=Math.floor(x/200),b=Math.floor(y/200);for(let n=0;n<6;n++){const L=G.get((a+Math.floor(rnd()*5)-2)+'_'+(b+Math.floor(rnd()*5)-2));if(!L)continue;const e=L[Math.floor(rnd()*L.length)],d=Math.hypot(e[2]-x,e[3]-y);if(d>FAR-20||d<(fresh?25:NEAR))continue;const r=R[e[0]],o=LANE[r.k];c.r=e[0];c.s=e[1];c.dir=rnd()<.5?1:-1;c.lane=c.long>4?o.length-1:Math.floor(rnd()*o.length);
   if((lists.get(key(c))||[]).some(k=>Math.abs(k.s-c.s)<c.long+k.long+8)||r.stops.some(k=>Math.abs(k.s-c.s)<k.w+6))continue;c.top=SPEED[r.k]*(.85+rnd()*.3);c.v=c.top*.8;c.on=true;c.x=NaN;c.lag=0;c.wait=c.ox=c.oy=c.oa=c.sx=c.sy=c.sa=0;return}}
 let was=[1e9,1e9];
 // moving cars as solid boxes, and the shove a heavy vehicle gives them
 const bodies=[];function solidBodies(ex,ey){bodies.length=0;for(const c of cars){if(!c.on||c.x!==c.x||Math.hypot(c.px-ex,c.py-ey)>45)continue;const b=c.body||={moving:true},y=c.yaw,k=Math.cos(y),s=Math.sin(y),w=c.wide,d=c.deep,X=Math.abs(w*k)+Math.abs(d*s),Z=Math.abs(w*s)+Math.abs(d*k);b.cx=c.px;b.cz=-c.py;b.c=k;b.s=s;b.hw=w;b.hd=d;b.x0=b.cx-X;b.x1=b.cx+X;b.z0=b.cz-Z;b.z1=b.cz+Z;b.y0=c.h-.1;b.y1=c.h+c.tall;b.car=c;bodies.push(b)}}
 function bump(p,v,M,r,events){for(const b of bodies){const c=b.car;if(c.wait>2.6)continue;const dx=p[0]-b.cx,dz=p[2]-b.cz,u=dx*b.c-dz*b.s,w=dx*b.s+dz*b.c,gu=Math.max(0,Math.abs(u)-b.hw),gw=Math.max(0,Math.abs(w)-b.hd);if(Math.hypot(gu,gw)>r+.45||p[1]<b.y0-r||p[1]>b.y1+r)continue;const l=Math.hypot(dx,dz)||1,into=-(v[0]*dx+v[2]*dz)/l;if(into<2)continue;const k=1.2*M/(M+c.kg),vx=v[0]*k,vz=v[2]*k;if(Math.hypot(vx,vz)<.35){c.wait=Math.max(c.wait||0,1);continue}c.sx=(c.sx||0)+vx;c.sy=(c.sy||0)-vz;c.sa=(c.sa||0)+clampTurn((dx*v[2]-dz*v[0])/l*k*.12);c.wait=4;events.push({k:'clang',p:[...p],e:Math.min(400,.5*M*into*into*.01)})}}
 const clampTurn=a=>Math.max(-1.6,Math.min(1.6,a));
 function shove(c,dt){if(!(c.wait>0)&&!c.ox&&!c.oy&&!c.oa)return;if(c.wait>0){c.wait-=dt;const s=Math.hypot(c.sx||0,c.sy||0);if(s>0){const k=Math.max(0,s-7*dt)/s,X=(c.ox||0)+c.sx*dt,Y=(c.oy||0)+c.sy*dt;c.sx*=k;c.sy*=k;if(Math.hypot(X,Y)<4&&!W.hard(c.x+X,-c.y-Y,c.h+.7,c.h+1.1)){c.ox=X;c.oy=Y}else c.sx=c.sy=0}c.oa=(c.oa||0)+(c.sa||0)*dt;c.sa=(c.sa||0)*Math.exp(-3*dt)}
  else{const k=Math.exp(-1.1*dt);c.sx=c.sy=c.sa=0;c.ox*=k;c.oy*=k;c.oa*=k;if(Math.hypot(c.ox,c.oy)<.03&&Math.abs(c.oa)<.01)c.ox=c.oy=c.oa=0}}
 return{cars,bodies,bump,get count(){return cars.filter(c=>c.on).length},step(dt,t,eye,driving){if(!near.on)return;const ex=eye[0],ey=-eye[2],fresh=Math.hypot(ex-was[0],ey-was[1])>150;was=[ex,ey];
  if(eye[1]>1500){cars.forEach((c,i)=>{c.on=false;M.show(i,false)});M.send();return}
  lists.clear();for(const c of cars)if(c.on){const k=key(c);(lists.get(k)||lists.set(k,[]).get(k)).push(c)}for(const L of lists.values())L.sort((a,b)=>a.dir*(b.s-a.s));
  for(const L of lists.values())L.forEach((c,n)=>{const r=R[c.r];let gap=1e9;if(n)gap=(L[n-1].s-c.s)*c.dir-L[n-1].long-c.long-2;
   for(const k of r.stops){const d=(k.s-c.s)*c.dir-k.w-c.long;if(d>-1.5&&d<60&&red(k,t))gap=Math.min(gap,d)}
   if(driving&&c.x===c.x){const dx=ex-c.x,dy=ey-c.y,f=dx*c.fx+dy*c.fy,l=Math.abs(dx*c.fy-dy*c.fx);if(Math.abs(f)<=c.long+2.5&&l<c.wide+1.7&&l>c.wide&&Math.abs(eye[1]-c.h)<5)gap=Math.min(gap,.2+Math.max(0,c.v-6)*.3);if(f>0&&f<30&&l<3&&Math.abs(eye[1]-c.h)<7)gap=Math.min(gap,f-c.long-3)}
   const want=Math.min(c.top,Math.sqrt(Math.max(0,gap)*2*2.8));c.v+=Math.max(-7*dt,Math.min(1.9*dt,want-c.v));if(gap<.3||c.wait>0)c.v=0;c.s+=c.v*dt*c.dir;
   if(c.s<2||c.s>r.len-2){ // the road ends: turn right into the one it meets
    const e=r.stops.find(k=>Math.abs(k.s-c.s)<k.w+6);if(!e){c.on=false;return}const was=at(r,c.s,0,{}),o=R[e.j],u=at(o,e.b,0,{}),rx=was.uy*c.dir,ry=-was.ux*c.dir;c.dir=u.ux*rx+u.uy*ry>0?1:-1;c.r=e.j;c.s=e.b;c.lane=LANE[o.k].length-1;c.top=SPEED[o.k];c.v=Math.min(c.v,6);c.lag=1.6}});
  cars.forEach((c,i)=>{if(!c.on){place(c,ex,ey,fresh);if(!c.on){M.show(i,false);return}}
   const r=R[c.r];at(r,c.s,LANE[r.k][c.lane]*c.dir,q);if(Math.hypot(q.x-ex,q.y-ey)>FAR+30){c.on=false;M.show(i,false);return}
   const fx=q.ux*c.dir,fy=q.uy*c.dir;if(c.x!==c.x){c.x=q.x;c.y=q.y;c.h=q.h;c.fx=fx;c.fy=fy;c.fix=0}
   if(c.lag>0){c.lag-=dt;const k=1-Math.exp(-3.2*dt);c.x+=(q.x-c.x)*k;c.y+=(q.y-c.y)*k;c.fx+=(fx-c.fx)*k;c.fy+=(fy-c.fy)*k}else{const k=1-Math.exp(-12*dt);c.x=q.x;c.y=q.y;c.fx+=(fx-c.fx)*k;c.fy+=(fy-c.fy)*k}
   // near you the wheels follow the ground as it is drawn
   if(((i+Math.floor(t*60))&3)===0&&Math.hypot(q.x-ex,q.y-ey)<140){const f=W.bare(c.x,-c.y,q.h+1,.3);c.to=Math.abs(f-q.h)<1.2?f-q.h:0}c.fix+=((c.to||0)-c.fix)*Math.min(1,dt*8);c.h=q.h+c.fix;
   const F=M.F,j=i*12;shove(c,dt);c.px=c.x+(c.ox||0);c.py=c.y+(c.oy||0);c.yaw=Math.atan2(c.fx,-c.fy)+(c.oa||0);F[j]=c.px;F[j+1]=c.h;F[j+2]=-c.py;F[j+3]=c.yaw;F[j+11]=q.g*c.dir;M.show(i,true)});solidBodies(ex,ey);M.send()}};
}
