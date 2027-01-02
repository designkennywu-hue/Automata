// A stepped market between the low pavement and the park fountain. Flights
// rise in the first part of each terrace, leaving flat, shop-depth landings.
import {MESH,lay} from '../meshes.js';
import {holds,nearEdge} from '../fabric.js';
import {frame} from './room-sites.js';
import {surfaceArt} from './forecourts.js';
import {shade,wood,linen,brass,stone,metal,china,glow,sign,
  ink,bronze,paper,porcelain,rust,blue,green,steel,walnut,honey,mist,lamp} from './room-kit.js';

const {PI,sin,cos,abs,hypot,floor,round,max,min,ceil}=Math;
const sides=[-1,1];
const warm=[1,.493,.207],dark=[.051,.035,.027],teal=[.04,.198,.209];
const mortar=[.178,.152,.122],flag=[.382,.322,.245],tread=[.471,.401,.319];
const greens=[[.06,.182,.046],[.041,.121,.044],[.146,.244,.066],[.083,.217,.103]];

// Follow the gradient, accounting for skew plot boundaries and the area
// already occupied by the promenade through the fountain. Angles that put
// shop floors across a steep crossfall are strongly disfavoured.
function axis(world,S,park){
  const fountain=world.places.find(p=>p[0]==='Park');
  if(!fountain)return;
  const [,X,Z]=fountain,A=world.data;
  let walk;
  for(const d of world.draws)if(d.mesh==='box'){
    for(let i=12*d.first;i<12*(d.first+d.count);i+=12){
      if(hypot(A[i]-X,A[i+2]-Z)>6||abs(A[i+4]-4.1)>.02||abs(A[i+6]-2.6)>.02)continue;
      walk=frame(X,0,Z,A[i+3]);
    }
  }
  let best;
  for(let i=0;i<180;i++){
    const a=i*PI/90,k=frame(X,0,Z,a);
    let edge=0;
    while(edge<80&&holds(park.lot,...k.at(0,edge)))edge+=.25;
    edge-=.25;
    const inside=(u,v)=>holds(park.lot,...k.at(u,v))&&(!walk||abs(walk.local(...k.at(u,v))[1])>1.43);
    let bottom=edge-.2,top=7.85;
    while(bottom>top&&sides.some(q=>!inside(q*10.1,bottom)))bottom-=.25;
    while(top<bottom&&sides.some(q=>!inside(q*10.1,top)))top+=.25;
    if(bottom-top<15||edge-bottom>8)continue;
    const length=min(39,bottom-top);
    const h=(u,v)=>park.h(...k.at(u,v));
    const diff=h(0,bottom-length)-h(0,bottom);
    const cross=max(...[bottom,bottom-length].map(j=>abs(h(-9,j)-h(9,j))));
    const score=diff-cross*1.9-.23*max(0,edge-bottom-3.7)-.04*max(0,top-11);
    if(diff<.6||diff/length>.177||cross>.45||best&&score<best.score)continue;
    const [x,z]=k.at(0,bottom);
    const f=frame(x,0,z,a);
    const grade=(u,s)=>{
      const [x,z]=f.at(u,-s);
      return S.at(x,z)?.y??park.h(x,z)+.165;
    };
    const flights=min(4,max(2,round(diff/.97),ceil(length/11)));
    if(length/flights<6.1)continue;
    best={...f,score,length,flights,grade,walk,lower:edge-bottom,upper:bottom-6.2};
  }
  return best;
}

