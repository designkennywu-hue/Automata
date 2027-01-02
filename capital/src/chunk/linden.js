// Linden. Reading garden café fitted between the first pair of tower
// bases south of Civic Press. Dimensions in metres from the threshold bay.
// The Tuileries terraces inform the red fabric and the V&A Garden Café
// informs the public pickup side and short return. See linden.md.
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {readingCourt} from './linden-court.js';
import {terraceGarden} from './arcade-planting.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,wood,parquet,metal,stone,brass,linen,china,tile,bronze,walnut,
  porcelain,steel,paper,ink,green,honey,shade,lamp} from './room-kit.js';
import {vaultMesh} from './public-halls.js';
import {lindenKitchen,lindenBar} from './linden-service.js';
const {PI,cos,sin}=Math;
const fir=[.027,.093,.081], pale=[.673,.59,.443], clinker=[.359,.131,.07],
  claret=[.472,.048,.018],stripe=[.856,.554,.275],
  slate=[.133,.154,.146],felt=[.202,.303,.237],mortar=stone|192;
const front=3.58, rear=-8.92, half=5.72;
function shell(K){
  const {b,lit}=K;
  // A single slab, followed by three non-overlapping floor finishes.
  b(0,-.257,-2.67,11.68,.237,12.71,slate,stone);
  b(0,-.02,-6.685,11.437,.02,4.47,[.368,.373,.324],tile|192);
  for(const q of [-1,1]){
    b(q*3.462,-.02,-.401,4.514,.02,8.098,[.422,.293,.184],parquet|128);
    b(q*1.17,-.02,-.401,.07,.02,8.098,bronze,brass);
  }
  b(0,-.02,-.401,2.27,.02,8.098,pale,tile|128);
  b(0,0,rear,11.47,4.148,.23,pale,mortar);
  // The pass above the low return counter joins the two work areas.
  b(-3.31,0,-4.42,4.82,1.073,.18,fir,tile|128);
  b(-3.31,2.12,-4.42,4.82,2.034,.18,pale,mortar);
  b(-3.31,1.042,-4.415,4.93,.073,.472,honey,wood);
  for(const x of [-5.537,-3.367,-.989])b(x,1.113,-4.419,.098,1.02,.156,fir,metal);
  b(3.41,0,-4.42,4.62,4.154,.183,pale,mortar);
  b(.1,2.484,-4.42,2.024,1.68,.189,fir,metal);
  for(const x of [-.951,1.15])b(x,0,-4.42,.133,2.49,.232,fir,metal);
  b(.1,2.397,-4.42,2.16,.109,.258,bronze,brass);
  for(const q of [-1,1]){
    const u=q*half;
    // Open transoms behind the dining benches give the room a view along
    // the court. The rear masonry is interrupted on the receiving side.
    if(q>0){
      b(u,0,-8.156,.212,4.133,1.564,pale,mortar);
      b(u,0,-4.925,.212,4.133,.985,pale,mortar);
      b(u,2.549,-6.394,.212,1.586,1.959,fir,metal);
      b(u+.079,2.484,-6.393,.323,.082,2.133,bronze,brass);
      for(const v of [-7.362,-5.422])b(u+.03,0,v,.292,2.484,.105,fir,metal);
      b(u+.145,.024,-8.105,.076,2.396,1.354,green,metal);
      for(let n=0;n<12;n++)b(u+.197,1.506+n*.066,-8.104,.052,.035,1.238,steel,metal);
      lit(u+.122,2.923,-6.396,.131,.108,.868,lamp,1.81);
    }else b(u,0,-6.684,.224,4.143,4.496,pale,mortar);
    b(u,0,-.417,.192,1.116,8.046,clinker,mortar);
    b(u,1.101,-.419,.308,.089,8.041,honey,wood);
    b(u,3.571,-.417,.181,.551,8.053,fir,metal);
    b(u,2.994,-.417,.167,.06,8.054,bronze,metal);
    for(let j=0;j<=8;j++){
      const v=3.569-j*.998;
      b(u,1.181,v,.137,2.407,.056,fir,metal);
      if(j%2===0){
        b(u,0,v,.236,3.934,.18,fir,metal);
        b(u,.014,v,.351,.713,.287,slate,stone);
      }
    }
    // The wings bear on continuous piers. Open sliding front leaves park
    // against the fixed side lights rather than reducing the entry width.
    b(q*3.538,0,front,4.391,.632,.177,fir,metal);
    b(q*3.538,.602,front,4.417,.096,.279,bronze,brass);
    for(let j=0;j<=4;j++){
      const x=q*(1.332+j*1.071);
      b(x,.64,front,.075,2.885,.112,fir,metal);
      b(x,2.658,front,.107,.107,.159,bronze,brass);
    }
    b(q*3.528,2.694,front,4.42,.077,.127,fir,metal);
    for(const x of [q*1.286,q*5.644]){
      b(x,0,front,.192,3.69,.224,fir,metal);
      for(const y of [.125,.481,2.663,3.184])b(x,y,front,.251,.086,.287,bronze,brass);
    }
    b(q*1.441,1.057,3.741,.042,.558,.049,bronze,brass);
    for(const y of [1.104,1.578])b(q*1.441,y,3.671,.046,.048,.149,bronze,brass);
    b(q*4.073,3.814,-2.66,3.53,.361,12.955,slate,metal);
    b(q*4.084,3.792,-.388,3.35,.058,8.173,pale,stone);
    b(q*2.364,3.735,-.421,.231,.456,8.144,fir,metal);
    for(const z of [-4.325,-1.692,.942,3.57]){
      b(q*3.994,3.67,z,3.52,.161,.198,fir,metal);
      b(q*2.36,3.51,z,.287,.242,.348,bronze,brass);
    }
  }
  b(0,3.199,front,11.708,.654,.388,fir,metal);
  for(const y of [3.243,3.83])b(0,y,front,11.872,.081,.462,bronze,brass);
  b(0,2.712,front,2.554,.482,.189,green,metal);
  b(0,2.635,front,2.748,.092,.262,bronze,brass);
  K.plaque(0,2.946,3.699,1.793,14,[.967,.876,.659]);
  for(const x of [-1.658,1.658]){
    b(x,2.295,3.772,.086,.24,.418,fir,metal);
    lit(x,2.19,3.979,.236,.443,.225,[1,.696,.357],2.481);
    for(const y of [2.145,2.632])b(x,y,3.98,.324,.057,.304,bronze,brass);
  }
}
function roof(K){
  const {b,emit,cyl}=K;
  vaultMesh();
  // Opal panes in four exposures. Same ribs as the tall retail arcade.
  // The smaller pavilion has a lower rise and a ridge vent over the pass.
  const panes=[[.216,.311,.341],[.338,.455,.529],[.454,.556,.639],[.624,.71,.757]];
  for(let k=0;k<4;k++)emit('inBarrel'+k,0,4.093,-.395,4.794,1.55,8.437,panes[k],7,0,1.276+.134*k,368);
  for(let j=0;j<=9;j++){
    const z=3.775-j*.927;
    emit('inRib',0,3.969,z,4.844,1.601,j%3===0?.17:.066,fir,metal,0,.36,398);
    if(!(j%3))emit('inRib',0,4.059,z,4.892,1.682,.153,bronze,brass,0,.371,398);
    if(!(j%3)){
      b(0,3.89,z,4.863,.053,.046,steel,metal);
      b(0,3.943,z,.044,1.457,.049,fir,metal);
    }
  }
  for(let k=1;k<10;k++){
    const a=k*PI/10,x=2.371*cos(a),y=4.048+1.546*sin(a);
    b(x,y,-.389,.047,.085,8.548,fir,metal);
    for(const z of [3.739,-4.526])
      b(x,4.061,z,.061,y-4.021,.084,bronze,brass);
  }
  b(0,3.794,-6.805,4.74,.388,4.67,slate,metal);
  for(const q of [-1,1]){
    b(q*5.816,4.165,-2.642,.153,.114,12.923,bronze,metal);
    b(q*3.417,4.169,-7.138,1.151,.106,1.357,fir,metal);
    cyl(q*3.417,4.246,-7.138,.813,1.063,steel);
    cyl(q*3.417,5.245,-7.138,.946,.144,ink);
    cyl(q*3.417,5.383,-7.138,.986,.065,steel);
    for(let i=0;i<5;i++)cyl(q*3.417,4.593+.123*i,-7.138,.857,.042,bronze,metal);
    cyl(q*5.921,0,3.337,.09,4.182,steel);
    for(let i=0;i<4;i++)b(q*5.896,.366+1.22*i,3.337,.211,.055,.178,bronze,brass);
    emit('inAwning',q*3.542,2.517,4.832,4.319,.942,2.41,claret,linen,0,.44,262);
    b(q*3.542,2.735,6.06,4.373,.069,.072,bronze,brass);
    for(const t of [-1,1])b(q*3.542+2.07*t,2.695,4.85,.055,.043,2.449,fir,metal);
  }
}

