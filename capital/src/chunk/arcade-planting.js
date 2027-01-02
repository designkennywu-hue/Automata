// Retail courtyards. Dimensions in metres. The radial bench follows the
// 70 mm hardwood faces and 1.5–4 m diameters of Streetlife's Solid Circular.
// https://www.streetlife.com/en/products/benches/solid-circular-benches
// https://lesshop.ru/parametricheskie-skamejky-rigamoll/ — rolled timber lips
// https://www.travel.taipei/en/gourmet/details/767 — BELLAVITA atrium garden
// https://www.veldhoencompany.com/activity-based-working — indoor tree crowns
// Tree proportions, flower species and shop arrangements are design choices.
import {MESH,lay} from '../meshes.js';
import {wood,stone,metal,china,brass,linen,ink,steel,paper,bronze,green,
        blue,honey,walnut,mist,rust,shade} from './room-kit.js';
const {cos,sin,PI,min,max,hypot}=Math, turn=2*PI, leaf=8192+15;
const peat=[.081,.044,.021],bark=[.192,.103,.046],fern=[.109,.237,.047],
  mint=[.064,.22,.14],lime=[.252,.391,.05],rose=[.835,.092,.214],
  coral=[.949,.281,.175],gold=[.809,.404,.038],clay=[.482,.163,.078];

const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);
const norm=a=>{const h=hypot(...a)||1;return a.map(v=>v/h);};
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const ray=(a,r,y)=>[r*sin(a),y,r*cos(a)];
function face(out,a,b,c,d=c){
  const n=norm(cross(add(b,a,-1),add(c,a,-1)));
  out.push({P:[a,b,c,d],N:[n,n,n,n]});
}
function stem(out,p,q,r,s,n=4){
  const axis=norm(add(q,p,-1)),u=norm([axis[1],-axis[0],0]),v=cross(axis,u);
  const radial=t=>add(u.map(x=>cos(t)*x),v,sin(t));
  for(let j=0;j<n;j++){
    const a=radial(turn*j/n),b=radial(turn*(j+1)/n);
    out.push({P:[add(p,a,r),add(p,b,r),add(q,b,s),add(q,a,s)],N:[a,b,b,a]});
  }
}
// Fold an individual two-sided leaf along its vein. Angle and droop are
// controlled by its parent twig, so the stems actually meet the leaf bases.
function leaflet(out,p,a,l,dy,w,bend){
  const q=add(p,ray(a,l,dy)),mid=add(p,ray(a,l*.49,dy*.49+bend));
  const shoulder=add(mid,[0,-w*.26,0]),unit=ray(a+PI/2,w,0);
  for(const s of [-1,1]){
    const r=add(shoulder,unit,s);
    face(out,p,r,mid); face(out,mid,r,p);
    face(out,q,mid,r); face(out,r,mid,q);
  }
}

// One forked trunk, three leaf colours. All twigs and individual leaves
// are packed into four meshes once, shared by the three shopping streets.
function fig(){
  let seed=1103;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const timber=[],leaves=[[],[],[]];
  const trunk=[[0,0,0],[.006,.062,-.009],[-.012,.202,-.008],
    [.016,.327,.021],[-.022,.497,.052],[.026,.682,-.036],[-.036,.89,.003]];
  const width=[.054,.039,.031,.029,.022,.013,.002];
  for(let j=1;j<trunk.length;j++)
    stem(timber,trunk[j-1],trunk[j],width[j-1],width[j],8);
  for(let j=0;j<6;j++){
    const d=turn*j/6;
    stem(timber,ray(d,.139,0),trunk[1],.014,.025,5);
  }
  for(let i=0;i<15;i++){
    const t=i/14,a=i*2.39996+.225*rnd(),r=.187+.137*sin((.17+t*.85)*PI);
    const base=trunk[i<4?2:i<8?3:i<12?4:5],h=.474+t*.437;
    const elbow=ray(a+.247,r*.364,base[1]+(h-base[1])*.565);
    stem(timber,base,elbow,.016-.005*t,.009,6);
    for(let j=-1;j<=1;j++){
      const b=a+.327*j+.081*rnd(),rise=h+.028*j+.036*rnd();
      const fork=ray(b,r*(.767-.08*j*j),rise-.047);
      stem(timber,elbow,fork,.008,.004);
      for(let k=-1;k<=1;k++){
        const c=b+k*.655+.203*rnd(), tip=add(fork,ray(c,.076+.043*rnd(),.099*rnd()-.031));
        stem(timber,fork,tip,.0038,.0012,3);
        for(let m=0;m<7;m++){
          const s=m/7,p=add(fork,add(tip,fork,-1),s+.083),d=c+2.397*m;
          const layer=rnd()+.321*t+.212*s;
          leaflet(leaves[layer<.54?0:layer<1.091?1:2],p,d,
            .052+rnd()*.047,.072*rnd()-.047,.022+.018*rnd(),.007+.011*rnd());
        }
      }
    }
  }
  lay('inAtriumFig',timber);
  leaves.forEach((faces,i)=>lay('inAtriumLeaf'+i,faces));
}

