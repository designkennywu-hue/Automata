// Expand the existing stone field, keep its inlays and cut each shop floor
// into the same elevation. Every addition takes the place of old triangles.
import {paving} from './campus-arcade-paving.mjs';
import {facade} from './campus-arcade-forms.mjs';
import {local,old} from './campus-join-model.mjs';
import {area,apart,ext,rect,segment,minus,intersect} from './campus-west-mesh.mjs';
import assert from 'node:assert/strict';

export function floors(spec,ten){
  // Court repair stores local asphalt in 1/512 metre units. Set the
  // measured area aside and restore the exact array after the local cuts.
  const asphalt=spec.ground.patches.asphalt,ground=spec.draws.find(t=>t.mesh==='landCampus_asphalt');
  const offset=ground.first*12,scale=spec.data[offset+4]*spec.data[offset+6];
  const protectedArea=asphalt.reduce((s,p)=>s+Math.abs(area(p))*scale,0);
  delete spec.ground.patches.asphalt;
  spec.ground.coverage-=protectedArea;
  const report=paving(spec),patches=spec.ground.patches;
  const row=(key,p)=>({key,p,lim:ext(p)});
  let cells=Object.entries(patches).flatMap(([k,rows])=>rows.map(p=>row(k,p.slice().reverse())));
  function insert(key,poly,keep=false){
    const q=poly.map(p=>local(...p)),p=area(q)>0?q:q.reverse(),lim=ext(p);
    const next=[];
    for(const cell of cells){
      if(apart(lim,cell.lim)||(keep&&['granite','teal','line','stone','wine'].includes(cell.key))){
        next.push(cell);continue;
      }
      const cut=intersect(cell.p,p);
      if(!cut.length){next.push(cell);continue;}
      for(const r of minus(cell.p,p))next.push(row(cell.key,r));
      if(keep)next.push(row(key,cut));
    }
    if(!keep)next.push(row(key,p));
    cells=next;
  }
  const f=segment(...old.paths.pass10),s=segment(...old.paths.school);
  // The side lane reaches the listening shell. Continue the near pavement
  // around the return to the concert hall and its gallery.
  insert('granite',f.box(-4.9,f.d+5.58,-13.68,13.43),true);
  insert('granite',s.box(-22,61,-2.31,6.58),true);
  insert('granite',rect(-715,-659,5906.39,5935.6),true);
  insert('stone',rect(-680.83,-675.9,5915.76,5929.69),true);
  insert('teal',s.box(-21.2,46.9,1.486,1.86));
  insert('line',s.box(-21.2,46.9,1.641,1.707));
  for(const d of [-12,-9,-6,16,19,22,36,39,42])insert('line',s.box(d,d+.11,1.398,1.95));
  insert('stone',f.box(-4.04,1.54,-2.33,2.33));
  for(const side of [-1,1]){
    const a=side*2.461;
    insert('teal',f.box(-4.04,1.54,a-.16,a+.16));
    insert('line',f.box(-4.04,1.54,a-.031,a+.031));
  }
  const floors=[];
  for(const [i,q] of ten.buildings.entries()){
    const p=q.p,e=facade(i<3?[p[1],p[0],p[3],p[2]]:p),n=[3,2,2,3,3][i];
    const depth=e.width*[.49,.46,.51,.49,.46][i],span=e.length/n;
    for(let k=0;k<n;k++){
      const a=span*(k+.11),c=span*(k+.9),z=e.at;
      const box=(lo,hi,y,Y)=>[z(lo,y),z(hi,y),z(hi,Y),z(lo,Y)];
      const color=['teal','wine','teal','wine','stone'][(i+k)%5],centre=(i+k)%3?'stone':'wine';
      insert(color,box(a,c,-.15,depth));
      insert(centre,box(a+.303,c-.303,.23,depth-.11));
      insert('line',box(a+.17,c-.17,.036,.093));
      // Brass turn-ins detail the splayed door opening, even in the last bay.
      for(const x of [a+.37,c-.445])insert('line',box(x,x+.075,.093,.436));
      floors.push({i,k,area:Math.abs(area(box(a,c,0,depth))),point:e.at((a+c)/2,.73)});
    }
  }
  let coverage=0;
  const out=Object.fromEntries(Object.keys(patches).map(k=>[k,[]]));
  for(const {p,key} of cells)for(let j=1;j<p.length-1;j++){
    const t=[p[0],p[j+1],p[j]],s=-area(t);
    if(s<=1e-7)continue;
    coverage+=s;out[key].push(t);
  }
  const materials=Object.fromEntries(['granite','teal','stone','wine','line'].map(k=>[k,out[k].reduce((s,p)=>s-area(p),0)]));
  assert(Math.abs(coverage-report.before)<.01&&floors.length===13);
  out.asphalt=asphalt;
  report.before+=protectedArea;
  coverage+=protectedArea;
  spec.ground={coverage,patches:out};
  return {...report,protectedArea,after:coverage,triangles:Object.values(out).flat().length,materials,floors};
}
