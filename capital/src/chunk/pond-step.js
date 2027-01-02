// Songrim. A single-storey home on the low park rise west of the Exchange.
// The small Chebu-dong house suggested a raised timber court and screened
// windows. Ssanghuijae suggested fitting short, different rooms to common
// crossbeam bays. The curved roofs and workroom plan are drawn for this site.
// https://www.aurum.re.kr/Bits/BuildingDoc.aspx?mm=4&num=9424&ss=1
// https://djharch.com/home/project/ssanghuijae/
// https://magazine.brique.co/project/o-heje-architecture-_hanok-c/
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,plaster,stone,metal,wood,parquet,tile,linen,china,brass,glow,steel,
  paper,mist,walnut,bronze,porcelain,honey,green,lamp,ink,rust,shade} from './room-kit.js';
import {lay,MESH} from '../meshes.js';
import {quad,box,tube} from './under-base.js';

const {PI,sin,cos,abs}=Math;
const enamel=[.093,.166,.174],nickel=[.463,.469,.436],stoneware=[.768,.661,.534];
const chalk=[.794,.734,.606],glaze=[.539,.728,.591],oak=[.47,.266,.138],cedar=[.31,.135,.055],
  clay=[.368,.143,.074],lacquer=[.092,.037,.023],basalt=[.082,.085,.098],slate=[.119,.149,.171],
  flint=[.321,.332,.329],indigo=[.027,.105,.147],teal=[.041,.218,.191],lake=[.126,.271,.305],
  loam=[.152,.118,.075],mulberry=[.298,.049,.086],linenBlue=[.097,.253,.296],
  straw=[.674,.477,.207],cream=[.855,.842,.747],white=[1,.868,.664],led=[.263,.937,.784];
const west=-PI/2, landing=5.684, rise=.766, run=1.96, stairHead=5.996, side=5.18, back=-4.211;

// Both eaves and ridge rise toward the corners. Tile rolls follow the
// changing pitch and end in round caps, rather than passing through a
// straight fascia. Use one roof kit per span, mirrored for the two wings.
function roofShapes(){
  if(MESH.inSongMain)return;
  function shape(name,L,D,H,n,wall){
    const tile=[],soffit=[],timber=[],rolls=[],ends=[];
    const sag=(x,z)=>.169+.122*(2*x/L)**4+.137*(2*x/L)**4*(2*z/D)**2;
    const Y=(x,z)=>sag(x,z)+H*Math.max(0,1-abs(2*z/D))**1.65;
    const p=(x,z,h=0)=>[x,Y(x,z)+h,z];
    const X=j=>L*(j/12-.5),Z=j=>D*(j/10-.5);
    for(let i=0;i<12;i++){
      const x=X(i),a=X(i+1);
      for(let j=0;j<10;j++){
        const z=Z(j),d=Z(j+1);
        for(const t of [0,-.099])quad(t?soffit:tile,
          [p(x,z,t),p(a,z,t),p(a,d,t),p(x,d,t)],[0,t?-1:1,0]);
      }
      for(const s of [-1,1]){
        const z=s*D*.5;
        quad(tile,[p(x,z),p(a,z),p(a,z,-.099),p(x,z,-.099)],[0,0,s]);
      }
    }
    for(const s of [-1,1]){
      const x=s*L/2,u=s*wall;
      for(let j=0;j<10;j++){
        const z=Z(j),d=Z(j+1);
        quad(tile,[p(x,z),p(x,d),p(x,d,-.099),p(x,z,-.099)],[s,0,0]);
        for(const q of [s,-s]){
          const face=u+(q===s?0:-.107*s);
          quad(ends,[[face,-.208,z],p(face,z,-.064),p(face,d,-.064),[face,-.208,d]],[q,0,0]);
        }
      }
      tube(timber,Array.from({length:11},(_,j)=>p(x-.028*s,Z(j),-.145)),.067,6);
    }
    for(let j=0;j<=n;j++){
      const x=(L-.126)*(j/n-.5);
      tube(rolls,Array.from({length:11},(_,i)=>p(x,Z(i),.013)),.054,5);
      if(j%2===0)tube(timber,Array.from({length:11},(_,i)=>p(x,Z(i)*.981,-.145)),.071,6);
      for(const s of [-1,1]){
        const z=s*D/2;
        const a=k=>[x+.056*cos(k*PI/3),Y(x,z)+.013+.056*sin(k*PI/3),z+s*.014];
        for(let k=0;k<6;k+=2)quad(rolls,[[x,Y(x,z)+.013,z+s*.014],a(k),a(k+1),a(k+2)],[0,0,s]);
      }
    }
    const crown=Array.from({length:13},(_,j)=>p(X(j),0,.066+.11*(2*X(j)/L)**8));
    tube(rolls,crown,.151,8);
    // Keep parts in a single common, unscaled local frame.
    for(const [id,F] of [['',tile],['Edge',rolls],['Eaves',timber],['Beam',soffit],['End',ends]])lay(name+id,F);
  }
  shape('inSongMain',11.87,5.574,1.372,48,5.09);
  shape('inSongWing',4.71,4.648,.946,20,1.614);
  // Narrow lattice panels are drawn from inside and outside.
  const panel=[];
  for(const u of [-.47,.47])box(panel,u-.027,0,-.5,u+.027,1,.5);
  for(const y of [.02,.122,.94,.982])box(panel,-.468,y-.012,-.444,.468,y+.012,.444);
  for(let k=0;k<5;k++)box(panel,-.339+.163*k,.125,-.101,-.316+.163*k,.939,.102);
  for(const y of [.216,.318,.731,.823])box(panel,-.468,y-.006,-.127,.468,y+.006,.136);
  lay('inSongLattice',panel);
  // Soft garden forms share a small silhouette mesh. Keep the more
  // expensive upholstery mesh only for the room's soft furniture.
  const pebble=[];
  for(let j=0;j<8;j++)for(const [y,t,r,s] of [[0,.224,.293,.497],[.224,.761,.497,.496],[.761,1,.496,.291]]){
    const at=(k,h,d)=>[d*sin(k*PI/4),h,d*cos(k*PI/4)],a=(j+.5)*PI/4;
    quad(pebble,[at(j,y,r),at(j+1,y,r),at(j+1,t,s),at(j,t,s)],[sin(a),0,cos(a)]);
    for(const k of [-1,1])if((k===-1&&y===0)||(k===1&&t===1)){
      const h=k>0?t:y,d=k>0?s:r,q=at(j+1,h,d);
      quad(pebble,[[0,h,0],at(j,h,d),q,q],[0,k,0]);
    }
  }
  lay('inSongPebble',pebble);
}

