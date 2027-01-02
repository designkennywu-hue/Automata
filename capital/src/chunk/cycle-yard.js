// A cargo cycle works opposite Paper & Ink, serving the upper market.
// Lewes hill shops and cargo delivery are references for the use only.
// https://getbikery.org/ • https://www.lewescycleshack.co.uk/workshop
// The cycle lift, parts counter and approach belong to this generated lot.
import {postYard} from './cycle-post.js';
import {letters} from './channel-letters.js';
import {lay} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {frame} from './room-sites.js';
import {roomEnvelope} from '../room-camera.js';
import {kit,metal,wood,brass,stone,plaster,linen,tile,ink,steel,
  bronze,walnut,honey,lamp,paper,shade} from './room-kit.js';
import {register} from './property.js';
import {glazing} from './vale-glass.js';
import {cycleStand} from './cycle-stand.js';
import {cycleBench} from './cycle-bench.js';

const {PI,sin,cos,abs,hypot}=Math;
const cove=[.032,.132,.118],cream=[.748,.677,.499],lead=[.085,.108,.116],
  gravel=[.222,.207,.165],rust=[.653,.121,.034],lime=[.523,.477,.357],
  brassLeaf=[.749,.493,.155],joist=[.211,.099,.046],enamel=[.08,.205,.174];
const centre=-2.26,span=3.794,left=centre-span/2,right=centre+span/2;
const W=.965,L=-5.612,back=-8.5;
const landing=.38,toe=4.816,half=1.781;

function ramp(f,A){
  // The shop floor is level. The lane drops in two directions. Measure
  // the two ends of the toe separately, then blend out the crossfall at
  // the doors. The same triangles are used by physics and rendering.
  const {heights:[y0,y1]}=f;
  const z=t=>landing+(toe-landing)*t;
  const depth=(u,t)=>(y0+(y1-y0)*(.5+(u-centre)/(2*half)))*t*(1+.41*(1-t)*(2*t-1));
  const p=(u,t,dy=0)=>[u,depth(u,t)+dy,z(t)];
  const body=[],edge=[],paint=[],course=[];
  function ribbon(F,x0,x1,y,t,T){
    const a=p(x0,t,y),b=p(x0,T,y),c=p(x1,T,y),d=p(x1,t,y);
    quad(F,[a,b,c,d],[0,1,0]);
  }
  // Separate narrow stone margins and two brass feather strips.
  for(let i=0;i<16;i++){
    const t=i/16,T=(i+1)/16;
    // Keep the crossfall interpolation error below the depth of
    // the housekeeping joints. A single twisted quad loses its seams.
    for(let j=0;j<8;j++){
      const u=centre-half+j*half/4;
      ribbon(body,u,u+half/4,0,t,T);
    }
    for(const s of [-1,1]){
      const x=centre+s*half,X=x+s*.119,a=p(x,t),b=p(x,T),c=p(X,T),d=p(X,t);
      for(const q of [a,b,c,d])q[1]+=.018;
      quad(edge,[a,b,c,d],[0,1,0]);
      quad(edge,[d,c,[X,-.976,c[2]],[X,-.976,d[2]]],[s,0,0]);
      quad(edge,[a,b,[x,-.958,b[2]],[x,-.958,a[2]]],[-s,0,0]);
      ribbon(paint,x-.071*s,x-.046*s,.003,t,T);
    }
    if(i>0&&i%3===0)ribbon(course,centre-half+.071,centre+half-.071,.004,t,t+.009);
    if(i===13){
      // Transverse slot drain at the foot. The bars follow the fall
      // across the lane instead of meeting it at one flat elevation.
      ribbon(course,centre-half+.108,centre+half-.108,.005,t+.006,t+.051);
      for(let j=-17;j<=17;j++){
        const u=centre+j*.093;
        ribbon(edge,u-.016,u+.016,.012,t+.004,t+.053);
      }
    }
  }
  for(const [name,F,col,m] of [['cyclePitch',body,gravel,stone],['cycleCoping',edge,lime,stone],
    ['cycleInlet',paint,brassLeaf,brass],['cycleSeam',course,lead,metal]]){
    lay(name,F);A.emit(name,0,0,0,1,1,1,col,m,0,.416,330);
  }
  // Stop short of the two hinges. A sill set into the horizontal landing
  // meets the apron at the same datum as the workshop.
  A.b(centre,-.737,.19,span+.005,.737,.38,lime,stone);
  // Cap both joins. Float32 placement at this northing can leave a
  // sub-millimetre crack between the independent slab and pitched mesh.
  A.b(centre,-.018,.032,3.663,.026,.135,bronze,brass);
  A.b(centre,-.021,landing,half*2,.026,.054,steel,metal);
  f.riseAt=v=>depth(centre,Math.max(0,Math.min(1,(v-landing)/(toe-landing))));
}