// Straight slatted back with a low cane cushion. Orient each chair to its
// particular table, then move a few away from the edge after service.
function chair(K,x,z,angle,c){
  const {b,emit}=K;
  function rail(u,v,y,w,h,d,colour,m=wood){
    b(x+u*cos(angle)+v*sin(angle),y,z+v*cos(angle)-u*sin(angle),w,h,d,colour,m,angle);
  }
  for(const q of [-1,1]){
    rail(q*.197,.186,0,.041,.893,.042,walnut);
    rail(q*.193,-.171,0,.038,.431,.038,walnut);
  }
  rail(0,.187,.84,.443,.088,.053,honey);
  rail(0,.187,.638,.416,.049,.041,honey);
  for(let i=-2;i<=2;i++)rail(i*.068,.189,.678,.021,.167,.019,walnut);
  emit('inSeat',x,.385,z,.469,.079,.445,c,linen,angle);
}
function table(K,x,z,n,outdoors){
  const {b,cyl,emit,mug}=K;
  const c=outdoors?pale:porcelain;
  cyl(x,.003,z,.433,.049,fir);
  cyl(x,.049,z,.094,.661,bronze,brass);
  cyl(x,.669,z,.732,.038,walnut,wood);
  cyl(x,.705,z,.752,.034,c,stone);
  const coffee=n%3;
  mug(x+.084,.739,z-.113,coffee?fir:claret);
  if(coffee){
    emit('inDish',x-.122,.739,z+.118,.248,.032,.247,paper,china);
    emit('inBread',x-.125,.752,z+.114,.124,.078,.172,honey,linen,.234);
  }else{
    b(x-.109,.739,z+.11,.266,.017,.195,paper,linen,-.237);
    for(let i=0;i<4;i++)b(x-.091-.006*i,.756,z+.049+i*.029,.152,.005,.011,slate,linen,-.237);
  }
}
function dining(f,K){
  const {b,pendant,books,print}=K;
  for(let j=0;j<3;j++){
    const z=2.106-2.157*j;
    table(K,3.514,z,j,false);
    const angle=-PI/2+(j===2?.36:0);
    chair(K,j===2?2.654:2.823,z,angle,felt);
    chair(K,4.227,z,PI/2,claret);
    pendant(3.5,2.348,z,3.821,j===1?0:1);
    for(const q of [-1,1])b(5.504,.129,z+.648*q,.369,.634,.061,walnut,wood);
    b(5.496,.76,z,.397,.089,1.684,honey,wood);
    if(j===1)K.plant(5.51,.85,z,.62,bronze);
    else K.mug(5.506,.851,z,paper);
    f.mark('dining table '+(j+1),3.514,z,.738);
  }
  for(const z of [-2.66,.226,2.489])pendant(-2.077,2.318,z,3.866,2);
  b(3.436,1.175,-4.271,3.834,.063,.33,walnut,wood);
  books(1.811,1.239,-4.244,14);books(4.07,1.239,-4.254,10);
  print(3.375,2.353,-4.227,1.582,1.206,fir,0);
  for(const q of [-1,1]){
    K.plant(3.401+q*1.382,1.239,-4.18,.51,bronze);
    b(3.387+q*1.315,1.34,-4.302,.071,1.987,.068,bronze,brass);
  }
  K.plant(1.68,.003,2.711,.857,clinker);
}

