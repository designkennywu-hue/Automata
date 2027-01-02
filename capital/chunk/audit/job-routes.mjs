// From capital: node chunk/audit/job-routes.mjs city [--write] [--pictures=/tmp/job-city]
// Tests all variants in independent world builds. Default mode checks checked-in hooks.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {roundTrip} from './civic-routes.mjs';
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';

const [,script,name,...args]=process.argv;
const shots={city:{party:'jobParty',quick:'jobTray'},towers:{office:'jobOffice'}}[name];
assert(shots,'Expected city or towers');
const seed=8, job=Number(args.find(a=>a.startsWith('--run='))?.slice(6));
const dest=args.find(a=>a.startsWith('--pictures='))?.slice(11);
const precision=(k,v)=>typeof v==='number'?Number(v.toFixed(5)):v;
const checkPos=({u,v})=>assert(Number.isFinite(u)&&Number.isFinite(v));
function validate({seed,story,items,zones,stops},type){
  assert.equal(seed,job);assert(story?.length);
  for(const list of [items,zones,stops]){
    assert(list.length&&list.every(x=>x.id));
    assert.equal(new Set(list.map(x=>x.id)).size,list.length);
  }
  const zone=new Map(zones.map(z=>[z.id,z]));
  for(const z of zones)assert(z.material);
  for(const i of items){
    checkPos(i);assert(Number.isFinite(i.y)&&i.kind&&i.action&&zone.has(i.zone),i.id);
    if(zone.get(i.zone).restricted)assert.equal(i.action,'avoid');
    if(typeof i.destination==='string')assert(zone.has(i.destination)&&!zone.get(i.destination).restricted,i.id);
    else if(i.destination)checkPos(i.destination);
  }
  for(const s of stops){checkPos(s);assert(!zone.get(s.id)?.restricted)}
  if(type==='party')assert.equal(items.filter(i=>i.kind==='keepsake'&&i.action==='recover').length,1);
}
function journey(f,pad,{u,v,id}){
  const start=f.local(pad.x,pad.z);
  const path=[start,[f.route[0][0],start[1]],f.route[1]];
  if(f.type!=='office')path.push(f.route[2]);
  if(f.type!=='party')path.push([0,id==='bins'?2.87:v]);
  return [...path,[u,v]];
}
function inspect(L,baseline){
  const w=L.world, rooms=[],move=L.cameraCollision(L.W),views={};
  for(const [type,key] of Object.entries(shots)){
    const f=w.interiors.find(x=>x.type===type),p=f.property;
    const pad=w.infrastructure.find(x=>p.services.includes(x.id)&&x.machines.includes('prowl'));
    assert(pad&&w.interiors[pad.site]===f,'Missing Prowl service at '+p.id);
    if(!job){
      assert(!f.cleanup&&!w.shotsExtra[key],'Jobs must be opt-in');
      views[key]=baseline[key];continue;
    }
    validate(f.cleanup,type);
    const view=w.shotsExtra[key],eye=[view.x,view.y,view.z];
    const shift=Math.hypot(...move(eye,eye).map((x,i)=>x-eye[i]));
    assert(shift<.025,key+' displaced');views[key]=view;
    const stops=f.cleanup.stops.map(s=>{
      const route=journey(f,pad,s);
      const {offset,rise}=roundTrip(L,f,route,pad.y);
      assert(offset+L.prowl.PROWL.radius<=pad.radius,pad.id+' missed');
      return {...s,route,offset,rise};
    });
    rooms.push({id:p.id,title:p.title,use:p.use,job:p.work,threshold:p.fixtures.find(i=>i.role==='threshold'),
      origin:{x:f.at(0,0)[0],y:f.y,z:f.at(0,0)[1]},yaw:f.a,service:{id:pad.id,role:pad.role,x:pad.x,y:pad.y,z:pad.z,radius:pad.radius},
      camera:key,shift,...f.cleanup,stops});
  }
  assert.equal(w.interiors.filter(f=>f.cleanup).length,rooms.length);
  const cost=profile({...L,world:{...w,shots:{},shotsExtra:views}},name);
  return {job:job||0,views,rooms,cost:cost.topViews.map(({view,triangles,calls})=>({view,triangles,calls})),copies:w.copies,bufferBytes:cost.bufferBytes};
}
if(Number.isInteger(job)){
  const baseline=job?{}:JSON.parse(args[1]);
  const data=inspect(await load(name,seed,job?{jobSeed:job}:{}),baseline);
  console.log(JSON.stringify(data));
}else{
  const run=(n,...extra)=>JSON.parse(execFileSync(process.execPath,[script,name,'--run='+n,...extra],{encoding:'utf8',env:{...process.env,BIOME_JOB_SEED:undefined}}));
  const variants=[1,2,3].map(n=>run(n)),views=variants[0].views;
  const control=run(0,JSON.stringify(views));
  for(const v of variants)assert.deepEqual(v.views,views);
  for(const key of Object.values(shots)){
    const cases=variants.map(v=>v.rooms.find(r=>r.camera===key));
    assert.equal(new Set(cases.map(r=>r.id)).size,1);
    assert.equal(new Set(cases.map(r=>JSON.stringify(r.items))).size,3);
  }
  const hooks={schema:'astra.cleanup/1',biome:name,mapSeed:seed,
    scope:'Optional cleanup trials only. Coordinates in metres. Yaw in radians. Stops are unloaded returns from the registered service. No tool, carrying or charge simulation.',
    variants:variants.map(v=>({jobSeed:v.job,rooms:v.rooms}))};
  const file=new URL('../../src/chunk/'+name+'-hooks.json',import.meta.url);
  const text=JSON.stringify(hooks,precision,2)+'\n';
  if(args.includes('--write'))writeFileSync(file,text);
  else assert(readFileSync(file,'utf8')===text,'Hooks out of date');
  const trips=variants.flatMap(v=>v.rooms.flatMap(r=>r.stops));
  const report={name,seed,trips:trips.length,maxOffset:Math.max(...trips.map(r=>r.offset)),views,
    runs:[control,...variants].map(({job,cost,copies,bufferBytes})=>({job,cost,copies,bufferBytes}))};
  console.log(JSON.stringify(report,precision,2));
  if(dest){
    mkdirSync(dest,{recursive:true});
    writeFileSync(join(dest,'report.json'),JSON.stringify(report,null,2)+'\n');
    const custom=Object.entries(views).map(([k,{x,y,z,dist,yaw,pitch,fov}])=>[k,x,y,z,dist,yaw,pitch,fov].join(','));
    for(const n of [0,1,2,3]){
      const dir=join(dest,'seed'+n);
      execFileSync(process.execPath,[fileURLToPath(new URL('./geometry.mjs',import.meta.url)),name,dir,'size=1440x810','seed=8',...custom],
        {env:{...process.env,BIOME_JOB_SEED:n?String(n):undefined},stdio:'inherit'});
      if(n)for(const key of Object.keys(views))for(const [folder,from] of [['before',0],['after',n]]){
        const to=join(dest,folder);mkdirSync(to,{recursive:true});
        copyFileSync(join(dest,'seed'+from,name+'-'+key+'.png'),join(to,key+'-'+n+'.png'));
      }
    }
  }
}
