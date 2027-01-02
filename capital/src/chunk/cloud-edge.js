// World space is in metres. Work outwards from the inherited rim lanes,
// reserving every transport alignment before fitting buildings or trees.
import {MAT} from '../square.js';
import {lay} from '../meshes.js';
import {industry} from './cloud-receiving.js';
import {courtGarden} from './cloud-court-garden.js';
import {courtShell,courtFlat} from './cloud-court.js';
import {riverLaundry} from './river-laundry.js';
import {estate} from './cloud-estate.js';
import {forecourt} from './cloud-forecourt.js';
import {terraces,terracePlan,riverWalk,endWalk} from './cloud-terraces.js';
import {channel,corridors,valley} from './cloud-land.js';
import {frame} from './room-sites.js';
import {orderTiles} from './tile-order.js';
import {spurs,spurCuts} from './cloud-spurs.js';
import {riverPark} from './cloud-banks.js';
import {groves} from './cloud-groves.js';
import {portals} from './cloud-portals.js';

const {sin,cos,floor,hypot,min,max,abs,atan2,PI}=Math;
const dark=[.058,.079,.082],pale=[.457,.424,.352],metal=[.172,.206,.229],ash=[.282,.285,.258];
function random(seed){
  let s=seed>>>0;
  return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
}

// Every ribbon uses one polygon for the top and real vertical faces on
// its sides. At intersections a cross street stops at the collector edge.
function network(w,put,terrain,clear,rand,finish){
  const paths=[],roads=[],plots=[],plants=[],lanes=[],ramps=[],spans=[],rampsides=[];
  const line=(a,b)=>atan2(a[1]-b[1],b[0]-a[0]);
  const beam=(a,b,y,h,width,m,c,near=0)=>{
    const l=hypot(a[0]-b[0],a[1]-b[1]);
    if(l>.004)put('box',(a[0]+b[0])/2,y,(a[1]+b[1])/2,l,h,width,m,c,{rot:line(a,b),near});
  };
  function road(a,b,width,y=10.05,kind='street',start=0,end=0,y0=y){
    const l=hypot(a[0]-b[0],a[1]-b[1]),ang=line(a,b),dx=sin(ang),dz=cos(ang),r=width/2;
    if(l<1)return;
    const at=(p,s)=>[p[0]+s*dx,p[1]+s*dz];
    roads.push({xz:[a,b],half:r,kind});
    if(kind==='bridge'){
      beam(a,b,y-1.113,1.088,width+.473,'raw',ash);
      for(const q of [-1,1]){
        const u=at(a,q*(r-.26)),v=at(b,q*(r-.26));
        beam(u,v,y-.14,.653,.42,'raw',pale);
        beam(u,v,y+1.071,.117,.165,'plain',metal,1550);
        beam(u,v,y+.768,.059,.124,'plain',dark,800);
        const inner=at(a,q*(r-1.301)),outer=at(b,q*(r-1.301));
        beam(inner,outer,y-.016,.112,1.742,'paving',ash,2250);
        // Step-free approach between the park paving and the walkway.
        // Extend both edges to grade. The gap leaves the towpath flush.
        for(const [point,dir] of [[inner,-1],[outer,1]]){
          const [X,Z]=point,L=X-.871,R=X+.871;
          const at=Z+dir*5.315,lo=y+.007,hi=y+.096;
          const back=dir===1?Z:at,front=dir===1?at:Z;
          const aY=dir===1?hi:lo,bY=dir===1?lo:hi;
          rampsides.push({P:[[L,aY,back],[L,bY,front],[R,bY,front],[R,aY,back]],
            N:Array(4).fill([0,.99986,.01674*dir])});
          for(const side of [-1,1]){
            const Xs=side===-1?L:R;
            const P=[[Xs,y-.014,back],[Xs,aY,back],[Xs,bY,front],[Xs,y-.014,front]];
            rampsides.push({P:side===1?P:P.reverse(),N:Array(4).fill([side,0,0])});
          }
        }
        const stripA=at(a,q*(r-2.18)),stripB=at(b,q*(r-2.18));
        beam(stripA,stripB,y-.025,.135,.173,'raw',pale,1250);
        for(let j=9.14;j<l-3;j+=28.3){
          const t=j/l,X=u[0]+(v[0]-u[0])*t,Z=u[1]+(v[1]-u[1])*t;
          put('box',X,y+.485,Z,.147,6.48,.19,'plain',metal,{near:1650});
          put('box',X+q*.557,y+6.922,Z,1.269,.147,.173,'plain',metal,{near:1220});
          put('box',X+q*1.075,y+6.784,Z,.627,.145,.347,'glow',[.98,.896,.68],{seed:2.1,near:1220});
        }
        const n=Math.ceil(l/3.277);
        for(let i=0;i<=n;i++){
          const t=(i+.02)/(n+.04);
          put('box',u[0]+(v[0]-u[0])*t,y+.502,u[1]+(v[1]-u[1])*t,
            .139,.591,.142,'plain',metal,{rot:ang,near:780});
        }
        for(let i=1;i<l/21;i++){
          const t=i*21/l;
          put('box',u[0]+(v[0]-u[0])*t,y-3.65,u[1]+(v[1]-u[1])*t,
            1.14,2.603,1.494,'raw',ash,{rot:ang});
        }
      }
      spans.push({a,b,width});
    }
    // The street shader reads lateral offset and chainage from normals.
    const corner=(p,k)=>{
      const [x,z]=at(p,k);return [x,p===a?y0:y,z+(x-p[0])*(p===a?start:end)];
    };
    // The flared end shares the skew edge of the flush kerb section.
    // A footing closes tiny precision cracks between the two mesh batches.
    const throat=kind==='junction'?r+.94:r;
    if(kind==='junction')beam([a[0],a[1]-1.96],[a[0],a[1]+1.96],
      9.121,.887,2*throat,'raw',ash);
    lanes.push({P:[corner(a,-throat),corner(a,throat),corner(b,r),corner(b,-r)],
      N:[[-r,r,0],[r,r,0],[r,r,l],[-r,r,l]]});
    if(kind!=='bridge')beam(a,b,y-1.284,1.237,width-.067,'raw',ash);
  }
  function strip(x,z,angle,width,length,kind='homes'){
    const f=frame(x,10,z,angle);
    const a=f.at(-length/2,0),b=f.at(length/2,0);
    // A corridor can pass under a high viaduct only on a surveyed cross
    // street. Shorter streets end before the nearest pier or ramp.
    for(let n=0;n<=length;n+=6){
      const [X,Z]=f.at(n-length/2,0);
      if(clear(X,Z)<width/2+5||abs(terrain(X,Z)-10)>.034)return;
    }
    if(clear(...b)<width/2+5)return;

    return {x,z,angle,f,a,b,width,length,kind};
  }
  const blocks=[];
  function avenue(x0,x1,z,angle,width,kind){
    // Retain the free portions of a longer street, even when an overhead
    // route or the topography separates it into several neighbourhoods.
    let start=null;
    for(let x=x0;x<=x1+6;x+=6){
      const Z=z-Math.tan(angle)*(x-x0),ok=x<=x1&&clear(x,Z)>width*.5+10&&
        abs(terrain(x,Z)-10)<.012&&abs(terrain(x,Z+40)-10)<.012&&abs(terrain(x,Z-40)-10)<.012;
      if(ok&&start===null)start=x;
      if(!ok&&start!==null){
        if(x-6-start>94){
          const m=(start+x-6)/2;
          const r=strip(m,z-Math.tan(angle)*(m-x0),angle,width,(x-6-start)/cos(angle),kind);
          if(r)blocks.push(r);
        }
        start=null;
      }
    }
  }
  // Layout follows the rail catchment between the two expressways.
  // End blocks get smaller as the river widens and at the foothills.
  avenue(-2052,1920,5993,.0012,11,'homes');
  avenue(-1890,1610,5883,-.009,12,'mix');
  avenue(-1642,1500,5777,.018,9,'works');
  avenue(-1020,939,5626,.004,9,'homes');
  avenue(-1860,1930,7908,.005,12,'homes');
  avenue(-1512,1852,8052,.022,10,'mix');
  avenue(-1085,1532,8176,-.028,9,'works');
  avenue(-662,893,8331,.011,9,'homes');
  // Position the collectors on the kerb cuts reserved by the city's
  // street pass. Join successive avenues only where the gap is free.
  // A cul-de-sac may end at a hill. An island with no outlet is dropped.
  const attached=new Set(),crossings=[];
  const axis=(b,x)=>b.z-Math.tan(b.angle)*(x-b.x);
  function branch(x,side,cut){
    const hits=blocks.filter(b=>side*(b.z-6800)>0&&x>b.a[0]+9&&x<b.b[0]-9)
      .sort((a,b)=>side*(axis(a,x)-axis(b,x)));
    let prev=null;
    for(const b of hits){
      if(!prev&&!cut){prev=b;continue;}
      const to=axis(b,x)-side*b.width*.5/cos(b.angle);
      const from=prev?axis(prev,x)+side*prev.width*.5/cos(prev.angle):cut.z;
      const width=prev?8:cut.width;
      let free=side*(to-from)>7;
      for(let t=from;side*(to-t)>0&&free;t+=side*3){
        if(clear(x,t)<width/2+5||terrain(x,t)>10.036)free=false;
      }
      if(free){
        crossings.push({prev,b,side,from,to,x,width,
          start:prev?-Math.tan(prev.angle):cut.slope,end:-Math.tan(b.angle)});
        if(!prev)attached.add(b);
      }
      prev=b;
    }
  }
  for(const cut of w.T.valleyCuts)if(!cut.spur)branch(cut.x,cut.side,cut);
  for(const x of [-1460,-1092,-717,-387,74,267,823,1121,1748])branch(x,1);
  for(const x of [-1510,-808,58,739,1241])branch(x,-1);
  for(let prior=-1;prior!==attached.size;){
    prior=attached.size;
    for(const {b,prev} of crossings)if(prev){
      if(attached.has(prev))attached.add(b);
      if(attached.has(b))attached.add(prev);
    }
  }
  for(const b of blocks)if(attached.has(b))road(b.a,b.b,b.width);
  for(const c of crossings){
    const {x,side,prev,b,from,to,width,start,end}=c;
    if(!attached.has(b))continue;
    let z=from,slope=start;
    if(!prev){
      // The old kerb ends at y=10.02. Ease the throat out to the
      // collector level and keep the stripe aligned across the seam.
      const next=from+side*5.3;
      road([x,z],[x,next],width,10.05,'junction',start,0,10.02);
      z=next;slope=0;
      const {centre,half}=channel(x);
      if(side===1&&z<centre-half&&to>centre+half&&half>8){
        const low=centre-half-38,high=centre+half+38;
        road([x,z],[x,low],width);
        road([x,low],[x,high],width,10.05,'bridge');
        z=high;
      }
    }
    road([x,z],[x,to],width,10.05,'street',slope,end);
  }
  ramps.push(...spurs(w,roads,lanes,put,terrain));
  const street=corridors(roads,86);
  // A pair of shallow, staggered building rows faces every service street.
  // Reservation uses the full plan including the entrance porch.
  const gaps=(x,z)=>min(street(x,z),clear(x,z)-3.5);
  for(const b of blocks){
    if(!attached.has(b))continue;
    for(const side of [-1,1]){
      const works=b.kind==='works'||(b.kind==='mix'&&side<0&&abs(b.x)>710);
      const count=max(1,floor(b.length/(works?71:57)));
      const bay=b.length/count,frontages=[];
      for(let i=0;i<count;i++){
        const width=min(works?58:54,bay-7)*(works?.856+rand()*.141:.662+rand()*.327);
        const depth=works?21+rand()*9:13+rand()*10;
        const group=floor(i/4)+(side>0?0:1),court=group%3===1;
        const offset=depth*.5+b.width*.5+(works?10:court?11:4)+rand()*4;
        const [x,z]=b.f.at((i+.5)*bay-b.length/2,offset*side);
        const a=b.angle+(side>0?PI:0),f=frame(x,10,z,a);
        const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>f.at(u*width/2,v*depth/2));
        if(corners.some(([X,Z])=>abs(terrain(X,Z)-10)>.042||gaps(X,Z)<2))continue;
        let skip=false;
        for(let u=-width/2;u<width/2;u+=4)
          for(let v=-depth/2;v<=depth/2;v+=4)if(gaps(...f.at(u,v))<1.84)skip=true;
        // Respect both oriented frontages where the avenues converge.
        // Keep a service separation behind the deepest pair of buildings.
        for(const p of plots){
          if(abs(p.x-x)>74||abs(p.z-z)>74)continue;
          const du=cos(a)*(p.x-x)-sin(a)*(p.z-z),dv=sin(a)*(p.x-x)+cos(a)*(p.z-z);
          const c=abs(cos(a-p.a)),s=abs(sin(a-p.a));
          if(2*abs(du)<width+c*p.width+s*p.depth+4&&2*abs(dv)<depth+c*p.depth+s*p.width+4){
            skip=true;break;
          }
        }
        if(skip)continue;
        const levels=4+floor(rand()*4)+(abs(x)<620&&b.kind!=='works'?3:0)+(court?2:0);
        let localFinish;
        const P=(X,Y,Z,W,H,D,m,col,near=0,turn=0,mesh='box')=>{
          const [px,pz]=f.at(X,Z);
          put(mesh,px,10+Y,pz,W,H,D,m,col,{rot:a+turn,near,seed:localFinish?.()});
        };
        const variant=floor(rand()*65536);
        const lane=offset-b.width/2-depth/2;
        const address=plots.length+1;
        // Keep this conversion on the existing riverside plot. Other layouts
        // retain their own infill and are never pulled to the bridge.
        const river=!works&&address===334&&variant===39430&&levels===8&&
          abs(x+210.693)<.01&&abs(z-7881.067)<.01&&width>36&&depth>14.9;
        const shop=!works&&w.riverCourt&&address===342&&variant===60300&&levels===10&&
          abs(x+210.463)<.005&&abs(z-7927.246)<.005&&abs(width-41.29481)<.001&&abs(depth-15.36496)<.001;
        const terrace=!works&&!shop&&!river&&terracePlan(spans,x,z,a,width,depth,variant);
        if(terrace){
          // Preserve the material sequence on all other addresses. Sample
          // the replacement locally so later design edits stay local too.
          estate(finish,width,depth,levels,variant,address);
          localFinish=random(variant+457);
        }
        const {entry,height}=terrace?terraces(P,width,depth,variant,address,terrace):
          works?industry(P,width,depth,variant,lane):
          river?courtShell(P,width,depth,levels):estate(P,width,depth,levels,variant,address,shop);
        const lot={x,z,a,width,depth,corners,variant,address,levels:works?1:terrace?.levels??levels,entry,height,works,street:b.width,offset};
        if(terrace){
          forecourt(P,width,depth,lane,variant,terrace);
          localFinish=undefined;
          lot.terrace=terrace;
        }
        plots.push(lot);
        frontages.push(lot);
        if(shop){
          w.riverLaundry=lot;
          // Keep the next parcel on its original material sequence. The
          // removed plinth and dummy door used to consume five samples.
          for(let i=0;i<5;i++)finish();
        }
        if(river){
          w.riverCourt=lot;
          courtGarden(P,f);
        }
        if(!works){
          // The structural apron stops 70 mm inside a typical parcel.
          // Continue pavement over the foundation edge and 12 mm onto
          // the road. A gap here drops a wheel onto the terrain below.
          const overlap=river?.206:.093,lip=.012;
          P(0,-.022,depth/2+(lane+lip-overlap)/2,width,.091,lane+overlap+lip,'paving',pale,970);
          for(const q of [-1,1]){
            const [X,Z]=f.at(q*width*.365,depth/2+lane*.56);
            const root=q*width*.365,base=depth/2+lane*.56;
            P(root,.069,base,1.604,.015,1.604,'plain',dark,180);
            P(root,.084,base,1.452,.013,1.452,'ribs',metal,180);
            plants.push([X,Z,10.048,5.3+rand()*3]);
          }
          const lamp=(side===1?-1:1)*width*.432;
          const post=depth/2+(terrace?min(lane*.764,lane-2.18):lane*.764);
          P(lamp,.057,post,.123,4.274,.123,'plain',metal,440);
          P(lamp,4.261,post,.341,.142,.466,'glow',[1,.733,.39],440);
        }
      }
      if(frontages.some(p=>p.terrace))riverWalk(b,side,frontages,crossings,spans,put);
    }
    const walk=endWalk(b,plots,put,terrain,clear);
    if(walk)paths.push(walk);
  }
  lay('cloudRoad',lanes);
  lay('cloudWalk',rampsides);
  w.map.cells.push(...plots.map(p=>({poly:p.corners,lot:p.corners,use:p.works?'works':'homes'})));
  w.map.lines.push(...roads.map(r=>({p:r.xz,w:2*r.half,rail:false})));
  return {plots,roads,plants,spans,street,ramps,paths};
}


