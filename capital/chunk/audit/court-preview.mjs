// UV inspection on the actual visible triangles. Uses the same diffuse and
// tangent-space data as the study. Not a substitute for the GPU lighting.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {place} from './court-paving.mjs';
const dir='/tmp/astra-b8/surfaces',maps='/tmp/astra-b8/maps/raw';
const revised=process.argv.includes('--paving');
const target=revised?'/tmp/astra-b9/court/paving':dir;
const spec=JSON.parse(readFileSync((revised?target:dir+'/after')+'/capital/src/chunk/trial.json'));
const {origin:[X,Z],angle}=JSON.parse(readFileSync(new URL('../shots/city/B7/survey.json',import.meta.url)));
const rows=JSON.parse(readFileSync(maps+'/proof.json')).layers;
for(const row of rows)row.pixels=readFileSync(maps+'/layer-'+row.layer+'.rgba');
process.env.ROOT=(revised?target:dir+'/after')+'/capital';
process.argv=[...process.argv.slice(0,2),'city',dir,'size=1440x810','range=260','seed=8'];
const {width:W,height:H,paint,png,depth,instance,render,world}=await import('./geometry.mjs');
const {sin,cos,PI,abs,round,floor,max,min}=Math,C=cos(angle),S=sin(angle),D=world.data;
const reports={},n=spec.data.length/12;
for(const label of ['control','diffuse'])mkdirSync(target+'/'+label,{recursive:true});
const linear=Float32Array.from({length:256},(_,i)=>i<10.32?i/3294.6:((i/255+.055)/1.055)**2.4);
const repeat=t=>floor((t-floor(t))*1024);
for(const key of Object.keys(spec.views).filter(v=>/^(?:surface|counter|paving|wall)\d+-day$/.test(v))){
  const cam=spec.views[key],a=cam.yaw*PI/180,p=cam.pitch*PI/180;
  const c=cos(a),s=sin(a),v=cos(p),h=sin(p),f=H/(2*Math.tan(cam.fov*PI/360));
  render(cam);
  const {raw,stats}=paint();
  png(target+'/control/city-'+key+'.png',raw);
  const areas=[0,0,0,0,0,0,0];
  for(let i=0;i<W*H;i++){
    const idx=instance[i]*12;
    if(idx<0||D[idx+11]>-.5)continue;
    const layer=-1-round(D[idx+11]),row=rows[layer];
    assert(layer>=0&&layer<7);areas[layer]++;
    if(layer===6)continue;
    const j=1+i*3+floor(i/W);
    const d=1/depth[i],dx=(i%W+.5-W*.5)*d/f,dy=(H*.5-floor(i/W)-.5)*d/f;
    const x=cam.x+dx*c+s*(dy*h-d*v),y=cam.y+dy*v-d*h,z=cam.z-dx*s+c*(dy*h-d*v);
    const u=C*(x-X)-S*(z-Z),t=S*(x-X)+C*(z-Z);
    const distY=min(abs(y-D[idx+1]),abs(y-D[idx+1]-D[idx+5]));
    const flat=distY<.00012;
    const a=flat?u:u+t,b=flat?t:10-y;
    const flag=revised&&layer===5?place(a,b):null;
    const q=repeat((flag?flag.x:a)/row.repeatMetres),r=repeat((flag?flag.z:b)/row.repeatMetres);
    const k=(r*4096+q)*4,m=row.pixels;
    const nx=(m[k+4096]-128)/128,ny=(m[k+8192]-128)/128;
    const turn=flag?.r||0;
    const relief=1+.24*[nx,ny,-nx,-ny][turn]-.34*[ny,-nx,-ny,nx][turn];
    const base=flat?1:1-.22*max(0,1-(y-10)/.7);
    for(let channel=0;channel<3;channel++){
      const reflectance=max(.16,min(2.2,linear[m[k+channel]]/max(.014,row.mean[channel])));
      const tint=layer===4?[.087,.097,.103][channel]/D[idx+8+channel]:layer===3?[.86,.93,.91][channel]:1;
      raw[j+channel]=max(0,min(255,round(raw[j+channel]*Math.sqrt(max(.01,base*relief*tint*reflectance)))));
    }
  }
  assert.equal(world.copies,D.length/12);
  reports[key]={...stats,areas};
  console.log(key,stats.metres,areas.join(','));
  png(target+'/diffuse/city-'+key+'.png',raw);
}
assert(n===3574);
writeFileSync(target+'/visible.json',JSON.stringify(reports,null,2)+'\n');
