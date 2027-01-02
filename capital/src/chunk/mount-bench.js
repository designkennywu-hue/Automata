// The Museum's mount shop, fictional design in metres. Brass skeletons,
// tagged jigs, soft blocks and a helping hand on a refractory pad.
// https://horshammuseum.org/collections/blog/posts/bronze-age-display
// https://www.brigidmountmaking.com/mount-courses
// https://www.slam.org/blog/from-the-slam-workshop-mount-maker-utilizes-creativity-to-construct-support-structures-for-art-objects/
// Wing spars and exposed balsa ribs, model builders' assembly photographs.
// https://forums.modelflying.co.uk/index.php?/topic/47218-db-sport-and-scale-auster-j1-autocrat/
import {MESH,lay} from '../meshes.js';
import {quad,skin,box,tube} from './under-base.js';
import {bar} from './channel-letters.js';
import {brass,metal,wood,stone,linen,china,ink,paper,bronze,steel,walnut,honey,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const scarlet=[.601,.032,.012],ivory=[.845,.741,.542],enamel=[.052,.144,.125],
  felt=[.102,.242,.184],gold=[.721,.435,.143],balsa=[.672,.434,.2],graphite=[.041,.065,.064],
  prussian=[.034,.113,.165],ash=[.379,.175,.058],rubber=[.025,.024,.016],white=[.869,.852,.782];
const bench=.921,Z=-4.05,Y=1.393;

function forms(){
  if(MESH.inMountBody)return;
  let F=[];
  function finish(id){lay('inMount'+id,F);F=[];}
  const steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  function close(ring,p,normal){
    ring.forEach((a,i)=>quad(F,[a,ring[(i+1)%ring.length],p,p],normal));
  }
  // Elliptical bulkheads define both the fairing and the blown canopy.
  function loft(sections,n=18){
    const rings=sections.map(([z,w,h,y=0])=>steps(n,i=>{
      const t=i*PI*2/n;
      return [w*sin(t),y+h*cos(t),z];
    }));
    const line=sections.map(([z,,,y=0])=>[0,y,z]);
    skin(F,rings,line);
    for(const i of [0,sections.length-1])close(rings[i],line[i],[0,0,i===0?-1:1]);
  }
  loft([[-.674,.008,.009,.042],[-.622,.023,.028,.04],[-.467,.042,.052,.031],
    [-.202,.079,.093,.014],[.051,.106,.129],[.277,.112,.131],[.382,.109,.124],[.49,.079,.09]]);
  finish('Body');
  loft([[-.194,.012,.017,.096],[-.132,.047,.047,.114],[-.052,.066,.068,.126],
    [.029,.061,.063,.125],[.11,.031,.028,.12],[.132,.009,.012,.119]]);
  finish('Canopy');
  loft([[.48,.086,.096],[.504,.083,.09],[.535,.076,.08],[.542,.07,.074]]);
  loft([[.557,.054,.054],[.587,.051,.051],[.625,.031,.031],[.64,.002,.002]]);
  finish('Spinner');

  // Chord, section centre, half-thickness and dihedral as functions of span.
  function section(x){
    const t=Math.abs(x)/1.286,r=Math.sqrt(Math.max(.002,1-t**6));
    return [(.433-.166*t)*r,.131-.102*t,(.045-.025*t)*r,-.043+.114*t];
  }
  function foil(x,a){
    const [c,z,r,h]=section(x),u=.5+.5*cos(a);
    return [x,h+r*sin(a)*(.36+.87*u)+.022*c*sin(a)**2,z+c*(u-.5)];
  }
  function surface(xs,place=p=>p,n=14){
    const rings=xs.map(x=>steps(n,i=>place(foil(x,2*PI*i/n))));
    const line=xs.map(x=>place([x,section(x)[3],section(x)[1]]));
    skin(F,rings,line);
    for(const j of [0,xs.length-1]){
      const c=line[j],d=line[j?j-1:1];
      close(rings[j],c,c.map((a,i)=>a-d[i]));
    }
  }
  surface([-.054,-.48,-.75,-.931,-.98]);
  surface([-.054,-.61,-1.065,-1.23,-1.28],([x,y,z])=>[0,.044-.174*x,-.536+z*.408+x*.044].map((v,i)=>i===0?v+y*.342:v));
  finish('Fairing');
  surface([-.979,-1.083,-1.155,-1.207,-1.241,-1.264,-1.28,-1.286]);
  for(const d of [-1,1])surface([.016,.4,.86,1.143,1.24,1.285],([x,y,z])=>[d*x*.293,.048+y*.39,-.58+z*.422],10);
  finish('Tailplanes');
  // Fine lacquer bands follow the camber of the skinned panel.
  function band(l,r,start,end){
    const p=(x,t)=>{
      const [u,h,v]=foil(x,t);
      return [u,h+.0032,v];
    };
    for(let j=0;j<16;j++){
      const a=start+j*(end-start)/16,b=a+(end-start)/16;
      quad(F,[p(l,a),p(r,a),p(r,b),p(l,b)],[0,1,0]);
    }
  }
  band(-.937,-.89,.15,2.84);
  band(-.872,-.862,.15,2.84);
  finish('Livery');

  // Uncovered wing. Thin chord frames carry the profile across three
  // continuous spars. The trailing edge is substantially finer.
  for(const a of [0,1.34,PI]){
    const points=steps(21,i=>foil(.059+1.223*i/20,a));
    tube(F,points,a===PI?.005:.009,7);
  }
  for(let i=0;i<13;i++){
    const x=.112+i*.095;
    tube(F,steps(17,j=>foil(x,j*PI/8)),.0055,6,true);
    tube(F,[foil(x,.53),foil(x,PI-.23)],.0043,6);
    if(i<12&&i%2===0)tube(F,[foil(x,.16),foil(x+.094,PI)],.0033,5);
  }
  tube(F,steps(11,j=>foil(1.267,j*PI/10)),.006,6);
  finish('Ribs');

  for(const [z,w,h,y] of [[-.034,.066,.069,.126],[.038,.061,.063,.125],[.467,.089,.1,0]]){
    tube(F,steps(25,i=>[w*sin(2*PI*i/24),y+h*cos(2*PI*i/24),z]),.004,6,true);
  }
  for(const d of [-1,1]){
    tube(F,[[d*.022,.041,-.59],[d*.069,.03,-.223],[d*.11,.008,.037],[d*.114,.008,.27],[d*.094,.01,.435]],.004,6);
    for(let j=0;j<5;j++)tube(F,[[d*.101,.037,.187+j*.043],[d*.126,.042,.177+j*.043],[d*.13,.042,.151+j*.043]],.009,7);
  }
  finish('Trim');
  // Two offset lobes cut from a laminated wooden propeller blank.
  for(const d of [-1,1]){
    const points=[[0,.012],[.069,.022],[.131,.041],[.219,.04],[.262,.02],[.274,.009],[.264,-.004],[.181,-.016],[.079,-.01],[0,-.012]];
    const rings=points.map(([r,t])=>[d*(.78*r-.625*t),d*(.625*r+.78*t),.55+t*.26]);
    const out=rings.map(([x,y,z])=>[x,y,z+.01]);
    close(rings,[d*.121,d*.097,.55],[0,0,-1]);
    close(out,[d*.121,d*.097,.56],[0,0,1]);
    rings.forEach((v,i)=>{
      const j=(i+1)%rings.length;
      quad(F,[v,rings[j],out[j],out[i]],[v[0]-.121*d,v[1]-.097*d,0]);
    });
  }
  finish('Prop');

  // Brass armatures epoxied to a clamped mounting plate. Scaled copies
  // hang on the storage rail with their empty cradles visible.
  tube(F,[[-.151,.352,0],[-.112,.303,0],[-.077,.264,0],[0,.236,0],[.077,.264,0],[.112,.303,0],[.151,.352,0]],.01,8);
  tube(F,[[0,0,0],[0,.237,0]],.013,9);
  for(const d of [-1,1])tube(F,[[d*.115,0,0],[d*.043,.054,0],[0,.104,0]],.008,7);
  finish('Stand');

  // Suspended bronze two-jaw tongs. Single punch pin through the joint.
  for(const d of [-1,1]){
    tube(F,[[d*.039,-.098,0],[d*.028,-.064,0],[d*.017,-.028,0],[d*.006,0,0],
      [-d*.026,.028,0],[-d*.027,.05,0],[-d*.006,.077,0]],.009,6);
  }
  finish('Pliers');
  // Thin concentric coils of unused stock.
  tube(F,steps(70,j=>{
    const a=j*.365,r=.127+.00053*j;
    return [r*cos(a),r*sin(a),.003*j/70];
  }),.005,5);
  finish('Stock');
  // Sheet-metal task light on an articulated counter-spring arm.
  for(const d of [-1,1]){
    bar(F,-.017*d,.042,.159-.017*d,.381,.019,-.012,.024);
    bar(F,.159-.014*d,.38,-.172-.014*d,.565,.019,-.013,.026);
  }
  tube(F,[[-.172,.56,0],[-.222,.567,0],[-.24,.532,0],[-.24,.49,0]],.017,8);
  finish('Arm');
  const shell=[[0,.145],[.024,.145],[.114,.062],[.153,.051],[.169,.03]];
  const points=shell.map(([h,r])=>steps(20,i=>[r*cos(PI*i/10),h,r*sin(PI*i/10)]));
  skin(F,points,shell.map(([h])=>[0,h,0]));
  close(points[4],[0,.169,0],[0,1,0]);finish('Hood');

  // Cyanotype of the full wing outline and fuselage, orthographic top view.
  for(const d of [1,-1]){
    const run=(pts,w=.009)=>{
      for(let i=1;i<pts.length;i++){
        const [x,y]=pts[i-1],[u,v]=pts[i];
        bar(F,x*d,y,u*d,v,w,-.002,.005+(i%2)*.001);
      }
    };
    run([[0,.645],[.088,.502],[.12,.316],[.101,-.11],[.034,-.526],[0,-.665]]);
    run([[.101,.306],[.649,.25],[1.168,.151],[1.277,.084],[1.261,-.014],[1.187,-.052],[.109,-.109]]);
    run([[.03,-.427],[.342,-.506],[.379,-.56],[.308,-.612],[.012,-.651]]);
    run([[.1,.065],[1.263,.052]],.006);
    for(let i=0;i<10;i++)run([[.196+.103*i,.285-.018*i],[.196+.103*i,-.1+.0048*i]],.004);
    run([[.06,.07],[.045,.13],[0,.15]]);
    run([[.06,.07],[.052,-.09],[0,-.184]]);
    run([[.01,.559],[.318,.565]],.017);
  }
  finish('Plan');
}

export function mountBench(K,f){
  forms();
  const {b,emit,cyl}=K;
  const prop=(name,x,y,z,c,m=metal,s=1,a=0,near=62)=>emit('inMount'+name,x,y,z,s,s,s,c,m,a,undefined,near);
  const button=(x,y,z,w,d,c,m=metal)=>emit('disc',x,y-w/2,z,w,w,d,c,m);
  const block=(x,y,z,w,h,d,c,m=wood)=>b(x,y,z,w,h,d,c,m);
  function cabinet(x,z,w,d,t){
    block(x,0,z,w-.061,.124,d-.052,graphite,metal);
    block(x,.09,z,w,t-.09,d,enamel,metal);
    for(let i=0;i<4;i++){
      const y=.126+i*(t-.138)/4,h=(t-.167)/4,v=z+d*.5;
      block(x,y,v+.01,w-.028,h,.038,shade(enamel,1+i*.074),metal);
      block(x,y+h*.64,v+.043,.186,.029,.057,bronze,brass);
      block(x,y+h*.29,v+.034,.12,.041,.018,steel,metal);
      block(x,y+h*.29+.006,v+.043,.103,.029,.007,paper,linen);
    }
  }
  // Deep joiner's bench with a central foot rail and two side drawer units.
  for(const s of [-1,1]){
    cabinet(s*2.044,Z,1.054,1.129,.815);
    for(const i of [-1,1]){
      block(s*1.326,.02,Z+i*.521,.121,.831,.108,walnut);
      block(s*1.326,0,Z+i*.521,.132,.086,.119,graphite,metal);
    }
    block(0,.713,Z+s*.508,2.641,.107,.105,ash);
  }
  block(0,.173,Z-.487,2.602,.078,.076,walnut);
  block(0,.805,Z,5.316,.116,1.423,ash);
  block(0,.836,Z+.71,5.346,.031,.022,walnut);
  block(0,bench,Z,2.998,.009,1.1,felt,linen);
  for(let i=0;i<=28;i++){
    const x=-1.4+i*.1;
    block(x,.929,Z+.505,i%5?.003:.005,.003,i%5?.021:.046,paper,linen);
  }
  for(const i of [-1,1])block(i*.56,.93,Z-.006,.225,.014,.692,prussian,linen);

  // The aircraft is supported on a two-point bench fixture. A port
  // wing-tip block steadies it while the bare wing is fitted.
  for(const [id,c,m] of [
    ['Livery',scarlet,china],['Body',scarlet,china],['Canopy',graphite,metal],['Fairing',ivory,china],['Tailplanes',scarlet,china],
    ['Spinner',scarlet,china],['Prop',walnut,wood],['Trim',gold,brass],['Ribs',balsa,wood]
  ])prop(id,0,Y,Z,c,m,1,0,148);
  for(const d of [-1,1]){
    const z=Z+(d<0?-.251:.239),y=d<0?1.057:1.002;
    block(0,.93,z,.394,y-.93,.138,walnut);
    block(0,y-.013,z,.405,.022,.143,bronze,brass);
    prop('Stand',0,y+.005,z,gold,brass);
    for(const s of [-1,1]){
      const u=s*(d<0?.074:.097);
      block(u,y+.269,z,.056,.061,.084,graphite,linen);
      block(u,y+.323,z,.052,.015,.079,white,linen);
    }
  }
  block(-1.098,.93,Z+.035,.162,.418,.221,balsa);
  block(-1.098,1.348,Z+.035,.163,.079,.223,white,linen);
  // Brass stock, two punches, fine abrasive paper and dividers, kept
  // alongside the assembly instead of mixed into the foam-lined trays.
  for(let i=0;i<5;i++){
    const l=.442+i*.032;
    block(-.634+i*.034,.943,Z+.012,.012,.009,l,i%2?gold:bronze,brass);
  }
  for(let i=0;i<3;i++){
    const x=.492+i*.06;
    block(x,.944,Z-.114,.014,.014,.229,steel,metal);
    block(x,.943,Z+.055,.033,.032,.137,i?ash:scarlet);
    block(x,.946,Z+.003,.036,.028,.029,bronze,brass);
  }
  for(let i=0;i<3;i++)block(.561,.944+i*.008,Z+.239-.012*i,.158,.008,.128,[honey,walnut,paper][i],linen);
  block(1.165,.93,Z+.303,.386,.009,.219,paper,linen);
  for(let j=0;j<4;j++)block(1.146,.939,Z+.241+.031*j,.166+j*.027,.003,.006,graphite,metal);
  block(1.293,.939,Z+.367,.082,.005,.057,scarlet,linen);
  for(const d of [-1,1])b(1.022+.025*d,.94,Z+.31,.012,.01,.153,steel,metal,.316*d);
  block(1.024,.95,Z+.385,.032,.016,.035,graphite,metal);
  // Plane stop, wear on the leading edge and two common dog-hole pitches.
  for(let j=0;j<23;j++){
    const x=-2.371+j*.208;
    block(x,.92,Z+.629,.025,.004,.025,shade(walnut,.39));
    if(j%3!==2)b(x+.046,.899-K.roll()*.031,Z+.712,.038+K.roll()*.076,.003+.009*K.roll(),.004,shade(honey,.85+K.roll()*.34));
  }
  f.mark('wing cradle',0,Z,Y);

  function taskLamp(x,y,z){
    cyl(x,y,z,.166,.036,ink);
    block(x,y+.032,z,.111,.041,.11,enamel,metal);
    prop('Arm',x,y+.008,z,graphite);
    for(const [u,h] of [[0,.069],[.159,.385],[-.171,.563]]){
      button(x+u,y+h,z,.066,.054,enamel);
      button(x+u,y+h,z+.029,.03,.009,gold,brass);
    }
    prop('Hood',x-.24,y+.344,z,enamel);
    cyl(x-.24,y+.344,z,.294,.014,bronze,brass);
    block(x-.24,y+.355,z,.133,.02,.133,white,china);
  }
  function tray(x,y,z,n){
    block(x,y,z,.573,.034,.422,walnut);
    block(x,y+.027,z,.535,.04,.385,paper,linen);
    for(const d of [-1,1]){
      block(x+d*.277,y+.03,z,.021,.081,.426,ash);
      block(x,y+.032,z+.2*d,.54,.078,.021,ash);
    }
    for(let i=0;i<n;i++){
      const u=x-.229+.458*(i+.5)/n;
      prop('Stand',u,y+.062,z-.042,gold,brass,.299+.119*K.roll());
      block(u,y+.066,z+.101,.068,.009,.111,white,linen);
      block(u,y+.073,z+.126,.054,.005,.008,graphite,metal);
    }
  }
  function vise(x,y,z,s){
    const part=(u,h,v,w,t,d,c)=>block(x+u*s,y+h*s,z+v*s,w*s,t*s,d*s,c,metal);
    cyl(x,y,z,.256*s,.056*s,graphite);
    part(0,.048,0,.133,.146,.155,enamel);
    part(-.057,.147,0,.096,.081,.199,enamel);
    part(.086,.097,0,.1,.164,.211,enamel);
    part(.001,.085,0,.355,.066,.089,steel);
    part(.168,.083,.002,.049,.063,.071,bronze);
    part(-.034,.213,0,.039,.047,.21,steel);
    part(.069,.233,0,.037,.032,.224,steel);
    cyl(x+.177*s,y+.026*s,z,.014*s,.235*s,steel);
    cyl(x+.177*s,y+.247*s,z,.023*s,.022*s,bronze);
  }
  // Refractory block, clamp, gauge and labelled mounts.
  taskLamp(2.38,bench,Z-.447);
  tray(1.939,bench,Z+.383,3);
  vise(2.437,bench,Z+.472,.871);
  block(1.854,bench,Z-.358,.49,.062,.43,paper,stone);
  cyl(1.699,.98,Z-.44,.043,.259,steel);
  block(1.78,1.197,Z-.44,.191,.026,.03,ink,metal);
  prop('Pliers',1.887,1.173,Z-.44,steel);
  prop('Stand',1.909,.983,Z-.347,gold,brass,.451);
  block(2.294,bench,Z,.182,.026,.256,prussian,linen);
  block(2.301,.947,Z-.01,.167,.014,.221,paper,linen);
  for(let i=0;i<6;i++)block(2.288,.96,Z-.076+.023*i,.095+.033*K.roll(),.003,.004,ink,metal);

  // Blueprint, straightedge and a spare armature awaiting padding.
  block(-2.079,bench,Z+.127,.785,.008,.717,paper,linen);
  block(-2.11,.929,Z+.143,.616,.007,.454,prussian,linen);
  block(-2.11,.936,Z+.143,.463,.004,.041,ivory,linen);
  block(-2.11,.937,Z+.143,.04,.005,.316,ivory,linen);
  block(-2.11,.941,Z-.008,.122,.003,.02,ivory,linen);
  block(-2.145,.93,Z+.452,.855,.011,.04,steel,metal);
  tray(-1.911,bench,Z-.449,3);
  vise(-2.474,bench,Z-.442,1);
  f.mark('mount fitting vice',2.437,Z+.472,1.103);

  // Walnut wall run with a narrow brass lip, panel spacers, a measured
  // drawing and tool cradles. Rear worktop leaves space for standing.
  const top=.964,back=-8.06;
  block(0,.882,back,10.947,.082,.935,ash);
  block(0,.891,back+.467,10.951,.021,.021,bronze,brass);
  for(const d of [-1,1]){
    for(const u of [1.684,2.744,4.816])cabinet(d*u,back,.991,.871,.884);
    block(d*.61,.081,back-.254,.11,.813,.109,enamel,metal);
    block(d*3.773,.049,back-.277,.917,.091,.132,graphite,metal);
    block(d*.61,0,back-.254,.143,.09,.151,ink,metal);
    block(d*3.773,.13,back,.923,.072,.803,walnut);
    for(let i=0;i<5;i++){
      const u=d*(3.45+i*.156);
      block(u,.202,back,.137,.404+.16*K.roll(),.571,shade(honey,.62+.38*K.roll()));
      block(u,.349,back+.289,.074,.139,.018,paper,linen);
      block(u,.441,back+.299,.047,.021,.008,ink,metal);
    }
  }
  block(0,1.406,-8.543,3.101,1.882,.093,walnut);
  block(0,1.454,-8.495,3.009,1.781,.044,paper,linen);
  block(0,1.489,-8.472,2.936,1.727,.024,prussian,linen);
  prop('Plan',0,2.344,-8.458,white,linen,1,0,148);
  for(let i=0;i<3;i++)block(.98,1.608+i*.051,-8.457,.317+.163*K.roll(),.016,.009,paper,linen);
  block(-1.069,3.046,-8.457,.587,.038,.009,paper,linen);

  for(const d of [-1,1]){
    const x=3.432*d;
    block(x,1.156,-8.538,3.395,1.887,.092,walnut);
    block(x,1.2,-8.489,3.294,1.796,.037,shade(enamel,.74),metal);
    for(const h of [1.688,2.453]){
      block(x,h,-8.422,3.263,.039,.04,bronze,brass);
      for(const i of [-1,0,1])block(x+i*1.575,h-.031,-8.45,.065,.103,.058,ink,metal);
    }
    if(d===-1){
      // Chisels, round files, marking mallets and sorted pliers.
      for(let i=0;i<12;i++){
        const u=x-.143-.107*i,h=.213+.122*K.roll();
        block(u,2.436,-8.391,.047,h*.59,.045,i%4?ash:scarlet);
        block(u,2.421,-8.389,.05,.024,.05,bronze,brass);
        block(u,2.442-h,-8.39,.02+.002*i,h-.014,.017,steel,metal);
        button(u,2.478,-8.367,.019,.008,gold,brass);
      }
      for(let j=0;j<4;j++){
        const u=x+.182+j*.364;
        block(u,2.019,-8.387,.047,.487,.044,balsa);
        block(u,2.467,-8.386,.238,.113,.091,j%2?ash:graphite,j%2?wood:metal);
        block(u-.091,2.463,-8.378,.034,.123,.094,j%2?rubber:steel,metal);
      }
      for(let j=0;j<7;j++){
        const u=x-1.147+j*.246;
        prop('Pliers',u,1.671,-8.386,j%3?steel:bronze,metal,1.46+.32*K.roll());
        button(u,1.704,-8.39,.036,.065,gold,brass);
      }
      for(const u of [.758,1.234]){
        prop('Stock',x+u,1.536,-8.382,u===.758?bronze:steel,metal,1.247);
        block(x+u,1.674,-8.389,.033,.04,.117,steel,metal);
      }
    }else{
      // Tagged fixtures sorted by size. Broad shelves carry sorted bins.
      for(let j=0;j<8;j++){
        const u=x-1.408+j*.393;
        prop('Stand',u,2.135,-8.375,gold,brass,.79+.052*j);
        block(u,2.405,-8.394,.022,.064,.131,ink,metal);
        block(u,2.109,-8.376,.079,.08,.009,paper,linen);
      }
      block(x,1.577,-8.293,3.234,.056,.366,ash);
      for(let j=0;j<8;j++){
        const u=x-1.385+j*.391;
        block(u,1.633,-8.293,.361,.275,.306,j%3?ash:enamel,j%3?wood:metal);
        block(u,1.685,-8.137,.173,.094,.016,bronze,brass);
        block(u,1.698,-8.125,.151,.068,.012,paper,linen);
        block(u,1.741,-8.118,.081,.018,.005,ink,metal);
      }
    }
  }
  vise(-3.224,top,-7.832,1.64);
  taskLamp(-2.641,top,-8.143);
  tray(-4.027,top,-7.971,4);
  tray(-1.107,top,-7.978,3);
  tray(-.113,top,-8.012,3);
  tray(3.94,top,-7.94,4);
  tray(4.631,top,-7.999,2);
  for(let i=0;i<8;i++){
    const x=-5.17+i*.079;
    block(x,top,-8.045,.072,.389+K.roll()*.207,.351,[ash,enamel,walnut,scarlet,prussian][i%5]);
    block(x,1.139,-7.865,.049,.106,.012,paper,linen);
  }
  // Green enamel pillar drill and a stepped table, spindle and quill.
  // Keep the press to the right of the drawing and below the first
  // small-parts bin. The bit, spindle and table share this centreline.
  const drill=1.582;
  block(drill,top,-8.01,.624,.069,.672,graphite,metal);
  cyl(drill,1.03,-8.265,.098,1.073,steel);
  block(drill,1.277,-8.058,.457,.054,.514,enamel,metal);
  block(drill,1.33,-7.975,.458,.017,.344,steel,metal);
  block(drill,1.801,-8.063,.304,.278,.607,enamel,metal);
  block(drill,2.063,-8.045,.371,.143,.7,graphite,metal);
  cyl(drill,1.661,-7.877,.123,.147,bronze);
  cyl(drill,1.575,-7.877,.071,.089,ink);
  cyl(drill,1.424,-7.877,.016,.154,steel);
  block(drill+.235,1.919,-7.908,.196,.037,.051,steel,metal);
  cyl(drill+.316,1.778,-7.908,.021,.309,steel);
  block(drill+.316,1.751,-7.908,.053,.061,.052,scarlet,china);
  block(drill,1.898,-7.748,.187,.08,.042,bronze,brass);
  block(drill,1.918,-7.724,.145,.041,.011,paper,linen);
  // A swarf tray and small timber drilling block beneath the chuck.
  block(drill-.045,1.347,-7.975,.228,.038,.158,honey);
  for(let i=0;i<4;i++)block(drill-.128+i*.051,1.385,-7.976,.014,.002,.014,walnut);
  block(.66,top,back,.431,.034,.41,steel,metal);
  for(let i=0;i<6;i++)b(.66+(K.roll()-.5)*.32,.998+i*.002,back-.136+i*.051,.146,.007,.009,bronze,brass,-.15+i*.039);
  f.mark('mount drill',drill,-7.878,1.492);
  f.mark('tagged armatures',3.236,-8.37,2.271);
}
