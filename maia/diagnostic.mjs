// Serve the same bytes as Deploy. Only the loopback runners use this logger.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
export function mapRequest(req,res,folder,job){
  const url=req.url.split('?')[0];
  if(url==='/favicon.ico'){res.writeHead(204).end();return true}
  if(url!=='/maia.html' && url!=='/world.bin.gz')return false;
  const log=(...text)=>console.log('['+job+']',req.method,req.url,...text);
  log('request',req.headers.host);
  res.on('finish',()=>log('sent',res.statusCode));
  res.on('close',()=>{if(!res.writableFinished)log('closed prematurely')});
  try{
    const buf=readFileSync(join(folder,url.slice(1)));
    res.writeHead(200,{'Content-Type':url==='/maia.html'?'text/html; charset=utf-8':'application/octet-stream',
      'Content-Length':buf.length,'Cache-Control':'no-store'});
    res.end(buf);log('bytes',buf.length);
  }catch(e){log(e.message);res.writeHead(404).end()}
  return true;
}
