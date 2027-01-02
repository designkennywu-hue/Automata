// Reuse precisely the B12 timer's B9 source. Write only private copies.
// node chunk/audit/park-tower-stage.mjs --build
import {mkdirSync,cpSync,readFileSync,writeFileSync,statSync,existsSync,symlinkSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('../../',import.meta.url));
const study='/tmp/astra-b9/passes/copy-9aIovy',out='/tmp/astra-b13/tower';
export function distant(D,i,X,Y,Z,focal){
  const j=12*i,dx=D[j]-X,dy=D[j+1]-Y,dz=D[j+2]-Z;
  const size=Math.max(D[j+4],D[j+5],D[j+6]);
  // Use a conservative rounded-up diagonal. Hold full detail inside 200m,
  // or whenever sub-shelf detail could still exceed one pixel.
  const r=size*1.4+.1;
  const limit=r+Math.max(200,(size+.04)*focal/13);
  return dx*dx+dy*dy+dz*dz>limit*limit;
}
export function collect(D,first,count,X,Y,Z,focal,emit){
  // Neighbouring near pieces stay together across small far gaps.
  let k=first,near=-1,last=-1;
  for(let i=first;i<first+count;i++){
    if(!distant(D,i,X,Y,Z,focal)){
      if(near<0)near=i;
      last=i;
    }else if(near>=0&&i-last>=8){
      if(near>k)emit(true,k,near-k);
      emit(false,near,last+1-near);k=last+1;near=-1;
    }
  }
  if(near>=0){
    if(near>k)emit(true,k,near-k);
    emit(false,near,last+1-near);k=last+1;
  }
  if(k<first+count)emit(true,k,first+count-k);
}
function test(){
  const D=new Float32Array(24*12);
  for(let i=0;i<24;i++){D[i*12]=[4,9,19].includes(i)?30:800;D[i*12+4]=5}
  const runs=[];collect(D,1,22,0,0,0,700,(f,i,n)=>runs.push([f,i,n]));
  assert.deepEqual(runs,[[true,1,3],[false,4,6],[true,10,9],[false,19,1],[true,20,3]]);
  assert(!distant(D,1,0,0,0,2500));
  console.log('PASS narrow angle retains near detail, far gaps, final index and mixed runs');
}
function stage(){
 const sizes={};
 const edit=(p,a,b)=>{
   const content=readFileSync(p,'utf8');assert.equal(content.split(a).length,2,a);writeFileSync(p,content.replace(a,b));
 };
 for(const name of ['reference','proposal']){
   const dir=join(out,name),root=join(dir,'capital');
   mkdirSync(root,{recursive:true});
   for(const file of ['src','chunk','package.json'])cpSync(join(study,'capital',file),join(root,file),{recursive:true});
   for(const f of [dir,root])if(!existsSync(join(f,'node_modules')))symlinkSync(join(home,'node_modules'),join(f,'node_modules'),'dir');
   if(!existsSync(join(dir,'drone')))symlinkSync(join(home,'../drone'),join(dir,'drone'),'dir');
   const biome=join(root,'src/chunk/monument-biome.js');
   const source=JSON.parse(readFileSync(join(home,'chunk/shots/monument/B9/final.json'))).views;
   const poses=Object.fromEntries(source.flatMap(({view,camera})=>['day','night'].map(mood=>[view+'-'+mood,{...camera,mood}])));
   edit(biome,'  return w;',`  Object.assign(w.shots,${JSON.stringify(poses)});\n  return w;`);
   if(name==='proposal'){
     const keep='  for (const [n, f] of Object.entries(F)) lay(n, f);';
     // Preserve every front profile, all original item positions, and the
     // shelf tops. Seen through the glazing, tiny side walls collapse first.
     edit(join(root,'src/chunk/monument-towers.js'),keep,keep+`
  for(const n of ['mtinside0','mtinside1','mtinside2']){
    const faces=F[n].filter(({P,N})=>N[0][2]>.9 ||
      (N[0][1]>.9&&Math.max(...P.map(p=>p[0]))-Math.min(...P.map(p=>p[0]))>.12));
    lay(n+'Distant',faces);
  }`);
     const rooms=join(root,'chunk/rooms.mjs');
     const anchor='const park=parkRanges(draws,world.data,MESH)';
     const code=[distant,collect].map(fn=>fn.toString().split('\n').filter(x=>!x.trim().startsWith('//')).join(' ')).join(' ');
     edit(rooms,anchor,anchor+'; '+code);
     edit(rooms,'        if(d.park && keep===inView){',`        if(keep===inView && (d.mesh==='mtinside0'||d.mesh==='mtinside1'||d.mesh==='mtinside2')){
          const full=MESH[d.mesh],smaller=MESH[d.mesh+'Distant'];
          collect(world.data,d.first,d.count,ex,ey,ez,H/(2*th),(far,i,n)=>put(far?smaller:full,n,i));
          continue;
        }
        if(d.park && keep===inView){`);
   }
   const pages=join(dir,'pages');
   mkdirSync(pages,{recursive:true});
   execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit'});
   sizes[name]=statSync(join(pages,'city.html')).size;
 }
 console.log(sizes);
 writeFileSync(join(out,'sizes.json'),JSON.stringify(sizes)+'\n');
}
if(fileURLToPath(import.meta.url)===process.argv[1]){
 test();
 if(process.argv.includes('--build'))stage();
}
