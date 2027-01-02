// Unit test for the opt-in timing readout. Inputs here are deliberately
// synthetic, so no output from this script is a graphics benchmark.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {runInNewContext} from 'node:vm';
const ui=readFileSync(new URL('../ui.js',import.meta.url),'utf8');
const source=ui.slice(ui.indexOf('  function timingOverlay'),ui.indexOf('  // the page adds its own buttons'));
function test(hasTimestamps){
  let node,change;
  const document={hidden:false,body:{append:n=>node=n},addEventListener:(event,cb)=>{if(event==='visibilitychange')change=cb;}};
  const el=(tag,options,...children)=>({...options,tag,children,blur(){},setAttribute(){}});
  const engine={hasTimestamps};
  runInNewContext(source+'\ntimingOverlay(engine)',{el,document,location:{hash:'#teacourt'},here:'city',engine});
  const [head,out,button]=node.children;
  const old=engine.frameSample;
  for(let i=0;i<134;i++)old.submit(i*100,20,40,800,450);
  document.hidden=true;change();assert(!engine.frameSample);
  document.hidden=false;change();
  assert.notEqual(old,engine.frameSample);
  button.onclick();
  old.gpu(890);
  let t=0;
  for(let i=0;i<225;i++){
    const sample=engine.frameSample;
    const measuring=sample.submit(t+=i>=207?31:12,85000,700,i<80?1280:1920,i<80?720:1080);
    if(measuring&&i%3===0&&hasTimestamps)sample.gpu(8);
    if(i<45)assert(!measuring);
  }
  assert.equal(engine.frameSample,null);
  assert.equal(head.children[1].textContent,'Median / p95');
  assert.match(out.textContent,/teacourt.*1920 × 1080.*variable/);
  assert.match(out.textContent,/12\.00 \/ 31\.00 ms   \(180\)/);
  assert.match(out.textContent,/85,000 triangles.*700 draws/);
  if(hasTimestamps)assert.match(out.textContent,/8\.00 \/ 8\.00 ms   \(60\)/);
  else assert.match(out.textContent,/Timestamps unavailable/);
}
test(true);test(false);
console.log('Timing display checks passed with and without timestamps');
