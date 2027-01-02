// Run after staging. Use isolated worlds, never browser state. First
// compare the controller, traffic, leases and scans. Then test the actual
// active bank and the light incident on the mesh. No display estimate.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {east,fields,edge,json,save,out,repo,views,ready} from './school-court-base.mjs';
import {home,b20,patch} from './school-court-night.mjs';
import {truth} from './truth.mjs';
ready();
const {folder,root,source}=json(join(home,'paths.json'));
const {lamps,finishes,wood,edits}=json(join(folder,'lights.json'));
const before=process.argv.includes('--b20');
const env={...process.env,GOMAXPROCS:'2'};
if(!before&&!process.argv.includes('--reuse')){
 const run=(k,args,options={stdio:'inherit'})=>{
   ready();
   return execFileSync(process.execPath,[join(repo,'chunk/audit/'+k+'.mjs'),...args],
     {cwd:repo,env:{...env,ROOT:root},maxBuffer:16e6,...options});
 };
 run('school-court-night-check',['--b20']);
 run('school-court-check',['night']);
 for(const scan of ['overlap','streets'])
   writeFileSync(join(folder,scan+'.json'),run(scan,['city','8'],{}));
}
ready();
const {min,max,hypot,cos,sin,PI}=Math;
const digest=d=>createHash('sha256').update(Buffer.from(d.buffer,d.byteOffset,d.byteLength)).digest('hex');
const compare=p=>assert.deepEqual(json(join(b20,p)),json(join(folder,p)));
const eye=({x,y,z,dist,yaw,pitch})=>{
 const a=yaw*PI/180,b=pitch*PI/180;
 return [x+dist*cos(b)*sin(a),y+dist*sin(b),z+dist*cos(b)*cos(a)];
};
const baseFile=join(folder,'control-light.json');
process.env.ROOT=before?source:root;
const {load}=await import('./load.mjs');
const L=await load('city',8),{world:w}=L;
const first=w.junction63.first,bank=w.lights.slice(),native=w.data.subarray(0,12*first);
const surveyed={rows:digest(native),lenses:views,draws:w.draws.length,first,states:[],inherited:{},walls:[]};
for(const [name,v] of Object.entries(views))assert.deepEqual(w.shotsExtra[name],v);
const samples=[];
const start=before?0:w.courtLights.start/4,size=before?0:w.courtLights.count*12;
const omit=d=>Float32Array.from([...d.slice(0,start),...d.slice(start+size)]);
surveyed.initial=digest(omit(bank));
surveyed.dusk=w.threadLane.street.dusk.base/4-size;
const conditions=[
 ['schoolRoad',1.75,.06],['schoolRoadNight',.55,1],['schoolYardNight',.55,1.25],
 ['schoolairNight',.55,1.25],['tlSeat-night',.55,1],['tlSeat-day',1.75,.06],
 ['schoolair',1.75,.06],['schoolYard',1.75,.06],['schoolYard',1.45,.5],
 ['schoolairNight',.55,1],['schoolRoad',1.75,.06]
];
for(const [k,sky,windows] of conditions){
 const e=eye(w.shotsExtra[k]);
 w.air({sky,windows},{},e,.2);
 w.lamps(e,(offset,d)=>bank.set(d,offset/4));
 surveyed.states.push([k,digest(omit(bank))]);
 if(before)continue;
 const gain=max(0,min(1,(windows-.1)/.84)),lit=bank.slice(start,start+size);
 assert.equal(size,lamps.length*12);
 for(const [i,l] of lamps.entries())for(const [j,value] of l.row.entries())
   assert(Math.abs(lit[12*i+j]-Math.fround(value)*(j>=4&&j<7?gain:1))<.00001,k+' '+l.id);
 if(k==='schoolairNight'&&windows===1)
   for(let i=0;i<size;i+=12)samples.push([...lit.slice(i,i+12)]);
}
// Match the very same material predicates across the entire drawn page.
for(const d of w.draws)for(let i=d.first;i<d.first+d.count;i++){
 const p=i*12,f=w.data[p+7],r=w.data[p+8],g=w.data[p+9],b=w.data[p+10];
 if(!(f===0&&r>g*1.24&&g>b*1.09&&b<.2||f===3||f===8208))continue;
 if(i<first)surveyed.inherited[f]=(surveyed.inherited[f]||0)+1;
 else if(before)surveyed.walls.push([i-first,f]);
 else assert(f===8208&&wood.includes(i-first),'Unintended timber or wet finish '+(i-first));
}
if(before){
 save(baseFile,surveyed);console.log('B20',surveyed.inherited,'local',surveyed.walls.length);process.exit();
}
const {walls,...control}=json(baseFile),{walls:ignored,...test}=surveyed;
assert.deepEqual(control,test);
const old=json(join(source,patch)),after=json(join(root,patch));
assert.deepEqual({...old,data:[]},{...after,data:[]});
assert.equal(old.data.length,after.data.length);
const changes=new Map(edits.map(t=>[t.i,t]));
function structure(d){
 const [width,height,depth,f]=d.slice(4);
 return !(f&8192)&&[0,1,2,9].includes(f&15)&&min(width,depth)>=4&&height>=3&&max(width,depth)<=165;
}
const windows=[];
for(let i=0;i<after.data.length/12;i++){
 const raw=old.data.slice(12*i,12*i+12),data=after.data.slice(12*i,12*i+12),c=changes.get(i);
 assert.deepEqual(w.data.slice(12*(first+i),12*(first+i+1)),Float32Array.from(data));
 assert(!structure(raw)||structure(data),'Lost structural flag at '+i);
 if(c){assert.equal(raw[7],c.was);raw[7]=c.now;raw[11]=c.seed;}
 assert.deepEqual(raw,data);
 if(c?.type==='window'){
   assert.equal(data[7],9);
   assert(data[5]+.25>=3.3);
   windows.push(i);
 }
 if(c?.was===3)assert.equal(c.now,8397);
}
assert.equal(windows.length,8);
compare('walks.json');
const scan={};
for(const k of ['overlap','streets']){
 const a=json(join(out,'after-'+k+'.json')),b=json(join(folder,k+'.json'));
 assert.deepEqual(a.counts,b.counts);assert.deepEqual(a.samples,b.samples);
 if(k==='overlap'){
   assert.equal(a.coverage.buildings+8,b.coverage.buildings);
   a.coverage.buildings+=8;a.coverage.support+=8;
 }
 assert.deepEqual(a.coverage,b.coverage);scan[k]=b.counts;
}
const ray=truth(L,[],true).ray,dir=(f,a,b,c)=>{
 const o=f.at(0,0),p=f.at(a,c);return [p[0]-o[0],b,p[1]-o[1]];
};
const hosts=[];
for(const [i,{id,host,part}] of lamps.entries()){
 const a=samples[i].slice(0,3),h=ray(a,dir(part==='hall'?east:fields,...host),.24),foot=ray(a,[0,-1,0],10);
 hosts.push({id,mesh:h?.b.name,f:h?.b.mat,offset:h?.t,below:foot?.t});
 assert(h&&Math.abs(h.t-host[3])<.0015&&foot&&foot.t>3,JSON.stringify(hosts.at(-1)));
 if(i<6)assert.equal(h.b.mat,7);
}
const smooth=(a,b,d)=>{const t=min(1,max(0,(d-a)/(b-a)));return t*t*(3-2*t)};
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
function lightAt({p,n}){
 let actual=0,clear=0;
 for(const q of samples){
   const dv=delta(p,q),r=hypot(...dv);
   if(r>=q[3])continue;
   const u=dv.map(t=>t/r),cone=smooth(q[11],min(1,q[11]+.35),dot(u,q.slice(8,11)));
   // Diffuse term for a unit white receiver, AO=1, excluding sky and gloss.
   const e=max(0,-dot(n,u))*cone*(1-(r/q[3])**2)**2/(r*r+q[7])/PI*
      dot(q.slice(4,7),[.2126,.7152,.0722]);
   actual+=e;
   if(e&&!ray(q.slice(0,3),u,r-.02))clear+=e;
 }
 return {actual,clear};
}
const probes={};
for(const [u,v] of [[-15,-20.5],[-4.5,-20.5],[6.8,-20.5],[10.8,-17],[14,-20.5]]){
 const [x,z]=east.at(u,v);
 for(const sign of u>10?[-1]:[-1,1]){
   const h=ray([x,13,z],[0,sign,0],8);
   assert(h);
   const key=(sign>0?'ceiling':u< -13?'stage':u>10?'approach':'floor')+' '+u;
   probes[key]={p:h.p,mesh:h.b.name,...lightAt(h)};
   assert(probes[key].clear>.005,key+' '+JSON.stringify(probes[key]));
 }
}
for(const [i,t] of lamps.entries())if(t.part==='works'){
 const h=ray(samples[i].slice(0,3),[0,-1,0],12);
 probes[t.id]={p:h.p,mesh:h.b.name,...lightAt(h)};
 assert(probes[t.id].clear>.01,t.id);
}
const gaps={};
for(const d of after.draws)if(/^court(Sward|Hay|Cut)/.test(d.mesh)){
 const tri=after.shapes[d.mesh];let margin=Infinity;
 for(let i=0;i<tri.length;i+=18){
   const p=tri.slice(i,i+3),diam=max(...[6,12].map(k=>hypot(...delta(p,tri.slice(i+k,i+k+3)))));
   for(const q of samples)margin=min(margin,hypot(...delta(p,q))-q[3]-diam);
 }
 gaps[d.mesh]=margin;assert(margin>0);
}
save(join(folder,'light-proof.json'),{test,finishes,windows,hosts,probes,gaps,scan});
console.log('Old lights identical over',test.states.length,'changes. Mounts',hosts.length,'margins',gaps);
console.log(Object.fromEntries(Object.entries(probes).map(([k,t])=>[k,+t.clear.toFixed(3)])));