// Transplant trees displaced by foundations to the outer lawn. The tree
// instance, collision trunk and close silhouette keep their shared origin.
function transplant(world,S,park,f,rnd){
  const A=world.data,move=[],keep=[];
  const clear=(x,z)=>{
    const [u,v]=f.local(x,z);
    return abs(u)>11.25||v>f.lower+.6||v< -f.length-1.2&&(v< -f.upper-1.446||abs(u)>4.59);
  };
  for(const d of world.draws)if(d.mesh==='leaf'||d.mesh==='pine'){
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const x=A[i],z=A[i+2];
      if(!holds(park.lot,x,z))continue;
      if(clear(x,z))keep.push([x,z]);
      else move.push(i);
    }
  }
  for(const i of move){
    let best,score=-1;
    for(let j=0;j<120;j++){
      const a=rnd()*2*PI,r=10+rnd()*36,x=park.m[0]+cos(a)*r,z=park.m[1]+sin(a)*r;
      if(!clear(x,z)||!holds(park.lot,x,z)||nearEdge(park.lot,x,z)<2.4)continue;
      if(f.walk&&abs(f.walk.local(x,z)[1])<3)continue;
      const p=S.at(x,z);
      if(p?.type!=='grass')continue;
      const distance=min(9,...keep.map(([X,Z])=>hypot(x-X,z-Z)));
      if(distance>score){best=[x,p.y-.02,z];score=distance;}
    }
    if(best){A.set(best,i);keep.push([best[0],best[2]]);}
  }
}

// An actual hanging cable, and the little lozenges set into the tile faces.
function prototypes(){
  if(MESH.festoon)return;
  const F=[];
  const at=(i,j)=>[i/32-.5,(i/16-1)**2+.012*sin(j*PI/2),.5*cos(j*PI/2)];
  for(let i=0;i<32;i++)for(let j=0;j<4;j++){
    const n=[0,sin((j+.5)*PI/2),cos((j+.5)*PI/2)];
    F.push({P:[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],N:Array(4).fill(n)});
  }
  lay('festoon',F);
  lay('tileJewel',[{P:[[-.5,.5,0],[0,0,0],[.5,.5,0],[0,1,0]],N:Array(4).fill([0,0,1])}]);
}

// The same basis serves the stairs and the two rows of inward-facing shops.
// The lamp list is batched into the town's existing dynamic-light buffer.
function tools(f,put,L,rnd){
  const emit=(mesh,x,y,z,w,h,d,col,mat=wood,solid=false,near=135,turn=0,seed)=>{
    const [X,Z]=f.at(x,z);
    put(mesh,X,f.y+y,Z,f.a+turn,w,h,d,col,mat,near,solid,seed);
  };
  const b=(...v)=>emit('box',...v);
  const cyl=(x,y,z,d,h,c,m=metal)=>emit('cyl',x,y,z,d,h,d,c,m);
  const light=(x,y,z,r,c,p)=>{
    const [X,Z]=f.at(x,z);
    L.push(X,f.y+y,Z,r,...shade(c,p),.54,0,-1,0,-2);
  };
  const led=(x,y,z,w,h,d,p)=>emit('box',x,y,z,w,h,d,warm,glow,false,145,0,p);
  // A rosette of drawn, folded leaves. Long stems spill below window boxes.
  function herb(x,y,z,size,trailing=0){
    const col=greens[floor(rnd()*greens.length)];
    for(let j=0;j<9;j++){
      const a=j*2.4+rnd(),k=(.24+rnd()*.26)*size;
      emit(j%3?'inFrond':'inBlade',x+sin(a)*k*.41,y-.046,z+cos(a)*k*.41,
        .39*k,k*(.33+rnd()*.47),.91*k,shade(col,.7+.64*rnd()),15,false,100,a);
    }
    if(trailing>0){
      const length=trailing*(.47+.53*rnd()),n=ceil(length/.11);
      const u=x+(rnd()-.5)*.12,v=z+.238;
      cyl(u,y-length,v,.018,length,col,wood);
      for(let j=0;j<n;j++){
        const a=j*2.4,k=.21-j/n*.08;
        emit('inBlade',u+.039*sin(a),y-length*(j+.93)/n,v+.055*cos(a),k*.56,k*.67,k,
          shade(col,.78+.43*rnd()),15,false,117,a);
      }
    }
  }
  return {emit,b,cyl,led,light,herb,rnd};
}

