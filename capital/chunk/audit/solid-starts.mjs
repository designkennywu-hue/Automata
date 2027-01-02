// Initial placement for the scanner only. No random draws, simulation or
// retry based on a trajectory. The support and the requested body centre
// are the only endpoints classified by this rule.
import assert from 'node:assert/strict';
import {Box3,Triangle,Vector3} from 'three';
import {truth} from './truth.mjs';
const {abs,hypot,min,max,cos,sin,PI}=Math;
const up=[0,1,0], add=(p,d,t=1)=>p.map((x,i)=>x+t*d[i]);
const sub=(a,b)=>add(a,b,-1), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=d=>d.map(x=>x/hypot(...d)), tangent=(v,n)=>add(v,n,-dot(v,n));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const liftEpsilon=.0001;
export function crossing(V,from,to){
  const d=sub(to,from),l=hypot(...d);
  return l>1e-4?V.ray(from,d.map(x=>x/l),l):null;
}
export function supported(w,p){
  const [x,y,z]=p;
  return [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].every(([a,b])=>abs(w.solid.under(w.B,x+a,z+b,y+.3)-y)<.15);
}

// Signed primitives catch open-topped barriers. A mesh's nearest distance
// is unsigned, so also test the lift from just off the actual drop face.
function embedded(w,V,foot,p){
  const {solid,B}=w,[x,y,z]=p;
  if(y<solid.floorAt(B,x,z))return {reason:'below ground'};
  for(const b of solid.close(B,x,z)){
    if(b.cliff||b.gone||b.skin||b.tris||y<b.y0||y>b.y1)continue;
    const [d,n]=solid.nearest(b,p);
    if(d<0){
      let side=n;
      // When the nearest face is horizontal, select the nearest side as
      // the search axis. Do not send a vehicle over the cap of a barrier.
      if(abs(n[1])>.99&&b.c!==undefined&&!b.round){
        const u=(x-b.cx)*b.c-(z-b.cz)*b.s,v=(x-b.cx)*b.s+(z-b.cz)*b.c;
        side=b.hw-abs(u)<b.hd-abs(v)?[b.c,0,-b.s].map(q=>q*Math.sign(u)):
          [b.s,0,b.c].map(q=>q*Math.sign(v));
      }
      return {reason:b.barrier?'barrier':'solid',gap:d,n:side};
    }
  }
  const dir=norm(sub(p,foot)),a=add(foot,dir,liftEpsilon),len=hypot(...sub(p,a));
  const hit=V.ray(a,dir,len)||solid.ray(B,a,dir,len);
  if(hit)return {reason:'blocked lift',mesh:hit.b?.name,gap:hit.t-len,n:hit.n};
  if(V.near(p)[0]<1e-6)return {reason:'on surface'};
  return null;
}

// Static clearance dimensions, in the same metres as the controllers.
// Each horizontal profile is [longitudinal offset, collision radius].
// Only replacements must fit these conservative clearances. A bad step
// from a free centre is still tested, even with an awkward wheel contact.
function profile(w,kind){
  return {
    // hull = half width, min/max height, front/back of neutral model body.
    crawl:{hull:[.436,-.25,.335,-.723,.65],shell:w.crawl.CRAWL.height},
    prowl:{hull:[.312,-.31,1.08,-1.112,.86],lo:-.2,hi:w.prowl.PROWL.radius,discs:[[0,w.prowl.PROWL.radius]]},
    rover:{hull:[.492,-.185,1.626,-.933,2.11],lo:-.30,hi:1.5,discs:[[0,w.rover.ROVER.radius],[-.62,.62],[.62,.62],[-1.12,.42]],feet:w.rover.STANCE},
    dash:{hull:[1.033,-.30,.930,-2.024,2.48],lo:-.42,hi:.6,discs:[[-1.55,.62],[-.7,.75],[.3,.85],[1.35,1.05]],feet:w.dash.AXLE},
    // Trim extends 20 mm below the suspension datum. Leave 5 mm above grade.
    car:{hull:[1.161,-.50,.737,-2.562,2.523],lo:-.25,hi:.61,discs:[-1.54,-.58,.58,1.54].map(z=>[z,1.06]),feet:w.car.AXLES}
  }[kind];
}

