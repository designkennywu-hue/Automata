// Court Walk study only. From capital/ run node chunk/audit/court-signs.mjs --self-test
// Local metres, y measured up from the street. Apply the survey rotation only once.
// The host receives one lay mesh per finish per spot, with its own translation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const pigment={
  iron:['paint',[.027,.060,.066]], rice:['sign',[.97,.83,.586]],
  red:['sign',[.644,.085,.038]], pine:['sign',[.024,.185,.159]],
  dye:['sign',[.033,.081,.218]], brass:['paint',[.69,.355,.077]],
  oak:['wood',[.313,.153,.056]], lens:['lit',[1,.723,.324]]
};
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const mul=(a,t)=>a.map(x=>x*t);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=a=>mul(a,1/Math.hypot(...a));
const corners=(w,h,d=.05)=>[[-w+d,-h],[w-d,-h],[w,-h+d],[w,h-d],[w-d,h],[-w+d,h],[-w,h-d],[-w,-h+d]];
const oval=(w,h,n=24)=>Array.from({length:n},(_,i)=>[w*Math.cos(2*Math.PI*i/n),h*Math.sin(2*Math.PI*i/n)]);
const rectangle=(l,r,b,t)=>[[l,b],[r,b],[r,t],[l,t]];
const eps=1e-6;
// Individually drawn lettering. Coordinates are in eighths of one cap height.
// Joined paths have constant stroke weight including on a sloping shoulder.
const letters={
 A:['00 28 38 60','14 54'],C:['62 51 40 10 01 07 18 58 67'],
 D:['00 08 48 66 62 40 00'],E:['68 08 00 60','04 54'],F:['08 00','18 68','14 54'],
 H:['00 08','60 68','14 54'],I:['08 68','00 60','31 37'],L:['08 00 60'],
 M:['00 08 33 68 60'],N:['00 08 60 68'],O:['10 01 07 18 58 67 61 50 10'],
 P:['00 08 58 67 65 54 14'],R:['00 08 58 67 65 54 14','33 60'],
 U:['08 01 10 50 61 68'],W:['08 10 34 50 68']
};

function makeSite(label,o,basis,groups,parts3d){
  const parts=new Map();
  const point=([x,y,z])=>basis==='north'?[-x,y,-z]:basis==='west'?[-z,y,x]:[x,y,z];
  function face(tint,points){
    if(!parts.has(tint)){
      const [kind,color]=pigment[tint];
      const record={name:'cwSign'+label+'_'+tint,u:o[0],y:o[1],v:o[2],faces:[],color:[...color],kind};
      groups.push(record);parts.set(tint,record);
    }
    const P=points.map(point),n=unit(cross(sub(P[1],P[0]),sub(P[2],P[0])));
    parts.get(tint).faces.push({P,N:P.map(()=>n)});
  }
  // Extrude an even convex outline. Quads only. Omit contact faces of decals
  // and the hidden face of a flush mounting plate to avoid coincident surfaces.
  function prism(c,p,a,b,back=true,side=1){
    // A reversed blade rotates the entire relief around the vertical axis.
    const map=([x,y],z)=>[side*x,y,side*z];
    parts3d.push(bounds(p.flatMap(v=>[a,b].map(z=>add(o,point(map(v,z)))))));
    const ccw=([x,y],[u,v])=>x*v-u*y;
    if(p.reduce((s,v,i)=>s+ccw(v,p[(i+1)%p.length]),0)<0)p=p.slice().reverse();
    const plane=(q,z)=>q.map(v=>map(v,z));
    const cap=q=>{face(c,plane(q,b));if(back)face(c,plane(q,a).reverse());};
    if(p.length===4)cap(p);
    else{
      const centre=mul(p.reduce(add,[0,0]),1/p.length);
      for(let i=0;i<p.length;i+=2)cap([centre,p[i],p[i+1],p[(i+2)%p.length]]);
    }
    for(let i=0;i<p.length;i++){
      const line=[p[i],p[(i+1)%p.length]];
      face(c,[...plane(line,a),...plane(line,b).reverse()]);
    }
  }
  const box=(c,x,X,y,Y,z,Z,back=true)=>prism(c,rectangle(x,X,y,Y),z,Z,back);
  function stamp(z,side=1,relief=.004){
    const fill=(c,path,layer=0,depth=relief)=>{
      const Z=side*z+layer;
      prism(c,path,Z,Z+depth,false,side);
    };
    function pen(c,w,path,layer=0){
      const closed=path[0].every((a,i)=>a===path.at(-1)[i]);
      const dirs=path.slice(1).map((p,i)=>{const [x,y]=unit(sub(p,path[i]));return [-y,x];});
      const strips=path.map((p,i)=>{
        const left=dirs[i-1]??(closed?dirs.at(-1):dirs[0]),right=dirs[i]??(closed?dirs[0]:dirs.at(-1));
        const a=mul(add(left,right),w*.5/(1+dot(left,right)));
        return [add(p,a),sub(p,a)];
      });
      for(let i=1;i<strips.length;i++)fill(c,[...strips[i-1],strips[i][1],strips[i][0]],layer);
    }
    function word(c,text,cx,bottom,h){
      const s=h/8;
      for(let i=0;i<text.length;i++){
        const x=cx+((i-(text.length-1)/2)*9.45-3)*s;
        for(const path of letters[text[i]])pen(c,s*1.36,path.split(' ').map(q=>[x+s*q[0],bottom+s*q[1]]));
      }
    }
    return {pen,word,fill,rect:(c,...a)=>fill(c,rectangle(...a))};
  }
  return {box,prism,stamp};
}

