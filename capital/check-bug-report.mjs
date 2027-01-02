import assert from 'node:assert/strict';
import {installReports,reportData} from './src/bug-report.js';

const lens={eye:[526,-275,5274],fwd:[0,-.5,-Math.sqrt(.75)],fov:Math.PI/3};
const r=reportData(lens,{});
assert.equal(r.layer,'canal');
assert(Math.abs(r.camera.pitch-30)<1e-6 && Math.abs(r.camera.fov-60)<1e-6);
assert.notEqual(r.id,reportData(lens,{}).id);

// Exercise the same dialog handlers with a simulated picker and writable folder.
const elements={},el=name=>elements[name]??={
  setAttribute(){},focus(){},append(){},showModal(){this.open=true},close(){this.open=false},
  querySelector:el,removeAttribute(k){delete this[k]}
};
let handler, paused=false, fail=true, picks=0, frames=0;
const files=new Map();
const folder={
  name:'Environmental Bug Fix',
  requestPermission:async()=>'granted',
  async getFileHandle(name){
    return {createWritable:async()=>({
      async write(content){
        if(fail && name.endsWith('.json'))throw Error('read-only');
        files.set(name,content);
      },
      async close(){},async abort(){}
    })};
  }
};
globalThis.document={body:el('body'),createElement:el,querySelector:el};
globalThis.window={addEventListener:(_,fn)=>handler=fn,showDirectoryPicker:async()=>{
  if(++picks===1)throw new DOMException('Canceled','AbortError');
  return folder;
}};
const blob=new Blob(['sample'],{type:'image/png'});
installReports({
  canvas:{width:800,height:600,toBlob(cb){frames++;cb(blob)}},
  freeze(){paused=true;return {lens,settings:{mode:'Camera',mood:'day'}}},
  resume(){paused=false}
});
const key=(target,code='KeyB')=>handler({target,code,preventDefault(){},stopImmediatePropagation(){}});
key({matches:()=>true});
assert(!paused);
key({});
assert(paused && el('dialog').open);
key({});
assert.equal(frames,1);
const send=async()=>{
  el('input').oninput();
  el('form').onsubmit({preventDefault(){}});
  await new Promise(resolve=>setImmediate(resolve));
};
await send();assert.equal(picks,0);
el('input').value=' Sidewalk clips near ramp ';
await send();assert(paused && files.size===0);
await send();assert(paused && files.size===1);
fail=false;
await send();assert(!paused && files.size===2);
const record=JSON.parse([...files.values()][1]);
assert.equal(record.description,'Sidewalk clips near ramp');
assert.equal(record.status,'Needs review');
assert.equal(record.camera.x,526);
assert.equal(files.get(record.screenshot),blob);
key({});el('dialog').oncancel({preventDefault(){}});
assert(!paused && files.size===2);
console.log('Capture, camera metadata, focus guard, cancel, retry and paired report saves passed');