// Cluster stems on alluvial bends, between streets and above each portal.
// Park trees and roadside trees use the same renderer as the existing core.
function shelter(w,put,ground,clear,rand,plan,mouths,free){
  const {plots,plants,street}=plan;
  function plant(x,z,h){
    if(!free(x,z)||clear(x,z)<h*.52+3||street(x,z)<3||ground(x,z)<9.113)return;
    if(plots.some(p=>abs(x-p.x)<p.width/2+8&&abs(z-p.z)<p.depth/2+8))return;
    const y=ground(x,z);
    plants.push([x,z,y-.32,h]);
  }
  for(let x=-2180;x<1160;x+=6+rand()*10){
    const {centre,half}=channel(x);
    for(const side of [-1,1]){
      const z=centre+side*(half+27+rand()*31);
      for(let j=0;j<3;j++)plant(x+rand()*18,z+rand()*18-9,5+rand()*10);
    }
  }
  // Irregular canopy on the flood terrace. Leave some gaps for views
  // of the towers and maintain sight lines on either side of the bridges.
  for(let i=0;i<164;i++){
    const x=rand()*2820-1970,z=7489+rand()*93;
    const {centre,half}=channel(x);
    if(z>centre-half-55||street(x,z)<20)continue;
    for(let j=0;j<9;j++){
      const u=x+rand()*44-22,v=z+rand()*23-11;
      if(v>7502&&v<centre-half-41)plant(u,v,5.5+rand()*11);
    }
  }
  for(const p of mouths){
    for(let i=0;i<66;i++){
      const v=-72+rand()*160,u=(p.half+19+rand()*76)*(i%2?1:-1);
      plant(p.x+u*p.dz+v*p.dx,p.z-u*p.dx+v*p.dz,7+rand()*11);
    }
  }
  for(let i=0;i<242;i++){
    const x=rand()*4850-2425,z=6800+(i%2?1:-1)*(815+rand()*1090);
    for(let j=0;j<8;j++){
      const u=x+rand()*52,v=z+rand()*56;
      if(abs(v-6800)>766)plant(u,v,6+rand()*12);
    }
  }
  for(const [x,z,y,h] of plants){
    const q=rand();
    put('leaf',x,y,z,h*(.66+.29*q),h,h*.832,'leaf',[.038+.056*q,.125+.101*q,.038+.037*rand()],
      {rot:rand()*6.282,near:h>10?3050:1550});
  }
}

