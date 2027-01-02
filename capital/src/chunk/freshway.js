// Refit of the long Freshway shell across the road from Orchard Cottage.
// Dimensions in local metres. Public face +z, receiving gate on the west.
// The existing roof, street offsets, charge pad, trees and parking stay put.
import {wood,metal,plaster,stone,linen,tile,china,steel,ink,paper,porcelain,walnut,shade} from './room-kit.js';
import {freshwayIntake,farmCase} from './freshway-intake.js';
import {glazing} from './vale-glass.js';
import {freshwayOven} from './freshway-oven.js';
import {freshwayCold} from './freshway-cold.js';
import {MESH,lay} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
const {PI}=Math, fir=[.026,.134,.081],celery=[.461,.64,.141],clay=[.63,.097,.039],
  birch=[.392,.213,.104],ash=[.531,.479,.394],opal=[.716,.721,.65],galv=[.34,.384,.363],
  warm=[1,.797,.521],ice=[.823,.929,1],gum=[.062,.09,.088];

export function fitsFreshway(f,S){
  return S.biome==='suburb'&&f.type==='grocery'&&f.host&&
    Math.hypot(f.x+80.836,f.z-7191.715,f.y-32.805)<.006&&Math.abs(f.a-1.582)<.001&&
    Math.abs(f.host.L-26.6734)<.001&&Math.abs(f.host.B-8.57)<.001;
}

function receivingSlope(w,f,K){
  const {b,emit}=K;
  // The tar sheet pitches down to the south. Terminate in a channel
  // across the door and keep the sidewalk west of the curb returns.
  const gate=.157,x=-f.host.L/2,start=-17.706,end=x-.235;
  const level=w.plan.ground.at(...f.at(start,gate)).y-f.y+.17;
  const h=(level-.009)/.946;
  f.receiving={start,x,level,gate,width:3.142};
  emit('inRamp',(start+end)/2,level-h,gate,3.184,h,end-start,ash,stone,PI/2,.447,420);
  b((start+end)/2,-.295,gate,3.184,.295+level-h,end-start,steel,stone,PI/2);
  for(const s of [-1,1]){
    const z=gate+s*1.659;
    b((start+x)/2,-.314,z,x-start,.619,.142,galv,stone);
    b((start+x)/2,.305,z,x-start,.027,.128,celery,metal);
    for(let j=0;j<5;j++){
      const u=end+(start-end)*(.137+j*.167);
      emit('inRamp',u,level-h+.005+h*.946*(.137+j*.167-.0555)+.054*h*.889,gate+s*1.432,.074,h*.111,(end-start)*.111,
        paper,metal,PI/2,.14,148);
      // Match both ends of the painted segment to the incline.
    }
  }
  b(x-.118,-.255,gate,.241,.257,3.187,ink,metal);
  for(let j=-20;j<=20;j++)b(x-.118,.002,gate+j*.076,.161,.01,.046,steel,metal);
  for(const u of [x-.024,x-.214])b(u,.002,gate,.03,.012,3.181,galv,metal);
  f.mark('receiving drain',x-.124,gate,.012);
}

