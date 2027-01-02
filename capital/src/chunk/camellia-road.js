// Longquan Street surface renewal, city photo 73e4a7eb-6920-41a2-9ce6-7f123e908d2b.
// Irregular stamped panels infill the travelled strip. Keep the older dark
// asphalt in the scooter bays. Local metres, +v points away from Leaf.
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {metal,stone,shade} from './room-kit.js';
import {accessCover} from './camellia-covers.js';
const {abs,PI,sin,cos,hypot}=Math, tar=8192+13;
export const ceramic=tar|64, marking=tar|128, cement=tar|192;
const asphalt=[.103,.099,.092],seal=[.042,.045,.043],iron=[.074,.083,.087],dust=[.335,.312,.271];
const top=[0,1,0],L=-11.978,R=13.19,B=.487,T=6.406;
function stamps(){
  if(MESH.inCamPrint0)return;
  let state=209922;
  const roll=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const sites=[],W=R-L,D=T-B;
  for(let i=0;i<36;i++)for(let j=0;j<10;j++){
    sites.push([L+(i+.5+(roll()-.5)*.61)*W/36,B+(j+.5+(roll()-.5)*.63)*D/10]);
  }
  // Clip to the perpendicular bisectors of neighbours. Sharing a single
  // set of points makes the joint across each pair of panels consistent.
  // Trace each edge around the surveyed scooter bays, corner apron, pole,
  // street cabinets and garage. The short gaps behind the paint keep
  // runoff clear. Coordinates are actual cut lines in the generated lane.
  const cuts=[
    [L,.487,4.762],[-11.592,.487,4.762],[-10.271,.489,4.772],
    [-9.633,.489,5.123],[-8.997,1.053,6.11],[-8.445,2.136,6.406],
    [-5.661,2.136,6.406],[-5.091,1.334,6.406],[-4.51,.684,6.406],
    [-3.967,.684,6.406],[-3.395,1.799,6.406],[-2.344,1.817,6.406],
    [-1.76,2.059,6.406],[-.339,2.059,6.406],[.157,1.504,6.406],
    [.872,.663,6.406],[1.626,.663,6.406],[2.2,.664,5.784],[3.127,.665,5.784],
    [3.622,.665,6.399],[3.992,2.177,6.399],[5.096,2.177,6.399],
    [5.712,1.053,6.399],[7.919,1.053,6.391],[8.669,2.15,6.235],
    [9.193,2.418,5.952],[12.937,2.418,5.95],[R,2.414,5.774]
  ];
  const groups=[[],[],[],[]],beds=[];
  const toLocal=(p,y)=>[(p[0]-(L+R)*.5)/W,y,(p[1]-(B+T)*.5)/D];
  const planes=[];
  for(let i=1;i<cuts.length;i++){
    const [a,b,c]=cuts[i-1],[d,e,f]=cuts[i];
    quad(beds,[[a,b],[a,c],[d,f],[d,e]].map(q=>toLocal(q,1)),top);
    const slope=(e-b)/(d-a),cross=(f-c)/(d-a);
    planes.push([a,d,[p=>a-p[0],p=>p[0]-d,p=>b+(p[0]-a)*slope-p[1],p=>p[1]-c-(p[0]-a)*cross]]);
  }
  lay('inCamBed',beds);
  function clip(poly,side){
    const next=[];
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],u=side(p),v=side(q);
      if(u<=0)next.push(p);
      if((u<0&&v>0)||(u>0&&v<0)){
        const t=u/(u-v);next.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
      }
    }
    return next;
  }
  for(const [x,z] of sites){
    let poly=[[L,B],[L,T],[R,T],[R,B]];
    for(const [X,Z] of sites){
      const a=X-x,b=Z-z,d=a*a+b*b;
      if(d>0&&d<4)poly=clip(poly,p=>a*(p[0]-x)+b*(p[1]-z)-.5*d);
    }
    // Clip AFTER rounding the corners so the stamps continue across
    // changes in street width without adding a second grid of joints.
    const outline=[],h=.8+.2*roll(),face=groups[Math.floor(roll()*4)];
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length];
      for(const k of [.064,.936])outline.push([x+.983*(a[0]+(b[0]-a[0])*k-x),z+.983*(a[1]+(b[1]-a[1])*k-z)]);
    }
    for(const [a,d,edges] of planes){
      if(x+1<a||x-1>d)continue;
      const region=edges.reduce(clip,outline);
      if(region.length<3)continue;
      const p=region.map(q=>toLocal(q,h));
      for(let j=1;j+1<p.length;j+=2){
        const q=p[j],r=p[j+1],s=p[j+2]||r;
        if(abs((q[0]-p[0][0])*(r[2]-p[0][2])-(r[0]-p[0][0])*(q[2]-p[0][2]))>1e-12)
          quad(face,[p[0],q,r,s],top);
      }
    }
  }
  groups.forEach((faces,j)=>lay('inCamPrint'+j,faces));
  // A worn speed marking on the approach from the garage. Paths run from
  // top to bottom of the numerals in the driver's view.
  const mark=[];
  function stroke(path,r){
    const sides=path.map(([u,v],i)=>{
      // Miter the right-angle turn so the last diagonal does not taper
      // to a point as it meets the long foot of the painted two.
      if(i===path.length-2)return [[u-r,1,v+r],[u+r,1,v-r]];
      const [x,z]=path[Math.max(0,i-1)],[X,Z]=path[Math.min(path.length-1,i+1)],s=r/hypot(X-x,Z-z);
      return [-1,1].map(k=>[u+k*s*(Z-z),1,v-k*s*(X-x)]);
    });
    for(let i=1;i<path.length;i++)quad(mark,[...sides[i-1],sides[i][1],sides[i][0]],top);
  }
  stroke([[-.213,-.408],[-.352,-.401],[-.421,-.37],[-.453,-.312],[-.461,-.224],[-.444,-.157],
    [-.369,-.114],[-.238,-.107],[-.159,-.116],[-.076,-.149],[.264,-.366],[.335,-.401],[.427,-.401],[.427,-.066]],.037);
  for(let i=0;i<32;i++){
    const ring=(j,t)=>{
      const a=(j%32)*PI/16,sw=sin(a),cs=cos(a);
      return [Math.sign(sw)*Math.pow(abs(sw),.577)*(.425+t),1,.239+Math.sign(cs)*Math.pow(abs(cs),.635)*(.154+t)];
    };
    quad(mark,[ring(i,.037),ring(i+1,.037),ring(i+1,-.037),ring(i,-.037)],top);
  }
  const forward=[];
  for(const {P} of mark)quad(forward,P.map(([x,y,z])=>[x,y,-z]),top);
  lay('inCamTwenty',forward);
}
function hardware(K,u,v,depth=.42,width=.687){
  const {b}=K;
  b(u,-.069,v,width,.014,depth,seal,metal);
  for(const side of [-1,1]){
    b(u,-.055,v+side*(depth/2-.019),width,.016,.038,iron,metal);
    b(u+side*(width/2-.024),-.055,v,.048,.016,depth-.078,iron,metal);
  }
  const n=Math.round(width/.052);
  for(let j=0;j<n;j++){
    const x=u+((j+.5)/n-.5)*(width-.10);
    b(x,-.054,v,.023,.013,depth-.052,shade(iron,.87+.27*K.roll()),metal);
  }
  b(u,-.054,v,width-.1,.011,.029,iron,metal);
}
function channel(K,u,U,v,d,inlets=[],y=-.043){
  const {b,roll}=K;
  // Stop the concrete lids at each iron rim. The open strips alongside
  // the rim are the joint, with a slightly darker aggregate below it.
  let t=u;
  function run(end){
    const n=Math.max(1,Math.round((end-t)/.92));
    for(let i=0;i<n;i++){
      const len=(end-t)/(n-i)*(i===n-1?1:.797+.383*roll());
      if(len>.029){
        b(t+len/2,-.071,v,len-.009,y+.071,d,shade(dust,.755+roll()*.311),cement);
        if(len>.42)for(const s of [-1,1])
          b(t+len/2+s*len*.324,y-.001,v,.046,.004,.022,iron,metal);
      }
      t+=len;
    }
  }
  for(const [x,w,existing] of inlets){
    run(x-w/2-.007);
    if(!existing)hardware(K,x,v,d,w);
    t=x+w/2+.007;
  }
  run(U);
}
function stripe(K,a,b,v,side){
  // Worn edge paint broken into sections at settlement cracks. End the
  // restriction before the marked parking spaces and roll-up doors.
  const vermilion=[.492,.046,.035];
  let x=a;
  while(x<b-.024){
    const w=Math.min(.217+K.roll()*.944,b-x);
    K.b(x+w*.5,-.070,v,w-.007,.008,.088+K.roll()*.016,shade(vermilion,.743+.32*K.roll()),marking);
    if(w>.535){
      const j=x+w*K.roll();
      K.b(j,-.063,v+.032*side,.025+.062*K.roll(),.003,.021,asphalt,tar);
    }
    x+=w;
  }
}
function patch(K,x,z,w,d){
  K.b(x,-.071,z,w,.014,d,shade(asphalt,.82),tar);
  const {b}=K;
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)b(x+(i-1)*w/3,-.057,z+s*(d*.5-.011),w/3-.006,.003,.014+.008*K.roll(),seal,tar);
    b(x+s*(w*.5-.009),-.057,z,.013,.003,d-.056,seal,tar);
  }
}
export function publicWay(K){
  stamps();
  const {b,emit}=K,x=(L+R)*.5,z=(B+T)*.5;
  emit('inCamBed',x,-.07,z,R-L,.004,T-B,[.071,.059,.051],tar,0,.47,148);
  for(let j=0;j<4;j++)emit('inCamPrint'+j,x,-.066,z,R-L,.005,T-B,
    shade([.193,.138,.115],[.98,1.039,.915,1.115][j]),tar,0,.48,148);
  emit('inCamTwenty',6.117,-.061,3.887,1.892,.004,1.819,[.795,.512,.097],marking,0,.53,148);
  // Transverse utility cuts finish the patch at each end of the market.
  for(const [u,bottom,n] of [[L-.121,.416,12],[R+.121,2.358,10]]){
    const l=.366*n;
    b(u,-.071,bottom+l/2,.233,.01,l,seal,tar);
    for(let j=0;j<n;j++){
      const v=bottom+(j+.5)*.366;
      if(j===2||j===n-2){
        for(let k=-4;k<=4;k++)b(u,-.062,v+k*.039,.229,.010,.019,iron,metal);
      }else b(u,-.061,v,.228,.006,.359,shade(dust,.69+.239*K.roll()),cement);
    }
    for(const s of [-1,1])b(u+s*.115,-.061,bottom+l*.5,.014,.011,l,iron,metal);
  }
  // Access covers sit outside the heavy wheel tracks. A narrow saw cut
  // follows the patch, without carrying over the edge of a doorway.
  patch(K,-1.066,1.313,1.28,1.288);
  accessCover(K,-1.066,-.057,1.313,0);
  patch(K,2.663,6.488,1.169,1.168);
  accessCover(K,2.663,-.057,6.488,0);
  patch(K,4.482,1.399,.919,1.391);
  accessCover(K,4.482,-.057,1.399,1);
  patch(K,-11.044,3.541,1.551,1.867);
  accessCover(K,-11.044,-.057,3.541,0);
  // The first two grills align with the Bencao and Yue Fang drains that
  // are already in the street. No lid is generated under a parked tyre.
  channel(K,-19.592,-8.44,.196,.307,[[-19.011,.85,true],[-13.735,.85,true],[-9.035,.851,true]],-.055);
  channel(K,-5.494,1.535,.248,.422,[[-4.16,.614],[.529,.799]]);
  channel(K,3.525,4.729,.248,.422,[[4.225,.596]]);
  channel(K,5.009,8.975,.705,.389,[[8.336,.731]],-.032);
  channel(K,-9.72,1.954,6.844,.439,[[-8.807,.624],[-4.337,.726],[.836,.755]],-.044);
  channel(K,3.37,9.156,6.841,.442,[[6.225,.724]],-.044);
  stripe(K,-5.437,4.758,.559,1);
  stripe(K,-8.984,1.99,6.518,-1);
  stripe(K,3.382,8.901,6.511,-1);
  for(const [u,v] of [[-2.9036,1.33],[9.626,6.4]]){
    b(u,-.067,v,.692,.023,.698,shade(asphalt,1.317),tar);
    b(u,-.045,v,.457,.044,.456,dust,stone);
    b(u,-.002,v,.377,.103,.379,iron,metal);
    for(const i of [-1,1])for(const j of [-1,1])b(u+i*.199,.002,v+j*.197,.029,.027,.031,iron,metal);
    for(let j=0;j<4;j++){
      b(u,.153+.131*j,v,.295,.127,.296,j%2?iron:[.718,.378,.031],metal);
    }
  }
}

// Ramped threshold. The upper end fits under the vestibule tile, and
// the low end is flush with the pavement at the edge of the lane.
export function sill({emit,b}){
  if(!MESH.inCamRamp){
    const faces=[],edge=(u,v)=>[u,.55-.90*v,v];
    quad(faces,[edge(-.5,-.5),edge(-.5,.5),edge(.5,.5),edge(.5,-.5)],top);
    for(const k of [-.5,.5]){
      quad(faces,[edge(k,-.5),edge(k,.5),[k,0,.5],[k,0,-.5]],[k,0,0]);
      quad(faces,[edge(-.5,k),edge(.5,k),[.5,0,k],[-.5,0,k]],[0,0,k]);
    }
    lay('inCamRamp',faces);
  }
  emit('inCamRamp',2.53,-.071,.242,1.946,.079,.488,[.465,.425,.369],cement);
  for(const v of [.074,.103,.132,.317,.346,.375]){
    b(2.53,.008-(v+.002)*.0711/.488-.002,v,1.847,.004,.009,[.108,.123,.103],metal);
  }
}
