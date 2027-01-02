// B14 Station 07. Cut in the load-court wearing course only, in survey
// metres. The centre stays as a single strip, in its old slot.
// All existing material seeds, moving paths and the painter order stay put.
import assert from 'node:assert/strict';
const {max,min,abs}=Math;
const key='gx07Floor',base=.14,top=.175,epsilon=.000001;
const square=s=>s.groups.paving.boxes.find(q=>q.x===121&&q.X===160&&q.v===-1147&&q.V===-1067);
const centre=s=>s.groups.paving.boxes.find(q=>q.x===121&&q.X===160&&q.v===-1108.125&&q.V===-1103.875);
const area=q=>(q.X-q.x)*(q.V-q.v);
const round=x=>Math.round(x*1e5)/1e5;
const overlap=(a,b)=>min(a.X,b.X)-max(a.x,b.x)>epsilon&&min(a.V,b.V)-max(a.v,b.v)>epsilon;

export function floor(old){
  const s=structuredClone(old),slab=square(s);
  assert.equal(slab.y,.14);
  assert(abs(slab.h-top)<epsilon&&slab.mat==='deck'&&!s.groups[key]);
  // Native Garrison cast surfaces and plain steel. Flat edges keep the
  // highlights on the rail head rather than bevel every seam and letter.
  const palette={
    conc0:[81,.306,.295,.27],conc1:[81,.324,.314,.29],conc2:[81,.293,.282,.261],
    patch:[81,.245,.238,.223],bay:[81,.249,.24,.221],rub:[81,.17,.164,.15],
    rubber:[81,.133,.13,.124],scrape:[81,.208,.201,.189],grout:[16,.082,.081,.075],
    lip:[16,.202,.198,.181],joint:[16,.055,.054,.05],railWeb:[16,.105,.109,.111],
    railHead:[16,.377,.365,.32],scour:[16,.253,.255,.244],grate:[16,.131,.137,.14],
    slot:[16,.016,.019,.02],fastener:[16,.403,.4,.371],
    ochreMark:[16,.77,.438,.068],worn:[81,.49,.325,.116],chalk:[81,.58,.554,.482]
  };
  for(const [k,[m,...c]] of Object.entries(palette)){
    const tone='sq'+k;
    assert.equal(s.palette[tone],undefined);
    s.palette[tone]=c;s.finishes[tone]=m;
  }
  // A span is the whole thickness from substrate to finish. Subtract each
  // insert footprint from its parent before adding it. No layer floats.
  let fill=[{...slab,y:base,h:top,mat:'sqconc0'}];
  const cut=(x,X,v,V,t,drop=0)=>{
    const q={x:round(x),X:round(X),v:round(v),V:round(V),mat:'sq'+t,h:round(top-drop),y:base};
    assert(q.x>=slab.x&&q.X<=slab.X&&q.v>=slab.v&&q.V<=slab.V&&palette[t]&&q.X>q.x&&q.V>q.v,JSON.stringify(q));
    const out=[];
    for(const r of fill){
      if(!overlap(q,r)){out.push(r);continue}
      const a=max(q.x,r.x),b=min(q.X,r.X),l=max(q.v,r.v),h=min(q.V,r.V);
      if(a>r.x)out.push({...r,X:a});
      if(b<r.X)out.push({...r,x:b});
      if(l>r.v)out.push({...r,x:a,X:b,V:l});
      if(h<r.V)out.push({...r,x:a,X:b,v:h});
    }
    out.push(q);fill=out;
  };
  // Large poured panels around smaller wheel-load pads. A flush seal
  // around the joints leaves the running line and plinth feet flush.
  const xs=[121,126.4,132.44,138.52,144.6,150.62,155.5,160];
  const vs=[-1147,-1141.55,-1136.46,-1131.36,-1125.73,-1120.33,-1115.08,-1109.84,-1105.41,-1101.65,-1096.3,-1091.25,-1086,-1080.66,-1075,-1070.87,-1067];
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<vs.length-1;j++){
    const t=(i*19+j*13+i*j*3)%11;
    cut(xs[i],xs[i+1],vs[j],vs[j+1],t<4?'conc0':t===9?'patch':t<7?'conc1':'conc2');
  }
  for(const v of vs.slice(1,-1))cut(121,160,v-.024,v+.024,'grout');
  for(const x of xs.slice(1,-1))cut(x-.022,x+.022,-1147,-1067,'grout');
  // The two slots beside the counter take reversing trailers at right
  // angles to the loading face. One additional apron serves the rack.
  function paint(x,X,v,V,along='u'){
    const a=along==='u'?x:v,b=along==='u'?X:V,L=b-a;
    const stroke=(l,h,c)=>along==='u'?cut(l,h,v,V,c):cut(x,X,l,h,c);
    for(const [l,h,t] of [[0,.14,'ochreMark'],[.14,.21,'worn'],[.229,.46,'ochreMark'],
      [.46,.523,'worn'],[.565,.91,'ochreMark'],[.91,1,'worn']])stroke(a+L*l,a+L*h,t);
  }
  function tyre(x,X,v,w,seed){
    const a=x+.91*seed,b=X-.48*seed;
    cut(a,b,v-w,v+w,'scrape');
    cut(a+.32,b-.28,v-w*.55,v+w*.67,'rub');
    cut(b-1.64,b-.46,v-w*.68,v+w*.71,'rubber');
    cut(a+.87,a+1.85,v-w*.33,v+w*.21,'scrape');
  }
  // Worn corners and a broken stencil. The numerals face the approach
  // from the west. One has a square foot, two has an open diagonal break.
  for(const [i,z] of [-1112.49,-1117.72].entries()){
    const a=132.88,b=144.4;
    cut(a,b,z-2.38,z+2.38,'bay');
    for(const sign of [-1,1]){
      const t=z+sign*2.22;
      paint(a,b,t-.083,t+.083);
      cut(a,a+.19,min(t,z+sign*.91),max(t,z+sign*.91),'ochreMark');
      tyre(133.3,b-.67,z+sign*1.07,.225,i+(sign>0?.4:0));
    }
    paint(b-.17,b,z-2.12,z+2.12,'v');
    for(const t of [z-1.5,z+.69]){
      cut(b-.66,b-.37,t,t+.81,'railWeb');
      cut(b-.61,b-.45,t+.08,t+.73,'railHead');
    }
    const X=a+.58;
    if(!i){
      cut(X,X+.21,z-.44,z+.44,'chalk');
      cut(X+.21,X+1.56,z-.112,z+.102,'chalk');
      cut(X+1.29,X+1.56,z-.35,z-.112,'chalk');
    }else{
      for(const k of [0,.69,1.38])cut(X+k,X+k+.19,z-.51,z+.51,'chalk');
      cut(X+.19,X+.69,z-.51,z-.31,'chalk');
      cut(X+.88,X+1.38,z+.31,z+.51,'chalk');
      cut(X+.7,X+.88,z-.08,z+.02,'bay');
    }
    cut(138.495,138.545,z-2.38,z+2.38,'grout');
  }
  cut(127.16,131.6,-1095.96,-1086.28,'bay');
  for(const x of [127.29,131.31])paint(x,x+.15,-1095.96,-1086.28,'v');
  for(const x of [128.32,130.39]){
    cut(x-.18,x+.2,-1095.1,-1086.76,'scrape');
    cut(x-.1,x+.087,-1092.5,-1087.1,'rub');
    cut(x-.61,x+.56,-1086.81,-1086.63,'worn');
  }
  // Short broken bay corners by the pallet shelter on the other side.
  for(const x of [126.13,132.462]){
    const t=x<130?1:-1;
    cut(x,x+.2,-1131.8,-1128.4,'worn');
    cut(min(x,x+1.82*t),max(x,x+1.82*t),-1123.07,-1122.92,'ochreMark');
    cut(x,x+.2,-1124.63,-1123.07,'ochreMark');
  }
  // Low edge at the western mouth of the receiving pads. 2, 4 and
  // 6 mm stepped iron shoulders lead to a slot 9 mm below the yard.
  // Two short lengths pass either side of the through vehicle path.
  for(const [v,V] of [[-1125.706,-1109.83],[-1101.7,-1087.6]]){
    cut(132.02,132.86,v,V,'lip',.002);
    cut(132.115,132.765,v,V,'railWeb',.004);
    cut(132.23,132.65,v,V,'grate',.006);
    const n=Math.floor((V-v)/1.91);
    for(let j=0;j<n;j++){
      const a=v+(V-v)*j/n,b=v+(V-v)*(j+1)/n;
      cut(132.18,132.7,a,a+.055,'joint',.006);
      for(let i=0;i<14;i++){
        const c=a+.137+i*(b-a-.19)/14;
        cut(132.265,132.615,c,c+.053,'slot',.009);
      }
      for(const t of [132.14,132.68])cut(t,t+.06,a+.178,a+.29,'fastener',.004);
    }
  }
  // Load-rated covers across the centre. The darker slots and clamps
  // are interrupted where the flush steel wheel paths cross them.
  cut(132.13,132.75,-1109.83,-1101.7,'railWeb');
  for(let j=0;j<8;j++){
    const a=-1109.81+j*1.013;
    cut(132.173,132.707,a,a+.974,'grate');
    for(const t of [132.226,132.574])for(const v of [a+.077,a+.793])cut(t,t+.068,v,v+.108,'fastener');
    for(let k=0;k<5;k++)cut(132.196,132.684,a+.21+k*.116,a+.268+k*.116,'slot',.005);
  }
  // Wheel paths from the station apron towards the bridge and winch.
  // They finish inside the apron. No raised rail or kerb across the street.
  for(const [i,v] of [-1108.39,-1103.61].entries()){
    cut(121.38,159.56,v-.236,v+.236,'joint');
    cut(121.38,159.56,v-.198,v+.198,'railWeb');
    cut(121.38,159.56,v-.101,v+.101,'scour');
    for(const [j,x] of [121.38,126.4,132.44,138.52,144.6,150.62,155.5].entries()){
      const X=j===6?159.56:xs[j+1];
      cut(x+.06,X-.04,v-.058,v+.058,'railHead');
      cut(x+.46+i*.57,x+1.41+i*.57,v-.033,v+.044,'scour');
      if(j>0){
        cut(x-.03,x+.03,v-.198,v+.198,'joint');
        for(const a of [x-.195,x+.08])for(const z of [v-.171,v+.101])cut(a,a+.115,z,z+.07,'fastener');
      }
    }
    for(const a of [121.38,159.37])cut(a,a+.19,v-.236,v+.236,'worn');
  }
  // The continuous traffic apron retains the original 35 mm course in
  // its original draw slot. Keep the cross-drain covers at either side.
  cut(121,160,-1108.125,-1103.875,'conc2');
  Object.assign(slab,fill.pop());
  // Erase purely representational subdivisions of the same material.
  for(const [x,X,z,Z] of [['x','X','v','V'],['v','V','x','X']]){
    fill.sort((a,b)=>a[z]-b[z]||a[Z]-b[Z]||a[x]-b[x]);
    const out=[];
    for(const b of fill){
      const a=out.at(-1);
      if(a&&a[z]===b[z]&&a[Z]===b[Z]&&a[X]===b[x]&&a.h===b.h&&a.mat===b.mat)a[X]=b[X];
      else out.push({...b});
    }
    fill=out;
  }
  // reach.js omits an individual box if both plan dimensions are under
  // 90 mm. Consolidate residual cuts into the adjoining plate, preferring
  // the matching finish. The plan union and installed height are invariant.
  function consolidate(){
    let changed=false;
    function fuse(q,x,X,z,Z){
      const candidates=fill.filter(r=>r!==q&&q.h===r.h&&q[z]===r[z]&&q[Z]===r[Z]&&(q[x]===r[X]||q[X]===r[x]));
      if(!candidates.length)return false;
      const cost=r=>Number(r.mat!==q.mat)*1000+Number(r.mat==='sqfastener')*100+area(r);
      const r=candidates.sort((a,b)=>cost(a)-cost(b))[0];
      r[x]=min(q[x],r[x]);r[X]=max(q[X],r[X]);
      fill.splice(fill.indexOf(q),1);
      return true;
    }
    for(const q of [...fill])if(max(q.X-q.x,q.V-q.v)<.091){
      if(fuse(q,'x','X','v','V')||fuse(q,'v','V','x','X'))changed=true;
    }
    return changed;
  }
  while(consolidate()){}
  // Centre plus half-size is stored in Float32. Edges snap to two
  // Float32 increments at this site's distance so both neighbours
  // reconstruct the exact same boundary in the game and in collision.
  const snap=(x,n)=>Math.round(x*n)/n;
  for(const q of fill){
    q.x=snap(q.x,32768);q.X=snap(q.X,32768);
    q.v=snap(q.v,1024);q.V=snap(q.V,1024);
  }
  s.groups[key]={boxes:fill,meshes:[]};
  return s;
}

