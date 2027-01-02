// Optional loopback harness for a Mac where the shell cannot start Chrome.
// The visible page runs the same launch buttons, keys, sound meter and thresholds.
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';

export async function visible(from,out,settings,meter=''){
 mkdirSync(out,{recursive:true});
 const host='127.0.0.1:'+Number(process.env.MAIA_VISIBLE),token=randomBytes(18).toString('hex');
 const allow=new Set((settings.views||settings.kinds.map(k=>'maia-'+k)).map(k=>k.split(',')[0]+'.jpg'));
 const script='('+run+')('+JSON.stringify(settings)+',"'+token+'")';
 const page=readFileSync(join(from,'maia.html'),'utf8').replace('</body>',()=>'<script>'+meter+';'+script+'</script></body>');
 const app=createServer(async(q,r)=>{
  const file=q.url.slice(1);r.setHeader('Cache-Control','no-store');
  if(q.headers.host!==host)return r.writeHead(403).end();
  if(q.method==='GET'){
   if(file==='world.bin.gz')return r.end(readFileSync(join(from,file)));
   if(file!=='')return r.writeHead(404).end();
   r.setHeader('Content-Type','text/html');return r.end(page);
  }
  if(q.method!=='POST'||q.headers['x-trial']!==token||q.headers.origin!=='http://'+host||
   !/^[\w-]+\.(jpg|json)$/.test(file)||!(allow.has(file)||file==='checks.json'))return r.writeHead(403).end();
  const a=[];let n=0;
  for await(const chunk of q){if((n+=chunk.length)>20000000)return r.writeHead(413).end();a.push(chunk)}
  const b=Buffer.concat(a);writeFileSync(join(out,file),b);console.log(file,b.length);
  r.end('ok');
  if(file==='checks.json'){
   const result=JSON.parse(b);console.log(result);process.exitCode=result.ok?0:1;app.close();
  }
 });
 app.listen(+process.env.MAIA_VISIBLE,'127.0.0.1',()=>console.log('Open http://'+host+'/'));
 await new Promise(resolve=>app.once('close',resolve));
}

