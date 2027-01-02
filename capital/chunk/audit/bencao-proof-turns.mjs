// Optional map of possible stationary half turns. It is a geometric
// screen for choosing waypoints, separate from the actual motion trials.
import {dir,site,verify,write} from './bencao-proof-stage.mjs';
verify();
process.env.ROOT=site;process.env.TMPDIR=dir;
const {load}=await import('./load.mjs'),L=await load('city',8),{B,prowl:P,world:w}=L;
const f=w.interiors.find(t=>t.type==='herbalist'),H=f.y+f.upperFloor;
const report=[];
for(const [id,left,right,back,front,heading] of [
 ['double',-2.96,-1.18,-11.52,-10.3,90],['single',1.8,2.43,-11.04,-10.84,-90],
 ['loggia',-.32,.58,-1.18,-.61,180],['wash',-.2,.51,-13.24,-11.74,0]
]){
  function free(x,z,theta){
    const a=f.a+theta*Math.PI/180;
    return ![.62,-.45].some(off=>P.wall(B,[x-Math.sin(a)*off,H+.75,z-Math.cos(a)*off],.40,H));
  }
  function arc(x,z,way){
    for(let i=0;i<=180;i+=5)if(!free(x,z,heading+i*way))return i;
    return 181;
  }
  for(const way of [-1,1]){
    let best=0,place,pass=[],tried=0;
    for(let v=back;v<front;v+=.02)for(let u=left;u<right;u+=.02){
      const [x,z]=f.at(u,v);B.select([x,H+.72,z]);
      const r=arc(x,z,way);tried++;
      if(r>best){best=r;place=[u,v]}
      if(r===181)pass.push([u,v]);
    }
    report.push({id,way,tried,heading,best,place,pass});
    console.log(id,way,best,place,pass.length,pass[Math.floor(pass.length*.5)]);
  }
}
write(dir+'/turns.json',report);
