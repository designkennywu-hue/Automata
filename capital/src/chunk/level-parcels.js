// HDB Pick bank casing, stacked compartments and the shared terminal
// https://www.panasonic.com/sg/corporate/news/articles/panasonic-asia-pacific-completes-500-parcel-lockers-island-wide-for-pick-network.html
// https://www.zaobao.com.sg/news/singapore/story20250724-7216206
// Rubbermaid 9T72 folding sack, side rails and caster layout
// https://www.unoclean.com/Rubbermaid-9T72-High-Capacity-Janitorial-Cleaning-Cart.aspx
// https://mp-qatar.com/products/hospitality/housekeeping
// Original Level 80 station, art dimensions in metres.
import {lay,MESH} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {letters} from './channel-letters.js';
import {metal,linen,brass,china,steel,bronze,ink,shade,paper} from './room-kit.js';

const blue=[.018,.063,.105],jade=[.034,.25,.208],mint=[.126,.606,.493],
  white=[.86,.826,.694],saffron=[.938,.448,.044],straw=[.738,.333,.035],
  lead=[.092,.123,.132],fog=[.53,.591,.587],clay=[.675,.112,.043],
  black=[.011,.019,.023],kraft=[.544,.29,.113],tape=[.711,.482,.22],
  {sin,cos,PI}=Math,turn=PI/2;
const letterbox=-1.881,terminal=-1.656,dispatch=.54;
// 20 cm pitch is split into 10 cm half modules on the highest bays.
const columns=[[-3.144,[4,4,4,3,2,2,1]],[-2.66,[4,4,3,3,2,2,2]],
  [-2.176,[4,4,4,4,2,1,1]],[-1.136,[4,4,4,4,2,1,1]],[-.652,[4,4,3,3,2,2,2]]];
