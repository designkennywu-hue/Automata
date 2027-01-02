// Sori archive. Free-standing field camera and a chronology of portable
// cameras. Local front is +v. All four cameras are original designs.
// Exhibition cases, stepped mounts and angled caption cards in Korea
// https://tong.visitkorea.or.kr/cms/resource/85/3329885_image2_1.JPG
// https://www.nfm.go.kr/site/english/images/display/2025/2025_photo_pic2-1.jpg
// Timber standards, leather handle, rails and split tripod legs
// https://dominicwinter.blob.core.windows.net/stock/663179-10.jpg
// https://www.antiguedadestecnicas.com/productos/B-828.php
// Twin-lens front geometry, focusing scales and rangefinder shoulders
// https://flints.blob.core.windows.net/stock/1687-1.jpg
// https://www.leitz-auction.com/media/15/2f/2f/1705251557/14512_7.jpg
// https://www.leitz-auction.com/media/6f/g0/15/1702893712/39197_1.jpg
import {lay,MESH} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {metal,brass,wood,china,linen,glow} from './room-kit.js';

const {PI,cos,sin,hypot}=Math,T=PI*2;
const plateFinishes={
  Mahogany:[[.315,.080,.024],wood],
  Brass:[[.74,.426,.105],brass],
  Black:[[.022,.019,.021],linen],
  Blue:[[.014,.103,.123],china],
  Pearl:[[.801,.739,.617],china],
  Red:[[.224,.026,.027],linen]
};
const caseFinishes={
  Mahogany:[[.212,.092,.042],wood],
  Brass:[[.588,.304,.084],brass],
  Black:[[.019,.019,.023],metal],
  Blue:[[.017,.094,.115],china],
  Pearl:[[.768,.71,.578],china],
  Nickel:[[.433,.473,.478],metal],
  Light:[[1,.81,.51],glow]
};
function display(K,key,finishes,build){
  const names=Object.keys(finishes);
  if(!MESH[key+names[0]]){
    const sets=Object.fromEntries(names.map(n=>[n,[]]));
    build(sets);
    for(const n of names)lay(key+n,sets[n]);
  }
  for(const name of names){
    const [c,m]=finishes[name];
    K.emit(key+name,0,0,0,1,1,1,c,m,0,m===glow?1.8:.37,52);
  }
}
const block=(F,x,y,z,w,h,d)=>box(F,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);
const line=(F,A,B,r,n=6)=>tube(F,[A,B],r,n);
const shift=(p,d,s)=>p.map((a,i)=>a+d[i]*s);
const unit=p=>p.map(a=>a/hypot(...p));
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];

