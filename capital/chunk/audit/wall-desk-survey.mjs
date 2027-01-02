// B26 T-083, step 1. Desk poses and first hits only. No world or camera edits.
import {join} from 'node:path';
import {mkdirSync,statSync,readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {guarded} from './ward-ledger-stage.mjs';
import {hold,digest,json,src} from './idle-city-base.mjs';
import {truth} from './truth.mjs';
import assert from 'node:assert/strict';
const base='/tmp/astra-b16/station/after-f03esT',dir='/tmp/astra-b26/desk',root=join(base,'capital');
const spec=join(root,'src/chunk/exchange.json'),pages=join(base,'pages');
const plan=json(join(src,'research/wall-rooms.json')),A=plan.home;
const {hypot,sin,cos,tan,abs,min,max,PI}=Math,rad=PI/180;
const num=(x,d=3)=>+x.toFixed(d),frac=v=>v.map(q=>num(q));
const [x0,v0,h0]=A.origin,west=x0,z0=6360+v0,y0=10+h0;
const eyes=[['keeper',4.5,90,70],['yard',5.70,36,66],['cross',5.96,17,58]];
const heights={Seat:A.eye[2]-h0,Stand:1.65};
const positions=eyes.flatMap(([tag,z,yaw,fov])=>Object.entries(heights).map(([mode,height])=>({
 tag,mode,O:frac([tag==='cross'?154.51:A.eye[0],y0+height,z0+z]),yaw,pitch:0,fov,
 desk:tag==='keeper'?A.lower.desk:tag==='cross'?[.16,4.84,1.05,5.52]:frac([.14,z-.825,.82,z+.825]),
 seat:tag==='keeper'?A.lower.seat:tag==='cross'?[.24,5.70,.78,6.22]:frac([.94,z-.27,1.46,z+.27]),
 sideChair:tag==='keeper'?A.lower.chair:[.19,3.18,.94,3.96]
})));
const command=tag=>'node chunk/look.mjs wall '+join(dir,'live-'+(tag==='keeper'?'west':tag))+' pages='+pages+' seed=8 size=1920x1080 '+
 ['day','night'].flatMap(hour=>positions.filter(a=>a.tag===tag).map(({mode,O,yaw,pitch,fov})=>
 [tag+mode+(hour==='night'?'Night':''),...O,0,yaw,pitch,fov,hour].join(','))).join(' ');
const visible=(O,D,r)=>O.map((t,j)=>t+r*D[j]);
function frame(O,D){
 if(D[0]>=0)return false;
 // Both faces of the planned 120 mm deep opening, no invented mullion.
 let spare=1e6;
 for(const u of [0,.12]){
   const [,h,z]=visible(O,D,(west+u-O[0])/D[0]);
   spare=min(spare,z-z0-A.window[1],z0+A.window[3]-z,h-y0-A.sill,y0+A.head-h);
 }
 return spare>0;
}
const overlaps=([a,b,c,d],[e,f,g,h])=>min(c,g)-max(a,e)>1e-6&&min(d,h)-max(b,f)>1e-6;
const dot=(a,b)=>a.reduce((s,t,i)=>s+t*b[i],0);
// Measure the visible B16 work-light footprint, using station-finish-light's
// unit-albedo 0.025 test on the actual nearest box, behind both reveals.
// These are coverage probes, not predicted browser colours.
async function coverage(rows,s,index){
 process.argv.splice(2,Infinity,'wall',dir,'size=1920x1080','range=1200','seed=8');
 const {world:w,render,depth,instance,width:W,height:H}=await import('./geometry.mjs');
 const D=w.data,first=w.exchange.first,L=s.workLights;
 const end=w.lights.length-Math.max(0,...w.interiors.map(o=>o.lights.length));
 assert.deepEqual([...w.lights.slice(end-L.length*12,end)],L.flatMap(l=>l.packed.map(Math.fround)));
 const surf=new Set();
 for(const b of w.draws)if(b.mesh==='box'&&b.first>=first&&b.first<first+index.length)
   for(let j=0;j<b.count;j++)surf.add(b.first+j);
 for(const row of rows){
   hold();
   const {O,yaw,fov}=row,[x,y,z]=O,du=2*tan(fov*rad/2)/H,c=cos(rad*yaw),a=sin(rad*yaw);
   render({x,y,z,dist:0,yaw,pitch:0,fov});
   const stat=row.screen={opening:0,partner:0,loads:0,rawGlow:0,glow:{},lamp:{},posts:0,summit:0,
      unionLit:0,unionLitWithClosedPort:0,glowWithClosedPort:0};
   for(let i=0;i<W*H;i++){
     const id=instance[i],j=12*id;
     const u=(i%W+.5-W/2)*du,v=(H/2-Math.floor(i/W)-.5)*du,dir=[c*u-a,v,-a*u-c];
     if(surf.has(id)&&D[j+7]===23)stat.rawGlow++;
     if(!frame(O,dir))continue;
     stat.opening++;
     if(!surf.has(id))continue;
     const item=index[id-first];
     // Sensitivity check. Even an opaque launch grille should not
     // be the only place a useful view survives. Cover both faces.
     const [n0,n1,h0,h1]=A.flightPort;
     const touchesPort=[0,.12].some(u=>{
       const [,h,s]=visible(O,dir,(west+u-O[0])/dir[0]);
       return s>=z0+n0&&s<=z0+n1&&h>=y0+h0&&h<=y0+h1;
     });
     if(!touchesPort&&D[j+7]===23)stat.glowWithClosedPort++;
     let active=false;
     if(item.k==='Intake partner')stat.partner++;
     if(item.k==='staging'||item.k==='gx07Cargo')stat.loads++;
     if(item.k==='staging'&&item.t.h>=4.7&&item.t.X-item.t.x<1)stat.posts++;
     if(D[j+7]===23)stat.glow[item.t.mat]=(stat.glow[item.t.mat]??0)+1;
     const p=visible(O,dir,1/depth[i]);
     const q=[p[0]-D[j],p[1]-D[j+1]-D[j+5]/2,p[2]-D[j+2]];
     const distances=q.map((a,k)=>abs(abs(a)-D[j+4+k]/2));
     const face=distances.indexOf(min(...distances));
     for(const {packed:l,id:name} of L){
       const dx=l[0]-p[0],dy=l[1]-p[1],dz=l[2]-p[2],d2=dx*dx+dy*dy+dz*dz;
       if(d2<=0||d2>=l[3]*l[3])continue;
       const d=Math.sqrt(d2),k=[dx,dy,dz][face]*Math.sign(q[face])/d;
       if(k<=0)continue;
       const t=min(1,max(0,(-(dx*l[8]+dy*l[9]+dz*l[10])/d-l[11])/(min(1,l[11]+.35)-l[11])));
       const e=max(l[4],l[5],l[6])*k*(1-d2/l[3]**2)**2*t*t*(3-2*t)/(PI*(d2+l[7]));
       stat.summit=max(stat.summit,e);
       if(e>.025){active=true;stat.lamp[name]=(stat.lamp[name]??0)+1;}
     }
     if(active){stat.unionLit++;if(!touchesPort)stat.unionLitWithClosedPort++}
   }
   stat.summit=num(stat.summit,5);
   console.log('Screen',row.tag,row.mode,JSON.stringify(stat));
 }
}
async function audit(){
 hold();
 assert.equal(digest(spec),plan.evidence.hash);
 assert.equal(base+'/capital',plan.evidence.control);
 const bytes=statSync(join(pages,'city.html')).size;assert(bytes>1e6);
 const s=json(spec);assert.equal(s.after,true);
 process.env.ROOT=root;process.env.TMPDIR=dir;
 const {load}=await import('./load.mjs'),L=await load('wall',8),{world:w,W}=L;
 const index=Object.entries(s.groups).flatMap(([k,g])=>[...g.boxes,...g.meshes].map(t=>({k,t})));
 assert.equal(w.exchange.instances,index.length);
 const match=(b,t)=>abs(b.x0-t.x)<.002&&abs(b.y0-10-t.y)<.002&&abs(b.z0-6360-t.v)<.002;
 const hits=truth(L,[],true); // keep the emissive lamp geometry
 const cubes=index.filter(q=>q.t.x!=null);
 const category=new Map();
 function identify(b){
   if(!category.has(b)){
     const picked=cubes.find(({t})=>match(b,t));
     category.set(b,picked?.k??b.name);
   }
   return category.get(b);
 }
 const target=(name,mat,x)=>{const row=cubes.find(({t})=>t.mat===mat&&abs(t.x-x)<.001);assert(row);return {name,...row.t}};
 const luminous=[target('blueLocker','fx_blue',128.62),target('warmLane','fx_lamp',87.53),
   target('intakeLip','fx_lamp',128.7),target('bay1','fx_lamp',143.36),target('bay2','fx_lamp',138.05)];
 assert(luminous.every(x=>(s.finishes[x.mat]&15)===7));
 const rows=[];
 for(const {tag,mode,O,yaw,fov,desk,seat,sideChair} of positions){
   hold();
   for(const [k,r] of Object.entries(A.lower))if(!['desk','chair','seat'].includes(k))for(const o of [desk,seat,sideChair])assert(!overlaps(r,o),k);
   assert(!overlaps(desk,seat)&&!overlaps(sideChair,seat)&&!overlaps(sideChair,desk));
   if(tag==='cross')assert(A.lower.wet[0]-desk[2]>.89999&&seat[3]<A.lower.galley[1]);
   const support=W.floor(O[0],O[2],y0,.08),[gap]=hits.near(O);assert(abs(support-y0)<.001&&gap>.35);
   const f=[-sin(yaw*rad),0,-cos(yaw*rad)],right=[cos(yaw*rad),0,-sin(yaw*rad)],up=[0,1,0],dy=tan(fov*.5*rad),dx=dy*16/9;
   const ray=(D,r=118)=>hits.ray(O,D,r);
   function screen(D){
     const d=dot(D,f);return d>0?[960*(1+dot(D,right)/d/dx),540*(1-dot(D,up)/d/dy)]:null;
   }
   const centre=ray(f);
   const centreHit=centre?{group:identify(centre.b),world:frac(centre.p),distance:num(centre.t)}:null;
   const lamps={};
   for(const t of luminous){
     // 21 x 5 samples across the visible face. Use a true first hit,
     // allowing a small correction for stored single-precision bounds.
     const frontal=t.X-t.x>t.V-t.v,ps=[];let open=0,raw=0,covered=0;
     let blocker=null,mid=[];
     for(let i=0;i<21;i++)for(let j=0;j<5;j++){
       const a=(i+.5)/21,b=(j+.5)/5;
       const p=[frontal?t.x+(t.X-t.x)*a:t.X,10+t.y+(t.h-t.y)*b,6360+(frontal?t.V:t.v+(t.V-t.v)*a)];
       const delta=p.map((v,i)=>v-O[i]),R=hypot(...delta),D=delta.map(v=>v/R);
       const pixel=screen(D);
       if(i===10&&j===2)mid=frac([R,Math.atan2(-D[0],-D[2])/rad,-z0+O[2]+D[2]*(west-O[0])/D[0]]);
       if(!pixel||pixel[0]<0||pixel[0]>=1920||pixel[1]<0||pixel[1]>=1080)continue;
       raw++;
       const h=ray(D,R+.05);
       if(!h||!match(h.b,t)){if(h)blocker??=identify(h.b);continue}
       covered++;
       if(!frame(O,D))continue;
       open++;ps.push(pixel);
     }
     const bound=k=>[min(...ps.map(p=>p[k])),max(...ps.map(p=>p[k]))].map(Math.round);
     lamps[t.name]={inView:raw,firstHit:covered,through:open,blocker,mid,pixels:open?[bound(0),bound(1)]:null};
   }
   const visibleGroups={},aimed=[],cols=81,rowsN=45;
   let aperture=0,frameBlocked=0,closest=1e3;
   for(let u=0;u<cols;u++)for(let v=0;v<rowsN;v++){
     const sx=(2*(u+.5)/cols-1)*dx,sy=(1-2*(v+.5)/rowsN)*dy;
     const D=f.map((k,i)=>(k+sx*right[i]+sy*up[i])/hypot(1,sx,sy));
     if(!frame(O,D))continue;
     aperture++;
     const p=ray(D);if(!p)continue;
     const label=identify(p.b);
     visibleGroups[label]=(visibleGroups[label]||0)+1;
     closest=min(closest,p.t);
     if(p.t<5&&label!=='paving'){frameBlocked++;if(aimed.length<5)aimed.push([u,v,label,num(p.t)])}
   }
   const arranged=Object.fromEntries(Object.entries(visibleGroups).sort((a,b)=>b[1]-a[1]));
   // The real station load has a 4.76 m strip over the locker. Test its
   // steel uprights independently of the 81 x 45 sample grid.
   const post=[];
   for(const {k,t} of cubes.filter(q=>q.k==='staging'&&q.t.h>=4.7&&q.t.X-q.t.x<1&&q.t.v>-1086&&q.t.v<-1071)){
     const P=[(t.x+t.X)/2,10+(t.y+t.h)/2,6360+(t.v+t.V)/2];
     const d=P.map((v,i)=>v-O[i]),r=hypot(...d),D=d.map(x=>x/r),p=screen(D),hit=ray(D,r+.05);
     post.push({P,front:hit?identify(hit.b):null,through:!!(p&&p[0]>0&&p[0]<1920&&p[1]>0&&p[1]<1080&&frame(O,D)&&hit&&match(hit.b,t))});
   }
   const a={tag,mode,O,yaw,fov,desk,seat,sideChair,gap:num(gap),floor:num(support),centreHit,centreThrough:frame(O,f),
    samples:cols*rowsN,aperture,frameBlocked,aimed,closest:num(closest),arranged,lamps,post};
   if(tag==='keeper'){assert.equal(centreHit.group,'Intake partner');assert(abs(centreHit.distance-13.95)<.005)}
   console.log(tag,mode,JSON.stringify({centre:centreHit?.group,through:a.centreThrough,grid:[aperture,frameBlocked,a.closest],top:Object.entries(arranged).slice(0,5),poles:post.map(p=>p.through),
     lamp:Object.fromEntries(Object.entries(lamps).map(([k,v])=>[k,[v.inView,v.firstHit,v.through]]))}));
   rows.push(a);
 }
 await coverage(rows,s,index);
 for(const r of rows){
   assert(r.gap>.35&&r.frameBlocked===0&&r.centreThrough);
   if(r.tag==='cross')assert(r.screen.unionLitWithClosedPort>200&&r.post.length===2&&r.post.every(p=>p.through));
 }
 const out={base,pages,bytes,coverageSize:[1920,1080],exchangeHash:digest(spec),rawPlane:'north edge local 3.15, south edge 6.11, 0.75–3.49 above deck, both reveals',screen:'1920x1080',postClearance:'Measured without glazing or additional posts',luminous,rows,commands:eyes.map(t=>command(t[0]))};
 hold();writeFileSync(join(dir,'desk.json'),JSON.stringify(out,null,2)+'\n');
 writeFileSync(join(dir,'commands.txt'),out.commands.join('\n')+'\n');
}
if(process.argv.includes('--worker'))await audit();
else if(process.argv.includes('--poses'))console.log(eyes.map(t=>command(t[0])).join('\n'));
else {hold();mkdirSync(dir,{recursive:true});await guarded([fileURLToPath(import.meta.url),'--worker'])}
