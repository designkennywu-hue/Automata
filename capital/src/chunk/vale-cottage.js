// A corner house on the western service street. Cully Grove informed the
// offset eaves, timber canopy, coloured siding and shared green edge.
// https://www.oregon.gov/lcd/UP/Documents/Space_Efficient_Housing_NoApp.pdf#page=24
// https://www.communitecture.net/cully-grove.html
// The street, vehicle bay and terrain belong to the original subdivision.
import {kit,metal,wood,stone,parquet,plaster,brass,shade,
  paper,walnut,honey,bronze,ink,lamp} from './room-kit.js';
import {frame} from './room-sites.js';
import {lay} from '../meshes.js';
import {tube,quad,box} from './under-base.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {orchardGarden} from './vale-orchard.js';
import {furnishCottage} from './vale-cottage-rooms.js';

const {PI,sin,cos,hypot,abs,max}=Math;
const moss=[.247,.301,.124],ochre=[.501,.169,.062],russet=[.351,.092,.036],
  fern=[.046,.137,.102],cream=[.786,.727,.544],chalk=[.77,.757,.641],
  oak=[.442,.217,.072],cedar=[.263,.115,.039],slate=[.108,.143,.157],
  zinc=[.247,.29,.296],glass=[.056,.117,.115],grit=[.336,.319,.261];
const e=6.05,end=4.02,h=2.937,rise=3.186,top=rise+h,door=1.312,run=4.68,stair=-.529,steps=20;

// Build a complete wall section from its apertures. Each opening carries the
// same sill, recessed frame, side trim and latches on both sides of the shell.
function wall(K,x,z,turn,length,y,H,holes,finish,siding){
  const {b}=K,cs=cos(turn),sn=sin(turn),w=length/2;
  const B=(u,t,v,W,T,D,c,m=metal,r)=>b(x+cs*u+sn*v,y+t,z-sn*u+cs*v,W,T,D,c,m,turn,K.roll(),r);
  function panel(l,r,y0,y1){
    const width=r-l,a=(l+r)/2,d=y1-y0;
    if(d<.001||width<.001)return;
    B(a,y0,.084,width,d,.168,chalk,plaster,1500);
    B(a,y0,.178,width,d,.022,finish,wood,1500);
    if(y0===0){
      B(a,.001,-.015,width,.118,.031,cedar,wood);
      B(a,.115,-.019,width,.017,.046,oak,wood);
    }
    if(siding){
      for(let i=Math.ceil((l+.036)/.29);i*.29<r-.027;i++)
        B(i*.29,y0,.201,.047,d,.027,shade(finish,.812),wood,190);
    }else{
      for(let j=Math.ceil((y0+.012)/.179);j*.179<y1-.008;j++)
        B(a,j*.179,.193,width,.012,.012,shade(finish,.557),wood,148);
    }
  }
  let previous=-w;
  for(const [u,width,sill,head,n] of holes){
    const l=u-width/2,r=u+width/2;
    panel(previous,l,0,H);panel(l,r,0,sill);panel(l,r,head,H);previous=r;
    const tall=head-sill;
    for(const k of [-1,1]){
      B(u+k*(width/2+.048),sill-.012,.205,.098,tall+.068,.068,cream,wood,640);
      B(u+k*(width/2+.023),sill,-.022,.068,tall+.045,.047,paper,wood);
    }
    B(u,head-.014,.222,width+.253,.118,.113,cream,wood,640);
    B(u,head+.104,.254,width+.309,.028,.161,zinc,metal);
    if(!n){
      // Cover the cut edges of the two cladding layers in the jamb.
      for(const k of [-1,1])B(u+k*(width/2-.017),.008,.089,.046,tall-.014,.226,cream,wood);
      B(u,head-.043,.094,width-.041,.044,.21,oak,wood);
      continue;
    }
    B(u,sill-.047,.1,width+.238,.083,.421,cream,wood,640);
    B(u,sill-.091,-.028,width+.036,.044,.074,oak,wood);
    for(let j=0;j<=n;j++)
      B(l+.032+j*(width-.064)/n,sill+.034,.096,.064,tall-.065,.113,fern);
    for(const v of [head-.043,head-.478])B(u,v,.101,width,.043,.093,fern);
    for(let j=0;j<n;j++){
      const a=l+(j+.5)*width/n;
      B(a,sill+.068,.085,width/n-.077,.061,.14,glass);
      B(a,sill+.409,.068,width/n-.081,.029,.067,slate);
      B(a+width/n*.5-.052,sill+.528,.012,.029,.177,.071,bronze,brass);
      B(a,head-.434,.089,.031,.376,.052,fern);
    }
  }
  panel(previous,w,0,H);
}

