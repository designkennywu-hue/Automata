// Dihua Street mill frontage and stacked bags in Taiwan's national archive
// https://tcmb.culture.tw/zh-tw/detail?id=20210423000003&indexCode=BOCH_CountryCulture_12
// Keep both of the existing lanes working. The lot dictates the dimensions,
// including the shallower plan beside the tea works and its open rear court.
import {frame,crownClear} from './room-sites.js';
import {register} from './property.js';
import {lay,MESH} from '../meshes.js';
import {kit,wood,tile,stone,linen,metal,brass,china,ink,steel,porcelain,
  paper,walnut,honey,bronze,shade} from './room-kit.js';
const {abs,sin,cos,PI,hypot}=Math;
const teal=[.037,.185,.179], navy=[.041,.088,.123], iron=[.077,.089,.082],
  lime=[.686,.621,.488], cane=[.706,.46,.185], ochre=[.736,.39,.073],
  red=[.529,.046,.027], pewter=[.347,.416,.389], chalk=[.792,.746,.638],
  rose=[.701,.235,.29], leaf=[.082,.218,.086], rice=[.874,.803,.693],
  salt=[.598,.572,.506], brick=stone|64,mosaic=tile|128,level=4.125;
function parcel(w){
  const t=w.interiors.find(f=>f.type==='tea');
  if(!t)return;
  const D=w.data;
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh!=='box')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const W=D[i+4],B=D[i+6],a=D[i+3]+PI;
      if(abs(W-5.205)>.016||abs(B-9.304)>.016||abs(D[i+5]-8.7)>.002||abs(a-t.a)>.0002)continue;
      const [u,v]=t.local(D[i],D[i+2]);
      if(abs(v-1.272)>.027||abs(u+5.797)>.032||abs(D[i+1]-t.y)>.003)continue;
      const f=frame(D[i],D[i+1],D[i+2],a);
      let cap,sign;
      for(const row of w.draws){
        if(row.tenant||row.mover||row.mesh.startsWith('land'))continue;
        for(let j=row.first*12;j<(row.first+row.count)*12;j+=12){
          if(i===j||abs(D[j]-f.x)>28||abs(D[j+2]-f.z)>28)continue;
          const h=D[j+1]-f.y,H=D[j+5],width=D[j+4],depth=D[j+6];
          if(h+H<.057||h>9.412)continue;
          const [x,z]=f.local(D[j],D[j+2]);
          if(row.mesh==='box'&&abs(x)<.004&&abs(D[j+3]+PI-a)<.0001){
            if(abs(h-8.7)<.004&&abs(width-W-.2)<.004&&abs(z)<.004&&abs(H-.7)<.003){cap=j;continue;}
            if(abs(h-2.9)<.003&&abs(z-5.352)<.022&&abs(H-.9)<.01){sign=j;continue;}
          }
          if(crownClear(row.mesh,width,depth,x,z,2.59,-7.225,5.65))continue;
          const c=abs(cos(a-D[j+3])),s=abs(sin(a-D[j+3]));
          if(abs(x)<(c*width+s*depth)*.5+2.59&&z<5.65+(s*width+c*depth)*.5&&z> -7.225-(s*width+c*depth)*.5)return;
        }
      }
      if(cap==null||sign==null)return;
      // Convert the original mass to a footing. Keep the rain roof overhead
      // and turn the blank sign into the enamelled roller shutter housing.
      // Raise the finished threshold above the existing 10 mm paving crown.
      f.y+=.04;D[cap+1]+=.04;
      D[i+1]=f.y-.131;D[i+5]=.131;
      D.set([mosaic|16384,...salt,.295],i+7);
      const [X,Z]=f.at(0,4.794);
      D.set([X,f.y+3.02,Z,a,4.804,.782,.392,metal,...teal,.189],sign);
      return Object.assign(f,{W,B});
    }
  }
}
function shopfront(f,K){
  const {b,cyl,lit,emit}=K,edge=f.W/2,back=-f.B/2;
  // The rear corner contains the service ladder and a real opening through
  // the timber loft, with a guard around the exposed sides.
  b(.62,3.932,0,3.594,.193,9.054,honey);
  for(const [v,d] of [[-4.11,.86],[.976,7.168]])b(-1.82,3.932,v,1.296,.193,d,honey);
  for(const x of [-2.065,-1.348])b(x,0,-3.515,.066,5.027,.102,iron,metal);
  for(let i=0;i<14;i++)b(-1.706,.18+i*.286,-3.514,.69,.04,.082,pewter,metal);
  for(const z of [-3.679,-2.58]){
    b(-1.176,level,z,.061,.995,.071,iron,metal);
    for(const y of [4.57,5.085])b(-1.774,y,z,1.256,.058,.068,teal,metal);
  }
  for(const s of [-1,1]){
    const x=s*(edge-.106);
    b(x,0,0,.212,3.93,f.B,lime,brick);
    b(x-s*.111,.054,0,.022,1.017,9.015,[.275,.347,.309],mosaic);
    b(x-s*.124,1.073,0,.033,.06,9.032,teal,china);
    b(x,3.93,0,.212,4.77,f.B,salt,brick);
    // Recessed aluminium vents and an exposed downpipe on the lane return.
    const out=s*(edge+.012);
    for(const z of [-1.71,1.76]){
      b(out,5.223,z,.073,1.794,2.367,navy,metal);
      for(let j=0;j<8;j++)b(out+s*.065,5.284+.213*j,z,.095,.106,2.225,j%2?pewter:steel,metal);
      for(const q of [-1,1])b(out+s*.067,5.211,z+q*1.145,.094,1.814,.064,teal,metal);
      b(out+s*.108,7.02,z,.404,.094,2.677,teal,metal);
    }
    cyl(out+s*.083,.157,-3.894,.124,8.73,iron);
    for(const y of [.36,2.84,5.29,7.891])cyl(out+s*.083,y,-3.894,.145,.056,steel);
    // Street posts, vertical shutter tracks, protected bases and dark tiles.
    b(s*2.333,0,4.542,.342,3.838,.426,salt,mosaic);
    b(s*2.328,.025,4.567,.39,.513,.455,iron,stone);
    b(s*2.183,.558,4.531,.09,2.529,.348,steel,metal);
    b(s*2.259,.52,4.765,.047,2.461,.036,teal,china);
    b(s*2.326,3.074,4.986,.12,.776,.079,pewter,metal);
    b(s*1.748,0,back+.098,1.273,3.966,.196,shade(lime,.72),brick);
    b(s*1.13,0,back-.025,.106,3.06,.246,teal,metal);
    b(s*1.834,.018,back-.013,1.251,.645,.048,iron,stone);
  }
  b(0,3.035,back+.096,2.267,.916,.194,lime,stone);
  b(0,2.963,back-.019,2.386,.153,.223,iron,metal);
  b(0,3.528,4.535,4.592,.452,.214,lime,brick);
  for(let i=0;i<4;i++)b(0,2.754+i*.079,4.578,4.35,.069,.102,pewter,metal);
  b(0,2.709,4.581,4.357,.043,.134,navy,metal);
  b(0,3.803,4.78,5.211,.125,.562,teal,metal);
  K.plaque(0,3.044,5.018,2.948,22,chalk);
  for(const y of [3.028,3.748])b(0,y,5.007,4.631,.036,.037,bronze,brass);
  for(const s of [-1,1])for(let j=0;j<3;j++)b(s*(1.688+j*.183),3.178,5.014,.082,.43,.043,shade(teal,1.79),metal);
  // Shaded, continuous ribbon windows in the loft with working depth.
  for(const s of [-1,1]){
    const z=s*4.516;
    b(0,3.934,z,4.812,1.067,.249,lime,mosaic);
    b(0,7.246,z,4.81,1.454,.249,lime,mosaic);
    for(const x of [-2.187,2.187])b(x,4.998,z,.454,2.261,.248,lime,mosaic);
    for(let i=-3;i<=3;i++)b(i*.646,4.992,z,.061,2.263,.218,teal,metal);
    for(const y of [5.004,6.749,7.184])b(0,y,z,3.938,.073,.22,teal,metal);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.646;
      b(x,6.827,z,.594,.356,.044,[.161,.266,.283],china);
      if(i===1||i===4)continue;
      for(let j=0;j<8;j++)b(x,5.11+j*.203,z,.592,.15,.112,shade(teal,.77+.05*j),metal);
    }
    b(0,4.926,z+s*.121,4.23,.108,.439,pewter,stone);
    b(0,7.27,z+s*.175,4.503,.123,.736,teal,metal);
    b(0,8.504,z+s*.109,5.174,.14,.301,pewter,stone);
  }
  b(0,7.64,4.667,4.54,.682,.093,teal,china);
  for(let j=-8;j<=8;j++)b(j*.256,7.667,4.737,.076,.629,.066,lime,mosaic);
  // The return faces an exposed cross street. Protect the corner in glazed
  // tile, with a side trade plate, painted pilasters and iron guards.
  b(0,-.136,5.012,5.176,.136,.72,salt,mosaic);
  b(0,-.061,5.394,5.16,.053,.049,iron,stone);
  const X=-edge;
  b(X-.029,.008,0,.058,.892,9.284,teal,mosaic);
  b(X-.057,.906,0,.078,.073,9.268,pewter,stone);
  for(const v of [-4.201,-.247,4.201]){
    b(X-.084,.016,v,.097,3.992,.217,shade(lime,.724),mosaic);
    b(X-.148,.049,v,.061,1.162,.268,steel,metal);
  }
  b(X-.097,3.925,0,.206,.171,9.315,teal,metal);
  b(X-.062,1.368,1.98,.131,2.127,2.909,shade(teal,.909),metal);
  b(X-.134,1.447,1.98,.034,1.962,2.75,shade(lime,.884),china);
  for(const dv of [-.689,0,.689]){
    const h=dv?1.191:1.56;
    b(X-.166,1.694,1.98+dv,.037,h,.036,leaf,china);
    for(let i=0;i<5;i++)for(const side of [-1,1]){
      const z=1.98+dv+side*(.103+.029*cos(i));
      emit('inRiceBag',X-.195,1.448+h+i*.119,z,.072,.138,.221,i<2?leaf:ochre,china);
    }
  }
  // A projecting slatted shade keeps the public store sign visible below
  // the floor sill. Keep it inside the line of the neighbouring arcade.
  b(0,4.054,5.016,5.162,.089,1.022,teal,metal);
  for(let j=-8;j<=8;j++)b(j*.299,4.049,5.024,.045,.115,1.029,pewter,metal);
  for(const x of [-2.41,2.41])b(x,3.866,5.014,.094,.186,.976,iron,metal);
  b(0,3.994,5.549,5.164,.178,.083,teal,metal);
  for(const z of [-2.422,.06,2.746]){
    b(0,3.738,z,4.79,.194,.144,shade(walnut,1.2));
    for(const x of [-.87,.87]){
      b(x,3.064,z,.019,.674,.022,iron,metal);
      b(x,3.048,z,.216,.085,1.302,steel,metal);
      for(const r of [-.061,.061])lit(x+r,3.007,z,.043,.044,1.181,[1,.899,.709],2.62);
    }
  }
}
function viewpoints(w,f){
  f.route=[[0,7.836],[0,3.452],[0,1.36],[0,-2.58],[0,-4.65],[0,-6.98]];
  const shots={
    grainfront:[0,7.836,1.65,0,-5,69], ricebins:[.23,3.722,1.539,37,18,69],
    bagging:[.128,-2.864,1.624,-126,18,68], ricelane:[-4.10,10.123,1.639,-41.1,-15,69],
    dialscale:[-.106,2.897,1.516,-60,10,59], sackcart:[1.702,-11.528,1.794,164,-6,68],
    riceloft:[3.252,11.518,5.747,27,-2,62]
  };
  f.looks=[];
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(shots)){
    const [x,z]=f.at(u,v);
    const eye=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',indoor:v<4.65&&v> -4.65};
    w.walkSpots.push(eye);
    if(!f.keys.includes(key))f.looks.push({key,id:key});
  }
}
export function riceShop(w,batches,start){
  const f=parcel(w);
  if(!f)return start;
  const S={type:'grain',H:8.7,biome:'city',accent:teal,wall:lime,flip:1,variant:1,offset:0,frontEdge:4.62};
  const K=kit(f,63,S);
  Object.assign(f,{type:S.type,title:'Dao Xiang · Rice merchant',layout:'Bulk rice, packing and delivery court',
    keys:['grainfront','ricebins','bagging'],volume:{center:0,w:f.W,back:-f.B*.5,H:8.7,d:f.B}});
  register(f,'city',f.title,S);
  f.property.note='Weigh at the front · pack at the bench · receive sacks in the back lane';
  f.property.footprint={width:f.W,depth:f.B,storeys:2};
  f.property.rearAccess=f.at(0,-f.B*.5);
  grainMeshes();shopfront(f,K);weighing(f,K);stock(f,K);sealer(f,K);receiving(f,K);
  for(const [x,v,y,r,c] of [[-.87,2.746,2.971,4.79,1],[.87,.06,2.971,4.462,1],[-.87,-2.422,2.971,4.182,0],[.33,-5.685,2.841,3.719,1]])
    K.point(x,y,v,r,c?[1,.79,.553]:[.714,.874,1],2.134);
  f.lights=new Float32Array(K.lamps);
  delete f.mark;
  viewpoints(w,f);
  w.places.push([f.title,...f.at(0,7.836),'grainfront']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+4,z:f.z,r:10.749,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
// Compact repeated meshes for the stacked cloth bags, willow baskets and
// mechanical scale. A bag needs just 60 triangles, including both end faces.
function grainMeshes(){
  if(MESH.inRiceBag)return;
  function form(id,build){
    const parts=[];
    const face=(a,b,c,d=c)=>{
      const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const l=hypot(...n);
      if(l)parts.push({P:[a,b,c,d],N:Array(4).fill(n.map(t=>t/l))});
    };
    build(face);
    lay('inRice'+id,parts);
  }
  form('Bag',face=>{
    const points=[[-.362,.459],[.301,.471],[.482,.339],[.492,-.301],[.312,-.472],[-.308,-.468],[-.474,-.312],[-.488,.32]];
    const rings=[[0,.827],[.253,1],[.694,1.016],[1,.79]].map(([h,s],j)=>
      points.map(([u,v],i)=>[s*u+.012*j,h+(j===2?.05*sin(i*5):0),s*v+.014*sin(i+j)]));
    for(let i=0;i<8;i++){
      const k=(i+1)%8;
      for(let j=1;j<4;j++)face(rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]);
      if(i>0&&i<7){
        face(rings[0][0],rings[0][k],rings[0][i]);
        face(rings[3][0],rings[3][i],rings[3][k]);
      }
    }
  });
  // Faceted clipped bamboo with a folded rim. Only a fine binding layer
  // reaches hand-detail distance. Use a smaller, irregular cap for grain.
  for(const [name,profile,n] of [
    ['Tub',[[.32,0],[.374,.085],[.456,.935],[.499,.962],[.492,1],[.422,1],[.39,.83]],16],
    ['Crop',[[.5,0],[.402,.335],[.148,.921],[0,1]],16],
    ['Tie',[[.472,0],[.5,.15],[.5,.893],[.464,1]],16]]){
    form(name,face=>{
      const p=(i,j)=>{
        const [r,h]=profile[j],a=i*PI*2/n;
        return [r*sin(a),h+(name==='Crop'&&r?.026*cos(a*5):0),r*cos(a)];
      };
      for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++){
        const a=p(i,j),b=p(i+1,j);
        face(p(i,j-1),p(i+1,j-1),b,profile[j][0]?a:b);
      }
    });
  }
  form('Disc',face=>{
    const p=(i,z,r=.5)=>[r*sin(i*PI/14),.5+r*cos(i*PI/14),z];
    for(let i=0;i<28;i++){
      face(p(i,-.5),p(i+1,-.5),p(i+1,.5),p(i,.5));
      face(p(i,.5,0),p(i+1,.5),p(i,.5));
      face(p(i,-.5,0),p(i,-.5),p(i+1,-.5));
    }
  });
  form('Ticks',face=>{
    for(let j=-20;j<=20;j++){
      const a=j*.126,da=j%5===0?.019:.009,t=j%5===0?.354:.407;
      const p=(q,r)=>[sin(q)*r,.5+cos(q)*r,.43];
      face(p(a-da,t),p(a+da,t),p(a+da,.47),p(a-da,.47));
    }
  });
  form('Needle',face=>face([-.007,.477,.411],[.024,.518,.411],[-.266,.832,.411]));
  form('Weave',face=>{
    const p=(i,j,offset)=>{
      const a=2*PI*(i+j*.29+offset)/24,R=.381+j*.085;
      return [sin(a)*R,.108+.827*j,cos(a)*R];
    };
    for(let i=0;i<24;i++)face(p(i,0,-.053),p(i,0,.053),p(i,1,.053),p(i,1,-.053));
  });
}
function stack(K,x,y,z,n,w,d,c,inkColor){
  const {emit,b,roll}=K;
  for(let j=0;j<n;j++){
    const free=w>.64&&y<2;
    const X=x+(roll()-.5)*(free?.118:.044),Z=z+(roll()-.5)*(free?.08:.039),Y=y+j*.153,a=(roll()-.5)*(free?.349:.135);
    const tint=shade(c,.899+.117*roll());
    emit('inRiceBag',X,Y,Z,w,.157,d,tint,linen,a,roll(),124);
    // Hemstitched paper seal and selvedge face out onto the aisle.
    if(j%3!==1){
      const sign=x>0?-1:1;
      b(X+sign*.486*w*cos(a),Y+.037,Z-sign*.486*w*sin(a),.019,.067,d*.427,inkColor,linen,a,roll(),67);
      b(X+sign*.497*w*cos(a),Y+.064,Z-sign*.497*w*sin(a),.009,.018,d*.21,chalk,linen,a,roll(),67);
    }
    if(j===n-1){
      b(X+.033,Y+.157,Z,.306,.006,.174,inkColor,linen,a);
      b(X+.033,Y+.164,Z,.224,.007,.022,chalk,linen,a);
    }
  }
}
function basket(K,x,y,z,d,h,grain,trim){
  const {b,emit,roll}=K;
  emit('inRiceTub',x,y,z,d,h,d,cane,linen);
  emit('inRiceWeave',x,y,z,d,h,d,shade(honey,1.13),wood,0,roll(),54);
  for(const s of [.122,.489,.874]){
    const q=(.781+.19*s)*d;
    emit('inRiceTie',x,y+h*s,z,q,.028,q,s===.489?honey:trim,linen,0,roll(),72);
  }
  emit('inRiceCrop',x,y+.941*h,z,d*.838,d*.145,d*.838,grain,linen);
  const u=x+d*.452;
  b(u,y+.57*h,z,.022,.29*h,.268,walnut);
  b(u+.017,y+.59*h,z,.013,.249*h,.245,paper,linen);
  for(let j=0;j<3;j++)b(u+.027,y+.694*h,z-.067+.064*j,.009,.045,.035,j===0?red:ink,linen);
  // Display several sample grains on a small scoop beside the mound.
  if(z>1.4){
    const U=x+.103,V=z+.119,Y=y+h+.047;
    emit('inDish',U,Y,V,.203,.074,.153,pewter,metal,-.26);
    emit('inRiceCrop',U,Y+.05,V,.171,.038,.118,shade(grain,1.07),linen,-.26);
    b(U+.14,Y+.04,V+.04,.213,.038,.042,walnut,wood,-.26);
  }
}
function weighing(f,K){
  const {b,cyl,emit}=K;
  // A cast bench balance, angled to allow the customer to see the pointer.
  b(1.616,.065,1.521,1.064,.768,1.717,teal,mosaic);
  b(1.616,0,1.521,.993,.072,1.598,iron,metal);
  b(1.616,.833,1.521,1.146,.076,1.795,lime,stone);
  b(1.082,.689,1.521,.042,.047,1.727,bronze,brass);
  b(1.616,.102,2.391,1.018,.515,.031,shade(teal,.69),wood);
  for(let j=-3;j<=3;j++)b(1.616+j*.126,.122,2.418,.072,.485,.042,shade(teal,1.46),wood);
  const X=1.522,Z=1.733,A=-1.054;
  const part=(mesh,z,y,w,d,c,m=metal)=>emit('inRice'+mesh,X+sin(A)*z,y,Z+cos(A)*z,w,w,d,c,m,A);
  b(X,.908,Z,.489,.067,.407,iron,metal,A);
  b(X,.975,Z,.312,.334,.233,teal,metal,A);
  b(X,1.309,Z,.377,.057,.246,iron,metal,A);
  part('Disc',.101,.971,.346,.173,teal);
  part('Disc',.19,.973,.342,.024,bronze,brass);
  part('Disc',.205,.988,.312,.013,rice,china);
  part('Ticks',.215,.988,.312,.003,ink);
  part('Needle',.218,.988,.312,.003,red);
  part('Disc',.224,1.129,.03,.014,iron);
  cyl(X,1.364,Z,.134,.062,steel);
  emit('inDish',X,1.42,Z,.483,.128,.481,bronze,brass);
  emit('inRiceCrop',X,1.516,Z,.402,.118,.404,[.113,.052,.047],linen);
  f.mark('weigh loose rice',X,Z,1.541);
  // A torn order slip under the pen and a stack of empty brown paper bags.
  b(1.45,.909,.974,.416,.034,.326,honey,wood,.092);
  b(1.45,.943,.974,.384,.009,.302,paper,linen,.092);
  b(1.393,.954,.976,.167,.017,.023,ink,metal,-.63);
  for(let j=0;j<4;j++)b(1.882,.909+j*.028,1.072,.202,.028,.376,cane,linen,.01*j);
  // Wall-mounted receipt pockets and hangs for the paper rolls.
  b(2.323,1.205,1.483,.094,.916,1.293,walnut);
  for(let j=0;j<4;j++){
    const v=1.051+j*.288;
    b(2.27,1.287,v,.102,.404,.27,honey);
    b(2.279,1.648,v,.061,.194+.066*K.roll(),.205,j===2?rose:paper,linen);
    b(2.211,1.579,v,.016,.044,.137,bronze,brass);
  }
}
function stock(f,K){
  const {b,roll,emit}=K;
  // Sample baskets backed by still-sealed lots of the same rice. Leave
  // the open two metres in the middle for the cart and the floor machine.
  const samples=[[3.899,rice,rose],[3.112,[.174,.071,.061],red],[2.334,[.662,.436,.178],ochre],[1.581,[.768,.704,.394],teal]];
  b(-1.671,.028,2.736,1.202,.164,3.094,walnut);
  b(-1.675,.192,2.736,1.255,.062,3.147,honey);
  for(const [i,[z,c,t]] of samples.entries()){
    basket(K,-1.46,.254,z,.742,i%2?.571:.632,c,t);
    b(-2.076,.254,z,.434,.497,.718,shade(honey,.87));
    stack(K,-2.079,.751,z,2+i%2,.438,.626,i%2?lime:chalk,t);
  }
  f.mark('rice samples',-1.377,3.112,.882);
  // Shallow shelves with smaller retail packets, illustrated variety tags
  // and the empty box left by a rush on one type.
  b(-2.311,1.392,2.722,.079,1.228,3.119,shade(walnut,.911));
  for(let j=0;j<5;j++)b(-2.153,1.408,1.166+j*.779,.377,1.221,.036,walnut);
  for(const y of [1.384,1.987,2.607]){
    b(-2.146,y,2.724,.413,.05,3.178,honey);
    b(-1.919,y+.004,2.724,.035,.042,3.152,bronze,brass);
  }
  for(let i=0;i<4;i++){
    const z=samples[i][0],c=samples[i][2];
    for(let j=0;j<2;j++){
      const y=1.432+j*.604;
      const count=i===2&&j===0?1:i===1&&j===1?2:3;
      for(let k=0;k<count;k++){
        const v=z+(k-1)*.229,h=.325+roll()*.102;
        const label=j?navy:c;
        const a=(roll()-.5)*.529,X=-2.133+.063*roll();
        emit('inRiceBag',X,y,v,.276,h,.22,j?c:lime,linen,a);
        b(X+.132*cos(a),y+.062,v-.132*sin(a),.024,h*.53,.118,label,linen,a);
        b(X+.148*cos(a),y+.093,v-.148*sin(a),.008,h*.34,.029,rice,linen,a);
        b(X,y+h-.002,v,.117,.027,.183,j?shade(c,.89):c,linen,a);
      }
      b(-1.905,y-.069,z,.023,.082,.216,chalk,linen);
      b(-1.889,y-.046,z,.015,.037,.124,ink,linen);
    }
  }
  // Full sacks at the recessed shutter. Two short piles keep a customer
  // sightline from the pavement to the scale. Taller lots stand inside.
  for(const [x,z,n,w,d,bag,trim,y] of [
    [1.778,3.981,6,.757,.642,chalk,red,.161],[1.785,3.285,4,.757,.593,rose,red,.161],
    [1.453,4.767,3,.733,.581,ochre,teal,.145],[-1.829,4.816,5,.722,.524,chalk,teal,.145],
    [-1.816,.692,7,.829,.718,chalk,red,.155],[-1.743,-.066,8,.707,.737,ochre,red,.155],
    [-1.823,-.872,6,.787,.696,rose,teal,.155],[-1.699,-1.614,9,.781,.659,lime,leaf,.155]]){
    b(x,0,z,w-.055,y-.031,d-.09,walnut);
    b(x,y-.031,z,w+.076,.031,d+.018,honey);
    stack(K,x,y,z,n,w,d,bag,trim);
  }
  // Open tester on the shorter stack, unsecured folded mouth and bran.
  emit('inRiceTub',-1.731,1.23,.704,.55,.443,.51,shade(cane,1.134),linen);
  emit('inRiceTie',-1.731,1.577,.704,.529,.043,.486,red,linen);
  emit('inRiceCrop',-1.731,1.653,.704,.468,.067,.418,rice,linen);
  b(-1.481,1.415,.704,.038,.133,.192,red,linen);
  // The loft is visible through the open bays. Give the dry store genuine
  // stacks near the sill, leaving a central aisle and the ladder landing.
  for(const s of [-1,1]){
    b(s*1.429,level,3.59,1.25,.139,1.147,walnut);
    stack(K,s*1.397,level+.139,3.611,s>0?8:11,1.035,.835,s>0?lime:paper,red);
    b(s*1.395,level+.01,2.647,1.521,1.275,.76,honey);
    b(s*1.395,level+1.285,2.647,1.581,.09,.808,walnut);
  }
  for(const v of [-1.691,1.043,3.811])b(0,8.318,v,4.829,.386,.209,walnut);
  for(const x of [-.99,.99])b(x,7.499,.829,.206,.52,6.931,steel,metal);
  for(const x of [-2.293,2.29])b(x,level,1.691,.109,4.56,.12,honey);
}
function sealer(f,K){
  const {b,cyl,emit,lit}=K;
  // Waist-height bagging bench. A narrow hot-seal bar spans an opened paper
  // pouch, beneath a film spindle and supply with its lower edge unrolled.
  const A=-1.229;
  for(const x of [1.474,2.216])for(const v of [A-1.153,A+1.139])b(x,0,v,.078,.864,.082,iron,metal);
  b(1.848,.129,A,.854,.059,2.321,steel,metal);
  b(1.848,.866,A,1.013,.069,2.495,pewter,metal);
  for(let j=0;j<3;j++){
    const z=A+(j-1)*.736;
    b(1.871,.188,z,.704,.37,.663,shade(honey,1.306),linen);
    b(1.518,.347,z,.016,.164,.314,paper,linen);
    b(1.505,.384,z,.013,.089,.034,red,linen);
    b(1.89,.56,z,.627,.014,.065,shade(cane,.834),linen);
  }
  b(1.806,.935,A,.682,.066,.823,iron,metal);
  b(2.063,1.001,A,.182,.593,.739,teal,metal);
  b(1.705,1.034,A,.469,.056,.669,steel,metal);
  for(const s of [-1,1]){
    b(1.978,1.307,A+s*.353,.438,.097,.066,iron,metal);
    b(2.159,1.483,A+s*.33,.061,.556,.064,iron,metal);
    b(1.902,1.952,A+s*.33,.589,.06,.082,teal,metal);
  }
  emit('inRiceDisc',1.727,1.842,A,.268,.268,.565,shade(chalk,.925),linen);
  emit('inRiceDisc',1.727,1.946,A,.065,.065,.785,iron,metal);
  b(1.595,1.458,A,.012,.514,.456,chalk,linen);
  b(1.687,1.342,A,.179,.126,.782,teal,metal);
  b(1.687,1.296,A,.078,.046,.737,bronze,brass);
  b(1.557,1.345,A-.299,.101,.101,.058,red,china);
  lit(1.589,1.368,A+.143,.021,.067,.147,[.116,.535,.274],1.966);
  emit('inRiceBag',1.64,1.085,A,.207,.205,.384,ochre,linen);
  b(1.534,1.119,A,.021,.112,.159,red,linen);
  f.mark('seal orders',1.575,A,1.294);
  for(const z of [-.39,-.683,-1.883,-2.166]){
    const c=z>-1?rose:lime;
    emit('inRiceBag',1.872,.935,z,.329,.491,.298,c,linen);
    b(1.713,1.028,z,.03,.189,.154,red,linen);
    b(1.694,1.062,z,.014,.134,.044,lime,linen);
    b(1.871,1.423,z,.189,.034,.249,c,linen);
  }
  // Closed stationery bins and a stack of cut wrappers. Work light at hand
  // level, with a narrow smooth return catching fragments at the back.
  b(2.226,2.217,A,.309,.057,2.705,honey);
  b(2.106,2.149,A,.083,.074,2.574,iron,metal);
  lit(2.101,2.134,A,.071,.025,2.448,[.946,.882,.75],2.21);
  for(let j=0;j<5;j++){
    const z=-2.32+j*.392;
    b(2.237,2.274,z,.253,.358,.355,j===2?teal:shade(honey,1.33),linen);
    b(2.101,2.323,z,.02,.157,.162,paper,linen);
    b(2.09,2.51,z,.035,.048,.132,iron,metal);
  }
  for(let j=0;j<5;j++)b(2.25,2.274+j*.048,-.269,.298,.047,.504,j%2?paper:cane,linen,(K.roll()-.5)*.114);
  // Narrow return rack and hanging cloth samples above the clean-up area.
  b(2.301,1.798,-3.313,.112,.158,1.31,walnut);
  for(const [v,h,c] of [[-3.742,.592,teal],[-3.366,.419,rose],[-2.972,.393,lime]]){
    b(2.213,1.832,v,.206,.052,.062,bronze,brass);
    b(2.161,1.86-h,v,.047,h,.249,c,linen);
    b(2.129,1.911-h,v,.021,.022,.252,shade(c,.478),linen);
    b(2.128,1.962-h,v,.021,.023,.248,shade(c,1.43),linen);
  }
}
function receiving(f,K){
  const {b,emit,cyl,lit}=K;
  // Continuous loading court at floor level. Narrow drain along the outer
  // edge catches water from the canopy, away from the unsealed store.
  b(0,-.122,-5.937,5.174,.122,2.57,pewter,stone|192);
  b(0,-.105,-7.331,5.16,.102,.203,iron,metal);
  for(let j=-19;j<=19;j++)b(.131*j,-.003,-7.328,.089,.007,.186,steel,metal);
  for(const s of [-1,1]){
    b(s*1.087,.001,-5.925,.044,.005,2.554,ochre,linen);
    b(s*2.416,0,-6.819,.111,3.121,.114,teal,metal);
    b(s*2.416,.004,-6.819,.204,.123,.21,steel,metal);
    b(s*2.416,2.956,-5.761,.114,.154,2.336,teal,metal);
    b(s*2.416,.398,-6.819,.12,.181,.13,ochre,metal);
    b(s*2.416,.705,-6.819,.12,.156,.13,ochre,metal);
    b(s*1.133,3.048,-5.757,.089,.072,2.362,iron,metal);
    b(s*1.753,3.251,-4.774,1.042,.139,.124,steel,metal);
  }
  b(0,3.112,-5.889,5.187,.081,2.588,shade(teal,1.359),metal);
  for(let j=-9;j<=9;j++)b(.28*j,3.193,-5.887,.045,.036,2.591,teal,metal);
  b(0,3.018,-7.163,5.224,.184,.124,teal,metal);
  b(0,2.988,-7.233,5.264,.088,.133,iron,metal);
  cyl(-2.485,0,-7.128,.146,3.057,steel);
  for(const y of [.173,2.44,2.961])cyl(-2.485,y,-7.128,.166,.06,iron);
  b(0,3.028,-5.68,1.123,.089,.23,iron,metal);
  lit(0,2.992,-5.68,.953,.038,.154,[1,.864,.71],2.443);
  // Folded roller door, dry-dock hanging delivery manifest and receipt clip.
  b(0,2.731,-4.796,2.383,.292,.321,steel,metal);
  for(let j=0;j<4;j++)b(0,2.451+j*.071,-4.74,2.232,.061,.086,pewter,metal);
  b(1.756,1.447,-4.718,1.091,.804,.102,walnut);
  for(const x of [1.511,2.012]){
    b(x,1.522,-4.782,.372,.629,.037,paper,linen);
    b(x,2.092,-4.81,.133,.123,.037,bronze,brass);
    for(let j=0;j<4;j++)b(x,1.698+j*.084,-4.805,.229,.019,.012,j===3?red:steel,linen);
  }
  // Sack trolley with dual wheel flanges, dropout handle and strapped load.
  for(const x of [1.417,2.022]){
    for(const z of [-5.119,-6.083]){
      emit('inRiceDisc',x,0,z,.187,.187,.084,ink,metal,PI/2);
      emit('inRiceDisc',x,.055,z,.077,.077,.097,steel,metal,PI/2);
      b(x,.108,z,.046,.119,.061,steel,metal);
    }
    b(x,.213,-5.015,.051,.961,.058,teal,metal);
  }
  b(1.716,.201,-5.633,.829,.083,1.418,teal,metal);
  b(1.718,1.146,-5.016,.671,.067,.069,iron,metal);
  b(1.716,.584,-5.014,.638,.049,.052,pewter,metal);
  for(const z of [-5.417,-6.007])stack(K,1.716,.284,z,3,.739,.551,z< -6?paper:lime,red);
  for(const x of [1.482,1.946]){
    b(x,.228,-6.322,.047,.547,.026,red,linen);
    b(x,.754,-5.689,.046,.017,1.274,red,linen);
    b(x,.264,-5.048,.046,.503,.017,red,linen);
  }
  f.mark('receive sacks',1.702,-6.281,.764);
  // Floor scale with wall readout at the opposite return. Empty platform
  // beside the trolley shows where arriving bags are checked.
  b(-1.723,0,-5.554,1.023,.101,1.247,iron,metal);
  b(-1.723,.101,-5.554,1.04,.05,1.253,steel,metal);
  for(const x of [-1.402,-2.044])b(x,.151,-4.985,.05,1.052,.069,pewter,metal);
  b(-1.721,1.102,-4.986,.762,.194,.143,iron,metal);
  lit(-1.772,1.158,-5.072,.449,.093,.032,[.124,.518,.297],1.79);
  b(-1.442,1.167,-5.066,.079,.072,.039,red,china);
  f.mark('check incoming weight',-1.723,-5.554,.151);
  // Dedicated rinse basin on the dry side of the rear doorway. All wet
  // equipment is behind the bench rather than among the open samples.
  b(1.989,.017,-3.857,.692,.705,.823,pewter,metal);
  b(1.989,.722,-3.857,.727,.111,.886,chalk,china);
  b(1.989,.834,-3.857,.537,.004,.713,steel,metal);
  for(const x of [1.661,2.311])b(x,.833,-3.857,.068,.081,.864,chalk,china);
  for(const z of [-4.256,-3.458])b(1.986,.833,z,.586,.076,.073,chalk,china);
  cyl(2.272,.912,-3.863,.043,.298,steel);
  b(2.16,1.174,-3.863,.232,.04,.044,steel,metal);
  cyl(2.056,1.116,-3.863,.04,.073,steel);
  cyl(2.287,.093,-2.822,.043,1.537,honey);
  b(2.275,.028,-2.804,.124,.144,.456,shade(cane,.677),linen);
  b(2.289,.156,-2.806,.145,.064,.483,teal,metal);
  b(2.317,1.274,-2.821,.129,.065,.264,steel,metal);
  emit('inRiceTub',1.663,0,-2.949,.499,.431,.507,teal,metal);
  cyl(1.663,.344,-2.949,.41,.023,steel);
  f.mark('cleaning station',1.723,-3.826,.85);
  f.mark('clear aisle',0,.517,.012);
}
