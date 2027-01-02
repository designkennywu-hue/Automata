// Mount new fixtures on the actual walls opposite Meranti, using their
// own bearings. Their street is slightly skewed against the garden path.
import {frame} from './room-sites.js';
import {kit,metal,stone,wood,steel,bronze,brass,ink,shade,china} from './room-kit.js';
import {ivory,jade,bottle,celadon,slate,earth,foliage,light} from './fern-materials.js';
import {letters} from './channel-letters.js';

function frontage(w,f,v,width,depth){
  const D=w.data;
  for(let i=0;i<D.length;i+=12){
    if(Math.abs(D[i+4]-width)>.002||Math.abs(D[i+6]-depth)>.002)continue;
    const [u,z]=f.local(D[i],D[i+2]);
    if(Math.abs(u-(v>0?20.855:21.482))>.01||Math.abs(z-v)>.01||Math.abs(D[i+1]-f.y+.068)>.01)continue;
    const a=D[i+3];
    if(Math.cos(a-f.a+1.6201)<.99999)continue;
    const [x,zWall]=frame(D[i],f.y,D[i+2],a).at(0,depth*.5);
    return frame(x,f.y,zWall,a);
  }
}
// Vertical strips frame three vents over the service court. Support bands
// carry a common horizontal rain hood above the louvres and access door.
function service({b,lit,emit}){
  const zinc=[.184,.247,.224],clay=[.598,.31,.152];
  b(0,-.063,.07,9.372,.348,.221,slate,stone);
  b(.062,2.797,.397,9.178,.164,.843,zinc,metal);
  b(.062,2.825,.828,9.213,.095,.043,bronze,brass);
  for(let j=0;j<4;j++){
    const u=-4.312+j*2.118;
    b(u,.249,.107,.159,2.578,.23,ivory,stone);
    b(u,2.636,.398,.118,.161,.736,zinc,metal);
    if(j===3)break;
    const x=u+1.06;
    b(x,.367,.047,1.788,2.161,.139,ink,metal);
    for(const y of [.378,2.484])b(x,y,.157,1.882,.06,.205,steel,metal);
    for(let k=0;k<14;k++){
      const y=.474+k*.142;
      b(x,y,.175,1.741,.071,.137,zinc,metal);
      b(x,y+.047,.254,1.749,.031,.047,steel,metal);
    }
    b(x,.401,.294,.046,2.108,.066,steel,metal);
    b(x,2.605,.03,.496,.158,.103,clay,metal);
    for(let k=0;k<=j;k++)b(x+(k-j*.5)*.08,2.639,.093,.029,.091,.031,ivory,metal);
  }
  for(const s of [-1,1]){
    const x=3.287+.465*s;
    b(x,-.058,.157,.919,2.635,.135,zinc,metal);
    for(const y of [.187,1.936])b(x,y,.229,.775,.439,.032,slate,metal);
    for(let k=0;k<5;k++)b(x,.24+.073*k,.264,.674,.036,.046,steel,metal);
    b(3.287+.135*s,.827,.248,.036,.417,.114,bronze,brass);
  }
  b(3.285,2.459,.327,.946,.166,.24,steel,metal);
  lit(3.285,2.439,.325,.837,.029,.193,light,1.51);
  for(let i=0;i<4;i++){
    b(-1.107+i*.103,-.039,.681,.053,.259,1.093,steel,metal);
    b(-1.107+i*.103,.209,.687,.081,.037,1.193,clay,metal);
  }
  letters('PLANT');
  emit('valePLANT',3.283,2.093,.258,1.076,.212,.043,ivory,metal,0,.812,108);
}

