// Floor plans are in local metres. x is mirrored as one unit with the fittings.
// Each route begins on the street and follows a person-sized clear path through
// the space. Turning points are used by the collision audit and walking tour.
import { wood,metal,linen,brass,stone,plaster,tile,ink,bronze,steel,paper,walnut,honey,blue,lamp,shade } from './room-kit.js';

export function plan(f,S){
  const {type:t,flip:F,variant:i}=S;
  const kind={
    office:'meeting', quick:'line', grocery:'aisles', police:'station', building:'yard', mall:'arcade', party:'suite',
    home:'suite', bakery:'oven', market:'produce', reading:'rotunda', ops:'control',
    marine:'loft', lounge:'club', garden:'conservatory', pottery:'atelier',
    repair:'bench', parcel:'bench', supply:'stores', noodles:'kitchen', cafe:'kitchen',
    wine:'cellar', radio:'booth', bank:'exchange', book:'library', records:'registry', archive:'archive'
  }[t];
  const p={kind,entry:0,divider:-.78-.052*i,path:[[0,2.45],[0,-2.28]],rear:null,inside:null};
  if(kind==='suite'){
    // Bedrooms sit behind a closed return. The sliding door is offset from
    // the street so that a passerby cannot see the head of the bed.
    p.entry=-.14; p.divider=-.69; p.gate=1.12+.09*i;
    p.path=[[0,2.54],[p.gate,.7],[p.gate,-1.76],[.18,-2.09]];
    p.inside=[.12,2.684,1.53,25,8,74]; p.rear=[p.gate,-1.794,1.396,79,14,72];
  }else if(kind==='oven'){
    p.entry=.36; p.divider=-.55; p.gate=.926;
    p.path=[[.39,2.67],[p.gate,1.05],[p.gate,-1.65],[.05,-2.05]];
    p.inside=[.549,2.908,1.556,37,8,72]; p.rear=[.21,-1.491,1.493,-61,8,73];
  }else if(['produce','rotunda','control','loft'].includes(kind)){
    // A central fixture with two independent through aisles and a cross aisle.
    const wide=kind==='rotunda'?2.382:kind==='control'?2.01:1.743;
    const bypass=side=>[[0,2.83],[side*wide,2.27],[side*wide,-1.754],[0,-2.119]];
    p.path=bypass(1); p.other=bypass(-1); p.divider=-1.38;
    p.inside=kind==='rotunda'?[0,2.79,1.535,0,-12,87]:
      kind==='control'?[-.089,2.76,1.694,-4,7,79]:
      kind==='loft'?[.15,2.77,1.62,9,7,80]:[-.085,2.815,1.57,-11,8,79];
    p.rear=[wide,-1.902,1.532,kind==='rotunda'?119:112,6,78];
  }else if(kind==='club'){
    p.divider=-.93; p.inside=[.04,2.672,1.467,-9,3,81]; p.rear=[-.05,-1.946,1.58,117,7,77];
  }else if(kind==='conservatory'){
    p.divider=-.85; p.inside=[.025,2.77,1.588,-5,-2,83]; p.rear=[.03,-2.338,1.454,135,7,75];
  }else if(kind==='booth'){
    p.inside=[-.185,2.74,1.542,-40,10,76]; p.rear=[-.229,-1.612,1.423,-70,9,71];
  }else if(kind==='kitchen'){
    p.divider=-1.069; p.inside=[.04,2.818,1.421,33,6,77];
  }else if(kind==='bench'||kind==='stores'){
    p.divider=-1.12;
  }else if(['exchange','registry','archive'].includes(kind)){
    p.divider=-.56;
  }
  const work={
    office:[-.162,2.76,1.542,21,8,79],quick:[.038,2.778,1.494,-24,7,82],party:[.039,2.777,1.491,39,15,82],
    grocery:[.036,2.784,1.573,8,7,83],police:[.038,2.772,1.564,-30,3,77],building:[.139,2.902,1.591,-18,9,79],mall:[0,2.854,1.579,0,1,88]
  };
  if(work[t])p.inside=work[t];
  if(t==='quick')p.rear=[.007,-1.756,1.558,57,12,86];
  if(['arcade','aisles','yard'].includes(kind))p.rear=[.06,-2.206,1.514,143,7,76];
  const views={
    city:{home:[.21,2.853,1.563,-28,7,77],repair:[-.07,2.818,1.525,39,7,73]},
    suburb:{cafe:[-.11,2.781,1.516,-31,9,78],repair:[.03,2.74,1.536,28,9,81],pottery:[.066,2.761,1.593,37,11,78]},
    towers:{radio:[.1,2.774,1.441,29,6,81],parcel:[.09,2.831,1.571,23,7,83]},
    future:{radio:[-.084,2.712,1.481,42,6,74],home:[.11,2.814,1.451,40,9,84],garden:[.118,2.804,1.57,28,-5,85]},
    oldtown:{pottery:[.01,2.809,1.539,32,4,72]}
  };
  p.inside=views[S.biome]?.[t]||p.inside;
  const mirrored=arr=>arr.map(([u,v])=>[F*u,v]);
  const path=[[0,7.96],[0,4.22],...p.path];
  if(p.entry)path[1][0]=p.entry;
  f.route=mirrored(path);
  if(p.other)f.alternate=mirrored([[0,7.96],[0,4.22],...p.other]);
  if(f.extra){
    for(const route of [f.route,f.alternate])if(route)route.push([0,-3.72],[0,-3.6-f.extra*.482]);
  }
  f.layout=kind;
  S.plan=p; S.partition=p.divider;
}

