// Pure geometry only. Does not build an integrated City or run an engine.
import {out,prepareKit,Y0,site,aisle} from './listen-kit.mjs';
import {rect,intersect,ext,area,apart,segment,dot,sub} from './campus-west-mesh.mjs';
import {kit} from './campus-arcade-forms.mjs';
import {ready,save,json} from './school-court-base.mjs';
import {join} from 'node:path';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
ready();const study=prepareKit(),A=kit({draws:[]});
const {sin,cos,min,max,hypot,abs}=Math;
function box([x,y,z,a,w,h,d]){
 return rect(-w/2,w/2,-d/2,d/2).map(([l,r])=>[x+l*cos(a)+r*sin(a),z-l*sin(a)+r*cos(a)]);
}
const span=(p,q)=>abs(area(intersect(p,q)));
for(const d of study.draws){
 const r=study.data.slice(d.first*12,d.first*12+12),[x,y,z]=r;
 const tag=d.mesh+'_'+study.stats.keys[d.first],v=study.volumes[d.mesh]?.p,Q=study.rails[d.mesh];
 if(d.mesh==='box')A.put(tag,box(r),y-Y0,y-Y0+r[5],'ink');
 if(v)A.put(tag,v.map(([u,,w])=>[x+u,z+w]),y-Y0+v[0][3],y-Y0+v[0][1],'ink');
 if(Q){
   assert.equal(Q.length%6,0);
   for(let j=0;j<Q.length;j+=6){
     const q=Q[j].P,p=q.map(([u,,v])=>[x+u,z+v]);
     A.put(tag+'#'+j,p,y-Y0+q[0][1],y-Y0+Q[j+1].P[0][1],'ink');
   }
 }
}
const through=aisle.box(0,aisle.d,-3,3),axis=aisle.at(0);
const test=(p,h,lo=0)=>A.blocks.filter(t=>t.y<h-1e-5&&t.h>lo+1e-5&&!apart(ext(p),t.lim)&&span(p,t.p)>1e-7);
const problems=test(through,5.3),clear=min(...test(through,99).map(t=>t.y));
const under=A.blocks.filter(q=>q.y<5.3-1e-5);
const margin=min(...under.map(q=>min(...q.p.map(p=>abs(dot(sub(p,axis),aisle.v))))))-3;
const exterior=A.blocks.filter(q=>abs(span(q.p,site.region)-area(q.p))>1e-5);
const lots=study.stats.pockets.map(({footprint,back,plot})=>{
 const door=site.doors.find(v=>v.host===(plot===2028?1:2)),[x,z]=door.p;
 const f=segment([x,z],[x+15,z-.07511]),w=plot===2028?.90:.825;
 const run=f.box(0,14,-w,w),blocked=test(run,2.35);
 const reserve=test(footprint,13.48-Y0);
 function side(s){
   let l=0,r=4;
   for(let i=0;i<22;i++){
     const m=(l+r)/2;
     if(test(f.box(0,14,min(0,m*s),max(0,m*s)),2.35).length)r=m;
     else l=m;
   }
   return l;
 }
 return {plot,x,z,width:2*w,blocked:blocked.map(t=>t.tag),reserve:reserve.map(t=>t.tag),clearLeft:side(-1),clearRight:side(1)};
});
let overhead=[];
for(let i=0;i<study.lights.length;i+=12){
 const [x,y,z]=study.lights.slice(i,i+3),p=rect(x-.001,x+.001,z-.001,z+.001),at=y-Y0;
 const above=min(...test(p,50,at).map(t=>t.y-at)),below=min(at,...test(p,at).map(t=>at-t.h));
 overhead.push({i:i/12,x,z,y,above,below});
}
const native=json('/tmp/astra-b24/listen/survey.json'),hardware=[];
for(const {i,mesh,r} of [...native.rows,...native.outside]){
 const [x,y,z,a,b,h,d]=r;
 if((mesh!=='box'&&mesh!=='cyl')||y>19.5||y+h<15.2||min(b,d)>1.2||h>9.01)continue;
 const hits=test(box(r),y+h-Y0,y-Y0);
 if(hits.length)hardware.push({i,mesh,r:r.slice(0,8),hits:hits.map(t=>t.tag)});
}
const proof=A.check(),issues=overhead.filter(l=>l.above<.01||l.above>1||l.below<.06||!isFinite(l.above));
const lamps={minAbove:min(...overhead.map(t=>t.above)),maxAbove:max(...overhead.map(t=>t.above)),minBelow:min(...overhead.map(t=>t.below)),issues};
const firstRows=rows=>rows.slice(0,8).map(t=>[t.tag,t.lim,t.y,t.h]);
const result={count:A.blocks.length,clear,margin,pass:problems.map(t=>t.tag),spill:exterior.map(t=>t.tag),proof,lots,hardware,lamps,overhead};
mkdirSync(out,{recursive:true});
save(join(out,'check.json'),result);
console.log('Soffit',clear,'margin',margin,'pass',problems.length,firstRows(problems),'spill',exterior.length,firstRows(exterior));
console.log(lots,lamps);
console.log('Bounds meeting native fittings',hardware.map(t=>t.i));
console.log('Contact failures',proof.faults.length,proof.faults.slice(0,8),'loose',proof.loose.length,proof.loose.slice(0,10),'supported',proof.supported);
if(process.argv.includes('--strict')){
 assert(!problems.length&&!exterior.length&&margin>=0&&clear>=5.3-1e-5);
 assert(lots.every(t=>!t.blocked.length&&!t.reserve.length));
 assert(!issues.length&&!proof.faults.length&&!proof.loose.length);
}
