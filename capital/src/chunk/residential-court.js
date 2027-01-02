// A back lane with working doors. The backs are chosen from the opposite
// street's plots. Never move the houses, paint across a corner or take a
// private landing out into a narrow passage.
import {frame} from './room-sites.js';
import {kit,stone,metal,steel,mist,shade} from './room-kit.js';
import { frontage,systems,rooftop,serviceGate } from './wanhua.js';
import {MESH,lay} from '../meshes.js';
const {abs,sin,cos,round,min,max,PI,hypot}=Math;

// Raked porch beams in a unit cube. Expose all four faces for views from
// below. Rotate around Y on alternate storeys so landings line up.
function rail(){
  if(MESH.inRake)return;
  const F=[],quad=(a,b,c,d,n)=>F.push({P:[a,b,c,d],N:[n,n,n,n]});
  const left=[[-.5,0,-.5],[-.5,0,.5],[-.5,.024,.5],[-.5,.024,-.5]];
  const right=left.map(([x,y,z])=>[-x,y+.976,z]);
  quad(...left,[-1,0,0]);quad(...right.slice().reverse(),[1,0,0]);
  const normals=[[.698,-.716,0],[0,0,1],[-.698,.716,0],[0,0,-1]];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(left[i],right[i],right[j],left[j],normals[i]);
  }
  lay('inRake',F);
}
export function court(world,f,S,parent){
  if(S.biome!=='city'||f.type!=='home')return;
  const D=world.data,plots=[];
  for(const batch of world.draws){
    if(batch.mesh!=='box'||batch.tenant||batch.mover)continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      const x=D[i],z=D[i+2],w=D[i+4],h=D[i+5],d=D[i+6],base=D[i+1];
      if(abs(x-f.x)>38||abs(z-f.z)>38||w<5.36||w>14||d<5||d>32||h<3||base<f.y-.68||base>f.y+4)continue;
      let a=D[i+3];
      if(abs(sin(a-f.a))>.061)continue;
      if(cos(a-f.a)>0)a+=PI;
      const site=frame(x+sin(a)*d*.5,base,z+cos(a)*d*.5,a);
      const [u,v]=f.local(site.x,site.z);
      if(u< -17.1||u>30||v<8.65||v>14.2)continue;
      // Retain the deeper balconies of the adjacent block. Only its
      // unoccupied plinth faces this passage.
      if((u< -11.5||u>23)&&base>f.y+.72)continue;
      plots.push({site,u,v,w,h,base});
    }
  }
  // Only the first visible wall in any vertical slice. Pair shop plinths
  // with the flats overhead and avoid overlaying setbacks behind them.
  const seen=[];
  for(const p of plots.sort((a,b)=>a.v-b.v)){
    const {site,u,v,w,h,base}=p;
    if(seen.some(q=>abs(q.u-u)<(w+q.w)*.5-.12&&min(q.base+q.h,base+h)>max(q.base,base)+.06))continue;
    seen.push(p);
    const K=kit(site,63,{...S,H:-1}),{b,emit}=K;
    const [ex,ez]=site.local(...f.at(S.offset*.8,7.96));
    const clear=depth=>hypot(max(0,abs(ex)-w*.5),max(0,ez-depth))>.744;
    if(!clear(.39))continue;
    const ht=min(h,u>23?2.731:26),floors=max(1,round(ht/3.29)),rise=ht/floors;
    const stairs=u>0&&u<10&&w>=7.45&&h>8&&clear(2.526);
    const params={...p,ht,floors,rise,stairs,clear,ground:base<f.y+1};
    if(u>23)serviceGate(K,params);
    else frontage(K,params);
    if(stairs){
      rail();
      const run=w-3.53,landing=(run+1.525)*.5;
      const concrete=[.341,.352,.323],railColor=[.081,.146,.125];
      for(let j=0;j<floors;j++){
        const s=j%2?-1:1,y=j*rise;
        // The stair doubles back on the outside of the uphill flight.
        // The two landings span both runs to keep the turn clear.
        if(j<floors-1){
          const n=Math.ceil(rise/.166),z=s>0?.913:2.014;
          for(let t=0;t<n;t++){
            const X=s*((t+.5)/n-.5)*run,Y=y+.105+(t+1)*rise/n;
            b(X,Y,z,run/n+.009,.047,.923,concrete,stone);
            b(X-s*(run/n-.023)*.5,Y+.023,z,.029,.027,.924,shade(steel,.427),metal);
            b(X,Y+.016,z+.446,.04,.962,.041,railColor,metal);
            if(s<0)b(X,Y+.016,z-.446,.04,.962,.041,railColor,metal);
          }
          for(const zz of [z-.479,z+.479]){
            emit('inRake',0,y+.114,zz,run,rise+.065,.077,steel,metal,s===1?0:PI);
            emit('inRake',0,y+1.119,zz,run,rise+.075,.045,mist,metal,s===1?0:PI);
          }
        }
        for(const q of [-1,1]){
          b(q*landing,y+.007,1.322,1.536,.146,2.382,concrete,stone);
          if(j||q===1){
            b(q*landing,y+1.119,2.462,1.536,.074,.078,mist,metal);
            for(let k=1;k<=7;k++)b(q*landing-.761+k*.191,y+.149,2.455,.032,.976,.036,railColor,metal);
            b(q*landing,y+.335,2.455,1.536,.035,.038,railColor,metal);
          }
          b(q*(landing+.716),y+1.116,1.321,.067,.076,2.31,mist,metal);
          b(q*(landing+.716),y+.435,1.321,.033,.033,2.31,railColor,metal);
        }
      }
      for(const q of [-1,1])for(const a of [w*.5-1.765,w*.5-.291])
        b(q*a,0,2.49,.103,ht-rise+1.182,.091,railColor,metal);
    }
    systems(K,params);
    if(!stairs&&u>11&&u<18&&h>14&&h<19&&base>f.y+2.7)rooftop(world,K,params);
    // Keep the cull bounds of low and upper floors together at each
    // address. The optional rooftop tanks are part of the same full batch.
    for(const [k,g] of K.groups){
      const id='lane'+round(u/6)+'-'+k,old=parent.groups.get(id);
      const low=min(base,old?.low??base),high=max(base+ht+3.34,old?.high??base);
      const bounds={x:site.x,y:(low+high)*.5,z:site.z,r:hypot(w*.5+.37,(high-low)*.5,2.53)};
      if(old&&hypot(old.bounds.x-site.x,old.bounds.z-site.z)<.18){
        old.rows.push(...g.rows);
        Object.assign(old,{low,high,bounds});
      }else{
        Object.assign(g,{low:base,high:base+ht+3.34,bounds});
        parent.groups.set(old?id+'-'+seen.length:id,g);
      }
    }
    if(u>11&&u<18&&h>14&&base>f.y+2.7){
      f.special={...f.special,walkups:[u-5.344,6.48,2.047,-126,-19,76]};
    }
  }
}
