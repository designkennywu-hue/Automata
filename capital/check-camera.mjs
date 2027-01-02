import assert from 'node:assert/strict';
import { slideCamera, cameraCollision } from './src/camera-collision.js';
import { freeFlight } from './src/free-flight.js';
import { buildSquare } from './src/square.js';
import { reach } from './src/reach.js';
import { footing } from './src/walk.js';
import { height } from './src/land.js';

const wall={x0:-100,x1:100,y0:0,y1:30,z0:0,z1:.03};
const post={x0:10,x1:10.5,y0:0,y1:12,z0:5,z1:5.5};
const bridge={x0:-10,x1:10,y0:8,y1:8,z0:1,z1:20,tris:[-10,8,1,10,8,1,0,8,20]};
const move=slideCamera({list:()=>[wall,post,bridge]},(x,y,z)=>y);
assert(move([0,4,10],[0,4,-990])[2]>.74);
assert(move([0,4,5],[100,4,5])[0]<10);
assert(move([0,4,5],[0,100,5])[1]<8);
assert(move([0,100,5],[0,-500,5])[1]>8);
assert(move([0,4,30],[0,-500,30])[1]>.71);
const slide=move([0,4,10],[30,4,-20]);
assert(slide[2]>.74 && slide[0]>29);
assert(move([0,4,.01],[0,4,.01])[2]<0);
const cam={x:0,y:4,z:5,yaw:0,pitch:0,dist:0},goal={...cam},keys=new Set(['KeyF','KeyW']);
const fly=freeFlight(cam,goal,keys,()=>({fwd:[0,0,-1],right:[1,0,0]}),()=>0,()=>{},move);
fly.step(.1);
fly.wheel(-160,false);
fly.drag(0,-100);
assert(cam.z>.74 && cam.y>.71);
assert.deepEqual(cam,goal);
console.log('Boost, wheel, drag, thin wall, post, sliding, recovery, bridge and floor passed');
if(process.argv.includes('--city')) {
  const world=buildSquare();
  const land=(x,z)=>Math.max(height(x,z),world.plan.ground.at(x,z)?.y ?? -400);
  console.time('index');
  const W=reach(world,footing(world),land), sweep=cameraCollision(W);
  console.timeEnd('index');
  console.log(W.size);
  for(const [p,d] of [[[0,100,0],[0,-500,0]],[[-1470,-292,1900],[-1470,-500,1900]],[[-1470,-292,1900],[-1470,100,1900]],[[1500,1500,3800],[2207,1500,4507]],[[1500,-280,3800],[1500,-280,2800]]]){
    console.time('move');
    const q=sweep(p,d);
    console.timeEnd('move');
    console.log(p,d,q);
    assert(q.every(Number.isFinite));
    if(p[0]===0) assert(q[1]>=.71 && q[1]<1);
    if(p[1]===-292 && d[1]===-500) assert(q[1]>-320 && q[1]<-300);
    if(p[1]===1500) assert.deepEqual(q,d);
    if(p[1]===-280) assert(q[2]>d[2]);
    if(p[1]<0&&d[1]>0)assert(q[1]<0);
  }
}
