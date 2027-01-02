// Fast CPU-only guard for inverted deck faces. This deliberately bypasses the
// city generator: use real paving, batching inputs and normals on a curved road.
import assert from 'node:assert/strict';
import { streets } from '../src/chunk/streets.js';
import { pave, highways } from '../src/chunk/highway.js';

function sample(urban,reverse,kind) {
  const a = [[-80,4], [-33,-12], [0,-14], [45,1], [121,21]];
  const H = highways({rnd:()=>.54,height:x=>x*.013,most:0,
    lines:{a:reverse?a.reverse():a,b:[[0,520],[230,520]],rail:[[0,290],[230,290]]}});
  const L=H.M;
  L.kind=kind;
  L.half={way:12.6,ramp:3.9,rail:5.2,ring:5.4}[kind];
  H.lines=[L];
  const {face,flip,S} = streets({P:[]},{height:H.height});
  const barriers=[];
  let seeds=0;
  const put=(...args)=>{
    if(args[9]?.seed===undefined)seeds++;
    assert.ok(args.slice(1,7).every(Number.isFinite));
    assert.ok(args.slice(4,7).every(d=>d>0));
  };
  pave(H,{urban,face,flip,barriers,put,frame:(x,z,a)=>Object.assign((...args)=>put(...args),{at:(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)]}),rnd:()=>.9});
  for (const v of S['fast'+kind]) {
    const [a,b,c]=v.P;
    assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0,'asphalt top faces downward');
  }
  const edge=(i,q)=>[L.xz[i][0]-L.t[i][1]*q*L.half,L.xz[i][1]+L.t[i][0]*q*L.half];
  const touches=(p,[x,z])=>Math.hypot(p[0]-x,p[2]-z)<1e-6;
  for(let i=0;i<L.xz.length-1;i++)for(const q of [-1,1]) {
    const a=edge(i,q), b=edge(i+1,q);
    const walls=S.deck.filter(({P})=>P.every(p=>touches(p,a)||touches(p,b)));
    assert.equal(walls.length,2,'missing fascia or parapet');
    for(const {N} of walls) {
      const [x,,z]=N[0], [dx,dz]=L.t[i];
      assert.ok(q*(dx*z-dz*x)>.99,'backface culling will hide outside of deck');
    }
  }
  assert.equal(barriers.length, (L.xz.length-1)*(kind==='way'?3:2));
  const bottom=[...S.deck,...(S.steel||[])].filter(({N})=>N[0][1]<-.98);
  const sections=(L.xz.length-1);
  assert.ok(bottom.length>=sections*(urban?3:1),'missing soffit');
  assert.ok(!urban || kind!=='way' || bottom.length>=sections*9,'missing girder flanges');
  return {seeds,barriers:barriers.map(({tilt,...bounds})=>bounds)};
}
for (const kind of ['way','rail','ramp','ring']) for (const reverse of [false,true]) {
  assert.deepEqual(sample(true,reverse,kind),sample(false,reverse,kind),
    'visual details must not move barriers or consume random seeds');
}
console.log('Highway sections passed · 4 road types, 2 directions, urban and base meshes.');
