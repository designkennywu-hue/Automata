// Civilian courier fleet workshop. An independent steel-framed tenancy
// occupies the west flank of H5, inside the existing vaulted shell.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,wood,metal,stone,brass,china,linen,ink,blue,steel,bronze,mist,paper,porcelain} from './room-kit.js';
import {MESH,lay} from '../meshes.js';
import {skin,quad} from './under-base.js';

const {abs,PI,sin,cos,hypot}=Math;
const cream=[.716,.719,.649],cool=[.642,.838,1],slate=[.095,.115,.129],zinc=[.335,.374,.367],
  sea=[.049,.247,.261],aqua=[.059,.536,.566],lemon=[.897,.486,.032],saffron=[.963,.277,.036],
  red=[.581,.044,.028],line=[1,.741,.264],ice=[.042,.85,.947];
const bay=3.85,centre=-2.4,front=3.6,back=-8.4,half=8.55;

function locate(w){
  // Never place a shop on a bare runway if the parent hangar moves.
  let slab,vault;
  const D=w.data;
  for(const d of w.draws){
    if(d.mover||d.tenant||(d.mesh!=='box'&&d.mesh!=='wdvault'))continue;
    if(d.r&&hypot(d.x-386,d.y-330,d.z-6102)>d.r+36)continue;
    for(let i=12*d.first,end=i+12*d.count;i<end;i+=12){
      if(abs(D[i]-386)>.01||abs(D[i+2]-6102)>.01||abs(D[i+3])>.001||abs(D[i+6]-54)>.01)continue;
      if(d.mesh==='box'&&abs(D[i+4]-73.6)<.01&&abs(D[i+5]-.3)<.01&&abs(D[i+1]-329.9)<.01)slab=i;
      if(d.mesh==='wdvault'&&abs(D[i+4]-80)<.01&&abs(D[i+5]-33)<.01)vault=true;
    }
  }
  if(vault&&slab!==undefined)return frame(D[slab]-24,D[slab+1]+D[slab+5],D[slab+2]+17.6,0);
}

// The six expansion joints beyond the existing apron plate are open to
// the cable void. Give carts a continuous deck, flush with each higher lip.
// Use separate draw bounds from the room inside the hangar.
function transfer(f,K,stations){
  const {b,emit}=K;
  const plates=[[372.3,6244.7,330.014],[372.3,6234.8,330.014],[372.3,6185.2,330.014],
    [372.3,6174.624,330.014],[365.85,6161.024,329.943],[365.85,6143.876,329.975]];
  for(const [x,z,h] of plates){
    const y=h-f.y,v=z-f.z,u=x-f.x;
    b(u,y-.119,v,3.47,.119,1.311,slate,metal|128);
    for(const q of [-1,1]){
      b(u+q*1.361,y,v,.092,.008,1.296,lemon,metal);
      for(const s of [-1,1])b(u+q*1.563,y+.001,v+s*.478,.107,.012,.107,zinc,metal);
    }
  }
  // Painted edges stop at the runway markings, crossing plates and
  // corners. Their heights follow the individual concrete pours.
  for(const [x,z0,z1,y] of [[372.3,6245.39,6263.38,329.961],[372.3,6235.5,6244,330],
    [372.3,6214,6219.5,329.98],[372.3,6220.81,6231.7,329.98],
    [372.3,6188.13,6209.12,330],[372.3,6175.33,6184.5,330],[372.3,6170.92,6173.91,329.926],
    [365.85,6161.73,6163.29,329.926],[365.85,6144.61,6160.31,329.926],
    [365.85,6131.57,6143.19,329.961]]){
    for(const s of [-1,1])b(x-f.x+1.36*s,y-f.y-.006,(z0+z1)*.5-f.z,.092,.014,z1-z0,lemon,metal);
  }
  const bend=Math.atan2(372.3-365.85,6170.92-6163.29);
  for(const q of [-1,1])b(369.075-f.x+q*1.36,329.92-f.y,6167.105-f.z,.092,.014,10.047,lemon,metal,bend);
  const bottom=329.947-f.y;
  emit('inRamp',bay,bottom,10.621,3.189,-bottom,2.447,zinc,metal);
  for(const q of [-1,1]){
    emit('inRamp',bay+q*1.36,bottom,10.621,.091,-bottom+.013,2.447,lemon,metal);
    emit('inRamp',bay+q*1.633,bottom,10.621,.078,-bottom+.03,2.447,ink,metal);
    b(bay+q*1.36,.002,6.61,.092,.008,5.56,lemon,metal);
    b(8.514+q*.66,.002,7.96+q*1.36,6.43+q*1.32,.008,.09,lemon,metal);
    b(11.7+q*1.32,.002,2.76,.09,.008,10.36+q*2.68,lemon,metal);
    b(7.372-q*.66,.012,centre+q*1.32,8.78-q*1.32,.009,.089,lemon,metal);
  }
  // The lengthwise joints move with the concrete pours. Recess steel
  // bearing plates beneath the marked lane so a joint cannot run between
  // the cart wheels. The returns lap over each other at different levels
  // and the cable void stays open underneath.
  const plate=(x,z,width,depth,y,a=0)=>
    b(x-f.x,y-.185-f.y,z-f.z,width,.185,depth,slate,metal|128,a);
  plate(365.85,6147.32,2.812,33.22,329.909);
  plate(369.075,6167.105,2.812,11.32,329.914,bend);
  plate(372.3,6218.48,2.812,96.48,329.909);
  // Continue to the Operations wear plate, including the short crossing
  // of the drain in front of the actual charge and locker pads.
  let left=372.3-1.406;
  for(const p of stations)if(p.site===0){
    const width=Math.min(p.width,2.812);
    left=Math.min(left,p.x-width/2);
    plate(p.x,(6266.04+p.z)/2,width,p.z-6266.04,329.912);
    // The painted pedestrian spur from the charger to dispatch is a
    // surface overlay. Support it where a joint crosses under the paint.
    if(p.role==='charge'&&abs(380-p.x)>.01)
      plate((p.x+380)/2,p.z,abs(380-p.x),1.96,329.907);
  }
  plate((left+380)/2,6266.04,380-left,2.812,329.904);
}

