// Test page for Maia in full detail. Local only, reads files only.  localhost:8810/new/
import {createServer} from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
const u=s=>new URL(s,import.meta.url),js='text/javascript',J='application/json',B='application/octet-stream';
createServer((q,r)=>{
 const p=new URL(q.url,'http://x').pathname,out=(d,t)=>r.writeHead(200,{'content-type':t,'cache-control':'no-store'}).end(d);
 if(p==='/')return r.writeHead(302,{location:'/new/'}).end();
 try{let m;const own=p.match(/^\/r\/([a-z]+)\/(.*)$/);if(own&&own[2]){const[,r,f]=own;if(/^(world\.bin\.gz|tiles\/index\.json|tiles\/(?:far|-?\d+_-?\d+)\.bin\.gz)$/.test(f))return out(readFileSync(u(`./regions/${r}/out/${f}`)),f.endsWith('json')?J:B);if(/^kit\/kit\.(json|bin)$/.test(f))return out(readFileSync(u('./'+f)),f.endsWith('json')?J:B)}
  if(p==='/new/world.bin.gz')return out(readFileSync(existsSync(u('./world.bin.gz'))?u('./world.bin.gz'):u('../lots/world.bin.gz')),B);
  if(m=p.match(/^\/new\/(kit\/kit\.(?:json|bin)|tiles\/index\.json|tiles\/(?:far|-?\d+_-?\d+)\.bin\.gz)$/))return out(readFileSync(u('./'+m[1])),p.endsWith('json')?J:B);
  if(p==='/look.js')return out(readFileSync(u('../exchange/look.js')),js);if(p==='/free-flight.js')return out(readFileSync(u('../../capital/src/free-flight.js')),js);if(p==='/minimap.js')return out(readFileSync(u('../exchange/minimap.js')),js);
  if(/^\/minimap-(new|wide|names)\.json$/.test(p))return out(readFileSync(u('../lots'+p)),J);
  if(p==='/new/'||own)return out(readFileSync(u('./maia.html'),'utf8').replace('<h1>Castle Junction</h1>','<h1>Maia</h1>').replace('</body></html>',()=>'<script>'+readFileSync(u('../whole/panel.js'),'utf8').replace('PLACES',readFileSync(existsSync(u('./places.json'))?u('./places.json'):u('../lots/places.json'),'utf8'))+'</script><script>window.__look=window.__look;window.shot=(x,y,tx,ty,up=1.8,pitch=0,fov=62)=>{const c=__cap;if(c.me.on)c.walk(false);document.querySelector("#p79").style.visibility="hidden";Object.assign(c.cam,{x,z:-y,y:(up<60?c.W.ground(x,-y):c.W.ground(x,-y))+up,yaw:Math.atan2(-(tx-x),ty-y)*180/Math.PI,pitch,fov,dist:0});Object.assign(c.goal,c.cam);c.E.cut();return "ok"};window.state=()=>JSON.stringify({failed:maia.failed,waiting:__cap.E.near.waiting,pieces:__cap.E.near.pieces,ms:+__cap.E.ms.toFixed(1),errors:__cap.E.errs});</script><script src="/minimap.js"></script></body></html>'),'text/html; charset=utf-8');
 }catch(e){return r.writeHead(503).end(String(e))}
 r.writeHead(404).end();
}).listen(+process.env.PORT||8810,'127.0.0.1',()=>console.log('http://localhost:8810/new/'));