function eachDoor(place){
  let id=0;
  for(let i=0;i<columns.length;i++){
    const [x,pattern]=columns[i];
    let y=.166;
    for(const step of pattern){
      place(x,y,step*.1-.011,i,++id);
      y+=step*.1;
    }
  }
}
// Paint the two-digit IDs as a single batch. The seven segments leave
// small stencil gaps where the printed sides would otherwise overlap.
function digits(F,value,u,y,h,w){
  const paths=[[0,1,.58,1],[.58,.95,.58,.55],[.58,.45,.58,.05],[0,0,.58,0],
    [0,.05,0,.45],[0,.55,0,.95],[0,.5,.58,.5]];
  for(const ch of String(value).padStart(2,'0')){
    for(const k of ['012345','12','01643','01623','5612','05623','056234','012','0123456','012356'][ch]){
      const [a,b,c,d]=paths[k],x=u+a*h,Y=y+b*h,W=(c-a)*h,H=(d-b)*h;
      const l=W===0?w:W,r=H===0?w:H;
      quad(F,[[x,Y,0],[x+l,Y,0],[x+l,Y+r,0],[x,Y+r,0]],[0,0,1]);
    }
    u+=.94*h;
  }
}
function forms(){
  if(MESH.inLiftIDs)return;
  for(const word of ['PICKUP','DISPATCH'])letters(word);
  const id=[],level=[];
  eachDoor((x,y,h,i,n)=>digits(id,n,x-letterbox-.202,y+h-.058,.041,.005));
  for(const q of id)q.P=q.P.map(([x,y,z])=>[x/3.17,y/2.177,z]);
  lay('inLiftIDs',id);
  digits(level,80,-.157,0,.191,.025);
  for(const q of level)q.P=q.P.map(([x,y,z])=>[x/.33,y/.216,z]);
  lay('inLiftLevel',level);
  const scan=[];
  for(let i=0;i<15;i++)for(let j=0;j<15;j++){
    const p=i>8?14-i:i,q=j>8?14-j:j,t=Math.max(Math.abs(p-2),Math.abs(q-2));
    const dark=p<6&&q<6&&(j>=9||i<6)?t===2||t===0:sin(i*2.77+j*4.53+i*j*3.34)>.08;
    if(!dark)continue;
    const x=(i-7.5)/15,y=j/15;
    quad(scan,[[x,y,0],[x+.066,y,0],[x+.066,y+.066,0],[x,y+.066,0]],[0,0,1]);
  }
  lay('inLiftCode',scan);
  const castor=[],rim=[];
  for(const [A,rad] of [[castor,.5],[rim,.314]]){
    const G=[],C=[];
    for(const [v,r] of [[-.498,.009],[-.496,.849],[-.32,1],[.32,1],[.49,.849],[.493,.009]]){
      G.push(Array.from({length:14},(_,i)=>[rad*r*cos(i*PI/7),.5+rad*r*sin(i*PI/7),v]));
      C.push([0,.5,v]);
    }
    skin(A,G,C);
  }
  lay('inLiftWheel',castor);lay('inLiftHub',rim);
  // Sewn, suspended vinyl sack. The full belly eases into a rolled upper hem.
  const bag=[],G=[],C=[];
  for(const [y,w] of [[0,.344],[.049,.451],[.211,.476],[.616,.467],[.81,.454],[.986,.472],[1,.445],[.87,.424]]){
    G.push(Array.from({length:32},(_,i)=>{
      const a=i*PI/16,fold=w+.018*sin(10*a+y*3)+.011*cos(13*a+y);
      const shape=t=>Math.sign(t)*Math.abs(t)**.36*fold;
      return [shape(cos(a)),y,shape(sin(a))];
    }));C.push([0,y,0]);
  }
  skin(bag,G,C);
  lay('inLiftLaundry',bag);
  const rail=[];
  tube(rail,[[0,.775,.292],[0,1.002,.292],[0,1.037,.307],[0,1.054,.343],
    [0,1.054,.742],[0,1.043,.771],[0,1.007,.786],[0,.775,.786]],.017,8);
  function fit(F,X,Y,Z,w,h,d){
    for(const q of F){
      q.P=q.P.map(([x,y,z])=>[(x-X)/w,(y-Y)/h,(z-Z)/d]);
      q.N=q.N.map(([x,y,z])=>{
        const l=Math.hypot(x*w,y*h,z*d)||1;
        return [x*w/l,y*h/l,z*d/l];
      });
    }
  }
  fit(rail,0,.755,.54,.036,.33,.54);
  lay('inLiftRail',rail);
  const wand=[];
  tube(wand,[[0,0,.422],[.155,1.474,.422]],.014,8);
  fit(wand,.0775,-.003,.422,.188,1.484,.031);
  lay('inLiftWand',wand);
}

