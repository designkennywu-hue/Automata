// Singapore precedents. CHANG Architects' Cornwall Gardens House collects
// storm water at garden decks and grows passion fruit over a planter bridge.
// https://www.archdaily.com/939235/cornwall-gardens-house-chang-architects
// The scale of the planter and fins is closer to TDC & Associates' balcony.
// https://www.tatlerasia.com/homes/decor/balcony-ideas-singapore-design-inspiration-holiday-at-home
// Here the existing visor becomes the inner bay of a shaded service loggia.
// The irrigation fittings, trays and maintenance drone are scenic objects.
import {wood,metal,brass,china,linen,tile,ink,bronze,green,stone,
  walnut,paper,honey,steel,shade,lamp} from './room-kit.js';
import {fernTray} from './fern-tray.js';
import {lay,MESH} from '../meshes.js';
const {PI,sin,cos}=Math;
const cane=[.659,.39,.149],milk=[.759,.716,.586],coral=[.632,.145,.061],
 ocean=[.052,.216,.216],night=[.035,.098,.136],aloe=[.227,.372,.182],
 lime=[.171,.331,.049],fern=[.041,.172,.046],citron=[.69,.408,.051],
 rubber=[.02,.033,.027],glass=[.18,.488,.447],signal=[.25,.841,.657];

