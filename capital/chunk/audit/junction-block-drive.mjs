// T-049. Mirror fleet.start and the twelve body controllers, without the
// browser, rescue, audio, power-up sequence, spawned props or live traffic.
import {join} from 'node:path';
import {repo} from './junction-block-base.mjs';
import assert from 'node:assert/strict';
async function flight(root){
  const {build}=await import(join(repo,'node_modules/esbuild/lib/main.js'));
  const {drones}=await import(join(root,'chunk/drones.mjs'));
  const contents=`export * as sim from '../../drone/src/sim.js';
    export * as vac from '../../drone/src/vacuum.js';
    export * as drop from '../../drone/src/delivery.js';
    export * as taxi from '../../drone/src/taxi.js';
    export * as palm from '../../drone/src/palm.js';
    export * as jet from '../../drone/src/strike.js';
    export * as wing from '../../drone/src/valkyrie.js';
    export * as air from './atmosphere.js';
    export {keepOut} from './hull.js'`;
  const R=await build({stdin:{contents,resolveDir:join(root,'src')},bundle:true,write:false,platform:'node',format:'esm',plugins:[drones('chunk/flat.js')]});
  return import('data:text/javascript;base64,'+Buffer.from(R.outputFiles[0].contents).toString('base64'));
}
export async function launch(L,V,root,drop){
  const {B,W,solid,car,rover,dash,prowl,crawl}=L;
  const {jet,wing,sim,keepOut,air,vac,drop:parcel,taxi,palm}=await flight(root);
  const {p:[x,y,z],yaw:look}=drop,dx=-Math.sin(look),dz=-Math.cos(look);
  const dt=1/120,hull=keepOut(W),out={},roof=B.select(drop.p).roof;
  const h=solid.under(B,x,z,y+.5),low=solid.under(B,x,z,Math.min(y+.45,roof-.5));
  const start=a=>[x,h+a,z];
  const limit=Math.min(roof,B.top)-5;
  let high=Math.max(y,low+32);
  for(const u of [-5,0,15,30,50])for(const v of [-4,0,4])
    high=Math.max(high,solid.under(B,x+dx*u-dz*v,z+dz*u+dx*v,limit)+8);
  const launch=[x,Math.min(high,limit),z];
  assert(Math.abs(h-10.02)<.002&&Math.abs(low-h)<.002);
  function run(key,c,advance){
    const position=()=>key==='scout'?[c.x,c.y,c.z]:[...c.p];
    const first=position();let distance=0,hit=0,settle=0,peakSpeed=0,cuts=0,minGap=3,lo=Infinity,peak=0;
    const seconds=2.75;
    // Vacuum and Delivery expose a contact plane as their origin. Sample
    // their body at 0.15 and 0.35 m above it, while tracking the raw pose.
    const lift=key==='vacuum'?.15:key==='delivery'?.35:0;
    const body=([x,y,z])=>[x,y+lift,z];
    for(let i=-84;i<Math.round(seconds/dt);i++){
      const p=position();B.select(p);
      const s={look,f:+(i>=0),r:0,up:+(i>=0&&(key==='scout'||key==='palm')),jump:false,drop:false,sport:i>=0&&(key==='crawl'||key==='prowl'),
        slide:false,brake:false,low:false,aim:{o:p,d:[dx,0,dz]}};
      advance(c,s,i);
      if(key!=='scout'&&!c.climb){
        const g=solid.block(B,p,c.p,c.v);
        if(g){c.p=g.p;c.v=g.v;if(i<0)settle=Math.max(settle,g.hit||0);else hit=Math.max(hit,g.hit||0)}
      }
      const q=position(),d=q.map((x,k)=>x-p[k]),len=Math.hypot(...d);
      if(len>1e-5&&V.ray(body(p),d.map(x=>x/len),len))cuts++;
      if(i>=0)distance+=len;
      peakSpeed=Math.max(peakSpeed,len/dt);if(i<0)settle=Math.max(settle,c.hit||0);else hit=Math.max(hit,c.hit||0);peak=Math.max(peak,q[1]-h);
      const g=W.floor(q[0],q[2],q[1],.02);
      if(i%10===0)minGap=Math.min(minGap,V.near(body(q))[0]);
      lo=Math.min(lo,q[1]+lift-g);
    }
    const end=position(),net=Math.hypot(...end.map((x,i)=>x-first[i]));
    out[key]={first,end,distance,net,seconds,lift,settle,hit,peakSpeed,cuts,minGap,lo,peak,ok:distance>8&&lo>0&&cuts===0&&hit<1&&end.every(Number.isFinite)};
  }
  run('crawl',crawl.createCrawl(start(crawl.CRAWL.height),[0,0,0],[dx,0,dz]),(c,s)=>crawl.crawl(c,s,B,dt));
  run('prowl',prowl.createProwl(start(prowl.PROWL.stand),[0,0,0],look),(c,s)=>prowl.prowl(c,s,B,dt));
  for(const [key,ctor,ride,go] of [
    ['rover',rover.createRover,rover.ROVER.ride,rover.rove],
    ['dash',dash.createDash,dash.DASH.ride,dash.dash],
    ['car',car.createCar,car.RIDE,car.driveCar]
  ])run(key,ctor(start(ride),[0,0,0],look),(c,s)=>{go(c,s,B,[],dt);if(key==='rover')rover.wheels(c,B,dt)});
  const g=W.floor(x,z,y+.3),scout=sim.create(x,g+sim.TUNE.clear,z);
  scout.ground=g;scout.yaw=look;
  run('scout',scout,(c,s,i)=>air.step(c,s,hull,dt,(i+84)*dt));
  run('strike',jet.createStrike([x,Math.min(roof-5,low+45),z],[dx*jet.STRIKE.start,0,dz*jet.STRIKE.start],look,false),
    (c,s,i)=>{c.fuel=1;c.empty=false;jet.glide(c,{look,tilt:0,boost:i>=0,brake:false,mega:false,ultra:false},B,dt,air.windAt(...c.p,(i+84)*dt))});
  const v=wing.createValkyrie(launch,look,[0,0,0],false);
  v.flex=0;run('valkyrie',v,(c,s,i)=>wing.flyValkyrie(c,{look,tilt:0,power:i>=0,brake:false},B,dt));
  let state=8;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const t=taxi.createTaxi(start(taxi.TAXI.ride),[0,0,0],look-2.5);t.home=start(0);
  run('taxi',t,(c,s)=>taxi.driveTaxi(c,s,B,[],dt,rnd));
  run('palm',palm.createPalm(start(palm.PALM.clear),[0,0,0],look,true),(c,s)=>palm.flyPalm(c,s,B,dt));
  run('delivery',parcel.createDelivery(start(0),[0,0,0],look-2.5),(c,s)=>parcel.deliver(c,s,B,[],dt,rnd));
  const vacuum=vac.createVacuum(start(0),{yaw:look-2.45});
  vac.scatter(vacuum,B,1500,rnd);
  run('vacuum',vacuum,(c,s)=>vac.drive(c,s,B,[],dt));
  return out;
}
