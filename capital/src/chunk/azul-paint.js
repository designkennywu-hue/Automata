// Alfama worktable, shallow joiner's shelves and pigment cups:
// https://www.aramcoworld.com/en/articles/2025/mj25/portugals-enduring-love-of-tilemaking
// Large wall-mounted cartoons and hand-applied washes at Sant'Anna:
// https://descubralisboa.com/azulejos-em-lisboa-fabrica-santanna/
// Borders, repeat fields and medallion hierarchy:
// https://orangevista.pt/materials-craft
// The pomegranate blossom, wave braid and corner fans are original geometry.
import {MESH,lay} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {wood,metal,stone,brass,china,linen,ink,bronze,steel,walnut,honey,paper,rust,shade} from './room-kit.js';

const {sin,cos,PI}=Math, glaze=[.827,.839,.756], cobalt=[.015,.052,.237],
  wash=[.112,.292,.601],yellow=[.897,.488,.039],sage=[.053,.161,.127],
  body=[.499,.238,.131],slate=[.06,.083,.095],oat=[.601,.464,.27];
const palette=[cobalt,wash,glaze,yellow,[.274,.293,.316]];
const washes=[palette,[[.022,.088,.233],[.033,.366,.399],glaze,[.855,.307,.045]],
  [[.036,.039,.181],[.186,.302,.544],glaze,[.104,.494,.51]]];
