// From capital/ run node chunk/audit/city-atlas.mjs
// Current City only. Reads the completed world, including the post-generation
// replacement of some plots. The SVG uses game metres, x right and z down.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import {area,cut,holds,middle,edges} from '../../src/fabric.js';
import {load} from './load.mjs';

const {world:w,VERT,INDEX,MESH}=await load('city',8);
const {T,H,log,cityParks,places,data:D}=w,{P,V,E}=T;
const {abs,min,max,sin,cos,hypot}=Math;
const hub=V[T.hub],grade=hub.y;
const byPoint=([x,z])=>P.find(c=>holds(c.p,x,z));
const n=(x,digits=2)=>+x.toFixed(digits);
const sum=a=>a.reduce((x,y)=>x+y,0);
const dist=([x,z])=>hypot(x-hub.x,z-hub.z);
function stats(values){
  if(!values.length)return {count:0};
  const v=values.toSorted((x,y)=>x-y);
  assert(v.every(Number.isFinite));
  const q=p=>{
    const s=(v.length-1)*p,i=Math.floor(s);
    return n(v[i]+(v[Math.ceil(s)]-v[i])*(s-i));
  };
  return {count:v.length,min:q(0),p10:q(.1),median:q(.5),p90:q(.9),max:q(1),mean:n(sum(v)/v.length)};
}
// Smallest enclosing rectangle of a convex polygon, long side first.
// A bounding rectangle is a span measurement only. Areas use the polygons.
function extent(p){
  let best;
  for(const e of edges(p)){
    const project=([a,b])=>{
      const vals=p.map(([x,z])=>a*x+b*z);
      return max(...vals)-min(...vals);
    };
    const x=project(e.t),z=project(e.in);
    if(!best||x*z<best[0]*best[1])best=[max(x,z),min(x,z)];
  }
  return best;
}
const spans=polys=>{
  const sizes=polys.map(extent);
  return {longM:stats(sizes.map(r=>r[0])),shortM:stats(sizes.map(r=>r[1])),areaM2:stats(polys.map(area))};
};
const rectangle=(x,z,a,b,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
  [x+(cos(a)*b*i+sin(a)*d*j)/2,z+(-sin(a)*b*i+cos(a)*d*j)/2]);
const parks=new Set(cityParks.map(c=>c.k));
const packed=P.filter(c=>!parks.has(c.k));
const collectors=packed.filter(c=>c.collector).map(c=>{
  const {x,z,nx,nz,width}=c.collector;
  let poly=c.lot;
  for(const d of [-width/2,width/2]){
    const s=d<0?1:-1;
    poly=cut(poly,x+d*nx,z+d*nz,s*nx,s*nz);
  }
  return {k:c.k,width,poly};
});

