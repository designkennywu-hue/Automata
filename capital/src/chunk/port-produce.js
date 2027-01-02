// Aegina harbour fruit boats — tiered, mixed salvage boxes of seasonal produce.
// https://www.kathimerini.gr/k/travel/819405/stigmes-aiginas/
// Athens grocery displays — olives, tins, orderly rows of bottled preserves.
// https://www.thisisathens.org/shopping/local-food-shops
// https://www.thisisathens.org/restaurants/greek-food/where-how-eat-shop-seasonally
// Original design. All dimensions and handwritten prices are art estimates.
import {lay,MESH} from '../meshes.js';
import {tube,quad,box,skin} from './under-base.js';
import {wood,metal,linen,china,brass,shade,walnut,honey,bronze,paper} from './room-kit.js';
const {sin,cos,PI}=Math,tau=PI*2,navy=[.017,.060,.115],sea=[.026,.203,.22],
  pine=[.594,.386,.17],slate=[.015,.023,.025],leaf=[.073,.20,.036],
  white=[.855,.829,.701],berry=[.363,.036,.018],gold=[.832,.486,.093];
// Encode each profile once, retaining the installation pivot in metres.
const fixtures=new Map();
function part(id,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((x,i)=>Math.max(.0001,x-lo[i])),o=lo.map((x,i)=>i===1?x:x+d[i]*.5);
  for(const f of F){
    const cache=new Map();
    f.P=f.P.map(p=>{
      if(!cache.has(p))cache.set(p,p.map((x,i)=>(x-o[i])/d[i]));
      return cache.get(p);
    });
    f.N=f.N.map(n=>{
      const v=n.map((x,i)=>x*d[i]),l=Math.hypot(...v)||1;
      return v.map(x=>x/l);
    });
  }
  lay('inAegina'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('inAegina'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,.698,range);
}
// A single tray frame defines the slope of the slats, the fruit and the bedding.
const c=cos(.342),s=sin(.342);
function incline(F){
  const rot=([x,y,z])=>[x,y*c-z*s,z*c+y*s];
  for(const f of F){f.P=f.P.map(rot);f.N=f.N.map(rot);}
  return F;
}
function angles(n,fn){return Array.from({length:n},(_,i)=>fn(i*tau/n));}
function casework(){
  const shell=[],cleats=[],bed=[];
  box(shell,-.266,0,-.162,.266,.016,.162);
  for(const a of [-1,1]){
    for(const y of [.016,.076]){
      box(shell,-.266,y,.156*a-.006,.266,y+.052,.156*a+.006);
      box(shell,.26*a-.006,y,-.15,.26*a+.006,y+.052,.15);
    }
    for(const b of [-1,1]){
      box(cleats,.241*a-.013,.016,.138*b-.012,.241*a+.013,.141,.138*b+.012);
      box(cleats,.242*a-.008,.019,.163*b-.001,.242*a+.008,.124,.163*b+.001);
    }
  }
  box(bed,-.253,.017,-.149,.253,.077,.149);
  part('Crate',incline(shell));part('Strap',incline(cleats));part('Bed',incline(bed));
}
// Compact stems, hand-drawn sloping digits and vine motifs as single-sided marks.
function stroke(F,x,y,X,Y,w,z){
  const t=.5*w/Math.hypot(X-x,Y-y),a=(Y-y)*t,b=(x-X)*t;
  quad(F,[[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z]],[0,0,1]);
}
const paths={
  A:[[0,0,.34,1,.68,0],[.15,.367,.54,.367]],I:[[.08,0,.08,1]],
  Γ:[[0,0,0,1,.62,1]],N:[[0,0,0,1,.69,0,.69,1]],
  0:[[.13,0,0,.19,.01,.813,.17,1,.45,1,.58,.823,.57,.184,.42,0,.13,0]],
  1:[[.05,.73,.35,1,.35,0],[.07,0,.58,0]],
  2:[[0,.79,.121,.98,.413,1,.565,.819,.515,.61,0,0,.63,0]],
  3:[[0,.931,.547,1,.32,.607,.54,.46,.579,.177,.381,.002,.051,.035]],
  4:[[.455,.961,0,.296,.654,.296],[.461,.65,.461,0]],
  5:[[.56,1,.071,.985,.022,.56,.346,.594,.576,.505,.587,.194,.409,.003,.021,.024]],
  8:[[.266,.502,.014,.658,.002,.856,.157,.988,.417,.993,.568,.87,.545,.685,.266,.502,.019,.382,.005,.156,.154,0,.429,0,.58,.169,.536,.347,.266,.502]],
  ',':[[.14,.13,.011,-.138]],'€':[[.671,.868,.56,1,.257,.961,.113,.762,.089,.258,.25,.024,.512,.004,.684,.121],[-.046,.583,.482,.59],[-.049,.386,.417,.396]]
};
function script(F,name,x,y,h,slant=0){
  let z=0;
  for(const id of name){
    for(const line of paths[id])for(let i=2;i<line.length;i+=2){
      const u=line[i-2],v=line[i-1],U=line[i],V=line[i+1];
      stroke(F,x+(u+v*slant)*h,y+v*h,x+(U+V*slant)*h,y+V*h,h*.123,z+=.000017);
    }
    x+=h*('I,'.includes(id)?.434:1.013);
  }
}
function paintings(){
  const logo=[],sprig=[];
  script(logo,'AIΓINA',-.279,-.058,.119);
  for(const k of [-1,1]) {
    const p=(x,y)=>[x*k,y,0];
    for(let j=0;j<5;j++){
      const x=.356+.055*j,y=-.047+.0043*j*j;
      stroke(logo,x*k,y,(x+.057)*k,y+.0043*(2*j+1),.005,.00015*j);
      for(const a of [-1,1])quad(logo,[p(x,y),p(x+.023,y+.014+a*.036),p(x+.06,y+.022+a*.047),p(x+.042,y+.008+a*.013)],[0,0,1]);
    }
  }
  stroke(sprig,-.04,-.035,.03,.041,.003,0);
  for(let i=0;i<3;i++)for(const a of [-1,1]){
    const x=-.033+i*.018,y=-.028+i*.02;
    quad(sprig,[[x,y,.0001],[x+.014-a*.017,y+.003+a*.014,.0001],
      [x+.023-a*.025,y+.019+a*.022,.0001],[x+.004-a*.015,y+.014+a*.013,.0001]],[0,0,1]);
  }
  part('Logo',logo);part('Olive',sprig);
}
// The fruit profiles are individual meshes so the renderer can reuse their
// index ranges and shade ripeness and species per item in each stack.
function fruitForms(){
  const shapes=[
    [[-1,.025],[-.72,.72],[-.061,1],[.636,.817],[.985,.036]], // round citrus
    [[-.85,.042],[-.61,.77],[-.034,1],[.578,.876],[.781,.376],[.644,.022]], // tomato
    [[-1,.018],[-.711,.68],[-.234,1],[.283,.75],[.806,.436],[1.34,.19],[1.37,.02]], // pear
    [[-1.36,.022],[-.952,.557],[-.001,.871],[.892,.567],[1.377,.016]], // lemon
    [[-2.32,.024],[-1.91,.721],[-1.22,.95],[.464,.699],[1.718,.454],[2.015,.05]], // aubergine
    [[-2.73,.025],[-2.35,.693],[-.755,.79],[1.91,.611],[2.533,.297],[2.61,.026]], // marrow
    [[-1,.018],[-.737,.675],[-.21,.975],[.326,.961],[.797,.643],[1,.029]] // melon
  ];
  shapes.forEach((profile,id)=>{
    const F=[],G=[],C=[],long=id>=3&&id<=5;
    for(const [y,r] of profile){
      const h=long?.068*y*y:0;
      G.push(angles(id===6?12:id===1?9:7,a=>{
        const R=r*(1+(id===1?.066:id===6?.046:.024)*cos((id===6?6:3)*a+y*.27));
        return long?[R*cos(a),R*sin(a)+h,y]:[R*cos(a),y,R*sin(a)];
      }));
      C.push(long?[0,h,y]:[0,y,0]);
    }
    skin(F,G,C);
    incline(F);
    // Collapse both polar rings to fans. Keeping a shared last corner
    // makes lay emit one triangle per sector, without a pinhole at the tip.
    for(const end of [0,1]){
      const n=G[0].length,k=end?C.length-1:0,sign=end?1:-1;
      const [x,y,z]=C[k],tip=[x,c*y-s*z,s*y+c*z];
      const normal=long?[0,-s*sign,c*sign]:[0,c*sign,s*sign];
      for(const q of F.slice(end?F.length-n:0,end?F.length:n)){
        const close=q.P.map(p=>Math.hypot(...p.map((v,j)=>v-tip[j]))<.06);
        const a=close.findIndex((isTip,j)=>!isTip&&close[(j+3)%4]),b=(a+1)%4;
        q.P=[q.P[a],q.P[b],tip,tip];q.N=[q.N[a],q.N[b],normal,normal];
      }
    }
    part('Fruit'+id,F);
  });
  const tip=[],cap=[];
  tube(tip,[[0,.67,0],[-.12,1.19,.05]],.069,4);
  for(let i=0;i<5;i++){
    const a=tau*i/5,p=(r,h,d)=>[r*cos(a+d),h,r*sin(a+d)];
    quad(cap,[p(.02,.802,0),p(.213,.864,-.57),p(.588,.862,.11),p(.21,.866,.52)],[0,1,0]);
  }
  part('Sprout',incline(tip.concat(cap)));
  const tuft=[];
  tube(tuft,[[0,.153,1.374],[0,.265,1.831],[0,.297,2.025],[.162,.529,2.33]],t=>.619-.489*t,6);
  part('Sepals',incline(tuft));
}
function carrier(){
  const bag=[],strap=[],G=[],C=[];
  for(const [y,w,d] of [[0,.16,.046],[.032,.18,.055],[.258,.177,.05],[.33,.163,.039]]){
    C.push([0,y,0]);
    G.push(angles(20,a=>{
      const r=1+.043*sin(6*a+y*7);
      return [w*r*Math.sign(cos(a))*Math.abs(cos(a))**.46,y+.011*cos(4*a)*y/.33,
        d*r*Math.sign(sin(a))*Math.abs(sin(a))**.67];
    }));
  }
  skin(bag,G,C);
  for(const k of [-1,1])tube(strap,[[-.09,.276,k*.041],[-.081,.351,k*.039],[-.015,.485,.002],
    [.013,.486,0],[.081,.343,k*.036],[.09,.279,k*.04]],.009,6);
  for(const k of [-1,1])tube(strap,[[k*.088,.007,.051],[k*.089,.039,.055],[k*.09,.272,.048],[k*.09,.328,.038]],.009,5);
  part('Bag',bag);part('Tape',strap);
}
// [profile, radius, count across, count deep, colour, price]
const market=[
  [3,.044,6,2,[.917,.666,.021],'1,50'],[1,.048,5,3,[.707,.049,.014],'2,20'],
  [4,.049,5,1,[.099,.022,.115],'1,80'],[0,.044,5,3,[.926,.225,.014],'1,20'],
  [2,.042,6,3,[.429,.524,.043],'2,40'],
  [6,.069,3,2,[.115,.326,.071],'1,00'],[5,.044,6,1,[.108,.296,.076],'1,40'],
  [0,.044,5,3,[.603,.021,.018],'2,00'],[6,.072,3,2,[.745,.477,.115],'1,50'],
  [1,.046,5,3,[.879,.156,.011],'2,50']
];
function jars(){
  // Shelf blocks the bases. Only lids need their upper surface.
  const V=[],L=[],ring=angles(12,a=>[.5*cos(a),0,.5*sin(a)]);
  skin(V,[ring,ring.map(([x,,z])=>[x,1,z])],[[0,0,0],[0,1,0]]);
  const origin=[0,1,0],up=[0,1,0];
  for(let i=0;i<12;i++){
    const [x,,z]=ring[i],[u,,v]=ring[(i+1)%12];
    L.push({P:[[u,1,v],[x,1,z],origin,origin],N:[up,up,up,up]});
  }
  lay('inAeginaJar',V);lay('inAeginaCap',V.concat(L));
}
function forms(){
  if(MESH.inAeginaLogo)return;
  fruitForms();casework();jars();paintings();carrier();
  const prices=[];
  for(let j=0;j<market.length;j++){
    const i=j%5,front=j<5;
    const P=[];
    script(P,market[j][5]+'€',-.089,-.022,.042,.129);
    for(const q of P)q.P=q.P.map(([x,y,z])=>[x+(i-2)*.55+.051*sin(j*7.5),y+(front?0:.318),z+(front?0:-.39)]);
    prices.push(...P);
  }
  part('Prices',prices);
}
export function produce(K,f,x,z){
  forms();
  const {roll}=K;
  const B=(u,y,v,...a)=>K.b(x+u,y,z+v,...a),C=(u,y,v,w,h,col,m)=>K.emit(m===china||m===linen?'inAeginaJar':'inAeginaCap',x+u,y,z+v,w,h,w,col,m),
    P=(id,u,y,v,...a)=>put(K,id,x+u,y,z+v,...a);
  // Panelled plinth with continuous cap and removable back shelf.
  B(0,0,-.018,3.317,.095,.666,walnut);
  B(0,.089,-.038,3.407,.505,.654,navy);
  for(let i=0;i<23;i++)B((i-11)*.147,.113,.296,.142,.418,.023,shade(sea,.76+.326*roll()));
  for(const y of [.071,.519])B(0,y,.299,3.43,.065,.045,navy);
  for(const i of [-1,1]){
    B(i*1.718,0,-.416,.08,2.215,.081,sea);
    B(i*1.716,0,.296,.074,.591,.083,honey);
  }
  B(0,.584,.011,3.528,.051,.755,honey);
  B(0,.592,.39,3.509,.035,.016,pine);
  B(0,.635,-.174,3.408,.28,.39,navy);
  B(0,.915,-.181,3.524,.038,.384,honey);
  for(const rear of [0,1]){
    const Y=.635+rear*.318,Z=.18-rear*.39;
    B(-.30,Y,Z-.13,2.74,.102,.031,walnut);
    B(-.30,Y,Z+.181,2.749,.052,.025,pine);
    for(let i=0;i<5;i++){
      const j=i+rear*5,X=(i-2)*.55-.3,H=Y+.0545;
      const [id,r,W,D,col]=market[j];
      P('Crate',X,H,Z,[pine,honey,sea,pine,walnut][(i+rear*3)%5],wood,0,1,148);
      P('Strap',X,H,Z,rear?pine:honey,wood);P('Bed',X,H,Z,shade(col,.29),linen);
      // A packed layer with a second loose run staggered into the hollows.
      const dx=.491/W,dz=.273/D;
      const depth=[1,.82,1,.8,.85,.61,1][id];
      for(let layer=0;layer<2;layer++)for(let a=0;a<W-layer;a++)for(let b=0;b<Math.max(1,D-layer);b++){
        if(layer&&roll()<(D===1?.48:.224))continue;
        const R=r*(.876+roll()*.165),u=X+dx*(a-(W-layer-1)*.5)+.018*(roll()-.5),
          v=dz*(b-(Math.max(1,D-layer)-1)*.5)+.017*(roll()-.5),
          h=.076+depth*(R+layer*r*(D===1?1.46:1.268)),
          y=H+c*h-s*v,t=Z+s*h+c*v,
          turn=(roll()-.5)*(id>=3&&id<=5?.213:.589);
        P('Fruit'+id,u,y,t,shade(col,.627+.559*roll()),china,turn,R);
        if(id===1||id===0&&rear)P('Sprout',u,y,t,shade(leaf,.58+.64*roll()),linen,turn,R);
        if(id===4||id===5)P('Sepals',u,y,t,leaf,linen,turn,R);
      }
      const u=X+.051*sin(j*7.5);
      B(u,Y+.026,Z+.197,.029,.11,.016,bronze,brass);
      B(u,Y+.051,Z+.213,.225,.093,.017,pine);
      B(u,Y+.058,Z+.223,.21,.079,.006,slate,linen);
    }
  }
  P('Prices',-.3,.733,.4081,white,linen);
  // Counterweight shelf, painted place name and trailing olive branches.
  B(0,1.931,-.375,3.388,.281,.046,navy);
  for(const h of [1.947,2.184])B(0,h,-.346,3.36,.009,.015,gold,brass);
  P('Logo',0,2.076,-.35,white,linen,0,1,148);
  B(0,1.428,-.243,3.36,.042,.295,honey);
  B(0,1.43,-.095,3.362,.039,.016,pine);
  for(const i of [-1,1])B(i*1.649,1.301,-.269,.059,.127,.23,sea);
  // Olive oil in sealed house tins with rolled rims, handle and pouring spout.
  function oil(u,y,v,col){
    B(u,y+.009,v,.154,.226,.132,col,metal);
    for(const d of [0,.235])B(u,y+d,v,.161,.009,.138,bronze,brass);
    B(u,y+.055,v+.067,.131,.132,.005,paper,linen);
    for(const d of [.029,.202])B(u,y+d,v+.066,.15,.009,.003,gold,brass);
    P('Olive',u,y+.123,v+.071,sea,linen);
    C(u+.049,y+.244,v,.037,.026,berry,metal);
    for(const d of [-.057,.016])B(u+d,y+.244,v,.008,.025,.016,bronze,brass);
    B(u-.021,y+.269,v,.081,.007,.017,bronze,brass);
  }
  for(const a of [-1,1]){
    for(let j=0;j<3;j++)oil(a*(1.035+j*.19),1.47,-.213,a===-1?sea:berry);
    for(let j=0;j<5;j++){
      const u=a*(.161+.158*j),h=j>=3?.231:.184,v=-.199+.027*cos(j*3);
      C(u,1.47,v,.128,h,[walnut,leaf,berry,leaf,slate][j],china);
      C(u,1.47+h-.006,v,.132,.023,bronze,brass);
      C(u,1.47+.30*h,v,.13,.39*h,paper,linen);
      P('Olive',u,1.47+.49*h,v+.066,berry,linen,0,.576);
    }
  }
  for(let j=0;j<3;j++){
    const X=1.196+j*.185;
    oil(X,.635,.258,j===1?navy:sea);
    oil(X,.953,-.11,j===0?berry:navy);
    K.bottle(x+X,.953,z-.291,leaf,1.017+.065*j);
  }
  // Washable canvas carrier hooked to the front apron.
  B(-1.236,.552,.359,.025,.028,.087,bronze,brass);
  P('Bag',-1.236,.088,.388,paper,linen);
  P('Tape',-1.236,.088,.388,berry,linen);
  P('Olive',-1.236,.27,.444,sea,linen,0,1.43);
  f.mark('seasonal-produce',x-.3,z+.18,.814);
  f.mark('olive-oil',x+1.381,z+.258,.761);
  f.mark('market-carrier',x-1.236,z+.388,.269);
}
