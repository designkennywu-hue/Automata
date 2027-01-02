// City 8 · T-025 · flat proposal only. Run from capital/ with Node and rsvg-convert.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {load} from './load.mjs';
const {world:w,height,VERT,INDEX,MESH,W}=await load('city',8);
const {T,P,H}=w, line=H.rail, park=P[32].publicPark, hub=T.V[63], X=hub.x,Z=hub.z;
const {abs,min,max,sin,cos,hypot}=Math;
const n=(x,d=2)=>+x.toFixed(d),sub=([x,z],[a,b])=>[x-a,z-b],len=(p,q)=>hypot(...sub(p,q));
const rect=(x,z,b,d)=>[[x,z],[x+b,z],[x+b,z+d],[x,z+d]],pairs=p=>p.slice(1).map((q,i)=>[p[i],q]);
const cycle=p=>[...p,p[0]],cross=([x,z],[u,v])=>x*v-z*u;
const from=(p,a,b)=>{
  const [u,v]=sub(b,a),[x,z]=sub(p,a),t=max(0,min(1,(u*x+v*z)/(u*u+v*v||1)));
  return hypot(x-t*u,z-t*v);
};
function gap([a,b],[c,d]){
  const u=sub(b,a),v=sub(d,c),p=sub(c,a),k=cross(u,v);
  if(k&&[cross(p,u)/k,cross(p,v)/k].every(t=>t>=0&&t<=1))return 0;
  return min(from(a,c,d),from(b,c,d),from(c,a,b),from(d,a,b));
}
const near=(p,q)=>min(...pairs(p).flatMap(e=>pairs(q).map(f=>gap(e,f))));
const rotation=(x,z,a,b,d)=>rect(-b/2,-d/2,b,d).map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]);
const rail=line.xz.filter(([x,z])=>z>7170&&z<7880);
const piers=w.solids.filter(([m,x,y,z,a,b,h,d])=>m==='splay'&&x>370&&z>7200&&z<7850&&abs(d-8.84)<.001)
.map(([,x,y,z,a,b,h,d])=>{
  assert(w.solids.some(([m,u,g,v,,s,,t])=>m==='box'&&u===x&&v===z&&s===1.9&&t===2.6));
  return {x,z,cap:rotation(x,z,a,b,d),capBottom:y,shaft:rotation(x,z,a,1.9,2.6)};
}).sort((a,b)=>a.z-b.z);
const i=piers.findIndex(p=>p.z>Z),bracket=piers.slice(i-1,i+1);
assert.equal(bracket.length,2);
const midpoint=key=>(bracket[0][key]+bracket[1][key])/2;
const slope=(midpoint('z')-Z)/(midpoint('x')-X),factor=hypot(1,slope),at=x=>[x,Z+slope*(x-X)];
const outer=X+15.8,mouth=X+13.8,terminal=622;
const axis=[at(X),at(terminal)],old=[[344,7500],[570,7500]];
const side=p=>cross([1,slope],sub(p,axis[0]))/factor;
const railSeg=pairs(rail).find(([p,q])=>side(p)*side(q)<=0);
const [a,b]=railSeg;
const hit=at(a[0]+(b[0]-a[0])*side(a)/(side(a)-side(b)));
const supportGap=(route,width,part)=>min(...piers.map(p=>near(route,cycle(p[part]))))-width/2;
const cap=supportGap(axis,12,'cap'),shaft=supportGap(axis,12,'shaft');
const failed=supportGap(old,12,'cap');
assert(cap>4&&shaft>5&&failed<0);
const base=height(...hit),roadY=W.floor(X,Z,base+.4,.08);
assert(abs(roadY-10.02)<.001&&abs(W.floor(X+14,Z,10.4,.08)-10.17)<.001);
const profile=[[X,10.02],[mouth,10.02],[398,10.36],[553,10.1],[terminal,10.32]];
const roadLevel=x=>{
  const [[a,y],[b,v]]=pairs(profile).find(([[a],[b]])=>x>=a&&x<=b);
  return y+(x-a)*(v-y)/(b-a);
};
const grades=pairs(profile).map(([[a,y],[b,h]])=>100*(h-y)/(factor*(b-a)));
assert(max(...grades.map(abs))<.6);
// Use the rendered flange as well as the centreline (the slab alone is too high).
const deckVerts=[];
for(const kind of ['steel','deck']){
  const m=MESH[kind];
  for(let i=m.first;i<m.first+m.count;i++){
    const j=INDEX[i]*6,x=VERT[j],y=VERT[j+1],z=VERT[j+2];
    if(abs(x-hit[0])<18&&abs(z-hit[1])<22)deckVerts.push([x,y,z]);
  }
}
const soffit=min(...deckVerts.map(p=>p[1]));
const deckY=H.high(line,H.project(line,hit).s);
assert(abs(soffit-(deckY-1.45))<.002);
const maxPaving=max(roadLevel(hit[0]-12),roadLevel(hit[0]+12))+.15;
const clearance=soffit-maxPaving;
assert(clearance>5.7);
const axisPoints=xs=>xs.map(x=>at(x));
const duct=axisPoints([outer,550]).map(([x,z])=>[x,z-4.5*factor]);
const ductGap=supportGap(duct,2,'shaft');
assert(ductGap>5);
// Keep the low point and its gravity lateral on the field side of the viaduct.
const grate=[553,at(553)[1]+3*factor],outfall=[580,7603];
const lateral=[grate,[580,grate[1]],outfall],drainLength=pairs(lateral).reduce((s,[p,q])=>s+len(p,q),0);
const drainSlope=100*(9.4-9.06)/drainLength;
assert(drainSlope>.35&&near(lateral,rail)>24);
const roads=[
  ['Crossing',12,axis],
  ['Costume court',6,[[mouth,7300],[391,7300],[411,7320],[411,7374],[388,7397],[mouth,7397]]],
  ['Lantern lane',6,[at(382),[382,7493],[398,7477],[432,7477],[460,7505],at(460)]],
  ['Cargo lane',6,[at(389),[389,7576],[402,7589],[454,7589],[469,7604],[469,7649],[450,7668],[mouth,7668]]],
  ['Scenery loop',8,[at(550),[550,7482],[566,7466],[622,7466],[638,7482],[638,at(622)[1]-16],at(622)]]
].map(([id,width,path])=>({id,width,path}));
for(const r of roads.slice(1)){
  for(const p of [r.path[0],r.path.at(-1)])assert(abs(p[0]-mouth)<.001||from(p,...axis)<.001);
  assert(supportGap(r.path,r.width,'cap')>5);
}
// Every door has a link to a lane or the old outside pavement. Positions are game metres.
const sites=[
  ['A1','Costume alterations and two floors of flats',352,7313,20,22,10.6,3,[[362,7313],[362,7300]]],
  ['A2','Instrument hire and three floors of homes',352,7352,17,32,13.5,4,[[355,7384],[355,7397]]],
  ['A3','Case maker',382,7350,17,24,7.2,1,[[399,7362],[411,7362]]],
  ['B1','Lantern shop and four floors of flats',353,7491,19,37,16.4,5,[[363,7528],at(363)]],
  ['B2','Paper seller and two floors of homes',392,7505,26,21,10.6,3,[[405,7526],at(405)]],
  ['B3','Frame workshop',428,7501,19,25,7.2,1,[[440,7526],at(440)]],
  ['C1','Cycle intake and three floors of homes',354,7563,20,22,13.5,4,[[363,7563],at(363)]],
  ['C2','Tailor and two floors of homes',353,7600,23,29,10.6,3,[[353,7612],[outer,7612]]],
  ['C3','Returned crate wash',396,7603,28,17,7.2,1,[[411,7603],[411,7589]]],
  ['C4','Cargo cycle repair',440,7627,18,25,7.2,1,[[458,7641],[469,7641]]],
  ['D1','Fig growers’ stall',358,7703,19,16,5.2,1,[[358,7710],[outer,7710]]],
  ['E1','Set assembly hall',569,7502,46,31,8.6,1,[[587,7533],at(587)]],
  ['E2','Mobile riser store',565,7477,31,15,7.2,1,[[581,7477],[581,7466]]],
  ['E3','Tree nursery and potting house',658,7486,17,28,5.6,1,[[658,7502],[638,7502]]]
].map(([id,use,x,z,b,d,h,floors,door])=>({id,use,x,z,b,d,h,floors,door,poly:rect(x,z,b,d)}));
const rim=[[outer,7280],[outer,7770]];
for(const s of sites){
  const edge=cycle(s.poly),[p,q]=s.door;
  s.deckGap=near(edge,rail)-line.half;
  s.roadGap=min(...roads.map(r=>near(edge,r.path)-r.width/2));
  assert(s.deckGap>15&&s.roadGap>2.5&&s.x>outer+10,s.id+' setback '+s.roadGap);
  assert(min(...pairs(edge).map(seg=>from(p,...seg)))<.001);
  assert([rim,...roads.map(r=>r.path)].some(path=>pairs(path).some(seg=>from(q,...seg)<.001)));
  for(const t of sites)if(t!==s){
    assert(s.x>=t.x+t.b||s.x+s.b<=t.x||s.z>=t.z+t.d||s.z+s.d<=t.z);
    assert(near(s.door,cycle(t.poly))>1.5);
  }
}
const fields=[
 ['lantern lawn',[[349,7415],[405,7409],[435,7423],[427,7462],[393,7466],[348,7458]]],
 ['fig orchard',[[391,7685],[463,7683],[518,7716],[487,7769],[403,7758]]],
 ['root stock',[[514,7334],[609,7303],[690,7332],[670,7446],[576,7451],[532,7427]]],
 ['shade trees',[[690,7409],[769,7432],[755,7517],[687,7529]]],
 ['rain garden',[[574,7590],[605,7578],[670,7590],[689,7625],[642,7657],[580,7629]]],
 ['mother grove',[[593,7652],[651,7671],[705,7646],[752,7678],[723,7748],[627,7781],[590,7724]]]
].map(([id,poly])=>({id,poly}));
for(const f of fields){
  assert(near(cycle(f.poly),rail)>line.half+10,f.id+' buffer');
  assert(roads.every(r=>near(cycle(f.poly),r.path)>r.width/2),f.id+' road');
  assert(sites.every(s=>near(cycle(f.poly),cycle(s.poly))>0),f.id+' buildings');
}
const spurs=[
  [[305.598,7344.054],[397,7344],[411,7344]],[[outer,7440],[382,7440],[422,7455],[422,7477]],
  [[outer,7607],[346,7607],[346,7594],[382,7594],[389,7576]],[[outer,7691.8],[400,7691.8],[423,7668]],
  [[595,7466],[595,7404],[655,7380]],[[634,7478],[703,7478],[741,7463]],
  [at(604),[604,7565],[679,7578],[702,7628],[677,7685],[636,7742]]
];
for(const path of spurs)for(const s of sites)assert(near(path,cycle(s.poly))>=1.5,s.id+' walk');
const westDepths=[7320,7380,7440,7513,7574,7612,7640,7710,7750].map(z=>{
  const right=max(outer,...sites.filter(s=>s.x<hit[0]&&z>=s.z&&z<=s.z+s.d).map(s=>s.x+s.b));
  return {z,depth:right-outer};
});
const frontages=w.retail.filter(q=>q.x>290&&q.z>7559&&q.z<7770).map(({id,use,x,z})=>({id,use,x,z}));
assert.equal(frontages.length,5);
const allRetail=w.retail.filter(q=>q.x>33&&q.x<306&&q.z>7559&&q.z<7785);
const parkGates=park.gates.filter(([x])=>x>305);
const frontPlots=w.log.plots.filter(([x,z])=>x>=0&&z>=7540).map(p=>rotation(...p));
assert(frontPlots.every(poly=>max(...poly.map(([x])=>x))<mouth));
// Offset crossings to fit the gaps between planted kerbside bays. Check the
// existing pavement and carriageway as far as the shop-side property line.
const crossings=[[7344.054,6.6],[7607,3.2],[7691.8,2.8]].map(([z,width])=>{
  const curb=X-13.8,landings=[[curb-4.6,z],[outer,z]];
  const edgeGap=min(...w.solids.flatMap(([m,x,y,v,a,b,h,d])=>{
    if(x<=curb-4.6||x>outer+5||abs(v-z)>30||y>13||y+h<=10.17)return [];
    const dist=m==='pine'||m==='leaf'?from([x,v],...landings)-max(b,d)/2:
      near(landings,cycle(rotation(x,v,a,b,d)));
    return [dist-width/2];
  }));
  assert(edgeGap>0,z+' landing obstruction '+edgeGap);
  return {z,width,landings,edgeGap};
});
const mouths=[7300,7397,at(mouth)[1],7668];
const obstacles=w.solids.filter(([,x,y,z,,b,h,d])=>y<15&&y+h>10&&
  abs(x-outer)<hypot(b,d)/2+3&&mouths.some(q=>abs(q-z)<hypot(b,d)/2+6));