// districts.js keeps schools, courts and market halls OUT of c.blocks.
// Recover those convex parcels from their joined grass and pad triangles
// at grade + 0.20. Otherwise the missing land reads as internal streets.
function specialParcels(mesh){
  const {first,count}=MESH[mesh],group=new Map();
  for(let i=first;i<first+count;i+=3){
    const vv=[i,i+1,i+2].map(k=>6*INDEX[k]);
    if(!vv.every(k=>abs(VERT[k+1]-grade-.2)<.0001))continue;
    // The drape clips each tile independently. Snap microscopic arithmetic
    // differences before testing shared vertices and near-collinear hulls.
    const p=vv.map(k=>[n(VERT[k],5),n(VERT[k+2],5)]);
    if(!byPoint(middle(p))?.features)continue;
    const keys=p.map(v=>v.join(','));
    const groups=[...new Set(keys.map(k=>group.get(k)).filter(Boolean))];
    const a=groups.shift()??{pts:new Map(),m2:0};
    for(const b of groups){
      for(const [key,q] of b.pts){a.pts.set(key,q);group.set(key,a);}
      a.m2+=b.m2;
    }
    for(const [j,key] of keys.entries()){a.pts.set(key,p[j]);group.set(key,a);}
    a.m2+=abs(area(p));
  }
  const parcels=[];
  for(const {pts,m2} of new Set(group.values())){
    const v=[...pts.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const half=points=>{
      const side=[];
      for(const p of points){
        while(side.length>1&&area([side.at(-2),side.at(-1),p])<=0)side.pop();
        side.push(p);
      }
      return side.slice(0,-1);
    };
    const poly=[...half(v),...half(v.toReversed())];
    assert(abs(area(poly)-m2)<.1,'Non-convex or disconnected special parcel');
    const k=byPoint(middle(poly)).k;
    const school=places.some(([name,x,z])=>name.startsWith('School grounds')&&holds(poly,x,z));
    parcels.push({poly,k,kind:mesh==='pad'?'market':school?'school':'court'});
  }
  return parcels;
}
const specials=[...specialParcels('grass'),...specialParcels('pad')];
for(const c of packed.filter(c=>c.features)){
  const {school,courts,halls}=c.features;
  const count=kind=>specials.filter(p=>p.k===c.k&&p.kind===kind).length;
  assert.deepEqual([count('school'),count('court'),count('market')],[+school,courts,halls],'Special parcels in '+c.k);
}

// Each height belongs to a recorded footprint. Use the highest structural
// box whose centre lies in that footprint. Test centres in the rotated frame.
// Split wings contribute their maximum, missing shells stay unclassified.
const plots=log.plots.map(([x,z,a,b,d])=>({
  x,z,a,b,d,k:byPoint([x,z]).k,poly:rectangle(x,z,a,b,d),radius:dist([x,z]),height:null
}));
const grid=new Map(),bin=v=>Math.floor(v/40);
for(const p of plots){
  const r=hypot(p.b,p.d)/2;
  for(let i=bin(p.x-r);i<=bin(p.x+r);i++)for(let j=bin(p.z-r);j<=bin(p.z+r);j++){
    const key=i+','+j;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push(p);
  }
}
let structuralBoxes=0,matchedBoxes=0;
for(const d of w.draws){
  if(d.mesh!=='box'||d.tenant||d.mover)continue;
  for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
    const x=D[i],y=D[i+1],z=D[i+2],b=D[i+4],h=D[i+5],depth=D[i+6];
    if(y<grade-.5||h<2.65||min(b,depth)<3.5||max(b,depth)>160||max(b,depth)>min(b,depth)*9)continue;
    structuralBoxes++;
    const p=grid.get(bin(x)+','+bin(z))?.find(p=>holds(p.poly,x,z));
    if(!p)continue;
    matchedBoxes++;
    p.height=max(p.height??0,y+h-grade);
  }
}
const heights=ps=>stats(ps.filter(p=>p.height!==null).map(p=>p.height));
const rings=[0,250,500,750,1000].map((fromM,i,bands)=>{
  const toM=bands[i+1]??null;
  const band=plots.filter(p=>p.radius>=fromM&&p.radius<(toM??Infinity));
  return {fromM,toM,plots:band.length,heightM:heights(band)};
});

