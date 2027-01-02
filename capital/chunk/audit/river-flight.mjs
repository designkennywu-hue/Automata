import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
const scene=await load('monument',8),{world:w,W,B,solid}=scene;
const flight=w.districtTours.find(q=>q.airborne&&q.target==='nrquay');
assert(flight);
const move=scene.cameraCollision(W),pos=p=>[p.x,p.y,p.z],dist=(p,q)=>Math.hypot(...p.map((k,i)=>k-q[i]));
for(const [t,id] of [[0,'rwinside'],[1.6,'rwpad'],[96,'nrquay']])assert(dist(pos(flight.sample(t)),pos(w.shotsExtra[id]))<.001);
let correction=0,speed=0,minimum=1e5,arc=0;
for(const hz of [24,60,120])for(const back of [false,true]){
  let last;
  for(let i=0;i<=flight.duration*hz;i++){
    const t=back?flight.duration-i/hz:i/hz;
    const p=pos(flight.sample(t)),q=move(last||p,p),err=dist(p,q);
    if(err>.01&&i%4===0&&hz===24&&!back)console.log('collision',t,p,err);
    correction=Math.max(correction,err);
    if(hz===120&&!back){
      const step=last?dist(p,last):0;
      speed=Math.max(speed,step*hz);arc+=step;
      const [x,y,z]=p;
      B.select(p);
      for(const b of B.list(x,z)){
        if(y+3<b.y0||y-3>b.y1)continue;
        minimum=Math.min(minimum,solid.nearest(b,p)[0]);
      }
    }
    assert(err<.005,"Flight interrupted at "+t);last=q;
  }
}
console.log('flight metrics',{arc,speed,correction,minimum});
assert(correction<.005&&minimum>.305&&speed<20&&Math.abs(arc-flight.metres)<.04);
