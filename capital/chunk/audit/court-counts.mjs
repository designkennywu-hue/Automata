// B36. Keep main-camera numbers separate from all supporting passes.
import {src,save,json} from './idle-city-base.mjs';
import assert from 'node:assert/strict';
import {existsSync,writeFileSync} from 'node:fs';
const dir=src+'/chunk/shots/',counter=file=>json(file+'.passes.json').last;
const keys=['eye','nearShadow','farShadow','bounce'];
const fmt=p=>p.join(' / ');
const result={};
for(const name of ['wall','city']){
 const out=dir+name+'/B36/',gate=name==='wall';
 const old=dir+name+(gate?'/B35/gate/':'/B31/new/');
 const intro=['# B36 · Live geometry at 1920 × 1080','',
 'Values show triangles / calls in each pass. Zeroes indicate an idle pass on that frame. The main change uses the same '+(gate?'B35 gate':'B31 street')+' eye and time of day.','',
 '| View | Main | Main change | Near | Wide | Bounce |','|---|---:|---:|---:|---:|---:|'];
 const stage=json('/tmp/astra-b36/'+(gate?'portal':'kiln')+'/built.json');
 const totals=result[name]={};
 for(const term of stage.send||stage.terms){
  const key=term.split(',')[0],shot=counter(out+(gate?'gate/':'shop/')+key);
  const delta=existsSync(old+key+'.passes.json')?shot.eye.map((x,i)=>x-counter(old+key).eye[i]):null;
  totals[key]={...shot,delta};
  intro.push('| '+key+' | '+[fmt(shot.eye),delta?fmt(delta):'—',...keys.slice(1).map(k=>fmt(shot[k]))].join(' | ')+' |');
 }
 if(!gate){
  for(const mood of ['day','night']){
   const route=json(out+'flight-'+mood+'/approach-'+mood+'.json');
   assert.equal(route.page,stage.hash);assert.equal(route.frames.length,401);
   const samples=route.frames;
   samples.forEach(({s,draws,triangles,passes},i)=>{
    assert.equal(i,s*4);assert.deepEqual(passes.totals,[triangles,draws]);
    assert.deepEqual([0,1].map(j=>keys.reduce((a,k)=>a+passes[k][j],0)),passes.totals);
   });
   const peak=k=>[0,1].map(j=>{
    const a=samples.reduce((x,y)=>x.passes[k][j]>y.passes[k][j]?x:y);
    return a.passes[k][j]+' at '+a.s+' m';
   });
   intro.push('','## [Flight · '+mood+'](route-'+mood+'.jpg)','', 'Independent peaks over 401 moving samples.','');
   for(const k of keys)intro.push('- '+k+' · '+peak(k).join(' / '));
   console.log(mood,peak('eye'));
  }
 }
 writeFileSync(out+'counts.md',intro.join('\n')+'\n');
 console.log(name,Object.entries(totals).filter(([k])=>/^(east|mouth|obliqueFull|west|kiln|paper40|c09)-day/.test(k)).map(([k,r])=>[k,...r.eye,r.delta]));
}
