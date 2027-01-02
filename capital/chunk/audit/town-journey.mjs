// From capital/ run node chunk/audit/town-journey.mjs.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';
const scene=await load('town'),{world:w}=scene;
const pair=(x,z)=>[x,z],ground={at:pair,local:pair};
assert.equal(w.marketCounters,10);
assert.equal(w.laneFronts,4);
assert.deepEqual(w.districtTours.map(t=>t.target),['backroom3','crossinghall','marketrow','choir','marketsteps','cycleback','folded','ccpost','ccdesk']);
const [toBench,toMarket]=w.districtTours.slice(5,7);
assert.equal(toBench.origin,'backroom3');
assert.equal(toMarket.origin,'cycleback');
assert.deepEqual(toBench.track.at(-1),toMarket.track[0]);
assert.deepEqual(toMarket.track.at(-1),w.districtTours[2].track[0]);
const shop=w.cycleWorks;
for(const [x,z,y] of toBench.track.slice(-shop.route.length-17)){
  const [u,v]=shop.local(x,z);
  assert(Math.abs(u-shop.route[0][0])<.001 && Math.abs(y-shop.y-shop.riseAt(v))<.001,'Off workshop approach');
}
// Camera samples include changes in height. Drive directly between corners
// as well, without letting extra stops on grades mask a sharp turn.
function turn([x,z],i,a){
  if(!i||i===a.length-1)return true;
  const [u,v]=a[i-1],[s,t]=a[i+1];
  return Math.abs((x-u)*(t-z)-(z-v)*(s-x))>1e-7 || (x-u)*(s-x)+(z-v)*(t-z)<=0;
}
for(const link of w.districtTours){
  const {track}=link,corners=track.filter(turn);
  for(const route of corners.length<track.length?[track,corners]:[track]){
    const {offset,turnHeight}=roundTrip(scene,ground,route,track[0][2]);
    console.log(link.name,route.length, 'points', (2*link.metres).toFixed(3),'m, return offset',offset.toFixed(3));
    assert(Math.abs(turnHeight-track.at(-1)[2])<.245,'Finish height '+link.name);
  }
}
const book=w.interiors.find(f=>f.paperCourt),move=scene.cameraCollision(scene.W);
const keys=new Set([...book.keys,...book.looks.map(o=>o.key),'crossinghall','choir','marketsteps',
  ...shop.keys,'cargoframe','wheeltrue']);
for(const key of keys){
  const {x,y,z}=w.shotsExtra[key],eye=[x,y,z],q=move(eye,eye);
  const shift=Math.hypot(q[0]-x,q[1]-y,q[2]-z);
  assert(shift<.025,key+' moved '+shift+' m');
}
console.log('Checked',keys.size,'cameras and',w.marketCounters,'stands');
