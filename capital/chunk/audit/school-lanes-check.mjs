// B23. Compare frozen layouts and drive the real light update through
// the three native lenses. White diffuse receivers, not a GPU picture.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {ready,json,save} from './school-court-base.mjs';
import {file} from './school-lanes-stage.mjs';
import {truth} from './truth.mjs';
import {cameras} from './audit-cameras.mjs';
ready();
const trial=process.argv.find(t=>t.startsWith('--trial='))?.slice(8);
const {folder,root,before,source,views}=trial?{...json(file),...json(trial)}:json(file);
if(trial)await import('./passage-dom.mjs');
const old=process.argv.includes('--control'),digest=d=>createHash('sha256').update(d).digest('hex');
if(!old&&!trial)execFileSync(process.execPath,[process.argv[1],'--control'],{stdio:'inherit'});
process.env.ROOT=old?source:root;
const {load}=await import('./load.mjs'),L=await load('city',8),{world:w,W}=L;
const {min,max,sin,cos,hypot,PI}=Math,shots=cameras(w,'city'),b=w.schoolLanes;
const snap=w.data.slice(),bank=w.lights.slice(),shift=b?.parts.length??0;
const start=old?0:b.off/4,n=old?0:192;
if(b){
 for(const [k,v] of Object.entries(b.changed)){
   const j=+k*12;
   assert.deepEqual(Array.from(snap.subarray(j,j+7)),v.slice(0,7));
   snap.set(v,j);
 }
 snap.copyWithin(b.first*12,(b.first+shift)*12);
}
const omit=()=>digest(Buffer.concat([Buffer.from(bank.buffer,0,start*4),Buffer.from(bank.buffer,(start+n)*4)]));
const stamp=t=>digest(JSON.stringify(t));
const report={legacy:digest(Buffer.from(snap.buffer,0,snap.byteLength-shift*48)),shots:stamp(shots),
 plots:stamp(w.log.plots),shops:stamp(w.retail),gates:stamp(w.T.P[32].publicPark.gates),
 traffic:stamp([w.traffic.tables,w.traffic.movers]),draws:w.draws.length,banks:[omit()]};