function shapes(){
  if(MESH.inBenchHose)return;
  const F=[];
  // Keep the binormal fixed normal to the plane of the hose. A changing
  // reference direction twists the tube where a hanging end turns up.
  function hose(points,r,sideways=false){
    const point=([x,y],z=0)=>sideways?[z,y,x]:[x,y,z];
    const rings=points.map(([x,y],i)=>{
      const [u,v]=points[i-1]||points[i],[a,b]=points[i+1]||points[i];
      const dx=a-u,dy=b-v,scale=r/hypot(dx,dy);
      return Array.from({length:7},(_,j)=>{
        const t=j*PI*2/7;
        return point([x-dy*scale*cos(t),y+dx*scale*cos(t)],r*sin(t));
      });
    });
    skin(F,rings,points.map(p=>point(p)));
  }
  hose([[-.448,.99],[-.388,.189],[-.287,.08],[-.064,.044],
    [.187,.071],[.3,.15],[.379,.302],[.454,.99]],.034);
  lay('inBenchHose',F);F.length=0;
  hose([[-.448,.003],[-.445,.598],[-.356,.792],[-.196,.929],
    [.116,.943],[.31,.871],[.435,.719],[.45,.571]],.045,true);
  lay('inRinsePipe',F);F.length=0;
  // Tapered propellers stowed off the workpiece. The edges have a
  // slight pitch and an actual tip section, visible from both sides.
  for(const q of [-1,1]){
    const profiles=[[.024,0,.177],[.139,.089,.376],[.426,-.104,.293],[.499,-.216,.076]];
    let last;
    for(const [r,v,w] of profiles){
      const row=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,t])=>[q*r,.5+.148*t+.393*(v+w*s),q*(v+w*s)]);
      if(last)for(let j=0;j<4;j++){
        const k=(j+1)%4;
        quad(F,[last[j],last[k],row[k],row[j]],[[0,0,-q],[0,1,0],[0,0,q],[0,-1,0]][j]);
      }
      if(r===.024||r===.499)quad(F,row,[q*(r>.1?1:-1),0,0]);
      last=row;
    }
  }
  lay('inPropPair',F);
}

