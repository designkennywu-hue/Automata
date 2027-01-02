// Public desks mirror with the waiting room. Measurements are in local metres.
// Leave the central approach clear and the service side of the counter open.
import {lay,MESH} from '../meshes.js';
import {wood,metal,linen,brass,stone,china,ink,bronze,paper,porcelain,rust,
  steel,walnut,honey,mist,lamp,green,blue,shade} from './room-kit.js';

const navy=[.017,.066,.154], lagoon=[.021,.281,.284], amber=[.871,.158,.027],
  oak=[.49,.294,.139], sage=[.225,.395,.31], ochre=[.743,.377,.044];

// Folded seat and back in one pressing. Share its profile between the linked
// transit seats in City and the freestanding consultation chairs in Suburb.
function mould(){
  if(MESH.inCivicSeat)return;
  const faces=[];
  const line=[
    [.49,.055,.409],[.435,.126,.482],[.36,.138,.5],[-.101,.091,.5],
    [-.211,.125,.484],[-.268,.205,.466],[-.323,.56,.452],
    [-.423,.919,.447],[-.446,.996,.39],[-.49,.963,.376],
    [-.425,.594,.433],[-.323,.166,.462],[-.257,.053,.481],
    [-.113,.004,.493],[.398,.054,.477],[.467,.007,.413]
  ];
  const at=([z,y,w],sign)=>[sign*w,y,z];
  function face(a,b,c,d=c){
    const u=b.map((p,i)=>p-a[i]),v=c.map((p,i)=>p-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const r=Math.hypot(...n);
    faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/r))});
  }
  for(let i=0;i<line.length;i++){
    const a=line[i],b=line[(i+1)%line.length];
    face(at(a,-1),at(a,1),at(b,1),at(b,-1));
  }
  // Bridge the inside and outside of the L in pairs to avoid filling the crook.
  for(const q of [-1,1])for(let i=0;i<7;i++){
    const p=[i,i+1,14-i,15-i].map(k=>at(line[k],q));
    face(...(q<0?p:p.reverse()));
  }
  lay('inCivicSeat',faces);
}

function application({b},x,h,z,tint){
  b(x,h,z,.246,.013,.348,tint,linen);
  b(x,h+.013,z,.211,.004,.296,porcelain,linen);
  b(x,h+.017,z-.136,.092,.011,.028,steel,metal);
  for(let i=0;i<4;i++)b(x-.022,h+.017,z-.075+i*.042,i===0?.088:.138,.002,.004,ink,linen);
  b(x+.085,h+.017,z+.033,.01,.011,.144,ink,metal,.102);
}

function guides({b},x,y,z,c,n=3){
  // Printed folds in two staggered wire pockets.
  const w=n*.136;
  b(x,y,z,w+.022,.411,.039,c,metal);
  for(let j=0;j<2;j++){
    const v=z+.043+j*.069,h=y+.188-j*.151;
    b(x,h-.018,v,w+.022,.019,.088,c,metal);
    b(x,h+.066,v+.038,w+.022,.024,.016,c,metal);
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)/2)*.136;
      b(u,h,v,.121,.208,.043,[rust,paper,sage,blue][(i+j)%4],linen);
      b(u,h+.139,v+.024,.088,.032,.005,i+j===1?ink:porcelain,linen);
    }
  }
}

function notices({b},x,y,z,cols,back,top){
  const width=cols*.322+.103;
  b(x,y,z,width,.967,.044,ink,metal);
  b(x,y+.029,z+.024,width-.059,.907,.018,back,linen);
  b(x,y+.813,z+.035,width-.059,.125,.017,top,linen);
  for(let i=0;i<cols;i++)for(let j=0;j<2;j++){
    const u=x+(i-(cols-1)/2)*.322;
    const h=y+.083+.361*j+.012*((i+2*j)%3);
    const colour=[mist,paper,porcelain][(i+j)%3];
    b(u,h,z+.038,.234,.304,.006,colour,linen);
    b(u,h+.261,z+.044,.204,.022,.005,j?blue:rust,linen);
    if((i+j)%3===0)b(u,h+.064,z+.044,.159,.142,.005,sage,linen);
    else for(let r=0;r<3;r++)b(u-.017,h+.098+r*.047,z+.044,.15-.012*r,.009,.005,steel,linen);
    b(u,h+.292,z+.046,.022,.022,.011,j?amber:lagoon,metal);
  }
}

