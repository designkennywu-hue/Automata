import {rearWall} from './vale-loading.js';
import {alderSite,alderSide,finishAlder} from './vale-hall.js';
import {island,garden} from './arcade-planting.js';
import {arcadeStructure} from './arcade-structure.js';
import {arcadeFloor} from './arcade-floor.js';
import {tenancy,sharedGallery,readingWindow,streetGrid,windowReveal} from './arcade-leases.js';
import {receiving} from './mall-receiving.js';
import {fitOffice,stairRail} from './office-studio.js';
import {orderArcade} from './arcade-order.js';
import {stockTenant} from './mall-tenants.js';
import { lightSurvey, windowWall } from './office-light.js';
// A normal retail cut is far too small for an arcade or a headquarters.
// Survey the whole existing lot and its vertical stack before replacing any
// volume. The envelope always stays on the chosen parcel and street axis.
import {kit,wood,parquet,metal,brass,linen,stone,plaster,tile,china,ink,green,blue,paper,
  porcelain,honey,steel,walnut,mist,rust,lamp,bronze,shade} from './room-kit.js';
import {lay,MESH} from '../meshes.js';


const {sin,cos,abs,PI,min,max,round}=Math;
function volume(world,f,S){
  if(!f.host||!['mall','office'].includes(S.type))return;
  const mall=S.type==='mall';
  const {L,B,i:index,h,y}=f.host;
  if(L<(mall?15:8.55)||B<(mall?13:10.8))return;
  const D=world.data,blocked=[];
  let head=y+h-f.y-.17,cover=null,limit=Infinity;
  const w=min(L-.38,mall?31:16),d=min(B-.44,mall?37:19);
  for(const batch of world.draws){
    if(batch.tenant||batch.mover||batch.mesh.startsWith('land')||batch.mesh.startsWith('drone'))continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      if(i===index||D[i+1]+D[i+5]<=f.y+.061||D[i+1]>=f.y+14.3||
        abs(f.x-D[i])>72||abs(f.z-D[i+2])>72)continue;
      const [u,v]=f.local(D[i],D[i+2]),a=D[i+3]-f.a;
      const c=abs(cos(a)),s=abs(sin(a));
      const ex=.5*(D[i+4]*c+D[i+6]*s),ez=.5*(D[i+4]*s+D[i+6]*c);
      if(mall&&S.biome==='city'&&batch.mesh==='box'&&v+ez>3.285&&v-ez<8&&
          u-ex<0&&D[i+1]<f.y+2.917&&D[i+1]+D[i+5]>f.y+.899)
        blocked.push([-u-ex,-u+ex]);
      if(abs(u)>=w*.5+ex||v>=3.41+ez||v<=3.7-d-ez)continue;
      const rel=D[i+1]-f.y;
      // Retain the trunk and roots of street trees, not the projection of
      // a crown, when checking for a collision with an upper storey.
      if(['leaf','pine'].includes(batch.mesh)&&
        (abs(u)>w*.5+.24||v>3.65||v<3.3-d))continue;
      if(batch.mesh==='box'&&abs(u)<.09&&abs(ex-L*.5)<.14&&
          v+ez>3.47&&v-ez<3.72-d&&rel>=head-.18&&D[i+5]>16){
        cover=i;continue;
      }
      if(!mall&&rel>5&&rel<5.8&&D[i+5]<.5)continue;
      limit=min(limit,rel-.223);
    }
  }
  const available=min(limit,cover===null?head:D[cover+1]+D[cover+5]-f.y-4);
  const H=mall?min(available,S.biome==='city'?13.52:8.87):min(available,8.68);
  if(!Number.isFinite(H)||H<(mall?8.03:6.91))return;
  const lift=(i,to)=>{const roof=D[i+1]+D[i+5];D[i+1]=to;D[i+5]=roof-to;};
  if(cover!==null&&H>head){
    lift(cover,f.y+H+.176);
    // The thin remnant of the host forms the deck under the new ceiling.
    D[index+1]=f.y+H;D[index+5]=.176;
  }else lift(index,f.y+H);
  const wing=(L-w)/2;
  const window=mall&&S.biome==='city'?readingWindow(w,min(5.22,w*.234)+2.749,blocked):null;
  return {w,d,H,wing,window,back:3.6-d,center:3.6-d*.5,levels:mall&&H>12?3:2};
}
export function vaultMesh(){
  if(MESH.inBarrel0)return;
  const faces=[];
  function sheet(name,r0,r1,skylight,group=0){
    faces.length=0;
    for(let i=0;i<32;i++){
      if(skylight&&Math.floor(min(i,31-i)/4)!==group)continue;
      const a=PI*i/32,b=PI*(i+1)/32;
      const p=(t,r,z)=>[.5*r*cos(t),r*sin(t),z];
      const panel=(a,b,c,d,n)=>faces.push({P:[a,b,c,d],N:Array(4).fill(n)});
      for(const q of [-1,1]){
        const r=q===1?r1:r0,m=(a+b)/2;
        panel(p(a,r,-.5*q),p(b,r,-.5*q),p(b,r,.5*q),p(a,r,.5*q),[q*cos(m),q*sin(m),0]);
        if(!skylight){
          const inner=q===1?r0:r1,outer=q===1?r1:r0;
          panel(p(a,inner,.5*q),p(a,outer,.5*q),p(b,outer,.5*q),p(b,inner,.5*q),[0,0,q]);
        }
      }
    }
    lay(name,faces);
  }
  for(let k=0;k<4;k++)sheet('inBarrel'+k,.99,1,true,k);
  sheet('inRib',.966,1,false);
}