function stair(K,s,y,run,rise,j,index){
  const {b,emit,led,rnd}=K;
  b(0,y-1.45,-s-run/2,6.55,1.45,run+.001,mortar,stone,true,1600);
  // Separate, slightly varied flags and a continuous rounded nosing.
  const count=j%2?6:7,w=6.55/count;
  for(let k=0;k<count;k++)
    b((k+.5-count/2)*w,y-.036,-s-run/2,w-.008,.041,run-.007,shade(tread,.88+.2*rnd()),stone);
  b(0,y-.034,-s,6.35,.043,.087,tread,stone,false,327);
  b(0,y-.039,-s+.044,6.14,.014,.008,bronze,brass);
  const accent=[teal,[.137,.178,.244],[.363,.119,.064],green][index%4];
  const n=26,h=rise-.048,pitch=.24;
  b(0,y-rise,-s+.007,n*pitch,rise-.034,.016,paper,china,false,269);
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*pitch,odd=(j+k)%2;
    b(x,y-rise+.004,-s+.018,pitch-.006,h,.012,odd?accent:porcelain,china);
    emit('tileJewel',x,y-rise+.009,-s+.026,.166,h-.011,.013,odd?paper:accent,china,false,94);
    if(odd)emit('tileJewel',x,y-rise+h*.28,-s+.028,.065,h*.48,.018,honey,china,false,76);
  }
  for(const q of sides){
    b(1.834*q,y-.055,-s+.026,1.27,.028,.018,dark,metal);
    led(1.834*q,y-.05,-s+.039,1.223,.014,.01,3.35);
  }
}

function planter(K,q,s,d,top,bottom,large,index){
  const {b,emit,light,herb,led,rnd}=K;
  const w=large?1.52:1.293,x=q*(large?3.196:3.365),y=top+.482;
  b(x,bottom-.33,-s,w-.047,y-bottom+.303,d-.052,shade(walnut,.39),wood,true,752);
  const layers=ceil((y-bottom+.15)/.137),h=(y-bottom+.15)/layers;
  for(let i=0;i<layers;i++){
    const col=shade(i%3?walnut:honey,i%3?1+.51*rnd():.68);
    b(x,bottom-.15+i*h,-s+d*.5,w,h-.008,.058,col,wood);
    for(const u of sides)b(x+u*(w*.5-.016),bottom-.15+i*h,-s,.063,h-.008,d,col,wood);
  }
  for(const a of sides){
    b(x+a*(w*.5-.022),y-.026,-s,.115,.067,d+.038,honey,wood);
    b(x,y-.026,-s+a*(d*.5-.035),w,.067,.119,honey,wood);
    b(x-q*w*.5,bottom-.14,-s+a*(d*.5-.139),.069,y-bottom+.128,.081,dark,metal);
  }
  b(x,y-.057,-s,w-.096,.046,d-.084,dark,stone);
  b(x,y-.27,-s+d*.5+.034,.411,.165,.045,ink,metal);
  led(x,y-.232,-s+d*.5+.063,.319,.083,.016,4.12);
  if(large){
    const r=3.22+rnd()*.52;
    emit('leaf',x,y-.067,-s,r,5.51+rnd()*1.83,r,greens[(index+(q>0?1:0))%4],15,true,2100,rnd()*6.28);
    light(x,y-.19,-s+d*.5+.22,3.34,warm,1.32);
  }
  for(let j=0;j<10;j++){
    const a=j*2.4+rnd(),u=x+sin(a)*w*.319,v=-s+cos(a)*d*.364;
    herb(u,y,v,.56+.64*rnd());
    if((j+index)%4===0)for(let k=0;k<5;k++){
      const t=2.4*k,size=.074+rnd()*.046;
      emit('inFruit',u+.097*sin(t),y+.186+rnd()*.103,v+.084*cos(t),
        size,.088,size,q>0?[.746,.321,.057]:[.647,.082,.165],linen,false,81);
    }
  }
}

