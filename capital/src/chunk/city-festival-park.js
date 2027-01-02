// Ribbon Grove. A shaded west promenade and two clearings look towards
// a corner bandstand. Coordinates follow the survey of City lot 32 (metres).
import {lay,MESH} from '../meshes.js';
const {sin,cos,PI,hypot,max,min}=Math;
const angle=-PI/4, X=226,Z=7344;
const polar=(t,r)=>[X+r*sin(t),Z+r*cos(t)];
const local=(u,v)=>[X+cos(angle)*u+sin(angle)*v,Z-sin(angle)*u+cos(angle)*v];
const basalt=[.093,.105,.10], steel=[.035,.048,.048], ivory=[.78,.775,.727],
      bronze=[.32,.168,.066], cedar=[.329,.142,.054], ink=[.014,.018,.019],
      sandstone=[.443,.387,.299], lacquer=[.467,.082,.035];
const normal=(a,b,c)=>{
  const [x,y,z]=b.map((v,k)=>v-a[k]),[u,v,w]=c.map((q,k)=>q-a[k]);
  const n=[y*w-z*v,z*u-x*w,x*v-y*u],k=hypot(...n);
  return n.map(q=>q/k);
};
function quad(F,a,b,c,d,N) {
  F.push({P:[a,b,c,d],N:N||Array(4).fill(normal(a,b,d))});
}

// Each ribbon touches down on both sides of the stage. They overlap in plan
// but step down in section, admitting daylight through two curved clerestories.
function shell(){
  const skin=[],accent=[],soffit=[],rim=[];
  for(let k=0;k<3;k++){
    const at=(t,v,f=0)=>{
      const s=sin(t),c=cos(t), h=21.3-4.1*k-1.52*v+.47*sin(PI*v);
      const reach=5.4-9.2*k-11.45*v+c*c*(11.4-5.15*k-3.45*v+4.85*s*(1-k));
      return [(28.8-3.15*k-3.09*v+.37*sin(PI*v)-f)*s/58,(.012+c*(h+1.53*s*(1-k)-f))/23,(reach+4)/46];
    };
    const n=(t,v)=>normal(at(t,v),at(t+.0001,v),at(t,v+.0001));
    const steps=36;
    for(let i=0;i<steps;i++) {
      const t=PI*(i/steps-.5), u=t+PI/steps;
      for(let j=0;j<5;j++){
        const v=j/5,w=(j+1)/5;
        const N=[n(t,v),n(u,v),n(u,w),n(t,w)];
        quad(k===1?accent:skin,at(t,v),at(u,v),at(u,w),at(t,w),N);
        quad(soffit,at(t,w,.51),at(u,w,.51),at(u,v,.51),at(t,v,.51),
          N.slice().reverse().map(dir=>dir.map(x=>-x)));
      }
      for(const [a,b,v] of [[t,u,0],[u,t,1]]){
        quad(rim,at(a,v,.51),at(b,v,.51),at(b,v),at(a,v));
      }
    }
  }
  lay('festivalShell',skin);
  lay('festivalPearl',accent);
  lay('festivalLining',soffit);
  lay('festivalLip',rim);
}