function walls(K){
  const {b}=K;
  const west=-1.407,mid=(west+e)/2,wide=e-west;
  const north=[[-3.866,2.865,.741,2.484,3],[1.215,2.393,1.138,2.467,3],[4.269,2.273,1.138,2.467,2]];
  // Local +Z is the residential street. The +X windows face the shops.
  wall(K,0,end,0,2*e,0,h,[[-4.026,2.413,1.472,2.416,3],[door,1.725,0,2.391,0],[4.111,2.925,.536,2.564,3]],ochre,false);
  wall(K,0,-end,PI,2*e,0,h,north.map(([x,...a])=>[-x,...a]).reverse(),russet,false);
  wall(K,e,0,PI/2,2*end+.376,0,h,[[-1.665,3.651,.538,2.564,4],[2.369,2.119,1.069,2.439,2]],ochre,false);
  wall(K,-e,0,-PI/2,2*end+.376,0,h,[[-2.439,1.989,.822,2.468,2],[1.84,1.383,1.378,2.416,2]],russet,false);
  wall(K,mid,end,0,wide,rise,h,[[-1.425,2.533,.684,2.392,3],[1.817,2.173,.684,2.392,2]],moss,true);
  // The stair landing projects into a glazed bay under the north eave.
  // Its extra depth lets a long body turn without hitting the window.
  const split=1.921,bay=.569;
  wall(K,(e+split)/2,-end,PI,e-split,rise,h,[[.278,3.164,.872,2.471,3]],moss,true);
  wall(K,(west+split)/2,-end-bay,PI,split-west,rise,h,[[-.17,2.27,.987,2.438,2]],moss,true);
  for(const [x,t] of [[west,-PI/2],[split,PI/2]])wall(K,x,-end-bay/2-.188,t,bay,rise,h,[],moss,true);
  b((west+split)/2,h,-end-.393,split-west+.376,rise-h-.044,.346,cream,wood);
  b((west+split)/2,rise-.044,-end-bay/2,split-west,.044,bay,honey,parquet);
  b((west+split)/2,top,-end-bay/2,split-west+.35,.108,bay+.312,cream,plaster);
  for(const u of [-1.16,.26,1.679])b(u,h-.242,-end-.377,.15,.242,.339,cedar);
  wall(K,e,0,PI/2,2*end+.376,rise,h,[[-1.896,2.582,.728,2.477,3],[1.714,3.652,.519,2.534,4]],moss,true);
  wall(K,west,0,-PI/2,2*end+.376,rise,h,[],moss,true);
  b(0,-1.014,0,2*e+.352,.961,2*end+.356,grit,stone,0,.287,1600);
  b(0,-.053,0,2*e,.053,2*end,[.376,.178,.061],parquet);
  for(const k of [-1,1]){
    b(0,-.055,k*(end+.087),2*e,.055,.176,cedar,wood);
    b(k*(e+.089),-.055,0,.178,.055,2*end+.352,cedar,wood);
    b(0,h+.006,k*(end+.112),2*e+.388,rise-h-.006,.22,cream,wood,0,.376,1200);
    b(0,rise-.042,k*(end+.211),2*e+.406,.052,.111,cedar,wood,0,.487,640);
    b(k*(e+.115),h+.004,0,.227,rise-h-.004,2*end-.064,cream,wood,0,.344,1200);
    for(const q of [-1,1]){
      b(k*(e+.18),0,q*(end+.138),.092,h,.197,cream,wood);
      b(k*(e+.137),0,q*(end+.181),.177,h,.081,cream,wood);
    }
    for(const X of [west-.167,e+.167])b(X,rise,k*(end+.164),.14,h,.164,cream,wood);
  }
  // Frame the real stairwell instead of placing stairs through a floor.
  const deck=(a,c,l,r)=>{
    b((a+c)/2,h,(l+r)/2,c-a,rise-h-.044,r-l,cream,plaster);
    b((a+c)/2,rise-.044,(l+r)/2,c-a,.044,r-l,[.442,.243,.111],parquet);
  };
  deck(-e,west,-end,end);
  deck(west,.336,-end,-run/2);
  deck(west,.336,run/2,end);
  deck(.336,e,-end,end);
  b(mid,top,0,wide,.112,2*end,cream,plaster);

  b(door+.891,.027,3.358,.087,2.324,1.311,cedar,wood);
  for(let i=0;i<6;i++)b(door+.841,.103,2.854+i*.202,.026,2.153,.184,oak,wood);
  b(door+.811,.843,2.895,.047,.34,.105,ink,metal);
  b(door+.733,1.062,2.944,.137,.031,.158,bronze,brass);
}

