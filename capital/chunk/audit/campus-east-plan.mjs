// T-018 2c, second group. The B10 street and both of its upper routes are
// inputs, in the same world x,z metres. No dependence on a game world here.
import assert from 'node:assert/strict';
import {area,edges,holds,middle,dot,add,sub,mul,cross,mix,distance,segment,half,minus,intersect,bar,ext,apart,pairs} from './campus-west-mesh.mjs';

const orient=p=>area(p)<0?p.slice().reverse():p;
const meet=([a,b],[c,d])=>{
  const u=sub(b,a),v=sub(d,c),k=cross(u,v);
  assert(Math.abs(k)>1e-6);
  return add(a,mul(u,cross(sub(c,a),v)/k));
};
export function eastPlan(survey,road){
  const [south,north]=[survey.boundary.slice(0,2),survey.boundary.slice(2,4)];
  const [s,n]=[south,north].map(l=>meet(road.route,l)),f=segment(n,s);
  assert(distance(s,road.route[0])<.002&&distance(n,road.route[1])<.002);
  const side=p=>dot(sub(p,n),f.v),line=d=>[f.at(0,d),f.at(f.d,d)];
  const offset=([a,b],r)=>{
    const e=segment(a,b),t=mul(e.v,r*Math.sign(dot(e.v,sub(mix(n,s,.5),a))));
    return [add(a,t),add(b,t)];
  };
  const edge=(i,d=0)=>offset(i?south:north,d);
  const node=(i,t,d=0)=>meet(line(t),edge(i,d));
  const lane=(l,r,a,b=a)=>[node(0,l,a),node(1,l,b),node(1,r,b),node(0,r,a)];
  return {f,n,s,side,node,lane,line,edge};
}

// Divide the existing triangles at strip boundaries, in the original local
// coordinate system. Traffic surfaces, footways, thresholds and walks share
// a single plane at world y 10. There is no painted mesh above the ground.
export function surface(base,plan,fixed,routes){
  const C=Math.cos(fixed.angle),S=Math.sin(fixed.angle),[X,Z]=fixed.origin;
  const local=([x,z])=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C];
  const patches=base.patches;
  let cells=[];
  const put=(key,p)=>({key,p,lim:ext(p)});
  for(const [key,rows] of Object.entries(patches))for(const p of rows)cells.push(put(key,orient(p)));
  const paint=(key,polygon)=>{
    assert(patches[key],key);
    const p=orient(polygon.map(local)),lim=ext(p),next=[];
    for(const c of cells){
      if(apart(lim,c.lim)){next.push(c);continue;}
      for(const q of minus(c.p,p))next.push(put(c.key,q));
    }
    next.push(put(key,p));cells=next;
  };
  // Ground passages in the new blocks. A route is shown at its actual
  // clear width except at the bends, where joined coloured strips overlap.
  for(const [key,col,width] of [['kilnCart','court',4],['kilnYard','court',4],['radio40','foot',5],['market43','court',4]]){
    for(const [a,b] of pairs(routes[key]))paint(col,bar(a,b,width));
  }
  const {node,lane,f}=plan;
  // The west side of the east lane serves 29. Carry its walking strip
  // across the two junction aprons. The drive aligns with the edge of
  // the existing 27.6 m asphalt, keeping both main streets uninterrupted.
  for(const [l,r,key] of [[-3,-2.8,'foot'],[-2.8,.6,'vehicle'],[.6,2.8,'court'],[2.8,3,'foot']])
    paint(key,lane(l,r,13.8));
  for(const i of [0,1]){
    const quad=(l,r,a,b)=>[node(i,l,a),node(i,r,a),node(i,r,b),node(i,l,b)];
    paint('foot',quad(-3,3,13.8,18.4));
    // Priority crossing and short stop line, flush with the walking surface.
    for(let k=0;k<5;k++)paint('strip',quad(-2.62+k*.64,-2.30+k*.64,14.65,17.55));
    paint('strip',quad(-2.65,.45,19.14,19.43));
  }
  const out=Object.fromEntries(Object.keys(patches).map(k=>[k,[]]));let coverage=0;
  for(const {p,key} of cells)for(let i=1;i<p.length-1;i++){
    const tri=[p[0],p[i+1],p[i]],a=-area(tri);
    if(a>1e-7){out[key].push(tri);coverage+=a;}
  }
  assert(Math.abs(coverage-base.coverage)<.01,'Lost paving '+(coverage-base.coverage));
  return {coverage,patches:out};
}

