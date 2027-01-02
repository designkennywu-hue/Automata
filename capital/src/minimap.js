import {CROSSINGS,TRENCH} from './district.js';
import {layerAt} from './layers.js';
import {LAKES,RIVERS,edgeN,edgeS,CAVE} from './land.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const bin=x=>Math.floor(x/256),key=(x,z)=>x*65536+z;

// Keep the clipped alignments used to build the city. Index short runs of
// each viaduct so a ramp can be above and below the player on the same map.
export function mapIndex(plan){
  const grid=new Map();
  function insert(item){
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    for(const [x,z] of item.p){
      x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z);
    }
    const r=(item.w||0)/2;
    for(let i=bin(x0-r);i<=bin(x1+r);i++)for(let j=bin(z0-r);j<=bin(z1+r);j++){
      const id=key(i,j);
      if(!grid.has(id))grid.set(id,[]);
      grid.get(id).push(item);
    }
  }
  function line(l,cave=false,kind='road'){
    const {p,w,heights}=l;
    if(!heights){
      // Split long polylines to avoid redrawing the entire canal on every pan.
      for(let i=0;i<p.length-1;i+=64)insert({p:p.length<=65?p:p.slice(i,i+65),w,cave,kind,path:l.path});
      return;
    }
    for(let i=0;i<p.length-1;i+=8){
      const end=Math.min(p.length,i+9);
      insert({p:p.slice(i,end),w,cave,kind:l.rail?'rail':'deck',h:heights.slice(i,end),source:l});
    }
  }
  for(const l of plan.map.lines)line(l);
  for(const l of plan.deep.mapStreets)line(l);
  for(const l of plan.outer.mapStreets)line(l);
  for(const l of plan.outer.caveLines)line(l,true);
  for(const [x,z,u,v,h] of plan.lines)line({p:[[x,z],[u,v]],w:2*h});
  for(const b of plan.roadsAt.all)line({p:[...b.poly,b.poly[0]],w:8});
  const {x:end,z:track,y:bed}=TRENCH;
  line({p:[[-end,track],[end,track]],w:9,rail:true,heights:[bed,bed]});
  line(plan.map.avenue);
  for(const {x,w} of CROSSINGS)if(x)
    line({p:[[x,track-45],[x,track+45]],w,heights:[.2,.2],bridge:true});
  const cave=plan.outer.caveMap;
  for(const b of plan.map.cells)insert({p:b.lot,kind:'block',use:b.use});
  for(const b of cave.cells)insert({p:b.lot,kind:'block',use:b.use,cave:true});
  for(const b of plan.streets)insert({p:b.poly,kind:'block',use:'slabs'});
  for(const p of plan.deep.basins||[])insert({p,kind:'water'});
  for(const l of plan.deep.mapWater)line(l,false,'water');
  for(const r of RIVERS)line(r,false,'water');
  for(const l of LAKES)insert({p:l.p,kind:'water'});
  insert({p:cave.basin,kind:'water',cave:true});
  line({p:cave.canal,w:cave.width},true,'water');
  const across=fn=>Array.from({length:601},(_,i)=>[i*25-7500,fn(i*25-7500)]);
  for(const fn of [edgeN,edgeS])line({p:across(fn),w:7},false,'wall');
  line({p:across(plan.map.canal),w:152},false,'canal');
  function nearby(x,z,r){
    const result=new Set();
    for(let i=bin(x-r);i<=bin(x+r);i++)for(let j=bin(z-r);j<=bin(z+r);j++){
      const cell=grid.get(key(i,j));
      if(cell)for(const l of cell)result.add(l);
    }
    return result;
  }
  function locate({x,y,z}){
    const layer=layerAt(x,y,z), underground=layer.id==='cave';
    let deck=null,above=Infinity;
    for(const l of grid.get(key(bin(x),bin(z)))||[]){
      if(!l.h||l.cave!==underground)continue;
      for(let j=1;j<l.p.length;j++){
        const [a,b]=l.p[j-1],dx=l.p[j][0]-a,dz=l.p[j][1]-b;
        const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
        if(Math.hypot(x-a-t*dx,z-b-t*dz)>l.w/2)continue;
        const h=l.h[j-1]+t*(l.h[j]-l.h[j-1]);
        if(h>y+.5)above=Math.min(h,above);
        else if(l.kind==='deck'&&y-h<6&&(!deck||h>deck.h))deck={source:l.source,h};
      }
    }
    const underCanal=!underground&&Math.abs(x)<7500&&Math.abs(plan.map.canal(x)-z)<93&&y<plan.map.waterLevel-2;
    const low=!deck&&y-layer.floor<7;
    const name=deck?(deck.source.avenue?'Red Road':deck.source.bridge?'Bridge':above<Infinity?'Lower deck':'Highway'):above<Infinity?'Underpass':underCanal?'Under canal':underground?'Undercity':layer.id==='canal'?'Canal City':'Surface';
    return {layer,underground,deck,above,low,underCanal:y<plan.map.waterLevel-2,name};
  }
  return {nearby,locate};
}