function envelope(f,K){
  const {b,point,cyl,lit,plaque}=K;
  b(0,0,centre,17.09,.014,11.97,[.194,.215,.217],stone);
  // The back is an insulated service liner. Equipment stands clear of
  // the warm grey wall, on a plinth kept below the working surfaces.
  b(0,.014,back+.119,2*half,.724,.238,steel,stone);
  b(0,.738,back+.119,2*half,4.542,.238,cream,metal);
  b(0,2.482,back+.247,16.91,.215,.042,sea,metal);
  b(-half+.113,.014,centre,.226,5.266,11.54,mist,metal);
  b(0,5.28,centre,17.38,.234,12.19,zinc,metal|128);
  for(const u of [-6.96,4.98]){
    b(u,5.514,-4.12,2.41,.185,4.061,ink,metal);
    b(u,5.685,-4.12,2.19,.918,3.81,slate,metal);
    for(let j=0;j<6;j++)b(u,5.788+j*.113,-2.204,1.98,.055,.094,zinc,metal);
    b(u,6.603,-4.12,2.27,.103,3.897,steel,metal);
    b(u,5.575,.476,.64,.472,5.39,mist,metal);
  }
  for(const v of [-7.944,-4.591,-.213,3.274]){
    for(const s of [-1,1]){
      const x=s*8.145;
      b(x,.015,v,.243,4.911,.258,slate,metal);
      b(x,.015,v,.347,.225,.407,steel,metal);
      b(x,.24,v,.291,.749,.282,lemon,metal);
    }
    b(0,4.866,v,16.513,.429,.126,slate,metal);
    b(0,4.796,v,16.513,.071,.367,steel,metal);
    b(0,5.211,v,16.513,.069,.301,steel,metal);
  }
  // Two parallel runway beams carry a movable bridge and a compact
  // chain hoist over the service cradle. Its lower hook holds a strap.
  for(const v of [-4.602,-.248]){
    b(.006,4.442,v,16.521,.367,.191,sea,metal);
    b(.006,4.398,v,16.535,.052,.361,steel,metal);
    for(const s of [-1,1])b(s*7.918,4.226,v,.523,.178,.436,slate,metal);
    b(-2.28,4.211,v,.983,.192,.435,lemon,metal);
  }
  b(-2.28,3.843,centre,.304,.372,4.727,lemon,metal);
  b(-2.28,3.794,centre,.469,.053,4.736,ink,metal);
  b(-2.28,3.404,centre,.689,.416,.669,lemon,metal);
  for(const q of [-1,1]){
    b(-2.28+q*.353,3.454,centre,.057,.251,.464,slate,metal);
    cyl(-2.28+q*.092,2.304,centre,.032,1.129,zinc);
  }
  b(-2.28,2.192,centre,.302,.15,.212,saffron,metal);
  K.emit('inBenchHose',-2.28,1.974,centre,.191,.273,.147,steel,metal);
  for(const u of [-5.421,1.135,5.893]){
    b(u,4.392,centre,.23,.163,11.42,slate,metal);
    for(const v of [-6.194,-2.426,1.517]){
      b(u,4.55,v,.063,.743,.165,zinc,metal);
      b(u,4.249,v,.489,.164,2.827,cream,metal);
      lit(u,4.226,v,.399,.029,2.69,cool,2.16);
    }
  }
  point(-2.69,3.652,-3.64,8.79,[.819,.931,1],9.51);
  point(4.98,3.788,-4.94,8.742,[.56,.87,1],10.23);
  point(2.27,3.692,1.875,7.027,[1,.836,.693],8.91);
  point(-5.827,3.77,.487,7.93,[1,.898,.751],9.18);

  // Roll-up cargo door, oriented across the other traffic. Leave a
  // 4.1 m aperture, including clearance below the coiled door.
  for(const q of [-1,1]){
    b(8.427,.014,centre+q*3.973,.246,5.266,3.91,zinc,metal|128);
    b(8.531,.018,centre+q*2.14,.264,4.573,.197,ink,metal);
    b(8.659,.354,centre+q*2.14,.058,1.232,.219,saffron,metal);
    b(8.594,.016,centre+q*3.827,.112,.638,3.01,slate,stone);
    b(8.594,3.021,centre+q*4.05,.127,.256,3.799,sea,metal);
    for(const u of [7.674,9.196]){
      const v=centre+q*2.196;
      cyl(u,.012,v,.291,.116,slate);
      cyl(u,.125,v,.176,.975,lemon);
      cyl(u,.81,v,.179,.113,ink);
      cyl(u,1.1,v,.156,.028,mist);
    }
    lit(8.587,4.47,centre+q*1.861,.077,.147,.221,ice,2.173);
  }
  b(8.434,4.436,centre,.314,.848,4.074,slate,metal);
  for(let i=0;i<6;i++)b(8.416,3.71+i*.123,centre,.082,.116,4.097,mist,metal);
  b(8.396,3.614,centre,.201,.119,4.161,lemon,metal);
  b(8.044,4.279,centre,.664,.454,4.075,steel,metal);
  // Local isolation and manual chain beside the shutter, with a
  // maintenance card at the opposite jamb, clear of the bollards.
  b(8.269,1.037,-5.312,.071,3.361,.053,steel,metal);
  b(8.23,1.119,-5.312,.119,.529,.294,lemon,metal);
  for(const [i,c] of [red,ink,sea].entries())b(8.151,1.194+i*.149,-5.312,.074,.108,.111,c,metal);
  b(8.223,3.928,-4.842,.31,.233,.985,slate,metal);
  K.emit('inBenchHose',8.165,.797,-4.938,.184,3.254,.444,steel,metal,PI/2);
  b(8.267,1.215,.698,.066,.569,.429,blue,metal);
  b(8.226,1.271,.698,.022,.419,.361,paper,linen);
  for(let i=0;i<4;i++)b(8.212,1.339+i*.077,.704,.017,.019,.276,i===3?red:steel,metal);
  b(8.571,3.831,2.249,.091,.654,2.09,ink,metal);
  b(8.634,3.917,2.249,1.931,.489,.046,line,71,PI/2,50,190);
  f.mark('cargo shutter',8.49,centre);
  // Outer frontage with a deep sign fascia and tall open inspection
  // windows. The entrance leaf is folded away inside the right jamb.
  for(const [u,w] of [[-3,11.1],[6.85,3.4]]){
    b(u,.015,3.476,w,.964,.246,steel,stone);
    b(u,3.119,3.476,w,.556,.246,sea,metal);
    b(u,.954,3.493,w,.09,.346,zinc,metal);
    for(let i=0,n=w>4?7:2;i<=n;i++)b(u-w/2+(w-.092)*i/n+.046,1.041,3.493,.092,2.087,.177,slate,metal);
    b(u,2.694,3.493,w,.091,.158,slate,metal);
    b(u,1.422,3.495,w,.051,.165,steel,metal);
  }
  for(const s of [-1,1]){
    b(bay+s*1.298,0,3.45,.171,3.593,.439,sea,metal);
    b(bay+s*1.319,.99,3.688,.095,1.668,.089,lemon,metal);
    b(s*8.399,.033,3.526,.304,5.284,.318,slate,metal);
    b(s*8.403,5.143,centre,.282,.616,12.23,sea,metal);
  }
  for(let i=0;i<4;i++)b(5.212+i*.066,.082,2.893,.044,2.937,.914,zinc,metal);
  b(5.151,1.02,2.63,.106,.415,.039,ink,metal);
  b(bay,3.124,3.45,2.667,.471,.35,steel,metal);
  b(.003,3.536,3.506,17.157,1.764,.246,slate,metal|128);
  b(.003,5.211,3.714,17.237,.217,.288,lemon,metal);
  b(3.676,3.722,3.673,8.009,1.296,.123,sea,metal);
  plaque(3.696,3.781,3.757,4.66,31,cream);
  b(3.882,3.271,4.074,5.69,.177,1.149,slate,metal);
  lit(3.882,3.236,4.329,5.448,.038,.206,cool,2.118);
  // H5 is repeated at human scale, readable from the approach ramp.
  b(-2.442,3.684,3.67,2.737,1.426,.117,ink,metal);
  for(const u of [-3.577,-2.756])b(u,3.861,3.75,.15,1.053,.056,lemon,metal);
  b(-3.163,4.293,3.751,.811,.162,.056,lemon,metal);
  for(const h of [3.862,4.313,4.761])b(-1.781,h,3.751,.834,.146,.055,lemon,metal);
  for(const s of [-1,1])b(-1.782+s*.343,4.002+(s<0 ? .444 : 0),3.75,.148,.328,.056,lemon,metal);
  for(let k=0;k<14;k++)b(-7.973+k*.272,3.779,3.682,.122,1.152,.131,zinc,metal);
}