function lockers({b,emit,lit}){
  b(letterbox,0,.25,3.067,.114,.458,lead,metal);
  b(letterbox,.113,.282,3.159,.043,.529,steel,metal);
  b(letterbox,.156,.256,3.16,2.021,.484,black,metal);
  for(const x of [-3.43,-.332])b(x,.149,.53,.077,2.031,.092,blue,metal);
  eachDoor((x,y,h,i,n)=>{
    const c=i<3?[fog,white,fog][i]:i===3?jade:blue;
    b(x,y,.516,.471,h,.058,shade(c,.88+.054*(n%3)),metal);
    b(x-.157,y+h-.07,.548,.128,.063,.008,blue,metal);
    b(x+.157,y+h-.057,.55,.118,.024,.012,black,metal);
    b(x+.157,y+h-.058,.559,.094,.009,.008,steel,metal);
    if(h>.32)b(x-.201,y+.038,.548,.035,.085,.009,steel,metal);
    if(n===4||n===19||n===31)lit(x+.057,y+h-.055,.553,.028,.008,.012,mint,1.75);
  });
  emit('inLiftIDs',letterbox,0,.5545,3.17,2.177,.001,white,linen,0,.611,54);
  // One scanner tower shared between both cabinet colours.
  b(terminal,.164,.563,.538,2.002,.13,jade,metal);
  b(terminal,1.147,.656,.475,.502,.084,black,metal);
  lit(terminal,1.181,.703,.421,.424,.014,[.012,.11,.15],1.16);
  lit(terminal-.094,1.372,.716,.212,.208,.011,white,1.092);
  emit('inLiftCode',terminal-.094,1.387,.724,.177,.177,.001,black,metal,0,.421,46);
  for(let j=0;j<4;j++)lit(terminal+.112,1.514-j*.034,.718,.134-.017*j,.011,.018,j===1?mint:white,1.18);
  for(const k of [-1,1])lit(terminal+k*.095,1.225,.717,.168,.094,.017,k<0?mint:saffron,1.267);
  // Parcel-shaped cursor on the confirm button. A single status lens and
  // two bright guide marks pick out the touchscreen in low corridor light.
  for(const k of [-1,1]){
    b(terminal+.095,1.257+k*.019,.729,.064,.007,.009,blue,metal);
    b(terminal+.095+k*.029,1.264,.729,.006,.012,.009,blue,metal);
  }
  b(terminal+.095,1.27,.73,.011,.016,.008,blue,metal);
  for(const k of [-1,1])b(terminal-.095,1.266+k*.009,.73,.059,.006,.008,blue,metal);
  b(terminal,1.825,.639,.148,.052,.028,black,metal);
  emit('inLiftWheel',terminal,1.833,.657,.036,.036,.013,lead,china);
  lit(terminal+.049,1.845,.654,.009,.009,.006,mint,1.638);
  b(terminal,.884,.65,.348,.206,.063,blue,metal);
  b(terminal,.903,.691,.255,.092,.027,black,china);
  lit(terminal,.935,.709,.193,.008,.009,clay,2.52);
  b(terminal,1.036,.711,.372,.045,.183,steel,metal);
  b(terminal,.666,.642,.302,.06,.035,steel,metal);
  b(terminal,.686,.663,.252,.023,.014,black,metal);
  for(let j=0;j<6;j++)b(terminal,.287+.039*j,.633,.352,.019,.016,lead,metal);
  // Adjacent pickup and dispatch bays share one long lightbox.
  b(-.74,2.177,.299,5.472,.325,.58,blue,metal);
  b(-.739,2.502,.317,5.493,.046,.615,steel,metal);
  b(-3.183,2.185,.597,.51,.308,.036,saffron,metal);
  emit('inLiftLevel',-3.183,2.231,.619,.33,.216,.001,blue,metal,0,.47,148);
  emit('valePICKUP',-1.996,2.249,.595,1.073,.177,.02,white,metal,0,.623,148);
  emit('valeDISPATCH',.799,2.249,.595,1.422,.177,.02,white,metal,0,.623,148);
  for(const u of [-.824,1.781]){
    b(u,2.266,.602,.196,.137,.029,saffron,metal);
    b(u,2.314,.621,.169,.014,.012,blue,metal);
    b(u,2.332,.622,.036,.068,.014,blue,metal);
  }
  for(const u of [-3.154,-.541,1.762]){
    b(u,2.548,.306,.169,.302,.17,lead,metal);
    b(u,2.844,.307,.209,.043,.214,fog,metal);
    b(u,2.885,.307,.169,.15,.17,steel,metal);
  }
}

function carton({b},x,y,z,s,wrapped=false){
  const w=.411*s,d=.327*s,h=.27*s,front=z+d*.5,top=y+h;
  b(x,y,z,w,h,d,wrapped?paper:kraft,linen);
  const strips=wrapped?[-.141,.143]:[.037];
  for(const q of strips){
    const u=x+q*s,width=wrapped?.014:.059;
    b(u,top,z,width,.004,d+.0039,wrapped?clay:tape,linen);
    b(u,wrapped?y:y+h*.54,front+.0026,width,wrapped?h:h*.46,.005,wrapped?clay:tape,linen);
  }
  const u=x-.063*s;
  b(u,y+h*.17,front+.002,.132*s,.087*s,.004,white,linen);
  for(let j=0;j<10;j++)b(u+(j-4.5)*.011*s,y+h*.238,front+.005,(j%3===0?.007:.003)*s,.042*s,.002,black,linen);
  b(x+.081*s,y+h*.208,front+.002,.052*s,.034*s,.004,blue,linen);
}

