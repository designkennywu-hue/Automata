import {shops,shopId} from './canal-signs.js';
// The frame has its public edge at -depth/2. Keep canopies and columns
// within that edge even on a 3 m lane. Heights are in metres.
const ink=[.042,.052,.059], bronze=[.27,.18,.105], cement=[.38,.36,.32];
const awnings=[[.52,.085,.04],[.045,.24,.21],[.72,.38,.09],[.12,.19,.34]];
const brick=[[.36,.245,.18],[.385,.36,.30],[.21,.225,.22],[.43,.39,.32]];
export function frontageType(use, store, garden, part, w, d, floors) {
  if(use===5) return 'yard';
  if(use===3) return 'office';
  if(use===1) return 'market';
  if(use===2 || store) return 'shop';
  if(garden) {
    if(w<13 || d<13) return 'row';
    if(part===2 && w<60 && floors<=4) return 'orchard';
    if(part===0 && w>27 && d>24 && floors>7) return 'frame';
    return part===1 ? 'steps' : 'decks';
  }
  if(part===0 && floors>13 && w>22 && d>20) return 'tower';
  if(part===3 && w>10 && d>13) return 'court';
  if(w<6 && floors<=3) return 'house';
  return floors>7 && w>7 && d>10 ? 'flats' : 'walkup';
}

