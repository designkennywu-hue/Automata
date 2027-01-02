// Switchyard. Mak Kam Sang's narrow red-handled brushes, small ink pots,
// clear working strip and straightedge informed the right-hand layout.
// https://hk.epochtimes.com/news/2021-08-20/63520164
// Articulated aluminium desk mount, pivot order and routed flex after
// the LX installation photographs at https://www.goods-speed.work/entry/ergotronlx
// All dimensions here are design estimates in metres.
import {MESH,lay} from '../meshes.js';
import {tube,skin,quad} from './under-base.js';
import {metal,wood,brass,china,linen,ink,bronze,steel,mist,honey,paper,porcelain,walnut,shade} from './room-kit.js';
const {PI,cos,sin,hypot}=Math;
const jade=[.019,.212,.194],lacquer=[.473,.037,.034],charcoal=[.018,.024,.029],
  cane=[.619,.334,.113],saffron=[.808,.318,.027],shell=[.606,.58,.477],sea=[.037,.076,.099],
  mint=[.126,.602,.543],glacier=[.188,.768,.97],tea=[.167,.061,.012],pitch=.01905;

// Small reusable turned and drawn profiles. Rigging points measured
// from the front of the desk, leads laid at rest on the timber.
function tooling(){
  if(MESH.swGrip)return;
  function contour(name,rows,count=12){
    const shape=[],spine=[];
    for(const [y,w,d,x=0,z=0] of rows){
      spine.push([x,y,z]);
      shape.push(Array.from({length:count},(_,j)=>{
        const a=j*PI*2/count+PI/count;
        return [x+w*sin(a),y,z+d*cos(a)];
      }));
    }
    const F=[];skin(F,shape,spine);lay('sw'+name,F);
  }
  contour('Grip',[[0,.38,.374],[.053,.464,.472],[.131,.45,.454],[.21,.333,.31],
    [.347,.279,.316,.01,-.035],[.6,.303,.337,.007,-.083],[.72,.389,.444,.018,-.059],
    [.78,.47,.46,.046,-.022],[.925,.465,.45,.044,.021],[1,.336,.322,.044,.018],[1,.002,.002]]);
  contour('Bellows',Array.from({length:9},(_,i)=>[i/8,.49-.034*i-.11*(i%2),.49-.034*i-.11*(i%2)]),14);
  contour('Brush',[[0,.427,.417],[.31,.484,.461],[.621,.355,.362,.03],
    [.861,.174,.165,.108],[1,.007,.01,.193]],10);
  const fine=[];
  tube(fine,[[-.5,0,0],[-.341,.012,0],[.21,.013,0],[.462,.008,0],[.5,0,0]],t=>.342+.144*sin(t*PI),9);
  lay('swShaft',fine);
  const tip=[];
  tube(tip,[[-.5,-.114,-.199],[-.359,-.08,-.11],[-.148,-.027,-.033],[.207,0,0],[.469,0,0]],
    t=>.013+.438*sin(t*PI*.723),10);
  lay('swQuill',tip);
  // A double-bevel moulding on each cap keeps the compact keyboard's
  // gaps, row offsets and wide modifier keys visible at the sitting eye.
  const caps=[];
  for(const [bottom,top,h,H] of [[.493,.481,0,.49],[.481,.41,.49,.93],[.41,.342,.93,1],[.342,.001,1,1]]){
    for(const s of [-1,1]){
      const P=[[-bottom,h,s*bottom],[bottom,h,s*bottom],[top,H,s*top],[-top,H,s*top]];
      quad(caps,P,[0,1,s]);quad(caps,P.map(([x,y,z])=>[z,y,x]),[s,1,0]);
    }
  }
  lay('swKey',caps);
  const arm=[],flex=[],clamps=[];
  // Grommet to elbow, then a two-link parallelogram with a bias rod.
  function link(x,y,z,X,Y,Z,r,t){
    const d=hypot(X-x,Z-z),a=(X-x)/d,b=(Z-z)/d,D=hypot(d,Y-y),q=(Y-y)/D;
    const vertex=(u,v,w)=>[x+(X-x)*u+w*r*b-a*v*t*q,y+(Y-y)*u+v*t*d/D,z+(Z-z)*u-w*r*a-b*v*t*q];
    for(const s of [-1,1]){
      quad(arm,[vertex(0,s,1),vertex(0,s,-1),vertex(1,s,-1),vertex(1,s,1)],[-a*q*s,s,-b*q*s]);
      quad(arm,[vertex(0,1,s),vertex(1,1,s),vertex(1,-1,s),vertex(0,-1,s)],[s*b,0,-s*a]);
    }
  }
  link(.286,.197,.545,.126,.197,.73,.023,.024);
  link(.126,.239,.73,-.244,.417,.453,.022,.021);
  link(.126,.181,.73,-.244,.359,.453,.016,.012);
  tube(clamps,[[.102,.222,.713],[-.163,.336,.514]],.009,9);
  // One service loop rides in the channel under the spring arm. Lead
  // exits the rear of the screen, away from the transfer opening.
  function lead(points,r,n){
    let path=points;
    for(let k=0;k<2;k++){
      const a=[path[0]];
      for(let j=1;j<path.length;j++)for(const t of [.21,.79])
        a.push(path[j-1].map((v,i)=>(1-t)*v+t*path[j][i]));
      path=[...a,path.at(-1)];
    }
    tube(flex,path,r,n);
  }
  lead([[-.159,.317,.403],[-.168,.261,.448],[-.177,.247,.495],
    [-.154,.242,.539],[-.103,.253,.565],[.091,.15,.716],[.144,.137,.729],
    [.231,.142,.624],[.316,.136,.544],[.341,.095,.557],[.351,.009,.632]],.0062,8);
  lead([[.171,.031,.209],[.153,.008,.253],[.115,.005,.285],
    [.097,.006,.338],[.128,.005,.401],[.27,.006,.442],[.337,.01,.505],[.359,.014,.629]],.0043,7);
  lead([[.506,.012,.167],[.47,.007,.232],[.417,.005,.26],[.377,.004,.317],
    [.37,.004,.471],[.386,.006,.544],[.366,.011,.63]],.0034,7);
  lead([[-.134,.026,.205],[-.113,.013,.256],[-.039,.005,.297],
    [-.015,.005,.36],[.04,.005,.437],[.146,.005,.476],[.242,.008,.505],[.309,.004,.59],[.342,.01,.627]],.0039,7);
  lay('swArms',arm);lay('swLoom',flex);lay('swRod',clamps);
  const mug=[];
  tube(mug,Array.from({length:15},(_,j)=>[.043+.033*sin(j*PI/14),.056+.028*cos(j*PI/14),0]),.006,9);
  lay('swLoop',mug);

  // Three-millimetre marks are printed in one batch. Break lines at the
  // crossing strips instead of doubling a whole layer of geometry.
  const grid=[],scale=[];
  const line=(F,x,z,w,d)=>quad(F,[[x,0,z],[x+w,0,z],[x+w,0,z+d],[x,0,z+d]],[0,1,0]);
  for(let i=-8;i<=8;i++){
    const w=i%4?.0009:.0019;
    line(grid,i*.025-w/2,-.2,w,.4);
    for(let j=-8;j<8;j++){
      const a=j%4?.0009:.0019,b=(j+1)%4?.0009:.0019;
      line(grid,j*.025+a/2,i*.025-w/2,.025-(a+b)/2,w);
    }
  }
  for(let i=0;i<=100;i++)line(scale,(i-50)*.003,-.016,.00086,i%10===0?.017:i%5===0?.011:.007);
  lay('swGrid',grid);lay('swScale',scale);
}