// Trace each street through degree-two bends up to the next real junction.
// Width is recovered perpendicular to the matching cell edge, not inferred
// from a screen stroke or a road's name. Perimeter widths mirror one side.
const roads=[...E.values()].map(e=>{
  const c=P[e.cells[0]],a=V[e.a],b=V[e.b],dx=(b.x-a.x)/e.l,dz=(b.z-a.z)/e.l;
  const i=c.ids.indexOf(e.a),width=([x,z])=>n(2*abs((x-a.x)*dz-(z-a.z)*dx));
  return {...e,carriage:width(c.kerb[i]),row:width(c.lot[i]),points:[[a.x,a.z],[b.x,b.z]]};
});
const junctions=T.used.filter(i=>T.at[i].length>=3),runs=[],seen=new Set();
for(const start of junctions)for(const first of T.at[start]){
  if(seen.has(first))continue;
  let length=0,i=start,e=first;
  do{
    assert(!seen.has(e));
    seen.add(e);length+=e.l;i=e.a===i?e.b:e.a;
    e=T.at[i].find(k=>k!==e);
  }while(T.at[i].length===2);
  runs.push(length);
}
assert.equal(seen.size,E.size);
const summary=kind=>{
  const es=roads.filter(r=>r.kind===kind);
  return {edges:es.length,lengthM:n(sum(es.map(r=>r.l))),carriageM:[...new Set(es.map(r=>r.carriage))],
    fullRowM:[...new Set(es.map(r=>r.row))],edgeLengthM:stats(es.map(r=>r.l))};
};
const blocks=packed.flatMap(c=>c.blocks);
const gross=sum(P.map(c=>area(c.p)));
const gardens=log.gardenLots.map(([x,z,b,d,a])=>rectangle(x,z,a,b,d));
for(const c of cityParks){
  const occupied=plots.filter(p=>p.k===c.k);
  for(const [i,p] of occupied.entries()){
    assert(p.poly.every(q=>holds(c.lot,...q)),'Park plot outside lot');
    for(const r of occupied.slice(i+1)){
      let shared=p.poly;
      for(const e of edges(r.poly))shared=cut(shared,...e.a,...e.in);
      assert(abs(area(shared))<.01,'Park plot double count');
    }
  }
}
function land(c){
  const total=area(c.p),lot=area(c.lot),kerb=area(c.walk),park=parks.has(c.k);
  const subdivided=sum((c.blocks??[]).map(area))+sum(specials.filter(p=>p.k===c.k).map(p=>area(p.poly)));
  const towers=park?sum(plots.filter(p=>p.k===c.k).map(p=>area(p.poly))):0;
  const collector=collectors.find(k=>k.k===c.k);
  return {total,arterialAndLane:total-kerb,sidewalk:kerb-lot,primaryRow:total-lot,
    localGaps:park?0:lot-subdivided,collector:collector?area(collector.poly):0,
    allRow:total-lot+(park?0:lot-subdivided),parkLot:park?lot:0,parkLessPlots:park?lot-towers:0,
    buildingParcels:subdivided};
}
const areas=P.map(land);
for(const a of areas){
  assert(a.localGaps>=a.collector-.1 && a.parkLessPlots>=0);
  assert(abs(a.total-a.allRow-a.parkLot-a.buildingParcels)<.01);
}
const shares=o=>Object.fromEntries(Object.entries(o).map(([key,m2])=>[key,{m2:n(m2),pct:n(100*m2/o.total)}]));
const combined=shares(Object.fromEntries(Object.keys(areas[0]).map(key=>[key,sum(areas.map(a=>a[key]))])));
const station=places.find(([name])=>name==='Station'),thread=places.find(([name])=>name.startsWith('Thread Lane'));
assert.equal(byPoint(thread.slice(1,3)).k,13);
const metrics={
  biome:'city',seed:8,units:'metres, world x right and z down',hub:{id:T.hub,x:n(hub.x),z:n(hub.z)},
  bounds:{x0:w.map.x0,z0:w.map.z0,size:w.map.size},parkCells:[...parks],land:combined,
  sharedGardens:{count:gardens.length,m2:n(sum(gardens.map(area)))},
  uses:{retailEntrances:w.retail.length,schools:specials.filter(p=>p.kind==='school').length,
    markets:specials.filter(p=>p.kind==='market').length,courts:specials.filter(p=>p.kind==='court').length},
  sites:[station,thread].map(([name,x,z])=>({name,x:n(x),z:n(z),cell:byPoint([x,z]).k})),
  streets:{main:summary('main'),lane:summary('lane'),collectorWidthsM:collectors.map(c=>c.width).sort((a,b)=>a-b),
    nodes:T.used.length,junctions:junctions.length,junctionSpacingM:stats(runs),rimEdges:roads.filter(r=>r.cells.length===1).length},
  transport:H.lines.map(l=>({name:l.name,kind:l.kind,fullLengthM:n(l.len),widthM:n(2*l.half)})),
  cells:spans(P.map(c=>c.p)),lots:spans(P.map(c=>c.lot)),ordinaryBlocks:spans(blocks),
  specialParcels:spans(specials.map(p=>p.poly)),plotWidthM:stats(plots.map(p=>p.b)),plotDepthM:stats(plots.map(p=>p.d)),
  heightM:heights(plots),structuralBoxes,matchedBoxes,rings,
  byCell:P.map(c=>{
    const ps=plots.filter(p=>p.k===c.k);
    return {id:c.k,centre:c.m.map(v=>n(v)),use:c.use,district:c.district,features:c.features,spanM:extent(c.p).map(v=>n(v)),
      lotSpanM:extent(c.lot).map(v=>n(v)),land:shares(areas[c.k]),blocks:spans(c.blocks??[]),collectorM:c.collector?.width,
      plotWidthM:stats(ps.map(p=>p.b)),plotDepthM:stats(ps.map(p=>p.d)),heightM:heights(ps),leases:w.retail.filter(r=>holds(c.p,r.x,r.z)).length};
  }),
  notes:[
    'Each percentage uses total in the same object. City total sums cells to street centrelines, including half perimeter streets. Elevated lines overlap and are not added.',
    'Primary right of way equals main and lane carriage to rounded kerbs plus walks. Local gaps use lot minus ordinary and recovered special parcels. This includes collectors, access and slivers, an upper estimate of additional streets. Collector is a subset.',
    'Gross park lots include gardens with towers. Park less plots subtracts registered building reservations. Paths, water, rail, pavilions and fixtures remain. Courts, school yards and small shared gardens are excluded.',
    'Spans use minimum-area enclosing rectangles. Junction runs join degree-three or higher nodes through bends, excluding private lanes and ramp merges. Street widths mirror the measured half-section.',
    'Plots follow logged rotations and extents. Height estimates take highest qualifying non-tenant box top above flat grade with its centre in a footprint. Boxes at least 3.5 m each side and 2.65 m high. Sculpted roofs, spires, replacement interiors and unregistered volumes may be missed.',
    'Height bands use distance from graph hub. Band lower bounds included. Cell 25 is distinct from vertex 25.'
  ]
};
const save=(ext,s)=>writeFileSync(new URL('../../research/city-current.'+ext,import.meta.url),s);