// One reusable 24-degree bank. A 1.08 m walking slot either side of each
// timber row turns into a paired aisle where adjacent banks meet. Risers are
// 175 mm high. A landing interrupts the rake halfway up.
function fan(){
  const deck=[],timber=[],rail=[],aisle=[],span=.209, pitch=1.15;
  const point=(t,r,h)=>[r*sin(t)/22,h/4.5,(r*cos(t)-36)/26];
  // Sweep the top, sides and end faces along a circular arc in four facets.
  function arc(F,r,R,y,h,d=0,count=4){
    const w=span-d/((r+R)/2);
    const at=(i,R,H)=>point(w*(2*i/count-1),R,H);
    for(let i=0;i<count;i++){
      const a=at(i,r,h),b=at(i+1,r,h),c=at(i+1,R,h),e=at(i,R,h);
      const f=at(i,r,y),g=at(i+1,r,y),j=at(i+1,R,y),l=at(i,R,y);
      quad(F,e,c,b,a);
      quad(F,l,j,c,e);
      quad(F,g,f,a,b);
      if(i===0)quad(F,f,l,e,a);
      if(i===count-1)quad(F,j,g,b,c);
    }
  }
  let r=25;
  for(let i=0;i<18;i++){
    const h=.055+(i+1)*.175;
    if(i===9){ arc(deck,r,r+1.37,0,h-.175);r+=1.37; }
    arc(deck,r,r+pitch,0,h);
    // Pale stone flags mark the walking edges of each tread.
    for(const s of [-1,1]){
      const a=s*span,b=a-s*.93/(r+.5);
      const points=[point(a,r+pitch,h+.018),point(b,r+pitch,h+.018),point(b,r,h+.018),point(a,r,h+.018)];
      quad(aisle,...(s>0?points.reverse():points));
    }
    arc(timber,r+.62,r+1.03,h+.32,h+.435,1.08);
    arc(rail,r+.72,r+.91,h,h+.32,1.23);
    r+=pitch;
  }
  arc(deck,r,r+1.38,0,3.205);
  arc(deck,r+1.38,r+1.7,0,4.18);
  arc(rail,r+1.35,r+1.73,4.18,4.28);
  lay('festivalBank',deck);
  lay('festivalTimber',timber);
  lay('festivalRail',rail);
  lay('festivalAisle',aisle);
}

function theatre({y,put,kit}){
  if(!MESH.festivalShell){shell();fan();}
  const f=kit.frame(X,y,Z,angle);
  for(const [mesh,mat,col] of [['festivalShell','plain',ivory],['festivalPearl','plain',[.642,.68,.697]],
    ['festivalLining','plain',[.514,.472,.39]],
    ['festivalLip','metal',[.432,.452,.426]]]){
    const [x,z]=local(0,-4);
    put(mesh,x,y,z,58,23,46,mat,col,{rot:angle,near:1550,seed:.48});
  }
  for(let i=0;i<6;i++){
    // A through passage at grade between the middle banks preserves the
    // view from the lawn and gives step-free access to the orchestra.
    const a=angle+(i-2.5)*.418+(i<3?-.075:.075);
    const [x,z]=polar(a,36);
    for(const [mesh,mat,col,near] of [['festivalBank','stone',[.231,.20,.156],1050],['festivalAisle','stone',sandstone,620],
      ['festivalTimber','wood',i%2?cedar:bronze,620],['festivalRail','metal',steel,340]]){
      put(mesh,x,y,z,22,4.5,26,mat,col,{rot:a,seed:.44,near});
    }
  }
  // A ribbon of amber guide lighting along the retaining walls.
  for(const s of [-1,1]){
    const t=angle+s*.075,[x,z]=polar(t,38);
    const wall=kit.frame(x,y,z,t);
    wall(-s*.013,.36,0,.071,.225,20.6,'metal',steel,245);
    wall(-s*.042,.475,0,.055,.062,20.7,'glow',[1,.732,.414],245,'box',.84);
  }
  // Level timber stage, rehearsal screen, acoustic wall and shallow stair.
  f(0,0,-1,39,.87,21,'stone',basalt,620);
  f(0,.87,-1,39.1,.14,21.2,'wood',cedar,620);
  f(0,0,-11.35,31,8.15,4.2,'wood',[.185,.076,.031],620);
  // Ticket windows, roof louvres and the equipment loading doors face the
  // street, away from the audience. Service space sits under the last petal.
  f(0,2.9,-14.45,30,.24,2.56,'metal',steel,420);
  f(0,3.14,-15.65,30,.124,.152,'metal',bronze,420);
  f(0,4.98,-13.49,28.4,1.81,.19,'metal',ink,420);
  for(let i=0;i<7;i++)f(0,5.04+.27*i,-13.62,28.48,.118,.195,'metal',basalt,245);
  for(const s of [-1,1]){
    f(s*10.3,.06,-13.53,4.62,2.76,.25,'metal',basalt,420);
    f(s*10.3,.06,-13.69,.071,2.76,.094,'metal',steel,245);
    for(let i=0;i<3;i++){
      const u=s*(1.48+i*2.45);
      f(u,.94,-13.55,2.09,1.57,.3,'metal',ink,420);
      f(u,.85,-13.89,2.24,.119,.96,'stone',sandstone,245);
      f(u,2.26,-13.735,1.17,.066,.11,'glow',[1,.725,.431],145,'box',.82);
    }
    for(const u of [7.43,14.21])f(s*u,0,-15.27,.11,2.94,.11,'metal',steel,420);
  }
  f(0,1.58,-9.12,22,6.1,.32,'metal',ink,620);
  // The venue's screen carries a dawn motif echoed by the rising shells.
  f(0,2.87,-8.91,3.62,3.62,.052,'plain',lacquer,420,'disc');
  for(let i=-21;i<=21;i++){
    const h=.45+1.16*(1+sin(i*.38))*(1-.026*Math.abs(i));
    f(i*.488,3.68-h/2,-8.824,.271,h,.061,'metal',i%4?bronze:sandstone,245);
  }
  for(let i=0;i<5;i++)f(0,0,9.81+i*.43,22,.85-.164*i,.433,'stone',sandstone,420);
  for(const side of [-1,1]){
    f(side*17.3,1,-1.8,3.7,6.1,14.6,'metal',steel,620);
    for(let j=0;j<13;j++)f(side*(11.65+j*.286),1,-8.95,.164,6.9,.22,'wood',bronze,420);
    for(let j=0;j<10;j++)f(side*(15.7+j*.351),1,5.61,.22,5.84,.232,'wood',cedar,420);
    // Suspended speaker arrays and service gantry.
    f(side*14,4.28,3.95,.19,6.02,.19,'metal',steel,420,'cyl');
    for(let j=0;j<7;j++)f(side*14,4.27+j*.421,4.1-.035*j,1.03,.385,.812,'metal',ink,420);
    f(side*17.26,7,-1.9,.44,3.24,.44,'metal',steel,620);
    f(side*17.26,10.24,.85,.44,.42,6.27,'metal',steel,620);
  }
  f(0,10.18,4.04,35.22,.46,.5,'metal',steel,620);
  for(let j=-8;j<=8;j++){
    f(j*1.52,9.6,4.16,.48,.63,.59,'metal',ink,245);
    f(j*1.52,9.68,4.47,.324,.324,.07,'glow',[1,.775,.523],165,'disc',.86);
  }
}

