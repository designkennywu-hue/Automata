// B28. Preserve every existing row including the original frame and desk.
// Carve the dock lip in place. Extend the last box range, then add one wedge.
import {join} from 'node:path';
import {mkdirSync,existsSync,writeFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
import {stationBuild} from './keeper-fleet.mjs';
import {inventory} from './quarter-fleet.mjs';
import {archive} from './keeper-control.mjs';
import {src,hold,save,json,read,digest,replaceOnce} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {rooms} from './keeper-blocks.mjs';
import {home} from './wall-rooms-data.mjs';
const blocks=process.argv.includes('--blocks');
const dir=blocks?'/tmp/astra-b28/blocks':'/tmp/astra-b28/station',root0=join(archive,'capital');
const shape='src/chunk/exchange.json',installer='src/chunk/exchange.js';
function dock(s){
 const g=s.groups['Station crew room'],slab=g.boxes[3],kit=s.groups.gx07Finish;
 assert.deepEqual(slab,{x:154,X:159,v:-1049.6,V:-1042.1,y:.14,h:.85,mat:'fx_galv'});
 const before=kit.boxes.length;
 const n=x=>Number(x.toFixed(5));
 function box(x,X,v,V,y,h,mat='fx_galv'){
  assert(x<X&&v<V&&y<h&&s.palette[mat]);
  kit.boxes.push({x:n(x),X:n(X),v:n(v),V:n(V),y:n(y),h:n(h),mat});
 }
 // Keep the back of the existing slab. Split out only a flush charge pad.
 slab.v=-1047.1;
 box(154,155.5,-1049.6,-1049.5,.14,.85);
 box(155.5,156.5,-1049.6,-1047.1,.14,.85);
 box(156.5,158.9,-1049.6,-1049.1,.14,.85);
 box(156.5,158.9,-1049.1,-1047.5,.14,.85,'fx_scale');
 box(156.5,158.9,-1047.5,-1047.1,.14,.85);
 box(158.9,159,-1049.6,-1047.1,.14,.85);
 // 2.14 m clear. Full-height return and inset lintel leave the Cross frame intact.
 box(155.5,155.60,-1049.6,-1049.37,.85,5.4,'fx_trim');
 box(155.5,155.60,-1047.23,-1047.06,.85,5.4,'fx_trim');
 box(155.5,155.60,-1049.37,-1047.23,3.32,5.4,'fx_cast');
 box(154.24,155.50,-1047.10,-1046.96,.85,5.4,'fx_cast');
 box(154.12,154.24,-1047.10,-1047.06,.85,5.4,'fx_cast');
 box(154.12,154.24,-1043.37,-1042.10,.85,5.4,'fx_cast');
 box(154.12,154.24,-1046.94,-1043.49,.85,1.50,'fx_cast');
 box(154.12,154.24,-1046.94,-1043.49,4.44,5.40,'fx_cast');
 if(blocks){
  const gate=json('/tmp/astra-b28/station/ramp-drive.json');
  assert(gate.ok&&gate.crew.park.error<.05&&gate.crew.park.heading<5);
  rooms(s,box);
 }
 const {toe:a,end:b,axis,y0:y,y1:h,outer}=home.ramp;
 const lo=axis-outer/2,hi=axis+outer/2;
 const faces=[];
 function face(...P){
  const [A,B,C]=P,U=B.map((v,i)=>v-A[i]),V=C.map((v,i)=>v-A[i]);
  const N=[0,1,2].map((_,i)=>U[(i+1)%3]*V[(i+2)%3]-U[(i+2)%3]*V[(i+1)%3]);
  assert(Math.hypot(...N)>1e-4);
  if(P.length===3)P.push(P[2]);
  faces.push({P,N:P.map(()=>N.map(x=>x/Math.hypot(...N)))});
 }
 const A=[a,y,lo],B=[a,y,hi],C=[b,h,hi],D=[b,h,lo],E=[b,y,lo],F=[b,y,hi];
 face(A,B,C,D);face(A,D,E);face(B,F,C);face(E,D,C,F);face(A,E,F,B);
 const name='gxKeeperRamp';
 kit.meshes.push({name,mat:'fx_cast',faces,origin:[(a+b)/2,y,axis]});
 return {before,added:kit.boxes.length-before,slope:(h-y)/(b-a),name};
}
hold();
mkdirSync(dir,{recursive:true});
const fleet=inventory(join(src,'..'));
const folder=join(mkdtempSync(join(dir,'ramp-')),'stage');
const root=stationBuild(folder);
const input=json(join(root,shape)),parts=dock(input);
writeFileSync(join(root,shape),JSON.stringify(input)+'\n');
const js=join(root,installer);
let code=replaceOnce(read(js),'  const extra=draws.pop()',`  const rampDraw=draws.pop();
  if(rampDraw.mesh!=='gxKeeperRamp')throw Error('Gate ramp order');
  const extra=draws.pop()`);
code=replaceOnce(code,'  prior.count+=extra.count;','  prior.count+=extra.count; draws.push(rampDraw);');
writeFileSync(js,code);
const pages=join(folder,'pages');mkdirSync(pages);
const info={folder,root,parts,pages,fleet:fleet['capital/src/fleet.js']};
save(dir+'/candidate.json',info);
console.log(info);
await guarded(['chunk/build.mjs','city',pages],{cwd:root});
assert.deepEqual(inventory(folder),fleet);
save(dir+'/built.json',{...info,hash:digest(join(pages,'city.html'))});
