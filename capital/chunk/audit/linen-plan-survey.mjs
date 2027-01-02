// B19 T-053. Read-only measurement of the frozen B18 City. No geometry changes.
// For a proposed window, shift the ray origin relative to the existing joinery.
// The street is sampled beyond the wall. This is not an in-room render.
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
const dir='/tmp/astra-b19/linen',site='/tmp/astra-b18/linen';
const base=fileURLToPath(new URL('../../../Plan/collab/',import.meta.url));
function available(){for(const b of [18,19])for(const m of ['ready','reviewing'])assert(!existsSync(base+'B'+b+'.'+m),'Review underway');}
available();mkdirSync(dir,{recursive:true});
process.env.ROOT=site+'/capital';process.env.TMPDIR=dir;
const src=JSON.parse(readFileSync(site+'/source.json'));
const {load}=await import(site+'/capital/chunk/audit/load.mjs');
const L=await load('city',8),{world:w,W,skin}=L,D=w.data,{shell:F}=src;
assert.equal(createHash('sha256').update(D).digest('hex'),src.original.data);
const {PI,hypot,abs,min,max,cos,sin,tan,round}=Math,rad=PI/180;
const c=cos(F.a+PI),s=sin(F.a+PI),U=F.width,R=v=>+v.toFixed(4);
const at=(u,v)=>[F.x+(u-U/2)*c+(v-7.5)*s,F.z-(u-U/2)*s+(v-7.5)*c];
const uv=(x,z)=>[(x-F.x)*c-(z-F.z)*s+U/2,(x-F.x)*s+(z-F.z)*c+7.5];
const key=(x,y,z)=>[x,y,z].map(R).join(':');
let ids=new Map();
function item(i){
 const [x,y,z,a,b,h,d,m]=D.slice(i*12,i*12+8),[u,v]=uv(x,z);
 const A=a-F.a,dx=.5*(abs(cos(A)*b)+abs(sin(A)*d)),dz=.5*(abs(cos(A)*d)+abs(sin(A)*b));
 return {i,name:w.draws.find(t=>t.first<=i&&t.first+t.count>i)?.mesh,x,y,z,a,b,h,d,m,u,v,
  plan:[u-dx,v-dz,u+dx,v+dz].map(R),lo:R(y-F.y),hi:R(y+h-F.y)};
}
for(let i=0;i<w.copies;i++)if(hypot(D[i*12]-F.x,D[i*12+2]-F.z)<145)ids.set(key(...D.slice(i*12,i*12+3)),i);
assert.deepEqual(item(14245).plan,[0,0,R(U),15]);
const index=w.retail.findIndex(t=>t.id===src.lease.id);
assert.deepEqual(w.retail[index],src.lease);
const shot=w.shopEyes[index];
const lease={...src.lease,local:uv(src.lease.x,src.lease.z).map(R),shot:uv(shot.x,shot.z).map(R),
 host:w.log.plots.findIndex(([x,z,_,b])=>abs(src.lease.width-b)<.001&&hypot(x-src.lease.x,z-src.lease.z)<13)};
const host=w.log.plots[lease.host];
assert.equal(lease.host,579);
const [u0,v0]=uv(host[0],host[1]);
assert(abs(v0-host[4]/2-lease.local[1])<.001&&abs(u0+host[3]/2-1.84-lease.local[0])<.001);
console.log(lease,host,[u0,v0]);
const objects=Object.fromEntries([5799,5800,14245,14246,14247,14248,14470,15031,40569,40570,40571,40572,53261,66573,105133,105134,105318,107259,11257,503247,503878,508093].map(i=>[i,item(i)]));
assert(lease.local[1]>19&&lease.shot[1]>17&&lease.host>=0&&lease.host!==540);
const slab=objects[66573].plan;
assert(abs(slab[0]-u0+host[3]/2)<.001&&abs(slab[2]-u0-host[3]/2)<.001&&abs(slab[1]-lease.local[1])<.001);
const F0=objects[508093],S=objects[503878],baseY=F0.y-F.H,lift=.390-baseY,outer=U;
assert.equal(F0.name,'evWood');assert.equal(S.name,'evFold');
assert(abs(F0.v-7.5)<.001&&abs(S.v-7.5)<.001);
const frame={bottom:R(baseY),clearBottom:R(baseY+.066*F0.h),clearTop:R(baseY+.936*F0.h),width:R(F0.b),height:R(F0.h),
 clear:R(.81*F0.b),post:R(.024*F0.b),lift:R(lift),newBottom:.390,sill:R(.390+.066*F0.h),head:R(.390+.936*F0.h),cornice:R(objects[503247].y-F.H)};