// Sign-atlas index, awning, wall finish, window frames, upper floors.
const shops=[
  [5,green,[.563,.453,.303],walnut,2],
  [13,[.505,.122,.055],[.436,.296,.192],dark,1],
  [25,[.591,.303,.076],[.502,.488,.373],green,1],
  [15,teal,[.393,.197,.114],dark,2],
  [10,[.285,.058,.052],[.654,.517,.341],green,2],
  [1,[.517,.235,.099],[.474,.454,.365],blue,1],
  [4,[.271,.043,.104],[.548,.401,.308],walnut,1],
  [0,[.085,.175,.267],[.416,.299,.246],dark,2]
];

function displays(K,id,W,q,accent){
  const {b,emit,cyl,herb,rnd}=K;
  // A recessed serving counter, then the back bar and stock shelves.
  const x=q*W*.175,w=W*.421;
  b(x,.02,-.52,w,.091,.783,ink,metal);
  b(x,.11,-.52,w-.047,.732,.711,accent,wood,true,276);
  b(x,.842,-.52,w+.104,.068,.849,flag,stone,true);
  const panes=ceil(w/.695);
  for(let j=0;j<panes;j++){
    const t=x-w/2+(j+.5)*w/panes;
    b(t,.173,-.154,w/panes-.048,.604,.043,shade(accent,.81));
    b(t,.719,-.126,w/panes-.168,.021,.021,bronze,brass);
  }
  const item=(u,y,v,size,i)=>{
    const col=[porcelain,blue,honey,green,rust,mist][(i+id)%6];
    if(id===5){
      emit('inPot',u,y,v,.31*size,.297*size,.31*size,col,china,false,95);
      herb(u,y+.264*size,v,.74*size);
    }else if(id===10){
      const h=size*(.219+.146*rnd());
      b(u,y,v,.092*size,h,.215*size,col,linen);
      b(u,y+.74*h,v+.108*size,.064,.023,.014,paper,linen);
    }else if(id===25||id===0){
      for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++){
        const r=(.101+.037*rnd())*size;
        emit('inFruit',u+j*.129*size,y,v+l*.118*size,r,r*.819,r,
          [rust,[.399,.447,.074],[.714,.287,.027]][i%3],china,false,84);
      }
      b(u,y,v+.18*size,.396*size,.049,.036,walnut);
    }else if(id===1){
      emit('inBread',u,y,v,.237*size,.161*size,.315*size,shade(honey,.78+.42*rnd()),linen,false,84,rnd());
    }else if(id===4){
      cyl(u,y,v,.108*size,.294*size,green,china);
      cyl(u,y+.279*size,v,.051*size,.102*size,green,china);
      cyl(u,y+.078*size,v,.113*size,.127*size,paper,linen);
    }else if(id===13){
      // Gusseted coffee bags with a folded top, foil seal and paper label.
      const d=size*.209,c=i%2?honey:walnut;
      emit('inPillow',u,y,v,d,.318*size,.194*size,c,linen,false,93);
      b(u,y+.315*size,v,d*.92,.036,.071,shade(c,.65),linen);
      b(u,y+.116*size,v+.095*size,d*.794,.087,.012,paper,linen);
      b(u,y+.139*size,v+.102*size,d*.493,.019,.01,accent,linen);
    }else{
      const d=.253*size;
      emit('inJar',u,y,v,d,d*1.264,d,col,china,false,87);
    }
  };
  const stock=(x,y,v,w,k)=>{
    const space=id===10?.113:id===25||id===0?.565:id===4?.189:.429;
    const n=max(1,floor(w/space));
    for(let j=0;j<n;j++){
      if(j&&rnd()<(id===10?.08:.18))continue;
      item(x+(j+.5-n/2)*space,y,v,.83+.338*rnd(),j+k);
    }
  };
  if(id!==13)stock(x,.91,-.43,w-.28,0);
  const span=W-.92;
  b(0,.03,-3.664,span,.724,.61,walnut,wood,true);
  for(let i=0;i<3;i++){
    const h=.727+.563*i;
    b(0,h,-3.662,span,.061,.673,honey);
    stock(0,h+.062,-3.562,span-.24,i);
  }
  for(const s of sides)b(s*(span*.5-.042),.752,-3.681,.079,1.612,.606,dark,wood,true);
  if(id===13){
    // Espresso machine on the return, saucers and two stools in front.
    b(x-q*.47,.919,-.51,1.028,.452,.339,steel,metal);
    for(let i=0;i<3;i++){
      const u=x+q*.538;
      emit('inCup',u,.91+i*.116,-.381,.185,.167,.185,porcelain,china);
      b(u+.093,.941+i*.116,-.381,.073,.099,.039,porcelain,china);
    }
    b(x-q*.47,1.201,-.346,1.042,.155,.211,ink,metal);
    for(const t of sides){
      const u=x+t*.673;
      cyl(u,.01,.56,.381,.054,ink);
      cyl(u,.019,.56,.087,.552,steel);
      emit('inStool',u,.558,.56,.441,.122,.441,honey,wood,true);
    }
  }
}

