// Wanhua study. Two different exchanges share a lease. A staff member
// takes measurements at the open sash. Ticketed garments can be collected
// from the smaller weatherproof opening after the security curtain drops.
import {MESH,lay} from '../meshes.js';
import {tube,box,quad} from './under-base.js';
import {glazing} from './vale-glass.js';
import {metal,stone,wood,linen,brass,bronze,steel,ink,blue,walnut,honey,paper,porcelain,mist,rust,lamp,shade} from './room-kit.js';

const enamel=metal|64;
const tea=[.064,.159,.138],straw=[.776,.493,.097],oxblood=[.373,.038,.029],pearl=[.654,.602,.495];
function dies(){
  if(MESH.threadType)return;
  // Raised two-sided enamel blade. 西服, read top down. Coordinates in
  // tenths of a character. Reflection is avoided by turning the whole die.
  const letters=[],metalwork=[],seam=[];
  const glyph=(y,lines)=>{
    for(const path of lines)tube(letters,path.map(([u,v])=>[(u-5)*.039,y+(10-v)*.044,0]),.014,6);
  };
  glyph(.585,[
    [[.1,1],[9.9,1]],[[1,9.7],[1,3.5],[9,3.5],[9,9.7]],[[1,9.1],[9,9.1]],
    [[4,1],[4,4.7],[3.6,6.2],[2.2,7.3]],[[6,1],[6,6.6],[6.45,7],[8.95,7]]
  ]);
  glyph(.065,[
    [[.2,9.7],[.9,7],[.9,1],[3.6,1],[3.6,9.1],[3.2,9.6],[2.3,9.4]],
    [[1,3.7],[3.6,3.7]],[[1,6.2],[3.6,6.2]],
    [[5,9.9],[5,1],[9.3,1],[9.1,3.1],[8.8,3.5],[7.4,3.35]],
    [[5,4.8],[9.25,4.8],[8.2,7.3],[7,8.65],[5.7,9.5]],[[5.9,4.8],[6.64,6.66],[8,8.5],[9.95,9.6]]
  ]);
  lay('threadType',letters);
  for(let j=0;j<28;j++)box(metalwork,-.5,j/28,0,.5,j/28+.031,.018);
  lay('threadShutter',metalwork);
  for(let i=0;i<25;i++){
    const a=i*.04-.5;
    box(seam,a,0,-.046,a+.015,.009,.046);
  }
  lay('threadDrain',seam);
  // Draped, double-sided cotton over a round hanging bar. The back of the
  // towel ends higher than the front, with gathers running into the hem.
  const shears=[];
  for(const q of [-1,1]){
    tube(shears,Array.from({length:21},(_,i)=>{
      const t=i*Math.PI/10;
      return [-.307+.127*Math.cos(t),q*(.125+.085*Math.sin(t)),.005*q];
    }),.022,6);
    tube(shears,[[-.203,.107*q,0],[-.011,.012*q,.009*q],[.449,-.16*q,.009*q]],
      t=>[.022,.037,.005][Math.round(2*t)],7);
  }
  lay('threadShears',shears);
  const fabric=[];
  function at(i,j,k){
    const u=i/18,t=j/6,r=k?2-t:t,s=k?1:-1;
    return [u-.5+.014*Math.sin(8*u+3*r),.013-r*(s<0?.97:.78)+.017*Math.sin(u*7+r*3),
      s*(.032+.016*r)+.023*Math.sin(22*u+2*r)+.008*Math.sin(54*u-3*r)];
  }
  for(let k=0;k<2;k++)for(let i=0;i<18;i++)for(let j=0;j<6;j++){
    const u=k?12-j:j,v=k?11-j:j+1;
    const a=at(i,u,k),b=at(i+1,u,k),c=at(i+1,v,k),d=at(i,v,k);
    if(!j){a[2]=b[2]=0;a[1]=b[1]=.026;}
    for(const q of [-1,1])quad(fabric,[a,b,c,d],[0,0,q]);
  }
  lay('threadCotton',fabric);
}

