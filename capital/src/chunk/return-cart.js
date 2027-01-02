// Wan Xing collection trolley. Rolled trays and tubular push rails from
// the S750 kitchen cart and snap-on side caddy of a catering bus trolley.
// https://www.monotaro.com/p/2737/8524/
// https://www.theworkplacedepot.co.uk/stainless-steel-bussing-trolley
import {MESH,lay} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {wood,brass,metal,linen,china,bronze,paper,walnut} from './room-kit.js';

const {PI,sin,cos}=Math;
const palette={
  Alloy:[[.421,.486,.503],metal],Fold:[[.661,.71,.683],metal],
  Blue:[[.036,.18,.185],metal],Under:[[.123,.163,.166],metal],
  Grip:[[.017,.025,.028],metal],Patch:[[.691,.067,.043],linen],
  Slip:[paper,linen],Copper:[bronze,brass],Wood:[walnut,wood],
  Bowl:[[.534,.685,.614],china]
};
function make(){
  if(MESH.returnAlloy)return;
  const groups=Object.fromEntries(Object.keys(palette).map(id=>[id,[]]));
  const {Alloy:A,Fold:F,Blue:B,Under:S,Grip:T,Patch:R,Slip:I,Copper:C,Wood:W,Bowl:P}=groups;
  const b=(g,x,y,z,w,h,d)=>box(g,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);
  // Revolve the folded profile of the pans. Include the inside wall and
  // floor so an empty pan still looks correct from the mezzanine above.
  function turn(g,x,y,z,path,n=14){
    const at=([r,h],a)=>[x+r*sin(a),y+h,z+r*cos(a)];
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,k=2*PI*(i+1)/n;
      for(let j=1;j<path.length;j++){
        const u=path[j-1],v=path[j],d=v[1]-u[1];
        quad(g,[at(u,a),at(u,k),at(v,k),at(v,a)],[sin(a)*d,u[0]-v[0],cos(a)*d]);
      }
    }
  }
  function disc(g,x,y,z,r,d,n=12){
    const p=(t,s)=>[x+r*sin(t),y+r*cos(t),z+s*d/2];
    for(let j=0;j<n;j++){
      const a=PI*2*j/n,k=PI*2*(j+1)/n;
      quad(g,[p(a,1),p(k,1),p(k,-1),p(a,-1)],[sin(a),cos(a),0]);
      for(const s of [-1,1]){
        const m=[x,y,z+s*d/2];
        quad(g,[p(a,s),p(k,s),m,m],[0,0,s]);
      }
    }
  }
  // Two swivel yokes, two trailing yokes. Positive z faces the arcade.
  for(const s of [-1,1]){
    const x=.545*s;
    for(const q of [-1,1]){
      const z=.281*q,u=x+.039*s;
      disc(T,u,.064,z,.064,.043);
      disc(S,u,.064,z,.043,.047);
      disc(F,u,.064,z,.018,.079,8);
      for(const i of [-1,1])tube(A,[[u,.062,z+i*.031],[x,.133,z+i*.031],[x,.133,z]],.011,6);
      b(S,x,.135,z,.069,.028,.066);
      turn(T,x,.161,z,[[.016,0],[.062,.006],[.063,.026],[.02,.03]],10);
      if(q===1)b(B,x+s*.084,.107,z,.064,.012,.059);
    }
    // Swept handles lean out over the two end frames.
    const side=q=>[[x,.163,.281*q],[x,.862,.281*q],[s*.557,.918,.267*q],
      [s*.584,.97,.235*q],[s*.606,1,.186*q],[s*.613,1.008,.143*q]];
    tube(A,[...side(-1),...side(1).reverse()],.021,9);
    tube(B,[[s*.613,1.008,-.134],[s*.613,1.008,.134]],.025,8);
  }
  const decks=[.183,.494,.805];
  for(const y of decks){
    b(A,0,y,0,1.114,.026,.596);
    b(S,0,y+.026,0,1.05,.006,.56);
    for(const s of [-1,1]){
      b(F,0,y+.022,s*.301,1.101,.046,.014);
      b(S,0,y+.039,s*.311,1.086,.016,.004);
      b(A,s*.545,y+.026,0,.017,.045,.584);
      for(const q of [-1,1])disc(F,q*.495,y+.045,s*.311,.008,.009,6);
    }
  }
  // Two clipped repair labels, cut-corner paper slips and matching
  // front-edge identifiers. Raised numerals remain readable up close.
  function ticket(x,y,z,left){
    b(T,x,y,z,.119,.103,.012);
    b(left?B:R,x,y+.007,z+.01,.106,.089,.008);
    b(F,x,y+.068,z,.041,.046,.031);
    const a=left?-1:1,t=z+.016;
    for(let j=0;j<3;j++)b(I,x,y+.017+.021*j,t,.037,.006,.004);
    b(I,x+.016*a,y+.022,t,.006,.018,.004);
    b(I,x+.016,y+.043,t,.006,.018,.004);
  }
  for(const s of [-1,1]){
    const x=s*.247;
    ticket(x,.793,.319,s<0);
    // Stacks of deep gastronorm return pans nest on the lower deck.
    b(S,x,.215,0,.424,.137,.487);
    for(let i=0;i<4;i++){
      const y=.349+i*.028;
      b(A,x,y,0,.447,.018,.498);
      b(F,x,y+.017,0,.456,.01,.516);
    }
    b(T,x,.261,.257,.182,.047,.018);
    b(A,x,.271,.262,.134,.021,.021);
    // Fitted washing inserts with stamped channels keep dishes upright.
    b(B,x,.526,0,.449,.115,.521);
    b(S,x,.636,.005,.459,.023,.534);
    for(let j=-2;j<=2;j++)b(A,x+.076*j,.551,.263,.011,.067,.007);
  }
  for(let i=-2;i<=2;i++){
    disc(P,-.244,.666,i*.069,.102,.024,14);
    disc(B,-.244,.666,i*.069+.014,.082,.006,14);
  }
  turn(C,.248,.658,0,[[.118,0],[.173,.054],[.149,.057],[.172,.093],[.152,.096],[.086,.046],[.001,.03]]);
  // A stockpot and a short-handled pan. One grip has been removed for
  // repair, leaving the exposed pair of rivets over its red ticket.
  for(const s of [-1,1]){
    const x=.247*s,z=.019;
    const h=s<0?.188:.115,y=.837;
    turn(s<0?A:S,x,y,z,[[.001,0],[.151,0],[.163,.014],[.179,h-.017],[.19,h-.014],
      [.191,h],[.178,h+.003],[.157,.029],[.141,.017],[.001,.017]],18);
    turn(F,x,y,z,[[.191,h-.004],[.194,h-.002],[.192,h+.006],[.177,h+.005]],18);
    for(const q of [-1,1]){
      if(s===1&&q===1)continue;
      tube(A,[[x+.162*q,y+h-.059,z-.051],[x+.211*q,y+h-.042,z-.05],
        [x+.219*q,y+h-.036,z-.035],[x+.219*q,y+h-.036,z+.035],
        [x+.211*q,y+h-.042,z+.05],[x+.162*q,y+h-.059,z+.051]],.008,6);
    }
    for(const q of [-1,1])disc(C,x+q*.035,y+h-.056,z+.174,.009,.013,7);
    if(s<0){
      turn(F,x,y+h,z,[[.185,.003],[.147,.029],[.021,.035],[.003,.035]],16);
      tube(T,[[x-.062,y+h+.03,z],[x-.056,y+h+.069,z],[x+.056,y+h+.069,z],[x+.062,y+h+.03,z]],.01,7);
    }else{
      tube(C,[[x+.032,y+h-.055,z+.178],[x+.112,y+h-.061,z+.204],[x+.13,y+h-.089,z+.203]],.003,5);
      b(R,x+.126,y+h-.117,z+.203,.062,.065,.006);
      b(I,x+.126,y+h-.101,z+.21,.046,.011,.01);
      disc(C,x+.13,y+h-.091,z+.208,.005,.008,6);
    }
  }
  // A removable utensil basket hangs outside the right frame. Colour
  // tags separate serving ladles and wooden-handled wire strainers.
  b(B,.697,.556,-.017,.204,.266,.404);
  b(S,.695,.817,-.017,.221,.026,.421);
  b(T,.696,.843,-.017,.184,.006,.383);
  for(const q of [-1,1]){
    b(A,.567,.834,.121*q,.128,.02,.031);
    b(C,.612,.813,.121*q,.023,.052,.035);
  }
  for(let j=0;j<4;j++){
    const z=-.16+.095*j,h=1.064+.084*(j%2),x=.703+.052*(j%2);
    tube(F,[[.689,.846,z],[x,h-.044,z]],.011,6);
    if(j%2){
      const path=[[.001,-.03],[.035,-.021],[.054,0],[.047,.001],[.028,-.018],[.001,-.021]];
      const p=([r,d],i)=>[x+r*sin(i*PI/6),h+r*cos(i*PI/6),z+d];
      for(let i=0;i<12;i++)for(let k=1;k<path.length;k++){
        const u=path[k-1],v=path[k],t=(i+.5)*PI/6,d=v[1]-u[1];
        quad(k===3?F:A,[p(u,i),p(u,i+1),p(v,i+1),p(v,i)],
          [sin(t)*d,cos(t)*d,u[0]-v[0]]);
      }
    }else{
      tube(W,[[x-.004,h-.116,z],[x+.004,h+.088,z]],.019,7);
      tube(C,[[x-.004,h-.111,z],[x-.004,h-.083,z]],.021,7);
      disc(S,x,h+.064,z,.005,.042,6);
    }
  }
  // A short run of pressed-slot drain below the drip side of the cart.
  b(T,0,.001,.416,1.378,.004,.104);
  for(const s of [-1,1])b(F,0,.002,.416+s*.048,1.376,.006,.009);
  for(let j=0;j<35;j++)b(S,-.664+.039*j,.005,.416,.018,.005,.091);
  for(const [id,G] of Object.entries(groups))lay('return'+id,G);
}

export function returnCart(K){
  make();
  let i=0;
  for(const [id,[c,m]] of Object.entries(palette))
    K.emit('return'+id,2.826,.021,.623,1,1,1,c,m,0,++i*.087,65);
}
