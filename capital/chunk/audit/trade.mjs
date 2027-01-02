// Isolated City parcel and shop checks. No renderer or other biome needed.
// node chunk/audit/trade.mjs [seed]
import assert from 'node:assert/strict';
import {SIGNS} from '../../src/chunk/room-signs.js';
import {load} from './load.mjs';
const seed=Number(process.argv[2]||8);
const {world:w}=await load('city',seed);
const {tradeLots:lots,shotsExtra:views,data:A}=w;
const branches=w.places.filter(p=>String(p[3]).startsWith('shop-'));
const names={market:'FRESHWAY',warehouse:'FRESHWAY',depot:'DISPATCH',bakery:'WILLOW BAKERY'};
const counts={};
for(const [title,x,z,key] of branches){
  assert(Number.isFinite(x+z)&&title);
  for(const id of [key,key+'-in']){
    const s=views[id];
    assert(s && Number.isFinite(s.x+s.y+s.z+s.pitch+s.yaw+s.fov),id);
  }
  const family=key.replace(/\d+$/,'');
  counts[family]=(counts[family]||0)+1;
}
assert.equal(new Set(branches.map(p=>p[3])).size,branches.length);
if(seed===8){
  assert.equal(lots.length,6);
  assert.equal(branches.length,36);
  assert.deepEqual(new Set(lots.map(f=>f.format)),new Set(Object.keys(names)));
  assert.deepEqual(Object.keys(counts).sort(),['shop-cornerProduce','shop-dispatch','shop-freshway','shop-willow']);
  for(const view of ['Underpass','Verge','Planter'])assert(views[view],view);
}
for(const f of lots){
  assert(w.interiors.includes(f)&&w.properties.includes(f.property),f.title);
  assert(f.property.fixtures.length>=3);
  assert(f.keys.concat(f.key+'-front').every(key=>views[key]),f.key);
  let letters=0,cartons=0;
  for(const d of w.draws){
    if(d.mover)continue;
    const own=d.tenant&&d.x===f.x&&d.z===f.z;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(Math.abs(A[i]-f.x)>45||Math.abs(A[i+2]-f.z)>45)continue;
      const [u,v]=f.local(A[i],A[i+2]), y=A[i+1]-f.y;
      if(own){
        assert(A[i+4]>0&&A[i+5]>0&&A[i+6]>0,f.key+' '+d.mesh+' dimensions');
        if(A[i+7]===71){
          assert.equal(SIGNS[A[i+11]-32],names[f.format],f.title+' sign');
          letters++;
        }
        if((A[i+7]&2097152)!==0)cartons++;
        if((f.format==='depot'||f.format==='warehouse'&&u>0)&&v>3.6){
          assert.notEqual(d.mesh,'inFrond',f.key+' planter in front of shutter');
        }
      }else if(y<2&&y+A[i+5]>.15&&/^(car|pine|leaf|carClose|serviceVan)$/.test(d.mesh)){
        assert(Math.abs(u)>f.w*.5 || v<3.6-f.d || v>8.4,f.key+' blocked by '+d.mesh);
      }
    }
  }
  assert(letters>=1,f.title+' missing sign');
  if(f.format!=='bakery')assert(cartons>10,f.title+' empty stock');
  console.log(f.key,Math.round(f.w*f.d)+' m²',letters,'signs',cartons,'pack groups');
}
console.log('City',seed,branches.length,'branches',counts);
