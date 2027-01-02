// From capital, node chunk/audit/square-trade-check.mjs [stage|probe|replay].
// Seed 8 private B14 checkout. Writes only inside /tmp/astra-b15/trade.
import {mkdirSync,readFileSync,writeFileSync,cpSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {trade} from './square-trade.mjs';
const out='/tmp/astra-b15/trade',src='/tmp/astra-b14/shops/after',file='/capital/src/chunk/campus-mass.json';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const dump=(p,x)=>writeFileSync(out+'/'+p+'.json',JSON.stringify(x,null,2)+'\n');
const here=new URL('.',import.meta.url);
const action=process.argv[2];
mkdirSync(out,{recursive:true});
function stage(){
  const spec=json(src+file),ref=json(src+file);
  const info=trade(spec);
  assert.deepEqual(spec.data.slice(0,ref.data.length),ref.data);
  assert.deepEqual(spec.lights.slice(0,ref.lights.length),ref.lights);
  assert.deepEqual(spec.views,ref.views);
  for(const d of ref.draws){
    const q=spec.draws[d.first];
    assert.deepEqual({...q,r:d.r},d);
    if(!q.mesh.startsWith('10Arcade'))assert.deepEqual(q,d);
  }
  for(const k of ['drone','node_modules','capital/src','capital/chunk','capital/node_modules','capital/package.json']){
    if(!existsSync(out+'/'+k))cpSync(src+'/'+k,out+'/'+k,{recursive:true});
  }
  dump('changes',info);writeFileSync(out+file,JSON.stringify(spec));
  console.log('Fit',info.extra,info.extraTriangles,'triangles',info.proof);
}
function rerun(name,code,args=[]){
  // Redirect paths only. Preserve all assertions, control readings and
  // their original distances and tolerances.
  const script=code.replaceAll("'./","'"+here.href);
  execFileSync(process.execPath,['--input-type=module','-',...args],{input:script,stdio:['pipe','inherit','inherit']});
  console.log(name,'passed');
}
function replay(){
  const lease=read(new URL('lease-join-check.mjs',here))
    .replace("folder=out+'/'+mode","folder="+JSON.stringify(out))
    .replace("read(folder+'/../before/checks.json')","read(out+'/before/checks.json')");
  assert(lease.includes('folder="'+out+'"'));
  rerun('fit and trips',lease,['after']);
  const rays=read(new URL('campus-stage14-rays.mjs',here))
    .replace("const folder='/tmp/astra-b14/arcade'","const folder='"+out+"'")
    .replace("json(folder+'/kit.json')","json('/tmp/astra-b14/arcade/kit.json')");
  assert(rays.includes("const folder='"+out+"'"));
  rerun('arcade signs',rays);
  const before=json(src+'/checks.json'),after=json(out+'/checks.json');
  for(const k of ['journeys','campus','connector','trips','labels','marks'])assert.deepEqual(after[k],before[k]);
  const costs=after.costs.map(({view,calls,triangles},i)=>{
    const old=before.costs[i];
    assert.equal(old.view,view);
    assert(calls-old.calls<=5);
    return {view,calls:calls-old.calls,triangles:triangles-old.triangles};
  });
  dump('cost-deltas',costs);
}
if(!action||action==='stage')stage();
if(!action||action==='replay')replay();
if(!action||action==='probe')await probe();
async function probe(){
  process.env.ROOT=out+'/capital';
  const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs');
  const L=await load('city',8),geo=truth(L,[],true),s=json(out+file);
  const {sin,cos,hypot,tan,PI,min,max}=Math;
  const {angle:A,origin:[X,Z]}=json('chunk/shots/city/B7/survey.json'),S=sin(A),C=cos(A);
  const local=([x,y,z])=>[(x-X)*C-(z-Z)*S,y-10,(x-X)*S+(z-Z)*C].map(t=>+t.toFixed(3));
  function sample(key,x,y){
    const c=s.views[key],a=c.yaw*PI/180,p=c.pitch*PI/180,scale=tan(c.fov*PI/360);
    const across=scale*(x-400)/225,up=scale*(225-y)/225,ahead=cos(p)+sin(p)*up;
    const v=[cos(a)*across-sin(a)*ahead,cos(p)*up-sin(p),-sin(a)*across-cos(a)*ahead];
    return geo.ray([c.x,c.y,c.z],v.map(q=>q/hypot(...v)),80);
  }
  const old=json('/tmp/astra-b15/tenants/shop.json'),addresses=[];
  assert.equal(old.identities.length,117);
  for(const wanted of old.identities){
    const records=L.world.retail.filter(t=>t.id===wanted.id);
    assert.equal(records.length,1);
    const {id,x,y,z,work,use,type,width,depth}=records[0];
    assert.deepEqual({id,x,y,z,work,use,type,width,depth},wanted);
    addresses.push({id,floor:L.W.floor(x,z,y+.16,.05),occupied:!!L.W.solid(x,z,y+.08,y+1.91)});
  }
  assert.deepEqual(addresses,old.addresses);
  // Same unshadowed direct component as lease-join-check, evaluated on
  // actual first hits from the unchanged road eye. Also verify open paths
  // back to the hood and the ceiling recess independently of brightness.
  function red(lights,{p,n}){
    let r=0;
    for(let i=0;i<lights.length;i+=12){
      const d=p.map((q,j)=>lights[i+j]-q),m=hypot(...d);
      if(!m||m>=lights[i+3])continue;
      const u=d.map(x=>x/m),k=max(0,n.reduce((t,q,j)=>t+q*u[j],0));
      const a=-u.reduce((t,q,j)=>t+q*lights[i+8+j],0),cut=lights[i+11];
      const cone=max(0,min(1,(a-cut)/(min(1,cut+.35)-cut)));
      r+=lights[i+4]*k*cone*cone*(3-2*cone)*(1-m*m/lights[i+3]**2)**2/(m*m+lights[i+7]);
    }
    return r;
  }
  const before=json(src+file).lights,measure=[],hood=s.lights.slice(-12,-9);
  for(const y of [221,235,242])for(const x of [331,348,366,388,407]){
    const h=sample('fitDiner',x,y),[u,height,v]=local(h.p);
    assert(u===7.37||v===7.51);
    const old=red(before,h),now=red(s.lights,h);
    const d=h.p.map((q,j)=>q-hood[j]),m=hypot(...d);
    const hit=geo.ray(hood,d.map(q=>q/m),m+.01);
    assert(hit&&Math.abs(hit.t-m)<.002);
    assert(now>old);
    measure.push({x,y,u,height,v,old,now});
  }
  function ceiling(p){
    const hit=geo.ray(p,[0,1,0],.6);assert(hit);
    return {distance:hit.t,mesh:hit.b.name};
  }
  const range=ceiling(hood),trough=s.lights.slice(-24,-21);
  const lamp=ceiling(trough),gap=ceiling([trough[0],13.31,trough[2]]);
  assert(Math.abs(range.distance-.058)<.001&&Math.abs(lamp.distance-.041)<.001);
  assert(Math.abs(gap.distance-.18)<.001);
  const wall={before:measure.reduce((n,t)=>n+t.old,0)/15,after:measure.reduce((n,t)=>n+t.now,0)/15};
  const summary={register:addresses.length,occupied:addresses.filter(a=>a.occupied).length,range,lamp,gap,wall};
  console.log(summary);dump('probe',{...summary,measure});
}
