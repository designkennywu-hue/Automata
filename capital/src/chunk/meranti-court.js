// Oasis Terraces, Punggol, for the planted screen in front of the building.
// https://www.architonic.com/en/pr/oasis-terraces/20053573/
// Singapore sheltered walks for the shallow rain hood and exposed supports.
// https://www.straitstimes.com/singapore/transport/pedestrian-friendly-streets-with-covered-linkways-in-taman-jurong-choa-chu-kang-completed
import {MESH,lay} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {letters} from './channel-letters.js';
import {tile,wood,metal,brass,stone,bronze,walnut,ink,china,steel,shade,paper,linen} from './room-kit.js';
import {ivory,jade,bottle,celadon,clay,slate,foliage,earth} from './fern-materials.js';
const {PI,cos,sin}=Math,metalwork=[.051,.101,.083],oak=[.464,.27,.139],
  warm=[1,.837,.611],cream=[.806,.775,.648],apricot=[.887,.324,.099],
  cement=[.512,.519,.434],copper=[.379,.182,.073],grit=8192+13+192;

// Oversailing rounded fascia. The front corners wrap over the downpipes.
// The stack at the planter has a smaller setback than the shade below.
function moulds(){
  if(MESH.inMerantiVisor)return;
  letters('MERANTI');letters('CLINIC');
  function tray(name,w,d,r){
    const F=[],rim=[];
    for(let i=0;i<4;i++)for(let j=0;j<=8;j++){
      const a=i*PI/2+j*PI/16;
      rim.push([((i===0||i===3?1:-1)*(w*.5-r)+cos(a)*r)/w,
        ((i<2?1:-1)*(d*.5-r)+sin(a)*r)/d,cos(a),sin(a)]);
    }
    for(let i=0;i<rim.length;i++){
      const [x,z,n,m]=rim[i],[a,b,N,M]=rim[(i+1)%rim.length];
      quad(F,[[x,0,z],[a,0,b],[a,1,b],[x,1,z]],[n+N,0,m+M]);
      for(const y of [0,1])quad(F,[[0,y,0],[x,y,z],[a,y,b],[0,y,0]],[0,y*2-1,0]);
    }
    lay(name,F);
  }
  tray('inMerantiVisor',13.69,3.71,.77);
  tray('inMerantiBed',3.67,.95,.409);
  // Four curved leaves around a square centre form the clinic symbol.
  const bloom=[];
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    const p=(r,t,z)=>[r*sin(a)+t*cos(a),.5+r*cos(a)-t*sin(a),z];
    const edge=(k,q,z)=>p(.033+.456*k/9,q*(.001+.132*sin(k*PI/9)**.737),z);
    for(let k=0;k<9;k++){
      for(const z of [0,1])quad(bloom,[edge(k,-1,z),edge(k+1,-1,z),edge(k+1,1,z),edge(k,1,z)],[0,0,z*2-1]);
      for(const q of [-1,1])quad(bloom,[edge(k,q,0),edge(k,q,1),edge(k+1,q,1),edge(k+1,q,0)],[q*cos(a),-q*sin(a),0]);
    }
  }
  lay('inMerantiBloom',bloom);
  // Trailing stems and folded leaves. Shared geometry and a variable
  // pitch keep the cost independent of the number of individual leaves.
  const vine=[];
  for(let i=0;i<3;i++){
    const dx=(i-1)*.239,path=[[dx,.935,-.558],[dx,1.003,-.29]];
    for(let j=0;j<=10;j++){
      const t=j/10,x=dx+.068*sin(6*t+i*1.4),y=1-t*(.788+.193*sin(i*3+2.83)),z=.16*sin(t*PI*.96)+i*.024;
      path.push([x,y,z]);
      if(!j)continue;
      const q=j%2?-1:1;
      const tip=[x+q*(.097+.065*sin(j*.78+i)),y-.148,z+.116];
      const keel=[x+q*.053,y-.06,z+.092];
      for(const s of [-1,1]){
        const edge=[x+q*(.055+s*.059),y-.068+s*.043,z+.055];
        const leaf=[[x,y,z],edge,tip,keel];
        quad(vine,leaf,[0,.41,1]);quad(vine,leaf,[0,-.41,-1]);
      }
    }
    tube(vine,path,.007,4);
  }
  lay('inMerantiTrail',vine);
  const fins=[];
  for(let i=0;i<8;i++)box(fins,-.49+i*.127,0,-.5,-.465+i*.127,1,.5);
  lay('inMerantiFin',fins);
}

