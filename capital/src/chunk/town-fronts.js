// The Caprons, Lewes, for the light doorcase, louvred shutters and two
// pairs of sashes. Dimensions and service front belong to this sloping lane.
// https://britishlistedbuildings.co.uk/101286853-the-caprons-and-railings-to-west-lewes
import {selectCycleBay} from './cycle-yard.js';
import {kit,metal,brass,stone,wood,china,ink,bronze,green,rust,honey,walnut,paper,
  steel,shade} from './room-kit.js';
import {frame} from './room-sites.js';
const soot=[.029,.04,.045],pane=[.054,.094,.103],lime=[.713,.645,.491],
  chalk=[.535,.464,.351],slate=[.153,.17,.154],ochre=[.492,.209,.075];
const {PI,abs,hypot}=Math;

function sash(K,x,y,width,h,paint,shutters,clear=false){
  const {b,emit}=K;
  if(!clear)b(x,y,.038,width,h,.05,shade(pane,.6+.65*K.roll()),china);
  for(const q of [-1,1]){
    b(x+q*width*.5,y-.058,.083,.087,h+.135,.144,paint);
    b(x+q*width*.167,y,.079,.029,h,.029,lime);
  }
  for(let j=0;j<=4;j++)b(x,y+j*h/4,.103,width,[.079,.026,.072,.026,.063][j],.049,paint);
  if(shutters)emit('townOpen',x,y-.024,.127,width*1.561,h+.087,.087,shutters,wood,0,.219,78);
  b(x,y-.141,.143,width+.365,.122,.345,lime,stone);
  b(x,y+h+.081,.092,width+.292,.132,.224,chalk,stone);
}

function stoop(K,x,rise,paint,open=false){
  const {b,lit,emit}=K;
  const n=open?5:Math.max(2,Math.round(rise/.16)),r=open?(rise+.081)/n:rise/n;
  for(let j=0;j<n;j++){
    const v=.817+j*.299,t=.028-j*r;
    b(x,-rise-.137,v-.15,1.856,rise+.103+t,.3,slate,stone);
    b(x,t-.053,v-.15,1.903,.053,.353,chalk,stone);
  }
  b(x,-rise-.137,.258,1.856,rise+.113,.516,slate,stone);
  b(x,-.024,.239,1.921,.052,.497,lime,stone);
  for(const side of [-1,1]){
    const u=x+side*.853;
    for(let i=0;i<n;i++)b(u,.019-i*r,.685+i*.299,.038,.914,.041,ink,metal);
    emit('townRailSlope',u,.895-r*(n-1),.685+.1495*(n-1),.299*(n-1)+.052,
      r*(n-1)+.055,.057,ink,metal,PI/2,.63,94);
    b(u,.917,.394,.053,.044,.611,ink,metal);
  }
  if(!open){
    b(x,.03,.048,1.543,2.759,.092,soot);
    b(x,.04,.122,1.212,2.114,.101,paint);
  }
  for(const q of [-1,1]){
    b(x+q*.753,.029,.141,.213,2.701,.319,lime,stone);
    b(x+q*.751,2.575,.185,.343,.167,.412,paper,stone);
    for(let i=0;!open&&i<3;i++){
      const h=i===2?.742:.47,y=[.17,.76,1.306][i];
      b(x+q*.281,y,.19,.489,h,.043,shade(paint,.67));
      b(x+q*.281,y+.044,.214,.405,h-.086,.044,shade(paint,1.27));
    }
    b(x+q*.359,2.143,.123,.034,.535,.046,lime);
  }
  b(x,2.147,.121,1.323,.072,.117,lime);
  if(!open){
    b(x,.954,.248,.416,.091,.069,bronze,brass);
    b(x-.463,1.21,.277,.064,.142,.127,bronze,brass);
  }
  b(x,2.729,.202,1.967,.163,.51,lime,stone);
  b(x,2.876,.333,2.119,.087,.806,slate,metal);
  b(x,2.821,.688,.112,.082,.137,ink,metal);
  lit(x,2.501,.688,.203,.292,.196,[1,.649,.279],2.21);
  for(const y of [2.456,2.768])b(x,y,.688,.275,.054,.259,ink,metal);
  for(const q of [-1,1])b(x+.094*q,2.49,.793,.019,.322,.02,ink,metal);
}

function mill(K,x,y,w){
  // A painted pair of folding doors. Strap hinges stop at the central seam.
  const {b}=K;
  b(x,y,.078,w,2.911,.196,soot);
  for(let i=0;i<16;i++)b(x+w*((i+.5)/16-.5),y+.086,.183,w/16-.009,2.189,.053,
    shade(green,.668+K.roll()*.418));
  for(let i=-3;i<=3;i++)b(x+i*w/7,2.296+y,.197,.052,.514,.054,lime);
  for(const q of [-1,1]){
    b(x+q*(w*.5+.09),y-.154,.127,.194,3.117,.291,chalk,stone);
    for(const d of [.349,2.032]){
      b(x+q*w*.33,y+d,.226,w*.343,.074,.042,ink,metal);
      for(let i=0;i<3;i++)b(x+q*w*(.21+i*.103),y+d+.019,.254,.031,.031,.018,steel,metal);
    }
    b(x+q*.125,y+.958,.257,.042,.247,.118,bronze,brass);
  }
  for(const d of [2.209,2.81])b(x,y+d,.219,w,.097,.079,lime);
  b(x,y+2.891,.314,w+.683,.172,.767,walnut);
  b(x,y+3.046,.439,w+.816,.102,.958,slate,metal);
  b(x,y-.191,.213,w+.219,.255,.511,chalk,stone);
}

