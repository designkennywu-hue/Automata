// Geometry-only light tests. This mirrors the support of LIGHT's cones.
// Do not treat this as brightness, live visibility or timing evidence.
import {json,save,digest,hold,src} from './idle-city-base.mjs';
import assert from 'node:assert/strict';
import './passage-dom.mjs';
import {truth} from './truth.mjs';
hold();
const print=process.argv.includes('--print'),batch=print?'B36':'B31',dir='/tmp/astra-'+batch.toLowerCase()+'/kiln';
const stage=json(dir+'/built.json'),folder=src+'/chunk/shots/city/'+batch;
const {before,after}=json(folder+'/kiln.json');
assert.equal(digest(stage.pages+'/city.html'),after.page);
assert.equal(before.page,stage.control);
process.env.ROOT=stage.root;
const {load}=await import('./load.mjs'),L=await load('city',8),T=truth(L),w=L.world;
const {sin,cos,hypot,PI,tan}=Math,angle=-3.0591533752787794,c=cos(angle),s=sin(angle);
const street=(u,v,y)=>[196.959+c*u+s*v,y,6805.432-s*u+c*v];
const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0);
function beams(D){return Array.from({length:D.length/12},(_,i)=>D.slice(i*12,i*12+12)).filter((l,i)=>i!==3&&i!==4)}
const prior=beams(before.night),test=beams(after.night);
const wide=prior.map(q=>[...q.slice(0,8),0,-1,0,.45]);
function falloff(l,p){
 const delta=p.map((x,i)=>x-l[i]),r=hypot(...delta);
 if(r>=l[3]||r===0)return 0;
 const d=dot(delta,l.slice(8,11))/r;
 const t=Math.min(1,Math.max(0,(d-l[11])/(Math.min(1,l[11]+.35)-l[11])));
 return t*t*(3-2*t)*(1-r*r/(l[3]*l[3]))**2*l[4]/(r*r+l[7]);
}
const banks={prior,wide,trial:test},check=new Map();
function record(key,p){
 if(!check.has(key))check.set(key,{samples:0,prior:prior.map(()=>0),wide:wide.map(()=>0),trial:test.map(()=>0)});
 const r=check.get(key);
 r.samples++;
 for(const [name,ls] of Object.entries(banks))ls.forEach((l,i)=>{if(falloff(l,p)>0)r[name][i]++});
}
const deck=[];
for(let i=-32;i<=920;i++)for(let j=-144;j<=32;j++){
 const [x,_,z]=street(i/8,j/8,12);
 const h=T.ray([x,12,z],[0,1,0],10);
 if(h?.b.name==='deck'){deck.push(h.p);record('deckUnder',h.p);}
}
const [,x,y,z,,yaw,pitch,fov]=stage.terms.find(t=>t.startsWith('paper40-day,')).split(',').map(Number);
const eye=[x,y,z],a=yaw*PI/180,b=pitch*PI/180;
const f=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)],u=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)],r=[cos(a),0,-sin(a)];
for(let j=0;j<240;j++)for(let i=150;i<450;i++){
 const dir=f.map((n,k)=>n+((i+.5-960)*r[k]+(539.5-j)*u[k])*tan(PI*fov/360)/540);
 const q=T.ray(eye,dir.map(n=>n/hypot(...dir)),120);
 if(q?.b.name==='deck')record('paper40',q.p);
}
for(const [k,pos] of [13.493,47.493,81.493].entries()){
 for(let i=-20;i<=20;i++)for(let j=0;j<=12;j++){
  record('lane'+k,street(pos+i/4,-2.75-j/4,10.02));
  record('walk'+k,street(pos+i/4,-1.25+j/4,10.17));
 }
 for(const du of [-8.5,8.5])for(let h=10.2;h<13.2;h+=.1)record('trunkZone'+k,street(pos+du,-1.4,h));
}
for(let i=0;i<=60;i++){
 const p=85+i/4;
 record('exit',street(p,1.65*(1+cos(PI*(p-90)/10)),10.17));
}
save(dir+'/deck.json',deck);
const places=Object.fromEntries(check);
console.log(JSON.stringify(places));
save(folder+'/pools.json',{control:before.page,trial:after.page,places});
for(const k of ['paper40','deckUnder']){
 assert(places[k].samples>15000);
 assert(places[k].wide.some(n=>n>0));
 assert(places[k].trial.every(n=>n===0),'Deck hit '+k);
}
for(const k of ['lane0','lane1','lane2','walk0','walk1','walk2','exit'])
 assert(places[k].trial.some(n=>n>places[k].samples*.5),'Coverage '+k);
