import {lay,MESH} from '../meshes.js';

// Emerald Pond, the five-sided park between the school and the expressway.
// The survey is local to the City layout. Other layouts keep the seeded park.
const world = ([x,z]) => [x-510,z+6620];
const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const dist = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
const shift = ([x,z],n,r) => [x+n[0]*r,z+n[1]*r];
const left = (a,b) => [(a[1]-b[1])/dist(a,b),(b[0]-a[0])/dist(a,b)];
const rect = (x,z,w,d) => [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];

// Uniform cubic interpolation keeps the promenade junctions on their survey
// pins. Closed rings repeat the first point so strip seams share both vertices.
function curve(p,closed=false,steps=6) {
  const out=[],n=p.length;
  const at=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];
  for(let i=0; i<(closed?n:n-1); i++) {
    const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
    for(let j=0;j<steps;j++) {
      const t=j/steps;
      out.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))));
    }
  }
  return [...out,closed?p[0]:p[n-1]];
}

function offsets(p,closed) {
  const n=p.length-1,normals=p.slice(1).map((b,i)=>left(p[i],b));
  return p.map((_,i)=>{
    const a=normals[i-1]||normals[closed?n-1:0],b=normals[i]||normals[closed?0:n-1];
    const dot=1+a[0]*b[0]+a[1]*b[1];
    return [(a[0]+b[0])/dot,(a[1]+b[1])/dot];
  });
}

function inRing([x,z],p) {
  let inside=false;
  for(let i=1;i<p.length;i++) {
    const a=p[i-1],b=p[i];
    if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))inside=!inside;
  }
  return inside;
}

function closeTo([x,z],p,r) {
  for(let i=1;i<p.length;i++) {
    const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const u=x-a[0],v=z-a[1],t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz)));
    if((u-t*dx)**2+(v-t*dz)**2<r*r)return true;
  }
  return false;
}

// Asymmetric river boulder shared by all the coves. A rolled shoulder
// and a sloping top interrupt the straight waterline even under flat light.
function bankStone() {
  if(MESH.lakeBankStone)return;
  const faces=[],foot=[],rim=[],side=[],top=[];
  for(let i=0;i<7;i++){
    const t=i*2*Math.PI/7,x=Math.sin(t),z=Math.cos(t);
    const r=.46+.04*Math.sin(5*t),k=.33+.08*Math.cos(3*t);
    foot.push([x*r,0,z*r]);
    rim.push([x*k+.07,.66+.11*Math.sin(2*t)+.14*x,z*k-.03]);
    side.push([x*.99,.14,z*.99]);
    top.push([x*.76,.65,z*.76]);
  }
  const tip=[.092,1,.035],up=[0,1,0];
  for(let i=0;i<7;i++){
    const j=(i+1)%7;
    faces.push({P:[foot[i],foot[j],rim[j],rim[i]],N:[side[i],side[j],top[j],top[i]]},
      {P:[rim[i],rim[j],tip,tip],N:[top[i],top[j],up,up]});
  }
  lay('lakeBankStone',faces);
}

// A single set of fitted planks for the whole jetty. Each row connects
// the actual mitred edges rather than overlapping rotated rectangles at
// the bends. The continuous stringers and subfloor carry collision.
function jettyPlanks(p,n) {
  if(MESH.lakePier)return;
  const faces=[],up=[0,1,0];
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],rows=Math.ceil(dist(a,b)/.26);
    function corner(u,side) {
      const [x,z]=shift(mix(a,b,u),mix(n[i-1],n[i],u),side*2.42);
      return [(x-195)/24,1,(z-108)/9];
    }
    for(let j=0;j<rows;j++){
      const s=(j+.018)/rows,t=(j+.982)/rows;
      faces.push({P:[corner(s,-1),corner(s,1),corner(t,1),corner(t,-1)],N:[up,up,up,up]});
    }
  }
  lay('lakePier',faces);
}

