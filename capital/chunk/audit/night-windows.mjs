// T-042. Recover the exact accepted wall kit and split only front glass.
// Day keeps the native procedural finish. Night uses its existing lamp mode.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {facades} from './wall-context.mjs';
import {trade as square} from './square-trade.mjs';
import {palette} from './campus-arcade-forms.mjs';
const read=f=>JSON.parse(readFileSync(f));
const shades={warm:[.235,.125,.048],cool:[.115,.183,.221],linen:[.069,.038,.022],blue:[.035,.063,.083]};
function dice(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}
function assign(panes,seed){
 const roll=dice(seed),groups=new Map(),lit=new Map(),stairs=[];
 for(const t of panes){
  const id=t.tag.split(' ')[1];
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(t);
 }
 for(const [id,a] of groups){
  // Reserve one line of stacked, narrow service openings at taller blocks.
  const banks=new Map();
  for(const t of a.filter(t=>t.h-t.y<.9&&t.y>3)){
   const key=t.lim.flat().map(x=>x.toFixed(3)).join(',');
   if(!banks.has(key))banks.set(key,[]);
   banks.get(key).push(t);
  }
  const column=[...banks.values()].filter(b=>b.length>=4&&b.length<=.16*a.length).sort((u,v)=>v.length-u.length)[0]||[];
  if(column.length)stairs.push({id,column:column.map(t=>t.index)});
  const total=Math.max(column.length,Math.round(a.length*(.192+.123*roll())));
  const scores=a.filter(t=>!column.includes(t)).map(t=>({t,w:roll()*(t.h-t.y<.9?.52:1)})).sort((a,b)=>b.w-a.w);
  for(const t of column)lit.set(t.index,{tone:+id%3?'cool':'warm',stairs:true});
  for(const {t} of scores.slice(0,total-column.length)){
   const tone=roll()<.64?'warm':'cool',curtain=roll()<.55&&(t.h-t.y)>1;
   lit.set(t.index,{tone,curtain,flip:roll()<.5,edge:.24+.36*roll()});
  }
 }
 const rows={};
 for(const t of panes){
  const y=Math.round(t.y/3.12);
  const row=rows[y]??={windows:0,lit:0};row.windows++;if(lit.has(t.index))row.lit++;
 }
 const cool=[...lit.values()].filter(q=>q.tone==='cool').length;
 const summary={seed,windows:panes.length,lit:lit.size,cool,warm:lit.size-cool,curtains:[...lit.values()].filter(t=>t.curtain).length,columns:stairs.length};
 const valid=lit.size>=panes.length/5&&lit.size<=panes.length/3&&stairs.length>0&&cool>0&&cool<lit.size;
 return {lit,summary,rows,stairs,valid,score:Math.abs(lit.size-panes.length*.25)+Math.abs(cool-lit.size*.4)*.12};
}
export function lights(spec,prior){
 const original=read('/tmp/astra-b14/shops/after/capital/src/chunk/campus-mass.json');
 square(original);
 let parts;
 const {groups}=facades(original,2,b=>parts=b);
 assert(JSON.stringify(original)===JSON.stringify(prior),'B15 source changed');
 const panes=parts.filter(t=>t.tag.endsWith(' glass'));
 const choices=[8,13,37,52].map(n=>assign(panes,n));
 const {lit,summary,rows,stairs}=choices.filter(t=>t.valid).sort((a,b)=>a.score-b.score)[0];
 const night=[],split=[],changed=new Set();
 const hosts=new Map(read('/tmp/astra-b15/walls/blocks.json').map(t=>[t.id,t]));
 let extra=0;
 for(const {mesh} of groups){
  const d=spec.draws.find(t=>t.mesh===mesh),begin=d.first*12,base=spec.data.slice(begin,begin+12);
  const blocks=parts.filter(t=>t.tag.startsWith(mesh.slice(0,2))&&palette[t.tone][1].every((v,i)=>base[8+i]===v));
  if(!blocks.some(t=>lit.has(t.index)))continue;
  const faces=spec.rails[mesh],buckets=new Map(),kept=[];
  assert.equal(faces.length,6*blocks.length);
  function place(tone,f){
   if(!buckets.has(tone))buckets.set(tone,[]);
   buckets.get(tone).push(f);
  }
  blocks.forEach((t,i)=>{
   const record=lit.get(t.index),part=faces.slice(6*i,6*i+6);
   if(!record){kept.push(...part);return;}
   const host=hosts.get(+t.tag.split(' ')[1]);
   // Pick the long face farthest from the host rather than relying on winding.
   const outer=part.slice(2).filter(f=>Math.hypot(...f.P[0].map((x,i)=>x-f.P[3][i]))>.15)
    .map(f=>({f,r:Math.hypot(d.x+(f.P[0][0]+f.P[3][0])/2-host.x,d.z+(f.P[0][2]+f.P[3][2])/2-host.z)}))
    .sort((u,v)=>v.r-u.r);
   assert.equal(outer.length,2);assert(outer[0].r>outer[1].r);
   const {f}=outer[0],{P,N}=f;
   assert(Math.abs(P[0][1]+d.y-t.y-10)<1e-6);
   assert(t.p.some(([x,z])=>Math.hypot(x-d.x-P[0][0],z-d.z-P[0][2])<1e-6));
   kept.push(...part.filter(q=>q!==f));
   assert(!changed.has(t.index));changed.add(t.index);
   if(!record.curtain){place(record.tone,f);return;}
   // Piecewise coplanar faces. Their union is the original pane, with no
   // duplicate surface. A sliver of light catches the turned back edge.
   const {tone,flip,edge}=record,dim=tone==='warm'?'linen':'blue';
   const u=flip?1-edge:edge;
   const stops=flip?[0,u,u+.042,u+.077,1]:[0,u-.077,u-.042,u,1];
   const interp=(a,b,t)=>t===0?a:t===1?b:a.map((v,j)=>v+(b[j]-v)*t);
   const strip=stops.map(v=>[interp(P[0],P[3],v),interp(P[1],P[2],v)]);
   for(let s=0;s<4;s++){
    assert(stops[s+1]>stops[s]);
    place((s%2===0)===flip?tone:dim,{P:[...strip[s],strip[s+1][1],strip[s+1][0]],N});
   }
   extra+=3;
  });
  spec.rails[mesh]=kept;
  for(const [tone,patches] of buckets){
   const name=mesh+'_'+tone,first=spec.draws.length;
   assert(!spec.rails[name]);spec.rails[name]=patches;
   spec.draws.push({...d,mesh:name,first});spec.data.push(...base);
   night.push(...base.slice(0,8),...shades[tone],-14);
   split.push({name,first,tone,panels:patches.length});
  }
 }
 assert.equal(changed.size,lit.size);assert(split.length<=12);
 spec.roomHours={first:prior.draws.length,night};
 assert.deepEqual(spec.data.slice(0,prior.data.length).slice(-72),prior.data.slice(-72));
 return {choices:choices.map(t=>t.summary),summary,rows,stairs,split,extraTriangles:extra*2};
}
export function updateWindows(w,settings){
 const {first,night}=settings;
 const start=w.copies-night.length/12;
 if(start<first)throw Error('room offset');
 const day=w.data.slice(start*12),late=new Float32Array(night);
 let active=false;
 w.lightWindows=(engine,hour)=>{
  if((hour==='night')===active)return;
  active=hour==='night';engine.moveMany(start,active?late:day);
 };
}
