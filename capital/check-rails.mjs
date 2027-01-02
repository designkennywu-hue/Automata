import assert from 'node:assert/strict';
import {buildSquare} from './src/square.js';
import {footing} from './src/walk.js';
import {reach} from './src/reach.js';
import {height} from './src/land.js';
import {grounds} from './src/ground.js';
import {createRover,rove,wheels,ROVER} from '../drone/src/rover.js';
import {createDash,dash,rollers,DASH} from '../drone/src/dash.js';
import {bar,under} from '../drone/src/solid.js';
import {planDeep} from './src/canalcity.js';
import {PLAN} from './src/city.js';

const world=buildSquare(), H=planDeep(PLAN.canal,PLAN.floor).H;
const W=reach(world,footing(world),(x,z)=>Math.max(height(x,z),world.plan.ground.at(x,z)?.y??-320));
const B=grounds(W);
let impacts=0;
for(const road of [H.W,H.E,H.M]) {
  const s=road.len*.25, y=H.high(road,s)+.03;
  for(const side of [-1,1]) {
    const [x,z]=H.at(road,s,side*(road.half-.18));
    const [u,v]=H.at(road,s,side*(road.half-6));
    const yaw=Math.atan2(u-x,v-z), nx=-Math.sin(yaw),nz=-Math.cos(yaw);
    assert(W.solid(x,z,y+.3,y+.6),road.name+' wall');
    assert(!W.solid(x,z,y+4.5,y+5),road.name+' overhead');
    assert(B.list(x,z).some(b=>b.barrier && bar(b,x,z,.2,y+.3,y+.7)));
    assert(Math.abs(under(B,u,v,y+.4)-y)<.14);
    for(const [create,step,show,P] of [[createRover,rove,wheels,ROVER],[createDash,dash,rollers,DASH]]) {
      const c=create([u,y+P.ride,v],[P.boost*nx,0,P.boost*nz],yaw);
      let bump=0;
      for(let i=0;i<90;i++) {
        step(c,{f:1,r:0,sport:true},B,[],1/120);
        if(i%2) show(c,B,1/60);
        bump=Math.max(bump,c.bump);
        assert((c.p[0]-x)*nx+(c.p[2]-z)*nz<0 && c.p[1]>y-.5,road.name+' escaped '+c.p);
      }
      assert(bump>3,'no impact');
      impacts++;
    }
  }
}
console.log({impacts,barriers:world.plan.barriers.length});

// Sample the actual collision grid across the complete underpass, including
// sections just outside either wall. A clear plan alone cannot prove this.
const D=planDeep(PLAN.canal,PLAN.floor);
let samples=0, reported=0;
const blocked=[];
for(const {p,half} of D.roads) for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,len=Math.hypot(dx,dz);
  for(let j=0;j<len;j+=2) {
    const u=x+j*dx/len,v=z+j*dz/len;
    if(Math.abs(v-D.canal(u))>140) continue;
    for(const off of (half>10 ? [-8.55,-5.25,-2,2,5.25,8.55]:[-5.25,-2,2,5.25])){
      const a=u-off*dz/len,b=v+off*dx/len,y=D.level+.15;
      samples++;
      if(Math.abs(a-2414)<13 && Math.abs(b-4778)<55) reported++;
      const hit=B.list(a,b).find(q=>bar(q,a,b,1.3,y+.25,y+4.2));
      const ground=under(B,a,b,y+.15);
      if(hit || Math.abs(ground-y)>.2) blocked.push([a,b,hit?.y1,ground]);
    }
  }
}
console.log({samples,reported,blocked:blocked.length});
assert(reported>150);
assert.equal(blocked.length,0,JSON.stringify(blocked.slice(0,6)));