// Ten seams meet a turned brass collar. Warp the full panel between
// neighbouring spars so the weighted edge sags between the tips. The two
// fabric faces share vertices with their hem. One pair of shared meshes.
function parasolMesh(){
  if(MESH.inSunshade)return;
  const cloth=[],edge=[],N=10,da=2*PI/N;
  for(let j=0;j<N;j++){
    const a=j*da;
    function panel(t,u){
      const x=sin(a)*(1-u)+sin(a+da)*u,z=cos(a)*(1-u)+cos(a+da)*u;
      return [.5*t*x,1-.772*t-.061*t*sin(PI*u),.5*t*z];
    }
    const down=(p,d)=>[p[0],p[1]-d,p[2]],n=[sin(a+.5*da),0,cos(a+.5*da)];
    for(let k=0;k<4;k++){
      const u=k/4,v=(k+1)/4;
      for(const [l,r] of [[.024,.37],[.37,.69],[.69,1]]){
        const P=[panel(l,u),panel(l,v),panel(r,v),panel(r,u)];
        for(const s of [-1,1])quad(cloth,P,[0,s,0]);
      }
      const a0=panel(1,u),b0=panel(1,v);
      for(const s of [-1,1]){
        const facing=n.map(c=>s*c);
        quad(cloth,[a0,b0,down(b0,.111),down(a0,.111)],facing);
        quad(edge,[down(a0,.111),down(b0,.111),down(b0,.157),down(a0,.157)],facing);
      }
    }
    tube(edge,[down(panel(.024,0),.023),down(panel(1,0),.023)],.009,5);
    tube(edge,[[0,.172,0],down(panel(.599,0),.032)],.008,5);
  }
  lay('inSunshade',cloth);lay('inShadeStay',edge);
}