// The overview and both detail panels reuse the same vector geometry.
// Detail omits elevated corridors to expose the plot pattern below them.
const {x0,z0,size}=w.map;
const ink='#15344a',muted='#536477',paper='#fbfaf5',frame='#bdc8c9',teal='#00645b',accent='#a1372d';
const fill={main:'#dcaa68',lane:'#ead5b2',collector:'#e6bc72',local:'#efdfb2',market:'#edab7a',
  homes:'#faf1d5',slabs:'#fbfaf5',school:'#c7d6a5',court:'#cedec9',park:'#a8ce99',water:'#7ebfc5'};
const levels=['#b3c1c9','#7d9dad','#48738b','#285170','#122f4d','#ea6f85'];
const rank=h=>h===null?5:h<10?0:h<20?1:h<40?2:h<80?3:4;
const scaled=(x,z)=>[n(40+.7*(x-x0)),n(155+.7*(z-z0))];
const el=[];
const put=s=>el.push(s);
const fmt=v=>n(v,1);
const path=p=>'M'+p.map(([x,z])=>fmt(x)+' '+fmt(z)).join('L');
const shapes=(ps,f,s='none',width=0)=>{if(ps.length)put('<path fill="'+f+'" stroke="'+s+'" stroke-width="'+width+'" d="'+ps.map(p=>path(p)+'Z').join('')+'"/>');};
const line=(p,col,wd,extra='')=>put('<path d="'+path(p)+'" fill="none" stroke="'+col+'" stroke-width="'+wd+'" '+extra+'/>');
const box=(x,z,width,height,color,extra='')=>put('<rect x="'+x+'" y="'+z+'" width="'+width+'" height="'+height+'" fill="'+color+'" '+extra+'/>');
const dot=(x,z,r,color,extra='')=>put('<circle cx="'+fmt(x)+'" cy="'+fmt(z)+'" r="'+r+'" fill="'+color+'" '+extra+'/>');
const text=(x,z,words,pt=21,color=ink,bold=400,align='start',extra='')=>put('<text x="'+x+'" y="'+z+'" font-size="'+pt+'" fill="'+color+'" font-weight="'+bold+'" text-anchor="'+align+'" '+extra+'>'+words+'</text>');
const title=(x,z,words)=>text(x,z,words,18,teal,700,'start','letter-spacing="2.4"');
const bar=(x,z,w,units)=>{
  line([[x,z],[x+w,z]],ink,4);
  for(const u of [0,.5,1])line([[x+u*w,z-6],[x+u*w,z+6]],ink,2);
  text(x+w/2,z-15,units,18,ink,700,'middle');
};
const halo='paint-order="stroke" stroke="'+paper+'" stroke-width="5" stroke-linejoin="round"';
const id=([x,z],words,bg=ink)=>{
  dot(x,z,14,bg,'stroke="'+paper+'" stroke-width="1.7"');
  text(x,z+5,words,15,'#fff',700,'middle');
};
const mark=([,x,z],label,dx,dz,col)=>{
  const [a,b]=scaled(x,z);
  line([[a,b],[a+dx,b+dz]],paper,5);
  line([[a,b],[a+dx,b+dz]],col,2);
  dot(a,b,7,col,'stroke="white" stroke-width="2"');
  text(a+dx+(dx>0?5:-5),b+dz+5,label,18,col,700,dx>0?'start':'end',halo);
};
const outlines=p=>p.map(q=>q.poly);
put('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2200" height="1820" viewBox="0 0 2200 1820" role="img" aria-labelledby="t d" font-family="Helvetica,Arial,sans-serif" stroke-linejoin="round" stroke-linecap="round">');
put('<title id="t">City, seed 8. Current street and plot atlas.</title><desc id="d">Measured plan of the existing 34 cells. Heights fade out from the main junction. Two same-scale details compare the outer campus with Thread Lane. The right panel gives dimensions and gross area shares.</desc>');
put('<defs><g id="base">');
// Outer road segments show full widths. The measured boundary still stops
// at centrelines. Draw the kerb polygon on top to recover rounded turns.
shapes(P.map(c=>c.p),fill.lane);
for(const kind of ['lane','main'])for(const r of roads.filter(r=>r.kind===kind)){
  line(r.points,fill[kind],r.carriage);
}
shapes(P.map(c=>c.walk),'#f9f4e8','#b9a88c',.8);
shapes(packed.map(c=>c.lot),fill.local);
for(const c of packed)shapes(c.blocks,fill[c.use],'#928668',.58);
for(const p of specials)shapes([p.poly],fill[p.kind],'#9b805c',.8);
shapes(outlines(collectors),fill.collector);
shapes(cityParks.map(c=>c.lot),fill.park,'#719176',.7);
for(const park of w.map.gardens){
  for(const p of park.paths)line(p.points,'#e0e8d5',p.width);
  shapes(park.water,fill.water);
  shapes(park.islands,fill.park);
  if(park.pier)line(park.pier,'#e0e8d5',3);
}
shapes(gardens,'#6b9f66');
for(const [j,col] of levels.entries()){
  shapes(outlines(plots.filter(p=>rank(p.height)===j)),col,'#f5f5ef',.65);
}
for(const {x,z} of w.retail)dot(x,z,1.55,'#9a4319');
for(const r of roads){
  line(r.points,r.cells.length===1?ink:'#aa8e6d',r.cells.length===1?2.3:.8,
    r.cells.length===1?'stroke-dasharray="10 5"':'stroke-dasharray="6 6"');
}
for(const i of junctions)dot(V[i].x,V[i].z,3.2,ink);
put('</g><g id="transit">');
for(const kind of ['way','ring','ramp','rail'])for(const l of H.lines.filter(l=>l.kind===kind)){
  const rail=kind==='rail',color=rail?'#70357e':kind==='ramp'?'#ae4a39':'#9b4337';
  line(l.xz,color,2*l.half,'opacity=".52"');
  line(l.xz,paper,rail?5:kind==='way'?4:2.5);
  line(l.xz,color,rail?3:kind==='way'?2:1.2,rail?'stroke-dasharray="8 5"':'');
}
put('</g></defs>');
box(0,0,2200,1820,paper);
title(42,51,'CITY    /    SEED 08    /    EXISTING PLAN');
text(40,112,'Street network and building heights',50,ink,700);
text(2158,67,'34 cells    •    '+n(gross/1e4,2)+' ha    •    '+plots.length.toLocaleString('en-US')+' plotted footprints',25,ink,700,'end');
text(2158,106,'Generated geometry    /    Plan distances in metres    /    +x right, +z down',21,muted,400,'end');
line([[40,133],[2160,133]],frame,2);

