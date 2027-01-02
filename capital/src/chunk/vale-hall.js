// Survey the roof, host and available parking setback as one parcel.
// A shorter or stacked mall retains its normal indoor monitor ceiling.
import {alderLift} from './alder-lift.js';
import {upperShops} from './alder-upper.js';
import {readingTree} from './arcade-planting.js';
import {kit,metal,wood,tile,plaster,brass,stone,steel,bronze,mist,walnut,ink,honey} from './room-kit.js';
import {atriumArt} from './vale-atrium-art.js';
import {loadingBay} from './vale-loading.js';
import {conservatory} from './vale-conservatory.js';
import {vaultWeather} from './vault-weather.js';
import {glazing} from './vale-glass.js';
import {lay} from '../meshes.js';
import {quad,box,tube} from './under-base.js';
const {sin,cos,PI,abs,hypot}=Math;
const fir=[.042,.124,.087], limestone=[.685,.604,.487],roofStone=[.496,.477,.389],
  cedar=[.317,.141,.051],opal=[.794,.786,.681],brushed=[.274,.325,.317];

export function alderSite(world,f,V){
  if(!V||f.type!=='mall'||hypot(f.x-82.4983,f.z-7247.8764)>.008||
      abs(f.host.seed-.39119041)>1e-7||abs(f.a-3.1075)>.002||abs(V.H-8.747)>.004)return false;
  const D=world.data,i=f.host.i;
  const [x,z]=f.local(D[i+12],D[i+14]);
  if(abs(x)>.005||abs(z+12.508)>.006||abs(D[i+16]-33.137)>.01||abs(D[i+18]-18.123)>.01||
    abs(D[i+28]-9.205)>.006||abs(D[i+30]-5.91)>.01)return false;
  const span=(V.d-.7)/7,limit=3.212-2*span;
  V.alder={left:5.82,right:10.31,front:3.139,rear:limit+.073,height:3.581,span,door:-5.526};
  V.alder.upper={left:-11.35,front:3.154,rear:limit+.073,floor:(V.H-1.057)/2};
  f.alder=true;
  return true;
}

export function alderSide(f,K,V){
  const {b}=K,{center,d,back,w,H,wing}=V,{front,rear,left,right,height,span}=V.alder;
  const mid=(rear+front)/2,depth=front-rear,outer=w/2+wing;
  const base=f.host.y-f.y;
  // The two-storey outer wall carries over the extension on a lintel.
  b(outer-.18,height,center,.36,H-height,d,limestone,stone);
  for(const [a,c] of [[back,rear-.146],[front+.146,3.6]])b(outer-.18,base,(a+c)/2,.36,height-base,c-a,limestone,stone);
  const extra=right-w/2;
  b(right-extra/2,base,mid,extra,-base-.026,depth+.292,limestone,stone);
  b(right-extra/2,-.026,mid,extra,.026,depth,[.482,.332,.219],tile|128,0,0,265);
  // Maintain the two lease bays, with an open central joint.
  for(const [z,t] of [[front+.073,1],[rear-.073,-1]]){
    const a=t===1?left:w/2;
    b((a+right)/2,0,z,right-a,height+.037,.146,opal,plaster);
  }
  b((right+outer)/2,height+.033,mid,right-outer+.257,.198,depth+.299,roofStone,stone);
  b((right+outer)/2,height+.231,mid,right-outer+.39,.079,depth+.426,fir,metal);
  for(const [y,h,c] of [[base,.812-base,limestone],[3.156,height-3.156,cedar]])
    b(right+.082,y,mid,.164,h,depth+.286,c,y===base?stone:wood);
  for(const h of [.738,3.14])b(right+.088,h,mid,.246,.071,depth+.28,fir,metal);
  for(let j=0;j<5;j++){
    const z=front-j*depth/4;
    b(right+.069,.808,z,.183,2.348,j%2?.071:.128,fir,metal);
    if(j%2===0)b(right+.211,base,z,.151,height-base,.159,cedar,wood);
  }
  b(right+.077,2.67,mid,.161,.051,depth,brushed,metal);
  for(let j=-6;j<=6;j++)b(right+.259,3.208,mid+j*.681,.433,.095,.085,cedar);
  b(right+.394,3.293,mid,.703,.076,depth+.241,fir,metal);
}

