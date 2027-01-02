// Keep the original diner and its occupied top floor. Re-cut only the
// reserved middle strip, with one opening and counter per service side.
import assert from 'node:assert/strict';
export function diner(S){
  const {after,lo:a,hi:b,mid:m,q,copy,box,at,selected,slab,lamp,route,eye}=S;
  const L=q.length,rear=3.2+q.lease.bayDepth,p=q.lease.signs[1];
  assert(selected.length===138);
  const clipped=new Set([192849,193387,193388,193390,197200,198011,198012]);
  const replaced=new Set([197999,195675,195676,195683,195685,195684,195686]);
  for(const t of selected){
    const id=t.i;
    if(id===193386)continue; // Trade surface is laid over a real plinth below.
    if(after&&replaced.has(id))continue;
    if(after&&clipped.has(id)){
      // The front rim lands on the two new posts. Rear and side members
      // terminate at the bearing faces of the new wall returns.
      const bearing=id===192849?.65:.30;
      for(const [l,r] of [[t.l,a-bearing],[b+bearing,t.r]])if(r-l>.06){
        const [x,z]=at((l+r)/2,t.v);
        copy(t,false,raw=>{raw[0]=x;raw[2]=z;raw[4]=r-l;});
      }
    }else if(after&&(id===195678||id===195677)){
      const [x,z]=at(t.u+p.delta,t.v);
      copy(t,false,row=>{row[0]=x;row[2]=z;});
    }else copy(t,id===197201);
  }
  // 4.9 m joins for the mockup's datum at y10. Existing City entrances
  // stay at y10.21 and the full lease floor remains at y10.26.
  function outside(l,r){
    slab('court apron',l,r,-4.9,0,0,.21,'stone');
    slab('arcade base',l,r,0,3,.21,.21,'stone');
    slab('back',l,r,rear,13,.21,.21,'ash');
    slab('lane apron',l,r,13,18.2,.21,0,'ash');
    slab('threshold',l,r,3,4,.21,.26,'stone');
    slab('trading floor',l,r,4,rear,.26,.26,'clay');
  }
  if(after){outside(0,a);outside(b,L);}else outside(0,L);
  if(after){
    for(const [l,r,t] of [[a,a+1.89,'stone'],[a+1.89,a+2,'ochre'],[a+2,b,'slate']]){
      const heights=[[-4.9,0],[0,.228],[.75,.21],[3,.21],[4,.26],[10,.26],[11,.21],[13,.21],[18.2,0]];
      for(let j=1;j<heights.length;j++){
        const [v,h]=heights[j-1],[d,H]=heights[j];slab('service passage',l,r,v,d,h,H,t);
      }
    }
    // Keep two hard bearings outside the opening. Set the middle return
    // back under the 300 mm crosspiece to form the meal hatch.
    for(const [l,r] of [[a-.65,a],[b,b+.65]])box('post',l,r,.025,.775,.21,3.63,'wall');
    for(const [l,r] of [[a-.30,a],[b,b+.30]]){
      // Low sills taper with the walk. Use normal box profiles for
      // the vertical returns, so the map gives them the same envelope
      // as the neighbouring box walls.
      slab('cheek sill',l,r,3.2,4,.26,.26,'brick',.22,.26);
      box('cheek',l,r,3.2,4,.26,3.63,'brick');
      box('low return',l,r,4,rear,.26,1.093,'brick');
      box('front jamb',l,r,4,4.42,1.093,3.63,'red');
      box('last jamb',l,r,6.91,7.33,1.093,3.63,'jade');
      box('rear jamb',l,r,7.33,rear,1.093,3.63,'brick');
      box('opening rim',l,r,4.42,6.91,2.38,2.59,'ochre');
      box('service opening head',l,r,4.42,6.91,2.59,3.63,l<a?'red':'jade');
      box('rear return',l,r,rear,11.93,.21,3.63,'brick');
      box('return trim',l,r,11.93,12.15,.21,3.63,'rice');
      box('gate',l,r,12.15,13,.21,3.63,'jade');
      const inner=l<a?[l-.49,r]:[l,r+.49];
      box('pass counter',...inner,4.42,6.91,1.093,1.177,'oak');
      for(let i=0;i<3;i++){
        const d=4.61+i*.51;
        box('packed meal',l+.023,r-.023,d,d+.38,1.177,1.391,i===1?'rice':'red');
        box('meal lid',l+.011,r-.011,d-.013,d+.393,1.391,1.43,'rice');
      }
    }
    // Recessed collection openings have a bright colour on each side.
    // Pilasters are outside the 6 m clear band in the wall itself.
    // Full 3.37 m clear. The transfer occupies a single 780 mm zone.
    box('arcade transfer',a-.65,b+.65,.025,.775,3.63,4.41,'brick');
    box('transfer',a-.30,b+.30,3.2,13,3.73,4.41,'wall');
    box('left bearing',a-.30,m-.81,3.2,13,3.63,3.73,'wall');
    box('right bearing',m+.81,b+.30,3.2,13,3.63,3.73,'wall');
    let last=3.2;
    for(const d of [3.2,7.61,12.71]){
      if(d>last)box('soffit infill',m-.81,m+.81,last,d,3.63,3.73,'wall');
      box('hatch light',m-.81,m+.81,d,d+.19,3.63,3.73,'lamp');
      lamp('hatch wash',m,d+.095,3.572,6.39,11.8);last=d+.19;
    }
    box('lintel end',m-.81,m+.81,last,13,3.63,3.73,'wall');
    box('front soffit',a-.65,b+.65,-.126,.025,3.719,4.29,'red');
    box('rear soffit',a-.30,b+.30,13,13.206,3.73,4.26,'jade');
    for(const [l,r] of q.lease.furniture.next){
      box('counter',l+.03,r-.03,rear-1.01,rear-.27,.26,1.10,'jade');
      box('counter top',l,r,rear-1.025,rear-.255,1.10,1.174,'oak');
    }
    // Drawers adjacent to the cut are replaced with shorter, complete
    // fronts. Other panels and the three dining booths stay untouched.
    for(const [l,r] of [[29.71,a-.51],[b+.51,47.844]]){
      box('drawer',l,r,rear-1.067,rear-1.01,.35,1.057,'oak');
      const u=(l+r)*.5;box('drawer pull',u-.12,u+.12,rear-1.13,rear-1.067,.939,.999,'gilt');
    }
    for(const door of q.lease.doors){
      // The old arcade is open. The staff portal is marked at lintel
      // height, preserving the full front walk and 1.78 m clear line.
      const [l,r]=door.clear;
      box('staff door',l,r,2.968,3.05,2.65,2.80,'red');
      box('door bracket',l,r,3.05,3.157,2.65,3.76,'jade');
    }
    // Lunch returns on the court and a stacked delivery cage at the back.
    // Feet meet the sloping apron on four independent piers.
    for(const near of [true,false]){
      const center=m+(near?-4.49:4.54),z=near?-3.51:16.83;
      const colour=near?'red':'jade';
      for(const s of [-1,1])for(const w of [-1,1]){
        const u=center+s*1.084,d=z+w*.504;
        const y=near?.21*(4.9+d)/4.9:.21*(18.2-d)/5.2;
        box('bay feet',u-.09,u+.09,d-.09,d+.09,y-.004,.49,'soot');
        box('bay upright',u-.09,u+.09,d-.09,d+.09,.49,3.37,colour);
      }
      box('bay crown',center-1.42,center+1.42,z-.87,z+.87,3.37,3.62,colour);
      box('bay cap',center-1.51,center+1.51,z-.95,z+.95,3.62,3.758,'gilt');
      // Extend the deep eave across the way to a matching free-standing
      // pier. The inlaid day stripe makes the far collection point legible.
      const flip=near?1:-1,U=m+flip*3.39;
      const foot=d=>near?.21*(4.9+d)/4.9:.21*(18.2-d)/5.2;
      const q=Math.min(foot(z-.38),foot(z+.38));
      box('far foot',U-.32,U+.32,z-.38,z+.38,q-.001,.46,'soot');
      box('apron pier',U-.294,U+.294,z-.337,z+.337,.46,3.758,colour);
      for(const sign of [-1,1]){
        const v=z+sign*.34;
        for(let j=0;j<3;j++)box('tray stripe',U-.30,U+.30,v-.003,v+.003,1.10+j*.45,1.34+j*.45,'rice');
      }
      const inward=center+flip*1.42,inner=center+flip*1.51;
      const pair=(p,q)=>[Math.min(p,q),Math.max(p,q)];
      box('gateway lintel',...pair(inward,U-flip*.294),z-.32,z+.32,3.49,3.62,colour);
      box('edge inlay',...pair(inner,U-flip*.294),z-.33,z+.33,3.62,3.758,'gilt');
      box('collection marker',...pair(center-flip*.97,U+flip*.42),z-.405,z+.405,3.758,4.18,colour);
      for(let i=0;i<(near?3:2);i++){
        const x=m+1.14*(i-(near?1:.5));
        box('tray fin',x-.39,x+.39,z-.28,z+.28,4.18,4.46,'rice');
      }
      box('bay lamp',center-.88,center+.88,z-.22,z+.22,3.28,3.37,'lamp');
      lamp('meal collection',center,z,3.239,6.2,10.2);
      for(let i=0;i<(near?2:3);i++){
        const y=.49+.733*i;
        box('delivery shelf',center-.994,center+.994,z-.56,z+.56,y,y+.14,'oak');
        for(let j=-1;j<=1;j++){
          const x=center+j*.606;
          box('lunch box',x-.25,x+.25,z-.39,z+.39,y+.14,y+.473,j===0?colour:'rice');
          box('lid',x-.276,x+.276,z-.412,z+.412,y+.473,y+.544,'gilt');
        }
      }
    }
    route('dinerWalk',[a+1,-5.56],[a+1,.14],[a+1,12.61],[a+1,18.91]);
    route('dinerService',[b-2,19.07],[b-2,12.91],[b-2,1.18],[b-2,-5.64]);
    route('lunch',[m,-4.65],[m,1.7],[m,5.58],[a+1.31,5.58]);
    route('returns',[m,17.98],[m,6.03],[b-1.27,6.03]);
    for(const [i,d] of q.lease.doors.entries())route('kitchen'+i,...d.path);
  }
  eye('dinerCourt',m-1.16,-2.56,1.69,m+.25,8.5,1.923,66);
  eye('dinerLane',m+1.17,15.69,1.68,m-.34,4.7,1.91,64);
  eye('dinerCounter',m+.96,3.91,1.64,a-.24,5.94,1.811,68);
}