function roofs(K){
  const {b,emit}=K;
  function roof(name,x,y,z,angle){
    for(const [id,c,m,range] of [['',basalt,stone,670],['Edge',slate,stone,295],['Beam',oak,wood,670],
      ['Eaves',cedar,wood,215],['End',chalk,stone,670]]){
      emit(name+id,x,y,z,1,1,1,c,m,angle,.217,range);
    }
  }
  roof('inSongMain',0,3.331,-2.04,0);
  b(0,2.93,-2.036,10.384,.203,4.231,chalk,stone);
  for(const v of [-4.143,-2.051,-.011])b(0,2.776,v,10.711,.264,.184,cedar);
  for(const x of [-5.066,-2.61,-.7,2.059,5.066]){
    b(x,2.699,-2.05,.217,.235,4.618,walnut);
    b(x,3.024,-2.05,.198,1.271,.228,cedar);
  }
  for(let i=-15;i<=15;i++)b(i*.332,2.891,-2.053,.068,.087,4.041,oak);
  for(const s of [-1,1]){
    const x=3.507*s;
    roof('inSongWing',x,3.057,1.94,PI/2);
    b(x,2.763,1.697,3.361,.183,3.814,chalk,stone);
    for(const z of [3.536,1.76,.025])b(x,2.613,z,3.812,.191,.157,walnut);
    for(const u of [1.926,5.037])b(s*u,2.716,1.793,.159,.316,4.204,cedar);
    for(let j=0;j<9;j++)b(x,2.745,.239+.382*j,3.337,.048,.078,oak);
    b(x,2.787,3.605,4.078,.242,.186,cedar);
    b(x,3.006,3.585,.168,1.133,.188,walnut);
    for(const q of [-1,1]){
      b(x+q*.776,2.987,3.586,.105,.52,.144,cedar);
      b(x+q*1.47,2.678,3.636,.354,.145,.339,oak);
      b(x+q*1.47,2.813,3.645,.458,.112,.372,cedar);
    }
    b(s*5.103,2.956,-2.037,.215,.253,4.291,walnut);
    b(0,3.101,-2.04+s*2.083,10.409,.358,.114,walnut);
  }
}

