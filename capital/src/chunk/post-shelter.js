// Open interpretation of the Hyde Market Place iron canopy and the
// Schaerbeek tram halt. Scrolled brackets, slatted seats and a public
// route panel. Fictional geometry and timetables, dimensions in metres.
// https://thebeautyoftransport.com/2014/02/19/iron-ladies-cast-iron-trambus-shelters-of-the-british-isles/
// https://monument.heritage.brussels/fr/Schaerbeek/Chaussee_de_Haecht/10301129
import {lay,MESH} from '../meshes.js';
import {quad,box,tube} from './under-base.js';
import {bar} from './channel-letters.js';
import {wood,metal,brass,china,bronze,linen,paper,ink,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const iron=[.027,.089,.068],deep=[.016,.047,.037],copper=[.092,.252,.201],
  leaf=[.669,.405,.122],teak=[.329,.103,.035],red=[.49,.041,.023],azure=[.037,.186,.253];

function forms(){
  if(MESH.inHaltRoof)return;
  let F=[];
  function finish(s){lay('inHalt'+s,F);F=[];}
  // Solid hipped roof with rolled seams and an actual soffit.
  const ring=(x,y,z)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]];
  const top=ring(2.64,.55,.39),low=ring(3.86,0,1.63),mid=ring(3.86,-.082,1.63);
  for(let j=0;j<4;j++){
    const i=(j+1)%4;
    quad(F,[low[j],low[i],top[i],top[j]],[0,1,0]);
    quad(F,[mid[j],mid[i],low[i],low[j]],[low[j][0]+low[i][0],0,low[j][2]+low[i][2]]);
  }
  quad(F,top,[0,1,0]);quad(F,mid,[0,-1,0]);finish('Roof');
  for(let j=0;j<4;j++)tube(F,[low[j],top[j]],.028,7);
  for(const d of [-1,1]){
    for(let j=-7;j<=7;j++)tube(F,[[j*.35,.008,d*1.63],[j*.35,.558,d*.39]],.014,6);
    tube(F,[[d*3.86,.008,0],[d*2.64,.558,0]],.015,6);
  }
  finish('StandingSeam');
  // Cast one half of the ogee and repeat around the column head.
  function path(p,w,z,d){
    for(let i=1;i<p.length;i++)bar(F,...p[i-1],...p[i],w,z-(i%2)*.001,d);
  }
  const curve=(x,y,r,t,a=0)=>[x+r*cos(t+a),y+r*sin(t+a)];
  path(Array.from({length:17},(_,i)=>curve(.807,-.807,.758,PI-i*PI/32)),.039,-.022,.044);
  path(Array.from({length:25},(_,i)=>curve(.174,-.175,.196-i*.006,-PI*.72+i*.365)),.016,-.013,.026);
  path([[.059,-.432],[.242,-.24],[.439,-.055]],.022,-.026,.052);
  finish('Scroll');
  // Each end frame has an integral foot, angled back and curved arm.
  for(const z of [-.178,.203]){
    box(F,-.053,0,z-.069,.053,.05,z+.069);
    tube(F,[[0,.035,z],[0,.183,.79*z],[0,.387,z]],.031,9);
  }
  tube(F,[[0,.394,.248],[0,.367,.022],[0,.388,-.209],[0,.62,-.274],[0,.89,-.328]],.037,8);
  tube(F,[[0,.386,.172],[0,.564,.193],[0,.646,.158],[0,.666,.097],[0,.671,-.287]],.026,9);
  finish('Seat');
  // Small bolt heads and enamel stop dots only need eight sides.
  const pin=(j,z)=>[.5*cos(j*PI/4),.5+.5*sin(j*PI/4),z];
  for(let i=0;i<8;i++){
    const p=pin(i,.5),q=pin(i+1,.5);
    quad(F,[p,q,pin(i+1,-.5),pin(i,-.5)],[p[0],p[1]-.5,0]);
    if(i%2===0)quad(F,[p,q,pin(i+2,.5),[0,.5,.5]],[0,0,1]);
  }
  finish('Pin');
  // Raised bronze sun with an eight-point civic star.
  for(let j=0;j<16;j++){
    const a=j*PI/8,d=j%2?.149:.195;
    bar(F,.052*cos(a),.052*sin(a),d*cos(a),d*sin(a),j%2?.015:.026,-.005,.013);
  }
  finish('Sun');
  // Line numbers for the two routes.
  path([[.028,-.064],[.028,.069],[-.047,-.021],[.052,-.021]],.016,-.003,.007);
  path([[.239,0],[.206,.026],[.206,.049],[.224,.065],[.264,.065],[.279,.05],[.279,.026],
    [.239,0],[.204,-.023],[.204,-.048],[.22,-.065],[.266,-.065],[.284,-.047],[.284,-.023],[.239,0]],.015,-.003,.007);
  finish('Routes');
}