// A high impost and curved ribs surround a genuine open lantern. The bands
// use the same aperture through all roof layers so the upper windows light
// the tables and the crown reads from the street.
export function oculus(K,y,xSize,zSize,h,z,c,m){
  const {b,emit}=K, cut=4.04;
  for(const q of [-1,1]){
    b(q*(xSize+cut)/4,y,z,(xSize-cut)/2,h,zSize,c,m);
    const end=z+q*zSize/2,span=Math.abs(end)-cut/2;
    b(0,y,(end+q*cut/2)/2,cut,h,span,c,m);
  }
  emit('inCollar',0,y,0,cut,h,cut,c,m);
}
export function drum(S,K){
  const {b,emit,cyl,lit}=K,{H,wall:W}=S;
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8, s=Math.sin(a),c=Math.cos(a);
    const piece=(r,y,w,h,d,col,m)=>b(s*r,y,c*r,w,h,d,col,m,a);
    piece(2.078,H+.751,.171,1.269,.291,W,stone);
    piece(2.057,H+.751,.193,.188,.393,bronze,brass);
    piece(2.057,H+1.85,.209,.167,.4,bronze,brass);
    piece(1.981,H-.191,.07,.94,.096,bronze,brass);
    if(i%2===0){
      cyl(s*1.282,3.11,c*1.282,.024,H+2.16-3.11,bronze,brass);
      cyl(s*1.282,2.822,c*1.282,.088,.314,bronze,brass);
      lit(s*1.282,2.774,c*1.282,.128,.066,.128,lamp,2.67);
    }
  }
  for(const [h,w,d,col,m] of [[H-.131,4.164,.121,bronze,brass],[H+.731,4.53,.131,W,stone],
    [H+1.943,4.555,.138,W,stone],[3.065,2.633,.095,bronze,brass],[2.963,2.617,.036,bronze,brass]]){
    emit('inHoop',0,h,0,w,d,w,col,m);
  }
  emit('inVault',0,H+2.044,0,4.22,1.98,4.22,[.195,.241,.204],metal);
  emit('inLantern',0,H+2.01,0,4.761,2.684,4.761,[.125,.274,.236],metal);
}

function suite(S,K){
  const {H,wall:W,accent:A,partition:v,plan,flip:F}=S;
  const {b,lit}=K,gate=plan.gate,lo=gate-1.018,hi=gate+1.018;
  const span=(a,z,y,h,c,m)=>b((a+z)*.5*F,y,v,z-a,h,.166,c,m);
  span(-4,lo,0,H,W,plaster);
  span(hi,4,0,H,A,wood);
  span(lo,hi,2.369,H-2.369,W,plaster);
  // An open pocket door on a recessed track, plus a projecting privacy fin.
  for(let q of [lo,hi])b(q*F,0,v,.092,2.421,.218,walnut,wood);
  b((gate-.81)*F,2.338,v+.125,4.029,.105,.088,ink,metal);
  b((lo-.819)*F,.032,v+.144,1.691,2.276,.077,A,wood);
  for(let j=0;j<11;j++)b((lo-.111-.142*j)*F,.09,v+.2,.048,2.152,.046,honey,wood);
  b((lo-.127)*F,.966,v+.245,.041,.395,.077,bronze,brass);
  for(let q of [-1,1])b((lo-.297)*F,0,v+.619+q*.479,.128,H,.128,walnut,wood);
  for(let j=0;j<8;j++)b((lo-.297)*F,.091,v+.233+j*.106,.065,H-.136,.051,A,wood);
  b(-1.868*F,H-.308,1.299,4.19,.166,3.872,shade(W,.88),plaster);
  lit(-1.868*F,H-.33,3.109,3.656,.03,.047,lamp,2.45);
}

function oven(S,K){
  const {b,emit,lit}=K,{flip:F,plan,partition:v,wall:W,H}=S;
  const gate=plan.gate;
  const span=(a,z,y,h,col,m)=>b((a+z)*.5*F,y,v,z-a,h,.173,col,m);
  span(-4,-3.527,0,H,W,stone);
  span(-3.527,-.25,0,1.047,walnut,wood);
  span(-3.527,-.25,2.411,H-2.411,W,stone);
  span(-.25,gate-1.049,0,H,W,stone);
  span(gate+1.049,4,0,H,W,stone);
  span(gate-1.049,gate+1.049,2.518,H-2.518,W,stone);
  b(-1.894*F,1.047,v,3.41,.091,.663,honey,wood);
  emit('inLintel',-1.89*F,1.949,v,3.495,.582,.263,walnut,wood);
  emit('inArch',gate*F,2.048,v,2.278,.71,.261,walnut,wood);
  for(const q of [-1,1])b((gate+q*1.047)*F,0,v,.127,2.113,.254,walnut,wood);
  lit(-1.874*F,2.382,v-.134,2.476,.033,.064,lamp,3.41);
  for(let j=0;j<5;j++)K.bottle((-3.253+j*.177)*F,1.14,v);
}