const north=[0,0,1];
function transfer(){
  if(MESH.azPetal0)return;
  const fields=palette.map(()=>[]);
  // Work in fractions of the fired panel. Each opaque glaze pass is at a
  // different depth, including the final mortar lines crossing the pattern.
  function patch(k,z,pts){
    const p=pts.map(([x,y])=>[x,y+.5,z]);
    quad(fields[k],p,north);
  }
  const rotate=(x,y,a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
  function ribbon(k,z,n,edge){
    let p=edge(0);
    for(let j=1;j<=n;j++){
      const q=edge(j/n);
      patch(k,z,[p[0],q[0],q[1],p[1]]);
      p=q;
    }
  }
  function frame(k,z,lo,hi){
    for(let i=0;i<4;i++)
      patch(k,z,[[-hi,hi],[hi,hi],[lo,lo],[-lo,lo]].map(([x,y])=>rotate(x,y,i*PI/2)));
  }
  frame(0,.44,.409,.497);
  frame(2,.48,.421,.483);
  frame(1,.53,.425,.479);
  frame(0,.43,.397,.403);
  // Leaf strokes swell at the belly, sharpen to a nib at both ends.
  function leaf(k,z,x,y,a,l,w,curl,n=6){
    ribbon(k,z,n,t=>{
      const v=sin(PI*t),r=(.04+.96*v)*w*(.79+.5*t);
      return [-r,r].map(d=>{
        const [u,vv]=rotate(t*l,curl*v+d,a);
        return [x+u,y+vv];
      });
    });
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2,polar=(u,v)=>rotate(u,v,a);
    for(let j=-4;j<=4;j++){
      const x=j*.09;
      patch(2,.59,[polar(x-.045,.452),polar(x,.477),polar(x+.045,.452),polar(x,.427)]);
      patch(0,.64,[polar(x-.031,.452),polar(x,.466),polar(x+.031,.452),polar(x,.438)]);
    }
    const start=polar(.379,.379);
    for(let j=-2;j<=2;j++){
      const t=a+1.25*PI+j*.329;
      leaf(0,.5+.04*Math.abs(j),...start,t,.22-Math.abs(j)*.029,.026,0,5);
      leaf(1,.66,...start,t,.194-Math.abs(j)*.029,.011,0,4);
    }
    patch(3,.71,[polar(.421,.452),polar(.452,.483),polar(.483,.452),polar(.452,.421)]);
    patch(0,.77,[polar(.441,.452),polar(.452,.463),polar(.463,.452),polar(.452,.441)]);
    // Mirrored tendrils terminate in cobalt eyes on the scalloped rail.
    for(const s of [-1,1]){
      ribbon(0,.57,13,t=>{
        const r=.099-.086*t,b=PI*(.61+2.011*t),w=.007+.006*t;
        return [r-w,r+w].map(d=>polar(.274+d*cos(b),s*(.111+d*sin(b))));
      });
      leaf(1,.52,...polar(.257,s*.189),a+s*.646,.126,.022,s*.01,5);
      leaf(0,.61,...polar(.218,s*.047),a-s*.198,.159,.013,-s*.015,5);
    }
  }
  // A common edge and boss let the shop show a family of commissions.
  // Outer fields are instanced across all three cartoons.
  for(const [k,z,lo,hi] of [[0,.77,.001,.084],[2,.8,.033,.073],[3,.83,.009,.06]]){
    ribbon(k,z,24,t=>[lo,hi].map(d=>rotate(d,0,PI*2*t)));
  }
  fields.slice(0,4).forEach((F,i)=>lay('azPetal'+i,F.splice(0)));
  const save=(n)=>fields.slice(0,2).forEach((F,i)=>lay('azBloom'+n+i,F.splice(0)));
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    leaf(0,.56,...rotate(.044,0,a),a,.194,.064,0,8);
    leaf(1,.63,...rotate(.072,0,a),a,.151,.045,.002,6);
    leaf(0,.74,...rotate(.076,0,a),a,.11,.012,0,4);
    leaf(0,.6,...rotate(.135,0,a+PI/8),a+PI/8,.104,.014,0,4);
  }
  save(0);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    const p=(x,y)=>rotate(x,y,a);
    ribbon(0,.56,10,t=>{
      const r=.08+.149*sin(PI*t),b=a+PI*.5*t;
      return [r-.018,r+.016].map(d=>rotate(d,0,b));
    });
    for(const s of [-1,1])
      leaf(1,.63,...p(.082,s*.042),a+s*.797,.107,.018,s*.009);
    leaf(0,.71,...p(.075,0),a,.143,.025,0);
  }
  save(1);
  for(let i=0;i<9;i++){
    const a=i*PI*2/9;
    ribbon(0,.56,7,t=>{
      const r=.05+.171*t,b=a+.64*t*t,w=.04+.17*sin(t*PI);
      return [b-w,b+w].map(u=>rotate(r,0,u));
    });
    leaf(1,.63,...rotate(.114,0,a+.469),a+1.1,.112,.015,-.012,5);
  }
  save(2);
  for(const n of [6,8,12,16]){
    const g=[];
    for(let i=1;i<n;i++){
      const u=i/n,r=.009/n;
      quad(g,[[u-.5-r,0,.946],[u-.5+r,0,.946],[u-.5+r,1,.946],[u-.5-r,1,.946]],north);
      quad(g,[[-.5,u-r,.981],[.5,u-r,.981],[.5,u+r,.981],[-.5,u+r,.981]],north);
    }
    lay('azJoint'+n,g);
  }
}
export function azulPanel(K,x,y,z,w,h,turn=0){
  transfer();
  const along=Math.abs(sin(turn))>.5?z:x;
  const n=w>2||y>4.42?0:((Math.round(along/2)+1)%3+3)%3;
  const joints=w<.93?6:w<1.39?8:w<=2?12:16;
  K.b(x+.006*sin(turn),y,z+.006*cos(turn),w,h,.012,glaze,china,turn,.548,148);
  for(let j=0;j<4;j++)
    K.emit('azPetal'+j,x,y,z,w,h,.032,washes[n][j],china|4096,turn,.558,148);
  for(let j=0;j<2;j++)
    K.emit('azBloom'+n+j,x,y,z,w,h,.032,washes[n][j],china|4096,turn,.555,148);
  K.emit('azJoint'+joints,x,y,z,w,h,.032,palette[4],stone|4096,turn,.537,62);
}

