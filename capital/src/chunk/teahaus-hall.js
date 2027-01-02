// Singapore precedents in chunk/audit/teahaus.md. Counter and packing
// room have their own clear working aisles behind this public route.
import {MESH,lay} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {metal,stone,wood,plaster,brass,china,bronze,ink,shade,linen,tile,glow,paper} from './room-kit.js';
import {ivory,jade,slate,clay,bottle,straw} from './fern-materials.js';
import {glazing} from './vale-glass.js';
import {letters} from './channel-letters.js';
const {sin,cos,PI}=Math;
const red=[.512,.045,.013],gold=[.68,.327,.069],brown=[.124,.046,.018],nut=[.23,.095,.032];
const indigo=[.031,.092,.198],yellow=[.814,.477,.039],cream=[.72,.636,.462],inkstone=[.044,.062,.059];
function shapes(){
  if(MESH.inTeaMoon)return;
  // The jambs continue into a curved head, with a projecting timber
  // return on both faces. The lower 2.14 m has a straight clear width.
  let F=[];
  for(let i=0;i<32;i++){
    const point=(i,r,z)=>[r*cos(i*PI/32),r*sin(i*PI/32),z];
    for(const z of [-.5,.5])
      quad(F,[point(i,.421,z),point(i,.5,z),point(i+1,.5,z),point(i+1,.421,z)],[0,0,z]);
    for(const r of [.421,.5]){
      const n=point(i+.5,r===.5?1:-1,0);
      quad(F,[point(i,r,-.5),point(i,r,.5),point(i+1,r,.5),point(i+1,r,-.5)],n);
    }
  }
  lay('inTeaMoon',F);
  // Form the ridges and bevelled edges from one continuous rubber
  // extrusion. Vertical overlays at the door used to share a scanline.
  F=[];
  const edge=[[-.5,.07],[-.468,.55]];
  for(let i=-2;i<=2;i++){
    const z=i*.163;
    edge.push([z-.035,.55],[z-.018,1],[z+.018,1],[z+.035,.55]);
  }
  edge.push([.468,.55],[.5,.07]);
  for(let i=1;i<edge.length;i++){
    const [v,y]=edge[i-1],[V,Y]=edge[i];
    quad(F,[[-.5,y,v],[.5,y,v],[.5,Y,V],[-.5,Y,V]],[0,1,0]);
    for(const x of [-.5,.5])quad(F,[[x,0,v],[x,y,v],[x,Y,V],[x,0,V]],[x,0,0]);
  }
  for(const z of [-.5,.5])quad(F,[[-.5,0,z],[.5,0,z],[.5,.07,z],[-.5,.07,z]],[0,0,z]);
  quad(F,[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5]],[0,-1,0]);
  lay('inTeaTread',F);
  // Handled porcelain pot, flared spout, and woven basket bail.
  F=[];
  tube(F,[[.18,.32,0],[.476,.367,0],[.578,.432,0],[.627,.611,0],[.735,.752,0],[.851,.802,0]],t=>.062+.128*(1-t)**2,12);
  tube(F,Array.from({length:19},(_,i)=>[-.348-.327*sin(i*PI/18),.472+.279*cos(i*PI/18),0]),.041,8);
  lay('inTeaService',F);
  F=[];
  tube(F,Array.from({length:25},(_,i)=>[.487*cos(i*PI/24),sin(i*PI/24),0]),.021,7);
  lay('inTeaBail',F);
  // Faceted paper globe with compressed ribs. The shade shares a single
  // draw across all three rows of pendants.
  F=[];const centers=[],rings=[];
  for(let i=0;i<=22;i++){
    const t=i/22,r=(.493-.018*(i%2))*Math.sqrt(1-(t-.5)**2*3.65);
    centers.push([0,t,0]);
    rings.push(Array.from({length:18},(_,j)=>[r*cos(j*PI/9),t,r*sin(j*PI/9)]));
  }
  skin(F,rings,centers);lay('inTeaGlobe',F);
}
function light(K,x,y,v,d,ceiling){
  const {emit,cyl}=K,h=d*1.13;
  cyl(x,y+h,v,.014,ceiling-y-h,ink);
  emit('inTeaGlobe',x,y,v,d,h,d,[1,.50,.167],glow,0,1.43);
  for(let j=0;j<2;j++)cyl(x,y-.019+j*(h-.005),v,.343*d,.042,brown,wood);
  cyl(x,y-.045,v,d*.21,.026,bronze,brass);
}
function moon(K,G){
  const {b,emit,lit}=K,z=-5.323;
  for(const s of [-1,1]){
    b(s*1.139,0,z,.194,2.14,.271,brown,wood);
    b(s*1.24,0,z,.028,2.194,.281,bronze,brass);
    b(s*2.819,0,z,3.135,.821,.138,nut,wood);
    b(s*2.819,.821,z,3.135,.081,.211,brown,wood);
    b(s*2.819,2.89,z,3.135,.871,.147,cream,plaster);
    for(let i=0;i<10;i++){
      const x=s*(1.349+i*.322);
      b(x,.902,z,.048,1.988,.098,brown,wood);
      b(x,.142,z+.079,.252,.591,.038,brown,wood);
      if(i%2)b(x,.984,z+.029,.227,1.811,.019,bottle,linen);
    }
    for(const y of [1.155,2.498,2.812,3.574])b(s*2.821,y,z,3.137,.051,.167,brown,wood);
    G.end(s>0?1.259:-4.377,s>0?4.377:-1.259,.912,2.888,2.888,z-.064,1);
    for(let i=0;i<8;i++){
      const x=.109+i*.151,y=2.14+.789*Math.sqrt(1.236**2-(x-.07)**2);
      b(s*x,y,z,.054,3.188-y,.073,bronze,brass);
    }
  }
  emit('inTeaMoon',0,2.14,z,2.472,1.954,.278,brown,wood);
  emit('inTeaMoon',0,2.14,z,2.366,1.89,.288,bronze,brass);
  emit('inTeaMoon',0,2.14,z,2.306,1.827,.295,brown,wood);
  b(0,3.186,z,2.537,.582,.192,brown,wood);
  b(0,3.222,z+.106,2.372,.433,.034,bottle,metal);
  letters('STOCK');
  emit('valeSTOCK',0,3.302,z+.128,1.847,.258,.022,[1,.763,.347],glow,0,.824);
}
function sampleStand(K,f){
  // A yellow stand holds complimentary tea, just inside the public bay.
  const {b,emit,cyl}=K,x=-.72,z=4.534;
  for(const s of [-1,1])for(const t of [-1,1])b(x+.321*s,0,z+.243*t,.047,.867,.047,yellow,metal);
  for(const y of [.143,.826])b(x,y,z,.735,.061,.576,yellow,metal);
  b(x,.213,z,.609,.61,.424,red,wood);
  for(let j=0;j<7;j++)b(x+(j-3)*.079,.268,z+.22,.021,.477,.036,bronze,brass);
  const a=x+.076,d=z-.046;
  cyl(a,.887,d,.384,.046,nut,wood);
  for(let j=0;j<5;j++)emit('inHoop',a,.934+j*.023,d,.403,.019,.403,j%2?gold:nut,wood);
  emit('inTeaBail',a,1.013,d,.412,.332,.397,nut,wood,-.42);
  emit('inTeaGlobe',a,.94,d,.276,.208,.276,ivory,china);
  emit('inTeaService',a,.932,d,.292,.244,.292,ivory,china,-2.55);
  cyl(a,1.119,d,.179,.026,indigo,china);cyl(a,1.145,d,.046,.032,ivory,china);
  for(let j=0;j<3;j++){
    const v=z+(j-1)*.138;
    emit('inDish',x-.231,.887,v,.12,.019,.12,indigo,china);
    emit('inCup',x-.231,.901,v,.079,.057,.079,ivory,china);
  }
  f.mark('free tea stand',x,z,.887);
}
function caddies(K,f){
  const {b,cyl,emit,lit,roll}=K;
  const palette=[red,yellow,indigo,jade,ivory,bottle];
  for(let a=0;a<4;a++){
    const z=1.887-a*1.829;
    b(4.308,0,z,.149,2.993,1.816,inkstone,wood);
    b(4.026,0,z,.411,.69,1.81,brown,wood);
    for(let i=0;i<3;i++){
      const v=z+(i-1)*.579;
      b(3.804,.092,v,.064,.548,.541,nut,wood);
      b(3.764,.156,v,.019,.402,.44,brown,wood);
      b(3.741,.472,v,.035,.055,.104,bronze,brass);
    }
    for(let j=0;j<=4;j++){
      const y=.69+j*.532;
      b(4.008,y,z,.449,.057,1.811,brown,wood);
      b(3.778,y+.021,z,.018,.019,1.8,bronze,brass);
      if(j===4)break;
      lit(4.09,y+.505,z,.037,.014,1.666,[1,.668,.29],1.581);
      const k=(j*3+a*4+j*a)%6,round=(a+j)%3===0;
      const count=round?6:j===0?5:7,span=1.644/count;
      for(let i=0;i<count;i++){
        if(roll()<.083)continue;
        const v=z+(i-(count-1)/2)*span,w=span*.897,h=.292+.072*(j===0)+roll()*.042;
        const c=shade(palette[(k+(i>=count/2?1:0))%6],.776+.22*roll());
        if(round){
          cyl(3.997,y+.057,v,w,h,c,metal);cyl(3.997,y+.057+h,v,w+.007,.029,gold,brass);
        }else{
          b(3.997,y+.057,v,.258,h,w,c,metal);
          b(3.997,y+.057+h,v,.263,.026,w+.006,bronze,brass);
        }
        const x=round?3.994-w*.5:3.859;
        b(x,y+.088,v,.019,h*.713,w*.607,c[0]>.4?indigo:cream,linen);
        b(x-.013,y+.181,v,.014,.052,w*.294,c[0]>.4?gold:red,metal);
        for(let g=0;g<2;g++)b(x-.014,y+.113+g*.021,v,.012,.012,w*.37,gold,brass);
      }
    }
    for(const s of [-1,1])b(4.005,0,z+s*.883,.454,2.969,.048,nut,wood);
    if(a===1)f.mark('wholesale tea caddies',3.73,z,1.289);
  }
  b(4.007,2.996,-.859,.537,.13,7.31,brown,wood);
  // Low freestanding display island, with open tray and sealed tea cakes.
  const x=.421,z=-.697;
  b(x,0,z,1.123,.108,3.001,inkstone,stone);
  b(x,.108,z,1.043,.648,2.911,nut,wood);
  for(let s of [-1,1]){
    b(x+s*.53,.146,z,.038,.562,2.745,brown,wood);
    for(let i=0;i<14;i++)b(x+s*.565,.163,z+(i-6.5)*.197,.049,.516,.044,nut,wood);
  }
  b(x,.756,z,1.211,.093,3.093,cream,stone);
  for(let j=0;j<3;j++){
    const v=z+(j-1)*.972;
    b(x,.849,v,.932,.049,.839,brown,wood);
    if(j===1){K.plant(x,.898,v,.691,jade);continue}
    for(let i=0;i<4;i++){
      const a=x+(i%2?.212:-.212),d=v+(i>=2?.186:-.186);
      const n=1+((i*3+j)%4);
      for(let k=0;k<n;k++)cyl(a,.898+k*.052,d,.321-.008*k,.052,k%2?paper:cream,linen);
      cyl(a,.899+n*.052,d,.198,.007,[indigo,red,jade,yellow][i],linen);
      cyl(a,.906+n*.052,d,.069,.006,bronze,brass);
    }
  }
  f.mark('pressed tea cakes',x,z+.97,.931);
}
export function hall(w,K,E,f){
  shapes();
  const {b,lit,emit}=K,G=glazing(w,f);
  for(const [front,back,c] of [[3.605,-5.266,[.473,.369,.243]],[-5.266,-9.393,[.35,.311,.244]]])
    b(0,-.081,(front+back)/2,8.792,.081,front-back,c,tile|128);
  for(let s of [-1,1]){
    b(s*3.336,-.003,-.813,.057,.009,8.79,bottle,stone);
    b(s*3.435,-.003,-.813,.107,.009,8.79,cream,stone);
    b(s*4.352,0,-2.829,.073,.124,13.091,brown,wood);
    b(s*3.97,3.456,-2.889,.809,.307,12.966,nut,wood);
    lit(s*3.609,3.438,-2.832,.056,.018,12.762,[1,.76,.427],1.8);
  }
  for(let i=0;i<7;i++){
    const v=3.024-1.953*i;
    b(0,3.514,v,7.115,.255,.186,brown,wood);
    b(0,3.49,v,7.108,.025,.102,nut,wood);
  }
  for(let i=0;i<3;i++){
    const z=2.056-2.744*i;
    light(K,.762,2.606,z,.489,3.77);
    for(const s of [-1,1])light(K,s*2.39,2.747,z-.298,.361,3.77);
  }
  // A glazed shopfront set back from the three original pillars.
  b(0,2.509,3.465,8.781,.207,.27,brown,wood);
  b(0,3.552,3.451,8.779,.215,.285,nut,wood);
  G.end(-4.33,4.33,2.698,3.609,3.609,3.37,1);
  for(const s of [-1,1]){
    for(const [a,d] of [[0,1.177],[3.143,4.39]]){
      const x=(a+d)*.5*s,w=d-a;
      b(x,0,3.473,w,.582,.228,bottle,wood);
      b(x,.582,3.473,w,.073,.269,nut,wood);
      G.end(s<0?-d:a,s<0?-a:d,.651,2.51,2.51,3.435,1);
      b(x,2.129,3.458,w,.052,.078,bronze,brass);
      for(let j=0;j<4;j++)b(x+(j-1.5)*.28,2.181,3.458,.041,.325,.078,brown,wood);
    }
    for(let u of [1.138,3.182,4.344]){
      b(u*s,0,3.46,.092,2.51,.268,brown,wood);
      b(u*s,.082,3.604,.052,2.329,.028,bronze,brass);
    }
    b(s*2.16,0,3.455,1.939,.012,.318,bronze,brass);
    // Split gold and blue canvas valances identify the two doors.
    const name=s<0?'TEA':'STOCK';letters(name);
    for(let j=0;j<4;j++)b(2.16*s+(j-1.5)*.472,2.179+(j%2)*.026,3.757,.45,.472,.027,s<0?gold:indigo,linen);
    emit('vale'+name,s*2.16,2.287,3.777,name==='TEA'?.78:1.196,.241,.031,ivory,metal);
    b(s*2.117,-.101,4.399,4.227,.101,1.588,[.379,.334,.237],tile|128);
    b(s*2.115,2.966,4.331,3.457,.208,1.443,cream,plaster);
    for(let i=0;i<8;i++)b(s*2.115+(i-3.5)*.416,2.937,4.317,.051,.029,1.388,nut,wood);
    light(K,s*3.398,2.329,4.681,.377,2.966);
  }
  b(0,-.103,5.299,8.471,.103,.212,[.335,.29,.225],tile|128);
  b(0,2.962,3.947,.807,.347,.682,brown,wood);
  // Half-height glazed tile returns protect the jambs from damp shoes
  // and hand trucks. Slats above the backlit crest conceal the fixings.
  for(const s of [-1,1]){
    for(const x of [.368,3.856]){
      b(s*x,.061,4.655,.038,.566,1.465,jade,tile);
      b(s*x,.643,4.655,.052,.036,1.472,bronze,brass);
      for(let j=0;j<5;j++)b(s*x,.716,4.091+j*.285,.048,2.195,.168,j%2?brown:nut,wood);
    }
    b(s*4.228,.647,5.424,.66,.043,.053,bronze,brass);
    b(s*4.228,.732,5.414,.604,1.739,.033,brown,wood);
    for(let j=0;j<6;j++)b(s*4.228+(j-2.5)*.092,.806,5.447,.052,1.587,.051,nut,wood);
    b(s*4.228,1.51,5.493,.466,.498,.047,jade,metal);
    emit('inTeahausMark',s*4.228,1.576,5.519,.385,.361,.362,straw,brass);
    emit('inTeaTread',s*2.154,0,4.107,1.856,.01,.633,s<0?bottle:indigo,linen);
  }
  b(0,.726,5.421,.642,1.991,.045,bottle,wood);
  for(const y of [.8,2.617])b(0,y,5.451,.596,.031,.025,bronze,brass);
  for(const [i,key] of ['T','E','A'].entries()){
    letters(key);emit('vale'+key,0,2.031-i*.526,5.456,.446,.423,.033,straw,brass);
  }
  sampleStand(K,f);
  K.plant(-3.506,0,4.47,.701,bottle);
  K.plant(3.531,0,4.509,.593,clay);
  moon(K,G);caddies(K,f);dispatch(K,f);G.finish(-3);
}

