import {frame} from './room-sites.js';
import {roomEnvelope} from '../room-camera.js';
import {readingRoom} from './alder-books.js';
import {alderBakery} from './alder-bakery.js';
import {kit,plaster,brass,metal,stone,wood,linen,lamp,ink,steel,walnut,paper,bronze,honey,shade} from './room-kit.js';

const ivory=[.754,.684,.568],jade=[.038,.159,.134],gilt=[.557,.322,.119],copper=[.566,.172,.066],
   marine=[.037,.107,.139],wheat=[.627,.429,.218],pearl=[.824,.798,.695];
export function upperShops(world,f,K,V,glass){
  const {b,lit}=K,{left:L,front:F,rear:R,floor:Y}=V.alder.upper;
  const H=Y+3.56,C=(R+F)/2,D=F-R,X=-V.w/2;
  const [book,baker]=f.tenants.filter(t=>t.level===1&&t.side===-1&&t.index<2);
  const edge=book.x;
  for(const t of [book,baker]){
    Object.assign(t,{plan:'shop',depth:t.x-L,connectedTo:t===book?baker.id:book.id});
  }
  // Adapt both projection near plane and collision to the narrow prep
  // aisle. Fade back to the free-flight clearance outside the shop.
  const [x,z]=f.at((edge+L)/2,C),room=frame(x,f.y+Y,z,f.a);
  const radius=roomEnvelope(room,edge-L,D,H-Y),previous=world.cameraRadius;
  world.cameraRadius=p=>Math.min(radius(p),previous?.(p)??.72);
  // The retained gallery deck carries the first 1.87 m. Lap the hidden
  // edge of the new plate under its bearer and bridge the seam in brass.
  b((X+L)/2,Y-.298,C,X-L,.298,D+.206,ivory,stone);
  b(X,Y-.018,C,.113,.023,D,gilt,brass);
  b((edge+L)/2,H-.008,C,edge-L,.22,D+.213,ivory,plaster);
  b((X+L)/2,Y,R-.071,X-L,3.564,.142,paper,plaster);
  for(const h of [Y,H-.399]){
    const k=h===Y?.891:.401;
    b(L-.083,h,C,.166,k,D+.185,ivory,stone);
    b((X+L)/2,h,F+.072,X-L,.991*k,.144,ivory,stone);
  }
  glass.side(L-.082,R,F,Y+.887,H-.394,-1);
  glass.end(L-.082,X,Y+.883,H-.394,H-.394,F+.074,1);
  for(let i=0;i<=6;i++)b(L-.077,Y+.841,F-D*i/6,.15,2.358,.074,jade,metal);
  for(const x of [L+.04,(L+X)/2,X-.067])b(x,Y+.847,F+.08,.132,2.373,.122,jade,metal);
  for(const h of [Y+.866,Y+2.656,H-.438]){
    b(L-.073,h,C,.172,.087,D+.101,jade,metal);
    b((L+X)/2,h,F+.084,X-L,.086,.154,jade,metal);
  }
  for(const t of [book,baker]){
    const c=t===book?marine:copper;
    b(edge,Y+2.685,t.z,.291,.755,t.width-.04,c,wood);
    b(edge+.157,Y+2.817,t.z,1.907,.477,.031,c,71,Math.PI/2,32+t.sign,190);
    lit(edge,Y+2.653,t.z,.133,.032,t.width-.122,lamp,1.354);
  }
  bayWindow(f,K,V);
  balcony(f,K,V,glass);
  shopLight(world,f,K,V,joinery(f,K,V));
  alderBakery(f,K,V,glass);
  readingRoom(f,K,V);
  f.shopWalk={
    books:[[-5.462,-1.694,Y],[-9.095,-1.694,Y],[-9.095,.424,Y]],
    pastry:[[-5.462,-1.694,Y],[-7.666,-1.694,Y]]
  };
  f.special.alderleaf=[-4.863,-3.547,Y+1.469,131,-2,71];
  f.special.alderwest=[-15.22,8.46,3.594,-36,-12,68];
}

