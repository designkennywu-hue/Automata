// Stage T-104 exclusively on a frozen copy of the joined City.
import {read,save,src,json,digest,hold,replaceOnce} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {droppedLips} from './viaduct-grade.mjs';
import {underpassPrint} from './viaduct-imprint.mjs';
hold();
const dir='/tmp/astra-b41/island',prev='/tmp/astra-b40/join';
const base=json(prev+'/plain-build.json'),site=json(prev+'/sites.json');
assert.equal(base.hash,digest(base.pages+'/city.html'));
assert.equal(base.diff.rows.changed.length,0);
mkdirSync(dir,{recursive:true});
const folder=mkdtempSync(dir+'/print-'),root=snapshot(folder,base.root),pages=folder+'/pages';
const file=root+'/src/chunk/interiors.js',sign=root+'/src/chunk/room-signs.js',rooms=root+'/chunk/rooms.mjs';
let text=read(file);
const a=text.indexOf(" block('seal',35."),b=text.indexOf(' // Through counter.',a);
assert(a>0&&b>a);
text=replaceOnce(text,text.slice(a,b),` // Four print plates and a black divider in the existing five slots.
 const tile=w.rook.start/16+12;
 for(let k=0;k<4;k++){
  const v=k%2?-.428:-2.402,h=k<2?1.635:.716;
  const centre=point(35.05,v,h);
  rows.push(...centre,a-Math.PI/2,1.966,.905,.03,71,...[ink,cream,vermilion,cream][k],tile+k);
  tags.push('imprint'+k);
 }
 block('binding',35.032,35.065,-1.422,-1.407,.704,2.57,ink);
`);
text=replaceOnce(text,'light(q.name,q.from,q.to,q.radius,q.col,q.power,q.soft,q.cut);',
 `if(q.name==='counter')light(q.name,point(36.455,-.87,2.66),point(35.72,-1.17,1.58),6,q.col,37,2.9,-.71);
 else light(q.name,q.from,q.to,q.radius,q.col,q.power,q.soft,q.cut);`);
text=replaceOnce(text,"import {lay as stageLay} from '../meshes.js';",
 "import {lay as stageLay, MESH as siteMeshes,VERT as siteVertices,INDEX as siteIndices} from '../meshes.js';");
text=replaceOnce(text,'w.printStall={first,count,tags,sources,x,y,z,r};',
 'w.printStall={first,count,tags,sources,x,y,z,r};\n droppedLips(w,'+JSON.stringify(site)+',siteMeshes,siteVertices,siteIndices,stageLay);'+
 "\n w.shotsExtra={printLaunch:{x:88.927,y:12.29,z:6799.418,dist:0,yaw:92,pitch:-3,fov:65,mood:'day'},...w.shotsExtra};");
writeFileSync(file,droppedLips.toString()+'\n'+text);
writeFileSync(sign,underpassPrint.toString()+'\n'+replaceOnce(replaceOnce(read(sign),'start+192+','start+256+'),
 '  rookLettering(ctx,world,height);','  rookLettering(ctx,world,height);underpassPrint(ctx,world);'));
writeFileSync(rooms,replaceOnce(read(rooms),'world?.rook?192:0','world?.rook?256:0'));
mkdirSync(pages);
await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2'}});
const hash=digest(pages+'/city.html');
assert.notEqual(hash,base.hash);
const trial={root,pages,hash,previous:base.hash,frozen:base.pages,fixtures:6};
save(dir+'/built.json',trial);
console.log(hash,pages);
await guarded(['--import','./chunk/audit/passage-dom.mjs','chunk/audit/geometry.mjs','city',dir+'/geometry','seed=8','size=960x540','range=850',
 'counter,61.03,11.94,6813.86,0,4,1,59,day','bench,60.11,11.94,6800.12,0,181,0,59,day',
 'north,83,15,6800,0,95,13,63,day','east,105,16,6863,0,5,16,65,day',
 'near,60.41,27,6810.3,0,0,70,65,day'],{cwd:src,env:{...process.env,ROOT:root,GOMAXPROCS:'2'}});
