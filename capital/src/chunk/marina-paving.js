// The waterfront pavement in Perdika is made of individually cut flags.
// https://www.travelgo.gr/sites/default/files/2023-04/perdika_shutterstock%20%2812%29.jpg
// Keep the perimeter of each piece inside the shared bed. The bed carries
// the vehicle when individual stones are culled or a wheel meets a joint.
import {MESH,lay} from '../meshes.js';
import {stone,metal,brass,shade,bronze,ink,steel} from './room-kit.js';
const {hypot,abs}=Math;
const ash=[.415,.38,.304],clay=[.427,.272,.164],jade=[.127,.226,.208];
function flags(name,W,L,cols,rows){
  if(MESH[name+'0'])return;
  let seed=1037;
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const points=[],bins=[[],[],[],[]];
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
    points.push([(i+.185+.63*r())*W/cols-W*.5,(j+.186+.628*r())*L/rows-L*.5]);
  for(const [x,z] of points){
    // Bisect only the neighbouring blocks. Every cell is bounded by the
    // paving run first. The additional 6 mm leaves a 12 mm joint.
    const X=W*.5,Z=L*.5;
    let p=[[-X,-Z],[-X,Z],[X,Z],[X,-Z]];
    for(const [a,b] of points){
      const dx=a-x,dz=b-z;
      if(abs(dx)>2.8||abs(dz)>2.8||dx===0&&dz===0)continue;
      const cut=([u,v])=>(u-(a+x)*.5)*dx+(v-(b+z)*.5)*dz+.006*hypot(dx,dz);
      const q=[];
      let A=p.at(-1),d=cut(A);
      for(const B of p){
        const e=cut(B);
        if((e<=0)!==(d<=0)){
          const t=d/(d-e);
          q.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]);
        }
        if(e<=0)q.push(B);
        A=B;d=e;
      }
      p=q;
    }
    const h=.004+.0018*r(),F=bins[Math.floor(4*r())],N=Array(4).fill([0,1,0]);
    for(let j=0;j<p.length;j++){
      const a=p[j],b=p[(j+1)%p.length];
      if(hypot(a[0]-b[0],a[1]-b[1])<.0001)continue;
      const v=[b[0],h,b[1]];
      F.push({P:[[x,h,z],[a[0],h,a[1]],v,v],N});
    }
  }
  bins.forEach((bin,i)=>lay(name+i,bin));
}
export function quayPaving(K){
  const {b,emit}=K;
  function run(name,x,z,width,depth,n,m,c,y){
    flags(name,width,depth,n,m);
    // The near mesh uses metric coordinates relative to its own centre.
    // The lower bed provides both the visible joint and the distant model.
    b(x,y-.045,z,width,.045,depth,shade(c,.66),stone);
    for(let i=0;i<4;i++)emit(name+i,x,y,z,1,1,1,shade(c,.852+.093*i),stone,0,.873,94);
  }
  run('almyWalk',.391,6.041,31.562,3.734,48,7,ash,-.091);
  // Branch to the cart entrance and separate residential doorway. Stop
  // short of the parcel pad at the end of the run.
  run('almyCross',-11.295,8.872,7.842,1.889,13,4,ash,-.091);
  for(let i=0;i<40;i++){
    const x=-14.993+i*.789;
    b(x,-.132,4.025,.778,.054,.267,shade(clay,.885+.067*(i%4)),stone);
    if(x<-15.228||x> -7.378)b(x,-.135,8.053,.778,.056,.265,shade(ash,1.21),stone);
  }
  for(const x of [-6.89,2.322,9.842,14.029]){
    b(x,-.079,4.058,.621,.006,.216,ink,metal);
    for(let k=0;k<13;k++)b(x+(k-6)*.047,-.073,4.058,.029,.006,.199,steel,metal);
  }
  // A cooler blue-grey stone inset follows the whole terrace. The inside
  // and outside borders meet at the posts. Keep all thresholds open.
  flags('almyPaver',8.241,6.296,13,11);
  for(let i=0;i<4;i++)emit('almyPaver'+i,-1.912,.0003,0,1,1,1,shade([.565,.504,.39],.879+.062*i),stone,0,.471,62);
  for(const x of [-5.881,2.142]){
    b(x,.005,0,.126,.004,6.316,jade,stone);
    b(x+(x<0?.104:-.104),.006,0,.021,.004,6.314,bronze,brass);
  }
}


// Slip-resistant concrete repair bays follow the working quay. Leave the
// bollard sockets clear, and stop before the existing parcel locker pad.
// Use the quay draw group so the apron is never culled with the dining room.
export function workApron({b}){
  const weathered=[.339,.306,.255],seam=[.236,.204,.165];
  function bay(u,U,v,V,n,m,base){
    const w=(U-u)/n,d=(V-v)/m;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=(17*i+13*j+i*j*11)%19;
      const x=u+(i+.5)*w,z=v+(j+.5)*d;
      b(x,-.152,z,w-.021,.063+.00018*a,d-.022,shade(base,.906+.01*a),stone,0,.135+.041*a,192);
    }
  }
  bay(-33.25,-6.104,-4.541,3.87,10,3,weathered);
  bay(-33.25,-15.401,3.874,7.906,7,2,[.319,.295,.252]);
  bay(-6.094,7.729,-4.541,-3.762,14,1,[.442,.413,.347]);
  bay(7.745,9.341,-4.541,3.866,2,6,weathered);
  bay(-6.086,15.976,8.202,10.212,10,1,[.38,.353,.298]);
  // Recessed storm channel and replacement grilles beside the fruit cart.
  for(let i=0;i<17;i++){
    const x=-23.774+i*1.062;
    b(x,-.116,3.509,1.052,.037,.197,shade(seam,i%3?.91:.69),stone,0,.674,192);
    if(i===2||i===9||i===15){
      b(x,-.078,3.509,.681,.005,.147,ink,metal);
      for(let k=-7;k<=7;k++)b(x+.044*k,-.073,3.509,.024,.006,.144,steel,metal);
    }
  }
  // Worn white safe edge and short perpendicular marks beside the moorings.
  const lime=[.578,.527,.414];
  for(let i=0;i<23;i++){
    const x=-32.713+i*1.121;
    if(i===10||i===19)continue;
    b(x,-.097,-4.306,i%4===2?.753:1.098,.018,.074,shade(lime,.763+.059*(i%5)),stone,0,.378,192);
    if(i%5===0)b(x,-.097,-4.032,.065,.018,.431,lime,stone,0,.531,192);
  }
}