function envelope(w,f,S,K){
  const {b,plant}=K,{i,L,B,y,h}=f.host,H=S.H,back=3.6-B,z=3.6-B/2;
  const top=f.y+3.55;
  w.data[i+1]=top;w.data[i+5]=y+h-top;
  f.volume={w:L,d:B,H,back,center:z};
  b(0,y-f.y,z,L,f.y-y-.115,B,steel,stone);
  b(0,-.115,z,L,.115,B,[.283,.264,.223],tile|64,0,z);
  b(0,H,z,L,3.55-H,B,[.477,.47,.414],plaster);
  b(0,0,(back-4.53)/2,L,H,-4.53-back,opal,plaster);
  function side(l,r,a,c,lo=0,hi=H,m=plaster,col=opal){
    b((l+r)/2,lo,(a+c)/2,r-l,hi-lo,c-a,col,m);
  }
  side(13.15,L/2,-4.53,3.4);
  side(-L/2,-13.15,-4.53,-1.414);
  side(-L/2,-13.15,1.728,3.4);
  side(-L/2,-13.15,-1.414,1.728,2.853);
  side(-4.302,-4.116,-4.53,-1.108);
  side(-4.302,-4.116,1.422,3.4);
  side(-4.302,-4.116,-1.108,1.422,2.688);
  // Stainless crash plates, reveal and header around the open stock door.
  for(const s of [-1,1]){
    const v=.157+s*1.295;
    b(-4.209,0,v,.243,2.692,.091,steel,metal);
    b(-4.209,.06,v,.264,.614,.108,gum,metal);
    b(-4.209,.674,v,.263,.058,.108,celery,metal);
  }
  b(-4.209,2.649,.157,.234,.116,2.682,steel,metal);
  side(-L/2,-12.268,3.4,3.6);
  side(-9.964,-4.2,3.4,3.6);
  side(-12.268,-9.964,3.4,3.6,0,1.046);
  side(-12.268,-9.964,3.4,3.6,1.712);
  side(4.2,L/2,3.4,3.6);
  const off=S.offset;
  for(const s of [-1,1]){
    const width=4.2-1.32-s*off,u=s*(4.2-width/2);
    b(u,0,3.454,width,.59,.285,fir,stone);
    b(u,.59,3.454,width,.061,.359,birch,wood);
    for(let j=0;j<=3;j++){
      const x=off+s*(1.32+.068+j*(width-.136)/3);
      b(x,.651,3.453,j%3?.047:.136,2.013,.139,gum,metal);
      b(x,.662,3.526,.027,1.961,.026,galv,metal);
    }
    b(u,2.305,3.457,width,.061,.167,gum,metal);
    b(s*2.934,.168,3.752,1.627,.452,.434,gum,metal);
    for(let j=-1;j<=1;j++)plant(s*2.934+j*.469,.61,3.749,.502+.157*K.roll(),fir);
  }
  b(0,2.664,3.453,8.4,H-2.664,.283,fir,metal);
  b(off,2.549,3.45,2.882,.115,.35,steel,metal);
  const rise=Math.max(.036,f.rise??.22),run=1.246,width=1.733;
  // The market forecourt already supplies the sloped wear plate and its rails.
  for(const s of [-1,1]){
    b(off+s*1.165,-rise-.16,3.766,.483,.16+rise,.332,ash,stone);
  }
  f.ramp={run,width,rise,offset:off};
  b(off,.001,2.914,2.24,.012,1.079,gum,linen);
  for(const s of [-1,1])b(off,.013,2.914+s*.467,2.218,.004,.016,celery,linen);
  receivingSlope(w,f,K);
}

export function freshway(w,f,S,K){
  envelope(w,f,S,K);
  freshwayIntake(f,K);
  freshwayCold(f,K);
  const shop={plan:w.plan},glass=glazing(shop,f);
  for(const s of [-1,1]){
    const a=S.offset+s*1.392,b=s*4.129;
    glass.end(Math.min(a,b),Math.max(a,b),.651,2.664,2.664,3.45,1);
  }
  glass.finish(f.volume.center);
  freshwayOven(f,K,shop);
  (w.shopPanes??=[]).push(shop.atrialGlass);
  fixtures();lighting(w,f,K);orders(f,K);registerLane(f,K);
  staffEdge(f,K);pantry(f,K);
  deckWall(f,K);fruitBin(f,K);
  S.plan.inside=[.094*S.flip,2.59,1.54,-12*S.flip,4,79];
  S.plan.rear=[.099*S.flip,-2.047,1.473,52*S.flip,8,86];
  Object.assign(f.special??={},{
    salesfloor:[5.82,1.43,1.621,65,5,84],
    collectdesk:[-9.637,.205,1.552,153,6,79],
    fourdeck:[-2.38,-1.326,1.486,-17,9,78],
    tillbelt:[4.943,.251,1.384,131,11,72],
    staplewall:[10.332,-.049,1.555,131,6,75],
    farmbins:[-.176,.033,1.472,133,16,64]
  });
  f.special.intakegate=[-20.11,1.702,1.969,-78,3,64];
  f.special.crossdock=[-13.856,.185,1.604,-89,4,88];
}

