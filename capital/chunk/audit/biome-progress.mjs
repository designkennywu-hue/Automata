// Reads the human decisions. Does not set a step, edit a review, build
// a map or count a preview as a pass. Invoke --trace to see each minimum.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const home=new URL('../../',import.meta.url);
const read=file=>readFileSync(new URL(file,home),'utf8');
const report=read('BIOME-REPORT.md'),board=read('../Plan/collab/TASKS.md');
const cells=line=>line.slice(1,-1).split('|').map(x=>x.trim());
const label=cell=>cell.replace(/^\[([^\]]+)\]\(.+\)$/,'$1');
const perfHeader=['Biome','Development step','Worst view','GPU ms','CPU ms','P95 ms','Triangles','Draws','Memory','Status'];
const states=new Set(['WIP','WATCH','OPTIMIZE','UNVERIFIED','PASS']);
// These frozen counter captures include several passes and a transition.
// Only compare the main camera after settling. Retain separate worst poses.
function checkCapture(path,row,id){
 const data=JSON.parse(read(path));
 assert.equal(data.job.biome,id);
 assert.equal(data.job.mode,'counts');
 assert.equal(data.visibility,'visible');
 assert(!data.error&&!data.missing&&data.errors.length===0);
 assert.deepEqual(data.rows.map(r=>r.pose.name),data.job.views);
 for(const r of data.rows){
   assert.deepEqual(r.inner,[1920,1080]);
   assert.equal(r.passes.schema,'[triangles,calls]');
   assert(r.passes.samples>0&&r.passes.last.eye.every(x=>Number.isSafeInteger(x)&&x>0));
 }
 const worst=[0,1].map(i=>data.rows.reduce((a,b)=>a.passes.last.eye[i]>=b.passes.last.eye[i]?a:b));
 assert.equal(label(row[2]),[...new Set(worst.map(r=>r.pose.name))].join(' / '),id+' camera mismatch');
 assert.deepEqual(row.slice(6,8),worst.map((r,i)=>r.passes.last.eye[i].toLocaleString('en-US')),id+' primary camera counts');
}
function checkPerformance(row,progress,name){
 assert.equal(row.length,perfHeader.length,name+' performance columns');
 assert.equal(label(row[0]),name,'Performance rows must follow the eight-step table');
 const status=row[9],steps=progress.slice(1,9);
 assert(states.has(status),name+' performance status');
 assert(row.every(Boolean),name+' use a dash for missing data');
 const active=steps.flatMap((s,i)=>s==='in progress'?[i+1]:[]);
 const next=steps.indexOf('open')+1;
 const held=steps.indexOf('on hold')+1;
 const expected=held?held+' on hold':active.length?active.join(', '):next?next+' pending':'8';
 assert.equal(row[1],expected,name+' development step');
 const capture=row[2].match(/\]\((speed\/results\/counts-before\/[^/]+-1080\.json)\)$/);
 if(capture)checkCapture(capture[1],row,progress[0].match(/shots\/([^/]+)\//)?.[1]);
 const final=steps[7]==='passed by Claude';
 assert.equal(status==='PASS',final,name+' performance and Step 8 must agree');
 if(final){
   assert(steps.every(s=>s==='passed by Claude')&&Number(progress[9][0])>=4,name+' incomplete visual acceptance');
   assert(!row.includes('—')&&!capture,name+' missing final evidence');
   // 1080p visible play. Geometry and memory thresholds are diagnostic.
   for(const [i,limit] of [[3,12],[4,4],[5,16.7]]){
     assert(Number(row[i])>0&&Number(row[i])<=limit,name+' '+perfHeader[i]+' outside visible-play target');
   }
 }
}
const sections=read('BIOME-AUDIT.md').split(/^## \d+ · /m).slice(1);
const names=sections.map(s=>s.split(' —')[0].trim());
const criteria=['layout','space','variety','detail','light','readability','exploration'];
const approved=JSON.parse(read('chunk/audit/views/progress.json'));
const records=new Map(board.split('\n').filter(l=>/^\| (T|K)-/.test(l)).map(l=>{
 const [id,,,status]=cells(l);return [id,status];
}));
function samples(section){
 const result=[];
 for(const row of section.split('\n').filter(l=>l.startsWith('| ['))){
   const [label,...grades]=cells(row);assert.equal(grades.length,criteria.length);
   const view=label.match(/^\[([^\]]+)\]/)[1];
   for(const [index,t] of grades.entries()){
     if(t==='—')continue;
     assert.match(t,/^[1-5]$/);
     result.push({view,criterion:criteria[index],score:Number(t)});
   }
 }
 assert(result.length,'No B1 scores for '+section.split(' —')[0]);
 return result;
}
function verify(body,ledger,source,trace=false){
 const lines=body.trim().split('\n').filter(l=>l.trim());
 assert.equal(names.length,11);
 assert(lines[0].startsWith('# ')&&lines[1].startsWith('| Biome |'),'Table directly below title');
 const columns=cells(lines[1]);
 assert.equal(columns.length,10);
 columns.slice(1,9).forEach((s,i)=>assert(s.startsWith((i+1)+' '),s));
 assert.match(columns[9],/^Lowest/);
 const performanceStart=3+names.length;
 assert.deepEqual(cells(lines[performanceStart]),perfHeader,'Performance table must follow the step table');
 assert.match(lines[performanceStart+1],/^(\|:?-{3,}:?){10}\|$/,'Performance separator');
 assert.equal(lines.filter(x=>x.startsWith('|')).length,2*(names.length+2),'Two tables of eleven biomes');
 const count={'open':0,'in progress':0,'on hold':0,'passed by Claude':0};
 const seen=new Set();
 for(const [i,name] of names.entries()){
   const row=cells(lines[3+i]);assert.equal(row.length,10,name);
   assert.equal(label(row[0]),name);
   checkPerformance(cells(lines[performanceStart+2+i]),row,name);
   for(const [k,status] of row.slice(1,9).entries()){
     assert(Object.hasOwn(count,status),name+' · '+status);count[status]++;
     const id=name+'/'+(k+1),receipt=ledger.steps[id];
     const area=ledger.areas?.[id];
     if(area){
       assert(area.scope&&area.tasks.length,id+' missing local receipt');
       if(!receipt)assert.equal(status,'in progress',id+' has only local approval');
       else assert(receipt.wholeBiome&&receipt.tasks.some(k=>!area.tasks.includes(k)),id+' needs a whole-biome review');
       for(const task of area.tasks)assert.match(source.get(task)??'',/^done\b/,task+' area approval');
     }
     const reopened=ledger.reopened?.[id];
     if(reopened){
       assert(!receipt&&reopened.prior.scope&&reopened.prior.tasks.length,id+' missing prior approval');
       for(const task of reopened.prior.tasks)assert.match(source.get(task)??'',/^done\b/);
       const state=source.get(reopened.task)??'';
       assert.match(state,/^(open|in progress|ready for review)\b/);
       assert.equal(status,state.startsWith('open')?'open':'in progress',id+' reopened task');
     }
     assert.equal(status==='passed by Claude',!!receipt,id+' approval mismatch');
     if(!receipt)continue;
     assert(receipt.scope&&receipt.tasks.length,id+' empty approval');
     for(const task of receipt.tasks)assert.match(source.get(task)??'',/^done\b/,task+' not signed off');
     seen.add(id);
   }
   const raw=samples(sections[i]);
   // An explicitly reassessed camera supersedes only its own old marks.
   // Other poses, including different night shots, retain their scores.
   const map=new Map(raw.map(t=>[t.view+'/'+t.criterion,t]));
   for(const v of ledger.updates.filter(q=>q.biome===name)){
     assert.match(source.get(v.task)??'',/^done\b/,v.task);
     assert(v.view&&v.batch&&v.scores.length===7);
     v.scores.forEach((score,j)=>{
       if(score===null)return;
       assert(Number.isInteger(score)&&score>=1&&score<=5);
       const criterion=criteria[j];map.set(v.view+'/'+criterion,{view:v.view,criterion,score});
     });
   }
   const all=[...map.values()],minimum=Math.min(...all.map(t=>t.score));
   assert.equal(row[9],minimum+'/5',name+' minimum differs from recorded views');
   if(trace)console.log(name,row[9],all.filter(t=>t.score===minimum).map(t=>t.view+' • '+t.criterion).join(', '));
 }
 assert.deepEqual([...seen].sort(),Object.keys(ledger.steps).sort());
 for(const u of ledger.updates)assert(names.includes(u.biome));
 for(const [,path] of body.matchAll(/\]\(([^)]+)\)/g)){
   if(!/^https?:/.test(path))assert(existsSync(new URL(path,home)),'Missing '+path);
 }
 return count;
}
const counts=verify(report,approved,records,process.argv.includes('--trace'));
if(process.argv.includes('--self-test')){
 const mutate=(row,col,value)=>{
   const text=report.split('\n'),id=text.findIndex(s=>s.startsWith('| Biome |'))+2+row;
   const parts=text[id].split('|');parts[col+1]=' '+value+' ';text[id]=parts.join('|');return text.join('\n');
 };
 for(const k of [0,1,2,3,4,5,6,7,8,9,10]){
   assert.throws(()=>verify(mutate(k,9,'—'),approved,records));
   assert.throws(()=>verify(mutate(k,8,'unknown'),approved,records));
 }
 for(const entry of Object.values(approved.reopened??{})){
   assert.throws(()=>verify(report,approved,new Map(records).set(entry.task,'done')));
 }
 for(const [id,area] of Object.entries(approved.areas??{})){
   const [name,step]=id.split('/');
   if(!approved.steps[id]){
     const claimed=mutate(names.indexOf(name),Number(step),'passed by Claude');
     assert.throws(()=>verify(claimed,approved,records));
     const fake=structuredClone(approved);
     fake.steps[id]=area;
     assert.throws(()=>verify(claimed,fake,records));
   }
   assert.throws(()=>verify(report,approved,new Map(records).set(area.tasks[0],'open')));
 }
 // The first two theme approvals leave terrain open. Exercise every
 // full approval that exists, including when that set is empty.
 for(const [id,receipt] of Object.entries(approved.steps)){
   const copy=structuredClone(approved);
   delete copy.steps[id];
   assert.throws(()=>verify(report,copy,records));
   for(const task of receipt.tasks)
     assert.throws(()=>verify(report,approved,new Map(records).set(task,'ready for review')));
 }
 const absent=structuredClone(approved);
 absent.steps['Unlisted/1']={scope:'Unknown biome',tasks:['T-009']};
 assert.throws(()=>verify(report,absent,records));
 const first=cells(report.split('\n').find(l=>l.startsWith('| Biome | Development step')));
 assert.deepEqual(first,perfHeader);
 const complete=['City',...Array(8).fill('passed by Claude'),'4/5'];
 const pass=['City','8','test street','12','4','16.7','3,100,000','1,501','1.4 GB','PASS'];
 checkPerformance(pass,complete,'City');
 for(const [i,v] of [[0,'Town'],[1,'6'],[3,'12.1'],[4,'4.1'],[5,'16.8'],[5,'—'],[8,'—'],[9,'UNKNOWN'],[9,'WIP']])
   assert.throws(()=>checkPerformance(pass.with(i,v),complete,'City'));
 assert.throws(()=>checkPerformance(pass,complete.with(9,'3/5'),'City'));
 assert.throws(()=>checkPerformance(pass,complete.with(8,'in progress'),'City'));
 assert.throws(()=>verify(report.split('| Biome | Development step')[0],approved,records));
 console.log('Rejected broken visual and performance records, including a visible P95 of 16.8 ms');
}
console.log('11 biomes × 8 steps, performance rows, recorded minima, review tasks and links checked',counts);