const colors={park:'#284d43',works:'#47434a',slabs:'#3c4b5a',old:'#51474a',market:'#50434c'};
function trace(g,p){
  g.moveTo(...p[0]);
  for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
}
function roads(g,lines,scale,color,min,outline=true){
  const groups=new Map();
  for(const l of lines){
    const w=Math.max(min/scale,l.w);
    if(!groups.has(w))groups.set(w,[]);
    groups.get(w).push(l.p);
  }
  for(const border of outline?[true,false]:[false]){
    g.strokeStyle=border?'#172630':color;
    for(const [w,paths] of groups){
      g.beginPath();
      for(const p of paths)trace(g,p);
      g.lineWidth=w+(border?2/scale:0);g.stroke();
    }
  }
}
function paint(g,index,plan,state,x,z,span,y){
  const size=g.canvas.width,scale=size/span,r=span/2;
  const {underground,deck,low,underCanal}=state;
  g.setTransform(scale,0,0,scale,size/2-x*scale,size/2-z*scale);
  g.lineCap=g.lineJoin='round';
  g.fillStyle=underground?'#14202e':'#253541';g.fillRect(x-r,z-r,span,span);
  const paths=[],local=[],main=[],high=[],over=[],lower=[],rails=[],water=[],wall=[],canal=[];
  for(const l of index.nearby(x,z,r)){
    // Keep the canal floor visible beyond underground exits.
    if(!!l.cave!==underground && !(underground&&!l.cave&&l.p[0][1]>=3000))continue;
    if(l.kind==='block'){
      if(span>5500&&l.use!=='park')continue;
      g.fillStyle=colors[l.use]|| (l.cave?'#334055':'#384853');
      g.beginPath();trace(g,l.p);g.fill();
    }else if(l.kind==='water'){
      if(l.w)water.push(l);
      else {g.fillStyle='#14597b';g.beginPath();trace(g,l.p);g.fill()}
    }else if(l.kind==='wall')wall.push(l);
    else if(l.kind==='canal')canal.push(l);
    else if(l.kind==='rail')rails.push(l);
    else if(l.h){
      const h=l.h[l.h.length>>1];
      if(deck?.source===l.source)high.push(l);
      else if((low||deck||state.above<Infinity)&&h>y+.5)over.push(l);
      else if(deck&&h<deck.h-3)lower.push(l);
      else high.push(l);
    }else if(l.path||l.w<5.5){if(span<1900)paths.push(l)}
    else if(l.w<14){if(span<5000)local.push(l)}
    else main.push(l);
  }
  roads(g,wall,scale,'#948677',2,false);
  roads(g,water,scale,'#14597b',2,false);
  if(underCanal)roads(g,canal,scale,'#22455a',2,false);
  if(underground){
    for(const [a,b,h] of plan.outer.caveMap.pillars){
      g.fillStyle='#101d29';g.beginPath();g.arc(a,b,h*.62,0,Math.PI*2);g.fill();
    }
    for(const [a,b,h] of CAVE.wells){
      g.strokeStyle='#55958f';g.lineWidth=2/scale;g.beginPath();g.arc(a,b,h*.62,0,Math.PI*2);g.stroke();
    }
  }
  // Dashed structures behind the active network leave the lower route legible.
  g.setLineDash([7/scale,5/scale]);g.lineCap='butt';
  g.globalAlpha=.55;roads(g,over,scale,'#ffca78',3,false);
  g.globalAlpha=1;g.setLineDash([]);g.lineCap='round';
  roads(g,paths,scale,'#627682',1.25,false);
  roads(g,local,scale,deck?'#687986':'#a0b0bb',2.1);
  roads(g,main,scale,deck?'#89969d':'#f2e9d6',3.5);
  if(!underCanal)roads(g,canal,scale,'#186787',3);
  roads(g,lower,scale,'#88775d',3);
  g.setLineDash([7/scale,5/scale]);
  roads(g,rails,scale,'#bf9392',2,false);
  g.setLineDash([]);
  roads(g,high.filter(l=>l.source.avenue&&l.source!==deck?.source),scale,'#df897a',4);
  roads(g,high.filter(l=>!l.source.avenue&&l.source!==deck?.source),scale,'#f6b75c',4);
  if(deck)roads(g,high.filter(l=>l.source===deck.source),scale,'#50dcff',5);
  g.resetTransform();
}

