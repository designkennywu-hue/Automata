// Orchard Cottage. Desk controls and separate computer tower are based on
// the compact civilian home simulator arrangements photographed by Redbird.
// https://www.redbirdflight.com/landing/how-to-set-up-a-home-flight-simulator
// A low screen rail keeps the view of the market open above the instruments.
import {lay,MESH} from '../meshes.js';
import {box,tube} from './under-base.js';
import {metal,wood,linen,brass,china,ink,paper,steel,bronze,walnut,porcelain,
  lamp} from './room-kit.js';
const {sin,cos,PI}=Math;
const rust=[.582,.115,.045],fir=[.053,.158,.127],oak=[.457,.22,.078],
  indigo=[.049,.104,.169],warm=[.943,.652,.295],mint=[.103,.862,.493],
  ash=[.289,.321,.293],fog=[.527,.573,.504],blue=[.043,.361,.452],
  centre=5.561,axis=-1.894,top=.783;

function models(){
  if(MESH.valeKeys)return;
  const caps=[],wire=[],head=[],arms=[],base=[];
  for(let j=0;j<5;j++){
    const n=j===0?10:15;
    for(let i=0;i<n;i++){
      if(j===0&&i===4)box(caps,-.068,0,-.065,.068,.009,-.043);
      const x=j===0?(i<4?i-7:i-2)*.026:(i-7)*.026+.002*(j%2),z=j*.027-.054;
      box(caps,x-.011,0,z-.011,x+.011,.009,z+.011);
    }
  }
  lay('valeKeys',caps);
  // Suspension headband on a dedicated rest, with a cable loop to the amp.
  for(const z of [-.016,.016])
    tube(head,Array.from({length:11},(_,i)=>[.094*cos(i*PI/10),.179+.133*sin(i*PI/10),z]),.009,5);
  for(const s of [-1,1])tube(head,[[s*.093,.193,0],[s*.105,.144,0],[s*.079,.105,0]],.009,5);
  tube(head,[[.079,.063,0],[.096,.016,-.021],[.114,.007,.051],[.166,.007,.076],[.204,.007,.019]],.005,4);
  lay('valePhones',head);
  for(const [x,y,z] of [[.14,1.127,.235],[-.533,1.114,.178]]){
    tube(wire,[[x,y,z],[x,y-.061,z+.058],[x-.024,.902,z+.109],[x-.036,.823,.373],
      [x-.036,.765,.375],[x-.031,.688,.363],[.418,.648,.337]],.008,5);
  }
  tube(wire,[[.678,.692,.326],[.735,.547,.264],[.767,.221,.297],[.87,.144,.192]],.014,6);
  lay('valeLoom',wire);
  // One bent support carries the task light, the other its tension cable.
  for(const x of [-.021,.021])tube(arms,[[x,.027,0],[x,.297,.076],[x,.572,-.109],[x,.49,-.217]],.012,5);
  lay('valeDeskArm',arms);
  for(let j=0;j<5;j++){
    const a=2*PI*j/5,c=cos(a),s=sin(a);
    tube(base,[[0,.124,0],[c*.214,.101,s*.214],[c*.309,.071,s*.309],[c*.309,.04,s*.309]],.024,6);
    box(base,c*.309-.029,.003,s*.309-.031,c*.309+.029,.066,s*.309+.031);
  }
  lay('valeTaskBase',base);
}

