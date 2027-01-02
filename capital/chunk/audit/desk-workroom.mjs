// Imported only by desk-revision.mjs into the temporary source copy.
// The shop's real industrial machine and garment patterns are reused there.
import {kit,metal,wood,stone,linen,brass,paper,steel,honey,walnut,ink,bronze,rust,porcelain} from './room-kit.js';
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';
import {sewing,display} from './lane-tailor.js';

export function revise(w){
  const f=w.interiors.find(o=>o.property.id===w.threadLane?.shop);
  if(!f)return;
  const data=w.data,T=f.y+f.upperFloor;
  const {sin,cos,abs,PI}=Math;
  const near=(x,y)=>abs(x-y)<.002;
  let core,tile;
  const windows=[];
  for(const d of w.draws){
    if(d.mesh!=='box'||d.mover)continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const h=data[i+5],y=data[i+1]-f.y;
      if(h>20){
        const [u,v]=f.local(data[i],data[i+2]);
        if(near(u,-8.228)&&near(v,17.240)&&near(data[i+6],15)&&near(h,21))core=i;
        if(near(u,-8.192)&&near(v,9.689)&&near(data[i+6],.123)&&near(h,20.991))tile=i;
      }
      if(y<4.24||y>5.86||abs(data[i+3]-f.a+PI)>.006)continue;
      const [u,v]=f.local(data[i],data[i+2]);
      if(v>9.521&&v<9.63&&(abs(u+7.169)<.33||abs(u+5.221)<.27))windows.push(i);
    }
  }
  if(!core||!tile||windows.length!==14)throw Error('Resurvey the opposite tenement before cutting');
  const a=data[core+3]+PI,c=cos(a),s=sin(a),X=data[core],Z=data[core+2],D=data[core+6];
  const at=(x,z)=>[X+x*c+(z-D/2)*s,Z-x*s+(z-D/2)*c];
  const floor=3.563,ceiling=6.625,left=.225,right=3.574,back=3.36;
  // Reuse the original body and two sets of seven blind sash parts.
  // Four returns plus a rear web enclose the cavity in the solid tower.
  // The facing receives the same clear cut, including the door threshold.
  function cut(index,wall){
    const row=data.slice(index,index+12),width=row[4],bottom=row[1]-f.y;
    const depth=wall?.0104:back,front=wall?-.1126:0;
    let i=index;
    function slab(l,r,y,h,z,b){
      const [x,v]=at((l+r)/2,(z+b)/2);
      data.set([x,f.y+y,v,row[3],r-l,h,b-z,...row.slice(7)],i);
      i=windows.shift();
    }
    slab(-width/2,width/2,bottom,floor-bottom,front,depth);
    slab(-width/2,width/2,ceiling,row[5]+bottom-ceiling,front,depth);
    slab(-width/2,left,floor,ceiling-floor,front,depth);
    slab(right,width/2,floor,ceiling-floor,front,depth);
    if(!wall)slab(-width/2,width/2,bottom,row[5],back,D);
    windows.unshift(i);
  }
  cut(core,false);cut(tile,true);
  const oak=[.437,.179,.061],teal=[.05,.255,.257],cream=[.896,.752,.518],coral=[.798,.105,.031];
  // Shift the seven remaining sash parts to the real workroom lining.
  function panel(u,y,v,l,h,d,col,m){
    const [x,z]=at(u,v);
    data.set([x,f.y+floor+y,z,a,l,h,d,m|16384,...col,.711],windows.shift());
  }
  const mid=(left+right)/2,L=right-left,H=ceiling-floor;
  panel(mid,-.006,1.62,L,.01,3.48,honey,wood);
  panel(mid,H-.036,1.64,L,.036,3.44,cream,stone);
  panel(left+.016,.004,1.658,.032,H-.04,3.4,cream,stone);
  panel(right-.016,.004,1.658,.032,H-.04,3.4,cream,stone);
  panel(mid,.004,back-.022,L-.064,H-.04,.044,cream,stone);
  panel(mid,2.638,-.047,L,H-2.638,.164,teal,wood);
  panel(1.318,.004,-.047,2.186,.706,.164,teal,wood);
  if(windows.length)throw Error('Unassigned wall parts');
  const rule={H,frontEdge:3.8,accent:teal};
  const shop=kit({y:f.y+floor,a,at},47,rule);
  const {b,cyl,lit,point,emit}=shop;
  // A framed opening and open 1.01 m sliding doorway on the existing
  // landing. Door leaf has slid behind the sill. No rail is removed here.
  for(const x of [.286,2.391,3.506])b(x,0,-.067,.097,2.644,.143,oak);
  for(const y of [2.234,2.58])b(mid,y,-.068,L,.057,.166,oak);
  b(1.34,.71,-.057,2.113,.074,.217,oak);
  b(1.34,.623,-.138,2.104,.052,.041,bronze,brass);
  for(const x of [.89,1.508,2.084,2.964])b(x,2.285,-.06,.027,.297,.046,oak);
  b(2.952,-.02,-.073,1.017,.038,.203,steel,metal);
  for(const x of [1.322,2.301])b(x,.006,.102,.041,2.224,.054,teal);
  for(const h of [.021,.761,2.171])b(1.813,h,.102,.967,.041,.052,teal);
  // Garment form and a freestanding lockstitch machine. The rack is on
  // the rear wall, with accessible floor and a stool on the window side.
  b(.733,.004,.51,.599,.2,.586,walnut);
  display(shop,.733,.51,PI-.285,coral,teal,1.931,true);
  const machine=kit({y:f.y+floor+.004,a:a+PI,at:(u,v)=>at(1.285-(u+3.345),1.515-(v+1.768))},53,rule);
  sewing({mark(){}},machine);
  for(const x of [.42,3.349]){
    b(x,.005,2.903,.063,2.452,.077,walnut);
    b(x,2.193,3.082,.053,.061,.451,walnut);
  }
  b(1.884,2.197,2.871,2.987,.043,.053,bronze,brass);
  b(1.884,2.412,3.058,3.033,.047,.509,honey);
  b(1.884,.401,3.058,3.033,.054,.509,honey);
  for(let i=0;i<5;i++){
    const x=.717+i*.58,z=2.886,y=1.216-[.05,.13,.014,.077,.179][i];
    const dye=[teal,[.899,.451,.063],paper,coral,[.06,.14,.313]][i];
    cyl(x,2.018,z,.017,.187,bronze,brass);
    b(x,1.981,z,.418,.039,.052,walnut);
    for(const [mesh,color] of [['inBlazer',dye],['inRevers',cream],['inShirt',porcelain]])
      emit(mesh,x,y,z,.561,2.038-y,.21,color,linen,PI+.102);
    for(let j=0;j<2+i%2;j++)emit('inFold',x,.455+j*.073,3.042,.492,.072,.388,j?dye:paper,linen,.033*j);
    const h=.305+.062*(i%3);
    for(let j=-1;j<=1;j++)emit('inClothRoll',x+j*.154,2.46,3.045,.15,h,.15,j?dye:paper,linen);
  }
  for(const [x,z] of [[1.069,.836],[2.598,1.992]]){
    for(const q of [-1,1])cyl(x+.424*q,2.682,z,.017,.354,steel);
    b(x,2.606,z,1.118,.086,.244,teal,metal);
    lit(x,2.583,z,1.066,.045,.187,[1,.76,.381],3.74);
    point(x,2.46,z,3.51,[1,.679,.381],8.35);
  }
  // Daylight-balanced task lights, one over the desk and one at the
  // loggia. Keep throw local so neither lamp reaches the opposite wall.
  const flat=kit(f,29,{...rule,H:f.upperFloor+3.124});
  for(const [v,power] of [[.788,8.8],[2.675,5.35]]){
    const u=-5.128,h=f.upperFloor+3.027;
    flat.b(u,h,v,1.336,.095,.274,paper,metal);
    flat.lit(u,h-.034,v,1.287,.035,.229,[1,.966,.879],2.26);
    flat.point(u,h-.169,v,3.993,[1,.946,.842],power);
  }
  f.lights=new Float32Array([...f.lights,...shop.lamps,...flat.lamps]);
  const sets=[shop,machine,flat].flatMap(k=>[...k.groups.values()]),size=sets.reduce((n,k)=>n+k.rows.length,0);
  const all=new Float32Array(data.length+size);
  all.set(data);
  let j=data.length;
  for(const {rows,near,mesh} of sets){
    all.set(rows,j);w.draws.push({mesh,near,first:j/12,count:rows.length/12,x:f.x,y:T,z:f.z+6,r:17,tenant:true});
    j+=rows.length;
  }
  w.data=all;w.copies=all.length/12;
  // The 0.72 m outdoor camera cannot pass through a 1.018 m doorway.
  // Use the normal indoor near plane and radius for the workroom and landing.
  const old=w.cameraRadius;
  const [cx,cz]=at(mid,back/2);
  const interior=roomEnvelope(frame(cx,f.y+floor,cz,a),L,back,H);
  const [lx,lz]=at(3.046,-1.32);
  const landing=roomEnvelope(frame(lx,f.y+floor,lz,a),1.536,2.382,H);
  w.cameraRadius=p=>Math.min(old(p),interior(p),landing(p));
  // Recoverable measurements for the audit in the temporary build.
  f.workroom={at,floor,ceiling,left,right,back,parts:size/12};
}
