// Check geometric support and irradiance before changing a bulb. Neither
// includes surface materials, shadowing or exposure. Judge the actual lane
// using matched flight pictures, especially just ahead of each eye.
import {json,save} from './idle-city-base.mjs';
import assert from 'node:assert/strict';
const folder='/tmp/astra-b36/kiln',line=json(folder+'/old.json');
const prior=json('chunk/shots/city/B31/kiln.json').after.night;
const c=Math.cos(-3.0591533752787794),s=Math.sin(-3.0591533752787794);
const local=([x,y,z])=>[(x-196.959)*c-(z-6805.432)*s,y,(x-196.959)*s+(z-6805.432)*c];
const unit=(x,y,z)=>[x,y,z].map(t=>t/Math.hypot(x,y,z));
const old=i=>{
 const p=prior.slice(12*i,12*i+12);
 return {pos:local(p),r:p[3],power:p[4],pad:p[7],aim:[c*p[8]-s*p[10],p[9],s*p[8]+c*p[10]],cut:p[11]};
};
function flux({pos,r,power,pad,aim,cut},q,normal=[0,1,0]){
 const x=q[0]-pos[0],y=q[1]-pos[1],z=q[2]-pos[2],r2=x*x+y*y+z*z;
 if(r2>=r*r||!r2)return 0;
 const l=Math.sqrt(r2),d=(x*aim[0]+y*aim[1]+z*aim[2])/l;
 const a=Math.min(1,Math.max(0,(d-cut)/(Math.min(1,cut+.35)-cut)));
 const face=normal?Math.max(0,-(x*normal[0]+y*normal[1]+z*normal[2])/l):1;
 return a*a*(3-2*a)*power*(1-r2/(r*r))**2*face/(r2+pad);
}
const roof=json('/tmp/astra-b31/kiln/deck.json').map(local);
const original=old(2),lit=old(4);
const ground=u=>[u,10.17,u>100?0:1.65*(1+Math.cos(Math.PI*(u-90)/10))];
const positions=[78,81,85,90,95,100,105,110,115,120];
const lane=(q)=>positions.map(x=>+flux(q,ground(x)).toFixed(3));
const trials=[];
for(const [reach,power,du,dv,cut,pad] of [[52,2600,3.3,2.15,.355,720],[51,2000,3,2.6,.43,480],[53,2400,3.9,1.3,.46,660],[50,2250,4,1.8,.52,660],[54,2900,3.4,1,.45,870],[54,2850,3,2.6,.35,800],[29,360,16,5,.4,11],[40,900,12,4,.42,50],[48,1450,15,4,.55,70],[48,1610,17,4,.39,225],[54,1850,16,4,.31,320],[52,1850,14,4,.14,430]]){
 const q={...original,r:reach,power,aim:unit(du,-8.1,dv),cut,pad};
 const spill=roof.filter(p=>flux(q,p,null)>0).length;
 const r={reach,power,du,dv,cut,pad,spill,lane:lane(q)};
 trials.push(r);
}
const sign=[36.48,13.21,10.77];
const goods=Object.values(line.core).filter(f=>f.idx>=106512&&f.idx<106533);
assert.equal(goods.length,21);
const targets={kiln:[[38.5,11,9.68],[0,0,-1]],counter:[[43.2,11.2,9.01]],back:[[41.1,11.5,10.7],[0,0,-1]],board:[sign,[0,0,-1]],first:[[37.4,11,7.6]],last:[[41,11,7.6]]};
function studio(q){
 const r=goods.map(p=>flux(q,[p.u,p.y+p.d[5],p.v]));
 return {min:+Math.min(...r).toFixed(3),max:+Math.max(...r).toFixed(3),dark:r.filter(x=>x<=.001).length,
  ...Object.fromEntries(Object.entries(targets).map(([key,[p,n]])=>[key,+flux(q,p,n).toFixed(3)]))};
}
const light={...lit,pos:[39.411,12.31,7.583],aim:unit(.18,-1.34,.34),cut:-.96,power:56,pad:5.8};
const report={prior:lane(original),positions,trials,oldShop:studio(lit),newShop:studio(light),light,deckSize:roof.length};
console.log('positions',positions.join(),'prior',report.prior.join());
for(const t of trials)console.log(t.power,t.spill,t.lane.join());
console.log(report.oldShop,report.newShop);
assert.equal(roof.length,35921);
assert(report.oldShop.dark>0&&report.newShop.dark===0);
save(folder+'/probes.json',report);
