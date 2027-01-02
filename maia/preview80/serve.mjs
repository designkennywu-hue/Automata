// Test of the two hill quarters, next to the ground before them. Local only. Today's files are read, never written.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
const u=s=>new URL(s,import.meta.url),files={'/new/world.bin.gz':'./world.bin.gz','/before/world.bin.gz':'../preview79/world.bin.gz'};
createServer((q,r)=>{
 const p=new URL(q.url,'http://x').pathname;
 if(p==='/')return r.writeHead(302,{location:'/new/'}).end();
 try{
  if(files[p]){const d=readFileSync(u(files[p]));return r.writeHead(200,{'content-type':'application/octet-stream','content-length':d.length,'cache-control':'no-store'}).end(d)}
  if(p==='/new/'||p==='/before/')return r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(readFileSync(u('../maia.html'),'utf8').replace('<h1>Castle Junction</h1>',p==='/new/'?'<h1>New ground</h1>':'<h1>Before</h1>').replace('</body></html>',()=>'<script>'+readFileSync(u('./panel.js'),'utf8').replace('PLACES',readFileSync(u('./places.json'),'utf8'))+'</script></body></html>'));
 }catch(e){return r.writeHead(503).end(String(e))}
 r.writeHead(404).end();
}).listen(8804,'127.0.0.1',()=>console.log('http://localhost:8804/new/'));