function roof(K){
  // Folds and seams are one static mesh per finish. Boarded gable ends
  // stop at the inner face of the sloping roof, leaving the eave open.
  const metalwork=[],trim=[],ends=[],standing=[],timber=[],dark=[];
  const beam=(faces,p,q,width,height)=>{
    const [dx,dy,dz]=p.map((v,i)=>q[i]-v),l=hypot(dx,dy,dz);
    const normal=abs(dz)>.0001?[1,0,0]:[-dy/l,dx/l,0];
    const cross=abs(dz)>.0001?[0,1,0]:[0,0,1];
    const at=(u,i,j)=>u.map((n,k)=>n+i*normal[k]*height*.5+j*cross[k]*width*.5);
    for(const k of [-1,1]){
      quad(faces,[at(p,k,-1),at(p,k,1),at(q,k,1),at(q,k,-1)],normal.map(t=>k*t));
      quad(faces,[at(p,-1,k),at(p,1,k),at(q,1,k),at(q,-1,k)],cross.map(t=>k*t));
      const v=k>0?q:p;
      quad(faces,[at(v,-1,-1),at(v,1,-1),at(v,1,1),at(v,-1,1)],[dx*k,dy*k,dz*k]);
    }
  };
  function gable(x,y,half,pitch,rear,front,projection,porch=false){
    const peak=y+half*pitch,over=half+projection,eave=y-projection*pitch;
    for(const k of [-1,1]){
      const X=x+k*over;
      const section=z=>[[x,peak,z],[X,eave,z]];
      quad(metalwork,[...section(rear),...section(front).reverse()],[k,1,0]);
      const down=z=>section(z).map(([u,h,v])=>[u,h-.117,v]);
      quad(trim,[...down(rear),...down(front).reverse()],[0,-1,0]);
      for(const z of [rear,front])beam(trim,[x,peak-.08,z],[X,eave-.08,z],.093,.178);
      const sheets=Math.ceil((front-rear)/.455);
      for(let j=0;j<sheets;j++){
        const z=rear+(j+.5)*(front-rear)/sheets;
        beam(standing,[x,peak+.014,z],[X,eave+.014,z],.032,.049);
      }
      box(trim,X-.048,eave-.194,rear,X+.048,eave+.021,front);
      box(metalwork,X-.079,eave-.01,rear-.035,X+.078,eave+.027,front+.034);
      if(!porch){
        for(const n of [-1,1]){
          const z=n*(end+.19);
          const apex=[x,peak,z];
          quad(ends,[[x,y-.036,z],[x+k*half,y-.036,z],apex,apex],[0,0,n]);
          for(let u=.066;u<half-.052;u+=.234){
            const U=x+k*u;
            box(timber,U-.021,y-.023,z-.022,U+.021,peak-pitch*u,z+.022);
          }
          beam(trim,[x,peak-.14,z+n*.134],[x+k*half,y-.14,z+n*.134],.128,.12);
        }
      }
    }
    box(metalwork,x-.102,peak-.041,rear-.07,x+.102,peak+.061,front+.07);
    if(porch){
      const z=front-.115;
      beam(timber,[x,y-.124,z],[x,peak-.127,z],.149,.143);
      for(const k of [-1,1])beam(timber,[x+k*half*.708,y-.138,z],[x,peak-.202,z],.113,.128);
    }
    return peak;
  }
  box(trim,-6.23,rise,-4.192,-1.411,rise+.106,4.192);
  box(trim,-1.593,top+.112,-4.195,6.239,top+.154,4.195);
  const ridge=gable(2.322,top+.148,3.918,.625,-4.888,4.919,.584);
  gable(-3.91,rise+.119,2.372,.619,-4.79,4.867,.541);
  gable(1.421,2.86,2.011,.417,4.116,6.86,.391,true);
  // Attic louvres in the tall gable, oriented toward street and orchard.
  for(const k of [-1,1]){
    const y=rise+h+.682,z=k*(end+.244);
    box(dark,1.699,y,z-.065,2.945,y+.67,z+.065);
    for(let i=0;i<6;i++)box(trim,1.684,y+.032+i*.11,z-.113,2.96,y+.073+i*.11,z+.113);
    box(trim,1.655,y-.082,z-.158,2.991,y,z+.158);
  }
  // Roof collector with a raised perimeter and separate module edges.
  for(let i=0;i<4;i++){
    const a=.64,b=3.497,z=-4.128+1.237*i;
    const side=(u,v)=>[2.322+u,ridge-u*.625+.156,z+v];
    quad(dark,[side(a,0),side(b,0),side(b,1.16),side(a,1.16)],[1,1,0]);
    for(const v of [0,.58,1.16])beam(standing,side(a,v),side(b,v),.043,.036);
    for(const u of [a,b])beam(standing,side(u,0),side(u,1.16),.042,.039);
  }
  for(const [name,faces,c,m,r] of [['Tin',metalwork,slate,metal,0],['Edge',trim,cream,wood,1100],
    ['Cedar',timber,cedar,wood,440],['Ends',ends,moss,wood,0],['Standing',standing,zinc,metal,260],
    ['PV',dark,[.056,.096,.132],metal,970]]){
    lay('vale'+name,faces);
    K.emit('vale'+name,0,0,0,1,1,1,c,m,0,.429,r);
  }
}

