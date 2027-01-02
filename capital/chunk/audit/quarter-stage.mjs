// T-085. The two approved B26 builds remain immutable. Stage off the ward.
import {join} from 'node:path';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {snapshot} from './junction-block-base.mjs';
import {hold,src,read,json,digest,save,replaceOnce} from './idle-city-base.mjs';
export const home='/tmp/astra-b27/join',file=join(home,'paths.json');
const {cos,sin,hypot,PI}=Math,linear=v=>[16,8,0].map(k=>(((v>>k)&255)/255)**2.2);
function trim(m,i,fill){
 const at=i*12,[x,y,z,a,b,h,d]=m.data.slice(at,at+7),c=cos(a),s=sin(a);
 const first=m.data.length/12;
 let rad=0;
 function box(u,v,Y,B,H,D,t,rot=0){
   assert(v>=D/2&&Math.min(B,H,D)>.003&&Y>=0&&Y+H<=h);
   const V=d/2+v;
   const X=x+c*u-s*V,Z=z-s*u-c*V;
   m.data.push(X,y+Y,Z,a+rot,B,H,D,8208,...linear(t),-74.25);
   rad=Math.max(rad,hypot(u,Y-h/2,V)+hypot(B,H,D));
 }
 fill(box,b,h);
 const draw={mesh:'box',x,y:y+h*.5,z,r:rad,near:480,first,count:m.data.length/12-first};
 m.draws.push(draw);
 return draw;
}
export function finish(m){
 assert.equal(m.data.length,565*12);
 const copper=0xac542e,pearl=0xffdda5,ink=0x183235,teal=0x267677;
 assert.equal(m.data[91*12+7],66);
 // Backlit linen on a runner. The full width of the left return and
 // two smaller folds at the opposite jamb leave glazing in the middle.
 const upper=trim(m,91,(box,b,h)=>{
   assert(Math.abs(b-3.01)<.001&&h===3.5);
   for(let j=0;j<2;j++)box(0,.091,.065+j*(h-.18),b-.08,.034,.052,ink);
   for(let side of [-1,1]){
     const count=side===1?11:6;
     for(let i=0;i<count;i++){
       const u=side*(b/2-.102-i*.126),odd=i%2;
       const Y=.165+.022*cos(i*1.12);
       box(u,.095,Y,.156,h-.129-Y,.018,odd?0x985444:0xe5a36c,(odd?1:-1)*.602);
       box(u,.096,h-.12,.042,.064,.048,ink);
     }
   }
   box(-.135,.035,.125,.045,h-.252,.049,ink);
   box(-.22,.132,.205,1.23,.092,.244,teal);
   for(let i=0;i<6;i++){
     const H=[.33,.29,.42,.38,.41,.36][i];
     box(-.724+i*.081,.123,.297,.074,H,.142,[ink,copper,teal][i%3]);
     box(-.724+i*.081,.199,.32,.05,.022,.006,pearl);
   }
 });
 assert.equal(m.data[457*12+11],-74.5);
 // Less luminous backing behind two actual tiers of seven-inch sleeves.
 const window=trim(m,457,(box,b,h)=>{
   assert(Math.abs(b-.744)<.001&&h===1.24);
   m.data.splice(457*12+8,3,...linear(0xb06426));
   for(let i=0;i<2;i++){
     const y=.44+i*.382;
     box(0,.101,y,.731,.032,.198,ink);
     for(let k=0;k<3;k++){
       const u=(k-1)*.222;
       box(u,.098,y+.032,.205,.22,.025,[ink,teal,copper,teal,ink,teal][3*i+k]);
       box(u,.118,y+.085,.097,.102,.008,(k+i)%2?pearl:0xf09135);
       box(u,.129,y+.12,.032,.032,.008,ink);
     }
   }
 });
 return {upper,window};
}
export function stage(build){
 hold();
 const {base,ward,hall,touch,sources}=json(join(home,'inputs.json'));
 const {ward:before,hall:ref}=sources;
 assert.deepEqual(touch,{rows:[23030,23046,23048,23051],lights:[]});
 assert.equal(ward.n,541109);assert.equal(hall.end,base.n);assert.deepEqual(ward.redirects,[]);
 assert.deepEqual(ward.missing,[[23046,'box'],[23048,'box'],[23051,'box']]);
 const path=(dir,name)=>join(dir,'capital/src/chunk',name);
 for(const p of [before,ref,sources.base])assert.equal(digest(path(p,'../fleet.js')),digest(join(src,'src/fleet.js')));
 const m=json(path(ref,'listen.json'));
 for(const [i] of ward.missing){
   const e=m.edits.find(t=>t.i===i);
   assert(ward.materials.includes(i)&&e.r[7]===0&&e.next[7]===0);
   e.r[7]=e.next[7]=8265;
 }
 assert(![...m.cut,...m.edits].some(t=>t.i===23030||t.i===22273));
 const additions=finish(m);
 const folder=mkdtempSync(join(home,'district-')),source=before+'/capital',root=snapshot(folder,source);
 const pages=join(folder,'pages');mkdirSync(pages);
 const entry='interiors.js',f='finish-look.js';
 const old=read(path(ref,entry)),text=read(path(before,entry)),shared=read(path(sources.base,entry));
 const fn=old.slice(0,old.indexOf("import {linenHome}"));
 const call="  if(name==='city'){installArcade(world,listenData,stageLay);recoat(world);}";
 assert(old.startsWith('function recoat(')&&fn.endsWith('}\n'));
 assert.equal(old.slice(fn.length).replace(call+'\n',''),shared);
 const end='  return world;\n}';
 const code=replaceOnce(fn,'w.copies===533092+shift','w.copies===541109+shift')+replaceOnce(text,end,call+'\n'+end);
 writeFileSync(path(folder,entry),code);
 save(path(folder,'listen.json'),m);
 assert.equal(digest(path(before,f)),digest(path(sources.base,f)));
 // Suppress stochastic mirror samples ONLY on the underside of the
 // affected painted ceiling. The adjacent fascia stays satin.
 const finishCode=replaceOnce(read(path(ref,f)),'rough=.374+.038*mid; metal=.06; em=vec3f(0.);',
   'rough=.374+.038*mid; metal=.06; em=vec3f(0.);\n      if(gn.y< -.95 && o.w.x< -643. && o.w.z<5920.){ rough=.53; metal=0.; }');
 writeFileSync(path(folder,f),finishCode);
 save(join(folder,'fit.json'),{views:m.views,additions});
 const rec={root,folder,pages,source,sourceFolder:before,before,ref,additions,fleet:base.fleet,build};
 if(build){hold();execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}})}
 save(file,rec);console.log(folder,additions);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage(process.argv.includes('--build'));