function frontage(K,G){
  const {b,emit,lit}=K;
  // Separate fixed panes and the parked leaves of the sliding entry.
  for(const s of [-1,1]){
    const x=s*3.644;
    b(x,.001,3.496,4.712,.606,.205,ivory,stone);
    b(x,.594,3.503,4.713,.062,.271,oak,wood);
    b(x,2.803,3.495,4.713,.573,.208,bottle,metal);
    for(let j=0;j<4;j++){
      const u=(1.294+j*1.166)*s;
      const U=u+1.166*s;
      G.end(Math.min(u,U),Math.max(u,U),.636,2.805,2.805,3.505,1);
      b(u,.653,3.501,.07,2.158,.139,metalwork,metal);
      // Sill ventilation and a band of frosted vinyl at seated height.
      const mid=(u+U)/2;
      b(mid,1.061,3.508,1.116,.219,.016,shade(celadon,.93+j*.046),china);
      for(const h of [1.026,1.314])b(mid,h,3.509,1.116,.016,.016,cream,china);
      b(mid,.093,3.615,1.083,.393,.076,jade,tile|192);
      for(const h of [.221,.281,.341])b(mid,h,3.658,.802,.017,.022,bottle,metal);
    }
    b(s*5.893,0,3.475,.221,3.309,.235,cream,stone);
    b(s*1.256,0,3.51,.107,2.835,.215,jade,metal);
    b(s*1.857,.005,3.717,1.189,.067,.073,bottle,metal);
    for(const u of [1.312,2.417])b(u*s,.06,3.717,.058,2.395,.072,steel,metal);
    G.end(s<0?-2.417:1.312,s<0?-1.312:2.417,.066,2.44,2.44,3.719,1);
    b(s*1.863,1.179,3.72,1.07,.075,.035,ivory,china);
    emit('inMerantiBloom',s*1.862,1.306,3.746,.158,.158,.022,apricot,metal,0,.3,48);
    b(s*1.393,.868,3.763,.031,.611,.043,bronze,brass);
  }
  b(0,2.449,3.598,4.982,.164,.407,metalwork,metal);
  b(0,2.472,3.811,.327,.113,.103,ink,metal);
  lit(0,2.486,3.865,.127,.021,.021,[.226,1,.605],1.53);
  G.end(-1.225,1.225,2.602,2.822,2.822,3.475,1);
  b(0,2.813,3.486,2.579,.486,.207,ivory,stone);
  b(0,.005,3.19,1.987,.008,.748,slate,linen);
  for(let i=0;i<11;i++)b(0,.012,2.872+i*.061,1.948,.004,.019,metalwork,metal);
}
function fascia(K){
  const {emit,b,lit,cyl}=K;
  for(const [y,h,w,d,c,m] of [[2.974,.129,13.57,3.664,oak,wood],[3.084,.434,13.697,3.71,bottle,metal],[3.495,.091,13.774,3.791,copper,brass],[3.581,.057,13.71,3.703,celadon,stone]]){
    emit('inMerantiVisor',0,y,4.688,w,h,d,c,m,0,.316,335);
  }
  b(0,3.015,6.539,5.652,.512,.164,jade,metal);
  emit('valeMERANTI',-1.302,3.122,6.625,2.385,.304,.032,cream,7,0,1.69,196);
  emit('valeCLINIC',1.448,3.14,6.625,1.838,.273,.033,paper,7,0,1.56,196);
  emit('inMerantiBloom',.154,3.066,6.635,.428,.429,.047,apricot,7,0,1.425,196);
  for(const s of [-1,1]){
    // Paired glazed masonry piers carry the front shade, leaving the
    // length of the verandah clear along the back of each post.
    const x=5.486*s;
    b(x,-.066,6.028,.481,.298,.529,slate,stone);
    for(const i of [-1,1]){
      b(x+i*.124,.196,6.029,.173,2.792,.369,cream,stone);
      b(x+i*.124,.183,6.029,.184,.108,.391,jade,metal);
      b(x+i*.124,2.772,6.029,.193,.149,.394,jade,metal);
    }
    cyl(x,-.021,5.764,.084,3.005,copper,metal);
    for(const j of [.294,1.399,2.718])b(x,j,5.792,.168,.049,.139,copper,metal);
    for(let j=0;j<4;j++){
      const u=(.576+1.161*j)*s;
      b(u,2.92,5.177,.168,.065,.168,metalwork,metal);
      lit(u,2.906,5.177,.135,.022,.135,warm,2.51);
    }
  }
  // Sideways blade for a person approaching from the homes.
  for(const j of [2.364,2.915])b(-6.173,j,5.899,.048,.054,.604,copper,metal);
  b(-6.17,2.241,6.04,.195,.729,.787,metalwork,metal);
  for(const s of [-1,1]){
    b(-6.17+s*.101,2.28,6.04,.027,.642,.701,ivory,china);
    emit('inMerantiBloom',-6.17+s*.116,2.336,6.04,.531,.531,.034,jade,metal,s*PI/2,.42,134);
  }
}

