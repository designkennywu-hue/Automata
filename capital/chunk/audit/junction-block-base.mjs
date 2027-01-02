// T-049 City 8. All writes go to the private study.
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync,cpSync,symlinkSync,copyFileSync,existsSync} from 'node:fs';
export const repo=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
export const work='/tmp/astra-b17/junction',control=join(work,'control-12'),early=process.env.B6_EDGE||'/tmp/astra-b6/edge/study-028oEt/capital';
export const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,o)=>writeFileSync(p,JSON.stringify(o)+'\n');
const ref=name=>json(join(repo,'research/edge-'+name+'.json'));
export const base=ref('blocks-b6'),survey=ref('section'),plan=ref('junction');
export const [X,Z]=base.origin,[hx,hz]=survey.figures.hit,theta=Math.atan2(hz-Z,hx-X),C=Math.cos(theta),S=Math.sin(theta);
export const world=([u,v])=>[X+C*u-S*v,Z+S*u+C*v],local=([x,z])=>[C*(x-X)+S*(z-Z),-S*(x-X)+C*(z-Z)];
export const [A,B]=plan.kerbs,[O,T]=plan.oldVerge;
export const utils=await import(join(repo,'chunk/audit/campus-west-mesh.mjs'));
export function snapshot(folder,source=repo){
  const root=join(folder,'capital');
  mkdirSync(join(root,'chunk'),{recursive:true});
  for(const sub of ['src','chunk/library'])cpSync(join(source,sub),join(root,sub),{recursive:true});
  cpSync(join(source,'../drone/src'),join(folder,'drone/src'),{recursive:true});
  for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(source,f),join(root,f));
  for(const [from,to] of [[repo,root],[repo,folder],[join(repo,'../drone'),join(folder,'drone')]])
    symlinkSync(join(from,'node_modules'),join(to,'node_modules'),'dir');
  return root;
}
export function baseline(){
  const root=join(control,'capital');
  return existsSync(root)?root:snapshot(control);
}
import {createHash} from 'node:crypto';
// Compare the rendered placements separately from the road surfaces. The
// candidate appends its own immutable instances after this prefix.
export function preserved(w){
  const end=w.junction63?.first??w.data.length/12;
  const digest=x=>createHash('sha256').update(x).digest('hex');
  const tally={};
  for(const d of w.draws)if(d.first<end)tally[d.mesh]=(tally[d.mesh]||0)+d.count;
  return {end,tally,rows:digest(Buffer.from(w.data.buffer,w.data.byteOffset,48*end)),
    lights:digest(JSON.stringify(w.lights)),movers:digest(JSON.stringify(w.traffic.movers))};
}