const panel=(x,y,w,h,scale,centre,transit=false)=>{
  const [a,b]=centre;
  box(x,y,w,h,'#f1f2ec');
  put('<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" overflow="hidden" viewBox="'+[a-w/(2*scale),b-h/(2*scale),w/scale,h/scale].join(' ')+'">');
  put('<use xlink:href="#base"/>');
  if(transit)put('<use xlink:href="#transit"/>');
  put('</svg>');
  box(x,y,w,h,'none','stroke="'+frame+'" stroke-width="1.5"');
};
panel(40,155,size*.7,size*.7,.7,[x0+size/2,z0+size/2],true);
for(const c of P){
  const [x,z]=scaled(...c.m);
  const featured=[13,25].includes(c.k);
  id([x-(c.k===19?13:0),z],c.k,featured?accent:parks.has(c.k)?teal:ink);
  if(featured)text(x,z+37,c.k===25?'CAMPUS':'THREAD LANE',16,accent,700,'middle',halo);
}
for(const [name,x,z] of places){
  if(/^(School grounds|Covered market)/.test(name)){
    const [a,b]=scaled(x,z);
    text(a,b+5,name.startsWith('School')?'S':'M',18,accent,700,'middle',halo);
  }
}
mark(station,'Station',34,-34,'#70357e');
mark(['Hub',hub.x,hub.z],'Hub',-32,-30,ink);
mark(thread,'Tailor',-19,-36,accent);
box(64,1524,259,61,paper);
bar(91,1566,210,'300 m');
text(65,289,'+x →',17,muted,700);
text(65,319,'+z ↓',17,muted,700);