// The open wall is built in 6 ft sections. See the IP4NL case section
// https://www.hussmann.com/ns/Product-Sheets/IP4NL_IP4SL_022118.pdf
// and the open case and wood bins at Portland's Rubinette and New Seasons.
// https://producebusiness.com/rubinette-produce-market/
// https://foodwastepact.refed.org/uploads/pcfwc-case-study-new-seasons-final-1.pdf
function fixtures(){
  if(MESH.freshCaseEnd)return;
  const end=[],deck=[],fruit=[],strip=[],tag=[],banana=[];
  // Sheet metal side caps follow the cant of the trays and turn into a
  // rounded header. The shelf is pitched back to front for dry produce.
  const cap=[[0,0],[0,2.108],[.756,2.108],[.823,2.093],[.864,2.029],
    [.875,1.986],[.875,1.926],[.771,1.874],[.879,.549],[.981,.473],[.981,.138],[.921,.068],[.921,0]];
  for(let k=0;k<cap.length;k++){
    const p=(x,i)=>[x,cap[i%cap.length][1],cap[i%cap.length][0]];
    const [,a,b]=p(0,k),[,c,d]=p(0,k+1);
    quad(end,[p(-.018,k),p(.018,k),p(.018,k+1),p(-.018,k+1)],[0,d-b,a-c]);
    for(const s of [-1,1]){
      const x=s*.018,C=[x,.762,.356];
      quad(end,[p(x,k),p(x,k+1),C,C],[s,0,0]);
    }
  }
  lay('freshCaseEnd',end);
  const face=(x,y)=>[x,.101-.101*y,y];
  const surf=[face(-.5,0),face(.5,0),face(.5,1),face(-.5,1)];
  const underside=surf.map(([x,y,z])=>[x,y-.039,z]);
  quad(deck,surf,[0,1,0]);quad(deck,underside,[0,-1,0]);
  for(let j=0;j<4;j++){
    const k=(j+1)%4;
    quad(deck,[surf[j],surf[k],underside[k],underside[j]],[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]][j]);
  }
  lay('freshShelf',deck);
  // Low triangle profiles for stock several rows deep. Detailed fruit
  // stays on the near island and roller line.
  for(let j=0;j<7;j++){
    const at=(j,y,r)=>[r*Math.sin(j*2*PI/7),y,r*Math.cos(j*2*PI/7)];
    for(const [a,b,c,d] of [[0,.21,.37,.5],[.37,.5,.813,.436],[.813,.436,1,.044]]){
      const p=[at(j,a,b),at(j+1,a,b),at(j+1,c,d),at(j,c,d)];
      const N=p.map(([x,y,z])=>[x*1.76,2*y-.85,z*1.76].map((v,i,A)=>v/Math.hypot(...A)));
      fruit.push({P:p,N});
    }
  }
  lay('freshHarvest',fruit);
  for(let i=0;i<49;i++)box(strip,-.88+i*.036,.048,.006,-.86+i*.036,.057,.126);
  lay('freshReturn',strip);
  for(let j=0;j<7;j++)box(tag,-.068+.009*j,.019,0,-.063+.009*j,.044,.002);
  box(tag,.012,.016,0,.064,.048,.002);
  box(tag,-.068,.053,0,-.019,.058,.002);
  lay('freshPrice',tag);
  for(let i=-2;i<=2;i++){
    const ang=.23*i;
    tube(banana,[[.008*i,.197,-.067],[.018*i,.129,-.044],[.026*i,.066,.022],
      [.037*i,.034,.091],[.041*i,.038,.144],[.042*i,.059+ang*.022,.164]],t=>t===0?.009:t===1?.012:.024,5);
  }
  lay('freshBanana',banana);
}

function price(K,u,y,z,scale=1){
  K.b(u,y,z,.161*scale,.072*scale,.012,paper,linen);
  K.emit('freshPrice',u,y,z+.007,scale,scale,.7,ink,metal,0,.39,26);
}

