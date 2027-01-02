// Only the private B29 page is branched. Reuse its sheet and 6.42 m roof.
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {snapshot} from './junction-block-base.mjs';
import {json,save,digest,src,read,hold,replaceOnce} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {printStall} from './viaduct-stall.mjs';
import {duskBank} from './paper-dusk.mjs';
const old=json('/tmp/astra-b29/island/latest.json'),dir='/tmp/astra-b38/island';
assert.equal(digest(old.pages+'/city.html'),old.pageHash);
assert.equal(old.output,digest(old.root+'/'+old.relative));
const fixtures=json(dir+'/fixtures.json'),fit=json(src+'/research/viaduct-fit.json').kiosk;
const before=printStall.toString();
function revise(a,b,text){
 const i=before.indexOf(a),j=before.indexOf(b,i);
 assert(i>=0&&j>i);return [before.slice(i,j),text+'\n '];
}
const edits=[
 revise("block('press case'","block('proof'",`block('press case',35.22,35.72,-3.64,.68,0,2.78,enamel);
 block('base',35.10,35.22,-3.64,.68,0,.46,ink);
 block('mount',35.09,35.22,-3.64,.68,.46,2.78,ink);`),
 revise("block('delivery shutter'","block('counter'",`// Through counter. The street side and the collection side share an open worktop.
 block('collection plinth',35.12,35.72,.68,2.34,0,.92,enamel);
 block('collection sill',35,35.98,.68,2.4,.92,1.01,cream,plaster);
 block('right jamb',35.15,35.72,2.17,2.34,1.01,2.78,ink);
 block('rolled shutter',35.11,35.58,.68,2.17,2.47,2.78,steel);
 block('shutter rail',35.04,35.64,.68,2.17,2.36,2.47,vermilion);
 block('prints',35.29,35.7,1.62,2.05,1.01,1.14,cream,plaster);`),
 revise("block('return bin'","block('hood'",`block('return bin',36.86,37.52,1.54,2.34,0,.9,vermilion);
 block('rear shelf',36.76,37.59,1.51,2.36,.9,1.01,ink);
 block('folder rack',36.99,37.38,-3.24,-2.39,1.01,1.38,ink);
 block('register',36.94,37.22,-1.69,-1.24,1.01,1.29,vermilion);
 block('stock',36.91,37.38,-.68,-.23,1.01,1.17,cream,plaster);
 for(const v of [-3.64,2.17])block('post',36.90,37.07,v,v+.17,1.01,2.78,ink);`),
 revise('// Warm paper','const first=w.copies',`for(const q of ${JSON.stringify(fixtures)})light(q.name,q.from,q.to,q.radius,q.col,q.power,q.soft,q.cut);
 const lightStart=w.lights.length/12;`),
 ['w.copies+=count;', 'w.copies+=count;duskBank(w,lightStart,6);']
];
const next=edits.reduce((s,[a,b])=>replaceOnce(s,a,b),before);
assert.equal(edits.toReversed().reduce((s,[a,b])=>replaceOnce(s,b,a),next),before);
const mock=()=>({copies:0,data:new Float32Array(),lights:new Float32Array(),listen:true,draws:[],solids:[]});
const a=mock(),b=mock();printStall(a,fit);Function('w','fit','duskBank',next+';printStall(w,fit)')(b,fit,duskBank);
const {x,y,z,r,tags}=b.printStall;
assert.equal(b.draws.length,1);assert.equal(b.solids.length,b.copies);
assert.equal(a.lights.length,b.lights.length);
for(let i=3;i<=8;i++)assert.deepEqual(a.data.slice(i*12,i*12+12),b.data.slice(i*12,i*12+12));
for(const [,X,Y,Z,angle,W,H,D] of b.solids)for(const u of [-W/2,W/2])for(const v of [-D/2,D/2])for(const h of [0,H]){
 const dx=X-x+Math.cos(angle)*u+Math.sin(angle)*v,dz=Z-z-Math.sin(angle)*u+Math.cos(angle)*v;
 assert(Math.hypot(dx,Y+h-y,dz)<r);
 assert(Math.abs(Math.cos(angle)*dx-Math.sin(angle)*dz)<1.351);
 assert(Math.abs(Math.sin(angle)*dx+Math.cos(angle)*dz)<3.211);
}
assert.equal(tags.length,b.copies);
const writes=[];
for(const sky of [1.75,1.75,1.45,.55,.55,1.75]){
 b.air({sky});const q=[];b.lamps([],(_,values)=>q.push(values[4]));writes.push(q);
}
assert.deepEqual(writes,[[],[],[8.5],[34],[],[0]]);
console.log('Sheet preserved, '+b.copies+' contacts and bounds verified. Light changes only on sky transitions.');
if(process.argv.includes('--check'))process.exit(0);
hold();
const folder=mkdtempSync(dir+'/study-'),root=snapshot(folder,old.root),pages=folder+'/pages';
const target=root+'/'+old.relative;
writeFileSync(target,duskBank.toString()+'\n'+replaceOnce(read(target),before,next));
mkdirSync(pages);
await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2'}});
const extra=[['counter',61.03,11.94,6813.86,4,1,59],['bench',60.11,11.94,6800.12,181,0,59],
 ['eastPier',90,12.15,6830,-114,-4,72],['deckGrazing',54,16.35,6840,0,-8,72],['pressEntry',115,11.78,6904,66,-4,73]];
const terms=['day','night'].flatMap((t,i)=>[old.terms[i],...extra.map(([name,x,y,z,a,p,f])=>[name+'-'+t,x,y,z,0,a,p,f,t].join(','))]);
const pageHash=digest(pages+'/city.html');
assert.notEqual(pageHash,old.pageHash);
save(dir+'/latest.json',{folder,root,pages,pageHash,control:old.pageHash,terms,parts:b.printStall});
const lines=[['before',old.pages],['trial',pages]].map(([tag,path])=>['node chunk/look.mjs city chunk/shots/city/B38/'+tag,
 'pages='+path,'seed=8 size=1920x1080 rain=off passes=1 fixed=1',...terms].join(' '));
writeFileSync(dir+'/commands',lines.join('\n')+'\n');console.log(pages,pageHash);