// Turn a profile around the local optical axis. Successive rings may
// share their depth, producing a real annular face at the lens mouth.
function turn(F,C,axis,profile,n=14){
  const A=unit(axis),U=unit(cross(Math.abs(A[1])>.95?Z:Y,A)),V=cross(A,U);
  let old;
  for(const [d,r] of profile){
    const centre=shift(C,A,d);
    const ring=r?Array.from({length:n},(_,i)=>shift(shift(centre,U,r*cos(i*T/n)),V,r*sin(i*T/n))):Array(n).fill(centre);
    if(old)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      let p=[old[i],old[j],ring[j],ring[i]];
      if(old[i]===old[j])p=[old[i],ring[j],ring[i],ring[i]];
      const normal=unit(cross(p[1].map((v,k)=>v-p[0][k]),p[2].map((v,k)=>v-p[0][k])));
      F.push({P:p,N:[normal,normal,normal,normal]});
    }
    old=ring;
  }
}
const knob=(F,C,A,r,h,n=10)=>turn(F,C,A,[[0,r],[h*.82,r],[h,r*.85],[h,0]],n);
function stroke(F,x,y,z,X,Y,width){
  const s=.5*width/hypot(X-x,Y-y),u=s*(Y-y),v=s*(x-X);
  quad(F,[[x+u,y+v,z],[X+u,Y+v,z],[X-u,Y-v,z],[x-u,y-v,z]],Z);
}
function ticks(F,x,y,z,r,n){
  for(let i=0;i<n;i++){
    const a=i*T/n,k=i%5?.914:.827,u=r*cos(a),v=r*sin(a);
    stroke(F,x+u,y+v,z,x+u*k,y+v*k,.041*r);
  }
}
function objective(P,x,y,z,r,h,colour,n=20){
  const {Blue,Black,Pearl}=P,C=[x,y,z];
  turn(colour,C,Z,[[0,r*1.1],[h*.17,r*1.1],[h*.18,r*.906],
    [h*.76,r*.906],[h*.79,r],[h*.98,r],[h,r*.96],[h,r*.905]],n);
  // Inner blackened barrel and recessed blue-coated convex element.
  turn(Black,C,Z,[[h*.988,r*.907],[h*.988,r*.655],[h*.804,r*.655],[h*.804,r*.54]],n);
  turn(Blue,C,Z,[[h*.80,r*.552],[h*.836,r*.48],[h*.884,r*.29],[h*.904,0]],n);
  turn(Black,C,Z,[[h*.897,.115*r],[h*.913,0]],9);
  turn(Black,C,Z,[[h*.555,.903*r],[h*.558,.947*r],[h*.65,.947*r],[h*.653,.903*r]],n);
  ticks(Pearl,x,y,z+h*.99,r*.874,28);
  // The highlight and its dim secondary reflection sit within the hood.
  const spot=(u,v,w,d)=>turn(Pearl,[x+u*r,y+v*r,z+h*d],Z,[[0,w*r],[.002*r,0]],8);
  spot(-.212,.257,.079,.896);
  spot(.264,-.22,.031,.897);
}
function bellows(F,x,y,start,end,w,h,taper,folds,edging){
  let old;
  for(let i=0;i<=folds*2;i++){
    const t=i/(2*folds),r=(i%2?1:.927)*(1-t*taper),z=start+(end-start)*t;
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*r,y+v*h*r,z]);
    if(i)for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(F,[old[j],old[k],ring[k],ring[j]],[[0,-1,0],X,Y,[-1,0,0]][j]);
      // Dark binding picks up the outer crest even on the unlit side.
      if(edging&&i%2)line(edging,ring[j],ring[k],.00145,4);
    }
    old=ring;
  }
}
// Raised enamel caption on a slope with the date of each exhibit.
function plaque(P,x,y,z,date,w){
  const {Blue,Pearl,Brass}=P;
  const put=(a,b,q=0)=>[x+w*a,y+w*(b*.64+q*.768),z+w*(-b*.768+q*.64)];
  const patch=(F,a,b,W,H,q)=>quad(F,[put(a,b,q),put(a+W,b,q),put(a+W,b+H,q),put(a,b+H,q)],[0,.768,.64]);
  patch(Brass,-.50,0,1,.375,0);
  patch(Blue,-.484,.014,.968,.347,.004);
  const segments=[ [0,2,1,2],[1,2,1,1],[1,1,1,0],[0,0,1,0],[0,1,0,0],[0,2,0,1],[0,1,1,1] ];
  const digit=['012345','12','01643','01623','5612','05623','056234','012','0123456','015623'];
  Array.from(String(date)).forEach((n,i)=>{
    for(const d of digit[n]){
      const [a,b,c,e]=segments[d];
      patch(Pearl,-.403+i*.108+Math.min(a,c)*.068,.122+Math.min(b,e)*.07,
        Math.abs(a-c)*.068+.012,Math.abs(b-e)*.07+.012,.008);
    }
  });
  patch(Brass,.065,.062,.009,.245,.008);
  for(const [b,end] of [[.255,.264],[.203,.308],[.153,.245],[.104,.152]])
    patch(Pearl,.115,b,end,.015,.008);
  for(const a of [-.36,.36])line(Brass,put(a,.302,-.004),[x+a*w,y-.001,z-.238*w],.004);
}

