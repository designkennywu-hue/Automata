// T-049 • private fixture. Keep the original City, its park and rail.
// Change only the occupied length of streets and append new site geometry.
import {writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {work,repo,baseline,snapshot,save,json,read,plan,X,Z,A,B,O,T} from './junction-block-base.mjs';
import {junction} from './junction-block-kit.mjs';
const params={X,Z,A,B,O,T,ramps:plan.mouths.map(t=>t.ramps)};
// These two functions become local source inside the scratch build only.
// Preserve the road's UV data by interpolating P and N together.
function trimStreets(S,Town,{X,Z,A,B,O,T,ramps}){
  const node=Town.V[63];
  if(!node||Math.hypot(node.x-X,node.z-Z)>.0001)return;
  const bands={waylane:ramps.map(a=>[a[0],a[3]]),walk:[[Z-18,Z+18]],curb:[[Z-18,Z+18]],verge:[[7300,7760]]};
  const eps=.00001,changes={};
  const clip=(p,z,s)=>{
    const out=[];
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],u=(a[2]-z)*s,v=(b[2]-z)*s;
      if(u>=-1e-9)out.push(a);
      if(u*v<0&&Math.abs(u)>1e-9&&Math.abs(v)>1e-9)out.push(a.map((x,k)=>x+(b[k]-x)*u/(u-v)));
    }
    return out.length>=3?[out]:[];
  };
  for(const key of Object.keys(bands)){
    const [left,right]=key==='waylane'?[A,B]:key==='verge'?[O,T]:[B,O];
    const kept=[];
    changes[key]=0;
    for(const f of S[key]){
      const lo=Math.min(...f.P.map(a=>a[2])),hi=Math.max(...f.P.map(a=>a[2]));
      const matches=bands[key].filter(([a,b])=>hi>a+eps&&lo<b-eps);
      if(!matches.length||f.P.some(a=>a[0]<left-eps||a[0]>right+eps)){kept.push(f);continue}
      changes[key]++;
      let pg=[f.P.map((p,i)=>[...p,...f.N[i]]).filter((p,i)=>!i||f.P[i]!==f.P[i-1])];
      for(const [a,b] of matches)pg=pg.flatMap(p=>clip(p,a,-1).concat(clip(p,b,1)));
      for(const p of pg)for(let j=1;j<p.length-1;j++){
        const q=[p[0],p[j],p[j+1]],P=q.map(v=>v.slice(0,3)),N=q.map(v=>v.slice(3));
        P.push(P[2]);N.push(N[2]);kept.push({P,N});
      }
    }
    S[key]=kept;
    if(!changes[key])throw Error('Missing junction street mesh '+key);
  }
  Town.junction63=changes;
}
function addStudy(w,model,{X,Z,ramps},V,I,M){
  if(!w.T?.junction63)return;
  for(const [name,data] of Object.entries(model.shapes)){
    const first=I.length,base=V.length/6;
    for(let j=0;j<data.length;j+=6){
      I.push(base+j/6);
      V.push(data[j],data[j+1],data[j+2],data[j+3],data[j+4],data[j+5]);
    }
    M[name]={first,count:I.length-first};
  }
  const first=w.data.length/12,data=new Float32Array(w.data.length+model.data.length);
  data.set(w.data);data.set(model.data,w.data.length);
  w.data=data;w.copies=data.length/12;
  for(const d of model.draws)w.draws.push({...d,first:d.first+first});
  w.shotsExtra={junctionStart:model.views.junctionStart,...w.shotsExtra,...model.views};
  // Follow the raised tables. The old paths, traffic count, phase,
  // lanes, horizontal lengths and speeds remain exactly the same.
  const lifts=[];
  for(const [i,t] of w.traffic.tables.entries()){
    if(t.pts.length!==6||Math.abs(t.pts[0]-X)>.0001||Math.abs(t.pts[3]-X)>.0001)continue;
    const [x,y,z,u,h,v]=t.pts,dir=Math.sign(v-z),points=[];
    for(const r of ramps)for(const [j,b] of r.entries())if((b-z)*(b-v)<0)
      points.push([x,y+(j===1||j===2?.15:0),b]);
    if(!points.length)continue;
    points.sort((a,b)=>dir*(a[2]-b[2]));
    t.pts=Float32Array.from([[x,y,z],...points,[u,h,v]].flat());
    t.s=Float32Array.from([0,...points.map(p=>Math.abs(p[2]-z)),t.L]);
    lifts.push(i);
  }
  if(lifts.length!==2)throw Error('Expected two rim segments');
  w.junction63={first,added:model.data.length/12,lifts,clip:w.T.junction63};
}
const has=k=>process.argv.includes('--'+k);
const settings=join(work,'paths.json');
const model=junction(),before=baseline();
console.log(model.stats,model.draws.length,'batches');
if(has('self-test')){
  const q=structuredClone(model.stats);
  assert(q.heights.fan<5&&q.heights.street<5&&q.retained.leaf===857);
  assert(q.oldMask>2884&&q.toes>0&&q.joins>0);
  const node={V:Array(63).fill(null).concat({x:X,z:Z})};
  assert.throws(()=>trimStreets({waylane:[]},node,params),/Missing/);
  assert.throws(()=>addStudy({T:{junction63:true},data:[],draws:[],traffic:{tables:[]}},{shapes:{},data:[],draws:[],views:{}},params,[],[],{}),/two rim/);
  console.log('Missing road and missing traffic controls pass');
}
if(!['stage','page','pictures'].some(has))process.exit(0);
function stage(){
  const folder=mkdtempSync(join(work,'after-')),root=snapshot(folder,before),pages=join(folder,'pages');
  mkdirSync(pages);
  const chunk=join(root,'src/chunk'),bundle=join(chunk,'junction63.json');
  save(bundle,{...model,params});
  function insert(name,code,from,to){
    const file=join(chunk,name),old=read(file);
    assert.equal(old.split(from).length,2,from);
    writeFileSync(file,code+'\n'+old.replace(from,to));
  }
  const data="import junctionData from './junction63.json';\n";
  const anchor='  for (const n in S) { lay(pre + n';
  insert('dense.js',data+trimStreets.toString(),anchor,
    '  if(K.storefront)trimStreets(S,T,junctionData.params);\n'+anchor);
  const install="import {VERT as JV,INDEX as JI,MESH as JM} from '../meshes.js';\n";
  const end='  return world;\n}';
  insert('interiors.js',data+install+addStudy.toString(),end,
    "  if(name==='city')addStudy(world,junctionData,junctionData.params,JV,JI,JM);\n"+end);
  return {root,folder,pages,before};
}
const active=has('stage')?stage():json(settings);
if(has('stage'))save(settings,active);
const {folder,root,pages}=active;
console.log(folder);
assert(root.startsWith(work+'/after-'));
assert.deepEqual(json(join(root,'src/chunk/junction63.json')),JSON.parse(JSON.stringify({...model,params})));
save(join(folder,'model.json'),{...model.stats,views:model.views});
const launch=(file,args,cwd=root)=>execFileSync(process.execPath,[file,...args],{cwd,env:{...process.env,ROOT:root},stdio:'inherit'});
if(has('pictures'))launch('chunk/audit/geometry.mjs',['city',join(folder,'views'),'seed=8','range=1700','size=960x540','junction','vergePlot','bakeryCourt','costumeGate','junctionTurn','meadowCross','streetAir','hireCourt','pickup','figStall'],repo);
if(has('page'))launch('chunk/build.mjs',['city',pages]);
