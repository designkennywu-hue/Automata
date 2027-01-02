import {data} from './campus-join-model.mjs';
import {paving} from './campus-arcade-paving.mjs';
import {kit} from './campus-arcade-forms.mjs';
import {fronts,skylight} from './campus-arcade-fronts.mjs';
import {performanceCourt} from './campus-arcade-stage.mjs';
export function assemble(spec){
  const [seven,ten]=data('research/campus-density.json').blocks;
  const K=kit(spec),bays=fronts(K,ten);
  skylight(K,ten.over[0]);
  const routes=performanceCourt(K,seven);
  const proof=K.check();
  if(proof.faults.length||proof.loose.length){
    console.log('Collisions',proof.faults.length,proof.faults.slice(0,36));
    console.log('Isolated',proof.loose.length,proof.loose.slice(0,16));
    throw Error('Geometry check');
  }
  // Give the original masses the existing native finish families, retaining
  // their volumes and all instance transforms. Close equipment uses the
  // separate packed finish groups in court-cluster.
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
  const surface=paving(spec),records=K.emit();
  return {bays,routes,surface,refinished,lamps:K.lamps,records,proof};
}
