import { townFacade, townSills } from './town-facades.js';
import {placementOrder} from './tile-order.js';
// Build relief on the occupied portions of the plot. Each side has its own
// setback, sky line, and neighbours. +z faces out, y starts at the wall base.
import { parts } from './elevation-parts.js';
import { wood, metal, stone, brass, ink, walnut, steel, mist, bronze, shade } from './room-kit.js';

const { floor, min, max, abs, sin, cos, round, hypot }=Math;
const limits={city:24000,town:12500,suburb:22600,towers:26000,future:16800,
  square:3700,wall:5900,under:9000,monument:18000};
const paint=[[.065,.141,.121],[.185,.058,.033],[.072,.112,.159],
  [.155,.12,.077],[.52,.465,.37],[.063,.076,.067]];
const joint=[.092,.099,.098], chalk=[.52,.453,.356], patina=[.12,.22,.194];
const cell=x=>floor(x/26), key=(x,z)=>x*65536+z;
function address(x,z){
  let k=Math.imul(round(x*8),0x7feb352d)^Math.imul(round(z*8),0x846ca68b);
  k=Math.imul(k^(k>>>16),0x85ebca6b);
  return (k^(k>>>13))>>>0;
}

// Index actual walls, porches and fittings, including the newly cut rooms.
// A bay on a party wall or against a lower wing is omitted up to its roof.
function survey(world,name,shops){
  const D=world.data, index=new Map(), candidates=[];
  const homes=name==='suburb';
  for(const b of placementOrder(world.draws)){
    if(b.mover||b.fringe||b.mesh!=='box')continue;
    for(let i=b.first*12;i<(b.first+b.count)*12;i+=12){
      const x=D[i],y=D[i+1],z=D[i+2],w=D[i+4],h=D[i+5],d=D[i+6],m=D[i+7];
      if(h<.084||min(w,d)<.044||max(w,d)>190||(m&1280))continue;
      // A slender eave can span a complete edge of a house. Index both ends.
      const c=abs(cos(D[i+3])),s=abs(sin(D[i+3]));
      const rx=(w*c+d*s)*.5,rz=(w*s+d*c)*.5;
      for(let X=cell(x-rx);X<=cell(x+rx);X++)for(let Z=cell(z-rz);Z<=cell(z+rz);Z++){
        const k=key(X,Z);
        if(!index.has(k))index.set(k,[]);
        index.get(k).push(i);
      }
      if(b.tenant||min(w,d)<3.5)continue;
      const shop=shops.get(i);
      if(!shop&&h<(homes?2.65:3.8))continue;
      const old=m===9||m===73, glass=m===2||m===66||m===130;
      const service=(m===194||m===197)&&(name==='wall'||name==='under'||name==='future');
      const solid=(m===1||m===65)&&(name==='towers'||name==='city');
      if(!old&&!glass&&!service&&!solid)continue;
      // Preserve unfenestrated civic and military walls. Raw concrete above a
      // city podium only qualifies when a tenant occupies that exact stack.
      let score=Infinity, stack=!!shop;
      for(const f of world.interiors){
        const r=hypot(x-f.x,z-f.z);
        score=min(score,r);
        if(f.host&&r<min(w,d)*.72&&y>=f.y+3.4&&y<f.y+7.8)stack=true;
      }
      if(solid&&!stack||service&&!shop&&(h<5||min(w,d)<5))continue;
      const hash=address(x,z);
      // Keep a sample in each district even on the very largest maps.
      // Near lived-in streets prefer clusters of consecutive houses.
      const priority=stack?-1:score<95?score:95+(hash%8192)*(.3+min(score/620,1));
      candidates.push({i,x,y,z,w,h,d,m,old,glass,service,shop,stack,hash,priority,score,rx,rz});
    }
  }
  candidates.sort((a,b)=>a.priority-b.priority);
  function neighbours({x,z,rx,rz,i,y,h}){
    const nearby=new Set();
    for(let X=cell(x-rx-2);X<=cell(x+rx+2);X++)for(let Z=cell(z-rz-2);Z<=cell(z+rz+2);Z++){
      const list=index.get(key(X,Z)); if(!list)continue;
      for(const j of list)if(i!==j&&D[j+1]<y+h+.32&&D[j+1]+D[j+5]>y-.4)nearby.add(j);
    }
    return nearby;
  }
  return {candidates,neighbours};
}

