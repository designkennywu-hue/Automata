// From capital run node chunk/audit/fern-exchange.mjs [alternate seed].
// Representative Canopy market and home routes. No transfer or contract simulation.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {truth} from './truth.mjs';
import {roundTrip} from './civic-routes.mjs';

// Other seeds can retain the same tower and viaduct, with different planting.
for(const seed of new Set([8,...process.argv.slice(2).map(Number)])){
  console.log('Canopy',seed);
  await audit(seed);
}
async function audit(seed){
  const scene=await load('future',seed),{world:w,W,MESH:M}=scene;
  const f=w.interiors.find(t=>t.type==='home'),g=w.interiors.find(t=>t.type==='garden');
  assert(f.seedlingRoute&&g.fernWing);
  const kiosk=f.property.fixtures.find(t=>t.role==='Fern House collection cabinet');
  assert.equal(kiosk.source,g.property.id);
  for(const r of ['wrapping bench','return cart','nursery freight gate','nursery handoff'])
    assert(g.property.fixtures.find(t=>t.role===r),'Missing '+r);
  const move=scene.cameraCollision(W),model=truth(scene,[],true);
  const cameras=Object.entries(w.shotsExtra).filter(([k])=>k.startsWith('fern')||
    ['plugtray','sleepgallery','desk'].includes(k));
  assert.equal(cameras.length,30);
  for(const [k,{x,y,z}] of cameras){
    const p=[x,y,z],q=move(p,p);
    assert(Math.hypot(...p.map((v,i)=>v-q[i]))<.025,k+' blocked');
  }
  const sightlines=[
    ['fernseat',f,5.166,10.002,2.022,'fhFive'],['fernlook',f,5.166,10.002,2.022,'fhFive'],
    ['fernseat',f,5.311,10.62,.801,'fhPan'],['fernmarket',g,12.502,-9.579,1.621,'fhFive'],
    ['fernside',g,13.606,-3.363,3.159,'fhFive'],['fernturn',g,12.164,4.629,2.955,'fhFive'],
    ['ferntruck',g,5.035,-1.662,1.156,'fhRoot'],['fernpack',g,5.076,-5.058,1.023,'fhLip'],
    ['ferncollect',g,2.85,4.592,.711,'fhLip']
  ];
  for(const [key,site,u,v,h,target] of sightlines){
    const {x,y,z,yaw,pitch,fov}=w.shotsExtra[key],[X,Z]=site.at(u,v);
    const delta=[X-x,site.y+h-y,Z-z],d=Math.hypot(...delta);
    const a=yaw*Math.PI/180,p=pitch*Math.PI/180;
    const axis=[-Math.sin(a)*Math.cos(p),-Math.sin(p),-Math.cos(a)*Math.cos(p)];
    // Check the rectangular projection used by the gallery renderer.
    const side=[Math.cos(a),0,-Math.sin(a)],up=[-Math.sin(a)*Math.sin(p),Math.cos(p),-Math.cos(a)*Math.sin(p)];
    const proj=ax=>delta.reduce((dot,v,i)=>dot+v*ax[i],0);
    const ry=proj(axis)*Math.tan(fov*Math.PI/360);
    assert(Math.abs(proj(side))<ry*16/9&&Math.abs(proj(up))<ry,key+' target outside field');
    const hit=model.ray([x,y,z],delta.map(v=>v/d),d+.36);
    assert.equal(hit?.b.name,target,key+' sightline');
    assert(Math.abs(hit.t-d)<.205,key+' hit another instance');
  }
  const count=id=>w.draws.filter(d=>d.mesh===id).reduce((n,d)=>n+d.count,0);
  assert.equal(count('inFernFanlight'),1);
  assert.equal(count('inPalmFan'),1);
  assert.notEqual(M.inFernFanlight.first,M.inPalmFan.first);
  assert.equal(count('fhUnderframe'),3);
  console.log(cameras.length,'bookmarks,',sightlines.length,'sightlines and 3 trolleys');
  assert.deepEqual(g.freightPath.at(-1),g.dispatchPath[0]);
  assert.deepEqual(g.marketPath.at(-1),g.dispatchPath.at(-1));
  const checks=[[f,f.seedlingRoute],[g,g.marketPath],[g,g.freightPath],[g,g.dispatchPath]];
  let samples=0;
  for(const [site,path] of checks){
    const link=w.districtTours.find(d=>d.track.length===path.length&&d.track.every(([x,z],i)=>{
      const [X,Z]=site.at(...path[i]);return Math.hypot(x-X,z-Z)<.001;
    }));
    assert(link,'Missing district route');
    const trip=roundTrip(scene,site,path);
    let head,y,step=0,shift=0;
    const both=path.concat(path.slice(0,-1).reverse());
    for(let i=1;i<both.length;i++){
      const [u,v]=both[i-1],dx=both[i][0]-u,dz=both[i][1]-v,n=Math.ceil(Math.hypot(dx,dz)/.03);
      for(let j=0;j<=n;j++){
        const [x,z]=site.at(u+dx*j/n,v+dz*j/n),h=W.floor(x,z,y??site.y,.24);
        const p=[x,h+1.65,z],q=move(head??p,p);
        if(y!==undefined)step=Math.max(step,Math.abs(y-h));
        shift=Math.max(shift,Math.hypot(...q.map((a,i)=>a-p[i])));
        y=h;head=q;samples++;
      }
    }
    console.log(link.name,(link.metres*2).toFixed(2),'m return, offset',trip.offset.toFixed(3),
      'step',step.toFixed(4),'eye',shift.toFixed(4));
    assert(step<=.021&&shift<.06,'Threshold or camera correction at '+link.name);
  }
  console.log(samples,'floor samples');
}