export function shelter(K,f){
  forms();
  const {b,emit}=K;
  const x=-38,z=6.885,y=-.1;
  const prop=(name,u,h,v,c,m=metal,a=0,s=1,near=148)=>emit('inHalt'+name,x+u,y+h,z+v,s,s,s,c,m,a,undefined,near);
  const block=(u,h,v,w,t,d,c,m=metal)=>b(x+u,y+h,z+v,w,t,d,c,m);
  const round=(u,h,v,r,d,c,m=brass)=>emit(r<.04?'inHaltPin':'disc',x+u,y+h-r,z+v,r*2,r*2,d,c,m);
  prop('Roof',0,2.797,0,copper);
  prop('StandingSeam',0,2.797,0,iron);
  block(0,3.347,0,5.37,.107,.834,iron);
  block(0,3.443,0,5.44,.042,.907,bronze,brass);
  for(const d of [-1,1]){
    block(0,2.54,d*1.326,7.547,.187,.153,iron);
    block(0,2.655,d*1.622,7.78,.068,.079,deep);
    block(0,2.684,d*1.658,7.766,.021,.022,bronze,brass);
    block(d*3.277,2.55,0,.15,.171,3.046,deep);
    for(let j=0;j<35;j++)block((j-17)*.214,2.588,d*1.616,.109,.082,.068,iron);
    for(const u of (d<0?[-3.277,0,3.277]:[-3.277,3.277])){
      const v=d*1.326;
      block(u,0,v,.285,.102,.285,deep);
      block(u,.099,v,.213,.351,.213,iron);
      block(u,.427,v,.231,.064,.231,bronze,brass);
      block(u,.486,v,.139,1.907,.139,iron);
      block(u,2.342,v,.192,.144,.192,iron);
      block(u,2.438,v,.224,.028,.224,leaf,brass);
      block(u,2.481,v,.25,.068,.25,iron);
      for(const k of [-1,1])block(u+.048*k,.515,v+.069,.012,1.795,.012,bronze,brass);
      if(u<=0)prop('Scroll',u,2.577,v,iron);
      if(u>=0)prop('Scroll',u,2.577,v,iron,metal,PI);
      if(u!==0)prop('Scroll',u,2.578,v,iron,metal,d*PI/2);
    }
  }
  round(0,2.768,1.596,.269,.148,bronze);
  round(0,2.768,1.667,.231,.034,deep,metal);
  prop('Sun',0,2.768,1.686,leaf,brass);
  round(0,2.768,1.685,.053,.038,leaf);
  // Two long seats with curved slat profiles. Keep the middle clear
  // to approach the timetable and the entire front open for boarding.
  for(const d of [-1,1]){
    const u=1.947*d,v=-.704;
    for(const i of [-1,0,1])prop('Seat',u+i*.985,0,v,iron);
    for(let j=0;j<6;j++)block(u,.404+.0042*(j-2.5)**2,v+.083*(j-2.5),2.317,.037,.075,shade(teak,.91+.17*K.roll()),wood);
    for(let j=0;j<4;j++)block(u,.537+j*.094,v-.206-j*.021,2.322,.083,.036,shade(teak,.93+.14*K.roll()),wood);
    block(u,.196,v-.145,2.015,.042,.042,iron);
    for(const j of [-1,0,1]){
      block(u+j*.985,.658,v-.026,.073,.051,.397,teak,wood);
      for(const k of [0,3])round(u+j*.985,.581+k*.094,v-.186-k*.021,.012,.007,leaf);
    }
  }
  // Enamel timetable with two stop ladders and a highlighted interchange.
  block(0,.778,-1.205,1.167,1.369,.102,iron);
  block(0,.817,-1.151,1.101,1.294,.019,bronze,brass);
  block(0,.846,-1.139,1.052,1.24,.015,paper,linen);
  block(0,1.817,-1.128,1.044,.265,.012,deep);
  prop('Routes',-.119,1.948,-1.119,paper,china);
  for(const d of [-1,1]){
    const u=d*.254,c=d<0?red:azure;
    block(u,1.728,-1.129,.45,.049,.009,c);
    block(u-.169,.923,-1.128,.015,.749,.008,c);
    for(let i=0;i<8;i++){
      const h=.945+i*.098;
      round(u-.169,h,-1.122,.021,.007,c,metal);
      round(u-.169,h,-1.118,.012,.004,i===4?leaf:paper,china);
      block(u-.054,h,-1.128,.088+.065*K.roll(),.012,.009,ink);
      for(let k=0;k<3;k++)block(u+.078+k*.054,h,-1.128,.035,.014,.008,c);
    }
  }
  // Projecting city stop marker with a relief bus pictogram.
  const U=-3.277,V=1.474;
  block(U,1.789,V,.437,.693,.16,paper,china);
  block(U,1.809,V+.081,.399,.65,.018,azure,china);
  block(U,1.824,V+.092,.357,.196,.012,deep);
  prop('Routes',U-.098,1.926,V+.099,paper,china,0,.81);
  block(U,2.095,V+.094,.29,.296,.018,paper,china);
  block(U,2.21,V+.105,.247,.137,.012,deep);
  for(const d of [-1,1]){
    block(U+d*.092,2.054,V+.096,.046,.056,.012,paper,china);
    round(U+d*.095,2.146,V+.109,.021,.01,azure,china);
  }
}