function flight(K){
  const {b}=K,count=steps,step=rise/count,going=run/count,rails=[],strings=[];
  for(let j=0;j<count;j++){
    const up=(j+1)*step,z=run/2-(j+.5)*going;
    b(stair,up-.252,z,1.726,.212,going,cream,wood);
    b(stair,up-.04,z+.011,1.726,.04,going+.022,oak);
    b(stair,up-.008,z+.093,1.474,.009,.017,walnut);
  }
  for(const sign of [-1,1]){
    const x=stair+sign*.779;
    for(const k of [-1,1]){
      const u=x+k*.048,side=t=>[[u,step+t,run/2],[u,rise+step+t,-run/2]];
      quad(strings,[...side(-.373),...side(-.119).reverse()],[k,0,0]);
      const a=t=>[[x-.048,step+t,run/2],[x-.048,rise+step+t,-run/2]];
      const b=a(k===1?-.119:-.373);
      quad(strings,[...b,...b.slice().reverse().map(([u,y,z])=>[u+.096,y,z])],[0,k,k]);
    }
    tube(rails,[[x,.994,2.385],[x,.994+rise,-2.295],[x,.994+rise,-2.386]],.041,9);
    for(let i=0;i<count*2;i++){
      const z=2.325-i*going*.5,t=step*(1+Math.floor(i/2));
      b(x,t,z,.037,.994+(2.385-z)*rise/run-t,.037,slate,metal);
    }
  }
  // Guard the landing on the upper floor and keep the exit at the rear free.
  for(const [x,z,w,d] of [[.386,0,.085,4.754],[-.48,2.391,1.813,.084]]){
    b(x,rise,z,w,.091,d,cedar);b(x,rise+1.005,z,w,.068,d,oak);
    const n=Math.ceil(max(w,d)/.128);
    for(let i=0;i<=n;i++)b(x+(w>d?(i/n-.5)*w:0),rise+.091,z+(w>d?0:(i/n-.5)*d),.027,.914,.027,slate,metal);
  }
  lay('valeStrings',strings);lay('valeRail',rails);
  K.emit('valeStrings',0,0,0,1,1,1,cedar,wood,0,.33,190);
  K.emit('valeRail',0,0,0,1,1,1,oak,wood,0,.428,190);
}

