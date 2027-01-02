// Maia packs tens of millions of numbers. Keep its arrays contiguous,
// sharing the final upload allocation with the collision readers. The
// shared Capital mesh builder still supplies the vehicles and unit shapes.
import {VERT as shapes,INDEX as faces} from '../capital/src/meshes.js';
import {SPARE} from '../capital/src/models.js';
export * from '../capital/src/meshes.js';
export let VERT=shapes,INDEX=faces;
let pool;
export function reserve(vertices,triangles){
 if(pool)throw Error('Region already loaded');
 const n=shapes.length+vertices*6,m=faces.length+triangles*3;
 const v=new Float32Array(n+SPARE.points*6),i=new Uint32Array(m+SPARE.corners);
 v.set(shapes);i.set(faces);
 VERT=v.subarray(0,n);INDEX=i.subarray(0,m);
 pool={VERTS:v,INDEX:i,skin:{point:n/6,corner:m}};
}
export function geometry(){
 if(!pool)throw Error('Region is not ready');
 return pool;
}
export function releasePool(){pool=null;VERT=shapes;INDEX=faces}