async function run(opt,token){
 const zz=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(requestAnimationFrame);
 const status=document.createElement('button');status.style='position:absolute;left:20px;top:20px;padding:12px 22px;background:#173b4b;color:white;border:1px solid #acdccd;border-radius:12px;font:16px system-ui';document.body.append(status);
 const msg=t=>status.textContent=t;
 const save=async(n,b)=>{const r=await fetch('/'+n,{method:'POST',headers:{'x-trial':token},body:b});if(!r.ok)throw Error('Saving '+n)};
 const results={ok:false,views:{},vehicles:[]};
 try{
  while(!maia.ready&&!maia.failed){msg(maia.message||'Opening');await zz(100)}
  if(maia.failed)throw Error(maia.failed);
  const {go,E,W,pilot,me,world,cam,load}=window.__cap,c=document.querySelector('#c');
  if(!window.__MAIA__)throw Error('Wrong page');
  E.size(...opt.size,1);
  const shot=async name=>{
   await frame();
   const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.94));if(!b)throw Error('No image');
   await save(name+'.jpg',b);
  };
  results.load=load;results.inner=E.inner;results.solid=W.size;
  results.missing=world.maiaObjects.filter(d=>W.raw.kind[d.first]!==8).map(d=>d.mesh);
  // Probe an actual face of each building through the fleet's collision API.
  if(opt.views){
   const bin=await (await fetch('world.bin.gz')).body.pipeThrough(new DecompressionStream('gzip'));
   const raw=await new Response(bin).arrayBuffer();
   let off=(new DataView(raw).getUint32(0,true)+7)&~3;
   const groups=new Map();
   for(const [k,n] of world.inventory.meshes){groups.set(k,new Float32Array(raw,off,n*9));off+=n*36}
   results.walls={tested:0,missed:[]};
   for(const [id,k,start,count]of world.inventory.buildings){
    const a=groups.get(k);let found=false;
    for(let i=start*9;i<(start+count)*9;i+=9){
     const y=Math.min(a[i+1],a[i+4],a[i+7]),h=Math.max(a[i+1],a[i+4],a[i+7]);
     if(h-y<1||a[i+7]<=a[i+4]||a[i+3]!==a[i+6]||a[i+5]!==a[i+8]||Math.abs(a[i+1]-a[i+4])>.001)continue;
     const x=(a[i]+a[i+3])/2,z=(a[i+2]+a[i+5])/2;
     found=W.solid(x,z,y+(h-y)*.35,y+(h-y)*.6);break;
    }
    if(!found)results.walls.missed.push(id);
    results.walls.tested++;
   }
  }
  if(opt.views)for(const v of opt.views){
   const [k,...pose]=v.split(',');msg(k);
   if(!pose.length){if(!go(k))throw Error('Unknown view '+k)}
   else{const [x,y,z,dist,yaw,pitch,fov]=pose.map(Number);Object.assign(cam,{x,y,z,dist,yaw,pitch,fov});E.cut()}
   for(let i=0;i<36;i++)await frame();
   await shot(k);results.views[k]={...cam,tris:E.tris,batches:E.batches};
  }else{
   const connect=AudioBufferSourceNode.prototype.connect;
   AudioBufferSourceNode.prototype.connect=function(filter,...args){
    if(window.__feet&&!this.loop&&filter instanceof BiquadFilterNode&&filter.type==='bandpass'&&this.buffer?.duration<.31){
     const hz=filter.frequency.value;if(hz>=__feet.low&&hz<=__feet.high)__feet.count++;
    }
    return connect.call(this,filter,...args);
   };
   msg('Run vehicle checks');await new Promise(r=>status.onclick=r);
   const key=(code,up=false)=>document.body.dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true}));
   const state=()=>{const d=pilot.d;return {p:[d.x,d.y,d.z],g:W.floor(d.x,d.z,d.y+.5)}};
   for(const kind of opt.kinds){
    msg('Testing '+kind);document.querySelectorAll('#views button')[opt.slot].click();
    document.querySelector('#drones button[value="'+kind+'"]').click();
    await zz(700);const start=state(),feet=['crawl','prowl'].includes(kind);
    if(feet)window.__feet=kind==='crawl'?{low:1500,high:2400,count:0}:{low:900,high:1400,count:0};
    const codes=opt.drive[kind];window.__beginAudio();
    for(const k of codes)key(k.replace('!',''));
    let last=start.p,path=0,low=0;
    for(let i=0;i<11;i++){
     await zz(250);const {p,g}=state();path+=Math.hypot(...p.map((v,j)=>v-last[j]));last=p;
     if(!p.every(Number.isFinite)||p[1]<g-1)low++;
     if(i===8)await shot('maia-'+kind);
    }
    const steps=feet?window.__feet.count:null;
    const volume=a=>feet?Math.max(...a,0):a.sort((l,r)=>l-r)[a.length>>1]||0;
    const loud=volume(window.__endAudio());window.__beginAudio();key(opt.boost[kind]);
    await zz(900);const boost=volume(window.__endAudio());key(opt.boost[kind],true);
    for(const k of codes)if(!k.endsWith('!'))key(k,true);
    const ok=me.on&&pilot.kind===kind&&!low&&path>(['vacuum','delivery'].includes(kind)?4:8)&&loud>.0015&&(!feet||steps>=2);
    results.vehicles.push({kind,ok,start,path,low,steps,loud,boost,finish:state(),read:pilot.read()});
   }
  }
  results.errors=E.errs;results.ok=!results.walls?.missed.length&&!maia.failed&&!E.errs.length&&!results.missing.length&&results.vehicles.every(v=>v.ok);
 }catch(e){results.error=String(e.stack)}
 msg(results.ok?'Checks passed':'Check failed '+(results.error||maia.failed||''));
 await save('checks.json',JSON.stringify(results,null,2));maia.dispose?.();
}
