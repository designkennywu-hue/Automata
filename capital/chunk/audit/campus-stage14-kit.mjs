import {data} from './campus-join-model.mjs';
import {kit} from './campus-arcade-forms.mjs';
import {fronts,skylight} from './campus-arcade-fronts.mjs';
import {performanceCourt} from './campus-arcade-stage.mjs';
import {glazing} from './campus-stage14-windows.mjs';
import {venue} from './campus-stage14-moon.mjs';
import {floors} from './campus-stage14-paving.mjs';
import {signs,marks} from './campus-stage14-signs.mjs';
import assert from 'node:assert/strict';

export function assemble(spec){
  const [seven,ten]=data('research/campus-density.json').blocks,first=spec.draws.length;
  const K=kit(spec),glass=glazing(K,spec),bays=fronts({...K,station:glass.station},ten);
  skylight(K,ten.over[0]);
  const routes=performanceCourt(K,seven);
  for(let i=K.blocks.length-1;i>=0;i--){
    if(['07 house letter','07 gallery print motif'].includes(K.blocks[i].tag))K.blocks.splice(i,1);
  }
  signs(K,ten,seven,bays);
  venue(K,seven);
  K.blocks.forEach((t,i)=>{t.index=i});
  const proof=K.check();
  if(proof.faults.length||proof.loose.length){
    console.log('Collisions',proof.faults.length,proof.faults.slice(0,28));
    console.log('Isolated',proof.loose.length,proof.loose.slice(0,12));
    throw Error('Geometry check');
  }
  // Preserve the local B13 finishes. No restored material is reassigned.
  const refinished=[];
  for(const t of K.base){
    const d=t.d;
    if(d.y<=10||!((d.x>-653.2&&d.x< -622.6&&d.z>5911&&d.z<5985)||
      (d.x>-731&&d.x< -660.59&&d.z>5902&&d.z<5939)))continue;
    const i=d.first*12;
    if(spec.data[i+11]!==.29)continue;
    const h=t.h-t.y,seed=h>3?-3:h<.38?-2:-1;
    spec.data[i+11]=seed;refinished.push({index:d.first,seed});
  }
  const surface=floors(spec,ten);
  const windows=glass.emit();
  // Share a finish group across both sides of the bend. Cluster computes
  // its own bounds from all vertices. Signs and finishes remain distinct.
  for(const t of K.blocks)if(t.tag.startsWith('07 '))t.tag='10 '+t.tag;
  const records=K.emit(),extra=spec.draws.length-first;
  assert(extra<=25&&spec.data.length===spec.draws.length*12);
  return {bays,routes,surface,refinished,lamps:K.lamps,records,proof,windows,marks:Object.keys(marks),extra};
}
