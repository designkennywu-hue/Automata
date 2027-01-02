// Yue is a fictional Dadaocheng pastry counter. References for the paired
// display tables, pink presentation boxes, mould relief and jam cross-section:
// https://www.travel.taipei/en/pictorial/article/64884
// https://www.travel.taipei/image/505280/?r=1741247830816
// https://pinpingplay.tw/lee-cake/
// https://www.walkerland.com.tw/article/view/314959
// https://www.mirrormedia.mg/story/20170919food001
// https://smiletaiwan.cw.com.tw/article/2741
// https://ouchigohan.jp/2407/
import {MESH,lay} from '../meshes.js';
import {box,quad,skin,tube} from './under-base.js';
import {wood,china,metal,brass,linen,stone,glow,ink,paper,walnut,steel,bronze,mist,honey,porcelain,shade} from './room-kit.js';

const plum=[.162,.019,.037],ox=[.084,.022,.014],coral=[.823,.262,.221],
  cream=[.92,.757,.495],pink=[.921,.508,.428],seal=[.666,.044,.014],
  gold=[.821,.476,.145],pale=[.64,.362,.168],dark=[.169,.061,.019],
  pastry=[.868,.477,.143],toast=[.618,.236,.042],jam=[.316,.078,.004],
  tea=[.323,.401,.145],sage=[.217,.395,.307],jade=[.042,.159,.114];