// A short poured walk runs down from the porch to the public footway.
// Sample the subdivision grade instead of stamping a flat slab at door height.
function approach(w,f,K){
  const {b}=K,apron=[];
  b(1.421,-.806,5.375,4.282,.746,2.393,grit,stone);
  for(let i=0;i<16;i++)b(1.421,-.06,4.278+.147*i,4.302,.06,.141,shade(oak,.84+K.roll()*.21));
  b(1.421,-.097,6.593,4.302,.097,.077,cedar);
  for(const n of [-1,1]){
    const x=1.421+n*1.83;
    b(x,0,6.343,.302,.344,.302,cream,stone);
    b(x,.344,6.343,.21,2.336,.21,cedar);
    b(x,2.583,5.486,.24,.166,2.631,oak);
    b(x,2.474,6.343,.327,.109,.327,cream);
    for(const z of [4.318,6.346]){
      b(x,.31,z,.232,.05,.23,slate,metal);
      b(x,2.359,z,.231,.114,.231,slate,metal);
    }
    const u=x+n*.501;
    b(u,-.671,6.188,.587,.704,.834,slate,stone);
    K.plant(u,.033,6.188,.922,ochre);
  }
  b(1.421,2.583,6.58,3.96,.158,.197,cedar);
  K.lit(1.421,2.516,6.579,1.937,.029,.054,lamp,2.2);
  b(-.267,1.048,6.478,.415,.398,.188,fern,metal);
  b(-.267,1.443,6.502,.45,.05,.267,slate,metal);
  b(-.267,1.316,6.576,.316,.051,.023,ink,metal);
  b(-.267,1.156,6.583,.137,.071,.025,paper,metal);
  K.bench(2.987,4.692,1.035,-1,fern);
  for(const [z,t,d] of [[6.823,-.127,.384],[7.221,-.254,.412],[7.692,-.307,.53]]){
    b(1.312,-.665,z,2.463,.665+t,d,grit,stone);
    b(1.312,t-.066,z+d/2+.011,2.51,.063,.059,cream,stone);
  }
  const start=7.957,finish=11.358;
  const walk=(k,i)=>{
    const t=i/5,z=start+t*(finish-start),x=door-.144*t+k*.996;
    const y=w.plan.ground.at(...f.at(x,z)).y-f.y+.205;
    return [x,i===0?-.308:y,z];
  };
  for(let i=0;i<5;i++){
    const top=[walk(-1,i),walk(1,i),walk(1,i+1),walk(-1,i+1)];
    quad(apron,top,[0,1,0]);
    for(const k of [-1,1]){
      const p=walk(k,i),q=walk(k,i+1);
      quad(apron,[p,q,[q[0],q[1]-.104,q[2]],[p[0],p[1]-.104,p[2]]],[k,0,0]);
    }
  }
  lay('valeWalk',apron);K.emit('valeWalk',0,0,0,1,1,1,[.462,.429,.374],stone,0,.651,410);
  for(const x of [-4.379,5.136]){
    b(x,-.87,5.058,2.536,.643,1.219,cedar);
    b(x,-.227,5.058,2.441,.026,1.126,walnut,stone);

    for(let i=0;i<3;i++)b(x,-.296-i*.123,5.689,2.574,.109,.058,oak);
  }
}

