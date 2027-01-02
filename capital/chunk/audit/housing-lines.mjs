// T-041. Reproject staged instance records into the independent B13 site plan.
// Distances along the face increase left to right. The court is at the bottom.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const base=process.argv[2]||'/tmp/astra-b14/passages';
const dir=fileURLToPath(new URL('../../research/',import.meta.url));
const read=p=>JSON.parse(readFileSync(p));
const plan=read(dir+'lease-passages.json'),survey=read(base+'/survey.json');
const mass=read(base+'/after/capital/src/chunk/campus-mass.json');
const changed=read(base+'/after/changes.json');
const near=(a,b,eps=.001)=>assert(Math.abs(a-b)<eps,`${a} vs ${b}`);
const widths=interval=>interval[1]-interval[0];
const f=(x,n=3)=>Number(x.toFixed(n));
const lines=[],plots={};
for(const t of survey.sites){
 const {id}=t,q=plan.sites.find(x=>x.id===id);
 assert.deepEqual(q,t.q);
 const choices=q.bypass?[q.bypass.band]:q.openings;
 for(const [j,[a,b]] of choices.entries()){
  const {walk,service}=q.bypass||q.apron.through[j];
  near(widths(walk),2);near(widths(service),4);near(walk[0],a);near(walk[1],service[0]);near(service[1],b);near(q.depth,13);
  const cut=t.cuts.find(c=>!c.direct&&Math.abs(c.band[0]-a)<.001);
  assert(cut);near(cut.band[1],b);
  const posts=t.posts.filter(([i])=>cut.hits.includes(i));
  const expected=q.arcade?.obstructing.filter(u=>u+.325>a&&u-.325<b)||[];
  assert.equal(posts.length,expected.length);
  posts.forEach(([,x],i)=>near(x,expected[i]));
  const doors=(q.lease?.doors||[]).map(o=>o.clear);
  for(const [l,r] of doors){assert(r<a||l>b);near(r-l,1.78);}
  const panels=(q.lease?.signs||[]).filter(p=>p.u+p.width/2>a&&p.u-p.width/2<b);
  for(const p of panels)assert(p.next+p.width/2<a||p.next-p.width/2>b);
  lines.push({id,a,b,walk,service,posts:posts.map(p=>p[0]),relocate:panels.map(p=>p.index),hits:cut.hits.length});
 }
 if(!changed.sites[id])continue;
 const {origin:[x,z]}=q.frame;
 const rects=changed.sites[id].map(({k,tag,mesh})=>{
  const [X,Y,Z,angle,w,h,d]=mass.data.slice(k*12,k*12+7);
  const along=axis=>(X-x)*axis[0]+(Z-z)*axis[1];
  const u=along(t.U),v=along(t.V);
  const span=axis=>Math.abs(Math.cos(angle)*axis[0]-Math.sin(angle)*axis[1])*w/2+Math.abs(Math.sin(angle)*axis[0]+Math.cos(angle)*axis[1])*d/2;
  const W=mesh==='cyl'?w/2:span(t.U),D=mesh==='cyl'?d/2:span(t.V);
  return {k,tag,u,v,l:u-W,r:u+W,d:v-D,D:v+D,y:Y,H:Y+(mass.volumes[mesh]?.p?Math.max(...mass.volumes[mesh].p.map(p=>p[1])):h)};
 });
 plots[id]={q,t,rects,band:choices[0],get:tag=>rects.filter(r=>r.tag===tag)};
}
assert.equal(lines.length,6);assert.equal(lines.flatMap(x=>x.posts).length,7);
assert.deepEqual(lines.flatMap(x=>x.relocate),[154,196]);
const diner=plots[1674],garden=plots[1677];
function checkRects(p,tag,expected){
 const rows=p.get(tag).sort((a,b)=>a.l-b.l);
 assert.equal(rows.length,expected.length,tag);
 for(const [j,r] of rows.entries())expected[j].forEach((x,i)=>near([r.l,r.r,r.d,r.D][i],x));
}
checkRects(diner,'post',diner.q.arcade.newFrontSupports);
checkRects(diner,'counter top',diner.q.lease.furniture.next);
const sign=diner.q.lease.signs.find(p=>p.index===154);
const [moved]=diner.get('original '+diner.t.signs.find(p=>p.index===154).instance);
near(moved.u,sign.next);near(moved.v,sign.d);
const [a,b]=diner.band;
const soffit=Math.min(...diner.get('hatch light').map(r=>r.y));
const top=Math.max(...diner.get('service passage').map(r=>r.H));
near(soffit-top,3.37);
const [lo,hi]=garden.band;
const [drum]=garden.get('original 203571');
const rings=garden.rects.filter(t=>/^original 20357[2-8]$/.test(t.tag));
assert.equal(rings.length,7);
const gap=lo-Math.max(...rings.map(x=>x.r));
near(gap,1.15);
const original=garden.t.cuts.find(c=>c.direct);
near(lo-original.band[0],10);assert(original.hits.includes(203571));
const hard=lines.at(-1).hits;assert.equal(hard,0);
const fixtures=['table','edge','table base','pot','frame','pass counter','cheek','rear return','post','low return','counter top','original 195678'];
for(const {rects,band:[l,r]} of [diner,garden])for(const s of rects.filter(x=>fixtures.includes(x.tag)))assert(s.r<=l+.001||s.l>=r-.001,`Intrusion at ${s.k}`);
const edges=survey.links.map(({name,occupied})=>({name,count:occupied.length,offsets:[...new Set(occupied.map(c=>c.offset))],trunks:[...new Set(occupied.flatMap(c=>c.objects.map(o=>o[0])))]}));
const out={lines,edges,diner:{soffit:f(soffit),floor:f(top),postCenters:diner.get('post').map(x=>f(x.u)),panel154:f(moved.u)},garden:{shift:f(lo-original.band[0]),balconyGap:f(gap),rings:rings.length,previous:original.hits,hard}};
console.log(out.diner,out.garden);
const ink='#17383e',muted='#49656a',sea='#a2cdd3',mint='#c2dfc3',rust='#aa412c',gold='#f7c46f',paper='#faf9f3',light='#e5eae4';
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1170" viewBox="0 0 1600 1170"><g font-family="Helvetica Neue,Arial,sans-serif">`;
function text(x,y,s,size=20,color=ink,weight=400,anchor='start'){svg+=`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}" font-weight="${weight}">${s}</text>`;}
function box(x,y,w,h,c,b='none'){svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${b}" stroke-width="1.5"/>`;}
function line(x,y,a,b,c=ink,w=2,dash=''){svg+=`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;}
function circ(x,y,r,c,b=ink){svg+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="2"/>`;}
box(0,0,1600,1170,paper);
box(0,0,1600,126,ink);
text(55,51,'CITY    /    08      +      HOUSING    /    41',19,'#94c9c9',650);
text(55,101,'Six routes through the housing courts',43,paper,700);
text(1544,78,'Ground plans   •   metres',23,paper,500,'end');
for(const [x,title,subtitle,plot,start] of [[55,'1674   /   Diner','Split the counter and keep the kitchen open.',diner,25.5],[830,'1677   /   Plant exchange','Keep all seven rings. Move the path east.',garden,19.5]]){
 const {q,t,rects,band:[l,r]}=plot,scale=28;
 const X=u=>x+(u-start)*scale,Y=d=>642-d*scale;
 const zone=(lo,hi,d,D,c,b='none')=>box(X(lo),Y(D),(hi-lo)*scale,(D-d)*scale,c,b);
 const draw=(o,c,b)=>zone(Math.max(start,o.l),Math.min(start+25.5,o.r),o.d,o.D,c,b);
 const label=(u,d,s,size=18,c=ink)=>text(X(u),Y(d),s,size,c,600,'middle');
 text(x,179,title,31,ink,700);
 text(x,213,subtitle,22,muted);
 line(x,258,x+714,258,muted,1);
 for(let i=Math.ceil(start/5)*5;i<start+25.5;i+=5){line(X(i),250,X(i),267,muted,1);label(i,14.17,i+' m',16,muted);}
 zone(start,start+25.5,0,13,plot===garden?'#e4eddc':light,'#a6b4ad');
 zone(l,l+2,0,13,mint);zone(l+2,r,0,13,sea);
 line(X(l+2),Y(13),X(l+2),Y(0),ink,1.5,'9 7');
 for(const [m,w] of [[l+1,'2 m'],[r-2,'4 m']])label(m,11.7,w,18);
 if(plot===diner){
  for(const o of rects){
   if(o.l>=start+25.5||o.r<=start)continue;
   if(o.tag==='original 197200')draw(o,'#ced6d1');
   if(['post','rear return','cheek','low return'].includes(o.tag))draw(o,ink);
   if(['counter top','pass counter'].includes(o.tag))draw(o,gold,ink);
  }
  for(const [i,u] of t.posts)if(u>start&&u<start+25.5)zone(u-.325,u+.325,.025,.775,i===197999?rust:ink);
  for(const [left,right] of q.lease.doors.map(o=>o.clear))if(left>=start&&right<start+25.5)zone(left,right,3,3.2,'#22675d');
  zone(moved.l,moved.r,7.985,8.16,rust);
  label(29.9,10.24,'Rear wall');label(45.9,10.24,'Rear wall');
  label(29.9,5.4,'Meal hatch');label(46,5.4,'Meal hatch');
  label(29.9,8.65,'Panel 154',17,rust);
  label(43.4,2,'Staff entry',17);
  line(X(l+3),Y(.78),X(l+3.4),Y(1.12),rust,1);label(l+4,1.25,'Removed',15,rust);
  label(l+4,6,'3.37 m',19);label(l+4,5.27,'clear above',16);
 }else{
  circ(X(drum.u),Y(drum.v),(rings[0].r-rings[0].l)*scale/2,'#98ad9f');
  circ(X(drum.u),Y(drum.v),(drum.r-drum.l)*scale/2,'#dce2db');
  for(const u of original.band)line(X(u),Y(0),X(u),Y(13),rust,2,'8 7');
  label(drum.u,6.64,'Tower',20);label(drum.u,5.84,'Ø 9.30 m',16);
  label(drum.u,9.8,'Old line',17,rust);
  for(const o of rects)if(['table','pot','catchment'].includes(o.tag))draw(o,o.tag==='pot'?rust:o.tag==='table'?gold:'#61959b',ink);
  line(X(rings[0].r),Y(6.5),X(l),Y(6.5),ink,2);
  line(X(rings[0].r+.56),Y(6.5),X(rings[0].r+.56),Y(9.3),ink,1);
  label(rings[0].r+.56,9.6,gap.toFixed(2)+' m',17);
  label(r+2.45,.42,'Potting',17);
 }
 line(x,644,x+714,644,ink,2);
 text(x,678,'COURT    /    d 0',17,muted,650);
 text(x+714,678,'REAR EDGE    /    d 13',17,muted,650,'end');
}
box(55,709,25,18,mint,muted);text(93,725,'Footway',19);
box(238,709,25,18,sea,muted);text(276,725,'Service',19);
box(410,709,25,18,gold,muted);text(448,725,'Counters and tables',19);
text(830,725,'The two plans share a scale. Each starts at its own court.',20,muted);
line(55,752,1544,752);
text(55,799,'Existing obstructions',28,ink,700);
text(55,831,'Solid objects include posts. Measurements run along each frontage.',19,muted);
for(const [x,s] of [[55,'Site'],[290,'Opening'],[530,'Solids'],[650,'Posts'],[760,'Move panel']])text(x,875,s,18,muted,600);
for(const [i,o] of lines.entries()){
 const y=911+i*37;
 if(o.id===1674||o.id===1677)box(50,y-25,849,34,'#e1ece5');
 text(55,y,o.id+'   '+['Radio west','Radio east','Diner','Housing','Repair','Tower'][i],19,ink,600);
 text(290,y,o.a.toFixed(3)+' – '+o.b.toFixed(3),19);
 text(530,y,String(o.hits));text(650,y,String(o.posts.length));text(760,y,o.relocate.join()||'—');
}
line(934,781,934,1117,muted,1);
text(974,799,'Outdoor links remain open for review',26,ink,700);
text(974,838,'Tree trunks touch the right edge at +2.9 m.',21,muted);
text(974,869,'Centre and both 1.5 m offsets are clear.',21,muted);
for(const [j,e] of edges.entries()){
 const y=919+j*43;
 text(974,y,e.name[0].toUpperCase()+e.name.slice(1),21);
 text(1544,y,e.count?e.count+' contacts':'clear',21,e.count?rust:ink,600,'end');
}
text(974,1110,'Probe spacing ≤ 0.20 m. Contacts can repeat a tree.',19,muted);
svg+='</g></svg>';
writeFileSync(dir+'housing-lines.json',JSON.stringify(out,null,2)+'\n');
writeFileSync(dir+'housing-lines.svg',svg+'\n');
execFileSync('/opt/homebrew/bin/rsvg-convert',[dir+'housing-lines.svg','-o',dir+'housing-lines.png']);