assert(!obstacles.length,'Check rim furniture '+JSON.stringify(obstacles.slice(0,3)));
const figures={cap,shaft,failed,hit,deckY,soffit,maxPaving,clearance,oldRoadX:X,outer,mouth,
  axisLength:len(...axis),grades,ductGap,drainLength,drainSlope,
  minBuildingToDeck:min(...sites.map(t=>t.deckGap)),minBuildingToRoad:min(...sites.map(t=>t.roadGap)),
  minBuildingToRimWalk:min(...sites.map(t=>t.x-outer)),westDepths,retailCount:allRetail.length,
  plots:frontPlots.length,footprintArea:sites.reduce((a,t)=>a+t.b*t.d,0)};
console.log(figures);
// Draw both cuts from the same coordinates. The backdrop on A is the north
// frontage up to 46 m behind the road, not buildings standing in the carriageway.
const path='research/edge-section';
const data={scope:'Proposal only, City 8. Coordinates in metres with x east, z south, y up. Widths are complete reservations.',
  existing:{park:park.name,parkGates,frontages,rimCentre:[X,Z],rail,railHalf:line.half,piers,bracket,base,old},
  proposed:{roads,sites,fields,spurs,crossings,profile,duct,ductWidth:2,lateral,inverts:[9.4,9.06],grate,outfall},figures};
