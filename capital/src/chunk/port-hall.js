// Lifted shutter, generous canvas drop and closely spaced work lights
// after https://www.kalispera.se/greece/syros/ermoupolis-market.jpg
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {letters} from './channel-letters.js';
import {glazing} from './vale-glass.js';
import {wood,brass,shade,linen,plaster,stone,tile,metal,china,steel,bronze,porcelain,paper,ink} from './room-kit.js';
const {sin,cos,PI}=Math;
const leaf=[.043,.127,.073],sage=[.123,.259,.156],chalk=[.81,.722,.535],
  clay=[.542,.278,.113],sun=[.93,.359,.023],yellow=[.857,.616,.322],zinc=[.336,.362,.337];
export function marketHall(w,K,f){
  const {b,lit,pendant}=K,g=glazing(w,f);
  // Four metre panel facing the harbour. A separate clerestory admits
  // morning light over the worktop without opening up the cold chain.
  b(0,-.133,0,7.56,.133,8.96,[.272,.22,.147],stone);
  for(let i=0;i<12;i++)for(let j=0;j<15;j++){
    const edge=(i===2||i===9)&&j>3;
    b((i-5.5)*.598,.0004,(j-7)*.574,.591,.0057,.567,
      shade(edge?[.269,.391,.312]:[.601,.528,.405],.934+.111*K.roll()),tile,0,K.roll(),87);
  }
  b(-3.698,0,0,.164,3.16,8.632,yellow,plaster);
  const side=(z,Z,y,h)=>b(3.698,y,(z+Z)/2,.164,h-y,Z-z,yellow,plaster);
  side(-4.316,-1.91,0,3.16);side(.21,4.316,0,3.16);side(-1.91,.21,2.47,3.16);
  const end=(x,X,y,h,v,c)=>b((x+X)/2,y,v,X-x,h-y,.164,c,plaster);
  end(-3.78,-3.118,0,3.16,4.398,yellow);end(2.234,3.78,0,3.16,4.398,yellow);
  end(-3.118,2.234,2.697,3.16,4.398,yellow);
  end(-3.78,-3.224,0,3.16,-4.398,chalk);end(-.246,3.78,0,3.16,-4.398,chalk);
  b(-1.735,0,-4.398,2.978,1.881,.151,chalk,plaster);
  b(-1.735,2.911,-4.398,2.978,.249,.151,chalk,plaster);
  g.end(-3.219,-.251,1.883,2.91,2.91,-4.406,-1);g.finish(0);
  for(let j=0;j<5;j++)b(-3.205+j*.735,1.899,-4.4,j%2?.032:.064,1.003,.16,leaf,metal);
  for(const y of [1.876,2.574,2.864])b(-1.733,y,-4.401,2.988,.064,.192,leaf,metal);
  b(-1.735,1.852,-4.383,3.12,.046,.286,porcelain,stone);
  b(0,3.16,0,7.633,.215,9.026,shade(chalk,1.076),plaster);
  for(const z of [-3.098,-1.326,.855,3.155]){
    b(0,2.975,z,7.239,.185,.187,shade(chalk,.924),plaster);
    b(0,2.955,z+.07,7.219,.029,.064,zinc,metal);
  }
  for(const x of [-2.544,2.526]){
    b(x,2.904,1.925,.164,.076,3.158,ink,metal);
    lit(x,2.893,1.925,.121,.025,3.066,[1,.981,.881],1.634);
  }
  for(const z of [1.932,3.751,-.871])pendant(z===-.871?-1.731:-.165,2.293,z,3.165,0);
  b(-.442,2.693,4.224,5.456,.332,.284,leaf,metal);
  for(const x of [-3.126,2.244]){
    b(x,0,4.42,.093,2.741,.224,leaf,metal);b(x,.041,4.547,.05,2.584,.037,zinc,metal);
  }
  // Ribbed sliding leaves at the return carry a dark kick plate and
  // two worn pull handles. The centre is always left open.
  for(const [x,w] of [[-3.404,.447],[2.954,1.313]]){
    b(x,.069,4.531,w,2.56,.094,sage,wood);
    const n=Math.round(w/.112);
    for(let i=0;i<n;i++)b(x+w*((i+.5)/n-.5),.16,4.591,w/n-.009,2.382,.037,shade(sage,.762+.187*K.roll()),wood);
    for(const y of [.117,1.182,2.481])b(x,y,4.621,w-.008,.117,.039,leaf,wood);
    b(x,.018,4.653,w-.013,.162,.019,zinc,metal);
    b(x-w*.391,.914,4.664,.032,.257,.062,bronze,brass);
  }
  for(const z of [-1.91,.21]){
    b(3.766,.01,z,.178,2.632,.096,leaf,metal);
    b(3.874,.185,z,.091,.701,.136,clay,metal);
  }
  b(3.813,2.463,-.85,.344,.366,2.291,zinc,metal);
  for(let j=0;j<6;j++)b(3.999,2.411+j*.064,-.85,.057,.052,2.195,shade(sage,.883+.041*j),metal);
  lit(3.704,2.422,-.85,.097,.029,1.816,[.906,.962,1],1.684);
  f.mark('delivery shutter',3.748,-.85);
  // Sills have separate small risers down to the existing pier. Keep the
  // outer edge above the paving even where a flag falls out of the LOD.
  for(let i=0;i<3;i++){
    b(-.43,-.083,4.532+i*.094,5.272,.077-.019*i,.093,shade(chalk,.893-.074*i),stone);
    b(3.836+i*.104,-.088,-.85,.102,.083-.021*i,1.99,zinc,metal);
  }
}
function canvas(){
  if(MESH.kpCloth)return;
  const cloth=[],stripe=[],hem=[],steelwork=[],N=22;
  for(let i=0;i<N;i++){
    const at=(k,t)=>[(i+k-N/2)*.313,.493*(1-t)-.033*sin(k*PI)-.062*sin(PI*t),t*1.643];
    for(let n=0;n<6;n++){
      const p=n/6,q=(n+1)/6,F=n===0||n===5?stripe:cloth;
      for(let j=0;j<5;j++){
        const a=j/5,c=(j+1)/5,Q=[at(p,a),at(q,a),at(q,c),at(p,c)];
        for(const s of [1,-1])quad(F,Q,[0,s,0]);
      }
      const edge=k=>[(i+k-N/2)*.313,-.134-.072*sin(k*PI),1.656];
      const P=[at(p,1),at(q,1),edge(q),edge(p)],trim=r=>edge(r).map((v,k)=>k===1?v-.022:v);
      for(const s of [1,-1]){
        quad(F,P,[0,0,s]);quad(hem,[edge(p),edge(q),trim(q),trim(p)],[0,0,s]);
      }
    }
  }
  for(const x of [-3.351,-1.215,1.263,3.347]){
    tube(steelwork,[[x,.444,0],[x,-.032,1.589]],.023,8);
    if(Math.abs(x)>3)tube(steelwork,[[x,-.437,0],[x,.147,.993]],.018,8);
  }
  tube(steelwork,[[-3.424,-.062,1.607],[3.424,-.062,1.607]],.035,9);
  lay('kpCloth',cloth);lay('kpStripe',stripe);lay('kpPiping',hem);lay('kpArms',steelwork);
}
function badge(K,x,y,z,a,r){
  if(!MESH.kpOrange){
    const disk=[],sprig=[];
    for(let j=0;j<28;j++){
      const p=t=>[cos(t*PI/14)*.405,sin(t*PI/14)*.405,.025];
      quad(disk,[p(j),p(j+1),p(j+1).map((v,k)=>k===2?0:v),p(j).map((v,k)=>k===2?0:v)],[cos(j*PI/14),sin(j*PI/14),0]);
      quad(disk,[p(j),p(j+.5),p(j+1),[0,0,.025]],[0,0,1]);
    }
    for(const s of [1,-1]){
      const p=t=>[s*.358*t,.399+.148*t+(s===1?.038:0),.033];
      const leaf=(t,k)=>p(t).map((v,j)=>j===1?v+k*.07*sin(t*PI):v);
      for(let j=0;j<8;j++)quad(sprig,[leaf(j/8,-1),leaf((j+1)/8,-1),leaf((j+1)/8,1),leaf(j/8,1)],[0,0,1]);
    }
    lay('kpOrange',disk);lay('kpLeaves',sprig);
  }
  K.emit('kpOrange',x,y,z,r,r,r,sun,metal,a,.46,189);
  K.emit('kpLeaves',x,y,z,r,r,r,leaf,metal,a,.42,189);
}
export function quayFront(K,f){
  const {b,emit,cyl,lit}=K;
  canvas();letters('KIPOS');
  for(const [mesh,c,m] of [['kpCloth',chalk,linen],['kpStripe',[.525,.534,.298],linen],['kpPiping',leaf,linen],['kpArms',steel,metal]])
    emit(mesh,0,2.552,4.556,1,1,1,c,m,0,.636,mesh==='kpArms'?106:286);
  b(0,3.307,4.392,7.597,.812,.207,clay,plaster);
  b(0,3.401,4.513,7.374,.624,.076,chalk,plaster);
  b(0,4.025,4.39,7.772,.112,.359,leaf,metal);
  b(0,3.278,4.516,7.687,.133,.196,sage,wood);
  for(const x of [-3.351,3.351])b(x,2.031,4.575,.117,.213,.143,bronze,brass);
  b(0,3.053,4.534,7.014,.16,.221,leaf,metal);
  emit('valeKIPOS',0,3.529,4.558,2.29,.389,.062,leaf,metal,0,.712,212);
  for(const s of [-1,1]){
    badge(K,s*1.596,3.691,4.564,0,.497);
    b(s*2.691,3.716,4.563,1.428,.031,.032,clay,metal);
    b(s*2.686,3.641,4.564,1.257,.014,.03,clay,metal);
    b(3.708*s,3.345,-.086,.153,.331,8.839,yellow,plaster);
    b(3.709*s,3.659,-.076,.213,.067,8.846,chalk,stone);
    b(3.796*s,.005,1.981,.062,.298,3.392,clay,stone);
    b(3.797*s,.005,-3.25,.064,.298,2.282,clay,stone);
    cyl(s*3.597,-.057,4.637,.084,3.259,zinc);
    for(const h of [.071,.917,2.25,3.111])cyl(s*3.597,h,4.637,.105,.065,ink);
  }
  b(0,3.362,-4.412,7.31,.294,.146,yellow,plaster);
  b(0,3.654,-4.409,7.313,.061,.198,chalk,stone);
  b(0,2.957,4.544,6.881,.067,.092,ink,metal);
  // Double-sided projecting sign on the service corner.
  b(3.384,3.831,5.026,.048,.063,1.185,ink,metal);
  b(3.384,3.154,5.178,.11,.652,.743,leaf,metal);
  for(const s of [-1,1]){
    b(3.384+s*.062,3.186,5.178,.021,.588,.681,chalk,metal);
    badge(K,3.384+s*.078,3.447,5.178,s*PI/2,.531);
  }
  // Copper pair passes the roof upstand to the outdoor refrigerator unit.
  for(const z of [-3.26,-2.69])b(2.257,3.375,z,1.682,.169,.114,ink,metal);
  b(2.24,3.544,-2.974,1.542,.885,.63,shade(zinc,1.32),metal);
  b(2.029,3.609,-3.311,.974,.715,.048,ink,metal);
  for(let j=0;j<16;j++)b(2.029,3.629+j*.043,-3.347,.923,.013,.042,zinc,metal);
  for(const x of [2.71,2.808]){
    cyl(x,3.383,-2.461,.041,.705,bronze,brass);
    b(x,4.069,-2.576,.04,.041,.264,bronze,brass);
    cyl(x,3.377,-2.461,.109,.111,steel);
  }
  lit(3.841,2.017,.374,.039,.102,.068,[.319,.957,.503],1.708);
  // Existing north-south walkway ends at world x -571.018. The new
  // apron's raised wearing course crosses its last strip at the sill.
  for(let i=0;i<14;i++)for(let j=0;j<4;j++){
    if(i<10&&j===0)continue;
    b(-3.417+i*.76,-.096,4.41+j*.581,.748,.036+.002*K.roll(),.565,shade([.395,.359,.308],.906+.121*K.roll()),stone);
  }
  for(let i=0;i<5;i++)for(let j=0;j<10;j++){
    b(4.157+i*.773,-.108,-4.031+.844*j,.756,.049+.002*K.roll(),.826,shade([.305,.289,.255],.964+.086*K.roll()),stone);
  }
  for(let j=0;j<10;j++){
    b(7.51,-.058,-4.046+j*.846,.076,.01,.651,shade(chalk,.742+.026*(j%5)),stone);
    if(j===1||j===7)b(7.192,-.055,-4.046+j*.846,.555,.012,.074,shade(chalk,.895),stone);
  }
  // Drain beneath the rain pipe, bronze cover and a recessed slot in
  // front of the delivery shutter. Break up long lines with stone lips.
  for(const x of [-3.481,3.465]){
    b(x,-.068,4.973,.352,.021,.48,[.192,.177,.136],stone);
    for(let j=0;j<8;j++)b(x,-.047,4.792+.051*j,.307,.015,.026,steel,metal);
  }
  b(4.433,-.065,-.848,.18,.023,2.158,ink,metal);
  for(let j=0;j<29;j++)b(4.435,-.042,-1.852+.071*j,.146,.014,.032,zinc,metal);
  for(const z of [-2.313,.625]){
    cyl(4.103,-.067,z,.162,.671,leaf);
    cyl(4.103,.446,z,.171,.096,shade(yellow,1.087));cyl(4.103,.604,z,.108,.033,zinc);
  }
  K.plant(2.518,-.055,4.957,.981,clay);
  washBay(K,f);
  f.mark('front drain',3.465,4.973,-.038);
}