function shell(w,f,K,A,host){
  const {i,foundation,length,depth,H}=host;
  const D=w.data,colour=Array.from(D.slice(i+8,i+11));
  // Crown Hill's uppermost storey remains a solid model. The flat, stair
  // and front and rear sashes below it share the original exterior line.
  const soffit=host.facade.y+6.36;
  D[i+5]-=soffit-D[i+1];
  D[i+1]=soffit;
  D[foundation+5]=f.y-.111-D[foundation+1];
  const {b,lit}=K,cap=H+.122;
  const mass=(a,d,v,V)=>A.b((a+d)/2,-.111,(v+V)/2,d-a,cap+.111,V-v,colour,stone,0,.428,460);
  mass(-length/2,L,back,0);mass(W,1.155,back,0);
  mass(-length/2,length/2,-depth,back);
  mass(L,left,-.259,0);mass(right,W,-.259,0);
  b(centre,2.988,-.126,span,cap-2.988,.252,colour,stone);
  b((W+L)/2,H,-4.292,W-L+.014,.126,8.501,cream,plaster);
  // Tuck the slab edge behind the masonry and under the sill plate.
  // A flush end face here flickers from both street approaches.
  b((W+L)/2,-.112,-4.2595,W-L,.112,8.481,[.311,.31,.255],stone);
  // Retaining curb and raised parts store along the uphill party wall.
  b(.426,0,-4.41,1.078,.237,8.302,lead,stone);
  b(-.327,0,-7.608,.432,.219,1.784,lead,stone);
  b(-.523,.219,-7.608,.038,.009,1.756,brassLeaf,brass);
  b(.382,.237,-6.743,.978,.008,.044,brassLeaf,brass);
  b(-.326,.219,-6.736,.398,.008,.04,brassLeaf,brass);
  for(const s of [-1,1]){
    const x=s<0?L+.039:W-.039;
    b(x,0,-4.383,.078,1.347,8.24,cove,tile);
    b(x,1.347,-4.378,.086,.069,8.231,honey,wood);
    b(x,1.416,-4.374,.08,H-1.423,8.224,cream,plaster);
  }
  b(-2.33,0,-8.489,6.431,1.328,.022,cove,tile);
  b(-2.33,1.328,-8.49,6.432,H-1.33,.02,cream,plaster);
  // Ceiling beams sit above, and serve, the stations rather than
  // producing a drop ceiling through the residential bay next door.
  for(let i=0;i<7;i++){
    const v=-.523-i*1.253;
    b(-2.313,H-.216,v,6.572,.216,.148,shade(joist,.93+.063*(i%3)),wood);
    for(const x of [-5.438,.793])b(x,H-.419,v,.235,.206,.196,joist,wood);
    if(i%2===1){
      b(-2.251,H-.334,v,2.928,.121,.23,lead,metal);
      lit(-2.251,H-.364,v,2.811,.031,.171,[1,.899,.725],1.785);
    }
  }
  for(const x of [-4.969,.359]){
    b(x,H-.297,-4.409,.043,.043,8.211,bronze,brass);
    for(let j=0;j<4;j++)b(x,H-.307,-.523-j*2.506,.069,.108,.077,steel,metal);
  }
  const g=glazing(w,f);
  g.end(left+.088,right-.088,2.461,2.957,2.957,.046,1);
  g.finish(0);
  for(const [x,v,r] of [[-2.68,-.744,4.082],[-4.08,-4.237,3.767],[-2.398,-6.793,3.659],[-.748,-3.174,3.704]])
    K.point(x,H-.434,v,r,[1,.856,.659],1.938);
}
function doors(f,A){
  const {b,lit,cyl}=A;
  for(const s of [-1,1]){
    const x=centre+s*(span/2+.082);
    b(x,-.724,.083,.193,3.965,.281,lime,stone);
    b(x,.023,.194,.139,2.962,.113,cream,wood);
    b(x,-.726,.136,.214,.913,.327,lead,stone);
    b(x,2.883,.143,.26,.164,.304,cream,stone);
    // Hinged pairs park either side of a 3.29 m clear entrance.
    for(let j=0;j<2;j++){
      const u=centre+s*(span/2-.085-.109*j),z=.612-j*.039;
      b(u,.041,z,.094,2.341,.948,cove,wood);
      for(let k=0;k<5;k++){
        const t=z+(k-2)*.178;
        b(u-.05*s,.116,t,.027,2.192,.162,shade(enamel,.851+.042*k),wood);
      }
      for(const y of [.297,1.105,2.015]){
        b(u-.064*s,y,z,.055,.104,.904,walnut,wood);
        b(u-.089*s,y+.015,z,.025,.069,.823,lead,metal);
        for(const t of [-.334,.334])b(u-.102*s,y+.039,z+t,.021,.033,.038,bronze,brass);
      }
    }
    for(const y of [.19,.876,1.738,2.115])cyl(x-.153*s,y,.169,.068,.134,bronze,brass);
    b(x-.407*s,1.007,.892,.107,.238,.042,bronze,brass);
    b(x-.465*s,1.034,.886,.03,.182,.044,lead,metal);
  }
  for(const h of [2.375,2.937])b(centre,h,.081,span,.085,.17,cove,wood);
  for(let j=-4;j<=4;j++)b(centre+j*.464,2.457,.098,.052,.481,.119,cove,wood);
  b(centre,3.008,.199,4.391,.282,.477,joist,wood);
  b(centre,3.271,.26,4.517,.091,.656,lead,metal);
  lit(centre,2.976,.318,2.1,.034,.083,lamp,1.374);
}
// Oil and air stay at the dirty side of the room. The front-wheel
// inspection remains on a paper-covered surface across the clean aisle.
function liftTools(f,K){
  const {b,cyl,emit}=K;
  const t=-3.183,y=1.916,x=-5.279;
  b(-5.493,y-.183,t,.099,.366,.554,joist,wood);
  b(-5.344,y-.043,t,.34,.086,.095,steel,metal);
  const coil=[],rim=[],hose=[];
  for(let i=0;i<5;i++)hoop(coil,x-.032*i,y,t,.226,.018,20);
  for(const a of [x+.034,x-.162]){
    hoop(rim,a,y,t,.272,.023,24);
    for(let i=0;i<6;i++){
      const q=i*PI/3;
      tube(rim,[[a,y,t],[a,y+.266*cos(q),t+.266*sin(q)]],.016,6);
    }
  }
  tube(rim,[[x-.172,y,t],[x+.071,y,t]],.048,10);
  tube(hose,[[x-.083,y+.011,t+.223],[x-.083,1.49,t+.244],[x-.079,.908,t+.224],
    [x-.071,.806,t+.157],[x-.064,.773,t+.031],[x-.072,.859,t-.079],
    [x-.078,1.107,t-.253],[x-.083,1.283,t-.305]],.014,6);
  for(const [name,F,c] of [['AirReel',rim,rust],['AirLine',hose,ink],['AirCoil',coil,lead]]){
    lay('cycle'+name,F);emit('cycle'+name,0,.019,-.002,1,1,1,c,metal,0,.714,62);
  }
  b(-5.364,1.239,t-.352,.344,.058,.069,steel,metal);
  cyl(-5.349,1.268,t-.301,.046,.211,bronze,brass);
  const a=-3.66,v=-3.939;
  b(a,.003,v,.612,.021,.872,lead,metal);
  b(a,.024,v,.553,.006,.829,[.051,.045,.037],metal);
  for(const s of [-1,1]){
    b(a+s*.293,.024,v,.026,.037,.868,steel,metal);
    b(a,.024,v+s*.421,.578,.037,.024,steel,metal);
  }
  b(-5.461,2.371,-4.921,.139,.576,1.519,joist,wood);
  b(-5.377,2.416,-4.921,.039,.485,1.424,cove,metal);
  letters('LIFT');
  emit('valeLIFT',-5.356,2.489,-4.713,.746,.324,.019,cream,metal,PI/2,.93,55);
  b(-5.341,2.474,-5.413,.021,.334,.278,brassLeaf,brass);
  b(-5.318,2.512,-5.416,.027,.262,.056,ink,metal);
  b(-5.315,2.728,-5.368,.028,.042,.064,ink,metal);
  f.mark('Air line',-5.305,t-.306,1.313);
  f.special.cyclelift=[-3.078,-1.758,1.512,41,3,63];
}