// Keep the original coarse generator classification apart from actual
// schools, courts and shop entrances. Both can occur in the same cell.
const zones=[['homes','Homes','#e6b976'],['slabs','Slabs','#567893'],['park','Park lots','#82ac73']];
title(1090,210,'CELL TYPES');
put('<g transform="translate(1193 235) scale(.098) translate(0 -5804)">');
for(const [key,,col] of zones)shapes(P.filter(c=>c.use===key).map(c=>c.p),col,paper,13);
put('</g>');
for(const [i,[key,label,col]] of zones.entries()){
  const y=274+36*i;
  box(1306,y-16,18,16,col);
  text(1334,y,label,19);
  text(1459,y,P.filter(c=>c.use===key).length,19,ink,700,'end');
}
text(1306,392,'Retail entrances',18,muted);
text(1306,426,w.retail.length.toLocaleString('en-US'),27,ink,700);

const left=1525,right=2157;
title(left,181,'01   /   LAND WITHIN THE EDGE');
const landParts=[
  ['Main and lane carriage','arterialAndLane','#dca967'],
  ['Pavements to lot edge','sidewalk','#b7a783'],
  ['Local gaps incl. collectors','localGaps','#ead7a5'],
  ['Parks and tower gardens','parkLot',fill.park],
  ['Other building parcels','buildingParcels','#48738b']
];
let offset=left;
for(const [i,[name,key,col]] of landParts.entries()){
  const {m2,pct}=combined[key],width=(right-left)*m2/gross,y=260+32*i;
  box(offset,202,width,24,col);
  offset+=width;
  box(left,y-15,15,15,col);
  text(left+26,y,name,21);
  text(right-120,y,n(m2/1e4,2).toFixed(2)+' ha',20,muted,400,'end');
  text(right,y,pct.toFixed(2)+'%',21,ink,700,'end');
}
text(left,426,'Main and lane rights of way take '+combined.primaryRow.pct+'% of the mapped area.',20,muted);
text(left,453,'With all local gaps the estimate rises to '+combined.allRow.pct+'%.',20,muted);
text(left,480,'Parks excluding registered tower plots occupy '+combined.parkLessPlots.pct+'%.',20,muted);
line([[left,502],[right,502]],frame,1.5);
title(left,536,'02   /   SCALE AND HEIGHT');
const pair=(a,b)=>fmt(a)+' × '+fmt(b)+' m';
const medianSpan=r=>pair(r.longM.median,r.shortM.median);
const rows=[
  ['Main road • carriage / full width',metrics.streets.main.carriageM[0]+' / '+metrics.streets.main.fullRowM[0]+' m'],
  ['Lane • carriage / full width',metrics.streets.lane.carriageM[0]+' / '+metrics.streets.lane.fullRowM[0]+' m'],
  ['Junction spacing • median of '+runs.length+' runs',fmt(metrics.streets.junctionSpacingM.median)+' m'],
  ['Cell • median spans',medianSpan(metrics.cells)],
  ['Ordinary block • median spans',medianSpan(metrics.ordinaryBlocks)],
  ['Plot • median width and depth',pair(metrics.plotWidthM.median,metrics.plotDepthM.median)]
];
for(const [i,[label,v]] of rows.entries()){
  text(left,577+32*i,label,21);text(right,577+32*i,v,21,ink,700,'end');
}
text(left,789,'DISTANCE FROM HUB',16,muted,700);
text(right,789,'MEDIAN BOX TOP',16,muted,700,'end');
for(const [i,ring] of rings.entries()){
  const h=ring.heightM.median,y=822+i*30;
  text(left,y,ring.toM?ring.fromM+'–'+ring.toM+' m':'1,000 m and over',19);
  box(left+213,y-14,13*h,14,levels[rank(h)]);
  text(right,y,h.toFixed(2)+' m',20,ink,700,'end');
}

