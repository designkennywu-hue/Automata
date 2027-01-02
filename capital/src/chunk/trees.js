// The standing tree and the near model share a root, crown volume and bark
// radius. Switching meshes never moves a trunk in the collision index.
import {lay,MESH} from '../meshes.js';
import {streetside} from './streetside.js';
import {cars} from './monument-cars.js';
import {cityCars} from './city-cars.js';
import {shrub} from './foliage-lod.js';
import {grow,bushModels,groundModels,covers} from './foliage-models.js';
import {markLiving} from './foliage-habitats.js';
export function trees(world,name,lots,terrain){
  streetside(world,name,lots,terrain);
  groundModels();
  markLiving(world);
  const present=new Set(world.draws.map(d=>d.mesh));
  if([...present].some(key=>shrub.test(key)))bushModels();
  // The live traffic path draws car and car~ directly. Install the City's
  // two unit-sized bodies here, preserving the far proxy and every instance.
  if(name==='city'&&present.has('car')&&!MESH.carClose)cityCars(lay);
  else if(present.has('car')&&!MESH.carClose&&MESH.car.count<1000){
    const proxy=MESH.car;
    cars(); MESH.carClose=MESH.car; MESH.car=proxy;
  }
  for(const mesh of ['leaf','pine'])if(present.has(mesh)){
    for(let i=0;i<3;i++){
      const key=mesh+'Close'+i;
      if(!MESH[key])grow(key,7891+i*15747,mesh==='pine');
      const middle=mesh+'Middle'+i;
      if(!MESH[middle])grow(middle,7891+i*15747,mesh==='pine',true);
    }
  }
}

// Match a district's planting in the sun and scene passes. Distant shadows
// and the bounce-light atlas retain the inexpensive original mesh.
export function canopyMesh(d,x,y,z,shadow=false,reach=1){
  if(d.mesh==='turfBlades')return null; // submitLawn owns the progressive prefix
  if(covers.includes(d.mesh)){
    const d2=d.nearest2??0;
    // The local cascade uses the same cutout but omits distant short turf.
    if(shadow&&d2>144)return null;
    if(d2>(41*Math.min(1.3,reach))**2)return null;
    return d.mesh+(d2<(8*reach)**2?'Close':'Middle');
  }
  if(d.mesh==='car'&&MESH.carClose&&!d.mover&&d.r&&d.r<=310){
    return (d.x-x)**2+(d.y-y)**2+(d.z-z)**2<(d.r+54)**2?'carClose':d.mesh;
  }
  return d.mesh;
}