function garden(f,K){
  const {b,emit,cyl,lit,plant}=K;
  // Five slate treads take the low path to a granite shoe landing.
  // The mast beside the left wing and the pond path stay in place.
  const n=5,t=run/n;
  f.flights=[{x:0,y:-rise,z:stairHead+run,w:2.772,rise,run,dir:-1,n}];
  for(let i=0;i<n;i++){
    const z=stairHead+(i+.5)*t,y=-i*rise/n;
    b(0,-1.075,z,2.774,1.032+y,t+.001,slate,stone);
    b(0,y-.057,z,2.827,.057,t+.004,flint,stone);
    b(0,y-.038,z+t*.5+.007,2.713,.016,.018,bronze,brass);
    for(const q of [-1,1]){
      b(q*1.502,-1.074,z,.209,1.17+y,t-.002,basalt,stone);
      if(i%2===0)lit(q*1.394,y+.014,z,.02,.052,.207,lamp,1.42);
    }
  }
  b(0,-1.023,4.736,4.357,.987,2.52,basalt,stone);
  for(let i=-2;i<=2;i++)b(i*.865,-.042,4.739,.861,.042,2.512,shade(flint,1+.062*i),stone);
  // Central court has a dry cross strip, raised wood perimeter and
  // catchment gravel. A covered gate frames the entrance into the hall.
  b(0,-1.091,1.744,10.463,1.023,3.775,slate,stone);
  b(0,-.072,1.756,2.194,.069,3.592,[.463,.433,.371],tile|64);
  for(const q of [-1,1]){
    b(q*1.472,-.07,1.77,.734,.027,3.572,loam,stone);
    for(let i=0;i<7;i++){
      if(q<0&&i>1)continue;
      b(q*1.134,-.053,.264+.498*i,.067,.042,.493,basalt,stone);
      b(q*1.793,-.066,.267+.497*i,.091,.065,.488,flint,stone);
    }
    for(let j=0;j<(q<0?2:8);j++)emit('inSongPebble',q*(1.403+.089*sin(j*7)),-.052,.216+.421*j,
      .311+.12*cos(j*4),.083+.027*(j%3),.312,shade(flint,.76+.078*(j%4)),stone,.59*j);
    b(q*3.515,-.069,1.713,3.335,.069,3.751,oak,parquet);
    b(q*3.657,-1.052,3.998,3.132,.727,.826,slate,stone);
    b(q*3.657,-.344,3.981,3.167,.079,.847,flint,stone);
    for(let i=0;i<7;i++)b(q*(2.364+.431*i),-.258,3.966,.42,.042,.761,cedar);
  }
  // The privately owned side of the garden is screened from the path.
  for(const q of [-1,1]){
    b(q*(q<0?4.241:3.735),-1.127,4.828,q<0?2.191:3.204,1.69,.217,chalk,stone);
    b(q*(q<0?4.241:3.735),-1.117,4.927,q<0?2.193:3.206,1.136,.076,slate,stone);
    b(q*(q<0?4.241:3.735),.556,4.823,q<0?2.253:3.243,.076,.321,basalt,stone);
    for(const u of [q<0?3.213:2.213,5.207])b(q*u,-1.041,4.85,.244,1.822,.32,flint,stone);
    for(let i=0;i<(q<0?6:9);i++)b(q*(2.386+.33*i+(q<0?1.003:0)),-.82,4.977,.028,.843,.038,shade(steel,.58),metal);
    b(q*5.204,-1.051,4.366,.219,1.582,.897,slate,stone);
  }
  b(-2.615,-1.021,4.734,.892,.991,2.471,slate,stone);
  b(-2.623,-.037,4.725,.926,.036,2.482,flint,stone);
  b(-1.49,-.056,2.146,.735,.054,2.451,flint,stone);
  // Parcel slot and indoor hatch share the left-hand kitchen end bay.
  b(-2.466,.766,3.366,1.037,.093,.821,steel,metal);
  b(-2.471,1.51,3.396,1.067,.055,.624,walnut);
  for(const x of [-2.926,-2.018])b(x,.852,3.492,.062,.661,.209,bronze,brass);
  b(-2.453,.867,3.498,.551,.194,.339,straw,linen);
  b(-2.461,1.056,3.498,.115,.012,.344,paper,linen);
  b(-2.455,.972,3.673,.147,.052,.016,ink,metal);
  lit(-2.455,1.468,3.608,.801,.034,.076,white,1.79);
  lit(-2.038,1.003,3.623,.025,.344,.024,led,1.69);
  b(-1.867,.779,3.584,.196,.588,.131,slate,metal);
  lit(-1.868,1.086,3.662,.114,.152,.024,led,1.52);
  f.mark('kitchen hatch',-2.469,3.751,.86);
  for(const x of [-1.889,1.889]){
    b(x,.055,3.667,.167,2.572,.208,cedar);
    b(x,-.083,3.669,.248,.261,.268,flint,stone);
    b(x,2.172,3.661,.067,.287,.493,walnut);
    b(x,1.932,3.934,.23,.398,.22,lamp,glow,0,1.674);
    for(const y of [1.902,2.31])b(x,y,3.934,.27,.044,.253,slate,metal);
  }
  plant(-1.438,.004,.513,.709,teal);
  plant(1.508,.003,2.933,.682,clay);
  // A small ornamental pine is rooted outside the slot approach.
  const X=4.472,Z=4.115;
  emit('inPot',X,-.213,Z,.764,.619,.764,clay,china);
  cyl(X,.403,Z,.601,.026,loam,stone);
  emit('inSongBark',X,.408,Z,1,1,1,walnut,wood,0,.21,211);
  for(const [x,y,z,d] of limbs){
    for(let i=0;i<5;i++){
      const a=i*2.4,X1=x+d*.215*cos(a),Z1=z+d*.215*sin(a);
      emit('inSongPebble',X+X1,y+.298+.037*i,Z+Z1,d*.631,.16,d*.417,shade(green,.733+i*.161),8192+15,a,.451,144);
    }
  }
}
const limbs=[[-.46,.832,.071,.971],[.571,1.188,-.104,1.081],[-.527,1.651,.188,.832],[.103,2.019,.146,.928]];
function bark(){
  if(MESH.inSongBark)return;
  const F=[],p=[[0,0,0],[-.103,.415,.016],[.177,.911,.035],[-.16,1.438,.097],[.106,2.022,.147]];
  tube(F,p,t=>.088-.062*t,7);
  for(let i=0;i<3;i++)tube(F,[p[i+1],[(p[i+1][0]+limbs[i][0])*.55,limbs[i][1]-.127,limbs[i][2]],limbs[i]],t=>.052-.028*t,6);
  lay('inSongBark',F);
}

