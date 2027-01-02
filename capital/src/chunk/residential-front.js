import {lay,MESH} from '../meshes.js';
import {kit,wood,linen,brass,stone,metal,china,glow,ink,bronze,paper,porcelain,
  rust,steel,walnut,honey,mist,lamp,green,blue,shade} from './room-kit.js';

// Inlaid half-sun over the old lintel. Alternating shades of glazed tile
// sit just inside the stone reveal, with brass dividers between the tiles.
function sunburst(){
  if(MESH.inSunTile0)return;
  const sets=[[],[],[]];
  const edge=t=>[.5*Math.cos(t),Math.sin(t),0], origin=[0,0,0];
  for(let j=0;j<9;j++){
    const at=u=>edge(Math.PI*(j+u)/9);
    for(const [lo,hi,slot] of [[0,.046,2],[.046,.954,j%2],[.954,1,2]]){
      const p=at(lo),q=at(hi);
      sets[slot].push({P:[origin,p,p,q],N:Array(4).fill([0,0,1])});
    }
  }
  sets.forEach((list,i)=>lay('inSunTile'+i,list));
}

// Opening limits in the hand of the workstation. The near edges of the
// window jambs sit outside the operator's seated view. The other bay
// contains the small, through-wall receiver modelled in operator.js.
//                         desk edges   sill  head   return edges    sill  head
const fronts={
  city:   [[1.53,3.76, .94,2.22],[-3.81,-2.81,1.28,2.22],[.24,.23,.215],ink,rust],
  town:   [[1.58,3.61, .85,2.14],[-3.75,-2.73, .98,2.14],[.65,.475,.305],walnut,blue],
  suburb: [[1.47,3.82, .79,2.33],[-3.86,-2.77, .86,2.33],[.32,.392,.323],paper,[.27,.065,.032]],
  towers: [[1.39,3.99, .41,2.53],[-3.98,-2.62, .41,2.53],[.385,.34,.29],ink,bronze],
  future: [[1.47,3.87, .66,2.47],[-3.84,-2.66, .78,2.47],[.57,.595,.51],green,[.16,.29,.235]]
};
export function residentialFront(f,S,K,world){
  const {biome,flip:F}=S;
  const town=biome==='town', house=biome==='suburb', city=biome==='city',
    tower=biome==='towers', garden=biome==='future';
  const [desk,side,wall,frame,paint]=fronts[biome]||fronts.city;
  const door=S.offset*F, box=-2.154, sill=town||house?paper:mist;
  const trim=town||house?wood:metal, depth=f.ramp.rise+.25;
  const b=(x,y,z,w,h,d,c,m=wood,r=0)=>K.b(x*F,y,z,w,h,d,c,m,r*F);
  const mesh=(id,x,...p)=>K.emit(id,x*F,...p);
  const light=(x,...p)=>K.lit(x*F,...p);
  const pot=(x,...p)=>K.plant(x*F,...p);
  const section=(l,r,lo=0,hi=2.56)=>{
    if(r-l<=0||hi-lo<=0)return;
    const x=(r+l)/2,w=r-l;
    b(x,lo,3.46,w,hi-lo,.28,wall,house?wood:stone);
    // Keep the inner lining continuous with the room's returns.
    b(x,lo,3.312,w,hi-lo,.016,S.wall,stone);
    if(house)for(let y=lo+.13;y<hi;y+=.142)
      b(x,y,3.612,w,.01,.026,shade(wall,.55));
  };
  const windowBay=([l,r,lo,hi],work)=>{
    const x=(l+r)/2,w=r-l;
    section(l,r,0,lo);section(l,r,hi);
    b(x,lo-.047,3.501,w+.123,.07,.469,sill,stone);
    for(const y of [lo+.023,hi-.069])b(x,y,3.455,w,.046,.144,frame,trim);
    for(const p of [l+.028,r-.028]){
      b(p,lo,3.462,.056,hi-lo,.165,frame,trim);
      b(p,lo+.022,3.554,.026,hi-lo-.044,.024,tower?bronze:shade(frame,1.25),tower?brass:trim);
    }
    if(house||town||city){
      // High transom with small divided lights and a clear picture sash.
      const y=hi-(town?.21:.298), count=house?6:city?3:4;
      b(x,y,3.454,w,.046,.132,frame,trim);
      for(let i=1;i<(work?count:3);i++)
        b(l+i*w/(work?count:3),y+.046,3.454,.024,hi-y-.092,.066,frame,trim);
      if(!work)b(x,lo+.04,3.454,.036,y-lo-.04,.09,frame,trim);
      if(house&&work)for(const q of [-1,1])b(x+q*.77,lo+.04,3.454,.042,y-lo-.04,.077,frame,wood);
    }
    if(city||tower){
      // Partially lowered venetian shades on the service side only.
      for(let i=0;i<(work?3:11);i++)
        b(x,hi-.082-i*.065,3.347,w-.068,.041,.049,tower?paper:mist,metal);
      for(const p of [l+.13,r-.13])b(p,hi-(work?.25:.77),3.369,.008,work?.19:.71,.009,steel,linen);
    }else{
      // Gathered cloth clears the hatch, the desk and the sash hardware.
      b(x,hi+.003,3.261,w+.15,.022,.023,bronze,brass);
      for(const p of [l,r])for(let j=0;j<(work?6:4);j++)
        b(p+(p===l?1:-1)*(.043*j-.02),lo+.08,3.274,.045,hi-lo-.074,
          .07+.026*(j%2),shade(garden?mist:paper,j%2?.865:1),linen);
    }
  };
  section(-4.2,side[0]);windowBay(side,false);section(side[1],box-.35);
  section(box-.35,box+.35,0,.942);section(box-.35,box+.35,1.574);
  section(box+.35,door-1.06);section(door+1.06,desk[0]);
  windowBay(desk,true);section(desk[1],4.2);
  for(const q of [-1,1]){
    const edge=door+q*1.06,x=(edge+q*4.2)/2,w=Math.abs(edge-q*4.2);
    b(x,-depth,3.564,w,depth+.174,.185,shade(wall,.58),stone);
    b(x,.17,3.625,w,.041,.096,frame,trim);
    b(x,0,3.291,w,.135,.034,shade(frame,.85),trim);
  }
  // Replace the green shop fascia with a continuous residential spandrel.
  b(0,2.644,3.645,8.4,.609,.105,wall,house?wood:stone);
  b(0,3.166,3.716,8.41,.037,.09,shade(frame,1.13),trim);

  // Receiver throat, rain hood and fold-down landing shelf. Keep the actual
  // drawer front and the small lights of the operator's equipment exposed.
  for(const q of [-1,1]){
    const x=box+q*.378;
    b(x,.894,3.502,.061,.741,.399,frame,trim);
    b(x,.695,3.686,.044,.173,.182,steel,metal);
    b(x,.829,3.828,.043,.047,.463,steel,metal);
    b(x,.903,3.919,.035,.046,.434,frame,metal);
  }
  b(box,.87,3.857,.828,.044,.559,frame,metal);
  b(box,.915,3.951,.682,.007,.328,steel,metal);
  for(const q of [-1,1])b(box+q*.232,.923,3.957,.034,.003,.214,honey,metal);
  b(box,1.583,3.664,.863,.063,.464,frame,metal);
  light(box,1.568,3.841,.465,.016,.025,lamp,1.12);

  // The public ramp joins a shallow threshold. Park both door leaves
  // outside the 1.73 m approach, with working-height pull bars and hinges.
  b(door,0,3.477,2.12,.018,.218,steel,metal);
  const swinging=town||house;
  for(const q of [-1,1]){
    const x=door+q*1.049;
    b(x,0,3.462,.118,2.56,.333,frame,trim);
    b(x,.024,3.274,.152,2.496,.065,shade(frame,1.28),trim);
    if(swinging){
      b(x,.058,4.119,.073,2.322,1.008,paint,wood);
      for(const z of [3.686,4.544])b(x-q*.042,.064,z,.022,2.306,.13,shade(paint,1.3));
      for(const y of [.106,.846,2.203])b(x-q*.044,y,4.119,.026,.126,.736,shade(paint,1.24));
      for(const y of [.31,1.275,2.153])mesh('cyl',x-q*.031,y,3.638,.045,.151,.045,bronze,brass);
      for(const y of [.956,1.22])b(x-q*.081,y,4.489,.085,.034,.035,bronze,brass);
      mesh('cyl',x-q*.121,.942,4.489,.031,.315,.031,bronze,brass);
    }else{
      // Telescoping leaves run in two tracks over the fixed side jambs.
      for(let j=0;j<2;j++){
        const u=x+q*(.112+.107*j),v=3.657+.085*j;
        b(u,.023,v,.518,2.37,.061,shade(paint,1-.24*j),tower?wood:metal);
        b(u,.092,v+.038,.416,.139,.019,shade(frame,1.2),metal);
        b(u-q*.222,.044,v+.041,.024,2.322,.028,tower?bronze:frame,metal);
      }
      const u=x-q*.086;
      for(const y of [.849,1.463])b(u,y,3.726,.034,.04,.102,steel,metal);
      mesh('cyl',u,.83,3.781,.036,.69,.036,tower?bronze:mist,brass);
    }
  }
  const lintel=2.408;
  b(door,lintel,3.46,2.12,2.56-lintel,.28,shade(wall,.94),stone);
  b(door,lintel-.012,3.478,2.28,.101,.393,frame,trim);
  if(!swinging)b(door,2.399,3.71,3.158,.087,.216,frame,metal);
  // A small, unlettered residential entry station. Shop signs use their
  // own atlas elsewhere in the street.
  const bell=door+(town?1.262:1.396), face=town?3.952:house?3.642:3.82;
  b(bell,1.147,face,.139,.31,.092,swinging?bronze:ink,swinging?brass:metal);
  b(bell,1.316,face+.051,.109,.11,.017,shade(ink,.6),metal);
  mesh('inFruit',bell,1.341,face+.061,.058,.058,.029,steel,china);
  for(let j=0;j<3;j++)b(bell,1.249+j*.019,face+.05,.079,.007,.014,steel,metal);
  light(bell,1.183,face+.053,.049,.032,.017,garden?[.3,.975,.82]:lamp,1.47);

  if(town){
    // Limewashed stone portal with dressed voussoirs and an old timber
    // transom, contrasting shutters and one herb ledge.
    for(const q of [-1,1]){
      const x=door+q*1.225;
      for(let i=0;i<8;i++)b(x,i*.253,3.734,.24+(i%2)*.081,.247,.372,
        shade(paper,.64+K.roll()*.198),stone);
      b(x,1.985,3.728,.377,.117,.442,paper,stone);
      b(x,-depth,3.726,.369,depth+.222,.44,shade(paper,.626),stone);
    }
    sunburst();
    for(const [i,c] of [blue,green,bronze].entries())
      mesh('inSunTile'+i,door,2.47,3.923,1.843,.317,.012,c,i===2?brass:china);
    b(door,2.402,3.767,2.097,.071,.352,walnut);
    b(door,2.467,3.94,1.948,.022,.037,bronze,brass);
    mesh('inArch',door,2.091,3.785,2.614,.886,.433,paper,stone);
    mesh('inArch',door,2.089,3.821,2.376,.808,.298,shade(paper,.64),stone);
    b(door,2.808,3.974,.218,.231,.133,shade(paper,.88),stone);
    for(const x of [1.517,3.81]){
      b(x,.814,3.685,.388,1.384,.081,blue);
      for(let i=0;i<14;i++)b(x,.92+i*.084,3.738,.324,.059,.031,shade(blue,1.38));
      for(const y of [.909,2.008])b(x,y,3.765,.382,.033,.019,ink,metal);
    }
    b(-3.271,.705,3.769,1.061,.234,.292,rust,china);
    b(-3.271,.903,3.766,1.108,.061,.343,shade(rust,1.42),china);
    for(const x of [-3.522,-3.106])pot(x,.961,3.768,x<-3.3?.335:.224,walnut);
    const x=-1.666;
    b(x,2.221,3.859,.047,.055,.538,ink,metal);
    mesh('cyl',x,2.09,4.054,.025,.168,.025,ink,metal);
    mesh('inShade',x,2.015,4.054,.284,.135,.284,bronze,brass);
    light(x,1.806,4.054,.123,.225,.123,lamp,1.77);
    b(x,1.779,4.054,.187,.046,.187,ink,metal);
    for(const q of [-1,1])b(x+q*.073,1.807,4.128,.018,.216,.018,ink,metal);
  }else if(house){
    // The gable bears on paired timber posts seated in stone piers.
    mesh('gable',door,2.562,4.371,1.774,.745,3.882,shade(walnut,.65),wood,Math.PI/2);
    mesh('gable',door,2.567,5.266,.047,.713,3.762,paper,wood,Math.PI/2);
    mesh('gable',door,2.569,5.295,.023,.592,3.247,shade(wall,.76),wood,Math.PI/2);
    b(door,2.404,4.395,3.878,.163,1.688,paper);
    b(door,2.377,5.161,3.994,.071,.178,walnut);
    for(let i=-4;i<=4;i++)b(door+i*.325,2.538,5.337,.066,.63-.115*Math.abs(i),.102,paper);
    for(const q of [-1,1]){
      const x=door+q*(q<0?1.196:1.537);
      b(x,-depth,4.821,.44,depth+.576,.455,steel,stone);
      for(let j=0;j<5;j++)
        b(x,j*.126,4.823,j%2?.479:.462,.12,.467,shade(mist,.59+.08*(j%3)),stone);
      b(x,.624,4.82,.537,.087,.545,paper,stone);
      mesh('taper',x,.708,4.82,.308,1.585,.308,paper,wood);
      for(const y of [.719,2.27])b(x,y,4.82,.348,.134,.348,shade(paper,.88));
      b(x,2.327,4.348,.214,.079,1.605,walnut);
    }
    for(const q of [-1,1]){
      const x=door+q*.967;
      b(x,2.174,4.803,.034,.242,.034,ink,metal);
      mesh('inShade',x,2.111,4.803,.26,.106,.26,bronze,brass);
      light(x,1.97,4.803,.123,.148,.123,lamp,1.45);
    }
    // Continue the landing across to the ramp cheek.
    b(1.167,-depth,4.247,.407,depth-.013,1.286,shade(walnut,.87));
    b(-1.532,-depth,4.25,.504,depth-.016,1.292,shade(walnut,.915));
    // Raised porch to the right of the ramp, with a backless boot bench.
    b(2.779,-depth,4.25,2.837,depth-.072,1.3,shade(walnut,.84));
    for(let j=0;j<8;j++)b(2.779,-.073,3.681+j*.162,2.841,.064,.156,shade(honey,.81+.038*(j%3)));
    for(const x of [2.177,3.203])b(x,-.01,4.089,.113,.406,.397,walnut);
    for(let j=0;j<4;j++)b(2.69,.39,3.93+j*.101,1.353,.057,.094,honey);
    pot(3.825,-.007,4.287,.667,rust);
  }else if(tower){
    // Limestone returns, oiled bronze fins and deep, indirectly lit soffit.
    b(door,2.544,4.31,4.337,.218,1.433,shade(ink,.7),metal);
    b(door,2.725,4.31,4.439,.064,1.538,bronze,brass);
    for(let i=0;i<12;i++)b(door,2.508,3.81+i*.102,4.196,.042,.091,walnut);
    for(const q of [-1,1]){
      const x=door+q*(q<0?1.253:1.664);
      light(door+q*1.103,2.493,4.3,.024,.019,1.166,lamp,1.28);
      b(x,-depth,4.692,.381,depth+2.523,.357,shade(ink,1.42),stone);
      for(let j=-2;j<3;j++)b(x+.076*j,.078,4.899,.033,2.462,.087,bronze,brass);
      b(x,-depth,4.711,.467,depth+.106,.487,steel,metal);
      light(x-q*.193,.229,4.763,.018,1.955,.032,lamp,1.31);
    }
    // Angled privacy screen intercepts oblique views into the suite.
    b(1.097,-depth,4.306,.191,depth+.119,1.033,ink,stone);
    for(let j=0;j<6;j++)b(1.102,.116,3.979+j*.131,.051,2.39,.162,
      shade(walnut,.934+.089*j),wood,.498);
    for(let i=0;i<9;i++)b(-3.914+i*.145,.459,3.682,.039,2.087,.215,shade(bronze,.61),brass,.57);
    for(const x of [1.489,3.853])b(x,.463,3.691,.053,2.128,.228,bronze,brass);
    b(2.684,.918,3.694,2.396,.036,.055,bronze,brass);
    b(-3.289,2.674,3.718,1.219,.428,.061,ink,metal);
    for(let j=0;j<9;j++)b(-3.799+j*.127,2.705,3.76,.054,.364,.082,bronze,brass);
  }else if(garden){
    if(world)viaductGarden(f,S,K,world);
    // A 2 mm joint keeps neighbouring ribs from sharing a visible face.
    for(let i=0;i<3;i++){
      const x=door+(i-1)*.876;
      mesh('inLintel',x,2.462,4.231,.874,.532,1.323,shade(paint,1+i*.188),metal);
      mesh('inLintel',x,2.461,4.922,.874,.563,.1,porcelain,metal);
    }
    for(const q of [-1,1]){
      const x=door+q*1.297;
      b(x,2.419,4.229,.115,.08,1.49,green,metal);
      light(x,2.402,4.422,.041,.024,.845,[.669,1,.821],1.32);
      mesh('cyl',x,-depth,4.801,.121,depth+2.454,.121,porcelain,metal);
      mesh('cyl',x,-depth,4.801,.177,depth+.271,.177,green,metal);
    }
    b(2.919,-depth,3.929,2.53,depth+.334,.641,shade(wall,.688),stone);
    b(2.919,.328,3.929,2.594,.062,.692,paint,metal);
    b(2.919,.391,3.929,2.418,.031,.533,shade(walnut,.44),stone);
    pot(1.986,.415,3.887,.545,rust);
    pot(3.791,.415,3.897,.797,green);
    // A low succulent carpet spills over the coping between taller pots.
    for(let j=0;j<14;j++){
      const x=2.29+.08*j,z=4.061+.119*Math.cos(j*4);
      const c=shade([.113,.275,.061],.679+.71*K.roll());
      mesh('inFruit',x,.418,z,.297,.106+.126*K.roll(),.329,c,linen);
      if(j%3===1){
        const l=.083+.19*K.roll();
        b(x,.456-l,4.292,.024,l,.024,green);
        for(let i=0;i<4;i++)
          mesh('inBlade',x+.056*(i%2-.5),.435-i*l/3,4.308,.103,.079,.194,c,linen,1.3+i%2*3);
      }
    }
    for(let j=0;j<6;j++)b(-3.721+j*.165,.783,3.816,.045,1.818,.312,shade(paint,1+j*.074),metal,-.621);
    for(let j=0;j<7;j++)b(2.608,2.379,3.682+j*.117,2.614,.147,.052,shade(paint,1.48),metal);
    for(const x of [1.45,3.766])b(x,2.324,4.036,.077,.061,.917,green,metal);
  }else{
    // Inexpensive infill unit. Folded steel, visible risers and a mail bank.
    b(door,2.509,4.043,3.193,.125,.992,ink,metal);
    b(door,2.625,4.051,3.261,.062,1.047,rust,metal);
    for(let j=-3;j<=3;j++)b(door+j*.429,2.681,4.038,.043,.054,.986,steel,metal);
    light(door,2.488,4.327,1.404,.034,.07,[.985,.772,.561],1.73);
    for(const x of [-3.994,3.998]){
      mesh('cyl',x,-depth,3.693,.092,depth+3.26,.092,steel,metal);
      for(let j=0;j<5;j++)b(x,.239+j*.69,3.691,.152,.043,.212,ink,metal);
    }
    b(-3.284,.278,3.703,1.061,.827,.217,ink,metal);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=-3.624+i*.341,y=.298+j*.197;
      b(x,y,3.818,.324,.186,.047,shade(steel,.69+K.roll()*.49),metal);
      b(x,y+.104,3.844,.238,.034,.012,ink,metal);
      b(x+.072,y+.049,3.847,.073,.031,.01,i===1&&j===1?honey:mist,linen);
    }
    for(let i=0;i<6;i++)b(-3.703+i*.17,1.274,3.64,.019,.988,.037,ink,metal);
    b(2.62,.931,3.74,2.218,.057,.188,ink,metal);
    for(let i=0;i<3;i++)b(2.62,1.027+i*.077,3.785,2.214,.047,.112,steel,metal);
    for(const x of [1.567,3.674])b(x,.941,3.799,.041,.294,.087,rust,metal);
    b(2.621,.911,3.719,2.278,.046,.329,ink,metal);
    pot(1.895,.958,3.634,.348,rust);
    pot(2.221,.958,3.646,.214,steel);
    b(3.536,1.407,3.346,.008,.693,.008,shade(mist,.428),linen);
    mesh('inFruit',3.536,1.361,3.346,.032,.062,.032,walnut);
    for(let i=0;i<15;i++)b(-3.81+i*.147,2.704,3.707,.066,.407,.117,shade(ink,1.32),metal,.491);
  }

  if(house||tower){
    const x=door-(house?1.196:1.253),z=house?5.001:4.964;
    // Paired status lights lead the incoming carrier past the near post.
    b(x,1.056,z,.155,.188,.062,ink,metal);
    light(x,1.113,z+.038,.094,.044,.018,[.16,.76,.52],1.88);
    light(box-.377,1.155,3.709,.028,.071,.014,[.16,.76,.52],1.88);
  }
}