// Plan proof over the entire surface. Keep all old seeds stable. Only
// the old slab is split. Every cell sits directly on the original bed.
export function check(old,s){
  const a=square(old),b=centre(s);
  assert(b&&abs(b.h-a.h)<epsilon&&b.y===a.y);
  const expected=structuredClone(old);
  Object.assign(square(expected),b);
  const subset=structuredClone(s);
  delete subset.groups[key];
  for(const k of ['palette','finishes'])for(const t in subset[k])if(t.startsWith('sq')&&!Object.hasOwn(expected[k],t))delete subset[k][t];
  assert.deepEqual(subset,expected);
  const tile=[b,...s.groups[key].boxes],areas={},foot=[];
  for(const g of Object.values(old.groups))for(const q of g.boxes)
    if(abs(q.y-top)<epsilon&&overlap(a,q))foot.push(q);
  let total=0,low=top,thin=100,highest=0;
  for(const [i,q] of tile.entries()){
    assert(q.x>=a.x&&q.X<=a.X&&q.v>=a.v&&q.V<=a.V&&q.y===base&&q.h<=top&&q.h>=top-.009-epsilon,'Off slab');
    assert(max(q.X-q.x,q.V-q.v)>=.091,'Unseated insert');
    for(const [a,b,origin] of [[q.x,q.X,0],[q.v,q.V,6360]]){
      const mid=Math.fround(origin+(a+b)/2),radius=Math.fround(b-a)/2;
      assert.equal(mid-radius,origin+a,'Float32 edge');
      assert.equal(mid+radius,origin+b,'Float32 edge');
    }
    assert(q.X>q.x&&q.V>q.v&&s.palette[q.mat]&&s.finishes[q.mat],'Bad tile');
    for(let j=0;j<i;j++)assert(!overlap(q,tile[j]),'Floor overlap');
    for(const f of foot)if(overlap(f,q))assert.equal(q.h,top,'Lowered footing');
    if(q.v<=-1106&&q.V>=-1106)assert.equal(q.h,top,'Lowered centre of crossing');
    total+=area(q);low=min(low,q.h);highest=max(highest,q.h);
    thin=min(thin,q.X-q.x,q.V-q.v);
    areas[q.mat]=(areas[q.mat]||0)+area(q);
  }
  assert(abs(total-area(a))<epsilon,'Incomplete floor');
  return {boxes:tile.length,footings:foot.length,total:round(total),thin:round(thin),low,highest,
    byFinish:Object.fromEntries(Object.entries(areas).map(([k,v])=>[k,round(v)]))};
}
