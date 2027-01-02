// Restelo MVS House, João Tiago Aguiar. Long pale seating, movable chair
// and stone table, framed by daylight at the end of the room.
// https://archello.com/project/restelo-mvs-house
// Embroidered Portuguese carpets, scrolling borders and repeating flowers.
// https://www.1stdibs.com/furniture/rugs-carpets/western-european-rugs/20th-century-yellow-pink-green-flowers-arraiolos-rug-from-portugal-circa-1900s/id-f_15760032/
// Original sizes, pattern and furniture for these narrower homes.
import {MESH,lay} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {artwork} from './room-art.js';
import {shade,walnut,honey,bronze,brass,linen,wood,stone,ink,paper,glow,china,lamp} from './room-kit.js';
const {PI,sin,cos}=Math;
const chalk=[.805,.72,.575], shell=[.672,.526,.382],tile=[.033,.137,.252],
  pool=[.086,.318,.337],bay=[.111,.253,.145],ochre=[.76,.373,.058],
  madder=[.49,.047,.026],clay=[.646,.139,.049],fig=[.297,.064,.115];
const rows=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function forms(){
  if(MESH.inResteloFaience)return;
  // A collection of Portuguese hand-painted serving plates. The flowers
  // sit in the well, and the cobalt edging follows the raised lip.
  // https://www.olx.pt/d/anuncio/prato-em-porcelana-sp-coimbra-IDJ2ASr.html
  const plate=[],paint=[],rosettes=[];
  const at=(a,r,z)=>[r*cos(a),.5+r*sin(a),z];
  const profile=[[0,.041],[.324,.041],[.44,.103],[.487,.116],[.5,.113],
    [.499,.093],[.427,.076],[.317,.014],[.241,.013],[.234,0],[0,0]];
  for(let i=0;i<32;i++){
    const a=i*PI/16,b=(i+1)*PI/16;
    for(let j=1;j<profile.length;j++){
      const [r,p]=profile[j-1],[s,q]=profile[j];
      const A=at(a,r,p),B=at(a,s,q),C=at(b,s,q),D=at(b,r,p);
      const F=j===4?paint:plate,P=!r?[A,B,C,C]:!s?[A,B,D,D]:[A,B,C,D];
      quad(F,P,[(p-q)*cos(a),(p-q)*sin(a),s-r]);
    }
    quad(paint,[at(a,.284,.047),at(a,.306,.047),at(b,.306,.047),at(b,.284,.047)],[0,0,1]);
    if(i%2===0){
      quad(paint,[at(a,.335,.054),at(a+.123,.405,.093),at(a,.457,.115),
        at(a-.123,.405,.093)],[0,0,1]);
      quad(rosettes,[at(a,.06,.049),at(a-.166,.149,.049),at(a,.269,.049),
        at(a+.166,.149,.049)],[0,0,1]);
    }
    if(i%4===0)quad(paint,[at(a,.011,.055),at(a+.297,.085,.055),at(a,.174,.055),
      at(a-.297,.085,.055)],[0,0,1]);
  }
  lay('inResteloFaience',plate);lay('inResteloCobalt',paint);lay('inResteloFlowers',rosettes);
  // Barrel-backed chair, the return tapering to a soft rolled arm.
  const seat=[],welt=[],shellPts=[],centre=[],seam=[];
  for(let j=0;j<=32;j++){
    const a=(j-16)*.14, h=.807+.112*cos(a)-.139*Math.pow(a/2.24,4);
    const p=(r,y)=>[r*sin(a),y,-r*cos(a)];
    centre.push(p(.364,(h+.217)/2));
    shellPts.push([[.293,.237],[.283,.383],[.306,h-.066],[.323,h-.024],
      [.373,h],[.426,h-.021],[.456,h-.076],[.449,.323],[.418,.215],[.372,.201]].map(v=>p(...v)));
    seam.push(p(.448,h-.047));
  }
  skin(seat,shellPts,centre);
  for(const j of [0,32]){
    const end=shellPts[j],q=j?1:-1;
    for(let i=0;i<end.length;i++){
      const t=end[(i+1)%end.length];quad(seat,[centre[j],end[i],t,t],[q*cos(2.24),0,sin(2.24)]);
    }
  }
  tube(welt,seam,.0057,5);
  lay('inResteloVelvet',seat);lay('inResteloPiping',welt);
  // Cut limestone pebble with a softened undercut, and opal glass globes.
  function revolve(name,stations,radial=()=>1){
    const F=[],C=stations.map(([h])=>[0,h,0]);
    skin(F,stations.map(([h,r])=>rows(32,i=>{
      const t=i*PI/16,l=r*radial(t);
      return [sin(t)*l,h,-cos(t)*l];
    })),C);
    lay('inRestelo'+name,F);
  }
  revolve('Slab',[[0,.0004],[0,.395],[.18,.439],[.69,.452],[.95,.446],[1,.434],[1,.0004]],
    a=>1+.102*sin(3*a+.63)+.035*cos(2*a));
  revolve('Opal',rows(13,i=>[.5-.5*cos(i*PI/12),.001+.499*sin(i*PI/12)]));
  // Woollen runner, hooked palmettes, two-tone rosettes, side guards and
  // individually cut end tassels. Yarn colours are four shared batches.
  const yarn=[[],[],[],[]];
  const patch=(k,y,pts)=>quad(yarn[k],pts.map(([x,z])=>[x,y,z]),[0,1,0]);
  function petal(k,x,z,a,l,w,y,r=0){
    const at=(u,v)=>[x+(r+u*l)*cos(a)-v*w*sin(a),z+(r+u*l)*sin(a)+v*w*cos(a)];
    patch(k,y,[at(0,0),at(.51,-1),at(1,0),at(.51,1)]);
  }
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
    const x=.572*i,z=.602*j,s=(j+i+3)%2;
    for(let m=0;m<8;m++){
      const t=m*PI/4+PI/8;
      petal(m%2?2:s,x,z,t,.227,.063,.004,.052);
      petal(m%2?3:1-s,x,z,t,.108,.036,.006,.074);
    }
    petal(1-s,x,z,0,.16,.080,.008,-.08);
    petal(3,x,z,PI/4,.082,.041,.010,-.041);
    for(const q of [-1,1])for(const p of [-1,1])
      petal(2,x+q*.219,z+p*.217,-p*q*PI/4,.118,.022,.004,-.059);
  }
  for(const q of [-1,1]){
    for(const [w,d,k] of [[.868,1.52,2],[1.003,1.655,0]]){
      patch(k,0,[[-w,q*d],[w,q*d],[w+.017,q*(d+.017)],[-w-.017,q*(d+.017)]]);
      patch(k,0,[[q*w,d],[q*w,-d],[q*(w+.017),-d-.017],[q*(w+.017),d+.017]]);
    }
    for(let j=-11;j<=11;j++)petal((j+11)%3,q*.942,j*.138,PI/2,.131,.046,.003,-.065);
    for(let j=-7;j<=7;j++)petal((j+7)%3,j*.13,q*1.596,0,.124,.045,.003,-.062);
    for(let j=-31;j<=31;j++){
      const x=j*.032,l=q*(1.747+.013*sin(j*7));
      patch(3,-.007,[[x-.011,q*1.683],[x+.011,q*1.683],[x+.018,l],[x+.002,l]]);
    }
  }
  yarn.forEach((F,i)=>lay('inResteloWool'+i,F));
  // Little potted citrus. Branches emerge in tiers with alternating leaves,
  // a shallow crease at the midrib and lighter growth at the tips.
  const bark=[],greens=[[],[],[]];
  const move=([x,y,z],a,r,h)=>[x+cos(a)*r,y+h,z+sin(a)*r];
  const trunk=[[0,0,0],[.032,.327,.035],[-.059,.644,.047],[.017,.874,.066],[.016,1.23,.012]];
  tube(bark,trunk,t=>.035-.023*t,8);
  for(let i=0;i<13;i++){
    const a=i*2.4,root=trunk[1+Math.floor(i/4)],tip=move(root,a,.312+.048*sin(i),.567+.19*cos(i));
    const twig=[root,move(root,a+.17,.152,.16),tip];
    for(let j=0;j<4;j++){
      const t=a+sin(i*4)*.35,p=move(tip,t,.052*j,.069*j-.014*j*j);
      if(j)twig.push(p);
      for(const q of [-1,1]){
        const v=t+q*(1.338-.28*j),m=sin(i+q+j*3.1);
        const leaf=(k,u)=>{
          const r=k/4,w=(.002+.046*sin(PI*r))*u;
          return move(move(p,v,(.17+.061*m)*r,.052*sin(PI*r)+.083*m*r),v+PI/2,w,.33*Math.abs(w)+m*w*.4);
        };
        for(let k=0;k<4;k++)for(const u of [-1,0]){
          const pts=[leaf(k,u),leaf(k+1,u),leaf(k+1,u+1),leaf(k,u+1)],F=greens[(i+j+q+3)%3];
          quad(F,pts,[0,1,0]);quad(F,pts,[0,-1,0]);
        }
      }
    }
    tube(bark,twig,r=>.016-.014*r,5);
  }
  greens.forEach((F,i)=>lay('inResteloLeaf'+i,F));
  lay('inResteloWood',bark);
}