// A partially stripped parcel carrier on a low rolling jig. The four
// motor arms stay attached. Propellers and the top cowl are off for work.
function cradle(f,K){
  const {b,cyl,emit,lit}=K,x=-2.28,v=centre;
  b(x,.019,v,4.134,.021,3.361,slate,linen);
  for(const s of [-1,1]){
    b(x,.04,v+1.586*s,3.996,.008,.073,lemon,metal);
    b(x+1.954*s,.04,v,.078,.008,3.223,lemon,metal);
    b(x,.237,v+.41*s,1.942,.112,.111,slate,metal);
    b(x+.823*s,.213,v,.125,.402,1.105,sea,metal);
    b(x+.494*s,.818,v,.139,.072,.939,ink,linen);
    for(const t of [-1,1]){
      b(x+.818*s,.049,v+.4*t,.147,.188,.223,ink,metal);
      b(x+.829*s,.208,v+.4*t,.221,.088,.27,zinc,metal);
      b(x+.933*s,.049,v+.405*t,.085,.059,.213,saffron,metal);
      const u=x+s*.873,z=v+t*.673;
      const a=-Math.atan2(.673*t,.873*s);
      b(x+.534*s,1.177,v+.411*t,.921,.084,.112,slate,metal,a);
      b(x+.398*s,1.144,v+.307*t,.334,.136,.154,lemon,metal,a);
      cyl(u,1.091,z,.26,.091,ink);
      cyl(u,1.182,z,.21,.14,zinc);
      cyl(u,1.317,z,.179,.027,saffron);
      cyl(u,1.344,z,.094,.037,ink);
      cyl(u,1.381,z,.032,.055,mist);
      b(x+s*.49,.919,v+t*.271,.067,.272,.081,slate,metal);
    }
    b(x+s*.494,.888,v,.093,.068,.846,mist,metal);
  }
  b(x,.601,v,1.93,.144,1.128,steel,metal);
  b(x,.745,v,1.971,.073,1.159,lemon,metal);
  b(x,1.046,v,.926,.172,.646,cream,china);
  b(x,1.209,v,.813,.148,.588,sea,china);
  b(x,1.351,v,.638,.018,.432,ink,metal);
  for(const q of [-1,1]){
    b(x+.362*q,1.357,v,.067,.108,.517,cream,china);
    b(x+.23*q,1.363,v,.123,.058,.339,zinc,metal);
    b(x,1.212,v+.288*q,.449,.076,.043,lemon,metal);
  }
  for(let i=0;i<5;i++)b(x-.116+i*.058,1.363,v,.042,.051,.271,i%2?blue:bronze,metal);
  b(x+.462,1.057,v,.138,.119,.256,ink,metal);
  lit(x+.537,1.086,v,.017,.063,.094,ice,.922);
  f.mark('courier cradle',x+.733,v,1.119);
  // Stow the detached cowling and balanced propeller sets in padded
  // saddles. Keep the access aisle around the courier chassis open.
  for(const s of [-1,1]){
    b(-5.725,.017,centre+.925*s,.883,.133,.177,slate,metal);
    b(-5.725,.14,centre+.925*s,.173,.696,.104,sea,metal);
  }
  b(-5.725,.802,centre,1.033,.103,2.45,zinc,metal);
  b(-5.725,.905,centre,.981,.057,2.342,ink,linen);
  emit('octa',-5.728,.962,-3.003,.711,.115,.819,cream,china);
  emit('octa',-5.728,1.068,-3.003,.536,.122,.648,sea,china);
  b(-5.729,1.191,-3.003,.086,.008,.331,lemon,metal);
  for(let i=0;i<3;i++){
    const z=-2.223+i*.349;
    emit('inPropPair',-5.702,.959,z,.85,.058,.182,steel,metal,-.221);
    cyl(-5.702,.967,z,.097,.054,lemon);
    cyl(-5.702,1.017,z,.032,.019,ink);
  }
  f.mark('cowl rack',-5.33,-2.672,1.046);
}

