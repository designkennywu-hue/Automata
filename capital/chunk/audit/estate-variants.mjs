// Check each seed of the low-rise estate generator at one synthetic envelope.
// This exercises 4–12 levels on compact, broad and intermediate parcels.
// Bounds connectivity is a screen for detached parts, not structural analysis.
import {strict as assert} from 'node:assert';
import {estate} from '../../src/chunk/cloud-estate.js';
import {MAT} from '../../src/square.js';

const count=Number(process.argv[2]??65536),tolerance=1e-6;
assert(Number.isInteger(count)&&count>0&&count<=65536);
const bands=[0,180,440,900,Infinity];
function connected(parts,range){
  const todo=parts.filter(p=>!p.range||p.range>=range);
  const queue=[todo.pop()];
  for(const a of queue){
    for(let i=todo.length-1;i>=0;i--){
      const b=todo[i];
      if(a.x1+tolerance<b.x0||b.x1+tolerance<a.x0||
         a.y1+tolerance<b.y0||b.y1+tolerance<a.y0||
         a.z1+tolerance<b.z0||b.z1+tolerance<a.z0)continue;
      queue.push(b);
      todo[i]=todo.at(-1);todo.pop();
    }
    if(!todo.length)break;
  }
  return !todo.length;
}
let peak=0;
for(let i=0;i<count;i++){
  const width=i%17===0?23:i%19===0?54:23+(i*19%311)*.1;
  const depth=i%11===0?13:i%13===0?24:13+(i*23%111)*.1;
  const parts=[];
  const emit=(x,y,z,w,h,d,mat,rgb,range=0,yaw=0,mesh='box')=>{
    assert(Number.isFinite(x+y+z+w+h+d+yaw+rgb[0]+rgb[1]+rgb[2]));
    assert(Object.hasOwn(MAT,mat)&&bands.includes(range)&&['box','octa'].includes(mesh));
    assert(w>0&&h>0&&d>0&&y>=0&&Math.abs(x)+w/2<width/2&&Math.abs(z)+d/2<depth/2,'Envelope '+i);
    parts.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,range});
  };
  const {entry:[x,y,z],height}=estate(emit,width,depth,4+i%9,i);
  assert(Math.abs(height-Math.max(...parts.map(s=>s.y1)))<1e-5,'Roof '+i);
  assert(y<=.15);
  peak=Math.max(peak,parts.filter(p=>!p.range).length);
  assert(peak<=10,'Distant silhouette '+i);
  for(const range of bands)assert(connected(parts,range),'Detached part at seed '+i+' range '+range);
  for(const p of parts)assert(!(p.x1>x-.91&&p.x0<x+.91&&p.y1>y+.01&&p.y0<y+2.15&&p.z1>z+.045),'Door '+i);
}
console.log(count,'synthetic plots with a clear approach, peak',peak,'unrestricted parts');
