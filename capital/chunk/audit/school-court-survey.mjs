import {join} from 'node:path';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {east,fields,plan,A,control,out,save,ready} from './school-court-base.mjs';
ready();mkdirSync(out,{recursive:true});
process.env.ROOT=control;
const {load}=await import('./load.mjs');
const {VERT,INDEX,MESH,world:w,W}=await load('city',8),D=w.data;
const local=[],land=[],view={},trees=[];
for(const d of w.draws)if(!d.mover)for(let i=d.first;i<d.first+d.count;i++){
 const [x,y,z]=D.subarray(i*12,i*12+3);
 if(x<120||x>740||z<7100||z>7780)continue;
 const [u,v]=east.local(x,z);
 if(Math.abs(u)<70&&Math.abs(v)<41)local.push({i,m:d.mesh,t:!!d.tenant,u,v,r:Array.from(D.slice(12*i,12*i+12))});
 if(Math.hypot(x-A.moved[0].from[0],z-A.moved[0].from[1])<2)trees.push({i,m:d.mesh,r:Array.from(D.slice(12*i,12*i+12))});
}
const m=MESH.land;
for(let i=m.first;i<m.first+m.count;i+=3){
 const tri=[0,1,2].map(k=>Array.from(VERT.slice(INDEX[i+k]*6,INDEX[i+k]*6+3)));
 if(tri.every(t=>t[0]<340)||tri.every(t=>t[0]>820)||tri.every(t=>t[2]<7100)||tri.every(t=>t[2]>7810))continue;
 land.push(tri);
}
for(const eye of [[22,-34.5],[20,0],[31,-10],[-12,0],[0,-18],[20,-17]]){
 const [x,z]=east.at(...eye);view[eye]=W.floor(x,z,11.6,.02);
}
const ledger=w.retail.filter(r=>plan.protectedSites.some(t=>r.id===t.id)).map(r=>[r.id,r.x,r.z,r.width,r.depth,r.use]);
assert.equal(ledger.length,36);
const report={local,land,view,trees,ledger,gates:w.T.P[32].publicPark.gates,count:w.traffic.movers.length,paths:w.traffic.tables.length,people:w.people};
save(join(out,'control.json'),report);
console.log(local.length,land.length,view,trees.map(t=>[t.m,t.r.slice(0,7)]));
