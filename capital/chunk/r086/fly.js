import {grid} from './geometry.js'
export function move(c,solids,dx,dy,dz,land=false,walking=false){
 const n=Math.ceil(Math.hypot(dx,dy,dz)/.12),[l,f,r,b]=grid.bounds
 function hit(x,y,z){
  if(x<l+.3||x>r-.3||z<f+.3||z>b-.3||y<.32||y>258)return true
  return solids.some(o=>{
   if(y<o[1]-(walking||land?.15:.26)||y>o[4]+(walking||land?1.46:.26))return false
   let X=x,Z=z
   if(o.length>6){let [, , , , , ,cx,cz,C,S]=o;X=cx+C*(x-cx)+S*(z-cz);Z=cz-S*(x-cx)+C*(z-cz)}
   return X>=o[0]-.26&&X<=o[3]+.26&&Z>=o[2]-.26&&Z<=o[5]+.26
  })
 }
 // Only land if the full standing volume is clear and no roof is crossed.
 if(land){
  for(let i=0;i<=n;i++)if(hit(c.x,c.y+dy*i/(n||1),c.z))return false
  c.y+=dy;return true
 }
 for(let i=0;i<n;i++){
  if(!hit(c.x+dx/n,c.y,c.z))c.x+=dx/n
  if(!hit(c.x,c.y+dy/n,c.z))c.y+=dy/n
  if(!hit(c.x,c.y,c.z+dz/n))c.z+=dz/n
 }
}
