// Run from capital after B16's live measurements and the night-check masks.
// No output created until all inputs have been read and validated.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const json=p=>JSON.parse(readFileSync(p)),dest='chunk/shots/city/B17-street';
const temp='/tmp/astra-b17/photometry.json';
mkdirSync('/tmp/astra-b17',{recursive:true});
if(!process.argv.includes('--report-only'))execFileSync('swift',['chunk/audit/night-compare.swift',temp],{stdio:'inherit'});
const pixels=json(temp),file=dir=>name=>{
 const p=json('chunk/shots/city/'+dir+'/'+name+'.timing.json');
 assert(p.frames===120&&!p.error&&!p.errors&&p.view===name&&p.biome==='city');
 assert.deepEqual(p.resolution,[1920,1080]);return p;
};
const get=['timeContext15-before','timeContext15-after','timeNight16-after'].map(file);
const pct=(n,d)=>(100*n/d).toFixed(2)+'%',f=x=>x.toFixed(1);
const lines=['# T-042 · Calls and window brightness','',
 '[Window pairs](sheet.jpg) · [Shop pairs](../B17-trade/sheet.jpg) · [Measurements](glazing.json). All columns use the same City 8 bookmark at 1920 × 1080. The live call limit is B14 + 60. Calls use each headless sample’s 120-frame median.','','| Camera | B14 calls | B15 calls | B16 calls | B16 minus B14 | B15 → B16 mean absolute change | Pixels moving ≥24 |','|---|---:|---:|---:|---:|---:|---:|'];
const rows=[],stats={};
for(const [name,q] of Object.entries(pixels)){
 const [a,b,c]=get.map(fn=>fn(name)),change=c.medianCalls-a.medianCalls;
 assert.equal(q.image.count,1920*1080);
 const z=q.image;
 lines.push('| '+[name,a.medianCalls,b.medianCalls,c.medianCalls,change,f(z.absChange/z.count),pct(z.significant,z.count)].join(' | ')+' |');
 if(q.glazing){
  const p=q.glazing;
  rows.push('| '+[name,p.count,f(p.old/p.count),f(p.new/p.count),pct(p.brighter,p.count),pct(p.white,p.count)].join(' | ')+' |');
 }
 stats[name]={a,b,c,change,pixels:q};
}
const deltas=Object.values(stats).map(q=>q.change);
assert.equal(deltas.length,12);assert.equal(rows.length,5);
lines.push('','B16 minus B14 ranges from '+Math.min(...deltas)+' to '+Math.max(...deltas)+' calls. '+deltas.filter(q=>q>60).length+' views exceed the limit. The measured timings are too variable to settle the foreground speed requirement.','','## On the glass','','| Camera | Samples | B15 mean | B16 mean | Rose ≥24 | B16 at ≥248 |','|---|---:|---:|---:|---:|---:|',...rows,'',
 'The measurement uses a weighted sRGB brightness code between 0 and 255. The first table reports the whole image. The second uses pixels on selected windows, including curtains, from a 1280 × 720 first-hit mask mapped by pixel centres to the live images. Changes to sky, shadows, camera jitter and JPEG compression can affect the numbers. These are visual diagnostics, with no inferred lux, exposure or art score.');
writeFileSync(dest+'/glazing.json',JSON.stringify(stats,null,2)+'\n');
writeFileSync(dest+'/glazing.md',lines.join('\n')+'\n');
console.log(lines.slice(-7).join('\n'),Math.min(...deltas),Math.max(...deltas));