function bench(f,K){
  const {b,lit,emit,plaque,cyl}=K;
  // Long dry bench, instruments to the right, sorted parts to the left.
  // The blank knee spaces sit directly below the work zones.
  b(-2.871,.891,-7.57,9.498,.102,1.073,[.446,.29,.148],wood);
  b(-2.871,.848,-7.576,9.394,.058,.893,slate,metal);
  for(const x of [-6.914,-4.422,-1.177,1.305]){
    b(x,.016,-7.586,.959,.832,.866,sea,metal);
    for(let i=0;i<4;i++){
      b(x,.112+i*.173,-7.122,.909,.15,.067,blue,metal);
      b(x,.201+i*.173,-7.077,.638,.022,.047,mist,metal);
      b(x-.351,.153+i*.173,-7.073,.111,.047,.018,paper,linen);
    }
  }
  b(-2.866,1.029,-8.044,9.431,1.569,.163,mist,metal);
  b(-2.866,2.642,-7.842,9.502,.097,.625,slate,metal);
  for(const x of [-6.172,-2.881,.294]){
    lit(x,2.609,-7.617,2.804,.041,.108,cool,2.189);
    b(x,2.738,-8.084,.136,1.935,.097,steel,metal);
  }
  for(let r=0;r<3;r++){
    b(-5.971,1.268+r*.321,-7.827,2.499,.06,.308,steel,metal);
    for(let i=0;i<6;i++){
      if((r===1&&i===1)||(r===0&&i===4))continue;
      const x=-6.963+.396*i,y=1.328+r*.321;
      b(x,y,-7.816,.351,.236,.274,(r*2+i)%5?blue:saffron,china);
      b(x,y+.192,-7.682,.327,.057,.048,ink,metal);
      b(x,y+.058,-7.669,.192,.073,.028,paper,linen);
    }
  }
  f.mark('part bins',-6.12,-7.033,1.58);
  // A shadow board over a vice, various spanners and two repair leads.
  b(-3.566,1.376,-7.916,2.048,.851,.057,porcelain,metal);
  b(-3.578,2.027,-7.86,2.057,.058,.077,steel,metal);
  for(let i=0;i<9;i++){
    const x=-4.413+i*.209,h=.473-.033*(i%6);
    b(x,1.968,-7.806,.037,.074,.102,bronze,brass);
    b(x,1.985-h,-7.821,.042,h,.044,slate,metal);
    b(x,1.938,-7.812,.089,.091,.041,zinc,metal);
    b(x,1.981-h,-7.822,.069,.172,.047,i%3?saffron:blue,metal);
  }
  b(-3.201,.993,-7.299,1.653,.019,.488,sea,linen);
  for(let i=0;i<3;i++){
    cyl(-3.68+.222*i,1.014,-7.321,.138,.044,zinc);
    cyl(-3.68+.222*i,1.058,-7.321,.073,.058,bronze,brass);
  }
  b(-4.583,.99,-7.311,.533,.058,.371,blue,metal);
  b(-4.566,1.04,-7.311,.391,.178,.223,sea,metal);
  for(const x of [-4.71,-4.411])b(x,1.161,-7.311,.087,.164,.231,zinc,metal);
  cyl(-4.876,1.018,-7.263,.036,.273,steel);
  f.mark('strip bench',-3.617,-7.081,1.048);
  // Test supply, oscilloscope and harness behind an open steel frame.
  plaque(.635,1.929,-7.916,1.934,11,blue);
  K.screen(.761,.993,-7.667,.933);
  b(-1.006,.993,-7.659,1.292,.717,.566,cream,metal);
  b(-1.204,1.163,-7.356,.715,.406,.063,ink,metal);
  lit(-1.201,1.189,-7.319,.663,.348,.014,blue,.994);
  for(let i=0;i<12;i++)lit(-1.493+i*.052,1.343+.089*sin(i*1.4),-7.301,.047,.032,.011,ice,1.98);
  for(let i=0;i<3;i++){
    b(-.581,1.069+i*.186,-7.361,.243,.139,.06,slate,metal);
    b(-.571,1.106+i*.186,-7.298,.155,.057,.091,zinc,metal);
  }
  b(-.876,1.718,-7.652,.633,.252,.435,blue,metal);
  lit(-.898,1.787,-7.426,.443,.079,.024,line,1.635);
  for(const [i,x] of [-1.561,-1.409].entries()){
    const color=i?ink:red;
    for(const a of [x,x+.515]){
      b(a,1.052,-7.182,.042,.048,.479,color,metal);
      b(a,1.037,-7.328,.069,.076,.089,ink,metal);
      b(a,1.048,-6.968,.059,.053,.069,color,metal);
    }
    emit('inBenchHose',x+.257,.563-i*.109,-6.967,.571,.536+i*.109,.363,color,linen);
  }
  for(const s of [-1,1]){
    b(-2.064+s*.279,.993,-7.486,.049,.579,.058,steel,metal);
    b(-2.064+s*.279,1.519,-7.48,.062,.102,.092,lemon,metal);
  }
  b(-2.064,1.561,-7.477,.571,.049,.071,slate,metal);
  cyl(-2.039,.995,-7.484,.364,.057,steel);
  cyl(-2.039,1.045,-7.484,.252,.169,zinc);
  cyl(-2.039,1.214,-7.484,.114,.151,bronze,metal);
  f.mark('instrument bench',-1.929,-7.058,1.181);
}