// The square arm, angle brace and four fasteners are common to the shops.
// 'hand' points from the mounting face into the street. The plate is flush.
function hanger(s,hand,reach,top,pickup,at,depth,projection=0){
  const x=t=>hand*(t-reach);
  const b=(c,a,d,...args)=>s.box(c,...[x(a),x(d)].sort((u,v)=>u-v),...args);
  b('iron',0,.034,top-.075,top+.355,-.109,.109);
  for(const y of [top-.026,top+.314])for(const z of [-.073,.073])
    b('brass',.034,.052,y-.015,y+.015,z-.015,z+.015);
  b('iron',.034,reach+pickup+.136,top+.156,top+.223,-.053,.053);
  s.prism('iron',[[x(.034),top+.223],[x(.034),top+.319],[x(.48),top+.251],[x(.48),top+.223]],-.023,.023);
  b('brass',reach+pickup+.136,reach+pickup+.166,top+.151,top+.228,-.058,.058);
  for(const t of [-pickup,pickup]){
    s.box('iron',t-.017,t+.017,at,top+.156,-.021,.021);
    s.box('brass',t-.041,t+.041,at-.042,at+.012,-depth-.01,depth+.01);
  }
  // The arm can reach past the relief for a downlight on each face.
  const lip=depth+projection;
  for(const side of [-1,1]){
    s.box('iron',-pickup+.025,pickup-.025,top+.164,top+.219,...[.053*side,(lip+.073)*side].sort((a,b)=>a-b));
    s.box('lens',-pickup+.05,pickup-.05,top+.149,top+.164,...[(lip+.013)*side,(lip+.061)*side].sort((a,b)=>a-b));
  }
}
function cup(s,c,x,y,f=1){
  const p=path=>path.map(([u,v])=>[x+f*u,y+f*v]);
  s.fill(c,p([[-.277,.057],[.277,.057],[.191,-.103],[.102,-.153],[-.102,-.153],[-.191,-.103]]));
  s.pen(c,.039*f,p([[-.112,-.202],[.112,-.202]]));
  for(const a of [-.117,.027])s.pen(c,.036*f,p([[a,.116],[a+.055,.169],[a+.031,.208],[a+.098,.258]]));
}

