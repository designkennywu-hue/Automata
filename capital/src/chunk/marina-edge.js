// Pier four, western frontage. Coordinates refer to the fixed dock run in
// cove-streets.js, including two existing line coils and the moored skiff.
// Naoussa quay, dressed stone, pale joints and lines crossing the coping:
// https://discovercyclades.gr/images/islands/paros.jpg
// Perdika, tables looking across the mooring strip and out to the basin:
// https://www.greektravel.com/greekislands/aegina/perdika-aegina.jpg
// The much higher quay here needs access ladders and hanging fenders.
// Dimensions and berth fittings are original to this game pier.
import {MESH,lay} from '../meshes.js';
import {tube,skin,quad} from './under-base.js';
import {stone,metal,linen,shade} from './room-kit.js';

const {sin,cos,PI}=Math, tau=2*PI;
const sand=[.554,.404,.255], chalk=[.736,.665,.515], salt=[.369,.312,.224],
  green=[.066,.092,.053], zinc=[.292,.332,.327], iron=[.076,.092,.09],
  orange=[.89,.151,.022], rope=[.403,.269,.132], tar=[.026,.028,.031];
const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));

// A ring in the vertical plane. The section has an axial radius distinct
// from its radial thickness so a hanging tyre can retain broad shoulders.
function arc(F,R,r,d,n,m,a=0,b=tau){
  const centres=steps(n,t=>[R*cos(a+(b-a)*t),R*sin(a+(b-a)*t),0]);
  const rings=centres.map(([x,y])=>Array.from({length:m},(_,j)=>{
    const k=1+r/R*cos(tau*j/m);
    return [x*k,y*k,d*sin(tau*j/m)];
  }));
  skin(F,rings,centres);
}
function ironwork(){
  if(MESH.inQuayTyre)return;
  const tyre=[],link=[],hang=[],rails=[],life=[],bands=[],lanyard=[];
  arc(tyre,.297,.096,.106,19,8);
  arc(link,.113,.018,.018,14,6);
  // Both suspension eyes pass through the rubber opening.
  for(const s of [-1,1]){
    tube(hang,[[s*.29,1.334,.089],[s*.212,.587,-.106],[s*.142,.374,-.143],
      [s*.112,.235,-.123],[s*.089,.143,-.059],[s*.088,.139,.049],
      [s*.095,.229,.111],[s*.17,.489,.101],[s*.29,1.334,.089]],.015,6,true);
    const x=s*.294;
    // Bent grasp rails ease down onto the cap. Keep a consistent cross
    // section at the bend between each vertical and the semicircle.
    const curve=[[x,-3.537,-.288],[x,.477,-.288],
      ...steps(10,t=>[x,.495+.258*sin(t*PI),-.03-.258*cos(t*PI)]),
      [x,.47,.228],[x,.042,.228]];
    const grid=curve.map(([u,h,v],j)=>Array.from({length:8},(_,i)=>{
      const a=Math.min(1,Math.max(0,(j-2)/10))*PI;
      return [u+.029*cos(tau*i/8),h+.029*sin(tau*i/8)*sin(a),v-.029*sin(tau*i/8)*cos(a)];
    }));
    skin(rails,grid,curve);
  }
  for(let j=0;j<12;j++){
    const y=-.128-.3*j;
    tube(rails,[[-.294,y,-.288],[.294,y,-.288]],.022,8);
  }
  arc(life,.315,.067,.063,28,9);
  for(let i=0;i<4;i++){
    const a=(i+.5)*PI/2;
    arc(bands,.315,.073,.072,5,9,a-.197,a+.197);
    tube(lanyard,steps(9,t=>{
      const r=.373+.051*sin(PI*t),q=a+t*PI/2;
      return [cos(q)*r,sin(q)*r,0];
    }),.012,6);
  }
  // Growth breaks at the mortar joints, with a darker patch near each
  // splash. Each fragment is a single face, outboard of the masonry.
  const wrack=[],tide=[],oxide=[];
  const piece=(F,x,X,y,Y,h,H,z)=>quad(F,[[x,y,z],[X,Y,z],[X,H,z],[x,h,z]],[0,0,-1]);
  const brine=x=>.087*sin(1.47*x)+.063*sin(3.7*x)+.045*cos(9.7*x)+.036*sin(x*19.2);
  for(let i=0;i<224;i++){
    const a=i*41/224-20.5,b=(i+1)*41/224-20.5;
    const A=brine(a),B=brine(b);
    piece(tide,a,b,-3.157,-3.157,-2.725+A,-2.725+B,-.081);
    const weed=t=>brine(t)*.57+.053*sin(t*1.894)+.041*cos(t*14.877);
    piece(wrack,a,b,-3.163,-3.163,-2.956+weed(a),-2.956+weed(b),-.088);
  }
  // Gravity streaks below each sling clamp.
  for(const side of [-1,1]){
    const x=.29*side;
    const r=.413+.104*side;
    piece(oxide,x-.044,x+.011,-r,-.112,.01,.012,-.079);
    piece(oxide,x+.011,x+.036,-.112,-r*.6,.009,.012,-.079);
    piece(oxide,x-.033,x-.027,-r-.176,-r-.092,-.17,-.186,-.084);
  }
  for(const [name,F] of Object.entries({Wrack:wrack,Tide:tide,Oxide:oxide,Tyre:tyre,Link:link,Sling:hang,Rails:rails,Life:life,Strap:bands,Line:lanyard}))
    lay('inQuay'+name,F);
}