assert(frame.head>2.7&&frame.newBottom+frame.height<frame.cornice);
const corridor={n:0,blocked:0,yMin:100,yMax:-100};
function sample(u,v){
 const [x,z]=at(u,v),y=W.floor(x,z,F.y,.15);
 corridor.n++;corridor.yMin=min(corridor.yMin,y);corridor.yMax=max(corridor.yMax,y);
 if(W.solid(x,z,y+.05,y+1.55)||abs(y-F.y)>.11)corridor.blocked++;
}
// Full widths for two lanes of travel and the elbow between them.
for(let i=0;i<=173;i++)for(let j=0;j<=27;j++)sample(-6.9+.05*i,16.35+j*.05);
for(let i=0;i<=28;i++)for(let j=0;j<=55;j++)sample(.35+i*.05,15.02+j*.05);
console.log('Measured street',corridor,frame);
const geo=truth(L,[6,8,10,15],true);
const idOf=q=>q?ids.get(key(q.b.px,q.b.py,q.b.pz))??q.b.name:'sky';
const joinery=[F0,S].map(q=>geo.list(q.x,q.z).find(b=>b.name===q.name&&key(b.px,b.py,b.pz)===key(q.x,q.y,q.z)));
assert(joinery.every(Boolean));
const eyeU=U-1.45,eyeV=7.60,desk=[U-.82,U-.23,.74];
const survey=[];
for(const [pose,h] of [['Seat',1.34],['Stand',1.65]]){
 available();
 const live=src.shots['ln8'+pose+'-night'],[x,z]=at(eyeU,eyeV),eye=[x,F.H+h,z];
 assert.equal(live.pitch,5);assert.equal(live.fov,53);
 const b=live.pitch*rad,aspect=16/9,f=tan(live.fov*rad/2);
 const ray=(sx,sy)=>{
   const u=cos(b)+sin(b)*sy,t=cos(b)*sy-sin(b),v=sx;
   const d=[c*u+s*v,t,c*v-s*u],a=hypot(...d);
   function pass(shift){
    // Sill, jambs and head carried back through the 200 mm reveal.
    for(const l of [outer-.20-eyeU,outer-eyeU]){
      const Y=h+t*l/u-baseY-shift,Z=eyeV+v*l/u;
      if(Y<.066*F0.h||Y>.936*F0.h||abs(Z-F0.v)>.405*F0.b)return false;
    }
    const p=[x,eye[1]-shift,z];
    if(joinery.some(j=>skin.hit(j,p,d.map(e=>e/a),3.5)))return false;
    return h+t*(desk[1]-eyeU)/u>desk[2];
   }
   const from=eye.map((e,i)=>e+d[i]*(outer+.78-eyeU)/u);
   const q=geo.ray(from,d.map(e=>e/a),145);
   return [pass(0),pass(lift),idOf(q)];
 };
 const tally={},a0={n:0,old:0,open:0};
 const acc=(g,old,open)=>{g.n++;if(old)g.old++;if(open)g.open++;};
 const W=160,H=90,mask=[];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const [old,open,k]=ray((2*i+1-W)*f/H,(H-1-2*j)*f/H);
  if(pose==="Seat")mask.push(+old+2*open);
  acc(a0,old,open);acc(tally[k]??={n:0,old:0,open:0},old,open);
 }
 const horizon={n:0,old:0,open:0};
 for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++){
  const slope=tan(j*rad)/cos(i*rad),sy=(sin(b)+slope*cos(b))/(cos(b)-slope*sin(b));
  const [old,open]=ray(tan(i*rad)*(cos(b)+sin(b)*sy),sy);acc(horizon,old,open);
 }
 const targets=Object.fromEntries([105133,105134,107259,11257,'sky'].map(k=>[k,tally[k]]));
 if(mask.length)writeFileSync(dir+"/mask.txt",mask.join(""));
 const report={pose,h,eye,...a0,horizon,targets};
 console.log(report);
 survey.push(report);
}
const out={sourceHash:src.original.data,shell:F,objects,lease,corridor,frame,eyeU,eyeV,desk,survey};
writeFileSync(dir+'/survey.json',JSON.stringify(out,null,2)+'\n');