function blade(site,s,hand,reach,litDew){
  if(site==='Fold'){
    // A deep bound spine, projecting page edges, a cloth bookmark.
    hanger(s,hand,reach,.512,.251,.512,.077);
    s.box('rice',-.345,.342,-.467,.48,-.054,.054);
    s.box('oak',-.402,-.345,-.501,.512,-.054,.054);
    for(const z of [-.077,.054])s.prism('red',corners(.402,.506,.019).map(([x,y])=>[x,y+.006]),z,z+.023);
    for(const y of [-.363,.348])s.box('brass',-.408,-.402,y,y+.036,-.054,.054);
    s.box('red',.136,.215,-.598,-.467,-.008,.008);
    for(const side of [-1,1]){
      const t=s.stamp(.077*side,side);
      t.word('rice','FOLD',0,-.333,.137);
      for(const d of [-1,1]){
        const leaf=path=>path.map(([x,y])=>[d*x,y]);
        t.fill('rice',leaf([[.026,-.055],[.239,.027],[.239,.317],[.026,.236]]));
        t.pen('rice',.026,leaf([[.292,.255],[.292,-.013],[.015,-.119]]));
      }
      t.rect('brass',-.075,.075,.358,.381);
    }
  }else if(site==='Echo'){
    // Two misregistered sheets. Offset returns are visible from either end.
    hanger(s,hand,reach,.393,.315,.393,.056);
    s.prism('red',corners(.433,.368,.043).map(([x,y])=>[x+.058,y-.103]),-.03,.03);
    s.prism('pine',corners(.433,.368,.043).map(([x,y])=>[x-.04,y+.025]),-.056,.056);
    for(const side of [-1,1]){
      const t=s.stamp(.056*side,side),x=-.04*side;
      t.word('rice','ECHO',x,-.248,.144);
      t.pen('rice',.041,[[x-.156,.035],[x-.225,.035],[x-.225,.32],[x+.072,.32],[x+.072,.277]]);
      t.fill('rice',rectangle(x-.105,x+.178,-.021,.225));
      t.rect('red',x+.226,x+.302,.191,.268);
      t.pen('brass',.024,[[x-.319,.139],[x-.319,.244]]);
    }
  }else if(site==='Dew'){
    // A spun disc with a returned rim and a shallow inset on each face.
    const r=.529;
    hanger(s,hand,reach,r,.202,r*Math.cos(Math.PI/8),.055,litDew?.176:0);
    s.prism('brass',oval(r,r,32),-.055,.055);
    for(const side of [-1,1]){
      s.prism('pine',oval(.494,.494,32),...([side*.055,side*.073].sort((a,b)=>a-b)));
      const t=s.stamp(side*.073,side);
      cup(t,'rice',0,.098,1.06);
      t.word('rice','DEW',0,-.313,.149);
      t.rect('red',.249,.316,.234,.301);
    }
  }else if(site==='Rill'){
    // Indigo cloth fixed to a timber header. A broken selvedge at the hem.
    hanger(s,hand,reach,.609,.282,.609,.05);
    s.box('oak',-.465,.465,.524,.609,-.05,.05);
    s.box('dye',-.397,.397,-.506,.524,-.021,.021);
    for(let j=0;j<13;j++){
      const x=-.393+.061*j;
      s.box(j%4===2?'rice':'dye',x,x+.052,-.592+.016*((7*j)%3),-.506,-.014,.014);
    }
    for(const side of [-1,1]){
      const t=s.stamp(.021*side,side);
      t.word('rice','RILL',0,-.385,.135);
      t.fill('rice',[[0,.432],[.123,.246],[.135,.163],[.077,.102],[-.077,.102],[-.135,.163],[-.123,.246],[-.059,.347]]);
      for(const y of [-.101,.007])t.pen('rice',.039,[[-.3,y],[ -.2,y+.039],[0,y-.017],[.2,y+.039],[.3,y]]);
      t.rect('red',-.071,.071,-.468,-.439);
    }
  }
}

