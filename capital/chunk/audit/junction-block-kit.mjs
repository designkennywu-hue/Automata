// T-049. Keep all accepted B6 buildings and yards. Replace the fixture's
// substitute context and the first 41 m of its main approach.
import {bays} from './junction-block-bays.mjs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {repo,work,early,json,base,plan,X,Z,A,B,O,T,C,S,world,local,utils} from './junction-block-base.mjs';
const {ShapeUtils,Vector2}=await import(join(repo,'node_modules/three/build/three.module.js'));
const {rect,area,intersect,minus,ext,apart,pairs,half}=utils;
const {abs,sin,cos,hypot,max,min,round,atan2,PI}=Math;
const xz=p=>[p[0],p[2]],point=([x,z],h)=>[x,h,z],plane=(u,v,h)=>point(world([u,v]),h);
const clamp=n=>min(1,max(0,n)),lerp=(a,b,t)=>a+(b-a)*t;
const orient=p=>area(p)<0?p.slice().reverse():p,cell=(u,U,v,V)=>rect(u,U,v,V).map(world);
const closed=p=>[...p,p[0]],sort=q=>[...new Set(q)].sort((a,b)=>a-b);
const tri=p=>p.length===3?[[0,1,2]]:ShapeUtils.triangulateShape(p.map(([x,z])=>new Vector2(x,z)),[]);
function profile(rows,x){
  const [[u,y],[v,h]]=pairs(rows).find(([a,b])=>a[0]<=x&&x<=b[0])??(x<rows[0][0]?[rows[0],rows[1]]:rows.slice(-2));
  return lerp(y,h,clamp((x-u)/(v-u)));
}
const road=u=>u<27.5?profile(plan.road,u):10+profile(base.profile,u);
const wing=u=>profile(plan.wing,u);
const oldGrade=x=>10.17-(x-O)*.42/24;
const colour=s=>s.match(/../g).map(x=>(parseInt(x,16)/255)**2);
const names=Object.fromEntries(Object.entries(base.palette).map(([k,v])=>[v,k]));
function tint(raw){return names[raw.slice(8,11).map(n=>round(Math.sqrt(n)*255).toString(16).padStart(2,'0')).join('')];}
function seatTrees(rows,shapes){
  const land=json(join(work,'land.json'));
  const sites=[];
  const add=q=>{
    const [a,b,c]=q;
    const X=b[0]-a[0],Z=b[2]-a[2],U=c[0]-a[0],V=c[2]-a[2],det=X*V-Z*U;
    if(abs(det)<1e-9)return;
    sites.push({a,b,c,X,Z,U,V,det,l:min(a[0],b[0],c[0]),r:max(a[0],b[0],c[0]),t:min(a[2],b[2],c[2]),e:max(a[2],b[2],c[2])});
  };
  for(const q of land)add(q);
  // Include the actual retained and replaced grade surfaces. A root can
  // bear on each tree bed or on the surrounding field.
  for(const raw of Object.values(shapes))for(let i=0;i<raw.length;i+=18){
    if(raw[i+4]<.9||raw[i+1]>10.48)continue;
    add([0,6,12].map(k=>raw.slice(i+k,i+k+3)));
  }
  const moved=[];
  for(const [i,row] of rows.entries()){
    const x=Math.fround(row[0]),z=Math.fround(row[2]);
    let h=-Infinity;
    for(const {a,b,c,X,Z,U,V,det,l,r,t,e} of sites){
      if(x<l||x>r||z<t||z>e)continue;
      const n=((x-a[0])*V-(z-a[2])*U)/det,k=((z-a[2])*X-(x-a[0])*Z)/det;
      if(n>=-1e-9&&k>=-1e-9&&k+n<=1+1e-9)h=max(h,a[1]+n*(b[1]-a[1])+k*(c[1]-a[1]));
    }
    assert(Number.isFinite(h),'Missing land at '+[x,z]);
    if(h<row[1]){
      moved.push({i,x,z,from:row[1],top:h,to:h-.02});
      row[1]=h-.02;
    }
  }
  return moved;
}
export function junction(){
  const revision=bays();
  const pads=base.boxes.filter(q=>['B1','B2','C1','C2'].includes(q.id)&&q.y<.01)
    .map(({u,U,v,V})=>cell(u,U,v,V));
  // Snap the survey's six-decimal drawing back to the exact existing bed corners.
  const fans=plan.mouths.map(({poly})=>poly.map((p,i)=>i===0||i===3?p:
    world(local(p).map(q=>round(q*10)/10))));

  const t=json(join(early,'src/chunk/edge-trial.json'));
  assert.equal(t.draws.length,6891,'Use the approved study-028oEt fixture');
  assert.equal(t.draws[3711].mesh,'edgestudy122');
  assert.equal(t.draws[4030].mesh,'box');
  const stats={retained:{},triangles:{},heights:{},joins:0,toes:0,internal:0,fragments:0,oldMask:0};
  const shapes={},groups=new Map(),perimeter=new Map();
  const colours={...base.palette,kerb:'948a78',fill:'ac9b81',walkway:'b5aba1',rim:'57565a',verge:'a3a58a',ramp:'ad9c86',paint:'ded9c5',bar:'f0d89e'};
  const batch=(k,r)=>{if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)};
  const append=(tag,name,a,b,c)=>{
    const [x,y,z]=b.map((v,i)=>v-a[i]),[r,h,s]=c.map((v,i)=>v-a[i]);
    const normal=[y*s-z*h,z*r-x*s,x*h-y*r],l=hypot(...normal);
    if(l<1e-7)return;
    const n=normal.map(t=>t/l);
    if(tag==='apron'||tag==='crossing'||tag==='wing'||tag==='fan'||tag==='street'||tag==='shoulder'){
      assert(n[1]>.9,tag+' winding');
      stats.heights[tag]=max(stats.heights[tag]||0,100*hypot(n[0],n[2])/n[1]);
    }
    if(!colours[name])throw Error('missing '+name);
    const key='jb_'+name;
    (shapes[key]??=[]).push(...a,...n,...b,...n,...c,...n);
    stats.triangles[tag]=(stats.triangles[tag]||0)+1;
  };
  // Every surface registers its oriented edge with an elevation. Split at
  // T-joints and close only exposed lengths, never a continuous footway.
  function edge(a,b,tag){
    const [x,y,z]=a,[X1,h,Z1]=b,dx=X1-x,dz=Z1-z;
    if(hypot(dx,dz)<.00005)return;
    const axis=abs(dx)>=abs(dz),k=axis?dz/dx:dx/dz,c=axis?(z-Z)-k*(x-X):(x-X)-k*(z-Z);
    const key=[+axis,round(k*1e5),round(c*1e4)].join('/');
    let group=perimeter.get(key);
    if(!group)perimeter.set(key,group=[]);
    const u=axis?x:z,v=axis?X1:Z1;
    group.push({l:min(u,v),r:max(u,v),dir:Math.sign(v-u),tag,
      at:t=>a.map((value,i)=>lerp(value,b[i],(t-u)/(v-u)))});
  }
  // Preserve each sloping triangle in the open bays. Where masonry
  // bears on the plot, replace that part of the apron with the flat bed.
  function abutment(tag,name,t){
    const [a,b,c]=t,aa=xz(a),bb=xz(b),cc=xz(c),p=[aa,bb,cc],e=ext(p);
    const match=pads.filter(r=>!apart(e,ext(r))&&intersect(p,r).length);
    if(!match.length)return false;
    const h=(x,z)=>{
      const pt=[x,z];
      return (area([pt,bb,cc])*a[1]+area([aa,pt,cc])*b[1]+area([aa,bb,pt])*c[1])/area(p);
    };
    let remain=[p];
    for(const r of match){
      const q=intersect(p,r);
      if(q.length)cap('bearing','stone',q,10.38);
      remain=remain.flatMap(t=>minus(t,r));
    }
    for(const q of remain)cap(tag,name,q,h,true,false);
    return true;
  }
  function cap(tag,name,poly,h,record=true,split=true){
    let p=poly.filter((a,i)=>hypot(a[0]-poly.at(i-1)[0],a[1]-poly.at(i-1)[1])>.0000001);
    if(p.length<3||abs(area(p))<1e-8)return;
    p=orient(p);
    const q=p.map(e=>point(e,typeof h==='number'?h:h(...e)));
    const indices=tri(p);
    if(tag==='apron'&&split&&p.some(a=>local(a)[0]<44)){
      for(const ix of indices){
        const t=ix.map(i=>q[i]);
        if(abutment(tag,name,t))continue;
        const up=area(t.map(xz))>0?[t[0],t[2],t[1]]:t;
        append(tag,name,...up);
        for(const [a,b] of pairs(closed(up.slice().reverse())))edge(a,b,tag);
      }
      return;
    }
    let covered=0;
    for(const [i,j,k] of indices){
      covered+=abs(area([p[i],p[j],p[k]]));
      if(area([p[i],p[j],p[k]])>0)append(tag,name,q[i],q[k],q[j]);
      else append(tag,name,q[i],q[j],q[k]);
    }
    assert(abs(covered-abs(area(p)))<.00001,'Surface gap '+tag);
    if(record)for(const [a,b] of pairs(closed(q)))edge(a,b,tag);
  }
  const flat=(tag,name,u,U,v,V,h,flag)=>cap(tag,name,cell(u,U,v,V),typeof h==='number'?h:(x,z)=>h(...local([x,z])),flag);
  const clipU=(p,a,b)=>half(half(p,world([a,0]),[C,S]),world([b,0]),[-C,-S]);
  const patch=(tag,name,p,knots,h)=>{
    for(const [a,b] of pairs(knots))cap(tag,name,clipU(p,a,b),(x,z)=>h(...local([x,z])));
  };
  function closeEdges(){
    for(const list of perimeter.values()){
      const cuts=sort(list.flatMap(t=>[t.l,t.r]));
      for(const [u,v] of pairs(cuts)){
        if(v-u<.00002)continue;
        const p=(u+v)/2;
        const adjacent=list.filter(t=>t.l<p&&t.r>p).sort((a,b)=>b.at(p)[1]-a.at(p)[1]);
        if(!adjacent.length)continue;
        const [top,next]=adjacent;
        const a=top.at(top.dir>0?u:v),b=top.at(top.dir>0?v:u);
        if(next){
          if(top.at(p)[1]-next.at(p)[1]<.00005){stats.internal++;continue}
          stats.joins++;
        }else{
          // The City walk backs onto the ramp at x=O. The original rim deck
          // and the kerb ends meet the opening at x=B and z=Z±18.
          const [x,,z]=top.at(p);
          if(abs(x-O)<.0001||abs(x-B)<.0001||abs(abs(z-Z)-18)<.0001&&x<=O+.001)continue;
          stats.toes++;
        }
        const foot=(p,t)=>point(xz(p),next?min(next.at(t)[1],p[1]):9.25);
        const lo=foot(a,top.dir>0?u:v),hi=foot(b,top.dir>0?v:u),name=next?'kerb':'fill';
        append('retaining',name,lo,a,b);append('retaining',name,lo,b,hi);
      }
    }
  }
  // The B6 private page includes a second city, rail, base and park.
  // Read only the measured edge side of the index, retaining native
  // geometry, tints and instance transforms for its buildings and trees.
  for(const [i,d] of t.draws.entries()){
    const r=t.data.slice(d.first*12,d.first*12+12),key=d.mesh;
    if(!key.startsWith('edgestudy')){
      if(i<4030)continue;
      if(key==='box'&&!revision.keep(r))continue;
      // B6 was an isolated model with a single plain material. Restore
      // City's native crown and trunk type on actual trees only. The
      // private study is inserted after trees()/markLiving() have run.
      if(key==='leaf'){
        assert.equal(r[7],8208);
        r[7]=15|16|8388608; // MAT.leaf | SMOOTH | BREEZE, checked against City below.
      }
      batch(key,r);
      stats.retained[key]=(stats.retained[key]||0)+1;
      continue;
    }
    const k=+key.slice(9);
    if(k<143||k>=248&&k<260||k>=294&&k<300||k>=416&&k<420)continue;
    const rgb=tint(r),raw=t.shapes[key];
    // The original paving extends through the van turn. The turn
    // provides its own full surface, so join those two edges at u=268.
    if(k>=243&&k<=247)continue;
    if(k>=143&&k<=242&&raw[4]<.2)continue;
    // Remake the fig forecourt beside the extended ramp. The south
    // edge of the fan cuts into the adjacent paving by a shallow wedge.
    if(k===338||k===339||k===337)continue;
    const retainedTop=k>=143&&k<=242||k>=312&&k<=440||k>=489&&k<=505;
    for(let j=0;j<raw.length;j+=18){
      const q=[0,6,12].map(n=>raw.slice(j+n,j+n+3));
      if(retainedTop){
        if(raw[j+4]<.2)continue;
        if((k>=143&&k<=242)&&abutment('external',rgb,q))continue;
        const [a,b,c]=q;
        append('external',rgb,a,b,c);
        for(const [v,w] of pairs(closed(q.slice().reverse())))edge(v,w,'external');
      }else append(k>=441&&k<=488?'workshop':'landscape',rgb,...q);
    }
  }
  stats.bays=revision.add(batch,colour);
  assert.equal(stats.retained.leaf,base.trees.length);
  for(const sign of [-1,1])flat('yard','walk',260,268,sign<0?-6:3,sign<0?-3:6,u=>road(u)+lerp(.13,.009,(u-260)/8));
  flat('yard','road',260,268,-3,3,u=>road(u)+.009*(u-260)/8);
  // Four fully subdivided tables. The markings share the paving plane.
  for(const {z,width,ramps:[a,l,h,b]} of plan.mouths){
    for(const [low,high,rise] of [[a,l,true],[h,b,false]])
      cap('crossing','rim',rect(A,B,low,high),(x,t)=>10.02+.15*(rise?(t-low)/(high-low):(high-t)/(high-low)),false);
    for(const [lo,hi] of [[l,z-width/2],[z+width/2,h]])cap('crossing','rim',rect(A,B,lo,hi),10.17,false);
    const cuts=[A,B];
    for(let x=A+.56;x<B-.6;x+=1.28)cuts.push(x,x+.52);
    for(const [i,[x,X1]] of pairs(sort(cuts)).entries())
      cap('crossing',i%2?'paint':'rim',rect(x,X1,z-width/2,z+width/2),10.17,false);
  }
  // Open the outside kerb at the exact tangent points. The horizontal
  // edges are split at all slope changes, including the return curves.
  const [n,s]=plan.fillets.map(t=>t.curve);
  const bulb=[...n,world([19,-3]),world([19,3]),...s.slice().reverse()];
  patch('street','road',bulb,[10,14,16.3,19],road);
  const stop=[19,19.32,22.18,22.5,23.17,23.51,27.5,29,31.515451,38,41];
  const zebra=[-3,3];for(let v=-2.75;v<2.58;v+=.85)zebra.push(v,v+.42);
  for(const [u,U] of pairs(stop)){
    const slices=u===19.32?sort(zebra):u===23.17?[-3,-2.78,-.17,3]:[-3,3];
    for(const [i,[v,V]] of pairs(slices).entries())
      flat('street',i%2?'paint':u>=19&&U<=22.5?'ramp':'road',u,U,v,V,road);
  }
  flat('stripe','stripe',28,30,-.07,.07,u=>road(u)+.008,false);
  const regions=[];
  for(const {curve,sign:t} of plan.fillets){
    const side=[[B,Z+t*18],...curve,world([19,t*3]),world([19,t*12]),[O,Z+t*18]];
    patch('wing','walkway',side,[10,14,16.3,19],wing);
    const apron=(u,v)=>{
      const l=wing(u),a=clamp((u-19)/10),b=6-.85*a,d=9-a;
      const fraction=clamp((abs(v)-b)/(d-b));
      return lerp(l,10.38,lerp(fraction,clamp((abs(v)-6)/4),clamp((u-38)/3)));
    };
    const bounds=u=>u>=38?[3,5.15,6,8,10]:[3,6-.85*clamp((u-19)/10),9-clamp((u-19)/10),10];
    for(const [u,U] of pairs(sort([...stop,38.75,39.5,40.25]))){
      const before=bounds(u),after=u<38&&U===38?[3,5.15,8,10]:bounds(U);
      for(let j=0;j<before.length-1;j++){
        const p=[[u,before[j]],[U,after[j]],[U,after[j+1]],[u,before[j+1]]].map(([x,z])=>world([x,t*z]));
        cap('apron',j===0?'walk':'stone',p,(x,z)=>apron(...local([x,z])));
      }
    }
  }
  // Flat beds under the eleven sets of footings are the approved B6
  // paving. This corner and the x=O approach fans replace the old slope.
  const north=world([19,-12]),south=world([19,12]);
  regions.push([[O,Z-18],north,south,[O,Z+18]],cell(19,41,-10,10));
  for(const p of base.lanes)regions.push(cell(p.u,p.U,p.v,p.V));
  for(const p of fans){
    cap('fan','stone',p,x=>abs(x-O)<.00001?10.17:10.38);
    regions.push(p);
  }
  const bakery=fans.at(-1);
  for(const [a,b,c] of [[148,148.8,'walk'],[148.8,152,'stone'],[152,171,'walk']])
    for(const q of minus(cell(22,35,a,b),bakery))cap('apron',c,q,10.38);
  const p1=fans[0];
  for(const [v,i,j] of [[-224,0,1],[-160,3,2]]){
    const a=world([18,v]),p=[[O,a[1]],a,p1[j],p1[i]];
    regions.push(p);
    cap('shoulder','ramp',p,x=>abs(x-O)<.001?10.17:10.38);
  }
  // Remove every occupied footprint from the 24 m strip. Keep the old
  // slope only in the open stretches outside pads, paths and the turn.
  const strip=rect(O,T,7300,7760);
  let pieces=[strip];
  for(const r of regions){
    const q=orient(r),e=ext(q);
    pieces=pieces.flatMap(p=>apart(ext(p),e)?[p]:minus(p,q));
  }
  for(const p of pieces)cap('verge','verge',p,x=>oldGrade(x),false);
  stats.fragments=pieces.length;stats.oldMask=area(strip)-pieces.reduce((s,p)=>s+abs(area(p)),0);
  closeEdges();
  stats.roots=seatTrees(groups.get('leaf'),shapes);
  for(const [key,arr] of Object.entries(shapes)){
    const name=key.slice(3);
    batch(key,[0,0,0,0,1,1,1,8208,...colour(colours[name]),.4]);
  }
  const data=[],draws=[];
  for(const [mesh,rows] of groups){
    const first=data.length/12;
    for(const r of rows)data.push(...r);
    const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
    const fit=(x,y,z)=>[x,y,z].forEach((a,j)=>{low[j]=min(low[j],a);high[j]=max(high[j],a)});
    if(shapes[mesh]){
      const q=shapes[mesh];for(let i=0;i<q.length;i+=6)fit(q[i],q[i+1],q[i+2]);
    }else for(const [x,y,z,a,w,h,d] of rows){
      const r=hypot(w,d)/2;fit(x-r,y,z-r);fit(x+r,y+h,z+r);
    }
    const [x,y,z]=low.map((a,j)=>(a+high[j])*.5),r=hypot(...low.map((a,j)=>high[j]-a))*.5+1;
    draws.push({mesh,first,count:rows.length,x,y,z,r});
  }
  assert(data.every(Number.isFinite));
  for(const [k,n] of Object.entries(stats.heights))assert(n<=5.00001,k+' steeper than 5% at '+n);
  const views={};
  for(const k of ['junction','streetAir','terrace','railRoad','trainWest','workbench','yard'])views[k]=t.views[k];
  const eye=(key,start,end,fov=64)=>{
    const [x,z]=world(start),[a,b]=world(end);
    views[key]={x,y:start[2],z,dist:0,yaw:atan2(x-a,z-b)*180/PI,pitch:atan2(start[2]-end[2],hypot(a-x,b-z))*180/PI,fov};
  };
  eye('junctionStart',[2,0,11.67],[62,0,11.67],67);
  eye('junctionTurn',[10,19,12.05],[23,-5,13.14],70);
  eye('bakeryCourt',[11,151,11.77],[28,154,11.92],65);
  eye('costumeGate',[4,-191,12.01],[27,-195,12.8],65);
  eye('meadowCross',[6,-73,11.8],[33,-70,12.24],64);
  eye('vergePlot',[13,-154,11.77],[22,-171,12.52],66);
  eye('hireCourt',[14.6,-200.5,11.99],[29,-191,13.4],72);
  eye('pickup',[14,-166,11.97],[21,-175,12.63],70);
  eye('figStall',[20,146,11.9],[31,156,12.6],66);
  return {data,draws,shapes,views,stats};
}
