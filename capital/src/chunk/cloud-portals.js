// Muzha No. 1, Taipei. The three-lane approach, paired rounded brows and
// overhead lane indicators are adapted to the generated viaduct section.
// https://www.gov.taipei/News_Content.aspx?n=E21B673148B519DF&s=BD0AD27A9BAC1C54
// https://am.u-car.com.tw/article/30745
// All dimensions are metres. s=0 is the traffic wrap plane, +s points
// into the mountain. Nothing in this file moves the live transport paths.
import {cutting,roofGuard,abutment} from './cloud-cutting.js';
const {atan2,hypot,min,max}=Math;
const cast=[.384,.376,.337], lip=[.565,.542,.472], granite=[.215,.233,.225],
  zinc=[.132,.156,.157], shade=[.043,.053,.057], black=[.002,.003,.004],
  amber=[1,.531,.122], warm=[1,.785,.503], green=[.058,.921,.483];

export function portals(w,put){
  const mouths=[];
  for(const L of w.H.lines){
    if(L.closed || !(L.kind==='way'||L.kind==='rail'))continue;
    for(const dir of [-1,1]){
      const end=dir<0?0:L.xz.length-1,[x,z]=L.xz[end],[tx,tz]=L.t[end];
      const norm=hypot(tx,tz);
      const mouth={x,z,dx:dir*tx/norm,dz:dir*tz/norm,half:L.half,y:L.y[end],kind:L.kind};
      entrance(mouth,L,dir,put,mouths.length,w.H.high(L,dir<0?46.65:L.len-46.65));
      mouths.push(mouth);
    }
  }
  return mouths;
}
function entrance({x,z,dx,dz,half:h,y,kind},L,dir,put,id,abutmentDeck){
  const rot=atan2(dx,dz), rail=kind==='rail', roof=rail?7.7:10.45;
  const spring=rail?5.90:6.10, rise=(roof-spring)/.4;
  const outer=h+3.75, inside=h+1.45, span=rail?inside*2.5:h+2.55;
  const fascia=rail?[.202,.311,.326]:id<2?[.166,.274,.239]:[.321,.241,.188];
  const tile=dir<0?[.344,.352,.333]:cast;
  // Keep seeds explicit. An entrance must not perturb the later traffic RNG.
  const box=(u,b,s,width,height,depth,mat,color,near,angle=0,mesh='box',seed=.61)=>
    put(mesh,x+u*dz+s*dx,y+b,z-u*dx+s*dz,width,height,depth,mat,color,
      {rot:rot+angle,seed,near});
  const lamp=(u,b,s,width,height,depth,color,k=2.5,angle=0)=>
    box(u,b,s,width,height,depth,'glow',color,800,angle,'box',k);

  // Reinforced cradle under the last span, maintenance aisles to each
  // side of the existing parapets, and decreasing light beyond the wrap.
  // The rear light trap is 14 m beyond the last wheel position, past the
  // longest (9.4 m) coach overhang but ahead of the terrain rising inside.
  // Movers translate but do not pitch with the grade. At the climbing
  // end only, recess the dark apron by the leading coach's overreach,
  // allowing 40 mm out of the 50 mm nominal clearance over the road.
  const k=dir<0?1:L.y.length-2,run=dir<0?L.s[k]:L.len-L.s[k];
  const floor=.03-(rail?0:min(.045,max(0,6*(y-L.y[k])/run-.04)));
  box(0,-15.93,-1,outer*2-.22,13.93,33.4,'raw',granite);
  box(0,-2,7.28,inside*2,2+floor,14.56,'plain',shade);
  box(0,floor,14.6,inside*2,roof-floor,1.2,'plain',black);
  box(0,roof,8.94,outer*2,2,50.12,'raw',granite);
  box(0,roof-.12,-.774,inside*2+.063,.137,30.74,'plain',shade);
  for(const e of [-1,1]){
    box(e*(inside+outer)/2,-16,8,outer-inside,16+roof,50,'raw',tile);
    box(e*(h+.72),-2.03,-1.60,1.47,2.165,31.6,'raw',granite);
    box(e*(inside-.04),.13,-.93,.10,roof-.22,30.46,'plain',shade);
    box(e*(inside-.13),1.24,-2.30,.105,.78,27.55,'tile',fascia,800);
    box(e*(inside-.13),2.03,-2.30,.105,.068,27.55,'plain',lip,800);
    box(e*(h-.18),floor,7,.36,1.05-floor,14,'raw',granite);
    for(const s of [-13.6,-6.8,0,6.8,11.11]){
      // Downlight bars sit flush below the acoustic liner. Keep the rail
      // catenary and all existing street-lamp arms outside their footprint.
      lamp(e*(rail?4.07:7.5),roof-.225,s,.38,.11,2.21,warm,s>4?.72:2.4);
      lamp(e*(inside-.21),1.39,s,.066,.16,.35,amber,1.8);
    }
    if(rail){
      // The approach deck already paints track centres at ±2.35 m and
      // a 0.65 m sleeper pitch (shaders.js). Preserve that phase through
      // the mouth. Only raise the level, straight part of the alignment.
      const endpoint=dir<0?0:L.len;
      let length=0;
      for(let j=1;j<L.xz.length;j++){
        const k=dir<0?j:L.xz.length-1-j,[X,Z]=L.xz[k];
        if(Math.abs(L.y[k]-y)>.006||Math.abs((X-x)*dz-(Z-z)*dx)>.016)break;
        length=min(56,Math.abs(L.s[k]-endpoint));
        if(length>=56)break;
      }
      const mid=(14-length)/2,depth=length+14;
      for(const offset of [-.72,.72]){
        const u=e*2.35+offset;
        box(u,.013,mid,.117,.138,depth,'plain',zinc,800);
        box(u,.146,mid,.078,.028,depth-.027,'plain',lip,215);
      }
      const phase=((.65*.19-endpoint)*dir)%.65;
      for(let s=phase+13;s>-length+.13;s-=.65)
        box(e*2.35,.018,s,2.57,.074,.231,'raw',granite,215);
      // Carry the last contact wire from the existing portal frame through
      // to the tunnel. The final mast needn't be 16 m from the far end.
      const n=L.xz.length,k=dir<0?2:2+5*Math.floor((n-5)/5);
      const [px,pz]=L.xz[k],[vx,vz]=L.t[k];
      const a=px+e*dir*2.35*vz-x,b=pz-e*dir*2.35*vx-z;
      const s=a*dx+b*dz,u=a*dz-b*dx;
      box((u+2.35*e)*.5,5.5,(s+14)*.5,.055,.06,hypot(14-s,2.35*e-u),'plain',zinc,800,atan2(2.35*e-u,14-s));
      box(u,5.54,s,.105,.69,.105,'plain',zinc,800);
      for(const p of [-9,7])box(e*2.35,5.55,p,.11,roof-5.64,.11,'plain',zinc,800);
    }else{
      for(const off of [1.67,11.99])box(e*off,floor,7,.12,.007,14,'plain',granite,800);
      for(const off of [5.2,8.8])for(const s of [2,9])box(e*off,floor,s,.115,.007,3,'plain',granite,800);
    }
  }
  if(!rail){
    box(0,floor,7,1.77,.84-floor,14,'raw',granite);
    box(0,-.55,-1.93,1.54,roof+.519,30.82,'ribs',zinc);
    box(0,-.58,-17.23,1.65,5.63,2.31,'raw',tile);
    box(0,5.05,-17.23,3.11,spring-5.05,2.31,'raw',lip,undefined,0,'splay');
    box(0,1.54,-18.427,1.17,2.65,.089,'plain',shade,800);
    for(let j=0;j<3;j++)lamp(0,1.80+j*.71,-18.496,.88,.15,.062,amber);
  }

  // The unit arch is open to 80% of its span, starts at the spring and
  // stops at half its nominal height. A recessed second arch shows the
  // dark lining behind the limestone drip edge.
  for(const e of rail?[0]:[-1,1]){
    const u=e*span/2;
    box(u,spring,-17.53,span,rise,.94,'stone',lip,undefined,0,'arch');
    box(u,spring-.036,-16.58,span*.975,rise*.959,.97,'raw',zinc,undefined,0,'arch');
    box(u,spring+rise*.5,-17.06,span,roof+2-spring-rise*.5,1.88,'ribs',fascia);
  }
  box(0,roof+1.86,-17.09,outer*2+.53,.255,2.36,'stone',lip);
  box(0,roof+1.45,-18.052,2*outer,.132,.143,'plain',zinc,1700);
  roofGuard(box,outer,roof,rail);
  // A curb-mounted extraction plenum for each road carriageway. One
  // deeper fan room serves the narrower double-track railway. Leave a
  // clear path around the louvers for an overhead inspection.
  for(const e of rail?[0]:[-1,1]){
    const u=e*7.5,s=-6+dir*e*2,wide=rail?7.1:6.4,b=roof+2;
    box(u,b,s,wide+.86,.34,8.4,'raw',lip);
    box(u,b+.34,s,wide,2.27,7.6,'ribs',granite);
    box(u,b+2.61,s,wide+.37,.24,8.2,'stone',tile);
    box(u,b+.55,s-3.848,wide-.56,1.82,.12,'plain',shade,800);
    for(let j=0;j<4;j++)box(u,b+.8+j*.43,s-3.96,wide-.48,.132,.29,'plain',zinc,800);
  }
  for(const e of [-1,1]){
    const inner=rail?inside-.018:.9*span;
    box(e*(inner+outer-.077)/2,-15.89,-17.1,outer-inner-.077,15.89+spring,2.04,'raw',tile);
    if(!rail)box(e*(span+outer-.072)/2,spring,-17.08,outer-span-.072,roof+2-spring,1.84,'raw',tile);
    box(e*(outer-.51),-15.97,-18.29,.98,roof+18.11,.66,'ribs',granite);
    box(e*(inner+.35),.52,-18.235,.52,spring-.81,.28,'plain',zinc,800);
    lamp(e*(inner+.35),1.25,-18.392,.18,3.33,.058,amber);
    // Jamb-mounted emergency cabinet with a weather lip and task light.
    const us=e*(inside-.32), ss=dir*e>0?-11.4:-7.9;
    box(us,.22,ss,.48,2.24,1.2,'ribs',fascia,800);
    box(us-e*.245,.57,ss,.045,1.35,.96,'plain',granite,800);
    box(us,2.46,ss,.706,.123,1.45,'plain',zinc,800);
    lamp(us-e*.302,2.35,ss,.089,.11,1.02,warm);

    // Three stepped cast wings follow the same .32 flare as valley().
    // Each segment carries a coping and a heavier stop at the cold joint.
    const dr=.32, scale=hypot(1,dr), turn=atan2(-e*dr,1);
    const wing=(s,off=0)=>e*(h+3.03+(-18-s)*dr+off*scale);
    // Step the maintenance platform out to the splayed face in nine
    // pours. Their inner edges are outside the parapet, even where the
    // final viaduct span climbs towards the cap. The end has a safety lip.
    const step=9.65/3;
    for(let k=0;k<9;k++){
      const w=3.03+dr*step*(k+.5);
      const lap=k===0?.32:0;
      box(e*(h+w*.5),-15.9,-17.71-step*(k+.5)+lap*.5,w,16.02,step+lap,'paving',granite);
    }
    box(e*(h+5.86),.12,-46.23,11.72,.93,.34,'raw',cast);
    box(e*(h+1.69),.103,-32.34,.343,.046,27.18,'ribs',shade,800);
    for(let j=0;j<3;j++){
      const s=-18-(j+.5)*9.65, top=roof*(.94-j*.291);
      box(wing(s),-16,s,1.5,16+top,9.65*scale,'raw',j===1?granite:tile,undefined,turn);
      box(wing(s),top,s,1.88,.27,9.65*scale,'stone',lip,undefined,turn);
      const end=s-4.62;
      box(wing(end),-15.5,end,1.91,15.46+top,.64,'ribs',granite,undefined,turn);
      box(wing(s,-.784),top-.63,s,.106,.185,9.65*scale,'plain',fascia,800,turn);
    }
    cutting(box,wing,e,h,turn,roof,rail,fascia,dir);
  }
  // Meet the actual bridge soffit, including the two climbing approaches.
  abutment(box,h,abutmentDeck-y-(rail?1.45:1.9));
  // Fix the heads to the brows, above the widest vehicles. On road
  // approaches the outer-bank indicators are offset over each lane.
  if(rail){
    for(const e of [-1,1]){
      box(e*5.74,6.83,-18.20,.72,1.38,.45,'plain',shade,800);
      // Positive traffic offsets follow the left normal in H.at().
      // The entering lane is always the negative-u side in this frame.
      for(const v of [7.06,7.68]){
        box(e*5.74,v+.107,-18.523,.513,.071,.302,'plain',zinc,800);
        box(e*5.74,v-.251,-18.421,.425,.421,.107,'plain',black,800);
      }
      lamp(e*5.74,e<0?7.45:6.83,-18.49,.297,.281,.055,e<0?green:amber);
    }
  }else{
    for(const e of [-1,1]){
      box(e*7.02,7.06,-18.77,10.39,.274,.34,'plain',zinc,800);
      for(const u of [2.4,11.66])box(e*u,7.12,-18.46,.21,2.98,1.01,'plain',zinc,800);
      for(const u of [3.4,7,10.6]){
        box(e*u,6.32,-18.86,1.13,1.17,.37,'plain',shade,800);
        box(e*u,7.451,-19.148,1.184,.089,.408,'plain',zinc,800);
        if(e<0){
          // Hooded green down-arrow above each entering lane. A red bar
          // on the opposite panel faces drivers approaching the wrong bore.
          lamp(e*u,6.841,-19.076,.16,.437,.074,green,2.13);
          box(e*u,6.583,-19.078,.698,.307,.087,'glow',green,800,0,'splay',2.13);
        }else lamp(e*u,6.821,-19.075,.68,.159,.078,[1,.071,.018],2.01);
      }
    }
  }
}