// Turn the returns desk along the party wall and hang the spare tyres
// above the stone upstand to keep the entire centre aisle free.
function store(f,K){
  const {b,cyl,emit,lit}=K;
  const slip=[.841,.464,.106],bottle=[.143,.355,.289],paint=[.642,.184,.048];
  b(-.671,.029,-1.844,.806,.898,1.994,walnut,wood);
  b(-.671,.927,-1.844,.947,.086,2.117,honey,wood);
  b(-.671,1.013,-1.844,.923,.01,2.092,[.484,.236,.119],wood);
  for(const s of [-1,1]){
    b(-.674,.106,-1.844+s*.989,.722,.756,.055,enamel,wood);
    b(-.685,.157,-1.844+s*1.021,.564,.654,.032,cove,wood);
  }
  for(let i=0;i<3;i++){
    const v=-1.215-.63*i;
    b(-1.083,.139,v,.035,.691,.597,enamel,wood);
    b(-1.107,.209,v,.026,.534,.495,cove,wood);
    b(-1.125,.462,v,.016,.018,.403,brassLeaf,brass);
  }
  b(-1.114,.088,-1.843,.077,.07,2.012,bronze,brass);
  b(-1.069,.857,-1.845,.082,.041,2.035,bronze,brass);
  // Repair docket, carbon book, pencil, countertop brass bell and till.
  b(-.813,1.023,-1.602,.332,.022,.269,cove,linen);
  b(-.815,1.045,-1.602,.294,.012,.241,paper,linen);
  for(let i=0;i<7;i++)b(-.896+.029*i,1.057,-1.603,.004,.002,.194,lead,metal);
  b(-.665,1.056,-1.602,.041,.013,.118,steel,metal);
  b(-.827,1.023,-1.389,.185,.01,.013,slip,wood,.102);
  cyl(-.803,1.023,-1.094,.131,.022,ink);
  cyl(-.803,1.045,-1.094,.117,.042,bronze,brass);
  cyl(-.803,1.087,-1.094,.093,.017,brassLeaf,brass);
  cyl(-.803,1.104,-1.094,.017,.025,steel);
  cyl(-.803,1.129,-1.094,.039,.011,bronze,brass);
  b(-.557,1.023,-2.332,.412,.134,.529,lead,metal);
  b(-.54,1.157,-2.332,.328,.027,.427,steel,metal);
  b(-.439,1.184,-2.332,.068,.204,.332,lead,metal);
  b(-.473,1.219,-2.332,.009,.131,.288,ink,metal);
  for(let j=0;j<3;j++)lit(-.479,1.278,-2.386+j*.059,.005,.036,.042,[.308,.804,.63],1.427);
  K.mug(-.433,1.023,-1.22,enamel);
  f.mark('Repair docket',-.811,-1.602,1.06);
  // Customer keys sit below the labelled rim rail. Trays are organized
  // by incoming bike, with paper tags matching the numbered key hooks.
  b(.842,1.501,-1.912,.094,1.214,2.503,joist,wood);
  b(.775,1.575,-1.91,.056,1.077,2.371,cove,wood);
  for(let i=0;i<2;i++)for(let j=0;j<8;j++){
    const v=-.938-.282*j,y=1.992+i*.442;
    b(.713,y,v,.104,.026,.023,brassLeaf,brass);
    if((i*3+j)%5===0)continue;
    b(.681,y-.117,v,.016,.133,.019,bronze,brass);
    b(.66,y-.188,v,.021,.14,.088,[paper,slip,paint][(i+j)%3],linen);
    b(.646,y-.144,v,.011,.039,.019,steel,metal);
  }
  b(.646,2.661,-1.912,.533,.052,2.611,honey,wood);
  lit(.461,2.633,-1.912,.056,.028,2.051,lamp,1.57);
  for(let j=0;j<3;j++){
    const v=-3.949-j*1.004;
    b(.496,.237,v,.739,1.193,.948,walnut,wood);
    b(.455,1.43,v,.832,.061,.98,honey,wood);
    for(let i=0;i<4;i++){
      const y=.322+i*.269;
      b(.124,y,v,.096,.238,.875,shade(enamel,.89+.04*i),wood);
      b(.067,y+.083,v,.026,.078,.184,bronze,brass);
      b(.05,y+.091,v,.015,.057,.136,paper,linen);
      for(const s of [-1,1])b(.045,y+.095,v+s*.283,.079,.032,.104,bronze,brass);
    }
    const x=.62-j*.033,h=2.312,r=.321-.028*(j%2);
    b(.656,h+r-.065,v,.51,.056,.064,steel,metal);
    b(.426,h+r-.062,v,.039,.117,.052,bronze,brass);
    for(let k=0;k<2;k++){
      const name='cycleRubber'+(j%2);
      if(j<2&&k===0){
        const tyre=[];hoop(tyre,0,0,0,r,.028,24);lay(name,tyre);
      }
      emit(name,x+k*.091,h,v,1,1,1,k===1?ink:[ink,walnut,ink][j],metal,0,.745,62);
    }
    b(x-.004,h-r-.046,v,.086,.097,.086,j%2?slip:cream,linen);
    for(let i=0;i<=j;i++){
      const t=v+.19-.204*i;
      cyl(.448,1.491,t,.116,.194,[bottle,paint,cream][(i+j)%3]);
      cyl(.448,1.685,t,.118,.016,steel);
      cyl(.448,1.701,t,.061,.033,ink);
      b(.448,1.717,t+.068,.018,.013,.086,rust,metal);
      b(.389,1.546,t,.008,.054,.073,cream,linen);
    }
  }
  b(.829,1.851,-4.962,.098,.093,3.169,joist,wood);
  b(.831,2.569,-4.962,.103,.141,3.167,joist,wood);
  f.mark('Tyre stock',.464,-4.94,2.283);
  // Lidded cases ready to go back to Paper & Ink, visible from the lane.
  for(let j=0;j<2;j++){
    const x=-5.047,z=-1.759+j*.723;
    b(x,0,z,.834,.123,.707,joist,wood);
    const n=j===0?3:2;
    for(let i=0;i<n;i++){
      const y=.123+.291*i;
      b(x,y,z,.751,.278,.552,honey,wood);
      b(x,y+.278,z,.777,.013,.57,walnut,wood);
      for(const s of [-1,1]){
        b(x+.338*s,y,z,.049,.287,.588,joist,wood);
        b(x+.344*s,y+.279,z,.047,.017,.598,bronze,brass);
      }
      b(x,y+.038,z+.281,.369,.146,.016,cove,metal);
      b(x+.384,y+.052,z,.021,.129,.25,paper,linen);
      b(x+.4,y+.133,z,.011,.014,.173,cove,metal);
      for(const s of [-1,1])b(x+.067*s,y+.068,z+.297,.119,.092,.018,paper,linen);
    }
  }
  f.mark('Book returns',-5.044,-1.037,.71);
  f.special.cycleparts=[-2.606,-2.691,1.59,-116,7,59];
  f.special.cyclestores=[-2.209,-3.313,1.581,-60,2,59];
}

