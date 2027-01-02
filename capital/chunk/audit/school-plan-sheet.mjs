// Vector page from measured polygons. Coordinates are metres, world x east, z south.
// Current and reference share one scale. The edge map is a longer cut.
export function sheet(d,r) {
  const W=2576,H=2180,ink='#162f36',dark='#27434b',quiet='#425f65',paper='#fbf9f2',rule='#b5c4be',cloud='#eceee8',water='#71b1bd',white='#fffef8';
  const stone='#d8dad4',sky='#88a39d',side='#c7ceca',forest='#346e58',mint='#d1e2c4',grass='#a5c398',deep='#095d60',ochre='#d48a33',coral='#b64831',gold='#ffc558';
  const family=['#a9b6b2','#708988','#344f55'],plate='#efc595',terrace=['#d87c4f','#b44c33','#852f27'];
  const school='#29787a',chalk='#f5f6ea',sep='#f2ebda';
  const ff='Helvetica Neue,Arial,sans-serif',unit=1.55,top=252,mh=887,left=56,mid=908,rhs=1760,band=806;
  const {min,max,cos,sin,atan2,PI,round,hypot}=Math;
  const n=x=>+x.toFixed(2),pts=p=>p.map(q=>q.map(n).join(',')).join(' ');
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const a=[],add=v=>a.push(v);
  const polygon=(p,f,s='none',w=1)=>add('<polygon points="'+pts(p)+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>');
  const line=(p,c,w=1,dash='none')=>add('<polyline points="'+pts(p)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>');
  const rect=(x,y,w,h,f,s='none',sw=1,r=0)=>add('<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>');
  const dot=(x,y,r,c,s='none',w=1)=>add('<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>');
  const text=(x,y,t,size=23,color=ink,b=400,align='start',extra='')=>add('<text x="'+n(x)+'" y="'+n(y)+'" font-family="'+ff+'" font-size="'+size+'" font-weight="'+b+'" fill="'+color+'" text-anchor="'+align+'" '+extra+'>'+esc(t)+'</text>');
  const lines=(x,y,t,size=24,leading=31,color=quiet,weight=400)=>t.forEach((v,i)=>text(x,y+i*leading,v,size,color,weight));
  const over=(x,y,t,c=deep)=>text(x,y,t,21,c,700,'start','letter-spacing="1.7"');
  const number=(x,y,t,f=ink,r=16)=>{dot(x,y,r,f,white,2);text(x,y+6,t,19,white,700,'middle')};
  function title(x,t,sub){over(x,192,t);text(x,233,sub,36,ink,700)}
  add('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" stroke-linejoin="round"><title>Ribbon Grove, the school and the festival road</title>');
  add('<defs><pattern id="uncertain" patternUnits="userSpaceOnUse" width="11" height="11"><path d="M-1 1L1 -1M0 11L11 0M10 12L12 10" stroke="#cfd4cc" stroke-width="2"/></pattern></defs>');
  rect(0,0,W,H,paper);rect(0,0,W,12,deep);
  text(left,88,'From the schoolyard to Ribbon Grove',65,ink,700);
  text(W-56,50,'CITY   /   08      •      T-056',24,coral,700,'end','letter-spacing="2"');
  text(W-56,89,'FLAT PLAN     /     FOR REVIEW',22,quiet,500,'end');
  text(left,133,'Keep the school, skating oval, white shell, tower, railway curve and skyline. Give the housing courts a front door and carry the street into the fields.',29,quiet,400);
  line([[left,155],[W-56,155]],rule,2);
  title(left,'01     TODAY     /     B18','City’s southeast corner');
  title(mid,'02     TOKYO     /     SAME SCALE','Harumi Nishi and its neighbours');
  title(rhs,'03     BOTH OPTIONS     /     EDGE','A working street across the railway');
  function map(id,x,y,w,h,X,Z,s,base=cloud){
    const M=([u,v])=>[x+(u-X)*s,y+(v-Z)*s],b=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
    const poly=(p,f,c='none',lw=1)=>polygon(p.map(M),f,c,lw),path=(p,c,l=1,dash='none')=>line(p.map(M),c,l*s,dash);
    const D=(u,v,r,c,b='none',bw=1)=>dot(...M([u,v]),s*r,c,b,bw);
    const tag=(u,v,t,f=ink,col=white,size=20,width,off=0)=>{
      const [p,q]=M([u,v]),l=width||t.length*.53*size+21;
      rect(p-l/2,q-size*.78,l,size*1.49,f,'none',0,4);
      text(p,q+size*.32,t,size,col,600,'middle');
    };
    function arrow(u,v,angle=0){
      const [p,q]=M([u,v]);
      add('<g transform="translate('+n(p)+' '+n(q)+') rotate('+angle+')">');
      polygon([[0,-24],[-10,15],[0,8],[10,15]],ink,white,2);
      add('</g>');text(p,q+35,'N',18,ink,700,'middle');
    }
    function bar(u,v,metres=100){
      const [p,q]=M([u,v]),l=metres*s;
      rect(p-8,q-25,l+16,38,white,'none',1,4);rect(p,q,l/2,7,ink);rect(p+l/2,q,l/2,7,paper,ink,1.25);
      text(p,q-6,'0',16,ink,500);text(p+l,q-6,metres+' m',16,ink,600,'end');
    }
    rect(x,y,w,h,base);add('<clipPath id="'+id+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath><g clip-path="url(#'+id+')">');
    const end=()=>{add('</g>');rect(x,y,w,h,'none',rule,1.6)};
    return {M,poly,path,D,tag,arrow,bar,b,end,s};
  }
  function rail(m){
    m.path(d.rail,white,12);m.path(d.rail,dark,10.4);m.path(d.rail,'#bcc8bd',7);
    m.path(d.rail,dark,5,'3 5');
  }
  function park(m){
    const {poly,path,D}=m;
    poly(d.park.p,stone);poly(d.park.kerb,sep);poly(d.park.lot,mint,rule);
    for(const [x,z,h,w] of d.park.trees)D(x,z,w*.42,h>10?'#87ad83':'#a0c594');
    D(226,7344,50,'#e4d2ae');D(226,7344,31.5,'#d4c9b4');
    for(const p of d.park.paths)path(p.points,chalk,p.width);
    for(const [x,z]of d.park.gates)D(x,z,2.8,white,forest,1);
    const oval=(r,c)=>{const p=[];for(const i of [1,-1])for(let j=0;j<=18;j++){const a=PI*j/18;p.push([254+i*r*cos(a),7465+i*(9+r*sin(a))])}poly(p,c)};
    oval(19.4,white);oval(14.64,'#c69057');oval(9.56,'#60a08a');D(75,7316,11.5,forest);
    // Stage glyph and auditorium ring are symbolic inside measured paths.
    for(let k=0;k<3;k++){
      const a=[[-26,4],[-20,-9],[0,-15],[20,-10],[26,3]].map(([u,v])=>[228+(u-v)*.707+5*k,7345+(u+v)*.707-5*k]);
      path(a,dark,9);path(a,white,7);
    }
  }
  function estate(m,opt){
    const {poly,path,D}=m;
    poly(d.cell.p,stone);poly(d.cell.kerb,sep);poly(d.cell.lot,side,rule);
    for(const t of d.lots)poly(t.p,t.i===3||t.i>=11?mint:'#f7f4e8',t.i>=11?forest:'#888f7e',t.i>=11?1.6:1);
    const x=d.cell.collector.x;
    path([[x,7562],[x,7782]],'#adb3ae',5.6);
    for(const t of d.cell.collector.crossings)path([[x-3,7543.18814+t],[x+3,7543.18814+t]],white,3,'2 1');
    for(const t of d.plots){
      if(opt&&(opt.release.includes(t.id)||opt.retire.includes(t.id)))continue;
      let colour=family[t.h<11?0:t.h<24?1:2];
      if(t.block>=11)colour=opt?plate:'#cb7955';
      poly(t.p,colour,t.block>=11?coral:white,t.block>=11?1.4:1);
    }
    if(opt){
      poly(opt.newReservation,white);
      for(const t of [...opt.relief,...opt.tops,...opt.facilities]){
        const c=t.use==='club hall'?deep:terrace[t.h<17?0:t.h<22?1:2];
        poly(t.p,c,white,1.1);
      }
      for(const t of opt.yards)poly(t.p,t.use==='practice'?grass:'#dfbc71',forest,1.5);
      for(const [x,z]of d.trees)if(x>174&&z>7620&&z<7687||x>33&&x<105&&z>7665)D(x,z,1.47,forest);
      for(const r of opt.links){path(r.line,white,r.width+1.5);path(r.line,deep,r.width*.63)}
      for(const p of opt.moved)D(...p.to,2.7,forest,white,1.2);
      if(opt.variant==='B')path([[164.94,7739],[173.94,7739]],deep,3.6,'3 2');
      const path0=opt.links.at(4).line;
      for(const v of [path0[0],path0[1],...opt.links[0].line,...opt.links[2].line])D(...v,2.7,white,deep,3);
      for(const t of d.protectedSites)D(t.x,t.z,1.75,gold,ink,1.6);
    }
  }
  const m=map('city',left,top,band,mh,-135,7240,unit,'#e0e6d1');
  for(const p of d.neighbours)m.poly(p,'#bdc7bf',white,1);
  m.poly(d.school.site,mint,forest,1.6);m.poly(d.school.track,'#c37a43');
  const [xs,zs]=d.school.point;
  m.poly(d.school.track.map(([x,z])=>[xs+(x-xs)*.89,zs+(z-zs)*.83]),grass);m.poly(d.school.pitch,'none',white,1.3);
  m.poly(d.school.walk,white);m.poly(d.school.building,school,white,1.6);
  m.path([[14.89,7240],[14.89,7815]],stone,27.6);m.path([[-135,7548],[15,7546]],stone,27.6);
  park(m);estate(m);
  m.path([[324,7250.73],[324,7797.2]],stone,27.6);m.path([[339,7250.73],[339,7797.2]],'#c4cbba',2);
  m.path([[324,7250.73],[373,7204]],stone,27.6);
  for(const [x,z]of d.park.lamps.slice(0,12))m.D(x,z,2.88,gold,ink,.9);
  m.tag(163,7295,'RIBBON GROVE',forest,white,20,183);
  m.tag(208,7411,'White shell',ink,white,20,128);
  m.tag(174,7465,'Skating',ink,white,20,109);
  m.tag(-67,7323,'School 5',school,white,20,121);
  m.tag(-65,7473,'71 × 43 m oval',white,ink,19,153);
  m.tag(142,7513,'Park   272 × 253 m',white,ink,20,203);
  m.tag(94,7544,'27.6 m road',white,quiet,17,122);
  m.tag(220,7574,'80 m tower',ink,white,19,139);
  m.tag(237,7652,'E   |   117 + 93 m',white,coral,18,166);
  m.tag(68,7723,'W',coral,white,20,35);
  m.tag(33,7792,'Estate   272 × 220 m',white,ink,19,210);
  m.tag(166,7702,'9 m lane',white,quiet,17,88);
  m.tag(-65,7631,'Low houses',white,ink,19,134);
  m.path([[-22,7631],[88,7631]],ink,1.2);
  m.D(88,7631,2.2,ink);
  const [rx,rz]=m.M([361,7426]);
  add('<g transform="translate('+rx+' '+rz+') rotate(90)">');text(0,0,'FIELD BEYOND THE KERB',19,forest,650,'middle','letter-spacing="1.4"');add('</g>');
  number(...m.M([324,7540.36]),'63',deep,20);
  m.arrow(356,7263);m.bar(-119,7290);m.end();
  const t=map('harumi',mid,top,band,408*unit,0,0,unit,cloud);
  for(const p of r.roads)t.path(p.p,stone,p.width);
  for(const p of r.unmeasured)t.poly(p.p,'url(#uncertain)');
  for(const p of r.plots)t.poly(p.p,sep,'#9caa9f',1.6);
  for(const p of r.buildings)t.poly(p.p,p.id==='school'?school:p.h>100?family[2]:p.h===25?'#a99473':family[1],white,1.5);
  t.poly(r.fields[0].p,grass,forest,1);
  for(const p of r.tracks){
    const [[x,z],[X,Z]]=p.outerBounds,l=(Z-z)/2;
    const q=[];for(const side of [1,-1])for(let i=0;i<=18;i++){
      const a=PI*(i/18-.5);
      q.push([(side===1?X-l:x+l)+side*l*cos(a),z+l+side*l*sin(a)]);
    }
    t.poly(q,'none',white,2);t.path(p.straight,white,.95);
  }
  t.tag(202,93,'Retail',white,ink,18,77);t.tag(382,102,'Outside survey',white,quiet,19,166);
  t.tag(230,230,'School',school,white,19,93);t.tag(392,264,'5-3 housing',ink,white,20,139);
  t.tag(67,245,'180 m',ink,white,18,83);t.tag(62,115,'180 m',ink,white,18,83);
  t.tag(325,181,'50 m street',white,ink,18,129);
  t.tag(145,265,'25 m',white,ink,17,61);
  t.tag(355,341,'23 m',white,ink,17,78);
  t.tag(267,378,'5-4 waterfront',ink,white,18,157);
  t.bar(272,39);t.arrow(488,49,atan2(r.north[0],-r.north[1])*180/PI);t.end();
  const labelY=top+408*unit+36;
  over(mid,labelY,'SCHOOL SITES    /    METRES');
  const b=d.bstats;
  for(const [i,row]of [['Measure','City', 'Tokyo'],['Plot span',b.schoolSpan.map(round).join(' × '),'137 × 124'],['Site area',round(b.schoolArea).toLocaleString('en-US')+' m²','16,800 m²'],['Classrooms',b.classroomH.toFixed(1)+' m','22.9 m max'],['Ground cover',round(b.schoolShare)+'%*','45%']].entries()){
    const y=labelY+40+i*37;
    text(mid,y,row[0],23,quiet,i?400:700);
    text(mid+470,y,row[1],23,ink,i?500:700,'end');
    text(mid+791,y,row[2],23,ink,i?500:700,'end');
    line([[mid,y+10],[mid+band,y+10]],rule,1.2);
  }
  const e=map('edge',rhs,top,W-56-rhs,mh,205,7035,1.135,'#e1e8d3'),j=d.edge;
  const B=j.origin,world=([u,v])=>[B[0]+u*cos(j.angle)+v*sin(j.angle),B[1]-u*sin(j.angle)+v*cos(j.angle)];
  e.poly([[180,7035],[530,7035],[535,7053],[324,7251],[180,7256]],'#c3ccc5');
  e.poly([[534,7035],[710,7035],[706,7053],[534,7053]],grass);
  e.path([[205,7254],[324,7251],[535,7053],[706,7053]],stone,27.6);
  e.path(d.way,stone,25.2);e.path(d.way,'#adb6b2',18);e.path(d.way,white,1.3);
  park(e);estate(e);
  e.path([[324,7250.73],[324,7797]],stone,27.6);
  for(const t of j.fields){
    const nursery=t.use==='nursery extension'||t.use.endsWith('gate');
    e.poly(t.p,nursery?sep:'#d2ddb1',nursery?quiet:deep,1.8);
    if(!nursery)for(let k=t.u+5;k<t.U;k+=9)e.path([[k,t.v+3],[k,t.V-3]].map(world),forest,2);
  }
  for(const b of j.beds)e.poly(b,'#d9a95d',ochre,.9);
  for(const p of j.lane)e.poly(p,'#e0ccb1');
  for(const p of j.paving)e.poly(p.p,p.id==='pond'?water:p.id==='row'?grass:p.id==='beds'?'#c9b696':'#d9c6ae');
  for(const p of j.yards)e.poly(p.p,'#ebcf9a','#aa8558',1.4);
  for(const p of j.walks)e.poly(p,'#dfc396');
  for(const [x,z,h,w]of j.trees)e.D(x,z,w*.5,h>8?'#82a16f':'#9abc86');
  e.poly(j.highway,paper,'#b7b5a5',1.25);
  e.path([world([0,0]),world([268,0])],dark,6);
  e.path(j.drain,water,1.5,'5 4');
  for(const t of j.plots)e.poly(t.p,t.key[0]==='E'?'#527c80':coral,white,1);
  rail(e);
  e.path(d.lens.right,'#706e63',1.75,'8 6');
  e.path([d.lens.near,d.lens.right[0]],'#706e63',1.75,'8 6');
  e.D(...j.lantern,6,coral,white,2);
  for(const [i,t]of d.roadzone.entries()){
    e.path(t,white,6);e.path(t,deep,2.6);
    number(...e.M([285,t[0][1]]),'P'+(i+1),deep,16);
    e.path([[301,t[0][1]],t[0]],deep,2);
  }
  const lead=(a,b,t,l,co=ink)=>{
    const [x,z]=e.M(a);
    e.path([a,b],co,1.6);e.D(...b,2.5,co);
    rect(x-l/2,z-14,l,29,white,'none',1,4);text(x,z+6,t,19,co,600,'middle');
  };
  e.tag(359,7081,'City',ink,white,19,73);
  e.tag(485,7285,'Hay',white,forest,19,61);
  e.tag(534,7209,'Cut willow',deep,white,18,107);
  e.tag(652,7268,'Saplings',deep,white,18,101);
  e.tag(586,7387,'Nursery',white,forest,19,112);
  e.tag(399,7424,'Meadow',white,forest,19,97);
  e.tag(478,7678,'Fig trees',white,forest,19,102);
  e.tag(591,7624,'Pond',white,deep,18,71);
  e.tag(709,7690,'Seed grove',white,forest,19,121);
  e.tag(461,7116,'Rail curve',ink,white,18,108);
  number(...e.M(j.origin),'63',ink,18);
  lead([345,7289],world([29,-212]),'Costumes',119);
  lead([470,7492],j.lantern,'Lantern',99,coral);
  lead([562,7553],j.section,'Span',67);
  lead([410,7598],world([128,54]),'Cart yards',119);
  lead([729,7464],world([249,-34]),'Scenery hall',148);
  lead([750,7537],world([282,0]),'Van turn',108);
  lead([397,7758],world([30,162]),'Growers',104);
  e.bar(730,7796);e.arrow(830,7078);
  e.end();
  lines(left,1177,[
    b.levels11+' of '+b.ordinary+' small plots sit below 11 m. Median frontage '+b.medianWidth.toFixed(1)+' m.',
    'Two pairs of long roofs hide the courts. The park looks',
    'dark. Start with the 12 lamp sites marked in gold.'
  ],24,31);
  lines(mid,1177,[
    '*City uses its classroom plot. Tokyo uses all school buildings.',
    'A 6,000 m² shared yard sits beside 15–17 storey homes.',
    'School and housing share a 351 × 124 m block.'
  ],24,31);
  lines(rhs,1177,[
    'T-028 + T-049 link 26 plots, 7 yards and 4 crossings.',
    'Add 1.52 ha of nursery beds. Keep the meadow.',
    'Dashes trace the aerial frame on level ground.'
  ],24,31);
  line([[left,1273],[W-56,1273]],rule,2);
  const cards=[left,1323];
  for(const [i,opt]of d.options.entries()){
    const x=cards[i],isA=i===0,c=opt.metrics;
    over(x,1317,isA?'A      RECOMMENDED     /     OPEN 4 SMALL PLOTS':'B      ALTERNATIVE     /     '+'OPEN '+c.released+' SMALL PLOTS',isA?deep:coral);
    text(x,1368,isA?'A hall and a practice yard':'A makers’ walk through the houses',40,ink,700);
    const y=1398,s=2.28,m=map('opt'+i,x,y,738,622,8,7535,s,'#e0e6d1');
    estate(m,opt);
    m.D(324,7541,3,deep);
    m.path([[308,7540.6],[333,7540.2]],deep,1.4);
    m.tag(69,7723,'W',ink,white,18,34);
    m.tag(isA?201:243,7653,'E',ink,white,18,31);
    m.tag(51,7598,'Green',forest,white,17,63);
    m.tag(249,7573,'Tower',ink,white,17,67);
    if(isA){
      m.tag(233,7633,'Hall',deep,white,16,47);
      m.tag(261,7633,'Yard',white,forest,16,50);
      m.tag(117,7646,'4 m',white,deep,16,46);
    }else{
      m.tag(148,7739,'4 m',white,deep,16,46);
      m.tag(285,7659,'Tables',white,coral,16,69);
    }
    for(let j=2;j<4;j++)m.path([d.roadzone[j][0],[334,d.roadzone[j][0][1]]],deep,1.8,'4 3');
    m.bar(19,7800,50);m.end();
    const tx=x+765;
    over(tx,y+22,'E    /    EAST COURT');
    lines(tx,y+60,isA?[
      'Replace the 93 m slab',
      'with a 29 × 15 m hall, a',
      '22 × 20 m practice yard',
      'and family housing. Step',
      'homes above the bistro.'
    ]:[
      'Keep both bases. Break',
      'the upper rows into seven',
      'wings. Two 36 × 2 m rows',
      'of tables face across',
      'the centre walk.'
    ],25,30);
    over(tx,y+232,'W    /    WEST COURT');
    lines(tx,y+270,isA?[
      'Split both rooflines. Keep',
      'the repair shop and diner',
      'beside a bike court.'
    ]:[
      'Raise two anchors above',
      'the repair and diner row.',
      'Add a swap garden.'
    ],25,30);
    over(tx,y+390,'LOW HOUSES');
    lines(tx,y+428,isA?[
      'Open a '+c.newWalkM+' m walk to the lane.',
      'Move 3 trees to keep the',
      'crossing. Step up 21 plots.'
    ]:[
      'Open '+c.newWalkM+' m across four rows.',
      'A new crossing is needed.',
      'Step up '+c.changedUpper+' plots in groups.'
    ],25,30);
    lines(tx,y+555,['Longest new wing   '+c.longestWing+' m','New roof limit   '+c.highestRoof.toFixed(1)+' m'],24,33,ink,600);
  }
  line([[left,2046],[W-56,2046]],rule,1.5);
  const key=(x,c,v)=>{rect(x,2071,25,20,c);text(x+38,2089,v,22,ink,550)};
  key(left,family[0],'Under 11 m');key(257,family[1],'11–24 m');key(430,family[2],'24 m +');key(594,plate,'Kept base');key(786,coral,'Upper homes');key(1018,deep,'Walk / hall');
  dot(1219,2080,7,gold,ink,1.8);text(1236,2089,'36 kept shops',22,ink,550);
  text(W-56,2089,'Night   •   Light the shell, steps, oval and crossings. Keep the lawn dark.',22,ink,600,'end');
  text(left,2144,'Source   /   B18 Linen, City 8   ·   T-028 and T-049 surveys   ·   Tokyo Metropolitan Government, Chūō and Ishimoto   ·   Methods and limits in school-plan.md',22,quiet);
  add('</svg>');return a.join('\n')+'\n';
}