function station(U){
  // Desk frame +u looks towards the repair end, +v towards the east window.
  const b=(u,y,v,w,h,d,c,m=metal,a=0,s=U.roll(),r=62)=>
    U.b(centre+v,y,axis-u,w,h,d,c,m,PI/2+a,s,r);
  const e=(mesh,u,y,v,w,h,d,c,m=metal,a=0)=>U.emit(mesh,centre+v,y,axis-u,w,h,d,c,m,PI/2+a,U.roll(),62);
  const led=(u,y,v,w,h,d,c)=>U.lit(centre+v,y,axis-u,d,h,w,c,1.764);
  const cyl=(u,y,v,d,h,c,m=metal)=>U.cyl(centre+v,y,axis-u,d,h,c,m);
  b(0,.719,0,2.614,.064,.883,oak,wood,0,.261,148);
  b(0,.722,-.444,2.617,.046,.013,walnut,wood);
  b(0,.66,.321,2.326,.059,.188,ink);
  for(const s of [-1,1]){
    b(s*1.17,.019,.007,.082,.7,.652,ink);
    b(s*1.17,0,0,.122,.036,.782,steel);
    b(s*1.17,.58,0,.096,.092,.692,steel);
  }
  e('valeLoom',0,0,0,1,1,1,ink);
  // Folded powder-coated case and replaceable drive sleds.
  b(.947,.037,.049,.326,.564,.576,indigo);
  b(.947,.064,-.247,.295,.481,.023,steel);
  for(const s of [-1,1]){
    b(.947+s*.122,0,.04,.04,.037,.468,ink);
    b(.947+s*.068,.115,-.261,.107,.373,.016,ink);
    led(.947+s*.068,.429,-.273,.072,.013,.011,s>0?warm:mint);
  }
  // Floating display heads on one clamp rail. Each has its own map feed.
  b(-.122,.788,.346,1.239,.034,.098,ink);
  for(const [u,v,a,w,h,id,col] of [[.14,.191,.031,.788,.398,64,blue],[-.535,.132,-.264,.533,.327,65,rust]]){
    const face=(x,y,z,W,H,D,c,m=metal,s=U.roll())=>
      b(u+x*cos(a)+z*sin(a),y,v+z*cos(a)-x*sin(a),W,H,D,c,m,a,s);
    b(u,.819,.339,.055,.384,.061,steel);
    b(u,1.099,(v+.339)/2,.083,.054,.339-v,ink);
    face(0,.981,0,w,h,.054,ink);
    face(0,.995,-.03,w-.023,h-.026,.009,col,71,id);
    face(0,.984,-.029,w-.011,.009,.006,ash);
    face(-w*.417,.985,-.034,.022,.005,.006,mint,7,1.56);
    face(0,1.139,.033,.145,.094,.026,steel);
  }
  b(.13,1.379,.183,.09,.037,.048,ink);
  b(.13,1.386,.156,.03,.023,.011,ash);
  led(.103,1.391,.154,.008,.008,.005,mint);

  // Felt mat, split controls, keyboard and wrist rest. The left bank
  // has a gated throttle, the other a gimballed stick with thumb switch.
  b(.007,top,-.154,1.348,.007,.535,fir,linen);
  b(.047,.79,-.147,.431,.019,.162,ink);
  e('valeKeys',.047,.809,-.147,1,1,1,ash);
  e('inSeat',.047,.79,-.292,.44,.022,.076,ink,linen);
  e('inPillow',-.242,.79,-.179,.082,.046,.122,ash,metal,-.087);
  for(const s of [-1,1]){
    const x=s*.459;
    b(x,.79,-.165,.279,.053,.262,ink);
    b(x,.843,-.165,.263,.016,.246,steel);
    for(let i=0;i<3;i++){
      cyl(x-.088+i*.088,.859,-.079,.046,.018,ink);
      cyl(x-.088+i*.088,.877,-.079,.031,.007,[rust,fog,bronze][i],brass);
      led(x-.088+i*.088,.86,-.268,.048,.006,.013,i===1?mint:warm);
    }
    if(s<0){
      cyl(x,.859,-.184,.109,.043,ink);
      cyl(x,.901,-.184,.029,.134,steel);
      e('inSeat',x,.998,-.179,.068,.126,.067,ink);
      b(x-.026,1.088,-.161,.044,.035,.048,rust);
      cyl(x,1.123,-.187,.025,.011,bronze,brass);
    }else{
      for(const k of [-1,1]){
        b(x+k*.052,.859,-.185,.031,.006,.102,ink);
        b(x+k*.052,.864,-.161,.018,.08,.019,steel);
      }
      e('inSeat',x,.943,-.161,.182,.044,.061,ink);
      b(x,.986,-.161,.151,.006,.014,rust);
    }
  }
  // Headset, headphone amplifier and desk lamp.
  const u=.819;
  cyl(u,top,-.022,.121,.017,ink);
  cyl(u,.8,-.022,.019,.264,bronze,brass);
  b(u,1.058,-.022,.069,.023,.08,steel);
  e('valePhones',u,top,-.022,1,1,1,ink);
  for(const k of [-1,1]){
    e('inSeat',u+k*.074,.845,-.022,.046,.137,.108,ink,linen);
    e('inSeat',u+k*.098,.86,-.022,.022,.106,.091,rust);
  }
  b(1.084,top,.044,.158,.075,.169,indigo);
  for(let j=0;j<3;j++)led(1.041+j*.042,.824,-.043,.018,.009,.008,mint);
  // Stereo monitors on isolation feet, separate from the instrument heads.
  for(const x of [.711,-.962]){
    b(x,top,.331,.151,.016,.128,ink);
    b(x,.799,.331,.158,.244,.129,walnut,wood);
    b(x,.807,.264,.144,.23,.01,ink);
    for(const [h,d] of [[.827,.093],[.957,.049]]){
      e('inStool',x,h,.251,d,d,.022,steel);
      e('inStool',x,h+d*.16,.239,d*.68,d*.68,.018,indigo);
    }
  }
  // Cloth-bound flight log, index tabs and brass pencil.
  b(1.046,top,-.286,.339,.026,.203,rust,linen);
  for(const s of [-1,1]){
    const x=1.046+s*.08;
    b(x,.809,-.286,.155,.011,.192,paper,linen);
    for(let j=0;j<4;j++)b(x,.82,-.239-.021*j,.077+.015*(j%3),.002,.005,ash,linen);
  }
  b(.971,.822,-.345,.113,.005,.032,oak,linen);
  b(1.163,.822,-.288,.01,.011,.17,bronze,brass,.182);
  b(1.128,.805,-.179,.023,.003,.032,fir,linen);
  // A cutting in a glazed pot and a small mountain postcard.
  e('inPot',1.172,top,.279,.151,.148,.151,porcelain,china);
  for(let j=0;j<6;j++)e('inBlade',1.172+.036*sin(j*2.4),.904,.279+.036*cos(j*2.4),
    .072,.105+.026*cos(j),.119,j%2?fir:[.313,.443,.137],8207,j*2.4);
  b(.954,top,.302,.203,.153,.026,oak,wood);
  b(.954,.793,.286,.183,.134,.009,paper,linen);
  b(.954,.811,.278,.166,.108,.009,blue);
  b(.954,.811,.271,.166,.041,.008,fir);
  e('inPillow',.907,.871,.262,.04,.04,.012,warm,linen);
  b(.954,top,.332,.213,.023,.089,walnut,wood);
  cyl(-1.04,top,.161,.194,.041,steel);
  e('valeDeskArm',-1.04,top,.161,1,1,1,ink);
  e('inShade',-1.04,1.121,-.056,.295,.168,.295,rust);
  led(-1.04,1.116,-.056,.18,.013,.131,lamp);
  U.point(5.468,1.111,-.849,1.923,lamp,2.1);
  U.mug(5.284,top,-1.059);
}