export function festivalPark(ctx){
  const {c,y,site}=ctx;
  c.publicPark.name='Ribbon Grove';
  theatre(ctx);
  woodland(ctx);
  plant(ctx);
  site.view('ribbon','Ribbon Grove stage',181.76,y+4.85,7357.32,-69,-8,56);
  site.view('ribbonshade','Camphor court',80,y+1.67,7328,33,-3,58);
  site.view('ribbonbowl','Festival terraces',X,y+4,Z,-59,37,48,126);
  site.view('ribbonair','Ribbon Grove from above',167,y,7399,0,71,48,330);
}

// The paved stage apron is continuous with the sidewalk. Its outer ring
// doubles as a running circuit and carries the two side entrances.
function concourse({site,kit,y}){
  const {pave,path,strip,gate}=site;
  const arc=(r,a=0,b=2*PI,n=72)=>Array.from({length:n+1},(_,i)=>polar(a+(b-a)*i/n,r));
  const west=polar(-PI/2,53),east=polar(PI/2,53),south=polar(0,53),north=polar(PI,53);
  pave(arc(49.4).slice(1),'parkSand',.018);
  pave(arc(31.5).slice(1),'parkStone',.022);
  path(arc(53),7.9,'parkStone',.029);
  strip(arc(56.6),.44,'parkBrick',.034);
  strip(arc(49.7),.26,'parkSlate',.034);
  for(const r of [33.4,34.2,41.4,46.1])strip(arc(r,angle+1.33,angle+2*PI-1.33,46),.28,'parkStone',.031);
  for(let i=0;i<9;i++){
    const t=angle+1.36+i*(2*PI-2.72)/8;
    strip([polar(t,33),polar(t,49.5)],i%2?.4:1.25,'parkStone',.032);
  }
  path([gate(0,.706),north,polar(PI,34)],13.8,'parkStone',.03);
  path([gate(1,.295),east,polar(PI/2,34)],13.8,'parkStone',.03);
  path([gate(0,.935),polar(3*PI/4,53),polar(3*PI/4,34)],8.8,'parkStone',.03);
  path(arc(37.5,angle+1.52,angle+2*PI-1.52,42),4.28,'parkStone',.037);
  for(const side of [-1,1]){
    // Perimeter seating faces the plaza. Leave the radial sight lines open.
    for(const a of [.374,1.17,1.94,2.73]){
      const t=angle+PI+side*a;
      const [x,z]=polar(t,58.35);
      kit.bed(x,y,z,t,7.6,2.2);
      for(const dt of [-.036,.036]){
        const [u,v]=polar(t+dt,56.29);
        kit.bench(u,y+.03,v,t+dt+PI,2.86);
      }
      const [u,v]=polar(t+.093,56.15);
      kit.lamp(u,y+.03,v,t);
    }
    for(const a of [.257,.514,1.04,1.306]){
      const t=angle+PI+side*a;
      const [x,z]=polar(t,43.8);
      pave(Array.from({length:12},(_,i)=>[x+2*cos(i*PI/6),z+2*sin(i*PI/6)]),'parkBed',.04);
      kit.tree(x,y,z,9.4,7.56);
    }
  }
  for(const [x,z,a] of [[235,7284,PI],[292,7353,PI/2],[219,7400,0],[170,7351,-PI/2]]){
    kit.sign(x,y,z,a);
  }
  // Keep the middle break as a usable approach. The seating bank's inner
  // radius is 25 m. An arc in front links the two ends to the central aisle.
  path([polar(angle,53),polar(angle,14)],3.28,'parkStone',.042);
  path(arc(23.55,angle-1.20,angle+1.2,32),2.5,'parkStone',.041);
  return {west,south};
}