function deckWall(f,K){
  const {b,emit,lit,roll}=K;
  const run=1.835,start=-3.856,z=-4.492;
  const apple=[.6,.032,.013],pear=[.479,.606,.071],greens=[.109,.331,.075],
    lemon=[.956,.571,.019],orange=[.911,.205,.016],red=[.451,.036,.067],melon=[.141,.312,.087];
  const rows=[[melon,orange,pear,apple],[lemon,apple,greens,red],[pear,greens,orange,lemon]];
  for(let k=0;k<=5;k++){
    const x=start+k*run;
    if(!k||k===5)emit('freshCaseEnd',x,0,z,1,1,1,gum,metal);
    else b(x,.278,z+.121,.026,1.678,.114,steel,metal);
    if(k===5)break;
    const u=x+run/2;
    b(u,.042,z+.097,1.831,2.036,.194,ink,metal);
    b(u,0,z+.461,1.814,.265,.82,ink,metal);
    b(u,.135,z+.924,1.783,.11,.108,fir,metal);
    b(u,.262,z+.496,1.832,.072,.927,steel,metal);
    emit('freshReturn',u,.285,z+.826,1,1,1,ink,metal);
    b(u,1.94,z+.419,1.833,.168,.82,gum,metal);
    b(u,1.985,z+.84,1.828,.029,.034,galv,metal);
    lit(u,1.913,z+.73,1.78,.03,.096,k<3?warm:ice,2.67);
    for(let j=0;j<4;j++){
      const y=.391+.369*j,len=.613-.038*j,v=z+.19+len;
      emit('freshShelf',u,y,z+.19,1.787,1,len,gum,metal);
      b(u,y-.045,v,1.793,.092,.036,gum,metal);
      for(let n=-1;n<=1;n++)price(K,u+n*.594,y-.041,v+.023);
      if(k===1&&j===3){
        // Paper punnets on a depleted shelf. The feet follow the inclined tray.
        for(let i=0;i<8;i++){
          if(i===3||i===4)continue;
          const x=u+(i-3.5)*.216;
          b(x,y+.035,v-.159,.203,.102,.216,[.141,.504,.326],linen);
          b(x,y+.128,v-.159,.211,.019,.225,shade(celery,.712),linen);
          for(let a=-1;a<=1;a++)for(let t=-1;t<=1;t++)
            emit('freshHarvest',x+a*.059,y+.129,v-.16+t*.061,.058,.067,.057,shade(red,.75+.47*roll()),china,roll(),roll(),28);
        }
        continue;
      }
      if(k<3){
        const color=rows[k][j],leaf=color===greens;
        const n=leaf?11:color===melon?10:color===pear?16:18;
        const width=1.747/n,depth=leaf?2:color===melon?3:4;
        for(const s of [-1,1])b(u+s*.301,y+.033,v-.194,.014,.084,.349,ink,metal);
        for(let row=0;row<depth;row++){
          for(let a=0;a<n;a++){
            if(k===2&&j===1&&row<2&&a>4&&a<9||k===0&&j===1&&a<5&&row<2||j===3&&row<1&&roll()<.19)continue;
            const d=(row+.51+.17*roll())*width;
            const U=u+width*(a+.5-n*.5)+.026*(roll()-.5);
            const t=(.832+.172*roll())*width;
            const tint=a>n*.48&&j===2&&!leaf?apple:color;
            emit(leaf?'farmHead':'freshHarvest',U,y+.101*d/len,v-d,t,t*(leaf?1.22:.981),t,
              shade(tint,.68+.49*roll()),leaf?wood:china,roll()*PI,roll(),row<2?43:28);
          }
        }
      }else{
        // Front rows pulled to the shelf lip and one partly sold tray.
        const n=k===3?14:12;
        for(let a=0;a<n;a++){
          if(k===4&&j===2&&(a===2||a===3))continue;
          const X=u+(a+.5-n*.5)*(1.721/n);
          const col=a%6<3?[[.021,.244,.289],clay,fir,walnut][j]:[fir,[.039,.152,.361],clay,birch][j];
          const size=k===3?.108:.128,H=k===3?.243:.289;
          for(let row=0;row<(a%3===0?1:2);row++){
            const d=.082+row*(size+.01),Y=y+.101*d/len;
            emit('coldCarton',X,Y,v-d,size,H,size,porcelain,linen,0,roll(),44);
            emit('coldLabel',X,Y,v-d,size,H,size,col,linen,0,roll(),37);
          }
        }
      }
    }
  }
  for(const [name,x,w] of [['PRODUCE',start+1.5*run,3*run],['DAIRY',start+4*run,2*run]]){
    b(x,2.114,-4.198,w-.012,.925,.643,name==='DAIRY'?[.045,.177,.199]:fir,wood);
    emit('vale'+name,x,2.383,-3.871,w*.581,.373,.032,paper,metal,0,.217,136);
    b(x,2.116,-3.849,w-.015,.069,.093,birch,wood);
    for(const q of [-1,1]){
      b(x+q*w*.401,2.286,-3.859,.027,.566,.021,celery,metal);
      b(x+q*w*.417,2.387,-3.86,.017,.366,.021,paper,metal);
    }
  }
  f.mark('cold cabinet',-2.37,-3.761,1.131);
  f.mark('dairy case',3.039,-3.809,.762);
}

