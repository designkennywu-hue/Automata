// From capital: run bencao-proof-stage.mjs --build --images first.
// This script needs the frozen source survey and checks both City 8 homes.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {src,site,source,dir,write,verify,witnesses,viewNames} from './bencao-proof-stage.mjs';
import {drive,routes,bay} from './bencao-proof-drive.mjs';
import {truth} from './truth.mjs';
const flag=k=>process.argv.includes('--'+k);
const {min,max,abs,hypot,sin,cos,PI}=Math;
const before=flag('source'),poses=flag('poses');
const rows=dir+'/source.f32';
verify();
if(!before&&!flag('reuse'))
 execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--source'],{cwd:src,stdio:'inherit'});
process.env.ROOT=before?source+'/capital':site;process.env.TMPDIR=dir;
const {load}=await import('./load.mjs');
const L=await load('city',8),{world:w,W,prowl:P,B}=L,geo=truth(L,[6,8,10,15],true);
const f=w.interiors.find(q=>q.type==='herbalist'),t=w.interiors.find(q=>q.property.id===w.threadLane?.shop);
assert(f?.property.id==='city-herbalist-2519-69830'&&t?.property.id==='city-tailor-1951-68826');
const H=f.y+f.upperFloor;
function ground(cx,cz){
 let blocked=0,high=-1,low=Infinity,columns=0,under=false;
 for(let i=0;i<22;i++)for(let j=0;j<49;j++){
  const [x,z]=f.at(cx-.525+i*.05,cz-1.20+j*.05);
  const y=W.floor(x,z,H+.06,.09),hit=geo.ray([x,H+.067,z],[0,-1,0],.114);
  if(abs(y-H)>.05||W.solid(x,z,H+.05,H+1.55))blocked++;
  if(!hit||abs(hit.p[1]-y)>.03)under=true;
  high=max(high,y-H);low=min(low,y-H);columns++;
 }
 return {columns,high,low,under,blocked};
}
const stationary=ground(...bay);
if(before){
 writeFileSync(rows,Buffer.from(w.data.buffer,w.data.byteOffset,w.data.byteLength));
 write(dir+'/original.json',{stationary,floor:H,copies:w.copies,pitch:f.a,origin:[f.x,f.z]});
 console.log('Original',stationary);
 process.exit();
}
const read=p=>JSON.parse(readFileSync(dir+'/'+p,'utf8'));
const result={original:read('original.json'),stationary,shifted:ground(1.50,-3.08),poses:{},rug:[]};
const data=readFileSync(rows),D=new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
assert.equal(D.length,w.data.length);
for(let i=0;i<D.length;i+=12){
 const dims=[];
 for(let j=0;j<12;j++)if(w.data[i+j]!==D[i+j])dims.push(j);
 if(!dims.length)continue;
 const [u,v]=f.local(w.data[i],w.data[i+2]);
 assert(v< -1.89&&v> -4.69&&u>1.90&&u<3.93&&w.data[i+1]>=H&&w.data[i+1]<=H+.019,'Outside rug at '+i/12);
 assert(dims.every(j=>[0,2,4].includes(j)));
 result.rug.push({id:i/12,u,v,left:u-w.data[i+4]/2,changed:dims});
}
assert.equal(result.rug.length,25);
assert(result.rug.every(q=>q.left>1.899));
assert(result.original.stationary.high>.019&&stationary.high<.00001&&!stationary.under&&!stationary.blocked);
let blocked=0,columns=0,bayHits=0;
for(let i=0;i<=20;i++)for(let j=0;j<=200;j++){
 const u=.15+(i-10)*.05,v=-.73-j/200*9.954;
 const [x,z]=f.at(u,v);
 if(abs(u-bay[0])<=.525&&abs(v-bay[1])<=1.2)bayHits++;
 if(W.solid(x,z,H+.05,H+1.95)||abs(W.floor(x,z,H+.06,.09)-H)>.05)blocked++;
 columns++;
}
result.walk={blocked,columns,bayHits};
assert.equal(blocked+bayHits,0);
const move=L.cameraCollision(W);
function shot(key){
 const p=w.shotsExtra[key],eye=[p.x,p.y,p.z];
 const shift=hypot(...move(eye,eye).map((v,i)=>v-eye[i]));
 const flat=key.startsWith('tl')?t:f;
 const local=flat.local(p.x,p.z);
 const item={...p,shift,local,above:p.y-flat.y-flat.upperFloor};
 if(key.endsWith('Day')){
  const times=[];
  let open=0,count=0;
  function dist(yaw,pitch,far){
   const a=yaw*PI/180,k=pitch*PI/180;
   const q=geo.ray(eye,[-sin(a)*cos(k),sin(k),-cos(a)*cos(k)],far);
   return q?.t??far;
  }
  for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++)times.push(dist(p.yaw+i,j,100));
  times.sort((a,b)=>a-b);
  item.horizon={rays:times.length,at10:times.filter(t=>t>=10).length,median:times[266]};
  // This is a discrete azimuth/elevation sample, not a luminance estimate.
  for(let i=-40;i<=40;i+=2)for(let j=2;j<=70;j+=2){
   if(dist(p.yaw+i,j,120)===120)open++;
   count++;
  }
  item.upward={rays:count,open};
  const twin=w.shotsExtra[key.replace('Day','Night')];
  assert.deepEqual({...p,mood:'night'},twin);
 }
 return item;
}
for(const key of [...viewNames.flatMap(name=>[name+'Day',name+'Night']),...witnesses]){
 const p=result.poses[key]=shot(key);
 if(!key.endsWith('Night'))console.log(key,p.shift,p.horizon??'',p.upward??'');
}
const [ux,uz]=f.at(1.25,-1.88),[ex,ez]=f.at(1.25,-.88);
const V=[ex-ux,0,ez-uz],anchors=[];
for(let i=0;i<=8;i++)for(let j=0;j<=6;j++){
 const u=1.25+(i-4)*.025,y=H+.33+(j-3)*.025,[x,z]=f.at(u,-1.88);
 const q=geo.ray([x,y,z],V,.65);
 assert(q&&abs(q.t-.5585)<.003,'Inlet face at '+[u,y,q?.t]);
 const [a,b]=f.at(u,-1.266);
 assert(W.solid(a,b,y-.01,y+.01));
 anchors.push(q.t);
}
result.inlet={position:[1.25,-1.3215,.33],size:[.2,.15],backed:anchors.length,short:min(...anchors),long:max(...anchors)};
write(dir+'/poses.json',result);
assert(max(...Object.values(result.poses).map(p=>p.shift))<.025);
if(poses)process.exit();
const paths=routes(f);
const {wash,loggia,...interior}=paths;
paths.tour=interior;
result.runs={};
for(const [name,path] of Object.entries(paths)){
 const q=drive(L,f,name,path);
 console.log(name,'returned',q.motion,'clear',q.clear,'at',q.destination.at,'pushes',q.contacts,'peak',q.maxPush,'residual',q.overlapTicks??0,q.deepest??0);
 result.runs[name]=q;
}
const stress=[];
for(const hz of [60,120])for(const shift of [-.06,0,.06])for(const angle of [-3,0,3]){
 const t=drive(L,f,'landing',paths.landing,{hz,shift,angle});
 stress.push({hz,shift,angle,pass:t.clear,parks:t.parks,contacts:t.contacts});
}
result.stress=stress;
const parks=[...Object.values(result.runs),...stress].flatMap(t=>t.parks);
result.parking={count:parks.length,maxError:max(...parks.map(p=>p.offset)),maxAngle:max(...parks.map(p=>p.headingError)),
 minSide:min(...parks.map(p=>p.side)),minEnd:min(...parks.map(p=>p.end))};
console.log(result.parking);
write(dir+'/checks.json',result);
assert(parks.every(p=>p.success));
assert(Object.values(result.runs).every(r=>r.motion));
assert(stress.every(t=>t.pass));
const blockedTurns=Object.keys(result.runs).filter(q=>!result.runs[q].clear);
console.log('Uncleared turns',blockedTurns);
assert(blockedTurns.every(t=>t==='loggia'||t==='wash'));