// A corrected body must fit the visible triangles too. Transform once into
// its initial yaw frame and test a 2 mm padded box. This catches the corners
// between the controller discs. The broad phase covers the whole search.
function chassis(V,origin,yaw,[width,low,high,front,back]){
  const c=cos(yaw),s=sin(yaw),seen=new Set(),tris=[];
  const local=([x,y,z])=>new Vector3(c*x-s*z,y,s*x+c*z);
  const bounds=new Box3(new Vector3(-width,low,front),new Vector3(width,high,back)).expandByScalar(.002);
  const broad=bounds.clone().expandByScalar(5.1);
  for(const x of [-6,0,6])for(const z of [-6,0,6])for(const b of V.list(origin[0]+x,origin[2]+z)){
    if(seen.has(b))continue;
    seen.add(b);
    const {V:points,I,order}=b.skin;
    const at=i=>{
      const j=I[i]*6,X=points[j]*b.w,Y=points[j+1]*b.h,Z=points[j+2]*b.d;
      return local([b.px-origin[0]+b.co*X+b.si*Z,b.py-origin[1]+Y,b.pz-origin[2]+b.co*Z-b.si*X]);
    };
    for(const i of order){
      const tri=new Triangle(at(i),at(i+1),at(i+2));
      if(broad.intersectsTriangle(tri))tris.push(tri);
    }
  }
  return p=>{
    const body=bounds.clone().translate(local(sub(p,origin)));
    return !tris.some(t=>body.intersectsTriangle(t));
  };
}

export function place(w,V,h,p,kind,yaw){
  const issue=embedded(w,V,h.p,p);
  if(!issue)return {p};
  const {solid,B}=w,n=h.n,shape=profile(w,kind),raise=max(0,-shape.hull[1]+.005-(p[1]-h.p[1]));
  const fits=chassis(V,p,yaw,shape.hull);
  const lateral=tangent(issue.n||up,n);
  // Align the first spoke with the outward face or the uphill tangent.
  const uphill=tangent(up,n);
  const a=norm(hypot(...lateral)>1e-7?lateral:hypot(...uphill)>1e-7?uphill:tangent([1,0,0],n));
  const b=cross(n,a),down=n.map(x=>-x);
  const spokes=Array.from({length:16},(_,i)=>add(a.map(x=>x*cos(PI*i/8)),b,sin(PI*i/8)));
  const lifted=add(p,up,raise);
  function test(axis,d){
    const candidate=add(lifted,axis,d),base=add(h.p,axis,d);
    const cast=add(base,n,.1),target=V.ray(cast,down,.2);
    if(!target||target.b!==h.b||abs(target.t-.1)>.00001||dot(n,target.n)<.99999)return;
    const g=solid.ray(B,cast,down,.2);
    if(!g||abs(g.t-.1)>.002||embedded(w,V,base,candidate))return;
    if(shape.shell){
      if(V.near(candidate)[0]<shape.shell||w.crawl.field(B,candidate).near<shape.shell)return;
    }else{
      if(!supported(w,base))return;
      const pose={p:candidate,yaw};
      for(const [offset,r] of shape.discs){
        const [x,z]=w.dash.flat(pose,0,offset);
        if(solid.close(B,x,z).some(b=>solid.bar(b,x,z,r,candidate[1]+shape.lo,candidate[1]+shape.hi)))return;
      }
      for(const [dx,dz] of shape.feet||[]){
        const [x,z]=w.dash.flat(pose,dx,dz);
        if(abs(solid.under(B,x,z,base[1]+.25)-base[1])>=.15)return;
      }
    }
    if(!fits(candidate))return;
    // Exiting the obstruction is allowed. Do not jump over any further
    // visible surface or collision face to reach a more convenient site.
    const dir=norm(sub(candidate,p)),length=hypot(...sub(candidate,p));
    for(const ray of [V.ray,(o,d,t)=>solid.ray(B,o,d,t)]){
      const hit=ray(p,dir,length);
      if(!hit)continue;
      const t=hit.t+.00001;
      if(t<length&&ray(add(p,dir,t),dir,length-t))return;
    }
    return candidate;
  }
  // First supported ring, refine all its clear spokes, take the closest.
  // This bounds the search on the same face. It isn't a global optimum.
  for(let i=1;i<=50;i++){
    let best=null;
    for(const axis of spokes){
      let hi=i*.1,lo=hi-.1,chosen=test(axis,hi);
      if(!chosen)continue;
      for(let j=0;j<12;j++){
        const mid=(hi+lo)/2,q=test(axis,mid);
        if(q){hi=mid;chosen=q}else lo=mid;
      }
      if(!best||hi<best.d)best={d:hi,p:chosen};
    }
    if(best)return {p:best.p,issue,metres:hypot(...sub(best.p,p))};
  }
  return {p:null,issue};
}