function counter(s){
  // A housed steel badge let into the 100 mm recess above the repair counter.
  s.prism('iron',corners(1.026,.317,.051),0,.041,false);
  s.prism('red',corners(.988,.283,.039),.041,.056,false);
  const t=s.stamp(.056);
  t.word('rice','MEND',.23,-.132,.264);
  // Open-ended spanner and handle, one jaw shorter than the other.
  t.pen('rice',.086,[[-.812,-.176],[-.607,.029]]);
  t.pen('rice',.062,[[-.618,.187],[-.672,.133],[-.66,.054],[-.586,.002],[-.513,.024],[-.465,.072]]);
  for(const x of [-.942,.942])for(const y of [-.234,.234])
    t.rect('brass',x-.014,x+.014,y-.014,y+.014);
  s.box('iron',-.86,.86,.317,.346,0,.161,false);
  s.box('lens',-.79,.79,.295,.317,.083,.144);
}
function steps(s){
  // Follow the ascent. The icon and letters occupy unbroken clay above the grille.
  const t=s.stamp(0,1,.0025);
  t.pen('pine',.048,[[-.511,-.069],[-.391,-.069],[-.391,.037],[-.274,.037],[-.274,.143],[-.162,.143],[-.162,.249],[-.048,.249]]);
  t.word('pine','UP',.246,-.092,.278);
  t.rect('red',-.513,-.184,-.162,-.133);
}
function tea(s){
  // Fired clay stamp above the jars. The tea stand and its pier share the bowl.
  const t=s.stamp(0,1,.003);
  cup(t,'rice',-.632,-.04,1.4);
  t.word('rice','DEW',.455,-.187,.354);
  t.rect('red',1.153,1.261,.072,.18);
  t.rect('rice',-.975,1.26,-.418,-.395);
}

// Coordinates identify a wall face, the span of the mounting plate and the
// location of the board. No survey ID is treated as a mesh array index.
const spots=[
  {name:'Fold',id:1709,skin:'mTerra',wall:-2.5,v:1.72,y:3.515,d:1,r:.642,top:.512},
  {name:'Echo',id:1685,skin:'kClay',wall:.18,v:44.84,y:3.393,d:1,r:.69,top:.393},
  {name:'Dew',id:1698,skin:'kTin',wall:6.2,v:68.365,y:3.662,d:-1,r:.735,top:.529},
  {name:'Rill',id:1771,skin:'bTile',wall:4,v:126.81,y:3.574,d:-1,r:.715,top:.609},
  {name:'Mend',id:1797,skin:'kJade',o:[-4.265,2.913,79.7],axis:'north',make:counter},
  {name:'Up',id:'stair',skin:'kClay',o:[.303,1.306,79.6],axis:'north',make:steps},
  {name:'Tea',id:1698,skin:'kClay',o:[16.38,1.94,70.926],axis:'west',make:tea}
];
function vertices(records){
  return records.flatMap(({u,y,v,faces})=>faces.flatMap(({P})=>P.map(p=>add(p,[u,y,v]))));
}
function bounds(points){
  return [0,1,2].map(k=>{
    const a=points.map(p=>p[k]);return [Math.min(...a),Math.max(...a)];
  });
}
const limit=b=>[[b.u0,b.u1],[b.y,b.h],[b.v0,b.v1]];
function build(survey,litDew=false){
  return spots.map(spot=>{
    const {name,id,skin,o,axis,make,d,wall,r,y,v,top}=spot;
    const parts3d=[],records=[],origin=o||[wall+d*r,y,v],s=makeSite(name,origin,axis,records,parts3d);
    if(make)make(s);else blade(name,s,d,r,litDew);
    const points=vertices(records),hull=bounds(points);
    const k=axis==='north'?2:0,x=o?o[k]:wall,hand=d||-1;
    const fixed=survey.boxes.filter(b=>b.id===id&&b.finish===skin&&Math.abs(limit(b)[k][hand>0?1:0]-x)<eps);
    const backed=p=>fixed.some(b=>limit(b).every(([a,c],i)=>p[i]>=a-eps&&p[i]<=c+eps));
    const contact=points.filter(p=>Math.abs(p[k]-x)<eps);
    assert(contact.length>=4&&contact.every(backed),name+' missing supporting face');
    if(!make){
      // Verify all four corners of the plate fall on one face, not a seam.
      assert(fixed.some(b=>[top-.075,top+.355].every(h=>b.y<=y+h&&b.h>=y+h)&&
        b.v0<=v-.109&&b.v1>=v+.109),name+' plate crosses reveal');
      assert(hull[1][0]>2.86,name+' low over walking strip');
    }
    return {name,records,hull,parts3d,contact:bounds(contact)};
  });
}

