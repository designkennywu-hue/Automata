// T-052. Measure the actual view through Drum Court before selecting a use.
// Run from capital. The existing gate and the new endpoint face opposite ways.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
import {area,intersect} from './campus-west-mesh.mjs';
const read=p=>JSON.parse(readFileSync(p)),out='/tmp/astra-b20/link',base='/tmp/astra-b19/passages',old='/tmp/astra-b16/passages/after';
mkdirSync(out,{recursive:true});
const spec=read(old+'/capital/src/chunk/campus-mass.json'),plan=read('research/campus-density.json').blocks.find(x=>x.id===40);
const link=plan.over.find(q=>q.label==='Radio link'),atlas=read('/tmp/astra-b9/campus/atlas.json');
const bridge=spec.draws.find(q=>q.mesh==='eastern24'),[cx,cy,cz]=spec.data.slice(12*bridge.first,12*bridge.first+3);
const poly=spec.volumes[bridge.mesh].p.map(([x,y,z])=>[cx+x,cz+z]);
assert.equal(cy,10+link.base);
for(const [u,v] of link.socket)assert(poly.some(([x,z])=>Math.hypot(x-u,z-v)<.001));
const occupied=plan.old.map(i=>{const b=atlas.plots[i],p=intersect(b.poly,link.socket);
 return{plot:i,metres2:p.length?area(p):0,h:b.height,overlap:Math.min(b.height,link.top)-link.base};
}).filter(t=>t.metres2>.01&&t.overlap>0);
assert.deepEqual(occupied.map(t=>t.plot),[1732,1741]);
const pose=read(base+'/views.json').drumCourt;
assert.deepEqual(pose,spec.views.drumCourt);
const seen={};
for(const [key,dir] of [['B16',old],['B18',base],...process.argv.slice(2).map(f=>['revision',f])]){
 process.env.ROOT=dir+'/capital';
 const {load}=await import(key==='B16'?'./load.mjs?B16':pathToFileURL(dir+'/capital/chunk/audit/load.mjs'));
 const L=await load('city',8),V=truth(L,[],true),w=L.world;
 const eye=[pose.x,pose.y,pose.z],hits={},id=t=>t.b.name+' '+t.b.mat;
 const target=[cx,cy+1.8,cz],aim=target.map((p,i)=>p-eye[i]),range=Math.hypot(...aim);
 const hit=V.ray(eye,aim.map(p=>p/range),range+12);
 if(key==='B16')assert.equal(hit?.b.name,bridge.mesh);
 const samples=[];
 for(const h of [11.4,12.2,13.1,14.7,16.3]){
  const line=[];
  for(let x=-242;x<=-223;x+=.1){
   const v=[x-eye[0],h-eye[1],5971-eye[2]],d=Math.hypot(...v),t=V.ray(eye,v.map(n=>n/d),122);
   const name=t?id(t):'-';
   hits[name]=(hits[name]||0)+1;
   if(!line.length||line.at(-1)[1]!==name)line.push([+x.toFixed(1),name,t&&+t.p[2].toFixed(1)]);
  }
  samples.push([h,line]);
 }
 const row=i=>Array.from(w.data.slice(i*12,i*12+12)),f=202298;
 const site={};
 if(key!=='B16'){
   const host=row(f);assert.deepEqual(host,read('/tmp/astra-b18/passages/vicinity.json').find(t=>t.i===f).source);
   const [x,y,z,a,b,,d]=host,A=a-Math.PI/2,c=Math.cos(A),s=Math.sin(A);
   const at=(u,r)=>[x+c*u-s*(r+b/2),z-s*u-c*(r+b/2)];
   const ground=[];
   for(const r of [.08,.4,.9,1.6,2.5,3.5,4.5,5.5,6.5,7.5,8.5]){
    const cols=[];
    for(let u=-3.5;u<=3.5;u+=.5){
      const [X,Z]=at(u,r),o=V.ray([X,11.2,Z],[0,-1,0],2),g=L.W.floor(X,Z,11.2);
      cols.push([u,+g.toFixed(4),o&&+o.p[1].toFixed(4),o?.b.mat,L.W.solid(X,Z,g+.1,g+3)]);
    }
    ground.push({r,cols});
   }
   Object.assign(site,{host,ground,face:[at(-d/2,0),at(d/2,0)]});
 }
 seen[key]={hit:{id:id(hit),p:hit.p},hits,samples,site};
 console.log(key,seen[key].hit,site.face??'');
}
const output={bridge:{mesh:bridge.mesh,first:bridge.first,lot:plan.id,label:link.label,at:[cx,cy,cz],socket:link.socket,occupied},seen};
writeFileSync(out+'/trace.json',JSON.stringify(output,null,2)+'\n');
