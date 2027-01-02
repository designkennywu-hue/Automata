// Small double-ended fishing caïque alongside the Almyra terrace.
// Mandrakia, Milos. White painted sides, warm sheer band, small raised
// wheelhouse, lifting spar, deck floats and a high stem above the foredeck.
// https://www.vogue.co.uk/article/best-hotels-in-milos
// Naoussa. The bow lines climb to rings below the quay stones.
// https://discovercyclades.gr/images/islands/paros.jpg
// Original stationary model scaled to two surveyed eyes on pier four.
import {lay,MESH} from '../meshes.js';
import {box,quad,skin,tube} from './under-base.js';
import {metal,wood,stone,linen,china} from './room-kit.js';
const {PI,cos,sin,sqrt,abs,max,min}=Math,T=2*PI;
const palette={
  Wash:[[.817,.805,.671],stone,568],
  Oxblood:[[.601,.055,.025],metal,442],
  Aegean:[[.018,.093,.163],metal,471],
  Azure:[[.039,.282,.396],metal,348],
  Cedar:[[.38,.17,.054],wood,302],
  Motor:[[.028,.049,.051],metal,218],
  Glass:[[.026,.094,.118],china,337],
  Line:[[.211,.154,.089],linen,171],
  Bright:[[.888,.198,.022],linen,208],
  Alloy:[[.324,.331,.311],metal,135],
  Twine:[[.529,.345,.123],linen,111],
  Flax:[[.302,.181,.048],linen,167],
  Float:[[.739,.703,.554],linen,119],
};
const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const panel=(F,x,y,z,w,h,d)=>box(F,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);
const rope=(F,p,q,r=.012,k=.052,n=7)=>tube(F,steps(n,t=>
  p.map((x,i)=>x+t*(q[i]-x)-(i===1?4*k*t*(1-t):0))),r,5);
