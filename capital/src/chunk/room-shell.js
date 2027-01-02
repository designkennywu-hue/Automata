import {marketOpening} from './fern-packing.js';
import { residentialFront } from './residential-front.js';
import { gardenBacking, gardenFit, gardenWindow } from './garden-home.js';
import { porch, specialRoof } from './room-roofs.js';
import { divide, oculus, drum } from './room-plans.js';
import { wood,parquet,tile,linen,brass,stone,plaster,metal,china,ink,bronze,paper,
  rust,steel,walnut,honey,mist,lamp,shade } from './room-kit.js';

// Leave the original first instance in place. Rebuild the other three
// shoulders of the cut from the host footprint. No street or plot moves.
function recess(D,f,K,S) {
  const {i,y,h,L,B,mat,color,seed}=f.host, top=f.y+3.55;
  D[i+1]=top; D[i+5]=y+h-top;
  const surround=(u,v,w,d)=>K.b(u,y-f.y,v,w,top-y,d,color,mat,0,seed,4200);
  const wing=(L-8.4)/2;
  if(S.biome==='future'&&f.type==='garden'&&marketOpening(D,f))f.fernWing=true;
  for(const q of [-1,1])if(!f.fernWing||q<0)surround(q*(4.2+wing/2),0,wing,7.2);
  const extra=f.extra||0;
  if(extra)for(const q of [-1,1]){
    if(f.fernWing&&q>0)surround(3.6,-3.6-extra/2,1.2,extra);
    else surround(q*(L+6)/4,-3.6-extra/2,(L-6)/2,extra);
  }
  if(gardenFit(f,S))gardenBacking(f,S,K);
  else surround(0,-(B+extra)/2,L,B-7.2-extra);
  if(f.y-y>.23)K.b(0,y-f.y,0,8.4,f.y-y-.16,7.2,color,stone);
}
export function shell(world,f,S,K) {
  const { b,lit,emit,plaque,plant,point,roll,pick }=K;
  const {type,accent:A,wall:W,form,id,flip:F,variant}=S;
  const heavy=form==='civic', rustic=['timber','harbor','vault'].includes(form);
  const plantRoom=form==='garden', industrial=form==='hangar', neon=type==='noodles';
  const timber=rustic||form==='home'||form==='salon'||type==='book';
  // Painted interiors continue through the opening to their annexes.
  // Leave the stone vaults, civic masonry, steel sheds and kiln walls exposed.
  const painted=type!=='pottery'&&type!=='repair'&&(
    timber&&form!=='vault'||type==='cafe'||type==='quick'||type==='noodles'||type==='office');
  const lining=painted?plaster:industrial?metal:stone;
  const trim=industrial?steel:rustic?walnut:heavy?bronze:ink;
  const join=industrial?metal:rustic?wood:brass;
  const H=f.host?3.36:heavy?4.59:industrial?3.96:3.54;
  S.H=H;
  if(f.host)recess(world.data,f,K,S);
  // The stock and main rooms share an origin in metres. Encode only
  // the annex offset, keeping the two cuts on the same board or tile.
  const homeFloor=type==='home'?{
    city:[parquet|64,[.294,.164,.089]],town:[parquet,[.369,.197,.079]],
    suburb:[parquet|128,[.452,.285,.147]],towers:[tile|64,[.385,.343,.288]],
    future:[tile|128,[.326,.378,.333]]
  }[S.biome]:null;
  const floor=homeFloor?.[0]??(timber?parquet:plantRoom||form==='arcade'?tile:stone);
  const floorColor=homeFloor?.[1]??(timber?shade(honey,.86):heavy?[.35,.34,.32]:plantRoom?[.26,.31,.265]:[.197,.186,.17]);
  function slab(z,width,depth){
    const phase=roll();
    b(0,-.22,z,width,.22,depth,floorColor,floor,0,(floor&15)===1||(floor&15)===2?z:phase);
  }
  slab(0,8.4,7.2);
  if(type==='reading')oculus(K,H,8.4,7.2,.2,0,W,stone);
  else b(0,H,0,8.4,.195,7.2,shade(W,.88),lining);
  if(f.extra){
    const d=f.extra, z=-3.6-d/2;
    slab(z,6,d);
    b(0,H,z,6,.19,d,W,painted?plaster:stone);
    if(gardenFit(f,S))gardenWindow(f,S,K,world);
    else b(0,0,-3.52-d,6,H,.16,W,painted?plaster:stone);
    for(const q of [-1,1]){
      b(q*2.92,0,z,.16,H,d,W,painted?plaster:stone);
      b(q*2.68,0,-3.5,3.04,H,.2,W,painted?plaster:stone);
      b(q*1.162,0,-3.5,.103,2.492,.287,trim,join);
    }
    b(0,2.493,-3.5,2.32,H-2.493,.2,W,painted?plaster:stone);
    b(0,2.427,-3.5,2.438,.108,.303,trim,join);
  }else if(S.biome==='oldtown'&&type==='pottery'){
    // Glaze bench and drying rack flank the firing room's rear window.
    // Use a real opening so daylight and platform views work in both directions.
    for(const q of [-1,1])b(q*2.639,0,-3.5,3.122,H,.2,W,stone);
    b(0,0,-3.5,2.156,1.356,.2,W,stone);
    b(0,2.939,-3.5,2.156,H-2.939,.2,W,stone);
  }else b(0,0,-3.5,8.4,H,.2,W,lining);
  const fern=type==='garden'&&S.biome==='future';
  const jamb=type==='home'?1.06:industrial?1.83:rustic?1.29:heavy?1.41:plantRoom?1.63:1.32;
  const offset=S.offset=['suite','oven','produce','rotunda','control','loft'].includes(S.plan.kind)?F*S.plan.entry:heavy?0:industrial?-.77*F:form==='home'?.17*F:F*(variant-1.5)*.265;
  for (const side of [-1,1]){
    // Cap the wall at the back wall. A narrow exterior return carries the
    // corner past the shop mullion instead of sharing its outer face.
    b(side*4.1,0,.007,.2,H,6.814,W,lining);
    if(type!=='home')b(side*4.199,0,3.398,.036,H,.223,trim,join,0,.127,332);
    b(side*3.966,0,0,.074,.155,6.8,trim,join);
    b(side*3.94,H-.22,0,.13,.215,6.8,trim,join);
    if(type==='home'||fern)continue;
    const wide=4.2-jamb-side*offset;
    const u=side*(4.2-wide/2),h=heavy?.91:plantRoom?.26:industrial?.436:.51+.095*variant;
    b(u,0,3.45,wide,h,.294,A,rustic?wood:stone);
    b(u,h,3.45,wide+.03,.075,.43,trim,join);
    // Open display bays with solid mullions and retractable shutters.
    const bars=form==='home'&&side===F?1:heavy?4:rustic?3:plantRoom?2:industrial?1:1+(variant+(side===1?1:0))%3;
    for(let j=0;j<=bars;j++){
      const end=!j||j===bars, x=offset+side*(jamb+.085+(wide-.17)*j/bars);
      b(x,h,3.45,end?.17:.05,H-h,.165,trim,join);
      if(end)b(x,h+.08,3.548,.038,H-h-.09,.045,bronze,brass);
    }
    b(u,2.22,3.45,wide,.064,.185,trim,join);
    if(industrial||form==='home'&&side!==F||form==='arcade'){
      const count=Math.floor(roll()*7+2);
      for(let j=0;j<count;j++)b(u,2.52-j*.088,3.535,wide-.16,.06,.089,shade(A,1.22),industrial?metal:wood);
    }
    if(rustic||form==='home'){
      for(let j=0;j<7;j++)b(side*(4.01-j*.058),.77,3.23,.052,1.8,.058+.04*(j%2),shade(paper,.9-.09*(j%2)),linen);
    }
  }
  if(!fern){
    divide(S,K,trim,join);
    // Section and truss spacing vary with construction, independently of decor.
    const n=type==='reading'?0:heavy?4:industrial?5:rustic?6:plantRoom?11:3;
    for(let i=0;i<n;i++){
      const z=6.41*((i+.5)/n-.5);
      b(0,H-.14,z,8,.144,plantRoom?.069:.15,trim,join);
      if(heavy){
        emit('inArch',0,H-1.22,z,8,1.19,.26,shade(W,.73),stone);
        for(const s of [-1,1])b(3.82*s,0,z,.33,H-1.16,.265,shade(W,.73),stone);
      }
      if(industrial)for(let s of [-1,1])b(s*2.93,H-.29,z,1.18,.09,.18,steel,metal);
    }
    // Flashing, porch threshold and deep lettered lintel. The main aisle stays
    // at least 1.8 m clear from the exterior landing to the back room.
    b(0,2.56,3.46,8.4,H-2.56,.28,A,industrial?metal:wood);
    // Drop the reveal 12 mm below the lintel soffit, preserving its top edge.
    b(0,2.548,3.66,8.48,.094,.42,trim,join);
    b(0,H-.103,3.66,8.5,.097,.42,trim,join);
    if(form!=='home'){
      const w=heavy?3.37:2.54;
      plaque(0,2.66+(H-2.66-w*.25)*.5,3.625,w,id,neon?[.66,.049,.124]:A);
      if(heavy)for(let q of [-1,1])for(let i=0;i<4;i++)b(2.91*q,2.78+i*.12,3.63,1.55,.044,.03,bronze,brass);
    }
    if(form==='home'&&type!=='home')porch(S,K);
    if(type!=='quick'&&(form==='arcade'||form==='timber'||type==='wine')){
      const n=neon?10:form==='vault'?9:13+2*variant;
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*8.29/n, c=neon?(i%3?A:ink):(i%2?A:paper);
        if(neon||type==='supply'){
          b(u,2.63,4.05,8.29/n,.09,1.14,c,linen);
          b(u,2.43,4.58,8.29/n-.012,.217,.081,c,linen);
        }else if(form!=='vault'||Math.abs(u)>1.46){
          emit('inAwning',u,2.378,4.169,8.29/n,.372,1.132,form==='vault'?A:c,linen);
        }
      }
      if(!neon)for(const q of [-1,1])b(q*3.965,2.46,4.08,.054,.044,1.301,trim,join);
      if(neon)for(let q of [-1,1]){
        lit(q*3.05,2.26,3.66,1.79,.041,.043,[.16,.81,1],6);
        lit(offset+q*(jamb+.068),.14,3.59,.047,2.26,.059,[1,.096,.19],5);
        for(let i=0;i<3;i++)K.pendant(q*(2.182+.69*i),2.017,4.26,2.667,1);
      }
    }
    if(industrial){
      // The folded roller shutter rides in steel tracks. Pair it with a
      // smaller service door and an inset grip on the wide return.
      for(const q of [-1,1]){
        b(offset+q*(jamb+.044),0,3.589,.096,2.57,.121,steel,metal);
        for(let j=0;j<6;j++)b(offset+q*(jamb+.044),.067+j*.384,3.657,.097,.164,.023,honey,metal);
      }
      for(let i=0;i<5;i++)b(offset,2.433+i*.068,3.697,jamb*2,.061,.143,shade(steel,1.5),metal);
      b(F*3.378,0,3.63,1.209,2.437,.17,ink,metal);
      b(F*3.378,.026,3.739,1.056,2.313,.06,A,metal);
      b(F*3.378,1.487,3.779,.685,.562,.038,steel,metal);
      b(F*3.378,1.546,3.806,.58,.455,.027,ink,metal);
      b(F*3.095,1.05,3.809,.234,.054,.116,bronze,brass);
    }
    if(plantRoom||(form==='home'&&type!=='home')||form==='salon'){
      for(let q of [-1,1]){
        b(q*2.94,.17,3.76,1.61,.46,.452,trim,metal);
        for(let j=0;j<3;j++)plant(q*2.94+(j-1)*.46,.57,3.78,.46+.28*roll(),A);
      }
    }
  }
  // Each run meets the actual terrain of its parcel. The deeper courses
  // extend down to the foundation on sloping sites.
  const rise=Math.max(.036,f.rise??.22),steps=Math.ceil(rise/.165);
  const run=Math.min(3.83,Math.max(1.33,rise*7.25)),width=Math.min(1.733,2*jamb-.223);
  const descent=(rise+.024)/.946;
  emit('inRamp',offset,-descent,3.598+run*.5,width,descent,run,shade(W,.641),stone);
  for(const q of [-1,1]){
    emit('inRamp',offset+q*(width*.5+.027),-descent,3.598+run*.5,.057,descent+.039,run,trim,join);
    for(let j=0;j<steps;j++){
      const top=-j*rise/steps, wing=jamb+.091+.052*j-width*.5-.057;
      if(wing>.05)b(offset+q*(width*.5+.057+wing/2),-rise-.16,(fern?3.768:3.76)+j*.334,
        wing,rise+.16+top,.334,shade(W,.7-.044*j),stone);
    }
  }
  f.ramp={run,width,rise,offset};
  const matWidth=Math.min(2.31,jamb*1.61);
  b(offset,.002,3.008,matWidth,.013,.706,shade(A,.68),linen);
  for(let q of [-1,1])b(offset,.016,3.008+q*.278,matWidth,.006,.015,honey,linen);
  if(!f.host)roof(f,S,K,trim,join);
  if(type==='home')residentialFront(f,S,K,world);
  point(-F*1.83,H-.68,1.3,6,neon?[1,.16,.2]:lamp,heavy?25:12);
  point(2.1*F,2.62,1.18,4.5,neon?[.21,.61,1]:[.79,.89,1],7.5);
  point(.43,2.8,f.extra?-3.82:-2.21,f.extra?6.3:4.65,industrial?[.8,.9,1]:lamp,f.extra?18:11);
  point(0,2.62,4.12,3.84,neon?[1,.073,.181]:lamp,5);
}

