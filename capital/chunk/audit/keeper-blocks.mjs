// Tier 2 signal keeper and returns intake. All measures use the approved
// slab origins. Blocks only. No changes to work routes, stairs or loads.
import assert from 'node:assert/strict';
import {home,work} from './wall-rooms-data.mjs';
export function rooms(s,box){
 const prior=Object.values(s.groups).flatMap(g=>g.boxes);
 const start=s.groups.gx07Finish.boxes.length;
 const local=([x,z,y])=>([u,v,U,V],h,H,mat)=>box(x+u,x+U,z+v,z+V,y+h,y+H,mat);
 const studio=local(home.origin),booth=local(work.origin);
 const plaster='fx_chalk',slate='fx_fold',steel='fx_trim',signal='fx_safety';
 const {loft,bath,lower}=home;
 // Drop the weight of the short gallery onto the washroom walls.
 for(const r of loft.deck)studio(r,loft.edge-loft.thick,loft.edge,slate);
 // The landing is the fourteenth tread.
 for(let i=0;i<loft.steps-1;i++){
  const v=3.20+i*.24;
  studio([3.56,v,4.90,v+.24],0,(i+1)*loft.edge/loft.steps,steel);
 }
 for(const r of [[1.35,4.42,1.43,7.37],[1.43,4.42,3.48,4.50],[3.48,4.42,3.56,6.32]])
  studio(r,2.38,3.34,steel);
 studio(loft.bed,2.38,2.84,plaster);
 studio(loft.locker,2.38,3.87,slate);
 const lid=loft.edge-loft.thick;
 for(const r of [[1.95,5.03,2.05,7.36],[3.42,5.03,3.52,7.36],[2.05,7.26,3.42,7.36],[2.99,5.03,3.42,5.13]])
  studio(r,0,lid,plaster);
 studio(bath.door,2.06,lid,steel);
 studio([2.05,6.42,2.90,7.26],0,.02,steel);
 studio(bath.wc,0,.46,steel);
 studio([bath.basin[0],bath.basin[1],3.42,bath.basin[3]],0,.87,slate);
 studio([.24,...lower.galley.slice(1)],0,.89,slate);
 studio([.24,...lower.shoes.slice(1)],0,.48,steel);
 // Leave a direct flight line to the port at 1.85 m above the floor.
 studio([.24,5.90,.77,6.11],0,.46,slate);
 // Return cage, heading beam, canopy, landing and continuous east aperture.
 const b=work.lower;
 booth(work.booth,3.00,3.12,slate);
 booth([11.10,8.50,11.25,13.50],0,3,steel);
 booth([11.25,13.37,16.66,13.50],0,3,slate);
 booth([15.28,8.50,16.66,8.62],0,3,plaster);
 booth(work.newGate,2.46,3,steel);
 booth([16.53,8.62,16.66,9.05],0,3,steel);
 booth([16.53,12.35,16.66,13.37],0,3,steel);
 booth(work.window,0,work.sill,plaster);
 booth(work.window,work.head,3,steel);
 booth(b.dock,0,.008,'fx_scale');
 booth(b.desk,0,.78,slate);
 booth(b.chair,0,.44,steel);
 booth(b.latch,0,1.7,plaster);
 booth(b.sink,0,.91,steel);
 booth(b.reject,0,1.32,signal);
 booth(b.check,0,.99,steel);
 function lamp(id,x,v,y,w,d,R,color){
  const item=s.groups.gx07Finish.boxes.length;
  box(x-w/2,x+w/2,v-d/2,v+d/2,y,y+.05,'fx_lamp');
  const o=[x,y-.05,v];
  s.workLights.push({id,item,o,target:[x,y-1.7,v],packed:[x,10+y-.05,6360+v,R,...color,5,0,-1,0,.43]});
 }
 lamp('keeper-door',156.85,-1048.20,5.35,1.5,.23,5.6,[17,15,11]);
 lamp('keeper-work',154.94,-1045.70,5.35,.22,1.62,5.4,[21,14,8]);
 lamp('keeper-loft',156.7,-1043.14,5.35,.73,.18,2.8,[7,5,3]);
 lamp('intake-return',89.0,-1053.4,3.09,2,.2,4,[11,13,14]);
 lamp('intake-sort',91.04,-1052.37,3.09,.2,1.72,3.8,[11,8,5]);
 const blocks=s.groups.gx07Finish.boxes.slice(start);
 const conflicts=[];
 for(const b of blocks){
  const overlaps=prior.filter(q=>Math.min(b.X,q.X)-Math.max(b.x,q.x)>.0001&&Math.min(b.h,q.h)-Math.max(b.y,q.y)>.0001&&Math.min(b.V,q.V)-Math.max(b.v,q.v)>.0001);
  if(overlaps.length)conflicts.push({b,overlaps});
  prior.push(b);
 }
 assert(!conflicts.length,JSON.stringify(conflicts));
 return blocks.length;
}