function bulb(F,x,y,z,rx,ry,rz,n=8,m=5){
  const G=steps(m,t=>{
    const a=(t-.5)*3.02;
    return Array.from({length:n},(_,i)=>[x+cos(T*i/n)*rx*cos(a),y+ry*sin(a),z+sin(T*i/n)*rz*cos(a)]);
  });
  skin(F,G,G.map(p=>[x,y,z]));
}
function hoop(F,x,y,z,R,r){
  tube(F,steps(24,t=>[x+R*cos(T*t),y+R*sin(T*t),z]),r,8,true);
}
// x is forward along the boat, y above water and z toward the quay.
// Every strake shares its edge vertices with the one above it.
function hull(P){
  const {Wash,Oxblood,Aegean,Azure,Cedar,Alloy,Line}=P;
  const n=36;
  const stations=steps(n,t=>{
    const a=2*t-1,stem=a>0?.467:.29;
    return {x:a*4.046,w:.033+1.254*(1-a*a)**.829*(1-.052*a),y:.946+.102*a*a+stem*a**4};
  });
  for(const s of [-1,1]){
    const plank=(F,i,j,out=s)=>{
      const rows=stations.map(b=>[i(b),j(b)]);
      skin(F,rows,rows.map(([x,y])=>[(x[0]+y[0])*.5,(x[1]+y[1])*.5,-out*2.4]),false);
    };
    const rim=({x,w,y})=>[x,y,s*w];
    const bevel=({x,w,y})=>[x,y-.069,s*(w+.011)];
    const strake=({x,w,y})=>[x,y-.21,s*w];
    const pin=({x,w,y})=>[x,y-.252,s*(w+.005)];
    const bilge=({x,w})=>[x*.964,.139,s*w*.903];
    const turn=({x,w})=>[x*.92,-.124,s*w*.761];
    const keel=({x})=>[x*.852,-.634,s*.029];
    const inner=({x,w,y})=>[x*.981,y-.013,s*w*.913];
    const floor=({x,w})=>[x*.961,.728,s*w*.861];
    plank(Aegean,rim,bevel);plank(Oxblood,bevel,strake);plank(Azure,strake,pin);
    plank(Wash,pin,bilge);plank(Oxblood,bilge,turn);plank(Aegean,turn,keel);
    plank(Wash,inner,floor,-s);
    for(let i=0;i<n;i++){
      const a=stations[i],b=stations[i+1];
      quad(Cedar,[rim(a),rim(b),inner(b),inner(a)],[0,1,0]);
      quad(Cedar,[floor(a),floor(b),[b.x*.961,.728,0],[a.x*.961,.728,0]],[0,1,0]);
    }
    tube(Aegean,stations.map(rim),.039,7);
    tube(Cedar,stations.map(pin),.024,6);
    tube(Azure,stations.map(b=>[b.x*.988,b.y*.41+.067,s*b.w*.971]),.02,5);
    for(let i=3;i<35;i+=2){
      const b=stations[i];
      tube(Wash,[floor(b),inner(b)],.044,6);
    }
    const b=stations[s>0?n:0];
    tube(Wash,[[s*3.417,-.654,0],[s*3.731,-.116,0],[s*3.902,.136,0],[b.x,b.y,0],[b.x+s*.038,b.y+.174,0]],.077,9);
    tube(Aegean,[[b.x,b.y+.063,0],[b.x+s*.039,b.y+.18,0]],.084,9);
  }
  // Open working deck with two end benches, rope guides and an aft hatch.
  for(const s of [-1,1]){
    panel(Azure,3.187*s,1.002,0,.401,.074,.862);
    panel(Cedar,3.187*s,.739,0,.386,.267,.764);
    panel(Alloy,3.215*s,1.074,.314,.269,.049,.084);
    panel(Alloy,3.215*s,1.12,.314,.045,.092,.052);
    panel(Alloy,3.215*s,1.201,.314,.242,.039,.05);
    for(let i=1;i<7;i++){
      const half=3.708*sqrt(max(.005,1-(i*.146)**2.3));
      panel(Line,0,.728,s*i*.155,half*2,.003,.009);
    }
  }
  panel(Wash,-2.55,.73,0,.652,.229,.989);
  panel(Azure,-2.55,.956,0,.705,.039,1.046);
  panel(Cedar,-2.55,.994,0,.644,.023,.977);
}
// Raised wheelhouse with rounded window surrounds on all four sides.
function windowPane(F,point,w,h,r,normal){
  const perimeter=[];
  for(let j=0;j<4;j++){
    const a=j*PI/2;
    for(let k=0;k<4;k++){
      const b=a+k*PI/6;
      perimeter.push(point((cos(a+.741)>0?1:-1)*(w/2-r)+r*cos(b),(sin(a+.741)>0?1:-1)*(h/2-r)+r*sin(b)));
    }
  }
  for(let i=1;i<perimeter.length-1;i++){
    const a=perimeter[0];quad(F,[a,perimeter[i],perimeter[i+1],perimeter[i+1]],normal);
  }
}
function helm(P){
  const {Wash,Aegean,Cedar,Glass,Motor,Bright,Float,Alloy,Azure}=P;
  const c=-1.123;
  panel(Wash,c,.727,0,1.701,.962,1.568);
  panel(Cedar,c,1.676,0,1.77,.084,1.647);
  panel(Wash,c,1.759,0,1.701,.729,1.568);
  panel(Cedar,c,2.478,0,1.926,.078,1.833);
  panel(Wash,c,2.548,0,1.996,.092,1.891);
  panel(Azure,c,2.63,0,1.965,.037,1.864);
  for(const s of [-1,1]){
    for(const i of [-1,0,1]){
      const xx=c+i*.522;
      const middle=(u,v,d)=>[xx+u,2.118+v,s*(.784+d)];
      windowPane(Cedar,(u,v)=>middle(u,v,.008),.473,.602,.068,[0,0,s]);
      windowPane(Glass,(u,v)=>middle(u,v,.015),.413,.541,.059,[0,0,s]);
      panel(Azure,xx,2.324,s*.802,.317,.016,.004);
    }
    for(const v of [-.365,.365]){
      const end=(u,h,d)=>[c+s*(.851+d),2.122+h,v+u];
      windowPane(Cedar,(u,h)=>end(u,h,.007),.674,.61,.081,[s,0,0]);
      windowPane(Glass,(u,h)=>end(u,h,.013),.604,.545,.064,[s,0,0]);
    }
    // Vertical door frame and forward vent.
    for(const x of [-1.915,-1.307])panel(Aegean,x,1.013,s*.799,.041,.683,.031);
    panel(Alloy,-1.406,1.42,s*.827,.026,.122,.041);
    for(let j=0;j<6;j++)panel(Motor,-.631,1.29+.049*j,s*.791,.406,.022,.014);
    // Grab rails and square work lamps below the roof.
    tube(Alloy,[[c-.621,2.637,s*.784],[c-.599,2.752,s*.784],[c+.599,2.752,s*.784],[c+.621,2.637,s*.784]],.021,7);
    panel(Motor,-.173,2.41,s*.78,.105,.135,.147);
    panel(Float,-.109,2.424,s*.78,.029,.101,.119);
    hoop(Bright,-1.59,1.59,s*.882,.251,.061);
    for(let i=0;i<4;i++){
      const a=(i+.5)*PI/2;
      tube(Float,steps(4,t=>[-1.59+.251*cos(a+.341*(t-.5)),1.59+.251*sin(a+.341*(t-.5)),s*.882]),.065,8);
    }
    panel(Aegean,-1.52,2.656,s*.565,.198,.051,.158);
    bulb(s<0?Bright:Azure,-1.52,2.743,s*.565,.057,.067,.058);
  }
  panel(Wash,-1.41,2.657,.21,.394,.084,.459);
  tube(Alloy,[[-1.42,2.74,.21],[-1.596,4.035,.21]],.012,5);
  panel(Motor,-1.004,2.681,-.098,.224,.116,.173);
  bulb(Float,-1.004,2.821,-.098,.108,.108,.078);
}
// Mast and raised net boom, with masthead lamps, stays, winch and fall.
function rig(P){
  const {Cedar,Line,Aegean,Azure,Alloy,Motor,Bright,Float}=P;
  const mast=[.205,5.533,0],tip=[2.778,4.791,-.207];
  tube(Cedar,[[.135,.722,0],mast],t=>.084-.041*t,11);
  tube(Aegean,[[.193,4.92,0],[.208,5.564,0]],.053,9);
  tube(Bright,[[.194,5.03,0],[.196,5.17,0]],.057,9);
  tube(Alloy,[[.207,5.167,-.536],[.207,5.167,.536]],.031,7);
  for(const s of [-1,1]){
    rope(Line,[.199,5.069,0],[-2.733,1.02,s*.706],.014,.054);
    rope(Line,[.207,5.167,s*.52],[.535,.925,s*1.147],.011,.03);
    bulb(Float,.206,5.225,s*.471,.052,.075,.055);
    panel(Alloy,.513,.955,s*1.17,.089,.062,.126);
  }
  panel(Alloy,.153,1.86,-.021,.264,.31,.341);
  tube(Cedar,[[.154,1.989,-.093],tip],t=>.076-.03*t,10);
  tube(Azure,[[2.586,4.586,-.198],tip],.055,8);
  rope(Line,mast,tip,.021,.093,11);
  rope(Line,[.14,1.891,.003],[.204,5.468,.041],.013,.09);
  tube(Motor,[[2.774,4.782,-.302],[2.774,4.782,-.117]],.083,9);
  tube(Line,[[2.836,4.79,-.21],[2.836,2.166,-.21],[2.727,2.166,-.21],[2.727,4.751,-.21]],.011,6);
  panel(Azure,2.776,2.037,-.204,.161,.213,.134);
  tube(Alloy,steps(10,t=>[2.777+.1*cos(PI*(1.5*t+.5)),1.941+.1*sin(PI*(1.5*t+.5)),-.209]),.015,6);
  for(const v of [-.213,.213])panel(Azure,.543,.729,v,.259,.452,.098);
  tube(Motor,[[.537,1.115,-.27],[.537,1.115,.27]],.137,10);
  for(const v of [-.103,0,.103])tube(Line,[[.537,1.115,v-.036],[.537,1.115,v+.036]],.153,10);
  // Stern pennant cut from two sheets, first course stitched to mast.
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const tip=(j,y)=>[.181-j*.124,y-.063*sin(j*.652),.078*sin(j*1.44)];
    for(let k=0;k<3;k++){
      const y=4.945-k*.083;
      quad(k===1?Float:Azure,[tip(i,y),tip(i+1,y),tip(i+1,y-.083),tip(i,y-.083)],[0,0,s]);
    }
  }
}
// Gillnets folded over the raised foredeck. The same height function
// underlies the folds, crossing twine and the row of individual floats.
function gear(P){
  const {Flax,Twine,Float,Aegean,Alloy,Line,Bright,Azure}=P;
  const net=(a,b,h=0)=>{
    const u=1.628+.932*a*(1-.165*b**4)+.019*sin(14*b+3*a);
    const v=-.058+b*(.846-.153*a)*(1-.13*a**4)+.018*sin(13*a+b*4);
    const y=.762+(.468+.067*sin(10*a+4*b)+.056*cos(12*b-3*a)+.041*sin(6*a-11*b))*
      (1-.591*(a**4+b**4)*.792)+h;
    return [u,y,v];
  };
  const grid=steps(14,a=>steps(12,b=>net(2*a-1,2*b-1)));
  skin(Flax,grid,grid.map(col=>[col[0][0],.137,0]),false);
  for(const s of [-1,1]){
    for(let k=0;k<2;k++){
      const n=k?14:12;
      for(let i=0;i<n;i++){
        const p=t=>k?net(t,s):net(s,t),A=p(2*i/n-1),B=p(2*(i+1)/n-1);
        quad(Flax,[A,B,[B[0],.727,B[2]],[A[0],.727,A[2]]],k?[0,0,s]:[s,0,0]);
      }
    }
  }
  for(let i=0;i<15;i++){
    const q=2*i/14-1;
    tube(Twine,steps(13,t=>net(q,2*t-1,.011)),.011,4);
    tube(Twine,steps(14,t=>net(2*t-1,q,.016)),.009,4);
  }
  // The edge of the net falls back over the timber fish hatch.
  for(let i=0;i<11;i++){
    const [x,y,z]=net(i*.184-.92,.93);
    tube(Twine,[[x,y,z],[x+.019,y-.069,z+.084],[x-.012,.775,z+.09],[x+.029,.739,z+.047]],.008,4);
  }
  const head=t=>net(2*t-1,.709-.167*cos(6*t),.052);
  tube(Line,steps(17,head),.024,6);
  for(let j=0;j<12;j++){
    const [x,y,z]=head((j+.5)/12);
    bulb(j%3?Float:Bright,x,y+.012,z,.069,.057,.05,6,4);
  }
  for(const s of [-1,1]){
    // Rubber sausage fenders on both sides hang from a rail lashing.
    for(const [u,v] of [[-1.298,1.187],[1.079,1.205]]){
      const x=u-.09,z=s*(v+.118);
      tube(Line,[[u,1.015,s*v],[x,.795,z]],.016,5);
      bulb(Float,x,.594,z,.094,.257,.094,8,6);
      bulb(Aegean,x,.8,z,.063,.07,.063,7,4);
    }
  }
  // Coiled painter on the lazarette. Hairline ridges read from the pier.
  tube(Twine,steps(61,t=>[-2.545+(.132+.13*t)*cos(t*9*PI),1.035,
    -.057+(.132+.13*t)*sin(t*9*PI)]),.014,5);
  // Wheelhouse access. Sliding panel, keeper, traveller and rope handle.
  for(const side of [-1,1]){
    panel(Aegean,-1.985,.927,side*.555,.037,.508,.043);
    panel(P.Cedar,-1.987,.947,side*.271,.024,.379,.503);
    panel(Alloy,-2.013,1.342,side*.447,.043,.142,.039);
  }
  panel(Aegean,-1.985,1.416,0,.046,.025,1.176);
  panel(Aegean,-1.985,1.281,0,.044,.283,.021);
  // A strapped pair of working floats at the stern.
  for(const side of [-1,1]){
    bulb(side===1?Bright:Azure,-2.479,.817,side*.664,.145,.134,.133,8,5);
    tube(Line,[[-2.508,.904,side*.71],[-2.518,1.024,side*.781],[-2.623,1.008,side*.756]],.012,5);
  }
  panel(Azure,-.415,1.04,.975,.411,.202,.286);
  panel(Alloy,-.415,.729,.975,.19,.322,.213);
  panel(Alloy,-.415,1.239,.975,.43,.037,.305);
}
function boatMeshes(){
  if(MESH.inKaikiWash)return;
  const P=Object.fromEntries(Object.keys(palette).map(k=>[k,[]]));
  hull(P);helm(P);rig(P);gear(P);
  // Two wall eyes surveyed at z 6950.76 and 6959.11, y 12.691.
  // A short loop through each eye closes the end of the bowed warp.
  for(const [s,x] of [[1,4.82],[-1,-3.53]]){
    const tip=[x,2.721,1.61];
    const cleat=[3.215*s,1.159,.314];
    rope(P.Twine,cleat,tip,.021,.174,15);
    tube(P.Twine,steps(11,t=>[x,2.656+.065*cos(T*t),1.609+.074*sin(T*t)]),.017,5,true);
  }
  for(const [name,F] of Object.entries(P))lay('inKaiki'+name,F);
}
export function quayBoat(K,f){
  boatMeshes();
  // The boat runs parallel to the coping, with port side out to sea.
  for(const [name,[c,m,range]] of Object.entries(palette))
    K.emit('inKaiki'+name,f.z-6955.58,9.97-f.y,-588.79-f.x,1,1,1,c,m,0,.419,range);
}

