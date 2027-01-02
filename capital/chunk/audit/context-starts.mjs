// Diagnostic only. Keep the actual start and record the exact crossing.
import {readFileSync,writeFileSync,symlinkSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const home=fileURLToPath(new URL('./',import.meta.url)),out='/tmp/astra-b15/';
const src=readFileSync(home+'solid.mjs','utf8')
 .replaceAll("'./","'"+pathToFileURL(home).href)
 .replace("const c=p&&make(p,", "console.log('origin',JSON.stringify({kind,i,p,initial,yaw,mesh:h.b.name}));const c=p&&make(p,")
 .replace("if(hit){e.through++","if(hit){console.log('fault',JSON.stringify({kind,i,k,was,now:c.p,hit:hit.p,mesh:hit.b.name,v:c.v}));e.through++");
if(!existsSync(out+'node_modules'))symlinkSync(home+'../../node_modules',out+'node_modules','dir');
writeFileSync(out+'origin.mjs',src);
const [where,post,tag]=process.argv.slice(2);
const passage=where==='after'||where==='before';
const ROOT=(where==='shop'?'/tmp/astra-b14/shops/after':passage?'/tmp/astra-b14/passages/'+where:out+'walls/'+(where==='walls'?'after':where))+'/capital';
const SOLID_VIEWS=passage?'dinerCourt,dinerLane,drumCourt,drumLane,dinerCounter,drumGarden':'surface10-day,courtTurn-day,fitDiner-day,kitLong-day,stage07-day,arcadeNear-day,arcadeBend-day';
const env={...process.env,ROOT,SOLID_VIEWS,SOLID_RADIUS:'14',SOLID_REPLAY_POST:post};
const target=out+(tag||where)+'-'+post+'.log';
let text;
try{text=execFileSync(process.execPath,[out+'origin.mjs','city','3000','10','8'],{env,encoding:'utf8'});}
catch(e){text=e.stdout;process.exitCode=e.status;}
writeFileSync(target,text);
console.log(text.split('\n').filter(l=>/^(fault|proof |pass |FAIL )/.test(l)).map(t=>t.slice(0,250)).join('\n'));
