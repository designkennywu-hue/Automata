// T-041. From capital, node chunk/audit/housing-tenants.mjs.
// Read the staged pages' source trees. Outputs go only to /tmp.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {dot,sub} from './campus-west-mesh.mjs';
const out='/tmp/astra-b15/tenants',study='/tmp/astra-b14/passages',shop='/tmp/astra-b14/shops/after';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
mkdirSync(out,{recursive:true});
const save=(name,obj)=>writeFileSync(out+'/'+name+'.json',JSON.stringify(obj,null,2)+'\n');
const survey=json(study+'/survey.json'),schedule=json('research/lease-passages.json');
const {leases}=json('research/campus-register.json');
const folders={city:survey.source.slice(0,-8),shop,before:study+'/before',after:study+'/after'};
const spec=name=>json(folders[name]+'/capital/src/chunk/campus-mass.json');
const ref=name=>json(study+'/'+name+'/changes.json');
const {min,max,abs,hypot,cos,sin}=Math;
const at=(t,u,d)=>t.q.frame.origin.map((x,k)=>x+t.U[k]*u+t.V[k]*d);
const row=(q,k)=>q.data.slice(k*12,k*12+12);
const close=(x,y,t=.001)=>assert(abs(x-y)<t,x+' differs from '+y);
const compare=(x,y)=>{assert.equal(x.length,y.length);x.forEach((a,i)=>close(a,y[i]))};
const sources=survey.sites.filter(t=>t.lease);
const controls=new Map(leases.map(q=>[q.lease,q]));
assert.equal(controls.size,117);
assert.deepEqual(survey.sites.map(t=>t.q),schedule.sites);
const role=process.argv[2],phase=process.argv[3];
const here=fileURLToPath(new URL('.',import.meta.url));
function replay(name){
  const script=read(here+'lease-join-check.mjs');
  // Same rig, route controls, cameras, load and all original assertions.
  // Only redirect its input folder and destination, leaving controls on B14.
  const code=script.replace("folder=out+'/'+mode","folder="+JSON.stringify(folders[name]))
    .replace("read(folder+'/../before/checks.json')","read(out+'/before/checks.json')")
    .replace("writeFileSync(folder+'/checks.json'","writeFileSync("+JSON.stringify(out+'/'+name+'-fit.json'))
    .replaceAll("'./","'"+pathToFileURL(here).href);
  assert(!code.includes("folder=out+'/'+mode")&&!code.includes("folder+'/checks.json'"));
  execFileSync(process.execPath,['--input-type=module','-','after'],{input:code,stdio:['pipe','inherit','inherit']});
}
async function probe(name){
  process.env.ROOT=folders[name]+'/capital';
  const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs');
  const {roundTrip}=await import('./civic-routes.mjs');
  const L=await load('city',8),{world:w,W,prowl:P}=L,scene=truth(L,[],true);
  const {lettering}=await import(process.env.ROOT+'/src/chunk/room-signs.js');
  const atlas=[];
  lettering({save(){},restore(){},fillRect(){},fillText(k){atlas.push(k)}},w);
  const identities=leases.map(q=>{
    const list=w.retail.filter(t=>t.id===q.lease);
    assert.equal(list.length,1,q.lease);
    const {id,x,y,z,work,use,type,width,depth}=list[0];
    compare([x,z],q.point);
    assert.equal(use,q.use);assert.equal(work,q.work);
    return {id,x,y,z,work,use,type,width,depth};
  });
  const addresses=identities.map(({id,x,y,z})=>({
    id,floor:W.floor(x,z,y+.16,.05),occupied:!!W.solid(x,z,y+.08,y+1.91)
  }));
  const sites={},trips={},signs=[];
  const records=name==='before'||name==='after'?ref(name):null;
  const trial=records?spec(name):null;
  for(const site of sources){
    const {id,q}=site,goal=q.lease,lease=identities.find(t=>t.id===goal.id),world=(u,v)=>at(site,u,v);
    const local=(x,z)=>[site.U,site.V].map(d=>dot(d,sub([x,z],q.frame.origin)));
    const floor=W.floor(lease.x,lease.z,10.36,.05);
    const addressBlocked=W.solid(lease.x,lease.z,10.29,12.4);
    sites[id]={id:goal.id,floor,addressBlocked};
    for(const [i,door] of goal.doors.entries()){
      const key=id+'-'+i,observed={start:door.path[0],stop:door.path.at(-1),blocked:0,columns:0};
      for(let j=0;j<11;j++)for(let k=0;k<7;k++){
        const [x,z]=world(door.clear[0]+.005+j*.177,2.88+k*.11);
        if(W.solid(x,z,10.29,12.4))observed.blocked++;
        observed.columns++;
      }
      trips[key]=observed;
      if(observed.blocked)continue;
      const [x,z]=world(...observed.start),y=W.floor(x,z,10.315,.1);
      let ticks=0,hits=0,columns=0,walls=0;
      // Read the native pose after each tick. Two .80 x .51 x .36 m
      // crate proxies, each sampled at nine vertical columns. The old
      // fitted shops additionally run the full triangle sweeps in replay.
      const check=(...args)=>{
        const p=P.prowl(...args);
        ++ticks;
        for(const off of [.62,-.45]){
          const v=P.ahead(p),c=p.p.map((x,i)=>x+off*v[i]);
          if(P.wall(args[2],c,.4,p.floor))walls++;
        }
        for(const side of [-1,1])for(const a of [-.40,0,.40])for(const b of [1e-9,.255,.51]){
          const start=P.at(p,[a,.30,side*b]),end=P.at(p,[a,.66,side*b]);
          columns++;
          if(W.solid((start[0]+end[0])/2,(start[2]+end[2])/2,start[1],end[1]))hits++;
        }
        return p;
      };
      try{
        const normal=roundTrip(L,{at:world,local},door.path,y);
        const proxy=roundTrip({...L,prowl:{...P,prowl:check}},{at:world,local},door.path,y);
        assert.deepEqual(normal,proxy);
        observed.drive={...normal,ticks,walls,columns,hits};
      }catch(e){observed.failure=e.message}
    }
    for(const panel of site.signs){
      const expected=goal.signs.find(p=>p.index===panel.index);
      const datum=site.parts.find(t=>t.i===panel.instance);
      assert.equal(datum.source[11],expected.slot);
      if(name!=='city'&&!(records&&id===1674))continue;
      const idx=name==='city'?panel.instance:records.sites[id].find(t=>t.tag==='original '+panel.instance).k+
        (w.data.length-trial.data.length)/12;
      const [x,y,z,a,width,height,d,material,,,,slot]=row(w,idx);
      assert.equal(material,71);assert.equal(slot,expected.slot);
      const [u,v]=local(x,z),target=name==='after'?expected.next:expected.u;
      compare([u,v,width,d,y],[target,expected.d,expected.width,expected.depth,expected.y]);
      const [cx,cz]=world(u,expected.d<3.2?-.77:5.17);
      const eye=[cx,11.823,cz],face=Math.sign((cx-x)*sin(a)+(cz-z)*cos(a));
      let samples=0,visible=0;
      for(let j=0;j<17;j++)for(let k=0;k<5;k++){
        const off=width*((j+.5)/17-.5),h=y+height*(k+.5)/5;
        const pt=[x+cos(a)*off+face*sin(a)*d*.5,h,z-sin(a)*off+face*cos(a)*d*.5];
        const dir=pt.map((x,i)=>x-eye[i]),len=hypot(...dir),hit=scene.ray(eye,dir.map(x=>x/len),len+.005);
        ++samples;
        if(hit?.b.mat===71&&abs(hit.t-len)<.001)++visible;
      }
      signs.push({id,index:panel.index,slot,label:atlas[slot-32],u,v,eye,samples,visible});
    }
  }
  console.log(name,identities.length,'retail identities',Object.entries(trips).map(([k,v])=>[k,v.blocked,v.failure??v.drive?.offset,v.drive?.walls,v.drive?.hits]));
  console.log(name,signs.map(t=>[t.index,t.label,t.visible]));
  save(name,{identities,addresses,sites,trips,signs});
}