function roof(f,S,K,trim,join){
  const {form,H,wall:W,accent:A}=S;
  const {emit,b,cyl,lit}=K;
  if(specialRoof(S,K))return;
  if(form==='vault'||form==='timber'){
    emit('gable',0,H+.16,0,9.1,1.84,7.93,rust,5);
    b(0,H+1.98,0,9.21,.158,.24,trim,join);
    for(let i=0;i<14;i++)b(-3.9+i*.6,H-.09,3.68,.12,.205,.67,trim,join);
    if(form==='vault'){
      b(-2.76,H,.69,.61,1.91,.61,W,stone);
      b(-2.76,H+1.9,.69,.76,.16,.76,walnut,stone);
      for(const q of [-1,1])cyl(-2.76+q*.173,H+2.05,.69,.25,.46,rust,china);
    }
  } else if(form==='civic'){
    for(let q of [-1,1]) {
      if(S.type==='records'){
        for(let j=0;j<5;j++)b(q*(2.79+.248*j),.04,4.087,.157,H+.159,.666,j%2?trim:W,j%2?join:stone);
      }else if(S.type==='reading'){
        emit('inColumn',q*3.76,0,4.07,.73,H+.18,.73,W,stone);
      }else for(const x of [1.78,3.76])emit('inColumn',q*x,0,4.07,.586,H+.22,.586,W,stone);
      b(q*2.75,-.13,4.04,2.8,.21,1.07,W,stone);
    }
    for(const [i,h] of [[0,.2],[1,.14],[2,.31]]){
      const slab=[H+h+i*.12,9.07-.34*i,8.4-.39*i,.24,.3,i===1?trim:W,i===1?join:stone];
      if(S.type==='reading'){
        // Keep the circular reveal continuous between stepped cornices.
        // The original first two courses overlapped and the last one floated.
        slab[3]=[.06,.29,.24][i];
        oculus(K,...slab);
      }
      else b(0,slab[0],.3,slab[1],.24,slab[2],slab[5],slab[6]);
    }
    if(S.type==='reading'){
      emit('inArch',0,H-1.725,4.11,7.92,1.961,.459,W,stone);
      drum(S,K);
    }else if(S.type==='archive'){
      emit('gable',0,H+.77,3.535,1.61,1.445,8.46,W,stone,Math.PI/2);
      emit('ring',0,H+.941,4.394,.813,.813,.153,trim,join);
    }
  } else if(form==='hangar'){
    for(let j=0;j<4;j++) {
      b(-3+j*2,H+.18,0,1.98,.206,7.31,steel,metal);
      for(let q of [-1,1])b(-3+j*2+q*.92,H+.38,0,.054,.094,7.32,ink,metal);
    }
    for(let j=0;j<3;j++) {
      cyl(-3+j*.58,H+.15,-2,.48,1.2,steel);
      cyl(-3+j*.58,H+1.27,-2,.53,.088,ink);
    }
    cyl(2.66,H,-1.72,.1,2.21,steel); lit(2.66,H+2.2,-1.72,.136,.165,.136,rust,6);
  } else {
    b(0,H+.15,0,8.7,.15,7.51,trim,join);
    for(let i=0;i<8;i++)b(0,H+.27,-2.9+i*.118,3.5,.27,.061,A,metal);
  }
}