function cityWaiting(K,x,v){
  const {b,emit,print}=K;
  mould();
  // Four seats take one steel beam. Outside seats project well past the feet.
  b(x,.286,.148,2.327,.091,.094,steel,metal);
  for(const q of [-1,1]){
    b(x+q*.725,.036,.148,.076,.269,.102,ink,metal);
    b(x+q*.725,.006,.148,.082,.043,.543,ink,metal);
  }
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*.578;
    b(u,.374,.128,.248,.029,.226,ink,metal);
    emit('inCivicSeat',u,.389,.128,.524,.473,.555,j===3?ochre:amber,china);
  }
  print(x-.403,1.142,v+.149,1.559,1.082,navy,0,0);
  notices(K,x+.816,1.188,v+.136,2,lagoon,navy);
  // Rubber drip tray and three folded umbrellas by the wet street entrance.
  const u=x+1.128;
  b(u,.008,2.534,.427,.056,.671,ink,metal);
  for(const q of [-1,1])b(u,.058,2.534+q*.294,.326,.46,.031,steel,metal);
  for(const r of [-1,0,1]){
    b(u+r*.154,.465,2.534,.021,.054,.626,steel,metal);
    const z=2.534+r*.186,a=u+(r===0?.069:-.081),h=.759-.077*r;
    K.cyl(a,.062,z,.092,h-.128,[navy,rust,green][r+1],linen);
    b(a,h-.078,z,.023,.148,.021,ink,metal);
    b(a,h+.055,z+.033,.023,.024,.085,ink,metal);
    b(a,h+.008,z+.068,.023,.054,.019,ink,metal);
  }
}

function townWaiting(K,x,v){
  const {b,print}=K;
  // Joined ash bench, sprung battens, recessed ends and a local walking map.
  for(const q of [-1,1]){
    b(x+q*.875,0,.248,.105,.423,.503,walnut);
    b(x+q*.875,.405,.057,.085,.506,.069,walnut);
    b(x+q*1.041,.45,.265,.057,.196,.055,walnut);
    b(x+q*1.041,.642,.257,.092,.046,.47,oak);
  }
  b(x,.182,.246,1.817,.081,.061,walnut);
  for(let j=0;j<5;j++)b(x,.414,.247+(j-2)*.106,2.206,.05,.096,oak);
  for(let j=0;j<4;j++)b(x,.555+j*.091,.098,2.206,.08,.041,oak);
  print(x-.399,1.178,v+.123,1.512,1.06,green,0,2);
  notices(K,x+.828,1.235,v+.125,2,honey,green);
  b(x+.623,.464,.269,.246,.018,.313,green,linen,.12);
  b(x+.623,.482,.269,.181,.004,.16,paper,linen,.12);
  K.plant(x+.957,0,2.447,.893,green);
}

function suburbWaiting(K,x,v){
  const {b,emit}=K;
  mould();
  // Angled chairs face the coffee table, out of the path to the low desk.
  for(const q of [-1,1]){
    const u=x+.781*q, a=-.34*q;
    emit('inCivicSeat',u,.391,.389,.61,.559,.624,q<0?sage:lagoon,linen,a);
    for(const i of [-1,1])for(const j of [-1,1]){
      b(u+.206*(i*Math.cos(a)+j*Math.sin(a)),0,.389+.206*(j*Math.cos(a)-i*Math.sin(a)),.057,.449,.057,oak,wood,a);
    }
  }
  K.cyl(x,.018,.58,.315,.374,oak,wood);
  K.cyl(x,.392,.58,.592,.044,porcelain,stone);
  b(x,.436,.58,.215,.021,.295,lagoon,linen,.21);
  b(x,.457,.58,.191,.022,.266,rust,linen,-.15);
  b(x,.479,.544,.13,.003,.08,paper,linen,-.15);
  notices(K,x,1.177,v+.142,5,shade(blue,.68),lagoon);
  K.plant(x-.898,0,2.514,1.182,porcelain);
}

