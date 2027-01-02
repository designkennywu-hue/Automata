// Independent B23 check of two 16 mm bounding-box overlaps. Read real
// triangle rings and packed transforms. Leave the original scan intact.
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='/tmp/astra-b23/linen-home',get=k=>JSON.parse(readFileSync(root+'/'+k+'.json','utf8'));
const hash=v=>createHash('sha256').update(v).digest('hex');
assert(!readdirSync(new URL('../../../Plan/collab/',import.meta.url)).some(s=>/^B\d+\.(ready|reviewing)$/.test(s)));
assert.equal(hash(readFileSync(root+'/pages/city.html')),get('final').page);
process.env.ROOT=root+'/capital';process.env.LINEN_TEST='bench+rail+sign';process.env.TMPDIR=root;
const {load}=await import('./load.mjs'),{world:w,VERT,INDEX,MESH}=await load('city',8);
const D=w.data;
assert.equal(hash(D),get('checks').scene);
const {abs,min,max,hypot}=Math;
function mesh(id,name){
 const k=12*id,A=MESH[name];
 assert(w.draws.some(d=>d.mesh===name&&id>=d.first&&id<d.first+d.count));
 // Both have a measured finish. No vertex expansion or vertex animation.
 assert.equal(D[k+7],8219);
 const point=i=>{
  const j=INDEX[i]*6;
  return [VERT[j]*D[k+4],D[k+1]+VERT[j+1]*D[k+5],VERT[j+2]*D[k+6]];
 };
 return Array.from({length:A.count/3},(_,i)=>[0,1,2].map(q=>point(A.first+i*3+q)));
}
const radius=([x,,z])=>hypot(x,z);
function nearest(ring){
 // The projected triangles are radial wedges. Test containment first,
 // then find the nearest point on all three projected edges.
 const ds=[],sign=[];
 for(let i=0;i<3;i++){
  const [x,,z]=ring[i],[X,,Z]=ring[(i+1)%3],a=X-x,b=Z-z;
  const t=max(0,min(1,-(a*x+b*z)/(a*a+b*b||1)));
  ds.push(hypot(x+t*a,z+t*b));sign.push(x*Z-X*z);
 }
 return min(...sign)>1e-15||max(...sign)<-1e-15?0:min(...ds);
}
const pairs=get('layout').overlap.added.filter(({t})=>t.mesh==='inDish'&&t.other.mesh==='inCup');
assert.equal(pairs.length,2);
for(const {t:{id,other,metres}} of pairs){
 const saucer=mesh(id,'inDish'),cup=mesh(other.id,'inCup');
 for(const j of [0,2,3])assert.equal(D[12*id+j],D[12*other.id+j]);
 const cv=cup.flat(),dv=saucer.flat(),foot=min(...cv.map(p=>p[1]));
 const outer=max(...cv.map(radius)),rim=max(...dv.map(p=>p[1]));
 // Identify the highest saucer material below the cup, then find the
 // minimum radius of every triangle that climbs above that support.
 const flat=saucer.filter(face=>face.every(q=>q[1]===face[0][1])&&nearest(face)<outer);
 const well=max(...flat.map(face=>face[0][1]));
 const above=saucer.filter(face=>face.some(q=>q[1]>well));
 const run=min(...above.map(nearest));
 const support=flat.filter(q=>q[0][1]===well);
 const supportRadius=max(...support.flat().map(radius));
 const cupFoot=max(...cv.filter(q=>q[1]===foot).map(radius));
 assert.equal(support.length,48);
 assert(cupFoot>.021&&cupFoot<supportRadius&&run>outer+.030);
 assert(abs(rim-foot-metres)<.00001);
 // Report the physical separation instead of rounding it to zero.
 assert(foot>=well&&foot-well<.0001);
 console.log({saucer:id,cup:other.id,triangles:[saucer.length,cup.length],
  rimAboveFootMM:(rim-foot)*1000,wellY:well,footY:foot,gapMM:(foot-well)*1000,
  flatFaces:support.length,nearestRisingTriangleMM:1000*run,cupRadiusMM:1000*outer,
  radialClearanceMM:1000*(run-outer),cupFootMM:1000*cupFoot});
}