function trim(){
  const lip=[],d=PI/72*.895;
  // The top, eased edge, inset toe and returns are a single milled element.
  const profile=[[.266,.737],[.266,1],[.468,1],[.491,.976],[.5,.909],
    [.5,.296],[.481,.038],[.459,0],[.442,.031],[.449,.716]];
  const at=([r,y],s)=>ray(s*d,r,y);
  for(let i=0;i<profile.length;i++){
    const a=profile[i],b=profile[(i+1)%profile.length];
    face(lip,at(a,1),at(a,-1),at(b,-1),at(b,1));
  }
  // Split the concave section at the shoulder for the end-grain faces.
  for(const s of [-1,1]){
    for(const [a,h] of [[9,[0,1,2,3,4]],[9,[4,5,6,7,8]]]){
      for(let i=1;i<h.length;i++){
        const b=h[i-1],c=h[i];
        face(lip,at(profile[a],s),at(profile[s>0?b:c],s),at(profile[s>0?c:b],s));
      }
    }
  }
  lay('inArcSlat',lip);
  const tuft=[],vine=[],flower=[];
  for(let i=0;i<9;i++){
    const t=i/9;
    leaflet(tuft,[0,0,0],2.401*i,.183+.272*t,.907-.763*t,.083,.175+.041*sin(13*i));
  }
  lay('inArcRosette',tuft);
  let p=[0,.995,0];
  for(let i=0;i<6;i++){
    const v=1-(i+1)/6;
    const q=[.057*sin(i*1.47),v,.092*sin(i*.673)];
    stem(vine,p,q,.014,.013,3);
    for(const s of [-1,1])leaflet(vine,p,s*1.392+i*.67,.327,.005-.097*(1-v),.16,.038);
    p=q;
  }
  lay('inArcVine',vine);
  for(let i=0;i<5;i++)leaflet(flower,[0,.028,0],turn*i/5,.483,.394,.179,.104);
  lay('inArcBloom',flower);
}

// The potting shop stocks square nursery liners and soft bags of substrate.
// A crimped end and a single swollen middle ring are enough at shelf height.
function soilBag(){
  if(MESH.inArcSoil)return;
  const sack=[];
  const point=(i,r,y)=>{
    const a=i*PI/4;
    const soft=k=>Math.sign(k)*Math.pow(Math.abs(k),.312);
    return [soft(sin(a))*r,y,soft(cos(a))*r];
  };
  const body=[[.417,0],[.497,.327],[.483,.792],[.381,1]];
  for(let i=0;i<8;i++){
    for(let k=1;k<body.length;k++){
      const a=body[k-1],b=body[k];
      face(sack,point(i,...a),point(i+1,...a),point(i+1,...b),point(i,...b));
    }
    face(sack,point(i,...body[3]),point(i+1,...body[3]),[0,1,0]);
    face(sack,point(i+1,...body[0]),point(i,...body[0]),[0,0,0]);
  }
  lay('inArcSoil',sack);
}

function shapes(){
  if(MESH.inArcSlat)return;
  fig();trim();
}

function rosette(K,x,y,z,size,tint,i,petals){
  const a=i*2.399;
  K.emit('inArcRosette',x,y,z,size,size*.827,size,tint,leaf,a,K.roll(),88);
  if(petals){
    const h=size*.721,u=x+.073*size*sin(a),v=z+.073*size*cos(a);
    K.b(u,y,v,.009,h+.011,.009,green,leaf);
    K.emit('inArcBloom',u,y+h,v,size*.32,size*.183,size*.32,petals,linen,a,K.roll(),69);
  }
}