// One raised zebra at the bend. Keep the deck level with both kerbs,
// feather its ends back into the road, and stop short of the drainage gap.
function raisedWalk(w){
  const origin=frame(-106.336,33.199,7236,0),deck=[],paint=[],edge=[];
  const hit=(x,z,lift)=>[x,w.plan.ground.at(origin.x+x,origin.z+z).y+lift-origin.y,z];
  for(const s of [-1,1]){
    const face=a=>[-1,1].map(k=>hit(k*4.163,s*a,a<1.153?.176:.032));
    quad(deck,[...face(0),...face(1.15).reverse()],[0,1,0]);
    quad(deck,[...face(1.15),...face(2.671).reverse()],[0,1,0]);
    for(const k of [-1,1]){
      const x=k*4.163,z=s*1.15;
      const tip=hit(x,s*2.671,.032);
      quad(edge,[hit(x,z,.176),hit(x,z,.032),tip,tip],[k,0,0]);
    }
  }
  for(let i=-4;i<=4;i++){
    const a=i*.888-.213,b=a+.426;
    quad(paint,[hit(a,-.907,.186),hit(b,-.907,.186),hit(b,.907,.186),hit(a,.907,.186)],[0,1,0]);
  }
  // Bring the crossing over the two turf strips and across the supermarket
  // apron. Grade each paving bay to the lot and keep tactile strips proud.
  const C=kit(origin,417,{H:-10}),paving=[],joints=[],tactile=[];
  const slab=(F,a,b,l,r,h)=>quad(F,[hit(a,l,h),hit(b,l,h),hit(b,r,h),hit(a,r,h)],[0,1,0]);
  const landing=(x0,x1,n)=>{
    for(let j=0;j<n;j++){
      const a=x0+(x1-x0)*j/n,b=x0+(x1-x0)*(j+1)/n;
      slab(paving,a,b,-1.101,1.101,.206);
      slab(joints,b-.024,b,-1.101,1.101,.209);
      for(const k of [-1,1]){
        const z=1.101*k;
        quad(edge,[hit(a,z,.206),hit(b,z,.206),hit(b,z,.109),hit(a,z,.109)],[0,0,k]);
      }
    }
  };
  landing(-6.685,-4.152,2);landing(4.152,30.667,16);
  for(const k of [-1,1]){
    slab(tactile,4.318*k,4.863*k,-.976,.976,.215);
    for(let j=1;j<14;j++)slab(joints,4.328*k,4.853*k,-.984+j*.139,-.96+j*.139,.218);
    const x=k*4.77,z=k*1.52,y=hit(x,z,.185)[1];
    C.cyl(x,y-.103,z,.227,.334,ink);
    C.cyl(x,y+.231,z,.123,1.072,slate);
    for(let j=0;j<3;j++)C.cyl(x,y+.72+j*.156,z,.129,.077,cream);
    C.cyl(x,y+1.21,z,.171,.089,ochre);
    C.cyl(x,y+1.298,z,.176,.059,slate);
  }
  for(const [key,F,c] of [['Slabs',paving,[.39,.368,.336]],['Saw',joints,slate],['Ribs',tactile,[.776,.379,.04]]]){
    lay('vale'+key,F);C.emit('vale'+key,0,0,0,1,1,1,c,stone,0,.453,428);
  }
  for(const [id,surface,c] of [['Deck',deck,[.16,.147,.134]],['Mark',paint,cream],['EdgeEnd',edge,grit]]){
    lay('vale'+id,surface);C.emit('vale'+id,0,0,0,1,1,1,c,stone,0,.317,428);
  }
  return [C,origin,31.02];
}

