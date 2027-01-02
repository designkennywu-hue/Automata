// node chunk/audit/solid-repro.mjs [town|future|coast ...]
// B1 snapshots from solid.mjs NAME 3000 10 8. Each case uses the audited
// seed, drop point, yaw and one control row per second through its last
// contact. Replaying only the affected run avoids the random drop sequence
// and wall-clock budgets. Tick and run numbers below are zero-based.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {truth} from './truth.mjs';

const cases={
  town:{seed:7,run:10,kind:'car',mesh:'land',ticks:[191,196],
    start:[427.5252789211031,8.679999809265137,7130.669933825613],yaw:.7230931371278564,
    commands:[[1,0,4.117406419644787,true],[1,0,3.0376197375159806,false]]},
  future:{seed:8,run:2,kind:'dash',mesh:'fwares',ticks:[31],
    start:[-261.19445626048366,10.790000000000054,6434.683981841062],yaw:1.7282346356884737,
    commands:[[-1,.7965064848756913,2.0264795343514903,true]]},
  coast:{seed:8,run:0,kind:'prowl',mesh:'bddockCdoor',ticks:[499],
    start:[-784.3363911920862,24.878546661138625,7186.273234606848],yaw:5.773433428096322,
    commands:[[1,0,3.801135757156245,false],[1,0,4.032491704166165,true],[1,0,2.17712120401539,false],
      [1,0,3.3854199013604878,true],[-1,0,4.678247872776467,true]]}
};
const rounded=(k,v)=>typeof v==='number'?+v.toFixed(7):v;
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const dt=1/120;
async function reproduce(name){
  const {seed,run,kind,mesh,ticks,start,yaw,commands}=cases[name];
  const L=await load(name), {solid,B}=L,V=truth(L);
  const [make,go]={
    car:[L.car.createCar,(c,s)=>L.car.driveCar(c,s,B,[],dt)],
    dash:[L.dash.createDash,(c,s)=>L.dash.dash(c,s,B,[],dt)],
    prowl:[L.prowl.createProwl,(c,s)=>L.prowl.prowl(c,s,B,dt)]
  }[kind];
  const c=make([...start],[0,0,0],yaw);
  function segment(a,b){
    const length=distance(a,b);
    if(length<=1e-4)return {length};
    const dir=b.map((v,i)=>(v-a[i])/length);
    const art=V.ray(a,dir,length),sweep=solid.ray(B,a,dir,length);
    return {length,mesh:art?.b.name,at:art?.p,normal:art?.n,drawnM:art?.t,collisionM:sweep?.t,
      beyondM:art&&length-art.t};
  }
  const clearance=p=>p[1]-B.land(p[0],p[2]);
  const ride={car:L.car.RIDE,dash:L.dash.DASH.ride,prowl:L.prowl.PROWL.stand}[kind];
  const floor=start[1]-ride;
  const ground=[-1.5,1.5].flatMap(t=>[[t,0],[0,t]]).map(([dx,dz])=>
    solid.under(B,start[0]+dx,start[2]+dz,floor+.3));
  // Reuse the actual initial body tests in car.js:52–56, dash.js:42 and
  // prowl.js:16,40. All three use the same rotated local frame.
  const discs={
    car:[-1.54,-.58,.58,1.54].map(q=>[q,1.06]),
    dash:[[-1.55,.62],[-.7,.75],[.3,.85],[1.35,1.05]],
    prowl:[[-.62,.4],[.45,.4]]
  }[kind];
  const [low,high]={
    car:[floor+.23,start[1]+.61],
    dash:[start[1]-.42,start[1]+.6],
    prowl:[floor+.5-1e-6,start[1]+.4]
  }[kind];
  const initialBody=[];
  for(const [q,r] of discs){
    const [x,z]=L.dash.flat(c,0,q);
    for(const b of solid.close(B,x,z)){
      const hit=solid.bar(b,x,z,r,low,high);
      if(!hit)continue;
      const drawn=b.skin&&V.list(x,z).find(o=>o.px===b.px&&o.py===b.py&&o.pz===b.pz&&
        o.skin.order.length===b.skin.order.length&&o.co===b.co&&o.w===b.w&&o.h===b.h&&o.d===b.d);
      initialBody.push({q,r,x,z,depthM:hit.deep,mesh:drawn?.name});
    }
  }
  const report={name,seed,run,kind,start,ground,initialBody,contacts:[],minimumClearanceM:Infinity};
  for(let tick=0;tick<commands.length*120;tick++){
    const [f,r,look,sport]=commands[Math.floor(tick/120)],prev=[...c.p];
    go(c,{f,r,look,sport});
    const raw=[...c.p],correction=c.climb?null:solid.block(B,prev,raw,c.v);
    if(correction){c.p=correction.p;c.v=correction.v;}
    assert(c.p.every(Number.isFinite));
    const result=segment(prev,c.p);
    if(!c.climb&&result.mesh){
      const before=segment(prev,raw),near=V.near(c.p);
      report.contacts.push({tick,prev,raw,final:[...c.p],before,result,corrected:!!correction,
        clearance:[clearance(prev),clearance(c.p)],nearest:near[0],atClearance:clearance(result.at),
        rawHitToFinalM:before.at?distance(before.at,c.p):null,reverse:segment(c.p,prev)});
    }
    report.minimumClearanceM=Math.min(report.minimumClearanceM,clearance(c.p));
    if(name==='town'&&tick>=190&&tick<199)(report.terrain??=[]).push([tick,clearance(c.p),c.floor,c.p[1],B.land(c.p[0],c.p[2])]);
    if(tick===ticks.at(-1)+1)report.next=c.p.slice();
  }
  report.final=c.p;
  report.reproduced=report.contacts.length===ticks.length&&report.contacts.every((contact,i)=>contact.tick===ticks[i]&&contact.result.mesh===mesh);
  // A successful reproduction is evidence of a problem, not a collision pass.
  console.log(JSON.stringify(report,rounded));
  if(!report.reproduced)process.exitCode=1;
}
const args=process.argv.slice(2);
for(const name of args.length?args:Object.keys(cases)){
  assert(Object.hasOwn(cases,name),'Expected town, future or coast');
  await reproduce(name);
}