function wetBench(f,K){
  const {b,cyl,emit,lit}=K;
  // Enclosed returns shelf to the right; catch tub and rinse brush in
  // the middle; draining grate, then a screen separating the dry benches.
  b(2.398,.013,-7.086,.112,2.941,2.099,sea,metal);
  b(2.397,.02,-6.021,.166,3.05,.129,zinc,metal);
  b(5.188,.331,-8.071,5.232,2.017,.134,zinc,metal);
  b(5.206,2.391,-7.774,5.361,.339,.791,slate,metal);
  for(let j=0;j<7;j++)b(5.185,2.425+j*.041,-7.359,3.746,.021,.048,mist,metal);
  lit(5.166,2.348,-7.511,3.387,.049,.204,cool,1.936);
  b(4.281,2.723,-7.826,.375,2.072,.317,steel,metal);
  const u=4.879,v=-7.428;
  b(u,.019,v,.816,.163,.756,ink,metal);
  b(u,.119,v,.923,.609,.791,sea,metal);
  b(u,.726,v,1.075,.061,.882,steel,metal);
  b(u,.777,v,.844,.018,.696,slate,metal);
  for(const s of [-1,1]){
    b(u+s*.478,.785,v,.118,.214,.897,sea,metal);
    b(u,.785,v+s*.396,.838,.214,.107,sea,metal);
    b(u,.999,v+s*.394,1.078,.033,.117,zinc,metal);
    b(u+s*.479,.999,v,.116,.033,.676,zinc,metal);
  }
  emit('inRinsePipe',u+.193,1.029,v-.189,.321,.538,.391,steel,metal);
  emit('inRinsePipe',u-.222,1.029,v-.182,.281,.436,.427,ink,linen);
  cyl(u-.222,1.111,v+.009,.066,.171,lemon);
  cyl(u-.222,1.061,v+.009,.074,.068,slate);
  for(const x of [u-.12,u+.22]){
    cyl(x,.797,v+.046,.213,.083,mist);
    cyl(x,.88,v+.046,.116,.109,steel);
  }
  b(u,.183,v+.412,.569,.369,.039,blue,metal);
  for(let i=0;i<5;i++)b(u,.216+i*.043,v+.431,.398,.021,.033,zinc,metal);
  b(u+.346,.442,v+.414,.092,.183,.047,red,metal);
  lit(u+.343,.691,v+.423,.083,.054,.063,ice,1.719);
  f.mark('parts washer',u,v+.424,.973);
  b(3.572,.016,v,1.274,.827,.719,steel,metal);
  for(const s of [-1,1]){
    b(3.572+s*.309,.105,v+.368,.596,.664,.036,slate,metal);
    b(3.572+s*.101,.479,v+.409,.033,.191,.053,zinc,metal);
    b(3.64+s*.197,1.241,-7.975,.047,.707,.048,steel,metal);
    b(3.64+s*.197,1.433,-7.919,.103,.075,.09,s<0?blue:red,metal);
  }
  b(3.651,1.803,-7.943,1.121,.291,.081,slate,metal);
  for(let i=0;i<4;i++)b(3.274+.245*i,1.871,-7.889,.154,.131,.051,i===3?lemon:mist,metal);
  b(3.572,.843,v,1.438,.057,.924,mist,metal);
  b(3.572,.902,v,1.282,.014,.702,slate,metal);
  for(let i=0;i<15;i++)b(3.006+.08*i,.915,v,.037,.038,.706,zinc,metal);
  for(let i=0;i<2;i++){
    cyl(3.262+.419*i,.953,v,.264,.088,bronze);
    cyl(3.262+.419*i,1.04,v,.181,.064,steel);
  }
  K.bottle(3.927,.901,-7.762,aqua,.889);
  f.mark('drain rack',3.421,-7.052,1.017);
  for(const h of [.079,.871,1.399,1.934])b(6.69,h,-7.494,2.047,.087,.937,zinc,metal);
  for(const s of [-1,1])for(const side of [-1,1])b(6.69+s*.953,.017,-7.501+side*.377,.061,2.112,.061,steel,metal);
  for(const [i,h] of [.167,.959,1.486].entries()){
    for(let j=0;j<3;j++){
      if(i===1&&j===0)continue;
      const x=6.081+j*.606;
      b(x,h,-7.461,.563,i===0 ? .531 : .306,.751,i===0?slate:i===1?sea:blue,china);
      b(x,h+.12,-7.077,.29,.092,.032,paper,linen);
      b(x,h+.233,-7.069,.191,.043,.036,ink,metal);
    }
  }
  f.mark('incoming totes',6.617,-7.014,.989);
  b(u,.013,-6.481,2.209,.009,.322,ink,metal);
  for(let j=0;j<22;j++)b(u-1.027+j*.098,.022,-6.481,.056,.008,.314,zinc,metal);
}

