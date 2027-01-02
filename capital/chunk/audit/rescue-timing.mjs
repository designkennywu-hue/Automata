// Stage a disposable version of a compiled library page. Serve its folder
// on a local port. Open the result with ?biome=wall&timings=rescue#rscapron.
// No change to shipping controls, dynamic resolution or saved preferences.
import {readFileSync,writeFileSync} from 'node:fs';
import {basename,resolve} from 'node:path';
const [input,output]=process.argv.slice(2);
if(!input||!output||resolve(input)===resolve(output)||!/^probe[-\w]*\.html$/.test(basename(output)))
  throw Error('Use node rescue-timing.mjs city.html /tmp/probes/probe.html');
function measure(){
  const query=new URLSearchParams(location.search);
  if(query.get('biome')!=='wall'||query.get('timings')!=='rescue')return;
  const panel=document.createElement('pre');
  panel.style.cssText='position:fixed;z-index:2147483647;left:18%;bottom:2%;padding:10px;background:#101c23ed;color:white;font:13px/1.4 monospace;max-width:81%;overflow:auto;user-select:text';
  const status=document.createElement('span'),result=document.createElement('div');
  panel.append(status,result);
  function info(s){status.textContent=s;}
  const rows=[];
  const boot=performance.now();
  function start(){
    if(!document.body||!window.__cap?.E||!document.getElementById('rain')){
      if(performance.now()-boot>90000){document.body.append(panel);info('Library did not start');return;}
      requestAnimationFrame(start);return;
    }
    document.body.append(panel);
    const c=window.__cap,{world:w,E,S,cam,goal}=c;
    const f=w.interiors.find(q=>q.type==='rescue');
    if(!f||window.__BIOME__!=='wall'){info('Requires Garrison Wall with Rescue 4');return;}
    const resize=E.size,advance=w.advanceVisit;
    E.size=()=>resize.call(E,1920,1080,1);
    const rain=document.getElementById('rain'),hour=document.getElementById('hour');
    const wet=()=>rain.textContent.endsWith('On');
    const saved=wet();
    const restore=()=>{if(wet()!==saved)rain.click();};
    const channel=(tag,m)=>{info(tag);result.textContent=m;};
    const q=(a,p=.5)=>a.length?Number(a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*p)-1].toFixed(2)):'–';
    let task,done=false;
    function end(msg){
      done=true;E.frameSample=null;w.cancelVisit();w.advanceVisit=advance;E.size=resize;restore();
      info(msg+' · 1920 × 1080 · WebGPU errors '+(E.errs?.length||0));
    }
    window.addEventListener('pagehide',restore,{once:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&!done)end('Hidden during measurement. Reload to restart');});
    const route=[[-5.22,15.51,-.242],[-5.22,13.01,-.16],[-5.22,9.38,-.18],[-2.851,9.38,-.18],
      [-2.851,7.26,-.176],[-2.851,3.662,0],[-2.851,-3.7,0],[1.58,-3.7,0],[5.25,-3.7,0]];
    const track=route.map(([x,z,h])=>[...f.at(x,z),f.y+h]);
    const metres=track.slice(1).reduce((d,[x,z],i)=>d+Math.hypot(x-track[i][0],z-track[i][1]),0);
    let move=false;
    w.advanceVisit=(a,b,dt,collide)=>advance(a,b,move?1/30:dt,collide);
    function place(){
      move=false;w.cancelVisit();
      const [x,z,y]=track[0];
      Object.assign(cam,{x,z,y:y+1.65,dist:0,pitch:3,yaw:180,fov:72});
      Object.assign(goal,cam);E.cut();
    }
    const steps=[
      ['Day',180,90,()=>{if(wet())rain.click();c.go('rscapron',true);}],
      ['Switch',180,0,()=>{hour.click();rain.click();}],
      ['Rain/night',180,80,()=>{},()=>S.rain>.9999&&Math.abs(S.sunHeight-84)<.0005],
      ['Wet walk',Math.ceil(metres*30/1.516),75,place],
      ['Dry walk',Math.ceil(metres*30/1.516),75,()=>{if(wet())rain.click();c.go('rscplate',true);place();}]
    ];
    function next(){
      if(done)return;
      task=steps.shift();
      if(!task){
        c.go('rscroom',true);end('Complete · '+metres.toFixed(2)+' m per walk');return;
      }
      const [label,n,warm,prepare,ready]=task,walk=label.endsWith('walk');
      let last,frames=0,wide=0,bounce=0,reported=false;
      const d=[],tri=[],calls=[],gpu=[],elevation=[],begin=performance.now();
      info('Preparing '+label);prepare();
      const sample=E.frameSample={
        submit(t,T,C,width,height,redo,lookAgain){
          if(done||document.hidden)return false;
          if(width!==1920||height!==1080){end('Unexpected resolution');return false;}
          if(t-begin>35000){end('Timeout '+label+' '+S.sunHeight+' '+S.rain);return false;}
          const dt=t-last;last=t;
          if(ready&&!ready())return false;
          if(++frames===warm&&walk){move=true;w.preview({track,target:'rsckit'},'district');}
          if(frames<=warm||!(dt>0))return false;
          if(typeof redo==="boolean"){reported=true;wide+=+redo;bounce+=+lookAgain;}
          d.push(dt);tri.push(T);calls.push(C);elevation.push(S.sunHeight);
          if(d.length%45===1)info(label+' · '+d.length+' of '+n);
          if(d.length<n)return true;
          if(walk){
            const [x,z]=track.at(-1);
            if(Math.hypot(cam.x-x,cam.z-z)>.08){end('Route obstructed at '+cam.x+', '+cam.z);return false;}
          }
          if(label==='Rain/night'&&(!wet()||!hour.textContent.toLowerCase().includes('night'))){end('Weather controls out of sync');return false;}
          rows.push([label,n,q(d),q(d,.95),q(gpu),q(gpu,.95),gpu.length,q(calls),q(calls,.95),q(tri),q(tri,.95),q(elevation),+S.rain.toFixed(3),reported?wide:"–",reported?bounce:"–"].join('  '));
          channel('Finishing '+label,'View  Frames  ms p50/p95  GPU p50/p95  N  Draws p50/p95  Tris p50/p95  Sun°  Rain  Far  GI\n'+rows.join('\n'));
          E.frameSample=null;move=false;requestAnimationFrame(next);return false;
        },
        gpu(ms){if(E.frameSample===sample&&Number.isFinite(ms)&&ms>0)gpu.push(ms);}
      };
    }
    next();
  }
  window.addEventListener('load',start,{once:true});
}
const page=readFileSync(input,'utf8');
if(!page.includes('</head>'))throw Error('Missing page header');
writeFileSync(output,page.replace('</head>',()=>'<script>('+measure.toString()+')()</script></head>'));
