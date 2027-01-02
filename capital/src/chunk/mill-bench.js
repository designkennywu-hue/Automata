// Mill Road, the return side of the garden shop. Twin rails, pressed bed,
// pivoted breaker, carriage and guide fence on a roughly 600 mm cutter.
// https://www.woodies.ie/vitrex-manual-tile-cutter-600mm
// https://cahema.pe/corta-losas/22624-cortadora-de-mayolica-24-61-cm-rubi-practic-61-plus--8413797219791.html
// Swivel base, anvil, open jaws and bench proportions:
// https://gaccoa.cl/products/tornillo-banco-8-pulgada
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {wood,linen,metal,brass,china,ink,walnut,bronze,paper,honey,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const rack=[.153,.202,.192], teal=[.036,.127,.125], blued=[.029,.057,.087],
  rust=[.339,.073,.037], red=[.586,.056,.024], tin=[.491,.528,.503],
  steel=[.205,.243,.255], glaze=[.814,.811,.724], cobalt=[.019,.069,.286],
  rubber=[.018,.022,.021], amber=[.821,.395,.037], black=[.008,.011,.013];

function shapes(){
  if(MESH.mbMillSlide)return;
  // A shared ten-facet closed shaft on the Z axis. For the little turned
  // parts of the cutter this also makes boss caps and handwheel buttons.
  const F=[],G=[],T=[],J=[],A=[],peg=[],flower=[],wrench=[];
  const face=(r,a,z)=>[r*cos(a),.5+r*sin(a),z];
  for(let j=0;j<10;j++){
    const a=j*PI/5,b=a+PI/5;
    quad(F,[face(.5,a,-.5),face(.5,b,-.5),face(.5,b,.5),face(.5,a,.5)],[cos(a),sin(a),0]);
    for(const s of [-.5,.5]){
      const c=[0,.5,s];
      quad(F,[face(.5,a,s),face(.5,b,s),c,c],[0,0,s]);
    }
    quad(wrench,[face(.067,a,.13),face(.067,b,.13),face(.036,b,.13),face(.036,a,.13)],[0,0,1]);
    quad(wrench,[face(.067,a,.13),face(.067,b,.13),face(.067,b,-.13),face(.067,a,-.13)],[cos(a),sin(a),0]);
    quad(wrench,[face(.036,a,.13),face(.036,b,.13),face(.036,b,-.13),face(.036,a,-.13)],[-cos(a),-sin(a),0]);
  }
  lay('mbMillSlide',F);lay('mbSocket',wrench);
  tube(G,[[.014,0,0],[.294,.164,0],[.336,.19,0]],.012,9);
  tube(T,[[.298,.168,0],[.322,.181,0],[.414,.233,0],[.431,.242,0]],
    t=>t===0?.017:t===1?.01:.025,10);
  lay('mbLever',G);lay('mbGrip',T);
  // Tension-link lamp, in its own unscaled coordinates relative to clamp.
  const pivots=[[0,.044,0],[.168,.439,.087],[-.274,.623,.318],[-.274,.543,.318]];
  for(const dx of [-.018,.018])
    tube(J,pivots.map(([x,y,z])=>[x+dx,y,z]),.009,6);
  for(const [x,y,z] of pivots.slice(0,3))tube(A,[[x-.034,y,z],[x+.034,y,z]],.027,9);
  tube(J,[[0,.052,0],[.126,.382,.072],[.131,.433,.088],[-.268,.611,.311]],.006,5);
  lay('mbAdjust',J);lay('mbJoint',A);
  for(let j=0;j<12;j++)for(let i=0;i<33;i++){
    const x=.056*i,y=.056*j;
    quad(peg,[[x-.006,y-.005,0],[x+.006,y-.005,0],[x+.006,y+.005,0],[x-.006,y+.005,0]],[0,0,1]);
  }
  lay('mbHoles',peg);
  // Half a rosette remains on either side of the interrupted score.
  // Leave the central seam open so the cut reads even in a grazing view.
  for(let j=0;j<8;j++){
    const a=j*PI/4+PI/8;
    const q=(r,s)=>[cos(a)*r-sin(a)*s,0,sin(a)*r+cos(a)*s];
    quad(flower,[q(.047,0),q(.301,-.094),q(.471,0),q(.284,.097)],[0,1,0]);
    quad(flower,[q(.309,.125),q(.398,.108),q(.473,.185),q(.366,.167)],[0,1,0]);
  }
  lay('mbBlue',flower);
}

export function millBench(K,f){
  shapes();
  const X=-2.41,Z=-7.36,Y=.894;
  const mesh=(name,x,y,z,w,h,d,c,m=metal,a=0,range=54)=>
    K.emit(name,X+x,Y+y,Z+z,w,h,d,c,m,a,.512,range);
  const b=(x,y,z,w,h,d,c,m=metal,a=0)=>
    K.b(X+x,Y+y,Z+z,w,h,d,c,m,a,.35,Math.max(w,h,d)>.52?133:54);
  const pin=(x,y,z,d,l,c,a=0)=>mesh('mbMillSlide',x,y-d*.5,z,d,d,l,c,metal,a);
  const rod=(x,y,z,d,l,c)=>pin(x,y,z,d,l,c,PI/2);
  const round=(x,y,z,d,h,c,m=metal)=>mesh('cyl',x,y,z,d,h,d,c,m);
  // Continuous hardwood top and the welded frame, including the rear
  // stiffener rail. Flat files on the left and deeper parts drawers at right.
  b(0,-.081,-.005,3.096,.081,.856,honey,wood);
  b(0,-.065,.426,3.087,.052,.015,walnut,wood);
  b(0,-.214,-.331,2.886,.124,.063,teal);
  b(0,-.175,.286,2.914,.091,.074,teal);
  b(0,-.729,-.283,2.836,.069,.072,teal);
  for(const q of [-1,1]){
    const x=q*1.019,N=q<0?6:3,c=q<0?teal:rust;
    for(const u of [-.428,.428])for(const v of [-.358,.337]){
      b(x+u,-Y,v,.081,.035,.083,rubber);
      b(x+u,-Y+.035,v,.054,Y-.116,.058,teal);
    }
    b(x,-.796,-.017,.788,.688,.716,ink);
    const widths=N===6?[.088,.088,.088,.088,.142,.142]:[.135,.217,.283];
    let y=-.127;
    for(let j=0;j<N;j++){
      const h=widths[j]-.008;
      y-=widths[j];
      b(x,y,.343,.761,h,.038,c);
      b(x,y+h-.018,.367,.739,.017,.021,shade(c,1.5));
      b(x,y+h-.067,.372,.198,.04,.023,ink);
      b(x,y+h-.049,.389,.225,.012,.028,tin);
      b(x-.264,y+h-.066,.366,.104,.038,.013,steel);
      b(x-.264,y+h-.06,.374,.091,.026,.005,paper,linen);
      for(let k=0;k<=j%3;k++)b(x-.292+.02*k,y+h-.054,.378,.009,.015,.003,walnut);
    }
  }
  // Rubber pads, thin seam and steel support ridge.
  b(0,0,.103,1.02,.01,.502,rack,linen);
  for(const q of [-1,1])for(const s of [-1,1])
    b(q*.378,.01,.106+s*.119,.056,.017,.038,black);
  b(0,.027,.106,.844,.024,.294,red);
  for(const s of [-1,1]){
    b(0,.051,.106+s*.062,.742,.012,.11,rubber);
    b(0,.036,.106+s*.15,.836,.029,.01,rust);
    const x=s*.397;
    b(x,.052,.106,.051,.12,.197,steel);
    b(x,.164,.106,.061,.027,.221,tin);
    for(const v of [.04,.172]){
      rod(x,.173,v,.053,.064,blued);
      rod(x+s*.032,.173,v,.027,.012,bronze);
      round(x,.192,v,.02,.013,steel);
    }
    pin(x,.09,.209,.021,.02,ink);
  }
  b(0,.051,.106,.731,.013,.005,tin);
  const tile=(x,y,z,d)=>{
    b(x,y,z,d,.009,d,[.395,.148,.069],china);
    b(x,y+.009,z,d,.003,d,glaze,china);
    mesh('mbBlue',x,y+.013,z,d,.01,d,cobalt,china);
    round(x,y+.013,z,.069*d,.0016,amber,china);
  };
  tile(.064,.064,.106,.268);
  b(.099,.078,.106,.192,.0011,.0018,steel);
  b(.208,.062,.105,.017,.031,.316,tin);
  b(.278,.052,.235,.132,.017,.029,steel);
  round(.271,.066,.235,.03,.018,amber);
  // The carriage sees through to the work. Guide shafts, tarnish at
  // the bearing seats, split tongs, a carbide disk and travel scale.
  for(const v of [.04,.172]){
    rod(0,.173,v,.018,.78,tin);
    for(const x of [-.341,.344])rod(x,.173,v,.022,.041,bronze);
    rod(-.066,.173,v,.046,.112,rust);
    for(const x of [-.125,-.007])rod(x,.173,v,.034,.018,steel);
  }
  b(-.066,.166,.106,.093,.025,.146,red);
  for(const z of [.084,.128]){
    b(-.071,.117,z,.028,.089,.013,steel);
    b(-.044,.105,z,.078,.022,.016,tin);
    b(-.019,.086,z,.04,.022,.03,rubber);
  }
  pin(-.068,.184,.106,.024,.136,blued);
  pin(-.068,.184,.18,.016,.019,bronze);
  pin(-.071,.103,.106,.044,.007,ink);
  pin(-.071,.103,.106,.012,.052,bronze);
  mesh('mbLever',-.068,.184,.106,1,1,1,tin);
  mesh('mbGrip',-.068,.184,.106,1,1,1,rubber);
  b(0,.034,.262,.621,.021,.004,tin);
  for(let i=-21;i<=21;i++)b(.014*i,.034,.265,.0018,i%5?.008:.018,.002,blued);
  f.mark?.('tile cutter',X,-7.17,1.02);

  // Swivelling bench vise. Fixed anvil and sliding jaw, a visible gap,
  // serrated liners, spindle running through the carriage and sliding bar.
  const V=-1.059;
  round(V,0,.104,.281,.031,blued);
  round(V,.031,.104,.233,.028,steel);
  round(V,.059,.104,.204,.026,teal);
  for(const u of [-.104,.104])for(const v of [.044,.164])
    round(V+u,.027,v,.019,.016,tin);
  b(V,.074,.073,.147,.101,.19,teal);
  b(V,.142,-.035,.111,.067,.154,teal);
  b(V,.203,-.049,.117,.013,.133,steel);
  b(V,.091,.199,.083,.067,.286,blued);
  for(const q of [-1,1]){
    const v=.172+q*.094;
    b(V,.14,v,.139,.091,.088,teal);
    b(V,.216,v,.181,.043,.067,teal);
    b(V,.224,v-q*.039,.185,.044,.014,tin);
    for(let j=-5;j<=5;j++)b(V+.015*j,.229,v-q*.047,.006,.038,.003,steel);
    pin(V,.137,v,.083,.107,teal);
  }
  pin(V,.126,.339,.089,.049,tin);
  pin(V,.126,.377,.047,.054,steel);
  rod(V+.034,.126,.381,.014,.266,tin);
  for(const u of [-.094,.168])rod(V+u,.126,.381,.031,.024,blued);
  // Pegboard isolated from the masonry on timber battens.
  const U=-.404;
  b(U,0,-.439,2.004,.096,.067,walnut,wood);
  for(const q of [-1,1])b(U+q*.874,.096,-.445,.069,1.011,.055,honey,wood);
  b(U,.217,-.391,1.959,.849,.041,rack);
  mesh('mbHoles',U-.896,.307,-.368,1,1,1,black);
  for(const y of [.204,1.059])b(U,y,-.371,2.032,.039,.079,honey,wood);
  for(const q of [-1,1])b(U+.986*q,.221,-.367,.033,.841,.064,honey,wood);
  // A graduated spanner rack, square, file and drivers.
  for(let i=0;i<6;i++){
    const x=-1.189+i*.123,d=.099-.006*i,h=.343-i*.026;
    pin(x,.909,-.331,.012,.078,bronze);
    mesh('mbSocket',x,.91-d*3.8,-.296,d*7.6,d*7.6,.056,tin);
    b(x,.91-h,-.295,d*.226,h-d*.386,.016,steel);
    b(x,.893-h,-.295,d*.763,d*.315,.018,tin);
    for(const s of [-1,1])b(x+s*d*.281,.856-h,-.295,d*.228,.044,.022,tin);
  }
  for(let i=0;i<6;i++){
    const x=-1.186+.115*i;
    round(x,.271,-.272,.012,.173,tin);
    round(x,.39,-.272,.037,.117,[rust,amber,teal][i%3]);
    round(x,.426,-.272,.04,.023,ink);
  }
  b(-.896,.37,-.308,.719,.023,.136,walnut,wood);
  b(-.311,.347,-.327,.045,.562,.019,tin);
  b(-.196,.346,-.317,.277,.055,.034,walnut,wood);
  pin(-.312,.877,-.349,.018,.065,bronze);
  for(let i=0;i<11;i++)b(-.298,.432+i*.036,-.315,i%5?.009:.024,.003,.004,ink);
  for(let i=0;i<3;i++){
    const x=.055+i*.161;
    b(x,.618,-.325,.025,.291,.021,tin);
    b(x,.496,-.326,.043,.164,.033,i===1?amber:rust);
    b(x,.847,-.333,.088,.027,.078,walnut,wood);
  }
  // Clamp lamp above the rolling carriage and parts tray.
  const a=.674;
  b(a,0,-.258,.082,.084,.144,ink);
  round(a,.081,-.258,.043,.068,teal);
  mesh('mbAdjust',a,.104,-.258,1,1,1,teal);
  mesh('mbJoint',a,.104,-.258,1,1,1,bronze,brass);
  mesh('inShade',a-.274,.504,.06,.242,.177,.242,teal);
  round(a-.274,.496,.06,.241,.018,bronze,brass);
  mesh('cyl',a-.274,.493,.06,.188,.012,.188,[1,.801,.519],7);
  // Replaceable scorer stock and blocks by the sharpening stones.
  b(1.136,0,-.263,.621,.337,.301,walnut,wood);
  b(1.136,.332,-.263,.645,.027,.321,honey,wood);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=.943+.193*i,y=.021+j*.101;
    b(x,y,-.11,.181,.086,.028,teal);
    b(x,y+.031,-.09,.089,.035,.014,bronze,brass);
    b(x,y+.036,-.081,.073,.024,.005,paper,linen);
  }
  for(const x of [.984,1.146,1.302]){
    round(x,.359,-.248,.129,.162,steel);
    round(x,.41,-.248,.131,.069,paper,linen);
    round(x,.521,-.248,.137,.022,x>1.2?rust:teal);
  }
  for(let j=0;j<3;j++){
    b(1.282,.012*j,.213,.142,.009,.142,[.395,.148,.069],china);
    b(1.282,.012*j+.009,.213,.142,.003,.142,glaze,china);
  }
  tile(1.282,.036,.213,.142);
  b(.862,0,.119,.482,.016,.357,blued);
  for(const q of [-1,1])b(.862,.016,.119+.165*q,.478,.026,.013,steel);
  for(const q of [-1,1])b(.862+.232*q,.016,.119,.014,.027,.317,steel);
  for(let j=0;j<3;j++){
    const z=.033+.079*j;
    rod(.829,.029,z,.026,.307,tin);
    rod(.711,.029,z,.037,.034,bronze);
    round(1.048,.016,z,.057,.014,steel);
    round(1.048,.03,z,.029,.005,ink);
  }
  for(const z of [-.25,-.18]){
    rod(-.807,.012,z,.022,.401,steel);
    rod(-.956,.024,z,.048,.153,honey);
  }
  for(const [i,x] of [-1.387,-1.237].entries()){
    round(x,0,-.221,.117,.176,i?amber:rust);
    round(x,.063,-.221,.119,.057,paper,linen);
    round(x,.176,-.221,.06,.031,blued);
    round(x,.207,-.221,.013,.043,bronze);
  }
}