export function cottage(w,batches,start){
  const p=w.cottage;
  if(!p||w.cottageHome)return start;
  const f=w.cottageHome=frame(p.x,p.y,p.z,p.a),up=frame(p.x,p.y+rise,p.z,p.a);
  // The upper shop may already have reserved a tighter eye sweep.
  const homeEye=roomEnvelope(f,13,12,top),previousEye=w.cameraRadius;
  w.cameraRadius=p=>Math.min(homeEye(p),previousEye?.(p)??.72);
  const style={biome:'suburb',type:'home',H:h,frontEdge:end,offset:door,accent:fern,flip:1,variant:1};
  const A=kit(f,412,{...style,H:-2}),K=kit(f,413,style),U=kit(up,414,{...style,accent:ochre});
  walls(A);roof(A);flight(K);approach(w,f,A);orchardGarden(w,f,A);furnishCottage(K,U);
  const route=[[door,5.553],[door,4.124],[door,3.122],[door,1.263],[door,-.185],[door,-2.391]];
  const upperRoute=[[door,3.122,0],[stair,3.122,0],[stair,run/2,0],[stair,-run/2,rise],
    [stair,-3.218,rise],[2.139,-3.218,rise],[3.584,-2.561,rise],[4.212,-1.876,rise]];
  Object.assign(f,{type:'home',title:'Orchard Cottage',layout:'Garden wing and upstairs study',
    keys:['orchard','orchardroom','orchardkitchen'],looks:[],volume:{center:0,w:e*2,H:h,back:-end,d:end*2},
    lights:new Float32Array(K.lamps),route,upperRoute,upperFloor:rise,
    flights:[{x:stair,z:run/2,dir:-1,run,rise,y:0,n:steps}]});
  // Service stops are at a working distance from the fixtures. The
  // route to the bedroom turns under the high end of the stair.
  f.serviceRoutes={
    bedroom:[...route.slice(0,-1),[door,-1.48],[-.518,-2.92],[-2.394,-3.137],[-2.838,-2.028]],
    bath:[...route.slice(0,3),[-1.092,3.038],[-2.91,2.898],[-3.352,2.132]],
    lounge:[...route.slice(0,4),[2.392,1.12],[2.828,1.861]],
    repair:upperRoute.slice(0,-1),
    records:[...upperRoute.slice(0,6),[1.489,-1.514,rise],[1.489,2.242,rise]]
  };
  (w.lampZones??=[]).push({...up,volume:f.volume,lights:new Float32Array(U.lamps)});
  register(f,'suburb',f.title,style);
  const [x,z]=f.at(door,end);
  Object.assign(f.property,{district:'Market lane',x,z,housing:[f.title,'Buy'],
    note:'One bedroom, a separate washroom and a studio overlooking Freshway.',
    work:'Set down the grocery order at the kitchen counter or take replacement controls upstairs to the study.'});
  f.property.fixtures.length=0;
  f.mark('threshold',door,end);f.mark('galley',door,-3.657,.925);
  f.mark('workstation',5.561,-1.894,rise+.783);f.mark('linen',-4.62,-2.105,.616);
  f.mark('vanity',-3.472,.548,.976);f.mark('laundry',-4.743,3.213,.435);
  f.mark('equipment',4.97,-3.593,rise+.845);
  f.mark('locker',-.267,6.478,1.215);delete f.mark;
  const add=(key,label,u,y,v,yaw,pitch,fov,indoor=true)=>{
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+y,z,yaw:f.a*180/PI+yaw,pitch,fov,dist:0,mood:'day',indoor};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id:key,key,label});
  };
  add('orchard','Covered porch',door,1.65,5.553,-2,4,74);
  add('orchardroom','Sitting room',1.361,1.485,-.592,-129,11,73);
  add('orchardkitchen','Market delivery',door,1.65,-2.391,-55,12,83);
  add('entryhall','Foot of stairs',door,1.65,3.122,42,-7,73);
  add('windowdesk','Market window',4.212,rise+1.65,-1.876,-84,16,81);
  add('orchardstudy','Flight station',2.139,rise+1.58,-2.094,-95,9,76);
  add('benchcheck','Repair mat',3.584,rise+1.53,-2.561,-54,20,69);
  add('orchardbed','Garden room',-2.009,1.504,-3.072,117,12,77);
  add('orchardwash','Garden washroom',-2.149,1.51,2.571,65,14,84);
  add('orchardloft','Upstairs studio',.992,rise+1.569,-2.834,-152,9,75);
  add('orchardtable','Breakfast table',2.14,1.437,.107,-49,9,74);
  add('orchardwalk','Front walk',-4.635,1.46,13.76,-17,-10,75,false);
  add('orchardrise','Orchard corner',11.571,5.823,17.135,30,8,62,false);
  add('valezebra','Raised crossing',19.256,1.757,3.254,-70,8,71,false);
  w.places.push([f.title,...f.at(...route[0]),'orchard']);
  w.interiors.push(f);
  for(const [o,c,r] of [[A,f,13.31],[K,f,8.51],[U,up,8.09],raisedWalk(w)]){
    for(const {mesh,near,rows} of o.groups.values()){
      w.draws.push({mesh,near,count:rows.length/12,first:start/12,x:c.x,y:c.y+1.25,z:c.z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}
