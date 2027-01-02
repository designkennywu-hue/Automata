// Temporary audit context only. Counts drawIndexed submissions by render
// attachment signature and checks the sum against engine.js on every frame.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
export function passCounts(root,ranges=false){
  const ce=root.GPUCommandEncoder.prototype,pe=root.GPURenderPassEncoder.prototype;
  const begin=ce.beginRenderPass,draw=pe.drawIndexed,flat=pe.draw,entries=new WeakMap(),frames=[];
  const catalog=root.__cap.world?.auditMeshes,meshes=new Map();
  if(catalog)for(const [name,first,count] of catalog){
    const id=first+':'+count;
    meshes.set(id,meshes.has(id)?meshes.get(id)+' / '+name:name);
  }
  ce.beginRenderPass=function(spec){
    const p=begin.apply(this,arguments),n=spec.colorAttachments.length;
    let row=frames.at(-1);
    if(!n&&spec.depthStencilAttachment&&(!row||row.main)){
      row={nearShadow:[0,0],farShadow:[0,0],bounce:[0,0],eye:[0,0],other:[0,0],shadows:0};
      if(ranges)row.ranges={nearShadow:[],farShadow:[],bounce:[],eye:[],other:[],screen:[]};
      frames.push(row);
      if(frames.length>(ranges?32:128))frames.shift();
    }
    if(!row)return p;
    let key='other';
    if(!n&&spec.depthStencilAttachment)key=row.shadows++?'farShadow':'nearShadow';
    if(n===2&&spec.depthStencilAttachment)key='bounce';
    if(n===3&&spec.depthStencilAttachment){key='eye';row.main=true}
    const rank=!!catalog&&(key==='nearShadow'||key==='eye');
    if(rank)(row.costs??={})[key]=new Map();
    entries.set(p,{counts:row[key],groups:rank?row.costs[key]:null,spans:row.ranges?.[key],screen:row.ranges?.screen});return p;
  };
  // The engine HUD counts indexed geometry only. Keep velocity and
  // non-indexed full-screen draws distinct from its four geometry passes.
  if(ranges)pe.draw=function(vertices,instances=1){
    entries.get(this)?.screen.push(vertices,instances);
    return flat.apply(this,arguments);
  };
  pe.drawIndexed=function(indices,instances=1,first=0,base=0,start=0){
    const a=entries.get(this);
    if(a){
      if(ranges)a.spans.push(first,indices,start,instances,base);
      const triangles=indices/3*instances;
      a.counts[0]+=triangles;a.counts[1]++;
      if(a.groups){
        const id=first+':'+indices,name=meshes.get(id)??'range '+id;
        const group=a.groups.get(name)??{name,triangles:0,calls:0,instances:0};
        group.triangles+=triangles;group.calls++;group.instances+=instances;
        a.groups.set(name,group);
      }
    }
    return draw.apply(this,arguments);
  };
  root.readPassCounts=()=>{
    const {tris,batches}=root.__cap.E;
    const complete=frames.filter(r=>r.main);
    const rows=complete.map(({nearShadow,farShadow,bounce,eye,other})=>{
      const totals=[0,1].map(i=>nearShadow[i]+farShadow[i]+bounce[i]+eye[i]);
      return {nearShadow,farShadow,bounce,eye,other,totals};
    });
    const last=rows.at(-1);
    if(!last||Math.abs(last.totals[0]-tris)>.1||last.totals[1]!==batches)throw Error('Counter did not reconcile');
    const peak=rows.reduce((a,b)=>a.totals[0]>=b.totals[0]?a:b);
    if(ranges){
      last.ranges=complete.at(-1).ranges;
      if(peak!==last)peak.ranges=complete[rows.indexOf(peak)].ranges;
    }
    if(catalog){
      last.ranked={};
      for(const key of ['nearShadow','eye']){
        const groups=[...complete.at(-1).costs[key].values()].sort((a,b)=>b.triangles-a.triangles);
        if(groups.reduce((n,g)=>n+g.triangles,0)!==last[key][0]||
            groups.reduce((n,g)=>n+g.calls,0)!==last[key][1])throw Error(key+' groups did not reconcile');
        last.ranked[key]=groups;
      }
    }
    frames.length=0;
    return {schema:'[triangles,calls]',samples:rows.length,engine:[tris,batches],last,peak};
  };
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  class Pass{drawIndexed(){}}
  class Encoder{beginRenderPass(){return new Pass()}}
  const E={tris:47,batches:4},root={GPUCommandEncoder:Encoder,GPURenderPassEncoder:Pass,__cap:{E}};
  passCounts(root);
  const c=new Encoder(),run=(n,t,count=1)=>c.beginRenderPass({colorAttachments:Array(n),depthStencilAttachment:n===1?null:{}}).drawIndexed(t*3,count);
  run(0,2,3);run(0,7);run(2,14);run(3,10,2);run(1,5);
  const m=root.readPassCounts();
  assert.deepEqual(m.last.totals,[47,4]);assert.deepEqual(m.last.other,[5,1]);
  run(0,2);run(3,5);assert.throws(root.readPassCounts,/reconcile/);
  E.tris=7;E.batches=2;assert.deepEqual(root.readPassCounts().peak.farShadow,[0,0]);
  class RankedPass{drawIndexed(){}}
  class RankedEncoder{beginRenderPass(){return new RankedPass()}}
  const test={GPUCommandEncoder:RankedEncoder,GPURenderPassEncoder:RankedPass,
    __cap:{E:{tris:33,batches:4},world:{auditMeshes:[['tree',15,9],['wall',24,6]]}}};
  passCounts(test);
  const encoder=new RankedEncoder(),shadow=encoder.beginRenderPass({colorAttachments:[],depthStencilAttachment:{}});
  shadow.drawIndexed(9,4,15);
  const eye=encoder.beginRenderPass({colorAttachments:[1,2,3],depthStencilAttachment:{}});
  eye.drawIndexed(6,1,24);eye.drawIndexed(9,5,15);eye.drawIndexed(6,2,24);
  const {ranked}=test.readPassCounts().last;
  assert.deepEqual(ranked.eye.map(x=>[x.name,x.triangles,x.calls]),[['tree',15,1],['wall',6,2]]);
  assert.equal(ranked.nearShadow[0].triangles,12);
  class DetailedPass{drawIndexed(){} draw(){}}
  class DetailedEncoder{beginRenderPass(){return new DetailedPass()}}
  const detailed={GPUCommandEncoder:DetailedEncoder,GPURenderPassEncoder:DetailedPass,__cap:{E:{tris:35,batches:4}}};
  passCounts(detailed,true);
  const make=n=>new DetailedEncoder().beginRenderPass({colorAttachments:Array(n),depthStencilAttachment:n===1?null:{}});
  make(0).drawIndexed(9,4,3,0,43);make(0).drawIndexed(12,3,48,0,72);
  make(2).drawIndexed(3);make(3).drawIndexed(15,2,20,0,5);
  make(1).drawIndexed(9);make(1).draw(3);make(1).draw(6,9);
  const snapshot=detailed.readPassCounts();
  assert.deepEqual(snapshot.engine,[35,4]);
  assert.deepEqual(snapshot.last.ranges.farShadow,[48,12,72,3,0]);
  assert.deepEqual(snapshot.last.ranges.screen,[3,1,6,9]);
  assert.deepEqual(snapshot.last.other,[3,1]);
  console.log('PASS render signatures, instance counts, missing far cascade, counter disagreement');
}