function timber(K){
  const {b,emit,lit}=K;
  function post(x,z,h=2.84){
    b(x,0,z,.227,.202,.229,flint,stone);
    b(x,.192,z,.164,h-.19,.172,cedar);
    b(x,h-.212,z,.296,.113,.288,oak);
    b(x,h-.11,z,.399,.092,.349,walnut);
  }
  // Timber joinery is an actual opening with high lintels, low sills,
  // half-slid paper screens and a clear view through the middle.
  function screen(x,z,w,y,h,s=0,opaque=false){
    const a=s*PI/2;
    emit('inSongLattice',x,y,z,w,h,.083,oak,wood,a,.35,177);
    if(opaque)b(x+.033*sin(a),y+.012,z+.033*cos(a),w-.041,h-.031,.029,paper,linen,a);
  }
  b(0,-1.103,-2.112,10.377,1.037,4.244,slate,stone);
  b(0,-.072,-2.112,10.345,.072,4.237,oak,parquet);
  b(0,0,-4.126,10.294,2.973,.187,chalk,plaster);
  b(0,.018,-4.016,10.166,.199,.073,walnut);
  for(const q of [-1,1]){
    b(q*5.073,0,-2.028,.211,2.954,4.153,chalk,plaster);
    b(q*4.974,.021,-2.027,.117,.214,4.021,cedar);
    b(q*5.071,0,1.79,.206,1.824,3.607,chalk,plaster);
    b(q*5.071,2.425,1.79,.206,.385,3.607,chalk,plaster);
    for(const z of [.358,1.794,3.121])screen(q*5.079,z,1.325,1.822,.613,-q,q>0);
    b(q*5.079,1.774,1.796,.289,.074,3.644,walnut);
    b(q*5.072,2.417,1.796,.264,.071,3.607,cedar);
    // Open timber wall at each wing, with privacy at lying eye height.
    const sill=q===1?1.223:.911;
    b(q*1.915,0,q<0?.537:1.762,.139,sill,q<0?.99:3.458,chalk,plaster);
    b(q*1.915,sill-.109,q<0?.537:1.762,.21,.122,q<0?1.019:3.492,walnut);
    b(q*1.915,2.494,1.762,.191,.25,3.496,oak);
    for(let j=0;j<(q<0?1:4);j++)screen(q*1.919,.47+.859*j,.852,sill,2.507-sill,q,j>1&&q>0);
    for(const z of [.018,q<0?1.039:1.815,3.471])post(q*1.915,z,2.737);
    for(const z of [-4.087,.018,3.476])post(q*5.079,z,z>0?2.695:2.934);
    b(q*3.517,2.425,3.487,3.097,.223,.186,walnut);
    const L=q===1?1.974:2.99,x=q*(L+5.079)/2,w=5.079-L;
    b(x,0,3.485,w,.748,.215,chalk,plaster);
    b(x,.718,3.485,w,.083,.294,walnut);
    for(let j=0;j<3;j++)screen(x+(j-1)*w/3,3.506,w/3-.009,.795,1.647,0,q===1||j===2);
    b(x,2.432,3.57,w,.051,.142,oak);
    b(x,.017,3.59,w,.083,.084,cedar);
    // Doors down the rear of the two wings.
    const d=q<0?3.259:3.448,edge=q<0?.786:.945;
    for(const u of [d-edge,d+edge])b(q*u,0,-.126,.084,2.614,.138,cedar);
    b(q*d,2.512,-.126,edge*2+.073,.141,.149,walnut);
    for(const [a,c] of [[1.955,d-edge-.026],[d+edge+.026,5.076]]){
      b(q*(a+c)/2,0,-.126,c-a,2.63,.132,chalk,plaster);
      b(q*(a+c)/2,.069,-.207,c-a,.224,.067,walnut);
    }
    screen(q*2.191,-.259,.542,.012,2.462,0,true);
    b(q*1.673,.009,0,.229,2.676,.136,chalk,plaster);
    screen(q*1.463,.022,.331,.017,2.531);
    b(q*1.297,.016,0,.058,2.548,.11,walnut);
    b(q*1.303,.827,.088,.063,.311,.06,bronze,brass);
    post(q*1.845,0,2.892);
  }
  b(-2.459,.014,3.486,.957,.74,.199,enamel,metal);
  b(-2.458,1.544,3.486,.954,.921,.155,chalk,plaster);
  b(0,2.581,-.02,3.84,.187,.232,cedar);
  b(0,.005,.072,2.637,.034,.138,bronze,brass);
  lit(0,2.642,.13,2.292,.031,.043,lamp,1.35);
  // Broad rear wall is inset into a row of deep, shadowed alcoves.
  for(const x of [-4.983,-2.601,.02,2.528,4.983]){
    b(x,.022,-4.247,.208,2.978,.169,walnut);
    b(x,-.733,-4.241,.305,.947,.296,flint,stone);
  }
  for(const y of [.318,2.56])b(0,y,-4.234,10.053,.149,.111,cedar);
  for(const x of [-5.079,5.079]){
    b(x,0,-2.004,.27,2.966,.164,walnut);
    b(x,.351,-2.127,.289,.123,4.132,walnut);
  }
}

