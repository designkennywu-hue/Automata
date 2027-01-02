// Draw two district proposals from the measured campus trial, without
// rebuilding any 3D. From capital run after city-options.mjs.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {area,edges,cut,holds,rect,middle} from '../../src/fabric.js';
const {P,w,plots,specials}=process.env.ATLAS_CACHE?JSON.parse(readFileSync(process.env.ATLAS_CACHE)):await import('./city-atlas.mjs');
const {plans,envelope}=JSON.parse(readFileSync('research/city-options.json'));
const R=(x,d=1)=>+x.toFixed(d),sum=ps=>ps.reduce((s,p)=>s+area(p),0);
const clip=(p,q)=>edges(q).reduce((b,e)=>cut(b,...e.a,...e.in),p);
const score=(p,{x,z,nx,nz})=>(p[0]-x)*nx+(p[1]-z)*nz;
const half=(p,{x,z,nx,nz},s,d=0)=>cut(p,x+s*nx*d,z+s*nz*d,s*nx,s*nz);
const strip=(p,a)=>half(half(p,a,1,-a.width/2),a,-1,-a.width/2);
const segment=(p,a)=>half(p,a,1).filter(q=>Math.abs(score(q,a))<.001);
const units=(x,z,b,width)=>({x,z,nx:Math.cos(b),nz:Math.sin(b),width});
function split(k,id){
  const c=P[k],local=plots.filter(p=>p.k===k),anchors=w.retail.filter(p=>holds(c.p,p.x,p.z));
  const protectedLots=specials.filter(p=>p.k===k).map(p=>p.poly);
  if(k===25)protectedLots.push(envelope);
  const width=id==='A'?6:8;
  const cells=[1,-1].map(s=>half(c.p,c.collector,s)),roads=[];
  // Seek the shortest useful through connections. Eliminate any intersection
  // with a school, court, trial or lease centre before considering disturbance.
  for(let part=0;part<2;part++){
    const p=cells[part],[cx,cz]=middle(p),left=Math.min(...p.map(a=>a[0])),right=Math.max(...p.map(a=>a[0]));
    let best;
    for(const angle of [-.61,-.42,-.27,-.11,0,.12,.24,.39,.55,.76,1,1.26,1.54]){
      for(let x=Math.ceil(left);x<right;x+=2){
        const a=units(x,cz,angle,width);
        const q=half(p,a,1),v=half(p,a,-1);
        if(Math.min(area(q),area(v))<area(p)*.20)continue;
        const band=strip(p,a);
        if(protectedLots.some(t=>area(clip(t,band))>.001))continue;
        if(anchors.some(t=>holds(p,t.x,t.z)&&Math.abs(score([t.x,t.z],a))<width/2+1.2))continue;
        const route=segment(p,a);
        if(route.length!==2)continue;
        const affected=local.filter(t=>holds(p,t.x,t.z)&&Math.abs(score([t.x,t.z],a))<width/2+Math.hypot(t.b,t.d)/2&&area(clip(t.poly,band))>.1);
        const cost=affected.length+affected.filter(t=>t.height>35).length*14+Math.abs(area(q)-area(v))/area(p)*24+area(band)/300;
        if(!best||cost<best.cost)best={a,band,route,affected:affected.map(t=>[t.x,t.z]),part,cost};
      }
    }
    if(best)roads.push(best);
  }
  const pieces=cells.flatMap((p,i)=>{
    const route=roads.find(a=>a.part===i);
    return route?[half(p,route.a,1),half(p,route.a,-1)]:[p];
  });
  assert(Math.abs(sum(pieces)-area(c.p))<.01);
  const existingStreets=area(c.p)-sum(c.blocks)-sum(specials.filter(p=>p.k===k).map(p=>p.poly));
  const added=roads.reduce((s,b)=>s+c.blocks.reduce((n,t)=>n+area(clip(t,b.band)),0),0);
  const delta=k===25?plans[id==='A'?1:2].streetAndGapsM2-plans[0].streetAndGapsM2:0;
  return {k,gross:area(c.p),collector:strip(c.lot,c.collector),addresses:anchors.length,roads,pieces,
    areas:pieces.map(area),share:100*(existingStreets+added+delta)/area(c.p),newRow:added};
}
function estate(id){
  const gaps=[];
  for(const q of plots.filter(p=>[24,25,33].includes(p.k)&&p.b>50&&specials.some(v=>v.k===p.k&&v.kind==='court'&&holds(v.poly,p.x,p.z)))){
    const count=id==='A'?Math.ceil(q.b/45):Math.ceil(q.b/36);
    const width=id==='A'?6:8;
    for(let i=1;i<count;i++){
      const t=q.b*(i/count-.5);
      const a=units(q.x+Math.cos(q.a)*t,q.z-Math.sin(q.a)*t,-q.a,width);
      const p=strip(q.poly,a);
      if(w.retail.some(r=>holds(p,r.x,r.z)))continue;
      gaps.push({cell:q.k,poly:p,centre:[q.x,q.z],length:q.b,width});
    }
  }
  return gaps;
}
function edge(id){
  // One 490 m frontage between the outer road and the railway. Nothing is
  // projected over the existing park or into a railway reservation.
  const belt=rect(344,396,7290,7780),courts=[],plots=[],lanes=[rect(370,376,7290,7780)];
  const centres=id==='A'?[7356,7430,7500,7540,7620,7700]:[7395,7500,7540,7662];
  const ways=centres.map(z=>[z,z===7540?12.73:id==='A'?6:8]);
  const ranges=[];
  let last=7290;
  for(const [z,d] of ways){
    ranges.push([last,z-d/2]);last=z+d/2;
    lanes.push(rect(344,370,z-d/2,z+d/2),rect(376,396,z-d/2,z+d/2));
  }
  ranges.push([last,7780]);
  for(const [i,[a,b]] of ranges.entries()){
    for(const [x,X] of [[344,370],[376,396]]){
      if((x===376&&(i%2===1||id==='B'&&i===0))||(x===344&&i===2)){
        courts.push(rect(x,X,a,b));continue;
      }
      const n=Math.ceil((b-a)/(x===344?(id==='A'?8:12):16));
      for(let j=0;j<n;j++)plots.push({poly:rect(x,X,a+(b-a)*j/n,a+(b-a)*(j+1)/n),
        width:(b-a)/n,height:x===344?(id==='A'?14:18):(id==='A'?7:9),use:x===344?'homes over shops':'repair sheds'});
    }
  }
  const deck=w.H.lines.filter(l=>l.kind==='rail').flatMap(l=>l.xz).filter(q=>q[1]>7250&&q[1]<7820);
  assert(deck.length>0&&Math.min(...deck.map(q=>q[0]))>396);
  const gross=area(belt);
  assert(Math.abs(gross-sum(lanes)-sum(courts)-sum(plots.map(t=>t.poly)))<.01);
  return {belt,plots,courts,lanes,ways,gross,open:sum(courts),shareOpen:sum(courts)*100/gross,shareRoad:sum(lanes)*100/gross,
    minRailStationOffset:Math.min(...deck.map(q=>q[0]))-396};
}
const options=['A','B'].map(id=>({id,north:[24,25].map(k=>split(k,id)),gaps:estate(id),edge:edge(id)}));
for(const o of options){
  console.log(o.id,o.north.map(n=>[n.k,n.areas.map(Math.round),R(n.share),n.roads.map(r=>r.affected.length)]));
  console.log(o.gaps.length,new Set(o.gaps.map(g=>g.centre.join())).size,o.edge.plots.length,R(o.edge.shareOpen),R(o.edge.shareRoad),R(o.edge.minRailStationOffset));
  for(const r of o.north)for(const a of r.roads)console.log(a.route.map(p=>p.map(Math.round).join(',')),a.affected.length);
  const trial=plans[o.id==='A'?1:2];
  console.log('leases losing polygon',w.retail.filter(r=>holds(envelope,r.x,r.z)&&plans[0].parcels.some(p=>holds(p,r.x,r.z))&&!trial.parcels.some(p=>holds(p,r.x,r.z))).map(r=>r.id));
}
writeFileSync('research/district-options.json',JSON.stringify(options,(k,v)=>typeof v==='number'?R(v,3):v,2)+'\n');

