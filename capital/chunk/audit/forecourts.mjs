// node chunk/audit/forecourts.mjs [city town ...] [--seed=8]
// Compare actual world-space triangles across independent paved addresses.
// Kerbs and grates within one plot can legitimately overlay the stone below.
import assert from 'node:assert/strict';
import {load} from './load.mjs';

const args=process.argv.slice(2),names=args.filter(s=>!s.startsWith('--seed='));
const seed=args.find(s=>s.startsWith('--seed='))?.slice(7);
if(seed!==undefined)assert(Number.isSafeInteger(+seed),'Supply an integer seed');
const {abs,min,max,sin,cos}=Math;

// Points are [x,z,y]. A shared edge or corner has no area. Ignore roundoff
// up to 0.5 mm at seams and compare plane heights to 0.05 mm.
const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
function separated(a,b){
  for(let i=0;i<3;i++){
    const p=a[i],q=a[(i+1)%3],sign=Math.sign(cross(p,q,a[(i+2)%3]));
    const slop=.0005*Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(b.every(r=>sign*cross(p,q,r)<=slop))return true;
  }
  return false;
}
function coplanar([p,q,r],points){
  const area=cross(p,q,r);
  return points.every(t=>{
    const h=p[2]+((q[2]-p[2])*cross(p,t,r)+(r[2]-p[2])*cross(p,q,t))/area;
    return abs(t[2]-h)<.00005;
  });
}

for(const name of names.length?names:['city']){
  const {world:w,VERT,INDEX,MESH}=await load(name,seed===undefined?undefined:+seed);
  const D=w.data, plots=new Map();
  for(const d of w.draws){
    const match=/^streetBed(\d+)_/.exec(d.mesh);
    if(!match)continue;
    const id=Number(match[1]),{first,count}=MESH[d.mesh];
    if(!plots.has(id))plots.set(id,[]);
    for(let j=d.first*12;j<(d.first+d.count)*12;j+=12){
      assert(D[j+7]&4096,d.mesh+' should not introduce a collision surface');
      const s=sin(D[j+3]),c=cos(D[j+3]);
      const point=i=>{
        const v=INDEX[i]*6,u=VERT[v]*D[j+4],z=VERT[v+2]*D[j+6];
        return [D[j]+u*c+z*s,D[j+2]+z*c-u*s,D[j+1]+VERT[v+1]*D[j+5]];
      };
      for(let k=first;k<first+count;k+=3){
        const t=[point(k),point(k+1),point(k+2)];
        assert(abs(cross(...t))>1e-10,'Degenerate tile in '+d.mesh);
        plots.get(id).push({mesh:d.mesh,t,lo:min(...t.map(p=>p[0])),hi:max(...t.map(p=>p[0]))});
      }
    }
  }
  assert(plots.size,'Missing paved addresses in '+name);
  // Sweep in x, then reject on the six edges of the candidate pair.
  const sorted=[...plots].flatMap(([id,faces])=>faces.map(o=>({...o,id}))).sort((a,b)=>a.lo-b.lo);
  for(let i=0;i<sorted.length;i++){
    const a=sorted[i];
    for(let j=i+1;j<sorted.length&&sorted[j].lo<a.hi-.0005;j++){
      const b=sorted[j];
      if(a.id===b.id||separated(a.t,b.t)||separated(b.t,a.t))continue;
      assert(!coplanar(a.t,b.t),'Coplanar overlap between '+a.mesh+' and '+b.mesh);
    }
  }
  if(name==='city'&&(seed===undefined||+seed===8)){
    const home=w.interiors.findIndex(f=>f.property.id==='city-home-1820-68837');
    const grocer=w.interiors.findIndex(f=>f.property.id==='city-grocery-2123-68812');
    const f=w.interiors[home];
    assert(f&&plots.has(home)&&plots.has(grocer),'Re-survey the tailor block');
    const span=id=>plots.get(id).flatMap(o=>o.t.map(([x,z])=>f.local(x,z)[0]));
    const joint=min(...span(grocer))-max(...span(home));
    assert(joint>.011&&joint<.017,'Expected a single 14 mm paving seam, got '+joint);
    console.log('Tailor frontage joint',Math.round(joint*1000),'mm');
  }
  console.log(name,plots.size,'sites',sorted.length,'triangles clear');
}
