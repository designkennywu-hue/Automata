// Local body motion checks against the private Wall scene. Real controllers,
// without the live keyboard, GPU, audio, streamed traffic or trailer loading.
import {join} from 'node:path';
export async function vehicles({B,solid,W,car,rover,dash,prowl,crawl},V,src,station=false){
  const load=f=>import(join(src,'../drone/src/',f+'.js'));
  const [sim,jet,wing,{keepOut}]=await Promise.all([load('sim'),load('strike'),load('valkyrie'),import(join(src,'src/hull.js'))]);
  const dt=1/120,look=Math.PI/2,hull=keepOut(W),out={};
  // A straight crossing from east to west, beneath the winch on exit.
  // Head along -X. The surface normals, suspension and drawn rails remain.
  const start=h=>[station?172.3:108,10.14+h,6360-1106];
  function run(key,c,seconds,advance){
    const position=()=>key==='scout'?[c.x,c.y,c.z]:[...c.p];
    const first=position();let distance=0,hit=0,settle=0,peakSpeed=0,cuts=0,minGap=Infinity,lo=Infinity,peak=0;
    for(let i=key==='crawl'?-120:0;i<Math.round(seconds/dt);i++){
      const p=position();B.select(p);
      const s={look,f:i<0?0:key==='car'?Math.max(0,Math.min(.3,(12-c.u)*.2)):1,r:0,up:0,jump:false,drop:false,sport:false,slide:false,brake:false,low:true,
        aim:{o:p,d:[-1,.03,0]}};
      advance(c,s,i);
      if(key!=='scout'&&!c.climb){
        const g=solid.block(B,p,c.p,c.v);
        if(g){c.p=g.p;c.v=g.v;hit=Math.max(hit,g.hit||0)}
      }
      if(i<0){settle=Math.max(settle,c.hit||0);continue}
      const q=position(),d=q.map((x,k)=>x-p[k]),len=Math.hypot(...d);
      if(len>1e-4&&V.ray(p,d.map(x=>x/len),len))cuts++;
      distance+=len;peakSpeed=Math.max(peakSpeed,len/dt);hit=Math.max(hit,c.hit||0);peak=Math.max(peak,q[1]-10);
      if(i%10===0){
        const g=W.floor(q[0],q[2],q[1],.02);
        minGap=Math.min(minGap,V.near(q)[0]);
        lo=Math.min(lo,q[1]-g);
      }
    }
    const end=position(),net=Math.hypot(...end.map((x,i)=>x-first[i]));
    out[key]={first,end,distance,net,seconds,hit,settle,peakSpeed,cuts,minGap,lo,peak,ok:net>8&&lo>0&&cuts===0&&hit<1&&end.every(Number.isFinite)};
  }
  run('crawl',crawl.createCrawl(start(crawl.CRAWL.height),[0,0,0],[-1,0,0]),4,(c,s)=>crawl.crawl(c,s,B,dt));
  run('prowl',prowl.createProwl(start(prowl.PROWL.stand),[0,0,0],look,true),11,(c,s)=>prowl.prowl(c,s,B,dt));
  for(const [key,ctor,ride,go,sec] of [
    ['rover',rover.createRover,rover.ROVER.ride,rover.rove,5],
    ['dash',dash.createDash,dash.DASH.ride,dash.dash,3.5],
    ['car',car.createCar,car.RIDE,car.driveCar,18.5]
  ])run(key,ctor(start(ride),[0,0,0],look),sec,(c,s)=>{go(c,s,B,[],dt);if(key==='rover')rover.wheels(c,B,dt)});
  const flight=station?start(20):[143,10+54,6360-1106];
  const scout=sim.create(station?172.3:118,station?11.79:19.3,6360-1106);
  scout.landed=false;
  run('scout',scout,4,(c,s,i)=>sim.step(c,s,hull,dt,i*dt));
  run('strike',jet.createStrike(flight,[station?-jet.STRIKE.start:-32,0,0],look,false),3,(c,s,i)=>jet.glide(c,
    {look,tilt:station?0:.05,boost:true,brake:false,mega:false,ultra:false},B,dt,sim.windAt(...c.p,i*dt)));
  run('valkyrie',wing.createValkyrie(station?start(32):flight,look,[station?0:-30,0,0],false),3,(c,s)=>wing.flyValkyrie(c,{look,tilt:station?0:.03,power:true,brake:false},B,dt));
  return out;
}
