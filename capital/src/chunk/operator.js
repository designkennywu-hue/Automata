import {wood,metal,linen,brass,china,ink,bronze,paper,rust,steel,walnut,honey,mist,lamp,green,blue} from './room-kit.js';

// The seated sight line is deliberately through a side window. Equipment,
// monitor cables and the courier hatch share the window wall, away from
// the route to the bedroom.
export function operator(f,S,K){
  const {b,emit,cyl,lit,stool,mug}=K,{biome,flip:F,accent:A,H}=S;
  const x=2.642*F,z=2.736,premium=biome==='future'||biome==='towers';
  b(x,.711,z,2.153,.064,.856,premium?walnut:honey);
  for(const q of [-1,1]){
    b(x+q*.951,0,z,.081,.719,.755,ink,metal);
    b(x+q*.951,.022,z,.121,.042,.812,ink,metal);
  }
  // Angle the side displays toward the seated operator. All four
  // instrument faces share the same atlas as the street lettering.
  const heads={city:[0],town:[3,0],suburb:[0,1],future:[2,0,1],towers:[1,0,3]}[biome]||[0];
  const n=heads.length,w=n===1?.812:n===2?.691:.552;
  for(const [i,face] of heads.entries()){
    const j=i-(n-1)/2,u=x+j*(w+.026),a=j*.296;
    // The three garden displays sit low to leave the pickup window visible.
    const ht=w*.523,base=biome==='future'?.844:.909+(n===3?.057:0),z0=z+.166-Math.abs(j)*.116;
    const color=[[.052,.401,.481],[.653,.295,.061],[.092,.409,.262],[.287,.238,.483]][face];
    b(u,.777,z0+.036,.224,.019,.196,steel,metal,a);
    b(u,.792,z0+.062,.061,biome==='future'?.285:.419,.052,ink,metal,a);
    b(u,base,z0,w,ht,.052,ink,metal,a);
    b(u-.031*Math.sin(a),base+.018,z0-.031*Math.cos(a),w-.027,ht-.032,.011,color,71,a,64+face,68);
    b(u,base+.004,z0-.019,w-.027,.01,.031,steel,metal,a);
    b(u+.302*w,base+.003,z0-.036-Math.sin(a)*w*.302,.019,.006,.009,lamp,7,a,1.62,30);
    for(let k=-1;k<=1;k++)b(u+.117*k,base+ht*.38,z0+.044,.069,.027,.076,steel,metal,a);
  }
  // The equipment follows the household. The city renter fits a one-arm
  // lamp and repair parts on the desk. The suburban bench holds a small
  // chassis, the hillside study has filing trays and the canopy runs a
  // propagation sensor from a live planter.
  if(biome==='town'){
    for(let j=0;j<4;j++){
      const u=x+.906*F,v=z+.117,y=.786+j*.078;
      b(u,y,v,.286,.024,.394,walnut);
      b(u+.134*F,y+.014,v,.023,.072,.39,bronze,brass);
      b(u,y+.024,v-.028,.235,.025,.317,paper,linen);
    }
  }else if(biome==='city'){
    const u=x+.796*F;
    cyl(u,.781,z,.157,.029,ink);
    cyl(u,.81,z,.024,.573,bronze);
    b(u-.136*F,1.368,z,.282,.034,.036,bronze,brass);
    emit('inShade',u-.266*F,1.234,z,.233,.156,.233,rust,metal);
    lit(u-.266*F,1.229,z,.15,.014,.126,lamp,2.195);
    for(let j=0;j<4;j++)b(x-.644*F,.777+j*.039,z+.037,.279,.037,.317,j%2?green:mist,metal,.03*j);
  }else if(biome==='suburb'){
    const u=x+.824*F;
    b(u,.817,z+.021,.243,.087,.338,green,metal);
    for(const q of [-1,1])for(const r of [-1,1])
      emit('inHoop',u+.118*q,.78,z+.021+.141*r,.132,.041,.132,ink,metal);
    b(u,.903,z+.021,.158,.044,.113,bronze,brass);
    lit(u,.857,z-.148,.135,.017,.022,lamp,1.661);
  }else if(biome==='future'){
    K.plant(x+.898*F,.778,z+.093,.429,green);
    cyl(x+.88*F,.942,z+.068,.017,.203,steel);
    lit(x+.88*F,1.146,z+.068,.042,.038,.037,[.128,.961,.653],1.494);
  }else{
    for(const q of [-1,1]){
      const u=x+q*.954;
      b(u,.782,z+.059,.148,.297,.187,ink,metal);
      b(u,.839,z-.044,.117,.192,.026,steel,metal);
    }
  }
  // Scaled keyboard, wrist rest, joystick, docked tool cells and low seat.
  b(x,.776,z-.206,.486,.018,.173,ink,metal);
  for(let j=-5;j<=5;j++)for(let i=0;i<4;i++)b(x+j*.039,.795,z-.255+i*.034,.034,.009,.029,steel,metal);
  b(x+.517*F,.775,z-.196,.195,.042,.164,ink,metal);
  cyl(x+.517*F,.817,z-.196,.042,.122,steel);
  emit('inStool',x+.517*F,.933,z-.196,.069,.058,.073,rust,metal);
  // Low-backed swivel seat, with a real five-arm base. The controls
  // sit above a cable tray with two conductor bundles under the desktop.
  const seat=biome==='city'?rust:biome==='suburb'?blue:premium?green:walnut;
  const sz=1.656;
  for(let j=0;j<5;j++){
    const a=Math.PI*2*j/5;
    const xx=Math.sin(a),zz=Math.cos(a);
    b(x+.153*xx,.084,sz+.153*zz,.052,.045,.315,ink,metal,a);
    b(x+.293*xx,.037,sz+.293*zz,.032,.063,.032,steel,metal);
    emit('inStool',x+.293*xx,.003,sz+.293*zz,.072,.065,.072,ink,metal);
  }
  cyl(x,.097,sz,.089,.261,ink);
  cyl(x,.261,sz,.067,.144,steel);
  emit('inSeat',x,.388,sz,.527,.108,.491,seat,linen);
  emit('inSeat',x,.449,sz-.247,.531,.211,.103,seat,linen);
  for(const q of [-1,1]){
    b(x+.247*q,.403,sz,.034,.202,.042,steel,metal);
    emit('inSeat',x+.242*q,.605,sz,.063,.043,.226,seat,linen);
    b(x+.34*q,.021,sz+.77,.029,.563,.031,ink,metal);
    b(x+.34*q,.571,z-.157,.035,.126,.375,ink,metal);
  }
  b(x,.607,z+.127,1.718,.049,.17,ink,metal);
  b(x,.767,z-.377,.727,.011,.044,walnut);
  for(const q of [-1,1]){
    b(x+q*.194,.8,z-.268,.031,.011,.017,paper,china);
    cyl(x+.515*F+.042*q,.817,z-.132,.022,.013,bronze);
  }
  b(x-.61*F,.051,z,.387,.562,.543,ink,metal);
  for(let i=0;i<3;i++){
    const u=x-.713*F+i*.105*F;
    b(u,.135,z-.283,.075,.367,.04,steel,metal);
    lit(u,.409,z-.309,.034,.037,.019,i===0?lamp:[.217,.913,.795],1.842);
  }
  mug(x-.897*F,.776,z-.217);
  const box=-2.154*F;
  for(const q of [-1,1]){
    b(box,.963,3.454+q*.19,.668,.563,.099,ink,metal);
    b(box,1.012,3.454+q*.254,.598,.463,.042,A,metal);
    b(box,1.354,3.454+q*.287,.233,.031,.048,bronze,brass);
    lit(box+.193,1.165,3.454+q*.284,.056,.039,.026,[.16,.76,.52],2.4);
  }
  b(box,.942,3.453,.692,.632,.333,steel,metal);
  f.mark('workstation',x,z,.781);
  f.mark('equipment locker',x-.614*F,z-.34,.21);
  f.mark('delivery hatch',box,3.833,1.234);
  f.desk=[x-.041*F,1.785,1.341,biome==='towers'?189:180+F*3,10.5,69];
  if(biome==='suburb'&&f.extra){
    const v=-3.6-f.extra+.48;
    for(let j=0;j<4;j++){
      const u=F*(.633+j*.519);
      b(u,.027,v,.497,1.951,.649,ink,metal);
      for(let k=0;k<4;k++){
        const y=.123+k*.451;
        b(u,y,v+.319,.459,.427,.052,steel,metal);
        b(u,y+.12,v+.366,.19,.051,.064,ink,metal);
        lit(u+.154,y+.339,v+.354,.052,.023,.017,k?lamp:green,2.137);
      }
    }
    f.mark('tool lockers',1.417*F,v+.432,.661);
  }
}
