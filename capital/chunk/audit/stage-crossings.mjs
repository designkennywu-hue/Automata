import {stageSource} from './stage-source.mjs';
// Inventory the applied paint, not an assumed crossing around each node.
// Quads contain centreline and kerb station data. The seed-8 City page
// shades approach (road kind 9) at .48 < s < 4.12, side > .38 m.
import './passage-dom.mjs';
import {src,save,json,digest} from './idle-city-base.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
 const spec=stageSource('city');
assert.equal(spec.hash,digest(spec.pages+'/city.html'));
process.env.ROOT=spec.root;
const {load}=await import('./load.mjs');
const {world:w,VERT:V,INDEX:I,MESH:M,W}=await load('city',8);
const {T}=w,m=M.approach,out=src+'/chunk/shots/city/B42';
const vec=(a,b)=>b.map((x,i)=>x-a[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],mag=a=>Math.hypot(...a);
const round=x=>+x.toFixed(3),xy=p=>p.map(round);
const roots=[...T.E.values()].flatMap(({a,b,kind,l,cells})=>[[a,b],[b,a]].map(([i,j])=>{
 const at=k=>[T.V[k].x,T.V[k].z],p=at(i),v=vec(p,at(j)),L=mag(v),t=v.map(q=>q/L),r=[-t[1],t[0]];
 const along=q=>dot(t,vec(p,q)),side=q=>dot(r,vec(p,q));
 const point=(x,y)=>p.map((z,k)=>z+t[k]*x+r[k]*y);
 return {i,j,p,kind,L,t,r,along,side,point,rim:cells.length===1,halves:[]};
}));
console.log('approaches',m.count/6,roots.length,w.draws.filter(d=>d.mesh==='approach').map(d=>Array.from(w.data.slice(12*d.first,12*d.first+12))));
for(let i=m.first;i<m.first+m.count;i+=6){
 const P=[...new Set(I.slice(i,i+6))].map(k=>({p:[V[k*6],V[k*6+2]],u:V[k*6+3],s:V[k*6+5]}));
 const ends=P.filter(q=>Math.abs(q.u)<.001).sort((a,b)=>a.s-b.s);
 const edges=P.filter(q=>Math.abs(q.u)>1).sort((a,b)=>a.s-b.s);
 assert.equal(ends.length,2);assert.equal(edges.length,2);
 const [a,b]=ends.map(e=>e.p),v=vec(a,b);
 const R=roots.filter(e=>Math.abs(e.side(a))<.002&&Math.abs(e.side(b))<.002&&e.along(a)>-80&&e.along(b)<e.L+80&&dot(v,e.t)>0);
 R.sort((x,y)=>Math.abs(x.along(a))-Math.abs(y.along(a)));assert(R.length);
 const e=R[0],start=e.along(a)-ends[0].s,k=e.side(edges[0].p);
 assert(Math.abs(mag(v)-(ends[1].s-ends[0].s))<.002);
 assert(Math.abs(e.along(edges[0].p)-e.along(a))<.002);
 if(ends[0].s>=4.12||ends[1].s<=.48)continue;
 e.halves.push({start,kerb:k,lo:start+Math.max(.48,ends[0].s),hi:start+Math.min(4.12,ends[1].s)});
}
const arms=roots.filter(e=>e.halves.length);
console.log('arms',arms.length,arms.filter(e=>e.halves.length!==2).length,'rim',arms.filter(e=>e.rim).length);
console.log('uneven',arms.filter(e=>Math.abs(e.halves[0].start-e.halves.at(-1).start)>.01).length);
assert.equal(arms.length,roots.length);
const fit=json(src+'/research/viaduct-fit.json');
const rows=[],n=182,percent=k=>+(100*k/n).toFixed(2);
for(const e of arms){
 const {i,j,kind,L,point,rim,halves:H}=e;
 H.sort((a,b)=>a.kerb-b.kerb);
 assert(H.length===2&&H[0].kerb<0&&H[1].kerb>0);
 const offset=Math.abs(H[1].lo-H[0].lo),width=H[0].hi-H[0].lo;
 const median=kind==='main'&&L>=88;
 const arm=mag(vec(e.p,fit.origin))<.03?Object.keys(fit.axes).find(k=>dot(e.t,fit.axes[k])>.999):null;
 const ends=H.map(({lo,hi,kerb},k)=>{
  const sign=Math.sign(kerb),edge=Math.abs(kerb),mid=(lo+hi)/2;
  let ramp=0,walk=0,island=0,level=0,under=0;
  const traces=[];
  for(let s=0;s<n;s++){
   const u=lo+(hi-lo)*(s+.5)/n;
   const y=v=>W.floor(...point(u,sign*v),10.6,.003);
   const road=y(edge-.40),lip=y(edge+.035),back=y(edge+1.1);
   const joins=Math.abs(lip-road)<.025&&Math.abs(back-road)<.215&&Math.abs(road-10.02)<.055;
   const has=lip>road+.06&&lip-road<.245&&Math.abs(back-lip)<.08;
   let c=joins?'R':has?'K':'?';
   if(has||joins)walk++;
   if(joins)ramp++;
   let code='-';
   if(median){
    const a=y(7.08),b=y(6.96),d=y(5.0),f=y(2);
    const open=Math.abs(a-10.02)<.055&&Math.max(Math.abs(b-a),Math.abs(d-a),Math.abs(f-a))<.05;
    const cut=Math.abs(a-10.02)<.055&&Math.abs(b-a)<.025&&d-a>.10&&d-a<.23&&Math.abs(f-10.30)<.035;
    if(cut)island++;
    if(open)level++;
    if(!cut&&!open)under++;
    code=cut?'R':open?'F':'X';
   }
   if(traces.at(-1)?.[1]!==c+code)traces.push([round(lo+(hi-lo)*s/n),c+code]);
  }
  return {outer:xy(point(mid,kerb)),inner:xy(point(mid,median?sign*7:0)),lo:round(lo),hi:round(hi),
   kerb:round(kerb),pavementOrRamp:percent(walk),ramp:percent(ramp),
   islandRamp:median?percent(island):null,flat:median?percent(level):null,obstructed:median?percent(under):null,traces};
 });
 rows.push({id:i+'→'+j,i,j,arm,kind,rim,median,base:xy(e.p),axis:e.t,width:round(width),offset:round(offset),
   centreMatch:round(Math.max(0,width-offset)),ends});
}
const ends=rows.flatMap(q=>q.ends);
const stats={arms:rows.length,halves:ends.length,rim:rows.filter(e=>e.rim).length,offset:rows.filter(e=>e.offset>.01).length,
 split:rows.filter(e=>e.centreMatch===0).length,medians:rows.filter(e=>e.median).length,
 partial:ends.filter(x=>x.ramp>0).length,outerPass:ends.filter(x=>x.ramp>=95).length,
 innerPass:ends.filter(x=>x.islandRamp>=95).length,under:ends.filter(x=>x.obstructed>0).length,
 unconfirmed:ends.filter(x=>x.pavementOrRamp<95).length};
save(out+'/crossings.json',{hash:spec.hash,stats,rows});
console.log(stats);
console.log(rows.filter(e=>e.arm).map(e=>[e.id,e.arm,e.ends.map(h=>[h.lo,h.hi,h.ramp,h.islandRamp])]).map(JSON.stringify));
console.log('non-zero',rows.filter(e=>e.ends.some(h=>h.ramp)).slice(0,10).map(e=>[e.id,...e.ends.map(h=>h.ramp)]));

// Side is relative to the road axis pointing away from the given junction.
const md=['# City · All painted crossing mouths on B41',
'','[Map](crossings.png) · [Measurements and traces](crossings.json) · [Print island east](../B41/review/eastTop-day.jpg) · [North](../B41/island/northLip-day.jpg) · [4 → 51](kerb/break-day.jpg) · [7 → 17](kerb/stagger-day.jpg)','',
'**None meets 95% at both outer kerbs.** 164 mouths on 82 edges, 328 painted halves. Of 112 displaced pairs, 54 have no common station. 52 align but still meet raised kerbs. Of the 40 mouths on roads with medians, 39 half strips encounter an obstruction at the island test. Only the four ends on the print site have partial dropped kerbs. At 4 → 51 the minus side lands near a grass wedge with only 6% confirmed pavement. The 7 → 17 plus strip starts 1.83 m behind its own junction, a 33.03 m stagger.','',
'The two cells choose independent rounded corner tangencies when City uses cityRim. The street shader puts 3.64 m of stripes from 0.48 to 4.12 m along each half-approach. At the island the kerbs and opening instead use fixed stations 41.92 and 37.15. T-109 needs one station per pair beyond both tangencies, with room for both returns and a clear centre. Any impossibly short edge needs a new junction arrangement. Recheck movement and do not imply traffic protection.','',
'One row per painted half. Read away from the first node. Minus and plus are the two sides of the normal (−tz, tx). Positions use x,z metres. Inner means road axis or the edge of the median at 7 m. Outer is the pavement. Ramp percentages use 182 samples every 20 mm. The outer test allows the very bottom of a flare if its lip rises less than 25 mm from the road and a landing lies 1.1 m back. The median test also checks the slope and landing 5 and 2 m from the axis. Flat tar before a nose counts separately. K in the trace means raised kerb, R a ramp candidate, ? indeterminate. The second character uses R for a median ramp, F for flat and X for obstructed or outside the profile. This measures static fit, without testing traffic or certification.','',
'| Node → neighbour | Side | Kind | Along road, m | Paint, m | Outer x,z | Pavement incl. ramp % | Ramp % | Inner x,z | Island ramp % | Flat % | Obstructed % | Stagger m |',
'|---|---|---|---|---:|---|---:|---:|---|---:|---:|---:|---:|'];
for(const e of rows.sort((a,b)=>a.i-b.i||a.j-b.j))for(const h of e.ends){
 md.push('| '+[e.id,h.kerb<0?'−':'+',e.kind+(e.rim?' rim':''),h.lo+' … '+h.hi,e.width,h.outer.join(', '),h.pavementOrRamp,h.ramp,h.inner.join(', '),h.islandRamp??'—',h.flat??'—',h.obstructed??'—',e.offset].join(' | ')+' |');
}
assert.equal(ends.length,2*T.E.size*2);
assert(rows.every(x=>x.width===3.64));
assert.equal(stats.outerPass,0);
assert.equal(stats.partial,4);
assert.equal(stats.under,39);
assert.equal(stats.split,54);
writeFileSync(out+'/crossings.md',md.join('\n')+'\n');