// The map scrolls over an overscanned local raster. Only the marker, labels
// and scale need drawing at display rate while the camera moves.
export function minimap(canvas,plan,cam,jump,places){
  const index=mapIndex(plan),g=canvas.getContext('2d');
  const cache=document.createElement('canvas');cache.width=cache.height=680;
  const ctx=cache.getContext('2d');
  let x=cam.x,z=cam.z,span=900,target=span,follow=true,drag,stamp,anchor,last=0;
  const uv=e=>{
    const b=canvas.getBoundingClientRect();
    return [(e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5];
  };
  function center(){follow=true;anchor=drag=null;x=cam.x;z=cam.z}
  canvas.style.touchAction='none';
  canvas.title='Scroll to zoom · Drag to browse · Click to travel · Target to follow · N for overview';
  canvas.onwheel=e=>{
    e.preventDefault();
    const [u,v]=uv(e);
    if(!follow)anchor={u,v,x:x+span*u,z:z+span*v};
    target=clamp(target*Math.exp(clamp(e.deltaY*(e.deltaMode?16:1)*.002,-1,1)),100,18000);
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    const [u,v]=uv(e);
    drag={id:e.pointerId,u,v,x,z};anchor=null;target=span;
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const [u,v]=uv(e);
    if(!drag.pan&&Math.hypot(u-drag.u,v-drag.v)<.018)return;
    drag.pan=true;follow=false;x=drag.x+(drag.u-u)*span;z=drag.z+(drag.v-v)*span;
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const {pan}=drag;drag=null;
    if(pan)return;
    const [u,v]=uv(e);
    if(u>.34&&v<-.34){
      if(span>14000){target=900;center()}
      else {follow=false;x=200;z=3800;target=16000}
      return;
    }
    if(u>.34&&v>.34){center();if(span>3000)target=900;return}
    const a=x+u*span,b=z+v*span;
    const here=index.locate(cam),there=index.locate({x:a,y:cam.y,z:b});
    // Follow the active deck through a click, never the road above it.
    const same=here.deck&&there.deck?.source===here.deck.source;
    jump(a,b,same?{y:there.deck.h+3,dist:0}:{});
    center();
  };
  function pill(a,b,w,h){
    g.fillStyle='rgba(10,23,33,.92)';g.beginPath();g.roundRect(a,b,w,h,12);g.fill();
  }
  function draw(t){
    const dt=clamp(t-last,0,90);last=t;
    span+= (target-span)*(1-Math.exp(-dt/85));
    if(Math.abs(target-span)<.2)span=target;
    if(follow){x=cam.x;z=cam.z}
    else if(anchor){x=anchor.x-anchor.u*span;z=anchor.z-anchor.v*span}
    const state=index.locate(cam),scale=424/span;
    const level=state.low||state.deck||state.above<Infinity?Math.round(cam.y/3):null;
    if(!stamp||stamp.over!==(state.above<Infinity)||stamp.cave!==state.underground||stamp.level!==level||
       stamp.source!==state.deck?.source||stamp.water!==state.underCanal||
       span/stamp.span<.74||span/stamp.span>1.24||
       Math.max(Math.abs(x-stamp.x),Math.abs(z-stamp.z))+span/2>stamp.span*.79){
      paint(ctx,index,plan,state,x,z,span*680/424,cam.y);
      stamp={x,z,span,over:state.above<Infinity,cave:state.underground,level,source:state.deck?.source,water:state.underCanal};
    }
    const factor=424/stamp.span,d=span*factor;
    g.drawImage(cache,340+(x-stamp.x)*factor-d/2,340+(z-stamp.z)*factor-d/2,d,d,0,0,424,424);
    const px=212+(cam.x-x)*scale,pz=212+(cam.z-z)*scale;
    g.textAlign='center';g.textBaseline='middle';g.font='600 20px Helvetica';
    const labels=[];
    for(const [name,a,b] of places){
      const u=212+(a-x)*scale,v=212+(b-z)*scale;
      if(u<40||u>384||v<74||v>350||Math.hypot(u-px,v-pz)<54)continue;
      const cave=/^(cave mouth|hanging bazaar|black harbour|lampenstadt|underworld|pillar slums)$/i.test(name);
      if(cave!==state.underground)continue;
      const label=name.replace(/^Canal city, /,''),h=g.measureText(label).width/2+5;
      if(u<h||u>424-h||labels.some(q=>Math.abs(q[0]-u)<h+q[2]&&Math.abs(q[1]-v)<42))continue;
      labels.push([u,v,h]);
      g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#162631';g.strokeText(label,u,v);
      g.fillStyle='#fff8e8';g.fillText(label,u,v);
      if(labels.length===4)break;
    }
    g.save();g.translate(px,pz);g.rotate(-cam.yaw*Math.PI/180);
    const beam=g.createRadialGradient(0,0,10,0,0,82);
    beam.addColorStop(0,'#58baffaa');beam.addColorStop(1,'#58baff00');
    g.fillStyle=beam;g.beginPath();g.moveTo(0,0);g.arc(0,0,82,-2.15,-.99);g.fill();
    g.beginPath();g.moveTo(0,-21);g.lineTo(15,14);g.lineTo(0,8);g.lineTo(-15,14);g.closePath();
    g.shadowColor='#081522';g.shadowBlur=7;g.fillStyle='#1485fb';g.fill();
    g.strokeStyle='white';g.lineWidth=4;g.lineJoin='round';g.stroke();g.restore();
    g.font='600 21px Helvetica';
    const title=state.underground&&state.name!=='Undercity'?'Undercity · '+state.name:state.name;
    const w=g.measureText(title).width+34;
    pill(12,12,w,44);g.fillStyle='#ecf6ff';g.fillText(title,12+w/2,35);
    pill(358,12,54,54);g.fillStyle='#fff';g.fillText('N',385,46);
    g.fillStyle='#ff7665';g.beginPath();g.moveTo(385,18);g.lineTo(394,32);g.lineTo(376,32);g.fill();
    pill(358,358,54,54);g.strokeStyle=follow?'#63c5ff':'#fff';g.lineWidth=3;
    g.beginPath();g.arc(385,385,12,0,7);g.stroke();
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(385+s*9,385);g.lineTo(385+s*18,385);g.moveTo(385,385+s*9);g.lineTo(385,385+s*18);g.stroke();
    }
    const unit=10**Math.floor(Math.log10(span/4)),m=unit*(span/4>=5*unit?5:span/4>=2*unit?2:1);
    const length=m*scale;
    pill(12,356,Math.max(96,length+24),56);g.fillStyle='#fff';g.font='500 19px Helvetica';
    const mid=12+Math.max(96,length+24)/2;
    g.fillText(m>=1000?m/1000+' km':m+' m',mid,375);
    g.strokeStyle='#fff';g.beginPath();g.moveTo(mid-length/2,388);g.lineTo(mid-length/2,396);g.lineTo(mid+length/2,396);g.lineTo(mid+length/2,388);g.stroke();
    return state;
  }
  return {draw,center};
}
