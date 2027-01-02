// From capital: node chunk/audit/solid.mjs [biome,biome] [rays] [bots] [seconds]
// node chunk/audit/solid.mjs --self-test
// SOLID_BUDGET_MS overrides the 180 s limit per stage. SOLID_RAY_MS and
// SOLID_BOT_MS override it for the line pass or each controller separately.
// SOLID_VIEWS=a,b SOLID_RADIUS=15 focuses drops around named world cameras.
// SOLID_POINTS='[[x,z],...]' can instead repeat the same explicit
// locations when the control has no cameras in a newly opened place.
// SOLID_REPLAY_POST reuses the PRNG state from another scan's proof.post.
import {createHash} from 'node:crypto';
// One named, hash-checked Garrison replay. Existing invocations retain
// their normal environment, world loader and placement policy.
if(['--gate-b40','--gate-b41'].includes(process.argv[2])){
  const {gateReplay}=await import('./garrison/portal-replay.mjs');
  await gateReplay();
}
const {load}=await import('./load.mjs');
import {truth} from './truth.mjs';
import {crossing,place as legacyPlace,selfTest,supported} from './solid-starts.mjs';
// Use SOLID_DASH_STARTS=legacy to repeat earlier scan coordinates exactly.
// This switch affects placement in the diagnostic only. A rejected launch
// still consumes its original random sequence and leaves the scan incomplete.
const mode=process.env.SOLID_DASH_STARTS??'discs';
if(!['legacy','discs'].includes(mode))throw Error('Expected SOLID_DASH_STARTS=discs or legacy');
const policy=mode==='discs'?await import('./listen-dash-starts.mjs'):null;
const place=policy?.scanPlacement??legacyPlace;
export const ALL=['city','town','suburb','towers','square','oldtown','future','wall','monument','coast','under'];
const [names,...args]=process.argv.slice(2);
if(names==='--self-test'){
  await selfTest(place);
  policy?.testLimit();
  process.exit(0);
}
const [rays,bots,secs]=[12000,40,12].map((n,i)=>Number(args[i]??n));
const budget=process.env.SOLID_BUDGET_MS??180000;
const rayMs=Number(process.env.SOLID_RAY_MS??budget),botMs=Number(process.env.SOLID_BOT_MS??budget);
const list=names?names.split(','):ALL;
if(!list.every(n=>ALL.includes(n))||args.length>3||![rays,bots,secs*120,rayMs,botMs].every(n=>Number.isSafeInteger(n)&&n>0))
  throw Error('Expected known biomes, positive counts, complete 120 Hz ticks and positive integer millisecond budgets');
const now=()=>performance.now();
const digest=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const show=o=>Object.entries(o).sort((a,b)=>b[1].n-a[1].n).slice(0,+(process.env.TOP||6))
  .map(([k,v])=>k+' '+v.n+' @'+v.at).join('; ');
