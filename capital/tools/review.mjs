// node tools/review.mjs before seams fabric — open printed loopback URL in a WebGPU browser
import {createServer} from 'node:http';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import lib from '../cameras.json' with {type:'json'};
const [stage,...sets]=process.argv.slice(2), key='/'+randomUUID();
if (!/^[a-z0-9_-]+$/i.test(stage)||!sets.length) throw Error('Supply stage and camera sets');
const out='../Plan/Astra-review/'+stage, shots=[];
for(const name of sets){
  const set=Object.entries(lib.sets[name]);
  if(set.length>6) throw Error('At most six per pass');
  mkdirSync(out+'/'+name,{recursive:true});
  for(const [k,v] of set) if(!process.env.TIMING_ONLY&&!existsSync(out+'/'+name+'/'+k+'.jpg'))shots.push([name+'/'+k,...v]);
}
const bench=process.env.PROFILE?lib.profiles[process.env.PROFILE]:null;
if(process.env.PROFILE&&!bench)throw Error('Unknown profile');
if(!shots.length&&!bench)process.exit(0);
const w=stage.endsWith('signoff')?1920:960;
async function run(shots,key,w,bench){
  const status=document.createElement('p');
  status.style='position:fixed;bottom:6px;left:10px;color:white;background:#101419;padding:10px;z-index:999';
  document.body.append(status);
  try {
    status.textContent='Preparing review frames';
    for(let i=0;!window.__cap && i<180;i++)await new Promise(r=>setTimeout(r,500));
    const c=window.__cap;
    if(!c)throw Error(document.querySelector('#wait')?.textContent||'WebGPU startup failed');
    if(!c.S.style)document.querySelector('#look').click();
    for (const [i,[name,x,y,z,dist,yaw,pitch,fov,hour]] of shots.entries()){
      status.textContent='Capturing '+name;
      const mood=hour==='dusk'?'dawn':hour;
      for(let j=0;j<3&&document.querySelector('#hour').textContent.toLowerCase()!==mood;j++) document.querySelector('#hour').click();
      if(document.querySelector('#hour').textContent.toLowerCase()!==mood)throw Error('Unsupported lighting '+hour);
      Object.assign(c.goal,{x,y,z,dist,yaw,pitch,fov}); Object.assign(c.cam,c.goal);
      await new Promise(r=>setTimeout(r,2200));
      // The game has dawn but no dusk preset. Use the reciprocal
      // bearing and a low warm sun only inside this offline capture.
      if(hour==='dusk')Object.assign(c.S,{sunAngle:79,sunHeight:10,sun:4.8,sky:1.08,windows:.78,bloom:.09});
      c.E.cut();
      const frame=await c.shoot(null,w,w*9/16,24);
      if(c.E.errs?.length)throw Error(c.E.errs[0]);
      if(!frame||!(await fetch(key+'/'+i,{method:'POST',body:frame})).ok)throw Error('Capture failed '+name);
    }
    if(bench){
      status.textContent='Measuring flight';
      const size=c.E.size;
      c.E.size=()=>size(w,w*9/16);
      const draw=c.E.draw;
      let cpu=0;
      c.E.draw=(...args)=>{const t=performance.now();draw(...args);cpu=performance.now()-t;};
      const series=[],tiles=c.world.draws.filter(d=>d.tenant);
      const tick=()=>new Promise(requestAnimationFrame);
      for(const [name,[x,y,z,yaw,dx,dz]] of Object.entries(bench)){
        const view={x,y,z,dist:0,yaw,pitch:-7,fov:60};
        Object.assign(c.cam,view);Object.assign(c.goal,view);c.E.cut();
        await c.E.idle();
        let last=await tick(), samples=[],gpu=[],triangles=[],resident=[],calls=[],submit=[],cold=[];
        for(let i=-30;i<180;i++){
          const t=1-Math.abs(Math.max(0,i)/89.5-1);
          view.x=x+dx*t;view.z=z+dz*t;
          Object.assign(c.cam,view);Object.assign(c.goal,view);
          const now=await tick();
          if(i<0)cold.push(now-last);
          if(i>=0){
            calls.push(c.E.batches??0);submit.push(cpu);
            samples.push(now-last);gpu.push(c.E.ms||0);triangles.push(c.E.tris);
            const reach=Math.max(.6,.36/Math.tan(view.fov*Math.PI/360));
            resident.push(tiles.reduce((n,d)=>n+(Math.hypot(d.x-view.x,d.y-y,d.z-view.z)<=d.r*.7+d.near*reach?d.count:0),0));
          }
          last=now;
        }
        const pct=(arr,v)=>+arr.sort((a,b)=>a-b)[Math.ceil(v*arr.length)-1].toFixed(2);
        const n=samples.length, fps=+(n*1000/samples.reduce((a,b)=>a+b)).toFixed(1);
        series.push({name,n,fps,p95:pct(samples,.95),p99:pct(samples,.99),gpuP95:pct(gpu,.95),peakTris:Math.max(...triangles),
          coldP95:pct(cold,.95),coldWorst:Math.max(...cold),cpuP95:pct(submit,.95),
          peakIndexedCalls:Math.max(...calls)||null,instanceBytes:c.world.data.byteLength,
          residentUpperBound:Math.max(...resident),tenants:tiles.reduce((n,d)=>n+d.count,0)});
      }
      c.E.size=size;c.E.draw=draw;
      const report=JSON.stringify({w,h:w*9/16,visibility:document.visibilityState,series});
      await fetch(key+'/bench',{method:'POST',body:report});
    }
    status.textContent=shots.length+' review frames saved';
  }catch(e){status.textContent=String(e);await fetch(key+'/error',{method:'POST',body:String(e)});}
}
const html=readFileSync(process.env.REVIEW_HTML||'capital.html','utf8'), jobs=new Set();
const server=createServer(async(q,r)=>{
  if(q.url===key&&q.method==='GET'){
    r.setHeader('content-type','text/html');
    return r.end(html+'<script>('+run.toString()+')('+JSON.stringify(shots)+',"'+key+'",'+w+','+JSON.stringify(bench)+')</script>');
  }
  if(q.method==='POST'&&q.url.startsWith(key+'/')&&q.headers.origin===url){
    const i=q.url.slice(key.length+1),data=[];
    for await(const b of q){data.push(b);if(data.length>150)return r.writeHead(413).end();}
    const frame=Buffer.concat(data);
    if(i==='bench'&&bench&&jobs.size===shots.length){
      const report=JSON.parse(frame.toString());
      writeFileSync(out+'/flight-'+process.env.PROFILE+'.json',JSON.stringify(report,null,2),{flag:'wx'});
      console.log(JSON.stringify(report));
      if(report.series.some(p=>p.fps<60||p.p95>16.7||p.p99>=33.3))process.exitCode=1;
      server.close();return r.end();
    }
    if(i==='error'){console.error(frame.toString().slice(0,220));process.exitCode=1;server.close();return r.end();}
    if(shots[i]&&!jobs.has(i)&&frame[0]===255&&frame[1]===216){
      writeFileSync(out+'/'+shots[i][0]+'.jpg',frame,{flag:'wx'});jobs.add(i);
      console.log(shots[i][0],frame.length);
      if(!bench&&jobs.size===shots.length)server.close();
      return r.end();
    }
  }
  r.writeHead(404).end();
});
let url;
server.listen(0,'127.0.0.1',()=>{url='http://127.0.0.1:'+server.address().port;console.log(url+key)});