// The service chase reaches the gable on the approach from Pond Optics.
// A raised strip carries the hood outlet and a sheltered row of crocks
// without mounting a public window behind the shower.
function serviceSide(K){
  const {b,cyl,emit,lit}=K;
  b(-5.207,2.728,-2.061,.16,.178,4.384,walnut);
  b(-5.201,2.922,-2.055,.142,1.736,.178,walnut);
  b(-5.225,.159,1.711,.105,.108,3.692,cedar);
  for(const z of [1.379,-2.833]){
    b(-5.208,-.299,z,.139,.396,1.171,slate,stone);
    b(-5.293,-.262,z,.045,.314,1.038,ink,metal);
    for(let k=0;k<6;k++)b(-5.328,-.249,z-.45+.184*k,.051,.283,.023,nickel,metal);
  }
  b(-5.203,1.836,-1.266,.085,.808,1.107,walnut);
  b(-5.26,1.886,-1.269,.038,.692,.978,ink,metal);
  for(let j=0;j<7;j++)b(-5.31,1.926+j*.094,-1.269,.112,.043,.982,cedar);
  b(-5.334,2.621,-1.267,.349,.088,1.269,slate,metal);
  cyl(-5.308,-.576,-3.841,.092,3.913,bronze,brass);
  for(let i=0;i<4;i++)b(-5.201,.048+.872*i,-3.841,.321,.072,.16,slate,metal);
  b(-5.616,-1.189,.61,.971,.881,3.941,basalt,stone);
  b(-5.619,-.318,.61,1.032,.127,3.984,flint,stone);
  b(-5.618,-.189,1.426,.722,.229,1.597,walnut);
  b(-5.618,.032,1.429,.767,.026,1.644,loam,stone);
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const a=i*2.391+j,h=.424+.124*sin(j+1);
    emit('inBlade',-5.646+.169*sin(a),.03,1.004+j*.468+.17*cos(a),.224,h,.527,
      shade(green,.77+.43*cos(i*1.642)),8192+15,a,.146,122);
  }
  for(const [z,h,d,c] of [[.18,.711,.587,clay],[-.416,.5,.454,walnut],[-.899,.577,.485,lacquer]]){
    emit('inPot',-5.642,-.189,z,d,h,d,c,china);
    cyl(-5.641,h-.239,z,d*1.047,.067,slate,china);
    cyl(-5.641,h-.178,z,d*.877,.062,c,china);
  }
  // Pantry opposite the stove. The refrigerator fronts the old service
  // recess instead of blocking the turn from the courtyard.
  b(-3.254,.022,-.436,1.217,2.401,.683,walnut);
  b(-3.463,.123,-.089,.747,1.958,.15,indigo,metal);
  b(-3.464,.172,.001,.695,.649,.063,steel,metal);
  b(-3.464,.86,.004,.695,1.191,.059,mist,metal);
  for(const y of [.641,1.018])b(-3.158,y,.059,.037,.175,.061,bronze,brass);
  b(-3.526,1.316,.048,.216,.261,.026,paper,linen,-.044);
  for(let j=0;j<4;j++)b(-3.551,1.348+.033*j,.064,.121+.017*cos(j),.012,.007,slate,linen);
  b(-3.501,1.554,.077,.054,.047,.021,clay,metal);
  for(const y of [.327,.871,1.38,1.933]){
    b(-2.894,y,-.033,.361,.042,.289,oak);
    K.bottle(-2.912,y+.046,-.011,y>1?teal:clay,.827);
  }
  lit(-3.294,2.223,-.093,1.003,.031,.046,lamp,1.441);
}

function kitchen(f,K){
  const {b,cyl,emit,mug,lit,bottle}=K;
  // Galley with a rice steamer, two cooking rings and a steel drainboard.
  b(-4.585,.019,1.63,.731,.837,3.326,shade(cedar,.926));
  b(-4.575,.858,1.641,.813,.066,3.336,flint,stone);
  for(let j=0;j<5;j++){
    const z=.266+j*.669;
    b(-4.21,.15,z,.044,.669,.649,j===0?ink:oak,j===0?metal:wood);
    b(-4.173,.706,z,.06,.036,.254,bronze,brass);
    if(j<2){
      cyl(-4.574,.925,z,.45,.018,ink);
      cyl(-4.574,.942,z,.384,.009,slate);
    }
  }
  cyl(-4.574,.952,.932,.353,.207,teal,metal);
  cyl(-4.574,1.158,.932,.382,.038,steel,metal);
  cyl(-4.574,1.195,.932,.096,.049,ink);
  for(const q of [-1,1])b(-4.574,1.112,.932+q*.193,.151,.03,.104,ink,metal);
  b(-4.876,.934,1.65,.042,.799,3.274,glaze,tile|128);
  b(-4.599,1.767,.609,.621,.159,1.275,steel,metal);
  b(-4.703,1.903,.61,.374,.866,.581,slate,metal);
  lit(-4.412,1.743,.621,.051,.027,1.103,white,2.023);
  b(-4.537,.925,2.153,.551,.025,.696,steel,metal);
  b(-4.545,.946,2.155,.49,.008,.637,ink,metal);
  cyl(-4.83,.929,2.153,.041,.362,nickel);
  b(-4.725,1.281,2.153,.248,.045,.048,nickel,metal);
  for(let j=0;j<7;j++)b(-4.549,.927,1.404+j*.053,.489,.023,.033,steel,metal);
  emit('inSeat',-4.544,.925,2.964,.463,.352,.499,cream,china);
  cyl(-4.544,1.264,2.964,.463,.044,steel);
  b(-4.298,1.071,2.966,.041,.096,.181,indigo,metal);
  for(let j=0;j<3;j++)bottle(-4.801,.932,1.341+j*.14,[green,teal,clay][j],.78);
  b(-3.591,1.676,3.299,1.123,.042,.268,oak);
  for(let j=0;j<4;j++)mug(-3.998+j*.249,1.719,3.281,j%2?glaze:cream);
  b(-2.055,.008,.583,.282,.823,.752,cedar);
  b(-2.067,.829,.583,.411,.069,.776,honey);
  b(-2.078,.899,.768,.284,.041,.275,oak);
  K.books(-2.184,.899,.465,2);
  f.mark('cook line',-4.179,.923,.927);
  f.mark('drainboard',-4.182,1.564,.931);
}

