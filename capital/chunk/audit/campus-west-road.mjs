// The west approach follows the live survey coordinates, including median
// parking, pairs of pier heads, one drain and the two cut kerb segments.
import assert from 'node:assert/strict';
import {area,add,sub,dot,mul,distance,segment,rect,intersect,minus,mix,near,bar,edges} from './campus-west-mesh.mjs';
export function roadStudy(model,survey,q,after,routes){
  const {j,scene}=survey,{stationDirection:s,campusNormal:n}=q;
  const at=(u,d)=>add(j,add(mul(s,u),mul(n,d)));
  const sd=p=>[dot(sub(p,j),s),dot(sub(p,j),n)];
  const pad=(l,h,a,b)=>rect(l,h,a,b).map(([u,d])=>at(u,d));
  const put=(key,p,...args)=>model.solid('west '+key,p,...args);
  const along=(x,d)=>at((x-j[0]-d*n[0])/s[0],d);
  const lane=(x,X,a,b)=>[along(x,a),along(X,a),along(X,b),along(x,b)].reverse();
  const deckTop=q.deckY-10;
  // Terminate the short section just beyond the outer bearings.
  put('deck',pad(-66,14,-12.6,12.6),8.13,deckTop,'deck');
  for(const edge of [-12.6,12.32])put('rail',pad(-66,14,edge,edge+.28),deckTop,deckTop+.92,'dry');
  put('median',pad(-69,15,-7,7),0,.30,'cool');
  const piers=scene.filter(b=>b.mesh==='box'&&b.y<8&&b.h>8&&b.l>3);
  const girders=scene.filter(b=>b.mesh==='box'&&Math.abs(b.b-2.7)<.01&&Math.abs(b.l-22.68)<.02);
  assert(piers.length===6&&girders.length===3);
  for(const p of piers)put('pier',p.p,.30,6.40,'dry');
  for(const b of girders)put('bearing',b.p,6.40,7.39,'cool');
  for(const d of [-9,-4.1,.8,5.7])put('beam',pad(-66,14,d,d+1.4),7.39,8.13,'ink');
  const parked=scene.filter(p=>p.mesh==='car'&&Math.abs(sd([p.x,p.z])[1])<7);
  for(const [i,p] of parked.entries())put('parked',p.p,.30,.30+p.h,['jade','blue','chalk','brick'][i%4]);
  // 3 m verge between the outer lane and the raised walking surface.
  const l=-738.8,r=-735.4,grade=p=>.02+.05*(sd(p)[1]-22);
  put('road',pad(-69,15,7,22),0,.02,'road');
  const shoulder=pad(-69,15,22,25),mouth=lane(l,r,22,25);
  for(const p of after?minus(shoulder,mouth):[shoulder])put('shoulder',p,0,.02,'asphalt');
  if(after)put('incline',mouth,0,grade,'dry');
  // The crossfall remains level for pedestrians from the kerb to the lot.
  const walk=pad(-69,15,25,30),threshold=lane(l,r,25,30);
  for(const p of after?minus(walk,threshold):[walk])put('walk',p,0,.17,'dry');
  if(after)put('priority',threshold,0,.17,'step');
  const drain=scene.find(p=>p.mesh==='drainSeat'&&near([p.x,p.z],[-734.41,5993.38],.02));
  assert(drain);
  const d0=sd([drain.x,drain.z])[0];
  for(let k=0;k<5;k++)put('drain',pad(d0-.29+k*.126,d0-.222+k*.126,24.54,24.86),.02,.039,'iron');
  // The surveyed units abut one another along the top of the footway.
  const cuts=[];
  for(const b of scene.filter(p=>p.mesh==='kerbCap')){
    const [u,d]=sd([b.x,b.z]);if(Math.abs(d-25)>.6||u< -65||u>10)continue;
    const p=pad(u-b.b/2+.004,u+b.b/2-.004,25,25.146);
    const kept=after?minus(p,threshold):[p];
    if(kept.length!==1||Math.abs(area(p))-Math.abs(area(kept[0]))>.001)cuts.push(u);
    for(const k of kept)put('kerb',k,.17,.209,'chalk');
  }
  if(after)assert.equal(cuts.length,2);
  const trunks=[];
  for(const tree of scene.filter(t=>['leaf','pine'].includes(t.mesh))){
    const start=[tree.x,tree.z],p=after&&near(start,q.shifts[0].from)?q.shifts[0].to:start;
    const [u,d]=sd(p);trunks.push(p);
    const radius=tree.b*.41;
    put('pit',pad(u-.55,u+.55,d-.55,d+.55),.17,.215,'iron');
    put('stem',pad(u-.115,u+.115,d-.115,d+.115),.215,2.69,'brick');
    put('tree',pad(u-radius,u+radius,d-radius,d+radius),2.69,tree.h+.17,'leaf');
  }
  if(after){
    // Road 3.4 m, clear walking strip 2.2 m and two 200 mm margins.
    // The north street centre shares the study grade. A short apron meets it.
    for(const [x,X,t] of [[-739,l,'cool'],[l,r,'asphalt'],[r,-733.2,'dry'],[-733.2,-733,'cool']]){
      const north=5811.901;
      put('north seam',rect(x,X,north,north+3.4),0,([,z])=>.17*(z-north)/3.4,t);
      put('lane',[ [x,north+3.4],[X,north+3.4],along(X,30),along(x,30)],0,.17,t);
    }
    put('lamp apron',rect(-733,-726.4,5978.8,5980.8),0,.17,'dry');
    const [x,z]=q.shifts[1].to;
    put('lamp',rect(x-.14,x+.14,z-.14,z+.14),.17,9.17,'teal');
    put('lamp head',rect(x-1.4,x+.14,z-.14,z+.14),9.17,9.43,'iron');
    for(let i=0;i<q.remove.length;i++){
      const x=-732.96+1.78*i;
      put('display',rect(x,x+1.70,5979.08,5979.58),.17,1.22,'jade');
    }
    routes.westDrive=[q.vehiclePath[0],...q.vehiclePath.slice(1,-1).filter((_,i)=>i%8===0),q.kerb,[-737.1,5811.901]];
    routes.westWalk=[at(-54,28.2),along(-734.2,28.2),[-734.2,5811.901]];
    routes.walkAcross=[at(-54,28.2),at(5,28.2)];
    routes.pressViaWest=[[-734.2,5811.901],[-734.2,5833.200479626816],...routes.shop2.slice(1)];
    routes.waresViaWest=[at(-54,28.2),along(-734.2,28.2),[-734.2,5976.8],...routes.shop9.slice(1)];
  }
  const report={piers:piers.length,parked:parked.length,kerbCuts:cuts.length,trees:trunks,drain:[drain.x,drain.z]};
  if(after){
    let margin=100;
    const van=[];
    for(let i=0;i<q.vehiclePath.length;i++){
      const p=q.vehiclePath[i],a=q.vehiclePath[i-1]??p,b=q.vehiclePath[i+1]??p;
      const axis=segment(a,b),side=axis.v,forward=axis.u;
      const swept=rect(-2.3,2.3,-.95,.95).map(([u,v])=>add(p,add(mul(forward,u),mul(side,v))));
      for(const x of swept){
        const [,d]=sd(x);
        assert(d>7,'Van on median');
        if(d>25)margin=Math.min(margin,x[0]-l,r-x[0]);
      }
      for(const q of model.pieces.filter(t=>t.y<2.57&&t.h>.21))
        if(Math.abs(area(intersect(swept,q.p)))>.0001)van.push([i,q.key]);
    }
    Object.assign(report,{van,margin});
  }
  return report;
}