export function lounge(K,f,L,D){
  forms();
  const {b,cyl,emit,pick,roll,mug}=K,A=-L/2+.20,B=-1.54,C=(A+B)/2,W=B-A;
  const z=-.46*D, span=Math.min(2.77,D*.30),front=-1.27,rear=-D+.2;
  const tint=roll()<.36, fabric=tint?[.243,.468,.495]:chalk, chair=tint?fig:clay;
  const pad=(x,y,v,w,h,d,c,a=0,m='inSeat')=>emit(m,x,y,v,w,h,d,c,linen,a);
  const obj=(m,x,y,v,w,h,d,c,mt,a=0)=>emit('inRestelo'+m,x,y,v,w,h,d,c,mt,a,roll(),148);
  const art=(x,y,v,w,h,turn,type,slot,variant=1)=>artwork(emit,{type,variant},
    {wood,linen,brass,stone,china},x,y,v,w,h,pool,turn,slot,roll());
  const book=(x,y,v,c,a=0)=>{
    b(x,y,v,.245,.035,.178,c,linen,a);
    b(x-.002*sin(a),y+.005,v-.002*cos(a),.248,.024,.181,paper,linen,a);
    b(x,y+.035,v,.133,.002,.032,bronze,brass,a);
  };
  // Resolve all dimensions from the left wall. The far side of the slab
  // stays west of the turning lane even at the 9 m minimum frontage.
  const rw=Math.min(1.39,(W-.34)/2.04),rz=Math.min(1.15,D*.112);
  b(C,.002,z,rw*2.04,.011,rz*3.368,shell,linen);
  [tile,madder,bay,chalk].forEach((c,i)=>obj('Wool'+i,C,.015,z,rw,1,rz,c,linen));
  const sx=A+.53;
  for(const q of [-1,1]){
    for(const p of [-1,1])cyl(sx+q*.32,.001,z+p*(span/2-.147),.064,.132,walnut,wood);
    pad(sx,.206,z+q*(span/2-.093),.932,.422,.187,fabric);
  }
  pad(sx,.112,z,.887,.192,span-.227,shade(fabric,.79));
  pad(A+.199,.277,z,.208,.50,span-.271,shade(fabric,.91));
  const pitch=(span-.365)/3;
  for(let i=-1;i<=1;i++){
    const t=z+pitch*i;
    pad(A+.617,.251,t,.806,.195,pitch-.008,fabric);
    pad(A+.302,.429,t,.244,.438,pitch-.01,shade(fabric,1.02),i*.03,'inPillow');
  }
  for(const [p,c,r,h] of [[-.39,ochre,.21,.365],[.395,pool,-.43,.425],[.256,fig,-.19,.236]])
    pad(A+(h<.3?.574:.473),.426,z+p*span,.163,h,.381,c,r,'inPillow');
  f.mark('sofa',sx,z,.44);
  for(const [v,y,d,base,rim,flower] of [
    [.811,1.69,.368,chalk,tile,ochre],[.472,1.355,.282,tile,chalk,pool],
    [.367,1.966,.343,chalk,pool,tile],[.013,1.562,.543,chalk,tile,pool],
    [-.438,1.919,.415,tile,paper,ochre],[-.591,1.422,.341,chalk,tile,clay],
    [-.862,1.764,.254,paper,pool,madder]]){
    for(const [name,colour] of [['Faience',base],['Cobalt',rim],['Flowers',flower]])
      obj(name,A+.003,y-d/2,-.413*D+v,d,d,d,colour,china,PI/2);
  }
  // A pair of weighty turned legs and a soft-edged honed stone top.
  const tx=A+Math.min(1.72,1.422+(W-2.76)*.44),tw=Math.min(.834,.555+(W-2.76)*.4);
  for(const q of [-1,1]){
    const x=tx+.025*q,v=z+q*.329;
    cyl(x,.027,v,.221,.355,walnut,wood);
    cyl(x,.358,v,.233,.021,bronze,brass);
  }
  obj('Slab',tx,.372,z,tw,.055,1.277,chalk,stone);
  book(tx,.427,z+.241,tile,.19);
  book(tx+.012,.464,z+.257,clay,-.085);
  emit('inDish',tx+.031,.427,z-.105,.18,.023,.18,pool,china);
  mug(tx+.031,.435,z-.105,chalk);
  emit('inJar',tx-.043,.427,z-.347,.122,.204,.122,tile,china);
  for(let j=0;j<3;j++){
    const x=tx-.043+.016*(j-1),h=.119+.051*sin(j*2);
    cyl(x,.612,z-.347,.005,h,bay,wood);
    emit('inFruit',x,.607+h,z-.347,.048,.058,.049,[ochre,clay,madder][j],linen);
  }
  f.mark('coffee table',tx,z,.428);
  // A cased-glass pendant above the stone. Only the host owns the light.
  cyl(C,2.929,z,.154,.041,bronze,brass);
  cyl(C,2.654,z,.013,.278,ink);
  cyl(C,2.647,z,.084,.073,bronze,brass);
  emit('inResteloOpal',C,2.351,z,.321,.321,.321,lamp,glow,0,2.2,148);
  // Shallow salon hang and a ledge of small pottery above the return aisle.
  const h=-3.979;
  art(B-.044,1.325,h,.516,.786,-PI/2,'quick',0);
  art(B-.044,1.226,h-1.102,1.042,.965,-PI/2,'cafe',1);
  art(B-.044,1.416,h-2.18,.504,.527,-PI/2,'lounge',1);
  b(B-.121,.881,h-1,.231,.047,2.721,honey);
  for(let j=0;j<3;j++){
    const w=.124+j*.018;
    emit('inJar',B-.114,.928,h+.14-j*.21,w,[.209,.288,.152][j],w,[tile,clay,ink][j],china);
  }
  for(let i=0;i<3;i++)book(B-.121,.928+i*.037,h-1.923,[tile,madder,bay][i],PI/2+.041*i);
  // Window library. Low enough to see through to the street when seated.
  const spanB=W-.24;
  b(C,.077,-.379,spanB,.034,.342,walnut);
  b(C,.478,-.392,spanB+.03,.044,.366,honey);
  b(C,.112,-.224,spanB-.045,.365,.027,walnut);
  for(let j=0;j<=4;j++){
    const x=C+spanB*(j/4-.5);
    b(x,.108,-.381,.032,.371,.334,walnut);
    if(j%2===0)cyl(x,.003,-.389,.056,.084,walnut,wood);
    if(!j)continue;
    const n=Math.floor((spanB/4-.081)/.059);
    for(let k=0;k<n;k++){
      const t=x-.058-k*.059,g=.20+.143*roll(),c=pick([madder,ink,clay,pool,paper,tile,bay,ochre]);
      b(t,.111,-.419,.049,g,.213,c,linen);
      b(t,.135+.573*g,-.527,.034,.009,.006,paper,linen);
    }
  }
  f.mark('window library',C,-.526,.52);
  const rx=A+.712,angle=PI-.641;
  for(const p of [-1,1])for(const q of [-1,1])cyl(rx+.208*p,0,front+.20*q,.054,.236,walnut,wood);
  obj('Velvet',rx,0,front,1,1,1,chair,linen,angle);
  obj('Piping',rx,0,front,1,1,1,shade(chair,1.44),linen,angle);
  emit('inStool',rx,.17,front,.782,.219,.782,chair,linen);
  pad(rx+.04,.279,front-.081,.683,.166,.705,shade(chair,1.12),angle,'inPillow');
  pad(rx-.092,.424,front+.16,.468,.209,.173,ochre,angle,'inPillow');
  f.mark('reading chair',rx,front,.434);
  const lx=B-.421;
  emit('inJar',lx,.522,-.405,.19,.254,.19,pool,china);
  cyl(lx,.738,-.405,.023,.141,bronze,brass);
  emit('inShade',lx,.834,-.405,.347,.193,.347,shell,linen);
  emit('cyl',lx,.829,-.405,.316,.015,.316,lamp,glow,0,1.8,148);
  for(let i=0;i<3;i++)book(lx-.53,.522+i*.037,-.394,[clay,bay,madder][i],i*.105);
  // Rear writing desk and lacquered spindle chair in the garden light.
  const dx=B-.938,dz=rear+.383;
  b(dx,.704,dz,1.66,.046,.695,honey);
  b(dx,.587,dz,.98,.114,.594,walnut);
  b(dx,.605,dz+.31,.88,.079,.032,honey);
  b(dx,.63,dz+.335,.149,.019,.024,bronze,brass);
  for(const p of [-1,1])for(const q of [-1,1]){
    b(dx+.752*p,0,dz+q*.266,.061,.708,.061,walnut);
    cyl(dx+.184*p,0,dz+.78+.173*q,.035,.436,walnut,wood);
  }
  pad(dx,.403,dz+.78,.477,.081,.448,pool);
  for(let k=-3;k<=3;k++)cyl(dx+k*.069,.475,dz+.964-.006*k*k,.026,.39,walnut,wood);
  pad(dx,.826,dz+.947,.494,.107,.081,pool);
  book(dx+.497,.75,dz,tile,-.12);
  book(dx+.52,.787,dz+.018,ochre,.04);
  b(dx,.75,dz+.104,.39,.012,.289,paper,linen,-.18);
  b(dx-.045,.762,dz+.132,.178,.01,.013,ink,wood,.41);
  mug(dx-.358,.75,dz+.142,clay);
  f.mark('writing desk',dx,dz,.75);
  // Crop canopy width to slot between the case and the side wall.
  const cx=A+.51,cz=rear+.886;
  emit('inPot',cx,.002,cz,.483,.428,.483,tile,china);
  cyl(cx,.399,cz,.408,.012,walnut,stone);
  obj('Wood',cx,.406,cz,.65,1,.96,walnut,wood);
  for(let j=0;j<3;j++)obj('Leaf'+j,cx,.406,cz,.65,1,.96,
    [[.089,.238,.061],[.193,.352,.082],[.054,.174,.065]][j],8207);
  art(A+.045,1.301,rear+1.818,.729,.85,PI/2,'quick',2);
}