function rail(K,x,y,z,L,along=true,finish=bronze){
  const n=max(2,Math.ceil(L/1.36));
  for(let j=0;j<=n;j++){
    const t=L*(j/n-.5);
    K.b(x+(along?0:t),y,z+(along?t:0),.046,1.09,.046,finish,metal);
  }
  for(const h of [.113,.449,.756,1.071]){
    const p=h>1?.075:.021;
    K.b(x,y+h,z,along?p:L,p,along?L:p,finish,brass);
  }
}
export function stairs(f,K,x,y,z,w,rise,run,dir){
  const {b}=K,n=Math.ceil(rise/.166),tread=run/n,riser=rise/n;
  stairRail(K,x,y,z,w,rise,run,dir);
  (f.flights??=[]).push({x,y,z,run,rise,dir,n});
  for(let j=0;j<n;j++){
    const v=z+dir*(j+.5)*tread,h=y+(j+1)*riser;
    b(x,h-.242,v,w,.242,tread+.0006,mist,stone);
    b(x,h-.026,v-dir*(tread/2-.011),w,.027,.025,bronze,brass);
    for(const q of [-1,1]){
      const u=x+q*(w*.5-.041);
      // Leave a narrow shadow joint between successive stringer plates.
      // Overlapping plates share a broad coplanar face at eye level.
      b(u,h-.326,v,.093,.382,tread-.002,ink,metal);
      if(j%3===0||j===n-1)b(u,h,v,.042,1.037,.042,steel,metal);

    }
  }
}
function envelope(f,S,K,V){
  const {w,d,H,back,center,wing}=V,{b,lit,plaque,emit}=K;
  const {B,L,y,color,mat,seed}=f.host;
  const mall=f.type==='mall', frame=mall?bronze:ink;
  const wall=(x,z,width,depth)=>b(x,y-f.y,z,width,H+f.y-y,depth,color,mat,0,seed,4200);
  for(const q of [-1,1]){
    if(q===1&&V.alder)alderSide(f,K,V);
    else if(q<0&&V.alder){
      // A full ground floor wall carries the return at the reading room.
      // Above it the reveal spans two neighbouring leases.
      const R=V.alder.upper, X=-w/2,lo=y-f.y;
      for(const [a,c,h,t] of [[back,R.rear,lo,H],[R.front,3.6,lo,H],
          [R.rear,R.front,lo,R.floor-.16],[R.rear,R.front,R.floor+3.56,H]]){
        b(X-wing/2,h,(a+c)/2,wing,t-h,c-a,color,mat,0,seed,4200);
        b(X+.086,Math.max(h,0),(a+c)/2,.172,t-Math.max(0,h),c-a,paper,stone);
      }
    }
    else if(q===1&&V.daylight?.side)windowWall(f,K,V,true);
    else{
      wall(q*(w+wing)*.5,center,wing,d);
      b(q*(w*.5-.086),0,center,.172,H,d,paper,stone);
    }
    b(q*(w/4+.968),0,3.422,w*.5-1.938,.334,.262,walnut);
    for(const [j,post] of streetGrid(w).entries()){
      const u=q*post;
      b(u,0,3.443,j===0?.211:.078,H,.18,frame,metal);
    }
    b(q*1.948,.04,3.612,.096,3.108,.117,bronze,brass);
  }
  if(V.alder)rearWall(f,K,V);
  else if(V.daylight?.rear)windowWall(f,K,V,false);
  else{
    wall(0,back-(B-d)/2,L,B-d);
    b(0,0,back+.107,w,H,.214,paper,stone);
  }
  const secure=!mall&&S.biome==='towers';
  if(mall)arcadeFloor(K,S,V);
  else b(0,-.228,center,w,.228,d,secure?[.172,.184,.193]:[.298,.264,.206],secure?linen|64:parquet|128,0,0);
  if(f.y-y>.232)b(0,y-f.y,center,w,f.y-y-.228,d,color,stone);
  if(!V.alder)b(0,H-.104,center,w,.104,d,paper,stone);
  for(let h=3.074;h<H;h+=4.02){
    b(0,h,3.421,w,.164,.222,frame,metal);
    b(0,h+.162,3.548,w,.054,.063,bronze,brass);
  }
  if(!V.alder){
    b(0,3.126,3.654,5.691,1.137,.269,S.accent,metal);
    plaque(0,3.206,3.809,3.866,S.id,S.accent);
    b(0,2.944,4.087,5.99,.124,1.271,frame,metal);
    lit(0,2.897,4.528,5.53,.049,.066,lamp,3.88);
  }
  const rise=max(.06,f.rise||.19),run=min(3.8,max(1.65,rise*7.25)),drop=(rise+.024)/.946;
  emit('inRamp',0,-drop,3.598+run/2,3.66,drop,run,mist,stone);
  f.ramp={rise,run,width:3.66,offset:0};
  f.route=[[0,7.96],[0,4.22],[0,1.9],[0,back+2.193]];
  f.extra=0;f.volume=V;S.offset=0;S.H=H;
}

