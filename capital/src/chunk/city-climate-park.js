import {MESH,lay} from '../meshes.js';
import {holds,nearEdge} from '../fabric.js';

// The northern parcel tapers by 41 metres. Keep the east avenue direct and let
// the west woodland path follow the slope of the street. All survey dimensions
// below are metres from the northwest corner of the bounding box.
const X=260,Z=5820;
const {PI,sin,cos,hypot,atan2,min,max,abs}=Math;
const world=([x,z])=>[X+x,Z+z];
const chalk=[.754,.755,.701],zinc=[.204,.251,.25],cedar=[.327,.154,.06];
const noise=(x,z=0)=>abs(sin(53.12*x+z*27.19)*43758.55)%1;

// An inverted, scalloped parasol. The radial seams are structural ribs on the
// underside. Three instances share one membrane, one rib mesh and one post.
function parasol(){
  if(MESH.rainFlower)return;
  const skin=[],ribs=[];
  const point=(t,r)=>[r*sin(t),.94*Math.sqrt((r-.022)/.478)+.06*cos(10*t)*r*2,r*cos(t)];
  const face=(faces,a,b,c,d)=>{
    const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]);
    const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-v[(i+1)%3]*u[(i+2)%3]),l=hypot(...n)||1;
    faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/l))});
  };
  for(let j=0;j<60;j++){
    const a=j*PI/30,b=(j+1)*PI/30;
    for(let k=0;k<5;k++){
      const r=.022+.478*(k/5)**2,s=.022+.478*((k+1)/5)**2;
      const A=point(a,r),B=point(b,r),C=point(b,s),D=point(a,s);
      face(skin,A,B,C,D);
      face(skin,D,C,B,A);
      if(j%3===0){
        const low=([x,y,z])=>[x,y-.063,z],E=point(a+.012,r),F=point(a+.012,s);
        face(ribs,A,D,low(D),low(A));
        face(ribs,low(E),low(F),F,E);
        face(ribs,low(A),low(D),low(F),low(E));
      }
    }
    const lip=t=>{const [x,y,z]=point(t,.5);return [x,y-.046,z];};
    face(ribs,lip(a),lip(b),point(b,.5),point(a,.5));
  }
  lay('rainFlower',skin);
  lay('rainRib',ribs);
}
function shade(kit,put,y,x,z,diameter,h){
  const f=kit.frame(x,y,z,0);
  f(0,0,0,.52,h+.14,.52,'metal',zinc,510,'cyl');
  f(0,h-.08,0,.73,.18,.73,'glow',[.96,.772,.536],210,'cyl');
  for(const [mesh,mat,col,r] of [['rainFlower','plain',chalk,1140],['rainRib','metal',zinc,245]])
    put(mesh,x,y+h,z,diameter,2.9,diameter,mat,col,{seed:.563,near:r});
  f(0,.015,0,3.25,.336,3.25,'stone',zinc,415,'cyl');
  f(0,.35,0,3.6,.14,3.6,'wood',cedar,415,'cyl');
  f(0,.49,0,.86,.093,.86,'metal',zinc,136,'cyl');
}

// A sequence of progressively rotated light gates. The two rows leave a
// continuous clear slot along the axis, open on both sides for sightlines.
function spectrum(kit,y){
  const tones=[[.021,.135,.17],[.025,.39,.348],[.29,.531,.229],[.78,.464,.062],[.73,.123,.05]];
  for(let j=0;j<=24;j++){
    const t=j/24,phase=2*PI*t,u=t*(tones.length-1),k=min(tones.length-2,Math.floor(u));
    const color=tones[k].map((v,i)=>v+(tones[k+1][i]-v)*(u-k));
    const f=kit.frame(X+129,y+.035,Z+158+j*1.45,.47*sin(phase));
    const height=4.27+1.28*sin(phase*1.5),width=8.7+1.5*cos(phase);
    for(const side of [-1,1]){
      const offset=width*.5*side;
      f(offset,0,0,.19,height,.35,'metal',color,620);
      f(offset,0,0,.25,.32,.41,'stone',zinc,150);
      f(offset-.098*side,.51,0,.017,height-.66,.034,'glow',chalk,90);
    }
    f(0,height,0,width+.19,.195,.35,'metal',color,620);
  }
}

