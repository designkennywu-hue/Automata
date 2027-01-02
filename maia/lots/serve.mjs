// Test page: Maia with every block in lots (new) beside the live simple blocks (before). Local only, reads files only.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
const u=s=>new URL(s,import.meta.url),files={'/new/world.bin.gz':'./world.bin.gz','/before/world.bin.gz':'../whole/world.bin.gz'};
createServer((q,r)=>{
 const p=new URL(q.url,'http://x').pathname;
 if(p==='/')return r.writeHead(302,{location:'/new/'}).end();
 try{
  if(files[p]){const d=readFileSync(u(files[p]));return r.writeHead(200,{'content-type':'application/octet-stream','content-length':d.length,'cache-control':'no-store'}).end(d)}
  if(p==='/look.js'||p==='/free-flight.js')return r.writeHead(200,{'content-type':'text/javascript','cache-control':'no-store'}).end(readFileSync(u(p==='/look.js'?'../exchange/look.js':'../../capital/src/free-flight.js')));
  if(p==='/minimap.js'||/^\/minimap-(new|before|wide|names)\.json$/.test(p))return r.writeHead(200,{'content-type':p.endsWith('js')?'text/javascript':'application/json','cache-control':'no-store'}).end(readFileSync(u(p==='/minimap.js'?'../exchange'+p:p.includes('before')?'../whole/minimap-new.json':'.'+p)));
  if(p==='/new/'||p==='/before/')return r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(readFileSync(u('./maia.html'),'utf8').replace('<h1>Castle Junction</h1>',p==='/new/'?'<h1>Maia</h1>':'<h1>Before</h1>').replace('</body></html>',()=>'<script>'+readFileSync(u('../whole/panel.js'),'utf8').replace('PLACES',readFileSync(u('./places.json'),'utf8'))+'</script><script src="/minimap.js"></script></body></html>'));
 }catch(e){return r.writeHead(503).end(String(e))}
 r.writeHead(404).end();
}).listen(+process.env.PORT||8809,'127.0.0.1',()=>console.log('http://localhost:8809/new/'));