// Warm storefront light, a deep reveal, and a different stock silhouette for
// each unit. Displays face into the gallery along the local x axis.
function tenant(K,face,z,y,span,q,design,colour,level,depth,biome,index,anchor,ceiling,pair){
  stockTenant(K,face,z,y,span,q,design,colour,level,depth,biome,index,anchor,ceiling,pair);
}
function crown(K,S,center,d,gap,roof,nBays,span){
  const {b,emit,lit}=K;
  if(S.biome==='suburb'){
    // Shallow north-light monitors, timber trusses and a separate clerestory
    // strip behind every beam. All fit below the retained parapet.
    if(!MESH.inMonitor){
      const faces=[];
      for(let q of [-1,1]){
        const a=[-.5,0,-.5],b=[.5,0,-.5],c=[.5,1,.5],d=[-.5,1,.5];
        const n=[0,-q*.707107,q*.707107];
        faces.push({P:q===1?[a,b,c,d]:[d,c,b,a],N:Array(4).fill(n)});
      }
      lay('inMonitor',faces);
    }
    const n=Math.ceil((d-.43)/3.7),stride=(d-.43)/n;
    for(let j=0;j<=n;j++){
      const z=3.374-stride*j;
      b(0,roof-.268,z,2*gap+.146,.34,.215,walnut);
      if(j===n)break;
      const v=z-stride/2;
      emit('inMonitor',0,roof+.022,v,2*gap,.988,stride,[.648,.552,.39],wood);
      lit(0,roof+.073,z-.024,2*gap-.13,.893,.055,[.675,.881,1],1.724);
      for(let t=-3;t<=3;t++){
        const x=t*gap*.313;
        emit('inMonitor',x,roof-.067,v,.116,.99,stride,honey,wood);
        b(x,roof+.063,z,.074,.981,.128,honey);
      }
      for(const q of [-1,1]){
        b(q*(gap-.069),roof-.211,v,.181,1.258,stride,walnut);
        emit('inColumn',q*(gap+.139),roof-3.747,v,.255,3.725,.255,honey,wood);
      }
    }
    for(const q of [-1,1]){
      b(q*gap*.514,roof-.356,center,.089,.121,d-.433,honey);
      lit(q*gap*.514,roof-.394,center,.048,.036,d-.473,lamp,2.312);
    }
    return;
  }
  if(S.biome==='towers'){
    // A compact podium under structural floors, with services in two
    // parallel ducts and illuminated coffers over the pedestrian zone.
    const n=Math.max(3,round((d-.5)/3.47)),run=(d-.5)/n;
    b(0,roof+.907,center,gap*2,.122,d-.392,ink,metal);
    for(let j=0;j<n;j++){
      const z=3.35-(j+.5)*run;
      b(0,roof+.206,z-run/2,2*gap,.758,.192,steel,metal);
      for(const q of [-1,1]){
        const x=q*.287*gap;
        b(x,roof+.568,z,.542*gap,.294,run-.321,bronze,metal);
        lit(x,roof+.534,z,.49*gap,.05,run-.537,[.657,.865,1],1.472);
        for(let t=-2;t<=2;t++)b(x,roof+.491,z+t*run*.153,.506*gap,.091,.053,ink,metal);
        const u=q*gap*.824;
        b(u,roof+.165,z,gap*.325,.678,run-.212,blue,metal);
        for(let i=-3;i<=3;i++)b(u,roof+.109,z+run*.112*i,gap*.29,.108,.11,steel,metal);
        lit(q*gap*.611,roof+.025,z,.061,.118,run-.21,[.765,.817,1],2.59);
      }
    }
    for(const q of [-1,1])b(q*gap*.604,roof+.162,center,.135,.861,d-.41,ink,metal);
    b(0,roof-.036,center,.218,1.018,d-.411,ink,metal);
    return;
  }
  // A luminous ceiling below the next occupied storey. Give the panels
  // a cooler falloff at the edges, with a deeper rib on each lease line.
  vaultMesh();
  const panes=[[.266,.397,.519],[.371,.566,.718],[.477,.704,.861],[.643,.814,.904]];
  for(let k=0;k<4;k++)emit('inBarrel'+k,0,roof,center,gap*2,1.052,d-.28,panes[k],7,0,1.28+.159*k,440);
  for(let j=0;j<=nBays*3;j++){
    const v=3.212-j*span/3,strong=j%3===0;
    if(strong){
      emit('inRib',0,roof-.153,v,gap*2+.053,1.103,.196,porcelain,metal,0,.62,396);
      emit('inRib',0,roof-.183,v,gap*2-.026,1.082,.087,steel,metal,0,.497,396);
      for(const q of [-1,1]){
        b(q*(gap+.207),roof-.243,v,.427,.451,.323,porcelain,stone);
        b(q*(gap+.243),roof-.261,v,.353,.063,.34,bronze,brass);
      }
    }else emit('inRib',0,roof-.055,v,gap*2+.024,1.062,.069,steel,metal,0,.389,321);
  }
  for(let i=1;i<12;i++){
    const a=i*PI/12,heavy=i===6||i===2||i===10;
    b(gap*cos(a),roof+1.052*sin(a)-.077,center,heavy?.085:.033,.073,d-.39,heavy?mist:steel,metal);
  }
  for(const q of [-1,1]){
    b(q*(gap-.035),roof-.316,center,.234,.42,d-.328,porcelain,stone);
    b(q*(gap-.16),roof-.231,center,.044,.18,d-.367,steel,metal);
    lit(q*(gap-.168),roof-.159,center,.057,.049,d-.404,[.692,.815,.899],1.67);
  }
}

