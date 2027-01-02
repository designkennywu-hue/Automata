// Independent Crawl proximity log. The saved lines and original thresholds
// remain unchanged. Replay another trial's control stream with argument 1.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const here=new URL('./',import.meta.url),read=p=>readFileSync(p,'utf8');
const {root,folder}=JSON.parse(read('/tmp/astra-b17/junction/paths.json'));
const local=JSON.parse(read(join(folder,'check-trial-focus.log')).match(/^Local drops (.+)$/m)[1]);
const state=process.argv[2];
const src=read(new URL('solid.mjs',here)).replaceAll("'./","'"+here.href)
.replace('sunk++;log(worst',`console.log("proximity",JSON.stringify({i,k,point:c.p,velocity:c.v,body:b.name,bounds:[b.x0,b.y0,b.z0,b.x1,b.y1,b.z1],gap:q,
 closest:crawl.field(B,c.p).near,ground:B.land(c.p[0],c.p[2]),grip:c.grip}));
 sunk++;log(worst`)
.replace('H++;','console.log("hole",JSON.stringify({n,p:a.p,mesh:a.b.name,flag:a.b.mat}));H++;');
const env={...process.env,ROOT:root,SOLID_VIEWS:local.focus.join(','),SOLID_RADIUS:String(local.spread)};
if(state)env.SOLID_REPLAY_POST=state;
const s=execFileSync(process.execPath,['--input-type=module','-','city','3000','10','8'],{input:src,encoding:'utf8',env});
const row=JSON.parse(s.match(/^proof (.+)$/m)[1]);
assert.equal(row.n,3000);
const contacts=[...s.matchAll(/^proximity (.+)$/gm)].map(q=>JSON.parse(q[1]));
const holes=[...s.matchAll(/^hole (.+)$/gm)].map(q=>JSON.parse(q[1]));
assert.equal(holes.length,row.H);assert.equal(contacts.length,row.sunk);
writeFileSync(join(folder,'detail-'+(state||'local')+'.json'),JSON.stringify({row,contacts,holes},null,2)+'\n');
console.log('Proximity',contacts.length,'holes',holes.length,'through',row.through,JSON.stringify(contacts.slice(0,3)));