function counter(f,{b,lit,emit,cyl}){
  const x=2.234;
  // The original lower sill is retained. A locked panel, service counter
  // and roll-up sash replace just the former right mannequin display.
  b(x,.352,3.431,2.08,.568,.238,tea,wood);
  for(let i=0;i<19;i++)b(1.286+i*.105,.399,3.564,.079,.471,.045,i%4===0?walnut:honey,wood);
  b(x,.891,3.446,2.109,.088,.771,walnut);
  b(x,.97,3.454,2.097,.032,.743,pearl,stone);
  b(x,.911,3.832,2.088,.034,.025,bronze,brass);
  for(const u of [1.273,3.19]){
    b(u,.983,3.477,.049,1.341,.129,steel,metal);
    b(u,1.005,3.536,.023,1.29,.026,ink,metal);
  }
  b(x,2.238,3.481,1.92,.106,.273,tea,metal);
  b(x,2.22,3.532,1.833,.03,.036,bronze,brass);
  lit(x,2.218,3.398,1.522,.023,.09,[1,.811,.553],2.36);
  // Twin-edged tray. The middle 67 cm is free for a client's garment.
  for(const s of [-1,1])b(x+s*.354,1.009,3.45,.025,.035,.561,steel,metal);
  b(x,1.002,3.45,.749,.015,.578,tea,metal);
  for(let i=0;i<3;i++){
    emit('inFold',1.57,1.004+i*.059,3.389,.429,.063,.364,[blue,paper,oxblood][i],linen,.023*i);
  }
  b(1.558,1.189,3.399,.059,.009,.375,straw,linen);
  b(1.558,1.006,3.59,.061,.192,.012,straw,linen);
  b(1.643,1.197,3.452,.176,.005,.073,paper,linen,.043);
  // Return receipt, counter bell and tailor's rule with graduated edge.
  b(2.934,1.003,3.312,.356,.088,.35,ink,metal);
  b(2.936,1.087,3.297,.305,.101,.261,steel,metal);
  b(2.936,1.147,3.431,.236,.023,.018,ink,metal);
  b(2.936,1.105,3.493,.136,.053,.117,paper,linen);
  for(let i=0;i<5;i++)b(2.939,1.158,3.46+i*.017,.084,.002,.005,ink,linen);
  cyl(2.872,1.005,3.688,.176,.042,ink);
  emit('dome',2.872,1.047,3.688,.163,.073,.163,bronze,brass);
  cyl(2.872,1.117,3.688,.037,.027,bronze,brass);
  b(x,1.003,3.782,1.009,.006,.066,straw,linen);
  for(let j=0;j<=50;j++)b(x-.5+j*.02,1.009,3.773,.003,.002,j%5?.016:.043,ink,metal);
  f.mark('alterations handoff',x,3.734,1.017);
}

function curtains(f,{b,emit}){
  for(const [left,right] of [[-5.89,-1.183],[-1.183,1.158],[1.158,3.335]]){
    const x=(left+right)/2,w=right-left;
    b(x,2.473,3.924,w-.015,.267,.301,shade(tea,.77),enamel);
    b(x,2.475,4.075,w-.058,.048,.022,steel,metal);
    if(!f.shopClosed)continue;
    // A continuous backing blocks passage even where the pressed ribs
    // disappear at distance. No shutter covers the separate return bank.
    b(x,-.052,3.941,w,2.556,.055,ink,enamel);
    emit('threadShutter',x,-.027,3.97,w-.011,2.552,1,left<-2?[.288,.32,.286]:[.235,.296,.271],enamel,0,.38,148);
    b(x,-.035,3.985,w-.009,.116,.079,tea,metal);
    b(x,.714,3.991,.386,.051,.088,steel,metal);
    b(x,.77,3.997,.071,.096,.045,bronze,brass);
  }
  for(const x of [-5.855,3.337]){
    b(x,-.078,3.939,.089,2.641,.157,steel,metal);
    b(x,.017,4.022,.039,2.465,.027,tea,metal);
  }
}

