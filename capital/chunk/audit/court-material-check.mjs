// Compare the surface inputs on visible, coincident geometry. This tests
// the data used for projection. Shadows and lighting still need a live pair.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const [variant]=process.argv.slice(2),home='/tmp/astra-b14/probe/';
const read=(k)=>JSON.parse(readFileSync(home+k+'.json'));
const old=read('street'),rev=read(variant),summary={};
for(const [eye,{cam,details:a}] of Object.entries(old)){
 const {cam:c,details:b}=rev[eye];
 assert.deepEqual(cam,c);
 const [s,t]=['street',variant].map(kind=>readFileSync(home+kind+'-'+eye+'.bin'));
 const pairs={},n=s.length/8;
 let total=0,other=0,tags=0,colours=0,matched=0,first=0;
 for(let i=0;i<n;i++){
  const ai=s.readInt32LE(i*4),bi=t.readInt32LE(i*4);
  if(ai<0)continue;
  total++;
  if(bi<0||Math.abs(1/s.readFloatLE((n+i)*4)-1/t.readFloatLE((n+i)*4))>.01){other++;continue}
  const key=ai+'>'+bi;
  const p=pairs[key]??={ai,bi,mesh:b[bi].mesh,old:a[ai].mat,new:b[bi].mat,n:0,near:Infinity,far:0};
  p.n++;
  const m=1/s.readFloatLE((n+i)*4);
  p.near=Math.min(p.near,m);
  p.far=Math.max(p.far,m);
 }
 for(const p of Object.values(pairs)){
  if(p.old[0]!==p.new[0]||p.old[4]!==p.new[4])tags+=p.n;
  else if(p.old.some((v,i)=>v!==p.new[i]))colours+=p.n;
  else matched+=p.n;
 }
 assert.equal(total,other+tags+colours+matched);
 const diffs=Object.values(pairs).filter(p=>p.old.some((v,i)=>v!==p.new[i])).sort((a,b)=>b.n-a.n);
 console.log(eye,total,other,tags,colours,diffs.slice(0,6).map(p=>p.ai+'>'+p.bi+':'+p.n).join(','));
 summary[eye]={total,other,tags,colours,matched,diffs};
}
writeFileSync(home+variant+'-delta.json',JSON.stringify(summary,null,2)+'\n');
