// From capital run node chunk/audit/night-trade-check.mjs [stage|replay|probe].
import assert from 'node:assert/strict';
import {mkdirSync,cpSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {trade} from './night-trade.mjs';
const src='/tmp/astra-b15/walls/after',out='/tmp/astra-b16/trade',file='/capital/src/chunk/campus-mass.json';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const dump=(k,x)=>writeFileSync(out+'/'+k+'.json',JSON.stringify(x,null,2)+'\n');
const here=new URL('.',import.meta.url),job=process.argv[2];
mkdirSync(out,{recursive:true});
function stage(mode){
  const root=out+'/'+mode;
  mkdirSync(root+'/capital',{recursive:true});
  for(const key of ['drone','node_modules','capital/src','capital/chunk','capital/node_modules','capital/package.json']){
    if(!existsSync(root+'/'+key))cpSync(src+'/'+key,root+'/'+key,{recursive:true});
  }
  const s=json(src+file),old=json(src+file),result=trade(s,{mode});
  assert.equal(s.draws.length,old.draws.length);
  for(const d of old.draws){
    const q=s.draws[d.first];
    assert.deepEqual({...q,r:d.r},d);assert(q.r>=d.r);
  }
  assert.deepEqual(s.views,old.views);
  for(const key of ['lights','data']){
    const before=old[key],now=s[key];assert.equal(now.length,before.length);
    const changed=new Set();
    for(const [i,v] of now.entries())if(v!==before[i])changed.add(Math.floor(i/12));
    const expected=key==='lights'?result.lights??result.silenced:result.rows??[];
    assert.deepEqual([...changed],expected,key);
  }
  dump(mode+'/changes',result);
  writeFileSync(root+file,JSON.stringify(s));
  console.log(mode,result);
}
if(!job||job==='stage')for(const key of ['fixtureOff','lightOff','final'])stage(key);

function rerun(name,code,args=[]){
  // Redirect paths only. Preserve all assertions, control readings and
  // their original distances and tolerances.
  const script=code.replaceAll("'./","'"+here.href);
  execFileSync(process.execPath,['--input-type=module','-',...args],{input:script,stdio:['pipe','inherit','inherit']});
  console.log(name,'passed');
}
function replay(folder){
  const lease=read(new URL('lease-join-check.mjs',here))
    .replace("folder=out+'/'+mode","folder="+JSON.stringify(folder))
    .replace("read(folder+'/../before/checks.json')","read(out+'/before/checks.json')");
  assert(lease.includes('folder="'+folder+'"'));
  rerun('fit and trips',lease,['after']);
  const rays=read(new URL('campus-stage14-rays.mjs',here))
    .replace("const folder='/tmp/astra-b14/arcade'","const folder='"+folder+"'")
    .replace("json(folder+'/kit.json')","json('/tmp/astra-b14/arcade/kit.json')");
  assert(rays.includes("const folder='"+folder+"'"));
  rerun('arcade signs',rays);
  const before=json(src+'/checks.json'),after=json(folder+'/checks.json');
  for(const k of ['journeys','campus','connector','trips','labels','marks'])assert.deepEqual(after[k],before[k]);
  const costs=after.costs.map(({view,calls,triangles},i)=>{
    const old=before.costs[i];
    assert.equal(old.view,view);
    assert(calls<=old.calls);
    return {view,calls:calls-old.calls,triangles:triangles-old.triangles};
  });
  dump('cost-deltas',costs);
}
if(!job||job==='replay')replay(out+'/final');

async function probe(mode){
  const root=mode==='before'?src:out+'/'+mode;
  process.env.TMPDIR=out;
  process.env.ROOT=root+'/capital';
  const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs');
  const L=await load('city',8),geo=truth(L,[],true),s=json(root+file);
  assert.deepEqual(L.world.lights,new Float32Array(s.lights));
  const report={mode};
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
  report.addresses=addresses.length;
  const positions=[],intensities=[];
  // Probe the former stipple band at the fixed REED eye. Use independent
  // cosine-weighted short contact rays with a 0.60 m reach. This matches
  // the near AO radius at these depths, without drawing a frame.
  for(let x=505;x<=589;x+=6)for(const y of [156,158,160,162,164,166,168]){
    const hit=sample('arcadeNear-night',.8*x,.8*y);
    const [u,v,w]=hit.p;
    assert(Math.abs(v-(mode==='final'?13.428:13.49))<.002,JSON.stringify([x,y,hit.b.name,v]));
    let blocked=0;
    for(let j=0;j<64;j++){
      const a=j*PI*(3-Math.sqrt(5)),t=Math.sqrt((j+.5)/64),d=[cos(a)*t,-Math.sqrt(1-t*t),sin(a)*t];
      const contact=geo.ray([u,v-.003,w],d,.6);
      if(contact)blocked++;
    }
    positions.push(blocked);
    intensities.push(red(s.lights.slice(960,972),hit));
  }
  const mean=a=>a.reduce((n,t)=>n+t,0)/a.length,round=t=>+t.toFixed(6);
  report.contact={positions:positions.length,rays:64*positions.length,
    occluded:positions.reduce((n,t)=>n+t),maxOcclusion:max(...positions)/64,
    averageDirect:round(mean(intensities)),maxDirect:round(max(...intensities)),
    nonzeroDirect:intensities.filter(q=>q>0).length};
  report.positions=positions;
  report.intensities=intensities;

  if(mode==='final'){
    const before=json(src+file).lights,measure=[],hood=s.lights.slice(-12,-9);
    for(const y of [221,235,242])for(const x of [331,348,366,388,407]){
      const h=sample('fitDiner',x,y),[u,height,v]=local(h.p);
      assert(u===7.37||v===7.51);
      const old=red(before,h),now=red(s.lights,h);
      const d=h.p.map((q,j)=>q-hood[j]),m=hypot(...d);
      const hit=geo.ray(hood,d.map(q=>q/m),m+.01);
      assert(hit&&Math.abs(hit.t-m)<.002);
      measure.push({x,y,u,height,v,old,now});
    }
    const hoodGap=geo.ray(hood,[0,1,0],.15).t;
    assert(Math.abs(hoodGap-.058)<.001);
    const avg=field=>round(mean(measure.map(t=>t[field])));
    report.range={before:avg('old'),after:avg('now'),hoodGap,
      brighter:measure.filter(t=>t.now>t.old).length,samples:measure.length};
    report.measure=measure;
    // Follow the native SHOP room seed on the existing mesh. This is a
    // float32 reference. Device sine approximations can vary.
    const [x,y,z,a,w,h,d,m,r,g,b,seed]=s.data.slice(5563*12,5564*12);
    assert(m===7&&w>=1.2&&h>=1.10&&h<1.88&&d<=.16&&r>.84&&g>.48&&b>.23);
    const F=Math.fround,fract=x=>x-Math.floor(x);
    const offset=x=>F(Math.floor(F(x)*F(.24))+F(F(seed)*87));
    const hashArg=F(F(offset(x)*F(127.1))+F(offset(z)*F(311.7)));
    const id=fract(F(F(sin(hashArg))*F(43758.5453)));
    assert(id>.42&&id<.67,'Room reference needs both lamp and curtain');
    const depth=2.4+2.5*fract(id*31),lamp=depth*.36;
    const dir=s.views['stage07-night'],T=sin(a),R=cos(a);
    const targetX=(fract(id*17)-.5)*.79,targetY=.48;
    const ground=[dir.x,dir.y,dir.z];
    let visible=0;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const u=(targetX+i*.043)*(w/2+.2),v=(targetY+j*.033)*(h/2+.17);
      const offset=[x+R*u+T*(d/2-lamp),y+h/2+v,z-T*u+R*(d/2-lamp)];
      const ray=offset.map((q,k)=>q-ground[k]),t=hypot(...ray);
      const face=geo.ray(ground,ray.map(q=>q/t),t+.01);
      if(face?.b.mat===7&&face.b.name==='box'&&Math.abs(T*(face.p[0]-x)+R*(face.p[2]-z)-d/2)<.001)visible++;
    }
    assert.equal(visible,25);
    report.room={id,seed,visible,depth,lamp,material:m};
  }
  dump(mode+'-probes',report);
  console.log(mode,report.contact,report.range??'',report.room??'');
}

if(job==='readOne')await probe(process.argv[3]);
if(!job||job==='probe'){
  for(const mode of ['before','fixtureOff','lightOff','final'])
    execFileSync(process.execPath,[process.argv[1],'readOne',mode],{stdio:'inherit'});
  const get=name=>json(out+'/'+name+'-probes.json');
  const b=get('before'),s=get('fixtureOff'),l=get('lightOff'),f=get('final');
  assert.deepEqual(b.positions,l.positions);
  assert.deepEqual(b.intensities,s.intensities);
  assert.equal(l.contact.maxDirect,0);
  assert(f.contact.occluded<b.contact.occluded);
  assert(f.range.after>f.range.before);
}