// Different sectional systems keep the rear plane from reading as the
// same two-sided proscenium in every shop.
export function divide(S,K,trim,join){
  const {plan:{kind},type,flip:F,wall:W,accent:A,H,partition:v}=S;
  const {b,emit,lit,cyl,roll}=K;
  if(['arcade','aisles','yard'].includes(kind))return;
  if(kind==='suite')return suite(S,K);
  if(kind==='oven')return oven(S,K);
  if(kind==='rotunda'){
    for(const side of [-1,1])for(const z of [-2.287,2.287]){
      emit('inColumn',side*3.256,0,z,.502,H,.502,W,stone);
      for(const y of [.04,H-.318])b(side*3.256,y,z,.573,.243,.573,bronze,brass);
    }
    return;
  }
  if(['loft','control','produce'].includes(kind)){
    // Open span with overhead runners. The fixtures below define the routes.
    for(let q of [-1,1]){
      const x=q*(kind==='loft'?1.469:.998),col=kind==='loft'?honey:steel;
      b(x,H-.373,.194,.142,.239,5.932,col,join);
      b(x,H-.412,.194,.207,.053,5.961,trim,join);
      if(kind==='control')lit(x,H-.445,.072,.087,.034,4.987,[.72,.865,1],4);
    }
    return;
  }
  if(kind==='club'||kind==='conservatory'||kind==='bench'){
    const side=kind==='club'?-F:F,u=2.586*side;
    // A single service wall with one return, opening onto a long gallery.
    const width=kind==='club'?2.747:2.604;
    b(u,0,v,width,H,.175,W,stone);
    b(u,0,v+.105,width,.804,.076,A,wood);
    b(u,.804,v+.111,width,.052,.12,trim,join);
    b(u-side*(width*.5-.028),0,v-.376,.156,H,.826,trim,join);
    if(kind==='club'){
      for(let i=0;i<14;i++)b(-u+(i-6.5)*.171,1.966,v,.089,H-1.966,.167,honey,wood);
    }else if(kind==='conservatory'){
      for(let j=0;j<3;j++)K.plant(-u+(j-1)*.542,2.067,v,.375,A);
      b(-u,1.984,v,2.076,.083,.442,walnut,wood);
      for(let q of [-1,1])cyl(-u+q*.892,2.053,v,.023,H-2.053,steel);
    }else{
      b(-u,1.09,v,2.387,1.479,.16,ink,metal);
      for(let q of [-1,1])b(-u+q*1.151,0,v,.107,H,.19,steel,metal);
    }
    return;
  }
  const serving=kind==='kitchen'||kind==='line'||kind==='station',heavy=S.form==='civic',curved=heavy||S.form==='vault';
  const opening=heavy?1.318:kind==='library'?1.425:1.148;
  for(const side of [-1,1]){
    const split=side===F&&serving,w=4-opening,ux=side*(opening+w/2);
    if(split){
      b(ux,0,v,w,.977,.159,A,tile);
      b(ux,.977,v,w+.06,.088,.54,trim,join);
      b(ux,2.338,v,w,H-2.338,.176,W,stone);
      if(kind!=='station')for(let i=0;i<5;i++)K.mug(ux+(i-2)*.172,1.066,v,roll()<.5?paper:A);
    }else{
      b(ux,0,v,w,H,.158,W,stone);
      if(kind==='booth'){
        for(let j=0;j<14;j++)b(ux+(j-6.5)*w/14,.04,v-.156,.117,H-.154,.112,j%2?walnut:ink,wood);
      }else{
        b(ux,0,v+.092,w,.657,.048,A,wood);
        for(let j=0;j<8;j++)b(ux+(j-3.5)*w/8,0,v+.138,.041,.669,.039,trim,join);
        b(ux,.662,v+.095,w,.055,.16,trim,join);
      }
    }
    b(side*opening,0,v,.132,H,.234,trim,join);
    if(curved)emit('inColumn',side*(opening+.02),0,v+.12,.279,2.113,.279,trim,join);
  }
  if(kind==='library'||kind==='registry'){
    for(let i=0;i<9;i++)b((i-4)*opening*.218,2.453,v,.078,H-2.453,.125,trim,join);
  }else b(0,2.579,v,2*opening,H-2.579,.17,W,stone);
  if(curved)emit(heavy?'inArch':'inLintel',0,2.08,v,2*opening+.246,heavy?.96:.685,.345,trim,join);
  else b(0,2.45,v,2*opening+.19,.17,.299,trim,join);
}
