// Taipei Public Works Department sewer lid. Concentric cut, paired keyholes,
// studded rim and waves in the casting.
// https://pwd.gov.taipei/News_Content.aspx?n=6AE9B4DE5F957F40&s=38129DD3B7B54C20&sms=72544237BBE4C5F6
// Interleaved T ribs and corner lifting slots after the Telecom Bureau lid.
// https://commons.wikimedia.org/wiki/File:Telecom_Bureau_(Taiwan)_rectangle_manhole_cover.jpg
// Two short leaves share the telecom frame. Sizes, foundry marks and colours
// belong to this fictional block. Dimensions in the templates are millimetres.
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {metal,stone,shade} from './room-kit.js';

const {sin,cos,PI,abs,max}=Math;
const finishes=[
  [[.316,.296,.251],stone],
  [[.027,.025,.021],metal],
  [[.079,.088,.088],metal],
  [[.221,.206,.172],metal]
];
const names=['camWater','camCable'];
const size=[[940,940],[670,1140]];
const relief=12.7,plate=7.2;

function casting(variant){
  const [W,D]=size[variant];
  const [patch,groove,iron,rub]=finishes.map(()=>[]);
  const point=(x,h,z)=>[x/W,h/13,z/D];
  function face(arr,pts,h){
    quad(arr,pts.map(([x,z])=>point(x,h,z)),[0,1,0]);
  }
  function rect(arr,x0,x1,z0,z1,y){
    face(arr,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y);
  }
  // A single ruled face between successive contours. There is no full
  // ground-colour disk underneath the ring joints or either lifting slot.
  function ring(arr,A,B){
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length;
      quad(arr,[A[i],A[j],B[j],B[i]],[0,1,0]);
    }
  }
  function round(r,h,n,x=0,z=0){
    return Array.from({length:n},(_,j)=>point(x+r*sin(2*PI*j/n),h,z+r*cos(2*PI*j/n)));
  }
  function cap(arr,row){
    for(let j=2;j<row.length;j++)quad(arr,[row[0],row[j-1],row[j],row[j]],[0,1,0]);
  }
  // Cut the actual seats away from the deck. Sloping cast edges meet a
  // blackened floor, so no stencil or overlays at the elevation of the plate.
  function deck(x,z,w,d,slots){
    const left=x-w,right=x+w;
    let near=z-d;
    for(const [v,centres] of slots){
      const a=v-12,b=v+12;
      rect(iron,left,right,near,a,plate);
      let next=left;
      for(const u of centres){
        rect(iron,next,u-34,a,b,plate);
        const band=(p,h)=>[[u-34+p,a+p],[u+34-p,a+p],[u+34-p,b-p],[u-34+p,b-p]].map(([i,j])=>point(i,h,j));
        ring(rub,band(0,plate),band(4,10));
        ring(groove,band(4,10),band(8,4.2));
        rect(groove,u-26,u+26,a+8,b-8,4.2);
        next=u+34;
      }
      rect(iron,next,right,a,b,plate);
      near=b;
    }
    rect(iron,left,right,near,z+d,plate);
  }
  if(!variant){
    const circle=(r,h)=>round(r,h,40);
    // Saw cut, cast bed, worn hoop and lid gasket.
    const profile=[[470,0],[453,4.6],[403,5.8],[399,4.1],[385,5.7],[359,9.8],[351,6.1],[346,plate]];
    for(const [j,arr] of [patch,patch,groove,patch,rub,groove,groove].entries())
      ring(arr,circle(...profile[j]),circle(...profile[j+1]));
    const inner=Array.from({length:40},(_,j)=>{
      const a=j*PI/20,k=229/max(abs(sin(a)),abs(cos(a)));
      return point(k*sin(a),plate,k*cos(a));
    });
    ring(iron,circle(346,plate),inner);
    deck(0,0,229,229,[[-211,[0]],[211,[0]]]);
    // Forged outer bead. The narrow facets on each boss catch glancing sun.
    for(let j=0;j<32;j++){
      const a=j*PI/16,x=321*sin(a),z=321*cos(a);
      const top=round(9,relief,5,x,z);
      ring(iron,round(13,plate,5,x,z),top);
      cap(rub,top);
    }
    // Staggered waves of round and diamond studs stop short of the keyways.
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      const x=i*52,z=j*52+17*sin(i*.95+j*.17);
      if(x*x+z*z>285*285||(!i&&abs(abs(z)-211)<29))continue;
      if(i===0&&j===0){
        // A water drop replaces one centre stud. The crown has a small
        // cast dimple to catch a second highlight under the street lamps.
        const shape=(r,h)=>Array.from({length:12},(_,k)=>{
          const a=k*PI/6;
          return point(r*sin(a)*(1+.32*cos(a)),h,r*(1.18*cos(a)-.31*max(0,-cos(a))**5));
        });
        ring(iron,shape(20.6,plate),shape(17.5,relief));
        ring(rub,shape(17.5,relief),shape(9,relief));
        ring(iron,shape(9,relief),shape(6,9.6));
        cap(iron,shape(6,9.6));
      }else if(abs(j)===1){
        const top=round(9,relief,5,x,z);
        ring(iron,round(13,plate,5,x,z),top);
        cap(rub,top);
      }else{
        const corners=(w,d,h)=>[[0,-d],[w,2],[0,d],[-w,2]].map(([u,v])=>point(x+u,h,z+v));
        const top=corners(7,11,relief);
        ring(iron,corners(12,16,plate),top);
        quad(rub,top,[0,1,0]);
      }
    }
  }else{
    // Rounded steel rebate, split down the middle to lift one half at a time.
    function fillet(w,d,r,y){
      const row=[];
      for(let i=0;i<4;i++){
        const c=(i+.5)*PI/2,x=Math.sign(sin(c))*(w-r),z=Math.sign(cos(c))*(d-r);
        for(let j=0;j<=4;j++){
          const t=(i+j/4)*PI/2;
          row.push(point(x+r*sin(t),y,z+r*cos(t)));
        }
      }
      return row;
    }
    const rim=[[335,570,59,0],[321,556,48,4.5],[303,538,31,6],[284,519,19,10.2],[278,513,14,plate]];
    for(const [i,f] of [patch,patch,rub,groove].entries())ring(f,fillet(...rim[i]),fillet(...rim[i+1]));
    // Match the four inside corners to straight edges on the leaves.
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const x=s*264,z=t*499,p=point(x,plate,z);
        for(let j=0;j<4;j++){
          const corner=k=>point(x+s*14*sin(k*PI/8),plate,z+t*14*cos(k*PI/8));
          const q=corner(j+1);
          quad(iron,[p,corner(j),q,q],[0,1,0]);
        }
      }
      rect(iron,-264,264,s*499,s*513,plate);
      rect(iron,s*264,s*278,-499,499,plate);
      const z=s*252;
      deck(0,z,264,247,[[s*460,[-139,139]]]);
      // Alternating raised cast T sections. The stem and crosspiece share
      // one edge. Walk around the boundary once to make the eight flanks.
      for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++){
        const u=i*74,v=z+j*74;
        if(!i&&!j)continue;
        const turn=(i+j+7+(s>0?1:0))%4;
        const p=(x,d)=>[[u+x,v+d],[u+d,v-x],[u-x,v-d],[u-d,v+x]][turn];
        const outline=[[-29,-27],[29,-27],[29,-15],[6,-15],[6,26],[-6,26],[-6,-15],[-29,-15]];
        for(const idx of [[0,1,2,7],[3,4,5,6]])face(rub,idx.map(k=>p(...outline[k])),relief);
        const band=(a,h)=>outline.map(([x,d])=>{
          const [X,Z]=p(x+a*Math.sign(x),d+a*(d===-27?-1:1));
          return point(X,h,Z);
        });
        ring(iron,band(2,plate),band(0,relief));
      }
      // Paired service marks cast into the centre clearances.
      ring(iron,round(35,plate,16,0,z),round(33,relief,16,0,z));
      ring(rub,round(33,relief,16,0,z),round(29,relief,16,0,z));
      ring(iron,round(29,relief,16,0,z),round(27,plate,16,0,z));
      function mark(a,h,w,d){
        const band=(t,y)=>[[-w-t,-d-t],[w+t,-d-t],[w+t,d+t],[-w-t,d+t]].map(([u,v])=>point(a+u,y,z+h+v));
        ring(iron,band(1.1,plate),band(0,relief));
        rect(rub,a-w,a+w,z+h-d,z+h+d,relief);
      }
      mark(0,-12.5,17,2.5);
      mark(0,12.5,17,2.5);
      for(let i=0;i<(s>0?2:1);i++){
        const x=s>0?14*i-7:0;
        mark(x,0,3,7.5);
      }
    }
    rect(groove,-264,264,-5,5,plate);
  }
  for(const [j,faces] of [patch,groove,iron,rub].entries())lay(names[variant]+j,faces);
}

export function accessCover(E,u,y,v,variant){
  const name=names[variant],[W,D]=size[variant];
  if(!MESH[name+0])casting(variant);
  const seed=.52+.39*sin(u*12.47+v*8.63);
  for(const [j,[c,m]] of finishes.entries())
    E.emit(name+j,u,y,v,W*.001,.013,D*.001,shade(c,.89+.23*seed),m,0,seed,62);
}
