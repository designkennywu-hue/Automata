// Run after court-lighting.mjs rain and street. One process per stage.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {courtPaths} from './court-paths.mjs';
const mode=process.argv[2];
assert(['rain','street','packed'].includes(mode));
process.env.ROOT=mode==='packed'?'/tmp/astra-b13/court/capital':'/tmp/astra-b10/court/'+mode+'/capital';
const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
const {profile}=await import('./view-cost.mjs'),{truth}=await import('./truth.mjs');
const {origin:[X,Z],angle:A}=JSON.parse(readFileSync(new URL('../shots/city/B7/survey.json',import.meta.url)));
const C=Math.cos(A),S=Math.sin(A);
const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v],local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const L=await load('city',8),{world,W}=L,mesh=truth(L),move=L.cameraCollision(W);
const base={at,local,y:10},routes=courtPaths(),journeys={},eyes={},costs=[];
const stats=profile(L,'city',{breakdown:({view,triangles,calls})=>costs.push({view,triangles,calls})});
const spec=JSON.parse(readFileSync(process.env.ROOT+'/src/chunk/trial.json'));
const kit=spec.draws.filter(d=>d.mesh.startsWith('cwKit_')).map(d=>d.mesh);
assert.equal(world.draws.filter(d=>d.mesh==='box'||Object.hasOwn(spec.rails,d.mesh)||kit.includes(d.mesh)).length,spec.draws.length);
if(mode==='packed'){
  assert(kit.length>0&&kit.length<=20);
  for(const name of kit)assert(L.MESH[name]&&world.draws.some(d=>d.mesh===name));
}
for(const [k,path] of Object.entries(routes)){
  journeys[k]=roundTrip(L,base,path,['bridge','dye','drying'].includes(k)?17.2:10);
}
const extra=[
  ['sewing',5.54,8.7,116.021,-90,13],['northToe',0,1.55,8.75,-90,20],
  ['teaToe',8.2,1.55,75.58,0,9],['repair',-4.265,1.55,74,180,-14],
  ['drain',.69,.84,78.52,180,32]
];
for(const [name,u,h,v,yaw,pitch] of extra){
  const [x,z]=at(u,v);
  spec.views[name]={x,y:10+h,z,dist:0,yaw:yaw+A*180/Math.PI,pitch,fov:66};
}
for(const [name,p] of Object.entries(spec.views)){
  const eye=[p.x,p.y,p.z];
  const shift=Math.hypot(...move(eye,eye).map((q,i)=>q-eye[i]));
  assert(shift<.025,'Camera hit '+name+' '+shift);
  eyes[name]={...p,shift};
}
let clearance=0,roof=0;
for(const [i,b] of routes.through.slice(1).entries()){
  const a=routes.through[i],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),n=Math.ceil(d*4);
  for(let k=0;k<=n;k++)for(const off of [-1.8,0,1.8]){
    const u=a[0]+dx*k/n+off*dz/d,v=a[1]+dz*k/n-off*dx/d,[x,z]=at(u,v);
    assert(!W.solid(x,z,10.07,12.85)&&!mesh.ray([x,10.07,z],[0,1,0],2.78),'Obstruction '+u+', '+v);
    clearance++;
  }
}
for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
  const [x,z]=at(.15+.2*i,92.7+.2*j);
  assert(Math.abs(W.floor(x,z,17.24)-17.2)<.025&&!W.solid(x,z,17.26,21.4));roof++;
}
console.log(JSON.stringify({mode,journeys,clearance,roof,eyes,stats,costs},null,2));
