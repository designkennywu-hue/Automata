// Pavement grocery tiering, coloured returnable crates and card tickets.
// https://www.athinorama.gr/Content/ImagesDatabase/0e/0e41f33128ef4bc69e9d60d4ecb3dfc8.jpg?maxwidth=680&v=1
// Kipos house displays. Dimensions and prices are estimates.
import {lay,MESH} from '../meshes.js';
import {skin,quad} from './under-base.js';
import {linen,china,shade,metal,paper,walnut} from './room-kit.js';
const {cos,sin,PI}=Math,tau=2*PI,fern=[.023,.141,.068],leaf=[.144,.354,.053],
  slate=[.019,.024,.022],ivory=[.95,.82,.53],ripe=[.952,.231,.018],
  beet=[.356,.014,.053],garlic=[.813,.71,.496],tomato=[.721,.039,.018];
function forms(){
  if(MESH.inKiposBin)return;
  // Molded returnable crate, open vertical slots and one cutout grip on
  // each side. The next crate nests behind the dark packing insert.
  const bin=[];
  for(let j=0;j<4;j++){
    const side=[],w=.5,d=.031;
    for(const [a,b] of [[0,.10],[.555,.637],[.91,1]]){
      quad(side,[[-w,a,.5],[w,a,.5],[w,b,.5],[-w,b,.5]],[0,0,1]);
      quad(side,[[-w,b,.5],[w,b,.5],[w-d,b,.5-d],[-w+d,b,.5-d]],[0,1,0]);
      if(a!==0)quad(side,[[-w+d,a,.5-d],[w-d,a,.5-d],[w-d,b,.5-d],[-w+d,b,.5-d]],[0,0,-1]);
    }
    for(let i=-4;i<=4;i++){
      const x=i*.103,r=i%2?.031:.036;
      for(const [y,Y] of [[.1,.555],[.637,.91]]){
        if(Y===.91&&Math.abs(i)<2)continue;
        const p=[[x-r,y,.49],[x+r,y,.49],[x+r,Y,.49],[x-r,Y,.49]];
        quad(side,p,[0,0,1]);
      }
    }
    for(const k of [-1,1]){
      const u=.476*k;
      quad(side,[[u-.024,0,.492],[u+.024,0,.492],[u+.024,1,.492],[u-.024,1,.492]],[0,0,1]);
    }
    const a=j*PI/2;
    for(const face of side){
      face.P=face.P.map(([x,y,z])=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]);
      face.N=face.N.map(([x,y,z])=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]);
      bin.push(face);
    }
  }
  lay('inKiposBin',bin);

  // Smooth shared profile, elliptical scale for the curved courgettes.
  const F=[],C=[],G=[];
  for(const [h,r] of [[0,.021],[.235,.417],[.535,.5],[.825,.391],[1,.013]]){
    const y=h;C.push([0,y,0]);
    G.push(Array.from({length:6},(_,i)=>[r*cos(tau*i/6),y,r*sin(tau*i/6)]));
  }
  skin(F,G,C);
  for(const h of [0,1])for(const q of F.slice(h?18:0,h?24:6)){
    const a=q.P.findIndex((p,j)=>p[1]!==h&&q.P[(j+3)%4][1]===h),b=(a+1)%4;
    const tip=[0,h,0],pole=[0,h?1:-1,0];
    q.P=[q.P[a],q.P[b],tip,tip];q.N=[q.N[a],q.N[b],pole,pole];
  }
  lay('inKiposBulb',F);
  // A bunch of beet leaves emerges from a raffia tie. Raised folded midribs.
  const frond=[];
  for(let i=0;i<6;i++){
    const a=i*2.39,t=.32+.138*sin(i*3.8),k=.79+.16*cos(i*2.6);
    const p=(r,y,w=0)=>[r*cos(a)+w*sin(a),y*k,r*sin(a)-w*cos(a)];
    for(const s of [-1,1]){
      const A=p(.023,0,.016*s),D=p(t,.94),E=p(t*.525,.65),
        R=p(t*.601,.627,s*.11),T=p(t*.899,.821,s*.086);
      for(const q of [[A,p(.012,0),E,R],[E,R,T,D]]){
        quad(frond,q,[cos(a),.21,sin(a)]);
        quad(frond,q.map(([x,y,z])=>[x-.008*cos(a),y,z-.008*sin(a)]),[-cos(a),-.21,-sin(a)]);
      }
    }
  }
  lay('inKiposGreens',frond);
  // Original handwritten 1,80 €.
  const paths=[[0,.7,.314,1,.305,.01],[.03,0,.6,0],[.841,.135,.695,-.127],
    [1.34,.5,1.065,.678,1.13,.946,1.49,1,1.613,.767,1.34,.5,1.06,.345,1.094,.1,1.438,.016,1.624,.195,1.59,.392,1.34,.5],
    [2.102,0,1.91,.183,1.947,.854,2.134,.99,2.384,.936,2.46,.683,2.427,.152,2.291,.041,2.102,0],
    [3.526,.802,3.395,.983,3.1,.941,2.961,.702,2.932,.274,3.07,.055,3.374,.003,3.522,.138],
    [2.831,.423,3.285,.414],[2.851,.641,3.349,.632]];
  function ticket(name,paths){
    const price=[];
    for(const seq of paths)for(let i=2;i<seq.length;i+=2){
      const [x,y,X,Y]=seq.slice(i-2,i+2),d=.056/Math.hypot(X-x,Y-y),u=(Y-y)*d,v=(x-X)*d;
      const p=(a,b)=>[(a+b*.084-1.83)/3.82,(b+.143)/1.223,price.length/40];
      quad(price,[p(x+u,y+v),p(X+u,Y+v),p(X-u,Y-v),p(x-u,y-v)],[0,0,1]);
    }
    lay(name,price);
  }
  ticket('inKiposTicket',paths);
  paths[3]=paths[4].map((n,i)=>i%2?n:n-.833);
  ticket('inKiposTicketB',paths);
}