// The garden beds sit on the two flat roofs. Between them a roof lantern
// admits daylight to the scale and both faces of the public corridor.
function roof(K,G){
  const {b,emit,cyl,roll}=K;
  for(const s of [-1,1]){
    const x=s*3.772;
    b(x,3.542,-1.4,4.527,.153,10.031,slate,stone);
    b(s*6.012,3.422,-1.419,.155,.584,10.135,cream,stone);
    b(s*6.023,3.999,-1.413,.221,.058,10.161,jade,metal);
    b(x,3.637,-6.377,4.491,.342,.134,ivory,stone);
    b(x,3.972,-6.372,4.572,.058,.162,metalwork,metal);
    b(s*1.546,3.455,-1.395,.185,.56,10.044,cream,stone);
    b(s*1.55,3.985,-1.398,.261,.069,10.123,metalwork,metal);
    // Slopes meet at the cap, without another ceiling above the hall.
    const from=s<0?-1.54:0,to=s<0?0:1.54,low=4.004,high=4.673;
    G.roof(from,s<0?low:high,to,s<0?high:low,-6.371,3.575);
    for(const z of [-6.344,3.545]){
      G.end(from,to,3.875,s<0?low:high,s<0?high:low,z,Math.sign(z));
    }
    const girder='inMerantiGirder'+(s+1);
    if(!MESH[girder]){
      const F=[];
      for(const a of [-.5,.5]){
        const h=.841*(.5-a*s);
        quad(F,[[a,h,-.5],[a,h,.5],[a,h+.159,.5],[a,h+.159,-.5]],[a,0,0]);
        quad(F,[[-.5,.421*(1+s),a],[.5,.421*(1-s),a],[.5,.421*(1-s)+.158,a],[-.5,.421*(1+s)+.158,a]],[0,0,a]);
      }
      for(const y of [0,.159])quad(F,[[-.5,.42*(1+s)+y,-.5],[-.5,.42*(1+s)+y,.5],
        [.5,.42*(1-s)+y,.5],[.5,.42*(1-s)+y,-.5]],[0,y?1:-1,0]);
      lay(girder,F);
    }
    for(let j=0;j<=9;j++)emit(girder,s*.777,3.951,-6.344+j*1.099,1.55,.814,j%3?.068:.118,bottle,metal,0,.51,221);
    b(s*.751,4.281,-1.407,.069,.114,9.981,jade,metal);
    // A recessed plant room and two different ventilation cassettes.
    const z=s>0?-5.114:-4.71;
    b(3.607*s,3.681,z,2.827,.157,1.82,cement,stone);
    for(const t of [-1,1]){
      const u=3.607*s+t*.643,h=(t>0?.582:.783)+(s<0?.11:0);
      b(u,3.826,z,1.179,h,1.451,steel,metal);
      b(u,3.841,z+.716,1.101,h-.043,.051,slate,metal);
      for(let j=0;j<6;j++)b(u,3.919+j*.083,z+.748,.995,.027,.043,ivory,metal);
      cyl(u,3.822+h,z,.934,.028,metalwork,metal);
      for(let j=-5;j<=5;j++)b(u+.071*j,3.847+h,z,.016,.018,Math.sqrt(.86-.021*j*j),steel,metal);
      cyl(u,3.86+h,z,.194,.052,jade,metal);
    }
    for(let j=0;j<6;j++)b(x,3.849+j*.167,z+1.027,3.802,.083,.062,oak,wood);
    for(const t of [-1,1])b(x+t*1.845,3.687,z+1.085,.061,1.149,.066,bottle,metal);
    b(x,3.689,.414,3.939,.246,5.705,ivory,stone);
    b(x,3.927,.405,3.703,.066,5.559,earth,stone);
    for(let j=0;j<14;j++)foliage(K,x+(j%2?1:-1)*(.614+roll()*.55),3.978,-2.05+j*.39,.56+roll()*.604,5);
    for(let j=0;j<8;j++){
      const h=.861+.447*roll();
      emit('inMerantiTrail',6.153*s,4.081-h,-2.036+.697*j,.83+.16*roll(),h,.817,
        shade([.123,.29,.051],.646+.534*roll()),8207,s*PI/2,roll(),108);
    }
  }
  for(const z of [-6.294,3.47]){
    b(0,3.272,z,3.057,.635,.204,ivory,stone);
    b(0,3.877,z,3.101,.077,.234,jade,metal);
  }
  b(0,4.609,-1.384,.169,.126,10.107,metalwork,metal);
  for(let i=0;i<10;i++){
    const z=-6.349+i*1.099;
    b(0,3.845,z,3.096,.101,.114,oak,wood);
    b(0,3.929,z,.054,.771,.061,jade,metal);
    if(i%3===1){
      cyl(0,3.428,z,.021,.446,bronze,metal);
      cyl(0,3.387,z,.529,.06,copper,metal);
      K.lit(0,3.341,z,.33,.052,.303,warm,1.43);
    }
  }
  // The sign gets an opening in the planting, and the beds shade the
  // windows. Vary the lengths of the hanging stems along the wet edge.
  for(const s of [-1,1]){
    const x=4.227*s;
    emit('inMerantiBed',x,3.606,5.57,4.117,.494,1.483,cream,stone,0,.72,267);
    emit('inMerantiBed',x,4.096,5.57,3.923,.039,1.328,earth,stone,0,.55,267);
    b(s*4.246,3.597,4.22,.104,.412,1.313,slate,metal);
    for(let i=0;i<11;i++){
      const u=s*(2.516+i*.343),size=.418+.447*roll();
      foliage(K,u,4.123,5.452+.24*sin(i),size,6);
      const h=.41+roll()*.735;
      emit('inMerantiTrail',u,4.194-h,6.254,.547+roll()*.192,h,.786,pickGreen(roll()),8207,0,roll(),135);
    }
  }
}
const pickGreen=r=>r<.3?[.082,.167,.032]:r<.63?[.155,.298,.042]:[.053,.201,.063];

