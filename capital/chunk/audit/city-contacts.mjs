// T-029. Run node chunk/audit/city-contacts.mjs [10245|12000|--fixtures] from capital.
// Capture the scanner's raw step and the segment after collision response.
// Neither movement nor acceptance criteria change. Only the time budget and
// diagnostics differ. Each sample runs in a fresh process and must finish.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,symlinkSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
if(process.argv[2]==='--fixtures'){
  await replay();
  process.exitCode=0;
}else{
const sample=process.argv[2]?[Number(process.argv[2])]:[10245,12000];
assert(sample.every(n=>[10245,12000].includes(n)),'Expected 10245 or 12000');
const tmp=mkdtempSync(join(tmpdir(),'city-contacts-'));
let scan=readFileSync(join(here,'solid-b8.mjs'),'utf8');
const patch=(from,to)=>{
  assert.equal(scan.split(from).length,2,'Scanner changed near '+from);
  scan=scan.replace(from,()=>to);
};
patch('performance.now() - t0 < 15000','performance.now() - t0 < 180000');
patch('performance.now() - t1 < 15000','performance.now() - t1 < 180000');
patch('performance.now() - t2 < 7000','performance.now() - t2 < 180000');
// These functions run inside the private scanner process. Keep the original
// line and drop generators untouched, including the otherwise unused draws.
function collect(){
  let spawn;const history=[],norm=([x,y,z])=>Math.hypot(x,y,z);
  function segment(a,b){
    const d=b.map((x,i)=>x-a[i]),length=norm(d);
    if(!length)return {length};
    const unit=d.map(x=>x/length),r=solid.ray(B,a,unit,length),t=V.ray(a,unit,length);
    const show=h=>h&&({mesh:h.b?.name,t:h.t,p:h.p,n:h.n,overrun:length-h.t});
    return {length,solid:show(r),visible:show(t)};
  }
  function remember(what,i,k,c,was,raw,velocity){
    if(!k){history.length=0;spawn=[...was];}
    history.push({what,i,k,was,raw,velocity,final:[...c.p],after:[...c.v],grip:c.grip,floor:c.floor});
    if(history.length>4)history.shift();
  }
  function report(drop){
    const start=drop.p,origin=spawn;
    const d=origin.map((x,i)=>x-start[i]),offset=norm(d);
    // A centre can already be in a neighbouring surface before tick zero.
    // Probe the offset with a 0.1 mm lead to avoid hitting the drop itself.
    const lead=start.map((x,i)=>x+d[i]*.0001/offset);
    const barriers=solid.close(B,origin[0],origin[2]).filter(b=>b.barrier).map(b=>({
      gap:solid.nearest(b,origin)[0],bottom:b.y0,top:b.y1,half:b.hd
    })).filter(p=>p.gap<=.001);
    const H=world.H;
    const road=H.lines.map(L=>({name:L.name,...H.project(L,[origin[0],origin[2]])})).filter(L=>!L.end&&Math.abs(L.off)<15);
    const initial={mesh:drop.b.name,start,origin,offset,lead:.0001,sweep:segment(lead,origin),barriers,road};
    const result=history.map(t=>({...t,rawSegment:segment(t.was,t.raw),finalSegment:segment(t.was,t.final)}));
    const t=result.at(-1),hit=t.rawSegment.solid;
    if(hit&&t.raw.some((x,i)=>x!==t.final[i]))t.normalOffset=segment(hit.p,t.final);
    t.near=V.list(t.was[0],t.was[2]).map(b=>({
      name:b.name,bounds:[b.x0,b.y0,b.z0,b.x1,b.y1,b.z1],
      prev:w.skin.near(b,t.was,.3),end:w.skin.near(b,t.final,.3)
    })).filter(b=>b.prev[0]<.3||b.end[0]<.3);
    console.log('CONTACT',JSON.stringify({initial,history:result}));
  }
}
patch('  through += Object.',"  console.log('END_STATE',s); through += Object.");
patch('  // the drones',collect.toString().split('{').slice(1).join('{').slice(0,-1));
patch('  const over8 = [];', "  console.log('SAMPLE',JSON.stringify({n,s,places:spots.length,H,G})); const over8 = [];");
patch('crawl.crawl(c, st, B, 1 / 120);','crawl.crawl(c, st, B, 1 / 120); const raw=[...c.p],velocity=[...c.v];');
patch('steps++;',"steps++; remember('crawl',i,k,c,was,raw,velocity);");
patch('go(c, s);','go(c, s); const raw=[...c.p],velocity=[...c.v];');
patch('if (!c.p.every(Number.isFinite)) { lost++;','remember(kind,i,k,c,was,raw,velocity); if (!c.p.every(Number.isFinite)) { lost++;');
patch('through++; log(who, x.b.name','through++; report(h); log(who, x.b.name');
patch('e.through++;','e.through++; report(h);');
try{
  for(const name of ['truth.mjs','load.mjs'])symlinkSync(join(here,name),join(tmp,name));
  const path=join(tmp,'scan.mjs'),env={...process.env};
  delete env.BIOME_JOB_SEED;
  writeFileSync(path,scan);
  for(const n of sample){
    const run=spawnSync(process.execPath,[path,'city',String(n),'40','12'],{env,encoding:'utf8'});
    if(run.error)throw run.error;
    process.stdout.write(run.stdout);
    assert.equal(run.status,0,run.stderr);
    assert(run.stdout.includes(' '+n+' lines,')&&run.stdout.includes('40 drones 480 s'),'Truncated survey');
    assert.equal((run.stdout.match(/ 12 runs,/g)||[]).length,4,'Truncated vehicle sample');
  }
}finally{rmSync(tmp,{recursive:true,force:true});}
}