function sideOf(D,b,side,nearby,emit){
  const {i,x,y,z,w,h,d,hash}=b, a=D[i+3]+side*Math.PI*.5,c=cos(a),s=sin(a);
  const L=side%2?d:w,B=side%2?w:d,fx=x+s*B*.5,fz=z+c*B*.5;
  const occupied=[];
  for(const j of nearby){
    const dx=D[j]-fx,dz=D[j+2]-fz,A=D[j+3]-a,ca=abs(cos(A)),sa=abs(sin(A));
    const u=dx*c-dz*s,v=dx*s+dz*c,du=(ca*D[j+4]+sa*D[j+6])*.5,dv=(sa*D[j+4]+ca*D[j+6])*.5;
    if(v+dv<.018||v-dv>1.7||abs(u)>L*.5+du)continue;
    const bottom=D[j+1]-y;
    occupied.push({u0:u-du,u1:u+du,out:v-dv,bottom,top:bottom+D[j+5]});
  }
  function free(u,bottom,width,height,depth){
    return !occupied.some(t=>t.u0<u+width*.5&&t.u1>u-width*.5&&t.top>bottom&&t.bottom<bottom+height&&t.out<depth+.04);
  }
  // Sink backs into the wall by 26 mm to accommodate the small variation
  // applied by the vertex shader. Returns use the same host-local frame.
  function put(mesh,u,bottom,width,height,depth,color,mat,out=depth*.5-.026){
    const seed=((hash+round(u*701+bottom*1583))&65535)/65536;
    emit(mesh,fx+c*u+s*out,y+bottom,fz-s*u+c*out,a,width,height,depth,mat,color,seed);
  }
  return {L,h,free,put,front:b.shop?cos(a-b.shop.a)>.99:side===2};
}

// An actual clerestory or ventilating grille when the cut has left less than
// a full shader storey. It never draws across an existing window.
function clerestory(face,sill,H,pitch,finish,vent){
  const {L,put,free}=face, n=max(1,floor((L-.52)/pitch)), stride=(L-.52)/n;
  const height=min(H*.62,1.46), low=sill+(H-height)*.5;
  for(let j=0;j<n;j++){
    const u=(j+.5-n*.5)*stride, width=min(3.24,stride*(vent?.71:.82));
    if(!free(u,low,width,height,.37))continue;
    put('box',u,low+.05,width*.9,height-.10,.086,[.026,.047,.058],metal);
    put(vent?'evLouvre':'evTransom',u,low,width,height,vent?.39:.255,finish,vent?metal:wood);
  }
}

function masonry(face,b,name,code,style,trim,detail){
  const {L,h,free,put,front}=face, {hash,stack}=b;
  // Same pitch, clipping and centre convention as the flat, old window
  // branch in GEO. The suburban shader fits columns to the whole house.
  const house=name==='suburb'&&h>=2.65&&h<6.4;
  const pitch=2.625+code*.1875;
  const cols=max(1,floor(house?(L-.35)/3:(L-.5)/pitch)),cw=house?L/cols:pitch;
  const ch=house?h/max(1,round(h/2.85)):3.3, rows=floor((h+.25)/ch);
  const first=stack||house?0:1;
  const paintwork=paint[(style+(hash>>>6))%paint.length];
  const timber=style===1||style===3||house&&style!==2;
  const shutters=style===1||style===4, gallery=style===0||style===3;
  const showpiece=stack&&front&&rows>1;
  const lead=(hash>>>11)%cols, piano=max(1,min(2,rows-1));
  const strong=front||stack||detail;
  const cap=timber?walnut:trim;
  // Fit partial under-eave storeys above the shop's new soffit.
  const remaining=h-rows*ch;
  if(stack&&remaining>.76)clerestory(face,rows*ch,remaining,cw,cap,false);
  if(!rows)return;
  if(!house&&h>5.8&&free(0,h-.31,L-.07,.34,.47))
    put('evCornice',0,h-.31,L,.34,timber?.37:.49,cap,timber?wood:stone);
  if(stack&&free(0,.01,L-.22,.24,.34))put('evCornice',0,.01,L-.12,.24,.34,cap,timber?wood:stone);
  // Corner piers/casings vary in section with the leftover masonry margin.
  const end=min(house?.13:.365,(L-cw*cols)*.34+.11);
  const low=first*ch+.04, height=h-low-(house?.11:.33);
  if(height>2.45&&(style===2||stack||house&&detail))for(const sign of [-1,1]){
    const u=sign*(L-end)*.5;
    if(free(u,low,end,height,.2))put('box',u,low,end,height,house?.107:.21,cap,timber?wood:stone);
  }
  if(!strong&&rows>2&&free(0,ch-.08,L-.16,.19,.29))
    put('evCornice',0,ch-.08,L-.16,.19,.29,trim,stone);
  for(let k=first;k<rows&&k<first+(detail?8:3);k++){
    const bottom=k*ch, frameH=ch*(timber?.76:.815), fy=bottom+(ch-frameH)*.5;
    const width=min(cw*(timber?.681:.76),L-.14);
    for(let j=0;j<cols;j++){
      const u=(j+.5-cols*.5)*cw;
      if(!free(u,fy,width,frameH,.251))continue;
      put(timber?'evWood':'evStone',u,fy,width,frameH,timber?.166:.251,
        timber?(house?trim:paintwork):trim,timber?wood:stone);
      const owner=address(hash%8192+j*9,round(L*37)+k*11+(front?1:0));
      const balcony=showpiece&&j===lead&&k===piano;
      if(shutters&&strong&&!balcony&&cw<4.85&&owner%5!==0){
        const folded=(k>0||stack)&&owner%3===1, depth=folded?cw*.177:.184;
        if(free(u,fy,cw*.98,frameH,depth))
          put(folded?'evFold':'evShutter',u,fy+.047,cw*.964,frameH-.094,depth,
            shade(paintwork,.84+(owner%43)*.009),wood);
      }
      if(stack&&front&&owner%8===0&&!balcony&&free(u,fy-.32,cw*.68,.76,.47))
        planting(put,u,fy-.32,cw*.68,.47,paintwork,owner);
      const rhythm=style===3?2:3;
      if(balcony||gallery&&strong&&!house&&k>0&&(j+(hash>>>9))%rhythm===0){
        const span=min(cw*.92,3.21), depth=style===3?.83:1.11;
        if(free(u,bottom-.39,span,1.61,depth)){
          put('evCorbel',u,bottom-.39,span,.55,depth,trim,stone);
          put('evRail',u,bottom+.15,span-.07,1.014,depth-.067,ink,metal);
        }
      }else if(face.sill&&k<=2&&(!shutters||owner%5===0)&&!(stack&&owner%8===0)){
        face.sill(face,u,fy,width,owner,hash,k);
      }
    }
  }
}

