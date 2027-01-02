// A low, open dining shelter, with the pass cut into the north wall.
// Perdika references for the braces, close-spaced blue stripes and rolled sides:
// https://www.aeginaportal.gr/images/com_sobi2/gallery/remetzo/remetzo007.jpg
// https://www.travelgo.gr/sites/default/files/2023-04/perdika_shutterstock%20%2812%29.jpg
import {lay,MESH} from '../meshes.js';
import {bar} from './channel-letters.js';
import {quad,tube} from './under-base.js';
import {brass,metal,stone,wood,linen,plaster,china,bronze,steel,walnut,ink,paper,shade,porcelain,honey} from './room-kit.js';
const {PI,cos,sin}=Math;
const lapis=[.018,.099,.238],cyan=[.046,.263,.304],chalk=[.836,.779,.628],rope=[.516,.38,.216],burnt=[.339,.109,.053];
const bay=2.726,half=3.947;
// Each colour is one mesh shared between the three bays. The cloth droops
// between rafters. The two slopes meet along a single, continuous ridge.
function details(){
  if(MESH.almySalt)return;
  const cream=[],blue=[],end=[],brace=[],truss=[],light=[],wire=[],type=[],ornament=[];
  for(const s of [-1,1]){
    const nn=24;
    for(let i=0;i<nn;i++){
      const x=i/nn,X=x+1/nn,F=i%2?blue:cream;
      const P=(x,t)=>[(x-.5)*bay,.846*(1-t)-.111*sin(PI*x)*sin(PI*t)-.036*sin(PI*x),t*half*s];
      for(let j=0;j<5;j++){
        const v=j/5,V=(j+1)/5,q=[P(x,v),P(X,v),P(X,V),P(x,V)];
        for(const up of [1,-1])quad(F,q,[0,up,0]);
      }
      for(let j=0;j<3;j++){
        const p=x+j/nn/3,q=p+1/nn/3;
        const hem=t=>[(t-.5)*bay,-.126-.043*sin(PI*(t*nn-i))-.036*sin(PI*t),s*(half+.011)];
        const strip=[P(p,1),P(q,1),hem(q),hem(p)];
        const border=[hem(p),hem(q),hem(q).map((v,j)=>j===1?v-.016:v),hem(p).map((v,j)=>j===1?v-.016:v)];
        for(const face of [1,-1]){quad(F,strip,[0,0,face]);quad(end,border,[0,0,face]);}
      }
    }
  }
  bar(brace,0,0,.587,.568,.079,-.044,.088);
  for(const s of [-1,1]){
    bar(truss,0,.843,s*half,-.009,.115,-.068,.136);
    bar(truss,s*3.318,-.067,s*2.644,.193,.066,-.046,.088);
  }
  bar(truss,0,-.047,0,.796,.109,-.054,.108);
  // Enamel flared shades, each with an open lip and a protective wire cage.
  for(let k=0;k<20;k++){
    const ring=(i,y,r)=>[cos(i*PI/10)*r,y,sin(i*PI/10)*r];
    for(const [h,H,r,R] of [[.132,.181,.167,.092],[.181,.213,.092,.057],[.213,.279,.057,.038],[.12,.132,.17,.167]]){
      const q=[ring(k,h,r),ring(k+1,h,r),ring(k+1,H,R),ring(k,H,R)];
      for(const s of [-1,1])quad(light,q,[0,s,0]);
    }
    if(k%4===0)tube(wire,[ring(k,.14,.086),ring(k,.009,.064),ring(k,-.024,.017)],.0046,5);
  }
  tube(wire,Array.from({length:17},(_,i)=>[cos(i*PI/8)*.07,.046,sin(i*PI/8)*.07]),.005,5,true);
  // Raised Greek shop name ΑΛΜΥΡΑ. Strokes are hand laid in metres.
  const A=[[0,0,.34,1,.69,0],[.113,.327,.574,.327]];
  const glyph=[A,[[0,0,.336,1,.668,0]],[[0,0,0,1,.371,.427,.738,1,.738,0]],
    [[0,1,.337,.52,.337,0],[.337,.52,.684,1]],[[0,0,0,1,.464,1,.648,.847,.648,.657,.482,.514,0,.514]],A];
  glyph.forEach((paths,i)=>paths.forEach(path=>{
    for(let j=2;j<path.length;j+=2){
      const X=k=>(path[k]+i*.995-2.836)*.312;
      bar(type,X(j-2),path[j-1]*.312,X(j),path[j+1]*.312,.029,j*.00046,.022);
    }
  }));
  // Little fishing boats either side of the lettering.
  for(const s of [-1,1]){
    const u=1.245*s;
    for(const [x,y,X,Y] of [[-.196,.106,-.111,.035],[-.111,.035,.108,.035],[.108,.035,.196,.106],[-.199,.106,.199,.106],[0,.107,0,.317],[0,.308,-.154,.148],[-.154,.148,0,.148],[.046,.261,.134,.147]]){
      bar(ornament,x+u,y,X+u,Y,.017,.005+.009*y,.018);
    }
  }
  for(const [name,F] of Object.entries({Salt:cream,Indigo:blue,Trim:end,Brace:brace,Truss:truss,Shade:light,Wire:wire,Letters:type,Boats:ornament}))lay('almy'+name,F);
}
export function awning(K){
  details();
  const {b,emit,cyl,lit}=K;
  const mesh=(name,x,y,z,c,m,a=0,r=148)=>emit('almy'+name,x,y,z,1,1,1,c,m,a,.718,r);
  const posts=[-5.94,-5.94+bay,-5.94+bay*2,-5.94+bay*3];
  // Leave a full opening next to the handcart. The central pier on that
  // side is carried on a header between adjacent posts.
  for(const [i,x] of posts.entries()){
    mesh('Truss',x,2.861,0,walnut,wood,PI/2,295);
    b(x,2.673,0,.119,.119,7.131,walnut);
    for(const s of [-1,1]){
      const v=3.427*s;
      if(s===1&&i===2)continue;
      b(x,.019,v,.136,2.697,.136,cyan,wood);
      b(x,.005,v,.223,.124,.222,shade(cyan,.64),metal);
      b(x,2.617,v,.181,.082,.176,rope);
      mesh('Brace',x,2.132,v,cyan,wood,s*PI/2,184);
      if(i<3)mesh('Brace',x,2.123,v,cyan,wood,0,184);
      if(i>0)mesh('Brace',x,2.123,v,cyan,wood,PI,184);
    }
  }
  for(const s of [-1,1]){
    b(-1.851,2.573,s*3.427,8.472,.151,.166,cyan);
    b(-1.851,2.695,s*3.519,8.458,.035,.04,rope,brass);
    b(-1.851,2.984,s*2.728,8.322,.093,.084,walnut);
    // Each rolled-up canvas screen is bound in three places.
    for(let i=0;i<3;i++){
      const x=posts[i]+bay*.5;
      b(x,2.468,s*3.493,bay-.141,.098,.098,chalk,linen);
      for(const u of [-.978,0,.978])b(x+u,2.451,s*3.493,.032,.123,.12,burnt);
    }
  }
  b(-1.852,3.624,0,8.494,.112,.191,lapis,metal);
  for(let i=0;i<3;i++){
    const x=posts[i]+bay*.5;
    mesh('Salt',x,2.914,0,chalk,linen,0,370);
    mesh('Indigo',x,2.914,0,lapis,linen,0,370);
    mesh('Trim',x,2.914,0,burnt,linen,0,201);
    for(const s of [-1,1]){
      const v=s*2.019;
      b(x,3.088,v,2.72,.095,.093,honey);
      cyl(x,2.548,v,.016,.613,ink,metal);
      mesh('Shade',x,2.279,v,burnt,metal,0,95);
      mesh('Wire',x,2.279,v,ink,metal,0,44);
      lit(x,2.299,v,.091,.137,.091,[1,.734,.417],3.04);
    }
  }
  const X=-.488;
  b(X,2.166,3.732,3.338,.57,.117,lapis);
  for(const s of [-1,1]){
    b(X+1.654*s,2.144,3.792,.045,.612,.042,rope,brass);
    b(X+1.256*s,2.723,3.609,.042,.146,.424,walnut);
  }
  for(const y of [2.152,2.717])b(X,y,3.788,3.343,.042,.053,rope,brass);
  mesh('Letters',X,2.283,3.796,chalk,metal);
  mesh('Boats',X,2.279,3.796,rope,brass);
}

