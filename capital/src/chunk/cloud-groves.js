// Broken-canopy woodland on the basin rim. Clustered broadleaf crowns,
// gaps on steeper cuts and occasional taller emergents. Photo studies:
// https://www.straitstimes.com/singapore/environment/the-st-guide-to-visiting-singapores-nature-reserves
// https://www.discoverhongkong.com/eng/outdoors/top-10-easy-hikes.html
// Crown sizes, grove density and contour spacing are model estimates.
import {MESH,lay} from '../meshes.js';
import {tube} from './under-base.js';
const {PI,floor,max,min,sin,cos,abs,hypot}=Math;
const broad='cloudCanopy',high='cloudEmergent',low='cloudRegrowth';
function random(seed){
  let n=seed;
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}

// The close and distant silhouettes use the same root, shoulder and crown.
// The distant hull has twenty triangles plus a triangular tapered trunk.
// The leaf shader shades the lower trunk inside radius .052 as bark.
function crowns(name,tall,shrub=false){
  if(MESH[name])return;
  for(const far of [false,true]){
    const rand=random(tall?4849:3725),F=[];
    function face(a,b,c,d=c){
      F.push({P:[a.p,b.p,c.p,d.p],N:[a.n,b.n,c.n,d.n]});
    }
    function lobe(x,y,z,rx,ry,rz,count,twist){
      const ring=(Y,A,off)=>Array.from({length:count},(_,i)=>{
        const a=(i+off)*2*PI/count+twist;
        const u=cos(a),v=sin(a),r=A*(.9+.18*rand());
        const k=Y+.25*rand()-.124;
        const n=[u*A+.14*x,k+.24,v*A+.14*z],l=hypot(...n);
        return {p:[x+rx*r*u,y+k*ry,z+rz*r*v],n:n.map(s=>s/l)};
      });
      const lo=ring(-.431,.938,0),hi=ring(.453,.916,.5);
      const top={p:[x+rx*.132,y+ry,z-rz*.101],n:[.081,.982,-.077]};
      const base={p:[x-.079*rx,y-ry,z],n:[-.023,-.996,0]};
      for(let i=0;i<count;i++){
        const j=(i+1)%count;
        face(hi[i],top,hi[j]);face(lo[j],base,lo[i]);
        face(lo[i],hi[i],lo[j]);face(hi[i],hi[j],lo[j]);
      }
    }
    const shoulder=tall?.656:shrub?.503:.572;
    if(far){
      lobe(.028,shoulder,-.017,.481,1-shoulder,.489,5,.17);
      for(let k=0;k<3&&!shrub;k++){
        const p=i=>{
          const a=i*PI*2/3;
          return {p:[.024*cos(a),0,.024*sin(a)],n:[cos(a),0,sin(a)]};
        };
        face(p(k),{p:[.012,.573,.006],n:[0,1,0]},p(k+1));
      }
    }else if(shrub){
      // At the toe of the slope these are bushy, with foliage to the
      // ground. A low central head supports six sprays instead of a tree's
      // separate hierarchy of woody limbs.
      lobe(.026,.5,-.038,.336,.5,.34,6,.17);
      for(let i=0;i<6;i++){
        const a=i*2.39996+.413,u=cos(a),v=sin(a);
        const r=.207+.106*rand(),h=.374+.303*rand();
        const x=u*r,z=v*r;
        lobe(x,h,z,.178+.067*rand(),.215+.058*rand(),.221,4,a);
        const tip=(l,w,y)=>({p:[x+l*u-w*v,h+y,z+l*v+w*u],n:[u*.7,.63,v*.7]});
        face(tip(.092,0,.041),tip(.168,.092,.111),
          tip(.247,0,.196),tip(.157,-.08,.158));
      }
    }else{
      lobe(.027,shoulder+.102,-.061,.297,.899-shoulder,.323,7,.17);
      const fork=tall?.352:.192;
      const centre=[.016,fork,.009];
      tube(F,[[0,0,0],centre,[.02,shoulder+.052,0]],t=>.022-.014*t,5);
      // Individual lateral leaders carry secondary lobes. The smaller
      // upper sprays soften the contour without a second green shell.
      for(let i=0;i<8;i++){
        const a=i*2.39996+.413,u=cos(a),v=sin(a);
        const r=.186+.166*rand(),h=shoulder-.144+.275*rand();
        const x=u*r,z=v*r;
        const spread=.155+.095*rand();
        lobe(x,h,z,spread,.142+.091*rand(),spread*.94,5,a);
        // Taper each leader into its lobe. Its tip and end cap are
        // buried, so only a triangular near ring is needed here.
        const tip={p:[x,h,z],n:[u,0,v]};
        const root=k=>{
          const b=k*2*PI/3,c=cos(b),s=sin(b),n=[v*c-u*s,s,-u*c-v*s];
          return {p:centre.map((q,j)=>q+.013*n[j]),n};
        };
        const A=root(0),B=root(1),C=root(2);
        face(A,B,tip);face(B,C,tip);face(C,A,tip);
        for(let j=0;j<4;j++){
          const angle=a+(rand()-.5)*2.3,dx=cos(angle),dz=sin(angle);
          const ht=h+.186*rand()-.054;
          const px=x+.154*dx,pz=z+.154*dz;
          const p=(l,w,y)=>({p:[px+dx*l-dz*w,y,pz+dz*l+dx*w],n:[dx*.7,.63,dz*.7]});
          const A=p(-.052,0,ht-.007),B=p(.034,-.044,ht+.023),
            C=p(.104,0,ht+.043*rand()),D=p(.041,.046,ht+.033);
          face(A,D,C,B);
        }
      }
    }
    lay(name+(far?'~':''),F);
  }
}

