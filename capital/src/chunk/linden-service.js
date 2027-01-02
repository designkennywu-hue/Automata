// Hot and cold sides of Linden Café. The return rail and plate rack are
// separate from the serving front. Work markers are in the furniture frame.
import {wood,metal,brass,stone,linen,china,tile,ink,paper,steel,walnut,
  green,honey,porcelain,mist,shade,bronze,lamp} from './room-kit.js';
const enamel=[.813,.721,.607],jade=[.032,.131,.106],tarnish=[.196,.254,.203],
  berry=[.453,.05,.028],chrome=[.458,.478,.443],jam=[.427,.035,.017];
function dishes(K,x,y,z,n,d=.248){
  for(let i=0;i<n;i++)K.emit('inDish',x,y+i*.031,z,d,.043,d,i===n-1?paper:porcelain,china);
}
export function lindenBar(f,K){
  const {b,cyl,emit,counter,mug,screen}=K;
  // Bakery counter and espresso return, wide enough to work from behind.
  counter(-2.797,1.189,2.661,.729,.923,jade,enamel);
  counter(-1.862,-1.251,.79,3.939,.923,jade,enamel);
  for(let i=0;i<28;i++)b(-1.451,.181,-3.105+.137*i,.066,.537,.044,i%2?walnut:honey,wood);
  for(const y of [.21,.712])b(-1.408,y,-1.253,.054,.038,3.876,bronze,brass);
  for(let i=0;i<21;i++)b(-4.028+.123*i,.172,1.593,.062,.511,.073,walnut,wood);
  // Open-sided étagère with a tray lip, two glass shelves and baked stock.
  for(const x of [-3.979,-2.294])for(const z of [.932,1.459])
    cyl(x,.912,z,.036,.816,bronze,brass);
  for(let j=0;j<3;j++){
    const y=.93+j*.27;
    b(-3.138,y,1.193,1.76,.031,.628,steel,metal);
    b(-3.138,y+.011,1.521,1.786,.046,.036,bronze,brass);
    for(let k=0;k<6;k++){
      const u=-3.825+k*.273;
      const c=[honey,[.714,.338,.086],enamel][(k+j)%3];
      emit('inBread',u,y+.031,1.19,.226,.138,.351,c,linen,.072*(k%2));
      if((k+2*j)%3===1)emit('inFruit',u,y+.13,1.19,.061,.074,.064,jam,china);
      if(k%2===1)b(u-.092,y+.019,1.56,.129,.051,.023,paper,linen);
    }
  }
  b(-3.132,1.73,1.193,1.821,.041,.666,walnut,wood);
  screen(-1.8,.923,1.134,.411);
  b(-1.877,.923,-.976,.626,.078,1.021,ink,metal);
  b(-1.914,1,-.976,.478,.476,.982,berry,metal);
  b(-1.66,1.167,-.976,.059,.26,.836,chrome,metal);
  b(-1.873,1.452,-.976,.571,.056,1.063,steel,metal);
  for(let j=-1;j<=1;j++){
    mug(-1.951,1.505,-.971+j*.264,paper);
    cyl(-1.813,1.245,-.971+j*.261,.089,.142,steel);
    mug(-1.731,.923,-2.317+j*.263);
  }
  dishes(K,-1.897,.923,-2.957,6);
  counter(-5.124,-.688,.733,6.782,.893,walnut,steel);
  for(let j=0;j<3;j++){
    const v=1.849-2.342*j;
    b(-5.302,1.345,v,.371,.063,2.173,honey,wood);
    for(let i=0;i<6;i++)K.bottle(-5.259,1.41,v-.96+i*.366,[jade,berry,steel][(i+j)%3],.703+(i%4)*.14);
    b(-5.259,2.312,v,.1,.71,1.69,ink,metal);
    for(let i=0;i<6;i++){
      b(-5.2,2.392+i*.097,v+.256,.021,.031,.788-K.roll()*.226,enamel,linen);
      b(-5.2,2.392+i*.097,v-.527,.021,.031,.218,honey,linen);
    }
  }
  for(let j=0;j<3;j++)dishes(K,-5.094,.894,.377+j*.353,4+j);
  f.mark('pastry display',-3.088,1.524,1.251);
  f.mark('espresso pickup',-1.481,-2.333,.932);
}
export function lindenKitchen(f,K){
  const {b,cyl,lit,counter,mug}=K;
  b(0,.042,-8.762,11.144,2.361,.114,[.602,.594,.546],tile|128);
  for(const x of [-3.296,.136,3.724])counter(x,-8.195,3.274,.904,.893,tarnish,steel);
  // Incoming trays, scrape bin and marked soaking bowls.
  counter(-3.572,-5.071,3.846,.801,.862,jade,steel);
  for(let t=0;t<3;t++){
    const x=-4.779+t*.94;
    b(x,.862,-5.011,.779,.041,.55,honey,wood);
    dishes(K,x-.11,.903,-4.961,t+1);
    mug(x+.18,.903,-5.113,t?mist:jade);
    for(let i=0;i<=t;i++)cyl(x-.192+i*.064,.935+t*.031,-4.939,.035,.011,berry,linen);
  }
  b(-1.953,.86,-5.04,.451,.026,.502,ink,metal);
  f.mark('dirty tray return',-3.849,-5.081,.945);
  // Paired bowls have an actual recessed bottom and raised rims.
  for(const x of [-1.014,-.229]){
    b(x,.894,-8.119,.674,.037,.582,ink,metal);
    for(const s of [-1,1]){
      b(x+s*.338,.893,-8.119,.045,.121,.648,chrome,metal);
      b(x,.893,-8.119+s*.305,.674,.121,.044,chrome,metal);
    }
    cyl(x,.91,-8.497,.041,.586,chrome,metal);
    b(x,1.464,-8.336,.047,.049,.372,chrome,metal);
    cyl(x,1.346,-8.149,.048,.158,chrome,metal);
  }
  // Pull-through washer hood, controls and small carafe rack.
  b(.862,.897,-8.148,1.082,.068,.878,ink,metal);
  for(const q of [-1,1])b(.862+q*.518,.96,-8.351,.046,.824,.465,chrome,metal);
  b(.862,1.361,-8.157,1.138,.589,.936,chrome,metal);
  b(.862,1.415,-7.657,1.172,.071,.107,ink,metal);
  b(.838,1.652,-7.674,.948,.204,.046,jade,metal);
  for(let i=0;i<3;i++)lit(.515+i*.122,1.729,-7.644,.072,.056,.02,i?lamp:[.092,.607,.243],1.68);
  for(let i=0;i<5;i++)b(1.009+.045*i,1.697,-7.644,.018,.128,.02,chrome,metal);
  for(const x of [.426,1.286])b(x,1.435,-7.601,.046,.072,.149,ink,metal);
  b(.856,1.446,-7.523,.912,.056,.048,chrome,metal);
  // Low rails separate the cups from the plate slots on the clean side.
  const rack=(x,y,colour)=>{
    b(x,y,-8.106,.873,.043,.627,colour,metal);
    for(let i=0;i<6;i++){
      b(x-.385+i*.154,y+.042,-8.106,.017,.099,.621,tarnish,metal);
      if(i<5)mug(x-.315+i*.154,y+.044,-8.087);
    }
    for(const z of [-8.397,-7.811])b(x,y+.083,z,.878,.042,.037,colour,metal);
    b(x,y+.047,-7.788,.189,.074,.014,paper,linen);
    for(let j=-1;j<=1;j++)b(x+.043*j,y+.055,-7.778,.024,.054,.008,colour,metal);
  };
  rack(.862,.966,berry);rack(2.718,.894,jade);
  // Detergent and pump within reach of the left bowl.
  cyl(-1.648,.893,-8.293,.153,.249,jade,china);
  cyl(-1.648,.977,-8.293,.157,.113,enamel,linen);
  cyl(-1.648,1.14,-8.293,.073,.075,ink);
  b(-1.594,1.211,-8.293,.161,.033,.04,chrome,metal);
  for(let j=0;j<6;j++)dishes(K,-2.105-.347*j,.894,-8.123,3+j%4);
  f.mark('wash bowls',-.296,-8.152,.948);
  f.mark('hood washer',.873,-7.625,1.208);
  for(const [x,count] of [[-3.346,4],[3.801,5]]){
    for(const height of [1.314,1.912]){
      b(x,height,-8.41,2.562,.059,.501,honey,wood);
      for(let q=0;q<count;q++)dishes(K,x-1.038+q*.486,height+.059,-8.372,3+q%3);
    }
    for(const side of [-1,1])b(x+side*1.221,1.126,-8.632,.056,1.32,.111,steel,metal);
    b(x,2.76,-8.258,2.817,.366,1.067,chrome,metal);
    b(x,3.118,-8.317,.957,.729,.659,steel,metal);
  }
  f.mark('clean cupboard',3.452,-8.441,1.46);
  counter(3.274,-4.991,3.71,.731,.921,walnut,chrome);
  for(const x of [2.261,3.278,4.283]){
    b(x,.921,-4.981,.843,.486,.578,honey,wood);
    b(x,1.405,-4.981,.889,.057,.61,walnut,wood);
    b(x,1.463,-4.983,.844,.024,.568,honey,wood);
    b(x,1.097,-5.273,.336,.152,.011,paper,linen);
    for(let i=0;i<3;i++)b(x,1.129+.034*i,-5.28,.214-.028*i,.011,.005,ink,metal);
    b(x,1.271,-5.274,.18,.056,.019,walnut,wood);
    for(const q of [-1,1])b(x+q*.292,.921,-4.981,.049,.585,.607,green,metal);
  }
  f.mark('inbound supplies',4.22,-5.226,1.001);
  for(const x of [-3.412,0,3.412]){
    b(x,3.668,-6.631,2.145,.127,.321,steel,metal);
    lit(x,3.64,-6.631,2.013,.037,.272,[.864,.932,1],2.215);
  }
}