// Carry the public deck beyond the stone wall on expressed cantilever
// ribs. Retain the outdoor walk underneath and set the roof drain on
// the uphill return. Window bars align with alternate joists.
function bayWindow(f,K,V){
  const {b,emit,cyl,lit}=K,{floor:Y,left:L,front:F,rear:R}=V.alder.upper;
  const H=Y+3.56,C=(R+F)/2,D=F-R,X=-V.w/2,A=(X+L)/2;
  b(A,Y-.421,C,X-L+.213,.146,D+.204,marine,metal);
  b(L-.073,Y-.461,C,.228,.495,D+.327,jade,metal);
  b(L-.182,Y-.422,C,.044,.072,D+.316,gilt,brass);
  b(L-.132,Y+.687,C,.162,.118,D+.255,gilt,brass);
  b(L-.146,H-.19,C,.352,.427,D+.49,jade,metal);
  b(L-.337,H+.163,C,.063,.061,D+.515,bronze,brass);
  b(A,H+.189,C,X-L+.31,.147,D+.41,steel,metal);
  for(let j=0;j<=6;j++){
    const v=F-D*j/6;
    b(A,Y-.539,v,X-L+.157,.16,.133,wheat,wood);
    b(L-.201,Y-.102,v,.149,3.716,.133,jade,metal);
    if(j%2===0){
      b(L-.298,Y+.292,v,.058,3.195,.059,bronze,brass);
      b(X-.321,Y-.943,v,.328,.567,.203,marine,metal);
      emit('inDeckKnee',A-.143,Y-1.059,v,.178,.617,1.965,ivory,stone,Math.PI/2,.32,156);
    }
    if(j<6){
      const z=v-D/12;
      b(A,Y-.437,z,.839,.03,.087,ink,metal);
      lit(A,Y-.455,z,.641,.018,.054,lamp,1.368);
    }
  }
  for(const d of [-1,1]){
    const z=d<0?R-.092:F+.112;
    b(A,Y-.442,z,X-L+.382,.479,.146,jade,metal);
    b(A,Y-.415,z+.075*d,X-L+.311,.073,.041,gilt,brass);
    b(A,H-.176,z,X-L+.551,.448,.193,jade,metal);
    b(A,H+.178,z+.101*d,X-L+.519,.063,.112,gilt,brass);
  }
  // Fluted fascia panels and blind recesses give the high bay its own
  // identity on the long parking elevation.
  for(let i=0;i<6;i++){
    const v=F-D*(i+.5)/6;
    b(L-.178,Y+.089,v,.071,.566,1.237,i<3?marine:jade,metal);
    for(let k=-4;k<=4;k++)b(L-.216,Y+.112,v+.13*k,.036,.52,.042,i<3?wheat:copper,wood);
    b(L+.091,H-.614,v,.184,.23,1.364,walnut,wood);
    if(i===0||i===4||i===5){
      const drop=i===4?.469:i===0?.682:.277;
      b(L+.082,H-.597-drop,v,.047,drop,1.292,shade(ivory,.831),linen);
      b(L+.093,H-.632-drop,v,.064,.043,1.326,bronze,brass);
    }
  }
  b(X-.304,2.231,R-.256,.162,5.483,.174,steel,metal);
  cyl(X-.296,.17,R-.253,.139,2.407,steel,metal);
  b(X-.308,H+.256,R-.187,.344,.249,.278,marine,metal);
}

function joinery(f,K,V){
  const {b,cyl,lit}=K,{floor:Y,left:L,front:F,rear:R}=V.alder.upper;
  const H=Y+3.56,E=-6.809,W=E-L;
  // Open throat between both shop windows. The staff gap stays within
  // the bakery. A single egress line is shared by the two front tables.
  for(const [z,c] of [[F-.022,marine],[-.423,marine],[-2.965,copper],[R+.047,copper]]){
    b(E,Y,z,.188,2.698,.131,c,wood);
    b(E+.107,Y+.046,z,.062,2.631,.051,gilt,brass);
    b(E,Y,z,.297,.216,.206,bronze,brass);
  }
  for(const [a,d] of [[-.423,F-.022],[R+.047,-2.965]]){
    const mid=(a+d)/2;
    b(E,Y+.096,mid,.092,.174,d-a,walnut,wood);
    b(E,Y+2.305,mid,.092,.066,d-a,gilt,brass);
    for(let k=1;k<7;k++)b(E,Y+2.371,a+(d-a)*k/7,.088,.314,.04,honey,wood);
  }
  for(let k=0;k<17;k++){
    const u=L+.234+k*(W-.468)/16;
    b(u,H-.093,(F+R)/2,.062,.094,F-R,shade(wheat,.72+.067*(k%3)),wood);
  }
  for(const z of [-1.64,1.978]){
    b(-8.98,H-.156,z,4.374,.076,.06,ink,metal);
    for(let i=0;i<3;i++){
      const x=-7.531-i*1.366;
      cyl(x,H-.26,z,.129,.11,bronze,brass);
      lit(x,H-.279,z,.095,.019,.096,lamp,1.948);
    }
  }
  // Fit the reading room and the pastry bench into the same four-light
  // budget as the court. Reflect the centre probe across each party line.
  const lighting=kit(f,261,{});
  for(const x of [-7.67,-10.269]){
    lighting.point(x,Y+2.72,1.013,4.368,[1,.847,.643],14.8);
    lighting.point(x,Y+2.694,-3.344,4.642,[1,.889,.714],15.74);
  }
  return new Float32Array(lighting.lamps);
}