function distance(x,z,points){
  let d=Infinity;
  for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],a=points[i][0]-u,b=points[i][1]-v;
    const t=max(0,min(1,((x-u)*a+(z-v)*b)/(a*a+b*b||1)));
    d=min(d,hypot(x-u-t*a,z-v-t*b));
  }
  return d;
}
export function climatePark({c,y,put,site,kit,flip}){
  const {curve,strip,panel}=site;
  const plan=c.publicPark;
  plan.name='Rainlight Greenway';
  const gate=(e,t)=>{const [x,z]=site.gate(e,t);return [x-X,z-Z];};
  const walk=(controls,width,material='parkStone',dy=.031,smooth=true)=>
    site.path(smooth?curve(controls.map(world)):controls.map(world),width,material,dy);

  // Variable bank widths give the rill quiet pools and shallow narrows at
  // three crossings. Both the map and the visible water get the same shore.
  const course=curve([[88,52,0],[87,56,6],[80,70,5],[85,86,7],[79,104,4],
    [68,116,5],[73,135,11],[59,154,6],[62,171,8],[69,179,6],[70,182,4],[70,183.5,0]],7);
  const bank=side=>course.map(([x,z,w])=>world([x+w*side,z]));
  const west=bank(-1),east=bank(1);
  plan.water=[[...west,...east.slice(1,-1).reverse()]];
  for(let i=1;i<west.length;i++)site.pave([west[i-1],east[i-1],east[i],west[i]],'pond',.031);
  for(const side of [west,east]){
    strip(side,1.58,'parkBed',.034);
    strip(side,.54,'shore',.039);
  }
  const avenue=walk([gate(2,.792),[129,39],[129,72],[129,104],[129,142],[129,200],gate(0,.15)],6.4,'parkStone',.042,false);
  for(const sign of [-1,1])strip(avenue,.32,'parkSlate',.05,3*sign);
  const trail=walk([gate(2,.15),[60,25],[56,43],[64,67],[53,91],[42,105],[38,129],[47,142],[34,164],[25,190],[34,205],gate(0,.78)],3.8,'parkSand');
  const run=walk([[60,25],[89,39],[104,67],[98,90],[105,107],[94,135],[99,155],[94,174],[110,196],[129,200]],3.9,'parkTrack',.044);
  strip(run,.095,'parkIvory',.054,.08);
  for(const sign of [-1,1])strip(run,.16,'parkIvory',.053,1.86*sign);
  walk([gate(1,.811),[56,43],[89,39],[129,39],gate(3,.086)],5);
  walk([gate(1,.528),[42,105],[58,100],[79,104],[105,107],[129,104],gate(3,.382)],5.8,'parkStone',.083);
  walk([gate(1,.143),[25,190],[50,199],[76,196],[110,196],[129,200],gate(3,.82)],4.7,'parkStone',.038);
  walk([[64,67],[98,90],[129,72]],3.3,'parkSand',.07,false);
  walk([[34,164],[52,157],[78,155],[99,155],[129,142],gate(3,.563)],4.2,'parkStone',.076);
  walk([[38,129],[50,120],[53,91]],2.7,'parkSand',.041);
  walk([[34,205],[70,212],[98,210],[110,196]],2.8,'parkSand',.039);
  walk([gate(0,.403),[98,210],[94,174]],3.1,'parkSand',.041);

  // Dark timber insets perpendicular to the path make the crossings legible
  // at eye height. The decking is flush with the approach.
  for(const [u,v,a,w,L] of [[83,67+19*23/34,-atan2(23,34),3.7,20],[79,104,-.15,6.05,20],[60,156.2,.069,4.48,24]]){
    const x=X+u,z=Z+v,f=kit.frame(x,y,z,a);
    panel(x,z,L,w,a,'parkSlate',.092);
    f(0,.041,0,L,.064,w,'wood',cedar,565);
    // Low-contrast flush joints avoid shimmer at grazing angles.
    for(let i=0;i<L*3;i++)f((i+.5)/3-L/2,.105,0,.014,.004,w,'plain',[.178,.091,.038],73);
    for(const s of [-1,1]){
      f(0,.099,s*w/2,L,.143,.146,'stone',zinc,326);
      f(0,1.084,s*w/2,L,.083,.122,'wood',cedar,288);
      for(let i=0;i<=L;i+=2)f(i-L/2,.202,s*w/2,.069,.909,.07,'metal',zinc,235);
      for(const h of [.45,.7,.95])f(0,h,s*w/2,L,.024,.024,'metal',zinc,90);
    }
  }
  parasol();
  const flowers=[[119,58,15,3.33],[113,87,17.8,3.76],[117,123,19.4,3.35]];
  for(const [u,v,d,h] of flowers){
    panel(X+u,Z+v,(129-u)*2+1,d*.82,0,'parkStone',.038);
    shade(kit,put,y,X+u,Z+v,d,h);
  }
  // A stone rain channel under the canopy edge, with breaks on the paths.
  for(const [u,v,d] of flowers){
    const x=X+u,z=Z+v;
    for(const r of [2.25,d*.36]){
      const ring=Array.from({length:49},(_,j)=>[x+r*cos(PI*j/24),z+r*sin(PI*j/24)]);
      strip(ring,.23,'parkSlate',.048);
      strip(ring,.065,'parkIvory',.051,.158);
    }
    for(const a of [-.81,.2,1.24,2.52]){
      const r=d*.279,bx=x-r*sin(a),bz=z-r*cos(a);
      if(plan.paths.every(p=>distance(bx,bz,p.points)>p.width*.5+1.48))kit.bench(bx,y+.043,bz,a,2.46);
    }
  }
  for(const [u,v,w] of [[115,95,7],[119,51,6],[119,132,8]]){
    kit.bed(X+u,y,Z+v,0,w,1.46);
    kit.tree(X+u,y+.37,Z+v,6.1,4.6);
  }
  spectrum(kit,y);
  for(const s of [-1,1]){
    const edge=Array.from({length:25},(_,i)=>{
      const phase=PI*i/12,r=s*(8.7+1.5*cos(phase))/2,t=.47*sin(phase);
      return [X+129+r*cos(t),Z+158+i*1.45-r*sin(t)];
    });
    strip(edge,1.42,'parkBed',.03);
    for(const [i,[x,z]] of edge.entries())for(const k of [0,1]){
      const q=noise(i,k);
      put('parkBush',x+s*.56,y,z+k*.61,.93,.28+.24*q,1.03,'leaf',
        q>.24?[.048,.137,.041]:[.289,.074,.067],{rot:i,seed:q,near:146});
    }
  }
  kit.sign(X+134,y,Z+197,0);
  for(const [u,v,a] of [[135,49,-PI/2],[135,126,-PI/2],[113,203,0],[45,111,PI],[32,183,PI/2],[54,55,-PI/2]]){
    panel(X+u,Z+v,9,5,a,'parkStone',.032);
    for(const s of [-1,1])kit.bench(X+u+cos(a)*s*1.67,y+.032,Z+v-sin(a)*s*1.67,a,2.8);
    kit.bed(X+u-1.22*sin(a),y+.032,Z+v-1.22*cos(a),a,7.6,1.37);
  }
  for(const [u,v,a] of [[124,28,PI],[135,224,0],[52,37,-PI/2],[22,196,-PI/2],[144,97,PI/2],[143,151,PI/2]])kit.sign(X+u,y,Z+v,a);
  for(const x of [trail,run,avenue]){
    let total=12;
    for(let j=1;j<x.length;j++){
      const [u,v]=x[j-1],dx=x[j][0]-u,dz=x[j][1]-v,len=hypot(dx,dz);
      while(total<len){
        const a=atan2(dz,dx),offset=x===avenue?-4.35:2.85;
        const px=u+total*dx/len-sin(a)*offset,pz=v+total*dz/len+cos(a)*offset;
        if(plan.paths.every(p=>distance(px,pz,p.points)>p.width*.5+.52)&&
          !(x===avenue&&pz>Z+150&&pz<Z+199)&&nearEdge(c.lot,px,pz)>3)kit.lamp(px,y,pz);
        total+=22;
      }
      total-=len;
    }
  }
  // Tapered turf banks against the streets and either side of the run.
  // The crown heights and the ground mesh sample the same cosine profiles.
  const hills=[[39,73,5.9,20,2.18,-.21],[25,134,6.7,23,2.61,-.19],
    [144,72,5.6,20,1.71,.04],[143,171,5.7,18,1.81,.04],
    [108,175,7.2,16,1.63,.13],[110,25,13,6.2,1.55,-.14],
    [56,134,6.4,13,1.82,.1],[73,20,6.6,4.2,1.05,-.2],
    [67,87,8.6,6.6,1.84,.14],[74,218,19,4.6,1.21,.06]];
  function relief(x,z){
    let h=0;
    for(const [u,v,a,b,r,t] of hills){
      const dx=x-X-u,dz=z-Z-v,l=hypot((dx*cos(t)-dz*sin(t))/a,(dz*cos(t)+dx*sin(t))/b);
      if(l<1)h=max(h,.5*r*(1+cos(PI*l)));
    }
    return h;
  }
  for(const [u,v,a,b,,t] of hills){
    const at=(k,j)=>{
      const l=k/7,d=j*PI/12,p=l*a*cos(d),q=l*b*sin(d);
      const x=X+u+p*cos(t)+q*sin(t),z=Z+v+q*cos(t)-p*sin(t);
      return [x,y+relief(x,z)-.006,z];
    };
    for(let k=0;k<7;k++)for(let j=0;j<24;j++){
      const a=at(k,j);
      flip('grass',a,at(k+1,j),at(k+1,j+1),k?at(k,j+1):a);
    }
  }
  // Leave two deliberately broad meadow windows. The stream margins carry
  // low planting, the street edges carry most of the canopy.
  function reserved(x,z,r){
    if(!holds(c.lot,x,z)||nearEdge(c.lot,x,z)<r+1)return true;
    if(plan.paths.some(p=>distance(x,z,p.points)<p.width/2+r))return true;
    if([...c.furniture.signs,...c.furniture.seats,...c.furniture.lights].some(([a,b])=>hypot(x-a,z-b)<r+2.4))return true;
    return flowers.some(([u,v,d])=>hypot(x-X-u,z-Z-v)<d/2+r)||(abs(x-X-129)<8+r&&z>Z+151&&z<Z+200);
  }
  for(let i=0;i<2660;i++){
    const u=noise(i)*151,v=noise(i,100)*240,x=X+u,z=Z+v;
    if(hypot((u-53)/17,(v-181)/13)<1||hypot((u-114)/12,(v-172)/19)<1||u>100&&u<140&&v>42&&v<144)continue;
    if(nearEdge(c.lot,x,z)>20&&sin(u*.202)+cos(v*.149)<.04)continue;
    if(reserved(x,z,1.96)||distance(x,z,west)<3.1||distance(x,z,east)<3.1)continue;
    if(course.some(([a,b,w])=>abs(a-u)<w+1&&abs(b-v)<3))continue;
    const radius=2.96+noise(i,3)*3.14;
    if(c.furniture.trees.some(([a,b,,d])=>hypot(a-x,b-z)<(radius+d/2)*.75))continue;
    kit.tree(x,y+relief(x,z)-.045,z,radius*1.86+noise(i,6)*3+1,radius*2);
  }
  for(const [j,edge] of [west,east].entries())for(const [i,[a,b]] of edge.entries()){
    const x=a+(j?1:-1)*(.65+noise(i,j)*1.28),z=b;
    if(reserved(x,z,1.35))continue;
    for(let k=0;k<4;k++){
      const d=.75+noise(k+i,j)*1.47,px=x+(j?1:-1)*(k%2)*1.24,pz=z+(k-1.6)*.72;
      if(reserved(px,pz,d*.38))continue;
      const hue=noise(i,k),col=hue>.87?[.454,.176,.097]:hue>.67?[.134,.218,.061]:[.032,.101,.047];
      put('parkBush',px,y+relief(px,pz)-.20*(.39+hue*.81),pz,d*1.12,.39+hue*.81,d,'leaf',col,{rot:k+i,seed:hue,near:145});
    }
    const h=noise(i,17),d=1.05+1.75*h;
    put('parkBush',x,y+relief(x,z)-.2*(.33+.67*h),z,d*1.12,.33+.67*h,d,'leaf',i%7?[.067,.149,.045]:[.311,.111,.041],{rot:i,seed:h,near:245});
  }

  site.view('rainlight','Rainlight Greenway',388.2,y+1.59,6019,1,-4,59);
  site.view('raincourt','Rain flower court',387,y+1.6,5916,46,-9,64);
  site.view('rainwalk','Willow crossing',334,y+1.62,5975,64,4,61);
  site.view('rainair','Greenway from above',338,y,5940,86,65,47,231);
}