// The sign faces both approaches along the lane. Cast ferrules at the
// crown carry the painted rim. The sign and the header share a brass line.
function hoop(F,x,y,z,r,gauge,n=32){
  tube(F,Array.from({length:n+1},(_,i)=>[x,y+r*cos(i*2*PI/n),z+r*sin(i*2*PI/n)]),gauge,8,true);
}
function sign(f,A){
  const {b,emit,lit}=A;
  b(centre,3.019,.442,4.228,.248,.019,cove,wood);
  for(const h of [3.033,3.241])b(centre,h,.453,4.113,.008,.009,brassLeaf,brass);
  for(const [name,x,width] of [['CROWN',-1.246,1.243],['HILL',-.006,.693],['CYCLES',1.188,1.423]]){
    letters(name);
    emit('vale'+name,centre+x,3.054,.452,width,.164,.013,cream,metal,0,.78,90);
  }
  const x=left-.598,h=2.727,z=.929;
  b(x,2.768,.046,.176,.737,.129,lead,metal);
  b(x,3.313,.735,.089,.084,1.437,lead,metal);
  for(const q of [-1,1]){
    b(x,3.157,z+q*.174,.041,.17,.039,bronze,brass);
    b(x,3.29,z+q*.174,.115,.129,.054,brassLeaf,brass);
  }
  const rim=[],hub=[];
  tube(rim,[[x,2.878,.105],[x,3.326,.559]],.032);
  hoop(rim,x,h,z,.456,.053);
  hoop(hub,x,h,z,.4,.023);
  hoop(hub,x,h,z,.131,.021);
  for(let k=0;k<14;k++){
    const a=k*PI/7;
    tube(hub,[[x,h+.064*cos(a),z+.064*sin(a)],[x,h+.395*cos(a+.238),z+.395*sin(a+.238)]],.01,5);
  }
  tube(rim,[[x-.09,h,z],[x+.09,h,z]],.079,16);
  for(const s of [-1,1])box(hub,Math.min(x+.09*s,x+.103*s),h-.039,z-.039,Math.max(x+.09*s,x+.103*s),h+.039,z+.039);
  lay('cycleBlade',rim);lay('cycleSun',hub);
  emit('cycleBlade',0,0,0,1,1,1,cove,metal,0,.399,166);
  emit('cycleSun',0,0,0,1,1,1,brassLeaf,brass,0,.793,166);
  // Hand-painted repair board on the solid return, tucked behind the open leaf.
  b(x,.884,.057,.658,.905,.179,cove,wood);
  b(x,.928,.149,.58,.807,.026,cream,metal);
  b(x,1.787,.121,.713,.055,.29,lead,metal);
  lit(x,1.768,.214,.496,.021,.046,lamp,1.14);
  for(const [name,h,width] of [['CYCLE',1.509,.466],['REPAIRS',1.378,.502],['HIRE',1.119,.354]]){
    letters(name);emit('vale'+name,x,h,.163,width,.104,.008,cove,metal,0,.564,38);
  }
  b(x,1.296,.167,.417,.012,.009,rust,metal);
  f.special.cyclebadge=[-7.014,2.724,1.622,-48,-16,56];
}

