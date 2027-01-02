// From capital run node chunk/audit/tower-returns.mjs
// Check attachment by positive overlap through connected oriented bounds.
// Also reject intersections with other imported wings and the skyways.
import {strict as assert} from 'node:assert';
import {towerReturns} from '../../src/chunk/tower-returns.js';
import {MESH,VERT,INDEX} from '../../src/meshes.js';
import ASSET from '../library/towers.json' with { type:'json' };
const rows=[];
towerReturns((mesh,x,y,z,w,h,d,mat,col,o)=>rows.push([mesh,x,y,z,o.rot,w,h,d,mat,o.seed]),ASSET.parts,0,10,6800);
const verts=(p,off)=> {
 let [name,x,y,z,r,w,h,d]=p;
 if(off){z+=6800;y+=10}
 let c=Math.cos(r),s=Math.sin(r);
 return {name,m:p[8],x,z,r,width:w,y0:y,y1:y+h,h,d,ax:[c,-s],az:[s,c],project(n){let a=x*n[0]+z*n[1],r=Math.abs(n[0]*c-n[1]*s)*w/2+Math.abs(n[1]*c+n[0]*s)*d/2;return [a-r,a+r]}}
};
const old=ASSET.parts.map(p=>verts(p,true)),nw=rows.map(p=>verts(p,false));
function intersect(a,b){
 if(a.y0>=b.y1-.001||a.y1<=b.y0+.001)return false;
 for(const axis of [a.ax,a.az,b.ax,b.az]){
 let [l1,r1]=a.project(axis),[l2,r2]=b.project(axis);
 if(l1>=r2-.001||r1<=l2+.001)return false;
 }return true
}
const marked=new Set(),extra=new Set(),ties=[];
for(const [i,a] of nw.entries())for(const [j,b] of old.entries()){
 if(!intersect(a,b))continue;
 marked.add(i);
 if(j!==307&&j!==410)extra.add(j)
}
while(true){
 let n=marked.size;
 for(const [i,a] of nw.entries())if(!marked.has(i)&&nw.some((b,j)=>marked.has(j)&&intersect(a,b)))marked.add(i);
 if(n===marked.size)break;
}
for(const [i,a] of nw.entries())for(let j=0;j<i;j++){
 const b=nw[j];if(!intersect(a,b)||a.name!=='box'||b.name!=='box'||a.m==='leaf'||b.m==='leaf')continue;
 const extA=[...a.project(a.ax),...a.project(a.az),a.y0,a.y1],extB=[...b.project(a.ax),...b.project(a.az),b.y0,b.y1];
 for(let k=0;k<6;k++)if(Math.abs(extA[k]-extB[k])<.002)ties.push([i,j,k,a.y0,b.y0]);
}
let tris=0;
for(let p of rows){if(!p.every(x=>typeof x=='string'||Number.isFinite(x)))throw Error('invalid');tris+=MESH[p[0]].count/3}
for(const name of ['cloudWestBlades','cloudCrownBlades']){let {first,count}=MESH[name];for(let a=first;a<first+count;a++){
 const [x,y,z,...n]=VERT.slice(INDEX[a]*6,INDEX[a]*6+6);
 if(!(Math.max(Math.abs(x),Math.abs(z))<=.5&&y>=0&&y<=1&&Math.abs(Math.hypot(...n)-1)<.001))throw Error('invalid '+name);
}}
assert(rows.length>0);
assert.equal(marked.size,nw.length,'unattached part');
assert.equal(extra.size,0,'overlaps another wing or bridge');
assert.deepEqual(ties,[],'coincident box faces');
console.log({attached:marked.size,triangles:tris});
