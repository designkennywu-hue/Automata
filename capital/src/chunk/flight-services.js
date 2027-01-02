// Museum Passage. Tie the gutter to the two intermediate brick pilasters,
// leave the high windows and the full public passage clear. The apron is
// twenty millimetres below the shop floor. Face normal points along +u.
import {lay,MESH} from '../meshes.js';
import {quad,box} from './under-base.js';
import {metal,brass,bronze,steel,ink} from './room-kit.js';

const verdigris=[.043,.111,.103],cast=[.033,.044,.046],zinc=[.272,.309,.301],
  gold=[.863,.446,.062],low=[.102,.132,.134];
function patterns(){
  if(MESH.inFlightDrain)return;
  const grate=[],vents=[],cage=[],warning=[],bolt=[];
  for(let i=0;i<13;i++){
    const z=i*.079-.474;
    box(grate,-.5,0,z-.018,.5,1,z+.018);
  }
  for(let i=0;i<8;i++){
    const y=i*.128;
    box(vents,-.5,y,-.5,.5,y+.078,.5);
  }
  for(let i=0;i<5;i++){
    const z=i*.237-.474;
    box(cage,-.5,0,z-.017,.5,1,z+.017);
  }
  const p=(x,y)=>[.5,y,-x];
  const a=p(-.5,0),b=p(.5,0),c=p(0,1);
  quad(warning,[a,b,c,c],[1,0,0]);
  const A=p(-.154,.365),B=p(.064,.787),C=p(.026,.53),D=p(.147,.53),
        U=p(-.054,.144),V=p(-.002,.365);
  for(const points of [[A,C,D,V],[A,B,C,C],[V,D,U,U]])
    quad(bolt,points,[1,0,0]);
  for(const [name,F] of Object.entries({Drain:grate,Vents:vents,Cage:cage,Warning:warning,Bolt:bolt}))
    lay('inFlight'+name,F);
}
export function flightServices(E){
  patterns();
  const {b,cyl,emit,lit}=E;
  const cap=(x,y,z,d,l,c)=>emit('disc',x,y-d*.5,z,d,d,l,c,metal,Math.PI/2);
  b(13.154,5.368,0,.264,.088,16.938,cast,metal);
  b(13.269,5.448,0,.042,.154,16.941,steel,metal);
  b(13.264,5.594,0,.056,.031,16.956,zinc,metal);
  for(const s of [-1,1]){
    const v=s*5.169;
    b(13.165,5.244,v,.209,.133,.234,low,metal);
    cyl(13.204,.563,v,.119,4.699,steel);
    cyl(13.204,-.01,v,.159,.626,cast);
    for(const h of [.113,.601,2.024,3.596,5.139]){
      b(13.126,h+.007,v,.091,.036,.084,cast,metal);
      cyl(13.204,h,v,h<.7 ? .183 : .156,.056,bronze,brass);
    }
    cap(13.289,.347,v,.133,.066,cast);
    cap(13.325,.347,v,.116,.016,zinc);
    cap(13.339,.347,v,.038,.019,ink);
    b(13.264,-.02,v,.291,.011,.671,cast,metal);
    emit('inFlightDrain',13.264,-.009,v,.257,.006,.632,zinc,metal);
    b(13.112,5.407,8.419*s,.216,.192,.035,low,metal);
  }

  // Weatherproof inspection cover, louvres and yellow enamel service plate.
  const z=-.762;
  b(13.158,.531,z,.196,1.103,1.212,cast,metal);
  b(13.274,.566,z,.045,1.029,1.156,verdigris,metal);
  b(13.184,1.634,z,.283,.048,1.271,steel,metal);
  b(13.321,1.599,z,.033,.059,1.268,zinc,metal);
  b(13.301,.661,z,.013,.237,.848,ink,metal);
  emit('inFlightVents',13.322,.671,z,.039,.224,.831,steel,metal);
  for(const y of [.731,1.348])cyl(13.295,y,z+.552,.063,.151,zinc);
  cap(13.308,1.197,z-.461,.098,.029,cast);
  b(13.343,1.061,z-.461,.058,.174,.029,zinc,metal);
  b(13.299,1.246,z,.014,.252,.243,paleLabel,metal);
  emit('inFlightWarning',13.311,1.267,z,.007,.203,.205,ink,metal);
  emit('inFlightWarning',13.314,1.278,z,.007,.171,.168,gold,metal);
  emit('inFlightBolt',13.317,1.278,z,.007,.171,.168,ink,metal);
  b(13.301,1.048,z,.013,.087,.213,paleLabel,metal);
  for(const y of [1.066,1.096])b(13.31,y,z,.007,.01,.154,cast,metal);
  for(const v of [z-.286,z+.286]){
    cyl(13.179,-.02,v,.051,.564,steel);
    cyl(13.179,.428,v,.083,.109,zinc);
    b(13.128,.196,v,.166,.041,.07,cast,metal);
  }
  // Continuous raceway feeds the three shielded inspection lamps.
  b(13.121,2.423,0,.049,.039,7.376,steel,metal);
  for(const v of [-3.446,0,3.446]){
    const u=v===0?z:v;
    cyl(13.143,v===0?1.671:2.159,u,.032,v===0?.794:.284,steel);
    b(13.137,2.37,u,.159,.141,.165,low,metal);
    b(13.137,2.117,u,.154,.168,.536,cast,metal);
    b(13.213,2.243,u,.256,.046,.598,verdigris,metal);
    lit(13.23,2.104,u,.13,.13,.453,[1,.75,.464],1.39);
    emit('inFlightCage',13.303,2.087,u,.023,.162,.471,cast,metal);
    b(13.238,2.077,u,.191,.032,.516,cast,metal);
  }
}
const paleLabel=[.651,.628,.483];