// At left and right the same limits, scale and orientation apply. All
// proposed links stop at the road centreline. No junction is implied beyond.
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="2100" height="1760" viewBox="0 0 2100 1760">';
const ink='#15343f',dim='#49626b',paper='#fbfaf4',green='#9fcea1',ridge='#00695e',warm='#e9904e',red='#ad3f3d';
const f=s=>svg+=s+'\n';
const text=(x,y,s,size=20,color=ink,bold=false)=>f('<text font-family="Helvetica Neue,Helvetica,sans-serif" x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+(bold?700:400)+'">'+s+'</text>');
const pts=p=>p.map(q=>q.map(n=>R(n)).join(',')).join(' ');
const patch=(p,color,stroke='none',n=.5)=>f('<polygon fill="'+color+'" stroke="'+stroke+'" stroke-width="'+n+'" points="'+pts(p)+'"/>');
const line=(p,color,n)=>f('<polyline fill="none" stroke="'+color+'" stroke-width="'+n+'" points="'+pts(p)+'"/>');
const group=(x,y,sc=1,a=0,b=0)=>f('<g transform="translate('+x+' '+y+') scale('+sc+') translate('+(-a)+' '+(-b)+')">');
const end=()=>f('</g>');
const dot=(x,y,r,col)=>f('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>');
const box=(x,y,b,d,col)=>patch(rect(x,x+b,y,y+d),col);
function slab(t){
  if(t.height>35)return '#324c5c';
  return t.b>44?'#8c705c':'#91a6ae';
}
function areaBase(ks,o){
  for(const i of ks){
    const c=P[i];
    patch(c.p,'#e8e6de','#887e73',.9);
    patch(c.lot,i===32?green:'#f8f6ef');
    for(const p of c.blocks||[])patch(p,'#d5dedd');
  }
  for(const q of specials.filter(p=>ks.includes(p.k)))patch(q.poly,q.kind==='school'?green:'#e5d5ad');
  for(const p of plots.filter(p=>ks.includes(p.k)))patch(p.poly,slab(p),'#fff',.37);
  for(const q of o.gaps.filter(p=>ks.includes(p.cell)))patch(q.poly,'#fffdf1',warm,.55);
}
function ruler(x,y){
  for(let i=0;i<4;i++)box(x+25*i,y,25,6,i%2?dim:ink);
  text(x+112,y+10,'100 m',17,dim);
}
box(0,0,2100,1760,paper);box(0,0,2100,112,ink);
text(50,51,'City    /    Two ways to reconnect the outer districts',36,paper,true);
text(52,86,'PLAN REVIEW     /     SEED 8     /     1 DRAWING UNIT PER METRE     /     +Z DOWN',18,'#b7e4d9',true);
for(const [i,o] of options.entries()){
  group(50+i*1030,148);
  text(0,24,i?'B    /    Market square and larger service yards':'A    /    Court walk and small traders',30,i?ink:ridge,true);
  text(0,61,i?'8 m cross streets  ·  12.73 m retail front  ·  6 m service lane':'6 m cross streets  ·  8 m walk  ·  retain all three existing gaps',21,dim);
  group(4,96,1,-950,5795);
  areaBase([24,25],o);
  for(const r of o.north){
    patch(r.collector,'#58938c');
    for(const q of r.roads)patch(q.band,warm);
    for(const [j,p] of r.pieces.entries()){
      const [x,z]=middle(p);
      box(x-32,z-12,64,24,ink);
      text(x-27,z+6,R(area(p)/10000).toFixed(1)+' ha',17,paper,true);
    }
  }
  const m=plans[i+1];
  patch(envelope,'#f5ebc8',ink,1.5);
  for(const p of m.parcels)patch(p,'#bacccc',dim);
  for(const p of m.publicSquares)patch(p,green,ridge);
  line(m.trial,red,5);dot(...m.trial[0],5,red);dot(...m.trial[1],5,red);
  for(const p of w.retail.filter(t=>[24,25].some(k=>holds(P[k].p,t.x,t.z))))dot(p.x,p.z,1.85,'#8e3104');
  text(-920,6165,'Cell 25',22,dim,true);text(-920,6197,'18.29 ha',19,dim);
  line([[-823,6157],[-726,6006]],dim,1);
  text(-755,6338,'Cell 24',22,dim,true);text(-755,6370,'13.54 ha',19,dim);
  line([[-655,6332],[-477,6288]],dim,1);
  end();
  ruler(690,690);
  for(const [j,n] of o.north.entries())text(0,740+33*j,'Cell '+n.k+'    '+n.addresses+' addresses    /    '+R(n.share)+'% road and gap allowance    /    '+n.roads.reduce((s,r)=>s+r.affected.length,0)+' plot crossings',20,ink,true);
  text(0,817,o.gaps.length+' estate openings across 12 long buildings. Keep upper homes above the passages.',20,dim);
  line([[0,850],[950,850]],'#b8c6c3',2);
  text(0,893,'Southeast    /    park to railway',25,ink,true);
  group(0,924,1,0,7240);
  areaBase([32,33],o);
  const e=o.edge;
  patch(e.belt,'#f5ebc8',ink,1);
  for(const p of e.courts)patch(p,green);
  for(const t of e.plots)patch(t.poly,t.height>10?'#61948b':'#b98455',paper,.8);
  for(const l of w.H.lines.filter(l=>l.kind==='rail')){
    const ps=l.xz.filter(([x,z])=>z>7240&&z<7805&&x>300);
    if(ps.length>1)line(ps,'#985c86',5);
  }
  dot(350,7500,6,red);text(70,7424,'Retain park',19,ink,true);
  end();
  text(593,972,'52 × 490 m transition',22,ink,true);
  text(593,1015,e.plots.length+' proposed lots',21);
  const width=e.plots.map(t=>t.width);
  text(593,1051,R(Math.min(...width))+'–'+R(Math.max(...width))+' m frontages',21);
  text(593,1087,R(e.shareOpen)+'% open courts',21);
  text(593,1123,R(e.shareRoad)+'% lane space',21);
  text(593,1159,i?'18 → 9 m roof heights':'14 → 7 m roof heights',21);
  text(593,1211,'Keep the railway clear.',21,dim,true);
  text(593,1245,'6 m parallel service lane.',20,dim);
  text(593,1279,'Green openings toward the park.',20,dim);
  text(593,1313,'Red dot at (350, 7500).',20,dim);
  text(593,1347,'Check every junction at grade.',20,dim);
  ruler(593,1420);end();
}
line([[45,1652],[2040,1652]],'#b8c6c3',2);
for(const [x,col,s] of [[50,'#58938c','11 m collector'],[300,warm,'Proposed links'],[563,red,'100 m trial'],[766,green,'Schools and open space'],[1150,'#8e3104','Lease points'],[1390,'#8c705c','Long buildings'],[1670,'#985c86','Existing rail']]){
  box(x,1683,21,21,col);text(x+35,1701,s,20);
}
text(50,1740,'The curved expressways, Emerald Pond, rail market and Thread Lane remain at their existing addresses. Areas follow road centrelines. Compare parcel detail on the companion drawing.',18,dim);
f('</svg>');writeFileSync('research/district-options.svg',svg);