// A visitor can sit or stand at the rear writing bay. Set a raised lamp and a
// pen at each form. The side returns stop short of the open central corridor.
function writingBay(K,x,F,town,city){
  const {b,lit}=K, y=city?.961:.738, edge=x+.807*F;
  const top=town?oak:porcelain;
  b(x,y-.057,-2.89,2.336,.057,.771,top,town?wood:stone);
  for(const q of [-1,1])b(x+q*1.09,0,-2.937,.081,y-.057,.611,town?walnut:mist,town?wood:stone);
  b(x,.148,-3.172,2.112,.123,.049,steel,metal);
  if(city){
    b(x,y,-3.174,2.179,.521,.061,navy,metal);
    guides(K,edge,y+.052,-3.128,steel,2);
    guides(K,edge-.452*F,y+.052,-3.128,steel,3);
    b(x-.674*F,y,-3.071,.024,.51,.226,steel,metal);
    application(K,x-.252*F,y,-2.746,lagoon);
    application(K,x-.896*F,y,-2.746,navy);
  }else if(town){
    b(x,y,-3.162,2.233,.216,.054,walnut);
    K.books(x-.54,y,-3.009,5);
    application(K,edge-.102*F,y,-2.741,green);
    b(x+.294,y,-2.897,.51,.041,.349,green,linen,.145);
    b(x+.294,y+.041,-2.897,.465,.014,.311,paper,linen,.145);
    K.stool(edge-.1*F,-2.063,.466,.421);
  }else{
    K.screen(x-.316*F,y,-2.958,.567);
    application(K,edge-.183*F,y,-2.778,navy);
    guides(K,edge,y,-3.228,lagoon,3);
  }
  for(const q of [-1,1])b(x+q*1.022,y,-3.128,.035,.705,.043,town?bronze:steel,town?brass:metal);
  b(x,y+.695,-3.039,2.121,.06,.27,town?walnut:ink,town?wood:metal);
  lit(x,y+.679,-2.979,2.009,.019,.067,town?lamp:porcelain,2.29);
}

function takeNumber({b,lit},u,x,H){
  // Ticket dispenser and a fixed pair of seven-segment numerals. These are
  // scenic wayfinding only. They do not simulate, store or call a live queue.
  b(u,1.045,.693,.205,.238,.237,navy,metal);
  b(u,1.195,.817,.126,.019,.017,ink,metal);
  b(u,1.198,.863,.08,.004,.105,porcelain,linen);
  b(u,1.284,.691,.107,.02,.106,amber,china);
  for(const q of [-1,1])b(x+q*1.049,2.537,.743,.03,H-2.537,.03,steel,metal);
  b(x,2.194,.743,2.486,.395,.339,navy,metal);
  b(x,2.173,.745,2.49,.027,.341,lagoon,metal);
  lit(x,2.159,.734,2.242,.014,.128,porcelain,2.78);
  b(u,2.213,.919,.441,.352,.032,ink,metal);
  for(const [offset,horizontal,vertical] of [[-.083,[0,1,2],[-1,1]],[.083,[2],[1,1]]]){
    for(const h of horizontal)lit(u+offset,2.258+h*.12,.936,.103,.018,.006,amber,2.97);
    for(let i=0;i<2;i++)lit(u+offset+.06*vertical[i],2.278+i*.12,.936,.018,.097,.006,amber,2.97);
  }
  b(x-.708,2.298,.918,.012,.185,.011,porcelain,metal);
}

