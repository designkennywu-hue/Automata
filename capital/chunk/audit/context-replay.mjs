// City 8 matched broad rays for the private B15 square. From capital run
// node chunk/audit/context-replay.mjs (or the stages signs, capture, cross, compare).
// Source scripts run from stdin with file URL imports. Nothing in either staged
// tree, and neither original checker, is edited during the replay.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const here=new URL('.',import.meta.url),out='/tmp/astra-b15/ghosts';
mkdirSync(out,{recursive:true});
const roots={shop:'/tmp/astra-b14/shops/after',walls:'/tmp/astra-b15/walls/after'};
const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f));
const file=f=>read(new URL(f,here)),dump=(name,x)=>writeFileSync(out+'/'+name+'.json',JSON.stringify(x,null,2)+'\n');
const job=process.argv[2],go=kind=>!job||job===kind;
function run(variant,code,args=[]){
  const script=code.replaceAll("'./","'"+here.href);
  assert(!script.includes('write(folder+'));
  const env={...process.env,ROOT:roots[variant]+'/capital',TMPDIR:out};
  for(const v of ['SOLID_VIEWS','SOLID_RADIUS','SOLID_REPLAY_POST','BIOME_JOB_SEED'])delete env[v];
  return execFileSync(process.execPath,['--input-type=module','-',...args],{input:script,env,encoding:'utf8'});
}
if(go('signs')){
  const code=file('campus-stage14-rays.mjs')
    .replace("const folder='/tmp/astra-b14/arcade'","const folder='"+out+"'")
    .replace("process.env.ROOT=folder+'/capital';","")
    .replace("json(folder+'/capital/src/chunk/campus-mass.json')","json(process.env.ROOT+'/src/chunk/campus-mass.json')")
    .replace("json(folder+'/kit.json')","json('/tmp/astra-b14/arcade/kit.json')")
    .replace("write(folder+'/rays.json',report);","write('"+out+"/rays.json',report);");
  assert(!code.includes('folder+'));
  writeFileSync(out+'/signs.log',run('walls',code));
  const r=json(out+'/rays.json');
  console.log('Integrated',r.letters.visible,r.bottom.visible,r.moon.visible,r.shopFloors.length);
}

const src=file('solid.mjs');
const expected=k=>proof(read('/tmp/astra-b15/check-'+k+'/solid.log'));
function proof(text){return JSON.parse(text.match(/^proof (.*)$/m)[1]);}
const recording=`
import {writeFileSync,readFileSync} from 'node:fs';
const mismatches=[],tags=[],attempts=[];
const save=(p,obj)=>writeFileSync('${out}/'+p+'.json',JSON.stringify(obj)+'\\n');
const get=p=>JSON.parse(readFileSync('${out}/'+p+'.json'));
function point(q){return q&&{t:q.t,p:q.p,n:q.n,mesh:q.b.name,mat:q.b.mat};}
`;
function instrument(src){
  const text=src
    .replace('if(V.near(o)[0]<.4){at=null;',`if(n===143){
      const [clear,nearest]=V.near(o);
      attempts.push({o,d,s,clear,nearest:nearest?.name,mesh:at?.b?.name});
    }
    if(V.near(o)[0]<.4){at=null;`)
    .replace('lines.push([s,','tags.push(at?.b?.name);lines.push([s,')
    .replace('H++;','H++;mismatches.push({line:n,type:"hole",p:a.p});')
    .replace('G++;',`G++;
      const [near,body]=V2.near(b.p);
      const pos=b.p.map((x,i)=>i===1?x+5:x);
      mismatches.push({line:n,type:b.b?"body":"ground",p:b.p,origin:o,direction:d,
        land:B.land(b.p[0],b.p[2]),near,nearest:body?.name,ta,tb,
        visual:point(a),down:point(V2.ray(pos,[0,-1,0],10)),up:point(V2.ray(b.p,[0,1,0],20))});`);
  assert(text.includes('tags.push')&&text.includes('line:n,type:"hole"')&&text.includes('near,nearest'));
  return text;
}
const keys=Object.keys(roots);
if(go('capture')){
  for(const k of keys){
    const code=recording+instrument(src).replace('  return ok;',`
    save('${k}',{lines,starts,mismatches,tags,spots,attempts});
    return ok;`);
    const output=run(k,code,['city','3000','10','8']);
    writeFileSync(out+'/'+k+'.log',output);
    const p=proof(output);
    assert.deepEqual(p,expected(k),'Original proof '+k);
    console.log('Full original proof',k,p.n,p.G,p.hash,p.startsHash);
  }
}