function chair(U){
  const {b,emit,cyl}=U,x=4.455,z=-.623;
  // Woven mat with a burnt-orange selvedge. Leave the stair landing clear.
  b(3.45,.001,-1.326,3.247,.009,2.165,indigo,linen);
  for(const s of [-1,1]){
    b(3.45,.01,-1.326+s*1.012,3.247,.004,.057,rust,linen);
    b(3.45,.01,-1.326+s*.945,3.247,.004,.013,paper,linen);
    for(let j=0;j<4;j++)b(3.45+s*(1.357+j*.065),.01,-1.326,.026,.004,1.843,j%2?paper:oak,linen);
  }
  for(let j=0;j<8;j++)b(3.1+.371*(j%3),.01,-1.326+.341*(Math.floor(j/3)-1),.198,.003,.198,
    j%3===1?oak:fir,linen,PI/4);
  emit('valeTaskBase',x,.012,z,1,1,1,ink,metal);
  cyl(x,.112,z,.089,.217,ink);cyl(x,.313,z,.064,.117,steel);
  emit('inSeat',x,.401,z,.52,.076,.544,steel,metal);
  emit('inSeat',x,.443,z,.534,.103,.549,rust,linen);
  emit('inSeat',x-.245,.543,z,.122,.546,.504,indigo,linen);
  emit('inPillow',x-.177,.567,z,.087,.181,.398,rust,linen);
  b(x-.304,.519,z,.048,.584,.083,ink,metal);
  b(x-.292,1.089,z,.036,.077,.052,steel,metal);
  emit('inSeat',x-.266,1.136,z,.118,.135,.364,indigo,linen);
  for(const s of [-1,1]){
    b(x,.437,z+s*.284,.082,.246,.036,steel,metal);
    emit('inSeat',x+.02,.661,z+s*.28,.282,.053,.078,ink,linen);
  }
}

