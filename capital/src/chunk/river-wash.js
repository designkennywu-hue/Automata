import {letters} from './channel-letters.js';
import {lay,MESH} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {china,linen,metal,brass,ink,steel,mist,porcelain,paper,bronze,shade} from './room-kit.js';

// The two banks follow the stainless loading doors, low riser and common
// instruction valance in https://wonderwash.com.sg/newest-branch/ and
// https://wonderwash.com.sg/telok-blangah-heights-branch-2/ . Stack envelope
// 800 x 1937 mm from Dexter DC30X2 service manual p8. Other dimensions are
// modeling estimates. The open centre of each rolled lip keeps the load visible.
const {PI,cos,sin,hypot,sqrt}=Math;
const marine=[.026,.084,.133], enamel=[.62,.67,.65], gasket=[.011,.02,.026],
  cyan=[.022,.36,.43], flame=[.71,.124,.042], mint=[.35,.93,.74], lemon=[.94,.56,.061];
function washMeshes(){
  if(MESH.riverLip)return;
  const p=([r,z],a)=>[r*cos(a),.5+r*sin(a),z];
  function spin(name,path,n=40){
    const F=[];
    for(let i=1;i<path.length;i++){
      const A=path[i-1],B=path[i],dx=B[0]-A[0],dz=B[1]-A[1],l=hypot(dx,dz),
        norm=a=>[dz*cos(a)/l,dz*sin(a)/l,-dx/l];
      for(let j=0;j<n;j++){
        const a=j*2*PI/n,b=(j+1)*2*PI/n;
        F.push({P:[p(A,a),p(A,b),p(B,b),p(B,a)],N:[norm(a),norm(b),norm(b),norm(a)]});
      }
    }
    lay(name,F);
  }
  const lip=[[.49,0],[.5,.061],[.491,.09],[.471,.104],[.452,.104],[.424,.079]],
    seal=[[.437,.092],[.414,.093],[.386,.075],[.365,.015],[0,.014]];
  for(const [name,profile] of [['riverLip',lip],['riverSeal',seal]]){
    spin(name,profile);
    spin(name+'~',profile,20);
    MESH[name].radialError=.5*(1-cos(PI/20));
  }
  // Local glints on glass. Opaque broken arcs avoid a second alpha-sorted
  // layer for every drum. They sit in front of the folded cotton.
  const gleam=[];
  for(const [start,length,r,w] of [[1.83,1.03,.35,.021],[2.69,.34,.322,.008],[5.14,.59,.354,.008]]){
    const tip=(i,side)=>p([r-side*w*(.16+sin(PI*i/9)),.079],start+length*i/9);
    for(let i=0;i<9;i++)quad(gleam,[tip(i,0),tip(i+1,0),tip(i+1,1),tip(i,1)],[0,0,1]);
  }
  lay('riverGleam',gleam);
  for(let k=0;k<3;k++){
    const F=[];
    for(let j=0;j<2;j++){
      F.length=0;
      const rows=Array.from({length:5},(_,i)=>Array.from({length:18},(_,a)=>{
        const x=(a/17-.5)*.724,t=i/4,R=sqrt(.372*.372-x*x),
          h=.018-.172*j+.069*cos(x*11+k*3+j)+.019*sin(21*x-k)+.047*k*x,
          edge=Math.max(-R+.004,Math.min(R,h));
        return [x,.5-R+(edge+R)*t,.032+j*.023+.006*sin(x*37+k+t*3)+.008*sin(t*PI)];
      }));
      skin(F,rows,rows.map(()=>[0,.37,-5]),false);
      lay('riverLoad'+k+'_'+j,F);
    }
  }
  // Rolled supply tees use a continuous elbow instead of disconnected rods.
  // Injection moulded laundry hamper, elliptical taper, moulded hoops and
  // open handholds at its short ends. Normalized to the table footprint.
  const hoops=[],ribs=[],arc=(a,y)=>[(.402+.069*y)*cos(a),y,(.389+.078*y)*sin(a)];
  for(let j=0;j<5;j++){
    const y=[.045,.275,.501,.726,.959][j];
    tube(hoops,Array.from({length:41},(_,i)=>arc(i*PI/20,y)),j===4?.03:.017,6,true);
  }
  for(let i=0;i<36;i++){
    const a=i*PI/18;
    tube(ribs,[arc(a,.052),arc(a,Math.abs(cos(a))>.934?.723:.959)],.012,5);
  }
  lay('riverHoops',hoops);lay('riverRibs',ribs);
  // A heavy towel hangs over the rolled edge. Radius increases along the
  // hem, where the yarn catches more light.
  const nap=[],edge=[];
  const fold=[[.09,1.018],[.19,1.208],[.303,1.237],[.389,1.198],
    [.462,1.114],[.516,1.003],[.533,.845],[.541,.642],[.549,.437],[.568,.408]];
  const rows=fold.map(([z,y],i)=>Array.from({length:15},(_,j)=>{
    const t=j/14-.5,s=sin(t*18+.4*i);
    return [t*.394-.097+.015*cos(i*.439),y+.051*sin(t*11)+.026*s,z-.14*t*t+.018*s];
  }));
  skin(nap,rows,rows.map(()=>[-.104,.603,.055]),false);
  tube(edge,rows[9],.015,6);
  lay('riverTerry',nap);lay('riverHem',edge);
  const pipes=[];
  tube(pipes,[[-.5,.95,0],[.29,.95,0],[.39,.925,0],[.46,.86,0],[.49,.73,0],[.49,0,0]],.047,8);
  lay('riverFeed',pipes);
}
export function riverWash(f,K){
  washMeshes();
  const o=(mesh,x,y,z,w,h,d,c,m=metal,range=48,turn=0)=>K.emit(mesh,x,y,z,w,h,d,c,m,turn,.41,range),
    b=(...args)=>o('box',...args);
  function dial(x,y,z,r,c,m=china){
    o('disc',x,y-r/2,z,r,r,.014,c,m);
  }
  function door(x,y,z,D,i,loaded){
    const circle=(name,c,m,r)=>o(name,x,y-D*.5,z,D,D,D,c,m,r);
    circle('riverLip',i%4===2?mist:enamel,metal,105);
    circle('riverSeal',gasket,china,105);
    if(loaded){
      circle('riverLoad'+(i%3)+'_0',[steel,paper,marine][i%3],linen,48);
      circle('riverLoad'+(i%3)+'_1',[mist,[.4,.107,.063],[.04,.18,.27],paper,[.059,.31,.252]][i%5],linen,48);
    }
    circle('riverGleam',loaded?mist:[.139,.213,.253],china,48);
    b(x-D*.472,y-.074,z+.019,.088,.148,.055,steel);
    b(x-D*.507,y-.052,z+.052,.026,.104,.024,enamel);
    const hand=x+.478*D;
    for(const s of [-1,1])b(hand-.014,y+s*.075-.014,z+.053,.056,.028,.088,steel);
    o('inSeat',hand,y-.106,z+.098,.047,.212,.041,ink,china);
    b(hand+.005,y-.076,z+.117,.024,.152,.007,mist);
  }
  // A shared seven-segment stencil for time remaining or coin count.
  const bits=[119,36,93,109,46,107,123,37,127,111];
  function digit(x,y,z,n,c,s=.046){
    for(let i=0;i<7;i++)if(bits[n]&(1<<i)){
      const cross=i%3===0,u=(cross?0:i%3===1?-.274:.274),
        v=cross?.5-i/6:i<3?.25:-.25,w=cross?.51:.091,h=cross?.089:.4;
      b(x+u*s,y+(v-h/2)*s,z,w*s,h*s,.003,c,china);
    }
  }
  function control(x,y,z,w,tint,time,id){
    b(x,y-.09,z+.01,w-.018,.18,.031,marine,china,105);
    b(x,y-.089,z+.028,w-.026,.018,.009,tint,china);
    // Enamel capacity badge, a physical coin slot, countdown, programme
    // selectors, a two-piece start button and a locking service hatch.
    b(x-w*.389,y-.049,z+.031,.124,.122,.02,tint,china);
    digit(x-w*.389-.024,y+.011,z+.043,Math.floor(id/10),porcelain,.068);
    digit(x-w*.389+.024,y+.011,z+.043,id%10,porcelain,.068);
    b(x-w*.211,y-.051,z+.031,.091,.121,.018,mist);
    b(x-w*.211,y+.003,z+.045,.069,.036,.013,ink);
    b(x-w*.211,y+.017,z+.053,.047,.007,.005,steel);
    b(x-.016,y-.026,z+.034,.163,.096,.024,gasket,china);
    const glow=time?mint:lemon;
    digit(x-.052,y+.022,z+.048,Math.floor(time/10),glow);
    digit(x-.017,y+.022,z+.048,time%10,glow);
    b(x+.035,y+.005,z+.048,.018,.008,.004,glow,china);
    for(let i=-1;i<2;i++)b(x-.016+i*.047,y-.052,z+.035,.038,.017,.016,i===time%3-1?tint:mist,china);
    dial(x+.138,y+.013,z+.035,.093,mist,metal);
    dial(x+.138,y+.013,z+.046,.067,time?cyan:flame);
    b(x+w*.365,y-.055,z+.033,.138,.133,.023,steel);
    b(x+w*.365,y-.008,z+.05,.104,.066,.018,ink,china);
    b(x+w*.365,y-.034,z+.047,.057,.012,.007,time?mint:lemon,china);
  }
  function grille(x,y,z,w){
    b(x,y,z+.008,w,.151,.023,steel);
    for(let j=0;j<5;j++)b(x,y+.018+.024*j,z+.022,w-.043,.011,.01,ink);
  }
  // Side by side commercial washers, stepped back under two colour-coded
  // mains. The service space behind the cabinets is kept for the valves.
  b(-6.444,0,-4.967,5.51,.143,1.19,steel,metal,105);
  for(let i=0;i<6;i++){
    const big=i>2,x=big?-6.181+(i-3)*.963:-8.789+i*.821,
      w=big?.938:.801,h=big?1.446:1.247,z=big?-4.345:-4.468,y=.143,d=big?1.047:.924;
    b(x,y,z-d/2,w,h,d,big?steel:mist,metal,105);
    b(x,y+.061,z+.007,w-.023,h-.083,.027,big?mist:enamel,metal,105);
    b(x,y+.027,z+.019,w-.037,.086,.035,ink,china,105);
    b(x,y+h-.038,z-.242,w-.009,.041,.553,enamel,metal,105);
    b(x,y+.261,z+.022,w-.021,.009,.008,steel);
    grille(x-.102,y+.101,z+.016,w*.46);
    b(x+w*.338,y+.142,z+.034,.142,.077,.033,marine,china);
    dial(x+w*.378,y+.179,z+.052,.039,mist,metal);
    door(x,y+(big?.675:.584),z+.021,big?.709:.606,i,i!==1&&i!==4);
    control(x,y+h-.146,z+.019,w,big?cyan:[.094,.226,.416],[19,0,8,26,0,12][i],i+1);
    // Rear detergent hopper, hinged cover and valve lever.
    b(x-.136,y+h,z-.598,.331,.078,.224,ink,china);
    b(x-.136,y+h+.077,z-.598,.344,.026,.239,mist);
    b(x-.136,y+h+.104,z-.502,.114,.025,.026,steel);
    for(let j=0;j<2;j++){
      const a=x+.183+j*.15,top=1.92+j*.228;
      o('riverFeed',a-.098,y+h-.016,-5.357+j*.045,.202,(top-y-h+.016)/.95,.224,bronze,brass);
      K.cyl(a,top-.18,-5.357+j*.045,.051,.085,steel);
      b(a+.024,top-.123,-5.316+j*.045,.103,.022,.021,j?flame:cyan,china);
    }
  }
  for(let j=0;j<2;j++){
    const Y=1.92+j*.228,Z=-5.357+j*.045;
    o('cyl',-9.145,0,Z,.055,Y,.055,bronze,brass);
    b(-6.5,Y-.023,Z,5.327,.046,.045,bronze,brass);
    for(const x of [-8.31,-6.79,-4.77]){
      b(x,Y-.037,(Z-5.696)/2,.042,.074,Z+5.696,steel);
      b(x,Y-.041,Z+.021,.061,.082,.024,mist);
    }
  }
  // Stacked tumble dryers. The shared lint drawer separates the two loads.
  b(-.808,0,-4.946,4.278,.17,1.283,steel,metal,105);
  b(-.808,.17,-5.404,4.26,2.455,.412,ink,metal,105);
  for(let i=0;i<5;i++){
    const x=-2.448+i*.82,y=.17,z=-4.346;
    b(x,y,z-.548,.8,1.937,1.096,mist,metal,105);
    b(x,y+.032,z+.009,.788,1.872,.023,i<2?enamel:mist,metal,105);
    b(x,y+.009,z+.021,.776,.036,.016,ink);
    const a=[0,17,4,0,24][i],t=[18,0,6,12,0][i];
    door(x,y+.507,z+.021,.641,i+7,!!a);
    door(x,y+1.494,z+.021,.688,i+12,!!t);
    control(x,y+.955,z+.018,.788,flame,a,7+2*i);
    b(x,y+1.056,z+.035,.744,.072,.03,flame,china);
    b(x,y+1.067,z+.051,.262,.052,.009,marine,china);
    digit(x-.102,y+1.093,z+.058,Math.floor(t/10),t?mint:lemon,.035);
    digit(x-.076,y+1.093,z+.058,t%10,t?mint:lemon,.035);
    for(let j=0;j<3;j++)b(x-.007+j*.047,y+1.08,z+.061,.034,.027,.012,j===1?cyan:mist,china);
    digit(x-.324,y+1.091,z+.053,Math.floor((8+i*2)/10),porcelain);
    digit(x-.288,y+1.091,z+.053,(8+i*2)%10,porcelain);
    grille(x,y+.058,z+.016,.663);
    b(x,y+.139,z+.047,.214,.031,.033,enamel);
    K.cyl(x,2.107,-4.86,.264,.404,steel);
    for(let j=0;j<3;j++)K.cyl(x,2.136+.139*j,-4.86,.284,.033,mist);
  }
  b(-.808,2.49,-4.86,4.21,.32,.474,steel,metal,105);
  b(-.808,2.157,-4.392,4.224,.571,.11,enamel,china,105);
  b(-.808,2.176,-4.334,4.19,.053,.02,flame,china);
  for(let i=0;i<5;i++){
    const x=-2.448+i*.82;
    dial(x-.233,2.476,-4.326,.229,marine);
    digit(x-.233,2.476,-4.316,i+1,porcelain,.139);
    for(let j=0;j<4;j++)b(x+.114,2.383+j*.056,-4.329,.399-(j===0?.123:0),j===3?.032:.012,.019,j===3?flame:steel,china);
  }
  // Service riser in the gap between hot and cold banks. A gauge and
  // quarter-turn shutoff are left accessible from the service aisle.
  b(-3.278,0,-5.384,.542,2.78,.575,mist);
  b(-3.278,.316,-5.057,.444,1.173,.11,steel);
  b(-3.278,.369,-4.985,.403,1.068,.038,enamel);
  b(-3.152,.869,-4.958,.038,.18,.029,ink);
  dial(-3.361,1.234,-4.956,.144,marine);
  dial(-3.361,1.234,-4.941,.117,paper);
  b(-3.361,1.221,-4.929,.009,.056,.015,flame);
  for(let j=0;j<2;j++){
    const x=-3.439+j*.272;
    K.cyl(x,1.486,-5.049,.061,1.129,bronze,brass);
    for(const y of [1.62,2.31])K.cyl(x,y,-5.049,.085,.077,steel);
    b(x,1.941,-5.007,.091,.116,.107,steel);
    dial(x,2,-4.942,.151,j?flame:cyan);
    dial(x,2,-4.933,.041,steel,metal);
  }
  b(-3.278,2.569,-5.052,.495,.115,.144,steel);
  // Twin tall coin exchangers and inset collection trays. Proportions based
  // on https://www.laundrymart.com.sg/eshop/machine/15-coin-changer.html .
  const cobalt=[.036,.109,.462];
  for(let i=0;i<2;i++){
    const z=-3.559+i*.561,x=-9.069;
    b(x-.293,0,z,.586,1.864,.548,ink);
    b(x+.012,.094,z,.034,1.719,.496,i?cobalt:marine,china);
    for(const s of [-1,1])b(x+.029,.081,z+s*.244,.025,1.741,.016,mist);
    b(x+.027,1.453,z,.016,.143,.304,ink);
    b(x+.038,1.478,z,.014,.088,.258,shade(mint,.48),china);
    for(let j=0;j<4;j++)b(x+.047,1.505,z-.081+.054*j,.009,.018,.031,ink);
    // Notes are presented sideways to the feeder. Each denomination
    // has a different paper colour, darker end band and watermark.
    for(let j=0;j<3;j++){
      const Z=z-.132+.132*j;
      b(x+.032,1.303,Z,.018,.065,.127,[[.48,.326,.65],[.247,.573,.367],[.81,.23,.129]][j],linen);
      b(x+.044,1.307,Z-.029,.007,.053,.014,paper,linen);
      b(x+.044,1.318,Z+.028,.007,.033,.033,ink,linen);
    }
    b(x+.055,1.028,z,.109,.206,.258,ink,china);
    b(x+.121,1.132,z,.038,.044,.226,mist);
    b(x+.115,1.082,z,.029,.014,.208,i?mint:flame,china);
    b(x+.102,1.007,z,.108,.038,.215,steel);
    b(x+.041,.277,z,.028,.211,.362,ink);
    for(const s of [-1,1])b(x+.079,.236,z+s*.188,.101,.272,.025,mist);
    b(x+.092,.228,z,.174,.051,.369,steel);
    b(x+.163,.253,z,.028,.052,.368,enamel);
    for(let j=0;j<4;j++)K.cyl(x+.114,.279+j*.002,z-.115+j*.027,.023,.003,bronze,brass);
    o('disc',x+.037,1.705,z,.049,.049,.031,mist,metal,48,PI*.5);
    for(let j=0;j<5;j++)o('disc',x+.04,.673+.037*(j%2),z-.134+j*.067,.081,.081,.015,lemon,china,48,PI*.5);
  }
  f.mark('Change machines',-8.954,-2.998,1.12);
  // Personal effects across the top of a running washer. Slotted polypropylene
  // basket with open grips and a pair of thick hand towels sticking out.
  const x=-7.978,y=.143+1.247+.003,z=-4.816;
  b(x,y,z,.498,.028,.317,cyan,china);
  for(const s of [-1,1]){
    for(let j=0;j<13;j++)b(x-.244+j*.04067,y+.022,z+s*.158,.014,.162,.016,cyan,china);
    for(let j=0;j<7;j++)b(x+s*.245,y+.023,z-.12+j*.04,.016,.158,.016,cyan,china);
    b(x,y+.176,z+s*.158,.508,.056,.017,cyan,china);
    for(const a of [-1,1])b(x+s*.245,y+.179,z+.113*a,.018,.049,.087,cyan,china);
    b(x+s*.246,y+.228,z,.029,.024,.319,cyan,china);
    b(x,y+.226,z+s*.162,.515,.029,.026,cyan,china);
  }
  for(let j=0;j<3;j++)o('inPillow',x+.012*(j-1),y+.026+j*.092,z-.004*j,.43,.121,.29,[paper,marine,[.628,.257,.106]][j],linen,48,(j-1)*.096);
  o('inPillow',x-.039,y+.301,z,.297,.089,.245,enamel,linen,48,-.103);
  // Softener jugs with label, pouring neck and hollow handle.
  for(let i=0;i<2;i++){
    const X=i?-4.139:-4.368,Y=.143+1.446+.003,Z=i?-4.653:-4.702,
      c=i?porcelain:[.027,.237,.382];
    o('inSeat',X,Y,Z,.164,.278,.11,c,china);
    o('inSeat',X,Y+.24,Z,.128,.062,.097,c,china);
    K.cyl(X-.021,Y+.287,Z,.054,.044,c,china);
    K.cyl(X-.021,Y+.319,Z,.068,.052,i?cyan:lemon,china);
    b(X,Y+.069,Z+.054,.119,.145,.011,i?marine:enamel,linen);
    dial(X,Y+.148,Z+.061,.076,i?lemon:flame);
    for(const h of [.129,.239])b(X+.096,Y+h,Z,.048,.021,.037,c,china);
    b(X+.113,Y+.143,Z,.02,.104,.037,c,china);
  }
  // Folding bench. Tapered ribs and towel stay clear of the aisle.
  const X=-5.31,Y=.924,Z=-.11;
  function hamper(name,c,m=china){o(name,X,Y,Z,.663,.319,.445,c,m)}
  o('inSeat',X,Y,Z,.534,.032,.352,marine,china);
  hamper('riverHoops',marine);
  hamper('riverRibs',cyan);
  for(let j=0;j<4;j++){
    o('inPillow',X+.021*sin(j*2),Y+.022+j*.076,Z-.024*j,.454,.113,.257,
      [paper,[.251,.114,.139],mist,porcelain][j],linen,48,.201*sin(j*3.8));
  }
  o('inPillow',X+.133,Y+.295,Z+.038,.206,.116,.181,[.47,.268,.09],linen,48,.48);
  hamper('riverTerry',[.684,.137,.056],linen);
  hamper('riverHem',paper,linen);
  f.mark('Folding basket',X,Z,Y+.326);
  letters('WASH');letters('DRY');
  b(-6.438,2.318,-5.609,5.427,.421,.159,marine,metal,105);
  o('valeWASH',-6.431,2.378,-5.531,1.263,.279,.027,porcelain,metal,105);
  for(const a of [-1,1]){
    b(-6.431+a*1.749,2.504,-5.521,1.86,.045,.024,cyan,china,105);
    b(-6.431+a*1.749,2.451,-5.522,1.86,.009,.021,porcelain,china,105);
  }
  // The plenum also carries the zone name on the end cap.
  b(-3.248,2.263,-4.843,.657,.392,.759,marine,metal,105);
  o('valeDRY',-3.248,2.358,-4.466,.587,.199,.027,porcelain,metal,105);
  f.mark('Washer 06',-4.255,-4.286,1.443);
  f.mark('Dryers 09 and 10',-1.628,-4.284,1.125);
  Object.assign(f.special??={},{drums:[-3.8,-2.448,1.49,0,6,73]});
}