// Broad, three-lobed leaves, in opposite fans to keep the split midrib
// visible from both sides of the shade. Shared by the outdoor climbers.
function passion(){
  if(MESH.inPassion)return;
  const faces=[];
  const add=(a,b,c)=>{
    const u=b.map((t,i)=>t-a[i]),v=c.map((t,i)=>t-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const d=Math.hypot(...n);
    faces.push({P:[a,b,c,c],N:Array(4).fill(n.map(t=>t/d))},{P:[c,b,a,a],N:Array(4).fill(n.map(t=>-t/d))});
  };
  for(const q of [-1,1]){
    const mid=[0,.626,.13];
    const side=[[0,1,0],[q*.245,.965,-.07],[q*.437,.812,.067],
      [q*.499,.402,.076],[q*.18,.512,.211],[q*.184,.36,.282],[0,0,.379]];
    for(let i=1;i<side.length;i++)add(mid,side[i-1],side[i]);
  }
  lay('inPassion',faces);
}
// Four broad palm-shaped blades. A gentle pitch across the span catches
// the hanging lamp and the daylight at different angles.
function palmFan(){
  if(MESH.inPalmFan)return;
  const faces=[];
  const strip=[[.055,.062,0],[.256,.195,.048],[.411,.213,.109],[.471,.131,.137],[.473,.006,.172]];
  for(let j=0;j<4;j++){
    const a=PI*j*.5;
    const p=(i,q,level)=>{
      const [r,w,t]=strip[i],x=t+q*w/2;
      return [r*sin(a)+x*cos(a),.424+q*w*1.33+level*.164,r*cos(a)-x*sin(a)];
    };
    const up=[-.28*cos(a),.96,.28*sin(a)];
    for(let i=1;i<strip.length;i++){
      for(const q of [-1,1]){
        const N=Array(4).fill(up.map(t=>t*q));
        faces.push({P:[p(i-1,-q,q),p(i,-q,q),p(i,q,q),p(i-1,q,q)],N});
        faces.push({P:[p(i-1,q,1),p(i,q,1),p(i,q,-1),p(i-1,q,-1)],N:Array(4).fill([q*cos(a),0,-q*sin(a)])});
      }
    }
  }
  lay('inPalmFan',faces);
}
function components(f,S,K){
  const F=S.flip;
  const emit=(id,x,y,z,w,h,d,c,m=wood,a=0,k,range)=>K.emit(id,x*F,y,z,w,h,d,c,m,a*F,k,range);
  const b=(...v)=>emit('box',...v);
  const cyl=(x,y,z,w,h,c,m=metal)=>emit('cyl',x,y,z,w,h,w,c,m);
  const lit=(x,y,z,w,h,d,c=lamp,p=1.8)=>b(x,y,z,w,h,d,c,7,0,p,97);
  const mark=(role,x,z,y)=>f.mark(role,x*F,z,y);
  return {emit,b,cyl,lit,mark,roll:K.roll};
}
function loggia({emit,b,cyl,lit,mark,roll}){
  // Cantilever a bronze edge trough from the two existing window brackets.
  // The channel carries water back to the tank at the outer corner. The
  // open middle bay retains the seated view toward the railway garden.
  b(2.796,2.409,4.731,2.753,.144,.19,ocean,metal);
  b(2.796,2.535,4.732,2.769,.016,.152,rubber,metal);
  b(2.796,2.531,4.834,2.766,.051,.035,bronze,brass);
  for(const x of [1.533,2.614,4.061]){
    b(x,2.366,4.413,.057,.072,.759,green,metal);
    b(x,2.378,4.737,.101,.043,.219,bronze,brass);
  }
  for(let j=0;j<12;j++)b(1.545+j*.222,2.438,4.606,.111,.101,.343,honey,wood,-.311);
  lit(2.686,2.388,4.723,2.217,.025,.041,[.889,.808,.506],1.053);
  b(3.932,-.128,4.492,.488,.825,.439,ocean,metal);
  b(3.932,.685,4.493,.509,.057,.441,green,metal);
  for(const x of [3.732,4.132])b(x,.012,4.724,.032,.637,.051,bronze,brass);
  for(let j=0;j<6;j++)b(3.94,.059+j*.094,4.722,.329,.038,.041,night,metal);
  b(3.801,.09,4.758,.049,.50,.027,steel,metal);
  lit(3.801,.118,4.776,.019,.308,.014,signal,1.113);
  cyl(4.045,.739,4.602,.081,1.73,steel);
  b(4.045,2.381,4.666,.089,.083,.136,steel,metal);
  for(const h of [.759,1.483,2.335])cyl(4.045,h,4.602,.097,.052,bronze,brass);
  cyl(3.787,.739,4.521,.137,.051,ink);
  b(3.932,.761,4.298,.043,.062,.554,steel,metal);
  cyl(3.932,.558,4.039,.041,.244,steel);
  mark('rainwater filter',3.794,4.541,.791);
  // A low-return timber ledge for clipping the vines without standing in
  // the soil. Retain the original centre ramp and the delivery hatch.
  for(const x of [1.807,3.375]){
    b(x,-.132,4.579,.085,.464,.269,green,metal);
    b(x,.292,4.493,.122,.053,.437,steel,metal);
  }
  for(let j=0;j<4;j++)b(2.604,.345,4.429+j*.087,1.877,.059,.076,
    shade(honey,.83+.045*j),wood);
  mark('garden seat',2.617,4.604,.406);
  // Irregular drapes from two vines, trained on a wire rather than floating.
  for(const t of [-1,1]){
    const x=t<0?1.804:3.932;
    for(const q of [-1,1]){
      const u=x+.127*q;
      b(u,.405,4.193,.029,2.029,.03,green,metal);
      b(u,2.349,4.456,.023,.044,.569,bronze,brass);
    }
    for(let j=0;j<7;j++)b(x,.619+j*.274,4.212,.344,.019,.032,bronze,brass);
    for(let j=0;j<19;j++){
      const h=.617+.096*j,u=x+.141*sin(4.432*j),z=4.218;
      const r=.166+roll()*.107,a=t*(.172+.749*(j%2));
      emit('inPassion',u,h-r,z,r,r,r,shade(j%3?fern:lime,.682+roll()*.75),15,a,roll(),118);
    }
  }
  for(let j=0;j<13;j++){
    const x=1.58+j*.198,n=j<3?5-j:j>8?j-6:1+j%2;
    b(x,2.423-n*.118,4.843,.011,n*.118,.011,fern,wood);
    for(let i=0;i<n;i++){
      const d=.137+.078*roll(),u=x+.048*(i%2?1:-1),y=2.431-i*.115;
      emit('inPassion',u,y-d,4.85,d*1.121,d,d,shade(j%3?fern:lime,.689+.813*roll()),15,i%2?-.63:.63,roll(),102);
      if(i===1&&j%2===0){
        cyl(x,y-.171,4.869,.007,.177,fern,wood);
        emit('inFruit',x,y-.228,4.869,.081,.107,.081,j%4===0?citron:coral,linen);
      }
    }
  }
  // Shared rain hood over parcel collection. Keep the approach open below.
  b(-2.091,2.473,4.052,1.458,.087,.879,ocean,metal);
  b(-2.091,2.426,4.477,1.469,.09,.053,bronze,brass);
  for(const x of [-2.752,-1.43])b(x,2.388,4.031,.052,.082,.795,green,metal);
  lit(-2.161,2.434,4.084,.578,.039,.04,signal,1.083);
}
function maintenance({emit,b,cyl,mark,lit}){
  // Utility niche on the short return opposite the operator. Ends before
  // the bookcase and leaves the full turning space at the bedroom pocket.
  const X=3.059;
  b(X,.01,-.353,1.331,.126,.437,rubber,metal);
  b(X,.112,-.342,1.482,.737,.492,walnut);
  b(X,.847,-.336,1.548,.059,.527,milk,stone);
  for(let j=0;j<3;j++){
    const u=X+(j-1)*.481;
    b(u,.144,-.088,.45,.667,.037,j===0?ocean:honey);
    if(j!==0)for(let i=0;i<7;i++)b(u-.179+.058*i,.198,-.061,.041,.53,.032,
      shade(cane,.689+.069*(i%2)),wood);
    b(u,.736,-.044,.157,.037,.048,bronze,brass);
  }
  // Moisture probes, a small top-up tank and a removable brush cartridge.
  b(X,.919,-.552,1.493,1.254,.084,shade(aloe,.707),tile|128);
  for(const x of [2.369,3.743])b(x,.911,-.453,.067,1.622,.267,walnut);
  for(const y of [1.271,1.794])b(X,y,-.483,1.327,.061,.07,steel,metal);
  for(let j=0;j<5;j++){
    const u=2.458+j*.119;
    cyl(u,1.236,-.408,.047,.188,[night,coral,citron,ocean,ink][j]);
    cyl(u,1.391,-.408,.014,.242,bronze,brass);
    b(u,1.298,-.432,.083,.044,.077,ink,metal);
  }
  for(let j=0;j<3;j++){
    const x=3.237+.172*j;
    b(x,1.339,-.469,.144,.511,.069,night,metal);
    b(x,1.448,-.402,.121,.33,.088,j===2?coral:glass,metal);
    b(x,1.473,-.357,.097,.179,.011,night,metal);
    lit(x,1.696,-.354,.053,.017,.017,j===2?lamp:signal);
  }
  b(3.441,.907,-.309,.421,.182,.349,ink,metal);
  for(let i=0;i<4;i++){
    const x=3.29+.099*i;
    cyl(x,1.081,-.325,.081,.047,steel);
    cyl(x,1.119,-.325,.067,.135,i%2?glass:aloe,china);
    emit('inBlade',x,1.234,-.325,.091,.188,.108,i%2?lime:fern,8207,2.4*i);
  }
  b(2.706,.908,-.317,.562,.028,.423,night,metal);
  b(2.706,.946,-.315,.226,.056,.143,ocean,metal);
  for(const s of [-1,1])for(const r of [-1,1]){
    const x=2.706+.161*s,z=-.315+.103*r;
    b(2.706+.101*s,.966,-.315+.057*r,.166,.025,.029,steel,metal,-.546*s*r);
    emit('inHoop',x,.961,z,.163,.036,.163,ink,metal);
    cyl(x,.964,z,.031,.038,bronze,brass);
    b(x,.984,z,.131,.008,.019,steel,metal,s+r*.778);
  }
  lit(2.706,.982,-.239,.084,.014,.016,signal);
  mark('pollination drone service',2.705,-.284,.99);
  mark('plant probes',3.423,-.303,1.064);
  b(X,1.982,-.42,1.501,.062,.333,honey);
  lit(X,1.951,-.334,1.286,.032,.042,milk,2.112);
  for(let j=0;j<4;j++){
    const x=2.542+.34*j;
    b(x,2.044,-.42,.322,.319,.315,j===2?ocean:shade(cane,.69+.042*j),linen);
    b(x,2.361,-.42,.33,.049,.323,j===2?night:walnut);
    b(x,2.149,-.251,.159,.064,.027,j===2?bronze:paper,linen);
    b(x,2.18,-.233,.093,.019,.014,ink,metal);
  }
}
// A low open trolley lives under the existing book ledges. The clear edge
// facing the chair lets the operator set a clipping down or change filters.
function nursery({b,cyl,lit,mark},K,F){
  const X=3.684,Z=1.051;
  for(const x of [X-.154,X+.149])for(const z of [Z-.522,Z+.522]){
    cyl(x,.004,z,.084,.064,rubber);
    cyl(x,.067,z,.039,.721,bronze,brass);
  }
  b(X,.143,Z,.423,.067,1.221,walnut);
  b(X,.774,Z,.448,.067,1.263,honey);
  for(let i=0;i<3;i++){
    const z=Z+(i-1)*.39;
    b(X,.21,z,.386,.35,.356,i===1?ocean:milk,linen);
    b(X,.559,z,.391,.042,.359,i===1?green:walnut);
    b(X-.195,.394,z,.031,.039,.111,bronze,brass);
  }
  // The same returnable carrier fits the nursery and the transfer window.
  // Turn its long dimension down the 448 mm worktop.
  fernTray(K,X*F,.842,Z-.202,-PI/2*F);
  const v=Z+.364;
  cyl(X,.841,v,.206,.229,glass,china);
  cyl(X,1.066,v,.119,.043,walnut,wood);
  b(X-.128,.958,v,.154,.031,.043,bronze,brass);
  cyl(X-.192,.967,v,.039,.184,bronze,brass);
  cyl(X-.192,1.148,v,.066,.029,cane,brass);
  lit(X+.089,1.253,Z,.047,.029,1.136,signal,1.039);
  mark('propagation tray',X-.096,Z-.231,.957);
}
function sleeping({b,emit,cyl,lit,mark}){
  // The bedroom is 2.63 m deep. Store linen above the shallow bedside
  // return instead of placing a full-depth wardrobe across the foot.
  const x=-2.426,z=-.985;
  for(const q of [-1,1]){
    b(x+q*1.181,.014,z,.077,2.816,.379,walnut);
    b(x+q*1.179,.025,z-.193,.046,2.787,.024,honey);
  }
  for(const y of [.038,.541,1.777,2.282,2.797])
    b(x,y,z,2.303,.049,.392,honey);
  // Low sliding fronts store shoes and folded bedding below mattress line.
  for(let i=0;i<3;i++){
    const u=x+(i-1)*.761;
    b(u,.095,z-.14,.746,.43,.061,i===1?ocean:shade(aloe,.794));
    b(u+.244,.351,z-.183,.119,.029,.032,bronze,brass);
    b(u,2.334,z-.131,.732,.445,.049,honey);
    for(let j=-4;j<=4;j++)b(u+.076*j,2.373,z-.167,.044,.353,.046,shade(cane,.78+.061*(j%2)),wood,.306);
    b(u,2.456,z-.199,.15,.037,.031,bronze,brass);
  }
  // Fabric rolls, divided baskets and exposed, staggered folded linen.
  for(let j=0;j<2;j++){
    const u=x-.864+j*.501;
    b(u,1.826,z,.459,.307,.334,j?night:aloe,linen);
    b(u,2.13,z,.467,.039,.349,j?ocean:walnut);
    b(u,1.964,z-.181,.164,.043,.029,cane,brass);
  }
  for(let j=0;j<4;j++)
    emit('inSeat',x+.237,1.824+j*.083,z,.581,.086,.346,[milk,ocean,aloe,cane][j],linen,.029*cos(j));
  for(let j=0;j<3;j++)
    emit('inStool',x+.681+j*.168,1.831,z,.166,.297-j*.026,.167,j===1?milk:coral,linen);
  // Hand-painted fan leaf relief above a low tea and reading shelf.
  b(x+.317,.69,-.819,1.506,.975,.061,walnut);
  b(x+.317,.724,-.858,1.439,.904,.026,milk,linen);
  for(let j=0;j<11;j++){
    const a=(j-5)*.197,u=x+.317-.591*sin(a),h=.168+.311*cos(j*.689);
    b(u,.849,-.881,.018,Math.max(.109,h),.019,bronze,brass);
    emit('inPassion',u,.844+Math.max(.109,h)-.053,-.913,.191,.271,.109,
      [lime,ocean,honey,coral][j%4],linen,PI);
  }
  for(let i=0;i<3;i++)b(x-.896,.586+i*.049,z,.309,.051,.308,[coral,ocean,cane][i],linen,.087*i);
  emit('inCup',x+.963,.594,z,.105,.112,.102,ocean,china);
  cyl(x+.963,.683,z,.088,.009,walnut,wood);
  b(x-.797,1.385,-.917,.051,.048,.258,bronze,brass);
  cyl(x-.797,1.226,-1.046,.027,.194,bronze,brass);
  emit('inShade',x-.797,1.106,-1.052,.266,.177,.252,coral,metal);
  emit('inStool',x-.797,1.069,-1.052,.127,.112,.126,lamp,7,0,2.278);
  lit(x+.234,1.744,-1.09,1.718,.027,.041,lamp,1.487);
  // Low-speed fan over the sleeping platform. The 1.24 m swept diameter
  // stays between the overhead cabinet and the slatted headboard shelf.
  const v=-2.089;
  cyl(x,3.029,v,.19,.227,night);
  cyl(x,2.528,v,.039,.514,bronze,brass);
  cyl(x,2.417,v,.263,.162,ocean);
  emit('inPalmFan',x,2.452,v,1.24,.116,1.24,honey,wood,.362);
  cyl(x,2.403,v,.219,.022,cane,brass);
  cyl(x,2.391,v,.141,.015,night);
  emit('inPillow',-3.056,.467,-2.412,.392,.236,.472,ocean,linen,-.147);
  emit('inPillow',-3.103,.478,-1.825,.372,.246,.389,coral,linen,.233);
  mark('linen cabinet',x+.222,-1.157,1.957);
}
function climber({b,emit,cyl,roll}){
  // Grow a second stage above two of the existing potted seedlings.
  // Posts in the original kitchen become supports for the slender stems.
  b(-1.731,2.568,-.388,2.062,.048,.052,bronze,brass);
  for(const i of [1,4]){
    const u=-2.622+.447*i,h=i===1?.797:.924;
    cyl(u,h,-.158,.021,2.543-h,green,wood);
    b(u,2.524,-.274,.023,.031,.272,bronze,brass);
    for(let j=0;j<11;j++){
      const y=1.072+j*.142,a=j*2.39,d=.144+.131*roll();
      emit('inPassion',u+.083*sin(a),y,-.164+.057*cos(a),d,d*1.259,d,
        shade(j%4?green:lime,.818+.476*roll()),15,a);
      if(j===4||j===8)emit('inFruit',u+.024,y-.08,-.106,.092,.124,.092,i===4?coral:citron,linen);
    }
  }
}
export function canopyHome(world,f,S,K){
  passion();palmFan();
  const p=components(f,S,K),F=S.flip;
  loggia(p);maintenance(p);nursery(p,K,F);sleeping(p);climber(p);
  f.desk=[2.602*F,1.785,1.287,180+15*F,3,72];
  f.special={...f.special,plugtray:[2.869*F,.545,1.439,-111*F,31,59],
    loggia:[1.214*F,7.814,1.654,-22*F,-5,64],
    rainbench:[1.556*F,1.081,1.506,-44*F,9,75],
    sleepgallery:[.295*F,-2.148,1.416,109*F,1,76]};
}
