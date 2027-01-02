// node capital/tools/check-brief.mjs [--local] — validate M0, optionally require untracked originals
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../../',import.meta.url),file=p=>new URL(p,root);
const read=p=>readFileSync(file('capital/'+p),'utf8');
const problems=[],check=(ok,message)=>{if(!ok)problems.push(message)};
const refs=new Map(), paths=new Set(), local=process.argv.includes('--local');
for(const row of read('REF-INDEX.md').split('\n').filter(r=>/^\| R\d{3} /.test(r))){
  const [,id,name,district,lens,study,device]=row.split('|').map(v=>v.trim());
  const path=name.replaceAll('`','');
  check(!refs.has(id)&&!paths.has(path),id+' repeated');
  check(study&&device&&district&&/^(plan|diagram|insert|[\d.]+\/\d+)$/.test(lens),id+' incomplete');
  if(local)check(existsSync(file(path)),id+' missing '+path);
  paths.add(path);refs.set(id,district);
}
check(refs.size===211,'index count drift');
const get=k=>JSON.parse(read('biomes/'+k+'.json'));
const {sections,grammars,roadRules}=get('_rules'),targets=new Set();
let n=0;
for(const [id,name,count] of [['core','Core',4],['industrial','Industrial',3],['residential','Residential',3],['edges','Edges',3],['underworld','Underworld',5]]){
  const b=get(id);
  check(b.id===id&&b.subareas.length===count&&b.rules==='_rules.json',id+' scope');
  check(b.matchTargets.length===3,id+' match count');
  for(const t of b.matchTargets){check(refs.get(t)===name,t+' wrong district');targets.add(t)}
  for(const s of b.streetSections)check(sections[s],id+' unknown section '+s);
  check(b.proposedRace.targetKm>=1.5&&b.proposedRace.targetKm<=4,id+' race target');
  for(const a of b.subareas){
    n++;
    check(refs.has(a.study)&&a.grammar.every(g=>grammars[g]),a.name+' invalid source or grammar');
    for(const k of ['blockSpanM','plotFrontM','plotDepthM','bayM','setbackM','floors']){
      const [low,high]=a[k];check(low>=0&&high>=low&&high>0,a.name+' bad '+k);
    }
    check(['original','alteration','replacement'].every(k=>a.development[k])&&a.day!==a.night&&a.roofUses.length>=2,a.name+' missing variation');
  }
}
check(targets.size===15,'nonunique matches');
for(const [id,s] of Object.entries(sections)){
  check(s.lanes ? s.laneWidthM>=3&&s.laneWidthM<=3.7&&s.minClearanceM>=5&&Math.abs(s.laneWidthM*s.lanes-s.carriagewayM)<.01 : s.sharedM>0,id+' dimensions');
  check(s.above&&s.below&&s.day!==s.night&&s.signZoneAboveWalkM[0]>=2.7,id+' incomplete');
}
for(const [id,width] of Object.entries(roadRules.fastDeckWidthsM)){
  const extras=Object.entries(roadRules[id+'ExtraM']).reduce((sum,[name,v])=>sum+(name.endsWith('Each')?2:1)*v,0);
  check(Math.abs(sections[id].carriagewayM+extras-width)<.001,id+' reserved width mismatch');
}
console.log(refs.size+' images, '+targets.size+' matches, '+n+' subareas, '+Object.keys(sections).length+' sections, '+problems.length+' errors');
for(const msg of problems.slice(0,20))console.error(msg);
process.exitCode=problems.length?1:0;
