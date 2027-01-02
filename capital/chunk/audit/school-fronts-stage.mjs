// City seed 8, T-076. Re-cut B23's strip in its own private layer.
// Never change the game's building or material generators.
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {ready,json,read,save} from './school-court-base.mjs';
import {home,base,source,views} from './school-fronts-survey.mjs';
import {schoolGround} from './school-fronts-ground.mjs';
import {schoolFronts} from './school-fronts-kit.mjs';
export const file=home+'/paths.json';
export function coatSchool(w,changed){
 // Match the exact source dimensions, level and material in dense.js and
 // towers.js. This also catches identical hardware outside the three shots.
 const D=w.data,rows={post:[],bin:[],hood:[]},eq=(x,y)=>Math.abs(x-y)<.0001;
 for(const d of w.draws){
   if(d.mover||d.mesh!=='box'||d.live!==undefined)continue;
   for(let i=d.first;i<d.first+d.count;i++){
     const k=12*i,y=D[k+1],b=D[k+4],h=D[k+5],t=D[k+6],m=D[k+7],r=D[k+8],g=D[k+9],l=D[k+10];
     const post=m===65&&eq(y,10.13)&&eq(b,.28)&&eq(h,9)&&eq(t,.28)&&eq(r,.33)&&eq(g,.32)&&eq(l,.30);
     const bin=m===0&&eq(y,10.13)&&eq(b,.5)&&eq(h,1.05)&&eq(t,1.7)&&eq(r,.25)&&eq(g,.04)&&eq(l,.03);
     const hood=m===0&&eq(y,12.93)&&eq(h,.55)&&eq(t,1.3)&&r>g*1.24&&g>l*1.09&&l<.20;
     if(!post&&!bin&&!hood)continue;
     if(changed[i])throw Error('Already painted '+i);
     changed[i]=Array.from(D.subarray(k,k+12));D[k+7]=8265;
     if(post)D.set([.193,.218,.217],k+8);
     rows[post?'post':bin?'bin':'hood'].push(i);
   }
 }
 w.schoolCoats=rows;
}
export function edit(code,kit){
 const a=code.indexOf(' // Light limestone bands'),b=code.indexOf(' // Lanterns under',a);
 assert(a>0&&b>a);assert.equal(code.slice(a,b).split("pave('").length,6);
 const call=' const first=D.length/12,data=new Float32Array(D.length+parts.length*12);';
 assert.equal(code.split(call).length,2);
 code=code.slice(0,a)+' schoolGround(w,put);\n coatSchool(w,changed);\n'+code.slice(b);
 const funcs=schoolGround.toString()+'\n'+coatSchool.toString()+'\n';
 return funcs+code.replace(call,()=>kit+call);
}
export function stage(){
 ready();const finish=process.argv.includes('--freeze'),onlyGrade=process.argv.includes('--ground');
 assert(!onlyGrade||!finish);mkdirSync(home,{recursive:true});
 const folder=finish?join(home,'after'):mkdtempSync(join(home,onlyGrade?'grade-':'test-'));
 if(finish)assert(!existsSync(folder)&&!existsSync(file),'Keep frozen page');
 const root=snapshot(folder,source),pages=join(folder,'pages'),entry=join(root,'src/chunk/interiors.js');
 mkdirSync(pages);
 const kit=onlyGrade?'':schoolFronts.toString()+';schoolFronts(w,put);';
 writeFileSync(entry,edit(read(entry),kit));
 const state={folder,root,source,before:base,pages,views};
 console.log(folder);save(join(home,'current.json'),state);
 if(finish||process.argv.includes('--page')){
   ready();
   execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 }
 if(finish)save(file,state);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage();
