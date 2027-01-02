import assert from 'node:assert/strict';
import {createCar,driveCar,RIDE} from './src/car.js';
import {createDash,dash,rollers,DASH} from './src/dash.js';
import {createRover,rove,wheels,ROVER} from './src/rover.js';
import {createProwl,prowl,feet,PROWL} from './src/prowl.js';
import {createCrawl,crawl,limbs,CRAWL} from './src/crawl.js';
import {ramp} from './src/terrain.js';
import {canyon} from './src/canyon.js';

const kit={boxes:[],mesh(){}};
canyon(kit);
const machines=[
  [createCar,driveCar,()=>{},RIDE],
  [createDash,dash,rollers,DASH.ride],
  [createRover,rove,wheels,ROVER.ride],
];
const fast={look:0,f:1,r:0,sport:true};
const dt=1/120;
for(const [make,drive,animate,ride] of machines) {
  const frame=(c,boxes,input=fast,steps=2)=>{
    for(let i=0;i<steps;i++) drive(c,input,boxes,[],dt);
    animate(c,boxes,dt*steps);
    assert.ok([...c.p,...c.v,c.pitch,c.roll].every(Number.isFinite));
  };
  for(const [land,z0,distance,steps] of [
    [(x,z)=>100+.22*z,0,350,2],
    [(x,z)=>30+18*Math.cos(z/57),50,320,4],
    [(x,z)=>21+3*Math.sin(-z/15)+.22*x,0,350,1],
    [(_,z)=>kit.boxes.land(309,z),423,885,2]
  ]) {
    // A longitudinal slice of the actual canyon isolates terrain from spires.
    const boxes=Object.assign([],{land});
    const c=make([0,land(0,z0)+ride,z0]);
    for(let t=0;c.p[2]>z0-distance;t+=steps*dt) {
      assert.ok(t<60);
      frame(c,boxes,fast,steps);
      assert.ok(c.grip);
      const gap=c.p[1]-land(c.p[0],c.p[2])-ride;
      assert.ok(Math.abs(gap)<.12,make.name+' body gap '+gap);
      const gaps=c.legs.map(({foot:[x,y,z]})=>Math.abs(y-land(x,z)));
      assert.ok(Math.min(...gaps)<.04,make.name+' floating wheels '+gaps);
    }
  }
  const ramps=[...ramp('z',-20,-26,-6,6,3.6), ...ramp('z',-32,-26,-6,6,3.6)];
  const c=make([0,ride,0]);
  let peak=0;
  for(let i=0;i<250 && c.p[2]>-42;i++){
    frame(c,ramps);
    peak=Math.max(peak,c.p[1]);
    assert.equal(c.bump,0);
  }
  assert.ok(peak>3.5 && c.p[2]<-42 && c.p[1]<ride+.1);
  // A discontinuity is a real fall. Active suspension must not snap to it.
  const cliff=Object.assign([],{land:(_,z)=>z>-15?6:0});
  const drop=make([0,ride+6,0]);
  let airborne=false;
  for(let i=0;i<220;i++){
    frame(drop,cliff);
    if(drop.p[2]<-16 && !drop.grip && drop.p[1]>4) airborne=true;
  }
  assert.ok(airborne && drop.grip && drop.p[1]<ride+.1);
  if(make!==createCar) {
    const hill=Object.assign([],{land:(_,z)=>8+.1*z});
    const jump=make([0,ride+8,0]);
    for(let i=0;i<42;i++)frame(jump,hill,{...fast,f:0,jump:true});
    let highest=0;
    for(let i=0;i<170;i++){
      frame(jump,hill,{...fast,f:0});
      highest=Math.max(highest,jump.p[1]-8-ride);
    }
    assert.ok(highest>1 && jump.grip);
  }
  console.log(make.name,'passed grades, crests, banks, ramps and landings.');
}
const hills=Object.assign([],{land:(x,z)=>15+Math.sin(z/10)*2+x*.13});
hills.list=()=>hills;
for(const [make,step,animate,height] of [[createProwl,prowl,feet,PROWL.stand],[createCrawl,crawl,limbs,CRAWL.height]]){
  const c=make([0,15+height,0]);
  for(let i=0;i<540;i++){
    for(let j=0;j<2;j++) step(c,fast,hills,dt);
    animate(c,hills,2*dt,i/60);
    if(i<40)continue;
    const h=c.p[1]-hills.land(c.p[0],c.p[2]);
    assert.ok(c.grip && Math.abs(h-height)<.2,make.name+' height '+h);
  }
  assert.ok(c.p[2]<-60);
  console.log(make.name,'passed curved hills.');
}
