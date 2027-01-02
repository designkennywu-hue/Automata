// Run from any directory with Node 24+. Stdout only. No edited sources or map writes.
// Trace one primary dispatch per parcel, before dimensions, materials, dressings or culling.
// Hooks exist only in this Node process. Fail closed when a probe site or generator total drifts.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {createHash} from 'node:crypto';
import canal from '../capital/src/canal-map.json' with {type:'json'};
import world from '../capital/src/world-map.json' with {type:'json'};

const rows=new Map(), labels=['palace','core','under','green','lauf'];
const counts=(obj,k)=>{obj[k]=(obj[k]??0)+1};
let current, active, point, pending;
const trace=globalThis.__capitalAudit={
  begin(n,i){
    const map=n==='canal'?canal:world[n], district=map.lots[i*9+7];
    const key=n==='canal'?'canal/'+labels[district]+'/'+map.blocks[map.lotPlan[3*i+1]][3]:n+'/'+district;
    if(!rows.has(key)) rows.set(key,{area:key,district,planned:0,yards:0,rejected:0,assigned:0,families:{},uses:{},examples:{},suburbVariants:{}});
    current=rows.get(key); current.planned++;
    counts(current.uses,map.lots[i*9+6]);
    active=true;
    point={lot:i,x:map.lots[9*i],z:map.lots[9*i+1]};
    pending=null;
  },
  pick(k){
    if(!active)return;
    active=false;
    if(k==='yard'||k==='rejected'){current[k==='yard'?'yards':'rejected']++;return;}
    counts(current.families,k);
    current.examples[k]??=point;
    if(k.startsWith('suburb.'))pending=k;
    current.assigned++;
  },
  subtype(key){
    if(pending)counts(current.suburbVariants,pending+'.'+key);
    pending=null;
  },
  // Wrapping the methods keeps the original random draws, receiver and parameters.
  watch(S,B,S2,H,Q){
    const wrap=(obj,k,prefix)=>{
      const fn=obj[k]; assert.equal(typeof fn,'function',prefix+'.'+k);
      obj[k]=function(...args){trace.pick(prefix+'.'+k);return fn.apply(this,args)};
    };
    for(const [obj,names] of [[S,['UNDER','PALACE','DROWN','TERRACE']],[B,['HIGH','LOW']],[S2,S2?['CROWN','GARRISON','GARDENS','OST','COAST','FARM']:[]]])
      for(const name of names) for(const k of Object.keys(obj[name])) if(typeof obj[name][k]==='function')wrap(obj[name],k,name);
    wrap(B,'tower','B');
    if(S2){wrap(Q,'house','old');wrap(H,'house','suburb');wrap(H,'shopfront','suburb')}
  }
};
const probes={
 'outerworld.js':[
   ['rockCut=false; caveLot=cave?', 'a.begin(n,o/9); rockCut=false; caveLot=cave?'],
   ['{ shutN++; continue; } const deck','{ a.pick("rejected"); shutN++; continue; } const deck'],
   ['if(rockCut)shutN++;','if(rockCut){a.pick("rejected");shutN++;}'],
   ['if (use === 3) { if (rnd() < .5) f(\'box\', 0, y, 0, w * .5','if (use === 3) { a.pick("yard"); if (rnd() < .5) f(\'box\', 0, y, 0, w * .5'],
   ['steppedCourt(f,y,w,d,Math.min(k,','a.pick("steppedCourt");steppedCourt(f,y,w,d,Math.min(k,'],
   ['{ shutN++; continue; } count[g]', '{ a.pick("rejected"); shutN++; continue; } count[g]'],
   ['if (use === 3 && g < 70) {','if (use === 3 && g < 70) { a.pick("yard");'],
   ['for (const [n] of SETS) { const M = MAP[n].lots','a.watch(S,B,S2,H,Q);for (const [n] of SETS) { const M = MAP[n].lots']
 ],
 'chunk/homes.js':[
   ["if (kind === 'hip')", "a.subtype(kind);if (kind === 'hip')"],
   ["lastFront = k;", "lastFront = k;a.subtype(k);"]
 ],
 'chunk/styles2.js':[
   ['if (u === 10) { S.hip','if (u === 10) { a.pick("hip");S.hip']
 ],
 'canalcity.js':[
   ['const n9 = MAP.lots.length','a.watch(S,B);const n9 = MAP.lots.length'],
   ['const sourceBlock=D.blocks','a.begin("canal",i);const sourceBlock=D.blocks'],
   ['out.forms.set(i,form);','a.pick("massing."+form.kind);out.forms.set(i,form);'],
   ['if(reason) { rejected[reason]','if(reason) { a.pick("rejected");rejected[reason]'],
   ['S.drowned(f, Y, w, d, 1); else {','S.drowned(f, Y, w, d, 1); else {a.pick("yard");'],
   ['steppedCourt(f,Y,w,d,fl,seed,','a.pick("steppedCourt");steppedCourt(f,Y,w,d,fl,seed,'],
   ['buildFrontage(kind,f,Y,','a.pick("frontage."+kind);buildFrontage(kind,f,Y,']
 ]
};
const base=new URL('../capital/src/',import.meta.url).href;
const hook=registerHooks({load(url,ctx,next){
  const result=next(url,ctx), edits=url.startsWith(base)&&probes[url.slice(base.length)];
  if(!edits)return result;
  let src=String(result.source);
  for(const [needle,replacement] of edits){
    assert.equal(src.split(needle).length,2,'Update audit probe: '+needle);
    src=src.replace(needle,replacement.replaceAll('a.','globalThis.__capitalAudit.'));
  }
  return {...result,source:src};
}});
const {buildSquare}=await import('../capital/src/square.js');
const scene=buildSquare();
hook.deregister();
delete globalThis.__capitalAudit;
const districts=[...rows.values()].sort((a,b)=>a.area.localeCompare(b.area,undefined,{numeric:true}));
for(const row of districts){
 assert.equal(Object.values(row.suburbVariants).reduce((n,v)=>n+v,0),(row.families['suburb.house']??0)+(row.families['suburb.shopfront']??0),row.area);
 assert.equal(row.assigned+row.yards+row.rejected,row.planned,row.area);
 const entries=Object.entries(row.families).sort((a,b)=>b[1]-a[1]);
 row.types=entries.length;
 row.top=entries[0]?.[0]??'-';
 row.sharePct=entries.length?+(100*entries[0][1]/row.assigned).toFixed(1):null;
 row.families=Object.fromEntries(entries);
}
function summarize(items){
 const sum=k=>items.reduce((s,r)=>s+r[k],0);
 return {planned:sum('planned'),rejected:sum('rejected'),yards:sum('yards'),assigned:sum('assigned'),types:new Set(items.flatMap(r=>Object.keys(r.families))).size};
}
const areas={};
for(const name of new Set(districts.map(r=>r.area.split('/')[0]))){
 const sub=districts.filter(r=>r.area.startsWith(name+'/'));
 areas[name]=summarize(sub);
 assert.equal(areas[name].planned,(name==='canal'?canal:world[name]).lots.length/9,name);
}
assert.equal(areas.canal.rejected,globalThis.DEEPLOG.shut);
const total=summarize(districts);
assert.equal(total.rejected-areas.canal.rejected,globalThis.WORLDLOG.shut);
const report={scope:'Primary lot dispatch labels only. Excludes landmarks and non-lot fill. Yards are non-building branches. Types are not unique meshes. Area codes use canal group/part or world set/district.',total,areas,districts,instances:scene.copies,instanceDigest:createHash('sha256').update(Buffer.from(scene.data.buffer,scene.data.byteOffset,scene.data.byteLength)).digest('hex')};
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else{
 console.log(report.scope);console.table({...areas,total});
 console.table(districts.map(({families,uses,examples,suburbVariants,...row})=>row));
 console.log('Instances',report.instances,'SHA256',report.instanceDigest);
}
