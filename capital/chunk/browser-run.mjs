// Run Chrome under a separate owner. Even SIGKILL of the test process
// closes its IPC pipe. Never attach to a port chosen by another session.
import {fork,spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
const file=fileURLToPath(import.meta.url);
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

export async function browserRun(server, name, args, timeout){
  const guard=fork(file,['owner',name,String(timeout),...args],{
    detached:true,stdio:['ignore','ignore','inherit','ipc'],execArgv:[]});
  let closing=false, socket, done;
  const closed=new Promise(resolve=>done=resolve);
  const end=async code=>{
    if(closing)return closed;
    closing=true;
    server.close();server.closeAllConnections();
    try{socket?.close()}catch{}
    if(guard.connected)guard.disconnect();
    const result=await closed;
    process.exit(code||result);
  };
  const fail=error=>{if(!closing){console.error(error);void end(1)}};
  for(const [s,n] of Object.entries({SIGINT:130,SIGTERM:143,SIGHUP:129,SIGQUIT:131}))
    process.on(s,()=>void end(n));
  process.on('uncaughtException',fail);
  process.on('unhandledRejection',fail);
  guard.once('error',e=>{done(1);fail(e)});
  guard.once('exit',(c,s)=>{done(c??1);fail('Chrome owner stopped: '+(s??c))});
  const port=await new Promise(resolve=>guard.once('message',resolve));
  let target;
  for(let i=0;i<60&&!target;i++){
    try {
      const response=await fetch('http://127.0.0.1:'+port+'/json',{signal:AbortSignal.timeout(1000)});
      target=(await response.json()).find(t=>t.type==='page'&&t.url==='about:blank');
    } catch {}
    if(!target)await sleep(200);
  }
  if(!target){console.error('No Chrome debug target');await end(1)}
  socket=new WebSocket(target.webSocketDebuggerUrl);
  socket.addEventListener('close',()=>fail('Chrome connection closed'));
  socket.addEventListener('error',()=>fail('Chrome connection error'));
  await new Promise(resolve=>socket.onopen=resolve);
  return {ws:socket,end};
}
if(process.argv[1]===file && process.argv[2]==='owner' && process.send){
  const [name,limit,...args]=process.argv.slice(3);
  if(!/^(look|play|speed)$/.test(name))throw Error('Bad browser job');
  const dir=mkdtempSync(join(tmpdir(),name+'-'));
  const child=spawn(chrome,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,
    '--enable-unsafe-webgpu','--no-first-run',...args,'about:blank'],{stdio:'ignore',detached:true});
  let stopping=false, exited=false;
  const signal=s=>{
    if(!child.pid)return;
    try{process.kill(-child.pid,s)}catch(e){if(!exited&&e.code!=='ESRCH')child.kill(s)}
  };
  const stop=async code=>{
    if(stopping)return;
    stopping=true;
    signal('SIGTERM');
    for(let i=0;!exited&&i<30;i++)await sleep(80);
    signal('SIGKILL');
    for(let i=0;!exited&&i<10;i++)await sleep(80);
    try{rmSync(dir,{recursive:true,force:true,maxRetries:5})}
    catch(e){console.error(e.message);code=1}
    process.exit(exited?code:1);
  };
  child.once('error',e=>{exited=true;console.error(e.message);void stop(1)});
  child.once('exit',(code,s)=>{exited=true;if(!stopping){console.error('Chrome exited',s??code);void stop(1)}});
  process.on('disconnect',()=>void stop(0));
  for(const s of ['SIGTERM','SIGHUP','SIGINT'])process.on(s,()=>void stop(1));
  process.on('uncaughtException',e=>{console.error(e);void stop(1)});
  setTimeout(()=>{console.error('Browser test timed out');void stop(1)},+limit);
  if(!process.connected)void stop(0);
  for(let i=0;!stopping;i++){
    if(i===180){console.error('Chrome did not start');void stop(1);break}
    let port;
    try{port=parseInt(readFileSync(join(dir,'DevToolsActivePort'),'utf8'),10)}catch{}
    if(port>0 && port<65536){if(process.connected)process.send(port);break}
    await sleep(100);
  }
}
