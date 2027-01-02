// City seed 8. Compare options on paper. Never writes a game source or a page.
import {P,plots,specials,w,spans,extent,stats,metrics} from './city-atlas.mjs';
import {area,edges,cut,middle,holds} from '../../src/fabric.js';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=name=>JSON.parse(readFileSync(new URL('../../research/'+name+'.json',import.meta.url)));
const save=(name,s)=>writeFileSync(new URL('../../research/'+name,import.meta.url),s);
const base=read('city-base'),c=P[25],idx=[1,0,5,4],blocks=idx.map(i=>c.blocks[i]);
const rest=c.blocks.filter((_,i)=>!idx.includes(i)),fixed=specials.filter(p=>p.k===25);
const footprint=plots.filter(p=>p.k===25);
assert(c.district==='campus'&&fixed.length===3&&blocks.every(p=>p.length===4));
const round=(x,n=2)=>+x.toFixed(n);
const sum=ps=>ps.reduce((a,p)=>a+area(p),0);
const clip=(p,q)=>edges(q).reduce((b,e)=>cut(b,...e.a,...e.in),p);
const envelope=[blocks[0][1],blocks[0][2],blocks[3][0],blocks[3][1]];
const frame=area(envelope);
assert(frame>17000&&frame<20000);
const lens=(x,z,nx,nz)=>{
  const l=Math.hypot(nx,nz);nx/=l;nz/=l;
  return {x,z,nx,nz,cut:(p,s,d)=>cut(p,x+d*nx,z+d*nz,s*nx,s*nz)};
};
const road=(ps,axis,width)=>ps.flatMap(p=>[-1,1].map(s=>axis.cut(p,s,s*width/2))).filter(p=>area(p)>1);
const intersect=(a,b)=>{
  const f=(q)=>q.nx*q.x+q.nz*q.z,det=a.nx*b.nz-a.nz*b.nx;
  return [(f(a)*b.nz-f(b)*a.nz)/det,(f(b)*a.nx-f(a)*b.nx)/det];
};
function line(p,axis){
  const pts=axis.cut(p,1,0).filter(([x,z])=>Math.abs((x-axis.x)*axis.nx+(z-axis.z)*axis.nz)<.001);
  assert.equal(pts.length,2);return pts.sort((a,b)=>a[1]-b[1]);
}
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
// Rank only candidates leaving two useful building depths at the court end.
const retained=(p,ps)=>Math.max(...ps.map(q=>area(clip(p.poly,q))));
const original=new Map(plots.filter(p=>p.k===25).map(p=>[p,retained(p,blocks)]));
const crossed=(p,ps)=>retained(p,ps)<original.get(p)-.1;
const choices=[];
for(let x=-536;x<=-514;x++)for(const slope of [-.035,0,.035,.07,.105]){
  const axis=lens(x,5940,1,slope),ps=road(blocks,axis,8);
  if(ps.length!==8||ps.some(p=>area(p)<700))continue;
  const touched=footprint.filter(p=>crossed(p,ps));
  const high=touched.filter(p=>p.height>35).length;
  const longest=Math.max(...ps.map(p=>extent(p)[0]));
  choices.push({axis,cost:100*high+touched.length+Math.max(0,longest-105)*.25});
}
const verticalA=choices.sort((a,b)=>a.cost-b.cost)[0].axis,verticalB=lens(-521,5940,1,-.085),
      cross=lens(-505,5973,-.05,1),back=lens(-505,6013,-.05,1);
