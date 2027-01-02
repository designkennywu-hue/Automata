// Local X crosses the road. Both stair runs stay on the pavement.
export function footbridge(f, half, y, face) {
  const steel=[.067,.107,.12], edge=[.22,.275,.275], concrete=[.31,.313,.295];
  const span=half*2+2.5, deck=6.3, roof=9.18;
  // Keep the original span's random draws so fittings don't move the next block.
  let samples=22;
  const part=(x,h,z,w,b,d,colour=steel,mat='plain')=>
    f('box',x,y+h,z,w,b,d,mat,colour,samples-->0?{}:{seed:.46});
  function beam(x,a,b,ya,yb,w,h){
    const point=(u,v,z)=>{const [X,Z]=f.at(u,z);return [X,y+v,Z]};
    const ring=(z,v)=>[point(x-w/2,v,z),point(x+w/2,v,z),point(x+w/2,v+h,z),point(x-w/2,v+h,z)];
    const A=ring(a,ya),B=ring(b,yb);
    if(a>b) {A.reverse();B.reverse();}
    for(let i=0;i<4;i++){const j=(i+1)%4;face('steel',A[i],A[j],B[j],B[i]);}
    face('steel',...A.reverse());face('steel',...B);
  }
  part(0,deck-.31,0,span,.31,3.44,concrete,'raw');
  part(0,roof,0,span+.4,.14,3.98,edge,'ribs');
  const bays=Math.ceil(span/3.6);
  for(let i=0;i<=bays;i++){
    const x=(i/bays-.5)*(span-.22);
    part(x,roof-.14,0,.13,.14,3.9);
    if(i%2) part(x,roof-.18,0,.16,.04,1.9,[1,.78,.48],'glow');
    for(const q of [-1,1]) part(x,deck,1.58*q,.115,roof-deck,.115);
  }
  for(const q of [-1,1]){
    const x=q*half;
    part(x,0,0,.88,5.53,1.22,concrete,'raw');
    part(x,5.39,0,1.35,.38,3.29,concrete,'raw');
    part(0,5.55,q*1.31,span,.46,.28);
    part(0,5.94,q*1.62,span,.12,.22,edge);
    part(0,roof-.15,q*1.94,span+.4,.31,.13);
    // Leave an opening in each parapet at its stair head.
    const length=span-2.54;
    for(const h of [.09,.43,.77,1.12])
      part(-q*1.27,deck+h,q*1.61,length,h===1.12?.082:.054,.084,edge);
    for(let i=1;i<length/.74;i++) part(q*(i*.74-span/2),deck,q*1.61,.052,1.14,.052);
    part(q*(span/2-.05),deck,0,.1,1.18,3.28,edge);
    // Two flights of 18 risers, 175 mm rise and 300 mm going.
    const landing=1.8, run=5.4, rise=deck/2;
    part(x,rise-.28,q*(1.72+run+landing/2),2.32,.28,landing,concrete,'raw');
    part(x,0,q*(1.72+run+landing/2),.54,rise-.28,1.58,concrete,'raw');
    for(const side of [-1,1]){
      const u=x+side*1.1;
      part(u,rise+1,q*(1.72+run+landing/2),.08,.085,landing,edge);
      part(u,rise,q*(1.72+run+landing/2),.08,1,.08);
    }
    for(let j=0;j<2;j++){
      const start=1.72+j*(run+landing), top=deck-j*rise;
      for(let i=0;i<18;i++){
        const h=top-(i+1)*rise/18;
        part(x,h,q*(start+(i+.5)*.3),2.2,rise/18,.301,concrete,'raw');
      }
      for(const side of [-1,1]){
        const u=x+side*1.1;
        for(const [lift,depth] of [[-.25,.32],[.53,.055],[1,.085]])
          beam(u,q*start,q*(start+run),top+lift,top-rise+lift,.105,depth);
        for(let i=0;i<=6;i++) part(u,top-rise*i/6,q*(start+run*i/6),.077,1.04,.077);
      }
    }
  }
}
