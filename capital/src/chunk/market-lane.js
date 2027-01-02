// A six-metre market street. All counters stay behind the canopy line.
// Clear cross passages periodically break long rows of stalls.
export function marketLane(f,y,w,d,rnd){
  const paint=[[.035,.17,.145],[.47,.113,.054],[.13,.18,.24],[.74,.49,.16],[.29,.105,.057]];
  const steel=[.155,.176,.172],timber=[.37,.207,.095],cream=[.72,.655,.48];
  const count=Math.round(w/5),bay=w/count;
  const [x,z]=f.at(0,0);
  let state=(Math.round(x*113)^Math.round(z*907))>>>0;
  const roll=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  function box(u,h,v,l,H,D,col,mat='plain',seed=.42,near=170){
    f('box',u,y+h,v,l,H,D,mat,col,{seed,near});
  }
  for(const s of [-1,1]){
    // Keep unrelated parcels stable when a stall or a cross passage changes.
    rnd(); // former continuous roof
    for(let t=-w/2+2;t<w/2-1;t+=5){rnd();rnd()}
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*bay;
      const gap=count>9&&i===Math.floor(count/2);
      const tint=paint[Math.floor(roll()*paint.length)];
      if(!gap){
        f('gable',u,y+5,s*(3+d/2),bay,2.2+Math.floor(i/4)%2*.6,d,'tile',
          roll()<.21?steel:s>0?[.115,.235,.22]:[.34,.145,.087],{seed:.52,near:1800});
        box(u,0,s*(5+(d-2)/2),bay-.05,5,d-2,[.32,.29,.22],'ribbon',.5,1800);
        box(u,3.3,s*4,bay,1.7,2,cream,'ribs',.4,760);
        box(u,3.12,s*3.52,bay-.03,.2,3.18,tint,'plain',.4,760);
        box(u,2.83,s*2,bay-.03,.38,.16,tint);
        box(u,3.03,s*3.87,bay*.73,.085,.14,[1,.79,.5],'glow',1.5);
        const kind=Math.floor(roll()*5);
        if(kind===0){
          box(u,0,s*3.55,bay-.25,3.1,.19,steel,'ribs');
        }else{
          const sign=[0,61,45,33,57][kind];
          box(u,2.61,s*2,2.36,.59,.17,tint,'shopSign',sign,260);
          box(u,.04,s*3.07,bay-1.26,.87,.95,kind===1?steel:timber);
          box(u,.91,s*3.07,bay-1.17,.08,1.06,cream);
          box(u,1.55,s*4.78,bay-.52,.08,.4,timber);
          for(let j=-1;j<=1;j++){
            const q=u+j*(bay-1.42)/3;
            if(kind>=3){
              box(q,.99,s*3.1,.91,.17,.72,timber);
              box(q,1.16,s*3.1,.79,.15,.59,kind===3?[.69,.36,.106]:j?[.49,.085,.025]:[.19,.33,.055]);
            }else{
              box(q,1.63,s*4.8,.32,.29,.31,cream);
              box(q,0,s*2.09,.13,.59,.13,steel);
              box(q,.59,s*2.09,.49,.085,.46,tint);
            }
          }
        }
      }
      box(u-bay/2+.08,0,s*3.4,.16,4.9,.18,steel);
    }
  }
}
