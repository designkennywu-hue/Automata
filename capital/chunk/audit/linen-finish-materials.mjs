// T-075. Query the exact B23 page source before any replacements.
import {truth} from './truth.mjs';
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='/tmp/astra-b24/linen-finish-launch',base='/tmp/astra-b23/linen-home',cap=dir+'/capital',source=fileURLToPath(new URL('../../',import.meta.url));
const read=file=>readFileSync(file,'utf8'),json=f=>JSON.parse(read(f)),hash=v=>createHash('sha256').update(v).digest('hex'),digest=f=>hash(readFileSync(f));
const hold=()=>assert(!readdirSync(source+'../Plan/collab').some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause during live timings');
const save=(name,data)=>{
 const path=dir+'/'+name+'.json',out=JSON.stringify(data,null,2)+'\n';
 if(existsSync(dir+'/pages/city.html'))assert.equal(hash(out),digest(path),name+' changed after freeze');
 else writeFileSync(path,out);
};
const raw='c5d649dc9c31b56f0fb90df8f077de560a12b8ba777e6ce775822e516b876e25';
hold();assert.equal(digest(base+'/pages/city.html'),raw);mkdirSync(dir,{recursive:true});
process.env.LINEN_TEST='bench+rail+sign';process.env.TMPDIR=dir;
const {abs,sin,cos,atan2,PI,tan,hypot,min,max}=Math,rad=PI/180,round=v=>+v.toFixed(5);

process.env.ROOT=process.argv.includes('--after')?cap:base+'/capital';
const {load}=await import('./load.mjs'),L=await load('city',8);
hold();
const w=L.world,D=w.data,refs=new Map(),entries={},materials={},s=w.linenNight.site.shed;
const {local}=w.linenEntry,labels=w.linenNight.tags;
const key=(name,x,y,z,m)=>[name,round(x),round(y),round(z),m].join('/');
const flags=m=>(m&8192)!==0&&(m&207)===5;
const scene=hash(D),summary={},near={},hit={},sides={};
if(!w.linenFinish)assert.equal(scene,json(base+'/checks.json').scene);
for(const {mesh,first,count} of w.draws){
 for(let i=first;i<first+count;i++){
  const k=12*i,x=D[k],y=D[k+1],z=D[k+2],m=D[k+7];
  if(flags(m))materials[m]=(materials[m]??0)+1;
  if(abs(x-271)>35||abs(z-6890)>35||y>53)continue;
  const [u,v]=local(x,z),a=(x-s.x)*cos(s.A)-(z-s.z)*sin(s.A),b=(x-s.x)*sin(s.A)+(z-s.z)*cos(s.A);
  const label=w.linenFinish?.renamed[i]??w.linenFinish?.added[i-w.linenFinish.start]?.name??w.linenHome.renamed[i]??w.linenHome.added[i-w.linenHome.start]?.name??labels[i]??w.linenTrial.rows[i-w.linenTrial.start]?.[0]??w.linenEntry.records[i-w.linenEntry.start]?.[0]??w.linenRooms.rows[i-w.linenRooms.start]?.[0]??mesh;
  refs.set(key(mesh,x,y,z,m),[i,label]);
  const p={i,label,mesh,material:m,data:Array.from(D.subarray(k,k+12)).map(round),uv:[u,v].map(round),shed:[a,b].map(round)};
  if(flags(m)){
   const labelKey=label+'/'+m;
   near[labelKey]=(near[labelKey]??0)+1;
   if(i<w.linenEntry.start)sides[i]=p;
  }
  if(y>9.7&&(u>-.8&&u<11.25&&v>-.8&&v<15.8||a>-.5&&a<7.76&&b>-.5&&b<15.6&&y>24.58))entries[i]=p;
 }
}
const geo=truth(L,[6,8,10,15],true);
for(const k of ['lnStair-day','lnLobby-night','lnEntry-day','lnKitchen-day','lnRear-day','lnHatch-day','lnDry-night','lnSeat-day','lnStand-day','lnKontor-day','lnMend-night','lnStairRow-day','lnHall-day','lnService-day','lnBackRow-day','lnFront-night',...w.linenFinish?.shots?.filter(k=>k.endsWith('-day'))??[]]){
 hold();const p=w.shotsExtra[k],o=[p.x,p.y,p.z],a=p.yaw*rad,b=p.pitch*rad,f=tan(p.fov*rad/2),found={},bad={};
 const C=160,R=90;
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const u=(2*i-C+1)*f/R,v=(R-1-2*j)*f/R,g=cos(b)+sin(b)*v;
  const ray=[-sin(a)*g+cos(a)*u,cos(b)*v-sin(b),-cos(a)*g-sin(a)*u],d=ray.map(t=>t/hypot(...ray)),q=geo.ray(o,d,32);
  if(!q)continue;
  const t=q.b,m=t.mat,[id,label]=refs.get(key(t.name,t.px,t.py,t.pz,m))??[-1,t.name];
  const tag=label+':'+m;
  found[tag]=(found[tag]??0)+1;
  if(flags(m)){bad[tag]=(bad[tag]??0)+1;hit[id]=(hit[id]??0)+1;}
 }
 summary[k]={bad,top:Object.fromEntries(Object.entries(found).sort((a,b)=>b[1]-a[1]).slice(0,10))};
 console.log(k,bad);
}
const aliases=Object.keys(hit).length;
const cameras=Object.fromEntries(Object.entries(w.shotsExtra).filter(([k])=>/^(ln|tl)/.test(k)));
console.log({scene,materials,near,aliases,older:Object.keys(hit).filter(k=>+k<w.linenEntry.start)});
save(w.linenFinish?'after-materials':'materials',{raw,scene,materials,near,summary,aliases,hit,entries,sides,cameras});
