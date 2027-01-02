// T-105. Identify the actually visible underside from the matched eye.
// Geometry only. Sample pixels are selected before the lighting variants.
import './passage-dom.mjs';
import {hold,json,save,read,digest} from './idle-city-base.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
hold();
const name=process.argv[2],gate=name==='wall',dir='/tmp/astra-b40/soffit';
assert(['wall','city'].includes(name));
const base=gate?json('/tmp/astra-b39/portal/built.json'):json('/tmp/astra-b38/island/latest.json');
const terms=gate?read('/tmp/astra-b39/portal/commands').trim().split(' '):base.terms;
const hash=base.hash??base.pageHash;assert.equal(hash,digest(base.pages+'/city.html'));
const views=terms.filter(t=>/^(loading-night|eastBay-night|viaductNight|eastPier-night),/.test(t));
assert.equal(views.length,2);
mkdirSync(dir,{recursive:true});
process.env.ROOT=base.root;
process.argv.splice(2,Infinity,name,dir,'seed=8','size=960x540','range=150');
const {world:w,instance,depth,render,width,height}=await import('./geometry.mjs');
const {abs,sin,cos,tan,PI,hypot}=Math;
const report={hash};
for(const term of views){
 const [key]=term.split(','),[,x,y,z,dist,yaw,pitch,fov]=term.split(',').map(Number);
 render({x,y,z,dist,yaw,pitch,fov});
 const a=yaw*PI/180,b=pitch*PI/180,t=2*tan(PI*fov/360)/height;
 const eye=[x,y,z],f=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)];
 const u=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)],r=[cos(a),0,-sin(a)];
 const pos=k=>eye.map((v,j)=>v+(f[j]+t*((k%width+.5-width/2)*r[j]+(height/2-.5-Math.floor(k/width))*u[j]))/depth[k]);
 const mask=new Uint8Array(width*height);
 const flags={};
 for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
  const k=i+j*width,id=instance[k];
  if(id<0||instance[k+1]!==id||instance[k+width]!==id)continue;
  const p=pos(k),[X,Y,Z]=p;
  if(gate?!(X>102&&X<121&&Z>7079&&Z<7093&&abs(Y-15.1)<.04):
    !(X>35&&X<136&&Z>6790&&Z<6865&&Y>15&&Y<25))continue;
  const diff=q=>pos(q).map((v,n)=>v-p[n]);
  const [A,B,C]=diff(k+width),[D,E,F]=diff(k+1);
  const nx=B*F-C*E,ny=C*D-A*F,nz=A*E-B*D;
  if(ny>=-.98*hypot(nx,ny,nz))continue;
  const flag=w.data[12*id+7];
  flags[flag]=(flags[flag]??0)+1;
  if(flag===16||(!gate&&(flag&79)===65))mask[k]=1;
 }
 // Reject depth discontinuities and samples on the silhouette. Match
 // neighbourhoods in the full resolution photos at twice this scale.
 let count=0;
 const core=new Uint8Array(width*height);
 for(let j=5;j<height-5;j++)for(let i=5;i<width-5;i++){
  const k=i+j*width;
  if(!mask[k])continue;
  if([-4,4,-4*width,4*width].every(v=>mask[k+v]&&instance[k+v]===instance[k])){
   core[k]=1;count++;
  }
 }
 report[key]={flags,count};
 console.log(key,report[key]);
 writeFileSync(dir+'/'+key+'.mask',core);
}
save(dir+'/'+name+'-sites.json',report);