function arcade(f,{b,lit,emit,cyl}){
  // A cast trade mark on a recessed signboard above the new service bay.
  b(1.59,2.892,3.796,2.079,.524,.044,oxblood,enamel);
  emit('threadShears',1.586,3.154,3.858,1,1,1,paper,brass,0,.427,148);
  emit('disc',1.582,3.115,3.899,.081,.081,.024,bronze,brass);
  for(const q of [-1,1]){
    b(1.59+q*.743,3.139,3.82,.349,.026,.024,bronze,brass);
    for(const y of [2.926,3.343])
      emit('disc',1.59+q*.978,y,3.829,.033,.033,.017,steel,metal);
  }
  // The extension drains into the existing stack. No posts or street
  // fixtures are rooted at shop level, 8 cm above the pavement here.
  for(const y of [2.412,3.496])b(-5.974,y,4.489,.052,.063,1.826,ink,metal);
  b(-5.97,2.37,5.082,.134,1.178,.62,oxblood,enamel);
  for(const q of [-1,1]){
    emit('threadType',-5.97+.084*q,2.399,5.085,1,1,1,paper,brass,q*Math.PI/2,.5,148);
    for(const z of [4.815,5.353])b(-5.97+.074*q,2.394,z,.018,1.12,.013,straw,brass);
  }
  for(const h of [2.351,3.522])b(-5.97,h,5.082,.185,.052,.677,steel,metal);
  b(-.137,3.634,4.531,13.712,.148,1.996,tea,enamel);
  for(let i=0;i<30;i++)b(-6.88+.459*i,3.697,4.527,.048,.056,1.986,steel,metal);
  b(-.14,3.524,5.533,13.834,.219,.116,steel,enamel);
  b(-.14,3.508,5.601,13.858,.049,.039,tea,enamel);
  for(let i=0;i<4;i++){
    const x=-4.944+i*3.312;
    b(x,3.543,4.478,1.869,.099,.276,steel,metal);
    for(const s of [-1,1])lit(x,3.519,4.48+s*.075,1.674,.04,.044,[1,.903,.742],f.shopClosed&&i<3?.28:2.19);
  }
  for(const x of [-6.357,3.444]){
    b(x,-.08,4.713,.189,3.718,.202,tea,stone|192);
    b(x,-.079,4.714,.235,.529,.249,shade(tea,.63),stone);
    b(x,.422,4.719,.252,.055,.258,mist,stone);
    b(x,3.441,4.633,.215,.17,1.667,steel,metal);
    b(x,.476,4.824,.123,2.966,.021,pearl,stone|192);
    for(const y of [.667,2.899,3.386])b(x,y,4.722,.216,.057,.238,bronze,brass);
  }
  cyl(-6.365,-.077,4.914,.123,3.601,mist);
  for(const h of [.353,1.982,3.221])cyl(-6.365,h,4.914,.149,.048,steel);
  b(-6.367,3.448,5.183,.114,.098,.635,mist,metal);
  // Grilles just below the sheltered edge, run out beyond the door mats.
  for(let j=0;j<10;j++){
    const x=-5.956+j*1.305;
    b(x,-.092,5.563,1.301,.022,.14,ink,metal);
    emit('threadDrain',x,-.069,5.562,1.249,1,1,steel,metal,0,.36,62);
  }
  // Irregular concrete apron with a patch in an older municipal trench.
  for(const [x,z,w,d] of [[-4.732,5.883,2.78,.433],[-2.031,5.849,2.572,.376],[2.083,6.123,1.277,.911]]){
    b(x,-.09,z,w,.024,d,[.199,.192,.176],stone);
    b(x,-.07,z,w-.042,.01,d-.043,[.238,.231,.214],stone);
  }
}

