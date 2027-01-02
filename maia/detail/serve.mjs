// Test page of the Exchange in detail, next to the simple blocks. Local only, reads files only.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
const u=s=>new URL(s,import.meta.url),W='../whole/',files={'/new/world.bin.gz':'./world.bin.gz','/before/world.bin.gz':W+'world.bin.gz'};
const send=(r,t,d)=>r.writeHead(200,{'content-type':t,'content-length':Buffer.byteLength(d),'cache-control':'no-store'}).end(d),html='text/html; charset=utf-8',js='text/javascript';
createServer((q,r)=>{
 const p=new URL(q.url,'http://x').pathname;
 if(p==='/')return r.writeHead(302,{location:'/new/'}).end();
 try{
  if(files[p])return send(r,'application/octet-stream',readFileSync(u(files[p])));
  if(p==='/look.js')return send(r,js,readFileSync(u('../exchange/look.js')));
  if(p==='/free-flight.js')return send(r,js,readFileSync(u('../../capital/src/free-flight.js')));
  if(p==='/minimap.js')return send(r,js,readFileSync(u('../exchange/minimap.js')));
  if(/^\/minimap-(new|before|wide|names)\.json$/.test(p))return send(r,'application/json',readFileSync(u(W+p.replace('before','new').slice(1))));
  if(p==='/new/'||p==='/before/')return send(r,html,readFileSync(u(p==='/new/'?'./maia.html':'../maia.html'),'utf8').replace('<h1>Castle Junction</h1>','<h1>Maia</h1>').replace('</body></html>',()=>'<script>'+readFileSync(u(W+'panel.js'),'utf8').replace('PLACES',readFileSync(u('./places.json'),'utf8')).replace("btn(A,'Redraw'","btn(A,'Detail'")+'</script><script src="/minimap.js"></script></body></html>'));
 }catch(e){return r.writeHead(503).end(String(e))}
 r.writeHead(404).end();
}).listen(+process.env.PORT||8807,'127.0.0.1',()=>console.log('http://localhost:8807/new/'));