// Align the existing newspaper route with this two-sided terrace. The
// centre remains a 2.4 m clear strip. No legs in the receiving passage.
function terrace(K){
  const {b,cyl,emit}=K;
  parasolMesh();
  const slab=(l,r,a,d,h,c,m=stone)=>b((l+r)/2,-.109,(a+d)/2,r-l,.109+h,d-a,c,m);
  slab(-5.838,5.838,3.648,8.711,0,[.446,.397,.321],mortar);
  for(const q of [-1,1])slab(q>0?5.84:-7.878,q>0?7.878:-5.84,-9.072,8.71,-.009,[.226,.245,.218],tile|192);
  slab(-13.639,8.073,8.711,9.124,-.008,slate);
  for(let i=0;i<18;i++){
    const u=-13.637+i*1.205;
    slab(u,u+1.201,9.124,11.94,-.009,shade(pale,.533+.124*(i%3)),stone);
  }
  slab(-13.64,8.079,11.94,12.263,-.011,slate);
  for(const sign of [-1,1]){
    for(let j=0;j<2;j++){
      const x=sign*(2.034+2.301*j),z=j===0?5.293:5.137;
      table(K,x,z,j+(sign<0?2:0),true);
      const a=.211*sign;
      chair(K,x-.021,z-.648,PI+a,claret);
      chair(K,x-.084*sign,z+.766,j?-.153*sign:0,felt);
    }
    const u=sign*3.735;
    b(u,.017,7.956,3.855,.518,.785,slate,stone);
    b(u,.515,7.956,3.917,.087,.862,pale,stone);
    b(u,.593,7.956,3.711,.019,.733,ink,stone);
    terraceGarden(K,u,.612,7.956);
    const x=sign*3.287,z=7.044;
    cyl(x,0,z,.412,.082,fir);
    cyl(x,.072,z,.062,2.662,bronze,brass);
    const angle=sign*.193;
    emit('inSunshade',x,2.107,z,2.524,.617,2.524,sign<0?claret:shade(claret,.738),linen,angle);
    emit('inShadeStay',x,2.107,z,2.524,.617,2.524,stripe,linen,angle);
    cyl(x,2.691,z,.131,.089,bronze,brass);
  }
}
export function lindenCafe(w,batches,start){
  const reading=w.interiors.find(q=>q.type==='reading');
  if(!reading||w.lindenCafe)return start;
  const [x,z]=reading.at(34.5,12.5);
  const f=frame(x,.074,z,reading.a);
  const S={type:'cafe',biome:'square',offset:0,accent:fir,variant:3,flip:1,wall:pale,H:4.137,frontEdge:3.577};
  Object.assign(f,{type:'cafe',keys:['linden','lindenhall','rinse'],looks:[],title:'Linden Café',
    layout:'Reading terrace, service pass and wash kitchen',
    volume:{center:-2.67,w:11.44,H:5.65,d:12.5,back:-8.92},
    route:[[0,7.96],[0,3.52],[0,.7],[0,-3.209],[0,-5.852],[.35,-6.39]],
    freightEntry:'lindencart',freightRoute:[[6.78,10.2],[6.78,-6.39],[5.72,-6.39],[.35,-6.39]]});
  register(f,'square',f.title,S);
  f.property.note='Terrace and pastries at the front · separate deliveries to the wash kitchen';
  f.property.work='Return used trays, separate crockery, load the hood washer and refill the plate racks.';
  f.property.footprint={width:11.44,depth:12.5,storeys:1};
  f.property.rearAccess=f.at(5.72,-6.39);
  const K=kit(f,412,S),outside=kit(f,413,{...S,frontEdge:-100});
  shell(K);roof(outside);terrace(outside);
  lindenBar(f,K);lindenKitchen(f,K);dining(f,K);
  const park=kit(f,414,{...S,frontEdge:-100});
  readingCourt(f,park);
  delete f.mark;
  for(const [u,v,h,r] of [[-2.694,1,2.934,4.343],[3.476,.925,2.866,4.534],[2.015,-2.562,3.014,4.141],[.244,-6.581,3.341,5.64]])
    K.point(u,h,v,r,v< -5?[.94,.969,1]:[1,.828,.609],2.941);
  f.lights=new Float32Array(K.lamps);
  const views={lindencart:[6.78,10.2,1.65,1,3,72],lindensupply:[.35,-6.39,1.65,-120,12,73],"linden":[0,7.96,1.65,0,-8,82],"lindenhall":[0.062,3.094,1.65,-8,-4,86],"rinse":[0.35,-6.39,1.65,3,13,79],"lindenwalk":[-8.864,15.327,2.46,-36,-4,66],"sweets":[0.026,0.401,1.462,62,9,73],"pergola":[4.16,8.741,1.534,20,2,77],"unpack":[6.78,-6.39,1.65,90,3,71],"tables":[1.576,-3.209,1.579,-146,6,83],"lindenroof":[-4.324,11.959,9.48,-14,25,71]};
  const labels={lindencart:'Delivery approach',lindenwalk:'Garden walk',sweets:'Pâtisserie',pergola:'Terrace',unpack:'Side delivery',tables:'Dining room',lindenroof:'Vault and terrace'};
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:f.a*180/PI+yaw,pitch,fov,mood:'day',indoor:v<3.6&&Math.abs(u)<half};
    w.walkSpots.push(shot);
    if(labels[key])f.looks.push({key,id:key,label:labels[key]});
  }
  f.looks.push({id:'receiving',key:'lindensupply',label:'Incoming supplies'});
  w.lindenCafe=true;w.places.push([f.title,...f.at(0,4),'linden']);
  w.interiors.push(f);
  // Separate bounds for the room, terrace and the much taller façades.
  for(const [part,u,v,h,r] of [[K,0,-2.67,2.5,9.635],[outside,-2.77,1.67,2.5,16.044],[park,3,0,29,42]]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of part.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+h,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}

