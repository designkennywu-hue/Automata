// The shop fronts, public stairs and upper slabs in public-halls are the
// datum. Keep the underside, bearing seats and lights on those same planes.
import {MESH,lay} from '../meshes.js';
import {wood,metal,stone,brass,glow,ink,steel,walnut,bronze} from './room-kit.js';

const {cos,sin,PI,hypot,abs}=Math;
const plaster=[.824,.798,.695],cool=[.687,.735,.709],pearl=[.771,.695,.527],
  champagne=[.454,.311,.181],inox=[.354,.393,.381],graphite=[.065,.079,.083],
  maple=[.481,.272,.109],opal=[1,.774,.529],daylight=[.726,.887,1];

function face(F,a,b,c,d,axis){
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((e,i)=>e-a[i]);
  const normal=[y*w-z*v,z*u-x*w,x*v-y*u],L=hypot(...normal);
  const sign=normal[abs(axis)-1]*axis>0?1:-1;
  F.push({P:sign>0?[a,b,c,d]:[d,c,b,a],N:Array(4).fill(normal.map(t=>t*sign/L))});
}

function sections(){
  if(MESH.inAtriumLip)return;
  // Rounded plaster edge, extruded along a straight deck. The back is
  // flush with the slab, the concave light recess is a separate layer.
  const F=[],profile=[[.5,0],[-.106,0],[-.274,.023],[-.416,.081],[-.483,.164],
    [-.5,.266],[-.5,.819],[-.465,.899],[-.354,.975],[-.218,1],[.5,1]];
  for(let i=1;i<profile.length;i++){
    const A=profile[i-1],B=profile[i],p=(t,q)=>[...t,q*.5];
    face(F,p(A,-1),p(A,1),p(B,1),p(B,-1),i===1?-2:i===profile.length-1?2:-1);
    for(const q of [-1,1]){
      const a=[.5,.43,q*.5],b=p(A,q),c=p(B,q);
      const P=q<0?[a,b,c,c]:[a,c,b,b];
      F.push({P,N:Array(4).fill([0,0,q])});
    }
  }
  lay('inAtriumLip',F);F.length=0;
  // Only the dark reveal and the small recessed lens show under the
  // ceiling. No light slots are consumed by these emissive downlights.
  const rim=(i,r,y)=>[r*cos(i*PI/6),y,r*sin(i*PI/6)];
  for(let i=0;i<12;i++){
    const a=rim(i,.5,1),b=rim(i+1,.5,1),c=rim(i+1,.472,0),d=rim(i,.472,0);
    const angle=(i+.5)*PI/6;
    face(F,a,b,c,d,abs(cos(angle))>.5?Math.sign(cos(angle)):3*Math.sign(sin(angle)));
    face(F,d,c,rim(i+1,.285,.431),rim(i,.285,.431),-2);
  }
  lay('inAtriumSocket',F);F.length=0;
  for(let i=1;i<11;i++){
    const p=rim(i+1,.5,.5);
    F.push({P:[rim(0,.5,.5),rim(i,.5,.5),p,p],N:Array(4).fill([0,-1,0])});
  }
  lay('inAtriumLens',F);F.length=0;
  // Two upright-ended profiles. Local +z is the lower end. The end
  // plates stay vertical, so they seat against a landing or a girder.
  for(const [name,t] of [['inStepStringer',.049],['inDeckKnee',.187]]){
    const P=(q,y,z)=>[q*.5,(1-t)*(.5-z*.5)+t*y,z*.5];
    for(const q of [-1,1]){
      const j=q===1?1:0;
      face(F,P(q,0,-1),P(q,0,1),P(q,1,1),P(q,1,-1),q);
      face(F,P(-1,j,-1),P(1,j,-1),P(1,j,1),P(-1,j,1),q*2);
      face(F,P(-1,0,q),P(1,0,q),P(1,1,q),P(-1,1,q),q*3);
    }
    lay(name,F);F.length=0;
  }
}