function worktop(K){
  const {b,lit,emit}=K;
  // Roller pallet over a ventilated cabinet. The shutter parks above a lit bay.
  b(.861,0,.349,2.133,.129,.54,lead,metal);
  b(.855,.127,.351,2.211,.719,.632,black,metal);
  for(let i=0;i<3;i++){
    const x=.131+i*.721;
    b(x,.149,.691,.704,.679,.054,i===2?jade:blue,metal);
    b(x,.739,.727,.246,.039,.028,black,metal);
    b(x,.758,.749,.219,.021,.017,fog,metal);
    if(i<2)for(let j=0;j<5;j++)b(x,.221+j*.033,.722,.504,.015,.012,lead,metal);
  }
  b(.852,.846,.477,2.249,.072,.904,steel,metal);
  b(.858,.918,.463,2.258,.025,.883,lead,metal);
  b(.842,.948,.088,2.142,1.226,.143,blue,metal);
  for(const x of [-.211,1.189,1.918])b(x,.943,.296,.094,1.234,.391,steel,metal);
  b(dispatch,1.02,.172,1.181,.901,.058,black,metal);
  for(let j=0;j<6;j++)b(.482,1.724+j*.067,.226,1.291,.062,.059,lead,metal);
  b(.487,1.694,.329,1.286,.043,.331,fog,metal);
  lit(.492,1.672,.447,1.207,.023,.054,white,1.82);
  b(dispatch,.943,.593,1.087,.037,.768,black,metal);
  for(let j=0;j<12;j++)b(dispatch,.98,.249+j*.062,.911,.024,.049,fog,metal);
  for(const k of [-1,1]){
    b(dispatch+k*.511,.98,.59,.061,.052,.759,saffron,metal);
    lit(dispatch+k*.512,1.032,.758,.022,.005,.332,[1,.412,.021],2.136);
    b(dispatch+k*.402,.942,.982,.183,.032,.011,blue,metal);
    lit(dispatch+k*.402,.954,.991,.151,.013,.009,mint,1.719);
  }
  carton(K,dispatch,1.004,.634,1.087);
  // Short return shelf with labels and cross-strapped packages above printer.
  b(1.553,1.514,.372,.623,.044,.446,fog,metal);
  carton(K,1.551,1.558,.364,.84,true);
  carton(K,1.499,1.789,.368,.67);
  const p=1.539;
  b(p,.943,.661,.378,.111,.418,black,metal);
  b(p,1.054,.586,.371,.162,.265,blue,metal);
  for(let i=0;i<5;i++)b(p,1.055+i*.034,.787-i*.015,.361,.034,.136-i*.016,steel,metal);
  b(p,1.216,.552,.358,.036,.187,fog,metal);
  b(p,1.049,.879,.26,.042,.017,black,metal);
  b(p,1.06,.926,.181,.006,.089,white,linen);
  for(let j=0;j<13;j++)b(p-.072+j*.012,1.066,.934,j%2?.004:.006,.002,.049,black,linen);
  for(const q of [-1,0,1])lit(p+.053+q*.075,1.17,.797,.018,.011,.016,q===1?mint:steel,1.19);
  emit('inLiftWheel',p,1.198,.653,.104,.104,.197,paper,linen,turn,0,48);
  for(const k of [-1,1])b(p+.106*k,1.197,.641,.015,.076,.071,black,metal);
}

