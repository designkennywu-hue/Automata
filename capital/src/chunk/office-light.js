// Permit daylight only on an exposed edge of the actual host. The zone
// behind a high window must be clear of the next building or upper wing.
// +v is the street, whose existing two-storey facade stays in place.
import {ink,bronze,steel,paper,mist,wood,metal,brass,stone} from './room-kit.js';
const {abs,cos,sin,ceil}=Math;
export function lightSurvey(world,f,V){
  const {w,d,back,H,wing}=V, {L,B,i:host}=f.host;
  let rear=B-d<.82&&H>=7.68,side=wing<.55&&H>7.3;
  const D=world.data,skins=[];
  let sill=1.191;
  for(const batch of world.draws){
    if(batch.mesh!=='box'||batch.mover||batch.tenant)continue;
    for(let k=batch.first*12;k<(batch.first+batch.count)*12;k+=12){
      if(k===host||D[k+1]>=f.y+H||D[k+1]+D[k+5]<f.y+1.24||D[k+5]<.181)continue;
      if(abs(D[k]-f.x)>85||abs(D[k+2]-f.z)>85)continue;
      const [x,z]=f.local(D[k],D[k+2]),a=D[k+3]-f.a;
      const s=abs(sin(a)),c=abs(cos(a));
      const dx=.5*(D[k+4]*c+D[k+6]*s),dz=.5*(D[k+6]*c+D[k+4]*s);
      // An applied curtain layer on this host can be trimmed above the
      // gallery. A neighbouring volume, even on the same grid, cannot.
      if((D[k+7]&15)===2&&abs(x)<.085&&s<.011&&dz<=.18&&dx<w*.5&&
          abs(z+dz-(back-B+d))<.082&&D[k+1]>f.y+3&&D[k+1]<f.y+5&&
          D[k+1]+D[k+5]>f.y+H+.4){
        skins.push(k);continue;
      }
      if(x+dx>L*.5-.09&&x-dx<L*.5+3.65&&z+dz>back-1&&z-dz<3.6){
        sill=Math.max(sill,D[k+1]+D[k+5]-f.y+.169);
        if(sill>H-2.04)side=false;
      }
      if(z-dz<back&&z+dz>back-3.65&&abs(x)<w*.5+dx&&D[k+1]+D[k+5]>f.y+5.03)rear=false;
      if(!side&&!rear)return {rear,side};
    }
  }
  if(rear)for(const i of skins){
    const top=D[i+1]+D[i+5];
    D[i+1]=f.y+H-.578;
    D[i+5]=top-D[i+1];
  }
  return {rear,side,sill};
}
export function windowWall(f,K,V,side){
  const {b,lit}=K,{w,d,H,back,center,wing}=V,{L,B,y}=f.host;
  const span=side?d:w,depth=(side?wing:B-d)+.172,low=side?V.daylight.sill:5.184,high=H-.735;
  const face=side?w/2-.172:back+.172;
  const edge=side?center:0;
  const wall=(s,y,z,W,h,D,...args)=>side?
    b(face+z,y,edge+s,D,h,W,...args):b(s,y,face-z,W,h,D,...args);
  const color=side?[.481,.422,.334]:paper;
  wall(0,y-f.y,depth/2,span,low+f.y-y,depth,color,stone);
  wall(0,high,depth/2,span,H-high,depth,color,stone);
  const n=ceil((span-1.054)/1.56),pitch=(span-1.054)/n;
  for(const q of [-1,1]){
    wall(q*(span/2-.264),low,depth/2,.528,high-low,depth,color,stone);
    wall(0,q>0?high-.085:low-.049,depth/2,span-.921,.114,depth+.279,mist,stone);
  }
  for(let i=0;i<=n;i++){
    const s=(i-n/2)*pitch;
    wall(s,low,depth/2,.072,high-low,depth+.108,ink,metal);
    wall(s,low,depth+.074,.041,high-low,.047,bronze,brass);
    if(side&&i<n){
      // Exterior solar fins and partial privacy blinds cast actual shadows.
      const h=.33+((i*7)%4)*.243;
      wall(s,low,depth+.23,.088,high-low,.395,steel,metal);
      wall(s+pitch/2,high-h,.018,pitch-.078,h,.063,[.47,.414,.344],wood);
      wall(s+pitch/2,high-h-.041,.018,pitch-.08,.038,.082,ink,metal);
    }
  }
  if(side&&low<2.12){
    wall(0,3.687,.141,span-.917,.142,.291,ink,metal);
    wall(0,2.224,.038,span-.901,.047,.105,bronze,brass);
  }else if(!side)lit(0,high+.056,back+.229,w-.77,.05,.049,paper,1.42);
}
