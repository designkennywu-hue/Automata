// T-084 · recover the existing B1 Street review controls without touching a page.
import {createHash} from 'node:crypto';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {save,ready} from './school-court-base.mjs';
export const home='/tmp/astra-b26/viaduct',folder='/tmp/astra-b26/ward/block-M7u6JC';
export const lens={x:64.3981315726865,y:11.72,z:6843.77832101658,dist:0,yaw:32,pitch:-7,fov:55};
export const cameras={viaductDay:{...lens,mood:'day'},viaductNight:{...lens,mood:'night'}};
export const terms=Object.entries(cameras).map(([name,c])=>[name,c.x,c.y,c.z,c.dist,c.yaw,c.pitch,c.fov,c.mood].join(','));
export function command(dir=folder){
 return ['node','chunk/look.mjs','city',join(home,'live'),'pages='+join(dir,'pages'),'seed=8','size=1024x768',...terms].join(' ');
}
export function verify(L){
 const ref=readFileSync(new URL('./streets/city-street.jpg',import.meta.url));
 const hash=createHash('sha256').update(ref).digest('hex');
 assert.equal(hash,'9af8f808a5039e0cf615d682a2c50f812a7f9b5ec6830657707698315d0be510');
 const origin='/tmp/fid2/verify/';
 if(existsSync(origin+'city-street.jpg'))assert(ref.equals(readFileSync(origin+'city-street.jpg')));
 if(existsSync('/tmp/fid2/verify.log')){
  const line=readFileSync('/tmp/fid2/verify.log','utf8').split('\n').find(s=>s.startsWith('city-street '));
  const [record]=JSON.parse(line.slice(12));
  for(const [k,v] of Object.entries(lens))assert(Math.abs(record[k]-v)<1e-10,k);
  assert.equal(record.mood,'day');
 }
 const {T}=L.world,H=T.V[T.hub],floor=L.W.floor(H.x,H.z,H.y+5);
 assert.equal(lens.x,H.x);assert.equal(lens.z,H.z);assert(Math.abs(floor+1.7-lens.y)<.001);
 return {reference:'chunk/audit/streets/city-street.jpg',hash,hub:T.hub,floor,eyeAboveFloor:lens.y-floor,
  size:[1024,768],cameras,terms,original:'T.V[T.hub], W.floor(x,z,y+5)+1.7',command:command()};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 console.log(command());
 if(process.argv.includes('--verify')){
  ready();mkdirSync(home,{recursive:true});process.env.ROOT=join(folder,'capital');
  const {load}=await import('./load.mjs');
  const result=verify(await load('city',8));save(join(home,'cameras.json'),result);
  console.log(result);
 }
}