export function finishAlder(world,f,K,V){
  const c=V.alder;
  const tenants=f.tenants.filter(b=>b.level===0&&b.side===1&&b.index<2);
  for(const bay of tenants)Object.assign(bay,{x:c.left,depth:c.right-c.left,plan:'shop',
    connectedTo:tenants[1-bay.index].id});
  f.propertyNote='Alder Court · garden café, florist and two retail galleries';
  f.property.title='Alder Court';
  const counter=f.tenants.filter(bay=>bay.id==='1W3'||bay.id==='1W4');
  for(const bay of counter)bay.sharedCounter=counter.find(t=>t!==bay).id;
  const glass=glazing(world,f);
  vault(world,f,K,V,glass);
  atriumArt(f,K,V);
  glass.side(c.right+.077,c.rear,c.front,.812,3.156,1);
  // Keep the two front door leaves open. Close the sidelights at the
  // same plane as the mullions and the entire first-floor guard wall.
  for(const k of [-1,1])glass.end(k<0?-8.687:1.976,k<0?-1.976:8.687,.315,3.157,3.157,3.516,1);
  glass.end(-8.687,8.687,3.157,7.525,7.525,3.516,1);
  for(const q of [-1,1])K.b(q*6.463,7.502,3.48,4.314,1.164,.158,brushed,metal);
  conservatory(f,K,c);
  f.mark('coffee display',c.left+.416,1.208,.993);
  f.mark('planter display',c.left+.416,-3.611,.693);
  for(const path of [f.serviceRoutes.coffee,f.serviceRoutes.florist])path.unshift([0,path[0][1]]);
  loadingBay(f,K,V);
  readingTree(f,K,-2.685,-19.422,1.813,4.676,2.238);
  // A local pool of four lamps at low level inside the conservatory.
  // Mirror the probe across the lease lines so stepping outside, through
  // the door or onto the balcony selects the normal atrium lights.
  const lighting=kit(f,512,{}),U=(c.left+c.right)/2,Z=(c.front+c.rear)/2;
  for(const x of [c.left+.68,c.right-.759]){
    lighting.point(x,3.102,1.126,4.237,[1,.761,.544],19.24);
    lighting.point(x,3.102,-3.234,4.18,[.94,.955,.883],18.43);
  }
  const outside=new Float32Array(K.lamps);
  const probe=(u,y,v,lights=outside)=>{
    const [x,z]=f.at(u,v);
    (world.lampZones??=[]).push({x,y:f.y+y,z,lights});
  };
  probe(U,1.473,Z,new Float32Array(lighting.lamps));
  probe(U,2*c.height-1.473,Z);
  for(const x of [c.left,c.right])probe(2*x-U,1.473,Z);
  for(const z of [c.front,c.rear])probe(U,1.473,2*z-Z);
  const {x,z,dir,run,rise}=f.flights[0],top=z+run*dir;
  f.upperFloor=rise;
  const gap=V.w*.234;
  alderLift(f,K,V,glass,{gap,face:gap+2.749,pitch:rise,lobby:V.back+.958,bridge:V.back+3.242,levels:2});
  upperShops(world,f,K,V,glass);
  f.upperRoute=[[x,z+1.912,0],[x,z,0],[x,top,rise],[x,top-1.148,rise],
    [-5.462,top-1.148,rise],[-5.462,-17.552,rise]];
  f.special.alderwrap=[...f.serviceRoutes.florist.at(-1),1.65,-16,15,78];
  f.special.alderbooks=[-1.066,-8.12,1.477,78,-3,83];
  f.special.alderstair=[x,z+1.912,1.65,2,-19,77];
  f.special.alderbridge=[-5.462,-17.552,rise+1.65,-136,-6,82];
  glass.finish(V.center);
}