export function cityLakePark(c,{K,free,flip,drape,Y0,places,kit}) {
  if(c.ids.join('-')!=='23-22-12-3-15'||Math.hypot(c.lot[0][0]+236.77,c.lot[0][1]-6824.86)>1)return false;
  const lot=c.lot.map(([x,z])=>[x+510,z-6620]);
  let seed=291097;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const put=(mesh,x,y,z,w,h,d,mat,col,rot=0,near=420)=>
    K.put(mesh,x-510,Y0+y,z+6620,w,h,d,mat,col,{rot,near,seed:rnd()});
  const yPoint=([x,z],h)=>[x-510,Y0+h,z+6620];
  function quad(mat,h,p) {
    const [a,b,c,d]=p.map(q=>yPoint(q,h));
    flip(mat,a,b,c,d||c);
  }
  function fan(mat,h,o,p) {
    for(let i=1;i<p.length;i++)quad(mat,h,[o,p[i-1],p[i]]);
  }
  function band(mat,h,p,n,u,v) {
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i];
      quad(mat,h,[shift(a,n[i-1],u),shift(a,n[i-1],v),shift(b,n[i],v),shift(b,n[i],u)]);
    }
  }

  // One continuous water plane. The curved backwaters and islet polygons
  // are star-shaped about their fan centres. The sunny south bank is open.
  drape('grass',c.lot,()=>Y0,.17,30);
  const water=curve([[72,117],[82,92],[120,79],[141,63],[174,57],[205,73],[211,91],
    [193,112],[195,133],[187,146],[159,148],[135,141],[115,152],[85,145]],true,9);
  const island=curve([[94,108],[98,102],[118,96],[130,101],[123,109],[108,115],[97,114]],true);
  const inward=offsets(water,true);
  fan('pond',.205,[144,107],water);
  fan('parkBed',.218,[111,106],island);
  band('shore',.216,water,inward,-1.05,0);
  band('parkSand',.226,island,offsets(island,true),-1.1,.1);

  // The all-weather promenade meets the circuit on its east side. Every
  // route opening terminates flush with the actual inside pavement edge.
  const paths=[],gates=[];
  function gate(i,t) {
    const a=lot[i],b=lot[(i+1)%lot.length],p=mix(a,b,t);
    const g={p,along:[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)],inward:left(a,b)};
    gates.push(g);
    return p;
  }
  function path(points,width,mat,h,closed=false) {
    const n=offsets(points,closed),r=width/2,trim=width>5?.36:.21;
    for(const i of [0,points.length-1]){
      const gate=gates.find(g=>g.p===points[i]||dist(g.p,points[i])<.001);
      if(gate)n[i]=gate.along.map(v=>v*(gate.along[0]*n[i][0]+gate.along[1]*n[i][1]>0?1:-1));
    }
    band(mat,h,points,n,-r+trim,r-trim);
    band('parkSlate',h,points,n,-r,-r+trim);
    band('parkSlate',h,points,n,r-trim,r);
    paths.push({points,width});
  }
  const loop=curve([[54,117],[66,90],[97,73],[128,59],[157,42],[198,48],[223,76],
    [222,110],[208,132],[211,148],[177,166],[140,158],[104,169],[68,156]],true);
  path(loop,5.2,'parkStone',.225,true);
  path(curve([gate(1,.84),[21,112],[38,119],[54,117]]),4.8,'parkStone',.207);
  path(curve([gate(0,.938),[29,195],[55,178],[68,156]]),3.2,'parkSand',.207);
  path(curve([gate(2,.43),[106,59],[115,60],[128,59]]),3.6,'parkStone',.207);
  path(curve([gate(2,.865),[203,29],[198,48]]),3.4,'parkSand',.207);
  path([gate(0,.495),[140,158]],6.4,'parkStone',.207);

  const north=gate(2,.971),south=gate(0,.109);
  path([north,[244,42],[244,110],[244,182],south],8.2,'parkStone',.24);
  path([gate(4,.255),[244,110],[222,110],[207,110]],8.2,'parkStone',.252);
  path(curve([[244,182],[215,182],[177,166]]),4,'parkBrick',.207);
  path(curve([[244,42],[224,40],[198,48]]),4,'parkBrick',.213);

  const reserves=[];
  function court(x,z,w,d) {
    quad('parkSlate',.258,rect(x,z,w,d));
    quad('parkStone',.275,rect(x,z,w-1.2,d-1.2));
    reserves.push([x,z,w/2,d/2]);
  }
  function bench(x,z,a,len=2.4,y=.275){kit.bench(x-510,Y0+y,z+6620,a,len)}
  function bed(x,z,a,len,w=1.7){kit.bed(x-510,Y0+.275,z+6620,a,len,w)}
  function lamp(x,z,y=.17){kit.lamp(x-510,Y0+y,z+6620)}
  const pi=Math.PI;
  court(233,110,58,25);
  court(140,155,25,17);
  court(244,182,24,21);
  court(244,42,18,14);

  // Paired basalt runners lead through the plaza to the gangway. Flush
  // crosspieces mark the two changes of direction in the paved court.
  function inlay(x,z,w,d){quad('parkSlate',.287,rect(x,z,w,d))}
  for(const s of [-1,1]){
    inlay(233,110+2.84*s,56.8,.20);
    inlay(140+2.46*s,155,.15,15.8);
    const a=s>0?pi:0;
    for(const x of [s>0?209:215,232,255]){
      const offset=x===215?9.35:7.2;
      bed(x,110+offset*s,0,x===209?6.6:8.2,2.4);
      bench(x,110+(offset-2.15)*s,a,3.6);
      lamp(x===209?205.3:x+5.1,x===209?120.4:110+offset*s,.275);
      // Trees grow out of the planted beds, leaving the view down the
      // middle and the pedestrian approaches from the sides unobstructed.
      kit.tree(x-510,Y0+.65,6730+offset*s,9.4,9.2);
    }
    bed(140+9.9*s,151.9,pi/2,5.1);
    bench(140+8.1*s,152,-s*pi/2,3.3);
    lamp(140+9.9*s,148.25,.275);
    // The south court is a covered reading bay recessed off the avenue.
    const z=s<0?188.3:182;
    bed(244+8.7*s,z,pi/2,s<0?5:12);
    bench(244+6.8*s,z,-s*pi/2,3.7);
  }
  for(const z of [177.8,186.2])bench(250.8,z,-pi/2,3.1);
  for(const x of [208,210,242,246])inlay(x,110,.21,5.48);
  for(const g of gates){
    const [x,z]=shift(shift(g.p,g.inward,3),g.along,5.35);
    kit.sign(x-510,Y0+.17,z+6620,Math.atan2(-g.inward[0],-g.inward[1]));
    reserves.push([x,z,1.2,1.2]);
  }

  // A single canopy and circular tree well mark the north threshold.
  put('cyl',250,.275,42,4.1,.39,4.1,'stone',[.34,.32,.28]);
  put('cyl',250,.665,42,3.1,.015,3.1,'plain',[.092,.048,.028]);
  kit.tree(250-510,Y0+.68,42+6620,13,12.7);
  bench(237.4,46.6,pi/2,3.7);
  lamp(237.4,44,.275);

  const cream=[.55,.50,.41],ink=[.041,.063,.064],red=[.36,.054,.022];
  const teak=[.27,.135,.065],gold=[.60,.32,.09],tile=[.038,.119,.119];
  const box=(x,y,z,w,h,d,mat,col,a=0,near=420)=>put('box',x,y,z,w,h,d,mat,col,a,near);
  for(const x of [249.5,253.8]){
    for(const z of [176,180,184,188])box(x,.275,z,.18,3,.18,'metal',ink);
    box(x,3.27,182,.19,.26,13.5,'metal',ink);
  }
  for(let i=0;i<=32;i++)box(251.65,3.53,175.6+.4*i,5.4,.17,.19,'wood',teak);

  // A low dog-leg timber jetty leads directly to the open pavilion. The
  // bright rails return around the viewing deck, with a gap at the gangway.
  function rail(points,sharedStart=false) {
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],m=mix(a,b,.5),len=dist(a,b);
      const angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
      const count=Math.ceil(len/2.5);
      for(let j=i===1&&!sharedStart?0:1;j<=count;j++){
        const [x,z]=mix(a,b,j/count);
        box(x,.36,z,.21,1.1,.21,'stone',cream,0,800);
        put('frust',x,1.46,z,.28,.11,.28,'stone',cream,0,220);
      }
      for(const h of [.59,.94,1.29])box(m[0],h,m[1],len,.087,.092,'wood',red,angle,h>1?800:300);
    }
  }
  const pier=[[183,110],[188,110],[194,106],[198,106],[204,110],[207,110]];
  const normals=offsets(pier,false);
  jettyPlanks(pier,normals);
  put('lakePier',195,.345,108,24,.015,9,'wood',teak,0,800);
  band('parkSlate',.343,pier,normals,-2.42,2.42);
  for(let i=1;i<pier.length;i++){
    const a=pier[i-1],b=pier[i],m=mix(a,b,.5),angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
    box(m[0],.165,m[1],dist(a,b),i%2?.173:.169,4.46,'wood',ink,angle,800);
    for(const s of [-1,1]){
      const u=shift(a,normals[i-1],2.36*s),v=shift(b,normals[i],2.36*s);
      const [x,z]=mix(u,v,.5);
      box(x,.17,z,dist(u,v),.181,.16,'wood',ink,angle,800);
    }
  }
  for(const s of [-1,1])rail(pier.map((p,i)=>shift(p,normals[i],s*2.27)),true);
  const pavilion=[174,110];
  box(174,.17,110,18,.19,16,'paving',cream,0,1400);
  rail([[183,107.73],[183,102],[165,102],[165,118],[183,118],[183,112.27]]);
  for(const s of [-1,1]){
    const z=110+s*5;
    bench(174,z,-pi/2,3.4,.36);
    for(const x of [168,172,176,180]){
      put('cyl',x,.36,z,.75,.44,.75,'stone',cream);
      put('cyl',x,.8,z,.48,3.72,.48,'wood',red,0,1400);
      put('cyl',x,4.17,z,.55,.12,.55,'brass',gold);
      put('splay',x,4.43,z,.67,.49,.67,'wood',red);
      box(x,4.83,z,.36,.35,2.68,'wood',ink);
      if(s>0)box(x,5.08,110,.31,.26,13,'wood',red);
    }
    for(const x of [170,178]){
      put('cyl',x,4.12,z,.43,.68,.43,'glow',[.54,.19,.051]);
      put('cyl',x,4.02,z,.31,.10,.31,'brass',gold);
    }
    box(174,4.77,z,15,.31,.35,'wood',red);
    box(174,5.14,z+s*1.56,16,.24,.23,'wood',red);
  }
  box(174,5.34,110,16.25,.22,13.62,'wood',ink,0,1400);
  put('frust',174,5.56,110,16.5,1.51,13.84,'tile',tile,0,1400);
  put('gable',174,7.07,110,9.9,1.81,8.304,'tile',tile,0,1400);
  box(174,8.76,110,11.82,.32,.42,'tile',ink,0,1400);
  for(const s of [-1,1]){
    const x=174+s*5.6;
    box(x,9.08,110,.47,.37,.4,'tile',ink);
    put('spire',x,9.45,110,.28,.43,.28,'brass',gold);
  }

  // Stands of rushes hug just the sheltered coves, leaving clear sightlines
  // from both paved landings. The shore stones remain visible at range.
  // Planting has its own sequence so changes to the pavilion cannot move a grove.
  seed=2548698896;
  bankStone();
  function fringe(p,n) {
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],m=mix(a,b,.5);
      if(p===water&&!(m[0]<120||m[1]<74||m[1]>137&&m[0]>129&&m[0]<144||m[0]>185&&m[1]>126))continue;
      const count=Math.ceil(dist(a,b)/.66);
      for(let j=0;j<count;j++){
        const v=mix(a,b,rnd()),normal=mix(n[i-1],n[i],.5);
        const [x,z]=shift(v,normal,rnd()*2.2-1.4);
        if(rnd()<.39){
          const size=.56+rnd()*1.42;
          const tone=.85+.18*Math.cos(x*5-z);
          put('lakeBankStone',x,.063,z,size,.18+size*.32,size*.82,'stone',[.178*tone,.167*tone,.119*tone],rnd()*pi,800);
        }
        for(let k=0;k<2;k++){
          const fern=k===0,[u,w]=shift(v,normal,(fern?-.8:.91)+rnd()-.5);
          put(fern?'bankFern':'wildOats',u,.20,w,1.78,1.07+rnd()*.83,1.78,'leaf',fern?[.07,.18,.051]:[.17,.24,.059],rnd()*pi,86);
        }
      }
    }
  }
  fringe(water,inward);
  fringe(island,offsets(island,true));

  const trees=[];
  function tree([x,z],h,w) {
    kit.tree(x-510,Y0+.17,z+6620,h,w);
    trees.push([x,z]);
  }
  for(const [x,z,h] of [[99,109,8],[107,105,12],[111,111,6],[116,101,9],[122,105,7]]){
    kit.tree(x-510,Y0+.218,z+6620,h,h*.84);
  }
  for(const s of [-1,1]){
    for(const z of [52,59,68,77,86,94,127,136,145,154,163])tree([244+s*6.45,z],11+.74*rnd(),10.9);
    for(const z of [55,82,132,159])lamp(244+s*5.1,z);
  }
  const avoid=([x,z])=>reserves.some(([a,b,w,d])=>Math.abs(a-x)<w+2&&Math.abs(b-z)<d+2);
  const margins=lot.map((a,i)=>left(a,lot[(i+1)%lot.length]));
  function clear(p) {
    const [x,z]=p;
    return !avoid(p)&&free(...world(p),3)&&lot.every(([a,b],i)=>(x-a)*margins[i][0]+(z-b)*margins[i][1]>4)
      &&!inRing(p,water)&&!closeTo(p,water,2.25)&&!paths.some(q=>closeTo(p,q.points,q.width/2+1.85));
  }
  const outside=offsets(loop,true);
  for(let i=0;i<loop.length-1;i+=4) {
    const p=shift(loop[i],outside[i],-4.48);
    if(avoid(p)||paths.slice(1).some(q=>closeTo(p,q.points,q.width/2+1.4)))continue;
    lamp(...p);
    reserves.push([...p,1,1]);
  }
  // Shade the principal walks in groups, opening out at the south
  // terrace and along the meadow. Small tree bays interrupt the procession.
  const shadyTrees=[];
  for(const [pathIndex,step,start,end,side] of [[0,2,0,37,-1],[0,2,0,33,1],
      [0,2,59,76,-1],[1,3,2,17,1],[1,3,3,17,-1],[2,3,2,17,1],[2,3,3,17,-1]]){
    const {points:p,width}=paths[pathIndex],n=offsets(p,pathIndex===0);
    for(let i=start;i<end;i+=step){
      const q=shift(p[i],n[i],side*(width/2+1.85+rnd()*.4));
      if(!clear(q)||trees.some(t=>dist(q,t)<6.35))continue;
      const h=9+rnd()*3;
      tree(q,h,h*.98);
      shadyTrees.push(q);
    }
  }
  for(const side of [-1,1]){
    for(const z of [170,179,188,197,205]){
      const x=140+side*5.45;
      if(clear([x,z]))tree([x,z],10.5,9.8);
    }
  }
  // Satellites around mature broadleaf groups, with a protected picnic
  // meadow towards the school and a long view down the stone forecourt.
  for(const [cx,cz,r,n] of [[36,141,34,26],[51,89,22,10],[90,107,38,18],[106,67,21,8],
    [159,50,24,15],[199,45,22,13],[218,75,18,9],[231,151,23,15],[264,152,30,9],
    [168,182,18,7],[93,167,24,10],[199,189,23,8],[87,204,17,5],[149,28,12,4],[210,25,18,5],[178,168,12,6],[23,189,21,6],[231,198,17,6]]){
    for(let i=0,accepted=0;i<n*12&&accepted<n;i++){
      const a=rnd()*pi*2,d=r*Math.sqrt(rnd()),p=[cx+Math.cos(a)*d,cz+Math.sin(a)*d];
      if(p[0]>233&&p[0]<255||p[0]>32&&p[0]<132&&p[1]>181||!clear(p)||trees.some(t=>dist(p,t)<6.1))continue;
      const h=6.3+7.4*rnd();
      tree(p,h,h*(.7+.27*rnd()));
      accepted++;
    }
  }

  // Loose waves of understorey beneath the west walk canopy.
  for(const [x,z] of shadyTrees){
    const yaw=rnd()*pi*2;
    for(let i=0;i<9;i++){
      const angle=yaw+i*.46,d=1.1+rnd()*1.44;
      const p=[x+Math.cos(angle)*d,z+Math.sin(angle)*d];
      if(paths.some(q=>closeTo(p,q.points,q.width/2+.75))||inRing(p,water)||avoid(p))continue;
      const color=i%3?[.027,.087,.046]:[.12,.21,.052];
      put('parkBush',p[0],.15,p[1],1.27,.45+rnd()*.58,1.27,'leaf',color,angle,146);
    }
  }
  // The sheltered islet has a low evergreen layer between the emergent
  // trees. Dense patches of ferns taper off before the sandy lip.
  for(let i=0;i<430;i++){
    const x=94+36*rnd(),z=96+19*rnd();
    if(!inRing([x,z],island)||closeTo([x,z],island,.63))continue;
    const fern=rnd()<.36,w=1.2+rnd()*1.12;
    put(fern?'bankFern':'parkBush',x,.204,z,w,.51+rnd()*.96,w,'leaf',
      fern?[.061,.118,.034]:[.038,.098,.026],rnd()*pi,fern?86:146);
  }
  c.use='park';
  c.lakePark={
    gates:gates.map(g=>world(g.p)),water:water.map(world),islands:[island.map(world)],
    paths:paths.map(({points,width})=>({points:points.map(world),width})),
    pier:pier.map(world),pavilion:world(pavilion)
  };
  places.push(['Lake park',...world([140,155])],['Emerald Pavilion',...world(pavilion)]);
  return true;
}