function repair(U){
  const {b,emit,cyl,lit}=U;
  const x=4.852,z=-3.632;
  b(x,.779,z,2.029,.054,.641,oak,wood);
  b(x,.124,z-.196,1.872,.671,.12,walnut,wood);
  b(x+.017,.833,z,.959,.012,.531,fir,linen);
  b(5.667,0,z,.119,.779,.557,ink,metal);
  b(4.135,.067,z,.481,.712,.579,indigo,metal);
  b(4.135,0,z,.406,.067,.498,ink,metal);
  for(let j=0;j<4;j++){
    b(4.135,.102+j*.166,z+.293,.437,.152,.034,ash,metal);
    b(4.135,.187+j*.166,z+.324,.174,.02,.03,steel,metal);
    b(4.135,.131+j*.166,z+.314,.112,.031,.014,paper,linen);
  }
  // Partially serviced indoor survey quad. Fourth rotor on the felt.
  b(x,.914,z,.233,.067,.164,ink,metal);
  emit('inSeat',x,.979,z,.198,.041,.149,rust,metal);
  b(x,.912,z+.097,.081,.069,.046,steel,metal);
  b(x,.929,z+.125,.048,.034,.017,indigo,metal);
  for(const s of [-1,1]){
    b(x+s*.074,.845,z,.014,.073,.131,ink,metal);
    b(x,.932,z,.487,.024,.029,steel,metal,s*.628);
    for(const d of [-1,1]){
      const u=x+s*.201,v=z+d*.146;
      emit('inHoop',u,.919,v,.172,.044,.172,ink,metal);
      cyl(u,.912,v,.033,.067,bronze,brass);
      const off=s===1&&d===1;
      b(off?x+.373:u,off?.846:.961,off?z+.073:v,.143,.009,.021,off?rust:ash,metal,.673*s);
    }
  }
  // Charging contacts and latch indicators on the sill side.
  b(5.586,.833,z,.371,.072,.265,ink,metal);
  for(let i=0;i<3;i++){
    const u=5.464+.119*i;
    b(u,.905,z,.098,.028,.234,steel,metal);
    if(i!==1){
      b(u,.933,z,.082,.17,.119,indigo,metal);
      b(u,1.021,z,.091,.029,.129,rust,metal);
    }
    lit(u,.874,z+.134,.059,.013,.012,i===1?warm:mint,1.8);
  }
  // Work light clears the north sash and illuminates the mat.
  cyl(4.092,.833,-3.813,.139,.031,ink);
  cyl(4.092,.864,-3.813,.027,.661,steel);
  b(4.486,1.502,-3.813,.811,.047,.041,steel,metal);
  b(4.912,1.485,-3.726,.769,.077,.208,indigo,metal);
  lit(4.912,1.47,-3.726,.703,.022,.153,[.814,.909,1],2.437);
  U.point(4.912,1.451,-3.688,2.56,[.894,.925,1],2.21);
  for(let j=0;j<2;j++){
    b(4.137+j*.072,.833,-3.547,.029,.024,.242,steel,metal);
    b(4.137+j*.072,.834,-3.488,.039,.033,.136,j?rust:fir,metal);
  }
  // Numbered parts pockets, loose fasteners and replacement motor.
  b(4.222,.833,-3.743,.226,.017,.135,steel,metal);
  for(let i=0;i<3;i++){
    const u=4.154+i*.068;
    b(u,.85,-3.743,.059,.006,.117,ink,metal);
    for(let j=0;j<=i;j++)cyl(u,.856,-3.783+j*.034,i===0?.041:.019,i===0?.059:.016,i===0?bronze:fog);
  }
  for(const d of [-1,1])for(let j=0;j<6;j++)
    b(x+d*.415,.845,z-.149+j*.046,.044,.002,.005,ash,linen);
  b(x,.985,z+.081,.13,.025,.024,ink,metal);
  lit(x,.996,z+.094,.037,.008,.005,mint,1.461);
}

export function study(U){
  models();station(U);chair(U);repair(U);
}
