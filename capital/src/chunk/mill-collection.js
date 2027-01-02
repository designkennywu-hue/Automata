// Customer pickup side of the Ferragens do Moinho shop. The register in
// mill-counter.js builds the blue-pencil stock numbers and cord knots first.
// Joinery and fittings reference https://www.lojascomhistoria.pt/lojas/ferragens-guedes
import {MESH,lay} from '../meshes.js';
import {quad,skin,tube,box} from './under-base.js';
import {wood,brass,linen,metal,ink,walnut,honey,bronze,blue,steel,rust,paper,shade} from './room-kit.js';

const gold=[.678,.397,.106],pine=[.017,.091,.077],oak=shade(walnut,.68);
function forms(){
  if(MESH.moinhoWrap)return;
  let F=[];
  function finish(id){lay('moinho'+id,F); F=[];}
  // Silk square folded round a return. Corners drawn to the
  // centre, leaving a loose, sharply creased triangular flap down the face.
  const section=[[-1,-.81],[-.94,-.979],[-.83,-1],[.81,-1],[.967,-.96],[1,-.77],
    [1,.81],[.953,.95],[.83,1],[-.81,1],[-.958,.96],[-1,.764]];
  const layers=[[0,.947],[.011,.992],[.026,1],[.146,.997],[.162,.961],[.171,.897],[.176,.027]];
  skin(F,layers.map(([y,s])=>section.map(([x,z])=>[x*.19*s,y,z*.133*s])),layers.map(([y])=>[0,y,0]));
  const tip=[-.015,.013,-.14];
  quad(F,[[-.168,.139,-.135],[.16,.139,-.135],tip,tip],[0,0,-1]);
  quad(F,[[-.168,.139,-.135],[.16,.139,-.135],[.15,.17,-.118],[-.149,.17,-.118]],[0,1,-1]);
  for(const q of [-1,1]){
    const stitch=[[.187,.008,.111],[.195,.032,.124],[.196,.127,.125],[.189,.162,.124],
      [.161,.179,.107],[.104,.191,.062],[.058,.199,.032],[.024,.202,.023]];
    const fold=stitch.map(([x,y,w],i)=>[-1,-.77,-.49,-.24,0,.21,.514,.78,1].map((v,j)=>{
      const crease=[.004,.012,0,.015,.009,.004,.012,.003,.007][j];
      return [q*(x+(i<4?crease:0)),y+(i>2?crease:0),w*v];
    }));
    skin(F,fold,stitch.map(([x,y])=>[q*x*.72,y*.74,0]),false);
    const tail=[[.016,.207,.023],[.061,.234,.049],[.103,.251,.057],[.153,.26,.048],[.192,.277,.002]];
    const ribbon=tail.map(([x,y,w])=>[-1,-.6,-.27,0,.51,1].map((s,j)=>
      [q*x,y+s*w*.34+[0,.007,-.006,.004,-.003,0][j]*w/.05,s*w+.008*q]));
    skin(F,ribbon,tail.map(([x,y])=>[q*x,y-.11,0]),false);
    skin(F,ribbon,tail.map(([x,y])=>[q*x,y+.11,0]),false);
  }
  finish('Wrap');
  // The bias-cut selvedge follows the folded flap, clear of its cloth.
  for(const q of [-1,1]){
    const x=q<0?-.159:.151;
    quad(F,[[x,.137,-.1361],[x-q*.011,.137,-.1361],[-.015,.032,-.1404],[-.015,.022,-.1408]],[0,0,-1]);
  }
  finish('Hem');
  const loop=[[.173,.012],[.19,.031],[.221,.036],[.238,.029],[.244,.002]];
  skin(F,loop.map(([y,r])=>section.map(([x,z])=>[x*r+(y-.19)*.21,y,z*r*.816])),loop.map(([y])=>[0,y,0]));
  finish('Knot');

  // Sloped walnut book rest. Paper curls slightly up from the stitched
  // gutter, so page rules and signatures follow the same changing surface.
  const p=(x,z,h=0)=>[x,.084+z*.365+h,z];
  const patch=(x,X,z,Z,k)=>quad(F,[p(x,z,k),p(X,z,k),p(X,Z,k),p(x,Z,k)],[0,1,0]);
  const card=(x,X,z,Z,k,d)=>{
    patch(x,X,z,Z,k+d);
    quad(F,[p(x,z,k),p(X,z,k),p(X,Z,k),p(x,Z,k)],[0,-1,0]);
    for(const u of [x,X])quad(F,[p(u,z,k),p(u,Z,k),p(u,Z,k+d),p(u,z,k+d)],[u===x?-1:1,0,0]);
    for(const v of [z,Z])quad(F,[p(x,v,k),p(X,v,k),p(X,v,k+d),p(x,v,k+d)],[0,0,v===z?-1:1]);
  };
  card(-.272,.272,-.204,.204,-.009,.025);
  for(const x of [-.226,.226])for(const q of [-1,1])
    box(F,x-.019,0,.162*q-.01,x+.019,.079+.162*q*.365,.162*q+.01);
  finish('Rest');
  card(-.25,.25,-.154,.177,.016,.009);
  finish('Cover');
  const pg=(x,z,s=0)=>p(x,z,.052+s-.015*Math.exp(-Math.abs(x)*40)-.025*Math.abs(x));
  for(const q of [-1,1]){
    const page=[.003,.018,.054,.119,.181,.239];
    for(let i=1;i<page.length;i++){
      const x=page[i-1]*q,X=page[i]*q;
      quad(F,[pg(x,-.144),pg(X,-.144),pg(X,.166),pg(x,.166)],[0,1,0]);
      for(const v of [-.144,.166])
        quad(F,[pg(x,v),pg(X,v),p(X,v,.025),p(x,v,.025)],[0,0,v]);
    }
    for(const x of [.003*q,.239*q])
      quad(F,[pg(x,-.144),pg(x,.166),p(x,.166,.025),p(x,-.144,.025)],[x===q*.003?-q:q,0,0]);
  }
  finish('Ledger');
  for(const q of [-1,1]){
    for(let i=0;i<=9;i++){
      const z=.142-i*.029;
      for(const [a,b] of [[.024,.051],[.051,.229]])
        quad(F,[pg(q*a,z,.0013),pg(q*b,z,.0013),pg(q*b,z+.0016,.0013),pg(q*a,z+.0016,.0013)],[0,1,0]);
    }
    for(const x of [.073*q,.194*q])
      quad(F,[pg(x,-.12,.001),pg(x,.142,.001),pg(x+.0016,.142,.001),pg(x+.0016,-.12,.001)],[0,1,0]);
  }
  finish('Rules');
  for(const q of [-1,1])for(let i=0;i<(q===1?9:6);i++){
    const z=.122-i*.029;
    for(const [a,b] of [[.031,.059],[.091,.158+.019*Math.cos(i*3+q)],[.202,.221]]){
      const v=z+.0015*Math.cos(i+q*2*a);
      quad(F,[pg(q*a,v,.002),pg(q*b,z+.004,.002),pg(q*b,z+.008,.002),pg(q*a,v+.003,.002)],[0,1,0]);
    }
  }
  finish('Notes');
  // A handled punch and a pair of diagonal pliers laid in the open tool roll.
  for(const q of [-1,1]){
    tube(F,[[q*.043,.012,.012],[q*.019,.012,.044],[-q*.042,.012,.092]],.009,6);
  }
  tube(F,[[-.119,.012,-.046],[.18,.012,-.046]],.008,7);
  finish('Tools');
  for(const q of [-1,1])
    tube(F,[[q*.017,.012,.062],[q*.065,.012,.077],[q*.124,.012,.079],[q*.166,.012,.073]],.013,6);
  finish('Pliers');
  tube(F,[[-.125,.013,-.046],[-.116,.013,-.046],[.003,.013,-.046],[.015,.013,-.046]],t=>t>.1&&t<.9?.021:.012,8);
  finish('Grip');
}
export function millCollection(K,f,L){
  forms();
  const emit=(s,x,y,z,w,h,d,c,m=wood,a=0,r=40)=>K.emit(s,x,y,z,w,h,d,c,m,a,.681,r);
  const b=(...args)=>emit('box',...args);
  const part=(s,x,y,z,c,m=linen,k=1)=>emit('moinho'+s,x,y,z,k,k,k,c,m);
  const left=1.583,right=Math.min(4.426,L*.5-.395),span=right-left,mid=(left+right)*.5;
  const tag=(x,y,z,id,k=1)=>{
    b(x,y,z-.002,.124*k,.048*k,.004,paper,linen);
    emit('millPencil'+id,x,y,z-.0048,k,k,k,blue,linen,Math.PI,28);
  };

  // Open-sided oak carcase with rail mouldings and low collection bays.
  b(mid,0,-1.616,span-.198,.087,.876,oak,wood,0,115);
  b(mid,.087,-1.629,span-.09,.058,1.005,walnut,wood,0,115);
  b(mid,.145,-1.183,span-.105,.719,.039,pine,wood,0,115);
  for(let i=0;i<4;i++)b(left+.091+i*(span-.182)/3,.145,-1.655,.056,.719,.999,oak,wood,0,115);
  b(mid,.492,-1.653,span-.106,.032,.984,walnut,wood,0,115);
  b(mid,.864,-1.645,span-.054,.035,1.022,oak,wood,0,115);
  b(mid,.899,-1.645,span,.052,1.084,shade(walnut,1.22),wood,0,115);
  b(mid,.91,-2.191,span-.021,.01,.01,bronze,brass,0,64);

  // A folded kraft carton. The label and lashing occupy separate faces
  // on larger packages and a slip sits left of the cord on smaller ones.
  const parcel=(x,y,z,w,h,d,id,c,tied=false)=>{
    const front=z-d*.5,top=y+h;
    b(x,y,z,w,h,d,c,linen,0,67);
    if(tied){
      for(const q of [-1,1]){
        b(x+q*(w*.5+.002),y,z,.005,h+.003,.006,paper,linen);
        b(x,y,z+q*(d*.5+.002),.006,h+.003,.005,paper,linen);
      }
      b(x,top,z,w+.006,.004,.006,paper,linen);
      b(x,top,z,.006,.005,d+.006,paper,linen);
      emit('millTwine',x,top+.005,z,.87,.87,.87,paper,linen);
    }else{
      b(x,top-.056,z,w+.012,.057,d+.012,shade(c,.85),linen);
      b(x,top-.013,front-.007,w*.95,.003,.003,bronze,brass);
    }
    tag(x+(tied?.087:0),y+h*.45-.023,front,id);
  };
  for(let i=0;i<3;i++){
    const x=left+.091+(i+.5)*(span-.182)/3;
    parcel(x-.065,.145,-1.751,.508,.27,.54,(i+1)%6,[honey,blue,rust][i]);
    parcel(x+.121,.524,-1.794,.376,.218,.463,5-i,[rust,honey,pine][i]);
  }
  // Daily book with brass pencil rail, bound spine and loose claim checks.
  const top=.951,xBook=2.117,zBook=-1.914;
  for(const [s,c,m] of [['Rest',honey,wood],['Cover',pine,linen],['Ledger',paper,linen],['Rules',shade(blue,1.88),linen],['Notes',ink,linen]])
    part(s,xBook,top,zBook,c,m);
  b(xBook,.967,-2.108,.517,.029,.013,bronze,brass);
  b(xBook-.045,.987,-2.089,.166,.009,.01,rust,wood);
  b(xBook-.128,.987,-2.089,.016,.01,.011,gold,brass);
  b(xBook+.042,.988,-2.089,.01,.006,.007,ink,metal);
  // Matching blue stock numbers face the waiting customer. The two prominent
  // slips are 1724 on the invoice and 7244 on the parcel just off the counter.
  b(xBook,.797,-2.16,.367,.098,.032,bronze,brass);
  b(xBook,.801,-2.18,.345,.088,.008,pine,wood);
  for(const i of [0,1])tag(xBook+.082-i*.164,.818,-2.184,i===0?0:5,1.12);
  b(xBook,top,-1.589,.568,.033,.147,walnut);
  for(const q of [-1,1]){
    const x=xBook+.179*q;
    b(x,.984,-1.595,.132,.094,.053,shade(paper,.82),linen);
    tag(x,1.019,-1.622,q===1?0:5);
    b(x,.984,-1.628,.131,.014,.014,gold,brass);
  }
  // A weighted receipt spike holds the torn-off duplicates. Slips turn
  // about the pin individually, out of the way of the book rest.
  const sx=1.71,sz=-1.832;
  emit('cyl',sx,top,sz,.142,.014,.142,oak,wood);
  emit('cyl',sx,.965,sz,.117,.006,.117,gold,brass);
  emit('cyl',sx,.971,sz,.006,.163,.006,steel,metal);
  emit('cone',sx,1.134,sz,.006,.011,.006,steel,metal);
  for(let i=0;i<6;i++){
    const yaw=[.17,-.14,.56,.29,-.31,.059][i],s=Math.sin(yaw),c=Math.cos(yaw);
    const x=sx-.043*s,z=sz-.043*c;
    b(x,.971+i*.002,z,.102,.002,.155,i===2?honey:shade(paper,.91+i*.024),linen,yaw,30);
  }
  b(sx,.983,sz-.102,.083,.001,.008,rust,linen,.059,30);
  for(let i=0;i<4;i++)b(sx,.983,sz-.04-i*.013,[.078,.049,.065,.074][i],.001,.002,blue,linen,.059,30);
  // The owner's silk cloth protects a polished return.
  const silk=[.598,.142,.091];
  part('Wrap',2.751,top,-1.932,silk);
  part('Hem',2.751,top,-1.932,[.801,.398,.162]);
  part('Knot',2.751,top,-1.932,shade(silk,.76));
  b(2.768,top,-2.115,.176,.084,.021,pine);
  tag(2.768,.969,-2.126,0,1.23);
  f.mark('claim slip 1724',2.768,-2.125,.99);

  // Soft tool roll opened for inspection, its stitched pockets at the edges.
  const xTool=3.245;
  b(xTool,top,-1.93,.449,.019,.307,pine,linen);
  for(const q of [-1,1]){
    b(xTool+.207*q,.97,-1.93,.035,.027,.302,shade(pine,1.66),linen);
    b(xTool+.207*q,.997,-1.93,.007,.003,.296,bronze,linen);
  }
  part('Tools',xTool,.967,-1.93,steel,metal);
  part('Pliers',xTool,.971,-1.93,rust);
  part('Grip',xTool,.978,-1.93,honey,wood);
  b(xTool,.987,-1.883,.025,.008,.021,bronze,brass);
  // Ferrule and hardened tip of the punch project out of the handle.
  emit('disc',xTool+.014,.974,-1.976,.028,.028,.021,gold,brass,Math.PI/2,36);
  emit('disc',xTool+.175,.97,-1.976,.019,.019,.018,ink,metal,Math.PI/2,36);
  for(const q of [-1,1]){
    b(xTool+.108*q,.972,-2.038,.087,.004,.027,honey,linen);
    b(xTool+.108*q,.976,-2.043,.016,.002,.014,gold,brass);
  }
  parcel(3.781,top,-1.912,.396,.24,.325,5,shade(honey,1.35),true);

  // Two levels of pigeonholes facing the long side of the freight lane.
  const a=2.49,bayRight=right-.052,w=bayRight-a;
  for(const y of [top,1.267])b(a+w*.5,y,-1.403,w,.029,.452,walnut,wood,0,75);
  for(let i=0;i<4;i++)
    b(a+.017+i*(w-.034)/3,.98,-1.389,.034,.287,.42,oak,wood,0,75);
  b(a+w*.5,.98,-1.192,w,.286,.022,pine);
  for(let i=0;i<3;i++){
    const x=a+.017+(i+.5)*(w-.034)/3;
    parcel(x,.98,-1.426,.371,[.18,.205,.137][i],.328,[4,0,2][i],[blue,honey,pine][i]);
    b(x,1.269,-1.631,.22,.017,.006,bronze,brass);
    if(i===1){
      parcel(x,1.296,-1.411,.337,.169,.316,1,shade(honey,1.3));
      parcel(x+.024,1.465,-1.426,.278,.141,.292,3,rust);
    }else if(i===2){
      part('Wrap',x,1.296,-1.418,[.092,.207,.235],linen,.881);
      part('Hem',x,1.296,-1.418,[.37,.626,.523],linen,.881);
      part('Knot',x,1.296,-1.418,blue,linen,.881);
    }else parcel(x,1.296,-1.413,.404,.158,.316,1,honey,true);
  }
  // Brass lip and staggered label windows on the lower bays.
  for(let i=0;i<3;i++){
    const x=left+.091+(i+.5)*(span-.182)/3;
    b(x,.464,-2.147,.21,.061,.025,bronze,brass);
    b(x,.471,-2.16,.198,.047,.004,pine,wood);
    tag(x,.473,-2.162,5-i,.86);
  }
  f.mark('order collection',2.846,-1.897,.942);
}