// Draw a two-sided 10 mm wall. Deliberately omit it from collision. A
// moving Dash must still trigger the scanner's normal movement detector.
export async function selfTest(resolve=place){
  const [skin,solid,dash,car,prowl,rover,crawl]=await Promise.all(
    ['skin','solid','dash','car','prowl','rover','crawl'].map(k=>import('../../../drone/src/'+k+'.js')));
  const D=[0,0,0,0,1,1,1,0,0,0,0,0],VERT=[],INDEX=[];
  const quad=(...points)=>{
    const i=VERT.length/6;
    for(const p of points)VERT.push(...p,0,1,0);
    INDEX.push(i,i+1,i+2,i,i+2,i+3);
  };
  quad([-12,0,12],[12,0,12],[12,0,-12],[-12,0,-12]);
  for(const z of [0,-.01])quad([-3,0,z],[3,0,z],[3,3,z],[-3,3,z]);
  const world={draws:[{mesh:'floor',first:0,count:1},{mesh:'thinWall',first:1,count:1}],data:[...D,...D]};
  const V=truth({world,skin,VERT,INDEX,MESH:{floor:{first:0,count:6},thinWall:{first:6,count:12}}});
  const w={B:[],solid,dash,car,prowl,rover,crawl};
  const h=V.ray([0,2,4],[0,-1,0],5),origin=[0,dash.DASH.ride,4];
  const start=resolve(w,V,h,origin,'dash',0);
  assert.equal(start.p,origin);
  const c=dash.createDash(start.p,[0,0,-16],0);
  let through=0;
  for(let i=0;i<60;i++){
    const was=[...c.p];
    dash.dash(c,{f:1,r:0,look:0,sport:false},w.B,[],1/120);
    const fix=solid.block(w.B,was,c.p,c.v);
    if(fix){c.p=fix.p;c.v=fix.v}
    const hit=crossing(V,was,c.p);
    if(hit){assert.equal(hit.b.name,'thinWall');through++}
  }
  assert(c.p[2]<-.01&&through>0);
  // An open-top box contains the centre. All five body types must reject
  // that point, and must retain a clear original without a second search.
  const box={x0:-.15,x1:.24,y0:.12,y1:1.6,z0:2.25,z1:5.75};
  w.B.push(box);
  for(const [kind,ride] of [['crawl',.7],['dash',dash.DASH.ride],['rover',rover.ROVER.ride],['car',car.RIDE],['prowl',prowl.PROWL.stand]]){
    const moved=resolve(w,V,h,[0,ride,4],kind,0);
    assert(moved.p&&moved.metres>0,kind);
    assert(solid.nearest(box,moved.p)[0]>0);
  }
  box.x0=box.z0=-20;box.x1=box.z1=20;
  assert.equal(resolve(w,V,h,origin,'dash',0).p,null);
  console.log('PASS placement: five body types, blocked neighbourhood skipped, 10 mm thin-wall crossings caught',through);
}