export function signs(survey,litDew=false){
  return build(survey,litDew).flatMap(({records})=>records);
}

function selfTest(){
  const survey=JSON.parse(readFileSync(new URL('../shots/city/B7/survey.json',import.meta.url)));
  const lit=process.argv.includes('--project');
  const a=build(survey,lit),records=signs(survey,lit),names=records.map(g=>g.name);
  assert.deepEqual(a.flatMap(g=>g.records),records);
  assert.equal(new Set(names).size,records.length);
  assert(records.length<=45);
  const tris=records.reduce((sum,r)=>sum+r.faces.length*2,0);
  assert(tris<=9000);
  for(const {name,u,y,v,kind,color,faces} of records){
    assert(name.startsWith('cwSign')&&Number.isFinite(u+y+v));
    assert(['lit','sign','paint','wood'].includes(kind)&&color.every(q=>q>=0&&q<=1));
    for(const {P,N} of faces){
      assert(P.length===4&&N.length===4);
      for(let i=0;i<4;i++){
        const normal=cross(sub(P[(i+1)%4],P[i]),sub(P[(i+2)%4],P[i]));
        assert(Math.hypot(...normal)>1e-9&&dot(unit(normal),N[i])>1-1e-8&&Math.abs(Math.hypot(...N[i])-1)<1e-8,name);
      }
    }
  }
  const overlap=(p,q)=>p.map(([x,X],i)=>Math.min(X,q[i][1])-Math.max(x,q[i][0]));
  const intersects=(p,q)=>overlap(p,q).every(x=>x>eps);
  const touches=(p,q)=>{const ext=overlap(p,q);return ext.every(x=>x>=-eps)&&ext.filter(x=>x>eps).length>=2;};
  const old=survey.boxes.map(limit);
  const checkMount=(parts,wall)=>{
    const set=new Set(parts.filter(q=>touches(q,wall)));
    let n=0;
    while(n<set.size){
      n=set.size;
      for(const p of parts)if(!set.has(p)&&[...set].some(q=>touches(p,q)))set.add(p);
    }
    return parts.length===set.size;
  };
  let units=0;
  for(const {hull,name,parts3d,contact} of a){
    assert(!old.some(b=>intersects(hull,b)),name+' hits building');
    assert(a.every(other=>name===other.name||!intersects(other.hull,hull)));
    assert(checkMount(parts3d,contact),name+' disconnected part');
    assert(!checkMount([...parts3d,[[0,1],[40,41],[0,1]]],contact));
    units+=parts3d.length;
    console.log(name,parts3d.length,hull.map(q=>q.map(x=>+x.toFixed(4))));
  }
  assert.throws(()=>signs({...survey,boxes:survey.boxes.filter(b=>b.id!==1685)}),/Echo missing/);
  // Ground-level portions of B7, using a swept 2.4 m square up to 2.6 m
  // high. The upper deck is above every added piece.
  const walks=[
    [[0,-3],[0,22],[-1.41,28],[-1.41,41.3],[4.7,41.3],[4.7,54.1],[0,54.1],[0,69],[0,75.58],[8.2,75.58],[8.2,90],[8.2,104.6],[0,104.6],[0,116],[0,136.2]],
    [[0,67],[0,75.55],[5.86,75.55],[5.86,81.13]],[[0,2],[-1.41,28],[-1.41,40.77],[4.8,40.77],[4.8,33.9]],
    [[-.75,105.2],[-.75,96.7]],[[-1.61,75.58],[-1.61,88.2]],
    [[0,40.9],[-1.25,40.9],[-1.25,48.32]],[[4.7,41.3],[4.7,53.1],[5.5,53.1],[5.5,55.77]],
    [[2.3,131.5],[2.3,136.2]]
  ];
  let sweeps=0;
  for(const path of walks)for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[x,z]=path[i];
    const flow=[[Math.min(u,x)-1.2,Math.max(u,x)+1.2],[0,2.6],[Math.min(v,z)-1.2,Math.max(v,z)+1.2]];
    for(const site of a)assert(!intersects(site.hull,flow),site.name+' over path');
    sweeps++;
  }
  const {angle,origin}=survey,C=Math.cos(angle),S=Math.sin(angle);
  const eye=name=>{const {x,y,z}=survey.views[name],X=x-origin[0],Z=z-origin[1];return [X*C-Z*S,y-10,X*S+Z*C];};
  function ray(o,p,b){
    const d=sub(p,o);
    let min=0,max=1-.055/Math.hypot(...d);
    for(let i=0;i<3;i++){
      if(Math.abs(d[i])<1e-9){if(o[i]<b[i][0]||o[i]>b[i][1])return false;continue;}
      const l=(b[i][0]-o[i])/d[i],r=(b[i][1]-o[i])/d[i];
      min=Math.max(min,Math.min(l,r));max=Math.min(max,Math.max(l,r));
      if(min>max)return false;
    }
    return true;
  }
  let rays=0,visible=0;
  const grid=(key,n,m,pt)=>{
    const o=eye(key);let open=0;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=pt(i,j);rays++;
      if(old.some(box=>ray(o,p,box)))continue;
      open++;visible++;
      for(const q of a)assert(!ray(o,p,q.hull),q.name+' blocks '+key);
    }
    console.log(key,open,'/',n*m);
  };
  grid('courtNorth',33,9,(i,j)=>[-5.4+.55*i,.15+.26*j,75.58]);
  grid('courtFirst',16,13,(i,j)=>[4.05+.21*i,.1+.4*j,56.8]);
  grid('courtTurn',24,4,(i,j)=>[4.2-(i+.5)*7.25/24,(i+1)*.15+.04,[79.61,80.25,81.18,82.3][j]]);
  grid('courtStair',12,3,(i,j)=>[-3.05+(i+.5)*.31,3.6+.15*(i+1)+.04,[84.11,85,86.2][j]]);
  grid('courtTurn',15,1,i=>[-3.8+.25*i,11.09,90.76]);
  grid('courtRoof',23,1,i=>[-3.8+.2*i,10.45,121.8]);
  for(const v of [99.06,97.96])grid('courtSouth',38,22,(i,j)=>[-2.6+.1*i,.05+.1*j,v]);
  // Compare the centre of each readable surface against the survey boxes.
  for(const [key,o,p] of [
    ['Fold',eye('courtNorth'),[-1.858,3.515,1.643]],
    ['Echo',eye('courtFirst'),[.87,3.393,44.784]],
    ['Dew',[5.5,1.53,74],[5.465,3.662,68.438]],
    ['Rill',eye('courtSouth'),[3.285,3.574,126.831]],
    ['Mend',[.12,1.52,69.6],[-4.265,2.913,79.644]],
    ['Up',[.12,1.52,77.6],[.303,1.306,79.5975]],
    ['Tea',[13-2*Math.cos(14*Math.PI/180),1.26,70.92],[16.377,1.94,70.926]]
  ])assert(!old.some(b=>ray(o,p,b))&&!a.some(b=>b.name!==key&&ray(o,p,b.hull)),key+' face blocked');
  console.log('PASS',{records:records.length,tris,units,sweeps,rays,visible});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url&&process.argv.includes('--self-test'))selfTest();
