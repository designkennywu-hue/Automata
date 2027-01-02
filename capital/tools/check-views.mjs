// node tools/check-views.mjs set ... — preflight fixed, zero-distance capture positions in the built world.
import cameras from '../cameras.json' with {type:'json'};
import {buildSquare} from '../src/square.js';
import {reach} from '../src/reach.js';
import {footing} from '../src/walk.js';
import {height} from '../src/land.js';
const world=buildSquare(),W=reach(world,footing(world),(x,z)=>Math.max(height(x,z),world.plan.ground.at(x,z)?.y??-320));
const failures=[],seen=new Set();
for(const set of process.argv.slice(2))for(const [id,[x,y,z,d,yaw,pitch,fov,hour]] of Object.entries(cameras.sets[set])){
  const key=[x,y,z].join();
  if(d||seen.has(key))continue;
  seen.add(key);
  const good=(x,z)=>!W.solid(x,z,y-.24,y+.24);
  if(good(x,z))continue;
  let free;
  outer:for(let r=1;r<=50;r++)for(let theta=0;theta<6.28;theta+=.4){
    const u=Math.round(x+r*Math.cos(theta)),v=Math.round(z+r*Math.sin(theta));
    if(good(u,v)&&good(u-1,v)&&good(u+1,v)&&good(u,v-1)&&good(u,v+1)){free=[u,v];break outer}
  }
  failures.push({id,x,y,z,free});
}
console.log(JSON.stringify({checked:seen.size,hits:failures.length,first:failures.slice(0,20)}));
if(failures.length||!seen.size)process.exitCode=1;
