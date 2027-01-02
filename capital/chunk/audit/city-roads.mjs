// Check the generated surfaces before publishing a library build.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
const {world:w, W,B,solid}=await load('city',Number(process.argv[2]||8));
const {T,H}=w;
for(const [name,kind] of [['junction',8],['approach',9]]){
  const d=w.draws.find(d=>d.mesh===name);
  assert.ok(d?.count,name);
  assert.equal(w.data[d.first*12+10],kind,name+' material');
}
for(const c of T.P)for(const a of c.arcs){
  assert.ok(a.length>=6 && a.flat().every(Number.isFinite));
  for(let i=1;i<a.length-1;i++){
    const heading=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
    const d=heading(a[i],a[i+1])-heading(a[i-1],a[i]);
    assert.ok(Math.cos(d)>.98,'faceted corner');
  }
}
const ramps=H.lines.filter(l=>l.kind==='ramp');
for(const l of ramps){
  assert.ok(l.oneway && l.from && l.to);
  for(let i=1;i<l.y.length;i++){
    const rise=Math.abs(l.y[i]-l.y[i-1]);
    assert.ok(rise<=(l.s[i]-l.s[i-1])*.092+.001,l.name+' grade');
  }
}
const bridge=w.places.find(a=>a[0]==='Footbridge');
if(bridge){
  // Test from the driving surface, including roads raised above terrain.
  const [,x,z]=bridge, grade=w.plan.ground.at(x,z).y;
  const y=solid.under(B,x,z,grade+.4);
  assert.ok(Math.abs(y-grade)<.24,'missing pavement beneath bridge');
  assert.ok(!W.solid(x,z,y+1,y+5.3),'blocked road');
  assert.ok(W.solid(x,z,y+6,y+6.6),'missing deck');
  assert.ok(!W.solid(x,z,y+6.7,y+8.7),'blocked walkway');
}
console.log('pass',T.P.length,'blocks',ramps.length,'ramps',H.drops.length,'street ramps',bridge);

// Follow the actual mesh from street to deck, including both wheel tracks.
for(const entry of [true,false])assert.ok(H.drops.some(l=>l.entry===entry));
for(const l of H.drops){
  assert.equal(l.street.kind,'main');
  const streetEnd=l.entry?0:l.y.length-1;
  assert.ok(Math.abs(l.y[streetEnd]-solid.under(B,...l.mouth,l.y[streetEnd]+.35))<.35);
  for(let i=0;i<l.y.length;i++){
    const [x,z]=l.xz[i],y=l.y[i],[dx,dz]=l.t[i];
    for(const d of [-1.45,0,1.45]){
      const u=x-dz*d,v=z+dx*d;
      assert.ok(!W.solid(u,v,y+.28,y+3.9),l.name+' blocked at '+[u,y,v]);
      assert.ok(Math.abs(solid.under(B,u,v,y+.4)-y)<.24,l.name+' unsupported');
    }
  }
}