function bench(f,S,K,x,z,diam,height,spread){
  const towers=S.biome==='towers',suburb=S.biome==='suburb';
  const finish=towers?steel:suburb?clay:bronze,stain=towers?[.247,.119,.061]:suburb?honey:[.536,.308,.137];
  const {emit,cyl,roll}=K;
  cyl(x,.016,z,diam*.925,.062,ink,metal);
  cyl(x,.077,z,diam*.857,.303,walnut,wood);
  for(let j=0;j<72;j++){
    const tone=.788+.258*roll()+.074*sin(j*.91);
    emit('inArcSlat',x,.067,z,diam,.395,diam,shade(stain,tone),wood,j*turn/72,roll(),100);
  }
  cyl(x,.343,z,diam*.536,.227,finish,towers?metal:china);
  cyl(x,.561,z,diam*.547,.029,towers?mist:paper,stone);
  cyl(x,.59,z,diam*.51,.007,peat,stone);
  const y=.595;
  if(height){
    const angle=roll()*turn;
    const tree=(mesh,c,m)=>emit(mesh,x,y,z,spread,height,spread,c,m,angle,roll(),100);
    tree('inAtriumFig',bark,wood);
    const tints=towers?[[.031,.092,.064],mint,[.191,.338,.169]]:
      suburb?[[.041,.143,.031],fern,lime]:[[.037,.111,.022],[.146,.306,.033],[.337,.433,.071]];
    tints.forEach((c,i)=>tree('inAtriumLeaf'+i,c,leaf));
  }else{
    rosette(K,x,y,z,suburb?.941:1.327,green,1);
    rosette(K,x+.086,y,z+.079,.768,lime,3,suburb?coral:rose);
    for(let j=0;j<3;j++){
      const a=j*turn/3+.541;
      rosette(K,x+.226*sin(a),y,z+.226*cos(a),.594+.064*j,j===1?fern:green,j+1,j?null:coral);
    }
  }
  for(let j=0;j<9;j++){
    const a=turn*j/9,r=.166*diam;
    rosette(K,x+r*sin(a),y,z+r*cos(a),.242+.18*roll(),j%3?fern:mint,j,
      j%3===2?(towers?paper:suburb?gold:rose):null);
  }
  f.mark('courtyard bench',x-Math.sign(x)*diam*.412,z,.462);
}

// Outdoor reading gardens share the curved slats and branching canopy.
export function readingTree(f,K,x,z,diam,height,spread){
  shapes();
  bench(f,{biome:'square'},K,x,z,diam,height,spread);
}

export function terraceGarden(K,u,y,v){
  shapes();
  for(let j=0;j<10;j++){
    const x=u-1.626+.361*j;
    const s=.476+.239*K.roll(), offset=.053+.068*K.roll();
    rosette(K,x,y,v-offset,s,j%3?mint:fern,j,[coral,gold,rose,paper][j%4]);
    rosette(K,x+.101,y,v+offset,s*.71,j%2?fern:lime,17-j,j%3?rose:null);
    if(j%3===1)K.emit('inArcVine',x,y-.361,v+.477,.425,.417,.364,mint,leaf,j,K.roll(),80);
  }
}

// Set out by clearances. The first flight rises from the east to the back
// bridge. A second flight and its cantilever start over the west island.
// Leave 1.796 m either side of the centreline and the full lift turn clear.
export function island(f,S,K,V,{gap,bridge,run,x,z,q}){
  shapes();
  const city=S.biome==='city',tower=S.biome==='towers',east=q>0;
  const apron=bridge+1.157+run;
  const useTallSide=city&&V.levels===3&&V.d<=25&&apron<-5.968;
  if(east&&tower){
    // The deep east return holds the lift and the only public flight.
    // A narrow fern bed fits outside the descending rail.
    const u=gap+.019,v=apron-run*.43;
    K.b(u,.013,v,.458,.516,1.636,blue,metal);
    K.b(u,.529,v,.463,.044,1.649,mist,metal);
    K.b(u,.573,v,.417,.009,1.573,peat,stone);
    for(let j=0;j<5;j++)rosette(K,u,.581,v+(j-2)*.304,j===2?.849:.476,j%2?mint:fern,j,j%2?paper:null);
    return;
  }
  const desired=east&&useTallSide?2.405:city?2.072:tower?1.932:1.892;
  const diameter=min(desired,gap-2.036);
  if(diameter<1.43)return;
  const pos=q*max(1.885+diameter*.5,min(Math.abs(x),gap-.11-diameter*.5));
  const tall=east?useTallSide:!city;
  const depth=east&&useTallSide?-2.614:z;
  if(depth-diameter*.5<V.back+4.12||east&&depth-diameter*.5<apron+1.63)return;
  const w=min(2.1*(Math.abs(pos)-1.875),2.1*(gap-.246-Math.abs(pos)),city?2.897:tower?2.117:2.045);
  bench(f,S,K,pos,depth,diameter,tall?(city?4.376:tower?3.697:3.618):0,w);
}

// Recess the watering tray under the lip, with trailing vines at varying
// stages of growth on the outside and small flower heads above the rail toe.
function cascade(K,q,x,y,z,size,accent,finish){
  const {b,emit,roll}=K;
  b(x,y-.182,z,.306,.263,size,finish,metal);
  b(x,y+.072,z,.319,.034,size+.018,bronze,brass);
  b(x,y+.106,z,.271,.012,size-.051,peat,stone);
  for(const s of [-1,1])b(x,y-.209,z+s*size*.38,.436,.057,.071,ink,metal);
  const n=Math.ceil(size/.253);
  for(let i=0;i<n;i++){
    const v=z+size*((i+.5)/n-.5),h=.341+.647*roll();
    emit('inArcVine',x-q*.193,y+.18-h,v,.36,h,.368,i%2?green:fern,leaf,roll()*.7,roll(),88);
    rosette(K,x-q*.051,y+.113,v,.312+roll()*.139,i%3?fern:mint,i,i%3===1?null:accent);
  }
}

