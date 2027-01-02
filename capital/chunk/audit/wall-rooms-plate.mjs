// Independent scales, consistent survey axes. Rasterized with librsvg.
export function draw({home:A,work:B,paths:P,lengths,metrics, evidence:e}){
 const W=2660,H=1820,ink='#132e3c',muted='#44606a',navy='#123445',paper='#faf8f1',faint='#e8ede9',white='#fffefb',
 teal='#17685c',loft='#dde9d6',job='#aa4b19',warm='#f9d4a6',home='#145d92',blue='#d7e8f5',slab='#cfdbd9',line='#9aadaf',gold='#f3b247';
 const S=[],put=s=>S.push(s),n=q=>+q.toFixed(3);
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;');
 const box=(x,y,w,h,c,o='none',d=2,r=0)=>put('<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" fill="'+c+'" stroke="'+o+'" stroke-width="'+d+'" rx="'+r+'"/>');
 const text=(x,y,t,s=25,c=ink,w=400,k='start',a='')=>put('<text x="'+n(x)+'" y="'+n(y)+'" font-size="'+s+'" fill="'+c+'" font-weight="'+w+'" text-anchor="'+k+'" '+a+'>'+esc(t)+'</text>');
 const centre=(x,y,t,s=25,c=ink,w=500)=>text(x,y,t,s,c,w,'middle');
 const right=(x,y,t,s=25,c=ink,w=400)=>text(x,y,t,s,c,w,'end');
 const cap=(x,y,t,c=muted,s=20)=>text(x,y,t,s,c,700,'start','letter-spacing="2.1"');
 const circ=(x,y,r,c,o='none',d=1)=>put('<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" fill="'+c+'" stroke="'+o+'" stroke-width="'+d+'"/>');
 const points=p=>p.map(([x,y])=>n(x)+','+n(y)).join(' ');
 const poly=(p,c)=>put('<polygon points="'+points(p)+'" fill="'+c+'"/>');
 const lineOf=(p,c,d=2,dash='none')=>put('<polyline points="'+points(p)+'" fill="none" stroke="'+c+'" stroke-width="'+d+'" stroke-dasharray="'+dash+'"/>');
 const lineTo=(x,y,X,Y,c=ink,d=2,dash='none')=>lineOf([[x,y],[X,Y]],c,d,dash);
 const note=(x,y,rows,s=24,step=34,c=muted)=>rows.forEach((t,i)=>text(x,y+i*step,t,s,c));
 const tag=(x,y,t,c=ink,r=17)=>{circ(x,y,r,c,white,2);centre(x,y+7,t,20,white,700)};
 const arrow=(x,y,X,Y,c=ink,d=3,dash='none',size=14)=>{
  const a=Math.atan2(Y-y,X-x),u=size*Math.cos(a),v=size*Math.sin(a);
  lineTo(x,y,X-u*.47,Y-v*.47,c,d,dash);
  poly([[X,Y],[X-u-v*.43,Y-v+u*.43],[X-u+v*.43,Y-v-u*.43]],c);
 };
 function axes(left,top,scale,u=0,v=0){
  const x=t=>left+(t-u)*scale,y=t=>top+(t-v)*scale;
  const r=([a,b,c,d],f,g='none',s=1.7,rad=0)=>box(x(a),y(b),(c-a)*scale,(d-b)*scale,f,g,s,rad);
  const p=q=>q.map(([a,b])=>[x(a),y(b)]);
  const t=(a,b,title,z=22,c=ink,w=500)=>centre(x(a),y(b),title,z,c,w);
  const l=(a,b,c,d,g,s=2,dash='none')=>lineTo(x(a),y(b),x(c),y(d),g,s,dash);
  const ar=(a,b,c,d,g,s=3,dash='none',m=14)=>arrow(x(a),y(b),x(c),y(d),g,s,dash,m);
  const hdim=(a,b,c,title)=>{l(a,b,c,b,muted,1.45);for(const q of [a,c])lineTo(x(q),y(b)-8,x(q),y(b)+8,muted,2);
   t((a+c)/2,b-8/scale,title,21,muted,600)};
  const vdim=(a,b,c,title)=>{
   l(a,b,a,c,muted,1.45);for(const q of [b,c])lineTo(x(a)-8,y(q),x(a)+8,y(q),muted,2);
   const tx=x(a)-9,ty=y((b+c)/2);
   text(tx,ty,title,21,muted,600,'middle','transform="rotate(-90 '+tx+' '+ty+')"');
  };
  return {x,y,r,p,t,l,ar,hdim,vdim};
 }
 const bar=(x,y,S,len)=>{for(let i=0;i<2;i++)box(x+i*len*S/2,y,len*S/2,8,i===0?ink:white,ink,1);
 text(x+len*S+12,y+10,len+' m',19,ink,600)};
 put('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" font-family="Helvetica Neue,Arial,sans-serif" stroke-linejoin="round" stroke-linecap="round">');
 put('<title>Station 07. Ground route, proposed relief studio and inbound check room</title>');
 put('<defs><pattern id="cut" patternUnits="userSpaceOnUse" width="10" height="10"><path d="M0 10 L10 0" stroke="'+muted+'" stroke-width="1.35" opacity=".54"/></pattern><pattern id="grate" patternUnits="userSpaceOnUse" width="7" height="7"><path d="M1 0L1 7" stroke="'+home+'" stroke-width="1" opacity=".46"/></pattern></defs>');
 box(0,0,W,H,paper);box(0,0,W,159,navy);
 cap(61,50,'GARRISON WALL    /    STATION 07    /    INTERIOR STUDY',gold,21);
 text(58,121,'A keeper’s home beside the freight exchange',54,white,700);
 right(2596,63,'PLAN ONLY     •     WALL 8     /     T-079',23,white,600);
 right(2596,114,'Metres     ·     north is up     ·     separate scales',25,'#c4d6da');
 for(const x of [874,1693])lineTo(x,197,x,1728,line,1.5);
 const title=(x,i,t,sub,c)=>{cap(x,216,i,c,20);text(x,268,t,40,ink,700);text(x,307,sub,24,muted)};
 title(60,'01     /     EXISTING NETWORK','Two stops at street level','Start beneath the west platform at the service lane.',teal);
 title(913,'02     /     HOME     •     ONE RESIDENT','Relief keeper’s studio','Convert the open crew bay. Keep its roof and west mouth.',home);
 title(1732,'03     /     JOB     •     TWO CHECKERS','Intake and returns','Keep the scale, both loads and the 6 m cart lane.',job);
 {
  const x0=60,y0=354,s=6.17;
  const {x,y,r,p,t,l,ar}=axes(x0,y0,s,65,-1113);
  const map=[65,-1113,189.9,-1025];
  r(map,'#e9ece8',line);
  put('<defs><clipPath id="mask"><rect x="'+x0+'" y="'+y0+'" width="'+(s*124.9)+'" height="'+(s*88)+'"/></clipPath></defs><g clip-path="url(#mask)">');
  r([98,-1114,120,-1025],white);r([120,-1067,170,-1052],white);
  r([121,-1114,160,-1067],'#d9e5e1');
  for(const x0 of [98,120])l(x0,-1113,x0,-1025,line,1.6,'7 5');
  r([171.2,-1113,178.6,-1046],slab,muted);
  r([181.7,-1113,185,-1025],ink);
  for(let v=-1112;v<-1025;v+=1.6)l(181.25,v,185,v,'#63828b',2);
  r([166.2,-1096.4,171.2,-1070],white,line);
  for(let i=0;i<46;i++)l(166.2,-1096.4+.57*i,171.2,-1096.4+.57*i,line,1);
  for(const [key,,a,b,c,d,B,H] of e.keep)if(!['platformStairs','station'].includes(key)&&B<2&&H>.175)r([a,b,c,d],['streetEdges','staging'].includes(key)?'#6b848a':'#b5c7c6',muted,1);
  for(const [a,b,c,d] of [[166.2,-1064,170.6,-1056],[146,-1038.5,154,-1032.5],[172.5,-1057,175.75,-1054.5],[171.2,-1075,176.4,-1070]])r([a,b,c,d],muted);
  for(const q of [[71,-1065,93,-1049],[123,-1052,141,-1038],[154,-1052,169,-1039]])r(q,'#b7c7c7',ink,2);
  r([76,-1063.8,93,-1050],'#f6e4cb',job,2);
  r([154,-1049.6,159,-1042.1],blue,home,2);
  r([148,-1049.5,155.5,-1047.1],blue,home,1.7);
  const route=(q,c,d=7,dash='none')=>{lineOf(p(q),white,d+4);lineOf(p(q),c,d,dash)};
  route(P.station,teal);route(P.job,job);route(P.crew,home);route(P.climb,home,6,'5 7');
  route(P.scale,job,4);
  ar(162.8,-1083,162.8,-1076,teal,4,'none',15);
  ar(141,-1060,133,-1060,job,4,'none',15);
  ar(164,-1030.28,157,-1030.28,home,4,'none',15);
  for(const [a,b,c] of [[172.3,-1106,teal],[162.8,-1060,teal],[157.7,-1048.3,home],[88.65,-1053.56,job]])circ(x(a),y(b),8,c,white,2);
  l(145,-1056,145,-1049,'#a13b2a',2,'4 5');
  for(const f of [-1,1])l(143.8,-1052.6-f*1.3,146.2,-1052.6+f*1.3,'#a13b2a',3);
  put('</g>');
  const label=(u,v,txt,c=ink)=>{const w=txt.length*11.7+16;box(x(u)-w/2,y(v)-16,w,30,paper,'none',1,3);t(u,v+1,txt,20,c,650)};
  label(149,-1106,'Under platform',teal);
  t(139.4,-1094.3,'Freight court',24,teal,700);t(139.4,-1090,'39 × 80 m',22,muted);
  label(108.7,-1080,'Road');
  label(81.5,-1070,'Intake',job);label(132,-1044,'Partner');
  label(160,-1043,'Crew',home);
  t(108,-1040,'v −1060',20,job,700);ar(108,-1045,108,-1058,job,2);
  ar(71,-1094,71,-1106,ink,3);t(71,-1107.7,'N',22,ink,700);
  bar(x(76),y(-1098),s,20);
  text(60,930,'Solid lines follow existing grade. The blue dash is the ramp.',24,muted);
  text(60,963,'The red cross marks a kerb 310 mm above grade.',24,muted);
 }
 {
  cap(60,1021,'A RECESSED APPROACH',home);
  const r=A.ramp,g=metrics.house,S=53.2,left=64,X=x=>left+(x-145.6)*S,y=h=>1218-h*70;
  lineTo(X(145.6),y(.14),X(159),y(.14),muted,2);
  box(X(154),y(.85),5*S,.71*70,slab);
  poly([[X(154),y(.85)],[X(155.5),y(.85)],[X(154),y(.708)]],paper);
  lineOf([[X(145.6),y(.14)],[X(148),y(.14)],[X(155.5),y(.85)],[X(158.92),y(.85)]],home,5);
  lineTo(X(154),y(2.31),X(154),y(.14),muted,1.8,'5 5');
  lineTo(X(155.5),y(.85+2.47),X(158.92),y(.85+2.47),ink,3);
  for(const q of [145.6,148,155.5,155.6,158.92])lineTo(X(q),1233,X(q),1251,muted,1.4);
  lineTo(X(145.6),1242,X(158.92),1242,muted,1.4);
  for(const [u,t] of [[146.8,'2.40'],[151.75,'7.50 m run'],[157.21,'3.32']])centre(X(u),1275,t,23,muted,500);
  text(58,1086,'+0.71 m',30,home,680);text(58,1122,'9.47% grade',24,home,500);
  text(X(154)-9,1072,'Old lip',22,muted,500,'end');lineTo(X(154)-5,1082,X(154),y(2.31),muted,1.4);
  centre(X(157.21),1094,'2.47 m',24,ink,650);centre(X(157.21),1123,'headroom',20,muted);
  text(60,1327,'Cut back 1.50 m of the existing dock. Keep 2.14 m',24);
  text(60,1360,'clear between rails. Reverse off the charging pad.',24);
  lineTo(60,1390,833,1390,line,1.5);
  cap(60,1432,'ROUTE LENGTHS     /     PLAN METRES');
  const rows=[['Station to keeper’s pad',lengths.toHome,home],['Station to intake pad',lengths.toJob,job],['Home to job via the branch',lengths.homeToJob,teal]];
  for(const [i,[t,d,c]] of rows.entries()){
   const Y=1485+i*53;box(60,Y-21,12,23,c);text(92,Y,t,26,ink,550);right(829,Y,d.toFixed(1)+' m',26,c,650);
  }
  note(60,1650,['No lift assumed. The 70-step platform descent is separate.','40,437 ground checks passed. A real drive is still needed.'],23,35);
 }
 {
  const S=86,{x,y,r,p,t,l,ar,hdim,vdim}=axes(1039,392,S),q=A.lower;
  hdim(0,-.29,5,'5.00 m');vdim(-.29,0,7.5,'7.50 m');
  r([-.16,-.125,5.14,7.62],ink);
  r([-.16,0,5,7.5],white);
  r([0,0,5,7.5],'#f9f1dd');
  r([1.60,.1,4.92,2.5],blue);
  r([-.16,0,1.5,2.57],paper);
  r([-.16,.1,1.5,2.5],blue);r([-.16,.1,1.5,2.5],'url(#grate)');
  for(const h of [.1,2.37])r([-.16,h,1.5,h+.13],home);
  for(const h of [0,2.37])r([1.50,h,1.60,h+.23],ink);
  r([0,2.5,.15,7.5],ink);r([0,2.48,1.6,2.6],ink);
  r(A.window,'#a3d3de',home);l(.065,3.15,.065,6.11,white,2);
  r(q.dock,'#f0f9fd',home,3,5);
  t(3.7,1.10,'CHARGE',21,home,700);t(3.7,1.53,'2.4 × 1.6',22,home,600);
  ar(-.6,1.31,2.32,1.31,home,4,'none',18);
  t(.63,.85,'Ramp',21,home,700);hdim(1.60,2.22,2.50,'0.90');
  const furniture=(a,c=warm,b=muted)=>r(a,c,b,1.6,3);
  furniture(q.desk);furniture(q.shoes);furniture(q.galley);furniture(q.seat,loft);furniture(q.chair,loft);
  t(2.48,3.69,'Shift table',23,ink,650);t(2.48,4.03,'and living',21,muted);
  // Frame each opening rather than filling it with a solid line.
  for(const [key,z] of [['shoes',2.92],['desk',4.413],['galley',7.075]])tag(x((q[key][0]+q[key][2])/2),y(z),{shoes:1,desk:2,galley:3}[key],home,15);
  r(q.wet,ink);r([2.05,5.13,3.42,7.26],'#e0ebeb');
  r(A.bath.door,white);r(A.bath.shower,'#c2dcdd',muted);
  l(2.05,6.42,2.9,7.26,muted,1);l(2.05,7.26,2.9,6.42,muted,1);
  furniture(A.bath.wc,white);furniture(A.bath.basin,white);
  t(2.56,5.92,'Bath',21,ink,700);
  r(q.stairs,slab,ink);
  for(let j=1;j<13;j++)l(3.56,3.2+j*.24,4.9,3.2+j*.24,muted,1.6);
  ar(4.23,3.47,4.23,6.26,ink,3,'none',16);
  t(4.22,6.76,'Up',23,ink,700);
  lineOf(p([[1.35,7.36],[1.35,4.42],[3.56,4.42]]),teal,2.3,'8 6');
  ar(.27,4.5,-.93,4.50,teal,3,'8 5');ar(.95,4.5,-.53,2.43,teal,3,'8 5');
  l(.05,5.15,.05,6.08,home,7);l(.05,5.17,.05,6.05,gold,3);
  for(const [i,line] of ['Boots','Desk','Galley'].entries()){
   tag(1540,674+i*55,i+1,home,15);text(1567,682+i*55,line,22,ink,500);
  }
  bar(1519,1021,S,1);
  cap(913,1100,'SLEEPING GALLERY    /    +2.38 M',home);
  const L=axes(920,1140,73,1.35,4.42);
  for(const face of A.loft.deck)L.r(face,loft,teal,2);
  L.r(A.loft.bed,white,muted,2,5);L.r([1.60,4.63,2.54,5.06],slab,muted,1,6);
  L.r(A.loft.locker,warm,muted);L.t(2.06,6.09,'Bed',21,ink,600);
  L.ar(4.44,6.84,3.10,6.84,teal,3);L.ar(3.10,6.84,3.10,5.78,teal,3);
  note(1214,1170,['14 rises of 170 mm','13 treads of 240 mm','2.22 m below the deck','2.17 m above it','Private stair only'],24,40);
  lineTo(914,1390,1650,1390,line,1.5);
  cap(913,1432,'ARTWILL     /     TSUEN WAN STUDIO');
  text(913,1483,'45.4 m²   ·   4.27 m clear',31,ink,700);
  note(913,1529,['Adapt the shoe bench, compact kitchen and sleeping loft.','Here the bay is 4.55 m high. The ramp removes 3.6 m².','The resident checks the yard from a west-facing desk.','A 0.93 m flight port sits beside the view to the opposite bay.'],23,38);
 }
 {
  const S=46.6,{x,y,r,p,t,l,ar,hdim,vdim}=axes(1791,392,S),q=B.lower;
  hdim(0,-.54,17,'17.00 m');vdim(-.58,0,13.8,'13.80 m');
  r([0,-.18,17,13.98],ink);
  r([0,0,17,13.8],white);
  r(B.preserve.lane,'#f8ead5');
  for(const z of [1.4,7.4])l(2,z,17,z,job,1.6,'9 6');
  r(B.preserve.stairAccess,faint);
  r(B.existing.scale,slab,muted);r(q.check,warm,job,2);
  for(let j=1;j<11;j++)l(.3,1+j*.66,1.7,1+j*.66,muted,1);
  r([-.2,0,0,13.8],ink);r([-.2,11.8,0,13.8],paper);
  t(9.52,2.77,'6 m clear cart lane',26,job,650);
  t(9.52,3.50,'Under the handling roof',22,muted);
  lineOf(p([[17.25,3.8],[3.55,3.8],[3.55,1.42]]),job,4);
  ar(12.65,3.8,12.65,9.32,job,4,'none',16);
  ar(16.8,3.8,15.42,3.8,job,4,'none',16);
  circ(x(3.55),y(1.42),6,job);
  ar(3.55,3.8,3.55,12.8,teal,3,'8 6');
  ar(3.55,12.8,-.47,12.8,teal,3,'8 6');
  for(const a of [B.existing.crate1,B.existing.crate2]){
   r(a,slab,muted,2);r(a,'url(#cut)');
  }
  t(7.68,9.75,'Held loads',22,ink,650);
  t(7.35,12.05,'Stair route',21,teal,600);
  tag(x(1.04),y(4.7),1,job);t(2.73,6.33,'Scale',21,ink,620);
  r(B.booth,'#fff7ea');r([11.1,8.5,11.25,13.5],ink);
  r([15.28,8.5,16.66,8.62],ink);r([16.53,8.5,16.66,13.5],ink);r([11.1,13.37,16.66,13.5],ink);
  r(B.window,'#a3d3de',home);
  r(q.dock,warm,job,2,4);ar(12.65,8.42,12.65,9.63,job,4);
  for(const t of [q.latch,q.reject,q.desk])r(t,warm,muted,1.4);
  r(q.sink,slab,muted);r(q.chair,loft,muted,2,5);
  tag(x(12.65),y(10.46),2,job);tag(x(15.95),y(10.8),3,job);
  ar(15.38,10.26,17.54,10.06,teal,3,'7 4');
  lineOf(p([[13.7,8.7],[13.7,11.29],[13.296,11.29]]),job,3,'6 5');
  t(14.11,7.99,'Open face',20,job,650);
  bar(2020,687,S,2);
  cap(1732,1100,'AN OPEN WEIGH DESK     /     5.56 × 5.00 M',job);
  const items=[
   ['Scale and tags','Keep the existing 2 × 8 m weighing table.'],
   ['Return pad','Reverse north into the cart lane before turning east.'],
   ['Check and release','Keep wet trays away from the desk by the east window.']];
  for(const [i,[head,body]] of items.entries()){
   const Y=1153+84*i;
   tag(1751,Y-9,i+1,job);text(1790,Y,head,26,ink,650);text(1790,Y+32,body,23,muted);
  }
  lineTo(1732,1390,2598,1390,line,1.5);
  cap(1732,1432,'GOODMAN INTERLINK     /     TSING YI');
  text(1732,1483,'5.48–6.50 m clear   ·   10 cargo lifts',31,ink,700);
  note(1732,1529,['The 5.86 m intake bay keeps the loading lane by the edge.','Returns come off the train here before the climb to the wall.','The checkers can see the station beyond the cart lane.','Fresh spills go to the sink. Hold tags stay with dry loads.'],23,38);
 }
 box(0,1734,W,H-1734,navy);
 text(59,1788,'B16 exchange  /  survey metres  ·  u = world X,  v = world Z − 6,360,  h = world Y − 10',24,white,550);
 right(2598,1788,'Both pads 2.40 × 1.60 m     /     07',25,gold,650);
 put('</svg>');return S.join('');
}
