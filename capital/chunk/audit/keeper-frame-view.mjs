// Static first-hit comparison with the approved B16 build and B26 live reference.
// Run from capital: node chunk/audit/keeper-frame-view.mjs
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {guarded} from './ward-ledger-stage.mjs';
import {hold,digest,json,save} from './idle-city-base.mjs';
import {base,dir,delta,controls,positions} from './keeper-frame.mjs';
import {reference as frameControl} from './keeper-control.mjs';
import {verify} from './keeper-frame-stage.mjs';
const plan=json(join(dir,'paths.json')),hash=a=>createHash('sha256').update(a).digest('hex');
const f=stage=>join(dir,stage+'-views.json');
const ref=process.env.CROSS26||'/tmp/astra-b26/desk/live-cross';
const crops={bay07:[1092,448,1126,478],stack:[558,248,658,338],tower:[443,84,486,198],nearWindows:[696,366,746,436],train:[115,280,486,380]};
function reference(key){
 const path=join(ref,key+'Night.jpg'),bmp=join(dir,key+'.bmp');
 execFileSync('/usr/bin/sips',['-s','format','bmp',path,'--out',bmp]);
 const pic=readFileSync(bmp),stride=pic.readUInt16LE(28)/8,offset=pic.readUInt32LE(10);
 assert.equal(pic.readInt32LE(18),1920);const topDown=pic.readInt32LE(22)<0;assert.equal(Math.abs(pic.readInt32LE(22)),1080);
 assert(stride===3||stride===4);
 return {path,hash:digest(path),warm:(x,y)=>{
   const k=offset+((topDown?y:1079-y)*1920+x)*stride;
   return pic[k+2]>155&&pic[k+2]>pic[k]+20;
 }};
}
async function worker(stage){
 hold();const candidate=stage==='after',folder=candidate?plan.folder:frameControl(plan.folder);
 process.env.ROOT=join(folder,'capital');process.env.TMPDIR=dir;
 process.argv.splice(2,Infinity,'wall',dir,'size=1920x1080','range=2200','seed=8');
 const {world:w,render,instance,depth,paint,png,width:W,height:H}=await import('./geometry.mjs');
 const spec=json(join(base,delta)),rows=Object.values(spec.groups).flatMap(g=>[...g.boxes,...g.meshes]);
 const first=w.exchange.first,start=first+rows.length,end=first+w.exchange.instances;
 assert.equal(end-start,candidate?plan.parts.length:0);
 const result={first,start,end,draws:w.draws.length,added:end-start,early:hash(w.data.subarray(0,start*12)),late:hash(w.data.subarray(end*12)),
    lights:hash(w.lights),views:{},controls:{}};
 const extra=id=>id>=start&&id<end;
 for(const k of controls){
   hold();const cam=spec.views[k];render(cam);
   const {raw}=paint();
   result.controls[k]={hash:hash(raw),depth:hash(depth),added:instance.reduce((n,j)=>n+extra(j),0)};
 }
 for(const {key,cam} of positions){
   hold();render(cam);
   const {raw,stats}=paint();
   png(join(dir,stage+'-'+key+'.png'),raw);
   const photo=reference(key),m=result.views[key]={stats,live:photo.path,liveHash:photo.hash,crops:{},parts:{},seen:0,glow:0,work:0,posts:0};
   // Check the full future north and south jamb planes and top/bottom of
   // the opening. The apron takes the sill's own plane below the desk.
   const a=cam.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),d=Math.tan(cam.fov*Math.PI/360)*2/H;
   const test=(x,y)=>{
      const t=(x+.5-W/2)*d,r=s-c*t;
      if(r<=0)return false;
      const h=(H/2-y-.5)*d,f=c+s*t;
      for(const u of [.12,.24]){
        const k=(.51-u)/r,z=5.96-k*f,v=cam.y-10.85+k*h;
        if(z<2.66||z>6.11||v<.75||v>3.49)return false;
      }
      for(const u of [.03,.15])if(cam.y-10.85+(.51-u)/r*h<.75)return false;
      return true;
   };
   for(const [k,[x0,y0,X,Y]] of Object.entries(crops)){
     const p=m.crops[k]={area:(X-x0)*(Y-y0),newGeometry:0,futureWall:0,warm:0,warmClear:0};
     for(let x=x0;x<X;x++)for(let y=y0;y<Y;y++){
       const occluded=extra(instance[x+y*W]),inside=test(x,y);
       if(occluded)p.newGeometry++;
       if(!inside)p.futureWall++;
       if(photo.warm(x,y)){p.warm++;if(!occluded&&inside)p.warmClear++}
     }
   }
   for(let i=0;i<W*H;i++){
     const id=instance[i],x=i%W,y=Math.floor(i/W),j=id*12;
     if(extra(id)){
       const name=plan.parts[id-start].name;
       m.parts[name]=(m.parts[name]??0)+1;continue;
     }
     if(!test(x,y))continue;
     m.seen++;
     if(id<first||id>=start||rows[id-first]?.x==null)continue;
     const D=w.data;
     if(D[j+7]===23)m.glow++;
     const t=(x+.5-W/2)*d,g=1/depth[i];
     const p=[cam.x+(c*t-s)*g,cam.y+(H/2-y-.5)*d*g,cam.z+(-s*t-c)*g];
     const q=[p[0]-D[j],p[1]-D[j+1]-D[j+5]/2,p[2]-D[j+2]];
     const dist=q.map((a,k)=>Math.abs(Math.abs(a)-D[j+4+k]/2)),face=dist.indexOf(Math.min(...dist));
     if(spec.groups.staging.boxes.includes(rows[id-first])&&rows[id-first].h>=4.7&&D[j+4]<1)m.posts++;
     // Same diffuse test as wall-desk-survey, no double count of overlaps.
     for(const {packed:l} of spec.workLights){
       const dx=l[0]-p[0],dy=l[1]-p[1],dz=l[2]-p[2],d2=dx*dx+dy*dy+dz*dz;
       if(d2<=0||d2>=l[3]*l[3])continue;
       const r=Math.sqrt(d2),k=[dx,dy,dz][face]*Math.sign(q[face])/r;
       if(k<=0)continue;
       const h=Math.min(1,Math.max(0,(-(dx*l[8]+dy*l[9]+dz*l[10])/r-l[11])/(Math.min(1,l[11]+.35)-l[11])));
       const E=Math.max(l[4],l[5],l[6])*k*(1-d2/l[3]**2)**2*h*h*(3-2*h)/(Math.PI*(d2+l[7]));
       if(E>.025){m.work++;break}
     }
   }
   console.log(stage,key,m.stats.metres,m.work,m.glow,JSON.stringify(m.crops));
 }
 save(f(stage),result);
}
if(process.argv.length===2){
 hold();assert.deepEqual(verify(plan.folder),plan);
 for(const s of ['before','after'])await guarded([fileURLToPath(import.meta.url),s]);
 const a=json(f('before')),b=json(f('after'));
 for(const k of ['first','start','draws','early','late','lights'])assert.deepEqual(a[k],b[k],k);
 const changedControls=[];
 for(const k of controls)if(a.controls[k].hash!==b.controls[k].hash||a.controls[k].depth!==b.controls[k].depth)changedControls.push([k,b.controls[k].added]);
 console.log('Changed station views',changedControls);
 for(const {key} of positions){
   const u=a.views[key],v=b.views[key];
   assert.equal(u.stats.center,v.stats.center);assert.equal(u.stats.metres,v.stats.metres);
   assert(v.work>200&&v.glow>100&&v.posts>0);
   assert.equal(v.crops.bay07.newGeometry+v.crops.bay07.futureWall,0,'07 covered');
   for(const k of ['stack','nearWindows'])assert(v.crops[k].warmClear>25&&v.crops[k].warmClear>.90*v.crops[k].warm,k);
 }
 console.log('PASS first hits and critical B26 sightlines');
}else await worker(process.argv[2]);