// Skating oval with a perimeter walk and roofed stands beside each straight.
function skate({site,kit,y}){
  const {strip,pave,path,panel}=site;
  const x=254,z=7465;
  const oval=r=>{
    const p=[];
    for(const s of [1,-1])for(let j=0;j<=20;j++){
      const t=PI*j/20;
      p.push([x+s*r*cos(t),z+s*(9+r*sin(t))]);
    }
    return [...p,p[0]];
  };
  pave(oval(19.4).slice(1),'parkStone',.022);
  path(oval(17.4),3.72,'parkStone',.025);
  pave(oval(14.64).slice(1),'parkTrack',.03);
  pave(oval(9.56).slice(1),'parkTeal',.038);
  for(const r of [9.67,12.05,14.37])strip(oval(r),.116,'parkIvory',.043);
  for(const r of [10.85,13.2])for(let i=0;i<4;i++){
    panel(x+r,z-6.1+i*.38,2.22,.116,0,'parkIvory',.044);
  }
  // The marked roller-hockey practice pad stays flush with the track.
  const ring=(v,r)=>Array.from({length:33},(_,i)=>[x+r*sin(i*PI/16),z+v+r*cos(i*PI/16)]);
  for(const v of [-10.2,0,10.2])strip(ring(v,v?1.71:2.42),.096,'parkIvory',.045);
  for(const v of [-14.3,0,14.3])panel(x,z+v,v?15.4:18.9,.111,0,'parkIvory',.045);
  for(const s of [-1,1]){
    const a=s*PI/2;
    const f=kit.frame(x+20*s,y,z,a);
    for(const t of [-9,9])kit.lamp(x+s*18.81,y+.025,z+t,a);
    for(const t of [-6.05,-2.95,2.95,6.05])kit.bench(x+s*19.1,y+.02,z+t,-a,2.8);
    for(const t of [-7.2,-2.3,2.3,7.2]){
      f(t,0,.15,.26,3.23,.26,'metal',steel,420,'cyl');
      f(t,3,-1.27,.19,.22,4.07,'metal',steel,420);
    }
    f(0,3.22,-1.27,15.56,.17,4.1,'metal',ivory,620);
    for(let i=0;i<16;i++)f(i-7.5,3.39,-1.27,.054,.072,4.1,'metal',sandstone,145);
  }
  return [[x,z-26.4],[x+17.4,z],[x,z+26.4],[x-17.4,z]];
}