// Shopfront frames remain visible through these open pickets. A slender
// cap, ankle curb and standoff clamps carry the edge across each bridge.
function galleryRail(K,S,x,y,z,length,along=true,panel=false){
  const tower=S.biome==='towers',mall=S.biome==='city';
  const finish=tower?steel:mall?ink:walnut;
  const cap=tower?mist:mall?bronze:honey;
  const n=Math.ceil(length/1.418);
  const place=(t,h,L,H,D,c,m=metal)=>K.b(x+(along?0:t),y+h,z+(along?t:0),along?D:L,H,along?L:D,c,m);
  place(0,0,length,.111,.093,finish);
  place(0,.033,length-.009,.028,.097,cap,tower?metal:brass);
  for(let j=0;j<=n;j++){
    const t=(length-.063)*(j/n-.5);
    place(t,.098,.043,.977,.043,finish);
    for(const h of [.199,.919])place(t,h,.097,.069,.059,cap,metal);
  }
  if(!panel)for(let i=1;i<=3;i++)place(0,.163+i*.225,length,.016,.018,tower?mist:steel);
  place(0,1.053,length,.044,.061,finish);
  place(0,1.095,length,.021,.064,cap,mall?brass:tower?metal:wood);
}

function arcade(f,S,K,V){
  const {b,emit,lit,cyl,point}=K,{w,d,back,center,H,levels}=V;
  const gap=min(5.22,w*.234),face=min(w*.5-1.42,gap+2.749);
  const pitch=min(4.141,(H-1.057)/levels),roof=H-1.184;
  const n=max(3,Math.floor((d-.7)/4.234)),span=(d-.7)/n;
  const palette=S.biome==='city'?[green,walnut,rust,blue,bronze]:
    S.biome==='suburb'?[blue,[.67,.312,.042],green,rust,mist]:[ink,steel,bronze,blue,green];
  if(!V.alder)crown(K,S,center,d,gap,roof,n,span);
  const bridge=back+3.242,run=min(7.473,d-7.198);
  // Terminate the central vista with a paired lift core. The lobbies are
  // physical, the cars are static, and the public stairs connect all levels.
  const lobby=back+.958,channel=S.biome==='towers',market=S.biome==='suburb';
  if(!V.alder)b(0,.009,back+.523,5.868,H-.133,.731,market?green:channel?ink:blue,metal);
  for(const q of [-1,1]){
    const u=q*1.432;
    if(!V.alder)for(let k=-1;k<=1;k++)b(q*(2.812+.103*k),.041,lobby,.052,H-.212,.134,bronze,brass);
    for(let j=0;j<levels;j++){
      const y=j*pitch;
      if(V.alder){
        if(j&&q===1){
          const lip=bridge-1.156;
          b(0,y-.241,(lip+back+.943)/2,2*gap,.241,lip-back-.943+.003,paper,stone);
          for(const s of [-1,1])b(s*(gap+2.68)/2,y-.241,back+.569,gap-2.68,.241,.74,paper,stone);
        }
        continue;
      }
      b(u,y,lobby,2.097,2.805,.181,ink,metal);
      for(const k of [-1,1]){
        b(u+k*.453,y+.019,lobby+.103,.892,2.396,.072,steel,metal);
        b(u+k*.962,y+.019,lobby+.118,.067,2.445,.139,bronze,brass);
      }
      lit(u,y+2.494,lobby+.116,1.934,.042,.074,lamp,3.43);
      for(let k=0;k<=j;k++)lit(u+(k-j*.5)*.101,y+2.615,lobby+.101,.048,.104,.038,paper,2.105);
      b(q*.251,y+.991,lobby,.115,.277,.223,bronze,brass);
      if(j&&q===1){
        const len=bridge-1.156-back-.199;
        b(0,y-.241,back+.199+len*.5,2*gap,.241,len+.003,paper,stone);
      }
    }
    b(q*(gap-.568),.019,back+.339,1.349,H-.311,.177,channel?blue:honey,channel?metal:wood);
    if(channel){
      for(let j=0;j<15;j++)b(q*(gap-.652),.207+j*.512,back+.486,1.046,.163,.202,steel,metal);
      lit(q*(gap-.143),.096,back+.577,.036,H-.318,.129,[.326,.813,.915],2.8);
    }else for(let k=0;k<7;k++)b(q*(gap-.987+k*.142),.028,back+.465,.072,H-.371,.138,bronze,brass);
    if(d>18)K.plant(q*(gap-.771),.009,back+1.208,1.439,green);
  }
  // The medallion lines up with the street entrance and the upper bridge.
  const dialY=pitch*(levels-1)+3.372;
  emit('ring',0,dialY-.677,lobby+.178,1.354,1.354,.132,bronze,brass);
  emit('ring',0,dialY-.355,lobby+.217,.711,.711,.083,paper,china);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    lit(.507*sin(a),dialY+.507*cos(a)-.036,lobby+.174,.067,.072,.039,lamp,2.14);
  }
  f.mark('lift call button',.251,lobby+.106,1.123);
  for(let level=0;level<levels;level++){
    const y=level*pitch;
    for(const q of [-1,1]){
      const deck=w*.5-gap;
      b(q*(gap+deck*.5),level?y-.264:roof-.058,center,deck,level?.264:.152,d-.185,channel?steel:market?honey:paper,channel?metal:market?wood:stone);
      if(!level){
        const soffitX=q*(face+gap)/2;
        const shade=V.alder?[.752,.698,.58]:market?walnut:channel?steel:porcelain;
        b(soffitX,roof-.165,center,face-gap-.315,.108,d-.336,shade,V.alder?plaster:market?wood:stone);
        for(let i=0;i<n;i++){
          const v=3.212-i*span;
          b(soffitX,roof-.288,v,face-gap+.016,.229,.176,shade,V.alder?plaster:market?wood:metal);
          for(const t of [.236,.764]){
            const z=v-t*span;
            cyl(soffitX,roof-.186,z,.226,.033,ink,metal);
            cyl(soffitX,roof-.201,z,.161,.019,channel?[.63,.823,1]:lamp,7);
          }
        }
      }
      if(level){
        const guard=(a,c)=>{if(c-a>.04)galleryRail(K,S,q*(gap+.059),y,(a+c)*.5,c-a,true,!!V.alder);};
        // The second flight starts on a landing off the west gallery.
        if(level===1&&levels===3&&q===-1){
          guard(bridge+1.157,.895-run-1.505);
          guard(.895-run,.895);
        }else guard(bridge+1.157,.895);
      }
      for(let i=0;i<n;i++){
        const z=3.212-(i+.5)*span,swatch=palette[(i+level*2+(q===1?1:3))%palette.length];
        const {design,role,anchor}=tenancy(f,S,level,q,i,face,z,span,w*.5-face);
        if(V.alder&&i<2&&((q===1&&level===0)||(q===-1&&level===1)))continue;
        const pair=V.alder&&q===-1&&level===0&&(i===2||i===3);
        tenant(K,face,z,y,span,q,design,swatch,level,w*.5-face,S.biome,i,anchor,pitch-.29,pair);
        const x=q*(w*.5+face)/2;
        const reveal=anchor&&i===0&&V.window;
        // Seat the partition into the underside of the next slab. A
        // full-height top is coplanar with the aisle and bleeds through.
        const partition=V.alder&&level===0?pitch-.255:pitch;
        if(pair&&i===3)b(x,2.741,z+span/2,w*.5-face,partition-2.741,.146,walnut);
        else if(reveal)windowReveal(K,face,w,pitch,reveal);
        else if(anchor&&i===1)sharedGallery(K,face,z+span/2,w*.5-face,pitch,[.764,.702,.587]);
        else b(x,y,z+span/2,(w*.5-face),partition,.146,swatch,stone);
        if(anchor){
          // Line only the shop side of each outside partition. Terminate
          // at the soffit and the back of the case, clear of the art.
          const depth=w*.5-face,top=pitch-.264,side=i===0?1:-1;
          const chalk=i===0?[.711,.666,.583]:[.738,.756,.709];
          if(!reveal)b(x,0,z+side*(span/2-.088),depth,top,.031,chalk,plaster,0,.237);
          b(x,top-.026,z,depth,.027,span-.141,i?chalk:[.782,.587,.35],i?plaster:wood,0,.431);
          b(-face-depth+.476,0,z,.087,top,span-.141,chalk,plaster,0,.703);
          if(!i){
            for(let j=-3;j<=3;j++){
              b(x,top-.244,z+j*.607,depth-.167,.221,.053,[.762,.559,.334],wood,0,.456);
            }
            for(const j of [-1,1])b(x,top-.031,z+.326*j,depth-.25,.008,.079,ink,metal,0,.73);
          }
        }
        f.mark(role+' display',q*(face+.397),z+((span-.412)+min((span-.412)*.48,1.891))*.25,y+1.048);
        if(!pair&&!(V.alder&&level)&&(i+level)%2===0){
          const blade=palette[(i+level+(q===1?3:2))%palette.length];
          for(let k=-1;k<=1;k++)b(q*(face-.362),y+.015,z+span*.5-.197+k*.135,.287,3.388,.069,shade(blade,1.47),metal);
        }
        if(!pair&&!(V.alder&&level)&&(i+level)%3===0&&!(q===-1&&level===0&&i===n-1)){
          b(q*(gap+.403),y,z,.52,.486,1.652,walnut);
          for(let k=-1;k<=1;k++)K.plant(q*(gap+.392),y+.492,z+.471*k,.328,green);
        }
      }
    }
    if(level){
      for(const z of [bridge,2.051]){
        b(0,y-.248,z,gap*2,.248,2.313,paper,stone);
        for(const sign of [-1,1]){
          const end=z===bridge?1:-1;
          if(sign!==end&&z===bridge)continue;
          const flight=sign===end&&((z===bridge&&level===1)||(z!==bridge&&level===2));
          const cut=flight?2.142:0;
          galleryRail(K,S,z===bridge?-cut/2:cut/2,y,z+sign*1.106,2*gap-cut-.085,false,!!V.alder);
        }
      }
    }
  }

  for(let i=1;i<levels;i++){
    const q=i%2?1:-1,top=q===1?bridge+1.157:.895;
    const start=top+q*run;
    stairs(f,K,q*(gap-1.216),(i-1)*pitch,start,1.755,pitch,run,-q);
    if(i===2){
      b(-gap+1.161,pitch-.242,start-.739,2.325,.242,1.528,paper,stone);
    }
  }
  arcadeStructure(f,S,K,V,{gap,face,pitch,roof,n,span,bridge,run});
  // Ring seats, planted islands and ceramic inlays keep the middle aisle open.
  for(let q of [-1,1]){
    const z=q<0?center+1.513:d<17?back+1.179:1.394,x=q*(gap-1.586);
    island(f,S,K,V,{gap,face,pitch,roof,n,span,bridge,run,x,z,q});
    point(q*1.74,3.54,center+q*d*.259,11,lamp,33);
    point(q*1.34,pitch+2.767,center-q*d*.211,12,[.831,.923,1],38);
  }
  // Furnish the broad run between the entrance court and the stair.
  // A pair of curved seating bays stays clear of the two-metre machine lane.
  if(d>19){
    const side=gap-1.369;
    const cafe=(x,z,colour)=>{
      K.table(x,z,.731,.793);
      for(const q of [-1,1]){
        const v=z+q*.797;
        cyl(x,.024,v,.073,.414,bronze);
        emit('inSeat',x,.402,v,.494,.087,.465,colour,linen);
        emit('inSeat',x,.438,v+q*.214,.494,.367,.091,colour,linen);
      }
      cyl(x-.215,.736,z,.122,.158,porcelain,china);
      for(let j=0;j<4;j++){
        const u=x-.215+.044*sin(j*1.697),v=z+.044*cos(j*1.697);
        cyl(u,.871,v,.008,.132+.027*j,green);
        emit('inPillow',u,1+.027*j,v,.074,.075,.075,j%2?honey:rust,linen);
      }
      f.mark('café table',x,z,.741);
    };
    cafe(-side,-1.617,rust);
    if(d>25){
      cafe(side,-3.613,blue);
      cafe(-side,-5.773,green);
    }
  }
  garden(f,S,K,V,{gap,face,pitch,roof,n,span,bridge,run});
  S.plan.inside=market?[.079,1.879,1.614,8,-13,79]:channel?[-.43,1.833,1.625,-8,-17,86]:[0,2.056,1.538,0,-15,82];
  S.plan.rear=[0,back+1.861,1.624,177,-10,82];
  f.special={gallery:[-.928,1.786,pitch+1.853,-11,6,79],bridge:[.911,bridge+.239,pitch+1.831,175,11,78]};
  // The paired floor guides face the public court just inside the entry.
  // Mount each one against its own side of the front screen.
  for(const q of [-1,1]){
    const x=q*3.826,frame=market?walnut:channel?steel:bronze,mat=market?wood:channel?metal:brass;
    for(const a of [-1,1]){
      b(x+.947*a,.322,3.172,.105,.697,.156,frame,mat);
      b(x+.947*a,2.32,3.345,.091,.065,.37,frame,mat);
    }
    b(x,.903,3.167,2.868,1.466,.168,frame,mat);
    b(x,.964,3.065,2.756,1.363,.061,[.561,.818,.81],71,0,q<0?72:73,175);
    b(x,.968,3.285,2.756,1.363,.071,ink,metal);
    f.mark('floor guide',x,3.032,1.652);
  }
  f.special.directory=[-3.872,1.208,1.635,-179,0,55];
  f.special.concourse=[.193,back+2.822,1.616,177,-8,67];
  f.special.canopy=[.416,bridge+.359,pitch*(levels-1)+1.635,-178,-22,69];
  if(f.tenants.some(t=>t.anchor)){
    if(V.window)f.special.readingbay=[-face-3.121,3.212-.664*span,1.483,165,5,78];
    f.special.passage=[-face-2.305,3.212-.463*span,1.563,-3,6,78];
    f.special.shopfronts=[-face+3.6,3.212-span,1.56,90,-2,71];
    f.special.bookshop=[-face-1.33,3.212-.5*span,1.55,94,6,76];
    f.special.ceramics=[-face-1.33,3.212-1.5*span,1.55,86,8,73];
  }
  receiving(f,S,K,V,gap,face,pitch,lobby);
  if(S.biome==='city')orderArcade(K,f);
  if(w*.5-face>3.15)f.special.boutique=[face+1.226,3.212-span*2.5,1.559,-98,6,83];
  f.propertyNote=levels+' levels · '+n*2*levels+' storefronts';
}
function headquarters(f,S,K,V){
  const {b}=K;
  const {w,d,center,H,back}=V;
  const wide=w>=11, mezz=wide?3.854:4.127,limit=back+d*.378;
  const side=w*.5-.341;
  // A lobby with a real mezzanine, set back from the street. The north
  // stringers and treads end flush with the mezzanine landing.
  b(0,mezz-.252,(back+limit)*.5,w-.301,.252,limit-back,porcelain,stone);
  const run=min(d*.622-2.018,mezz*1.786), stairX=-side+(wide?1.358:.842);
  stairs(f,K,stairX,0,limit+run,1.561,mezz,run,-1);
  const landing=stairX+.88;
  rail(K,(landing+side)/2,mezz,limit-.093,side-landing,false,ink);
  for(const q of [-1,1])
    b(q*(side-.141),0,limit-.194,.19,mezz-.252,.279,steel,metal);
  fitOffice(f,S,K,V,mezz,limit,stairX);
}
export function publicHall(world,f,S,K){
  const V=volume(world,f,S);
  if(!V)return false;
  S.flip=1;
  if(S.biome==='suburb')alderSite(world,f,V);
  if(S.type==='office')V.daylight=lightSurvey(world,f,V);
  envelope(f,S,K,V);
  (S.type==='mall'?arcade:headquarters)(f,S,K,V);
  if(V.alder)finishAlder(world,f,K,V);
  if(f.tenants?.[0]?.anchor){
    // The court lamps do not reach the west shop windows. Reuse the
    // four indoor slots when the eye is nearer to the installation.
    // The gallery directly above retains the original atrium lighting.
    const [book,pots]=f.tenants,zone=kit(f,0,S);
    const [x,z]=f.at(book.x-1.65,(book.z+pots.z)/2);
    for(const bay of [book,pots]){
      const tint=bay===book?[1,.875,.697]:[1,.965,.917];
      zone.point(bay.x-1.278,2.91,bay.z+.414,5.06,tint,20.8);
      zone.point(bay.x-bay.depth+2.583,3.148,bay.z-.326,5.11,tint,24.7);
    }
    const court=new Float32Array(K.lamps);
    // Nearest-zone selection bisects the line between two probes.
    // Mirror the shop probe across the three outer walls so it cannot
    // light the next bay or the street. All guards share the court data.
    function guard(u,v){
      const [x,z]=f.at(u,v);
      return {x,y:f.y+1.54,z,lights:court};
    }
    (world.lampZones??=[]).push(
      {x,y:f.y+1.54,z,lights:new Float32Array(zone.lamps)},
      {x,y:f.y+1.54+f.flights[0].rise,z,lights:court},
      guard(1,1.45),
      guard(book.x-1.65,book.z+1.5*book.width),
      guard(pots.x-1.65,pots.z-1.5*pots.width),
      guard(book.x-2*book.depth+1.65,(book.z+pots.z)/2));
  }
  return true;
}