writeFileSync(path+'.json',JSON.stringify(data,(k,v)=>typeof v==='number'?n(v,5):v,2)+'\n');
const ink='#183337',text='#354944',mute='#52675f',paper='#faf8f0',earth='#e8ebd8',railInk='#744561',
  roadInk='#c6542b',ochre='#ce723b',teal='#25736e',field='#a5bf82',blue='#267f98',light='#c7d1c6';
const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="2020" height="1660" viewBox="0 0 2020 1660" font-family="Helvetica Neue,Arial,sans-serif">',
  '<title>Ribbon Grove · the working edge. City 8 map, road section and rail clearance.</title>',
  '<desc>Proposed road running east from junction 63, passing beneath the existing railway and turning through a scenery yard and tree nursery. All heights in metres.</desc>'];
const add=s=>svg.push(s);
const points=p=>p.map(q=>q.map(t=>n(t,3)).join(',')).join(' ');
const polygon=(p,c,stroke='none',sw=0,attr='')=>add('<polygon points="'+points(p)+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+attr+'/>');
const box=(x,z,b,d,...args)=>polygon(rect(x,z,b,d),...args);
const dot=(x,y,r,c,edge='none',sw=0)=>add('<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+sw+'"/>');
const pipe=(p,c,b=1,dash='',attr='')=>add('<polyline points="'+points(p)+'" stroke="'+c+'" stroke-width="'+b+'" fill="none" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'" ':'')+attr+'/>');
const label=(x,y,s,size=20,c=ink,bold=400,align='start',attr='')=>add('<text x="'+n(x)+'" y="'+n(y)+'" fill="'+c+'" font-weight="'+bold+'" text-anchor="'+align+'" font-size="'+size+'" '+attr+'>'+s+'</text>');
const tag=(x,y,s,c=teal)=>label(x,y,s,16,c,700,'start','letter-spacing="2"');
const rule=(x,y,w,c=light)=>pipe([[x,y],[x+w,y]],c,1.5);
const pin=(x,y,id,c=ink)=>{dot(x,y,16,c,paper,2);label(x,y+6,id,18,paper,700,'middle')};
const defs='<defs><clipPath id="plan"><rect x="60" y="189" width="1250" height="952"/></clipPath>'+
  '<pattern id="glass" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1H5" stroke="#dbe5de" stroke-width=".7"/></pattern></defs>';
add(defs);
box(0,0,2020,1660,paper);
tag(60,46,'CITY    /    SOUTHEAST    +    T–025');
label(58,116,'The working edge of Ribbon Grove',55,ink,700);
label(62,156,'A street through the railway span gives the festival stage a workshop and the city a tree nursery.',24,mute);
label(1960,54,'B3    /    CITY 8',24,ink,700,'end');
label(1960,98,'PLAN   +   SECTIONS',17,teal,700,'end');
label(1960,129,'Proposal    ·    game metres',19,mute,400,'end');
const scale=1.55,tx=70,tz=189-7220*scale;
const px=x=>tx+x*scale,py=z=>tz+z*scale;
add('<g clip-path="url(#plan)"><g transform="translate('+tx+' '+tz+') scale('+scale+')">');
box(-20,7200,840,670,earth);
let state=89;
const roll=()=>((state=state*16807%2147483647)/2147483647);
const crown=(x,z,r,deep=false)=>{
  dot(x+r*.2,z+r*.23,r,deep?'#7b9c65':'#aec092');
  dot(x,z,r,deep?'#92b378':'#c2d1a3',deep?'#789b64':'#adbf90',.42);
  dot(x-.27*r,z-.31*r,r*.49,deep?'#a2c384':'#ccdaaf');
};
for(const [x,z,rx,rz,count] of [[398,7256,38,21,37],[515,7282,61,22,60],[723,7310,58,49,88],
 [737,7386,44,26,45],[774,7548,42,29,48],[763,7762,70,39,90],[595,7814,57,28,49],
 [531,7803,34,24,24],[371,7783,38,24,42],[475,7710,31,27,22],[494,7664,14,33,19],
 [456,7585,20,10,15],[390,7420,16,8,10],[688,7710,53,28,25],[696,7562,36,14,15]]){
  for(let k=0;k<count;k++){
    const t=roll()*Math.PI*2,v=Math.sqrt(roll()),u=x+cos(t)*v*rx,w=z+sin(t)*v*rz;
    const r=3.5+4.3*roll();
    if(u-r<341||min(...pairs(rail).map(e=>from([u,w],...e)))<16+r||
      roads.some(q=>pairs(q.path).some(e=>from([u,w],...e)<q.width/2+r+2)))continue;
    crown(u,w,r,k%4===0);
  }
}
// Draw the actual west street, plot, gate and footpath geometry.
for(const c of [P[17],P[18],P[32],P[33]]){
  polygon(c.p,'#d0d3ca');
  polygon(c.kerb,'#f4f3e9');
  polygon(c.lot,c.k===32?'#c6d9aa':'#ebe8d9');
}
box(X,7251,13.8,546.2,'#d0d3ca');
box(mouth,7251,2,546.2,'#f5f3eb');
pipe([[X,7251],[X,7797]],'#fffefa',.85,'8 6');
pipe([P[33].p[0],P[33].p[1]],'#fffefa',.85,'8 6');
for(const p of park.paths)pipe(p.points,'#f8f6e8',p.width,'','stroke-linecap="round"');
for(const p of parkGates)dot(...p,3.4,paper,teal,1);
for(const poly of frontPlots)polygon(poly,'#abb6ae','#8d9b91',.52);
for(const [x,z,a,b,d] of w.log.plots.filter(([x,z])=>z<7250&&z>7160&&x>0))polygon(rotation(x,z,a,b,d),'#bcc5bb','#9aaa9e',.5);
for(const [mesh,x,,z,,b,,d] of w.solids){
  if(!['leaf','pine'].includes(mesh)||x<33||x>305||z<7274||z>7522)continue;
  crown(x,z,min(5,(b+d)/4));
}
for(const {x,z} of allRetail)dot(x,z,1.75,'#61432d',paper,.54);
for(const {x,z} of frontages)dot(x,z,3.8,'#774435',paper,1.2);
const stage=w.places.find(([name])=>name==='Ribbon Grove stage');
assert(stage);
dot(stage[1],stage[2],5.5,ink,paper,1.4);
for(const f of fields){
  const {id,poly:p}=f,fill=id==='rain garden'?'#a9d2c9':id==='lantern lawn'?'#c1d799':'#c7d59f';
  polygon(p,fill,'#87a477',.8);
  if(id==='rain garden'){
    polygon([[584,7605],[612,7589],[661,7599],[670,7620],[640,7642],[591,7619]],'#7bb5bd','#589aa3',1);
    continue;
  }
  if(id==='lantern lawn')continue;
  const inside=q=>pairs(cycle(p)).every(([a,b])=>cross(sub(b,a),sub(q,a))>=0);
  for(let x=366;x<800;x+=id==='root stock'?11:14)for(let z=7280;z<7808;z+=14){
    const q=[x+.16*((z-7290)%70),z+.1*(x%40)];
    if(id==='mother grove'?(q[0]<610||q[0]>719||z<7688||z>7746):!inside(q))continue;
    if(id==='root stock')box(q[0]-3,q[1]-5,6,11,'#96b578');
    crown(...q,id==='root stock'?2.9:4.3,true);
  }
}
const aprons=[rect(350,7336,54,14),rect(350,7486,102,47),rect(348,7557,34,34),rect(391,7599,72,58),
  rect(558,7472,71,66),rect(647,7480,34,42),rect(350,7698,35,26)];
for(const p of aprons)polygon(p,'#e7d8b8');
for(const r of roads){
  pipe(r.path,r.id==='Crossing'?'#cc9b73':'#ad9478',r.width+1.1);
  pipe(r.path,'#fff8e7',r.width);
  if(r.id==='Crossing'){
    pipe(r.path,roadInk,6);
    pipe(r.path,'#fffbea',.7,'5 4');
  }
}
for(const p of spurs)pipe(p,'#fffcf2',3.2);
for(const p of spurs.slice(0,1))pipe(p,'#fffcf2',6.6);
for(const {z,width,landings} of crossings){
  pipe(landings,paper,width);
  for(let x=311;x<=337;x+=3.5)box(x,z-width/2,1.6,width,'#a39e8e');
}
for(const t of sites){
  const c=t.floors>1?teal:t.id==='D1'?'#a96c36':ochre;
  pipe(t.door,'#fffaf0',3);
  polygon(t.poly.map(([x,z])=>[x+1.9,z+2.6]),'#a8aa8c');
  polygon(t.poly,c,ink,.55);
  if(t.floors===1){
    const pitch=t.id==='E3'?3:7;
    for(let x=t.x+pitch;x<t.x+t.b;x+=pitch)pipe([[x,t.z],[x,t.z+t.d]],'#f6d3af',.6);
    pipe([[t.x,t.z+t.d/2],[t.x+t.b,t.z+t.d/2]],'#fff1cf',.9);
  }else{
    box(t.x+2,t.z+2,t.b-4,t.d-4,'none','#91bdb4',.5);
    box(t.x+t.b-7,t.z+3,4,6,'#478d87');
  }
  dot(...t.door[0],1.6,paper,ink,.7);
}
pipe(duct,blue,1.65,'3 2');
pipe(lateral,blue,1.75);
dot(...grate,2.35,blue,paper,.5);
dot(...outfall,2.35,blue,paper,.5);
pipe(rail,'#bea9ae',line.half*2+1.2);
pipe(rail,'#e9deda',line.half*2);
for(const r of [-2.35,2.35]){
  const offset=rail.map(q=>H.at(line,H.project(line,q).s,r));
  pipe(offset,railInk,2);
  pipe(offset,paper,.65,'1.5 2.5');
}
for(const p of piers){
  polygon(p.cap,railInk);polygon(p.shaft,paper);
}
pipe([at(481),at(522)],roadInk,1.4,'3 2');
add('</g>');
const mapLabel=(x,z,s,size=17,c=ink,align='middle')=>label(px(x),py(z),s,size,c,650,align,'paint-order="stroke" stroke="'+paper+'" stroke-width="4" stroke-linejoin="round"');
const key=(x,z,id,c=ink)=>pin(px(x),py(z),id,c);
mapLabel(122,7307,'Ribbon Grove',26);
mapLabel(121,7326,'Park 32   ·   retained',17,mute);
mapLabel(159,7404,'Bandstand',18);
pipe([[px(161),py(7391)],[px(182),py(7363)]],ink,1);
mapLabel(169,7485,'Festival paths',17,mute);
mapLabel(138,7661,'Housing 33',25);
mapLabel(138,7682,'36 shop addresses kept',18,mute);
mapLabel(240,7578,'5 on this side',15);
pipe([[px(254),py(7584)],[px(295),py(7593)]],'#774435',1);
mapLabel(219,7537,'Existing approach',16);
mapLabel(368,7286,'Costume court');
mapLabel(392,7433,'Lantern lawn',17);
mapLabel(398,7687,'Bakery path',16);
mapLabel(449,7741,'Fig orchard',17);
mapLabel(605,7369,'Tree nursery',21);
mapLabel(608,7391,'Root stock',16,mute);
mapLabel(740,7462,'Shade trees',15);
mapLabel(598,7455,'Scenery yard',17);
mapLabel(632,7613,'Rain garden',17);
mapLabel(656,7715,'Seed grove',17);
mapLabel(718,7739,'→ woods',16,mute);
mapLabel(477,7307,'Railway',18,railInk);
mapLabel(524,7759,'Pier line',16,railInk);
mapLabel(522,7485,'B',17,railInk);
mapLabel(555,7601,'B′',17,railInk);
pipe([[px(512),py(7483)],[px(483),py(7483)],[px(520),py(7600)],[px(544),py(7600)]],railInk,1.3,'5 5');
key(338,7531,'A',roadInk);key(638,7548,'A′',roadInk);
for(const [x,z,id] of [[384,7330,'1'],[414,7490,'2'],[423,7636,'3'],[399,7714,'4'],[613,7490,'5']])key(x,z,id);
mapLabel(287,7501,'Jct 63',15);
pipe([[px(286),py(7505)],[px(X),py(Z)]],ink,1.3);
dot(px(X),py(Z),4.5,paper,roadInk,2);
box(78,1040,258,81,paper,light,1);
label(96,1067,'0',15);label(168,1067,'50',15);label(243,1067,'100 m',15);
box(99,1081,77.5,9,ink);box(176.5,1081,77.5,9,'none',ink,1.5);
polygon([[308,1070],[300,1098],[308,1094],[316,1098]],ink);
label(308,1062,'N',15,ink,700,'middle');
add('</g>');
box(60,189,1250,952,'none','#c2cbbd',1);
const rx=1350;
tag(rx,207,'FROM STAGE TO SEED GROVE');
rule(rx,224,610);
const parts=[
  ['Bandstand gate','Costume repair, case making and instrument hire','face the east gate across a shared court.'],
  ['Lantern shop','Step from five storeys to three, then one.','Keep the rehearsal lawn open to the grove.'],
  ['Return yard','Cycle repair and crate washing serve the shops.','Keep the bakery and diner on the old street.'],
  ['Orchard walk','A single growers’ stall leads to fig trees.','Depth falls from 118 m to 37 m, then to zero.'],
  ['Festival works','A loop serves the scenery hall and riser store.','The path continues to young trees and rain beds.']
];
for(const [i,[title,a,b]] of parts.entries()){
  const y=262+94*i;
  pin(rx+17,y-6,i+1);label(rx+50,y,title,23,ink,700);
  label(rx+50,y+26,a,20,text);label(rx+50,y+50,b,20,text);
}
rule(rx,705,610);
tag(rx,742,'B–B′    /    LOOKING EAST UNDER THE TRACK');
label(rx,777,'28 m between piers',28,ink,700);
label(1958,776,'Along rail    ·    true scale',17,mute,400,'end');
const fx=1654,fy=960,ss=17.2;
const by=h=>fy-(h-10)*ss,bb=x=>fx+x*ss;
const chord=len([bracket[0].x,bracket[0].z],[bracket[1].x,bracket[1].z]);
const skew=(side([bracket[1].x,bracket[1].z])-side([bracket[0].x,bracket[0].z]))/chord;
box(rx,fy,610,33,'#dddbc7');
box(rx,by(deckY),610,1.45*ss,railInk);
box(rx,by(deckY),610,ss*.42,'#ab8193');
pipe([[rx,by(deckY)-5],[rx+610,by(deckY)-5]],railInk,3);
for(const s of [-1,1]){
  const x=bb(s*chord/2);
  box(x-.95*ss,by(14.95),1.9*ss,by(8.1)-by(14.95),'#9a8992');
  polygon([[x-1.05*ss,by(16.15)],[x+1.05*ss,by(16.15)],[x+ss*.65,by(14.45)],[x-ss*.65,by(14.45)]],railInk);
}
const width=ss*6/skew,q=roadLevel(hit[0]);
box(fx-width,by(q)-.15*ss,width*2,.15*ss+8,'#e5c095');
box(fx-width/2,by(q),width,8,roadInk);
pipe([[fx,by(q)],[fx,by(soffit)]],ink,1.35,'4 3');
for(const h of [q,soffit])rule(fx-5,by(h),10,ink);
box(fx-52,by(13.87),104,42,paper);
label(fx,by(12.65),'≥'+(Math.floor(clearance*100)/100).toFixed(2)+' m',22,ink,700,'middle');
box(fx-width*.75-ss/skew,fy+8,ss*2/skew,18,'#b1d3d1',blue,.8);
for(const s of [-1,1])dot(fx-width*.75+s*9,fy+17,4,blue);
label(fx-width*.75,1020,'North walk',17,text,600,'middle');
label(fx,1020,'Road',17,ink,700,'middle');
label(fx+width*.75,1020,'South walk',17,text,600,'middle');
label(rx,1056,'3 m walk   /   6 m roadway   /   3 m walk   ·   true widths',19,ink,600);
label(rx,1086,'A 2 m service strip runs below the north walk.',19,text);
label(rx,1116,'The nearest pier cap clears the street by '+n(cap)+' m in plan.',19,text);
for(const [x,c,s] of [[60,'#abb6ae','Existing plots'],[249,teal,'Homes over trades'],[487,ochre,'Workshops and stall'],[746,railInk,'Rail and piers'],[940,roadInk,'New road'],[1092,blue,'Water and power']]){
  box(x,1165,21,15,c);label(x+29,1180,s,18,mute,500);
}
rule(60,1205,1900);
tag(60,1241,'A–A′    /    EAST FROM JUNCTION 63');
label(1960,1241,'298.09 m   ·   vertical ×2   ·   north frontages projected behind the road',20,mute,500,'end');
const ax=x=>104+(x-X)*6.08,ay=y=>1517-(y-10)*6.08*2;
for(const h of [10,15,20,25]){
  pipe([[104,ay(h)],[1917,ay(h)]],'#c9cfc4',1,'4 6');
  label(88,ay(h)+6,h,16,mute,400,'end');
}
const roofs=sites.filter(t=>['B1','B2','B3','E1'].includes(t.id));
for(const t of roofs){
  const x=ax(t.x),b=t.b*6.08,base=roadLevel(t.x+t.b/2)+.15,top=ay(base+t.h);
  if(t.floors>1){
    box(x,top,b,ay(base)-top,'#a2ccc2',teal,1.4);
    for(let i=0;i<t.floors-1;i++){
      box(x,top+i*2.9*12.16,b,2.5,teal);
      for(let j=0;j<4;j++)box(x+6+j*b/4,top+8+i*2.9*12.16,b/4-11,16,'#629a90');
    }
    box(x,ay(base+4.8),b,ay(base)-ay(base+4.8),teal);
    for(let j=0;j<4;j++)box(x+4+j*b/4,ay(base+4.1),b/4-8,45,'#deefe5');
  }else{
    const y=ay(base+.0),cornice=top+11;
    box(x,cornice,b,y-cornice,'#e5b285',ochre,1.2);
    for(let i=0;i<3;i++){
      const u=x+i*b/3;
      polygon([[u,cornice],[u+b/3,top],[u+b/3,cornice]],ochre);
      box(u+5,cornice+8,b/3-10,11,'#f9e7bc');
      box(u+7,y-44,b/3-14,44,'#bc7549');
    }
  }
  label(x+b/2,top-29,t.id==='B1'?'Lanterns':t.id==='B2'?'Paper':t.id==='B3'?'Frames':'Set assembly',17,ink,650,'middle');
  label(x+b/2,top-9,t.h+' m',16,mute,500,'middle');
}
const rx2=ax(hit[0]),hw=line.half*6.08/skew;
box(rx2-hw,ay(deckY),hw*2,ay(deckY-.42)-ay(deckY),railInk);
for(const s of [-1,1]){
  const x=rx2+s*hw*.5;
  polygon([[x-.276*hw,ay(deckY-.42)],[x-.21*hw,ay(soffit)],[x+.21*hw,ay(soffit)],[x+.276*hw,ay(deckY-.42)]],railInk);
  box(rx2+s*hw-1.5,ay(deckY+1),3,12,railInk);
  box(x-1.5,ay(deckY+5.5),3,1.5,railInk);
}
label(rx2,ay(deckY+6.8),'Existing railway',19,railInk,700,'middle');
pipe([[rx2,ay(deckY+6.4)],[rx2,ay(deckY+.5)]],railInk,1.1,'3 3');
label(rx2+hw+13,ay(deckY-1),'16.15 soffit',17,railInk,600);
label(rx2,ay(12.53),'≥'+(Math.floor(clearance*100)/100).toFixed(2)+' m',17,ink,700,'middle');
for(const x of [343,347,465,469,475,527,542,561]){
  const y=ay(roadLevel(x)),u=ax(x);
  pipe([[u,y],[u,y-31]],'#6d785a',2.8);dot(u,y-41,12,'#b0c590');dot(u+3,y-49,10,'#94b77c');
}
const ground=profile.map(([x,y])=>[ax(x),ay(y)]);
polygon([...ground,[ax(terminal),1538],[ax(X),1538]],'#e5dfca');
pipe(ground,roadInk,4);
pipe([[ax(outer),1530],[ax(550),1530]],blue,2.3,'7 4');
for(const [x,y,s] of [[X,10.02,'Junction'],[398,10.36,'High point'],[hit[0],q,'Underpass'],[553,10.1,'Drain'],[622,10.32,'Yard loop']]){
  const align=x===X?'start':x===622?'end':'middle';
  dot(ax(x),ay(y),4.2,paper,roadInk,2);
  label(ax(x),1562,s+'   '+y.toFixed(2),18,ink,650,align);
}
label(60,1625,'Flat terrain at 10 m. The road rises 0.34 m, falls to a drain east of the tracks, then climbs to the yard.',21,text);
label(1960,1625,'Maximum grade   '+n(max(...grades.map(abs)),3)+'%',21,ink,650,'end');
add('</svg>');
writeFileSync(path+'.svg',svg.join('\n')+'\n');
execFileSync('rsvg-convert',['--output',path+'.png',path+'.svg']);