// Split sliding legs clamp to a round head. Each pair of upper battens
// straddles the sliding shoe and shares a cross-pin at the top.
function tripod({Mahogany,Black,Brass}){
  turn(Black,[0,1.074,0],Y,[[0,0],[0,.078],[.024,.134],[.089,.134],[.105,.11],[.105,0]],22);
  turn(Brass,[0,1.074,0],Y,[[.04,.135],[.062,.135]],22);
  knob(Brass,[.09,1.12,.05],X,.024,.089);
  for(let j=0;j<3;j++){
    const t=(2*j+1)*PI/3,dx=sin(t),dz=cos(t),normal=[dx,0,dz],axis=[dz,0,-dx];
    const point=(a,u=0,v=0)=>{
      const r=.573-.468*a+v;
      return [dx*r+dz*u,.082+1.044*a,dz*r-dx*u];
    };
    function beam(F,a,b,u,w,d){
      const slice=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([h,k])=>point(t,u+h*w*.5,k*d*.5));
      const A=slice(a),B=slice(b);
      for(let i=0;i<4;i++){
        const k=(i+1)%4;
        quad(F,[A[i],A[k],B[k],B[i]],[normal.map(a=>-a),axis,normal,axis.map(a=>-a)][i]);
      }
      quad(F,A,[0,-1,0]);quad(F,B,Y);
    }
    beam(Mahogany,.024,.756,0,.033,.037);
    for(const s of [-1,1])beam(Mahogany,.394,1.012,s*.032,.025,.044);
    beam(Black,.379,.445,0,.102,.062);
    beam(Brass,.402,.424,0,.105,.065);
    beam(Brass,.716,.743,0,.093,.048);
    beam(Brass,.939,.967,0,.096,.048);
    beam(Black,0,.055,0,.039,.048);
    beam(Brass,.048,.064,0,.043,.051);
    knob(Brass,point(.414,0,.03),normal,.013,.036);
    for(const s of [-1,1])knob(Brass,point(.988,.044*s),axis.map(q=>q*s),.013,.012);
    // Spreader arms keep the three feet registered in the exhibit.
    line(Brass,[0,.396,0],point(.302),.005);
  }
  knob(Black,[0,.383,0],Y,.03,.024);
}