// Folded metal corner guards on drawer-front bins. One timber platform
// takes the same three 600 mm cartons as the check-weigh line.
function island(K,x,z,w,d){
  const {b,roll}=K;
  b(x,.043,z,w-.258,.147,d-.284,gum,metal);
  b(x,.19,z,w-.139,.554,d-.137,walnut,wood);
  for(const s of [-1,1]){
    const X=x+s*(w/2-.058),Z=z+s*(d/2-.056);
    b(X,.107,z,.063,.651,d-.163,birch,wood);
    b(x,.108,Z,w-.161,.652,.064,birch,wood);
    for(let j=0;j<7;j++){
      const u=x+(j-3)*(w-.179)/7;
      b(u,.158,Z+s*.036,(w-.186)/7-.009,.562,.015,shade(walnut,.865+roll()*.43),wood);
    }
    b(x,.71,z+s*(d/2-.03),w-.164,.092,.063,ink,metal);
    b(x+s*(w/2-.031),.71,z,.068,.092,d-.164,ink,metal);
    for(const t of [-1,1]){
      b(X,.103,z+t*(d/2-.055),.116,.693,.047,steel,metal,s*t*PI/4);
      b(x+s*(w/2-.185),0,z+t*(d/2-.196),.083,.135,.085,steel,metal);
    }
  }
  b(x,.744,z,w-.118,.029,d-.127,gum,metal);
}
function fruitBin(f,K){
  const {b,emit,roll}=K;
  island(K,-2.467,2.215,2.041,1.27);
  const front={emit:(mesh,x,y,z,w,h,d,c,m,a=0,...options)=>
    K.emit(mesh,-4.934-x,y,4.43-z,w,h,d,c,m,a+PI,...options)};
  for(let i=-1;i<=1;i++){
    const x=-2.467+i*.622;
    farmCase(front,x,.773,2.448,[1,0,3][i+1]);
    b(-4.934-x,.773,2.459,.618,.123,.437,walnut,wood);
    farmCase(front,x,.896,1.971,[5,2,4][i+1]);
    const u=-4.934-x;
    b(u,.716,1.57,.174,.069,.017,paper,linen);
    emit('freshPrice',u,.718,1.559,1,1,.7,ink,metal,PI,.396,26);
  }
  f.mark('delivery crates',-2.467,1.982,1.013);
  island(K,3.599,-1.34,2.198,1.187);
  for(let j=0;j<6;j++){
    const v=-1.34+(j-2.5)*.158,y=.773+Math.min(j,5-j)*.097;
    b(3.599,.773,v,1.982,y-.739,.167,walnut,wood);
    for(let k=0;k<10;k++){
      const x=3.599+(k-4.5)*.194;
      if(k>=3&&k<7){
        emit('freshBanana',x,y+.026,v,.923,.943,.778,shade([.918,.646,.03],.78+.34*roll()),linen,0,roll(),43);
        b(x,y+.211,v-.054,.04,.023,.032,walnut,wood);
      }else{
        const r=.151+.023*roll();
        emit('freshHarvest',x,y+.033,v,r,r,r,shade(k<3?[.149,.316,.087]:[.827,.541,.118],.81+.29*roll()),wood);
      }
    }
  }
  for(const x of [2.892,4.283]){
    b(x,.795,-.866,.025,.52,.026,celery,metal);
    b(x,1.128,-.866,.299,.231,.028,celery,metal);
    b(x,1.143,-.848,.266,.197,.018,ink,metal);
    for(let j=0;j<3;j++)b(x,1.181+j*.05,-.834,.123+.071*roll(),.021,.016,paper,linen);
  }
  f.mark('fruit island',3.72,-1.068,1.041);
}

