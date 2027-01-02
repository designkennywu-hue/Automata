// Out and back with the private page's normal Palm physics. No position writes.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {json,hold,save,digest,src} from './idle-city-base.mjs';
import {truth} from './truth.mjs';
import './passage-dom.mjs';
const post=process.argv.includes('--post'),opening=process.argv.includes('--opening');
const build=json(post?'/tmp/astra-b30/keeper/built.json':opening?'/tmp/astra-b29/keeper/built.json':'/tmp/astra-b28/blocks/built.json'),prev=json('/tmp/astra-b27/frame/clearance.json');
hold();assert.equal(digest(build.pages+'/city.html'),build.hash);
process.env.ROOT=build.root;
const palm=join(build.folder,'drone/src/palm.js');
assert.equal(digest(palm),digest(join(src,'../drone/src/palm.js')));
const {createPalm,PALM,flyPalm}=await import(palm);
const {load}=await import('./load.mjs'),L=await load('wall',8),{B,W}=L,G=truth(L);
const {min,max,sin,cos,hypot,abs,PI}=Math,origin=[154,10.85,5310.4];
const loc=p=>p.map((x,i)=>x-origin[i]),global=p=>p.map((x,i)=>x+origin[i]);
const clamp=(x,a)=>max(-a,min(a,x)),dist=([x,y,z],b)=>hypot(max(0,b.x-x,x-b.X),max(0,b.y-y,y-b.Y),max(0,b.z-z,z-b.Z));
const takeoff=global([.61,.74+PALM.clear,5.30]);
assert(abs(W.floor(takeoff[0],takeoff[2],takeoff[1],.02)-11.59)<.001);
const body=[...prev.body.seated,...prev.body.standing],radius=.22;
const rows=[];
for(const hz of [120,60]){
 const c=createPalm([...takeoff],[0,0,0],PI/2,true);
 let ticks=0,cross=[],left=false,events=[],travel=0,person=Infinity,mesh=Infinity,hit=0,worst=0,touchdown=0;
 const track=[];
 for(const [step,[x,y,z]] of [[.61,1.85,5.3],[.61,1.85,5.425],[-2,1.85,5.425],[.61,1.85,5.425],[.61,1.85,5.3],[.61,.74,5.3]].entries()){
  for(let j=0;j<=hz*10;j++){
   const [u,h,v]=loc(c.p),old=[...c.p];
   let f=clamp((u-x)*.31+c.v[0]*.075,.115),r=clamp((v-z)*.31+c.v[2]*.075,.095);
   // Small stick deflections engage the stock position hold. Use short
   // taps above its dead zone to move the last few centimetres.
   const mag=hypot(f,r);
   if(mag>0&&mag<.051){
    const tap=ticks%12<Math.round(12*mag/.056)?.056/mag:0;
    f*=tap;r*=tap;
   }
   const up=step===5?-.40:clamp((y-h)*.59-c.v[1]*.04,.26);
   B.select(c.p);
   flyPalm(c,{f,r,up,look:PI/2,sport:false,flip:false},B,1/hz);ticks++;
   const pos=loc(c.p),[U,H,V]=pos;
   if(c.event)events.push([ticks,c.event]);
   if(U<-1.9)left=true;
   if((U-.17)*(u-.17)<0)cross.push({ticks,step,pos});
   if(ticks%6===0)track.push([ticks,...pos]);
   const move=hypot(...old.map((t,i)=>t-c.p[i]));travel+=move;worst=max(worst,move);
   // Palm records its vertical landing speed as a contact. Check it
   // separately only at the original desktop, on the final descent.
   if(c.event==='land'){
    assert(step===5&&c.landed&&abs(H-.74-PALM.clear)<.001&&c.hit>0&&c.hit<.5);
    touchdown=c.hit;
   }else hit=max(hit,c.hit||0);
   if(H>=1.05){
    const [d]=G.near(c.p);
    person=min(person,...body.map(b=>dist(pos,b)-radius));
    mesh=min(mesh,d-radius);
   }
   assert([U,H,V].every(Number.isFinite)&&mesh>0&&person>0,'Clearance '+JSON.stringify({step,pos,mesh,person}));
   if(step===5?c.landed:j>hz*1.5&&hypot(U-x,V-z,H-y)<.045&&hypot(...c.v)<.085)break;
   if(j===hz*10)throw Error(JSON.stringify({step,pos,velocity:c.v,hit,events:events.slice(-4)}));
  }
 }
 const error=hypot(...c.p.map((t,i)=>t-takeoff[i]));
 assert(touchdown>0);
 const result={hz,ticks,cross,left,events,travel,person,mesh,worst,hit,touchdown,landed:c.landed,error,finish:loc(c.p)};
 console.log(JSON.stringify(result));
 assert(left&&cross.length===2&&c.landed&&error<.10&&person>worst/2&&mesh>worst/2&&hit===0);
 rows.push({...result,track});
}
save(join(src,'chunk/shots/wall',post?'B30':opening?'B29':'B28','palm.json'),{build:build.hash,physics:digest(palm),radius,rows});
