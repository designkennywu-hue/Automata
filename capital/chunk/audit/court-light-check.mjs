// Static, diffuse-only plaster model. Compare direct light from old and
// new lamps on the first visible box face. Do not infer GPU timings or scores.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const dir='/tmp/astra-b9/court',src=dir+'/repair/capital',get=p=>JSON.parse(readFileSync(p));
const spec=get(src+'/src/chunk/trial.json');
const old=get('/tmp/astra-b8/surfaces/after/capital/src/chunk/trial.json');
for(const k of ['data','draws','rails'])assert.deepEqual(spec[k],old[k]);
assert.deepEqual(spec.lights.slice(0,old.lights.length),old.lights);
assert.equal(spec.lights.length,16*12);
process.env.ROOT=src;
process.argv=[...process.argv.slice(0,2),'city',dir,'size=1280x720','range=260','seed=8'];
const {width:W,height:H,png,depth,instance,render,world}=await import('./geometry.mjs');
const {cos,sin,PI,floor,max,min,abs,sign,sqrt}=Math,D=world.data,L=spec.lights;
const mount=world.draws.find(d=>d.mesh==='box'&&d.first>400000)?.first;
const start=world.draws.find(d=>d.mesh==='box'&&d.r===spec.draws[0].r).first;
assert.equal(start,mount);
const dest=dir+'/diffuse';
for(const k of ['before','after'])mkdirSync(dest+'/'+k,{recursive:true});
const summary={};
for(const view of ['surface40-night','surface10-night','surface2-night','counter2-night']){
  const cam=spec.views[view];assert.deepEqual(cam,old.views[view]);
  const {x,y,z,yaw,pitch,fov}=cam,a=yaw*PI/180,p=pitch*PI/180,C=cos(a),S=sin(a),V=cos(p),U=sin(p);
  const units=2*Math.tan(fov*PI/360)/H;
  render(cam);
  const step=3*W+1,B=Buffer.alloc(step*H),T=Buffer.alloc(step*H);
  const stats={aboveThreshold:[0,0,0,0],affected:0,brightBefore:0,brightAfter:0};
  for(let i=0;i<W*H;i++){
    const id=instance[i],t=id-start;
    if(t<0||spec.draws[t]?.mesh!=='box')continue;
    const j=id*12,b=D[j+3],c=cos(b),s=sin(b);
    const row=floor(i/W),k=i*3+row+1,d=1/depth[i];
    const dx=(i%W+.5-W*.5)*d*units,dy=(H*.5-row-.5)*d*units;
    const X=x+dx*C+S*(dy*U-d*V),Y=y+dy*V-d*U,Z=z-dx*S+C*(dy*U-d*V);
    const A=X-D[j],E=Z-D[j+2],u=c*A-s*E,v=s*A+c*E,h=Y-D[j+1]-D[j+5]/2;
    const aa=abs(abs(u)-D[j+4]/2),bb=abs(abs(h)-D[j+5]/2),cc=abs(abs(v)-D[j+6]/2);
    const up=bb<=min(aa,cc),front=cc<aa;
    const nx=up?0:front?s*sign(v):c*sign(u),ny=up?sign(h):0,nz=up?0:front?c*sign(v):-s*sign(u);
    let r=.031+.013*ny,g=.041+.017*ny,l=.055+.02*ny,prior=0;
    for(let n=0;n<L.length;n+=12){
      if(n===144){
        prior=g;save(B);
      }
      const Xl=L[n]-X,Yl=L[n+1]-Y,Zl=L[n+2]-Z,t2=Xl*Xl+Yl*Yl+Zl*Zl,R=L[n+3]**2;
      if(t2>R)continue;
      const t1=sqrt(t2),z0=min(1,max(0,(-(Xl*L[n+8]+Yl*L[n+9]+Zl*L[n+10])/t1-L[n+11])/.35));
      const k0=z0*z0*(3-2*z0)*(1-t2/R)**2*max(0,nx*Xl+ny*Yl+nz*Zl)/(PI*t1*(t2+L[n+7]));
      r+=k0*L[n+4];g+=k0*L[n+5];l+=k0*L[n+6];
      if(n>=144&&k0*L[n+5]>.02)stats.aboveThreshold[n/12-12]++;
    }
    function save(raw){
      let j=k;
      for(const channel of [r,g,l]){
        const lum=.68*channel;
        raw[j++]=Math.round(255*sqrt(lum/(1+lum)));
      }
    }
    save(T);
    if(g-prior>.02)stats.affected++;
    stats.brightBefore+=Number(prior>.18);
    stats.brightAfter+=Number(g>.18);
  }
  png(dest+'/before/'+view+'.png',B);png(dest+'/after/'+view+'.png',T);
  summary[view]=stats;
  console.log(view,stats.aboveThreshold,stats.affected);
}
const wide=summary['surface40-night'];
assert(wide.aboveThreshold[0]+wide.aboveThreshold[1]>50&&wide.aboveThreshold[2]>25);
writeFileSync(dest+'/measure.json',JSON.stringify(summary,null,2)+'\n');