function lantern(K,x,y,z,length){
  const {emit,b,cyl}=K;
  b(x,y+length+.074,z*.5,.047,.059,z+.149,dark,metal);
  cyl(x,y+length-.018,z,.032,.118,ink);
  emit('inCask',x,y,z,.302,length,.302,warm,glow,false,231,0,2.85);
  for(const h of [0,.937])cyl(x,y+length*h,z,.278,.046,ink);
  for(let j=1;j<=4;j++)cyl(x,y+j*length*.19,z,.309,.008,honey,brass);
}

function balcony(K,W,h,num,col,index){
  const {emit,b,herb,rnd}=K;
  const count=W>8.5?3:2;
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*W/count,width=1.647+.294*((index+i)%2);
    const bright=(index*3+i+num)%4===1;
    b(x,h+.432,.07,width,1.993,.19,col);
    emit('box',x,h+.532,.178,width-.196,1.803,.064,bright?[.579,.312,.145]:[.033,.06,.064],
      bright?glow:metal,false,322,0,1.34);
    for(const dx of [-1,0,1])b(x+dx*width*.28,h+.507,.229,.041,1.89,.073,col);
    b(x,h+1.711,.229,width,.058,.087,col);
    b(x,h+.384,.182,width+.19,.089,.34,flag,stone);
    b(x,h+2.438,.104,width+.19,.152,.328,flag,stone);
    if((index+i)%3===0)emit('inArch',x,h+2.59,.142,width+.19,.383,.177,flag,stone);
    else if(W/count>2.94){
      for(const q of sides){
        b(x+q*(width*.5+.211),h+.487,.112,.386,1.888,.138,col);
        for(let l=0;l<9;l++)b(x+q*(width*.5+.211),h+.568+.198*l,.193,.329,.077,.053,shade(col,1.29));
      }
    }
  }
  const width=W*(num?.55:.894),x=num?(index%2?1:-1)*W*.124:0;
  b(x,h-.112,.545,width+.097,.214,1.336,flag,stone,true,733);
  b(x,h+.093,1.156,width,.103,.142,dark,metal);
  b(x,h+1.048,1.161,width+.088,.067,.101,col);
  for(const side of sides){
    b(x+side*width*.5,h+.031,.604,.061,1.047,1.104,col);
    b(x+side*width*.5,h+1.041,.592,.079,.072,1.176,col);
  }
  const rails=ceil(width/.188);
  for(let j=0;j<=rails;j++)
    b(x+width*(j/rails-.5),h+.148,1.153,.029,.921,.038,dark,metal);
  const n=num?1:2+(index%2);
  for(let j=0;j<n;j++){
    const cx=x+(j+.5-n/2)*width/n;
    const w=min(2.3,width/n-.297);
    b(cx,h+.728,1.19,w,.297,.396,walnut);
    b(cx,h+.992,1.19,w+.063,.061,.477,honey);
    for(let i=0;i<6;i++){
      const u=cx+w*(i/6-.426);
      herb(u,h+1.029,1.219,.658+rnd()*.536,(i+index)%3?.697+rnd()*.721:0);
    }
  }
  lantern(K,x+(index%2?1:-1)*(width*.5-.229),h+1.38,.89,.512);
}