function shopLight(world,f,K,V,lights){
  const {left:L,front:F,rear:R,floor:Y}=V.alder.upper;
  const u=(L-6.809)/2,y=Y+1.517,v=(F+R)/2,normal=new Float32Array(K.lamps);
  for(const [a,b,c,data] of [[u,y,v,lights],[2*L-u,y,v,normal],[-13.618-u,y,v,normal],
    [u,y,2*R-v,normal],[u,y,2*F-v,normal],[u,2*Y-y,v,normal],[u,2*(Y+3.56)-y,v,normal]]){
    const [x,z]=f.at(a,c);
    (world.lampZones??=[]).push({x,y:f.y+b,z,lights:data});
  }
}

// A clear guard panel between the standoff clamps, with a steel rail
// above it. The west and east galleries stop at both bridge landings.
// The rear guard terminates at the stair opening, leaving the flight clear.
function balcony(f,K,V,glass){
  const {b,lit}=K,{floor:y,front:F}=V.alder.upper;
  const gap=V.w*.234,face=gap+2.749,a=V.back+3.242,span=V.alder.span;
  const h=y+.115,top=y+1.044;
  for(const q of [-1,1])glass.side(q*(gap+.059),a+1.157,.895,h,top,-q);
  glass.end(-gap+.049,gap-.049,h,top,top,.945,-1);
  glass.end(-gap+.049,gap-2.188,h,top,top,a+1.106,1);
  glass.end(-gap+.049,gap-.049,h,top,top,3.157,1);
  const pal=[[.944,.305,.081],[.091,.457,.481],[.894,.56,.062],[.79,.13,.071]];
  // Keep each group of fins at a lease boundary. Accent groups grow at
  // the stair and the shared reading room rather than repeating per shop.
  for(const [q,j,id,n] of [[1,1,2,5],[1,3,0,4],[1,5,1,5],[1,6,2,3],
       [-1,2,1,4],[-1,4,3,5],[-1,6,0,4]]){
    const z=3.212-j*span;
    for(let i=0;i<n;i++){
      const k=i-(n-1)/2,z0=z+k*.154,d=.34-.032*Math.abs(k);
      const u=q*(face-.341+.056*Math.abs(k));
      const color=shade(pal[id],.746+.079*i);
      b(u,y+.076,z0,d,3.201,.091,color,metal);
      b(u-q*d*.48,y+.079,z0,.031,3.183,.082,shade(color,1.178),metal);
    }
    for(const h of [y+.018,y+3.275])b(q*(face-.27),h,z,.607,.062,.147*n,jade,metal);
    lit(q*(face-.237),y+3.351,z,.36,.037,.211*n,[1,.811,.541],1.771);
  }
  // The remaining reading bay uses its own short colour return so the
  // shared threshold and the views between the two trades stay open.
  for(let k=0;k<4;k++)b(-6.651+.103*k,y+.064,F-.02-k*.107,.143,3.344,.071,shade(copper,.87+.14*k),metal);
  for(const q of [-1,1]){
    b(q*(gap+.267),7.349,V.center,.266,.093,V.d-.45,pearl,plaster);
    lit(q*(gap+.203),7.326,V.center,.063,.026,V.d-.537,[1,.841,.62],1.674);
    for(let j=0;j<7;j++){
      const z=3.212-(j+.5)*span;
      if((j+(q===1?2:0))%3)continue;
      const u=q*(gap+.812);
      b(u,7.365,z,.241,.037,1.674,ink,metal);
      for(const t of [-1,0,1])b(u+t*.077,7.351,z,.025,.017,1.646,steel,metal);
    }
  }
  f.special.aldercolour=[.756,1.603,y+1.62,6,8,73];
  f.special.alderspan=[3.481,1.943,y+1.531,76,-1,63];
  f.special.alderlane=[-11.5,-8.631,1.611,-159,-24,75];
  f.special.alderentry=[-10.493,2.643,1.481,-14,-13,76];
}