const stats={},states={},trips=json(join(folder,'walks.json'));
const V=old?null:truth(L,[],true),ray=(...q)=>V.ray(...q);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const probes={
 schoolLane:[[169.4,7741],[169.4,7729],[169.4,7714],[163.56,7740,-1,0],[174.91,7711,1,0]],
 schoolGreen:[[111.4,7637],[112.2,7629],[113.5,7614],[113.1,7631,1,0],[112.6,7626,-1,0]],
 schoolBend:[[231,7588.6],[247.8,7588.6],[234,7592.3],[234,7594.1,0,1],[231,7587.1,0,-1]]
};
function incident(p,N,rows){
 let direct=0,clear=0;
 for(const r of rows){
   const d=p.map((t,i)=>t-r[i]),dist=hypot(...d);
   if(dist>=r[3])continue;
   const dir=d.map(t=>t/dist),a=r[11],b=min(1,a+.35),t=min(1,max(0,(dot(dir,r.slice(8,11))-a)/(b-a)));
   const c=max(0,-dot(dir,N))*t*t*(3-2*t)*(1-(dist/r[3])**2)**2/(dist*dist+r[7])/PI*dot(r.slice(4,7),[.2126,.7152,.0722]);
   direct+=c;
   if(c&&!ray(r.slice(0,3),dir,dist-.04))clear+=c;
 }
 return [+direct.toFixed(5),+clear.toFixed(5)];
}
for(const name of ['schoolLane','schoolLaneNight','schoolGreenNight','schoolBendNight','schoolBend','tlSeat-night','schoolairNight','schoolGreen','schoolLaneNight','schoolLane']){
 const c=shots[name],{x,y,z,dist}=c,a=c.yaw*PI/180,p=c.pitch*PI/180,night=name.endsWith('Night')||name.endsWith('-night');
 const eye=[x+dist*cos(p)*sin(a),y+dist*sin(p),z+dist*cos(p)*cos(a)];
 if(views[name])assert.deepEqual(c,views[name]);
 w.air({sky:night?.55:1.75,windows:night?1:.06},{},eye,.2);
 w.lamps(eye,(at,data)=>bank.set(data,at/4));report.banks.push(omit());
 if(old)continue;
 const lens=name.replace('Night','');
 const rows=b.active.map((id,i)=>{
   const q=Array.from(bank.slice(start+12*i,start+12*(i+1)));
   assert.deepEqual(q,Array.from(Float32Array.from(b.lamp.find(t=>t.name===id).r)));
   return q;
 });
 if(!night||!probes[lens]){assert(bank.slice(start,start+n).every(v=>!v));continue;}
 if(stats[lens]){assert.deepEqual(states[lens],b.active);continue;}
 states[lens]=b.active.slice();
 assert(rows.length>=4);
 const actual=L.dropSpot({W,land:W.ground,cam:c,eye});
 assert.deepEqual(actual.p,eye);
 const [gap]=V.near(eye);assert(gap>.6);
 const focus=ray(eye,[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)],400);
 assert((focus?.t??400)>2.5);
 const samples=probes[lens].map(([x,z,dx=0,dz=0])=>{
   const o=[x,11.79,z],v=dx||dz?[dx,0,dz]:[0,-1,0],q=ray(o,v,16);
   assert(q,[lens,x,z].join('/'));
   const target=o.map((t,j)=>t+q.t*v[j]);
   return {target,mesh:q.b.name,material:q.b.mat,energy:incident(target,v.map(v=>-v),rows)};
 });
 stats[lens]={active:rows.length,gap,focus:focus?.t??null,samples};
 console.log(lens,rows.length,samples.map(t=>t.energy));
}
const base=join(folder,'lanes-control.json');
if(old){save(base,report);process.exit(0)}
if(trial){
 const cmp=json(join(json(file).folder,'lanes-test.json'));
 for(const k of ['stats','states'])assert.deepEqual(k==='stats'?stats:states,cmp[k],k);
 assert.deepEqual(b.roofs,cmp.roofs);
 save(join(folder,'lanes-replay.json'),{stats,states});
 console.log('All receivers, active fixtures, focus ranges and roof silhouettes match B23');
 process.exit(0);
}
const cmp=json(base),draws=report.draws-cmp.draws;
console.log('Draw ranges added',draws,'new pieces',shift,'recoloured',Object.keys(b.changed).length);
assert(draws>0&&draws*4<=60);
for(const k in cmp)if(k!=='draws')assert.deepEqual(report[k],cmp[k],k);
assert.equal(b.roofs.length,30);assert.equal(new Set(b.roofs.map(t=>t.profile)).size,3);
assert.equal(new Set(b.lamp.map(t=>t.name)).size,b.lamp.length);
assert.equal(trips.errors.length,0);
const previous=json(join(before,'walks.json'));
// The new 22 mm edging crosses just one old sample. The vinyl
// threshold is untouched, so the measured worst upward step decreases.
const lp='bay-1121-75950',step=previous.doors[lp].rise-trips.doors[lp].rise;
assert(Math.abs(step-.022)<.00001);
const edgeChange={shop:lp,prior:previous.doors[lp].rise,current:trips.doors[lp].rise};
previous.doors[lp].rise=trips.doors[lp].rise;
for(const key of ['doors','gates','approach','new','rim'])assert.equal(stamp(trips[key]),stamp(previous[key]),key);
for(const k in stats){
 const e=stats[k].samples;
 assert(e.slice(0,3).every(t=>t.energy[0]>.05),k+' floor');
 assert(e.slice(3).every(t=>t.energy[0]>.015),k+' wall');
}
save(join(folder,'lanes-test.json'),{report,draws,stats,states,edgeChange,lights:b.lamp.length,roofs:b.roofs,
 changed:Object.keys(b.changed).length,shift,solid:b.parts.filter(t=>t.solid).length});
console.log('Matched plots, leases, gates, traffic, cameras, original sizes and other lights');
