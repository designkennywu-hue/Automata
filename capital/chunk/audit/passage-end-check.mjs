// Check both the frozen trial outputs and the actual east-launch loader.
import assert from 'node:assert/strict';
import {model,frame,root as prior} from './passage-model.mjs';
import {atlas,json,write} from './campus-join-model.mjs';
import {segment,pairs} from './campus-west-mesh.mjs';
import {truth} from './truth.mjs';
const before=process.argv.includes('--before');
const root='/tmp/astra-b16/passages',dir=root+'/after',east=root+(before?'/before':'/east');
process.env.ROOT=east+'/capital';process.env.TMPDIR=root;
const {load}=await import('./load.mjs'),L=await load('city',8);
const {world:w,W}=L,geo=truth(L,[],true);
const spec=json(model(east)),change=json(dir+'/changes.json'),map=json(root+'/map.json');
const report={launch:{},lanes:[],trees:[],rays:[],matches:{}};
const {hypot,min,max,sin,cos}=Math;
assert.deepEqual(w.shotsExtra,spec.views);
assert.deepEqual(w.draws.slice(-atlas.drone.length).map(d=>[d.mesh,d.first,d.count]),atlas.drone);
assert.deepEqual(w.infrastructure.map(({x,y,z,radius,id})=>({x,y,z,radius,id})),atlas.infra);
assert(w.data.slice(-spec.data.length).every((v,i)=>v===Math.fround(spec.data[i])));
assert.deepEqual(w.lights,new Float32Array(spec.lights));
const cam=spec.views.poster,spawn=L.dropSpot({W,land:()=>10,cam,eye:[cam.x,cam.y,cam.z]});
const open=[];
for(let i=0;i<160;i++){
  const x=spawn.p[0]-sin(spawn.yaw)*i*.5,z=spawn.p[2]-cos(spawn.yaw)*i*.5;
  if(Math.abs(W.floor(x,z,10.3)-10)>.001||W.solid(x,z,10.06,13.5))break;
  open.push([x,z]);
}
report.launch={cam,spawn,samples:open.length,last:open.at(-1),droneRanges:atlas.drone.length,infrastructure:atlas.infra.length};
console.log('East',report.launch);
for(const {name,p} of map.before){
  const hits=[];let samples=0;
  for(const [a,b] of pairs(p)){
    const r=segment(a,b),N=Math.ceil(r.d/.2);
    for(let k=0;k<=N;k++)for(const off of [-2.9,-1.5,0,1.5,2.9]){
      const [x,z]=r.at(k*r.d/N,off);
      samples++;
      if(W.solid(x,z,10.29,13.58)){
        let lo=10.29,hi=13.58;
        for(let j=0;j<14;j++){
          const h=(lo+hi)/2;
          if(W.solid(x,z,10.29,h))hi=h;else lo=h;
        }
        hits.push([x,z,off,hi]);
      }
    }
  }
  report.lanes.push({name,samples,hits});
  console.log(name,samples,hits.length,hits.slice(0,1));
}
assert.equal(open.length,160);
if(before){
  write(root+'/baseline-links.json',report);
  process.exit(0);
}
assert.deepEqual(report.lanes,json(root+'/baseline-links.json').lanes);
for(const [key,{records,bounds}] of Object.entries(change.ends)){
  const f=frame(+key);
  for(const {k,tag} of records.filter(t=>/^garden (tree|move)/.test(t.tag))){
    const [x,y,z,,w]=spec.data.slice(12*k,k*12+5),[u,v]=f.local(x,z);
    const clearance=min(...bounds.filter(b=>b.H>.1).map(b=>hypot(max(b.l-u,0,u-b.r),max(b.d-v,0,v-b.D))-w/2));
    const floor=W.floor(x,z,10.35,.05);
    report.trees.push({tag,x,z,y,clearance,floor});
  }
}
const groundTrees=report.trees;
console.log('Tree buffer',min(...groundTrees.map(t=>t.clearance)),max(...groundTrees.map(t=>Math.abs(t.y-t.floor))));
for(const [key,id,tag] of [
  ['dinerCourt',1674,'pickup hatch'],['dinerCourt',1674,'menu field'],
  ['dinerLane',1674,'receiver inset'],['dinerLane',1674,'speaker cone'],
  ['drumLane',1677,'gate post'],['drumLane',1677,'back panel'],['drumGarden',1677,'gate post']
]){
  const eye=spec.views[key],origin=[eye.x,eye.y,eye.z],f=frame(id);
  const tests=[];
  for(const b of change.ends[id].bounds.filter(t=>t.tag===tag)){
    const [x,z]=f.at((b.l+b.r)*.5,key==='dinerCourt'?b.d:b.D),p=[x,10+(b.y+b.H)*.5,z];
    const delta=p.map((v,i)=>v-origin[i]),d=hypot(...delta);
    const hit=geo.ray(origin,delta.map(v=>v/d),d+.2);
    tests.push({k:b.k,d,hit:hit?.t,clear:!!hit&&Math.abs(hit.t-d)<.02});
  }
  report.rays.push({key,tag,tests});
  console.log(key,tag,tests.filter(t=>t.clear).length,'/',tests.length);
}
for(const [file,keys] of [['local',['drives','panels','sites']],['checks',['campus','connector','journeys','labels','trips']]]){
  const now=json(dir+'/'+file+'.json'),previous=json(prior+'/after/'+file+'.json');
  for(const k of keys){
    const a=previous[k],b=now[k];
    if(k==='drives'){
      report.changedFloors=[];
      for(const [n,drive] of Object.entries(a))for(const [i,stop] of drive.halts.entries()){
        const actual=b[n].halts[i].floor;
        if(actual===stop.floor)continue;
        report.changedFloors.push({n,i,y0:stop.floor,y1:actual});
        assert(Math.abs(actual-stop.floor)<=.02801,'floor delta');
        stop.floor=actual;
      }
    }
    const same=Object.keys(a).filter(n=>JSON.stringify(a[n])===JSON.stringify(b[n]));
    report.matches[k]={same:same.length,total:Object.keys(a).length};
  }
}
console.log(report.matches);
write(root+'/verification.json',report);
assert(groundTrees.every(t=>t.clearance>=0&&Math.abs(t.y-t.floor)<.001));
assert(groundTrees.length===26);
assert(map.shifts.length===5&&map.shifts.every(s=>s.supports.every(t=>t.kind==='walk'&&Math.abs(t.y-10.17)<.001)));
assert(report.rays.every(t=>t.tests.some(q=>q.clear)));
assert(Object.values(report.matches).every(t=>t.same===t.total));