// Existing fixed skiff at (-590.4,10,6982), local yaw 0. Run two distinct
// lines to its raised bow and squared stern. Control the sag after rounding
// the stone lip to keep both the edge and the hull free of intersections.
function warps(){
  if(MESH.inQuayWarps)return;
  const F=[];
  for(const [u,s,eye] of [[3.8,-1,[3.4,-2.30,-2.552]],[-4.8,1,[-4,-1.918,-3.18]]]){
    const turn=steps(12,t=>[u+s*.207*cos(t*1.44*PI),.32+.109*t,.8+.207*sin(t*1.44*PI)]);
    const start=[u+s*.103,.085,-.12];
    const line=steps(16,t=>eye.map((p,i)=>start[i]+t*(p-start[i])-(i===1?.95*t*(1-t):0)));
    tube(F,[...turn,[u+s*.083,.241,.281],...line],.021,7);
    // Short bight encircling the gunwale.
    tube(F,steps(11,t=>[eye[0],eye[1]-.021+.064*cos(t*tau),eye[2]+.063*sin(t*tau)]),.015,6,true);
  }
  lay('inQuayWarps',F);
}

// Coordinates in each run are measured north, above and inland from
// the deck edge at x -587, y 13.06. The tidal line is 3.09 metres below.
export function quayEdge(K,f){
  ironwork();warps();
  const edge=-587-f.x,deck=13.06-f.y;
  const at=(name,z,h,v,c,m=metal,near=118,k=1)=>
    K.emit('inQuay'+name,f.z-z,deck+h,edge+v,k,k,k,c,m,0,.312,near);
  const b=(z,h,v,w,a,d,c,m=stone,near=192,seed=.672)=>
    K.emit('box',f.z-z,deck+h,edge+v,w,a,d,c,m,0,seed,near);
  // Flush plinths support the old bollard feet, originally suspended
  // 40 mm above the timber deck. Stop before the last unsurveyed foot.
  for(const z of [6955,6966,6977,6988]){
    for(const s of [-1,1])if(z+1.2*s<6988.8){
      b(z+1.2*s,.001,.851,.809,.04,.695,iron,metal);
    }
    b(z,.001,.866,1.581,.035,.655,salt);
  }
  b(6968.3,-3.334,.017,41,3.285,.105,[.201,.177,.137],stone,400);
  b(6968.3,-.194,.194,41,.214,.576,chalk,stone,400);
  // Hand-set coping blocks with a through joint, narrower at one end.
  let start=6947.8;
  for(let i=0;i<38;i++){
    const next=i===37?6988.8:6947.8+(i+1)*41/38+.122*sin(i*3.72);
    const hue=.93+.074*cos(i*2.094)+.046*sin(i*.351);
    b((start+next)/2,-.205,.194,next-start-.023,.238+.003*sin(i),.601,shade(sand,hue),stone,400,.17+i*.036);
    start=next;
  }
  // Staggered courses. Darker wet rock at the foot and a fine band
  // of green growth follow the water, well below the dry tooling.
  const courses=[[-3.23,-2.855,[.126,.132,.104]],[-2.855,-2.432,[.134,.146,.112]],
    [-2.432,-1.861,[.242,.213,.165]],[-1.861,-1.324,salt],[-1.324,-.748,salt],[-.748,-.195,salt]];
  for(let j=0;j<courses.length;j++){
    const [lo,hi,c]=courses[j];
    let z=6947.8;
    for(let i=0;i<30;i++){
      const t=i===29?6988.8:6947.8+(i+1)*41/30-.607*(j%2)+.095*cos(4.29*i+3*j);
      const seed=.5+.49*sin(i*36.34+j*128.04);
      b((t+z)/2,lo+.004,-.046,t-z-.013,hi-lo-.011,.048+.007*seed,shade(c,.829+.257*seed),stone,192,seed);
      z=t;
    }
  }
  at('Tide',6968.3,0,0,green,stone,193);
  at('Wrack',6968.3,0,0,[.037,.062,.043],stone,135);
  for(const z of [6950.76,6959.11,6965.01,6970.61,6979.66,6984.14]){
    // Iron wall rings under the cap for auxiliary lines.
    b(z,-.343,-.104,.179,.204,.073,iron,metal);
    b(z,-.273,-.151,.052,.047,.108,zinc,metal);
    at('Link',z,-.369,-.18,iron);
  }
  for(const [z,k] of [[6952.65,1],[6960.11,.889],[6968.92,1],[6976.52,.912],[6981.37,1.21],[6987.26,1.11]]){
    const y=-1.334*k-.366;
    K.emit('inQuayOxide',f.z-z,deck-.426,edge,k,1,1,[.276,.128,.052],stone,0,.317,79);
    at('Tyre',z,y,-.085-.115*k,tar,linen,134,k);
    at('Sling',z,y,-.085-.115*k,rope,linen,94,k);
    for(const s of [-1,1])b(z+.29*s*k,-.426,-.106,.108,.144,.093,iron,metal);
  }
  for(const z of [6961.94,6973.34]){
    at('Rails',z,0,0,zinc,metal,180);
    for(const s of [-1,1]){
      const x=z+s*.294;
      b(x,.022,.228,.114,.038,.13,iron,metal);
      for(const h of [-.304,-1.603,-2.902])b(x,h,-.181,.057,.064,.216,iron,metal);
      for(let j=0;j<3;j++)b(x+s*(.173+.146*j),.041,.178,.092,.004,.446,orange,metal,72);
    }
  }
  // The lifebuoy hangs from a rack just seaward of the ladder walk.
  const life=6962.969;
  for(const s of [-1,1]){
    b(life+s*.186,.021,.15,.114,.049,.173,iron,metal);
    b(life+s*.186,.047,.15,.043,1.003,.043,zinc,metal);
    b(life+s*.186,.393,.238,.046,.04,.152,zinc,metal);
  }
  b(life,.924,.14,.523,.077,.064,iron,metal);
  at('Life',life,.65,.264,orange,linen,152);
  at('Strap',life,.65,.264,chalk,linen,112);
  at('Line',life,.65,.264,rope,linen,88);
  at('Warps',6982,0,0,rope,linen,165);
}

