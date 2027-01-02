// Only the piers touch the city. The transfer beams above them carry a
// continuous plinth, including over an oblique street or a rail crossing.
export function footing(D,p,x,z,a,u,v,width,depth,rise,color,kind) {
  const X=x+Math.cos(a)*u+Math.sin(a)*v, Z=z-Math.sin(a)*u+Math.cos(a)*v;
  if(D.corridors.blocked(X,Z,a,width,depth,1.5)) return false;
  D.supports.push({kind,x:X,z:Z,a,width,depth});
  p('box',u,D.floor,v,width,rise,depth,'stone',color);
  p('box',u,D.floor+rise-1.3,v,width+1.6,1.3,depth+1.6,'raw',color);
  return true;
}

export const pylons=[[-640,640],[1900,560]];
export function canalPylons(D,frame,pale,bone,ink) {
  for(const [x,h] of pylons) {
    const z=D.canal(x), a=Math.atan2(2,D.canal(x+1)-D.canal(x-1)), p=frame(x,z,a);
    for(const q of [-1,1]) {
      const rise=16, y=D.floor+rise;
      // Leave the 100 m half-width of the waterway and its rim clear
      // above deck. The outer edge stays within the 206 m canal easement.
      for(let v=-80;v<=80;v+=20) for(const u of [54,80,120,147,176]) {
        for(const w of [18,10,5]) if(footing(D,p,x,z,a,q*u,v,w,w,rise,pale,'pylon')) break;
      }
      for(let i=0;i<8;i++) {
        const w=156-i*10;
        p('box',q*(194-w/2),y+i*12,0,w,12.05,180-i*16,'stone',i%2?pale:bone);
        p('box',q*194,y+3+i*12,0,.35,3.5,152-i*15,'slots',ink);
      }
      const base=y+96, turn=q>0?0:Math.PI;
      p('rake',q*151,base,0,86,h-base,66,'stone',bone,{turn});
      p('rake',q*151,base,0,92,h-base-30,20,'stone',pale,{turn});
      for(const e of [-1,1]) {
        p('box',q*115,base,e*33,3,h-base-38,1.4,'raw',pale);
        p('box',q*119,base,e*33,1.2,h-base-42,1,'plain',ink);
      }
    }
  }
}

export function towerBase(D,frame,x,z,a,w,pale,ink) {
  const p=frame(x,z,a);
  let rise=12;
  for(const l of D.H.lines) for(let i=0;i<l.xz.length;i++) {
    const [u,v]=l.xz[i];
    if(Math.abs(u-x)<w*.85+l.half && Math.abs(v-z)<w*.8+l.half)
      rise=Math.max(rise,l.y[i]-D.floor+10);
  }
  const n=Math.ceil(w/15);
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) {
    const u=((i+.5)/n-.5)*w*1.26,v=((j+.5)/n-.5)*w*1.1;
    const lobby=(i+j)%3===0;
    for(const d of lobby?[12,6,3]:[6,3]) {
      if(!footing(D,p,x,z,a,u,v,d,d,rise,pale,'tower')) continue;
      if(d===12) for(const e of [-1,1]) {
        p('box',u,D.floor+.6,v+6*e,9,5,.2,'office',ink);
        p('box',u,D.floor+5.6,v+6*e,10,.3,1.8,'ribs',pale);
      }
      break;
    }
  }
  p('box',0,D.floor+rise,0,w*1.38,3,w*1.21,'raw',pale);
  p('box',0,D.floor+rise+3,0,w*1.4,1,w*1.23,'slots',ink);
  return rise+4;
}
