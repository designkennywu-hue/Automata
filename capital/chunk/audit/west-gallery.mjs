// From capital/ run node chunk/audit/west-gallery.mjs
// Inspect the actual collision model and lamp buffer selected at eye
// height. This is a CPU test. Inspect a moving WebGPU view separately.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {readingWindow,streetGrid} from '../../src/chunk/arcade-leases.js';
import {jacket,plaster} from '../../src/chunk/room-kit.js';

for(const material of [plaster,jacket]){
  assert(![6,8,10,14].includes(material&15),'A static finish uses an animated vertex profile');
}
let cases=0;
for(const width of [28.2,29.62,31]){
  const face=Math.min(5.22,width*.234)+2.749;
  const clear=readingWindow(width,face,[]);
  assert(clear&&clear.width>1.2);
  const posts=streetGrid(width);
  assert(posts.includes(clear.start)&&posts.includes(clear.end));
  assert.equal(readingWindow(width,face,[[face,width/2]]),null);
  const obstruction=[clear.start+.24,clear.start+.56];
  const cut=readingWindow(width,face,[obstruction]);
  assert(!cut||cut.start>=obstruction[1]);
  cases+=3;
}
const {world:w,W,cameraCollision}=await load('city',8);
const mall=w.interiors.find(f=>f.type==='mall');
const [a,b,c]=mall.tenants,window=mall.volume.window;
assert(window&&a.connectedTo===b.id&&c.id==='1W3');
const solid=(u,v,h)=>{
  const [x,z]=mall.at(u,v);
  return !!W.solid(x,z,mall.y+h,mall.y+h+.03);
};
const post=streetGrid(mall.volume.w).filter(x=>x>=window.start&&x<=window.end);
for(let i=1;i<post.length;i++){
  const u=-(post[i]+post[i-1])/2;
  assert(solid(u,3.212,.602),'Missing sill');
  assert(!solid(u,3.212,1.572),'Blocked reading window');
  assert(solid(u,3.212,3.03),'Missing head');
}
const wall=a.z-a.width/2;
for(const [u,expected] of [[.947,true],[2.245,false],[3.561,true]]){
  assert.equal(solid(a.x-u,wall,1.47),expected,'Shared partition at '+u);
}
let last;
function sample(eye){
  w.lamps(eye,(offset,data)=>{
    if(offset+data.byteLength===w.lights.byteLength)last=Array.from(data.slice(0,48));
  });
  assert(last?.length===48);
  return last;
}
function probe(u,v,h=1.54){
  const [x,z]=mall.at(u,v);
  return sample([x,mall.y+h,z]);
}
const west=probe(a.x-2,a.z),court=probe(c.x-2,c.z);
assert.notDeepEqual(west,court);
for(const bay of [a,b]){
  assert.deepEqual(probe(bay.x-2,bay.z),west);
  assert.deepEqual(probe(bay.x-2,bay.z,1.54+mall.flights[0].rise),court);
}
assert.deepEqual(probe(a.x-2,3.56),court);
assert.deepEqual(probe(a.x-a.depth-.2,wall),court);
const move=cameraCollision(W);
for(const key of ['passage','bookshop','ceramics','shopfronts','readingbay']){
  const {x,y,z}=w.shotsExtra[key],eye=[x,y,z];
  assert(Math.hypot(...move(eye,eye).map((n,i)=>n-eye[i]))<.025,'Camera correction at '+key);
  assert.deepEqual(sample(eye),west,'Wrong lamps at '+key);
}
console.log('Window choices',cases,'· bays open',post.length-1,'· span',window.width.toFixed(3),
  'm · partition and 5 gallery cameras OK · neighbouring, exterior and upper lights OK');

// Optional generated maps. The street generator can choose a different
// parcel or retain a small shop without a surveyed public hall.
if(process.argv.includes('--seeds')){
  const hosted=new Set();
  let skipped=0;
  for(const seed of [7,9,10,11,12,13,14]){
    const s=await load('city',seed),{world:city}=s;
    const hall=city.interiors.find(site=>site.type==='mall'&&site.tenants?.[0]?.anchor);
    const keys=['bookshop','ceramics','shopfronts','passage','readingbay'].filter(k=>city.shotsExtra[k]);
    if(!hall){
      assert.equal(keys.length,0,'Orphaned gallery camera on seed '+seed);
      skipped++;
      continue;
    }
    const [first,second]=hall.tenants;
    assert.equal(first.connectedTo,second.id);
    assert.equal(second.connectedTo,first.id);
    assert(first.depth>=6.1&&first.level===0&&second.level===0);
    assert.equal(keys.includes('readingbay'),!!hall.volume.window);
    assert.equal(keys.length,hall.volume.window?5:4);
    const sweep=s.cameraCollision(s.W);
    for(const key of keys){
      const {x,y,z}=city.shotsExtra[key],eye=[x,y,z];
      assert(Math.hypot(...sweep(eye,eye).map((n,i)=>n-eye[i]))<.025,'Blocked '+key+' on seed '+seed);
    }
    hosted.add(first.depth.toFixed(3));
    console.log('Seed',seed,'· depth',first.depth.toFixed(3),'· opening',
      hall.volume.window?.width.toFixed(3)??'closed','· cameras',keys.length);
  }
  console.log('Distinct lease depths',hosted.size,'· alternative sites without gallery',skipped);
}
