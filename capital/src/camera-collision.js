import { nearest } from '../../drone/src/solid.js';
import { caveAt, inWell, caveGround, CAVE } from './land.js';
import { grounds } from './ground.js';

// Leave room for the corners of the 0.3 m near plane, even at wide FOV.
// Test overlapping spheres along the entire move, including boosted frames.
const flightRadius = .72, stride = .32;
const advance = (p,d,t) => p.map((v,i)=>v+d[i]*t);
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

export function cameraCollision(W) {
  const objects = grounds(W, null, true);
  function clearance(x,y,z) {
    // The tessellated cave apron extends past the analytic cave boundary.
    if(z>=3000 && z<=3090 && x>=-4700 && x<=-300 && CAVE.dist(x,z)<=26)
      return y-caveGround(x,z)-.45;
    const cave = caveAt(x,z);
    if (!cave) return y-W.ground(x,z);
    const bottom = y-cave.floor;
    if (z>=cave.lip || inWell(x,z)) return bottom;
    // The same column has open space both above and below the rock.
    return Math.min(bottom,Math.max(cave.roof-y,y-W.ground(x,z)));
  }
  return slideCamera(objects,clearance,W.cameraRadius);
}

export function slideCamera(objects,clearance,cameraRadius) {
  function contact(p) {
    const [x,y,z]=p, R=cameraRadius?.(p)??flightRadius;
    let dist=clearance(x,y,z), normal=null;
    if (dist<R) {
      const e=.25;
      const g=[clearance(x+e,y,z)-clearance(x-e,y,z),
               clearance(x,y+e,z)-clearance(x,y-e,z),
               clearance(x,y,z+e)-clearance(x,y,z-e)];
      const length=Math.hypot(...g);
      normal=length ? g.map(v=>v/length) : [0,1,0];
    }
    for (const b of objects.list(x,z)) {
      if (y+R<b.y0 || y-R>b.y1 || x+R<b.x0 || x-R>b.x1 || z+R<b.z0 || z-R>b.z1) continue;
      const [gap,n]=nearest(b,p);
      if (gap<R && gap<dist) { dist=gap; normal=n; }
    }
    return normal && {dist,normal,radius:R};
  }
  return function move(start,end) {
    let p=start, d=end.map((v,i)=>v-start[i]);
    // A bookmark or a drone handoff can put the eye inside a solid.
    for(let i=0;i<8;i++) {
      const hit=contact(p);
      if(!hit) break;
      p=advance(p,hit.normal,hit.radius-hit.dist+.001);
    }
    for(let pass=0;pass<4;pass++) {
      const length=Math.hypot(...d);
      if(length<1e-7) break;
      // A boosted move can cross an entire door frame in one tick.
      const step=cameraRadius&&(length>1||cameraRadius(p)<flightRadius||cameraRadius(end)<flightRadius) ? .142 : stride;
      const count=Math.ceil(length/step);
      let i=1,hit;
      for(;i<=count;i++) {
        hit=contact(advance(p,d,i/count));
        if(hit) break;
      }
      if(!hit) return advance(p,d,1);
      let lo=(i-1)/count, hi=i/count;
      for(let j=0;j<10;j++) {
        const mid=(lo+hi)/2, test=contact(advance(p,d,mid));
        if(test) { hi=mid; hit=test; } else lo=mid;
      }
      p=advance(p,d,lo);
      const inward=dot(d,hit.normal);
      if(inward>=0) break;
      d=d.map((v,k)=>(v-inward*hit.normal[k])*(1-lo));
    }
    return p;
  };
}