function field(P){
  const {Mahogany,Brass,Black,Blue,Pearl,Red}=P;
  // Oxidized plinth, brass security edge and ivory mounting surface.
  block(Black,0,.007,0,1.433,.037,1.227);
  block(Blue,0,.041,0,1.50,.03,1.29);
  block(Pearl,0,.071,0,1.467,.012,1.257);
  for(const s of [-1,1]){
    block(Brass,0,.068,s*.636,1.50,.025,.013);
    block(Brass,s*.742,.068,0,.013,.025,1.255);
  }
  tripod(P);
  // Bed, focus carriage and side rack engraved in 10 mm divisions.
  block(Mahogany,0,1.178,-.012,.412,.036,.531);
  block(Black,0,1.214,-.011,.296,.008,.488);
  for(const s of [-1,1]){
    block(Brass,.177*s,1.214,0,.038,.011,.495);
    block(Mahogany,.178*s,1.225,.018,.016,.009,.444);
    knob(Black,[.198*s,1.197,.218],[s,0,0],.022,.026);
    knob(Brass,[.223*s,1.197,.218],[s,0,0],.017,.012);
  }
  block(Brass,.204,1.182,.003,.006,.027,.323);
  for(let i=0;i<=30;i++){
    const h=i%5?.008:.019;
    block(Black,.208,1.207-h,-.145+i*.01,.001,h,.0016);
  }
  // Rear focusing screen and removable dark slide.
  block(Mahogany,0,1.216,-.212,.394,.456,.063);
  block(Black,0,1.251,-.246,.345,.389,.008);
  block(Pearl,0,1.272,-.252,.314,.35,.008);
  for(const n of [-1,0,1]){
    block(Blue,n*.074,1.277,-.257,.0016,.338,.001);
    block(Blue,0,1.453+n*.082,-.257,.304,.0015,.001);
  }
  tube(Black,Array.from({length:21},(_,i)=>[.033*cos(i*T/20),1.454+.033*sin(i*T/20),-.26]),.0016,4,true);
  for(const y of [1.292,1.596]){
    block(Red,0,y,-.263,.356,.025,.015);
    for(const s of [-1,1])knob(Brass,[.147*s,y+.012,-.27],[0,0,-1],.007,.006);
  }
  for(const s of [-1,1]){
    block(Brass,.195*s,1.268,-.212,.009,.318,.025);
    line(Brass,[.196*s,1.469,-.212],[.199*s,1.227,-.055],.008);
    knob(Brass,[.194*s,1.469,-.212],[s,0,0],.021,.026);
    block(Brass,.113*s,1.663,-.212,.053,.017,.043);
  }
  tube(Black,[[-.12,1.678,-.212],[-.083,1.717,-.212],[0,1.724,-.212],
    [.083,1.717,-.212],[.12,1.678,-.212]],.012,7);
  bellows(Red,0,1.45,-.19,.165,.172,.197,.329,16,Black);
  // The front standard rides on the rails with two locking screws.
  block(Mahogany,0,1.233,.165,.38,.039,.069);
  block(Mahogany,0,1.27,.174,.289,.34,.038);
  block(Black,0,1.322,.197,.245,.259,.01);
  block(Mahogany,0,1.331,.204,.229,.236,.015);
  for(const s of [-1,1]){
    block(Mahogany,s*.161,1.271,.172,.035,.36,.042);
    block(Brass,s*.155,1.29,.195,.013,.32,.008);
    block(Brass,0,1.444+s*.14,.197,.291,.012,.009);
    line(Brass,[.176*s,1.387,.17],[.18*s,1.245,.034],.007);
    knob(Brass,[.175*s,1.387,.171],[s,0,0],.019,.028);
    for(const y of [1.307,1.589])knob(Brass,[.129*s,y,.193],Z,.009,.014);
    knob(Brass,[.162*s,1.251,.197],Z,.013,.018);
  }
  objective(P,0,1.45,.209,.077,.104,Brass,28);
  // Hinged shutter quadrant, aperture pointer and engraved registration.
  knob(Brass,[-.084,1.529,.211],Z,.021,.009,16);
  knob(Black,[-.084,1.529,.219],Z,.018,.004,16);
  ticks(Pearl,-.084,1.529,.224,.016,15);
  stroke(Brass,-.084,1.529,.225,-.074,1.537,.003);
  block(Brass,0,1.343,.212,.084,.016,.004);
  for(let j=-3;j<=3;j++)block(Black,j*.009,1.346,.214,.003,.009,.0025);
  // Pneumatic release drapes from the shutter to a leather squeeze bulb.
  tube(Black,[[.072,1.445,.25],[.125,1.429,.27],[.201,1.36,.237],
    [.229,1.173,.211],[.207,1.053,.164],[.213,.96,.18]],.0055,6);
  turn(Red,[.213,.966,.18],[0,-1,0],[[0,.011],[.021,.02],[.06,.028],[.081,.022],[.094,0]],12);
  turn(Brass,[.213,.968,.18],Y,[[0,.012],[.01,.012],[.012,0]],10);
  // Caption rail at the front-right corner, clear of the lens.
  block(Blue,.558,.081,.53,.227,.026,.142);
  block(Brass,.558,.106,.53,.028,.659,.028);
  block(Blue,.558,.76,.53,.217,.029,.097);
  plaque(P,.558,.789,.587,1898,.309);
}
export function plateCamera(K){ display(K,'inSoriPlate',plateFinishes,field); }

