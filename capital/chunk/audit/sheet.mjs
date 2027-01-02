// macOS: node chunk/audit/sheet.mjs BEFORE_DIR AFTER_DIR OUTPUT_DIR [view ...]
// Use --day-night to label matching daytime and night captures.
// Matching image stems identify cameras. Add --baseline only for two different
// views of an unchanged world, then pass leftStem=rightStem pairs explicitly.
// Reads optional scan.json, cost.json, live.json and checks.md in OUTPUT_DIR.
// live.json expects {view,p95Ms,triangles,calls,payloadMiB} at full 1080p.
import {mkdtempSync,mkdirSync,rmSync,readFileSync,writeFileSync,copyFileSync,
  readdirSync,existsSync,realpathSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,resolve,basename,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const proofs=fileURLToPath(new URL('../../tools/proofs.swift',import.meta.url));
const images=dir=>new Map(readdirSync(dir).filter(n=>/\.(webp|png|jpe?g)$/i.test(n)&&n!=='sheet.jpg')
  .map(n=>[basename(n,extname(n)),join(dir,n)]));
function pairs(before,after,views,base){
  const left=images(before),right=images(after);
  const ids=views.length?views:[...new Set([...left.keys(),...right.keys()])].sort();
  if(!ids.length||ids.length>6) throw Error('Select 1–6 pairs');
  return ids.map(id=>{
    const [a,b=a,...rest]=id.split('=');
    if(rest.length||!left.has(a)||!right.has(b))throw Error('Missing matching frame for '+id);
    if(!base&&(a!==b||realpathSync(left.get(a))===realpathSync(right.get(b))))throw Error('Need independent matching views: '+id);
    if(base&&(!views.length||realpathSync(left.get(a))===realpathSync(right.get(b))))throw Error('Select two distinct baseline images');
    if(base==='day-night'){
      if(a!==b)throw Error('Day and night views must use matching names');
      return [[left.get(a),'Day',a],[right.get(b),'Night',b]];
    }
    return [[left.get(a),base?'Reference':'Before',a],[right.get(b),base?'Geometry':'After',b]];
  });
}
function make(before,after,out,views,base=false){
  const rows=pairs(before,after,views,base);
  mkdirSync(out,{recursive:true});
  const json=file=>existsSync(join(out,file))?JSON.parse(readFileSync(join(out,file),'utf8')):null;
  const scan=json('scan.json'),cost=json('cost.json'),live=json('live.json');
  if(scan&&cost&&scan.biome!==cost.biome)throw Error('Mismatched biome in metrics');
  if(live&&(!live.view||![live.p95Ms,live.triangles,live.calls,live.payloadMiB].every(v=>Number.isFinite(v)&&v>0)))throw Error('Missing timing data');
  const temp=mkdtempSync(join(tmpdir(),'biome-sheet-'));
  try{
    const list=[];
    for(const [i,pair] of rows.entries())for(const [file,side,key] of pair){
      const dir=join(temp,side,String(i));mkdirSync(dir,{recursive:true});
      const f=join(dir,String(i+1)+'  '+key+extname(file));
      copyFileSync(file,f);list.push(f);
    }
    writeFileSync(join(temp,'files'),list.join('\n'));
    execFileSync('swift',['-module-cache-path',join(tmpdir(),'biome-proof-modules'),proofs,join(temp,'files'),temp,'2',String(rows.length),'720','425'],{stdio:'pipe',env:{...process.env,BLIND:'0'}});
    const sheet=join(temp,'proof-1.jpg');
    assert.equal(readFileSync(sheet).readUInt16BE(0),0xffd8);
    const text=['# '+(scan?.biome||basename(out))+' · '+(base?'Baseline':'Before and after'),'',
      base==='day-night'?'Both columns use the same camera. Day at left and night at right.':base?'Both columns show the existing world. The right column uses unlit geometry. Different cameras are identified below.':'Pairs use matching camera names. Confirm seed, pose, weather and lens before scoring.','',
      ...rows.map(([a,b],i)=>(i+1)+'. '+a[1]+' '+a[2]+' · '+b[1]+' '+b[2]),''];
    if(scan){
      text.push('Seed '+scan.seed+' · '+scan.sites+' sites · '+scan.views+' cameras · '+scan.instances+' instances. See [scan.json](scan.json) for examples, measurement coverage and positions.','',
        '## Inspection candidates','');
      for(const k of ['overlap','repeat','streets'])text.push('- **'+k+'** — '+Object.entries(scan[k].counts).map(([n,v])=>n+' '+v).join(' · '));
      text.push('','Flags require inspection. Repeat counts are participating instances. Categories may overlap.','');
    }
    if(cost)text.push('## Static main pass at 1920 × 1080','',
      'Across '+cost.views+' presets, '+cost.maxTriangles.view+' peaked at '+cost.maxTriangles.triangles.toLocaleString('en-US')+' triangles and '+cost.maxTriangles.calls+' draws. The highest call count was '+cost.maxCalls.calls+' at '+cost.maxCalls.view+'. Five GPU buffer payloads total '+(cost.bufferBytes/1048576).toFixed(1)+' MiB. [Breakdown](cost.json).',
      '','Excludes moving objects, crowds, shadows and post-processing. Buffer payload excludes textures, render targets and driver allocations.','');
    text.push('## Visible frame time','',live?live.view+' · p95 '+live.p95Ms+' ms · '+live.triangles+' triangles · '+live.calls+' draws · '+live.payloadMiB+' MiB payload.':'Pending. No visible 1080p sample supplied.','');
    if(existsSync(join(out,'checks.md')))text.push(readFileSync(join(out,'checks.md'),'utf8').trim(),'');
    copyFileSync(sheet,join(out,'sheet.jpg'));
    writeFileSync(join(out,'metrics.md'),text.join('\n'));
  }finally{rmSync(temp,{recursive:true,force:true})}
}
if(process.argv.includes('--self-test')){
  const dir=mkdtempSync(join(tmpdir(),'biome-sheet-test-'));
  try{
    const left=join(dir,'before'),right=join(dir,'after');
    mkdirSync(left);mkdirSync(right);
    const src=fileURLToPath(new URL('./streets/city.jpg',import.meta.url));
    copyFileSync(src,join(left,'poster.jpg'));
    assert.throws(()=>make(left,right,dir,[]),/Missing matching/);
    assert.throws(()=>make(left,left,dir,[]),/independent/);
    copyFileSync(src,join(right,'poster.jpg'));
    writeFileSync(join(dir,'live.json'),'{"p95Ms":0}');
    assert.throws(()=>make(left,right,dir,[]),/Missing timing/);
    rmSync(join(dir,'live.json'));
    make(left,right,dir,[]);
    assert.match(readFileSync(join(dir,'metrics.md'),'utf8'),/Before poster · After poster/);
    console.log('PASS sheet: missing frame, same file and invalid timing rejected, matched control produced JPEG and Markdown');
  }finally{rmSync(dir,{recursive:true,force:true})}
}else{
  const [a,b,out,...views]=process.argv.slice(2).filter(v=>v!=='--baseline'&&v!=='--day-night');
  if(!out)throw Error('Expected before, after, output and optional view stems');
  make(resolve(a),resolve(b),resolve(out),views,process.argv.includes('--day-night')?'day-night':process.argv.includes('--baseline'));
}
