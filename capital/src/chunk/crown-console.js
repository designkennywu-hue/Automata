// The lower sash remains clear above the screen. Divide charging and
// repairs from daily work without taking the sill away from the tenant.
// Desk and fabric blind precedent, Lewes High Street
// https://media.rightmove.co.uk/property-photo/a032cf224/173486657/a032cf224e8b5e789e81743824f95a5d.jpeg
import {lay,MESH} from '../meshes.js';
import {tube,box} from './under-base.js';
import {wood,brass,linen,metal,ink,bronze,green,paper,china,shade,honey,steel} from './room-kit.js';
const oak=[.301,.134,.054],burgundy=[.273,.047,.032],white=[.802,.754,.628],
  sea=[.087,.413,.459],black=[.009,.016,.023],ice=[.374,.73,.781],gold=[.991,.522,.107],
  pale=[.24,.329,.357],leaf=[.074,.147,.106];
const {cos,sin,PI}=Math;
function profiles(){
  if(MESH.inCrownCable)return;
  const cord=[],frame=[],controls=[],hubs=[],heat=[],fins=[];
  // A wall socket feeds the underdesk bus. Slack drops to the monitor arm.
  tube(cord,[[-.022,.317,-.685],[-.122,.317,-.685],[-.16,.19,-.703],[-.214,.153,-.736],
    [-.335,.164,-.748],[-.461,.217,-.709],[-.539,.556,-.664],[-.64,.62,-.66]],.009);
  for(let i=0;i<2;i++){
    const x=-2.164+.045*i;
    tube(cord,[[x,1.003,-.492],[x,.809,-.419],[x,.65,-.395],[x+.19,.53,-.475],
      [x+.357,.512,-.522],[x+.48,.628,-.682]],.007);
  }
  // Splayed chair base, lift and laminated sides.
  for(let k=0;k<5;k++){
    const dx=sin(k*2*PI/5),dz=cos(k*2*PI/5),x=-1.624,z=-1.498;
    const X=x+dx*.302,Z=z+dz*.302;
    tube(frame,[[x,.176,z],[x+dx*.139,.141,z+dz*.139],[X,.094,Z],[X,.066,Z],[X,.036,Z]],.017,10);
    // Paired 70 mm castors with a horizontal axle, radiused shoulders
    // and cheeks that meet the sleeve. The two tyres sit on the parquet.
    const axis=t=>[X+t*dz,.035,Z-t*dx];
    tube(frame,[axis(-.043),axis(.043)],.009,10);
    for(const side of [-1,1]){
      const profile=[[.012,.008],[.013,.026],[.017,.034],[.021,.035],
        [.037,.035],[.041,.032],[.042,.016],[.043,.011],[.0434,.0001]];
      tube(hubs,profile.map(([t])=>axis(t*side)),t=>profile[Math.round(t*(profile.length-1))][1],16);
    }
  }
  for(const s of [-1,1]){
    const x=-1.624+s*.235;
    tube(frame,[[x,.487,-1.282],[x,.447,-1.475],[x,.469,-1.71],[x,.555,-1.749],[x,.839,-1.779]],.019,9);
    tube(frame,[[x,.447,-1.512],[x+s*.096,.527,-1.512],[x+s*.096,.688,-1.498]],.018,8);
  }
  for(let j=0;j<5;j++)for(let i=0;i<14;i++){
    const x=-1.939+.035*i,z=-.91+.034*j,w=i===4&&!j?.163:.03;
    if(!j&&i>4&&i<9)continue;
    box(controls,x,.796,z,x+w,.808,z+.027);
  }
  for(let i=0;i<24;i++){
    const x=-4.926+.061*i;
    for(const h of [.125,.423])tube(heat,[[x-.037,h,-.326],[x+.037,h,-.326]],.022,8);
    tube(fins,[[x,.121,-.326],[x,.127,-.381],[x,.16,-.419],[x,.398,-.419],[x,.425,-.379],[x,.425,-.326]],.024,9);
  }
  for(const [id,F] of Object.entries({Cable:cord,Runner:frame,Pad:controls,Hubs:hubs,Heat:heat,Fins:fins}))lay('inCrown'+id,F);
}
export function consoleDesk(K,f){
  profiles();
  const {b,emit,lit,cyl}=K;
  for(const [id,c,m,r] of [['Cable',black,metal,32],['Runner',steel,metal,55],['Pad',white,metal,28],
    ['Hubs',black,metal,32],['Heat',steel,metal,50],['Fins',white,metal,66]])
    emit('inCrown'+id,0,0,0,1,1,1,c,m,0,.561,r);
  const x=-1.736;
  b(x,.711,-.739,2.275,.057,.712,oak);
  b(x,.719,-1.098,2.28,.032,.006,honey);
  for(const s of [-1,1]){
    b(x+s*1.043,.032,-.719,.065,.683,.591,oak);
    b(x+s*1.043,0,-.719,.078,.038,.606,bronze,brass);
  }
  b(x,.596,-.51,2.096,.124,.045,oak);
  b(-.043,.261,-.682,.045,.096,.201,white,metal);
  b(-1.424,.601,-.687,1.58,.042,.127,ink,metal);
  b(-1.723,.77,-.855,.547,.026,.198,pale,metal);
  // Low offset chart monitor. Preserve a view of the street over the left stick.
  b(-2.247,.769,-.525,.311,.024,.19,ink,metal);
  cyl(-2.247,.793,-.525,.036,.284,steel);
  b(-2.247,1.009,-.552,.105,.079,.064,steel,metal);
  b(-2.247,.895,-.586,.628,.377,.041,black,metal);
  trafficMap(display(K));
  keepsakes(K);
  for(const [u,hand] of [[-2.147,-1],[-1.217,1]]){
    b(u,.768,-.891,.162,.055,.191,ink,metal);
    cyl(u,.822,-.89,.119,.032,steel);
    cyl(u,.853,-.89,.049,.044,ink);
    cyl(u,.889,-.89,.023,.063,steel);
    emit('inSeat',u,.948,-.891,.074,.056,.069,black,linen);
    b(u+.016*hand,.994,-.891,.026,.015,.024,burgundy,metal);
    for(let i=0;i<3;i++)lit(u-.054+i*.052,.823,-.967,.026,.005,.017,i===1?gold:ice,.91);
  }
  cyl(-1.624,.137,-1.498,.084,.303,ink);
  emit('inSeat',-1.624,.43,-1.498,.564,.104,.524,burgundy,linen);
  emit('inSeat',-1.624,.594,-1.792,.539,.412,.127,burgundy,linen);
  for(const s of [-1,1])emit('inSeat',-1.624+s*.331,.686,-1.479,.068,.049,.239,oak,wood);
  K.mug(-.854,.768,-.777,white);
  K.plant(-1.083,.55,-.178,.297,leaf);
  batteryBank(display(K));
  // Books on the radiator end and a pair of painted plant pots in the reveal.
  for(const s of [-1,1]){
    const u=-4.218+s*.753;
    cyl(u,.012,-.327,.026,.231,bronze,brass);
    cyl(u,.171,-.327,.064,.092,white);
  }
  K.plant(-3.718,.55,-.249,.611,green);
  K.plant(-4.763,.55,-.24,.417,burgundy);
  for(let j=0;j<4;j++)b(-4.169,.548+j*.043,-.234,.417,.042,.283,[honey,paper,sea,leaf][j],linen,j*.072);
  K.pendant(-3.001,2.206,-3.276,2.94,0);
  K.point(-2.346,2.351,-2.496,5.51,[1,.838,.644],2.714);
  f.mark('operator console',-1.718,-.913,.822);
  f.mark('charging cabinet',-2.384,-1.11,.366);
}

