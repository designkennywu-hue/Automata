// Four small buildings stand in open public space. Their roof, loading edge or
// shelter needs to make sense in profile as well as through the main entrance.
import {wood,linen,brass,stone,metal,china,ink,bronze,paper,rust,steel,walnut,honey,
  mist,lamp,blue,shade} from './room-kit.js';

export function porch(S,K){
  const {b,lit}=K,{flip:F,offset,H,accent:A,biome}=S;
  const timber=biome==='suburb'||biome==='town',c=timber?walnut:ink;
  for(const q of [-1,1]){
    const x=offset+q*1.191;
    b(x,0,3.741,.167,2.62,.662,c);
    b(x,.043,4.082,.175,.187,.08,bronze,brass);
    lit(x,1.843,4.085,.083,.256,.058,lamp,2.45);
    for(const y of [1.798,2.088])b(x,y,4.093,.127,.048,.102,c);
    b(q*2.726,0,3.566,2.872,.936,.149,A);
    b(q*2.721,.921,3.62,2.903,.089,.269,c);
    b(q*3.864,.985,3.601,.598,1.562,.132,A);
    b(q*1.562,.985,3.601,.512,1.562,.132,A);
    if(q!==F){
      for(let j=0;j<11;j++){
        const u=q*(1.872+.15*j);
        b(u,1.018,3.633,.081,1.524,.158,c,wood,.352*q);
      }
    }
  }
  b(offset,2.541,3.992,2.828,.135,1.099,c);
  b(offset,2.675,3.992,2.923,.068,1.155,steel,metal);
  if(timber)for(let i=-4;i<=4;i++)b(offset+.299*i,2.743,3.986,.043,.059,1.144,c);
  b(offset+F*1.536,1.133,3.782,.368,.337,.304,ink,metal);
  b(offset+F*1.536,1.357,3.941,.286,.049,.012,bronze,brass);
  b(offset,2.771,3.614,2.377,H-2.872,.095,shade(A,.56),wood);
}

function shelter(S,K){
  const {b,lit,bench,plaque,cyl}=K,{H,accent:A}=S;
  // A low folded edge wraps the hall. Bronze blades screen the roof plant.
  b(0,H+.179,.02,8.959,.282,7.769,ink,metal);
  b(0,H+.445,0,8.992,.077,7.785,bronze,brass);
  b(.918,H+.514,-.723,4.498,.832,3.038,A,metal);
  for(let j=0;j<21;j++)b(j*.231-1.401,H+.533,.866,.079,.928,.198,bronze,brass,.61);
  for(let q of [-1,1]){
    cyl(q*3.891,.03,5.41,.163,2.905,bronze,brass);
    cyl(q*3.891,-.066,5.41,.362,.322,ink);
    if(S.biome!=='monument')bench(q*2.609,4.568,2.018,-1,A);
    b(q*2.609,-.112,4.711,2.392,.189,1.601,steel,stone);
    lit(q*2.713,2.68,4.916,2.062,.063,.073,lamp,3.42);
  }
  for(let j=-7;j<=7;j++)b(j*.578,2.736,4.697,.078,.17,2.083,bronze,brass);
  b(0,2.882,4.721,8.881,.092,2.209,A,metal);
  b(0,2.711,5.787,8.886,.273,.101,ink,metal);
  b(0,2.842,5.851,8.853,.042,.044,bronze,brass);
  for(const q of [-1,1])b(2.886+q*.992,2.054,3.941,.066,.714,.093,ink,metal);
  plaque(2.886,2.042,3.958,2.109,22,A);
}

function sailworks(S,K){
  const {b,lit,emit,cyl}=K,{H,accent:A}=S;
  for(let j=-1;j<=1;j++){
    const x=j*2.866;
    emit('inSaw',x,H+.163,0,2.869,1.198,7.711,A,metal);
    b(x-1.398,H+.448,0,.093,.896,7.648,blue,metal);
    for(let i=-5;i<=5;i++)b(x-1.457,H+.327,i*.736,.107,1.021,.071,steel,metal);
    b(x-1.395,H+1.293,0,.218,.132,7.827,steel,metal);
  }
  // The carrying beam projects past the fascia, with a hoist and pulley
  // above the loading door and two separate roller blinds over the windows.
  for(const q of [-1,1]){
    b(q*2.719,2.494,4.164,2.896,.114,1.256,A,metal);
    for(let i=0;i<6;i++)b(q*2.719,2.296+i*.056,4.779,2.893,.04,.067,steel,metal);
    b(q*3.945,-.116,4.622,.137,2.628,.137,steel,metal);
  }
  b(0,H-.147,4.362,.194,.187,2.213,ink,metal);
  b(0,H-.202,4.362,.314,.057,2.227,steel,metal);
  for(let q of [-1,1])cyl(q*.112,2.738,5.167,.031,H-2.935,ink);
  emit('ring',0,2.621,5.169,.344,.344,.158,bronze,brass);
  lit(-1.172,2.377,3.681,.074,.143,.089,rust,3.02);
}

function kiln(S,K){
  const {H,accent:A,wall:W,flip:F}=S,{b,cyl,emit}=K;
  b(0,H+.155,0,8.942,.276,7.818,walnut);
  for(let j=0;j<29;j++)b(j*.303-4.242,H+.423,0,.271,.093,7.778,rust,china);
  const x=-2.513*F;
  emit('inKiln',x,H+.369,.714,2.786,3.139,2.786,rust,stone);
  for(const [y,d] of [[.598,2.734],[1.005,2.543],[2.573,1.78],[3.38,1.526]])
    cyl(x,H+y,.714,d,.122,walnut,stone);
  b(1.207*F,H+.487,.25,3.064,.587,2.441,W,stone);
  for(let j=0;j<8;j++)b(1.207*F,H+.531+j*.067,1.523,2.729,.041,.189,walnut);
  b(1.207*F,H+1.074,.25,3.422,.147,2.723,A,china);
  for(const q of [-1,1]){
    const u=2.753*q;
    for(const y of [.45,.93,1.436]){
      b(u,y,3.983,2.049,.062,.611,walnut);
      for(let j=-2;j<=2;j++){
        const d=.157+.148*K.roll();
        emit('inJar',u+.381*j,y+.064,4.009,d,1.24*d,d,K.pick([paper,rust,honey,mist]),china);
      }
    }
    for(const k of [-1,1])b(u+k,0,3.992,.076,1.516,.459,honey);
  }
}

export function specialRoof(S,K){
  const build={bank:shelter,marine:sailworks,pottery:kiln}[S.type];
  if(!build)return false;
  build(S,K);return true;
}
