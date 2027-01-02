// Validation only. Extract the actual original samples, require the
// unchanged scanner's proof hashes, then raycast BOTH line sets through
// BOTH scenes. The outgoing ray of a random walk changes after a new hit.
import {writeFileSync,openSync,closeSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {audit,src,out,before,after,keys,read,scene,write,json,available,flag} from './passage-city-stage.mjs';
import {truth} from './truth.mjs';
const digest=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');
const proof=p=>JSON.parse(read(p).split('\n').find(t=>t.startsWith('proof ')).slice(6));
const scans=[before,after],trace=out+'/trace.mjs';
if(flag('trace')){
 const modified=read(audit+'/solid.mjs').replaceAll("'./","'"+pathToFileURL(audit+'/').href)
 .replace('let steps=0,ran=0','const stillPoints=[];let steps=0,ran=0')
 .replace('if(idle===240){','if(idle===240){stillPoints.push({kind,i,initial,k,at:c.p.slice()});')
 .replace('return ok;',"console.log('trace '+JSON.stringify({lines,starts,stillPoints}));return ok;");
 writeFileSync(trace,modified);
 for(const dir of scans){
   available();
   const log=dir+'/trace.log',fd=openSync(log,'w');
   const env={...process.env,ROOT:dir+'/capital',TMPDIR:out,SOLID_VIEWS:keys.join(','),SOLID_RADIUS:'46'};
   if(dir===after)env.SOLID_REPLAY_POST=String(proof(before+'/scan-local.log').post);
   try{execFileSync(process.execPath,[trace,'city','3000','10','8'],{cwd:src,env,stdio:['ignore',fd,fd]});}
   finally{closeSync(fd);}
   const original=proof(dir+'/scan-local.log'),current=proof(log);
   const data=JSON.parse(read(log).split('\n').find(t=>t.startsWith('trace ')).slice(6));
   assert.deepEqual(original,current);
   assert.equal(digest(data.lines),original.hash);assert.equal(digest(data.starts),original.startsHash);
   write(dir+'/trace.json',data);
 }
}
if(flag('before')||flag('after')){
 const dir=flag('before')?before:after,L=await scene(dir),{B,solid}=L,V=truth(L),V2=truth(L,[6,8,10],true);
 const gap=p=>Math.min(Math.abs(p[1]-B.land(p[0],p[2])),...solid.close(B,p[0],p[2])
    .filter(b=>!b.cliff&&p[1]>b.y0-1&&p[1]<b.y1+1).map(b=>Math.abs(solid.nearest(b,p)[0])));
 const results=[];
 for(const source of scans){
   const {lines}=json(source+'/trace.json'),holes=[],ghosts=[];
   let changed=0;
   for(const [i,line] of lines.entries()){
    const o=line.slice(1,4),d=line.slice(4,7);
    const a=V.ray(o,d,40),b=solid.ray(B,o,d,40),ta=a?a.t:40,tb=b?b.t:40;
    if(ta!==line[7]||tb!==line[8])changed++;
    if(tb>ta+.35&&gap(a.p)>.3)holes.push({i,p:a.p});
    else if(tb<ta-.35&&V2.near(b.p)[0]>.3&&!(!b.b&&V.ray(b.p,[0,1,0],2.2))&&!((V2.ray(o,d,tb+.4)?.t??99)<tb+.35))
      ghosts.push({i,p:b.p,ta,tb});
   }
   results.push({source,changed,holes,ghosts});
   if(source===dir)assert.equal(changed,0);
 }
 write(dir+'/replay.json',results);console.log('test',dir,JSON.stringify(results));
}
if(flag('dash')){
 const dir=flag('control')?before:after,L=await scene(dir),{B,solid,dash}=L;
 const t=json(dir+'/trace.json'),[,,seed,...start]=t.starts.find(([kind,i])=>kind==='dash'&&i===2);
 let s=seed;
 const rnd=(a=1,b)=>{s=(s*16807)%2147483647;return b===undefined?a*s/2147483647:a+s/2147483647*(b-a)};
 let c=dash.createDash(start,[0,0,0],rnd(6.28)),u={f:1,r:0,look:rnd(6.28),sport:false};
 const drive=(c,u)=>{
  const was=c.p;dash.dash(c,u,B,[],1/120);
  if(!c.climb){const g=solid.block(B,was,c.p,c.v);if(g){c.p=g.p;c.v=g.v;}}
 };
 let prev=c.p,idle=0;const still=[],trajectory=[],states={};
 for(let k=0;k<960;k++){
  if(k%120===0){u.r=rnd()<.5?0:rnd(-1,1);u.f=rnd()<.8?1:-1;u.look=rnd(6.28);u.sport=rnd()<.5;}
  if(k%120===0)states[k]=structuredClone({c,u});
  drive(c,u);
  const length=Math.hypot(...c.p.map((v,j)=>v-prev[j]));
  idle=length<.001?idle+1:0;
  if(idle===240)still.push({k,p:[...c.p]});prev=c.p;
  trajectory.push(c.p.slice());
 }
 const records=t.stillPoints.filter(v=>v.kind==='dash'&&v.i===2);
 assert.equal(still.length,records.length);
 for(const [i,r] of records.entries())assert.equal(still[i].k,r.k);
 write(dir+'/dash.json',{still,trajectory,states});
 console.log(dir,still,trajectory.filter((_,j)=>j%120===119));
 if(dir===before){
   const test=json(after+'/dash.json'),other=test.states[480].c;
   let peak=0;
   for(let k=480;k<960;k++){
     drive(other,test.states[k-k%120].u);
     peak=Math.max(peak,Math.hypot(...other.p.map((v,j)=>v-test.trajectory[k][j])));
   }
   const first=test.trajectory.findIndex((p,k)=>Math.hypot(...p.map((v,j)=>v-trajectory[k][j]))>.001);
   console.log('First deviation',first,test.trajectory[first],'control replay from 4s max displacement',peak);
   write(out+'/dash-check.json',{first,at:test.trajectory[first],controlPeak:peak});
 }
}