const A=road(blocks,verticalA,8);
const firstB=road([envelope],verticalB,8);
const B=road(road(firstB,cross,12.73),back,6);
const plaza=B.find(p=>{const [x,z]=middle(p);return x> -515&&z>5973&&z<6016});
assert(plaza);
const yard=verticalB.cut(plaza,-1,36);
B[B.indexOf(plaza)]=verticalB.cut(plaza,1,36);
const candidates=[
  {id:'current',ps:blocks,plazas:[],width:0},
  {id:'A',ps:A,plazas:[],width:8,axis:verticalA},
  {id:'B',ps:B,plazas:[yard],width:8,axis:verticalB}
];
const registered=footprint.filter(p=>blocks.some(q=>holds(q,p.x,p.z)));
const edgeCases=footprint.filter(p=>!registered.includes(p)&&area(clip(p.poly,envelope))>.02);
const overlaps=[...rest,...fixed.map(p=>p.poly)].map(q=>area(clip(q,envelope))).filter(x=>x>.01);
assert(!overlaps.length&&!edgeCases.length,'Study edge cuts another parcel');
const site=metrics.byCell[25],other=site.land.allRow.m2-(frame-sum(blocks));
function describe(o){
  const {id,ps,plazas,width,axis}=o;
  const pieces=ps.concat(plazas);
  for(let i=0;i<pieces.length;i++){
    assert(area(pieces[i])>500);
    for(let j=0;j<i;j++)assert(Math.abs(area(clip(pieces[i],pieces[j])))<.03,'Parcel overlap');
  }
  const open=sum(plazas),street=frame-sum(pieces);
  const joins=axis?line(envelope,axis):[];
  const points=axis?[joins[0],...(id==='B'?[cross,back].map(b=>intersect(axis,b)):blocks.slice(0,-1).map((p,i)=>{
    const a=line(p,axis)[1],b=line(blocks[i+1],axis)[0];return [(a[0]+b[0])/2,(a[1]+b[1])/2];
  })),joins[1]]:[];
  const spansAlong=points.slice(1).map((p,i)=>distance(points[i],p));
  const roadLength=axis?distance(...joins):0;
  const trial=axis?[joins[0],joins[0].map((v,i)=>v+(joins[1][i]-v)*100/roadLength)]:[];
  for(const r of w.retail.filter(r=>holds(envelope,r.x,r.z)&&blocks.some(p=>holds(p,r.x,r.z))))assert(ps.some(p=>holds(p,r.x,r.z)),"Lost lease "+r.id);
  const cuts=registered.filter(p=>crossed(p,ps));
  const atRisk=registered.filter(p=>p.height>35&&cuts.includes(p));
  const measures={
    id,variants:id==='A'?choices.length:1,frameM2:frame,developableM2:sum(ps),streetAndGapsM2:street,plazaM2:open,
    streetAndGapsPct:100*street/frame,districtStreetAndGapsPct:100*(other+street)/area(c.p),
    pieces:ps.length,spans:spans(ps),districtSpans:spans(rest.concat(ps)),
    throughWidthM:width,throughLengthM:roadLength,crossingIntervalsM:spansAlong,
    trial,existingPlots:registered.length,plotsCrossed:cuts.length,over35mCrossed:atRisk.length,
    crossedPlotCentres:cuts.map(p=>[p.x,p.z]),parcels:ps,publicSquares:plazas,through:points
  };
  return measures;
}
const plans=candidates.map(describe);
save('city-options.json',JSON.stringify({seed:8,cell:25,indices:idx,envelope,plans},(k,v)=>typeof v==='number'?round(v,3):v,2)+'\n');
for(const m of plans)console.log(m.id,[m.frameM2,m.developableM2,m.streetAndGapsM2,m.plazaM2,m.streetAndGapsPct,m.districtStreetAndGapsPct,m.spans.longM.median,m.spans.shortM.median,m.spans.longM.max,m.throughLengthM,m.existingPlots,m.plotsCrossed,m.over35mCrossed].map(v=>round(v)),m.crossingIntervalsM.map(v=>round(v)));

// Projection in local metres. Plans use identical windows and scale.
// Label reference outlines separately so a site is never confused with a roof.
const tp=read('taipei-geometry'),ink='#18323c',muted='#46616a',paper='#faf8f1',
      plot='#8ba3ad',lot='#dce4e5',teal='#00756c',pink='#b24832',amber='#eeaa56',sky='#f2efdf';