function bathing(f,K){
  const {b,emit,cyl,lit,bottle}=K;
  // Bathing room behind the pantry. A teak sliding screen can close
  // against the tiled service chase without occupying the centre aisle.
  b(-3.778,.001,-2.463,2.413,.019,3.122,flint,tile);
  b(-3.74,.019,-.86,2.466,2.804,.136,chalk,plaster);
  b(-2.592,.017,-1.298,.128,2.795,.926,glaze,tile);
  b(-2.592,.017,-3.899,.128,2.795,.274,glaze,tile);
  b(-2.592,2.489,-2.767,.139,.354,2.061,cedar);
  b(-2.53,.026,-1.292,.071,2.442,.982,oak);
  b(-2.478,.87,-1.659,.063,.395,.039,bronze,brass);
  b(-4.895,.024,-2.393,.087,2.422,2.826,glaze,tile|128);
  b(-4.457,.034,-3.416,.694,.711,.877,walnut);
  b(-4.448,.73,-3.416,.774,.086,.936,stoneware,stone);
  emit('inSeat',-4.332,.817,-3.416,.486,.13,.619,cream,china);
  b(-4.341,.943,-3.416,.348,.012,.47,steel,metal);
  cyl(-4.643,.817,-3.411,.046,.364,steel);
  b(-4.54,1.152,-3.414,.212,.05,.045,steel,metal);
  b(-4.815,1.221,-3.398,.062,.971,.911,slate,metal);
  b(-4.777,1.257,-3.398,.043,.906,.837,[.408,.554,.563],metal);
  lit(-4.78,2.213,-3.416,.065,.033,.864,white,1.70);
  b(-4.71,.032,-2.414,.138,.796,.383,cream,china);
  emit('inSeat',-4.394,.022,-2.414,.532,.383,.402,cream,china);
  emit('inSeat',-4.388,.399,-2.414,.539,.053,.415,paper,china);
  // Floor drain, short screen, hose and wall controls.
  b(-4.312,.024,-1.473,1.067,.013,.981,slate,tile);
  for(let i=0;i<7;i++)b(-4.513+.058*i,.036,-1.337,.041,.009,.118,mist,metal);
  cyl(-4.716,.906,-1.506,.036,1.251,steel);
  b(-4.481,2.107,-1.506,.491,.046,.044,steel,metal);
  cyl(-4.301,2.076,-1.506,.231,.051,steel);
  b(-4.762,.945,-1.5,.156,.085,.366,nickel,metal);
  b(-4.548,.851,-1.04,.513,.046,.146,walnut);
  bottle(-4.606,.898,-1.022,green,.624);
  bottle(-4.424,.898,-1.022,slate,.787);
  for(let j=0;j<3;j++)emit('inSeat',-2.835,.839+j*.103,-1.177,.312,.108,.403,j===1?lake:paper,linen);
  b(-2.858,.78,-1.16,.419,.067,.477,oak);
  f.mark('wash basin',-4.057,-3.426,.931);
}

function bedroom(f,K){
  const {b,emit,cyl,lit}=K;
  // Low, quilted bedding on a wood platform. Sliding wardrobe faces
  // the inner court wall. The path to the mat stays clear of its doors.
  b(3.916,.009,2.366,2.072,.189,1.592,walnut);
  emit('inSeat',3.915,.171,2.364,2.074,.192,1.604,cream,linen);
  emit('inSeat',3.603,.342,2.37,1.619,.151,1.641,linenBlue,linen);
  for(let i=0;i<5;i++)b(3.086+.275*i,.478,2.372,.019,.019,1.548,glaze,linen);
  emit('inSeat',3.127,.476,2.375,.467,.076,1.663,mulberry,linen);
  for(const z of [2.034,2.752])emit('inSeat',4.627,.317,z,.434,.201,.612,paper,linen);
  b(4.885,.016,2.369,.101,.715,1.782,oak);
  b(4.672,.013,1.038,.478,.46,.573,cedar);
  b(4.383,.139,1.036,.024,.22,.484,honey);
  cyl(4.647,.47,1.027,.198,.039,ink);
  emit('cyl',4.647,.504,1.027,.184,.263,.184,lamp,glow,0,1.648);
  cyl(4.647,.762,1.027,.212,.039,bronze,brass);
  b(4.668,.474,1.256,.317,.044,.129,paper,linen,.093);
  b(2.297,.002,1.749,.524,2.481,2.833,walnut);
  for(let i=0;i<3;i++){
    b(2.565,.151,.848+i*.924,.042,2.238,.909,i===1?oak:cedar);
    b(2.592,.803,.514+i*.924,.05,.321,.056,bronze,brass);
  }
  b(3.484,.001,.673,1.466,.018,.788,straw,linen);
  for(const x of [2.892,4.014])b(x,.019,.673,.037,.003,.751,clay,linen);
  f.mark('quilt',3.804,1.662,.483);
  f.mark('wardrobe',2.589,1.041,.892);
}