// Two rows of ticket pegs carry pending orders. Offcuts of the actual
// packing paper act as lot markers. The brass line maps the house call
// from the shop to Kopi's back door across the lane.
function dispatch(K,f){
  const {b,emit,lit,cyl,roll}=K,rose=[.843,.143,.296];
  b(0,.915,-9.313,1.447,1.739,.132,brown,wood);
  b(0,.978,-9.231,1.324,1.616,.033,bottle,metal);
  for(const y of [1.756,2.325,2.491])b(0,y,-9.192,1.26,.011,.028,bronze,brass);
  letters('KOPI');
  emit('valeKOPI',0,2.095,-9.207,.887,.204,.029,cream,brass);
  for(const [x,y,w,h] of [[-.372,1.91,.299,.014],[-.23,1.91,.016,.104],[.051,2.002,.555,.012],[.319,1.906,.015,.094],[.404,1.895,.192,.014]])
    b(x,y,-9.184,w,h,.009,straw,brass);
  for(const x of [-.524,.526])b(x,1.862,-9.183,.082,.094,.014,rose,metal);
  for(const y of [1.294,1.628]){
    b(0,y,-9.177,1.213,.037,.038,nut,wood);
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.196,h=.185+.084*roll();
      cyl(x,y-.019,-9.136,.028,.086,bronze,brass);
      if(y<1.6&&j>=4)continue;
      b(x,y-h,-9.151,.162,h,.013,j%3?paper:rose,linen);
      for(let p=0;p<4;p++)b(x-.019,y-.063-p*.023,-9.142,.043+.064*roll(),.008,.006,ink,metal);
      b(x+.038,y-h+.02,-9.141,.035,.03,.009,j%3?red:bottle,metal);
    }
  }
  b(0,.854,-9.192,1.601,.079,.333,nut,wood);
  for(let i=0;i<3;i++){
    b(-.3,.933+i*.025,-9.192,.416,.025,.245,i===1?rose:paper,linen,.063*i);
    b(.182+i*.114,.933,-9.197,.095,.105,.076,i%2?gold:red,wood);
  }
  for(const x of [-2.222,2.222]){
    for(const s of [-1,1])cyl(x+s*1.116,2.871,-8.189,.013,.899,ink);
    b(x,2.777,-8.189,2.947,.126,.217,slate,metal);
    lit(x,2.754,-8.189,2.819,.022,.134,[1,.84,.653],2.3);
  }
  f.mark('Kopi dispatch tickets',0,-9.141,1.524);
}
