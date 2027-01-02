// T-090. Screen-space surface survey in the frozen B1 camera. Reconstruct
// world positions and normals from static geometry. No browser timings.
import './passage-dom.mjs';
import {json,hold,read,src,save,digest} from './idle-city-base.mjs';
import {readdirSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const active=readdirSync(src+'/../Plan/collab').filter(x=>/\.(ready|reviewing)$/.test(x));
if(active.length!==1||active[0]!=='B37.reviewing'||!read(src+'/BIOME-LOG.md').split('# B36')[0].includes('No timing in this batch'))hold();
const dir='/tmp/astra-b38/island';
const stage=json('/tmp/astra-b29/island/latest.json');
assert.equal(digest(stage.pages+'/city.html'),stage.pageHash);
process.env.ROOT=stage.root;
process.argv.splice(2,Infinity,'city',dir,'seed=8','size=960x540','range=190');
const {world:w,instance,depth,render,width,height}=await import('./geometry.mjs');
const {sin,cos,PI,tan,hypot,abs}=Math;
const mesh=[];
for(const d of w.draws)for(let j=d.first;j<d.first+d.count;j++)mesh[j]=d.mesh;
const names=stage.parts.sources.map(s=>s.name);
const lamps=names.map((name,j)=>({name,l:Array.from(w.lights.slice(w.lights.length-72+j*12,w.lights.length-60+j*12))}));
const [_,x,y,z,dist,yaw,pitch,fov]=stage.terms[0].split(',').map(Number);
render({x,y,z,dist,yaw,pitch,fov});
const a=yaw*PI/180,b=pitch*PI/180,t=2*tan(PI*fov/360)/height;
const eye=[x,y,z],f=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)],u=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)],r=[cos(a),0,-sin(a)];
const pos=k=>eye.map((v,j)=>v+(f[j]+t*((k%width+.5-width/2)*r[j]+(height/2-.5-Math.floor(k/width))*u[j]))/depth[k]);
const sub=(p,q)=>p.map((v,j)=>v-q[j]);
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const scan=[],totals={},sample={};
for(let j=1;j<height-1;j+=3)for(let i=1;i<width-1;i+=3){
 const k=i+j*width,id=instance[k];
 if(id<0||depth[k]<1/120||instance[k+1]!==id||instance[k+width]!==id)continue;
 const p=pos(k),a=sub(pos(k+1),p),b=sub(pos(k+width),p);
 if(hypot(...a)>.55||hypot(...b)>.55)continue;
 const norm=cross(b,a),len=hypot(...norm);
 if(!len)continue;
 const n=norm.map(v=>v/len);
 const key=id>=w.printStall.first?'stall':mesh[id];
 const id0=key==='box'?key+'-'+id:key;
 totals[id0]=(totals[id0]||0)+1;
 sample[id0]??=[...p,...n];
 scan.push([i,j,id,id0,...p,...n]);
}
const labels=Object.keys(totals).sort((a,b)=>totals[b]-totals[a]).slice(0,20);
console.log(labels.map(k=>k+' '+totals[k]+' '+sample[k].map(x=>+x.toFixed(1)).join(' ')).join('\n'));
save(dir+'/source.json',{page:stage.pageHash,eye,lamps,scan});