function mainRoom(f,K){
  const {b,emit,cyl,lit,point,mug}=K;
  // A floor table and tea set just off the entry. No built-in seat
  // projects into the route from the central screen to the wash room.
  const dining=.814;
  b(-1.305+dining,.003,-3.107,1.746,.016,1.57,straw,linen);
  b(-1.305+dining,.017,-3.107,1.578,.009,1.42,shade(paper,.83),linen);
  for(const x of [-1.616+dining,-.937+dining])for(const v of [-3.269,-2.879])b(x,.026,v,.064,.287,.061,walnut);
  emit('inSeat',-1.284+dining,.285,-3.072,.967,.064,.606,cedar,wood);
  emit('inSeat',-1.315+dining,.022,-3.621,.596,.085,.439,teal,linen);
  emit('inSeat',-1.347+dining,.022,-2.502,.595,.085,.404,clay,linen);
  cyl(-1.336+dining,.344,-3.058,.235,.169,glaze,china);
  cyl(-1.336+dining,.509,-3.058,.193,.021,oak,wood);
  cyl(-1.336+dining,.529,-3.058,.044,.037,ink,metal);
  mug(-1.626+dining,.348,-3.107,cream);mug(-.978+dining,.348,-2.989,glaze);
  K.pendant(-1.276+dining,2.196,-3.094,2.914,1);
  // A framed ink landscape in three layers, inspired by the pond skyline.
  b(-1.294+dining,.787,-3.937,1.838,1.378,.079,walnut);
  b(-1.294+dining,.852,-3.883,1.718,1.251,.055,paper,linen);
  emit('disc',-1.648+dining,1.611,-3.839,.221,.221,.016,clay,linen);
  for(let i=0;i<8;i++){
    const x=-1.993+dining+.198*i,h=.199+.37*(.51+.48*cos(i*1.2));
    emit('inSongPebble',x,1.12,-3.832,.276,h,.03,i<4?lake:glaze,linen);
  }
  b(-1.299+dining,1.072,-3.809,1.58,.128,.032,indigo,linen);
  b(-1.313+dining,1.145,-3.785,.954,.021,.013,cream,linen);
  f.mark('tea table',-1.235+dining,-3.033,.354);
  // Pond-facing operator desk. Low displays flank the clear upper field,
  // with a tactile side control, keyboard, paired docks and a battery shelf.
  b(1.803,.724,-1.086,2.047,.081,.842,oak);
  for(const x of [.879,2.698]){
    b(x,.005,-1.078,.067,.737,.659,slate,metal);
    b(x,.011,-1.076,.101,.064,.732,ink,metal);
  }
  b(1.887,.454,-.771,1.729,.167,.081,walnut);
  b(1.948,.057,-.798,.196,.387,.225,slate,metal);
  for(const [x,w,y] of [[1.347,.681,.986],[2.089,.778,.928]]){
    b(x,.804,-.918,.268,.028,.258,ink,metal);
    b(x,.825,-.924,.047,.292,.057,nickel,metal);
    b(x,y,-.936,w,.544*w,.052,ink,metal);
    lit(x,y+.018,-.969,w-.031,.544*w-.034,.013,[.018,.093,.137],1.322);
    if(x<1.8)for(let i=0;i<6;i++){
      const h=.046+.037*(i%3)+.057*cos(i*2.732+.477);
      lit(x+w*(-.316+i*.123),y+.069,-.981,w*.066,.073+h,.009,i%2?glaze:led,1.341);
    }
    if(x>1.8){
      for(let i=0;i<3;i++){
        const z=-.98-.005*i;
        lit(x-.185,y+.102+i*.085,z,.071,.039,.004,i?glaze:lamp,1.358);
        lit(x-.035+i*.029,y+.102+i*.085,z,.147+.071*i,.018,.004,led,1.211);
      }
      for(const q of [-1,1]){
        lit(x+.223+q*.079,y+.134,-.983,.013,.149,.008,lamp,1.523);
        lit(x+.223,y+.197+q*.073,-.983,.152,.014,.008,lamp,1.523);
      }
    }
    lit(x,y+.05,-.983,w*.84,.008,.013,led,1.461);
    b(x,y+.543*w,-.94,.072,.047,.053,steel,metal);
  }
  b(1.71,.806,-1.361,.641,.029,.216,ink,metal);
  for(let i=0;i<4;i++)b(1.715,.834,-1.429+i*.047,.553,.014,.032,i===0?flint:mist,metal);
  for(const x of [1.094,2.281]){
    b(x,.805,-1.335,.242,.063,.234,slate,metal);
    cyl(x,.867,-1.325,.031,.106,steel);
    emit('inSeat',x,.961,-1.327,.076,.084,.067,ink,metal);
    lit(x-.076,.871,-1.387,.029,.009,.034,led,1.387);
  }
  emit('inSeat',2.607,.803,-1.234,.238,.064,.31,teal,linen);
  // The stool is pushed under the right return to keep a service drone's
  // approach to the station continuous from the front door.
  cyl(2.433,.012,-1.785,.438,.046,slate);
  cyl(2.433,.049,-1.785,.084,.344,steel);
  emit('inSeat',2.433,.378,-1.785,.534,.125,.54,teal,linen);
  emit('inSeat',2.433,.488,-2.013,.542,.424,.088,teal,linen);
  f.mark('operator',1.681,-1.418,.814);
  f.mark('paired controls',2.261,-1.421,.956);
  // Shallow fittings on the back wall. A removable battery, drawer and
  // two charging shoes share a line of contacts over the work surface.
  K.counter(3.295,-3.624,2.974,.579,.806,indigo,oak);
  b(3.348,1.015,-3.954,2.722,.789,.106,cedar);
  b(3.37,1.88,-3.759,2.887,.081,.499,walnut);
  K.books(2.16,1.968,-3.691,8);
  for(let j=0;j<3;j++){
    const x=2.179+j*.612;
    b(x,.805,-3.594,.474,.068,.423,slate,metal);
    for(const q of [-1,1])b(x+.146*q,.872,-3.574,.051,.026,.257,bronze,brass);
    if(j>0){
      emit('inSeat',x,.884,-3.604,.342,.227,.356,j===1?clay:mist,metal);
      b(x,1.104,-3.639,.221,.027,.131,steel,metal);
    }
    lit(x,.819,-3.371,.102,.023,.011,j?led:lamp,1.707);
    b(x,1.321,-3.897,.216,.167,.072,ink,metal);
    for(const q of [-1,1])b(x+.055*q,1.37,-3.854,.038,.068,.028,bronze,brass);
  }
  K.plant(4.399,.807,-3.653,.615,glaze);
  K.books(3.701,1.964,-3.687,3,true);
  lit(3.351,1.845,-3.56,2.747,.031,.049,white,1.857);
  f.mark('charging rail',2.72,-3.342,.877);
  for(const [x,z,r,k] of [[-3.341,1.186,4.832,2.433],[3.937,1.624,4.74,1.946],
    [-1.921,-2.779,5.28,2.569],[2.537,-2.353,5.214,2.084]]){
    point(x,2.602,z,r,z>0?white:[.977,.882,.71],k);
  }
}