if(go('cross')){
  // Retain the exact ray, hole and ghost tests. Replay from the stored
  // origins without relocating a ray whose original support has changed.
  const start=src.indexOf('    const a=V.ray(o,d,40)'),end=src.indexOf('    at=a||null;');
  assert(start>0&&end>start);
  for(const target of keys){
    const prefix=src.slice(0,src.indexOf('  const starts=[]'));
    const code=recording+prefix+`
  for(const source of ['shop','walls']){
    const fixed=get(source);
    const lines=[],holes={},ghosts={},nearOrigins=[];
    const at=null;
    mismatches.length=0;
    let n=0,H=0,G=0;
    for(const row of fixed.lines){
      s=row[0];
      const o=row.slice(1,4),d=row.slice(4,7);
      if(V.near(o)[0]<.4)nearOrigins.push(n+1);
`+instrument(src.slice(start,end))+`
    }
    const result={source,target:'${target}',n,H,G,mismatches,nearOrigins,hash:digest(lines),lines};
    save(source+'-on-${target}',result);
    console.log(source,'on','${target}',n,'lines',H,'holes',G,'ghosts',nearOrigins.length,'near');
  }
}
await scan('city');`;
    console.log(run(target,code,['city','3000','10','8']).trim());
  }
}

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function bounds(k){
  const root=roots[k]+'/capital/src/chunk/',spec=json(root+'campus-mass.json'),vertices=[],transforms=[];
  assert(read(root+'interiors.js').includes('w.foundationGround=()=>10'));
  for(const [name,faces] of Object.entries(spec.ground.patches)){
    const d=spec.draws.find(v=>v.mesh==='landCampus_'+name);
    const row=spec.data.slice(12*d.first,12*d.first+7);
    transforms.push(row);
    const [x,y,z,a,w,,l]=row,c=Math.cos(a),s=Math.sin(a);
    assert.equal(y,10);
    for(const [u,v] of faces.flat()){
      vertices.push([x+w*u*c+l*v*s,z-w*u*s+l*v*c]);
    }
  }
  return {ground:spec.ground,transforms,triangles:vertices.length/3,limits:[0,1].map(i=>
    [Math.min(...vertices.map(q=>q[i])),Math.max(...vertices.map(q=>q[i]))])};
}
if(go('compare')){
  const field=bounds('shop');
  assert.deepEqual(field,bounds('walls'),'Study pavement changed');
  const [[lo,hi],[north,south]]=field.limits;
  const rest=([x,,z])=>Math.max(lo-x,x-hi,north-z,z-south);
  const matrix=[],points=new Map(),native={};
  for(const source of keys){
    const orig=native[source]=json(out+'/'+source+'.json'),p=expected(source);
    assert.deepEqual(proof(read(out+'/'+source+'.log')),p);
    for(const target of keys){
      const fixed=json(out+'/'+source+'-on-'+target+'.json');
      assert.equal(fixed.n,p.n);assert.equal(fixed.G,p.G);assert.equal(fixed.H,p.H);
      assert.deepEqual(fixed.mismatches,orig.mismatches);
      const common=orig.lines.map((q,i)=>!fixed.nearOrigins.includes(i+1));
      const input=rows=>rows.map(t=>t.slice(0,7));
      assert.deepEqual(input(fixed.lines),input(orig.lines));
      if(source===target){
        assert.deepEqual(fixed.lines,orig.lines);
        assert.equal(fixed.hash,p.hash);
        assert.equal(fixed.nearOrigins.length,0);
      }
      for(const q of fixed.mismatches){
        assert.equal(q.type,'ground');
        assert.equal(q.land,10);
        assert(rest(q.p)>0&&common[q.line-1]);
        const k=q.p.join(',');
        if(!points.has(k))points.set(k,{p:q.p,overhang:rest(q.p),collision:q.tb,visualLimit:q.ta});
        points.get(k)[source]=q.line;
      }
      matrix.push({source,target,lines:fixed.n,holes:fixed.H,ghosts:fixed.G,
        near:fixed.nearOrigins,common:common.filter(Boolean).length,
        changedHits:fixed.lines.filter((q,i)=>!equal(q,orig.lines[i])).length});
    }
  }
  const {shop:a,walls:b}=native;
  assert.deepEqual(a.spots,b.spots);
  const first=part=>a.lines.findIndex((q,i)=>!equal(part(q),part(b.lines[i])))+1;
  const timeline={firstChangedHit:first(q=>q),firstChangedOrigin:first(q=>q.slice(1,4)),
    firstChangedState:first(q=>q[0]),shopAttempt:a.attempts,wallsAttempt:b.attempts,
    changedStarts:a.starts.filter((q,i)=>!equal(q,b.starts[i])).map(q=>q.slice(0,2))};
  const result={limits:field.limits,triangles:field.triangles,points:[...points.values()],matrix,timeline};
  dump('result',result);
  console.log(result);
}
