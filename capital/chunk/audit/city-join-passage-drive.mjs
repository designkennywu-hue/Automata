// Reuse the original B21 candidate builder and the B15 native Prowl loop
// verbatim. Feed them the joined world and remapped jamb. No staged writes.
import {Box3,Triangle,Vector3} from 'three';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frame} from './passage-model.mjs';
const slice=(file,from,to)=>{
 const s=readFileSync(new URL(file,import.meta.url),'utf8'),i=s.indexOf(from),j=s.indexOf(to,i+1);
 assert(i>0&&j>i,'Recheck '+file);
 return s.slice(i,j);
};
export function drive(L,change,triangles,replayPilot=true){
 const nearby=slice('passage-city-drive.mjs','const report=','const original=read');
 const body=slice('passage-check.mjs','const cargo=',"write(dir+'/local.json'");
 assert(nearby.includes('embedded.intersectsTriangle')&&body.includes('if(loaded)cargo(p,r,many)'));
 const replay=new Function('L','Box3','Vector3','Triangle','assert','frame','change','triangles','replayPilot',`
   const {world:w,VERT:V,INDEX:I,MESH}=L,{paths}=change;
   ${nearby}
   function run({prowl:P,B,W}){
     const {hypot,min,atan2}=Math,last=new WeakMap();
     const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
     function check(ok,...args){if(!ok)report.issues.push(args)}
     ${body}
   }
   triangles(nearby);if(replayPilot)run(L);return report;`);
 return replay(L,Box3,Vector3,Triangle,assert,frame,change,triangles,replayPilot);
}