export function stall(K,f){
  forms();
  const {b,emit}=K,ground=-.06;
  let seed=37;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const bulb=(u,y,v,w,h,d,col,a=0)=>emit('inKiposBulb',u,y,v,w,h,d,col,china,a,rand(),52);
  // Each [column,row] is an independent nested stack, never a hollow plinth.
  function stack(x,z,num,step,kind,W,D,sz,col){
    const H=ground+num*step;
    for(let i=0;i<num;i++){
      const y=ground+i*step,paint=i===num-1&&kind==='beet'?[.042,.133,.194]:
        shade(fern,.638+rand()*.664);
      emit('inKiposBin',x,y,z,.563,step,.39,paint,metal,0,rand(),80);
      b(x,y+.015,z,.509,step-.068,.345,shade(i===num-1?col:paint,.289),linen);
    }
    const dx=.487/W,dz=.329/D;
    for(let layer=0;layer<2;layer++)for(let a=0;a<W-layer;a++)for(let t=0;t<D-layer;t++){
      if(layer&&rand()<.23)continue;
      const u=x+dx*(a-(W-layer-1)*.5)+.014*(rand()-.5),
        v=z+dz*(t-(D-layer-1)*.5)+.018*(rand()-.5),
        y=H-.055+layer*sz*.656,r=sz*(.926+.132*rand()),tone=shade(col,.719+rand()*.42);
      if(kind==='marrow'){
        bulb(u,y,v,r,.938*r,.273,tone,.152*(rand()-.5));
        bulb(u,y+.018,v+.123,.024,.029,.056,fern);
      }else if(kind==='beet'){
        bulb(u,y,v,r,r*.921,r,tone);
        if(layer||t===0&&a%2===0){
          emit('inKiposGreens',u,y+.065,v,.152,.18+.051*rand(),.131,shade(leaf,.767+.44*rand()),linen,a,rand(),52);
          b(u,y+.107,v,.043,.021,.043,ivory,linen);
        }
      }else if(kind==='lemon'){
        bulb(u,y,v,r*.98,r*.81,r*.86,tone,.32*a);
      }else if(kind==='garlic'){
        bulb(u,y,v,r,r*.865,r,tone);
        b(u,y+r*.803,v,.017,.041,.017,paper,linen,.52*a);
      }else{
        bulb(u,y,v,r,r*(kind==='tomato'?.861:1),r,tone);
        if(rand()>.57)b(u,y+r*(kind==='tomato'?.824:.972),v,.022,.008,.018,fern,linen,a);
      }
    }
    return H;
  }
  stack(-2.69,4.761,4,.254,'marrow',6,1,.076,[.063,.239,.056]);
  const rear=stack(-2.101,4.775,4,.263,'beet',4,3,.107,beet);
  stack(-1.51,4.772,4,.249,'tomato',5,3,.097,tomato);
  stack(-2.697,5.187,3,.227,'lemon',4,3,.106,[.853,.601,.017]);
  stack(-2.109,5.178,3,.238,'garlic',6,4,.079,garlic);
  const front=stack(-1.518,5.19,3,.243,'orange',5,3,.096,ripe);

  function ticket(u,y,v,a,name){
    const card=(d,h,w,H,D,col)=>b(u+d*sin(a),y+h,v+d*cos(a),w,H,D,col,linen,a);
    card(-.03,-.083,.013,.148,.013,walnut);
    card(-.016,.017,.191,.091,.019,ivory);
    card(-.004,.023,.179,.079,.006,slate);
    emit(name,u,y+.038,v,.159,.054,.0013,paper,linen,a,.628,52);
  }
  ticket(-1.209,front,5.165,PI*.479,'inKiposTicket');
  ticket(-2.12,rear,4.983,.143,'inKiposTicketB');
  f.mark('quay-oranges',-1.518,5.19,front+.051);
  f.mark('quay-beets',-2.101,4.775,rear+.051);
}