function frontage(w,f,index,L,H,open){
  const K=kit(f,83+index,{frontEdge:-4,H:-1,accent:green}),{b,cyl,plant}=K;
  const ground=u=>w.ground(...f.at(u,.447))+.165-f.y;
  const shop=index===1,door=[0,2.25,-2.65,2.81][index];
  stoop(K,door,-ground(door),[rust,green,ochre,soot][index],open);
  if(shop&&!open)mill(K,-2.26,ground(-2.26)+.121,3.794);
  if(index===3)mill(K,-4.447,ground(-4.447)+.134,3.153);
  const bays=[[-5.625,-2.8125,2.8125,5.625],[4.37],[.064,2.63],[0,5.625]][index];
  for(const [i,u] of bays.entries()){
    const y=index===2?1.036:.642;
    sash(K,u,y,shop?1.138:1.608,2.008,shop?green:lime,index===0?green:null,open);
    if((index===0&&i!==1)||shop){
      b(u,.294,.313,1.504,.256,.346,shade(rust,.76),stone);
      b(u,.509,.319,1.574,.064,.39,ochre,stone);
      for(let j=-2;j<=2;j++){
        if((j===-1&&i===2)||(j===2&&i===3))continue;
        plant(u+j*.279,.542,.362,.262+.24*K.roll(),i%2?green:rust);
      }
    }
    if(ground(u)<-.732){
      b(u,-.468,.051,1.41,.444,.095,soot,metal);
      for(let j=-5;j<=5;j++)b(u+.121*j,-.456,.114,.026,.446,.039,slate,metal);
      b(u,-.047,.091,1.641,.104,.235,chalk,stone);
    }
  }

  const u=-L/2+.389,g=ground(u);
  cyl(u,g,.247,.106,H-.27-g,ink);
  for(let y=.293;y<H-.2;y+=2.404){
    cyl(u,y,.247,.138,.072,ink);
    b(u,y+.007,.124,.078,.048,.227,steel,metal);
  }
  b(0,3.184,.102,L-.194,.136,.269,shade(lime,.86),stone);
  // Add glass and sash bars inside the existing stone surrounds.
  const n=shop?4:index===2?3:5,gap=index===2?2.626:2.8125;
  for(let j=0;j<n;j++)for(let y=3.842;y+2.22<H;y+=3.3){
    const u=(j-(n-1)*.5)*gap,w=index===2?1.452:1.563;
    // The first-floor windows of the inhabited bay have real reveals and glass.
    if(open&&y<4)continue;
    b(u,y,.027,w,2.18,.042,shade(pane,.674+K.roll()*.683),china);
    // A handful of lowered roller blinds behind the sash bars.
    const nShade=K.roll();
    if(nShade<.42){
      const h=.242+nShade*2.64;
      b(u,y+2.18-h,.052,w-.041,h,.009,nShade<.23?chalk:slate);
      b(u,y+2.18-h,.058,w-.018,.031,.013,honey);
    }
    for(const q of [-1,1])b(u+q*w*.166,y,.065,.029,2.18,.038,lime);
    for(let k=1;k<=3;k++)b(u,y+k*.543,.068,w,k===2?.061:.028,.058,lime);
  }
  return K;
}

export function courtFronts(w,batches,start,terrain){
  const targets=[[39.758,6753.445,16.937],[44.841,6767.001,11.918],[48.984,6777.655,10.843],
    [33.704,6738.233,15.703]];
  const D=w.data;
  let count=0;
  for(const d of w.draws){
    if(d.tenant||d.mesh!=='box')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(D[i+5]<7||abs(D[i+3]-1.931)>.002||abs(D[i+6]-9.25)>.41)continue;
      const index=targets.findIndex(([x,z,l])=>hypot(x-D[i],z-D[i+2],l-D[i+4])<.015);
      if(index<0)continue;
      const host=frame(D[i],D[i+1],D[i+2],D[i+3]),[x,z]=host.at(0,D[i+6]*.5);
      const f=frame(x,host.y,z,host.a),H=D[i+5],L=D[i+4];
      const open=index===1&&selectCycleBay(w,terrain,f,i);
      const K=frontage(w,f,index,L,H,open);
      for(const {mesh,near,rows} of K.groups.values()){
        w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+H/2,z,r:hypot(L/2,H/2+2,3),tenant:true});
        start+=rows.length;batches.push(rows);
      }
      count++;
    }
  }
  w.laneFronts=count;
  return start;
}