function outdoor(K){
  const {b,emit,cyl,lit,roll}=K;
  // The older tiled walk terminates just inside the new strip. Transition
  // through a dark border. Shoulder joints are kept away from door tracks.
  b(-1.478,-.089,5.318,16.503,.053,3.649,slate,stone);
  b(-.46,-.088,7.957,17.066,.047,1.632,slate,stone);
  for(let j=0;j<7;j++){
    const n=j<5?20:21,left=j<5?-9.952:-8.99,width=(j<5?16.73:17.066)/n;
    for(let i=0;i<n;i++){
      const x=left+width*(i+.5),z=j<5?3.96+.693*j:7.56+.813*(j-5);
      const edge=j===4||i===0||i===n-1;
      b(x,-.061,z,width-.007,.045,j<5?.686:.802,
        shade(edge?[.24,.334,.293]:cement,.874+.201*roll()),grit);
    }
  }
  // Even the small rise at the sill is carried by a solid nose.
  b(0,-.039,3.658,2.396,.035,.237,celadon,stone);
  for(const z of [3.621,3.672,3.723])b(0,-.006,z,2.333,.006,.014,copper,metal);
  // Slotted drains at each rain leader and tactile strips under the canopy.
  for(const s of [-1,1]){
    b(5.49*s,-.026,5.591,.679,.015,.296,metalwork,metal);
    for(let j=-6;j<=6;j++)b(s*5.49+j*.049,-.012,5.591,.024,.008,.264,steel,metal);
    for(let j=0;j<3;j++)b(s*1.61,-.02,6.706+j*.052,1.063,.01,.026,copper,metal);
  }
  // A shaded public seat, leaving both approach axes and the through-lane
  // clear. Timber seating floats above a recessed base on steel saddles.
  for(const s of [-1,1]){
    const x=s*3.926,v=9.617;
    emit('inMerantiBed',x,-.077,v,3.899,.654,1.105,slate,stone,0,.21,152);
    emit('inMerantiBed',x,.551,v,4.037,.127,1.241,cream,stone,0,.33,152);
    emit('inMerantiBed',x,.678,v,3.762,.033,1.017,earth,stone,0,.67,152);
    for(let j=-4;j<=4;j++)foliage(K,x+j*.359,.705,v+.119*sin(j*6.8),.349+.587*roll(),5);
    for(const a of [-1,1]){
      const t=x+a*1.141;
      b(t,-.061,v-.826,.075,.409,.319,bottle,metal);
      b(t,.295,v-.802,.082,.084,.519,bronze,metal);
    }
    for(let j=0;j<6;j++)b(x,.374,v-1.064+.083*j,2.974,.057,.071,shade(oak,.787+.355*roll()),wood);
    lit(x,.278,v-.638,2.596,.025,.023,warm,1.137);
  }
  // A short sheltered spur to the locker. Its outermost pier lands
  // beyond the locker footprint and behind the centre of the walk.
  b(-8.169,2.906,4.513,3.602,.135,2.028,ivory,stone);
  b(-8.267,3.034,4.541,3.677,.139,2.101,bottle,metal);
  for(let j=0;j<10;j++)b(-8.201,2.86,3.648+j*.189,3.455,.059,.043,oak,wood);
  b(-9.789,-.083,3.836,.24,3.004,.281,cream,stone);
  b(-9.79,.051,3.836,.257,.307,.302,jade,tile);
  lit(-8.287,2.839,4.388,1.877,.029,.089,warm,1.621);
  // Vertical fins limit oblique sight into the consultation room.
  for(let j=0;j<19;j++)
    b(-6.176,1.602,-6.182+j*.247,.387,1.423,.057,shade(oak,.804+.143*roll()),wood,.439);
  for(const y of [1.55,3.013])b(-6.193,y,-3.962,.497,.084,4.897,jade,metal);
  for(const v of [-5.997,-3.887,-1.934]){
    b(-6.086,0,v,.223,1.56,.171,cream,stone);
  }
  // Deliveries come around the east side to a projecting hood and tray
  // return. Keep the turning point outside both the step and the post.
  b(6.723,-.107,-1.491,1.548,.084,9.782,slate,stone);
  for(let j=0;j<12;j++)b(6.754,-.049,-5.965+j*.814,1.496,.037,.802,shade(cement,.862+.124*roll()),grit);
  // A recessed kerb channel meets a painted loading box. The older
  // promenade has a surface height of -58 mm throughout this bay.
  b(7.576,-.075,-1.49,.134,.038,9.758,metalwork,metal);
  for(let j=0;j<12;j++){
    const v=-5.965+j*.814;
    b(7.575,-.039,v,.114,.012,.804,steel,metal);
    for(let i=-1;i<=1;i++)b(7.575+i*.031,-.029,v,.014,.009,.727,ink,metal);
  }
  for(const v of [-5.584,-2.873])b(9.426,-.062,v,3.314,.013,.077,cream,metal);
  for(const x of [7.801,11.041]){
    for(const v of [-5.337,-3.119])b(x,-.061,v,.079,.011,.405,cream,metal);
  }
  for(let i=0;i<7;i++)b(8.18+i*.411,-.062,-2.499,.091,.012,.662,apricot,metal,-.486);
  b(6.854,2.677,-4.243,1.791,.168,3.481,jade,metal);
  b(6.816,2.815,-4.243,1.902,.051,3.581,steel,metal);
  b(6.482,2.641,-4.243,.097,.059,1.955,bronze,metal);
  lit(6.483,2.62,-4.243,.079,.025,1.813,warm,1.87);
  for(const v of [-5.68,-2.8]){
    b(6.107,-.016,v,.217,2.675,.135,bottle,metal);
    b(6.348,-.016,v,.271,.708,.397,slate,stone);
    for(let i=0;i<4;i++)b(6.501,.208+.125*i,v,.051,.093,.207,i%2?ink:apricot,metal);
  }
  b(6.129,.459,-1.658,.243,1.611,1.363,bottle,metal);
  for(let i=0;i<2;i++){
    const z=-1.976+i*.636;
    b(6.272,.509,z,.067,1.309,.601,jade,metal);
    b(6.322,1.085,z,.043,.135,.433,ink,metal);
    b(6.332,1.134,z,.043,.031,.339,bronze,metal);
    lit(6.336,1.606,z,.034,.067,.322,[.412,.896,.722],1.01);
  }
  emit('inMerantiBloom',6.304,1.849,-1.651,.173,.174,.042,cream,metal,PI/2,.72,68);
  for(const v of [-.657,2.912]){
    b(6.063,0,v,.137,3.604,.184,cream,stone);
    cyl(6.139,.01,v,.117,3.581,copper,metal);
    for(const h of [.139,1.776,3.126])b(6.145,h,v,.157,.058,.182,steel,metal);
  }
  for(let i=0;i<3;i++){
    const z=.041+i*1.063;
    emit('inMerantiFin',6.115,1.31,z,1.012,1.684,.167,oak,wood,PI/2,.361,114);
    foliage(K,6.352,.717,z,.599,7);
  }
  b(6.342,-.078,1.102,.702,.762,3.118,celadon,stone);
  b(6.354,.681,1.102,.669,.068,3.063,earth,stone);
}

export function envelope(E,K,G){
  moulds();frontage(K,G);fascia(E);roof(E,G);outdoor(E);
}
