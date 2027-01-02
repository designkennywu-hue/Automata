// Suburban Portland references:
// https://www.livingroomre.com/stories/multnomah-villages-very-own-french-quarter/
// French Quarter spring stall: stepped fruit boxes behind cut daffodils.
// https://brownbearherbs.com/blogs/community-building/seed-grants
// https://www.greenlents.org/seed-library
// Portland porch cabinets and grouped seed packets. All dimensions below
// fit this plan, rather than being surveyed measurements of these examples.
import {kit,wood,metal,linen,brass,china,stone,bronze,paper,ink,walnut,honey,
  porcelain,steel,shade} from './room-kit.js';
import {arcadeEntry} from './vale-arcade-entry.js';
import {retailWalk,retailWay} from './vale-retail-walk.js';
import {cottage} from './vale-cottage.js';
import {marketFront} from './vale-market.js';
import {gardenLink,gardenStops} from './vale-link.js';
import {frame} from './room-sites.js';
const fir=[.036,.159,.101],leaf=[.205,.362,.061],rose=[.671,.128,.067],
  saffron=[.912,.507,.064],sky=[.098,.239,.381],lime=[.826,.784,.632],pine=[.41,.239,.111],
  storm=[.112,.159,.142];
const {sin,cos,PI}=Math;

function parcels(w){
  const at=(type,x,z,y,a)=>w.interiors.find(f=>f.type===type&&f.host&&
    Math.hypot(f.x-x,f.z-z,f.y-y)<.006&&Math.abs(f.a-a)<.001);
  const home=at('home',334.672,6842.049,29.963,1.512),
    market=at('grocery',-80.836,7191.715,32.805,1.582),
    grill=at('quick',-82.871,7266.364,34.515,1.583);
  return {home,market,grill};
}