// A much simpler, unbordered sprig fits a single 140 mm trial tile.
// Retain the same profile for horizontal sheets and the raked drawing board.
function tools(){
  if(MESH.azSprig)return;
  const F=[],Q=[],P=[],T=[],B=[],E=[],lip=[],brushes=[[],[],[]],joint=[],arc=[];
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    const p=(x,y)=>[x*cos(a)-y*sin(a),.5+x*sin(a)+y*cos(a),.5];
    quad(F,[p(.027,0),p(.224,-.077),p(.452,.037),p(.263,.131)],north);
    quad(F,[p(.24,.155),p(.283,.108),p(.39,.205),p(.302,.181)],north);
  }
  lay('azSprig',F);
  const wave=[],lozenge=[];
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    const p=(x,y)=>[x*cos(a)-y*sin(a),.5+x*sin(a)+y*cos(a),.5];
    quad(lozenge,[p(.04,0),p(.241,-.155),p(.448,0),p(.241,.155)],north);
    quad(lozenge,[p(.144,.144),p(.316,.24),p(.459,.459),p(.24,.316)],north);
    for(let k=0;k<7;k++){
      const arcPoint=(t,r)=>p(.5-r*cos(PI*t/14),.5-r*sin(PI*t/14));
      quad(wave,[arcPoint(k,.297),arcPoint(k+1,.297),arcPoint(k+1,.452),arcPoint(k,.452)],north);
    }
    quad(wave,[p(.5,.5),p(.5,.371),p(.388,.388),p(.371,.5)],north);
  }
  lay('azWave',wave);lay('azLozenge',lozenge);
  // Ten-sided pigment jars with an open rolled rim and a dark wet meniscus.
  for(let j=0;j<10;j++){
    const a=PI*j/5,b=PI*(j+1)/5,r=(u,v,t)=>[u*cos(t),v,u*sin(t)];
    for(const [r0,y0,r1,y1] of [[.338,0,.475,.119],[.475,.119,.493,.955],
      [.493,.955,.5,1],[.5,1,.414,1],[.414,1,.414,.66]])
      quad(P,[r(r0,y0,a),r(r0,y0,b),r(r1,y1,b),r(r1,y1,a)],
        [(y1-y0)*cos(a),r0-r1,(y1-y0)*sin(a)]);
    const c=[0,0,0];
    quad(lip,[r(.417,0,a),r(.417,0,b),c,c],[0,1,0]);
  }
  lay('azPan',P);lay('azLiquid',lip);
  // Bound quills fan out from one small ceramic pot. Each piece terminates
  // in a shallow ferrule and a fine tip with a slightly different length.
  for(let i=0;i<7;i++){
    const a=i*2.4,s=.263+.037*cos(7*a),q=.046+.033*sin(a*4);
    const p=t=>[q*cos(a)*t,s*t,q*sin(a)*t];
    tube(brushes[0],[p(.161),p(.811)],.0054,5);
    tube(brushes[1],[p(.801),p(.938)],.0065,5);
    tube(brushes[2],[p(.933),p(.988),p(1.069)],u=>u>.9?.001:.0063,5);
  }
  brushes.forEach((F,i)=>lay('azBristle'+i,F));
  tube(T,[[0,0,0],[0,.289,0],[.008,.346,0],[.044,.381,0],[.085,.394,0],
    [.191,.394,0],[.233,.377,0],[.247,.343,0],[.247,.298,0]],.016,9);
  lay('azTap',T);
  // Three hinged links and a double spring, over a brass task shade.
  const path=[[0,0,0],[0,.081,0],[.209,.538,-.089],[-.221,.709,.151],[-.221,.626,.151]];
  tube(joint,path,.015,7);
  tube(joint,[[0,.081,.034],[.194,.548,-.052],[-.214,.704,.188]],.009,6);
  for(let i=1;i<=3;i++){
    const [x,y,z]=path[i];
    tube(arc,[[x,y,z-.039],[x,y,z+.055]],.035,9);
  }
  lay('azTask',joint);lay('azPins',arc);
  // 560 mm set of 16 tiles fitted to a painter's board at 30 degrees.
  // Withhold one corner, leaving a fresh bisque trial on the workbench.
  const rake=([x,y,z])=>[x,.5*y+.8660254*z,-.8660254*y+.5*z];
  const tilt=(dest,faces,fn)=>{
    for(const {P,N} of faces)quad(dest,P.map(p=>rake(fn(p))),rake(N[0]));
  };
  box(B,-.297,0,-.037,.297,.6,0);
  box(B,-.297,0,.001,.297,.017,.027);
  tilt(Q,B,p=>p);
  lay('azBoard',Q);
  const tiles=[];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    if(i===3&&j===0)continue;
    const x=(i-2)*.14,y=.018+.14*j,t=[];
    box(t,x+.001,y+.001,0,x+.139,y+.139,.011);
    tilt(tiles,t,p=>p);
    if(i+j<5||j===3)
      tilt(E,F,([u,v])=>[x+.07+u*.138,y+.001+v*.138,.0126]);
  }
  lay('azSet',tiles);lay('azInked',E);
  const loose=[];
  for(const {P} of F)quad(loose,P.map(([x,y])=>[x,0,.5-y]),[0,1,0]);
  lay('azTrial',loose);
}

