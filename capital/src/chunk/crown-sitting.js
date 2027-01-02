// A London flat with the user's blue upholstery and playful hand-tufted rug.
// Curved seating and timber tea table, Studio Ashby in Hampstead
// https://www.homesandgardens.com/house-design/colorful-home-designed-by-studio-ashby
// Framed collection and blue joinery, Lonika Chande in Chelsea
// https://www.houseandgarden.co.uk/gallery/lonika-chande-chelsea-terrace-house
// Chrome arc, low furniture and patterned rug in an Ifield Road flat
// https://www.jamesedition.com/real_estate/london-united-kingdom/ifield-road-chelsea-sw10-15595021
// Original upholstery, tapestry and riverside linocut. Measurements estimated.
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin,box} from './under-base.js';
import {wood,stone,linen,brass,metal,china,glow,bronze,ink,walnut,paper,shade} from './room-kit.js';

const {PI,sin,cos,abs,sign,pow}=Math,A=PI/2,tau=2*PI,
  blue=[.072,.266,.414],inkBlue=[.026,.079,.157],sea=[.187,.447,.499],
  pink=[.74,.334,.287],berry=[.395,.036,.048],persimmon=[.753,.135,.049],
  cream=[.872,.807,.682],butter=[.936,.573,.104],moss=[.077,.237,.136],
  oak=[.479,.253,.111],pewter=[.34,.399,.424],jade=[.043,.202,.176],
  plum=[.234,.053,.118],sage=[.317,.429,.241],flax=[.651,.529,.362];
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
const sq=(a,p=.61)=>sign(a)*pow(abs(a),p);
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
  lay('ccSitting'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('ccSitting'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,m===glow?1.58:.681,range);
}
// Rounded, sweeping back and arms, including the return at each arm end.
// Moving the section around the seat avoids joining an upright box at a corner.
function shell(name,w,d,h,arm){
  const F=[],welt=[],path=[];
  const node=(x,z,t,H,r=1)=>path.push({x,z,t,H,r});
  function half(s){
    const P=[],b=d-.134,T=.276;
    for(let i=0;i<6;i++){
      const q=i/5;
      P.push([w,b*q-T,-A,h-(h-arm)*q,.98]);
    }
    for(let j=1;j<=5;j++){
      const a=j*PI/12;
      P.push([w-.092+.092*cos(a),b-T+.111*sin(a),-A,arm,.027+.953*cos(a)]);
    }
    for(let j=1;j<=6;j++){
      const t=j*PI/12;
      P.unshift([w-.24+.24*cos(t),-T-.151*sin(t),-A+t,h,1]);
    }
    if(s<0)P.reverse();
    for(const [x,z,t,H,r] of P)node(x*s,z,t*s,H,r);
  }
  half(-1);
  for(let j=-3;j<=3;j++)node(j*(w-.24)/4,-.427-.025*(1-j*j/9),.024*j,h+.012,1);
  half(1);
  // Cross sections lie in the normal plane of the sweep.
  const at=({x,z,t,H,r},a)=>{
    const q=.112*r*sq(cos(a),.493),y=.154+(H-.154)*(.5+.5*sq(sin(a),.492));
    return [x+q*sin(t),y,z+q*cos(t)];
  };
  const G=path.map(p=>seq(24,t=>at(p,t*tau)));
  skin(F,G,path.map(({x,z,H})=>[x,(H+.154)/2,z]));
  for(const j of [0,G.length-1]){
    const P=G[j];
    for(let k=2;k<24;k++)quad(F,[P[0],P[k-1],P[k],P[k]],[0,0,1]);
  }
  tube(welt,path.map(p=>at(p,1.023)),.0042,6);
  part(name,F);part(name+'Cord',welt);
}
function cushion(){
  const C=[],cord=[];
  // A squashed cotton superellipsoid, with a pinched middle and a crease on
  // the bottom edge. The top leans against the upholstered back.
  const at=(t,a)=>{
    const u=t*PI-PI/2,r=sq(cos(u),.442),w=.23*sq(sin(u),.552),x=r*.213*sq(cos(a),.473),
      z=.086*r*sq(sin(a),.716)*(1-.179*cos(17*x)*cos(10*w));
    return [x+.094*w,.227+w+.023*x-.016*cos(x*19)*Math.max(0,w/.23),z-.285*w];
  };
  const rows=seq(19,t=>t*19/18);
  skin(C,rows.map(t=>seq(28,v=>at(t,v*tau))),rows.map(t=>{
    const w=.23*sq(sin(t*PI-PI/2),.552);
    return [.094*w,.227+w,-.285*w];
  }));
  const border=[...rows.map(t=>at(t,PI)),...rows.slice(1,-1).reverse().map(t=>at(t,0))];
  tube(cord,[...border,border[0]],.004,5,true);
  part('Pillow',C);part('Welt',cord);
}
function throwCloth(){
  // Checked blanket, folded over the front roll with soft gravitational
  // folds. Adjacent coloured quads share edges rather than stacked decals.
  const base=[],stripe=[],edge=[],ends=[];
  const path=[[-.114,.466],[.101,.467],[.259,.466],[.371,.465],[.436,.46],[.481,.444],[.513,.401],
    [.519,.366],[.523,.332],[.525,.293],[.53,.252],[.532,.217],[.534,.185],[.536,.17],[.538,.131],[.539,.107]];
  const pt=(i,j)=>{
    const t=i/18,k=j/(path.length-1),[z,y]=path[j],w=sin(20*t+1.31*k)*.007+cos(33*t)*.005;
    return [(t-.5)*(.431+.027*k)+.027*sin(5*k),y+w+.003*sin(14*t),z+k*w];
  };
  for(let i=0;i<18;i++)for(let j=0;j<path.length-1;j++){
    const F=i===2||i===14||j===12?edge:i%5===0||j%5===0?stripe:base;
    const P=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
    quad(F,P,[0,1,1]);quad(F,P,[0,-1,-1]);
  }
  for(let i=0;i<=18;i++){
    const p=pt(i,15);
    tube(ends,[p,[p[0]+.007*sin(2*i),p[1]-.046,p[2]-.004]],.0028,5);
  }
  part('Throw',base);part('Lines',stripe);part('Band',edge);part('Tassels',ends);
}
function textiles(){
  const bands=[[],[],[],[],[]],fringe=[];
  // Hand-tufted abstract garden. Independent coloured shapes use a different
  // pile height for each swatch. Broad edges remain inside the bound border.
  for(const [x,z,w,d,r,k] of [
    [-1.016,-.449,.343,.576,.83,0],[-1.173,.424,.221,.436,.29,3],
    [-.624,.647,.408,.261,.743,2],[-.54,.426,.28,.591,.37,4],
    [-.343,-.663,.581,.284,-.233,1],[.382,-.69,.236,.572,.928,3],
    [.103,.361,.393,.424,1.3,1],[.617,.609,.332,.286,.424,0],
    [.824,-.424,.216,.623,-.683,4],[1.123,.289,.286,.644,-.01,2],
    [.876,.172,.261,.197,-.49,1],[.369,.793,.206,.218,-.39,4],
    [-.958,.742,.201,.201,0,1],[-.555,-.409,.324,.324,0,3],
    [-.133,.761,.233,.142,0,0],[1.231,-.724,.192,.172,0,0]
  ]){
    const h=.012+.0016*k;
    const p=a=>{
      const u=cos(a)*w*(1+.162*sin(3*a+.4)),v=sin(a)*d*(1+.118*cos(4*a+k));
      return [x+cos(r)*u+sin(r)*v,h,z+cos(r)*v-sin(r)*u];
    };
    for(let i=0;i<30;i++){
      const t=p(i*tau/30),q=p((i+1)*tau/30);
      quad(bands[k],[[x,h,z],t,q,q],[0,1,0]);
      quad(bands[k],[t,q,[q[0],.01,q[2]],[t[0],.01,t[2]]],[t[0]-x,0,t[2]-z]);
    }
  }
  for(let i=0;i<5;i++)part('Pile'+i,bands[i]);
  for(const s of [-1,1])for(let j=0;j<84;j++){
    const z=-1.025+.0247*j;
    box(fringe,s<0?-1.632:1.573,.001,z,s<0?-1.573:1.632,.006,z+.009);
  }
  part('Fringe',fringe);
}
function joinery(){
  // Bias-cut thin edge and a gently asymmetric timber top on three drums.
  const top=[],leaf=[],lamp=[],loop=[];
  const rim=(i,r,y)=>{
    const t=tau*i/54,R=r*(1+.099*sin(3*t)+.034*cos(2*t));
    return [R*cos(t)*.482,y,R*sin(t)*.645];
  };
  const profile=[[.92,0],[.992,.023],[1,.052],[.982,.066]];
  for(let i=0;i<54;i++){
    for(let j=0;j<3;j++){
      const p=k=>rim(k,...profile[j]),q=k=>rim(k,...profile[j+1]),[u,,v]=p(i);
      quad(top,[p(i),p(i+1),q(i+1),q(i)],[u,j-1,v]);
    }
    for(const j of [0,3]){
      const t=rim(i,...profile[j]),q=rim(i+1,...profile[j]);
      quad(top,[[0,t[1],0],t,q,q],[0,j-1,0]);
    }
  }
  for(let i=0;i<16;i++){
    const pts=(j,s)=>{
      const u=j/16;
      return [(.02+.197*u)*s,.019+.026*sin(u*PI)-.014*u,.147];
    };
    for(const s of [-1,1]){
      const a=pts(i,s),b=pts(i+1,s);
      quad(leaf,[a,b,[b[0],b[1],-.147],[a[0],a[1],-.147]],[0,1,0]);
    }
  }
  // Printed chapter, page furniture and a small illustration follow the
  // page bow in a second skin. Leave space for the fabric bookmark.
  const type=[],image=[];
  const plate=(F,s,a,d,z,h)=>{
    const at=(u,v)=>[s*(.02+.197*u),.0204+.026*sin(u*PI)-.014*u,v];
    for(let i=0;i<16;i++){
      const m=Math.max(i/16,a),M=Math.min((i+1)/16,d);
      if(M>m)quad(F,[at(m,z),at(M,z),at(M,z+h),at(m,z+h)],[0,1,0]);
    }
  };
  for(const side of [-1,1]){
    plate(type,side,.12,.874,-.12,.007);
    const n=side===1?8:14;
    for(let i=0;i<n;i++){
      const v=.094-i*.014;
      plate(type,side,.11,.504,v,.0032);
      plate(type,side,.547,.835+.041*cos(i*2.38),v,.0032);
    }
    plate(type,side,.726,.824,.119,.0041);
  }
  plate(image,1,.134,.862,-.092,.06);
  const rows=[...[0,.146,.672,1.361,1.69].map(y=>[0,y,0]),
    ...seq(25,t=>t*25/24).slice(1).map(t=>[.243*(1-cos(t*PI)),1.69+.279*sin(t*PI),-.226*(1-cos(t*PI))])];
  tube(lamp,rows,.014,9);
  tube(loop,seq(20,t=>[.021+.048*sin(t*tau),.068+.033*cos(t*tau),0]).concat([[.021,.101,0]]),.007,7,true);
  part('Table',top);part('Pages',leaf);part('Text',type);part('Figure',image);part('Neck',lamp);part('Tea',loop);
}
function drawing(){
  // Cut-paper Thames scene. Layered silhouettes, piers and four very
  // different boats, each with a reflection below the water line.
  const city=[],spans=[],cloud=[],marks=[],hulls=[],sails=[];
  const rect=(F,u,y,w,h)=>box(F,u,y,0,u+w,y+h,.002);
  const tri=(F,a,b,c)=>{
    const p=[a,b,c].map(([u,h])=>[u,h,0]);
    quad(F,[...p,p[2]],[0,0,1]);
  };
  for(let i=0;i<26;i++){
    const x=i*.052-.653,h=.033+.094*abs(cos(3.82*i));
    rect(city,x,0,.047,h);
    if(i%3)tri(city,[x,h],[x+.023,h+.044],[x+.047,h]);
    for(let j=0;j<2;j++)rect(marks,x+.009+.019*j,.021,.01,.013);
  }
  rect(city,.329,.107,.044,.112);
  tri(city,[.323,.218],[.351,.337],[.378,.218]);
  for(let i=-2;i<=2;i++){
    const x=i*.263;
    for(let k=0;k<12;k++){
      const p=j=>[x+.122*cos(PI*j/12),.095*sin(PI*j/12),0];
      const a=p(k),b=p(k+1);
      quad(spans,[a,b,[b[0],.119,0],[a[0],.119,0]],[0,0,1]);
    }
    rect(spans,x+.122,-.043,.019,.162);
  }
  rect(spans,-.652,.119,1.313,.011);
  for(const [x,y,s] of [[-.538,.328,.27],[-.121,.399,.17],[.271,.303,.112]]){
    rect(cloud,x,y,s,.012);rect(cloud,x+s*.27,y+.014,s*.468,.009);
  }
  for(const [x,y,s] of [[-.397,.086,.048],[-.223,0,.111],[.321,.059,.074],[.064,.108,.035]]){
    quad(hulls,[[x-s,y,0],[x+s,y,0],[x+s*.69,y-.29*s,0],[x-.66*s,y-.29*s,0]],[0,0,1]);
    tri(sails,[x-.061*s,y+.087*s],[x-.061*s,y+1.461*s],[x-.837*s,y+.087*s]);
    tri(sails,[x+.044*s,y+.078*s],[x+.044*s,y+1.058*s],[x+.644*s,y+.078*s]);
    for(let j=0;j<3;j++)rect(hulls,x-.36*s+.013*cos(j),y-.048-.011*j,s*.85,.006);
  }
  for(const [key,F] of Object.entries({city,spans,cloud,marks,hulls,sails}))part(key,F);
}
function sofa(K,f){
  const {emit,cyl}=K;
  for(const [x,z,a,c,t,k] of [[-5.022,-3.32,A,blue,'Settee',1],[-1.849,-3.866,-1.148,persimmon,'Tub',.89]]){
    const long=t==='Settee',w=long?2.019:.894;
    const base=long?0:.012;
    put(K,t,x,base,z,c,linen,a,k,148);
    put(K,t+'Cord',x,base,z,shade(c,1.39),linen,a,k);
    emit('inSeat',x,base+.098*k,z,w*k,.203*k,.887*k,shade(c,.732),linen,a);
    for(const u of [-1,1])for(const v of [-1,1]){
      const U=u*(w/2-.15)*k,V=v*.327*k;
      const dx=x+U*cos(a)+V*sin(a),dz=z+V*cos(a)-U*sin(a);
      cyl(dx,0,dz,.077,.128,walnut,wood);
      cyl(dx,.013,dz,.081,.022,bronze,brass);
    }
    for(const u of (long?[-.417,.417]:[0])){
      emit('inSeat',x+u*cos(a)+.102*sin(a),base+.281*k,z-u*sin(a)+.102*cos(a),long?.829:.532,.177*k,.794*k,c,linen,a);
    }
  }
  // Individual hand-piped cushions with different fills, creases and turn.
  for(const [x,z,a,c,p,s] of [[-5.208,-3.872,1.294,butter,berry,1.026],
    [-5.23,-2.771,1.92,berry,cream,1.033],[-5.087,-2.975,1.903,pink,plum,.794],
    [-1.633,-3.919,-1.283,inkBlue,sea,.879]]){
    const y=x<-4?.431:.393;
    put(K,'Pillow',x,y,z,c,linen,a,s);
    put(K,'Welt',x,y,z,p,linen,a,s);
  }
  for(const [m,c] of [['Throw',cream],['Lines',berry],['Band',blue],['Tassels',flax]])
    put(K,m,-5.022,0,-3.875,c,linen,A);
  f.mark?.('reading settee',-4.86,-3.28,.458);
}
function coffee(K,f){
  const {emit,b,cyl}=K;
  const x=-3.368,z=-3.392,y=.411;
  for(let j=0;j<3;j++){
    const a=j*tau/3+.43;
    cyl(x+.282*sin(a),.009,z+.356*cos(a),.201,.336,oak,wood);
  }
  put(K,'Table',x,.345,z,[.694,.39,.106],wood,.19,1,148);
  // Open volume, cloth binding, curved pages and a red ribbon.
  b(x-.038,y,z+.241,.469,.014,.326,berry,linen);
  for(const s of [-1,1])b(x-.038+s*.113,y+.014,z+.241,.201,.013,.295,paper,linen);
  put(K,'Pages',x-.038,y+.014,z+.241,cream,linen);
  put(K,'Text',x-.038,y+.014,z+.241,inkBlue,linen);
  put(K,'Figure',x-.038,y+.014,z+.241,sea,linen);
  b(x-.038,y+.032,z+.346,.015,.005,.144,berry,linen);
  for(const p of [-1,1]){
    const u=x+p*.27;
    emit('inDish',u,y,z-.083,.154,.023,.154,p<0?pink:cream,china);
    emit('inCup',u,y+.006,z-.083,.098,.115,.098,inkBlue,china);
    cyl(u,y+.098,z-.083,.086,.004,walnut,china);
    put(K,'Tea',u,y+.006,z-.083,inkBlue,china,p<0?A:-A);
  }
  const v=z-.314;
  emit('inJar',x,y,v,.165,.206,.165,plum,china);
  for(let i=0;i<8;i++){
    const a=i*2.397,u=x+.137*sin(a),d=v+.132*cos(a),h=.447+.067*sin(i*2.116);
    for(let j=0;j<6;j++){
      const t=tau*j/6;
      emit('inBlade',u+.027*sin(t),y+h-.007,d+.027*cos(t),.038,.027,.061,i%2?butter:persimmon,linen,t);
    }
    emit('inFruit',u,y+h-.007,d,.043,.033,.043,i%3?berry:oak,linen);
    emit('inBlade',x+.091*sin(a),y+.328,v+.089*cos(a),.065,.068,.142,moss,linen,a);
  }
  put(K,'Sprig',x,y,v,jade,linen);
  f.mark?.('tea and reading table',x,z,y);
}
function makeBouquet(){
  const F=[];
  for(let i=0;i<8;i++){
    const a=i*2.397;
    tube(F,[[0,.182,0],[.027*sin(a),.29,.027*cos(a)],[.137*sin(a),.447+.067*sin(i*2.116),.132*cos(a)]],.003,4);
  }
  part('Sprig',F);
}
function wallPrint(K){
  const {b,emit}=K;
  const z=-3.456;
  b(-5.61,1.07,z,.039,1.24,1.746,walnut);
  b(-5.587,1.099,z,.016,1.185,1.689,cream,linen);
  b(-5.574,1.231,z,.012,.921,1.427,pink,linen);
  emit('disc',-5.562,1.675,z+.249,.386,.386,.016,butter,linen,A);
  b(-5.551,1.231,z,.011,.341,1.424,blue,linen);
  for(const [key,x,y,c] of [['city',-5.541,1.572,plum],['cloud',-5.539,1.631,cream],['marks',-5.536,1.572,butter],
    ['spans',-5.532,1.514,inkBlue],['hulls',-5.523,1.339,persimmon],['sails',-5.521,1.339,cream]])
    put(K,key,x,y,z,c,linen,A);
  for(const s of [-1,1]){
    b(-5.571,1.074,z+s*.861,.044,1.231,.026,bronze,brass);
    b(-5.571,1.681+s*.604,z,.044,.022,1.693,bronze,brass);
  }
}
function readingLamp(K){
  const {emit,cyl}=K,x=-4.241,z=-2.227;
  cyl(x,0,z,.331,.061,paper,stone);
  cyl(x,.061,z,.123,.032,bronze,brass);
  put(K,'Neck',x,.064,z,bronze,brass,A);
  const u=x-.452,v=z-.486;
  cyl(u,1.69,v,.073,.086,bronze,brass);
  emit('inShade',u,1.478,v,.389,.231,.389,plum,metal);
  emit('inHoop',u,1.473,v,.389,.019,.389,butter,brass);
  emit('inStool',u,1.452,v,.307,.059,.307,[1,.758,.438],glow,0,2.347,148);
  K.point(u,1.441,v,2.24,[1,.704,.481],1.09);
}
function library(K,f){
  const {b,cyl,emit}=K,z=-3.24;
  b(-.109,0,z,.186,.104,2.181,inkBlue);
  b(-.028,.12,z,.028,.987,2.284,berry);
  for(let j=0;j<4;j++)b(-.146,.104,z+(j-1.5)*.742,.265,1.022,.034,blue);
  for(const y of [.091,.419,.753])b(-.15,y,z,.276,.029,2.268,blue);
  b(-.139,1.125,z,.306,.043,2.348,oak);
  const bindings=[jade,berry,flax,inkBlue,ink,cream,butter,plum,blue,pink];
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    const v=z+.742*i,y=[.12,.448,.782][j];
    if(i===1&&j===1||i===0&&j===2){
      for(let k=0;k<4;k++){
        const u=v+.096+.023*sin(k);
        b(-.158,y+k*.043,u,.206,.043,.276,bindings[1+2*k],linen);
        b(-.264,y+k*.043+.008,u,.008,.026,.239,paper,linen);
      }
      emit('inJar',-.153,y,v-.214,.171,.273,.171,j===1?cream:sea,china);
      continue;
    }
    let u=v-.322;
    for(let k=0;k<11;k++){
      const w=.034+.019*K.roll(),h=.217+.061*K.roll(),d=.158+.058*K.roll();
      if(u+w>v+.241)break;
      const c=bindings[Math.floor(K.roll()*bindings.length)];
      b(-.058-d/2,y,u+w/2,d,h,w,c,linen);
      b(-.061-d,y+.79*h,u+w/2,.008,.021,.765*w,c===cream?plum:cream,linen);
      if(k%3===0)b(-.061-d,y+.022,u+w/2,.008,.009,.814*w,bronze,brass);
      u+=w+.004;
    }
    b(-.155,y,u+.053,.194,.015,.103,pewter,metal);
    b(-.161,y+.015,u+.005,.191,.142,.014,pewter,metal);
  }
  // On the sideboard, a turntable, two glazed pots and framed miniatures.
  b(-.153,1.168,z,.264,.064,.389,walnut,wood);
  cyl(-.145,1.232,z+.033,.242,.012,ink);
  cyl(-.145,1.244,z+.033,.071,.004,persimmon,linen);
  cyl(-.087,1.232,z-.131,.042,.053,bronze,brass);
  b(-.15,1.278,z-.096,.141,.01,.014,pewter,metal,.524);
  b(-.214,1.245,z-.059,.037,.038,.022,ink,metal,.524);
  for(const [u,h,c] of [[z-.617,.312,persimmon],[z-.834,.204,pink]])
    emit('inJar',-.127,1.168,u,.174,h,.174,c,china);
  emit('inPot',-.151,1.168,z+.84,.176,.176,.176,sea,china);
  for(let i=0;i<9;i++){
    const a=2.399*i;
    emit('inBlade',-.151+.061*sin(a),1.315,z+.84+.072*cos(a),
      .069,.126+.133*cos(a)**2,.165,moss,linen,a);
  }
  for(const [v,y,w,h,c] of [[z-.449,1.63,.76,.783,sea],[z+.471,1.536,.719,.536,plum]]){
    b(-.001,y,v,.04,h,w,oak);
    b(-.026,y+.018,v,.014,h-.036,w-.035,cream,linen);
    b(-.039,y+.067,v,.014,h-.134,w-.134,c,linen);
    emit('disc',-.051,y+.19,v-.101,.207,.207,.012,butter,linen,-A);
    for(let n=0;n<4;n++)b(-.058,y+.107+.035*n,v+.127,.009,.018,.241-.025*n,cream,linen);
  }
  f.mark?.('reading collection',-.202,z,1.168);
}
export function sittingRoom(K,f){
  if(!MESH.ccSittingSettee){
    shell('Settee',.954,.804,.88,.68);shell('Tub',.398,.724,.893,.734);
    cushion();throwCloth();textiles();joinery();drawing();makeBouquet();
  }
  const x=-3.368,z=-3.321;
  K.b(x,0,z,3.146,.011,2.163,flax,linen);
  for(const s of [-1,1])K.b(x,.011,z+s*1.061,3.114,.004,.018,berry,linen);
  put(K,'Fringe',x,0,z,paper,linen);
  [berry,sea,persimmon,moss,butter].forEach((c,i)=>put(K,'Pile'+i,x,0,z,c,linen));
  sofa(K,f);coffee(K,f);readingLamp(K);wallPrint(K);library(K,f);
}