export function newRoutes(plan,blocks,old){
  const {node,f,line}=plan,[kiln,radio,market]=blocks;
  const [A,B]=kiln.routes.map(q=>q.p),R=radio.routes[0].p,M=market.routes[0].p;
  const cup=old.shop29,cross=([x,z])=>[f.at(f.along([x,z]),1.70),[x,z]];
  const gate=cross(cup[0]),laneMeet=meet(line(-1.1),[[-357,5988.58],[-282,5989.35]]);
  const southStreet=[-334.05,6027.16],exit=[-282.67,5989.35];
  const radioEast=[-211.32,6028.25],marketWest=[-209.82,5994.95],bend=[-183.14,5992.22];
  const along=[marketWest,bend,[-138.63,5987.74],[-118.12,5985.70]];
  return {
    eastReserve:[node(0,0),node(1,0)],
    eastDrive:[node(0,-1.10),node(1,-1.10)],
    eastWalk:[node(0,1.7,15.95),node(1,1.7,15.95)],
    cupViaSouth:[node(1,1.7,15.95),...gate,cup[1]],
    cupViaNorth:[node(0,1.7,15.95),...gate,cup[1]],
    eastFromCourt:[old.avenue.at(-1),node(1,-1.1),node(0,-1.1)],
    northApron:[node(0,-6,15.95),node(0,6,15.95)],
    southApron:[node(1,-6,15.95),node(1,6,15.95)],
    kilnCart:A,kilnYard:[southStreet,...B],
    kilnViaEast:[laneMeet,[-341.57,5988.74],...A,[-299.39,5989.17],exit],
    kilnFromSouth:[southStreet,...B,A[2],A[3]],
    radio40:R,market43:M,
    laneToRadio:[laneMeet,exit,[-280.32,5963.60],R[0],...R.slice(1)],
    radioToMarket:[...R,radioEast,marketWest,bend,...M.slice().reverse()],
    repairRow:along,
    radioHouse:[...along.slice(0,3),[-138.76,5984.71]],
    repairHouse:[...along,[-118.25,5984.17]]
  };
}

const finishes={36:['copper','apricot','moss','porcelain','wine','clay'],
  40:['','','teal','jade','sage','ink','plaster','brick'],
  43:['','','moss','apricot','jade','clay','brick']};
const high={36:['ochre','jade'],40:['citrus','chalk','teal'],43:['teal','copper']};
export function easternBlocks(model,blocks,atlas,plan){
  const supports=[],retained=[],trims=[],solid=model.solid;
  for(const id of [2107,2109]){
    const plot=atlas.plots[id],before=plot.poly,s=Math.sign(plan.side([plot.x,plot.z]));
    const after=half(before,plan.f.at(0,3.035*s),mul(plan.f.v,s));
    const min=p=>Math.min(...p.map(q=>plan.side(q)*s));
    assert(min(before)<3&&min(after)>=3.035-1e-6);
    trims.push({id,from:min(before),to:min(after),lost:area(before)-area(after)});
    solid('east trim '+id,after,0,plot.height,'clay');
  }
  for(const b of blocks){
    const key='site '+b.id+' ',link=b.id===40?b.over.find(o=>o.label==='Radio link'):null;
    let target=0;
    for(const [i,q] of b.buildings.entries()){
      const {p,h,label,keep}=q,name=key+label,t=finishes[b.id][i];
      target+=area(p)*h;
      if(keep){
        const old=atlas.plots[keep],found=model.retained.filter(r=>r.key===keep);
        assert.equal(found.length,1);assert(Math.abs(h-old.height)<.001);
        assert(Math.abs(area(intersect(p,found[0].p))-area(p))<.001);
        retained.push({id:keep,label,height:h,block:b.id});
      }else if(link&&link.support.includes(i)){
        // The full radio link enters sockets at both ends. Cut just the
        // 3.6 m band from each wall and keep the original floor underneath.
        solid(name+' base',p,0,link.base,t);
        for(const piece of minus(p,link.socket))solid(name+' surround',piece,link.base,link.top,t);
        solid(name+' upper',p,link.top,h,t);
      }else solid(name,p,0,h,t);
    }
    for(const [i,o] of b.over.entries()){
      const p=o===link?o.socket:o.p;
      const bearings=o.support.map(k=>area(intersect(p,b.buildings[k].p)));
      if(o===link){
        assert(bearings.every(a=>a>8));
        assert(Math.abs(area(p)-area(o.p)-bearings.reduce((n,a)=>n+a,0))<.001);
      }else{
        assert(o.support.every(k=>Math.abs(b.buildings[k].h-o.base)<.001));
        assert(Math.abs(area(p)-bearings.reduce((n,a)=>n+a,0))<.001);
      }
      supports.push({id:b.id,label:o.label,base:o.base,top:o.top,bearings});
      solid(key+o.label,p,o.base,o.top,high[b.id][i]);
      target+=area(o.p)*(o.top-o.base);
    }
    assert(Math.abs(target-b.newM3)<.005,'Unexpected envelope '+b.id+' '+target);
  }
  assert.deepEqual(retained.map(q=>q.id),[1727,1746,1921,1923]);
  return {trims,retained,supports};
}
