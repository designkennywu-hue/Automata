// Hangang late autumn. Wind-bent silver grass drifts and thinning crowns
// on the edge of the wide river walk, based on these Seoul photographs.
// https://www.seouland.com/arti/culture/culture_general/4208.html
// https://www.greenpostkorea.co.kr/news/articleView.html?idxno=110448
// https://go.seoul.co.kr/news/newsView.php?id=20101029012014
// The five staggered public seats and planting scheme are original.
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {wood,metal,stone,glow,shade} from './room-kit.js';
const {PI,sin,cos}=Math,tau=2*PI,grade=.045,
  basalt=[.122,.136,.133],pale=[.332,.341,.305],soil=[.061,.039,.021],
  ash=[.438,.237,.098],bark=[.118,.069,.042],iron=[.056,.087,.085],
  straw=[.617,.394,.141],moss=[.191,.213,.072],silk=[.794,.612,.328];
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
  lay('inHangangGrove'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('inHangangGrove'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,m===glow?1.37:.698,range);
}
// Seed the silhouettes locally. A different route or order of furnishings
// elsewhere in the district must not change the shape of the riverfront.
function source(key){
  return ()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
}
const step=(p,a,r,h)=>[p[0]+r*sin(a),p[1]+h,p[2]+r*cos(a)];
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
const wide=(p,a,r)=>step(p,a+PI/2,r,0);
function twice(F,p,n){
  quad(F,p,n);quad(F,p,n.map(v=>-v));
}
function tree(id){
  // Three sets of lateral scaffolds reach out from a crooked central leader.
  const rnd=source(407+id*2459),trunk=[],twigs=[],lit=[],dull=[];
  let p=[0,0,0],leader=[p];
  for(let j=0;j<7;j++){
    p=step(p,j*1.93+id,.043+rnd()*.087,j<2?.81:.616+rnd()*.16);
    leader.push(p);
  }
  tube(trunk,leader,t=>.012+.156*(1-t)**1.46,9);
  for(let i=0;i<7;i++){
    const a=i*2.396;
    tube(trunk,[mix(leader[0],leader[1],.467),step(leader[0],a,.154,.086),
      step(leader[0],a,.376,.006)],t=>.076-.061*t,5);
  }
  function spray(o,a,scale,F){
    // Small kites gathered into compound sprays, each pivot on its twig.
    const tail=step(o,a,.295*scale,.167*scale);
    for(let j=0;j<9;j++){
      const d=a+(j%2?1:-1)*(.43+rnd())*(1-j*.044);
      const P=mix(o,tail,j/9),w=scale*(.084+.047*rnd());
      const B=step(P,d,w*1.49,w*(rnd()-.46)),T=step(B,d,w*1.48,w*(rnd()-.69));
      const L=wide(B,d,w*.72),R=wide(B,d,-w*.72);
      L[1]+=w*.49;R[1]-=w*.28;
      twice(F,[P,L,T,R],[.23,1,.39]);
    }
  }
  for(let i=0;i<10;i++){
    const a=i*2.399+rnd()*.481,s=1.07-i*.057,A=leader[2+Math.floor(i/2)];
    const B=step(A,a,.529*s,.436+.41*rnd());
    const C=step(B,a-.176,.578*s,.342+rnd()*.477);
    const D=step(C,a+.315,.407*s,.264+rnd()*.437);
    tube(trunk,[A,B,C,D],t=>(.066-.055*t)*s,6);
    for(let j=0;j<4;j++){
      const d=a+(j%2?1:-1)*(.49+.771*rnd());
      const J=j<2?B:C,H=step(J,d,.389*s,.191+.249*rnd()),T=step(H,d+.274,.284*s,.224+rnd()*.274);
      tube(twigs,[J,H,T],t=>(.025-.021*t)*s,4);
      for(const side of [-1,1]){
        const e=d+side*(.54+.383*rnd()),tip=step(T,e,.227,.103+.266*rnd());
        tube(twigs,[T,tip],t=>.008-.006*t,3);
        if(rnd()>.167)spray(tip,e,.696+.534*rnd(),side===1?dull:lit);
      }
      if(rnd()>.296)spray(H,d-.17,.88,dull);
    }
    spray(D,a,1.08,lit);
  }
  part('Wood'+id,trunk);part('Fine'+id,twigs);
  part('Sun'+id,lit);part('Russet'+id,dull);
}
function tuft(){
  const rnd=source(73962),fan=[],seed=[],floor=[];
  for(let j=0;j<26;j++){
    const a=j*2.396,r=.123*rnd(),h=.291+.494*rnd(),u=.051+.362*rnd();
    const A=step([0,0,0],a,r,.0),B=step(A,a,u*.39,h*.768),D=step(B,a,u*.65,h*.232-.48*u);
    D[0]+=.091;B[0]+=.016;
    const P=wide(A,a,.017),Q=wide(A,a,-.017),R=wide(B,a,-.012),S=wide(B,a,.012);
    const N=[sin(a),.21,cos(a)];
    twice(fan,[P,Q,R,S],N);twice(fan,[S,R,D,D],N);
  }
  for(let j=0;j<5;j++){
    const a=j*2.398,A=step([0,0,0],a,.085,0),B=step(A,a,.149,.674+rnd()*.291);
    B[0]+=.076;
    tube(fan,[A,B],.005,3);
    const C=step(B,a,.068,.114),D=step(C,a,.036,.159);
    C[0]+=.047;D[0]+=.135;
    for(const q of [0,PI/2]){
      twice(seed,[B,wide(C,q,-.028),D,wide(C,q,.028)],[sin(q),1,cos(q)]);
    }
  }
  // Damp fallen foliage among the roots. Restrict this near pass to soil.
  for(let i=0;i<54;i++){
    const a=2.398*i,o=step([0,0,0],a,Math.sqrt(rnd())*1.58,.004+.003*rnd()),w=.043+.037*rnd();
    quad(floor,[step(o,a,w,.009),wide(o,a,w*.53),step(o,a,-w,.005),wide(o,a,-w*.53)],[0,1,0]);
  }
  part('Grass',fan);part('Plume',seed);part('Scatter',floor);
}
function seating(){
  // An arc of radial timber staves on two tubular supports. Each stone
  // segment has a joint and a slight overhang above the inset dark plinth.
  const curb=[],seat=[],pipe=[],rim=[],edge=[],seatArc=1.973;
  const p=(r,h,t)=>[r*sin(t),h,r*cos(t)];
  function wedge(F,r,R,y,h,a,b){
    const A=[p(r,y,a),p(R,y,a),p(R,y,b),p(r,y,b)],B=A.map(v=>[v[0],v[1]+h,v[2]]);
    quad(F,A,[0,-1,0]);quad(F,B,[0,1,0]);
    const t=(a+b)*.5;
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(F,[A[j],A[k],B[k],B[j]],[[-cos(a),0,sin(a)],[sin(t),0,cos(t)],[cos(b),0,-sin(b)],[-sin(t),0,-cos(t)]][j]);
    }
  }
  for(let j=0;j<36;j++){
    const a=tau*j/36,b=tau*(j+1)/36;
    wedge(curb,1.771,2.062,.057,.294,a+.0017,b-.0017);
    wedge(rim,1.753,2.097,.351,.055,a+.0012,b-.0012);
  }
  for(let j=0;j<44;j++){
    const a=seatArc*(j/44-.5);
    wedge(seat,1.919,2.461,.406,.056,a+.002,a+seatArc/44-.002);
  }
  const ring=(r,y)=>Array.from({length:26},(_,j)=>p(r,y,(j/25-.5)*seatArc));
  tube(pipe,ring(2.361,.385),.022,6);
  tube(edge,ring(2.308,.37),.008,4);
  for(let j=-3;j<=3;j++){
    const a=j*.308;
    tube(pipe,[p(2.023,.146,a),p(2.367,.361,a)],.027,5);
    tube(pipe,[p(2.063,.382,a),p(2.414,.382,a)],.022,5);
    if(j%3===0)tube(pipe,[p(1.99,.441,a),p(1.991,.631,a),p(2.022,.677,a),p(2.294,.675,a),p(2.352,.635,a),p(2.362,.439,a)],.021,8);
  }
  part('Curb',curb);part('Cap',rim);part('Seat',seat);part('Frame',pipe);part('Line',edge);
}
export function riverGrove(K,f){
  if(!MESH.inHangangGroveCurb){tree(0);tree(1);tuft();seating()}
  const rnd=source(4908);
  // Asymmetric groups of late ochre, copper and muted olive, with clear
  // openings between beds to reach either edge of the promenade.
  const groves=[
    [7.84,-27.86,1.01,-1.19,[.585,.269,.037]],
    [-8.16,-30.76,.894,1.779,[.362,.119,.044]],
    [7.86,-37.63,.812,-1.979,[.267,.238,.063]],
    [-7.93,-42.36,1.067,1.304,[.591,.303,.031]],
    [8.06,-45.48,.93,-.885,[.342,.122,.029]]
  ];
  groves.forEach(([x,v,s,a,c],i)=>{
    K.cyl(x,grade,v,3.871,.057,basalt,stone);
    K.cyl(x,grade+.057,v,3.613,.234,soil,stone);
    for(const [id,l,m] of [['Curb',basalt,stone],['Cap',pale,stone],['Seat',ash,wood],['Frame',iron,metal],['Line',[1,.54,.221],glow]])
      put(K,id,x,grade,v,l,m,a,1,148);
    const t=i%2,turn=(i%4)*PI/2,ground=grade+.291;
    for(const [id,l,m,d] of [['Wood',bark,wood,236],['Fine',shade(bark,.77),wood,148],
      ['Sun',c,15,236],['Russet',shade(c,.58),15,236]])
      put(K,id+t,x,ground,v,l,m,turn,s,d);
    put(K,'Scatter',x,ground,v,shade(c,.72),15,a,1,62);
    for(let j=0;j<18;j++){
      const k=j*2.398,dist=.377+1.049*Math.sqrt((j+.5)/18);
      const u=x+dist*sin(k),z=v+dist*cos(k);
      const height=(.552+.489*rnd())*(.928-.257*cos(k-a));
      const angle=rnd()*tau;
      put(K,'Grass',u,ground,z,shade(j%5?straw:moss,.46+.452*rnd()),15,angle,height,148);
      if(j%5)put(K,'Plume',u,ground,z,shade(silk,.76+.24*rnd()),15,angle,height,148);
    }
  });
  f.mark?.('river seat',5.79,-27.048,.507);
}

// The beds step down the existing embankment on both sides of the
// ascent. Position the toes at the actual linear cut of the avenue.
export function bankBeds(K){
  const rnd=source(7519),{b,emit}=K;
  for(const [x,w] of [[10.18,12.97],[-39.52,9.287]]){
    for(let i=0;i<5;i++){
      const v=17.85+i*4.68,y=.355+i*1.449;
      const X=x+.48*sin(i*2.47),width=w-1.55*rnd();
      b(X,y-.92,v,width,.99,.276,basalt,stone);
      b(X,y+.07,v,width+.09,.087,.329,pale,stone);
      b(X,y-.323,v+.56,width-.159,.408,.86,soil,stone);
      for(let j=0;j<10;j++){
        const u=X+width*((j+.52)/10-.5),z=v+.269+rnd()*.27;
        const a=rnd()*tau,h=.649+.497*rnd();
        put(K,'Grass',u,y+.08,z,shade(i%2?straw:moss,.608+.335*rnd()),15,a,h,92);
        if((i+j)%3===2)put(K,'Plume',u,y+.08,z,silk,15,a,h,84);
      }
    }
  }
}