// An existing luminous storefront faces the pickup pad. Narrow illuminated
// panes stay exposed above the opaque spandrel. Retain the shutters if no complete shell is available.
function shop(K,open){
  const {b,emit,lit,roll}=K;
  const walnut=[.293,.124,.046],coffee=[.041,.057,.043];
  if(!open)b(.274,.01,.082,6.984,3.258,.217,coffee,metal);
  b(.251,2.848,.607,7.182,.203,1.294,ivory,stone);
  b(.253,2.882,1.253,7.218,.167,.105,bottle,metal);
  for(let j=-2;j<=2;j++){
    const x=.283+j*1.322;
    if(!open)b(x,.274,.184,1.279,2.382,.101,j===0?bottle:jade,metal);
    if(!open)b(x,2.183,.238,1.211,.357,.032,celadon,china);
    if(!open)b(x,2.231,.265,1.073,.194,.042,ivory,china);
    if(!open)b(x,.189,.241,1.228,.62,.077,walnut,wood);
    b(x,2.629,.637,.077,.223,1.09,walnut,wood);
    lit(x,2.823,.934,.427,.042,.087,light,1.255);
    if(open)continue;
    if(j===0){
      b(x,-.053,.323,1.234,2.218,.085,slate,metal);
      for(const s of [-1,1]){
        b(x+s*.302,.201,.369,.55,1.864,.024,coffee,metal);
        b(x+s*.077,.745,.413,.024,.613,.114,bronze,brass);
      }
      continue;
    }
    for(let k=-4;k<=4;k++)b(x+k*.129,.821,.277,.056,1.324,.101,shade(walnut,.74+.47*roll()),wood);
    b(x,.749,.433,1.164,.104,.574,ivory,stone);
    b(x,.842,.486,1.086,.057,.371,earth,stone);
    for(let k=-1;k<=1;k++)foliage(K,x+.317*k,.887,.476,.38+.318*roll(),5);
  }
  // Bring the fascia forward over the blind box so the letters
  // remain legible to someone standing at the crossing.
  const lip=open?1.307:.529;
  b(.245,3.05,open?.643:.252,7.116,.794,open?1.329:.561,slate,metal);
  letters('KOPI');
  emit('valeKOPI',.236,3.176,lip,2.163,.513,.063,ivory,metal,0,.46,145);
  for(const s of [-1,1]){
    b(.244+3.514*s,-.071,.146,.237,3.911,.41,ivory,stone);
    b(.244+2.257*s,3.44,lip+.005,1.873,.031,.036,bronze,brass);
    for(let j=0;j<4;j++)b(.244+(3.937+j*.407)*s,-.066,.102,.193,3.927,.244,walnut,wood);
  }
  // The upper slab originally had a blind end above the shop. Vary the
  // external sunshades and service lockers by bay. Keep the existing
  // horizontal access rail at each storey clear of the shutters.
  for(let k=0;k<4;k++){
    const y=4.467+k*3.5;
    for(let i=-1;i<=1;i++){
      const u=i*3.495-.23;
      b(u,y,.022,2.94,2.703,.136,slate,metal);
      b(u,y+.121,.095,2.683,2.442,.043,coffee,metal);
      for(let j=-1;j<=1;j++){
        const x=u+.871*j;
        b(x,y+.192,.126,.814,2.298,.041,shade(celadon,.343+.444*roll()),china);
        b(x,y+1.893,.152,.822,.047,.056,bottle,metal);
        if((j-i+k)%3===0)
          for(let l=0;l<8;l++)b(x,y+.328+l*.213,.219,.845,.122,.164,walnut,wood);
      }
      b(u,y-.062,.192,3.136,.156,.502,ivory,stone);
      b(u,y+2.633,.148,3.143,.18,.434,ivory,stone);
      if((i+k)%2){
        b(u-.448,y+.056,.446,1.658,.387,.41,jade,metal);
        b(u-.448,y+.439,.44,1.55,.037,.373,earth,stone);
        for(let n=0;n<4;n++)foliage(K,u-1.009+.368*n,y+.471,.457,.345+.352*roll(),4);
      }else{
        b(u+.733,y+.051,.399,.955,.597,.371,celadon,metal);
        for(let l=0;l<5;l++)b(u+.685,y+.122+l*.082,.603,.687,.041,.053,steel,metal);
      }
    }
  }
  if(open)return;
  b(.249,-.076,.621,7.229,.145,1.263,slate,stone);
  b(.247,.064,.653,7.192,.047,1.246,ivory,stone);
}
export function opposite(w,f,open=false){
  const groups=[];
  for(const [v,width,depth,build] of [[-5.411,9.48,13.4,service],[5.265,11.366,13.2,shop]]){
    const wall=frontage(w,f,v,width,depth);
    if(!wall)continue;
    const K=kit(wall,495,{frontEdge:-Infinity});
    build(K,open);
    groups.push([K,...f.local(wall.x,wall.z),...(v>0?[9.16,11.379]:[1.9,7.116])]);
  }
  return groups;
}
