// Render T-028 survey and contact sheet from the same scene as its route tests.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
const ink='#163e40',muted='#526b68',paper='#fcfaf4',light='#ced9ce',rust='#aa462c',cream='#fffaf0';
const fix=v=>Number(v.toFixed(2)),fmt=v=>v.toFixed(1);
let buf='';
const add=s=>{buf+=s+'\n'};
const pts=q=>q.map(p=>p.map(fix).join(',')).join(' ');
function start(w,h){
  buf='';
  add('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">');
  rect(0,0,w,h,paper);
}
function rect(x,y,w,h,c,border='none',stroke=1){add('<rect x="'+fix(x)+'" y="'+fix(y)+'" width="'+fix(w)+'" height="'+fix(h)+'" fill="'+c+'" stroke="'+border+'" stroke-width="'+stroke+'"/>')}
function poly(p,c,border='none',stroke=1){add('<polygon points="'+pts(p)+'" fill="'+c+'" stroke="'+border+'" stroke-width="'+stroke+'"/>')}
function line(p,c=light,stroke=1,dash='none'){add('<polyline points="'+pts(p)+'" fill="none" stroke="'+c+'" stroke-width="'+stroke+'" stroke-dasharray="'+dash+'"/>')}
function text(x,y,s,size=18,c=ink,w=400,anchor='start',extra=''){
  const str=String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  add('<text x="'+fix(x)+'" y="'+fix(y)+'" font-family="Helvetica Neue, Arial, sans-serif" font-size="'+size+'" fill="'+c+'" font-weight="'+w+'" text-anchor="'+anchor+'" '+extra+'>'+str+'</text>');
}
function dot([x,y],r,c,border='none',width=1){
  add('<circle cx="'+fix(x)+'" cy="'+fix(y)+'" r="'+fix(r)+'" fill="'+c+'" stroke="'+border+'" stroke-width="'+width+'"/>');
}
const quad=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]],extent=b=>quad(b.u,b.U,b.v,b.V);
function plan({study:s,survey:r,file}){
  start(1740,1560);
  const [x0,z0]=s.origin,C=Math.cos(s.yaw),S=Math.sin(s.yaw),k=2.37;
  const map=([x,z])=>[90+(x-250)*k,162+(z-7298)*k];
  const at=([u,v])=>map([x0+C*u+S*v,z0-S*u+C*v]);
  const box=(u,U,v,V,c)=>poly(quad(u,U,v,V).map(at),c);
  const wall=b=>'#'+s.palette[b.finish||b.color];
  text(56,47,'CITY   /   08      •      SOUTH-EAST EDGE      /      T-028',18,rust,700);
  text(54,102,'Junction 63 to the festival works',49,ink,700);
  text(1685,57,'B5     /     BLOCK STUDY',20,ink,700,'end');
  text(1685,95,'Metres in City coordinates    ·    north up',20,muted,400,'end');
  const x=1249,y=162,h=1104,w=1104;
  rect(90,y,w,h,'#e6eadb');
  add('<defs><clipPath id="plot"><rect x="90" y="162" width="1104" height="1104"/></clipPath></defs><g clip-path="url(#plot)">');
  for(const [i,j,a,b,d] of s.contextPlots)poly(quad(-b/2,b/2,-d/2,d/2).map(([u,v])=>map([i+u*Math.cos(a)+v*Math.sin(a),j-u*Math.sin(a)+v*Math.cos(a)])),'#b5bab1','#f3f0e7');
  poly(quad(210,306,7270,7520).map(map),'#ccdcbf');
  for(const [z] of s.crossings)line([[305,z],[340,z]].map(map),cream,9);
  line([[x0,7280],[x0,7790]].map(map),'#d5d2c5',k*31.6);
  line([[x0,7280],[x0,7790]].map(map),'#7c8582',k*27.6);
  for(const [z,d] of s.crossings)line([[309,z],[340,z]].map(map),cream,d*k,'3 3');
  for(const p of s.mouths)poly(p.map(at),cream);
  for(const b of s.lanes)poly(extent(b).map(at),b.name.endsWith('lane')?'#c8bfa7':'#f9f1dd');
  for(const b of s.paving)poly(extent(b).map(at),b.c==='pond'?'#71b4bc':b.c==='soil'?'#bdaf8e':b.c==='wet'?'#97ad86':b.c==='stone'?'#ded1b7':'#fcf5e5');
  for(const [u,v,H,r] of s.trees)dot(at([u,v]),r*k*.47,H>=9?'#8ca786':'#a5bd8a','#7e9f74',.65);
  box(14,268,-6,6,cream);box(0,268,-3,3,'#7c8582');
  line([[0,0],[268,0]].map(at),cream,1.2,'7 7');
  const {rail,railHalf,piers}=r.existing;
  line(rail.map(map),'#718588',2*k*railHalf);line(rail.map(map),'#c1cac3',2*k*railHalf-3);
  line(rail.map(map),'#546d6e',2,'6 4');
  for(const p of piers)poly(p.cap.map(map),ink);
  for(const [i,z] of r.existing.parkGates)dot(map([i,z]),4,ink,cream,1.5);
  for(const b of r.existing.frontages)dot(map([b.x,b.z]),4,ink,cream,1.5);
  for(const b of s.plots){
    poly(extent(b).map(at),wall(b),ink,1.3);
    const [a,y]=at([(b.u+b.U)/2,(b.v+b.V)/2]);
    const dark=['cream','lime','ochre','shed','glass'].includes(b.finish);
    text(a,y+(b.key==='C8'?-3:4),b.key,b.U-b.u<=7?10:13,dark?ink:cream,700,'middle');
  }
  const {u,v,V}=s.frame;
  poly(extent(s.frame).map(at),ink);
  line([at([u,(v+V)/2]),map([546,7505])],ink,1.2);
  for(const b of s.boxes.filter(b=>b.id==='steps'))poly(extent(b).map(at),wall(b),ink,.22);
  for(const g of s.gates)dot(at(g.p),3.5,cream,ink,1.2);
  const {centre,turnRadius}=s.tests.yard;
  dot(at(centre),turnRadius*k,'none',rust,1.5);
  for(const q of ['trainWest','trainEast']){
    const a=s.shots[q];
    const [u,v]=map([a.x,a.z]),d=q==='trainWest'?-1:1;
    poly([[u+15*d,v],[u,v-7],[u,v+7]],rust,cream,1);dot([u,v],3.8,rust);
  }
  for(const section of s.tests.sections){
    const {z,runs}=section;
    if(z!==7513&&z!==7640)continue;
    const cut=[[r.figures.outer,z],[runs.at(-1)[1],z]].map(map);
    line(cut,cream,3.6);
    line(cut,rust,1.5,'4 5');
    for(const [a,b] of runs)line([[a,z],[b,z]].map(map),rust,3.1);
  }
  function tag(i,j,t,w){
    const [p,q]=map([i,j]);
    rect(p-w/2,q-14,w,27,paper);
    text(p,q+5,t,15,ink,600,'middle');
  }
  tag(277,7373,'Ribbon Grove',113);tag(401,7341,'Costume court',116);
  tag(398,7437,'Stage lane',96);tag(475,7477,'Railway',84);
  tag(278,7539,'Junction 63',96);tag(483,7559,'Clear span',91);
  tag(274,7631,'Housing 33',99);tag(398,7663,'Cargo lane',101);
  tag(417,7747,'Fig orchard',103);tag(617,7414,'Tree nursery',109);
  tag(635,7487,'Festival works',122);tag(528,7503,'Drying frame',112);tag(636,7622,'Basin',69);tag(674,7705,'Seed grove',113);
  text(...map([609,7548]),'Yard',14,ink,600,'middle');
  const [l,t]=map([686,7321]);
  text(l,t-13,'N',17,ink,700,'middle');
  poly([[l,t-5],[l-8,t+25],[l,t+20],[l+8,t+25]],ink);
  rect(934,1194,239,53,cream);line([[956,1222],[956+50*k,1222]],ink,5);
  for(const i of [0,25,50])line([[956+i*k,1213],[956+i*k,1231]],ink,2);
  text(1100,1228,'50 m',19,ink,600);
  add('</g>');
  rect(90,y,w,h,'none',light,1.5);
  for(const {z} of s.tests.sections){
    const a=map([250,z])[1],on=[7513,7640].includes(z),c=on?rust:muted;
    line([[76,a],[93,a]],c,on?2:1);
    text(68,a+5,z,16,c,on?700:400,'end');
  }
  for(const i of [300,400,500,600,700]){
    const a=map([i,7298])[0];
    line([[a,154],[a,162]],muted);
    text(a,146,i,15,muted,400,'middle');
  }
  const result=s.tests;
  text(x,182,'Two joined frontages',28,ink,700);
  const notes=[
    'At the junction, the upper floors run 46 m',
    'on the north and 53 m on the south.',
    'A loft spans the 6 m cart lane. Opposite,',
    'the cargo lane leads to the repair shops.',
    'Beyond the railway, scenery vans turn',
    'in a single 32 m square yard.'
  ];
  notes.forEach((a,i)=>text(x,221+i*27,a,20,muted));
  line([[x,387],[1686,387]],light,2);
  text(x,429,'Built depth at ground level',27,ink,700);
  text(x,461,'West of the rail, from pavement x 339.80',19,muted);
  const cols=[x,x+154,x+250,x+344,x+434];
  ['z','B3 built','Reach','Gaps','Built'].forEach((a,i)=>text(cols[i],510,a,18,ink,700,i?'end':'start'));
  for(const [i,v] of result.sections.entries()){
    const on=v.z===7513||v.z===7640,b=548+i*35;
    if(on)rect(x-8,b-24,451,33,'#f5e3d7');
    [v.z,fmt(v.old.built),fmt(v.outer),fmt(v.gaps),fmt(v.built)].forEach((a,j)=>text(cols[j],b,a,19,on?rust:j===4?ink:muted,on||j===4?700:400,j?'end':'start'));
  }
  text(x,875,'Reach includes the setback and every gap.',19,muted);
  text(x,902,'Built counts only enclosed lengths.',19,muted);
  text(x,929,'B3 uses the earlier uncut footprints.',19,muted);
  line([[x,963],[1686,963]],light,2);
  text(x,1007,'Reading the plan',27,ink,700);
  for(const [i,v] of ['Proposed threshold','Existing gate or shop','Rail viewpoint','Enclosed depth along the cut','Open ground along the cut','Centre path of a 10 m radius turn'].entries()){
    const a=1044+38*i,p=[x+18,a-6];
    if(i<2)dot(p,6,i?ink:cream,ink,1.5);
    if(i===2)poly([[x+8,a+1],[x+8,a-13],[x+28,a-6]],rust);
    if(i===3||i===4)line([[x,a-6],[x+37,a-6]],rust,i===3?4:2,i===3?'none':'4 5');
    if(i===5)dot(p,10,'none',rust,2);
    text(x+56,a,v,19,muted);
  }
  // Orthographic views of both sides, laid out in eastward chainage.
  for(const [x,side,caption] of [[60,-1,'North   /   loft over the stage lane and work terrace'],[903,1,'South   /   four shops before the cargo lane']]){
    const b=1493,k=7.48;
    text(x,1326,caption,24,ink,700);
    const group=s.boxes.filter(o=>o.u>=19&&o.U<=118&&o.v>=-35&&o.V<=35&&Math.sign(o.v)===side)
      .sort((a,b)=>side*((b.V+b.v)-(a.V+a.v)));
    for(const o of group)rect(x+(o.u-19)*k,b-k*(o.Y-.38),k*(o.U-o.u),k*(o.Y-o.y),wall(o),ink,.65);
    line([[x,b],[x+99*k,b]],ink,2);
    for(const p of s.plots.filter(o=>o.u>=19&&o.U<=118&&o.v>=-35&&o.V<=35&&Math.sign(o.v)===side)){
      const pos=x+k*((p.u+p.U)/2-19);
      text(pos,b+25,p.key,16,ink,700,'middle');
      text(pos,b-k*(p.h)-9,fmt(p.h),16,muted,400,'middle');
    }
  }
  text(870,1547,'Height above the 10.38 m bench   /   equal horizontal and vertical scale   /   east at right in both strips',16,muted,400,'middle');
  add('</svg>');
  writeFileSync(file+'.svg',buf);
  execFileSync('rsvg-convert',[file+'.svg','-o',file+'.png']);
}
function sheet({temp,proof,study:s}){
  const w=1936,x=48,g=24;
  start(w,2585);
  text(x,47,'CITY   /   08       •       B5      /      T-028',19,rust,700);
  text(x,107,'From Ribbon Grove to the works yard',51,ink,700);
  text(w-x,54,'MASSING  STUDY',20,ink,700,'end');
  text(w-x,97,'Same survey, road grade and camera positions',22,muted,400,'end');
  let y=150;
  function row(items){
    const width=(w-2*x-(items.length-1)*g)/items.length,h=width*9/16;
    for(const [i,[key,tag,title]] of items.entries()){
      const a=x+i*(width+g),b=readFileSync(join(temp,key+'.png')).toString('base64');
      add('<image x="'+a+'" y="'+y+'" width="'+width+'" height="'+h+'" xlink:href="data:image/png;base64,'+b+'"/>');
      text(a,y+h+31,tag,20,key.startsWith('old')?muted:rust,700);
      text(a+58,y+h+31,title,21,ink,500);
    }
    y+=h+64;
  }
  row([['oldStreet','B3','Earlier footprints extruded at the proposed heights'],['streetAir','B5','Contiguous shops face each other across a 12 m street']]);
  row([['oldJunction','B3','The first shop stands apart from its neighbours'],['junction','B5','North frontage 46 m, south frontage 53 m']]);
  row([['lane','01','The cart route under the paper loft'],['terrace','02','A 32-step stair to the lantern terrace'],['lookout','03','From the terrace toward the cargo lane']]);
  row([['air','04','From housing to nursery across the track'],['railRoad','05','Passing between existing rail supports'],['works','06','One turning yard for the scenery vans']]);
  row([['trainWest','07','Rail view west to the shops and flats'],['trainEast','08','Rail view east to the scenery drying frame'],['garden','09','Straight into the nursery rows']]);
  line([[x,y],[w-x,y]],light,2);
  text(x,y+39,Object.keys(s.tests.routes).length+' round trips     /     '+s.tests.gateChecks.length+' thresholds     /     '+s.tests.support.toLocaleString('en-US')+' road checks',22,ink,700);
  text(w-x,y+39,'Offline study of the test geometry     •     No live world changes',20,muted,400,'end');
  add('</svg>');
  const file=join(temp,'sheet.svg'),png=join(temp,'sheet.png');
  writeFileSync(file,buf);
  execFileSync('rsvg-convert',[file,'-o',png]);
  execFileSync('sips',['-s','format','jpeg','-s','formatOptions','93',png,'--out',join(proof,'sheet.jpg')]);
}
export function drawStudy(args){
  plan(args);
  if(args.temp)sheet(args);
}