function lighting(w,f,K){
  const {b,cyl,lit,point}=K;
  // One pool of four active lights, selected by the existing room sampler.
  // The steel tracks beside the raised door keep their own clear ceiling.
  for(const x of [-9.708,-5.027,-1.893,1.156,4.209,7.241,10.655]){
    b(x,3.139,-.565,.158,.221,7.93,x< -4?steel:birch,x< -4?metal:wood);
    for(const z of [-4.487,3.351]){
      b(x,3.089,z,.23,.238,.082,gum,metal);
      b(x,3.081,z<0?z+.091:z-.091,.219,.051,.179,steel,metal);
    }
  }
  for(const [x,z,d] of [[-11.327,-2.617,1.86],[-9.196,1.582,2.4],[-6.128,.547,1.876],
    [-2.303,-2.866,2.212],[.7,-2.866,2.212],[3.766,-2.866,2.21],
    [-1.992,1.007,2.286],[1.111,.903,2.211],[4.35,.744,2.113],[7.58,.745,2.132],[10.73,.745,2.196]]){
    for(const s of [-1,1])cyl(x+s*d*.38,3.026,z,.019,.334,steel);
    b(x,2.96,z,d,.073,.141,gum,metal);
    lit(x,2.943,z,d-.048,.019,.122,x< -4?ice:warm,2.39);
  }
  // Exposed air return with paired rods, folded steel joints and diffusers.
  b(4.82,2.89,-.682,.064,.312,.446,steel,metal);
  for(const [x,len] of [[.35325,8.9335],[8.981,8.322]]){
    b(x,2.912,-.682,len,.28,.411,galv,metal);
    for(let i=0;i<6;i++){
      const X=x+len*((i+.5)/6-.5);
      b(X,2.889,-.682,.051,.314,.446,steel,metal);
      if(i%2)cyl(X,3.2,-.682,.018,.16,gum);
      else{
        b(X+.442,2.939,-.473,.607,.19,.034,ink,metal);
        for(let j=0;j<4;j++)b(X+.442,2.954+j*.044,-.45,.585,.022,.029,steel,metal);
      }
    }
  }
  for(const [a,col] of [[-9,ice],[8.391,warm],[.46,warm]]){
    for(const [x,z] of [[a-2.35,1.283],[a+2.19,1.409],[a-2.32,-2.181],[a+2.238,-2.465]])
      point(x,2.871,z,5.44,z<0&&a<5?ice:col,13.57);
    if(a===.46)break;
    const [x,z]=f.at(a,-.532);
    (w.lampZones??=[]).push({x,y:f.y+2,z,lights:new Float32Array(K.lamps.splice(0))});
  }
}
function orders(f,K){
  const {b,emit,lit}=K;
  const X=-11.116;
  b(X,.982,3.362,2.822,.085,.632,galv,metal);
  for(const s of [-1,1]){
    b(X+s*1.259,0,3.201,.079,.982,.081,steel,metal);
    b(X+s*1.259,.783,3.257,.079,.092,.274,steel,metal);
  }
  // A framing plate and ticket rail on the staff side of the open hatch.
  b(X,1.711,3.311,2.668,.168,.178,gum,metal);
  lit(X,1.696,3.267,2.211,.019,.038,warm,2.21);
  b(X,1.986,3.371,2.543,.482,.057,fir,metal);
  emit('valePICKUP',X,2.102,3.341,1.726,.243,.038,paper,metal,PI,.573,83);
  for(let i=0;i<3;i++){
    const x=X+.637+i*.185;
    b(x,1.606-i*.017,3.214,.162,.161+i*.017,.014,paper,linen);
    for(let j=0;j<4;j++)b(x,1.639+j*.024,3.204,.126-.014*((j+i)%3),.009,.008,walnut,linen);
  }
  for(const [x,w] of [[-8.658,1.765],[-6.699,1.763],[-5.046,1.132]]){
    b(x,.011,3.356,w-.031,2.429,.072,gum,metal);
    for(const s of [-1,1])b(x+s*(w*.5-.031),0,2.95,.062,2.45,.846,steel,metal);
    for(let j=0;j<4;j++){
      const y=.15+j*.593;
      b(x,y,2.95,w-.125,.047,.836,galv,metal);
      const n=w<1.45?2:3;
      for(let i=0;i<n;i++){
        if((i+j*4+Math.floor(-x))%5===1)continue;
        const u=x+(i-(n-1)*.5)*.497;
        const h=j===3?.315:.416;
        const c=i===0?fir:j===2?birch:steel;
        b(u,y+.047,2.924,.446,h,.637,c,metal);
        b(u,y+h+.043,2.922,.46,.039,.653,shade(c,1.34),metal);
        b(u,y+.121,2.598,.19,.125,.018,paper,linen);
        b(u,y+.186,2.584,.143,.036,.012,walnut,linen);
        b(u,y+h-.052,2.594,.166,.048,.033,ink,metal);
      }
      b(x,y-.012,2.518,.261,.067,.034,j===0?celery:paper,linen);
    }
  }
  // Folding trolley with a short stack of knocked-down cartons.
  b(-8.797,.128,2.019,1.038,.064,.581,steel,metal);
  for(const s of [-1,1]){
    b(-9.257,.192,2.019+s*.209,.038,.791,.04,steel,metal);
    for(const t of [-1,1])b(-8.797+t*.422,0,2.019+s*.209,.119,.128,.047,ink,metal);
  }
  b(-9.257,.966,2.019,.044,.052,.46,fir,metal);
  for(let i=0;i<6;i++)b(-8.759,.192+i*.034,2.019,.844,.032,.536,shade(birch,.91+.08*(i%2)),linen,.013*i);
  for(const s of [-1,1])b(-8.759+.19*s,.191,2.019,.047,.212,.594,paper,linen);
  f.mark('pickup bench',X,3.164,1.067);
  f.mark('packed orders',-6.7,2.59,1.171);
}
function registerLane(f,K){
  const {b,emit,cyl,lit,screen}=K;
  // Tender point, belt guides and bag shelf run parallel to the view
  // down the cross aisle. A customer can face the belt from z=.157.
  b(3.066,0,1.935,3.132,.134,.633,gum,metal);
  b(3.066,.134,1.935,3.233,.691,.74,fir,metal);
  b(3.066,.825,1.935,3.321,.081,.818,galv,metal);
  b(3.689,.906,1.935,1.965,.02,.647,ink,metal);
  for(const s of [-1,1]){
    b(3.066,.894,1.935+s*.354,3.333,.069,.063,steel,metal);
    b(3.066,.502,1.935+s*.39,3.241,.052,.046,birch,wood);
    b(3.066,.347,1.935+s*.387,3.247,.019,.047,celery,metal);
  }
  b(2.463,.906,1.942,.407,.022,.506,gum,metal);
  b(2.463,.928,1.942,.302,.012,.365,steel,metal);
  lit(2.463,.94,1.948,.216,.005,.017,[.886,.017,.003],1.63);
  b(1.836,.906,1.935,.693,.027,.541,birch,wood);
  screen(2.722,.962,2.271,.459);
  b(2.67,.95,1.63,.147,.19,.091,gum,metal);
  b(2.67,1.12,1.578,.196,.255,.112,ink,metal);
  lit(2.67,1.226,1.517,.15,.111,.012,[.095,.564,.487],1.314);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)b(2.622+i*.048,1.142+j*.023,1.517,.031,.013,.014,galv,metal);
  // The same milk brand appears on the rack and at checkout.
  for(let j=0;j<2;j++){
    const u=3.391+j*.149;
    emit('coldCarton',u,.926,1.921,.116,.276,.116,porcelain,linen,.071*j);
    emit('coldLabel',u,.926,1.921,.116,.276,.116,j?fir:clay,linen,.071*j);
  }
  for(let j=0;j<4;j++)emit('farmPome',3.973+j*.083,.926,1.865+.095*(j%2),.096,.094,.089,j%2?clay:celery,china);
  b(4.433,.926,1.942,.054,.064,.558,fir,metal,.066);
  cyl(1.542,.906,2.17,.046,1.657,gum);
  b(1.542,2.161,2.169,.57,.36,.264,clay,metal);
  for(const s of [-1,1])emit('valePAY',1.542,2.267,2.169+s*.134,.434,.143,.018,paper,metal,s===1?0:PI);
  f.mark('checkout',2.463,1.948,.946);
}