// Find the rail pier in front of the Canopy house, if this seed has one.
// The planted shoulder stops before the kerb. Its apron stays beyond the
// doorway route, clear of the delivery court and clear of the tracks above.
function viaductGarden(f,S,K,world){
  if(!MESH.fvine0||!MESH.leafClose0)return;
  const D=world.data, F=S.flip;
  let support;
  for(const d of world.draws){
    if(d.mesh!=='box'||d.tenant)continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(Math.abs(D[i+4]-1.9)>.03||Math.abs(D[i+6]-2.6)>.03||D[i+1]>f.y)continue;
      const top=D[i+1]+D[i+5]-f.y;
      if(top<4.5||top>5.2)continue;
      const [u,v]=f.local(D[i],D[i+2]), yaw=D[i+3]-f.a-Math.PI/2;
      if(Math.abs(u)>1.7||v<11.45||v>14.5||Math.cos(yaw)<.997)continue;
      support={u,v,yaw,top,index:i};
      break;
    }
    if(support)break;
  }
  if(!support)return;
  const {u,v,yaw,top}=support;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(x,z)=>[u+F*x*c+z*s,v+z*c-F*x*s];
  const [px,pz]=f.at(u,v);
  // Reject another street object in the narrow strip we would occupy.
  for(const d of world.draws){
    if(d.mover||d.mesh==='land')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(i===support.index||D[i+1]+D[i+5]<f.y+.04||D[i+1]>f.y+3.97)continue;
      const span=4.26+.5*(D[i+4]+D[i+6]);
      if(Math.abs(D[i]-px)>span||Math.abs(D[i+2]-pz)>span)continue;
      const [a,b]=f.local(D[i],D[i+2]);
      const x=((a-u)*c-(b-v)*s)*F,z=(b-v)*c+(a-u)*s;
      const angle=D[i+3]-f.a-yaw,C=Math.abs(Math.cos(angle)),T=Math.abs(Math.sin(angle));
      const w=(C*D[i+4]+T*D[i+6])*.5,h=(C*D[i+6]+T*D[i+4])*.5;
      if(x+w>=-1.7&&x-w<=3.45&&z+h>=-2.45&&z-h<=.67)return;
    }
  }
  // A separate draw bound keeps these pieces visible from along the street
  // when the doorway itself is out of shot. Reuse the city's vine models.
  const P=kit(f,127,S);
  const piece=(id,x,y,z,w,h,d,col,mat,r=0,near=126)=>{
    const [X,Z]=at(x,z);
    P.emit(id,X,y,Z,w,h,d,col,mat,yaw+r*F,mat===glow?1.25:undefined,near);
  };
  const slab=(...args)=>piece('box',...args);
  const cement=[.318,.343,.32], cypress=[.045,.168,.071];
  const material=15, foot=-f.ramp.rise-.16;
  const height=top-.889;
  // Rigid irrigation channels and cable trellis stand off the concrete.
  for(const x of [-1.21,1.21]){
    slab(x,.386,-1.011,.096,height-.32,.115,green,metal);
    slab(x,.424,-1.081,.037,height-.461,.034,bronze,brass);
  }
  for(let i=0;i<8;i++)slab(-1.048+i*.301,.464,-1.056,.013,height-.51,.019,steel,metal);
  for(let tier=0;tier<3;tier++){
    const y=height-1.061*tier;
    slab(0,y-.183,-1.095,2.581,.183,.331,green,metal);
    slab(0,y-.028,-1.264,2.602,.057,.041,shade(cement,1.38),stone);
    for(let i=0;i<3;i++){
      const l=.77+P.roll()*.892,w=.907+P.roll()*.232;
      piece('fvine'+((i+tier)%2),(i-1)*.812,y+.037-l,-1.281,w,l,.75,
        shade(cypress,.51+P.roll()*.955),material,0,76);
    }
  }
  // The street-facing planter returns around the pier. Its timber seat
  // faces the pedestrian path and leaves space under the foliage.
  slab(0,foot,-1.318,2.933,.584-foot,.727,cement,stone);
  slab(0,.568,-1.318,2.973,.06,.759,mist,stone);
  slab(0,.625,-1.317,2.861,.025,.658,shade(walnut,.37),stone);
  for(const x of [-1.19,0,1.19]){
    slab(x,foot,-1.858,.113,.292-foot,.427,green,metal);
    slab(x,.292,-1.882,.103,.047,.535,ink,metal);
  }
  for(let j=0;j<5;j++)slab(0,.339,-1.726-j*.09,2.789,.064,.08,shade(honey,.71+j*.063),wood);
  // Under-seat strip lights the edge of the pedestrian path.
  for(const q of [-1,1])slab(q*.586,.312,-2.075,.984,.027,.019,lamp,glow);
  for(let i=0;i<7;i++)piece('gbush',.394*(i-3),.564,-1.381,.566,.407+.451*P.roll(),.481,
    i===4?[.452,.179,.082]:shade(cypress,.674+P.roll()),material,P.roll()*6,76);
  const tx=2.293,tz=-.631;
  piece('cyl',tx,foot,tz,1.729,.484-foot,1.729,cement,stone);
  piece('cyl',tx,.48,tz,1.792,.102,1.792,mist,stone);
  piece('cyl',tx,.579,tz,1.593,.029,1.593,shade(walnut,.382),stone);
  piece('leaf',tx,.565,tz,2.923,3.14,2.742,[.094,.232,.062],material,.66,148);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    piece('gbush',tx+.56*Math.cos(a),.529,tz+.56*Math.sin(a),.497,.351+.454*P.roll(),
      .412,i===5?[.638,.217,.081]:shade(cypress,.524+P.roll()),material,a,75);
  }
  const [x,z]=f.at(...at(.737,-.983));
  for(const [id,group] of P.groups){
    group.bounds={x,y:f.y+1.95,z,r:4.43};
    K.groups.set('railGarden:'+id,group);
  }
}
