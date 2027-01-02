// T-029, steps 1–3 only. From capital: node chunk/audit/city-recovery.mjs
// Stock scanner in /tmp with a longer time budget, a recorder and one
// alternative placement per affected run. Movement and collision stay stock.
import assert from 'node:assert/strict';
import {cpSync,copyFileSync,mkdirSync,existsSync,symlinkSync,writeFileSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {Box3,Triangle,Vector3} from 'three';
const home=fileURLToPath(new URL('../../',import.meta.url));
const out='/tmp/astra-b8/recovery',cap=join(out,'capital'),audit=join(cap,'chunk/audit');
const fixtures={
  10245:{kind:'car',run:11,tick:53,mesh:'fastway',post:2058370304,start:1267941782,end:1543098209,
    origin:[-94.74177435908888,20.11000000000011,6840.6064984958575]},
  12000:{kind:'crawl',run:2,tick:1,mesh:'evCornice',post:1537220692,start:912331753,end:1268255823,
    origin:[92.25937498550688,28.672063453762785,6754.943273522564]}
};
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const dump=(file,value)=>writeFileSync(join(out,file),JSON.stringify(value,null,2)+'\n');
const trace=(name,object)=>writeFileSync(join(out,name+'.json.gz'),gzipSync(JSON.stringify(object),{level:2}));
const read=name=>JSON.parse(gunzipSync(readFileSync(join(out,name+'.json.gz'))));

if(import.meta.url===pathToFileURL(process.argv[1]).href&&process.argv[2]==='--verify'){
  // Check the files independently of the scanner, including old traces.
  for(const [n,cfg] of Object.entries(fixtures)){
    const get=mode=>JSON.parse(readFileSync(join(out,n+'-'+mode+'.json')));
    const before=get('original'),after=get('recover');
    assert.equal(before.result.through,1);assert.equal(after.result.through,0);
    const [hit]=before.hits;
    assert.equal(hit.k,cfg.tick);assert.equal(hit.visible.mesh,cfg.mesh);
    const below=hit.visible.p[1]-hit.end[1];
    assert(Math.abs(below-(cfg.kind==='car'?.000300239:.000436623))<1e-8);
    assert.deepEqual(before.result.ghosts,after.result.ghosts);
    assert.deepEqual(before.result.holes,after.result.holes);
    assert.deepEqual(before.hashes,after.hashes);
    for(const mode of ['original','recover']){
      const info=get(mode),{lines,starts,inputs,bodies}=read(n+'-'+mode);
      assert.equal(lines.length,+n);assert.equal(lines.at(-1)[0],cfg.post);
      assert.equal(info.result.s,cfg.end);assert.equal(starts.length,88);
      assert.equal(inputs.length,103680);assert.equal(bodies.length,inputs.length);
      const other=bodies.filter((_,i)=>inputs[i][0]!==cfg.kind||inputs[i][1]!==cfg.run);
      assert.deepEqual({lines:digest(lines),starts:digest(starts),inputs:digest(inputs),
        otherBodies:digest(other)},info.hashes);
    }
    assert(after.replays.length===3&&after.replays.every(q=>q.test.valid&&!q.hits.length&&q.idle<240&&q.net>2));
    console.log('Verified',n,cfg.kind,cfg.mesh,cfg.tick,'depth (mm)',below*1000);
  }
}else if(import.meta.url===pathToFileURL(process.argv[1]).href){
  mkdirSync(audit,{recursive:true});
  if(!existsSync(join(cap,'src')))for(const part of ['capital/src','capital/chunk/library','drone/src'])
    cpSync(join(home,'..',part),join(out,part),{recursive:true});
  for(const path of [out,cap,join(out,'drone')])if(!existsSync(join(path,'node_modules')))
    symlinkSync(join(home,'node_modules'),join(path,'node_modules'),'dir');
  for(const file of ['chunk/drones.mjs','package.json','chunk/audit/load.mjs','chunk/audit/truth.mjs'])
    copyFileSync(join(home,file),join(cap,file));
  let code=readFileSync(join(home,'chunk/audit/solid-b8.mjs'),'utf8');
  function replace(a,b){assert.equal(code.split(a).length,2,'Review stock scanner near '+a);code=code.replace(a,()=>b);}
  for(const [timer,ms] of [['t0',15000],['t1',15000],['t2',7000]])
    replace('performance.now() - '+timer+' < '+ms,'performance.now() - '+timer+' < 180000');
  replace('  const holes =','  const lines=[],state=()=>s; const holes =');
  replace('tb = b ? b.t : 40;', 'tb = b ? b.t : 40; lines.push([s,...o,...d,ta,tb,a?.b?.name]);');
  replace('  // the drones','  const rec=await record(w,V,{lines,n,s,H,G,sites:spots.length});');
  replace('c = crawl.createCrawl(p0);',"c = rec.place('crawl',i,h,p0,0,state(),p=>crawl.createCrawl(p));");
  replace('const c = make([h.p[0], h.p[1] + ride, h.p[2]], [0, 0, 0], rnd(6.28)), s =',
    'const initial=state(), yaw=rnd(6.28), c=rec.place(kind,i,h,[h.p[0],h.p[1]+ride,h.p[2]],yaw,initial,p=>make(p,[0,0,0],yaw)), s =');
  replace('steps++;',"steps++; rec.tick('crawl',i,k,was,c,st);");
  replace('if (!c.p.every(Number.isFinite)) { lost++;','rec.tick(kind,i,k,was,c,s); if (!c.p.every(Number.isFinite)) { lost++;');
  replace('  const ok =','  rec.finish({s,ran,steps,through,sunk,lost,E,ghosts,holes,worst}); const ok =');
  const path=join(audit,'private-scan.mjs');
  writeFileSync(path,"import {record} from "+JSON.stringify(import.meta.url)+";\n"+code);
  const numbers=process.argv[2]?[Number(process.argv[2])]:[10245,12000];
  for(const n of numbers)for(const mode of ['original','recover']){
    assert(fixtures[n]);
    const env={...process.env,MODE:mode,TMPDIR:out,ROOT:cap};
    delete env.BIOME_JOB_SEED;
    const run=spawnSync(process.execPath,[path,'city',String(n),'40','12'],{env,encoding:'utf8'});
    if(run.error)throw run.error;
    process.stdout.write(run.stdout);if(run.stderr)process.stderr.write(run.stderr);
    writeFileSync(join(out,n+'-'+mode+'.log'),run.stdout+run.stderr);
    assert.equal(run.status,0);
  }
}

export async function record(w,V,{lines,n,s,H,G,sites}){
  const cfg=fixtures[n],recovery=process.env.MODE==='recover',file=n+'-'+process.env.MODE;
  assert(cfg&&lines.length===n&&s===cfg.post&&sites===247,'Truncated or changed ray stream');
  const {solid,B,crawl,car}=w,{add,mul,unit,dot,away,flat}=crawl;
  const isCar=cfg.kind==='car',starts=[],inputs=[],bodies=[],hits=[];
  let picked,body,shape,chosen,entry,prepMs=0;
  if(isCar)body=(await import(pathToFileURL(join(out,'drone/src/car-model.js')))).buildCar().body;
  else body=(await import(pathToFileURL(join(out,'drone/src/crawl-model.js')))).buildCrawler().body;
  shape=new Box3().setFromObject(body,true);
  const segment=(a,b)=>{
    const m=away(a,b),d=unit(add(b,a,-1));
    function report(q){return q?{mesh:q.b?.name,t:q.t,p:q.p,n:q.n}:null;}
    return {length:m,visible:report(V.ray(a,d,m)),solid:report(solid.ray(B,a,d,m))};
  };
  const lift=(from,to)=>segment(add(from,unit(add(to,from,-1)),.0001),to);
  function place(kind,i,h,p,yaw,rng,make){
    starts.push({kind,i,surface:h.b.name,point:h.p,normal:h.n,p,yaw,rng});
    if(kind!==cfg.kind||i!==cfg.run)return make(p);
    assert.equal(rng,cfg.start);
    assert(away(p,cfg.origin)<1e-7);
    const time=performance.now();
    const barriers=solid.close(B,p[0],p[2]).filter(b=>b.barrier&&solid.nearest(b,p)[0]<0);
    const start={surface:h.b.name,point:h.p,normal:h.n,origin:p,yaw,lift:lift(h.p,p),
      barriers:barriers.map(b=>({gap:solid.nearest(b,p)[0],half:b.hd})),nearest:V.near(p)[0]};
    if(isCar)assert(barriers.length===1&&Math.abs(start.barriers[0].gap+.29)<1e-6);
    else assert(start.lift.visible.mesh==='evCornice'&&Math.abs(start.lift.solid.t-.697562639)<1e-7);
    picked={start,h,yaw,make};
    entry={start,physicalHull:{min:shape.min.toArray(),max:shape.max.toArray()}};
    if(!recovery)return make(p);
    chosen=plan(p,h,yaw,barriers[0]);
    entry.correction=chosen.info;
    prepMs=performance.now()-time;
    return make(chosen.position);
  }
  const matches=(kind,i)=>kind===cfg.kind&&i===cfg.run;
  function tick(kind,i,k,was,c,input){
    const {f,r,look,sport,jump,drop,aim}=input;
    inputs.push([kind,i,k,f,r,look,sport,jump,drop,...(aim?.d||[])]);
    bodies.push([...was,...c.p,...c.v]);
    if(matches(kind,i)&&away(was,c.p)>1e-4){
      const crossing=segment(was,c.p);
      if(crossing.visible||crossing.solid)hits.push({k,was,end:[...c.p],...crossing});
    }
  }
  function finish(result){
    assert.equal(result.s,cfg.end);
    assert.equal(result.steps,40*1440);
    assert.equal(result.ran,40);
    assert(Object.values(result.E).every(x=>x.runs===12));
    assert.equal(inputs.length,40*1440+48*960);
    const targetInputs=[],targetBodies=[],other=[];
    for(let j=0;j<inputs.length;j++){
      if(matches(...inputs[j])){targetInputs.push(inputs[j]);targetBodies.push(bodies[j]);}
      else other.push(bodies[j]);
    }
    trace(file,{lines,starts,inputs,bodies});
    const hashes={lines:digest(lines),starts:digest(starts),inputs:digest(inputs),otherBodies:digest(other)};
    const target=summary(targetBodies);
    const proof={n,s,H,G,sites,hashes,entry,result,target,hits,prepMs};
    dump(file+'.json',proof);
    if(!recovery){
      assert.equal(result.through,1);
      assert.equal(hits.length,1);assert.equal(hits[0].k,cfg.tick);
      assert.equal(hits[0].visible.mesh,cfg.mesh);
      assert(Math.abs(hits[0].visible.t-hits[0].solid.t)<1e-8);
      return;
    }
    const control=JSON.parse(readFileSync(join(out,n+'-original.json')));
    assert.deepEqual(hashes,control.hashes);
    const replays=[];
    for(const d of [0,.25,.5]){
      const position=add(chosen.position,chosen.axis,d);
      const test=chosen.validate(position);
      assert(test.valid,'Invalid nearby control '+d);
      const replay=drive(position,targetInputs);
      if(!d)assert.equal(digest(replay.track),digest(targetBodies),'Replay changed at the recovery point');
      replays.push({extra:d,position,test,...summary(replay.track),hits:replay.hits,ms:replay.ms});
    }
    proof.replays=replays;
    dump(file+'.json',proof);
    console.log('Recovered',cfg.kind,JSON.stringify({prepMs,target,hits,replays:replays.map(r=>[r.extra,r.net,r.idle,r.hits.length])}));
    assert(!hits.length&&!result.through&&!result.lost&&result.sunk<=control.result.sunk);
    assert(replays.every(t=>!t.hits.length&&t.idle<240&&t.net>2));
    assert(Object.keys(result.E).every(k=>result.E[k].still<=control.result.E[k].still));
  }
  function summary(track){
    let current=0,idle=0,travel=0,sunk=0;
    for(const [k,rec] of track.entries()){
      const end=rec.slice(3,6),step=away(rec,end);
      travel+=step;current=step<.001?current+1:0;idle=Math.max(current,idle);
      if(k%6===0&&V.near(end)[0]<.2)sunk++;
    }
    const last=track.at(-1).slice(3,6);
    return {ticks:track.length,idle,travel,net:away(track[0],last),last,sunk};
  }
  function drive(position,controls){
    const c=picked.make(position),track=[],hits=[];
    let ms=0;
    for(const [,,k,f,r,look,sport,jump,drop,...d] of controls){
      const start=[...c.p],input={f,r,look,sport,jump,drop};
      if(!isCar)input.aim={o:c.p,d};
      const before=performance.now();
      if(isCar)car.driveCar(c,input,B,[],1/120);
      else crawl.crawl(c,input,B,1/120);
      const fix=solid.block(B,start,c.p,c.v);
      if(fix){c.p=fix.p;c.v=fix.v;}
      ms+=performance.now()-before;
      assert(c.p.every(Number.isFinite)&&c.p[1]>-400);
      const q=segment(start,c.p);
      if(q.visible||q.solid)hits.push({k,...q});
      track.push([...start,...c.p,...c.v]);
    }
    return {track,hits,ms};
  }
  return {place,tick,finish};

  function plan(origin,h,yaw,barrier){
    const sa=Math.sin(yaw),ca=Math.cos(yaw);
    const local=p=>{const [x,y,z]=add(p,origin,-1);return new Vector3(ca*x-sa*z,y,sa*x+ca*z);};
    const normal=isCar?[barrier.s,0,barrier.c]:h.n;
    const side=p=>isCar?dot(add(p,[barrier.cx,0,barrier.cz],-1),normal):0;
    const sign=Math.sign(side(origin));
    const axis=isCar?mul(normal,sign):unit(flat([0,1,0],h.n));
    // The model's lowest body trim extends below the suspension datum.
    // Leave 5 mm in the initial pose and allow the stock springs to settle.
    const raise=isCar?Math.max(0,-shape.min.y-car.RIDE+.005):0;
    const maximum=isCar?4.4:2.1;
    const positionAt=d=>add(add(origin,axis,d),[0,1,0],raise);
    const road=isCar?w.world.H.lines.find(L=>L.name==='Expressway'):null;
    const station=p=>road?w.world.H.project(road,[p[0],p[2]]):null;
    const contacts=[];
    // Fixed-yaw body bounds cover the actual car shell or Crawl trunk.
    // The scanner's V list is made from original triangles, including roofs,
    // deck faces and the road. Cull only triangles outside the search volume.
    const sources=new Set();
    for(let d=0;d<=maximum+.5;d+=.5){
      const p=positionAt(d);
      for(const b of V.list(p[0],p[2]))sources.add(b);
    }
    const broad=shape.clone().expandByScalar(.015);
    broad.union(broad.clone().translate(local(positionAt(maximum))));
    for(const b of sources){
      if(b.y0>origin[1]+broad.max.y||b.y1<origin[1]+broad.min.y)continue;
      const {V:v,I,order}=b.skin;
      const point=k=>{
        const j=I[k]*6,x=v[j]*b.w,y=v[j+1]*b.h,z=v[j+2]*b.d;
        return local([b.px+b.co*x+b.si*z,b.py+y,b.pz+b.co*z-b.si*x]);
      };
      for(const i of order){
        const tri=new Triangle(point(i),point(i+1),point(i+2));
        if(broad.intersectsTriangle(tri))contacts.push({b,tri});
      }
    }
    const rigid=(p,extra=0,q=p)=>{
      const box=shape.clone().expandByScalar(extra);
      const sweep=box.clone().translate(local(p)).union(box.translate(local(q)));
      return new Set(contacts.filter(({tri})=>sweep.intersectsTriangle(tri)).map(({b})=>b));
    };
    const names=S=>[...S].map(b=>b.name);
    const atStart=rigid(origin);
    // The actual movement model checks four 1.06 m hull circles and axle
    // support. Also require agreement on the load-bearing surface below.
    function validate(p){
      const why=[],floor=add(p,h.n,isCar?-car.RIDE-raise:-.7);
      const placement=lift(floor,p),body=names(rigid(p,.002));
      if(placement.visible||placement.solid)why.push('placement');
      if(body.length)why.push('body');
      const down=mul(h.n,-1),probe=add(floor,h.n,.1);
      const visible=V.ray(probe,down,.2),actual=solid.ray(B,probe,down,.2);
      if(visible?.b.name!==h.b.name||!actual||Math.abs(actual.t-.1)>1e-5||
        Math.abs(visible.t-.1)>1e-5||dot(visible.n,h.n)<.99999)why.push('support');
      let wall=false,axles=[],clear=V.near(p)[0];
      if(isCar){
        if(side(p)*sign<=barrier.hd||station(p).off*station(origin).off<=0)why.push('median');
        const c={p,yaw};
        for(const z of [-1.54,-.58,.58,1.54]){
          const [u,v]=w.dash.flat(c,0,z);
          if(solid.close(B,u,v).some(b=>solid.bar(b,u,v,1.06,p[1]-car.RIDE+.23,p[1]+.61)))wall=true;
        }
        if(wall)why.push('controller hull');
        for(const [dx,dz] of car.AXLES){
          const [x,z]=w.dash.flat(c,dx,dz),height=solid.under(B,x,z,floor[1]+.25);
          const asphalt=V.ray([x,floor[1]+.25,z],[0,-1,0],.5);
          axles.push(height);
          if(Math.abs(height-floor[1])>.005||asphalt?.b.name!=='fastway'||Math.abs(asphalt.t-.25)>.005)
            why.push('axle');
        }
        for(const [dx,dz] of [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]])
          if(Math.abs(solid.under(B,p[0]+dx,p[2]+dz,floor[1]+.3)-floor[1])>=.15)why.push('drop probes');
      }else if(clear<crawl.CRAWL.height||crawl.field(B,p).near<crawl.CRAWL.height)why.push('Crawl clearance');
      return {valid:!why.length,why,body,wall,axles,clear,placement,support:visible?.b.name,
        floor,road:station(p),normal:visible?.n};
    }
    // Scan the nearest outward direction at 2 cm pitch, then refine the
    // first feasible bracket. These are local repairs for these fixtures.
    let lo=0,hi=0,errors={};
    for(let i=0;i<=Math.floor((maximum-.5)/.02);i++){
      const q=validate(positionAt(i*.02));
      if(q.valid){hi=i*.02;break;}
      for(const issue of new Set(q.why))errors[issue]=(errors[issue]||0)+1;
      lo=i*.02;
    }
    assert(hi>0,'No supported, unoccupied origin '+JSON.stringify(errors));
    for(let i=0;i<15;i++){const mid=(hi+lo)/2;if(validate(positionAt(mid)).valid)hi=mid;else lo=mid;}
    const position=positionAt(hi),test=validate(position),exit=segment(origin,position);
    assert(test.valid&&!validate(positionAt(lo)).valid);
    assert.equal(exit.visible.mesh,isCar?'deck':'evCornice');
    assert(Math.abs(exit.visible.t-exit.solid.t)<1e-6);
    const beyond=segment(add(origin,unit(add(position,origin,-1)),exit.visible.t+.00001),position);
    assert(!beyond.visible&&!beyond.solid,'Crosses a second surface '+JSON.stringify(beyond));
    // Swept boxes cover every point of each subsegment. A surface may
    // remain in contact until it is cleared, but cannot enter or re-enter.
    const pieces=Math.ceil(away(origin,position)/.01);
    let prior=atStart;
    for(let i=1;i<=pieces;i++){
      const at=k=>add(origin,add(position,origin,-1),k/pieces);
      const overlap=rigid(at(i-1),0,at(i)),next=rigid(at(i));
      for(const b of overlap)assert(prior.has(b),'Additional body contact '+b.name+' at '+i+'/'+pieces);
      prior=next;
    }
    assert.equal(prior.size,0);
    const info={position,axis,initialBody:names(atStart),startRoad:station(origin),raise,
      offset:hi,distance:away(origin,position),errors,test,exit,beyond,pieces};
    return {position,axis,validate,info};
  }
}