function intake(f,S,K){
  const {b,emit,lit,plaque}=K,{flip:F,biome,H}=S;
  const city=biome==='city',town=biome==='town';
  const low=1.687*F, high=2.934*F, desk=2.416*F;
  const finish=city?navy:town?walnut:lagoon;
  const top=town?oak:porcelain;
  const counter=city?1.045:town?.997:.955;
  // Raise the outer half, with a small reveal over a continuous visitor shelf.
  // The inner section has 0.71 m under the top and over 0.90 m between legs.
  emit(city||town?'box':'inSeat',low,.712,.706,1.018,.053,.75,top,town?wood:stone);
  if(city||town)b(F*1.233,0,.681,.063,.712,.606,finish,town?wood:metal);
  else K.cyl(F*1.249,0,.711,.099,.712,steel,metal);
  if(city||town)b(low,.099,.394,.903,.613,.059,finish,town?wood:metal);
  else b(low,.519,.446,.893,.191,.064,oak);
  b(high,0,.667,1.349,.103,.522,ink,metal);
  b(high,.103,.689,1.464,counter-.178,.619,finish,town?wood:metal);
  emit(city||town?'box':'inSeat',high,counter-.075,.692,1.517,.075,.744,top,town?wood:stone);
  if(city){
    for(let i=0;i<3;i++)b(high+(i-1)*.483,.165,1.004,.47,.704,.017,blue,metal);
    b(high,.883,1.016,1.469,.055,.025,lagoon,metal);
    takeNumber(K,3.465*F,desk,H);
    plaque(desk+.029,2.239,.94,1.183,S.id,porcelain);
    b(low,.003,1.531,.845,.004,.052,ochre,linen);
    b(high,.003,1.526,1.233,.004,.052,ochre,linen);
  }else if(town){
    for(let j=0;j<13;j++)b(high+(j-6)*.109,.131,1.018,.084,.763,.053,oak);
    b(high,.232,1.052,1.465,.058,.028,walnut);
    guides(K,3.407*F,counter,.45,walnut,3);
    b(desk,2.504,.619,2.477,.167,.678,walnut);
    for(let i=0;i<18;i++)b(desk+(i-8.5)*.136,2.527,.923,.087,H-2.527,.114,oak);
    for(const q of [-1,1])K.pendant(desk+q*.727,2.093,.532,2.509,0);
    plaque(desk,2.636,1.006,.966,S.id,paper);
  }else{
    for(let i=0;i<10;i++)b(high+(i-4.5)*.144,.14,1.007,.101,.721,.045,sage,wood);
    guides(K,3.423*F,counter,.448,lagoon,2);
    emit('inSeat',desk,2.413,.731,2.483,.125,1.014,oak,wood);
    for(const q of [-1,1])b(desk+q*.948,2.523,.731,.034,H-2.523,.034,steel,metal);
    lit(desk,2.399,.911,1.98,.016,.098,lamp,2.36);
    b(desk,2.092,.453,1.249,.33,.082,lagoon,metal);
    plaque(desk,2.11,.512,1.172,S.id,porcelain);
  }
  // A recessed terminal faces the attendant. Leave the foreground landing
  // and the low half of the counter free to exchange a form.
  const u=2.699*F;
  b(u,counter,.515,.239,.022,.204,ink,metal);
  b(u,counter+.021,.527,.047,.201,.042,steel,metal);
  b(u,counter+.132,.553,.476,.294,.048,ink,metal);
  b(u,counter+.192,.582,.18,.077,.014,steel,metal);
  b(u,counter+.151,.526,.441,.252,.011,blue,china);
  b(u,counter,.909,.462,.009,.208,city?lagoon:town?green:blue,linen);
  application(K,low,.765,.849,finish);
  f.mark('public intake',u,.909,counter+.009);
}

export function publicStation(f,S,K){
  const {flip:F,partition:v,biome}=S,x=-F*2.423;
  const city=biome==='city',town=biome==='town';
  intake(f,S,K);
  if(city)cityWaiting(K,x,v);
  else if(town)townWaiting(K,x,v);
  else suburbWaiting(K,x,v);
  writingBay(K,x,F,town,city);
  for(const q of [-1,1])K.lit(q*1.634,2.251,3.591,.148,.229,.104,[1,.066,.019],3.82);
  f.special={...f.special,
    intake:[.231*F,2.733,1.512,-47*F,3,68],
    waiting:[-.18*F,2.524,1.399,47*F,9,69]};
}
