import { MESH, lay } from '../meshes.js';
import { quad, box, skin, tube } from './under-base.js';
import { wood, linen, metal, china, brass, ink, bronze, paper, porcelain, honey, walnut, shade } from './room-kit.js';

// Aegina waterfront, painted timber frames and indigo cloth under the pines
// https://www.grieksegids.nl/griekenland-weblog/aegina-in-een-dag.php
// Blue checks on timber two-tops along the harbour
// https://www.sf.gr/en/blog/aegina-guide-what-to-eat-what-to-drink
// Milos, enamel tableware and shared dishes on the harbour
// https://www.travel.gr/en/experiences-ee/10-experiences-worth-having-in-magical-milos/
// https://namamilosrestaurant.gr/
// Original geometry. Dimensions in metres are design estimates.
const {sin,cos,PI}=Math, up=[0,1,0], down=[0,-1,0];
const ultramarine=[.026,.121,.322], aegean=[.028,.243,.352], rush=[.555,.327,.117],
  cream=[.83,.817,.693], willow=[.118,.26,.058], oxblood=[.38,.068,.042];
function terraceForms(){
  if(MESH.qyFrame)return;
  let F=[];
  const end=name=>{lay('qy'+name,F); F=[];};
  const ring=(y,r,n=12)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),y,r*cos(i*2*PI/n)]);
  function cap(R,y,normal=up) {
    const p=[0,y,0];
    R.forEach((a,i)=>quad(F,[a,R[(i+1)%R.length],p,p],normal));
  }
  function join(A,B,N){
    A.forEach((a,i)=>{
      const j=(i+1)%A.length;
      quad(F,[a,A[j],B[j],B[i]],N||[a[0]+A[j][0],0,a[2]+A[j][2]]);
    });
  }
  // Bent ladder backs and splayed legs with round-ended pegs, lower foot rails.
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const line=[[.201*s,0,d*.193],[.191*s,.391,d*.171],[.191*s,.446,d*.171]];
      if(d<0)line.push([.196*s,.76,-.207],[.197*s,.881,-.222]);
      const [x,y,z]=line.at(-1);
      const loops=line.map(([u,v,w],i)=>ring(v,.015+.006*i/(line.length-1),8)
        .map(([a,b,c])=>[a+u,b,c+w]));
      skin(F,loops,line);
      const A=loops.at(-1),p=[x,y+.007,z];
      A.forEach((a,i)=>quad(F,[a,A[(i+1)%8],p,p],up));
    }
    for(const y of [.145,.257])tube(F,[[.195*s,y,-.185],[.195*s,y,.185]],.012,6);
    tube(F,[[-.2,.19,s*.182],[.2,.19,s*.182]],.012,6);
    box(F,.19*s-.016,.377,-.165,.19*s+.016,.427,.165);
    box(F,-.177,.381,s*.175-.015,.177,.43,s*.175+.015);
  }
  for(const [y,h] of [[.604,.046],[.701,.044],[.795,.069]]){
    let prev;
    for(let i=-2;i<=2;i++){
      const x=i*.098,z=-.17-(y-.44)*.115-.026*(1-i*i/4),b=y+.013*(1-i*i/4);
      const L=[[x,b,z-.011],[x,b,z+.011],[x,b+h,z+.011],[x,b+h,z-.011]];
      if(prev)for(let j=0;j<4;j++){
        const k=(j+1)%4;
        quad(F,[prev[j],L[j],L[k],prev[k]],[down,[0,0,1],up,[0,0,-1]][j]);
      }
      prev=L;
    }
  }
  end('Frame');
  // Four bundled rush wedges run from the rails to the centre of the seat.
  const rope=(t,y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>[x*.174*t,y,z*.161*t]);
  let A=rope(1,.416);
  for(let i=0;i<=22;i++){
    const r=1-i/22.5, B=rope(r,.445+.008*sin(r*PI)-.014*(1-r)**3-.0035*(i%2));
    join(A,B,i?up:null);
    A=B;
  }
  quad(F,A,up);
  quad(F,rope(1,.416),down);
  end('Rush');
  // Double-sided woven table runner. Narrow selvedge stripes reuse its profile.
  for(const side of [-1,1]){
    const R=[[0,.179],[.37,.179],[.38,.177],[.384,.169],[.387,.083],[.395,.036],[.392,0]];
    for(let i=1;i<R.length;i++){
      const [z,y]=R[i-1],[v,b]=R[i];
      for(const k of [-1,1])quad(F,[[-.5,y,z*side],[.5,y,z*side],[.5,b,v*side],[-.5,b,v*side]],[0,k,k*side]);
    }
  }
  end('Runner');

  const pot=(profile,n=12)=>{
    const G=profile.map(([y,r])=>ring(y,r,n));
    skin(F,G,profile.map(([y])=>[0,y,0]));
    cap(G[0],profile[0][0],down);
    return G.at(-1);
  };
  const rim=pot([[0,.066],[.005,.069],[.021,.116],[.026,.121]],16);
  const lip=ring(.026,.116,16),dish=ring(.009,.074,16);
  join(rim,lip,up);join(lip,dish,up);cap(dish,.009);
  end('Dish');
  // Pinched pouring lip, rolled edge and loop handle on a glazed water jug.
  const neck=pot([[0,.045],[.018,.063],[.075,.076],[.126,.068],[.158,.043],[.204,.043]]);
  const mouth=ring(.228,.057);
  mouth[3]=[.089,.24,0];
  const inside=mouth.map(([x,y,z])=>[x*.914,y-.001,z*.914]),water=ring(.169,.039);
  join(neck,mouth);join(mouth,inside,up);join(inside,water,up);cap(water,.169);
  const loop=[[-.052,.096],[-.092,.116],[-.118,.151],[-.118,.187],[-.104,.208],[-.074,.213],[-.039,.193]];
  const centres=loop.map(([x,y])=>[x,y,0]);
  skin(F,loop.map(([x,y],i)=>{
    const [a,b]=loop[Math.max(0,i-1)],[c,d]=loop[Math.min(loop.length-1,i+1)],
      angle=Math.atan2(d-b,c-a);
    return ring(0,.011,7).map(([r,_,z])=>[x-r*sin(angle),y+r*cos(angle),z]);
  }),centres);
  end('Pitcher');
  const glass=pot([[0,.029],[.012,.032],[.102,.038]]),rimIn=ring(.102,.035),fill=ring(.073,.033);
  join(glass,rimIn,up);join(rimIn,fill,up);cap(fill,.073);
  end('Glass');
  const nozzle=pot([[0,.032],[.011,.037],[.137,.035],[.152,.028],[.165,.014],[.218,.011],[.222,.014],[.231,.014]]);
  cap(nozzle,.231);
  end('Oil');
  // A shared 12-sided sleeve follows the facets on the tableware.
  join(ring(0,.5),ring(1,.5));end('Band');
  // Rolled and cut food and stopper. Low polygon counts for shared dishes.
  const food=pot([[0,.337],[.44,.5],[.876,.414]],8);
  cap(food,1);end('Piece');
  // Half lemon, with inset segmented cut surface.
  const rind=pot([[0,.011],[.011,.026],[.025,.031]],10),flesh=ring(.025,.026,10);
  join(rind,flesh,up);cap(flesh,.024);end('Peel');
  const pith=[0,.026,0];
  for(let i=0;i<10;i++){
    const t=2*i*PI/10,a=[.025*sin(t+.049),.026,.025*cos(t+.049)],
      b=[.025*sin(t+.573),.026,.025*cos(t+.573)];
    quad(F,[a,b,pith,pith],up);
  }
  end('Lemon');
  // Gilt-head bream, elliptical flanks and forked tail resting on its platter.
  const fish=[[-.136,.002,.002],[-.113,.028,.016],[-.084,.042,.023],[-.034,.049,.027],
    [.03,.038,.023],[.081,.018,.013],[.096,.009,.008]];
  const sections=fish.map(([z,w,h])=>ring(z,1,10).map(([x,_,y])=>[x*w,.027+y*h,z]));
  skin(F,sections,fish.map(([z])=>[0,.027,z]));
  for(const s of [-1,1]){
    const tail=[[0,.026,.087],[.009*s,.026,.091],[.035*s,.018,.137],[0,.022,.121]];
    quad(F,tail,up);quad(F,tail,down);
    quad(F,[[.028*s,.032,-.078],[.054*s,.028,-.068],[.061*s,.025,-.014],[.034*s,.042,-.038]],up);
  }
  end('Bream');
  // Arranged beside the plate as a single matched fork and fish knife.
  box(F,-.102,0,.016,.041,.005,.026);
  box(F,.037,.0005,.01,.055,.004,.032);
  for(let i=0;i<4;i++)box(F,.054,.001,.01+i*.00636,.092,.0046,.013+i*.00636);
  box(F,-.106,0,-.03,.01,.007,-.015);
  box(F,.006,.001,-.031,.103,.004,-.011);
  end('Silver');
}