// Tiny separators cannot take the street shader's 30 mm box expansion.
// Hold its phase at .01 (0.3 mm), compensating the intensity in linear
// colour. This keeps every light in the same instanced box batch.
function display(K){
  return {...K,lit(x,y,z,w,h,d,c,power=1){
    const shape=.617*w+.291*h+.473*d;
    const seed=(Math.round(7.313*power+shape)+.01-shape)/7.313;
    K.lit(x,y,z,w,h,d,shade(c,power/seed),seed);
  }};
}

// A plan of the printworks, the stepped lane and the market court.
// The desk is viewed from -z, so u increases towards world -x.
// Keep the glass, map and navigation trace in separate depth layers.
function trafficMap({lit}){
  const water=[.034,.194,.308],park=[.064,.402,.262],road=[.243,.695,.829],
    town=[[.089,.251,.349],[.091,.318,.402],[.113,.406,.438]];
  lit(-2.247,.912,-.61,.59,.342,.008,[.011,.036,.061],1.12);
  function draw(u,v,w,h,c,p=1.25,d=0){
    lit(-1.976-u,.943+v,-.619-.006*d,w,h,.003,c,p);
  }
  // Distinct plot depths, a two-wing courtyard, riverside park and sidings.
  for(let j=0;j<5;j++)for(let i=0;i<8;i++){
    const u=.034+.068*i,v=.005+j*.053;
    if(i===0&&j<2||i===1&&j===0){
      draw(u,v,.058,.039,water);
    }else if(i===5&&j===2||i===4&&j===1){
      draw(u,v,.049,.034,park);
    }else if(i===6&&j===3){
      draw(u-.021,v,.011,.038,ice,.95);
      draw(u+.021,v,.011,.038,ice,.95);
      draw(u,v,.03,.01,ice,.95);
    }else if((2*i+j)%5===0){
      draw(u-.016,v,.018,.032,town[j%3]);
      draw(u+.012,v,.022,.03,town[(i+2)%3]);
    }else{
      draw(u,v,.044+(i%2)*.006,.028+((i+j)%3)*.004,town[(i+2*j)%3]);
    }
  }
  for(let j=1;j<=4;j++)draw(.272,j*.053-.004,.535,j===2?.006:.003,road,.84,1);
  for(let i=1;i<=7;i++)draw(i*.068,0,.003,.261,road,.91,2);
  draw(.057,.278,.091,.009,ice,1.45);
  draw(.162,.278,.095,.009,sea,1.2);
  for(let i=0;i<4;i++)draw(.49+.013*i,.277,.007,.008+.004*i,i===3?sea:ice,1.22);
  draw(.11,-.017,.202,.005,sea);
  draw(.492,-.017,.086,.005,ice);
  // Two legs of the flight diverge from the main shopping street.
  draw(.408,.157,.01,.067,gold,2.385,3);
  draw(.306,.152,.194,.01,gold,2.385,3);
  draw(.204,.046,.01,.116,gold,2.385,3);
  draw(.17,.046,.058,.01,gold,2.385,3);
  for(const [u,v] of [[.408,.224],[.136,.051]]){
    draw(u,v-.016,.032,.032,gold,2.367,4);
    draw(u,v-.007,.014,.014,black,.6,5);
  }
  lit(-1.987,.9,-.611,.016,.004,.007,sea);
}
function keepsakes({b,emit}){
  // A pin rail between the sash trims, with a pier print and a stub from
  // the ferry. The shallow frame clears the blind cords and the monitor.
  b(-2.721,1.41,-.272,.639,.437,.03,oak);
  b(-2.721,1.431,-.291,.595,.397,.011,[.527,.331,.184],linen);
  b(-2.627,1.506,-.301,.343,.246,.008,paper,linen);
  b(-2.627,1.54,-.308,.319,.201,.006,[.729,.282,.126],linen);
  emit('disc',-2.558,1.637,-.314,.087,.087,.006,[.958,.671,.245],linen);
  b(-2.627,1.54,-.319,.32,.078,.006,[.071,.188,.268],linen);
  for(let i=0;i<4;i++)b(-2.765+.055*i,1.594,-.325,.01,.054,.006,black,linen);
  b(-2.69,1.645,-.332,.187,.009,.006,black,linen);
  b(-2.942,1.474,-.301,.104,.263,.008,white,linen);
  b(-2.942,1.644,-.308,.103,.041,.007,burgundy,linen);
  for(let j=0;j<4;j++)b(-2.942,1.499+.024*j,-.308,.056+.013*(j%2),.009,.006,steel,metal);
  for(const x of [-2.939,-2.647])emit('disc',x,1.714,-.319,.02,.02,.02,bronze,brass);
}
function batteryBank({b,lit,emit}){
  const X=-2.384;
  b(X,0,-.74,.476,.044,.489,ink,metal);
  b(X,.044,-.732,.538,.566,.562,leaf,metal);
  b(X,.073,-1.023,.454,.511,.037,black,metal);
  // Small stamped bay numbers alongside a blade fuse and progress lights.
  const digits=['abcdef','bc','abdeg','abcdg'];
  function numeral(x,y,n){
    for(const k of digits[n]){
      const pos='abcdefg'.indexOf(k);
      const dx=[0,-1,-1,0,1,1,0][pos]*.009;
      const dy=[4,3,1,0,1,3,2][pos]*.009;
      b(x+dx,y+dy-(dx?.00525:0),-1.108,dx?.0035:.0215,dx?.014:.0035,.004,white,china);
    }
  }
  for(let j=0;j<3;j++){
    const y=.096+.157*j;
    b(X,y,-1.062,.396,.135,.074,pale,metal);
    b(X+.139,y+.049,-1.101,.081,.068,.006,ink,metal);
    numeral(X+.16,y+.063,0);numeral(X+.131,y+.063,3-j);
    for(let i=0;i<13;i++)
      b(X-.157+.026*i,y+.013,-1.101,.014,.017,.006,black,metal);
    for(const s of [-1,1])b(X+.069*s,y+.064,-1.116,.021,.038,.036,steel,metal);
    b(X,y+.07,-1.141,.151,.027,.018,ink,metal);
    b(X-.141,y+.056,-1.101,.081,.05,.006,black,metal);
    for(let i=0;i<4;i++){
      const u=X-.114-.018*i;
      if(j||i<2)lit(u,y+.069,-1.108,.012,.022,.005,j?ice:gold,1.62);
      else b(u,y+.069,-1.108,.012,.022,.005,steel,metal);
    }
  }
  // Recessed disconnect, airflow slots and mounting bolts on the visible end.
  b(X-.271,.43,-.873,.009,.124,.161,ink,metal);
  b(X-.279,.45,-.889,.012,.087,.077,burgundy,metal);
  b(X-.288,.493,-.889,.009,.039,.074,[.721,.126,.049],metal);
  b(X-.295,.503,-.889,.005,.018,.004,paper,china);
  lit(X-.279,.468,-.819,.006,.027,.009,ice);
  for(let j=0;j<8;j++)b(X-.271,.137+j*.03,-.779,.007,.012,.327,black,metal);
  for(const v of [-.478,-.986])for(const y of [.075,.56])
    emit('disc',X-.273,y,v,.018,.018,.011,steel,metal,-PI/2);
}