export function cycleWorks(w,batches,start){
  const host=w.cycleBay;
  if(!host)return start;
  const {facade,gap}=host;
  const f=frame(facade.x,facade.y-gap,facade.z,facade.a),H=host.H;
  const S={type:'repair',biome:'town',accent:cove,variant:1,flip:1,offset:centre,frontEdge:0,H};
  const K=kit(f,793,S),A=kit(f,794,{...S,frontEdge:-100,H:-1});
  Object.assign(f,{type:'repair',title:'Crown Hill Cycles',layout:'Cargo lift and wheel room',
    keys:['cyclegate','cycleaisle','cycleback'],looks:[],heights:host.ends.map(y=>y-f.y),
    // Symmetric distance bound about the original host, not usable area.
    volume:{center:-4.25,w:11.34,d:8.5,H,back},
    route:[[centre,.29],[centre,-1.446],[centre,-4.008],[centre,-5.619]],
    special:{cyclegate:[centre,.29,1.65,0,7,79],cycleaisle:[-1.801,-1.292,1.534,11,9,75],
      cycleback:[centre,-5.619,1.65,7,11,77],cycleout:[-1.71,-3.559,1.544,167,5,66],
      cyclefront:[-1.393,8.051,1.393,9,-8,66],cyclecross:[-.245,5.696,1.153,18,-4,71]}});
  w.cycleWorks=f;
  register(f,'town',f.title,S);
  const [x,z]=f.at(centre,.125);
  Object.assign(f.property,{x,z,use:'Cargo cycle workshop',district:'Workshop Lane',
    work:'Collect the front wheel from the truing bench and return the bookshop carrier to the street bay.'});
  f.property.fixtures.length=0;
  f.mark('threshold',centre,.125);
  shell(w,f,K,A,host);ramp(f,A);doors(f,A);sign(f,A);store(f,K);
  liftTools(f,K);cycleStand(f,K);cycleBench(f,K);
  start=postYard(w,batches,start,f);
  delete f.mark;
  const [cx,cz]=f.at(-2.321,-3.42),origin=frame(cx,f.y,cz,f.a);
  const radius=roomEnvelope(origin,7.627,12.144,H),prev=w.cameraRadius;
  w.cameraRadius=p=>Math.min(prev?.(p)??.72,radius(p));
  w.places.push([f.title,...f.at(centre,.29),'cyclegate']);
  w.interiors.push(f);
  f.lights=new Float32Array(K.lamps);
  const names={cyclelift:'Lift and air line',cyclestamp:'Post yard',cargoframe:'Repair lift',wheeltrue:'Wheel jig',cyclefront:'Uphill bay',
    cycleout:'Looking out',cyclecross:'At the ramp',cycleparts:'Parts counter',cyclestores:'Service drawers',
    cyclebadge:'Wheel sign'};
  for(const [key,[u,v,y,a,pitch,fov]] of Object.entries(f.special)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+y,z,yaw:f.a*180/PI+a,pitch,fov,mood:'day',indoor:v<.4,dist:0};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id:key,key,label:names[key]||key});
  }
  for(const [part,r] of [[K,8.431],[A,11.36]]){
    for(const {mesh,near,rows} of part.groups.values()){
      w.draws.push({mesh,near,x:cx,y:f.y+1.726,z:cz,r,count:rows.length/12,first:start/12,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}

// Only cut a matching masonry body and the shallow plinth that
// actually carries it. Other seeds retain the existing folding doors.
export function selectCycleBay(w,terrain,facade,i){
  const D=w.data,foundation=i-12,length=D[i+4],depth=D[i+6];
  if(!terrain||length<11.72||depth<9.24||D[i+5]<7||foundation<0||
     hypot(...[0,2,3,4,6].map(k=>D[i+k]-D[foundation+k]))>.012||
     abs(D[foundation+1]+D[foundation+5]-facade.y)>.027)return false;
  const ends=[-1,1].map(q=>{
    const p=facade.at(centre+q*half,toe);
    return terrain.floor(...p,w.ground(...p),.36)+.009;
  });
  const gap=.425;
  if(ends.some(y=>!Number.isFinite(y)||y>facade.y-gap-.1||y<facade.y-1.44))return false;
  w.cycleBay={facade,i,foundation,length,depth,gap,H:3.124+gap,ends};
  return true;
}
