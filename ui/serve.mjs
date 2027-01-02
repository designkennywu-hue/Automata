// Home, Maia and the range share one local origin. No other files are exposed.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const pages = new Map([
  ['/', './index.html'], ['/drone/', '../drone/index.html'],
  ['/room/', './src/room.html'], ['/room/city.html', '../capital/chunk/city.html'],
  ['/maia/', '../maia/live/maia.html'], ['/maia/world.bin.gz', '../maia/live/world.bin.gz']
]);
// Maia's near detail: the kit of pieces and the tiles of the city
const PART = /^\/maia\/(kit\/kit\.(?:json|bin)|tiles\/index\.json|tiles\/(?:far|-?\d+_-?\d+)\.bin\.gz)$/;
const port = +process.env.PORT || 8800;
createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if(path === '/maia') return res.writeHead(308, {location:'/maia/'}).end();
  const file = pages.get(path) ?? (PART.test(path) ? '../maia/live/' + PART.exec(path)[1] : undefined);
  if(!file || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end();
  try {
    const data = readFileSync(new URL(file, import.meta.url));
    res.writeHead(200, {'content-type': /\.(gz|bin)$/.test(file) ? 'application/octet-stream' : file.endsWith('.json') ? 'application/json' : 'text/html; charset=utf-8',
      'content-length':data.length, 'cache-control':'no-store'});
    res.end(req.method === 'GET' ? data : undefined);
  } catch {
    res.writeHead(503, {'content-type':'text/plain; charset=utf-8'}).end('The local build is unavailable.');
  }
}).listen(port, process.env.MAIA_IPV6 === '1' ? '::1' : '127.0.0.1', () => console.log('Automata screens at http://localhost:' + port));