function shop(K,q,W,index){
  const {emit,b,led,light,herb,rnd}=K;
  const [id,accent,paint,col,count]=shops[index];
  const H=3.496+count*3.104;
  const D=4.16;
  b(0,-1.74,-D/2,W,1.75,D,mortar,stone,true,2400);
  b(0,0,-D/2,W,.026,D,shade(honey,.74),wood,true);
  b(0,.021,-D+.086,W,3.42,.182,paint,stone,true,2200);
  for(const e of sides){
    b(e*(W/2-.108),.014,-D/2,.21,3.44,D,col,wood,true,2200);
    b(e*(W/2-.228),.004,.093,.311,3.345,.453,col,wood,true,580);
    b(e*(W/2-.228),.002,.093,.391,.441,.496,mortar,stone);
    b(e*(W/2-.228),2.743,.093,.438,.283,.557,shade(col,1.41));
    lantern(K,e*(W/2-.267),1.969,.531,.441);
  }
  b(0,3.329,-D/2,W,H-3.329,D,paint,stone,true,2400);
  b(0,3.194,.023,W,.206,.593,col,wood,true,810);
  for(let i=0;i<count;i++)balcony(K,W,3.499+i*3.104,i,col,index);
  b(0,H-.182,-D/2,W+.044,.173,D+.538,shade(col,1.121),wood,true,1930);
  b(0,H-.08,-D/2,W+.079,.097,D+.859,[.207,.079,.043],stone,false,1970);
  if(index%3!==1){
    emit('gable',0,H,-D/2,W,1.069+.51*rnd(),D+.779,[.201,.075,.049],5,true,2210);
    b(-q*W*.291,H-.059,-3.033,.577,1.483,.56,paint,stone,true,963);
    b(-q*W*.291,H+1.381,-3.033,.692,.099,.648,mortar,stone);
  }else{
    b(0,H,-.104,W,.364,.209,paint,stone,true,1575);
    b(0,H+.362,-.104,W+.047,.078,.31,flag,stone);
  }
  // Unequal width display and entry, with the entry opening to the flat
  // half of the landing. Keep the cross aisle clear of large fittings.
  const jamb=-q*W*.06;
  b(jamb,0,.013,.171,3.22,.256,col,wood,true);
  b(jamb,2.729,.109,W*.312,.401,.152,accent);
  b(0,3.036,-.209,W-.367,.24,.213,walnut);
  for(let i=0;i<4;i++)b((i-1.5)*W*.234,3.103,-2.018,.128,.227,4.074,col);
  b(0,3.172,-1.96,W-.147,.051,3.813,paper,stone);
  const cover=W*(index%2?.633:.817),X=q*W*(index%2?.112:.034);
  const drops=ceil(cover/(index%3?.421:.282)),projection=index%2?1.064:1.369;
  for(let j=0;j<drops;j++){
    const tint=(index%2?j%3===1:j%2===0)&&index%4!==2?paper:accent;
    emit('inAwning',X+cover*((j+.5)/drops-.5),2.362,projection*.5,
      cover/drops+.001,.641,projection,tint,linen,false,511);
  }
  b(X,2.51,projection-.012,cover+.062,.036,.052,ink,metal);
  led(X,2.479,projection-.087,cover-.154,.021,.047,1.66);
  const signX=q*.124*W;
  b(signX,1.849,-3.276,1.954,.55,.163,walnut);
  emit('box',signX,1.897,-3.177,1.827,.458,.046,accent,sign,false,176,0,id+32);
  const sideboard=q*(W/2-.834);
  b(sideboard,2.957,.949,.072,.063,1.906,col);
  b(sideboard,2.421,1.609,.121,.519,1.599,col);
  for(const e of sides)
    emit('box',sideboard+e*.069,2.49,1.609,1.421,.356,.035,accent,sign,false,191,e*PI/2,id+32);
  // Array of turned objects on the active shop floor.
  displays(K,id,W,q,accent);
  emit('inPot',-q*(W/2-.536),.011,.426,.548,.553,.548,shade(accent,.8),china,true);
  herb(-q*(W/2-.536),.519,.426,1.659);
  light(0,2.483,-1.196,5.28,lamp,3.465);
  light(-q*.21*W,2.04,.974,4.58,warm,1.718);
}