// Wound sheet metal shoulders and leatherette centre share the same
// rounded plan. The width and depth here are full dimensions.
function rounded(F,x,y,z,w,h,d,r){
  const points=[];
  for(let j=0;j<4;j++)for(let i=0;i<=4;i++){
    const theta=(j+i/4)*PI/2;
    points.push([x+(j===0||j===3?1:-1)*(w*.5-r)+r*cos(theta),
      z+(j<2?1:-1)*(d*.5-r)+r*sin(theta)]);
  }
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[c,e]=points[(i+1)%points.length];
    const u=[a,y,b],v=[c,y,e],U=[a,y+h,b],V=[c,y+h,e];
    quad(F,[u,U,V,v],[e-b,0,a-c]);
    quad(F,[[x,y,z],u,v,v],[0,-1,0]);
    quad(F,[[x,y+h,z],U,V,V],Y);
  }
}
// Portable folding camera. Front standard rides on a drop-down bed,
// flanked by the crossed brackets of its strut finder.
function press(P,x,y,z){
  const {Nickel,Black,Pearl,Mahogany,Brass}=P;
  rounded(Black,x,y,z-.042,.23,.155,.077,.017);
  rounded(Nickel,x,y+.152,z-.042,.231,.014,.078,.017);
  rounded(Mahogany,x,y+.165,z-.042,.191,.013,.061,.012);
  block(Black,x,y,z+.065,.16,.012,.149);
  block(Nickel,x,y+.011,z+.069,.108,.005,.128);
  block(Black,x,y+.015,z+.106,.114,.122,.021);
  block(Nickel,x,y+.019,z+.118,.099,.111,.005);
  bellows(Black,x,y+.078,z-.007,z+.102,.066,.061,.309,8);
  for(const s of [-1,1]){
    const u=x+.073*s;
    block(Nickel,u,y+.012,z+.065,.008,.007,.143);
    line(Nickel,[x+.05*s,y+.083,z+.116],[u+.006*s,y+.083,z+.116],.004);
    line(Nickel,[u,y+.017,z+.114],[u,y+.025,z+.114],.004);
    line(Nickel,[u,y+.118,z],[u,y+.02,z+.114],.004);
    line(Nickel,[u+.006*s,y+.011,z],[u+.006*s,y+.083,z+.116],.003);
    knob(Brass,[u,y+.055,z+.07],[s,0,0],.006,.011);
    knob(Brass,[x+.09*s,y+.125,z-.005],Z,.009,.012);
    block(Black,x+s*.014,y+.178,z-.039,.005,.022,.016);
  }
  block(Black,x,y+.197,z-.039,.03,.004,.016);
  knob(Nickel,[x-.061,y+.176,z-.043],Y,.016,.013);
  tube(Mahogany,[[x-.116,y+.14,z-.039],[x-.145,y+.107,z-.036],
    [x-.144,y+.049,z-.034],[x-.116,y+.026,z-.039]],.006,5);
  objective(P,x,y+.078,z+.119,.04,.034,Brass);
  // Contact print in a thin bordered card next to the camera.
  block(Black,x+.248,y,z-.004,.134,.013,.037);
  block(Pearl,x+.248,y+.005,z+.009,.129,.148,.009);
  block(Black,x+.248,y+.012,z+.014,.114,.126,.003);
  for(const [u,w,h] of [[-.041,.02,.039],[-.023,.014,.064],[0,.025,.046],[.03,.028,.082]])
    block(Nickel,x+.248+u,y+.018,z+.016,w,h,.002);
  turn(Pearl,[x+.226,y+.117,z+.017],Z,[[0,.009],[.001,0]],12);
}
// Twin-lens waist-level reflex with unfolded waist finder and focusing drum.
function twin(P,x,y,z){
  const {Blue,Black,Nickel,Brass,Pearl}=P;
  rounded(Black,x,y+.007,z,.139,.177,.104,.011);
  rounded(Nickel,x,y,z,.142,.009,.107,.011);
  rounded(Nickel,x,y+.171,z,.142,.011,.107,.011);
  block(Nickel,x,y+.015,z+.058,.113,.151,.01);
  block(Black,x,y+.018,z+.064,.108,.145,.005);
  block(Pearl,x,y+.164,z+.055,.093,.013,.004);
  for(let k=-2;k<=2;k++)block(Black,x+k*.011,y+.167,z+.057,.005,.007,.002);
  // Viewing lens has a slightly smaller barrel than the taking lens.
  objective(P,x,y+.057,z+.065,.035,.032,Nickel);
  objective(P,x,y+.129,z+.065,.031,.027,Nickel);
  for(const s of [-1,1]){
    const u=x+.046*s;
    knob(Nickel,[u,y+.096,z+.066],Z,.011,.014,16);
    knob(Black,[u,y+.096,z+.078],Z,.008,.004,12);
    knob(Brass,[u,y+.031,z+.066],Z,.0045,.005);
    block(Black,x+.058*s,y+.181,z,.005,.065,.079);
    block(Black,x,y+.181,z+.037*s,.121,.067,.004);
    block(Nickel,x,y+.246,z+.037*s,.12,.003,.005);
    knob(Nickel,[x+s*.069,y+.114,z],[s,0,0],.032,.009,18);
    knob(Black,[x+s*.077,y+.114,z],[s,0,0],.028,.02,18);
    knob(Nickel,[x+s*.095,y+.114,z],[s,0,0],.02,.006,14);
    knob(Blue,[x+s*.10,y+.114,z],[s,0,0],.015,.002,14);
    for(let i=0;i<18;i++){
      const a=i*T/18,t=[0,sin(a),cos(a)];
      line(i%3?Pearl:Brass,shift([x+s*.081,y+.114,z],t,.028),
        shift([x+s*(i%3?.087:.091),y+.114,z],t,.028),.0009,4);
    }
    block(Brass,x+s*.07,y+.143,z-.036,.008,.013,.016);
  }
  block(Nickel,x,y+.201,z+.04,.045,.022,.004);
  block(Blue,x,y+.203,z+.043,.039,.018,.003);
  // A spare film roll with raised flanges and a short length of paper.
  const r=x-.154;
  knob(Brass,[r,y,z],Y,.019,.064,14);
  for(const a of [0,.064])knob(Black,[r,y+a,z],Y,.022,.003,12);
  block(Pearl,r-.038,y+.003,z+.018,.076,.057,.002);
  block(Black,r-.051,y+.026,z+.019,.037,.009,.002);
}
function rangefinder(P,x,y,z){
  const {Blue,Black,Nickel,Brass,Pearl}=P;
  rounded(Nickel,x,y,z,.174,.013,.063,.028);
  rounded(Black,x,y+.011,z,.173,.063,.062,.027);
  rounded(Nickel,x,y+.073,z,.174,.024,.064,.029);
  block(Nickel,x+.009,y+.096,z,.084,.008,.046);
  objective(P,x+.01,y+.042,z+.029,.032,.051,Nickel);
  for(const s of [-1,1]){
    const u=x+.063*s;
    knob(Black,[u,y+.096,z],Y,.018,.005,18);
    knob(Nickel,[u,y+.10,z],Y,.017,.012,20);
    knob(Brass,[u,y+.11,z],Y,.009,.003,12);
    for(let i=0;i<24;i++){
      const a=i*T/24;
      line(Black,[u+.017*cos(a),y+.101,z+.017*sin(a)],
        [u+.017*cos(a),y+.109,z+.017*sin(a)],.00063,3);
    }
    knob(Black,[x+s*.04,y+.085,z+.03],Z,.009,.007);
    knob(Blue,[x+s*.04,y+.085,z+.036],Z,.0065,.003);
    knob(Brass,[x+s*.085,y+.061,z],[s,0,0],.005,.009);
  }
  block(Black,x,y+.077,z+.033,.02,.016,.004);
  block(Blue,x,y+.079,z+.036,.017,.012,.003);
  knob(Nickel,[x-.041,y+.054,z+.029],Z,.013,.012);
  line(Nickel,[x-.049,y+.054,z+.04],[x-.056,y+.03,z+.04],.004,5);
  knob(Nickel,[x-.056,y+.03,z+.038],Z,.007,.006);
  knob(Black,[x-.022,y+.104,z],Y,.012,.012);
  // A second lens on its own foot shows off the variable focal scale.
  const u=x+.15;
  turn(Black,[u,y,z],Y,[[0,.026],[.021,.026],[.024,.022],[.071,.023],
    [.073,.029],[.103,.029],[.103,.024],[.075,.023]],16);
  for(const [h,r] of [[.012,.0275],[.043,.026],[.059,.026],[.093,.03]])
    knob(Nickel,[u,y+h,z],Y,r,.005,16);
  for(let i=0;i<16;i++){
    const a=i*T/16,b=[u+.02265*cos(a),y+.049,z+.02265*sin(a)];
    line(i%4?Pearl:Brass,b,shift(b,Y,i%4?.004:.009),.00077,4);
  }
  knob(Blue,[u,y+.096,z],Y,.02,.004);
}