// Returns from the boats wait outside the clean room. Keep the corrugated
// hose, waste grille and crate stack on the same side of the goods door.
function washBay({emit,b,cyl,lit},f){
  if(!MESH.kpHose){
    const hose=[],line=[];
    for(let i=0;i<=120;i++){
      const a=i*PI/12,r=.226+.008*sin(a*3);
      line.push([.117+.0014*i,1.041+.438*sin(a),2.615+r*cos(a)]);
    }
    line.push([.187,.983,2.851],[.17,.423,2.854],[.147,.331,2.915],[.136,.306,3.015]);
    tube(hose,line,.015,6);lay('kpHose',hose);
  }
  letters('FRUIT');
  b(3.808,1.809,2.452,.054,.912,2.646,leaf,wood);
  b(3.845,1.856,2.452,.023,.812,2.534,shade(chalk,.951),wood);
  badge({emit},3.867,2.211,3.212,PI/2,.651);
  emit('valeFRUIT',3.879,2.091,2.092,1.443,.311,.019,leaf,metal,PI/2,.464,132);
  for(const y of [1.996,2.464])b(3.882,y,2.094,.019,.022,1.344,clay,metal);
  b(3.835,2.823,2.424,.389,.078,1.416,leaf,metal);
  lit(3.951,2.789,2.424,.074,.041,1.236,[1,.902,.661],1.36);
  for(const [v,n] of [[1.142,4],[1.741,2]]){
    for(let j=0;j<n;j++)emit('inKiposBin',4.054,-.056+j*.246,v,.558,.243,.393,j===1?sage:leaf,metal,PI/2,.335+j*.134,80);
  }
  b(3.907,1.417,2.619,.276,.047,.27,steel,metal);
  emit('kpHose',3.78,0,0,1,1,1,[.079,.194,.193],metal,0,.465,67);
  b(3.872,.851,3.17,.186,.053,.056,bronze,brass);
  cyl(3.945,.754,3.17,.047,.187,bronze,brass);
  b(3.943,.945,3.17,.097,.021,.133,clay,metal);
  b(3.905,.272,3.041,.056,.061,.156,bronze,brass);
  b(4.079,-.058,2.899,.462,.016,1.112,[.187,.161,.115],stone);
  b(4.269,-.042,2.909,.218,.007,.486,ink,metal);
  for(let j=0;j<10;j++)b(4.269,-.035,2.692+.048*j,.192,.009,.021,zinc,metal);
  f.mark('crate returns',4.068,1.145,.911);f.mark('wash hose',3.961,2.62,1.03);
}
