// Replace triangles on the original plane, leaving no overlaid paving or
// collision ledges. All route coordinates and entrances keep their levels.
import {area,minus,ext,apart,segment,rect} from './campus-west-mesh.mjs';
import {old,local} from './campus-join-model.mjs';
import assert from 'node:assert/strict';
const colors={granite:[.30,.338,.34],stone:[.501,.443,.36],line:[.78,.552,.269],teal:[.153,.239,.239],wine:[.393,.196,.119]};
export function paving(spec){
  const source=spec.ground,patches=source.patches,original=source.coverage;
  const cast=(key,p)=>({key,p,lim:ext(p)});
  let cells=Object.entries(patches).flatMap(([k,rows])=>rows.map(p=>cast(k,area(p)>0?p:p.slice().reverse())));
  const paint=(key,poly)=>{
    const polygon=poly.map(p=>local(...p)),p=area(polygon)>0?polygon:polygon.slice().reverse(),bounds=ext(p),next=[];
    for(const q of cells){
      if(apart(bounds,q.lim)){next.push(q);continue;}
      for(const r of minus(q.p,p))next.push(cast(q.key,r));
    }
    next.push(cast(key,p));cells=next;
  };
  const f=segment(...old.paths.pass10);
  paint('granite',f.box(1.54,f.d,-5.34,5.34));
  paint('stone',f.box(1.54,f.d,-2.33,2.33));
  for(const side of [-1,1]){
    const a=side*2.461;
    paint('teal',f.box(1.54,f.d,a-.16,a+.16));
    paint('line',f.box(1.54,f.d,a-.031,a+.031));
  }
  for(const d of [3.14,8.82,27.83,50.4,66.79]){
    paint('teal',f.box(d,d+.311,-2.309,2.309));
    paint('line',f.box(d+.126,d+.187,-2.309,2.309));
  }
  paint('stone',rect(-700.06,-680.72,5906.63,5929.54));
  paint('wine',rect(-696.42,-681.38,5910.52,5921.95));
  paint('granite',rect(-690.298,-687.062,5910.52,5921.95));
  paint('granite',rect(-696.42,-681.38,5913.751,5914.548));
  for(const x of [-690.298,-687.062])paint('line',rect(x-.047,x+.047,5910.52,5921.95));
  for(let i=0;i<3;i++)paint(i===1?'line':'teal',rect(-700.06,-681.37,5906.86+i*.31,5907.04+i*.31));
  for(let i=0;i<2;i++)paint(i===1?'wine':'line',rect(-696.67,-678.03,5925.63+i*.513,5925.884+i*.513));
  const out=Object.fromEntries([...Object.keys(patches),...Object.keys(colors)].map(k=>[k,[]]));
  let coverage=0;
  for(const {p,key} of cells)for(let i=1;i<p.length-1;i++){
    const t=[p[0],p[i+1],p[i]],a=-area(t);if(a<=1e-7)continue;
    coverage+=a;out[key].push(t);
  }
  assert(Math.abs(original-coverage)<.01);
  const base=spec.draws.find(d=>d.mesh==='landCampus_ground'),trans=spec.data.slice(12*base.first,12*base.first+8);
  for(const [key,c] of Object.entries(colors)){
    assert(!patches[key]&&out[key].length);
    spec.draws.push({...base,mesh:'landCampus_'+key,first:spec.data.length/12});
    spec.data.push(...trans,...c,-6);
  }
  spec.ground={coverage,patches:out};
  return {before:original,after:coverage,triangles:Object.values(out).flat().length};
}