export function signwriterDesk(f,K){
  tooling();
  const {b,emit,cyl}=K;
  const o=(mesh,x,y,z,w,h,d,c,m=metal,a=0,r=41)=>emit(mesh,x,y,z,w,h,d,c,m,a,.371,r);
  // Keep emissive power near a whole vertex expansion cycle so the
  // point indicators keep their clearances at the 29 mm switch pitch.
  const led=(x,y,z,w,h,d,c,a=0)=>emit('box',x,y,z,w,h,d,c,7,a,.823,46);
  const base=.809;
  f.inkViews={inkarm:[1.562,2.702,1.332,143,17,74],inktools:[1.89,2.789,1.385,214,30,67]};
  // Keep the market in view above the compact keyboard. The single
  // district-survey screen is to the operator's right when facing +v.
  const a=PI-.553,x=.825,z=3.549,C=cos(a),S=sin(a);
  const face=(u,y,v,w,h,d,c,m=metal,mesh='box')=>o(mesh,x+C*u+S*v,y,z+C*v-S*u,w,h,d,c,m,a);
  b(x,.989,z,.728,.394,.037,charcoal,metal,a);
  face(0,1.023,-.025,.617,.316,.024,sea);
  face(0,1.13,-.043,.135,.131,.023,ink);
  face(0,1.156,-.067,.091,.086,.037,steel);
  emit('box',x+.021*S,1.013,z+.021*C,.7,.356,.008,[.041,.296,.313],71,a,64,88);
  face(0,.988,.011,.691,.016,.024,steel);
  face(0,.992,.024,.071,.008,.005,bronze,brass);
  led(x+.286*C+.025*S,.993,z+.025*C-.286*S,.016,.006,.004,mint,a);
  // Snap-on lens, privacy shutter and a knurled adjustment dial.
  face(.018,1.382,-.002,.113,.033,.042,ink);
  face(.009,1.385,.022,.026,.026,.014,mist,metal,'disc');
  face(.009,1.388,.031,.02,.02,.009,sea,china,'disc');
  face(.043,1.386,.024,.036,.021,.009,lacquer);
  for(let i=-4;i<=4;i++)face(i*.046,1.303,-.038,.027,.033,.006,charcoal);
  for(const [tag,c,m] of [['Arms',mist,metal],['Rod',bronze,brass],['Loom',charcoal,metal]])
    o('sw'+tag,1,base,3.2,1,1,1,c,m);
  // Desk insert, split collar, steel uprights and pivots.
  for(const [u,v,y,H,w,c] of [[1.286,3.745,base,.025,.142,ink],[1.286,3.745,.834,.221,.056,steel],
    [1.286,3.745,.97,.07,.077,sea],[1.286,3.745,1.04,.012,.079,saffron],
    [1.126,3.93,.966,.121,.069,ink],[1.126,3.93,1.087,.01,.056,bronze],
    [.756,3.653,1.136,.113,.074,steel],[.756,3.653,1.249,.009,.051,bronze],
    [1.357,3.832,base,.007,.069,ink]])cyl(u,y,v,w,H,c);
  o('disc',1.133,1.024,3.894,.042,.042,.012,bronze,brass);
  // A 65 percent keyboard on 19.05 mm centres. Ratios include the
  // inter-key gaps. The escape and return caps have different finishes.
  const X=1.551,Z=3.298;
  b(X,base,Z,.337,.016,.137,sea,metal);
  b(X,.825,Z,.332,.004,.131,bronze,brass);
  b(X,.829,Z,.326,.005,.127,charcoal,metal);
  const row=[
    [1.25,1.25,1.25,6.25,1.25,1.25,1,1,1,1],
    [2.25,...Array(10).fill(1),1.75,1,1],
    [1.75,...Array(11).fill(1),2.25,1],
    [1.5,...Array(12).fill(1),1.5,1],
    [...Array(13).fill(1),2,1]
  ];
  for(let i=0;i<5;i++){
    let u=X+8*pitch;
    for(const [j,w] of row[i].entries()){
      const U=u-pitch*w/2;
      const col=i===4&&j===0?lacquer:i===2&&w>2?jade:w>6?shell:
        (w>1||j===row[i].length-1||i===0)?shade(sea,1.82):porcelain;
      o('swKey',U,.834,Z+(i-2)*pitch,w*pitch-.001,.011+.0007*i,.0179,col,china);
      if(i===2&&(j===4||j===7))b(U,.846,Z-.004,.006,.0017,.0018,steel,metal);
      u-=pitch*w;
    }
  }
  b(X,.809,3.191,.337,.017,.048,shade(ink,1.3),linen);
  b(1.505,.82,3.373,.021,.009,.019,ink,metal);
  // Separate throttle quadrant and stick. Flexible gaiter below the
  // grip, a stepped thumb hat and the trigger under its guard.
  const U=1.161;
  for(const [x,w] of [[.866,.177],[U,.199]]){
    b(x,base,3.298,w,.029,.22,ink,metal);
    b(x,.838,3.298,w-.008,.009,.216,sea,metal);
    b(x,.822,3.187,w-.032,.006,.006,honey,brass);
    for(let j=-2;j<=2;j++){
      b(x+j*.029,.847,3.38,.023,.009,.024,j===2?lacquer:steel,metal);
      led(x+j*.029,.856,3.38,.013,.002,.005,j===2?saffron:glacier);
    }
  }
  cyl(U,.847,3.281,.137,.012,steel);
  o('swBellows',U,.859,3.281,.126,.049,.124,charcoal);
  cyl(U,.908,3.281,.028,.039,mist);
  o('swGrip',U,.929,3.281,.069,.136,.084,ink,linen);
  b(U,1.001,3.319,.026,.037,.023,lacquer,metal);
  cyl(U+.013,1.062,3.275,.023,.013,saffron);
  cyl(U-.013,1.063,3.291,.016,.008,mist);
  for(const [u,c] of [[1.087,mist],[1.235,bronze]]){
    cyl(u,.847,3.215,.034,.018,c);
    b(u,.865,3.208,.004,.003,.013,ink,metal);
  }
  for(const u of [.828,.906]){
    b(u,.847,3.278,.039,.011,.133,ink,metal);
    b(u,.858,3.278,.016,.004,.116,steel,metal);
    b(u,.862,3.257,.019,.058,.029,bronze,brass);
    o('inSeat',u,.908,3.257,.075,.045,.057,jade,linen);
    b(u,.951,3.257,.043,.005,.012,saffron,china);
  }
  leftReturn();
  brushes();

  function leftReturn(){
    // Tea and bound client samples at the dry end. Keep this group
    // below the sliding hatch even with the lid face-up on the coaster.
    cyl(.542,base,3.269,.175,.009,walnut,wood);
    o('inCup',.542,.818,3.269,.118,.119,.118,paper,china);
    o('swLoop',.542,.818,3.269,1,1,1,paper,china);
    cyl(.542,.911,3.269,.096,.003,tea,china);
    o('inHoop',.542,.916,3.269,.117,.008,.117,jade,china);
    const lengths=[.058,.044,.038,.055,.036];
    let x=.237;
    for(let j=0;j<lengths.length;j++){
      const w=lengths[j],H=[.244,.218,.189,.218,.196][j],u=x+w/2,v=3.594+.006*cos(j);
      const colour=[jade,lacquer,shell,charcoal,cane][j];
      b(u,base,v,w,H,.171,colour,linen);
      b(u,base+H,v+.004,w-.006,.002,.154,paper,linen);
      for(const y of [.033,H-.039])b(u,base+y,v-.087,w-.004,.006,.005,bronze,brass);
      for(let k=0;k<3;k++)b(u,base+H-.063-.011*k,v-.087,w-.012,.004,.004,
        j===2||j===4?ink:shell,linen);
      x+=w+.003;
    }
    for(const u of [.229,x+.005])b(u,base,3.595,.01,.128,.169,steel,metal);
    // Editing wheel and the pen input surface behind the keyboard.
    b(1.621,base,3.579,.311,.011,.192,ink,metal);
    b(1.613,.82,3.579,.242,.003,.165,sea,china);
    cyl(1.753,.821,3.622,.032,.008,bronze,brass);
    for(let j=0;j<4;j++)b(1.753,.82,3.519+j*.019,.022,.008,.011,j?steel:jade,metal);
    for(const s of [-1,1])for(const q of [-1,1]){
      const x=1.613+s*.109,z=3.579+q*.073;
      b(x,.823,z,.01,.0014,.0017,mist,metal);
      b(x+s*.004,.823,z-q*.006,.0016,.0014,.011,mist,metal);
    }
    o('swShaft',1.609,.831,3.588,.158,.015,.015,charcoal,metal,-.367);
    o('swQuill',1.527,.831,3.557,.02,.009,.009,mist,metal,-.367);
    b(1.592,.839,3.581,.025,.003,.004,steel,metal,-.367);
  }
  function brushes(){
    // The cutting grid and straightedge sit on the clean portion of
    // the mat. Inks stand behind the working area in a brass drip tray.
    b(2.04,base,3.414,.447,.005,.462,jade,linen);
    o('swGrid',2.04,.815,3.414,1,1,1,[.427,.644,.526],linen);
    function ruler(x,z,a){
      b(x,.816,z,.334,.004,.038,mist,metal,a);
      o('swScale',x,.821,z,1,1,1,ink,metal,a);
      cyl(x+.159*cos(a),.82,z-.159*sin(a),.007,.0016,ink);
    }
    ruler(2.035,3.556,.239);
    // The double brush rest keeps the loaded tips off the cutting mat.
    for(const u of [1.972,2.175]){
      b(u,.816,3.297,.027,.019,.131,paper,china);
      for(let j=-1;j<=1;j++)o('inBread',u,.835,3.297+j*.048,.032,.021,.035,paper,china);
    }
    for(const side of [-1,1]){
      const v=3.297+side*.024;
      o('swShaft',2.104,.842,v,.231,.013,.013,side<0?lacquer:honey,wood);
      o('swShaft',1.973,.842,v,.039,.015,.015,bronze,brass);
      o('swQuill',1.931,.842,v,.047,.021,.019,side<0?lacquer:charcoal,linen);
      o('swShaft',2.204,.842,v,.022,.014,.014,ink,metal);
    }
    b(2.346,base,3.832,.383,.011,.221,bronze,brass);
    b(2.346,.82,3.832,.374,.003,.212,ink,metal);
    for(let j=0;j<4;j++){
      const u=2.208+j*.092,C=[lacquer,sea,saffron,paper][j];
      cyl(u,.823,3.869,.084,.068,shade(C,.526),china);
      cyl(u,.838,3.869,.086,.031,paper,linen);
      b(u,.845,3.826,.038,.017,.006,C,linen);
      cyl(u,.891,3.869,.067,.013,charcoal);
      cyl(u,.904,3.869,.055,.002,C,china);
      if(j===3){
        cyl(u,.906,3.869,.077,.014,shell);
        continue;
      }
      cyl(u,.823,3.769,.076,.009,steel);
      cyl(u,.832,3.769,.066,.002,shade(C,.898),china);
    }
    // A pinned fan of enamel chips. The leaves and their printed
    // colour bands rotate together about one brass rivet.
    for(const [j,C] of [charcoal,sea,jade,mint,shell,cane,saffron,lacquer].entries()){
      const a=(j-3.5)*.094,c=cos(a),s=sin(a),y=base+j*.0023;
      b(2.828-.087*c,y,3.255+.087*s,.207,.0022,.032,paper,linen,a);
      b(2.828-.148*c,y+.0022,3.255+.148*s,.067,.0017,.028,C,china,a);
    }
    cyl(2.828,.827,3.255,.013,.006,bronze,brass);
    // Brush cup with the tufts left up to dry. Distinct ferrules
    // and lacquer bands are visible above the shoulder of the cup.
    const u=2.982,v=3.447;
    o('inPot',u,base,v,.139,.144,.139,lacquer,china);
    o('inHoop',u,.932,v,.142,.01,.142,bronze,brass);
    for(let j=0;j<6;j++){
      const x=u+.038*cos(j*PI/3),z=v+.038*sin(j*PI/3),H=.161+.023*((5*j)%6);
      cyl(x,.872,z,.013,H,j%2?cane:ink,wood);
      cyl(x,.872+H,z,.016,.039,bronze,brass);
      cyl(x,.906+H,z,.018,.011,j===0?saffron:ink,metal);
      o('swBrush',x,.917+H,z,.021,.05,.021,j%3===1?shade(paper,.648):walnut,linen,j*1.92);
    }
  }
}