function curtain(face,b,style,trim,detail){
  const {L,h,free,put}=face, {m,stack}=b;
  const band=m===66,slot=m===130;
  const pitch=band?3:slot?2.1:4.6, floorH=band?3.5:slot?3.9:4.4;
  const n=max(1,floor((L-.5)/pitch)),rows=floor((h+.25)/floorH);
  const base=stack?0:floorH, top=min(h-.14,rows*floorH);
  if(stack&&h<floorH-.25&&h>1.05)clerestory(face,0,h,pitch,steel,true);
  if(top-base<2.36)return;
  const finish=[trim,steel,patina,joint,bronze][style], stride=slot&&!detail?3:band||style===2?2:1;
  const width=band?.075:slot?.188:style===2?.49:.23,depth=slot?.53:style===1?.39:.72;
  // Never lay a wide pier over a ribbon window. End mullions and paired
  // vertical blades turn the corner while intermediate spandrels cast shade.
  for(let j=0;j<=n;j++){
    if(j!==n&&j%stride)continue;
    const u=(j-n*.5)*pitch;
    if(abs(u)+width*.5>L*.5||!free(u,base,width,top-base,depth))continue;
    put('evFin',u,base,width,top-base,depth,finish,style===4?brass:metal);
  }
  if(!slot||stack)for(let k=stack?0:1;k<=rows;k++){
    if(k>1&&k<rows&&k%(detail?style%3+1:4))continue;
    const thickness=slot?.113:band?.24:.288, y=k*floorH-thickness*.5;
    if(y+thickness>h+.08||!free(0,y,L-.15,thickness,.64))continue;
    put('box',0,y,L-.15,thickness,.63,trim,metal);
  }
}

function planting(put,u,y,w,d,finish,salt){
  put('evTrough',u,y,w,.48,d,finish,metal);
  const count=max(2,round(w/1.23));
  for(let q=0;q<count;q++){
    const v=address(salt%1153,q*13);
    const P=[[.052,.151,.043],[.19,.24,.054],[.047,.111,.039],[.16,.226,.081]][v%4];
    put('evVerge',u+((q+.5)/count-.5)*w,y+.45,w/count*1.08,
      .36+(v%11)*.043,d*1.47,P,wood,d*.71);
  }
}