export function buildFrontage(kind, f, y, w, d, floors, part, garden, K, B, S) {
  const {pick,rnd}=K, n=Math.max(2,floors);
  if(kind==='tower') return B.tower(f,y,Math.min(w,62),Math.min(d,46),n*4.1);
  if(kind==='frame') return B.green(f,y,Math.min(w,66),Math.min(d,46),n*3.5);
  if(garden && Object.hasOwn(S.TERRACE,kind)) return S.TERRACE[kind](f,y,w,d,n);
  if(kind==='house') return B.LOW.house(f,y,w,d,n);
  if(kind==='flats' && rnd()<.45) return B.HIGH.flats(f,y,w,d,n);
  const front=-d/2, wall=garden?[.63,.61,.52]:B.jit(pick(brick),.09);
  const box=(x,b,z,L,h,D,mat,col)=>f('box',x,y+b,z,L,h,D,mat,col);
  const sign=(x,b,z,W,H,D,c,id)=>f('box',x,y+b,z,W,H,D,'shopSign',c,{seed:id});
  if(kind==='office') {
    // A recessed entrance between two piers. The rear service core
    // continues above the roof rather than a floating roof prop.
    const h=n*3.7, recess=Math.min(d*.3,3), podium=Math.min(9,h*.46);
    box(0,0,recess/2,w,podium,d-recess,'office',ink);
    for(const e of [-1,1]) box(e*(w/2-.29),0,front+recess/2,.54,podium,recess,'stone',cement);
    box(0,3.4,front+recess/2,w,.32,recess,'ribs',bronze);
    const glass=pick([[.115,.195,.24],[.23,.28,.29],[.19,.21,.245],[.095,.15,.18]]);
    const stepped=w>10 && d>10 && n>5 && rnd()<.42;
    if(stepped) {
      const split=h-6.8;
      box(0,podium,0,w,split-podium,d,'ribbon',glass);
      box(0,split,0,w,.32,d,'stone',cement);
      box(w*.08,split+.32,d*.1,w*.81,6.48,d*.8,'office',glass);
    } else box(0,podium,0,w,h-podium,d,pick(['office','slots','ribbon']),glass);
    box(w*.25,podium,d*.35,w*.38,h-podium+2.8,d*.32,'slots',cement);
    if(stepped) box(w*.08,h,d*.1,w*.84,.45,d*.82,'stone',ink);
    else box(0,h,0,w,.45,d,'stone',ink);
    if(w>8 && n>4) {
      const side=rnd()<.5?-1:1;
      box(side*w*.36,podium,front+.04,w*.15,h-podium+(stepped?-6.8:1.1),.12,'ribs',bronze);
      box(stepped?-.1*w:-w*.21,h+.45,stepped?0:-d*.14,w*.42,2.4,d*.42,'ribs',ink);
      if(!stepped && (part===0 || part===1) && rnd()<.54) {
        const id=shopId(pick([...shops.retail,...shops.repair,...shops.tea]));
        box(0,h+.45,front+.6,w*.84,w*.23,.5,'plain',ink);
        sign(0,h+.55,front+.28,w*.8,w*.21,.18,pick(awnings),id);
      }
    }
    return;
  }
  const market=kind==='market', shop=market || kind==='shop', court=kind==='court';
  const walkup=kind==='walkup'||kind==='flats', gallery=walkup && w>6 && d>7 && n>2 && rnd()<(part===2?.7:.35);
  const blade=shop && !garden && d>6 && w>3 && rnd()<(market?.84:.55);
  const setback=blade?1.18:court?Math.min(d*.35,6):gallery?1.15:0;
  const base=market?3.5:shop?4.1:3.05, bay=market?3.4:5.7;
  const recess=shop?Math.min(d*.32,market?1.65:2.5):setback+.6;
  box(0,0,recess/2,w,base,d-recess,'plain',ink);
  if(shop) {
    const count=Math.min(6,Math.max(1,Math.round(w/bay))), span=w/count;
    const fabric=garden?[.13,.29,.17]:pick(awnings);
    const trade=market?pick(['kitchen','grocer','tea','repair','bakery']):'retail';
    const identity=shopId(pick(shops[trade]));
    const paint=pick([[.62,.043,.022],[.012,.135,.155],[.86,.53,.17],[.06,.095,.18],[.91,.73,.46]]);
    const warm=pick([[1,.65,.34],[1,.8,.49],[.84,.88,.75]]);
    const canopy=rnd(2.58,2.93), open=trade==='tea' || trade==='repair';
    for(let i=0;i<count;i++) {
      const u=(i+.5)*span-w/2;
      // A wide shop gets one entrance. Narrow stalls can serve directly
      // over the counter. Keep all furniture inside the recessed frontage.
      const entry=i===count-1 && count>1 && trade!=='kitchen';
      const panel=(x,b,z,L,h,D,mat,col)=>box(u+x,b,front+z,L,h,D,mat,col);
      // Tiled threshold, lit transom, recessed glazing and door frame.
      panel(0,0,recess*.5,span-.03,.1,recess,'paving',cement);
      panel(span*.32,.11,recess-.16,.08,canopy-.16,.09,'plain',ink);
      panel(0,.12,recess-.07,span-.24,canopy-.35,.12,'glow',market?warm:[.8,.9,1]);
      panel(0,canopy,recess*.5,span-.04,.16,recess,open?'stone':'ribs',open?ink:fabric);
      if(!open) panel(0,canopy-.31,.09,span-.06,.32,.16,'plain',fabric);
      panel(-span*.46,0,.16,.15,base,.27,'stone',open?bronze:cement);
      if(entry || trade==='retail') {
        panel(-span*.14,0,recess-.19,.1,canopy,.13,'plain',ink);
        panel(span*.21,.08,recess-.18,span*.52,.36,.12,'ribs',bronze);
        if(market) panel(-span*.3,canopy-.48,.25,.58,.48,.35,'glow',warm);
      } else if(trade==='kitchen') {
        panel(-span*.05,0,recess*.61,span*.73,1,.57,'ribs',bronze);
        panel(-span*.05,1,recess*.61,span*.8,.07,.71,'stone',cement);
        for(const a of [-1,0,1]) panel(a*span*.24,canopy-.67,.22,span*.215,.66,.06,'plain',fabric);
        for(const a of [-1,1]) panel(a*span*.19,0,.25,.35,.57,.36,'plain',bronze);
      } else if(trade==='grocer') {
        for(const a of [-1,0,1]) {
          const H=.54+(a+1)*.13;
          panel(a*span*.265,0,.58,span*.25,H,.75,'ribs',bronze);
          panel(a*span*.265,H,.58,span*.22,.15,.67,'leaf',pick([[.58,.14,.04],[.45,.5,.08],[.08,.3,.09]]));
        }
      } else if(trade==='repair') {
        panel(-span*.12,0,recess*.52,span*.65,canopy,.13,'ribs',[.16,.21,.22]);
        panel(span*.31,0,.53,span*.19,1.5,.63,'ribs',fabric);
        panel(span*.31,1.14,.19,span*.15,.24,.08,'glow',warm);
      } else if(trade==='tea') {
        panel(0,.27,.81,span*.83,.14,.45,'plain',bronze);
        for(const a of [-1,1]) panel(a*span*.32,0,.81,.14,.27,.42,'stone',ink);
        panel(0,canopy-.2,.42,span*.79,.12,.1,'glow',warm);
      } else {
        panel(0,0,.73,span*.76,.89,.79,'ribs',fabric);
        for(const h of [.89,1.29,1.69]) panel(0,h,.73,span*.76,.07,.79,'plain',bronze);
        for(const a of [-1,1]) panel(a*span*.36,.89,.73,.06,.82,.77,'plain',bronze);
      }
    }
    const fascia=Math.min(6.3,w-.34), fh=Math.min(base-canopy-.04,fascia*.26);
    sign(0,canopy+.02,front+.11,fascia,fh,.19,paint,identity);
    if(blade) {
      const sx=(rnd()<.5?-1:1)*(w*.5-.36), H=Math.min(4.4,(n-1)*3.15-.32);
      for(const b of [base+.11,base+H+.05]) box(sx,b,front+.62,.18,.09,1.22,'plain',ink);
      sign(sx,base+.2,front+.56,.25,H-.15,1.08,paint,identity);
    }
    if(w>6 && recess>1.3 && rnd()<.38) {
      // Street-facing drink cooler with separate lit rows and a coin strip.
      const x=-w/2+.76;
      box(x,.1,front+.51,.91,1.79,.69,'plain',paint);
      for(let j=0;j<3;j++) box(x,.86+j*.26,front+.145,.76,.18,.055,'glow',warm);
      box(x,.31,front+.145,.59,.21,.065,'plain',ink);
      box(x+.27,.61,front+.145,.15,.17,.07,'plain',cement);
    }
    if(w>4 && recess>1.2 && rnd()<.6) {
      const x=w/2-.48;
      box(x,.1,front+.62,.62,.49,.52,'stone',bronze);
      box(x,.59,front+.62,.74,.36,.6,'leaf',[.085,.25,.12]);
    }
    box(-w*.3,0,d/2-.04,Math.min(w*.27,2.6),2.8,.12,'ribs',cement);
  } else {
    box(-w*.25,0,front+recess-.06,Math.min(1.7,w*.4),2.45,.16,'ribs',bronze);
    box(w*.19,.78,front+recess-.05,w*.45,1.45,.12,'office',cement);
    if(court) {
      box(0,0,front+setback/2,w,.12,setback,'paving',cement);
      box(w*.21,.12,front+setback*.45,w*.45,.54,setback*.48,'leaf',[.12,.21,.085]);
    }
  }
  const h=base+(n-1)*3.15, skin=market?pick(['ribbon','plaster','brick','slots']):court?'office':walkup?pick(['brick','plaster','plaster','ribbon']):'plaster';
  // Deep plots retain a slot of daylight between front and rear wings.
  const gap=!blade && !gallery && d>23 && w>5 && n<=8 && (market || part===2) ? Math.min(5,d*.16) : 0;
  let upperSetback=setback;
  if(gap) {
    const wing=(d-gap)/2;
    box(0,base,front+wing/2,w,h-base,wing,skin,wall);
    box(0,base,-front-wing/2,w,h-base-1,wing,'plaster',wall);
    box(w*.39,base,0,w*.22,h-base,gap,'ribs',cement);
    box(0,h,front+wing/2,w,.32,wing,'stone',ink);
  } else {
    const terrace=!gallery && !blade && n>=5 && w>6 && d>9 && rnd()<(part===0?.64:.33);
    if(terrace) {
      const drop=3.15*(n>=8?2:1), cut=Math.min(3,(d-setback)*.24);
      upperSetback+=cut;
      box(0,base,setback/2,w,h-base-drop,d-setback,skin,wall);
      box(0,h-drop,(setback+cut)/2,w,drop,d-setback-cut,'ribbon',wall);
      box(0,h-drop,front+setback+.11,w,.9,.19,'stone',cement);
      box(0,h,(setback+cut)/2,w,.32,d-setback-cut,'stone',cement);
    } else {
      box(0,base,setback/2,w,h-base,d-setback,skin,wall);
      box(0,h,setback/2,w,.32,d-setback,'stone',cement);
    }
    if(gallery || blade) {
      const service=(blade?0:.27)*w;
      box(service,base,front+setback-.08,.105,h-base,.15,'plain',bronze);
      for(let i=1;i<n-1;i+=3) {
        box(service,base+i*3.15-.86,front+setback-.23,.94,.66,.46,'ribs',cement);
        box(service,base+i*3.15-.76,front+setback-.48,.56,.42,.05,'ribs',ink);
      }
    }
  }
  if(!shop && n>2) {
    const side=rnd()<.5?-1:1;
    box(side*w*.31,base,front+setback+.1,w*.22,h-base-(upperSetback>setback?3.15*(n>=8?2:1):0),.22,'slots',ink);
    if(gallery) {
      const width=w*rnd(.53,.72), u=-side*(w-width)*.42;
      for(let i=1;i<n;i+=n>6?2:1) {
        const b=base+(i-1)*3.15;
        box(u,b,front+.61,width,.22,1.2,'stone',cement);
        box(u,b+.22,front+.1,width,.85,.13,'ribs',part===1?bronze:ink);
      }
      box(side*w*.31,0,front+.64,w*.22,h+rnd(.8,2),1.16,'slots',wall);
    } else box(-side*w*.1,base,front+setback+.12,w*.68,.37,.24,'stone',cement);
  }
  // Keep roof service equipment on the front wing when a light well
  // splits the lot. A kitchen vent and a roof garden imply different uses.
  const roof=h+.32, depth=gap?(d-gap)/2:d-upperSetback;
  const z=front+upperSetback+depth*rnd(.33,.70), side=rnd()<.5?-1:1;
  const use=market?pick(['tank','screen','lantern','vent','vent','bare'])
    : court?pick(['garden','garden','plant']):pick(['garden','tank','screen','lantern','plant','bare']);
  if(use==='plant') {
    box(-side*w*.23,roof,z,w*.38,2.42,depth*.36,'ribs',wall);
    box(-side*w*.23,roof+2.42,z,w*.42,.22,depth*.4,'stone',ink);
    for(const v of [-1,1]) box(side*w*.2,roof,z+v*depth*.09,w*.22,.89,depth*.14,'slots',cement);
  } else if(use==='tank') {
    const width=Math.min(w*.36,depth*.36,2.2);
    box(side*w*.19,roof,z,width+.16,.39,width+.16,'stone',ink);
    f('cyl~',side*w*.19,y+roof+.39,z,width,width*1.16,width,'plain',cement);
  } else if(use==='garden') {
    box(0,roof,z,w*.81,.29,depth*.35,'stone',cement);
    box(side*w*.2,roof+.29,z,w*.37,.62,depth*.31,'leaf',[.09,.22,.09]);
  } else if(use==='screen') {
    box(side*w*.16,roof,z,w*.42,rnd(1.2,2.8),depth*.31,'ribs',wall);
  } else if(use==='lantern') {
    box(0,roof,z,w*.57,.61,depth*.31,'office',[.11,.17,.195]);
    box(0,roof+.61,z,w*.64,.12,depth*.36,'stone',ink);
  } else if(use==='vent') {
    box(side*w*.32,base,d*.46,.48,h-base+1.3,Math.min(.56,d*.08),'raw',cement);
    box(side*w*.32,h+1.3,d*.46,.69,.21,.63,'plain',ink);
  }
}