line([[left,966],[right,966]],frame,1.5);
title(left,1000,'03   /   GROUND DETAIL    •    SAME SCALE');
const detail=(k,y,x,z,name)=>{
  const c=metrics.byCell[k],m=2;
  text(left,y,'#'+k+'   '+name,23,ink,700);
  text(right,y,c.plotWidthM.count+' plots in cell    •    '+c.plotWidthM.median+' m median width',18,muted,400,'end');
  panel(left,y+16,632,220,m,[x,z]);
  if(k===13){
    const a=left+316+m*(thread[1]-x),b=y+126+m*(thread[2]-z);
    dot(a,b,6,accent,'stroke="white" stroke-width="2"');
    text(a+10,b-10,'Tailor',16,accent,700,'start',halo);
  }
  box(left+8,y+184,124,45,paper);
  bar(left+20,y+219,50*m,'50 m');
};
detail(25,1040,-439,5958,'Campus');
detail(13,1324,204,6902,'Thread Lane');
text(left,1595,'316 × 110 m crops. Elevated lines hidden in these views.',19,muted);

const swatch=(x,y,label,col)=>{
  box(x,y-17,23,17,col,'stroke="#808e91" stroke-width=".5"');
  text(x+33,y,label,19);
};
line([[40,1627],[2160,1627]],frame,1.5);
title(40,1666,'HEIGHT  /  M');
for(const [i,label] of ['Under 10','10–20','20–40','40–80','80+','Unknown'].entries())swatch(225+i*143,1666,label,levels[i]);
swatch(1110,1666,'Main',fill.main);swatch(1230,1666,'Lane',fill.lane);swatch(1345,1666,'Collector',fill.collector);
swatch(1498,1666,'Open space',fill.park);swatch(1674,1666,'Expressway / ramps','#c88775');swatch(1950,1666,'Rail','#966899');
line([[40,1705],[81,1705]],ink,2.4,'stroke-dasharray="8 4"');
text(95,1711,'City perimeter',19);dot(260,1704,4,ink);text(273,1711,'Junction',19);
dot(384,1704,4,'#9a4319');text(399,1711,'Shop entrance',19);
text(568,1711,'S',20,accent,700);text(591,1711,'School',19);text(690,1711,'M',20,accent,700);text(716,1711,'Covered market',19);
text(928,1711,collectors.length+' collectors, 9–14 m wide    •    '+blocks.length+' ordinary blocks    •    '+specials.length+' school, market or court parcels    •    '+junctions.length+' primary junctions',19);
text(40,1757,'The edge follows street centrelines. Elevated routes overlap the ground. Local gaps include residual slivers. Park land includes paths and water.',20,muted);
text(40,1791,'Heights estimate the highest structural box above grade on '+metrics.heightM.count.toLocaleString('en-US')+' footprints. Sculpted roofs and replacement rooms can be missed. Spans use oriented enclosing rectangles.',20,muted);
put('</svg>');
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
save('json',JSON.stringify(metrics,null,2)+'\n');
save('svg',el.join('\n')+'\n');
console.log({cells:P.length,plots:plots.length,heightSamples:metrics.heightM.count,areaHa:n(gross/1e4),
  primaryRowPct:combined.primaryRow.pct,allRowPct:combined.allRow.pct,parkLessPlotsPct:combined.parkLessPlots.pct});
}
export {P,specials,plots,metrics,w,spans,extent,stats};