function utility(face,b,style,trim,detail){
  const {L,h,free,put,front}=face, {stack,service,m,hash}=b;
  // Recessed mechanical slots, louvred plant galleries and blade walls on
  // unglazed plant enclosures, concrete stair cores and hangar additions.
  const bottom=stack?.22:3.25, top=h-.33, step=service?4.35:3.52;
  if(top-bottom<1.27)return;
  const n=max(1,floor((L-.55)/step)),pitch=(L-.55)/n;
  const accent=service?[steel,patina,joint,bronze,mist][style]:trim;
  if(free(0,top,L-.035,.29,.53))put('box',0,top,L-.035,.29,.539,accent,metal);
  if(m===197){
    const width=min(2.41,L*.51),u=(style-2)*L*.07;
    if(free(u,top-1.31,width,1.16,.42))put('evLouvre',u,top-1.31,width,1.16,.43,accent,metal);
    return;
  }
  if(!stack&&!detail&&!front)return;
  const greenhouse=stack&&service&&b.shop;
  const frame=greenhouse?[.39,.45,.341]:accent;
  if(free(0,bottom-.095,L-.12,.19,.7))put('box',0,bottom-.095,L-.12,.19,.7,frame,metal);
  for(let j=0;j<=n;j++){
    const u=(j-n*.5)*pitch;
    if(free(u,bottom,.28,top-bottom,.66))put('evFin',u,bottom,.28,top-bottom,.67,frame,metal);
  }
  const rows=max(1,round((top-bottom)/(service?4.5:3.6))),stride=(top-bottom)/rows;
  for(let k=0;k<min(rows,stack?7:2);k++){
    const sill=bottom+k*stride;
    if(k&&free(0,sill-.12,L-.22,.24,.67))put('box',0,sill-.12,L-.22,.24,.67,frame,metal);
    const plants=greenhouse;
    if(stack||detail)clerestory(face,sill,stride,pitch,service?frame:style===3?steel:walnut,
      service&&(!greenhouse||k%2===1));
    if(plants&&stride>3.5)for(let j=0;j<n;j++){
      const u=(j+.5-n*.5)*pitch, w=pitch-.41,salt=address(j*319,k+(hash%758));
      if((k===0||salt%3)&&free(u,sill+.075,w,1.34,1.18))
        planting(put,u,sill+.075,w,.855,patina,salt);
      const y=sill+.5*stride+.895;
      if(y+.87<sill+stride&&free(u,y,w,.87,1.2))
        put('evShade',u,y,w,.87,1.18,frame,metal);
    }
  }
}

export function elevations(world,name){
  const limit=limits[name];
  if(!limit||world.elevations)return;
  parts();
  const sills=name==='town'?townSills():null;
  const shops=new Map(world.interiors.filter(f=>f.host).map(f=>[f.host.i,f]));
  const D=world.data,{candidates,neighbours}=survey(world,name,shops);
  const groups=new Map(),stats={walls:0,buildings:0,instances:0};
  function emit(mesh,x,y,z,a,w,h,d,mat,color,seed){
    const k=mesh+'@'+floor(x/258)+','+floor(z/258);
    if(!groups.has(k))groups.set(k,{mesh,rows:[]});
    groups.get(k).rows.push(x,y,z,a,w,h,d,mesh==='box'?mat:mat|16,...color,seed);
    stats.instances++;
  }
  for(const b of candidates){
    if(stats.instances>limit-384)break;
    const {x,z,i,hash,score,stack}=b;
    const across=sin(x/92+sin(z/135))+cos(z/107-x/219);
    const district=floor((across+2)*2.4), code=(district+hash%3)%8;
    const style=(district+((hash>>>13)%4===0?1+hash%4:0))%5;
    const tint=name==='future'?mist:name==='town'?chalk:style===3?mist:chalk;
    const trim=shade(tint,.61+(hash%29)*.012);
    const nearby=neighbours(b),start=stats.instances,detail=stack||score<106||hash%5===1;
    const sides=detail?[2,0,1,3]:[2,(hash&1)?1:3,0];
    for(const side of sides){
      if(stats.instances>=limit-160)break;
      if(!detail&&stats.instances>start&&name==='suburb')break;
      const face=sideOf(D,b,side,nearby,emit);
      if(sills&&b.m===9){
        face.put=townFacade(face.put,hash);
        if(face.front)face.sill=sills.add;
      }
      const before=stats.instances;
      if(b.old)masonry(face,b,name,code,style,trim,detail);
      else if(b.glass)curtain(face,b,style,trim,detail);
      else utility(face,b,style,trim,detail);
      if(stats.instances>before)stats.walls++;
    }
    if(stats.instances>start){
      stats.buildings++;
      if(b.old)D[i+7]=b.m|32768|(code<<16);
    }
  }
  sills?.finish(limit-stats.instances);
  const data=new Float32Array(D.length+12*stats.instances);
  data.set(D);
  let offset=D.length;
  for(const {mesh,rows} of groups.values()){
    data.set(rows,offset);
    const close=['evShutter','evFold','evVerge','evWood','evRail','townWood','townOpen','townFold','townRail','townPairs','townGuard','townBloom'].includes(mesh);
    const near=close?142:mesh==='evFin'?440:248;
    world.draws.push({mesh,near,first:offset/12,count:rows.length/12,
      x:rows[0],y:rows[1],z:rows[2],r:1,elevation:true});
    offset+=rows.length;
  }
  world.data=data; world.copies=data.length/12; world.elevations=stats;
}