// Replay the two original body starts even if changed geometry changes the
// line sample. Confirm the exact draw state by reconstructing the drop x/z.
// Report a changed surface separately, leaving the original test untouched.
async function replay(){
  const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs');
  const w=await load('city',8,{jobSeed:null}), {B,solid,crawl,car,world}=w,V=truth(w);
  const spots=world.places.filter(p=>Number.isFinite(p[1])&&Number.isFinite(p[2])).map(t=>t.slice(1,3));
  for(const [vehicle,r,x0,z0,y0] of [['crawl',1537220692,92.58730768631504,6754.918734375411,28.054116875167438],['car',2058370304,-94.74177435908888,6840.6064984958575,19.63000000000011]]){
   let s=r;
   const rnd=(a=1,b)=>{s=s*16807%2147483647;const t=s/2147483647;return b===undefined?t*a:a+t*(b-a)};
   let pos=false;
   for(let i=0;i<1e5;i++){
     const [x,z]=spots[Math.floor(rnd(spots.length))],state=s;
     const X=x+rnd(-110,110),Z=z+rnd(-110,110);
     if(Math.hypot(X-x0,Z-z0)<1e-7){pos=true;break} s=state;
   }
   assert(pos,'Recorded drop missing');
   const initial=s;
   assert.equal(initial,vehicle==='crawl'?912331753:1267941782,'Changed random sequence');
   const h=V.ray([x0,2600,z0],[0,-1,0],3600);
   const acceptance=vehicle==='car'&&h.n[1]>.97&&[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].every(([a,b])=>Math.abs(solid.under(B,h.p[0]+a,h.p[2]+b,h.p[1]+.3)-h.p[1])<.15);
   for(const old of (Math.abs(h.p[1]-y0)>.01?[true,false]:[true])){
   s=initial;
   const first=old?[x0,y0,z0]:h.p;
   const normal=old?[-.46847528686880796,.8827808265647841,.0350559245033517]:h.n;
   let look,st,c;
   if(vehicle==='crawl'){
     c=crawl.createCrawl(first.map((v,i)=>v+normal[i]*.7));look=rnd(6.28);
   }else{
     c=car.createCar([x0,first[1]+car.RIDE,z0],[0,0,0],rnd(6.28));
     st={f:1,r:0,look:rnd(6.28),sport:false};
   }
   const origin=[...c.p],near=V.near(c.p)[0];let hits=[],sunk=0;
   for(let k=0;k<(vehicle==='crawl'?1440:960);k++){
    let was=[...c.p];
    if(vehicle==='crawl'){
     if(k%90===0){look+=rnd(-1.4,1.4);const leap=rnd()<.3;st={f:1,r:rnd(-.4,.4),look,sport:rnd()<.6,jump:leap,drop:rnd()<.06}}
     if(k%90===60)st.jump=false;
     const e=rnd(-.3,.5)*0+.15;
     st.aim={o:c.p,d:[-Math.sin(look)*Math.cos(e),Math.sin(e),-Math.cos(look)*Math.cos(e)]};
     crawl.crawl(c,st,B,1/120);
    }else{
     if(k%120===0){st.r=rnd()<.5?0:rnd(-1,1);st.f=rnd()<.8?1:-1;st.look=rnd(6.28);st.sport=rnd()<.5}
     car.driveCar(c,st,B,[],1/120);
    }
    const g=solid.block(B,was,c.p,c.v);if(g){c.p=g.p;c.v=g.v}
    const m=c.p.map((x,i)=>x-was[i]),l=Math.hypot(...m);
    if(l>1e-4){const h=V.ray(was,m.map(a=>a/l),l);if(h)hits.push([k,h.b.name,h.p]);}
    if(k%6===0&&V.near(c.p)[0]<.2)sunk++;
   }
   console.log(JSON.stringify({vehicle,initial,replay:old?'original':'new height',drop:h.b.name,
     ...(vehicle==='car'?{acceptsNewDrop:acceptance}:{}),origin,near,hits,sunk,end:c.p}));
   }
  }
}
