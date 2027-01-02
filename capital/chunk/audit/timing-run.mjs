// Stage local, visible 1080p probes without changing any shipping code.
// First build pages into a temporary folder. Then run, from capital,
// node chunk/audit/timing-run.mjs /tmp/test-pages B1 [city town ...]
// Open start.html. Keep the tab visible. The final table is copyable JSON.
// The URL carries only previous numeric results. No remote endpoint or CDP.
import {readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const [folder,batch,...names]=process.argv.slice(2);
const here=dirname(fileURLToPath(import.meta.url));
if(!folder||!/^B[0-9]+$/.test(batch)||realpathSync(folder)===realpathSync(join(here,'..')))throw Error('Use a test build directory and batch ID');
const biomes='city town suburb towers square oldtown future wall monument coast under'.split(' ');
const schedule=names.length===1&&names[0]==='--shop'?
  [{name:'city',seed:8,page:'city',shots:['probeField','probeHalf']}]:
  (names.length?names:biomes).map(name=>{
  if(!biomes.includes(name))throw Error('Unknown biome '+name);
  const dir=join(here,'../shots',name,batch);
  const {maxTriangles,maxCalls}=JSON.parse(readFileSync(join(dir,'cost.json')));
  const {seed}=JSON.parse(readFileSync(join(dir,'scan.json')));
  return {name,seed,page:['town','suburb'].includes(name)?name:'city',shots:[...new Set([maxTriangles.view,maxCalls.view,'poster'])]};
});
function start(schedule){
  const query=new URLSearchParams(location.search);
  const i=Number(query.get('run')||0);
  const rows=JSON.parse(query.get('results')||'[]');
  const item=schedule[i];
  function go(index){
    const {name,seed,page}=schedule[index],params=new URLSearchParams({biome:name,seed,run:index,results:JSON.stringify(rows)});
    location.replace('probe-'+page+'.html?'+params);
  }
  if(location.pathname.endsWith('/start.html')){go(0);return;}
  // Account for live buffer payloads and uncompressed texture levels. This
  // excludes swapchain, driver overhead, padding and pipeline allocations.
  let bytes=0,unknown=0;
  const bpp={r8unorm:1,rg8unorm:2,rgba8unorm:4,'rgba8unorm-srgb':4,rgba16float:8,depth32float:4,bgra8unorm:4};
  if(!window.GPUDevice)return;
  for(const type of ['Buffer','Texture']){
    const prototype=GPUDevice.prototype,fn='create'+type,create=prototype[fn];
    prototype[fn]=function(...args){
      const resource=create.apply(this,args);
      let n=0;
      if(type==='Buffer')n=resource.size;
      else if(!bpp[resource.format])unknown++;
      else for(let level=0;level<resource.mipLevelCount;level++){
        const layers=resource.depthOrArrayLayers>>(resource.dimension==='3d'?level:0);
        n+=Math.max(1,resource.width>>level)*Math.max(1,resource.height>>level)*Math.max(1,layers)*bpp[resource.format]*resource.sampleCount;
      }
      bytes+=n;
      const destroy=resource.destroy;
      resource.destroy=function(){bytes-=n;n=0;return destroy.call(this)};
      return resource;
    };
  }
  window.addEventListener('load',()=>{
    const banner=document.createElement('pre');
    banner.style.cssText='position:fixed;inset:8px auto auto 8px;background:#102027ee;color:white;font:13px/1.5 monospace;padding:12px;z-index:2147483647;max-height:92vh;overflow:auto;max-width:95vw;white-space:pre-wrap;user-select:text';
    document.body.append(banner);
    const tell=s=>{banner.textContent=s;document.title='Timing · '+s.split('\n')[0]};
    let boot=performance.now();
    function begin(){
      const c=window.__cap;
      if(!c?.E){
        if(performance.now()-boot>90000)return tell('Startup failed · '+item.name);
        tell('Starting '+item.name);setTimeout(begin,300);return;
      }
      if(window.__BIOME__!==item.name)return tell('Unexpected page');
      const E=c.E,resize=E.size.bind(E);
      E.size=()=>resize(1920,1080,1);
      E.size();
      let n=0;
      function measure(){
        const view=item.shots[n];
        if(!c.go(view,true))return tell('Missing view '+view);
        const q=(a,p)=>+a.slice().sort((a,b)=>a-b)[Math.ceil(a.length*p)-1].toFixed(2);
        let frame=0,prev,dt=[],tri=[],calls=[],gpu=[];
        function reset(){frame=0;prev=undefined;dt=[];tri=[];calls=[];gpu=[];}
        document.addEventListener('visibilitychange',reset);
        tell(item.name+' / '+view+' · warming up');
        E.frameSample={
          submit(t,tr,dc,w,h){
            if(document.hidden||w!==1920||h!==1080){reset();return false;}
            const d=t-prev;prev=t;
            if(++frame<=45||!(d>0))return false;
            dt.push(d);tri.push(tr);calls.push(dc);
            if(dt.length%60===0)tell(item.name+' / '+view+' · '+dt.length+' of 180');
            if(dt.length<180)return true;
            E.frameSample=null;
            document.removeEventListener('visibilitychange',reset);
            rows.push([item.name,view,q(dt,.5),q(dt,.95),q(tri,.5),q(calls,.5),Math.round(bytes/1048576),unknown,gpu.length?q(gpu,.95):null,E.errs?.length||0]);
            setTimeout(()=>{
              if(++n<item.shots.length)measure();
              else if(i+1<schedule.length)go(i+1);
              else tell('Complete · 1080p · 180 visible frames per view\nBiome, camera, median ms, p95 ms, triangles, draws, payload MiB, unknown formats, GPU p95 ms, errors\n'+rows.map(r=>JSON.stringify(r)).join('\n'));
            },50);
            return false;
          },
          gpu(ms){if(ms>0&&Number.isFinite(ms))gpu.push(ms);}
        };
      }
      measure();
    }
    begin();
  });
}
const script='<script>('+start.toString()+')('+JSON.stringify(schedule)+')</script>';
for(const page of new Set(schedule.map(b=>b.page))){
  const html=readFileSync(join(folder,page+'.html'),'utf8');
  if(!html.includes('</head>'))throw Error('Missing head');
  writeFileSync(join(folder,'probe-'+page+'.html'),html.replace('</head>',()=>script+'</head>'));
}
writeFileSync(join(folder,'start.html'),'<!doctype html><meta charset="utf-8"><title>Biome timings</title>'+script);
console.log(schedule.map(s=>s.name+' '+s.shots.join(' ')).join('\n'));
