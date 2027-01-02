import {edges} from '../fabric.js';

// Second frontage pass for wedges and short ends left over by the long rows.
// Grow inward from a real lane so every new front door has street access.
export function infill(parcels,{Q,B,inside,open,clash,stand,rnd,y,log,free}){
  const gardens=[];
  // Leave occasional shared gardens in runs of otherwise continuous frontage.
  // Reserve the entire garden so the next edge cannot build over it.
  function garden(f,x,z,w,d,zone,a){
    if(w<7||d<9||gardens.some(([u,v])=>(x-u)**2+(z-v)**2<38**2))return false;
    const band=Math.sin(x/63)+Math.cos(z/49+x/88);
    if(rnd()>(zone==='market'?.36:.26)+band*.13)return false;
    gardens.push([x,z]);
    (log.gardenLots??=[]).push([x,z,w,d,a]);
    const path=x>0?1:-1;
    f('box',0,y,0,w-.4,.07,d-.4,'rock',[.20,.265,.116]);
    f('box',path*(w/2-1.2),y+.07,0,1.45,.025,d-.4,'paving',[.33,.315,.26]);
    for(const s of [-1,1]){
      const [u,v]=f.at(-path*(w*.14+rnd(-.6,.6)),s*d*.235);
      Q.tree(u,y+.07,v,rnd(.94,1.34));
    }
    return true;
  }
  for(const [p,zone] of parcels){
    const market=zone==='market';
    for(const e of edges(p)){
      const a=Math.atan2(e.in[0],e.in[1]);
      for(let u=3.2;u<e.l-2.7;){
        const at=d=>[0,1].map(i=>e.a[i]+e.t[i]*u+e.in[i]*d);
        let step=3.1;
        const [cx,cz]=at(2);
        if(!clash(cx,cz,a,3,3)&&free(cx,cz,2)){
          for(const [w,d] of [[10,13],[7.6,10],[5.6,7.1]]){
            const [x,z]=at(d/2+.65);
            if(!inside(p,x,z,a,w,d,.35)||clash(x,z,a,w+.8,d+.8)||!open(x,z,a,w,d))continue;
            const f=Q.frame(x,z,a);
            f.district=zone;
            stand([x,z,a,w,d]);
            const planted=garden(f,x,z,w,d,zone,a);
            if(planted) log.gardens=(log.gardens||0)+1;
            else if(market||rnd()<.43) B.LOW.lofts(f,y,w,d,Math.floor(rnd(2,market?6:4)));
            else B.LOW.house(f,y,w,d,Math.floor(rnd(2,4)));
            step=w/2+3.6;
            if(!planted)log.low++;
            break;
          }
        }
        u+=step;
      }
    }
  }
}