function housekeeping(K){
  const {b,cyl,emit}=K;
  // Recessed push cart at the end of the service run. Castors pivot clear
  // of the projecting blue bin and orange laundry sack.
  const x=2.769;
  for(const a of [-1,1])for(const t of [-1,1]){
    const u=x+a*.497,z=.534+t*.219;
    emit('inLiftWheel',u,0,z,.128,.128,.048,black,metal,0,.272,56);
    emit('inLiftHub',u,0,z,.126,.126,.056,fog,metal,0,.367,56);
    b(u,.054,z+.031,.026,.089,.012,steel,metal);
    b(u,.128,z,.063,.023,.083,steel,metal);
  }
  b(x,.151,.534,1.37,.064,.637,black,metal);
  for(const u of [2.181,3.361])b(u,.214,.533,.163,.037,.624,lead,metal);
  for(const u of [2.534,3.012])for(const v of [.291,.778])
    cyl(u,.215,v,.034,.874,fog,metal);
  for(const y of [.227,.568,.894]){
    b(2.773,y,.534,.537,.044,.56,lead,metal);
    for(const v of [.265,.803])b(2.773,y+.044,v,.541,.049,.026,black,metal);
  }
  // Dark rubber rail around a soft fabric liner tucked behind the lip.
  emit('inLiftLaundry',3.253,.245,.538,.409,.661,.52,straw,linen);
  // Tuck the handle legs behind the bag side clamps.
  for(const v of [.292,.786])b(3.439,.767,v,.061,.124,.049,lead,metal);
  b(3.246,.742,.528,.321,.017,.411,lead,linen);
  for(const v of [.262,.814])b(3.275,.891,v,.494,.066,.047,black,metal);
  b(3.473,.89,.535,.041,.066,.508,black,metal);
  emit('inLiftRail',3.46,.755,.54,.036,.33,.54,black,metal,0,.162,62);
  // A removable mop pail and detachable press.
  b(2.299,.252,.535,.35,.29,.429,jade,metal);
  b(2.296,.542,.535,.365,.027,.461,mint,metal);
  b(2.296,.569,.535,.328,.006,.422,blue,metal);
  b(2.392,.575,.529,.157,.118,.288,saffron,metal);
  for(let i=0;i<6;i++)b(2.331+i*.025,.693,.531,.013,.004,.236,black,metal);
  b(2.147,.403,.539,.023,.334,.039,steel,metal);
  // Angled cleaning pole and swivel head. A second shaft parks at the rear.
  for(const u of [2.176,2.261]){
    emit('inLiftWand',u+.0775,.368,.384,.188,1.484,.031,u<2.2?fog:jade,metal,0,.432,56);
    cyl(u+.153,1.796,.384,.039,.127,black,metal);
  }
  b(2.312,1.903,.378,.349,.045,.061,steel,metal);
  b(2.31,1.945,.38,.364,.019,.069,black,metal);
  // Rolled towels, wipes and two trigger sprays.
  for(const u of [2.613,2.769,2.918]){
    cyl(u,.271,.602,.137,.236,paper,linen);
    cyl(u,.508,.602,.048,.004,kraft,linen);
  }
  for(let i=0;i<4;i++){
    emit('inSeat',2.765+.017*sin(i),.612+i*.061,.559,.385,.059,.336,i<2?mint:paper,linen,.068*cos(i),.433,49);
  }
  for(let i=0;i<3;i++){
    const u=2.619+.151*i,v=.527+.053*sin(3*i);
    cyl(u,.938,v,.104,.207,i===0?mint:i===1?white:clay,china);
    cyl(u,1.145,v,.043,.064,fog,metal);
    b(u,1.207,v,.091,.044,.051,blue,metal);
    b(u-.051,1.222,v,.04,.025,.039,black,metal);
    b(u-.028,1.18,v,.015,.056,.022,saffron,metal);
    cyl(u,.996,v,.106,.072,paper,linen);
  }
}

export function parcels(K,f){
  forms();lockers(K);worktop(K);housekeeping(K);
  f.mark('locker-scanner',terminal,.714,1.42);
  f.mark('parcel-dispatch',dispatch,.634,1.004);
  f.mark('thermal-printer',1.539,.926,1.06);
  f.mark('housekeeping-cart',2.769,.534,.894);
}