export function groves(w,put,land,clear,plan,mouths){
  const at=typeof land==='function'?land:land.at;
  crowns(broad,false);crowns(high,true);crowns(low,false,true);
  // Existing per-tile LOD chooses a more detailed crown only near the
  // hillside. Long shadow maps use the same light proxy as the horizon.
  const simple=w.simple??={};
  simple[broad]=438;simple[high]=466;simple[low]=306;
  const plots=plan.plots.filter(p=>p.z>8040||p.z<5730);
  const grid=new Map(),cell=(i,j)=>i*4096+j;
  function record(x,z,r){
    const k=cell(floor(x/20),floor(z/20));
    if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push([x,z,r]);
  }
  for(const [x,z,,h] of plan.plants)if(z>8040||z<5730)record(x,z,min(7,h*.44));
  function free(x,z,r){
    const u=floor(x/20),v=floor(z/20);
    for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
      const row=grid.get(cell(i,j));
      if(row)for(const p of row)if((p[0]-x)**2+(p[1]-z)**2<(p[2]+r)**2)return false;
    }
    return true;
  }
  function reserved(x,z,r,verge=false){
    if(clear(x,z)<r+9||plan.street(x,z)<r+6)return true;
    for(const p of mouths){
      const u=x-p.x,v=z-p.z;
      const a=u*p.dx+v*p.dz;
      if(a>(verge?40:68)+r||a< -148-r)continue;
      if(abs(u*p.dz-v*p.dx)<p.half+(verge?16:26)+r+.32*max(0,-a))return true;
    }
    for(const p of plots)if(abs(p.z-z)<r+55&&abs(p.x-x)<r+55&&
      hypot(p.x-x,p.z-z)<hypot(p.width,p.depth)*.5+r+13)return true;
    return false;
  }
  // Independent local streams. Lay out drifts along contours rather than
  // uniform carpet scatter. The two sides have different patch sizes and
  // three foliage tones per stand to suggest uneven ages and exposure.
  for(const south of [true,false]){
    const rand=random(south?783411:839275);
    for(let i=0;i<(south?327:116);i++){
      const x=(rand()-.5)*(south?4160:3370),z=south?8242+rand()*1135:4450+rand()*924;
      const height=at(x,z);
      if(height<10.75||height>595)continue;
      const gx=at(x+18,z)-at(x-18,z),gz=at(x,z+18)-at(x,z-18);
      const a=Math.atan2(gx,-gz)+.66*(rand()-.5),c=cos(a),s=sin(a);
      const length=63+rand()*111,spread=26+rand()*62;
      const warm=rand()*.67+.33*(.5+.5*sin(x/204+cos(z/146)));
      const age=.784+rand()*.344;
      for(let j=0;j<32;j++){
        const u=(rand()+rand()-1)*length,v=(rand()+rand()-1)*spread;
        const X=x+u*c-v*s,Z=z+u*s+v*c;
        if(south?Z<8110:Z>5520)continue;
        const y=at(X,Z);
        if(y<11.34||y>625)continue;
        const steep=hypot(at(X+7,Z)-at(X-7,Z),at(X,Z+7)-at(X,Z-7))/14;
        if(steep>.984||steep>.6&&rand()<(steep-.6)*2.48)continue;
        const top=rand()<.15&&steep<.55;
        const rise=(top?22+rand()*7:11+rand()*11)*age;
        const height=rise*(1-.23*steep-.105*min(y/440,1));
        const scale=height*(top?.611+rand()*.196:.783+rand()*.349);
        const width=scale*(.912+.166*rand()),depth=scale*(.873+.173*rand());
        const gap=min(8.4,.295*scale);
        if(!free(X,Z,gap)||reserved(X,Z,.635*max(width,depth)))continue;
        const sun=.802+.37*rand()+.09*steep;
        const tone=min(1,warm*.69+.31*rand()+.07*steep);
        const color=[sun*(.031+.072*tone*tone),sun*(.103+.095*tone),sun*(.06+.016*rand()-.021*tone)];
        // A small inset seats the entire foot on inclined triangles, also
        // after Float32 placement. Only the roots penetrate the surface.
        put(top?high:broad,X,y-.184-.022*max(width,depth)*steep,Z,
          width,height,depth,'leaf',color,{rot:rand()*2*PI,near:4200,seed:rand()});
        record(X,Z,gap);
      }
    }
  }
  // Pioneer shrubs on the soil over the rear of the cutting and on
  // the flanks only. Leave the headwall, fans and all wing walks clear.
  const rand=random(16892);
  for(const p of mouths){
    if(p.z<8500||p.x>1000)continue;
    for(let i=0;i<28;i++){
      const roof=i<10;
      const t=roof?54+rand()*53:-106+rand()*146;
      const b=roof?(rand()-.5)*89:
        (i%2?1:-1)*(p.half+23+rand()*41+.32*max(0,-t));
      for(let j=0;j<16;j++){
        const u=b+(rand()+rand()-1)*21,a=t+(rand()+rand()-1)*16;
        const x=p.x+p.dz*u+p.dx*a,z=p.z-p.dx*u+p.dz*a;
        const y=at(x,z),steep=hypot(at(x+2,z)-at(x-2,z),at(x,z+2)-at(x,z-2))/4;
        if(steep>1.01||y<9.8||roof&&y<p.y+15)continue;
        const h=1.45+rand()**2*5.2,width=h*(.898+rand()*.75),r=width*.66;
        if(!free(x,z,r*.49)||reserved(x,z,r,true))continue;
        const tone=rand(),color=[.033+.077*tone,.126+.091*tone,.056+.023*rand()];
        put(low,x,y-.184-.025*width*steep,z,width,h,width*.866,'leaf',color,
          {rot:rand()*2*PI,near:965,seed:rand()});
        record(x,z,r*.49);
      }
    }
  }
}
