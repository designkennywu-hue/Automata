// Verify that rays from the frozen eyes hit the intended light, rather
// than a near canopy or the backing board. Count physical samples only.
import assert from 'node:assert/strict';
import {data,old,json,write,at} from './campus-join-model.mjs';
import {facade} from './campus-arcade-forms.mjs';
import {title} from './campus-arcade-fronts.mjs';
import {segment} from './campus-west-mesh.mjs';
import {truth} from './truth.mjs';
const folder='/tmp/astra-b14/arcade';
process.env.ROOT=folder+'/capital';process.env.TMPDIR=folder;
const {load}=await import('./load.mjs?arcade14');
const snap=await load('city',8),geo=truth(snap),spec=json(folder+'/capital/src/chunk/campus-mass.json');
const {kit}=json(folder+'/kit.json'),report={};
const {sin,cos,tan,PI,hypot}=Math;
function eye(key){
  const c=spec.views[key+'-day'];
  assert.equal(c.dist,0);
  const origin=[c.x,c.y,c.z],a=c.yaw*PI/180,p=c.pitch*PI/180,scale=tan(c.fov*PI/360);
  function trace(v,far){
    const n=hypot(...v);
    return geo.ray(origin,v.map(t=>t/n),far);
  }
  return {
    hit(x,z,y){
      const v=[x-c.x,10+y-c.y,z-c.z],d=hypot(...v);
      const forward=-sin(a)*v[0]-cos(a)*v[2],depth=cos(p)*forward-sin(p)*v[1];
      const h=(sin(p)*forward+cos(p)*v[1])/(scale*depth);
      const w=(cos(a)*v[0]-sin(a)*v[2])/(scale*depth*16/9);
      assert(depth>0&&Math.abs(w)<1&&Math.abs(h)<1,'Target outside view');
      const r=trace(v,d+.005);
      return {ok:r?.b?.name?.endsWith('cwKit_lit_0')&&Math.abs(d-r.t)<.004,x:960*(1+w),y:540*(1-h)};
    },
    raster(x,y){
      const across=scale*(2*x-1)*16/9,up=scale*(1-2*y),ahead=cos(p)+sin(p)*up;
      const v=[cos(a)*across-sin(a)*ahead,cos(p)*up-sin(p),-sin(a)*across-cos(a)*ahead];
      return trace(v,80);
    }
  };
}
const stage=eye('stage07'),arcade=eye('arcade10');
const p=data('research/campus-density.json').blocks[0].buildings[4].p;
const face=facade([p[0],p[3],p[2],p[1]]),centre=face.length/2,axis=segment(...old.paths.pass10);
const metric=a=>({samples:a.length,visible:a.filter(t=>t.ok).length,x:[Math.min(...a.map(t=>t.x)),Math.max(...a.map(t=>t.x))],
  y:[Math.min(...a.map(t=>t.y)),Math.max(...a.map(t=>t.y))]});
const letters=[],bottom=[],moon=[];
title((x,X,d,D,y,Y)=>{
  for(const a of [.05,.5,.95])for(const h of [.05,.5,.95]){
    const t=stage.hit(...face.at(x+(X-x)*a,d),y+(Y-y)*h);
    letters.push(t);if(y===7.348)bottom.push(t);
  }
},'LUNA',centre,.316,7.348,.228,true,'lamp');
for(let i=-7;i<=7;i++){
  const r=Math.sqrt(.956**2-(.13*i)**2);
  for(let j=-4;j<=4;j++)moon.push(arcade.hit(...axis.at(axis.d+5.56-.373,r*j*.236),1.276+i*.13));
}
Object.assign(report,{letters:metric(letters),bottom:metric(bottom),moon:metric(moon),ground:{}});
for(const [key,x,X,y,Y] of [
  ['arcade10',0,1,.915,1],['stage07',0,.32,.825,1],['arcadeBend',.735,1,.692,1],['arcadeNear',.32,.73,.704,.754]
]){
  const probe=eye(key),results={};
  for(let j=0;j<24;j++)for(let i=0;i<64;i++){
    const hit=probe.raster(x+(X-x)*(i+.5)/64,y+(Y-y)*(j+.5)/24);
    const t=hit?.b?.name??'sky';
    results[t]=(results[t]||0)+1;
  }
  report.ground[key]=results;
}
report.shopFloors=kit.surface.floors.map(t=>{
  const [x,z]=t.point,r=geo.ray([x,10.32,z],[0,-1,0],.35);
  return {site:[t.i,t.k],mat:r?.b.name,height:r?.p[1]};
});
console.log(report);
write(folder+'/rays.json',report);
for(const key of ['letters','bottom','moon'])assert.equal(report[key].visible,report[key].samples,key);
const floor=/^landCampus_(stone|teal|granite|line|wine)$/;
assert(report.shopFloors.every(t=>floor.test(t.mat)&&Math.abs(t.height-10)<.001));
for(const samples of Object.values(report.ground))assert(!Object.keys(samples).some(k=>k.startsWith('landCampus_')&&!floor.test(k)));
