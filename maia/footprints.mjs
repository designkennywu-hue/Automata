// Read seed 8 from the existing offline audit interface. Export only map data.
// No page, camera, rendering or game changes. Run at project root.
import {writeFileSync} from 'node:fs'
import {load} from '../capital/chunk/audit/load.mjs'
for (const id of ['town','oldtown','city','monument']){
 const {world:w}=await load(id,8)
 const outline={id,seed:8,map:w.map,places:w.places.map(p=>p.slice(0,3)),plots:w.log?.plots?.map(row=>row.slice(0,5)),sites:w.interiors?.map(({x,z,title})=>[x,z,title]),raw:[]}
 console.log(id, Object.keys(w.map),w.places.map(p=>p[0]).join(' • '),w.log?.plots?.length, w.homes?.length, Object.keys(w.homes?.[0]??{}),Object.keys(w.filler??{}).slice(0,5),Object.keys(w.P?.[0]??{}))
 // Plan rectangles use only the existing structural box records, with the
 // project overlap audit thresholds. Retain dimensions and angle in plan.
 const D=w.data
 for(const row of w.draws){
  if(row.tenant||row.mover||row.mesh!=='box')continue
  for(let n=row.first;n<row.first+row.count;n++){
   const i=n*12,f=D[i+7],b=D[i+4],d=D[i+6]
   if(f&(32|256|1024|2048|4096|8192) || ![0,1,2,9].includes(f&15) || D[i+1]<-800 || D[i+5]<3 || Math.min(b,d)<4 || Math.max(b,d)>165)continue
   outline.raw.push([D[i],D[i+2],D[i+3],b,d])
  }
 }
 console.log('stock',outline.raw.length,JSON.stringify(outline.sites?.slice(0,6)))
 writeFileSync('capital/old/stage-sources/B60-study/'+id+'.flat',JSON.stringify(outline))
}