let body='';
const draw=s=>body+=s+'\n';
const points=p=>p.map(q=>q.map(v=>round(v)).join(',')).join(' ');
function poly(p,fill,stroke='none',width=.6){
  draw('<polygon points="'+points(p)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round"/>');
}
function path(p,color,width,dash=''){
  draw('<polyline fill="none" points="'+points(p)+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+(dash||'none')+'"/>');
}
function label(x,y,s,size=19,color=ink,bold=false){
  draw('<text x="'+x+'" y="'+y+'" font-family="Helvetica Neue, Helvetica, sans-serif" font-size="'+size+'" font-weight="'+(bold?700:400)+'" fill="'+color+'">'+s+'</text>');
}
function rect(x,y,w,h,col){draw('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'"/>')}
function dot(x,y,r,col){draw('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>')}
function frameAt(x,y,scale,mx=0,mz=0){
  draw('<g transform="translate('+x+' '+y+') scale('+scale+') translate('+(-mx)+' '+(-mz)+')">');
}
const end=()=>draw('</g>');
const scale=2.78;
function ruler(x,y,ratio=scale){
  for(let i=0;i<4;i++)rect(x+i*ratio*12.5,y,ratio*12.5,6,i%2?'#819ba1':ink);
  label(x+ratio*50+12,y+9,'50 m',16,muted,true);
}
function document(w,h){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'">'+body+'</svg>\n'}
function map(o,m){
  poly(envelope,sky,ink,.8);
  for(const p of o.ps)poly(p,lot,'#607e8a',.36);
  const today=o.id==='current';
  for(const p of registered){
    const touched=crossed(p,o.ps);
    if(!today&&touched)continue;
    poly(p.poly,p.height>=35?ink:plot,'#f4f4ed',.28);
  }
  // Omit displaced plot rectangles on the plan. Mark only their old centres.
  for(const p of o.plazas)poly(p,'#a4d8a3',teal,.68);
  if(!today){
    path(m.through,'#e2a246',1.6,'1.2 2.1');
    path(m.trial,teal,1.45);
    for(const q of m.through){dot(...q,2.1,teal);dot(...q,1.2,paper)}
    dot(...m.trial[1],2.2,amber);
    for(const p of m.crossedPlotCentres)dot(...p,1.16,pink);
  }
}
function panel(i){
  const m=plans[i],o=candidates[i];
  const titles=['Today   /   Four long rows','A   /   Court walk','B   /   Market square'];
  const notes=['Three gaps lead to the diagonal collector.','Link all three gaps. Keep the tower plots.','Pair a pedestrian front with a rear lane.'];
  label(0,29,titles[i],29,i===1?teal:ink,true);
  label(0,60,notes[i],20,muted);
  frameAt(28,80,scale,-600,5911);
  map(o,m);end();
  ruler(4,508);
  label(247,514,m.pieces+' parcels    ·    '+round(m.streetAndGapsPct,1)+'% gaps',19,muted,true);
  label(0,561,'Median long side   '+round(m.spans.longM.median,1)+' m',22,ink,true);
  label(0,597,['102 registered plots in the study area.','12 plots affected. 90 stay in place.','50 plots affected. 52 stay in place.'][i],20,muted);
  label(0,629,['Longest row is 176 m.','Crossings every 28.6–40.8 m.','988 m² for stalls and a public court.'][i],20,muted);
}
rect(0,0,1920,1640,paper);rect(0,0,1920,114,ink);
label(46,48,'City    /    A new crossing beside the housing court',36,paper,true);
label(46,85,'SEED 8     /     CAMPUS 25     /     18,368 m² STUDY AREA     /     FLAT OPTIONS FOR REVIEW',18,'#b7e4d9',true);
label(1460,65,'01    GROUND PLAN     /    +Z DOWN',19,'#b7e4d9',true);
for(let i=0;i<3;i++){frameAt(56+625*i,149,1);panel(i);end()}
for(const [x,col,s] of [[55,plot,'Existing plot'],[305,ink,'At least 35 m'],[578,pink,'Displaced plot centre'],[901,teal,'100 m trial'],[1125,amber,'Trial end'],[1344,'#a4d8a3','Public square'],[1600,lot,'Parcel']]){
  rect(x,811,20,20,col);label(x+31,828,s,19,muted);
}
path([[48,859],[1872,859]],'#b7c7c6',2);
label(55,906,'Two mapped blocks at the same scale as the plans',28,ink,true);
ruler(842,892);
frameAt(64,947,scale);poly(base.tokyo.gross,sky,ink);poly(base.tokyo.net,lot,'#46616a');end();
label(68,1343,'Tokyo   /   Ginza 6-10',21,ink,true);
label(68,1375,'Approx. 72–84 × 116 m site',18,muted);
label(68,1404,'27 m front · 20.73 m rear',18,muted);
frameAt(468,947,scale);poly(tp.gross,sky,ink);poly(tp.net,lot,'#46616a');poly(tp.site,'#9dd3c4',teal);path(tp.parcelDivisionEstimate,teal,.45);end();
label(469,1123,'Taipei   /   Wuchang',21,ink,true);
label(469,1155,'Approx. 88 × 42 m net block',18,muted);
label(469,1184,'Mapped two-lot site in green',18,muted);
label(469,1213,'12.73 m front · 4.54 m rear',18,muted);
label(469,1242,'East street planned in 2019',18,muted);
label(469,1307,'Scale and limits',20,ink,true);
label(469,1343,'Outlines follow planning records.',18,muted);
label(469,1375,'Road shares are approximate.',18,muted);
label(469,1404,'Local axes vary by site.',18,muted);
label(1060,903,'District context    /    existing uses',25,ink,true);
frameAt(1041,941,.94,-947,5795);
poly(c.p,sky,ink,1);poly(c.lot,'#fffdf6',muted,.6);
for(const b of c.blocks)poly(b,lot);
for(const s of fixed)poly(s.poly,s.kind==='school'?'#a4d8a3':'#f3c884');
for(const p of footprint)poly(p.poly,p.height>=35?ink:plot);
poly(envelope,'none',pink,3);
end();
label(1055,1260,'School and track in green. Courts in ochre.',19,muted);
label(1055,1291,'Red outline marks the four rows under study.',19,muted);
label(1055,1322,'Leave the 11 m diagonal collector and perimeter intact.',19,muted);
label(1055,1353,'Thread Lane lies beyond this cell and stays in place.',19,muted);
ruler(1055,1394,.94);
path([[48,1455],[1872,1455]],'#b7c7c6',2);
label(55,1510,'Recommendation    /    A keeps 38 more existing plots than B.',29,teal,true);
label(55,1555,'Test a 100 m walk from the housing court. Open a repair counter at the first crossing, a shared stair at the second and a view toward the third crossing at 105 m.',20,ink);
label(55,1596,'The dots show where a current footprint loses land. Access, replacement buildings and final heights still need a separate review.',19,muted);
save('city-options.svg',document(1920,1640));
// Matched proposal crops. These are flat plan comparisons only.
if(process.argv[2]){
  for(const [i,tag] of ['today','court','market'].entries()){
    body='';rect(0,0,1060,650,paper);
    frameAt(29,0,1);panel(i);end();
    label(630,53,'CITY     /     CAMPUS 25',22,teal,true);
    label(630,114,'Study boundary',22,ink,true);
    label(630,150,'1.84 ha    ·    seed 8',22,muted);
    const m=plans[i];
    for(const [j,col,s] of [[0,plot,'Existing footprint'],[1,ink,'At least 35 m'],[2,pink,'Displaced centre'],[3,teal,'100 m walk'],[4,amber,'Trial end'],[5,'#a4d8a3','Public square']]){
      rect(630,204+j*44,23,23,col);label(675,223+j*44,s,22,muted);
    }
    label(630,532,round(m.streetAndGapsM2,0).toLocaleString('en-US')+' m² streets and gaps',22,ink,true);
    label(630,575,round(m.developableM2,0).toLocaleString('en-US')+' m² in parcels',22,muted);
    label(630,617,i?'Drawing for review':'Existing plan',20,teal,true);
    writeFileSync(process.argv[2]+'/'+tag+'.svg',document(1060,650));
  }
}