function log(table,key,p){
  (table[key]??={n:0,at:p.map(v=>+v.toFixed(1))}).n++;
}
async function scan(name){
  const w=await load(name),{B,world,solid,crawl}=w,V=truth(w),V2=truth(w,[6,8,10],true);
  let s=12345;
  const rnd=(a=1,b)=>{
    s=(s*16807)%2147483647;
    const r=s/2147483647;
    return b===undefined?r*a:a+r*(b-a);
  };
  const dir=()=>{
    const y=rnd(-1,1),a=rnd(6.2832),r=Math.sqrt(1-y*y);
    return [Math.cos(a)*r,y,Math.sin(a)*r];
  };
  const off=(h,k)=>h.p.map((v,i)=>v+h.n[i]*k);
  const gap=p=>Math.min(Math.abs(p[1]-B.land(p[0],p[2])),...solid.close(B,p[0],p[2])
    .filter(b=>!b.cliff&&p[1]>b.y0-1&&p[1]<b.y1+1).map(b=>Math.abs(solid.nearest(b,p)[0])));
  const P=(world.places||[]).filter(p=>Number.isFinite(p[1])&&Number.isFinite(p[2]));
  // Additional local scan on a staged district. Keep the original broad
  // scan as the default even on maps with no named places.
  const points=process.env.SOLID_POINTS?JSON.parse(process.env.SOLID_POINTS):null;
  if(points!==null&&(!Array.isArray(points)||!points.length||process.env.SOLID_VIEWS||
      !points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))
    throw Error('Expected one list of finite coordinate pairs or camera names');
  const focus=points??process.env.SOLID_VIEWS?.split(',');
  const spread=focus?Number(process.env.SOLID_RADIUS??110):110;
  if(!Number.isFinite(spread)||spread<=0)throw Error('Invalid SOLID_RADIUS');
  const spots=points??(focus?focus.map(key=>{
    const shot=world.shotsExtra?.[key]??world.shots?.[key];
    if(!Number.isFinite(shot?.x)||!Number.isFinite(shot?.z)||shot.dist)
      throw Error('Need a fixed world camera for SOLID_VIEWS: '+key);
    return [shot.x,shot.z];
  }):P.length?P.map(p=>[p[1],p[2]]):[[0,6800]]);
  if(focus)console.log('Local drops',JSON.stringify({focus,spots,spread}));
  function drop(){
    for(let i=0;i<50;i++){
      const [x,z]=spots[Math.floor(rnd(spots.length))];
      const h=V.ray([x+rnd(-spread,spread),2600,z+rnd(-spread,spread)],[0,-1,0],3600);
      if(h)return h;
    }
    return null;
  }

  const starts=[],lines=[],holes={},ghosts={},worst={},who={},E={};
  let moved=0,skipped=0,through=0,sunk=0,lost=0,n=0,H=0,G=0;
  const incomplete=(stage,actual,target,why)=>{
    console.error('FAIL '+name+' incomplete '+stage+' '+actual+'/'+target+' ('+why+')',
      {rays:n,holes:H,ghosts:G,through,sunk,lost,moved,skipped,E});
    return false;
  };
  // Independent line pass. Do not use its time limit to change the seed
  // handed to the drop generator. An unfinished pass stops this world.
  const lineEnd=now()+rayMs;
  let at=drop(),age=0;
  while(n<rays){
    if(now()>=lineEnd)return incomplete('lines',n,rays,'timeout '+rayMs+' ms');
    if(!at||age++>10){
      at=drop();age=0;
      if(!at)return incomplete('lines',n,rays,'no support');
    }
    const o=off(at,1),d=dir();
    if(V.near(o)[0]<.4){at=null;continue}
    const a=V.ray(o,d,40),b=solid.ray(B,o,d,40),ta=a?a.t:40,tb=b?b.t:40;
    n++;
    lines.push([s,...o,...d,ta,tb,a?.b?.name]);
    if(tb>ta+.35&&gap(a.p)>.3){
      H++;
      const label=Math.abs(a.n[1])<.3?' wall':a.n[1]>.95?' floor':a.n[1]>0?' slope':' underside';
      log(holes,a.b.name+':'+(a.b.mat&15)+label,a.p);
    }else if(tb<ta-.35&&V2.near(b.p)[0]>.3&&!(!b.b&&V.ray(b.p,[0,1,0],2.2))&&
             !((V2.ray(o,d,tb+.4)?.t??99)<tb+.35)){
      // The hollow below a road counts as filled.
      G++;
      const q=b.b;
      log(ghosts,!q?'ground':q.skin?'skin':q.cliff?'cliff':q.barrier?'barrier':q.tilt?'tilt':q.y1!==undefined?'solid':'?',b.p);
    }
    at=a||null;
  }
  if(now()>=lineEnd)return incomplete('lines',n,rays,'timeout '+rayMs+' ms');
  const post=s;
  if(process.env.SOLID_REPLAY_POST!==undefined){
    s=Number(process.env.SOLID_REPLAY_POST);
    if(!Number.isSafeInteger(s)||s<1||s>=2147483647)throw Error('Invalid SOLID_REPLAY_POST');
    console.log('Replay starts from '+s+' after line state '+post);
  }
  function start(kind,run,h,p,yaw,rng){
    starts.push([kind,run,rng,...p]);
    const result=place(w,V,h,p,kind,yaw);
    if(result.issue){
      if(result.p)moved++;else skipped++;
      const supportTo=result.p?V.ray([result.p[0],result.p[1]+.1,result.p[2]],[0,-1,0],3)?.b.name:null;
      console.log('start '+JSON.stringify({name,kind,run,rng,action:result.p?'move':'skip',support:h.b.name,supportTo,
        from:p,to:result.p,metres:result.metres,...result.issue}));
    }
    return result.p;
  }
  let steps=0,ran=0,slow=0,over8=0;
  const t1=now(),crawlTicks=secs*120;
  for(let i=0;i<bots;i++){
    const h=drop();
    if(!h)return incomplete('crawl',i,bots,'no support');
    const p0=start('crawl',i,h,off(h,.7),0,s);
    const c=p0&&crawl.createCrawl(p0);
    let look=rnd(6.28),st,was=c?.p;
    for(let k=0;k<crawlTicks;k++){
      if(now()-t1>=botMs)return incomplete('crawl ticks',steps,bots*crawlTicks,'timeout '+botMs+' ms');
      if(k%90===0){
        look+=rnd(-1.4,1.4);
        const leap=rnd()<.3;
        st={f:1,r:rnd(-.4,.4),look,sport:rnd()<.6,jump:leap,drop:rnd()<.06};
      }
      if(k%90===60)st.jump=false;
      const e=rnd(-.3,.5)*0+.15; // Keep the original draw, even for an unplaceable start.
      if(!c)continue;
      st.aim={o:c.p,d:[-Math.sin(look)*Math.cos(e),Math.sin(e),-Math.cos(look)*Math.cos(e)]};
      const t=now();
      crawl.crawl(c,st,B,1/120);
      if(solid.block){
        const g=solid.block(B,was,c.p,c.v);
        if(g){c.p=g.p;c.v=g.v}
      }
      const elapsed=now()-t;
      slow=Math.max(slow,k>5?elapsed:0);
      if(elapsed>8)over8++;
      steps++;
      if(!c.p.every(Number.isFinite)||c.p[1]<-400){
        lost++;return incomplete('crawl ticks',steps,bots*crawlTicks,'lost body');
      }
      const x=crossing(V,was,c.p);
      if(x){through++;log(who,x.b.name+':'+(x.b.mat&15),x.p)}
      if(k%6===0){
        const [q,b]=V.near(c.p);
        if(q<.2){sunk++;log(worst,b.name+':'+(b.mat&15),c.p)}
      }
      was=c.p;
    }
    if(c)ran++;
  }
  const spent=now()-t1;
  if(spent>=botMs)return incomplete('crawl ticks',steps,bots*crawlTicks,'timeout '+botMs+' ms');
  for(const [kind,make,go,ride] of [
    ['rover',w.rover.createRover,(c,s)=>w.rover.rove(c,s,B,[],1/120),w.rover.ROVER.ride],
    ['dash',w.dash.createDash,(c,s)=>w.dash.dash(c,s,B,[],1/120),w.dash.DASH.ride],
    ['car',w.car.createCar,(c,s)=>w.car.driveCar(c,s,B,[],1/120),w.car.RIDE],
    ['prowl',w.prowl.createProwl,(c,s)=>w.prowl.prowl(c,s,B,1/120),w.prowl.PROWL.stand]
  ]){
    const deadline=now()+botMs,e=E[kind]={through:0,runs:0,still:0};
    for(let i=0;i<12;i++){
      let h=null;
      for(let q=0;q<80&&!h;q++){
        if(now()>=deadline)return incomplete(kind,i,12,'timeout '+botMs+' ms');
        const g=drop();
        if(g&&g.n[1]>.97&&supported(w,g.p))h=g;
      }
      if(!h)return incomplete(kind,i,12,'no support');
      const initial=s,yaw=rnd(6.28),p=start(kind,i,h,[h.p[0],h.p[1]+ride,h.p[2]],yaw,initial);
      const c=p&&make(p,[0,0,0],yaw),control={f:1,r:0,look:rnd(6.28),sport:false};
      let was=c&&[...c.p],idle=0;
      for(let k=0;k<8*120;k++){
        if(now()>=deadline)return incomplete(kind,i,12,'timeout '+botMs+' ms at tick '+k);
        if(k%120===0){
          control.r=kind==='prowl'?0:rnd()<.5?0:rnd(-1,1);
          control.f=rnd()<.8?1:-1;
          control.look=rnd(6.28);
          control.sport=rnd()<.5;
        }
        if(!c)continue;
        go(c,control);
        if(!c.climb){
          const g=solid.block(B,was,c.p,c.v);
          if(g){c.p=g.p;c.v=g.v}
        }
        if(!c.p.every(Number.isFinite)){
          lost++;return incomplete(kind,i,12,'lost body');
        }
        const hit=!c.climb&&crossing(V,was,c.p);
        if(hit){e.through++;through++;log(who,kind+' '+hit.b.name,hit.p)}
        const length=Math.hypot(...c.p.map((v,j)=>v-was[j]));
        idle=length<.001?idle+1:0;
        if(idle===240){e.still++;log(worst,kind+' still',c.p)}
        was=[...c.p];
      }
      if(c)e.runs++;
    }
    if(now()>=deadline)return incomplete(kind,e.runs,12,'timeout '+botMs+' ms');
  }
  const complete=ran===bots&&steps===bots*crawlTicks&&Object.values(E).every(e=>e.runs===12);
  const ok=complete&&H/n<.01&&G/n<.02&&!through&&!lost;
  const status=ok?'pass':'FAIL';
  console.log(status+' '+name+': build '+w.ms[0]+' ms, solids '+w.ms[1]+' ms; '+n+
    ' lines, holes '+(100*H/n).toFixed(2)+'%, ghosts '+(100*G/n).toFixed(2)+'%; '+ran+' drones '+
    (steps/120).toFixed(0)+' s, through '+through+', sunk '+(600*sunk/steps).toFixed(2)+'%, lost '+lost+
    ', '+(spent/steps).toFixed(2)+' ms a step, longest '+slow.toFixed(0)+', over 8 ms '+over8+
    '\n   '+Object.entries(E).map(([k,e])=>k+' '+e.runs+' runs, through '+e.through+', still '+e.still).join('; ')+
    '\n   holes: '+show(holes)+'\n   ghosts: '+show(ghosts)+'\n   through: '+show(who)+'\n   sunk: '+show(worst)+
    '\n   starts: '+moved+' moved, '+skipped+' skipped'+(complete?'':' (incomplete)'));
  console.log('proof '+JSON.stringify({n,H,G,s,post,ran,steps,through,sunk,lost,E,moved,skipped,hash:digest(lines),startsHash:digest(starts)}));
  return ok;
}
for(const name of list)if(!await scan(name))process.exitCode=1;