// The double-sided runner supplies the warp and the hanging ends. The weft
// follows the four hems, with a second, darker blue where the threads cross.
function checkedDrape(emit,b) {
  const sky=[.207,.407,.642], deep=[.024,.102,.326], w=.84, dx=w/15, dz=.76/13;
  const thread=(...a)=>b(...a,linen,0,86);
  const warp=[-5,-3,-1,1,3,5].map(i=>dz*i), weft=[-6,-4,-2,0,2,4,6].map(i=>dx*i);
  emit('Runner',0,.57,0,w,1,1,cream,linen,0,86);
  for(const x of weft)emit('Runner',x,.571,0,dx,1,1.003,sky,linen,0,86);
  for(const z of warp){
    thread(0,.7501,z,w,.001,dz,sky);
    for(const x of weft)thread(x,.7511,z,dx,.001,dz,deep);
  }
  for(const s of [-1,1]){
    thread(s*.418,.574,0,.004,.174,.76,cream);
    for(const z of warp)thread(s*.421,.574,z,.002,.174,dz,sky);
    for(const [y,d] of [[.581,.394],[.688,.386]]){
      thread(s*.423,y,0,.002,.047,.76,sky);
      for(const z of warp)thread(s*.425,y,z,.002,.047,dz,deep);
      thread(0,y,s*d,w,.047,.009,sky);
      for(const x of weft)thread(x,y,s*(d+.005),dx,.047,.002,deep);
    }
  }
}

