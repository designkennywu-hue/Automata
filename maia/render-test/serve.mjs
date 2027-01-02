// Rendering test page. Local only, reads files only.
import {createServer} from 'node:http';import {readFileSync} from 'node:fs';
const T={js:'text/javascript',html:'text/html; charset=utf-8',webp:'image/webp'},ok=new Set(['index.html','main.js','render.js','textures.js','kit.js','corner.js']);
createServer((q,r)=>{let p=new URL(q.url,'http://x').pathname.slice(1)||'index.html';const f=p==='ref.webp'?'../../Ref/Maia-render-target/1-street-corner.webp':ok.has(p)?'./'+p:null;if(!f)return r.writeHead(404).end();const d=readFileSync(new URL(f,import.meta.url));r.writeHead(200,{'content-type':T[p.split('.').pop()],'cache-control':'no-store'}).end(d)}).listen(+process.env.PORT||8808,'127.0.0.1');