const {PI,sin,cos}=Math,TAU=2*PI,E=PI/2,W=-E;
function prototypes(){
  if(MESH.yuMould)return;
  let F=[];
  const finish=s=>{lay('yu'+s,F);F=[];};
  const ring=(r,y,n=12)=>Array.from({length:n},(_,i)=>[r*sin(i*TAU/n),y,r*cos(i*TAU/n)]);
  const turn=(id,P,n=12)=>{
    skin(F,P.map(([r,y])=>ring(r,y,n)),P.map(([r,y])=>[0,y,0]));
    finish(id);
  };
  const face=(x,y,X,Y,z)=>quad(F,[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],[0,0,1]);
  // Mould relief and cake use the same flower. The front face goes from
  // a square perimeter through a bevel to a deep, scalloped recess.
  for(let i=0;i<24;i++){
    const pt=(j,r,z,d=0)=>{
      const a=j*TAU/24,x=sin(a),y=cos(a);
      const s=r===.1?r/Math.max(Math.abs(x),Math.abs(y)):r-d*(j%2);
      return [s*x,s*y,z];
    };
    const loop=[[.1,-.058],[.1,.014],[.094,.02],[.078,.02,.007],[.069,-.017,.007]];
    for(let j=1;j<loop.length;j++){
      const u=loop[j-1],v=loop[j],a=(i+.5)*TAU/24;
      quad(F,[pt(i,...u),pt(i+1,...u),pt(i+1,...v),pt(i,...v)],
        [sin(a)*(j===4?-1:1),cos(a)*(j===4?-1:1),j===1?0:1]);
    }
    const o=[0,0,-.017];
    quad(F,[pt(i,.069,-.017,.007),pt(i+1,.069,-.017,.007),o,o],[0,0,1]);
  }
  finish('Mould');
  // Eight-petal plum seal and inset crescent, repeated in a smaller size
  // on the paper sleeves. Local units are metres, centre on the print plane.
  for(let i=0;i<8;i++){
    const a=i*TAU/8,p=(u,v)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a),0];
    quad(F,[p(0,.031),p(.012,.046),p(0,.053),p(-.012,.046)],[0,0,1]);
  }
  for(let i=0;i<12;i++){
    const p=(j,r,x)=>[x+sin(j*PI/12)*r,cos(j*PI/12)*.024,0];
    quad(F,[p(i,-.023,.008),p(i+1,-.023,.008),p(i+1,-.009,.008),p(i,-.009,.008)],[0,0,1]);
  }
  face(.009,.002,.016,.009,0);
  finish('Seal');
  for(const [s,j] of [['Square',0],['Half',1]]){
    const shape=[[-.031,-.024],[-.026,-.03],[.025,-.03],[.031,-.024],[.031,.025],[.025,.03],[-.026,.03],[-.031,.024]];
    if(j)shape.splice(0,2,[-.015,-.03]);
    if(j)shape.splice(-2,2,[-.015,.03]);
    const bands=[[0,.91],[.0035,1],[.028,1],[.031,.93]];
    const section=([y,k])=>shape.map(([x,z])=>[j&&x<0?x:x*k,y,z*k]);
    skin(F,bands.map(section),bands.map(([y])=>[0,y,0]));
    finish(s);
    const pts=section(bands.at(-1)),centre=[0,.0318,0];
    pts.forEach((p,i)=>quad(F,[p,pts[(i+1)%pts.length],centre,centre],[0,1,0]));
    finish(s+'Top');
  }
  // A cut pineapple cake exposes an imperfect, fibrous centre framed by
  // the crust. Pressed sample halves face the customer unlike the whole cakes.
  const filling=[[-23,11],[-21,7],[-12,6],[-7,7],[0,5],[12,6],[20,8],[23,14],[21,21],[13,23],[3,22],[-9,24],[-20,22]];
  const cut=([u,v])=>[-.0155,v*.001,u*.001];
  const heart=[-.0162,.014,0];
  filling.forEach((p,i)=>quad(F,[cut(p),cut(filling[(i+1)%filling.length]),heart,heart],[-1,0,0]));
  finish('Filling');
  for(let i=0;i<10;i++){
    const u=-.017+.008*(i%5),v=.01+.007*(i>4?1:0)+.0017*sin(i*9);
    quad(F,[[-.01635,v,u],[-.01635,v+.002,u-.001],[-.01635,v+.003,u+.005],[-.01635,v+.001,u+.006]],[-1,0,0]);
  }
  finish('Pulp');
  // Press twelve flutes into the moulded cakes and leave a raised flower.
  const p=(i,r,y)=>[(r-(i%2)*.0035)*sin(i*TAU/24),y,(r-(i%2)*.0035)*cos(i*TAU/24)];
  for(let i=0;i<24;i++){
    const top=[0,.028,0];
    quad(F,[p(i,.039,0),p(i,.038,.025),p(i+1,.038,.025),p(i+1,.039,0)],p(i,.039,0));
    quad(F,[p(i,.038,.025),p(i,.034,.028),p(i+1,.034,.028),p(i+1,.038,.025)],[0,1,0]);
    quad(F,[p(i,.034,.028),p(i+1,.034,.028),top,top],[0,1,0]);
  }
  finish('Flower');
  for(let i=0;i<8;i++){
    const a=i*TAU/8,P=(u,v,h)=>[u*cos(a)+v*sin(a),h,v*cos(a)-u*sin(a)];
    for(const s of [-1,1]){
      quad(F,[P(0,.008,.0284),P(.008*s,.021,.0285),P(0,.031,.0286),P(0,.022,.032)],[0,1,0]);
    }
  }
  finish('Petals');
  // Give the rolled rim an upward-facing inner wall, so the visible dish
  // still carries the cakes when the camera rises above counter height.
  turn('Dish',[[.093,0],[.107,.003],[.139,.018],[.134,.021]],18);
  const dishA=ring(.134,.021,18),dishB=ring(.096,.01,18),o=[0,.009,0];
  for(let i=0;i<18;i++){
    const j=(i+1)%18;
    quad(F,[dishA[i],dishA[j],dishB[j],dishB[i]],[0,1,0]);
    quad(F,[dishB[i],dishB[j],o,o],[0,1,0]);
  }
  finish('DishFace');
  turn('Rim',[[.14,.017],[.14,.02],[.134,.022]],18);
  // Spring tongs with flattened, folded jaws.
  for(const q of [-1,1]){
    const t=[[0,.01],[.012,.031],[.013,.092],[.022,.128],[.027,.165],[.023,.185]];
    for(let j=1;j<t.length;j++){
      const [x,z]=t[j-1],[X,Z]=t[j],r=j>3?.01:.005;
      const P=[[q*x,.011-r,z],[q*x,.011+r,z],[q*X,.011+r,Z],[q*X,.011-r,Z]];
      quad(F,P,[1,0,0]);quad(F,P,[-1,0,0]);
    }
    for(let i=0;i<4;i++)box(F,q*.021-.003,.003+.004*i,.181,q*.021+.003,.005+.004*i,.188);
  }
  finish('Tongs');
  // Tied gift boxes carry a pair of silk loops and two loose ends.
  for(const q of [-1,1]){
    const t=[[0,0,0],[q*.044,.019,-.018],[q*.069,.011,-.004],[q*.054,.005,.007],[0,.003,0],[q*.047,.004,.043],[q*.058,.002,.07]];
    for(let j=1;j<t.length;j++){
      const [x,y,z]=t[j-1],[X,Y,Z]=t[j],pts=[[x,y,z-.007],[X,Y,Z-.007],[X,Y,Z+.007],[x,y,z+.007]];
      quad(F,pts,[0,1,0]);quad(F,pts,[0,-1,0]);
    }
  }
  finish('Bow');
  // The flowering sprig sits in an opaque ceramic jar. Thin split leaves
  // are faceted on both sides so they hold up from the back of the table.
  const leaves=[],flowers=[];
  for(let i=0;i<5;i++){
    const a=i*TAU/5,t=.135+.035*(i%3),h=.34+.097*cos(i*4.39);
    const pos=(w,k,s=0)=>[w*cos(a)+s*sin(a),k,w*sin(a)-s*cos(a)];
    tube(F,[pos(0,0),pos(t*.21,h*.47),pos(t*.6,h*.757),pos(t,h)],.0047,5);
    for(let j=0;j<5;j++){
      const u=.023*j+.036,y=h*(.502+j*.103),v=j%2?.037:-.037;
      const tip=pos(u+.07,y+.032,v*1.73),base=pos(u,y),crease=pos(u+.042,y+.028,v);
      for(const side of [-1,1]){
        const P=[base,crease,tip,pos(u+.041+side*.023,y+.014,v-side*.018)];
        quad(leaves,P,[0,1,0]);quad(leaves,P,[0,-1,0]);
      }
    }
    for(let j=0;j<6;j++){
      const petal=(w,k,s)=>pos(t+w,h+k,s),b=j*TAU/6;
      const pp=(l,r)=>petal(.013*l,sin(b)*l+cos(b)*r,cos(b)*l-sin(b)*r);
      const P=[pp(.001,0),pp(.017,-.009),pp(.024,0),pp(.017,.009)];
      quad(flowers,P,[cos(a),0,sin(a)]);quad(flowers,P,[-cos(a),0,-sin(a)]);
    }
  }
  finish('Branch');F=leaves;finish('Blade');F=flowers;finish('Blossom');

  // Gift bag handle, covered tea caddy and bentwood chair back.
  const cord=Array.from({length:13},(_,i)=>[.066*cos(PI*i/12),.104*sin(PI*i/12),0]);
  tube(F,cord,.004,6);
  finish('Cord');
  turn('Jar',[[.069,0],[.076,.018],[.076,.179],[.065,.211],[.052,.218],[.003,.221]],10);
  turn('Pot',[[.077,0],[.12,.079],[.111,.155],[.07,.212],[.069,.229],[.058,.235]],12);
  const back=Array.from({length:17},(_,i)=>[.224*sin((i-8)*.166),.002,-.213*cos((i-8)*.166)]);
  tube(F,back,.023,7);
  finish('Back');
}
export function yueCounter(K,f){
  prototypes();
  const emit=(s,x,y,z,w,h,d,c,m=wood,a=0,r=58,t=.465)=>K.emit(s,x,y,z,w,h,d,c,m,a,t,r);
  const b=(...args)=>emit('box',...args);
  const p=(s,x,y,z,c,m=linen,k=1,a=0,r=28)=>emit('yu'+s,x,y,z,k,k,k,c,m,a,r);
  const cyl=(x,y,z,w,h,c,m=brass)=>emit('cyl',x,y,z,w,h,w,c,m,0,28);
  const badge=(x,y,z,k=1,a=W,c=gold)=>p('Seal',x,y,z,c,brass,k,a,38);
  const gift=(x,y,z,k,c,front=W,ribbon=false)=>{
    const w=.262*k,d=.311*k,h=.084*k;
    b(x,y,z,w,h,d,c,linen);
    b(x,y+.057*k,z,w+.008*k,.029*k,d+.008*k,shade(c,.818),linen);
    if(front===W){
      b(x-w/2-.003,y+.011*k,z,.006*k,.058*k,.172*k,paper,linen,0,38);
      badge(x-w/2-.007,y+.04*k,z,k*.46,W,seal);
      for(const q of [-1,1])b(x-w/2-.0075,y+.036*k,z+q*k*.061,.002,.006*k,.027*k,plum,linen,0,28);
    }else{
      b(x,y+.011*k,z+d/2+.003,.172*k,.058*k,.006*k,paper,linen,0,38);
      badge(x,y+.04*k,z+d/2+.007,k*.46,0,seal);
    }
    if(!ribbon)return;
    const silk=c===plum?gold:seal;
    for(const q of [-1,1]){
      b(x+.061*k,y+.0008,z+q*(d*.5+.006*k),.0122*k,.0863*k,.005*k,silk,linen);
      b(x+q*(w*.5+.006*k),y+.0008,z-.102*k,.005*k,.0862*k,.0112*k,silk,linen);
    }
    b(x+.061*k,y+.086*k+.0005,z,.013*k,.0025,d+.014*k,silk,linen);
    b(x,y+.086*k,z-.102*k,w+.013*k,.002,.012*k,silk,linen);
    p('Bow',x+.061*k,y+.086*k+.003,z-.102*k,silk,linen,.873*k);
  };
  const bag=(x,y,z,k,c)=>{
    b(x,y,z,.165*k,.251*k,.248*k,c,linen);
    b(x,y+.251*k,z,.148*k,.001,.231*k,ox);
    for(const q of [-1,1]){
      p('Cord',x+.072*k*q,y+.25*k,z,dark,linen,k,E);
      b(x+.083*k*q,y+.031*k,z,.004*k,.17*k,.158*k,c===pink?plum:coral,linen,0,36);
      badge(x+.087*k*q,y+.116*k,z,k,q*E,cream);
    }
  };
  const cake=(x,y,z,a,k=1,half=false)=>{
    const shape=half?'Half':'Square';
    p(shape,x,y,z,half?cream:pastry,linen,k,a);
    p(shape+'Top',x,y,z,toast,linen,k,a);
    if(half){
      p('Filling',x,y,z,jam,linen,k,a);
      p('Pulp',x,y,z,toast,linen,k,a);
    }
  };
  const flower=(x,y,z,i,k=1)=>{
    const c=[pastry,tea,pink,cream,coral][i];
    p('Flower',x,y,z,c,linen,k,i*.27);
    p('Petals',x,y,z,shade(c,.725),linen,k,i*.27);
    b(x,y+k*.0283,z,k*.009,k*.002,k*.009,i===2?gold:seal,linen,.74,28);
  };
  const card=(x,y,z,a=W)=>{
    const s=sin(a),c=cos(a);
    b(x,y,z,.103,.011,.042,dark,wood,a,36);
    b(x,y+.011,z,.091,.062,.005,paper,linen,a,36);
    badge(x+.005*s,y+.041,z+.005*c,.435,a,seal);
    for(const q of [-1,1])b(x+.031*q*c+.004*s,y+.019,z-.031*q*s+.004*c,.003,.043,.002,gold,brass,a,28);
  };

  // A low island uses two levels like the display tables in the shop
  // photographs. The trussed lower board holds stock, bags and short boxes.
  const C=.075,V=-2.162,top=.846;
  for(const q of [-1,1])for(const s of [-1,1]){
    const x=C+.407*q,z=V+.702*s;
    b(x,0,z,.072,.797,.072,walnut);
    b(x,.015,z,.076,.084,.076,bronze,brass);
  }
  for(const q of [-1,1]){
    b(C+q*.407,.711,V,.046,.091,1.337,walnut);
    b(C,.711,V+.702*q,.788,.091,.049,walnut);
    b(C,.124,V+.702*q,.783,.059,.051,walnut);
  }
  for(let j=0;j<6;j++)b(C+(j-2.5)*.132,.183,V,.118,.034,1.428,honey);
  b(C,.795,V,.981,.051,1.596,pale);
  b(C-.491,.809,V,.005,.009,1.543,bronze,brass);
  b(C,.81,V+.798,.904,.006,.005,bronze,brass);
  for(let i=0;i<3;i++){
    bag(-.112,.217,V+.381*(i-1),1.21,i===1?pink:plum);
    bag(.145,.217,V+.386*(i-1),1.24,i===0?pink:coral);
  }

  // Serving crockery and samples. The knife cut and both golden halves
  // face the public aisle. The tong tips stay on the wooden board.
  b(-.137,top,-1.803,.496,.023,.492,walnut);
  b(-.137,top+.023,-1.803,.468,.004,.468,paper,linen);
  const px=-.173,pz=-1.828,py=top+.027;
  p('Dish',px,py,pz,sage,china,1.15);
  p('DishFace',px,py,pz,porcelain,china,1.15);
  p('Rim',px,py,pz,gold,brass,1.15);
  const level=py+.012;
  cake(px-.042,level,pz+.031,.32,1.164,true);
  cake(px-.03,level,pz-.058,-.151,1.158,true);
  cake(px+.047,level,pz-.014,.148,1.124);
  cake(px+.024,level,pz+.065,-.171,.958);
  for(let i=0;i<9;i++)
    b(px-.063-.018*sin(i*2.72),level+.0001,pz+.089*cos(i*1.63),.005,.003,.004,i%2?toast:pastry,linen,.357*i,22);
  p('Tongs',.031,py,-1.968,steel,metal,1.188,.022);
  card(-.339,py,-1.621);
  // Narrow red-lacquered server with pressed plum, mung and sesame cakes.
  b(-.158,top,-2.257,.427,.028,.333,plum);
  b(-.158,top+.028,-2.257,.407,.003,.313,cream,linen);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)
    flower(-.309+.101*i,top+.031,-2.155-.103*j,(i===3?j+1:j),1.142);
  for(const q of [-1,1])b(-.158,top+.027,-2.257+q*.161,.421,.013,.009,gold,brass);
  // One presentation case is open, with a partitioned tray and embossed lid.
  const hz=-2.699;
  b(-.152,top,hz,.417,.033,.409,seal,linen);
  for(const q of [-1,1]){
    b(-.152+.205*q,top+.032,hz,.009,.034,.41,plum,linen);
    b(-.152,top+.032,hz+.2*q,.4,.034,.01,plum,linen);
  }
  for(let i=0;i<4;i++){
    const z=hz-.15+i*.1;
    cake(-.305,top+.033,z,.012*i,1.046);
    flower(-.202,top+.033,z,i%2?2:1,.942);
    b(-.059,top+.033,z,.155,.041,.081,coral,linen);
    b(-.059,top+.074,z,.039,.003,.082,cream,linen);
    if(i<3)b(-.152,top+.033,z+.05,.392,.037,.005,gold,brass);
  }
  b(.057,top+.033,hz,.024,.348,.403,plum,linen);
  b(.043,top+.057,hz,.007,.296,.354,gold,brass);
  b(.037,top+.068,hz,.006,.274,.334,seal,linen);
  badge(.029,top+.212,hz,2.001,W,cream);
  // Stepped table, box ribbons and one leafed-out display vase.
  b(.341,top,-2.184,.365,.117,1.334,walnut);
  b(.341,top+.117,-2.184,.395,.027,1.369,honey);
  for(let i=0;i<3;i++){
    const z=-2.651+i*.35;
    for(let j=0;j<[2,3,1][i];j++)
      gift(.345,top+.144+j*.086,z,1,[coral,plum,pink][(j+i)%3],W,j===[1,2,0][i]);
  }
  p('Pot',.336,top+.144,-1.663,sage,china);
  f.mark('pineapple samples',px,pz,.895);
  f.mark('pressed cakes',-.177,-2.257,.895);

  f.mark('carved cake moulds',-2.682,-3.144,1.628);

  function stem(x,y,z,k){
    p('Branch',x,y,z,walnut,wood,k);
    p('Blade',x,y,z,jade,linen,k);
    p('Blossom',x,y,z,coral,linen,k);
  }
  stem(.336,top+.144+.178,-1.663,.822);

  // A glazed-shop-length run of moulds, arranged by size. Each timber
  // pressing tool fits into its own two-point rest beneath the handle.
  b(-2.78,.006,-3.288,.141,2.605,4.439,walnut,wood,0,102);
  b(-2.679,0,-3.288,.287,.607,4.341,ox);
  b(-2.654,.607,-3.288,.369,.048,4.422,honey);
  b(-2.668,2.474,-3.288,.361,.107,4.45,walnut);
  for(let i=0;i<3;i++){
    const z=-1.859-1.437*i;
    b(-2.677,.709,z,.071,1.728,1.371,bronze,brass);
    b(-2.634,.746,z,.031,1.657,1.297,shade(pale,1.132),linen);
    b(-2.579,2.456,z,.091,.029,1.299,[1,.648,.301],glow,0,58,1.36);
    b(-2.51,.089,z,.064,.442,1.343,plum);
    b(-2.476,.114,z,.014,.396,1.282,walnut);
    b(-2.465,.39,z,.017,.035,.156,gold,brass);
    for(const q of [-1,1]){
      b(-2.628,.767,z+q*.634,.046,1.648,.027,honey);
      b(-2.619,1.57+q*.801,z,.043,.038,1.263,honey);
    }
    for(let j=0;j<4;j++)for(let l=0;l<2;l++){
      const k=.734+.129*((i+2*j+3*l)%4),v=z+.296*(j-1.5),y=.978+l*.754+sin(i*7+2*j)*.041;
      const x=-2.613+.058*k;
      // Flat straight moulds interspersed with the shorter radial presses.
      if((i+j+l)%3===0){
        b(x,y-.099,v,.089,.342,.213,walnut);
        for(let n=0;n<2;n++){
          b(x+.046,y-.065+n*.144,v,.018,.125,.154,ox);
          badge(x+.057,y+n*.144,v,.909,E,honey);
        }
        b(x,y+.243,v,.067,.198,.068,honey);
      }else{
        p('Mould',x,y,v,j===1?honey:walnut,wood,k,E,58);
        p('Seal',x-.015*k,y,v,shade(ox,.6),wood,1.039*k,E,36);
        b(x-.02,y+.088*k,v,.07*k,.225,.075*k,j===1?honey:walnut);
        b(x-.02,y+.28*k,v,.073*k,.057,.083*k,bronze,brass);
      }
      for(const q of [-1,1])
        b(-2.567,y-((i+j+l)%3===0?.113:.1*k+.014),v+.054*q,.107,.014,.017,gold,brass,0,36);
    }
  }

  // Rear sales desk. Clerks approach the kitchen hatch from the one-metre
  // service aisle. Dark plum fronts with brass keys face the display.
  const desk=.943,D=-4.237;
  b(desk,0,D,2.541,.096,.538,ox,wood,0,102);
  b(desk,.096,D,2.709,.804,.602,walnut,wood,0,102);
  b(desk,.897,D,2.758,.028,.635,plum);
  b(desk,.925,D,2.796,.061,.678,[.591,.432,.288],stone,0,102);
  b(desk,.931,-3.895,2.76,.013,.008,gold,brass);
  for(let i=0;i<4;i++){
    const x=desk+(i-1.5)*.659;
    b(x,.155,-3.923,.616,.665,.046,plum);
    b(x,.194,-3.89,.536,.584,.021,honey);
    b(x,.209,-3.874,.505,.551,.018,walnut);
    for(let j=0;j<9;j++)
      b(x+.053*(j-4),.236,-3.858,.015,.495,.018,j%2?dark:ox);
    b(x,.423,-3.841,.134,.126,.018,plum);
    badge(x,.487,-3.828,.915,0);
    b(x,.398,-4.542,.626,.465,.021,pale);
    b(x,.195,-4.542,.626,.187,.021,pale);
    for(const h of [.308,.747])b(x,h,-4.562,.186,.026,.025,bronze,brass);
  }

  // Till with opposed screens. The small rear screen and keyboard face the
  // clerk and the detachable card reader stands on the customer side.
  const X=.824,H=.986;
  b(X,H,D,.441,.082,.357,ox);
  b(X,.998,D-.18,.402,.053,.017,steel,metal);
  b(X,1.068,D,.438,.012,.351,ink,metal);
  b(X,1.08,D-.04,.368,.015,.127,mist,metal);
  for(let i=0;i<10;i++)for(let j=0;j<3;j++)
    b(X+.034*(i-4.5),1.095,D-.085+j*.043,.029,.011,.038,i===9?coral:ink,metal,0,28);
  b(X,1.08,D+.091,.064,.171,.041,steel,metal);
  b(X,1.176,D+.097,.412,.242,.046,ox);
  b(X,1.188,D+.07,.388,.218,.012,jade,metal);
  b(X,1.2,D+.124,.349,.173,.017,plum,metal);
  badge(X,1.286,D+.138,1.328,0);
  for(const q of [-1,1]){
    b(X+.114*q,1.285,D+.136,.064,.007,.01,gold,brass);
    b(X+.114*q,1.264,D+.136,.037,.004,.01,coral,brass);
  }
  b(X+.404,H,D+.144,.151,.049,.224,ink,metal);
  b(X+.404,1.035,D+.081,.129,.006,.077,sage,metal);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    b(X+.404+.035*(i-1),1.035,D+.153+j*.027,.029,.008,.018,i===2&&j===2?seal:mist,metal,0,28);
  b(X-.351,H,D,.185,.137,.224,ink,metal);
  b(X-.351,1.123,D,.166,.003,.015,steel,metal);
  b(X-.351,1.126,D,.091,.077,.002,paper,linen);
  for(let j=0;j<4;j++)b(X-.351,1.146+j*.011,D+.002,.064-j*.006,.002,.003,dark,linen,0,28);
  f.mark('pastry register',X,D+.096,1.208);

  // End packing area with sprung paper seals, a bound order ledger,
  // spare cord spool and folded gift bags at the collection end.
  const L=1.802;
  b(L,H,D,.531,.025,.365,plum,linen);
  for(const q of [-1,1]){
    b(L+.126*q,1.011,D,.243,.031,.345,paper,linen);
    b(L+.14*q,1.042,D,.003,.0015,.309,coral,linen);
    for(let j=0;j<10;j++)
      b(L+.126*q,1.042,D-.136+j*.03,.21,.001,.003,sage,linen,0,28);
    for(let j=0;j<(q>0?8:4);j++)
      b(L+.097*q,1.042,D-.123+j*.03,.116+.033*sin(j*2.411),.002,.006,ink,linen,0,28);
  }
  b(L,1.043,D,.015,.006,.335,seal,linen);
  b(L+.185,1.045,D,.011,.011,.168,plum,wood,.319,28);
  cyl(2.168,H,D-.097,.121,.021,walnut,wood);
  cyl(2.168,1.007,D-.097,.102,.122,coral,linen);
  cyl(2.168,1.129,D-.097,.116,.016,honey,wood);
  cyl(2.168,1.145,D-.097,.023,.017,gold);
  bag(-.284,H,D-.109,1.061,pink);
  bag(-.057,H,D-.096,1.17,plum);
  gift(-.11,H,D+.183,.822,plum,0,true);
  gift(.198,H,D+.143,.908,coral,0,true);

  // Right wall. Closed stock below the stepped boxed sets, tea tins on the
  // second shelf and trade ledgers nearest the pass to the bake room.
  const shelfX=2.564,shelfZ=-3.352;
  b(2.82,.006,shelfZ,.114,2.534,4.146,walnut,wood,0,102);
  b(2.663,0,shelfZ,.375,.116,4.112,ox);
  b(2.642,.116,shelfZ,.412,.665,4.106,walnut);
  b(2.613,.781,shelfZ,.477,.048,4.153,honey);
  for(let i=0;i<4;i++){
    const z=-1.808-i*1.031;
    b(2.753,.829,z,.021,1.697,.946,pale);
    for(const q of [-1,1]){
      const v=z+.228*q;
      b(2.412,.167,v,.051,.543,.428,ox);
      b(2.376,.19,v,.033,.496,.394,plum);
      b(2.349,.517,v-q*.141,.028,.089,.021,bronze,brass);
    }
    for(const h of [1.368,1.925,2.481]){
      b(2.617,h,z,.458,.041,.979,walnut);
      b(2.386,h+.01,z,.008,.009,.97,gold,brass);
      b(2.502,h-.015,z,.062,.016,.858,[1,.595,.244],glow,0,58,1.332);
    }
    if(i===3){
      for(let j=0;j<8;j++){
        const v=z-.362+j*.099,h=.312+.042*cos(j*3.62);
        b(2.578,.829,v,.307,h,.084,[plum,jade,honey,coral][j%4],linen);
        b(2.422,.91,v,.009,.111,.052,paper,linen);
        for(const a of [0,.041])b(2.421,.847+a,v,.011,.007,.078,gold,brass);
      }
      for(let j=0;j<3;j++){
        gift(shelfX,1.409+j*.09856,z+.198,1.146,j===2?coral:pink,W,j===2);
        gift(shelfX,1.409+j*.09856,z-.198,1.146,j===1?pink:plum,W,j===2);
      }
    }else{
      const count=[3,1,2][i];
      for(let j=0;j<count;j++)gift(shelfX,.829+.0903*j,z+.211,1.05,[coral,pink,plum][(i+j)%3],W,j===count-1);
      for(let j=0;j<=3-count;j++)gift(shelfX,.829+.0903*j,z-.179,1.05,[pink,coral,plum][(i+j)%3],W,j===3-count);
      for(let j=0;j<3;j++){
        const v=z+.277*(j-1),k=j===1?1.426:1.2;
        p('Jar',shelfX,1.409,v,[jade,plum,coral][(j+i)%3],china,k,W,58);
        cyl(shelfX,1.409+.213*k,v,.142*k,.026,gold);
        badge(shelfX-.076*k,1.409+.105*k,v,.97*k,W,cream);
      }
    }
    for(let j=0;j<2;j++){
      const v=z+.221*(j===1?1:-1);
      b(2.563,1.966,v,.207,.316,.351,(j+i)%2?coral:plum,linen);
      b(2.455,2.015,v,.014,.211,.243,pink,linen);
      b(2.446,2.036,v,.01,.174,.219,(j+i)%2?seal:plum,linen);
      badge(2.438,2.124,v,1.348,W,gold);
      b(2.456,2.227,v,.019,.013,.348,cream,linen);
    }
  }
  for(let i=0;i<5;i++)b(2.625,.829,-1.2915-i*1.031,.434,1.706,.052,walnut);

  // Tea by the street window. Compact bentwood chair and marble table,
  // leaving the path to the right-hand ledger shelves open.
  const tx=1.714,tz=-1.788;
  cyl(tx,0,tz,.435,.046,ox,metal);
  cyl(tx,.046,tz,.144,.074,bronze);
  cyl(tx,.12,tz,.086,.559,ox,metal);
  cyl(tx,.679,tz,.341,.044,walnut,wood);
  b(tx,.723,tz,.678,.04,.643,walnut);
  b(tx,.763,tz,.667,.016,.631,[.742,.653,.486],stone);
  const seatX=1.087;
  for(const q of [-1,1])for(const t of [-1,1]){
    b(seatX+q*.147,0,tz+t*.157,.038,.442,.038,walnut);
    b(seatX+q*.147,.013,tz+t*.157,.042,.055,.044,bronze,brass);
  }
  cyl(seatX,.425,tz,.464,.048,walnut,wood);
  cyl(seatX,.473,tz,.429,.051,jade,linen);
  for(let i=-3;i<=3;i++){
    const a=i*.332;
    cyl(seatX-.216*cos(a),.473,tz-.217*sin(a),.023,.411,walnut,wood);
  }
  p('Back',seatX,.87,tz,honey,wood,1,E,58);
  p('Dish',tx+.047,.779,tz+.08,sage,china,.789);
  p('DishFace',tx+.047,.779,tz+.08,porcelain,china,.789);
  flower(tx+.047,.787,tz+.08,0,1.186);
  cyl(tx-.16,.779,tz-.038,.159,.012,porcelain,china);
  cyl(tx-.16,.791,tz-.038,.089,.077,sage,china);
  cyl(tx-.16,.868,tz-.038,.078,.002,jam,china);
  b(tx-.098,.815,tz-.038,.045,.042,.012,sage,china);
  card(tx+.231,.779,tz-.205);
}