function strings(K,s,y,index){
  const {emit,b,light}=K;
  const lean=index%2?-.112:.092,width=9.38,dip=.756+index*.121;
  const z=index%2?1.104:.76;
  for(const side of sides)b(side*4.901,y-.025,-s-side*width*.5*sin(lean),.69,.082,.069,ink,metal);
  emit('festoon',0,y-dip,-s,width,dip,.021,ink,metal,false,284,lean);
  for(let j=-6;j<=6;j++){
    const t=j/14,h=y+dip*(4*t*t-1),x=t*width*cos(lean),v=-s-t*width*sin(lean);
    const lamp=j%3===0?.149:.11;
    emit('cyl',x,h-.141*z,v,.053,.154*z,.053,dark,metal,false,203);
    emit('inFruit',x,h-.128*z-lamp,v,lamp*.842,lamp,lamp*.842,warm,glow,false,362,0,4.281);
  }
  light(0,y-dip-.248,-s,6.28,warm,2.526);
}

// The pond is original town geometry. Give its uphill axis a visible end
// and support the exposed downhill edge with concentric stone footings.
function fountain(world,put,L,f,rnd){
  if(!f.walk)return;
  const {x,z}=f.walk;
  const y=world.ground(x,z)+.57;
  const {emit,cyl,light}=tools(frame(x,y,z,f.a),put,L,rnd);
  emit('cyl',0,-1.6,0,12.04,1.28,12.04,mortar,stone,true,1764);
  emit('inHoop',0,-.37,0,12.16,.45,12.16,flag,stone,false,976);
  emit('inHoop',0,.01,0,12.28,.152,12.28,tread,stone,false,896);
  emit('cyl',0,-.013,0,11.38,.047,11.38,[.019,.074,.086],11,false,1200);
  emit('inColumn',0,.02,0,1.67,1.87,1.67,mortar,stone,true,956);
  for(const [h,r] of [[1.41,4.35],[2.77,2.592]]){
    emit('inDish',0,h,0,r,.573,r,flag,stone,true,1245);
    emit('inHoop',0,h+.449,0,r+.046,.061,r+.046,bronze,brass,false,640);
    emit('cyl',0,h+.47,0,r*.882,.039,r*.882,[.021,.096,.098],11,false,951);
    emit('inColumn',0,h+.457,0,.69,1.12,.69,teal,metal,true,976);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      cyl(r*.48*sin(a),h+.423,r*.48*cos(a),.176,.122,bronze,brass);
    }
  }
  emit('inFruit',0,4.281,0,.642,.729,.642,bronze,brass,false,1440);
  for(const side of sides)light(side*1.45,.185,1.69,3.46,[.53,.819,.86],2.25);
}