function intake(f,K){
  const {b,lit,cyl,plaque,emit}=K;
  b(-.197,.016,2.102,4.173,.839,.774,sea,metal);
  b(-.197,.855,2.102,4.287,.103,.861,cream,stone);
  b(-.197,.193,2.499,4.012,.407,.063,blue,metal);
  plaque(.049,.231,2.547,1.359,18,paper);
  b(.822,.958,2.156,1.021,.041,.553,ink,metal);
  b(.829,.999,2.154,.798,.162,.441,zinc,metal);
  for(const x of [.591,1.093]){
    b(x,1.161,2.158,.056,.16,.101,steel,metal);
    b(x,1.176,2.148,.163,.051,.472,lemon,metal);
  }
  b(.822,1.302,2.153,.526,.057,.074,slate,metal);
  K.screen(-1.549,.958,2.106,.799);
  b(.097,.959,2.038,.348,.415,.371,slate,metal);
  lit(.095,1.201,2.23,.258,.089,.023,ice,1.409);
  f.mark('intake scales',.826,2.527,1.113);
  b(-5.508,.018,2.423,3.951,1.236,.798,blue,metal);
  for(let h=0;h<2;h++)for(let j=0;j<5;j++){
    const x=-7.049+.763*j,y=.081+h*.567;
    b(x,y,2.009,.714,.529,.047,j===3&&h===1?lemon:sea,metal);
    b(x+.221,y+.21,1.969,.058,.18,.045,ink,metal);
    b(x-.187,y+.364,1.963,.192,.067,.028,mist,metal);
  }
  f.mark('release lockers',-4.679,1.967,.915);
  // A rolling field kit waits opposite the gate and out of the cart lane.
  const u=6.787,v=1.866;
  b(u,.162,v,1.47,.118,1.157,steel,metal);
  for(const x of [u-.594,u+.594]){
    for(const z of [v-.453,v+.454])b(x,.015,z,.089,.164,.172,ink,metal);
    b(x,.24,v+.529,.066,.802,.067,sea,metal);
  }
  b(u,1.02,v+.529,1.263,.069,.067,sea,metal);
  for(let j=0;j<2;j++){
    const z=v-.251+j*.541;
    b(u,.279,z,1.254,.516,.497,slate,china);
    b(u,.793,z,1.264,.078,.504,j?sea:zinc,metal);
    for(const x of [u-.436,u+.436])b(x,.742,z-.251,.094,.111,.058,lemon,metal);
  }
  f.mark('delivery trolley',u,v-.55,.712);
  // Utility manifold down the wall, with paired reels over a steel rack.
  for(const z of [-5.528,-.263,1.297]){
    b(-8.169,.214,z,.285,2.213,.824,slate,metal);
    b(-7.998,.887,z,.122,1.41,.751,zinc,metal);
    for(let i=0;i<6;i++)b(-7.916,1.896+i*.055,z,.055,.033,.601,ink,metal);
    for(const s of [-1,1])cyl(-8.207,2.411,z+s*.227,.073,2.865,steel);
    emit('inBenchHose',-7.946,.254,z,.537,1.391,.223,z<-2?lemon:ink,linen,PI/2);
  }
}