export function cloudEdge(w,batches,start){
  const rand=random(80371),finish=random(30518),tiles=new Map();
  const put=(mesh,x,y,z,width,height,depth,mat,rgb,opt={})=>{
    const i=floor(x/288),j=floor(z/288),near=opt.near??0,id=[mesh,i,j,near].join('/');
    if(!tiles.has(id))tiles.set(id,{i,j,near,mesh,rows:[]});
    tiles.get(id).rows.push(x,y,z,opt.rot||0,width,height,depth,
      MAT[mat]+(mesh==='box'?0:16),...rgb,opt.seed??finish());
  };
  const clear=corridors(w.H.lines),mouths=portals(w,put);
  const land=valley(w,mouths,clear,corridors(spurCuts(w)));
  const plan=network(w,put,land.at,clear,rand,finish);
  const park=riverPark(w,put,land.at,clear,plan,random(45215));
  shelter(w,put,land.at,clear,rand,plan,mouths,park.free);
  groves(w,put,land.at,clear,plan,mouths);
  const base=start,draws=[],parts=[];
  // Keep foliage together in range bands. It has its own mesh variants,
  // so it would otherwise interrupt runs of identical facade components.
  const tilesInOrder=[...tiles.values()].sort((a,b)=>
    (a.mesh==='leaf')-(b.mesh==='leaf')||a.near-b.near||a.j-b.j||a.i-b.i);
  for(const {mesh,i,j,near,rows} of tilesInOrder){
    draws.push({mesh,x:(i+.5)*288,y:46,z:(j+.5)*288,r:336,near,first:start/12,
      count:rows.length/12,fringe:true});
    parts.push(rows);start+=rows.length;
  }
  orderTiles(draws,parts);
  w.draws.push(...draws);batches.push(...parts);
  for(const [mesh,mat,color] of [['cloudRiver','water',[.038,.173,.198]],['cloudRoad','road',[4,1,7]],['cloudWalk','paving',ash]]){
    w.draws.push({mesh,first:start/12,count:1,fringe:true});
    batches.push([0,0,0,0,1,1,1,MAT[mat]+16,...color,.376]);start+=12;
  }
  const {plots,roads,spans,plants}=plan;
  w.valley={plots,roads,spans,paths:plan.paths,ramps:plan.ramps,mouths,trees:plants.length,instances:(start-base)/12,
    triangles:land.triangles};
  const home=w.interiors.find(f=>f.type==='home');
  function view(key,label,x,y,z,yaw,pitch,fov){
    const pose={x,y,z,dist:0,yaw,pitch,fov,mood:'day'};
    w.shotsExtra[key]=pose;
    if(w.riverCourt&&key==='riverside')w.walkSpots.push(pose);
    w.places.push([label,x,z,key]);
    if(home)home.looks.push({key,id:key,label});
  }
  if(w.skyGardens&&w.skyBay){
    const {site,Y}=w.skyBay,[x,z]=site.at(3.653,4.889);
    view('forward','Across the valley',x,home.y+Y+1.759,z,site.a*180/PI+191,16,74);
  }
  if(plots.some(p=>p.terrace)){
    const lookout=(key,label,x,y,z,yaw,pitch,fov)=>{
      w.shotsExtra[key]={x,y,z,dist:0,yaw,pitch,fov,mood:'day'};
      w.places.push([label,x,z,key]);
    };
    lookout('bankline','River terraces',-58,86,7595,205,9,54);
    lookout('bankstep','Garden roofs',69,51,7819,221,9,56);
    lookout('banklane','Gallery street',100,12,7899,263,-19,68);
    for(const p of mouths){
      if(p.z<8500||p.x>1000)continue;
      const rail=p.kind==='rail',s=rail?156:188,t=rail?-34:57;
      const yaw=atan2(-s*p.dx+t*p.dz,-s*p.dz-t*p.dx)*180/PI;
      lookout(rail?'ravine':'viaduct',rail?'Woodland railway':'Mountain road',
        p.x-s*p.dx+t*p.dz,p.y+(rail?31:50),p.z-s*p.dz-t*p.dx,yaw,rail?5:10,57);
    }
    lookout('wingwall','Service walk',633.7303,21.56,4730.3957,4.1,-.23,68);
    lookout('trackside','Trackside',318.781,22.8,8834.7905,-158.956,3.67,55);
    const court=plots.find(p=>p.address===347&&p.terrace&&abs(p.x-130.6)<.12);
    if(court)lookout('bankseat','Rain garden',122.38,11.73,7888.57,-42,6,63);
    lookout('ribgarden','Sky grove',307,249,6652,-63,9,51);
    lookout('bronzeview','Bronze galleries',-279,235,7089,141,5,53);
  }
  view('railway','Viaducts',397,225,7220,145,14,65);
  const p=mouths.filter(p=>p.kind==='way').sort((a,b)=>b.z-a.z)[0];
  view('portal','Hill tunnel',p.x-56*p.dx-3.7*p.dz,p.y+4.9,p.z-56*p.dz+3.7*p.dx,
    atan2(-39*p.dx-3.7*p.dz,-39*p.dz+3.7*p.dx)*180/PI,-1.9,48);
  const rp=mouths.find(p=>p.kind==='rail');
  view('railcut','Rail portal',rp.x-48*rp.dx+7*rp.dz,rp.y+7.96,rp.z-48*rp.dz-7*rp.dx,
    atan2(-36*rp.dx+7*rp.dz,-36*rp.dz-7*rp.dx)*180/PI,8,54);
  const k=park.pose;
  view('towpath','River landing',k.x,k.y,k.z,k.yaw,k.pitch,k.fov);
  const nearest=(x,z,works)=>plots.filter(p=>p.works===works).sort((a,b)=>
    hypot(x-a.x,z-a.z)-hypot(x-b.x,z-b.z))[0];
  const mill=nearest(396,7979,true);
  if(mill){
    const {x,z,a,offset}=mill,[u,v]=frame(x,10,z,a).at(7,offset+2.25);
    view('rooflights','Receiving yard',u,12.18,v,a*180/PI+13,-9,61);
  }
  const crossing=spans.find(s=>s.a[0]===-279);
  const parcel=nearest(-211,7879,false);
  if(crossing&&parcel&&abs(parcel.a)<.05&&parcel.z<7900){
    const {x,z,a,entry,offset}=parcel,f=frame(x,10,z,a);
    const [u,v]=f.at(-18,offset+3),[east,south]=f.at(entry[0],entry[2]+2.45);
    const [doorX,doorZ]=f.at(entry[0]-.89,entry[2]+4.35);
    view('riverside','Riverside court',u,11.76,v,a*180/PI-41,-18,72);
    view('porch','Entrance '+parcel.address,doorX,11.714,doorZ,a*180/PI-12,2,61);
    const X=crossing.a[0]+4.61,A=crossing.a[1],B=crossing.b[1];
    view('span','Park bridge',X,11.7,A-8,177,-3,65);
    (w.highStreet??=[]).push(['Towpath to the landing','span','towpath',park.track.map(([x,z])=>[x,z,10.05])]);
    const [corner,turn]=f.at(entry[0],offset-4.73);
    (w.highStreet??=[]).push(['Park bridge to riverside court','span','porch',[
      [X,A-8,10.05],[X,A-5.315,10.057],[X,A,10.146],
      [X,B,10.146],[X,B+5.315,10.057],[X,turn,10.05],
      [corner,turn,10.05],[east,south,10.064]
    ]]);
    if(parcel===w.riverCourt){
      // The garden joins the east walk on this bank. Return on the same
      // surveyed bridge track as the outward street approach.
      const floor=[[entry[0],entry[2]+2.45],[-8.192,6.863],[-8.192,-4.311],
        [.92,-4.311],[.92,-6.93]].map(([u,v])=>[...f.at(u,v),10.064]);
      w.highStreet.push(['Through the garden to the bridge','porch','span',[
        ...floor,[...f.at(.92,-34),10.05],[-253,7780,10.05],[X,7780,10.05],
        [X,B+5.315,10.057],[X,B,10.146],[X,A,10.146],[X,A-5.315,10.057],[X,A-8,10.05]
      ]]);
    }
  }
  return riverLaundry(w,batches,courtFlat(w,batches,start));
}