export function valeTours(w,link,path){
  if(!w.valeStops)return;
  gardenLink(w,link,path);
  retailWalk(w,link,path);
  const {home,market,grill}=parcels(w);
  const c=w.cottageHome;
  if(market?.receiving){
    const {start,level,x,gate:v}=market.receiving;
    const inward=[[start-1.78,v,level+.037],[start,v,level],[x-.235,v,.009],[x,v],[-10.146,v],[-6.445,v]];
    link('Bay 01 to cold store','intakegate','milkstock',path(market,[...inward,[-6.445,-2.245]]));
    link('Bay 01 to produce','intakegate','fourdeck',path(market,[...inward,[-2.38,v],[-2.38,-2.18]]));
  }
  if(c&&market){
    link('Orchard desk to Freshway','windowdesk',market.keys[2],[
      ...path(c,c.upperRoute).reverse(),...path(c,c.route.slice(0,2)).reverse(),
      ...path(c,[[1.312,6.524],[1.312,7.561,-.306]]),
      [-133,7247.5,33.067],[-133,7248.04,33.08],[-116.82,7248.04,33.448],
      [-114.22,7247.23,33.482],[-113.1,7244.91,33.450],[-113.1,7236,33.239],
      [-102.15,7236,33.447],[-75.742,7236,33.721],
      [...market.at(-12,6.36),32.989],[...market.at(.318,6.36),32.712],...path(market).slice(1)]);
  }
  if(market&&grill){
    // Keep to the pavement, clear of the marked parking bays. The paths
    // are slightly offset and the middle section gains about 1.2 m.
    link('Freshway to express kitchen',market.keys[2],grill.keys[2],[
      ...path(market).reverse().slice(0,-1),[...market.at(.318,6.36),32.712],
      [...market.at(-12,6.36),32.989],[...grill.at(9.75,6.36),34.197],
      [...grill.at(.106,6.36),34.425],...path(grill).slice(1)]);
  }
  const pad=home&&w.infrastructure.find(q=>q.role==='charge'&&q.site===w.interiors.indexOf(home));
  if(pad&&Math.hypot(pad.x-345.174,pad.z-6848.455)<.007){
    const a=path(home);
    a[0][2]=29.577;
    link('Charging bay to garden house','seedbox',home.keys[2],[[pad.x,pad.z,pad.y],...a]);
  }
}
function visit(w,f,key,u,v,t,yaw,pitch,fov){
  const [x,z]=f.at(u,v);
  const shot=w.shotsExtra[key]={x,y:f.y+t,z,yaw:f.a*180/PI+yaw,pitch,fov,dist:0,mood:'day'};
  w.walkSpots.push(shot);f.looks.push({id:key,key});
}
function anchor(f,role,u,v,h){
  const [x,z]=f.at(u,v);f.property.fixtures.push({role,x,z,y:f.y+h});
}
function crate(K,x,y,z,c){
  const {b}=K;
  b(x,y,z,.663,.192,.437,c,metal);
  b(x,y+.179,z,.684,.034,.457,shade(c,1.24),metal);
  b(x,y+.213,z,.608,.006,.393,shade(c,.441),metal);
  for(const v of [-1,1]){
    b(x,y+.121,z+v*.222,.191,.047,.013,ink,metal);
    for(let j=-3;j<=3;j++)b(x+.083*j,y+.033,z+v*.219,.036,.068,.013,shade(c,.25),metal);
  }
}
function ramp(f,K){
  // Both existing forecourt slabs run above the low end of the standard
  // ramp. A shorter floating wear plate stops just above the crossfall.
  const {b,emit}=K,{offset:u,width:w}=f.ramp;
  emit('inRamp',u,-.052,4.221,w,.068,1.246,[.418,.397,.316],stone);
  b(u,-.059,4.889,w+.02,.016,.091,steel,metal);
  for(const q of [-1,1])emit('inRamp',u+q*(w/2+.028),-.052,4.221,.062,.104,1.246,storm,metal);
}
export function valeDetail(w,batches,start){
  if(w.valeStops)return start;
  const {home,market,grill}=parcels(w);
  if(!home&&!market&&!grill)return start;
  const mall=w.interiors.find(f=>f.alder);
  function detail(f,idx,fn){
    if(!f)return;
    const K=kit(f,idx,{frontEdge:-100,H:3.2,accent:fir});
    fn(w,f,K);
    for(const {mesh,rows,near} of K.groups.values()){
      w.draws.push({mesh,near,count:rows.length/12,first:start/12,x:f.x,y:f.y+1,z:f.z,r:f===market?16.4:f===mall?31.3:13.73,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  if(mall){
    mall.title='Alder Court';
    const labels={coppercup:'Coffee bar',stemtable:'Flower wrapping',glasshouse:'Garden shops',
      alderstair:'Gallery stair',alderarch:'Timber vault',sunroom:'Winter garden',aldergoods:'Goods entrance',
      alderbridge:'West gallery',alderworks:'Service court',alderbooks:'Books and clay',alderwrap:'Packing table'};
    for(const item of mall.looks){
      if(labels[item.key])item.label=labels[item.key];
      if(item.key==='alderstair')item.id='entryhall';
      if(item.key==='alderbridge')item.id='windowdesk';
    }
    detail(mall,506,arcadeEntry);
  }
  detail(home,79,seeds);detail(market,80,(w,f,K)=>{stand(w,f,K);marketFront(w,f,K);});detail(grill,81,returns);
  if(market?.receiving){
    const labels={intakegate:'Bay 01',crossdock:'Receiving aisle',lotcheck:'Weigh and sort',
      milkroom:'Cold store',milkstock:'Dairy shelves',fourdeck:'Produce case',loafcase:'Bread counter',
      salesfloor:'Market hall',collectdesk:'Order packing',tillbelt:'Checkout',staplewall:'Dry goods',farmbins:'Farm boxes'};
    for(const look of market.looks)if(labels[look.id])look.label=labels[look.id];
  }
  if(market&&grill){
    const a=market.at(-12,6.36),b=grill.at(9.75,6.36);
    const gap=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const bearing=Math.atan2(b[0]-a[0],b[1]-a[1]);
    for(let j=0;j<3;j++){
      const d=gap*(j+.5)/3;
      detail(frame(a[0]+d*sin(bearing),grade(d),a[1]+d*cos(bearing),bearing),
        89+j,(_,f,K)=>crossing(K,j,d));
    }
  }
  w.valeStops=true;
  return cottage(w,batches,retailWay(w,batches,gardenStops(w,batches,start)));
}
// Measured profile of this run. The storm channel at 23 to 26 m is
// left bare. All planting sits on the two flanking refuges.
const grade=d=>32.989+.0224*d+.000008*d*d;
function crossing(K,j,d){
  const {b,cyl,lit}=K,y=t=>grade(t+d)-grade(d);
  const centre=j===0?-3.447:j===2?3.538:0;
  for(let i=-4;i<=4;i++){
    const t=centre+.957*i;
    if(t+d>22.5&&t+d<26.27)continue;
    b(0,y(t)-.033,t,1.997,.052,.336,lime,stone);
  }
  for(const s of [-1,1])for(const q of [-1,1]){
    const t=centre+4.369*q,h=y(t),u=1.203*s;
    if(t+d<1||t+d>52)continue;
    cyl(u,h-.071,t,.178,.213,storm);
    cyl(u,h+.122,t,.104,.649,steel);
    cyl(u,h+.618,t,.121,.094,saffron);
    cyl(u,h+.77,t,.121,.034,storm);
  }
  if(j===1)return;
  const flip=j===0?1:-1;
  for(const s of [-1,1]){
    const u=s*1.743,v=flip*(s<0?5.79:3.164),h=y(v);
    b(u,h-.126,v,1.086,.551,4.177,storm,metal);
    b(u,h+.403,v,1.13,.103,4.247,pine,wood);
    b(u,h+.49,v,1.009,.043,4.074,walnut,stone);
    for(let i=-2;i<=2;i++)for(let k=0;k<7;k++){
      const a=i*2.39+k*.896;
      K.emit('inBlade',u+.229*sin(a),h+.517,v+i*.794+.229*cos(a),.344,.427+.069*cos(i+k),.57,
        k%2?leaf:fir,8207,a);
    }
    if(s===flip){
      cyl(u,h+.518,v,.108,2.604,storm);
      b(u-.314*s,h+3.082,v,.701,.106,.178,steel,metal);
      lit(u-.527*s,h+3.05,v,.304,.045,.151,[1,.856,.561],2.79);
    }
  }
}
// Buckets at the stall and the seed shelf carry the same spring bulbs.
function flowers(K,x,y,z,c,n){
  const {emit,cyl,roll}=K;
  emit('inPot',x,y,z,.298,.272,.298,c,china);
  cyl(x,y+.244,z,.221,.024,storm);
  for(let i=0;i<n;i++){
    const a=i*2.4,u=x+.087*cos(a),v=z+.087*sin(a),h=.545+roll()*.141;
    cyl(u,y+.249,v,.009,h-.25,leaf,wood);
    emit('inBlade',u+.048*sin(a),y+.236,v+.048*cos(a),.067,.302,.249,leaf,8207,a);
    emit('inFloret',u,y+h-.022,v,.132,.091,.133,i%3?lime:saffron,linen,a);
    emit('inFruit',u,y+h+.022,v,.055,.055,.055,saffron,linen);
  }
}
function seeds(w,f,K){
  visit(w,f,'seedbox',-2.358,7.639,1.125,28,10,64);
  const {b,emit,cyl}=K,x=-3.58,v=5.49;
  // Open-front seed lending cabinet outside the porch. The route to the
  // delivery hatch and the inspection cover stay free on its right.
  b(x,-.723,v,.151,1.068,.166,fir);
  b(x,-.521,v,.205,.118,.219,steel,metal);
  b(x,.286,v,1.126,.072,.529,pine);
  b(x,.352,v-.164,1.047,.658,.053,walnut);
  for(const s of [-1,1]){
    b(x+s*.511,.358,v,.044,.672,.373,lime);
    emit('inRamp',x+.304*s,.995,v,.59,.236,.608,fir,wood,s*PI/2);
    b(x+s*.457,.126,v,.046,.177,.036,pine);
  }
  b(x,.966,v,1.145,.062,.486,lime);
  for(const h of [.379,.665]){
    b(x,h,v,.986,.05,.399,lime);
    for(let j=0;j<3;j++){
      const u=x+.318*(j-1),colour=[fir,sky,rose][(j+(h>.5?1:0))%3];
      b(u,h+.051,v,.297,.086,.338,pine);
      b(u,h+.055,v+.183,.267,.067,.033,colour);
      for(let i=0;i<2;i++){
        const a=u-.072+.14*i;
        b(a,h+.129,v+.084,.114,.143,.047,paper,linen);
        b(a,h+.169,v+.112,.089,.061,.012,colour,linen);
        b(a,h+.244,v+.111,.071,.009,.012,walnut,linen);
        emit('inFruit',a,h+.18,v+.126,.047,.041,.019,saffron,linen);
      }
      b(u,h+.072,v+.202,.119,.039,.013,lime,linen);
    }
  }
  // Painted monarch wing motif on the gable.
  for(const s of [-1,1])for(const i of [0,1]){
    const u=x+s*(i?.067:.049),h=i?1.071:1.009;
    emit('inPillow',u,h,v+.288,i?.137:.095,.093,.042,ink,linen);
    emit('inPillow',u,h+.013,v+.307,i?.104:.076,.069,.029,saffron,linen);
  }
  b(x,1.036,v+.322,.017,.105,.019,ink,metal);
  b(x-.416,-.522,v+.048,.105,.822,.112,pine);
  b(x-.673,.201,v,.433,.064,.33,pine);
  b(x-.706,-.668,v,.068,.87,.089,fir);
  flowers(K,x-.712,.265,v,sky,6);
  // A shallower second shelf carries a returned harvest crate.
  b(x-.001,-.177,v+.249,.867,.056,.492,walnut);
  for(const s of [-1,1])b(x+.334*s,-.672,v+.263,.066,.512,.069,fir);
  crate(K,x,-.12,v+.242,fir);
  for(let i=-2;i<=2;i++){
    const r=i===2?.109:.127;
    emit('inFruit',x+.115*i,.093,v+.23+[.032,-.074,.011,.081,-.013][i+2],r*.93,r,r,
      i%2?saffron:rose,linen,i*.491);
  }
  anchor(f,'seed exchange',x,v+.211,.712);
}
function shadeFrame(K,x,y,w,c){
  const {b,emit,lit}=K;
  // Fix to the existing blank spandrel, level the rail across the grade.
  b(x,y+.166,3.711,w-.049,2.449,.139,storm);
  for(let j=0;j<Math.floor(w/.18);j++)
    b(x-w/2+.124+j*.18,y+.207,3.801,.144,2.268,.057,shade(pine,.617+.21*(j%3)));
  for(const s of [-1,1]){
    const u=x+s*(w/2-.076);
    b(u,y-.219,4.965,.092,2.785,.099,c,metal);
    b(u,y-.221,4.965,.167,.439,.163,storm,metal);
    b(u,y+2.379,4.401,.084,.101,1.475,steel,metal);
  }
  b(x,y+2.411,4.943,w,.109,.124,c,metal);
  const n=Math.round(w/.351);
  for(let i=0;i<n;i++)
    emit('inAwning',x+w*((i+.5)/n-.5),y+2.263,4.441,w/n,.687,1.593,i%3?c:lime,linen);
  lit(x,y+2.373,4.943,w-.114,.043,.068,[1,.854,.588],2.32);
}
function stand(w,f,K){
  visit(w,f,'freshstand',-3.7,9.383,1.574,20,3,67);
  ramp(f,K);
  const {b,emit,roll}=K,x=-6.711;
  shadeFrame(K,x,.073,4.617,fir);
  for(const u of [x-1.882,x+.908])for(const v of [4.11,4.864])b(u,-.044,v,.104,.652,.116,steel,metal);
  const fruit=[rose,saffron,[.359,.502,.094],[.306,.113,.094]];
  for(let t=0;t<2;t++){
    const h=.529+.409*t,v=4.789-.573*t;
    b(x-.521,h-.064,v,2.983,.069,.582,fir,metal);
    for(const s of [-1,1])b(x-.521+1.325*s,.312,v,.048,h-.316,.053,storm,metal);
    for(let i=0;i<4;i++){
      const u=x-1.618+i*.728;
      crate(K,u,h,v,(i+t)%2?storm:fir);
      for(let j=0;j<4;j++)for(let q=0;q<3;q++){
        const z=v+(q-1)*.121;
        if(i===0&&j===3&&q===1)continue;
        emit('inFruit',u+(j-1.5)*.144+.024*roll(),h+.176+.054*(2-q)+roll()*.029,z,
          .144,.149,.137,shade(fruit[(i+t*2)%4],.729+.371*roll()),china,.42*roll(),roll(),47);
      }
      b(u,h+.082,v+.236,.189,.096,.014,paper,linen);
      b(u,h+.145,v+.246,.119,.013,.012,storm,linen);
      b(u,h+.111,v+.246,.056,.014,.012,rose,linen);
    }
  }
  b(x+1.551,.371,4.476,.964,.123,1.11,honey);
  for(const s of [-1,1])b(x+1.552+.342*s,-.148,4.476,.081,.528,.839,walnut);
  for(const s of [-1,1])for(const q of [-1,1])
    flowers(K,x+1.563+s*.226,.495,4.468+q*.232,q===s?porcelain:fir,7);
  b(x-.381,1.615,3.916,2.846,.611,.099,pine);
  b(x-.381,1.658,3.973,2.751,.532,.035,fir);
  for(let j=0;j<3;j++){
    const u=x-1.288+j*.909;
    emit('inFruit',u,1.783,4.016,.262,.259,.081,fruit[j],china);
    emit('inBlade',u+.063,2.004,4.023,.131,.111,.142,leaf,8207,PI/2);
    b(u,1.714,4.011,.315,.022,.017,lime,linen);
  }
  anchor(f,'farm boxes',x-.522,4.943,.846);
  anchor(f,'flower buckets',x+1.633,4.731,.687);
}
function returns(w,f,K){
  visit(w,f,'cratepass',4.732,9.734,1.57,-9,2,67);
  ramp(f,K);
  const x=6.577,{b,cyl,emit}=K;
  shadeFrame(K,x,-.231,4.109,rose);
  b(x,.781,4.209,3.766,.095,.691,steel,metal);
  b(x,.868,4.211,3.788,.031,.72,lime,china);
  for(const s of [-1,1])b(x+s*1.776,-.362,4.26,.064,1.161,.551,storm,metal);
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*.807;
    for(const s of [-1,1])cyl(u+s*.234,-.348,4.289,.096,.258,storm);
    b(u,-.113,4.291,.729,.056,.621,steel,metal);
    for(let j=0;j<(i%3)+1;j++)crate(K,u,-.053+j*.215,4.29,[fir,sky,storm][(i+j)%3]);
  }
  // A pass shelf for packed orders and a return dolly below it.
  for(let i=0;i<3;i++){
    const u=x-1.251+.529*i;
    b(u,.899,4.216,.396,.371,.298,paper,linen);
    b(u,1.261,4.222,.431,.061,.236,honey,linen);
    b(u,.954,4.368,.162,.128,.013,rose,linen);
    b(u,1.012,4.376,.09,.016,.009,lime,linen);
    b(u,1.169,4.366,.128,.126,.006,porcelain,linen);
    b(u,1.231,4.373,.071,.016,.008,storm,linen);
  }
  b(x+.872,1.061,3.928,1.287,.789,.088,storm,metal);
  for(let j=0;j<4;j++){
    b(x+.86,1.209+.151*j,3.979,1.089,.083,.017,steel,metal);
    b(x+.485,1.23+.151*j,3.996,.167,.034,.019,lime,metal);
    b(x+1.292,1.23+.151*j,3.996,.079,.036,.019,j<2?leaf:saffron,metal);
  }
  anchor(f,'boxed pickup',x-.699,4.33,1.025);
  anchor(f,'return dolly',x+.343,4.578,.35);
}