function fixtures(name){
  const q=spec(name),base=spec('shop'),edit=ref(name);
  const changed=[];
  for(const [k,d] of base.draws.entries()){
    if(JSON.stringify(d)!==JSON.stringify(q.draws[k])||JSON.stringify(row(base,k))!==JSON.stringify(row(q,k)))changed.push(k);
  }
  assert.deepEqual(changed,[3651,3654]);
  assert.deepEqual(base.ground,q.ground);
  for(const key of ['rails','volumes','views'])for(const [id,v] of Object.entries(base[key]))assert.deepEqual(q[key][id],v);
  const entries=Object.values(edit.sites).flat();
  const ids=new Set(entries.map(t=>t.k));
  assert.equal(ids.size,entries.length);
  assert.equal(ids.size,q.draws.length-base.draws.length+2);
  assert(entries.every(t=>changed.includes(t.k)||t.k>=base.draws.length));
  const summary={untouched:base.draws.length-changed.length,changed};
  for(const id of [1674,1677]){
    const site=survey.sites.find(t=>t.id===id),list=edit.sites[id];
    const affected={same:[],clipped:[],shifted:[],replaced:[]};
    const item=site.parts.filter(q=>q.u>=0&&q.u<site.q.length&&q.v>=-.15&&q.v<13.25);
    const take=p=>list.filter(t=>t.tag==='original '+p.i);
    for(const p of item){
      const matches=take(p);
      if(!matches.length){affected.replaced.push(p.i);continue}
      assert(matches.every(t=>q.draws[t.k].mesh===p.mesh));
      const entry=row(q,matches[0].k);
      if(matches.length===1&&entry.every((v,k)=>p.source[k]===v)){affected.same.push(p.i);continue}
      if([195677,195678].includes(p.i)){
        const local=site.q.lease.signs.find(t=>t.index===154);
        assert.equal(matches.length,1);assert.equal(name,'after');
        const [x,z]=at(site,p.u+local.delta,p.v);
        compare(entry,[x,p.source[1],z,...p.source.slice(3)]);
        affected.shifted.push(p.i);
      }else{
        const [l,h]=site.cuts[0].band;
        for(const m of matches){
          const v=row(q,m.k),P=sub([v[0],v[2]],site.q.frame.origin),u=dot(site.U,P);
          compare([dot(site.V,P),v[1],v[3],...v.slice(5)],[p.v,p.source[1],p.source[3],...p.source.slice(5)]);
          assert(u-v[4]/2>p.l-.001&&u+v[4]/2<p.r+.001);
          assert(u+v[4]/2<=l+.001||u-v[4]/2>=h-.001);
        }
        affected.clipped.push(p.i);
      }
    }
    if(id===1677){
      assert.equal(affected.same.length,47);
      assert.equal(affected.same.filter(i=>i>=203571&&i<=203578||i===202290).length,9);
    }else{
      const after=name==='after',sort=p=>p.slice().sort((a,b)=>a-b);
      assert.deepEqual(sort(affected.replaced),after?[193386,195675,195676,195683,195684,195685,195686,197999]:[193386]);
      assert.deepEqual(sort(affected.shifted),after?[195677,195678]:[]);
      assert.deepEqual(sort(affected.clipped),after?[192849,193387,193388,193390,197200,198011,198012]:[]);
      assert.equal(affected.same.filter(i=>i>=195691&&i<=195717).length,27);
      assert.equal(affected.same.filter(i=>i>=195718&&i<=195723).length,6);
      if(after){
        const tops=list.filter(t=>t.tag==='counter top').map(t=>{
          const [x,y,z,,w]=row(q,t.k),u=dot(site.U,sub([x,z],site.q.frame.origin));
          return [u-w/2,u+w/2];
        });
        assert.equal(tops.length,2);
        tops.forEach((p,k)=>compare(p,site.q.lease.furniture.next[k]));
        affected.runs=tops;
        assert.equal(list.filter(t=>t.tag==='drawer pull').length,2);
        assert.equal(list.filter(t=>t.tag==='drawer').length,2);
      }
    }
    summary[id]=affected;
  }
  return summary;
}
function compareResults(){
  const lab=name=>json(out+'/'+name+'.json');
  const city=lab('city'),shopWorld=lab('shop'),before=lab('before'),after=lab('after');
  const result={fixtures:{before:fixtures('before'),after:fixtures('after')},addresses:{},routes:{}};
  const {frontages}=json('research/campus-register.json').source;
  for(const q of leases.filter(t=>t.sign.index!=null)){
    const p=frontages[q.sign.index];
    assert.equal(p[6],q.sign.slot);
    compare(p.slice(0,2),q.sign.at);
  }
  for(const [key,q] of Object.entries({shop:shopWorld,before,after})){
    assert.deepEqual(q.identities,city.identities);
    const list=q.addresses.filter((a,i)=>JSON.stringify(a)!==JSON.stringify(shopWorld.addresses[i]));
    const blocked=q.addresses.filter(t=>t.occupied).length;
    result.addresses[key]={changed:list,occupied:blocked};
    for(const t of list)assert.equal(controls.get(t.id).plot,1674,'Unplanned address change');
  }
  for(const [i,b] of before.addresses.entries()){
    const a=after.addresses[i];
    if(controls.get(b.id)?.plot!==1674)assert.deepEqual(a,b);
    else {
      assert.deepEqual({...a,floor:b.floor},b);
      assert(Math.abs(a.floor-b.floor)<1e-8,'Diner slab precision');
    }
  }
  assert.equal(Object.keys(city.trips).length,7);
  for(const [key,q] of Object.entries(city.trips)){
    assert(q.drive&&!q.blocked&&!q.drive.hits&&!q.drive.walls,key);
    assert.equal(shopWorld.trips[key].blocked,77);
    const p=before.trips[key],r=after.trips[key];
    if(key.startsWith('1674')){
      assert(p.drive&&r.drive&&!r.blocked&&!p.blocked&&!r.drive.hits&&!r.drive.walls,key);
      const {rise,turnHeight}=p.drive;
      for(const k of ['rise','turnHeight'])assert(Math.abs(p.drive[k]-r.drive[k])<1e-8,k);
      assert.deepEqual({...r,drive:{...r.drive,rise,turnHeight}},p);
      close(p.drive.offset,q.drive.offset);
    }else assert(p.blocked===77&&r.blocked===77,key);
    result.routes[key]=[q.drive.offset,p.drive?.offset,r.drive?.offset];
  }
  for(const t of sources){
    const registered=controls.get(t.lease.id);
    assert.equal(registered.plot,t.id);
    assert.equal(registered.work,t.q.lease.work);
    assert.equal(registered.use,t.lease.use);
    compare([t.lease.x,t.lease.z],registered.point);
    assert.equal(t.lease.y,t.q.lease.level);
  }
  for(const q of [before,after]){
    assert.equal(q.signs.length,3);
    assert(q.signs.every(s=>s.visible===85&&s.label===city.signs.find(t=>t.index===s.index).label));
    assert.equal(q.sites[1674].addressBlocked,false);
    close(q.sites[1674].floor,10.21);
  }
  assert.equal(city.signs.length,8);
  result.panels={city:city.signs,after:after.signs};
  const base=json(shop+'/checks.json');
  for(const [key,ref] of Object.entries({before:lab('before-fit'),after:lab('after-fit')})){
    for(const field of ['journeys','campus','connector','labels','marks','trips'])assert.deepEqual(ref[field],base[field],key+' '+field);
  }
  result.retained={trips:Object.keys(base.journeys).length+Object.keys(base.campus).length+Object.keys(base.connector).length,
    shopDrives:Object.values(base.trips).flat().length,signGrid:base.labels.reduce((s,v)=>s+v.visible,0),
    marks:Object.values(base.marks).reduce((s,v)=>s+v.count,0)};
  save('results',result);
  console.log(JSON.stringify({addresses:result.addresses,routes:result.routes,retained:result.retained}));
}

if(role==='probe')await probe(phase);
else if(role==='replay')replay(phase);
else if(role==='fixtures')for(const who of ['before','after'])console.log(who,JSON.stringify(fixtures(who)).slice(-525));
else if(role==='compare')compareResults();
else if(!role){
  for(const name of ['city','shop','before','after'])
    execFileSync(process.execPath,[process.argv[1],'probe',name],{stdio:'inherit'});
  for(const name of ['before','after'])replay(name);
  compareResults();
}else throw Error('Unknown mode '+role);