function nursery(f,K,side){
  const {b,emit,cyl}=K,x=side,z=-8.368;
  soilBag();
  // A low shelf for starts faces the aisle. Pots, medium, wrapping paper
  // and finished stock share a bench with an open packing end.
  for(const p of [-1,1])for(const q of [-1,1])
    b(x+p*.455,.019,z+q*1.071,.079,.816,.078,green,metal);
  for(const t of [.136,.807])b(x,t,z,1.094,.059,2.391,honey);
  b(x-.541,.667,z,.041,.153,2.362,green,metal);
  for(let j=0;j<7;j++)b(x-.566,.704,z-.944+j*.315,.015,.079,.154,paper,linen);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const v=z-.731+i*.583,y=.196+j*.184;
    emit('inArcSoil',x-.228,y,v,.489,.186,.568,j?paper:green,linen);
    b(x-.471,y+.061,v,.011,.072,.231,j?green:paper,linen);
  }
  for(let i=0;i<5;i++){
    const u=x-.34+(i%2)*.344,v=z-.884+.332*i;
    emit('splay',u,.866,v,.282,.244,.282,i%2?clay:green,china);
    b(u,1.102,v,.303,.025,.303,i%2?clay:green,china);
    b(u,1.127,v,.267,.004,.267,peat,stone);
    rosette(K,u,1.126,v,.368+i*.044,i%2?fern:mint,i,i===0?gold:i%2?null:coral);
  }
  for(let j=0;j<2;j++)for(let k=0;k<3;k++){
    const u=x-.296+.335*j,v=z+.845;
    cyl(u,.866+k*.064,v,.223,k===2?.134:.064,clay,china);
    cyl(u,.991+k*.064,v,.254,.042,rust,china);
    if(k===2)cyl(u,1.16,v,.201,.009,peat,stone);
  }
  // Tall wrap roll and spool. Two timber stands stock larger pots.
  cyl(x+.388,.866,z+.914,.161,.648,paper,linen);
  cyl(x+.388,1.514,z+.914,.072,.021,walnut,wood);
  for(let i=0;i<2;i++){
    const v=z-.77+.704*i,u=x+.364;
    b(u,.869,v,.287,.161,.592,walnut);
    emit('inPot',u,1.032,v,.371,.353,.371,i?green:clay,china);
    cyl(u,1.366,v,.302,.018,peat,stone);
    rosette(K,u,1.381,v,i?.824:.634,i?fern:green,i,i?null:gold);
  }
  f.mark('potting bench',x-.38,z+.523,.868);
}

export function garden(f,S,K,V,{gap,pitch,bridge,run}){
  shapes();
  const city=S.biome==='city',tower=S.biome==='towers';
  const finish=city?bronze:tower?steel:clay, flower=city?rose:tower?paper:gold;
  // Avoid the stepped sectors at opposite ends. Each tray is supported by
  // the gallery fascia. No planting is suspended above a flight or landing.
  for(let level=1;level<V.levels;level++)for(const q of [-1,1]){
    let a=bridge+1.568,c=.483;
    if(q>0&&level===1)a+=run;
    if(q<0&&V.levels===3)c-=run+1.777;
    const usable=c-a;
    if(usable<2.024)continue;
    if(V.alder){
      // Drape planted boxes clear of landings. Keep a longer interval
      // opposite the central tree so its crown reads at the upper rail.
      const beds=q>0?[[-13.603,2.63],[-9.568,1.341],[-4.97,3.483],[-.77,1.481]]:
        [[-21.663,2.443],[-17.092,1.952],[-11.108,3.96],[-5.173,2.667],[-1.084,1.632]];
      for(const [j,[v,len]] of beds.entries()){
        cascade(K,q,q*(gap-.175),pitch*level,v,len,[coral,gold,rose,paper][(j+1+q)%4],j%3?peat:clay);
      }
      continue;
    }
    const count=min(city?3:q>0?2:3,max(1,Math.floor(usable/4.881)));
    const length=min(city?2.148:1.893,usable/count*.663);
    for(let j=0;j<count;j++){
      const z=a+usable*(j+.5)/count;
      cascade(K,q,q*(gap-.175),pitch*level,z,length,j%2&&city?coral:flower,finish);
    }
  }
  if(V.d>25&&bridge+run+3.5<-9.724)nursery(f,K,gap-1.032);
}