// High side daylight, transverse ribs and ties. The Cleveland Arcade
// photograph informed the structural rhythm, Chadstone the timber arches.
// https://npgallery.nps.gov/GetAsset/de5cf0bf-6278-4800-91f8-79a80886a39f#page=3
// https://www.rubner.com/en/references/timber-construction/chadstone-link/
function vault(world,f,K,V,glass){
  const {w,d,H,center}=V,{b,emit}=K,D=world.data,idx=f.host.i;
  const half=w*.234,arc=half+.02,front=3.7,rear=V.back-.376,
    length=front-rear,mid=(front+rear)/2,spring=9.83,crown=2.61,base=H-1.184;
  // On this parcel the original slabs have their long axes turned by
  // ninety degrees. Trim both in place, mirror them and rehouse the
  // rooftop plant along the service walk, leaving a continuous aperture.
  for(const i of [idx,idx+12]){
    const widths=D[i+6]*.5-arc,offset=arc+widths/2;
    const [x,z]=f.local(D[i],D[i+2]);
    [D[i],D[i+2]]=f.at(-offset,z);D[i+6]=widths;
    b(offset,D[i+1]-f.y,z,widths,D[i+5],D[i+4],Array.from(D.slice(i+8,i+11)),D[i+7],0,D[i+11],4200);
  }
  const plant=idx+24,u=-6.507,v=f.local(D[plant],D[plant+2])[1];
  [D[plant],D[plant+2]]=f.at(u,v);D[plant+5]=1.095;D[plant+6]=2.734;
  const roof=D[idx+13]-f.y+D[idx+17];
  b(u,roof+1.095,v,2.799,.093,9.248,brushed,metal);
  for(const n of [-1,0,1]){
    const z=v+n*2.791;
    K.cyl(u,roof+1.188,z,1.893,.184,ink);
    emit('inHoop',u,roof+1.296,z,1.833,.153,1.833,mist,metal,0,.32,370);
    for(let i=-4;i<=4;i++)b(u,roof+1.387,z+i*.177,2*Math.sqrt(.74-(i*.177)**2),.046,.053,steel,metal);
    for(let k=-7;k<=7;k++)b(u-1.389,roof+.193,z+k*.175,.096,.713,.064,brushed,metal);
  }
  const ribs=[],caps=[],rafters=[],supports=[],seals=[],ties=[],frames=[];
  const pieces=16,radius=(arc*arc+crown*crown)/(2*crown),theta=Math.asin(arc/radius);
  const curve=(j,r=0)=>{
    const a=(j/pieces*2-1)*theta,R=radius+r;
    return [sin(a)*R,spring+crown-radius+cos(a)*R];
  };
  const arch=(F,z,t,lo,hi)=>{
    const P=(j,r,k)=>[...curve(j,r),z+k*t/2];
    for(let j=0;j<pieces;j++)for(const k of [-1,1]){
      const r=k>0?hi:lo;
      quad(F,[P(j,r,-1),P(j,r,1),P(j+1,r,1),P(j+1,r,-1)],[0,k,0]);
      quad(F,[P(j,lo,k),P(j,hi,k),P(j+1,hi,k),P(j+1,lo,k)],[0,0,k]);
    }
  };
  for(let j=0;j<pieces;j++){
    const [x,y]=curve(j),[X,Y]=curve(j+1);
    glass.roof(x,y,X,Y,rear,front);
    for(const [z,k] of [[front,1],[rear,-1]])glass.end(x,X,base+.191,y,Y,z,k);
  }
  for(let j=0;j<=pieces;j++){
    const [x,y]=curve(j),heavy=j%4===0;
    const r=heavy?.045:.024;
    box(rafters,x-r,y-.092,rear-.045,x+r,y-.012,front+.045);
    box(seals,x-r*.79,y-.01,rear-.038,x+r*.79,y+.038,front+.038);
    if(j%2===0)for(const z of [rear,front])box(frames,x-.042,base+.171,z-.057,x+.042,y+.015,z+.057);
  }
  const bays=7;
  for(let i=0;i<=2*bays;i++){
    const z=front-length*i/(2*bays);
    arch(caps,z,.079,-.017,.058);
    if(i%2){arch(rafters,z,.061,-.102,-.018);continue;}
    arch(ribs,z,.192,-.301,-.026);
    arch(seals,z,.216,-.315,-.286);
    // Brass turnbuckles and stays at each structural bay, with a clear
    // centre line for a high flight along the length of the court.
    tube(ties,[[-arc+.04,spring-.067,z],[arc-.04,spring-.067,z]],.019,6);
    for(const k of [-1,1]){
      const x=k*(arc-.111);
      box(supports,x-.115,base-.104,z-.153,x+.115,spring+.142,z+.153);
      for(const y of [base+.148,spring-.318])
        box(frames,x-.146,y,z-.164,x+.146,y+.119,z+.164);
      tube(ties,[[k*.453,spring-.067,z],[k*1.931,spring-.067,z]],.042,7);
      tube(ties,[[k*2.394,spring-.066,z],[0,spring+crown-.284,z]],.022,7);
      tube(supports,[[x,base+.252,z],[x,spring-.034,z],[k*3.243,spring+.917,z]],.082,7);
    }
  }
  for(const k of [-1,1]){
    const a=k*(arc+.072),x=k*(arc+w*.5)/2;
    // Clerestory below the arch, over the existing two-storey gallery.
    b(a,base+.094,mid,.138,spring-base-.076,length,opal,metal,0,.446,880);
    b(a,base-.169,mid,.309,.338,length+.041,cedar,wood,0,.413,880);
    b(a,base+.226,mid,.258,.135,length+.031,walnut,wood,0,.288,880);
    b(a,spring-.172,mid,.311,.313,length+.149,fir,metal,0,.514,880);
    b(x,H-.104,center,w*.5-arc,.104,d,opal,stone);
    K.lit(k*(arc-.091),base-.107,mid,.033,.079,length-.187,[1,.733,.472],1.691);
    for(let j=0;j<bays;j++){
      const z=front-(j+.5)*length/bays;
      b(a-k*.112,base+.534,z,.119,1.184,3.845,limestone,stone);
      for(let t=-4;t<=4;t++)b(a-k*.192,base+.496,z+t*.417,.066,1.249,.074,cedar);
    }
    // Continuous parapet and cap flashings along the edges of the roof.
    b(k*8.914,roof-.118,mid,.214,.368,length+.601,limestone,stone,0,.44,1270);
    b(k*8.914,roof+.25,mid,.278,.064,length+.638,brushed,metal,0,.67,1470);
    b(k*6.534,roof-.185,front+.292,4.835,.282,.118,cedar,wood,0,.827,1230);
  }
  for(const z of [front,rear]){
    b(0,base+.011,z,arc*2,.217,.194,fir,metal,0,.661,920);
    b(0,spring-.142,z,arc*2,.142,.209,brushed,metal,0,.897,920);
    b(0,spring-.052,z+.109,arc*2,.073,.032,bronze,brass);
  }
  for(const [mesh,F,c,m,r] of [
    ['Lamella',ribs,honey,wood,1420],['Flashing',caps,brushed,metal,1500],
    ['Rafter',rafters,steel,metal,650],['Knees',supports,cedar,wood,930],
    ['Gasket',seals,fir,metal,220],['Turnbuckle',ties,bronze,brass,159],['Fanlight',frames,brushed,metal,890]
  ]){
    lay('alder'+mesh,F);
    emit('alder'+mesh,0,0,0,1,1,1,c,m,0,.773,r);
  }
  f.vault={half:arc,front,rear,spring,crown,pieces,bays};
  world.shelterLight=vaultWeather(f,curve);
  f.special.sunroom=[.265,-2.642,1.526,-4,-22,79];
  f.special.alderarch=[-5.143,-18.981,5.482,-162,-20,76];
}