export function pondStep(w,batches,start){
  if(w.pondStep)return start;
  const f=frame(-76.35,10.94,6823.4,west);
  const S={biome:'monument',type:'home',H:3.06,frontEdge:3.47,offset:0,accent:teal,variant:0,flip:1};
  Object.assign(f,{type:S.type,title:'Songrim · Pond house',layout:'Raised courtyard home',
    keys:['pondsteps','maru','pondwork'],looks:[],volume:{center:-.311,w:side*2,H:3.12,back,d:7.8},
    route:[[0,landing],[0,3.611],[0,1.822],[0,-.014],[0,-1.571],[.391,-2.516],[1.262,-2.516]]});
  register(f,'monument',f.title,S);
  f.property.housing=['Pond house','Buy'];
  const K=kit(f,76,S);
  roofShapes();bark();
  roofs(K);garden(f,K);timber(K);serviceSide(K);kitchen(f,K);bathing(f,K);bedroom(f,K);mainRoom(f,K);
  f.lights=new Float32Array(K.lamps);
  delete f.mark;
  const shot=(key,x,y,z,yaw,pitch,fov)=>{
    const look=w.shotsExtra[key]={x,y,z,yaw,pitch,fov,mood:'day',dist:0,indoor:true};
    w.walkSpots.push(look);
    if(!f.keys.includes(key))f.looks.push({id:key,key});
  };
  for(const [key,u,v,y,a,pitch,fov] of [
    ['pondsteps',0,landing,1.65,0,-3,75],
    ['maru',.067,-.712,1.393,24,12,74],
    ['pondwork',1.262,-2.516,1.523,171,12,74],
    ['pondsleep',3.481,.609,1.426,-157,19,76],
    ['ondolbath',-3.364,-2.593,1.472,90,18,85],
    ['pondcook',-3.031,2.246,1.476,55,12,73],
    ['pondslot',-.778,4.624,1.572,54,13,76]
  ]){
    const [x,z]=f.at(u,v);
    shot(key,x,f.y+y,z,a-90,pitch,fov);
  }
  shot('songrim',-86,11.987,6815,-128,-7,61);
  shot('courteaves',-90,19.2,6831,-61,20,53);
  w.places.push([f.title,...f.at(0,landing),'pondsteps']);
  w.interiors.push(f);
  w.pondStep=true;
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+1.89,z:f.z,r:10.418,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