export function quayTable(K,u,v,style=0,angle=0){
  terraceForms();
  const C=cos(angle),S=sin(angle), single=style===4, st=single?4:style&3, cleared=st===2;
  const emit=(name,x,y,z,w,h,d,c,m=china,a=0,range=34)=>
    K.emit(name==='box'?name:'qy'+name,u+C*x+S*z,y,v+C*z-S*x,w,h,d,c,m,angle+a,.462,range);
  const b=(x,y,z,w,h,d,c,m=wood,a=0,range=86)=>emit('box',x,y,z,w,h,d,c,m,a,range);
  const plate=(x,y,z,w,d,h,c)=>emit('Dish',x,y,z,w,h,d,c);
  const piece=(x,y,z,w,h,d,c,a=0,m=china)=>emit('Piece',x,y,z,w,h,d,c,m,a);
  const chip=(x,y,z,w,h,d,c,a=0)=>b(x,y,z,w,h,d,c,linen,a,34);
  const paint=[ultramarine,aegean,shade(ultramarine,1.52),ultramarine,[.409,.157,.04]][st],
    trim=[aegean,ultramarine,oxblood,aegean,ultramarine][st];
  const top=single?.7521:.745, cloth=single?top:top+.004;
  // The two chairs are gently turned toward the harbour to different degrees.
  for(const s of [-1,1]){
    const a=-s*(PI/2+[.13,.237,.32,.045,.149][st])+(s<0?.068:0);
    const x=s*([.666,.688,.725,.60,.645][st]+(s>0?.012:0)),z=[.026,-.036,.111,0,.04][st]+s*.031;
    emit('Frame',x,0,z,1,1,1,s===1?paint:shade(paint,1.17),wood,a,86);
    emit('Rush',x,0,z,1,1,1,shade(rush,s===1?.84:1.12),linen,a,86);
    for(const q of [-1,1])b(.338*s,0,.299*q,.056,.71,.056,paint);
    b(.338*s,.624,0,.029,.086,.546,paint);
    b(0,.624,.299*s,.622,.086,.031,paint);
  }
  if(single) {
    b(0,.707,0,.83,.04,.76,paint);
    checkedDrape(emit,b);
  } else {
    // Narrow shadow gaps between whitewashed planks, backed by a solid top.
    b(0,.707,0,.818,.016,.748,shade(honey,.45));
    for(let i=0;i<7;i++)b(0,.722,(i-3)*.109,.83,.023,.106,
      shade(st===1?honey:porcelain,[.86,.96,.92,.985,.9,.835,.96][i]));
    for(const [x,w,h] of [[0,.167,0],[-.073,.006,.0016],[.073,.006,.0016],[.061,.003,.0016]]){
      const k=h?1.006:1;
      emit('Runner',x,cloth-.179+h,0,w,1,k,h?trim:paper,linen,0,86);
    }
  }
  const oilX=cleared?-.012:.121,oilZ=cleared?-.091:-.301,oilY=cleared?cloth:top;
  emit('Oil',oilX,oilY,oilZ,1,1,1,[.095,.135,.026]);
  emit('Band',oilX,oilY+.053,oilZ,.075,.062,.075,paper,linen);
  emit('Band',oilX,oilY+.061,oilZ,.0768,.005,.0768,oxblood,linen);
  emit('Band',oilX,oilY+.102,oilZ,.0768,.003,.0768,oxblood,linen);
  piece(oilX,oilY+.228,oilZ,.028,.019,.028,bronze,0,brass);
  if(cleared){
    // Checkout slip held in a folded leather wallet, and two glasses awaiting pickup.
    chip(.187,top,.035,.102,.013,.173,walnut,.21);
    chip(.198,.758,.023,.078,.002,.125,cream,.21);
    for(let i=0;i<6;i++)chip(.191+i*.003,.760,-.009+i*.012,i===4?.03:.051,.001,.0022,ink,.21);
    for(const q of [0,1])emit('Glass',-.186+.028*q,top,.115*q-.044,1,1,1,[.31,.496,.49]);
    return;
  }

  const spout=st===1?.91:.28;
  emit('Pitcher',-.005,cloth,-.246,1,1,1,st===1?oxblood:trim,china,spout);
  for(const [y,w,h] of [[.069,.154,.013],[.086,.151,.004],[.152,.097,.003]])
    emit('Band',-.005,cloth+y,-.246,w,h,w,cream,china,spout);
  // Dining side determines the orientation of cutlery and folded napkins.
  for(const s of [-1,1]){
    if(single&&s===1)continue;
    const x=.233*s,z=.018*s;
    const nap=-s*.202;
    chip(x,top,nap,.239,.004,.097,cream);
    chip(x,top+.004,nap,.229,.004,.08,shade(paper,1.065));
    chip(x+s*.08,top+.008,nap,.005,.0014,.078,trim);
    emit('Silver',x,top+.009,nap,1,1,1,[.637,.667,.66],metal,s===1?PI:0);
    emit('Glass',x+.052*s,top,-nap*1.36,1,1,1,[.352,.57,.612]);
    emit('Band',x+.052*s,top+.098,-nap*1.36,.077,.003,.077,porcelain);
    const fish=st===0&&s===-1, bowl=st===1&&s===1;
    plate(x,top,z,fish?.915:.98,fish?1.32:.98,bowl?1.63:1,bowl?[.097,.287,.338]:cream);
  }
  if(st>=3)return;
  // Warm split rolls in a shallow woven bread basket.
  plate(0,cloth,.253,.881,.698,1.964,rush);
  for(const [x,z,a] of [[-.047,.249,.21],[.017,.233,-.34],[.031,.283,1.67]]){
    piece(x,.766,z,.055,.047,.093,shade(honey,1.46+x*4),a,linen);
    for(const k of [-1,1])chip(x+k*.014*sin(a),.808,z+k*.014*cos(a),.038,.003,.005,[.796,.478,.181],a-.39);
  }
  function lemon(x,y,z){
    emit('Peel',x,y,z,1,1,1,[.938,.594,.011]);
    emit('Lemon',x,y,z,1,1,1,[.985,.84,.207]);
  }
  // Horiatiki, with cucumber, tomato, purple olives, slab feta and oregano.
  const tomato=[.629,.054,.016],olive=[.061,.018,.034];
  const base=st===0?.754:.76;
  for(let i=0;i<10;i++){
    const t=2*PI*i/10,r=i%2?.061:.053;
    piece(.233+r*cos(t),base,.018+r*sin(t),.053,.029+(i%3)*.003,.041,i%2?tomato:willow,t);
  }
  piece(.236,base,.014,.088,.033,.081,shade(willow,1.32));
  chip(.232,base+.03,.011,.091,.023,.056,cream,.37);
  for(const [x,z] of [[.169,.025],[.278,.058],[.214,-.034]])
    piece(x,base+.022,z,.024,.021,.019,olive,.5);
  for(let i=0;i<7;i++)chip(.232+sin(i*3)*.031,base+.053,.011+cos(i*4)*.013,.009,.0018,.004,willow,2*i);
  if(st===0){
    emit('Bream',-.23,.755,-.019,1,1,1,[.512,.333,.152],metal);
    piece(-.222,.796,-.121,.012,.006,.012,ink);
    for(const [z,w,y] of [[-.076,.061,.806],[-.05,.063,.807],[-.022,.056,.806],[.005,.052,.803]])
      chip(-.23,y,z,w,.003,.005,walnut,.32);
    lemon(-.288,.755,.034);
    for(let i=0;i<4;i++)piece(-.174+.014*sin(i),.757,.013-i*.021,.037,.014,.017,willow,i);
  }else{
    // Stuffed vine leaves around a pool of skordalia with a squeeze of lemon.
    piece(-.23,.754,-.021,.154,.016,.14,[.765,.641,.422]);
    for(const [x,z,a] of [[-.187,-.044,.76],[-.219,-.063,.75],[-.242,.016,.49],[-.269,-.009,.63]]){
      piece(x,.766,z,.034,.034,.077,shade(willow,1.17+a*x*2),a);
      chip(x,.797,z,.025,.002,.004,[.06,.118,.018],a-.26);
    }
    lemon(-.185,.76,.033);
    for(const [x,z] of [[-.289,-.071],[-.257,-.091],[-.289,-.045]])
      piece(x,.757,z,.028,.022,.026,tomato);
  }
}
