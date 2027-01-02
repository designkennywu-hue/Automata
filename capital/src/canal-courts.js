// The public side is -Z. Keep the walk, canopy and stair core inside
// the surveyed plot. Explicit seeds isolate the surrounding world stream.
export function steppedCourt(f,y,w,d,floors,seed,cave=false) {
  const left=seed%2?1:-1, h=Math.max(2,Math.min(floors,10))*3.35;
  const stone=cave?[.17,.16,.15]:[.52,.48,.39], trim=cave?[.075,.083,.088]:[.22,.25,.21];
  const lamp=cave?(seed%3?[1,.42,.13]:[.13,.74,.75]):[1,.76,.42];
  const box=(x,b,z,W,H,D,m,c,k=.37)=>f('box',left*x,y+b,z,W,H,D,m,c,{seed:k});
  const lip=-d*.48;
  // Tall rear workshop and a lower return around a sheltered court.
  box(0,0,d*.22,w*.94,h,d*.52,'office',stone);
  box(-w*.33,0,-d*.26,w*.28,h*.64,d*.44,'ribs',trim);
  box(-w*.33,h*.64,-d*.26,w*.29,.28,d*.45,'stone',stone);
  box(w*.35,0,-d*.13,w*.19,h+.65,d*.18,'stone',trim);
  box(.025,0,-d*.06,2.3,2.85,.04*d,'plain',[.04,.045,.045]);
  for(let i=1;i<=Math.round(h/3.35);i+=2){
    const b=i*3.35-.24;
    box(.03*w,b,-.115*d,.44*w,.22,.15*d,'stone',stone);
    box(.03*w,b+.22,-.186*d,.44*w,.85,.11,'ribs',trim);
    if(!cave) box(.12*w,b+.24,-.154*d,.19*w,.63,.52,'leaf',[.086,.14,.061]);
  }
  for(const x of [-.15,.1,.35])box(w*x,0,lip+.36,.26,3.1,.26,'plain',trim);
  box(.1*w,3.1,lip+1.13,.56*w,.24,2.25,'ribs',trim);
  box(.1*w,3.04,lip+.08,.45*w,.12,.11,'glow',lamp,2);
  box(.33*w,0,-.32*d,.19*w,.53,.84,'stone',stone);
  if(cave)for(const x of [-.39,-.29])box(w*x,h*.64+.28,-d*.2,.58,1.25,.58,'ribs',trim);
}

// Stay inside the civic slab. The arena opens south. Balcony House faces
// its quieter north garden, with a central gap for the gallery stair.
export function forecourt(frame,x,z,y,r,arena){
  const f=frame(x,z,arena?0:.1), pale=[.45,.42,.35], dark=[.12,.14,.14];
  const at=(u,v,b,w,h,d,mat,col,seed=.41)=>
    f('box',u*r,y+b,v*r,w,h,d,mat,col,{seed});
  const side=arena?1:-1;
  for(const e of [-1,1]){
    const u=e*(arena?.23:.33);
    for(let i=0;i<5;i++){
      const v=side*(.59+i*.073);
      at(u,v,0,.54,arena?5:3.3,.54,'stone',pale);
      at(u,v,arena?4.5:2.8,.69,.26,.69,'glow',[1,.65,.31],2);
      at(u+e*.045,v,0,r*.067,.46,r*.058,'stone',pale);
      if(!arena)at(u+e*.045,v,.46,r*.058,.64,r*.05,'leaf',[.082,.135,.069]);
    }
    at(u,side*.736,arena?5:3.3,r*.058,.34,r*.32,'ribs',dark);
    at(u*.65,side*.736,.018,.34,.035,r*.33,'stone',pale);
  }
}