export function azulPaint(K,f){
  tools();
  const {b,emit,cyl}=K;
  const part=(mesh,x,y,z,w,h,d,c,m=china,a=0,near=58)=>
    emit(mesh,x,y,z,w,h,d,c,m,a,.426,near);
  const pan=(x,y,z,d,h,c,g=glaze)=>{
    part('azPan',x,y,z,d,h,d,g);
    part('azLiquid',x,y+.748*h,z,d,.01,d,c);
  };
  const brush=(x,y,z,t,s=1)=>{
    pan(x,y,z,.137,.128,ink,t);
    [honey,bronze,walnut].forEach((c,i)=>part('azBristle'+i,x,y,z,s,s,s,c,i===1?brass:wood));
  };
  const bundle=(x,y,z,w,d,h,c=paper)=>{
    b(x,y,z,w,h,d,c,linen);
    for(let q of [-1,1])b(x+q*.277*w,y+.002,z,.012,h+.002,d+.005,sage,linen);
    b(x,y+h,z,w+.005,.006,.009,oat,linen);
    b(x-.044,y+h+.006,z+.016,.073,.002,.041,glaze,linen,.077);
  };
  const trial=(x,y,z,c)=>{
    b(x,y,z,.139,.011,.139,body,china);
    b(x,y+.011,z,.14,.002,.14,glaze,china);
    part('azTrial',x,y+.014,z,.137,.01,.137,c);
  };
  // The rear wall reads from outside as one commission in a joiner's frame.
  // Sample cupboards on each side sit clear of the centre bench.
  const X=-7.69;
  b(X,.964,-4.497,2.374,2.377,.078,walnut);
  azulPanel(K,X,1.036,-4.456,2.24,2.24);
  for(const y of [1.018,3.283])b(X,y,-4.436,2.275,.014,.055,bronze,brass);
  for(const u of [-1.138,1.138])b(X+u,1.032,-4.436,.014,2.251,.055,bronze,brass);
  b(-7.763,3.35,-4.434,6.307,.091,.182,walnut);
  b(-7.763,3.441,-4.409,6.33,.026,.239,honey);
  for(const q of [-1,1]){
    const x=X+2.115*q,w=1.72;
    b(x,.041,-4.341,w,.834,.37,sage);
    b(x,.875,-4.318,w+.051,.061,.427,honey);
    b(x,.936,-4.516,w,2.409,.032,walnut);
    for(const u of [-.83,.83])b(x+u,.925,-4.37,.05,2.415,.33,honey);
    for(let j=0;j<4;j++){
      const a=x+(j-1.5)*.41;
      b(a,.114,-4.137,.393,.71,.036,shade(sage,1.26));
      b(a,.646,-4.105,.106,.022,.042,bronze,brass);
    }
    for(let j=0;j<5;j++){
      const y=1.319+j*.398;
      b(x,y,-4.336,w-.071,.042,.32,honey);
      b(x,y+.03,-4.169,w-.065,.036,.023,oat);
      for(let i=0;i<5;i++){
        const a=x+(i-2)*.304,t=i*3+j*7+q;
        if(t%8===0)continue;
        if(t%4===2||t===3){
          bundle(a,y+.042,-4.334,.25,.232,.147,t%3?paper:oat);
          continue;
        }
        const s=t%3===0?.14:.271;
        const c=[cobalt,wash,sage,body,glaze][(t+10)%5];
        b(a,y+.042,-4.253,s,s,.027,c===glaze?cobalt:glaze,china);
        const pattern=['azSprig','azLozenge','azWave'][(i+2*j+q+3)%3];
        part(pattern,a,y+.042,-4.238,s,s,.003,c,china,0,87);
        b(a,y+.042+s*.455,-4.234,.089*s,.089*s,.004,yellow,china);
      }
    }
    brush(x-.476,.936,-4.298,q<0?wash:body);
    bundle(x+.314,.936,-4.293,.446,.24,.143,oat);
  }
  // Trestles, shallow flat files, cutting mat and the lifting lip at the
  // street-facing side, where a machine can collect a completed repair.
  const Z=-3.242;
  for(const a of [X-1.262,X+1.262]){
    for(const v of [-.329,.329])b(a,0,Z+v,.108,.817,.098,walnut);
    b(a,.146,Z,.133,.094,.812,honey);
    b(a,.667,Z,.132,.141,.799,honey);
  }
  b(X,.169,Z-.094,2.508,.054,.096,walnut);
  b(X,.712,Z,2.677,.095,.705,walnut);
  b(X,.807,Z,2.918,.067,.963,honey);
  b(X,.874,Z,2.858,.008,.888,oat,linen);
  b(X-.108,.882,Z,.964,.01,.739,sage,linen);
  for(const u of [-.267,.267])b(X-.128+u,.892,Z-.22,.039,.25,.041,honey);
  part('azBoard',X-.128,.925,Z+.21,1,1,1,walnut,wood);
  part('azSet',X-.128,.925,Z+.21,1,1,1,glaze);
  part('azInked',X-.128,.925,Z+.21,1,1,1,cobalt);
  trial(X+.246,.892,Z+.278,wash);
  for(const q of [-1,1]){
    const a=X+.927*q;
    b(a,.267,Z,.533,.447,.632,walnut);
    for(let j=0;j<4;j++){
      const y=.278+j*.106;
      b(a,y,Z+.314,.501,.096,.066,honey);
      b(a,y+.029,Z+.351,.125,.035,.012,bronze,brass);
      b(a,y+.04,Z+.36,.088,.016,.01,paper,linen);
    }
  }
  for(let i=0;i<6;i++){
    const c=[rust,glaze,cobalt,wash,yellow,sage][i];
    pan(X-.721-(i%3)*.164,.882,Z+.195-.179*(i>2),.142,.083,c,i===2?wash:glaze);
  }
  brush(X-1.189,.882,Z-.24,body);
  brush(X-.803,.882,Z-.272,cobalt,.95);
  const A=X+.663;
  cyl(A,.882,Z-.21,.145,.039,slate);
  part('azTask',A,.921,Z-.21,1,1,1,sage,metal);
  part('azPins',A,.921,Z-.21,1,1,1,bronze,brass);
  part('inShade',A-.221,1.406,Z-.059,.273,.177,.273,sage,metal);
  cyl(A-.221,1.396,Z-.059,.272,.018,bronze,brass);
  K.lit(A-.221,1.391,Z-.059,.142,.011,.108,[1,.83,.55],2);
  pan(X+.55,.882,Z+.154,.203,.068,cobalt);
  for(let j=0;j<4;j++)b(X+.969,.882+j*.015,Z+.013,.451,.015,.41,j===3?glaze:paper,linen,.023*j);
  for(const u of [-.101,.106])trial(X+.952+u,.942,Z+.002,u>0?wash:cobalt);
  brush(X+1.26,.882,Z-.272,glaze);
  // Tucked stool, worn seat and two stretchers leave the pickup edge free.
  for(const u of [-.134,.134]){
    for(const v of [-.122,.122])b(X+u,0,Z+.211+v,.042,.476,.043,honey);
    b(X+u,.159,Z+.211,.033,.032,.254,walnut);
  }
  b(X,.214,Z+.341,.275,.041,.032,honey);
  cyl(X,.476,Z+.211,.413,.037,honey,wood);
  cyl(X,.513,Z+.211,.37,.021,rust,linen);
  f.mark('azulejo restoration bench',X,-2.852,.892);
  // Left windows light a separate wet bench with a dropped fireclay sink,
  // swan neck tap, drainboard and graduated glaze crocks.
  const L=-10.505;
  b(L,0,.073,.6,.096,3.787,ink);
  b(L,.096,.073,.747,.674,3.895,sage);
  for(let i=0;i<6;i++){
    const v=.073+(i-2.5)*.643;
    b(L+.381,.114,v,.054,.638,.621,shade(sage,1.24));
    b(L+.418,.649,v-.163,.04,.023,.132,bronze,brass);
  }
  b(L,.77,-.82,.831,.105,2.13,paper,stone);
  b(L,.77,1.51,.831,.105,1.041,paper,stone);
  for(const u of [-.357,.357])b(L+u,.77,.617,.117,.105,.744,glaze,china);
  b(L,.775,.617,.597,.006,.744,glaze,china);
  cyl(L,.782,.617,.102,.005,steel);
  part('azTap',L-.344,.874,.617,1,1,1,steel,metal);
  for(const v of [.474,.756]){
    cyl(L-.342,.875,v,.067,.076,steel);
    b(L-.334,.949,v,.083,.021,.024,bronze,brass);
  }
  for(let i=0;i<7;i++)b(L,.875,1.058+i*.061,.461,.009,.018,glaze,china);
  for(let i=0;i<3;i++){
    const v=-1.59+i*.446;
    pan(L-.142,.875,v,.34,.326-i*.044,[glaze,body,wash][i],i===2?glaze:body);
    pan(L+.19,.875,v,.194,.122,[cobalt,wash,sage][i]);
    trial(L+.17,.875,v+.206,[sage,wash,cobalt][i]);
  }
  brush(L-.227,.875,-.173,sage);
  b(L,.875,1.784,.467,.061,.367,walnut);
  for(let i=0;i<5;i++)b(L-.16+i*.071,.936,1.784,.017,.209,.279,i%2?body:glaze,china);
  f.mark('glaze mixing sink',-10.251,.624,.879);
  // Slotted drying trolley at the foot of the covered passage and a
  // kraft-paper packing table beside the shop window.
  const R=-5.232;
  for(const u of [-.425,.425])for(const v of [.067,1.201]){
    b(R+u,.052,v,.069,.097,.108,steel,metal);
    part('disc',R+u,.004,v,.116,.113,.063,ink,metal,PI/2);
    b(R+u,.132,v,.054,1.835,.067,honey);
  }
  for(let j=0;j<7;j++){
    const y=.142+j*.268;
    b(R,y,.634,.88,.035,1.191,walnut);
    b(R-.44,y-.004,.634,.034,.052,1.121,honey);
    b(R-.461,y+.008,.347,.008,.028,.111,glaze,linen);
    if(j===1||j===4)continue;
    for(let i=0;i<5;i++){
      if(i===4&&j===6)continue;
      const a=R-.298+.019*(i%2),v=.211+i*.213;
      trial(a,y+.035,v,j===0?body:j===2?sage:cobalt);
      if(j!==6)trial(a+.209,y+.035,v,wash);
    }
  }
  b(R,1.959,.634,.939,.056,1.249,honey);
  b(R-.046,0,2.649,.733,.105,2.232,walnut);
  b(R-.046,.105,2.649,.821,.711,2.315,honey);
  b(R-.056,.816,2.649,.924,.061,2.414,walnut);
  b(R-.057,.877,2.649,.872,.011,2.367,oat,linen);
  for(const v of [1.811,2.344,2.875,3.414]){
    b(R-.473,.158,v,.044,.613,.499,walnut);
    b(R-.502,.673,v,.034,.021,.145,bronze,brass);
  }
  for(let j=0;j<3;j++)bundle(R+.066-.017*j,.888+j*.134,3.337+.024*j,.492,.533,.128,j===2?paper:oat);
  bundle(R-.089,.888,1.849,.57,.542,.119);
  b(R-.162,.888,2.596,.527,.034,.562,body,china);
  for(const q of [-1,1])for(const t of [-1,1])trial(R-.162+.091*q,.922,2.596+.094*t,cobalt);
  part('disc',R+.245,.894,2.603,.187,.187,.878,paper,linen);
  for(const v of [2.151,3.055]){
    b(R+.248,.888,v,.105,.163,.026,steel,metal);
    part('disc',R+.245,.953,v,.068,.068,.073,bronze,brass);
  }
  f.mark('tile packing station',R-.394,2.627,.894);
  return {path:[[X,3.71],[X,-1.56]],views:{
    azulstudio:[-7.731,2.692,1.596,0,1,59,'The painter’s atelier'],
    azulbrush:[-7.318,-2.199,1.546,22,25,47,'Brushes and cobalt wash'],
    azulfresco:[-7.729,-1.516,1.687,0,-7,57,'Pomegranate commission'],
    azulglaze:[-8.783,1.662,1.552,51,17,55,'Glaze bench'],
    azulpack:[-7.141,3.691,1.62,-43,14,64,'Drying and packing']
  }};
}
