import {shopId,shops} from './canal-signs.js';
// A named public building, measured from the civic walk. The cistern stays at
// grade. Raising its occupied banks keeps the canal floor intact beneath it.
export function exchange({x,z,r},streets,y,put,light) {
  const ink=[.034,.045,.052], zinc=[.07,.139,.144], brass=[.48,.225,.07],
    shell=[.38,.35,.30], opal=[.65,.76,.69], amber=[1,.51,.19], glass=[.045,.11,.15];
  const k=Math.min(1,(r-3)/102), paths={};
  const world=([u,v,h=0])=>[x+u*k,y+h,z+v*k];
  let n=0;
  function b(u,h,v,w,H,d,c=ink,m='raw',rot=0) {
    n++;
    put('box',x+u*k,y+h,z+v*k,w*k,H,d*k,m,c,{rot,deep:true,seed:m==='glow'?.85:(n*.61803399)%1});
  }
  const entries=[];
  for(const s of streets) if(s.kind!=='walk') for(const p of [s.p[0],s.p.at(-1)]) {
    if(Math.abs(Math.hypot(p[0]-x,p[1]-z)-r-4)<.05)
      entries.push([(p[0]-x)/k,(p[1]-z)/k]);
  }
  const entry=(u,v)=>entries.reduce((q,p)=>Math.hypot(p[0]-u,p[1]-v)<Math.hypot(q[0]-u,q[1]-v)?p:q,[u*2,v*2]);
  function walk(name,line,width) {
    paths[name]=line.map(world);
    for(let i=1;i<line.length;i++){
      const [a,c]=line[i-1],[d,e]=line[i],len=Math.hypot(d-a,e-c);
      const angle=Math.atan2(d-a,e-c);
      b((a+d)/2,-.11,(c+e)/2,width,.144+(.003*i),len+.12,shell,'paving',angle);
      for(const s of [-1,1]){
        const off=s*(width*.5-.26);
        b((a+d)/2+off*Math.cos(angle),.051,(c+e)/2-off*Math.sin(angle),.15,.025,len,brass,'tile',angle);
      }
    }
  }
  walk('spine',[entry(0,-109),[0,-68],[0,65],entry(-22,106)],13);
  walk('arcade',[entry(-107,20),[-73,-6],[74,-6],entry(109,7)],8);
  // Paired rental and trading wings. The two halves stop short of the cross lane.
  // Slab edges, fins and screened galleries carry across the cut on deep lintels.
  function tree(u,v,i) {
    b(u,0,v,3.8,.42,3.8,shell,'stone');
    b(u,.42,v,3.1,.16,3.1,ink,'raw');
    b(u,.57,v,.43,4,.45,brass,'raw');
    put('leaf',x+k*u,y+3.4,z+k*v,5+i%3,4+.3*i,5.8,'leaf',i%3?[.12,.23,.079]:[.39,.22,.042],{rot:i*.83,seed:.4,deep:true});
  }
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const u=side*12,v=-53+j*8;
      tree(u,v,j);
      b(u-side*2.1,.08,v,.78,.42,3,brass,'ribs');
    }
    const west=side<0, inner=west?37:19, outer=west?64:59, mid=side*(inner+outer)/2;
    const w=outer-inner, floors=west?6:10;
    for(const end of [-1,1]){
      const a=end<0?-58:4, d=end<0?42:52, v=a+d/2, front=v+end*d/2;
      b(mid,0,v,w-6,8,d-6,zinc,'ribs');
      for(const dir of [-1,1]){
        const u=mid+dir*(w/2-1);
        for(let j=0;j<7;j++){
          const t=a+(j+.5)*d/7;
          b(u,0,t,1.1,8,1,shell);
          b(u-dir*1.9,.3,t,.28,4,d/7-.6,glass,'tile');
          b(u-dir*1.9,4.3,t,.3,.4,d/7-.52,j%3?amber:opal,'glow');
          b(u-dir*1.6,.45,t-1,.22,3.65,.16,brass);
        }
        b(u,5.3,v,5,.44,d,brass,'ribs');
      }
      for(let j=0;j<6;j++){
        const u=mid-w*.5+(j+.5)*w/6;
        b(u,0,front-end,1.2,8,1.2);
        b(u,1,front-end*2.99,w/6-.4,4,.35,glass,'tile');
      }
      const levels=floors+(end<0?1:0), roof=8+4*levels;
      b(mid,8,v,w,roof-8,d,ink,'slots');
      for(let l=0;l<levels;l++){
        const h=8+4*l;
        b(mid,h,v,w+2,.54,d+2,ink,'stone');
        for(const dir of [-1,1]){
          const u=mid+dir*(w*.5+.1);
          b(u,h+.66,v,.21,2.55,d-.45,glass,'ribbon');
          b(u+dir*.48,h+1.5,v,.1,.16,d,brass);
        }
        b(mid,h+.82,front+end*.22,w-1,2.45,.5,l%4===1?opal:zinc,l%4===1?'glow':'ribbon');
      }
      for(let j=0;j<=w/2;j++){
        const u=mid-w*.5+j*2;
        b(u,7.8,front+end*.92,.28,roof-6,1.12,j%4?ink:brass,'ribs');
      }
      for(const dir of [-1,1])for(let j=0;j<=d/4;j++)
        b(mid+dir*(w*.5+.7),7.8,a+j*4,.75,roof-7,.38,j%3?ink:zinc);
      b(mid,roof,v,w+2,.72,d+2,shell);
      for(const dir of [-1,1]){
        // Staggered monitor roofs admit north light. Above the stair
        // the shorter monitor leaves a planted roof court facing the water.
        const short=west&&end>0&&dir>0, span=short?d*.4:d-5, center=short?v+d*.24:v;
        const u=mid+dir*w*.32;
        b(u,roof+.72,center,w*.35,2.7,span,zinc,'ribs');
        for(let j=0;j<Math.floor(span/4);j++){
          const t=center-span/2+2+j*4;
          b(u,roof+3.42,t,w*.35+.4,.25,3.85,j%5===0?zinc:glass,'tile');
          b(u,roof+3.42,t-1.95,w*.35+.4,.5,.14,brass);
        }
        if(short) for(let j=0;j<4;j++) {
          b(u,roof+.72,v-d*.38+j*5,6,.9,3.5,shell);
          put('leaf',x+u*k,y+roof+1.62,z+(v-d*.38+j*5)*k,5.8,4+j%3,4.3,'leaf',[.086,.195,.08],{seed:.51,deep:true});
        }
      }
    }
    b(mid,9,-6,w,2.1,20,ink);
    b(mid,11.1,-6,w-2,6,20,zinc,'ribbon');
    b(mid,17.1,-6,w,.45,20,shell);
    for(const offset of [-6,0,6]) b(mid,8.8,-6+offset,w-.5,.2,.4,amber,'glow');
    light(x+mid*k,y+6,z-6*k,14,amber,2);
  }
  // High reading room with two continuous transfer beams bearing on the cores.
  for(const v of [-23,46]){
    const h=v<0?26:18;
    for(const e of [-1,1])b(-9,h,v+e*5.5,56,2.25,1.3,ink,'ribs');
    b(-9,h+2.25,v,56,5.4,12,glass,'ribbon');
    for(let j=0;j<28;j++) for(const e of [-1,1]){
      b(-36+j*2,h+2.55,v+6.05*e,1.78,4.25,.15,j%8<3?amber:zinc,j%8<3?'glow':'tile');
      b(-36+j*2,h+2.25,v+6.32*e,.22,5.4,.72,brass);
    }
    b(-9,h+7.65,v,56,.64,14,ink);
  }
  // A public landing climbs over the spillway and descends beside the pool.
  const stair=[[-26,-6],[-26,-1]], rise=.16, run=.48, count=16, top=rise*count;
  for(const sign of [-1,1]){
    // Overlap only unequal risers. Millimetre cracks in packed floats can swallow a foot probe.
    for(let i=0;i<count-1;i++){
      const h=(i+1)*rise,v=10+sign*(10-(i+.5)*run);
      b(-26,0,v,17,h,run+.008,shell,'paving');
      b(-26,h-.032,v+sign*(run/2-.018),17,.04,.032,brass);
    }
  }
  b(-26,0,10,17,top,20-2*(count-1)*run,shell,'paving');
  stair.push([-26,0],[-26,7.68,top],[-26,12.32,top],[-26,20],[-26,22],[-12,22],[-12,53],[0,64]);
  paths.waterStair=stair.map(world);
  b(-26,.01,35,17,.13,22,zinc,'water');
  for(const e of [-1,1]){
    b(-26+e*8.75,0,35,.5,.35,23,shell);
    for(let i=0;i<6;i++) b(-26+e*(9.2+i*.57),0,35,.57,.18*(i+1),21,shell,'stone');
    b(-26+e*8.52,.16,35,.08,.08,21,[.12,.75,.9],'glow');
    light(x+(-26+e*8)*k,y+2,z+35*k,13,[.12,.66,1],2.5);
  }
  // Market bays turn towards the two corners of the southern approach.
  for(const side of [-1,1]) for(let i=0;i<5;i++){
    const angle=side*(.39+.096*i),u=87*Math.sin(angle),v=87*Math.cos(angle);
    const stall=(off,h,back,w,H,d,c,m)=>b(u+off*Math.cos(angle)+back*Math.sin(angle),h,v-off*Math.sin(angle)+back*Math.cos(angle),w,H,d,c,m,angle);
    stall(0,0,0,7.5,5.1,6,i%2?zinc:shell,'brick');
    // The outer footpath sees the service side, with a side hatch and a
    // louvred transom. Avoid presenting a blank wall to arriving foot traffic.
    stall(0,.9,3.1,5,2.65,.28,glass,'tile');
    stall(0,1.14,3.27,4.6,2,.1,i%3?amber:opal,'glow');
    for(let j=-2;j<=2;j++)stall(j*.82,1.12,3.35,.09,2.1,.19,zinc,'raw');
    stall(0,.82,3.61,5.35,.16,1.46,brass,'ribs');
    stall(0,3.64,3.83,6.3,.24,2,side<0?zinc:brass,'tile');
    stall(0,.16,-3.08,6,3,.2,glass,'tile');
    stall(0,3.16,-3.1,6,.47,.2,i%2?amber:opal,'glow');
    stall(0,3.75,-4,7.8,.32,3.8,i%2?brass:zinc,'ribs');
    stall(-.95,0,-4.16,4.1,1.08,1,brass,'tile');
    for(const e of [-1,1])stall(e*3.3,0,-5.25,.17,3.75,.17,ink,'raw');
  }
  // Public shops address the transverse arcades and continue on the
  // eastern side of the pool. Use the same sign atlas as the rental lanes.
  function kiosk(u,v,angle,j){
    const c=Math.cos(angle),s=Math.sin(angle);
    const part=(mesh,a,h,t,w,H,d,col,mat,seed=.42)=>put(mesh,x+(u+a*c+t*s)*k,y+h,z+(v+t*c-a*s)*k,w*k,H,d*k,mat,col,{deep:true,rot:angle,seed});
    const family=[shops.bakery,shops.tea,shops.kitchen,shops.retail,shops.grocer][j%5];
    const trim=[brass,zinc,[.39,.065,.04]][j%3];
    part('box',0,0,0,5.6,4.2,2.6,trim,'brick');
    part('box',0,.15,-1.33,4.95,2.6,.12,glass,'tile');
    part('box',0,3.12,-1.46,5.23,1,.28,trim,'shopSign',shopId(family[j%family.length]));
    part('box',0,2.82,-2.2,5.72,.21,2.6,trim,'ribs');
    part('box',0,2.66,-2.66,4.6,.12,.17,j%3?amber:opal,'glow');
    part('box',-.72,0,-2.73,3.13,1.04,.87,shell,'tile');
    part('person',.36,.03,-1.76,.54,1.7,.56,trim,'person',.17+j*.02);
    for(let i=0;i<3;i++)part(j%2?'box':'dome',-1.74+i*.59,1.04,-2.74,.49,.21+.13*((i+j)%3),.44,i%2?opal:brass,'tile');
    for(const e of [-1,1])part('box',e*2.61,0,-3.26,.14,2.86,.14,ink,'plain');
  }
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)kiosk(39+8*j,-6+side*7,side===1?0:Math.PI,j+(side+1)*2);
    for(let j=0;j<2;j++)kiosk(-45-9*j,-6+side*7,side===1?0:Math.PI,j+(side+1)*3);
  }
  for(let j=0;j<5;j++){
    kiosk(17,11+8.7*j,Math.PI/2,j+3);
    if(j%2===0)tree(10,12+8.7*j,j);
  }
  for(const q of [-1,1]){
    const u=-26+q*8.16;
    for(const h of [0,1]){
      for(let i=0;i<16;i++){
        const v=h===0?(i+.5)*run:20-(i+.5)*run;
        b(u,(i+1)*rise,v,.35,.48,run,shell,'tile');
        b(u,(i+1)*rise+.48,v,.35,.06,run,[.09,.49,.66],'glow');
      }
    }
    b(u,top,10,.35,.48,4.64,shell);
    b(u,top+.48,10,.35,.06,4.64,[.09,.49,.66],'glow');
    tree(-26+q*9,54,q+2);
  }
  // Copper clerestory framing an open slot over the landing. Cast the
  // screened light onto the stair, keeping the west and east exits open.
  for(const side of [-1,1]){
    const u=-26+side*9.25;
    for(const v of [1,10,19]){
      b(u,0,v,.68,8.45,.68,zinc,'ribs');
      b(u,0,v,1.1,.42,1.1,shell,'stone');
      b(u,1.45,v,.73,1.25,.73,[.31,.73,.85],'glow');
    }
    b(u,8.45,10,1,.59,22,ink);
    b(-26+side*7.15,9.04,10,6.4,.4,22,zinc,'ribs');
    b(-26+side*3.95,9.15,10,.31,1.5,22,brass);
    for(let j=0;j<11;j++){
      b(-26+side*7.15,9.44,j*2,6.4,.21,.21,brass);
      b(-26+side*7.15,8.92,j*2,3.2,.12,.14,[.13,.65,.92],'glow');
    }
    b(-26,9.04,10+side*10.5,8,.45,1,zinc);
  }
  for(const v of [-6,35]){
    for(const side of [-1,1]){
      const u=-26+side*6;
      b(u,.06,v===35?48:v-3,.44,.15,2.6,zinc,'tile');
      b(u,.21,v===35?48:v-3,.36,.03,2.5,[.15,.57,.85],'glow');
    }
  }
  light(x-26*k,y+4,z+9*k,18,[.21,.61,1],3);
  return {paths,entries:entries.length,parts:n};
}