export function stairMarket(world,S,put,rnd){
  const park=world.P.find(p=>p.use==='park');
  if(!park)return;
  const f=axis(world,S,park);
  if(!f)return;
  prototypes();transplant(world,S,park,f,rnd);
  world.marketStreet=f;
  const L=[],K=tools(f,put,L,rnd);
  const {length,flights,grade}=f;
  fountain(world,put,L,f,rnd);
  const span=length/flights;
  const level=j=>max(...[-9.62,-4.83,0,4.83,9.62].map(u=>grade(u,span*j)))+.041;
  // Continue in the same stone over the remaining slope up to the
  // fountain rim and down to the low pavement, preserving its real grade.
  const A=surfaceArt(f,'marketLink',(x,v)=>grade(x,-v),put);
  for(const [start,end] of [[-f.lower-.27,.03],[length-.074,f.upper]]){
    const n=ceil((end-start)/.474);
    for(let j=0;j<n;j++)for(let k=-3;k<=3;k++){
      const s=start+(j+.5)*(end-start)/n;
      // Back the dressed link with a load-bearing footing. The excavated
      // ground lies well below the park at some triangle boundaries.
      if(k===0)K.b(0,grade(0,s)-.48,-s,5.08,.477,(end-start)/n+.001,mortar,stone,true,600);
      A.rect(k*.724,-s,.718,(end-start)/n-.006,.019,k%3?flag:tread);
    }
  }
  A.finish();
  // On plots with lateral fall, ease the change at the first and final
  // tread over two full-width stones before meeting the lawn path.
  for(const end of [0,length]){
    const dir=end?1:-1,top=level(end?flights:0);
    for(let i=0;i<2;i++){
      const s=end+dir*(i+.5)*.376;
      const h=top+(grade(0,s)+.036-top)*i*.5;
      K.b(0,h-.282,-s,5.089,.282,.377,tread,stone,true,490);
    }
  }
  if(f.lower>1.94)for(const q of sides){
    const d=min(2.371,f.lower-.568);
    planter(K,q,-d*.5-.051,d,level(0)-.21,level(0)-.416,false,q>0?1:0);
  }
  const landings=f.landings=[];
  for(let j=0;j<flights;j++){
    const low=level(j),top=level(j+1),s=j*span;
    const n=max(2,round((top-low)/.157)),rise=(top-low)/n;
    const run=min(.504,(span-3.49)/n);
    const d=span-run*n,t=s+run*n;
    for(let i=0;i<n;i++)stair(K,s+i*run,low+(i+1)*rise,run,rise,i,j);
    K.b(0,top-1.54,-t-d/2,10.399,1.54,d+.001,mortar,stone,true,1802);
    // Staggered joints and edge strips separate the shop thresholds from
    // the central run without a curb that could catch a small wheel.
    const rows=ceil(d/.591);
    for(let i=0;i<rows;i++){
      const count=i%2?9:10;
      for(let k=0;k<count;k++){
        K.b(((k+.5)/count-.5)*10.395,top-.019,-t-(i+.5)*d/rows,
          10.395/count-.009,.024,d/rows-.008,shade(flag,.83+.264*rnd()),stone);
      }
    }
    for(const q of sides){
      const id=j*2+(q>0?1:0);
      K.b(q*4.161,top-1.51,-s-n*run/2,2.092,1.511,n*run,mortar,stone,true,717);
      K.b(q*4.161,top-.05,-s-n*run/2,2.092,.057,n*run,flag,stone);
      const shelf=min(n*run+.407+(id%2?.266:0),span*.54);
      const cut=shelf*(id%2?.417:.512);
      planter(K,q,s+cut*.5,cut-.008,(top+low)*.5,low,id%2===0,j);
      planter(K,q,s+(shelf+cut)*.5,shelf-cut-.008,top,(top+low)*.5,id%2===1,j);
      const [x,z]=f.at(5.18*q,-s-span/2);
      const shopFrame=frame(x,top,z,f.a-q*PI*.5);
      shop(tools(shopFrame,put,L,rnd),q,span-.104,id);
    }
    landings.push({s:s+span*.705,y:top,steps:n,run,rise});
    strings(K,t+d*.591,top+5.35+j%2*.711,j);
  }
  const lights=new Float32Array(world.lights.length+L.length);
  lights.set(world.lights);lights.set(L,world.lights.length);world.lights=lights;
  function bookmark(key,title,u,s,y,turn,pitch,fov,mood){
    const [x,z]=f.at(u,-s);
    world.shotsExtra[key]={x,y:y+1.58,z,dist:0,yaw:f.a*180/PI+turn,pitch,fov,mood};
    world.places.unshift([title,x,z,key]);
  }
  const a=landings[0],b=landings[flights-2];
  bookmark('marketsteps','Garden steps',.041,-1.57,grade(0,-1.57),0,-8,68,'dawn');
  bookmark('arcade','Garden market',-1.538,a.s,a.y,-27,-6,73,'night');
  bookmark('terrace','Fountain terrace',.971,b.s,b.y,6,-6,65,'day');
  // Release the temporary terrain index after the survey and construction.
  delete f.grade;
}