// Jointed exhibition lights. Paired links, pivot washers, wiring loops
// and a turned shade aimed at the corresponding object on the mount.
function light(P,x,h,side){
  const {Black,Brass,Light}=P;
  const A=[x+.156*side,h,-.235],B=[x+.254*side,1.596,-.168],C=[x+.089*side,1.748,.139];
  const axis=unit([-side*.124,-.521,-.091]);
  knob(Black,[A[0],h,A[2]],Y,.057,.021,12);
  knob(Brass,[A[0],h+.019,A[2]],Y,.022,.035);
  const pin=[1,0,0],D=shift(A,Y,.046);
  for(const j of [-1,1]){
    const offset=p=>shift(p,pin,j*.017);
    line(Black,offset(D),offset(B),.006,5);
    line(Black,offset(B),offset(C),.006,5);
  }
  for(const p of [D,B,C])knob(Brass,shift(p,pin,-.026),pin,.017,.052,9);
  tube(Black,[D,shift(B,Y,-.052),shift(B,Z,-.032),shift(B,Y,.032),C],.0035,5);
  turn(Black,C,axis,[[.008,0],[.012,.028],[.082,.035],[.139,.068],[.146,.069],[.146,.063],[.123,.061]],14);
  turn(Brass,C,axis,[[.132,.067],[.137,.069],[.142,.069]],14);
  turn(Light,C,axis,[[.131,.062],[.132,0]],14);
}
function cabinet(P){
  const {Mahogany,Black,Brass,Nickel,Pearl,Blue,Light}=P;
  // Recessed foot, three conservation drawers and a narrow reveal.
  block(Black,0,.007,0,2.52,.112,.708);
  block(Mahogany,0,.116,0,2.624,.614,.733);
  block(Brass,0,.727,0,2.627,.016,.743);
  block(Black,0,.741,0,2.647,.052,.787);
  block(Pearl,0,.791,0,2.66,.039,.81);
  for(let i=0;i<3;i++){
    const u=(i-1)*.868;
    block(Blue,u,.132,.372,.859,.573,.026);
    for(const h of [.139,.328,.517]){
      block(Mahogany,u,h,.386,.849,.181,.018);
      block(Brass,u,h+.105,.398,.234,.012,.022);
      block(Black,u,h+.042,.395,.087,.035,.013);
      block(Pearl,u,h+.048,.401,.074,.022,.003);
    }
    for(const y of [.158,.659])knob(Nickel,[u+.369,y,.395],Z,.012,.006);
  }
  // Clear vitrine silhouette with metal edge channels at each pane.
  block(Pearl,0,.83,-.371,2.596,.973,.047);
  for(const x of [-1.293,1.293])for(const z of [-.374,.374]){
    block(Black,x,.829,z,.023,.978,.026);
    block(Brass,x,.83,z+.014,.008,.975,.005);
  }
  block(Black,0,1.803,0,2.654,.062,.807);
  block(Brass,0,1.844,.405,2.629,.011,.007);
  block(Light,0,1.798,-.257,2.532,.009,.036);
  // Radiused individual mounts support the cameras at three eye levels.
  for(const [x,y,date,build] of [[-.76,1.032,1936,press],[0,1.143,1958,twin],[.76,1.038,1962,rangefinder]]){
    rounded(Blue,x,.83,-.047,.676,y-.844,.483,.041);
    rounded(Brass,x,y-.023,-.047,.68,.009,.49,.04);
    rounded(Pearl,x,y-.014,-.047,.685,.014,.494,.04);
    plaque(P,x,.83,.326,date,.294);
    light(P,x,y,x>0?-1:1);
    build(P,x,y,x===-.76?-.012:.037);
  }
}
export function showcase(K){ display(K,'inSoriCase',caseFinishes,cabinet); }