function staffEdge(f,K){
  const {b,emit,lit}=K;
  // The public side carries an access warning. The reverse identifies
  // the floor so the open stock aisle does not read as a public exit.
  for(const s of [-1,1]){
    b(-4.209+s*.117,2.802,.157,.055,.431,1.908,s>0?clay:fir,metal);
    emit(s>0?'valeSTAFF':'valeMARKET',-4.209+s*.148,2.894,.157,1.297,.237,.033,paper,metal,PI/2*s,.6,102);
  }
  for(const [z,length] of [[-2.818,3.266],[2.439,1.845]]){
    b(-4.099,0,z,.046,.304,length,galv,metal);
    b(-4.057,.298,z,.081,.083,length,gum,metal);
    b(-4.091,.76,z,.062,.079,length,birch,wood);
    b(-4.092,2.838,z,.059,.129,length,fir,wood);
  }
  // Service log and utility switches. Small items stay off the cart path.
  for(const [x,y,z,side] of [[-4.094,1.127,-2.327,1],[-12.731,1.078,3.37,0]]){
    const place=(t,h,d,w,H,D,c,m=metal)=>b(x+(side?d:t),y+h,z+(side?t:-d),side?D:w,H,side?w:D,c,m);
    const n=side?3:1;
    place(0,0,0,n*.304,.747,.061,birch,wood);
    place(0,.038,.034,n*.304-.052,.682,.017,walnut,linen);
    for(let i=0;i<n;i++){
      const t=(i-(n-1)/2)*.266;
      place(t,.17,.049,.226,.436,.018,paper,linen);
      place(t,.543,.062,.174,.035,.012,i%2?clay:fir);
      place(t,.595,.068,.05,.051,.022,steel);
      for(let j=0;j<6;j++)place(t,.206+.049*j,.061,.15+.046*K.roll(),.014,.012,steel,linen);
    }
  }
  b(-12.622,.824,3.353,.237,.164,.09,galv,metal);
  for(const s of [-1,1])b(-12.622+s*.043,.858,3.291,.052,.102,.043,ink,metal);
  lit(-12.665,.941,3.262,.03,.013,.014,celery,1.82);
  // A shallow mechanical enclosure backs the low service hatch at the
  // car park. The access panel outside is below the finished floor.
  b(11.743,0,2.868,2.41,2.968,1.065,[.209,.277,.257],metal);
  for(const x of [11.197,12.289]){
    b(x,.139,2.313,1.043,2.626,.051,galv,metal);
    b(x,1.794,2.275,.751,.646,.036,gum,metal);
    for(let j=0;j<8;j++)b(x,1.812+j*.078,2.251,.723,.051,.045,steel,metal);
    b(x-.366,.831,2.26,.038,.392,.079,ink,metal);
    b(x,.389,2.27,.843,.144,.03,steel,metal);
  }
  for(const dx of [-.766,0,.766])K.cyl(11.743+dx,2.968,2.769,.185,.392,galv,metal);
  f.mark('refrigeration service',11.743,2.339,1.356);
}
function pantry(f,K){
  const {b,emit,roll}=K;
  // A run of ambient groceries faces the bakery. Boxes and tins are grouped
  // by flavour, with restock gaps instead of scattered single products.
  const colors=[birch,clay,fir,[.211,.07,.023],[.062,.172,.264],paper];
  for(let j=0;j<3;j++){
    const x=6.122+j*1.674;
    b(x,0,3.296,1.646,2.127,.175,birch,wood);
    b(x,0,2.965,1.648,.133,.632,ink,metal);
    for(const s of [-1,1])b(x+s*.796,.133,2.981,.053,2.024,.651,walnut,wood);
    for(let row=0;row<5;row++){
      const y=.133+row*.381;
      b(x,y,2.978,1.534,.044,.636,birch,wood);
      b(x,y-.012,2.639,1.547,.07,.046,gum,metal);
      for(let i=0;i<10;i++){
        const u=x+(i-4.5)*.149;
        const c=colors[(j*3+Math.floor(i/3)+row*2)%6];
        if(i%3===1){
          b(u,y-.002,2.609,.123,.052,.016,paper,linen);
          b(u,y+.015,2.598,.079,.021,.011,ink,linen);
        }
        if(roll()<.098)continue;
        if(row===2||j===1&&row===1){
          K.cyl(u,y+.044,2.815,.131,.186,c,metal);
          K.cyl(u,y+.23,2.815,.138,.019,galv,metal);
          b(u,y+.097,2.752,.077,.054,.013,paper,linen);
        }else{
          const H=.257+(.026*(j+row))%.061;
          b(u,y+.044,2.825,.135,H,.231,c,linen);
          b(u,y+.102,2.705,.102,.117,.014,c===paper?fir:paper,linen);
          b(u,y+.167,2.696,.078,.025,.01,c,linen);
          if(j===0)b(u,y+H+.044,2.834,.124,.021,.056,birch,linen);
        }
      }
    }
    b(x,2.086,2.958,1.666,.107,.667,walnut,wood);
    for(let j=0;j<3;j++){
      const u=x+(j-1)*.524;
      b(u,2.193,2.997,.479,.318,.483,shade(birch,.913+.159*roll()),linen);
      b(u,2.443,2.997,.486,.041,.495,walnut,linen);
      b(u,2.249,2.75,.175,.104,.015,paper,linen);
      b(u,2.271,2.739,.126,.053,.011,fir,linen);
    }
  }
  // Painted timber panel on the bakery return, clear of the chillers.
  for(let j=0;j<13;j++)b(13.124,.058,-.866+j*.251,.056,2.963,.234,shade(birch,.79+.323*roll()),wood);
  b(13.056,1.239,.744,.11,1.19,1.742,fir,metal);
  emit('valeFARM',12.994,1.708,.739,1.29,.291,.044,paper,metal,-PI/2,.26,92);
  for(const h of [1.454,2.207])b(12.986,h,.744,.041,.026,1.334,celery,metal);
  f.mark('dry grocery',7.55,2.685,1.344);
}