// The tray is folded up to the underside of every stone tread. Use the
// actual tread count so the 24 and 25 step runs bear along their length.
// The first two treads have their own low bearing where the pan meets grade.
function tray(n){
  const name='inTreadPan'+n;
  if(MESH[name])return name;
  const F=[],m=n-2;
  const P=(q,i,h)=>[q*.5,h/(m+.295),.5-i/m];
  for(let j=0;j<m;j++){
    const t=j+1.295;
    for(const q of [-1,1])face(F,P(q,j,j),P(q,j+1,j+1),P(q,j+1,t),P(q,j,t),q);
    const h=j?j+.295:0;
    face(F,P(-1,j,h),P(1,j,h),P(1,j,t),P(-1,j,t),3);
  }
  face(F,P(-1,0,0),P(1,0,0),P(1,m,m),P(-1,m,m),-2);
  face(F,P(-1,m,m),P(1,m,m),P(1,m,m+.295),P(-1,m,m+.295),-3);
  lay(name,F);
  return name;
}

export function arcadeStructure(f,S,K,V,{gap,face:shops,pitch,n,span,bridge}){
  sections();
  const suburb=S.biome==='suburb',tower=S.biome==='towers';
  const nose=tower?cool:suburb?pearl:plaster,web=tower?graphite:suburb?maple:steel;
  const cap=tower?champagne:suburb?walnut:inox,frame=suburb?wood:metal;
  const light=tower?daylight:opal;
  // Fixed material seeds keep later shop and planting choices unchanged.
  const part=(mesh,x,y,z,w,h,d,c,m,a=0,seed=.468,range)=>K.emit(mesh,x,y,z,w,h,d,c,m,a,seed,range);
  const b=(...r)=>part('box',...r);
  function pin(x,h,z,diameter=.156){
    part('inAtriumSocket',x,h-.038,z,diameter,.038,diameter,ink,metal);
    part('inAtriumLens',x,h-.025,z,diameter*.578,.006,diameter*.578,light,glow,0,3.17,148);
  }

  function edge(x,y,z,L,a){
    if(L<.061)return;
    const pos=(u,v=0)=>[x+cos(a)*u+sin(a)*v,z+cos(a)*v-sin(a)*u];
    const strip=(mesh,h,w,H,c,m,off,power=.474)=>{
      const [u,v]=pos(off);
      part(mesh,u,y+h,v,w,H,L,c,m,a,power);
    };
    strip('inAtriumLip',-.303,.157,.302,nose,stone,-.0785);
    strip('box',-.367,.077,.064,ink,metal,-.0385);
    strip('box',-.348,.019,.026,light,glow,-.086,1.92);
    strip('inAtriumLip',-.544,.126,.177,V.alder?plaster:suburb?maple:nose,V.alder?stone:suburb?wood:stone,-.063);
    strip('box',-.543,.24,.276,web,frame,.12);
    if(tower)strip('box',-.507,.016,.039,champagne,brass,-.131);
  }

  function staircase({x,y,z,run,rise,dir,n:count}){
    const tread=run/count,riser=rise/count,angle=dir<0?0:PI;
    const bearing=2*riser-.242,heel=bearing-riser*.295,toe=z+dir*run;
    b(x,y,z+dir*1.5*tread,1.572,bearing,tread,graphite,metal);
    const L=run-2*tread;
    part(tray(count),x,y+heel,toe-dir*L*.5,1.572,rise-.242-heel,L,tower?inox:steel,metal,angle);
    // The two load-carrying channels start on base plates. At their
    // upper end the same depth is picked up by a transverse header.
    const end=rise-.242-.295*riser,depth=end-.019,len=.951*depth*run/rise;
    for(const side of [-1,1]){
      const u=x+side*.699;
      part('inStepStringer',u,y+.019,toe-dir*len*.5,.148,depth,len,tower?champagne:graphite,metal,angle);
      b(u,y,toe-dir*(len+.019),.212,.019,.29,steel,metal);
    }
    b(x,y+rise-.548,toe+dir*.128,1.978,.299,.254,web,frame);
    b(x,y+rise-.576,toe+dir*.128,2.041,.029,.282,cap,frame);
    for(let j=4;j<count-1;j+=suburb?3:5){
      // Seat the top of each transverse seam against the sloped pan.
      b(x,y+(j-.295)*riser-.261,z+dir*j*tread,1.237,.027,.026,suburb?maple:inox,frame);
    }
  }

  function knee({z,y}){
    // A 2.325 m side landing, outside the west gallery. Its two knees
    // transfer back into the gallery edge through dropped bearing plates.
    const inside=-gap+.149,outside=-gap+2.142;
    b(outside,y-.448,z-.739,.228,.206,1.473,web,frame);
    b(-gap+1.162,y-.443,z-1.436,2.321,.201,.13,nose,stone);
    for(const v of [z-1.215,z-.264]){
      b(-gap+.011,y-1.124,v,.276,.86,.317,web,frame);
      b(-gap+1.084,y-.409,v,1.883,.167,.215,graphite,metal);
      part('inDeckKnee',(inside+outside-.114)/2,y-1.039,v,.191,.63,outside-inside-.114,cap,metal,-PI/2);
      for(const j of [-1,1])b(-gap+.153,y-.966,v+j*.126,.024,.067,.043,bronze,brass);
    }
    pin(-gap+1.242,y-.242,z-.742,.158);
  }

  function crossing(y,z,q,flight){
    const edgeZ=z+q*1.1565;
    // Double downstands span the entire void. Put the landing splice
    // between the inner girder and the inclined channels, never above it.
    for(const s of [-1,1]){
      const v=z+s*.734;
      b(0,y-.599,v,2*gap,.351,.227,web,frame);
      b(0,y-.641,v,2*gap,.042,.275,cap,frame);
      for(const sign of [-1,1]){
        b(sign*(gap+.184),y-.643,v,.368,.379,.341,web,frame);
        b(sign*(gap+.551),y-.517,v,.366,.253,.229,cap,frame);
      }
    }
    if(flight){
      const L=flight.x-.991+gap,R=gap-flight.x-.991;
      edge(-gap+L/2,y,edgeZ,L,q*PI/2);
      edge(gap-R/2,y,edgeZ,R,q*PI/2);
    }else edge(0,y,edgeZ,2*gap,q*PI/2);
    const count=suburb?17:tower?7:5;
    for(let i=0;i<count;i++){
      const x=((i+.5)/count-.5)*2*gap;
      b(x,y-.371,z,suburb ? .084 : .124,.123,1.232,suburb?maple:cap,frame);
      if(!suburb||i%4===0)pin(x,y-.371,z,suburb ? .085 : .119);
    }
  }

  const flights=f.flights??[];
  for(const flight of flights){
    staircase(flight);
    if(flight.y>0)knee(flight);
  }
  for(let level=1;level<V.levels;level++){
    const y=level*pitch,flight=flights[level-1];
    crossing(y,bridge,1,flight?.dir<0?flight:null);
    crossing(y,2.051,-1,flight?.dir>0?flight:null);
    for(const q of [-1,1]){
      const strip=(lo,hi)=>edge(q*gap,y,(lo+hi)/2,hi-lo,q>0?0:PI);
      const lo=bridge+1.316,hi=.735;
      const landing=flights.find(t=>t.x*q>0&&abs(t.y-y)<.001);
      if(landing){
        strip(lo,landing.z-1.503);
        strip(landing.z+.025,hi);
      }else strip(lo,hi);
      const path=q*(gap+(shops-gap)*.511),gauge=suburb ? .193 : tower ? .127 : .16;
      for(let i=0;i<n;i++){
        const z=3.212-(i+.5)*span;
        for(const t of [-1,1])pin(path,y-.264,z+t*span*.239,gauge);
      }
    }
  }
}