function panes(w,f,T){
  const glass=glazing(w,f);
  const pane=(x,X,z,b,t)=>glass.end(x,X,b,t,t,z,1);
  for(let i=0;i<4;i++){
    const x=-5.856+i*1.181;
    pane(x,x+1.181,3.475,.353,2.71);
  }
  for(const [x,X] of [[-1.132,1.132],[1.132,3.353]])pane(x,X,3.471,2.346,2.715);
  for(let i=0;i<5;i++){
    const x=-6.834+i*1.524,X=x+1.524;
    pane(x,X,1.744,T+2.14,T+2.613);
    // Leave the centre sash slid aside in the operator's field of view.
    if(i!==2)pane(x,X,1.744,T+.57,T+2.127);
  }
  glass.finish(2.56);
}
function balcony(f,{b,lit,cyl,emit,plant},T){
  b(-5.322,T+2.471,2.561,1.597,.039,.04,steel,metal);
  for(const x of [-6.019,-4.603]){
    cyl(x,T+2.489,2.561,.028,.635,steel);
    cyl(x,T+3.083,2.561,.137,.041,pearl);
    b(x,T+2.461,2.562,.049,.076,.066,ink,metal);
  }
  for(const [x,w,h,c] of [[-5.77,.402,.81,paper],[-5.4,.261,.45,rust],[-4.916,.514,.71,blue]]){
    emit('threadCotton',x,T+2.488,2.561,w,h,.71,c,linen,0,.562,62);
    for(const q of [-1,1])b(x+.34*q*w,T+2.464,2.561,.023,.093,.064,honey);
  }
  // Take load on the parapet, including the outer edge of each plant pot.
  // Keep the slide-open launch position between the beds clear.
  for(const [x,width] of [[-3.641,.752],[-.96,1.337]]){
    b(x,T+.394,3.413,width,.049,.385,steel,metal);
    b(x,T+.441,3.232,width,.03,.024,tea,metal);
    for(const q of [-1,1]){
      b(x+.38*q*width,T+.226,3.394,.031,.167,.091,ink,metal);
      b(x+.38*q*width,T+.35,3.326,.031,.045,.229,ink,metal);
    }
  }
  plant(-3.73,T+.446,3.407,.554,rust);
  plant(-.606,T+.446,3.412,.682,tea);
  b(-1.237,T+.443,3.409,.525,.154,.242,pearl,stone);
  b(-1.237,T+.596,3.409,.481,.009,.209,walnut,stone);
  for(let i=0;i<9;i++)emit('inFrond',-1.442+i*.049,T+.602,3.381,.087,.108+.06*(i%3),.22,tea,8207,i*1.754);
  // Flush alignment marks, service trunk and recessed supply. No machine,
  // interactive charging or billing is assumed by this environment study.
  for(const s of [-1,1])for(const q of [-1,1]){
    b(-2.25+1.067*s,T+.003,2.46+.514*q,.265,.006,.024,straw,metal);
    b(-2.25+1.188*s,T+.003,2.46+.414*q,.025,.006,.169,straw,metal);
  }
  b(-5.167,T+.136,3.383,2.685,.052,.089,steel,metal);
  b(-3.797,T+.054,3.315,.407,.297,.213,tea,metal);
  b(-3.801,T+.078,3.201,.343,.229,.018,ink,metal);
  for(let i=0;i<4;i++)b(-3.762+i*.042,T+.121,3.18,.023,.105,.026,bronze,brass);
  lit(-3.873,T+.233,3.189,.099,.018,.018,[.28,1,.8],1.26);
  f.mark('balcony power inlet',-3.797,3.177,T+.186);
  f.property.above.bay={centre:f.at(-2.25,2.46),floor:f.y+T,width:2.4,depth:1.05};
  f.special.threadport=[-.722,2.545,T+1.447,109,34,74];
}

export function threadCounter(w,f,K,T){
  dies();counter(f,K);curtains(f,K);arcade(f,K);panes(w,f,T);balcony(f,K,T);
  Object.assign(f.special,{
    threadfront:[-3.359,7.724,1.584,-9,-11,81],
    threadsash:[2.271,4.956,1.39,2,11,62],
    threadrack:[-.222,2.051,1.472,57,10,66]
  });
}