function woodland(ctx){
  const {site,kit,y}=ctx;
  const {path,strip,curve,pave,panel,gate}=site;
  const {west,south}=concourse(ctx);
  const [top,right,bottom,left]=skate(ctx);
  const ribbon=(pins,w=3.4,mat='parkStone',dy=.033)=>path(curve(pins,5),w,mat,dy);
  // A direct link from the stage to the western garden, with a second
  // east-west crossing at the pinch between the two performance lawns.
  const spring=[93,7316],fork=[133,7410],bend=[211,7435],rim=[208,7497];
  const main=ribbon([spring,[118,7325],[149,7325],west],6.8,'parkStone',.039);
  const cross=ribbon([gate(3,.31),[57,7443],[82,7431],[107,7426],fork,[166,7396],polar(angle,53)],5.45,'parkStone',.039);
  for(const p of [main,cross])for(const side of [-1,1]){
    strip(p,.175,'parkBrick',.043,side*(p===main?2.93:2.2));
  }
  ribbon([gate(0,.37),[131,7299],[118,7325]],4.5);
  const glade=ribbon([[118,7325],[101,7349],[107,7384],[107,7426]],3.2,'parkSand');
  const central=ribbon([fork,[176,7423],bend,top],5.4,'parkStone',.037);
  ribbon([bend,[216,7416],south],4.4);
  ribbon([gate(1,.555),[275,7403],top],5.6,'parkStone',.036);
  ribbon([gate(1,.787),[289,7466],right],5.6);
  ribbon([gate(2,.134),[260,7504],bottom],4.8);
  const meadow=ribbon([bottom,[235,7496],rim,[155,7510],[111,7504],[86,7486],[82,7431]],3.85);
  ribbon([rim,[220,7471],bend],3.3,'parkSand');
  ribbon([[220,7471],left],3.3);
  ribbon([gate(2,.58),[155,7510]],5.2);
  ribbon([gate(2,.909),[76,7504],[86,7486]],4.25);
  // Two footpaths weave between groves, meeting at a succession of glades.
  const braid=[[76,7333],[88,7354],[71,7377],[89,7401],[82,7431],[63,7459],[76,7504]];
  const trail=ribbon(braid,3.9,'parkStone',.037);
  ribbon([[63,7331],[62,7354],[89,7377],[70,7401],[82,7431],[57,7443],[46,7481],gate(3,.154)],2.75,'parkSand');
  ribbon([gate(3,.58),[56,7378],[71,7377]],4.05);
  ribbon([gate(3,.954),[51,7294],[61,7303]],4.45);
  ribbon([gate(0,.209),[87,7296],[86,7299]],4.35);
  // Recess the seats in short stone bays so the whole trail stays usable.
  function bay(p,i,offset){
    const [u,v]=p[i],a=Math.atan2(p[i-1][1]-p[i+1][1],p[i+1][0]-p[i-1][0]);
    const x=u+offset*sin(a),z=v+offset*cos(a);
    panel(x,z,6,2.88,a,'parkStone',.029);
    kit.bench(x,y+.03,z,offset>0?a+PI:a,2.86);
    kit.lamp(x+2.38*cos(a),y+.03,z-2.38*sin(a),a);
  }
  for(const i of [3,8,16,24,27])bay(trail,i,i%2?2.91:-2.91);
  for(const i of [4,9,12])bay(glade,i,-2.64);
  for(const i of [6,9,13,17,21,23])bay(meadow,i,i%2?2.93:-2.93);
  bay(main,9,4.44);
  bay(central,6,3.81);
  bay(cross,22,-3.79);
  // The garden contains an arbour and an all-weather gathering circle.
  const loop=Array.from({length:49},(_,i)=>[75+18*sin(i*PI/24),7316+18*cos(i*PI/24)]);
  path(loop,4.7,'parkStone',.036);
  strip(loop,.3,'parkBrick',.041,-1.99);
  pave(loop.slice(1),'parkSand',.021);
  const ring=r=>loop.map(([x,z])=>[75+(x-75)*r/18,7316+(z-7316)*r/18]);
  pave(ring(9.2).slice(1),'parkStone',.031);
  strip(ring(8.8),.24,'parkSlate',.036);
  strip(ring(6.8),.45,'parkBrick',.036);
  const f=kit.frame(75,y,7316,0);
  f(0,0,0,10.1,.136,10.1,'stone',basalt,620,'cyl');
  f(0,.13,0,9.12,.28,9.12,'stone',sandstone,620,'cyl');
  f(0,.41,0,8.4,.104,8.4,'wood',cedar,420,'cyl');
  f(0,.512,0,7.03,.11,7.03,'stone',[.064,.04,.014],420,'cyl');
  kit.tree(75,y+.61,7316,12.7,11.5);
  for(let i=0;i<26;i++){
    const t=i*PI/13;
    f(2.71*sin(t),.5,2.71*cos(t),1.55,.67+.25*sin(3*t),1.35,
      'leaf',i%4?[.066,.172,.025]:[.156,.107,.024],145,'parkBush',.5+.31*sin(7*t),t);
  }
  for(let j=0;j<11;j++){
    const t=(j-5)*.24+PI*1.245;
    const [x,z]=[75+12.52*sin(t),7316+12.52*cos(t)];
    const f=kit.frame(x,y,z,t);
    f(0,0,1.54,.205,3.46,.205,'wood',cedar,420);
    f(0,3.4,.16,.201,.225,3.26,'metal',steel,420);
    f(0,3.39,1.54,3.42,.27,.235,'metal',steel,420);
    f(0,3.39,-1.19,2.78,.27,.235,'metal',steel,420);
    for(let i=-3;i<=3;i++)f(.412*i,3.65,.02,.159,.18,3.93,'wood',bronze,245,'box',.562,.032*i);
    if(j%2===1)kit.bench(x,y+.024,z,t+PI);
  }
}