function append(w,batches,start,K){
  for(const {rows,mesh,near} of K.groups.values()){
    // Bound in world space. In particular, do not pull an entire long
    // runway into the frustum just because one end of the walk is visible.
    const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
    for(let i=0;i<rows.length;i+=12){
      const c=abs(cos(rows[i+3])),s=abs(sin(rows[i+3])),W=rows[i+4],D=rows[i+6];
      const dx=(c*W+s*D)*.5,dz=(c*D+s*W)*.5;
      lo[0]=Math.min(lo[0],rows[i]-dx);hi[0]=Math.max(hi[0],rows[i]+dx);
      lo[1]=Math.min(lo[1],rows[i+1]);hi[1]=Math.max(hi[1],rows[i+1]+rows[i+5]);
      lo[2]=Math.min(lo[2],rows[i+2]-dz);hi[2]=Math.max(hi[2],rows[i+2]+dz);
    }
    const [x,y,z]=lo.map((v,k)=>(v+hi[k])*.5),r=hypot(x-lo[0],y-lo[1],z-lo[2])+.18;
    w.draws.push({mesh,near,x,y,z,r,tenant:true,first:start/12,count:rows.length/12});
    batches.push(rows);start+=rows.length;
  }
  return start;
}

export function wallWorkshop(w,batches,start){
  const f=locate(w);
  if(!f)return start;
  const S={type:'repair',biome:'wall',H:5.28,accent:sea,wall:cream,offset:bay,variant:1,flip:1};
  const end=[-1.832,-5.334];
  Object.assign(f,{type:S.type,title:'H5 West · Courier maintenance',layout:'Parts wash and service cradle',
    keys:['baydoor','rotorbench','instruments'],
    looks:[{id:'partswash',key:'partswash'},{id:'h5west',key:'h5west'},{id:'receiving',key:'rollerdoor'}],
    volume:{w:2*half,H:S.H,center:centre,d:front-back,back},
    route:[[bay,7.96],[bay,4.414],[bay,1.41],[2.331,-.063],[1.617,centre],[1.32,-5.375],end],
    alternate:[[bay,7.96],[11.7,7.96],[11.7,centre],[7.21,centre],[1.617,centre],[1.32,-5.375],end]});
  f.freightRoute=f.alternate.slice(0,4).concat([[4.797,centre]]);
  register(f,'wall',f.title,S);
  f.property.note='Bring worn courier components through the cargo door, wash them and collect inspected parts from the lockers.';
  const apron=kit(f,51,{...S,frontEdge:-Infinity});
  transfer(f,apron,w.infrastructure);
  start=append(w,batches,start,apron);
  const K=kit(f,52,S);
  shapes();envelope(f,K);bench(f,K);wetBench(f,K);intake(f,K);cradle(f,K);
  f.lights=new Float32Array(K.lamps);delete f.mark;
  for(const [key,u,v,h,yaw,pitch,fov] of [
    ['baydoor',bay,7.96,1.65,1,-6,79],['rotorbench',2.738,.327,1.487,58,-3,82],
    ['instruments',...end,1.49,9,6,80],['partswash',4.239,-4.83,1.428,-17,7,81],
    ['rollerdoor',4.797,centre,1.529,-81,2,84],['h5west',8.2,14.52,1.64,22,-9,74]]){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,z,y:f.y+h,yaw,pitch,fov,dist:0,indoor:true};
    w.walkSpots.push(shot);
  }
  w.places.push([f.title,...f.at(bay,4.337),f.keys[0]]);
  w.interiors.push(f);
  return append(w,batches,start,K);
}
