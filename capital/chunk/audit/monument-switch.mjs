// Node only. Hold the camera, groups, frustum and jitter constant.
// Is the per-instance 12 px switch useful when whole groups already go far?
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';
const L=await load('monument',8);
const trials=[];
for(const farPixels of [12,8,4,0]){
  const rows={},levels={};
  const result=profile(L,'monument',{parkStudy:true,parkOptions:{farPixels},
    parkDraw(name,view,i,n,m){
      const level=m===L.MESH[name]?'near':m===L.MESH[name+'Mid']?'mid':'far';
      const row=levels[view]??={near:0,mid:0,far:0};
      row[level]+=n;
    },
    breakdown({view,triangles,calls,costs}){
      const top=[...costs.entries()].sort((a,b)=>b[1]-a[1]).slice(0,15);
      rows[view]={triangles,calls,levels:levels[view],...(['fountain','pondfront'].includes(view)?{top}:{})};
    }
  });
  const sums=Object.values(rows).reduce(([a,b],r)=>[a+r.triangles,b+r.calls],[0,0]);
  const increased=Object.keys(rows).filter(k=>trials.length&&rows[k].triangles>trials[0].rows[k].triangles);
  assert(Object.keys(rows).length===result.views);
  trials.push({farPixels,sums,increased,rows});
  console.error(farPixels,sums,increased.length,rows.fountain.triangles,rows.fountain.calls,rows.fountain.levels);
}
console.log(JSON.stringify({seed:8,trials},null,2));