// Keep the lawn continuous under the long view towards the shell. Sample the
// forest only outside those clearings, with wider gaps beside all footpaths.
function plant({c,y,put,kit}){
  const {paths}=c.publicPark;
  let state=388057;
  const random=()=>((state=state*16807%2147483647)/2147483647);
  const nearPath=(x,z,r)=>paths.some(({points:p,width})=>{
    const limit=r+width/2;
    for(let i=1;i<p.length;i++){
      const [u,v]=p[i-1],dx=p[i][0]-u,dz=p[i][1]-v;
      if(x+limit<min(u,u+dx)||x-limit>max(u,u+dx)||z+limit<min(v,v+dz)||z-limit>max(v,v+dz))continue;
      const t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
      if((x-u-dx*t)**2+(z-v-dz*t)**2<limit**2)return true;
    }
    return false;
  });
  const trees=c.furniture.trees;
  for(let i=0;i<2300;i++){
    const x=39+260*random(),z=7279+239*random();
    if(hypot(x-X,z-Z)<61||hypot(x-75,z-7316)<21.8||
       hypot(x-254,max(0,Math.abs(z-7465)-9))<23.4)continue;
    if(hypot((x-155)/54,(z-7465)/34)<1||
       hypot((x-131)/38,(z-7450)/26)<1||
       hypot((x-138)/25,(z-7367)/31)<1||
       hypot((x-157)/29,(z-7385)/14)<1||
       hypot(x-202,z-7414)<12)continue;
    const h=9.7+random()*6.8,w=h*(.78+random()*.21);
    if(c.furniture.seats.some(([u,v])=>(x-u)**2+(z-v)**2<10))continue;
    if(trees.some(([u,v,H,W])=>(u-x)**2+(v-z)**2<((W+w)*.272)**2)||nearPath(x,z,1.7))continue;
    kit.tree(x,y,z,h,w);
    if(i%3===0){
      const a=random()*2*PI;
      for(let j=0;j<3;j++){
        const t=a+j*1.17;
        const u=x+1.27*sin(t),v=z+1.27*cos(t);
        if(nearPath(u,v,.9))continue;
        put('parkBush',u,y,v,1.73,.55+random()*.65,1.43,'leaf',
          [.045,.102+random()*.04,.025],{rot:t,seed:random(),near:145});
      }
    }
  }
}

