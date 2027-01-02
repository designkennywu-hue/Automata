// From capital: node chunk/audit/park-occlusion.mjs [--self-test]
// Measure the study's static eye pass only. No changes to the renderer.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';
import {cameras} from './audit-cameras.mjs';
import {drawRanges,markRanges,cameraTest,visibleRoomSpan} from '../../src/draw-ranges.js';
import {parkRanges} from '../../src/chunk/monument-visibility.js';
import {crownRanges,submitCrown} from '../../src/chunk/foliage-lod.js';
import {submitLawn} from '../../src/chunk/foliage-lawn.js';
import {covers} from '../../src/chunk/foliage-models.js';
import {roomNear} from '../../src/room-camera.js';
const W=1920,H=1080;
let near=.30;
const {min,max,sin,cos,abs,floor,ceil,hypot}=Math;
function projection(s){
  const a=s.yaw*Math.PI/180,p=s.pitch*Math.PI/180;
  const c=cos(a),h=sin(a),v=cos(p),u=sin(p);
  const f=[-h*v,-u,-c*v],r=[c,0,-h],up=[-h*u,v,-c*u];
  const ty=Math.tan(s.fov*Math.PI/360),tx=ty*W/H;
  const eye=[s.x,s.y,s.z].map((x,i)=>x-f[i]*s.dist),vp=[];
  for(let i=0;i<3;i++)vp.push(r[i]/tx,up[i]/ty,0,f[i]);
  for(let i=0;i<4;i++)vp.push(-eye[0]*vp[i]-eye[1]*vp[4+i]-eye[2]*vp[8+i]);
  return {eye,f,r,up,tx,ty,visible:cameraTest(vp,hypot(1,1/tx),hypot(1,1/ty)),reach:max(.6,.36/ty),pixels:H*.5/ty};
}
// Keep first-instance IDs and selected LODs, including any merged gaps.
// Check the resulting calls and triangle total independently with view-cost.
export function submissions(L,view,biome='monument'){
  const {world:w,MESH:M,VERT,INDEX,canopyMesh}=L,s=cameras(w,biome)[view];
  assert(s,'Missing camera '+view);
  const draws=drawRanges(w,M,VERT,INDEX,true),C=projection(s);
  const {eye,visible,reach,pixels}=C;
  crownRanges(draws,w.data,M);
  const park=biome==='monument' ? parkRanges(draws,w.data,M) : null;
  park?.frame(...eye,pixels);
  markRanges(draws,...eye,reach);
  const simple={leaf:420,cyl:300,car:320,...w.simple};
  const labels=new Map(Object.entries(M).map(([k,m])=>[m,k])),calls=[];
  let pending,first=0,count=0,next=0;
  const record=(mesh,n,i)=>{assert(labels.has(mesh));calls.push({mesh,label:labels.get(mesh),first:i,count:n})};
  function flush(){if(count)record(pending,count,first);count=0;}
  function put(m,n,i,room){
    if(!n)return;
    if(m!==pending||i!==next){flush();pending=m;}
    next=i+n;
    if(room&&!visibleRoomSpan(room,visible))return;
    if(!count)first=room?.first??i;
    count=(room?.end??next)-first;
  }
  const queue={push:record};
  for(const d of draws){
    if(!d.count||d.mover||d.mesh.startsWith('drone')||d.live!==undefined||d.r&&!visible(d))continue;
    const threshold=(d.profileDistance??simple[d.mesh]??1e9)*reach;
    const coarse=d.r&&d.near&&d.near<=(d.mesh==='cyl'?2000:4200)&&
      (d.nearest2??d.eye2)>(threshold+(d.nearest2===undefined?d.r:0))**2;
    if(d.park){park.submit(d,visible,put,coarse);continue;}
    if(d.crown){submitCrown(d,...eye,pixels,false,queue);continue;}
    if(d.mesh==='turfBlades'){submitLawn(d,w.data,M,...eye,reach,visible,queue);continue;}
    const close=d.nearest2===undefined||d.nearest2<=(d.mesh==='car'?2916:11236);
    const key=close||d.near<=64&&covers.includes(d.mesh)?canopyMesh(d,...eye,false,reach):d.mesh;
    if(key!==null)put((coarse&&M[d.mesh+'~'])||M[key]||M[d.mesh],d.count,d.first,d.room);
  }
  flush();
  const reference=profile({...L,world:{...w,shots:{[view]:s},shotsExtra:{}}},biome,{parkStudy:!!park}).maxTriangles;
  assert.equal(reference.calls,calls.length);
  assert.equal(reference.triangles,calls.reduce((n,o)=>n+o.count*o.mesh.count/3,0));
  return {calls,reference,C,s};
}
// Include only opaque, static submitted triangles. Use the tower material,
// occupied office and masonry envelopes and named facade components. No
// collision boxes substituted for the visible mesh. Separate larger neutral
// block cores for a sensitivity run because their material alone is ambiguous.
function blocker(label,flags,w,h,d){
  const mat=flags&~16;
  if(mat===195)return 'tower';
  if(/^(?:mtinside|bk\d)/.test(label)&&![7,15,6,8,10,14,11].includes(flags&15))return 'mixed';
  if(/^mt(?:mono|cut|round|corner|patch|front|pane|fins|few|works|brace|strut|door)/.test(label)
    &&![7,15,6,8,10,14,11].includes(flags&15))return 'architecture';
  if(label==='box'&&min(w,d)>=4&&h>=4&&[2,66,130,9,73].includes(mat))return 'office';
  if(label==='box'&&min(w,d)>=6&&h>=18&&[0,1,65,129,193,194].includes(mat))return 'mass';
}
function family(label){
  if(/^monpark(?:slim)?(?:wood|leaf)\d/.test(label))return 'park trees';
  if(/^mt/.test(label))return 'tower district';
  if(/^bk\d/.test(label))return 'business and residential blocks';
  if(/^monpark/.test(label))return 'park furniture and planting';
  if(/^gd/.test(label))return 'gardens';
  if(/^rv|^st/.test(label))return 'river and stream';
  if(/^montun/.test(label))return 'tunnel';
  if(/^mst/.test(label))return 'statue';
  if(/^lane/.test(label))return 'lanes';
  return label==='box'||label==='cyl'?label:'other';
}

// Each pixel holds two reciprocal-depth bounds. A near wall can certify a
// cell only where one front-facing triangle covers the entire closed cell.
// The opposite bound also accepts partial cell coverage. It supplies a
// witness that a point cannot possibly lie behind the selected buildings.
function mask(w,h){
  const inner=new Float64Array(w*h),outer=new Float64Array(w*h),samples=new Float64Array(w*h);
  function write(ax,ay,aq,bx,by,bq,cx,cy,cq){
    const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if(area>=0)return;
    const l=max(0,floor(min(ax,bx,cx))),r=min(w-1,floor(max(ax,bx,cx)));
    const top=max(0,floor(min(ay,by,cy))),bottom=min(h-1,floor(max(ay,by,cy)));
    const ia=(cy-ay)/area,ib=(ay-by)/area,ja=(ax-cx)/area,jb=(bx-ax)/area;
    const da=(abs(ia)+abs(ja))*.5+1e-9,db=(abs(ib)+abs(jb))*.5+1e-9;
    const dc=(abs(ia+ib)+abs(ja+jb))*.5+1e-9;
    const dq=(abs(ia*(bq-aq)+ib*(cq-aq))+abs(ja*(bq-aq)+jb*(cq-aq)))*.5;
    const lo=min(aq,bq,cq),hi=max(aq,bq,cq);
    for(let y=top;y<=bottom;y++)for(let x=l,index=y*w+l;x<=r;x++,index++){
      const a=(x+.5-ax)*ia+(y+.5-ay)*ja,b=(x+.5-ax)*ib+(y+.5-ay)*jb,c=1-a-b;
      if(a< -da||b< -db||c< -dc)continue;
      const q=aq+a*(bq-aq)+b*(cq-aq);
      outer[index]=max(outer[index],min(hi,q+dq));
      if(a>=0&&b>=0&&c>=0)samples[index]=max(samples[index],q);
      if(a>da&&b>db&&c>dc)inner[index]=max(inner[index],max(lo,q-dq));
    }
  }
  // A five-centimetre margin keeps coplanar faces out of the hidden count.
  const beyond=(q,other)=>q>other/(1-other*.05);
  function clear(x,y,q){
    return beyond(q,outer[min(h-1,max(0,floor(y)))*w+min(w-1,max(0,floor(x)))]);
  }
  function test(ax,ay,aq,bx,by,bq,cx,cy,cq){
    if(clear(ax,ay,aq)||clear(bx,by,bq)||clear(cx,cy,cq)||
      clear((ax+bx+cx)/3,(ay+by+cy)/3,(aq+bq+cq)/3))return 1;
    const l=max(0,floor(min(ax,bx,cx))),r=min(w-1,floor(max(ax,bx,cx)));
    const top=max(0,floor(min(ay,by,cy))),bottom=min(h-1,floor(max(ay,by,cy)));
    const nearest=max(aq,bq,cq);
    if(l>r||top>bottom)return 0;
    for(let y=top;y<=bottom;y++)for(let i=y*w+l,end=y*w+r;i<=end;i++)
      if(!beyond(inner[i],nearest))return 0;
    return -1;
  }
  // Independent one-sample diagnostic. No claim of invisibility when a
  // triangle misses every centre, even when all its vertices fall in frame.
  function centres(ax,ay,aq,bx,by,bq,cx,cy,cq){
    const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if(area>=-1e-12)return 0;
    const l=max(0,ceil(min(ax,bx,cx)-.5)),r=min(w-1,floor(max(ax,bx,cx)-.5));
    const top=max(0,ceil(min(ay,by,cy)-.5)),bottom=min(h-1,floor(max(ay,by,cy)-.5));
    if(l>r||top>bottom)return 0;
    const ia=(cy-ay)/area,ib=(ay-by)/area,ja=(ax-cx)/area,jb=(bx-ax)/area;
    let seen=0;
    for(let y=top;y<=bottom;y++)for(let x=l,index=y*w+l;x<=r;x++,index++){
      const a=(x+.5-ax)*ia+(y+.5-ay)*ja,b=(x+.5-ax)*ib+(y+.5-ay)*jb;
      if(a<0||b<0||a+b>1)continue;
      seen=1;
      if(!beyond(samples[index],aq+a*(bq-aq)+b*(cq-aq)))return 2;
    }
    return seen;
  }
  return {write,test,centres,pixels:()=>({
    conservative:inner.reduce((n,q)=>n+(q>0),0),
    centres:samples.reduce((n,q)=>n+(q>0),0),
    possible:outer.reduce((n,q)=>n+(q>0),0)
  })};
}

const OUT=0,HIDDEN=1,CLEAR=2,MAYBE=3,DEGENERATE=4,OTHER=5;
const keys=['outside','hidden','witness','uncertain','degenerate','unmodelled'];
function make(){return {triangles:0,instances:0,counts:Array(6).fill(0),back:Array(6).fill(0),
  entirelyOutside:0,entirelyHidden:0,hiddenInstances:0,hiddenInThoseInstances:0};}
function plus(a,b){
  for(let i=0;i<keys.length;i++){a.counts[i]+=b.counts[i];a.back[i]+=b.back[i];}
  for(const k of ['triangles','instances','entirelyOutside','entirelyHidden','hiddenInstances','hiddenInThoseInstances'])a[k]+=b[k];
}
function describe(a){
  const {counts,back,...o}=a;
  const label=values=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  assert.equal(counts.reduce((n,x)=>n+x,0),a.triangles);
  return {...o,...label(counts),backFacing:label(back)};
}
function bucket(map,key){
  if(!map.has(key))map.set(key,make());
  return map.get(key);
}
function sorted(map){
  return Object.fromEntries([...map].sort((a,b)=>b[1].triangles-a[1].triangles).map(([k,a])=>[k,describe(a)]));
}
// Camera-space clipping before division, with an infinite far plane.
function side(p,n){
  return n===0?p[2]-near:n===1?p[2]+p[0]:n===2?p[2]-p[0]:n===3?p[2]+p[1]:p[2]-p[1];
}
function clip(poly){
  for(let n=0;n<5&&poly.length;n++){
    const parts=[];
    let a=poly.at(-1),da=side(a,n);
    for(const b of poly){
      const db=side(b,n);
      if((da<0)!==(db<0)){
        const f=da/(da-db);parts.push(a.map((x,j)=>x+(b[j]-x)*f));
      }
      if(db>=0)parts.push(b);
      a=b;da=db;
    }
    poly=parts;
  }
  return poly;
}
function outcode(x,y,z){return (z<near?1:0)|(x< -z?2:0)|(x>z?4:0)|(y< -z?8:0)|(y>z?16:0);}
function projectionTest(depth,write,sampling){
  let back=false,status=0;
  function tri(ax,ay,aq,bx,by,bq,cx,cy,cq){
    const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    back=area>0;status=0;
    if(write){depth.write(ax,ay,aq,bx,by,bq,cx,cy,cq);return;}
    if(abs(area)<1e-12)return DEGENERATE;
    if(sampling&&!back)status=depth.centres(ax,ay,aq,bx,by,bq,cx,cy,cq);
    const k=depth.test(ax,ay,aq,bx,by,bq,cx,cy,cq);
    return k<0?HIDDEN:k>0?CLEAR:MAYBE;
  }
  function clipped(a,b,c){
    const p=clip([a,b,c]);
    if(p.length<3)return OUT;
    for(const v of p){
      const q=1/v[2];v[0]=W*.5*(1+v[0]*q);v[1]=H*.5*(1-v[1]*q);v[2]=q;
    }
    let result=DEGENERATE,seen=0,orientation=false;
    for(let i=2;i<p.length;i++){
      const k=tri(...p[0],...p[i-1],...p[i]);
      if(write||k===DEGENERATE)continue;
      seen=max(seen,status);orientation=back;
      if(k===CLEAR)result=CLEAR;
      else if(result!==CLEAR&&(result===DEGENERATE||k===MAYBE))result=k;
    }
    status=seen;back=orientation;return result;
  }
  return {tri,clipped,isBack:()=>back,centre:()=>status};
}
export function evaluate(L,scene,level=1,{classify=family,opaque=blocker,onInstance,onGroup}={}){
  const {calls,C,reference,s}=scene,{world:w,VERT,INDEX}=L,D=w.data;
  const shapes=new Map(),depth=mask(W,H),occluders={},total=make(),groups=new Map(),ranges=new Map(),types=new Map();
  const {eye,r,up,f,tx,ty}=C;
  let points=new Float64Array(0),flags=new Uint8Array(0),scratch=new Float64Array(0);
  const radius=w.cameraRadius?.(eye);
  near=radius!=null&&radius<.72?roomNear(radius,ty,W/H):.30;
  const sample={front:0,misses:0,behind:0,exposedOrTied:0};
  let fullCalls=0,callTriangles=0;
  for(const write of [true,false]){
    const {tri,clipped,isBack,centre}=projectionTest(depth,write,level===1);
    for(const {label,mesh,first,count} of calls){
      if(!mesh.count)continue;
      if(!shapes.has(mesh)){
        let lo=Infinity,hi=-1;
        for(let i=mesh.first;i<mesh.first+mesh.count;i++){lo=min(lo,INDEX[i]);hi=max(hi,INDEX[i]);}
        shapes.set(mesh,[lo,hi]);
      }
      const [lo,hi]=shapes.get(mesh),n=hi-lo+1,nTri=mesh.count/3;
      if(n>flags.length){flags=new Uint8Array(n);points=new Float64Array(3*n);scratch=new Float64Array(3*n);}
      const group=classify(label);
      let canSkip=true;
      for(let id=first;id<first+count;id++){
        const j=id*12,flag=D[j+7],m=flag&15;
        const dx=D[j]-eye[0],dy=D[j+1]-eye[1],dz=D[j+2]-eye[2];
        const dist=hypot(dx,dy,dz);
        let w=D[j+4],h=D[j+5],d=D[j+6];
        const dynamic=mesh.botanical||flag&(32|256|1024|4194304)||[6,8,10].includes(m)||
          (m===7&&abs(D[j+11]-10)<.01)||(flag&8388608&&dist<=144);
        const source=dynamic?null:opaque(label,flag,w,h,d);
        const wall=source&&(source==='tower'||source==='office'||level>=1&&source==='architecture'||level===2);
        if(write){
          if(!wall)continue;
          const b=occluders[source]??={instances:0,triangles:0};b.instances++;b.triangles+=nTri;
        }
        const row=make();
        row.triangles=nTri;row.instances=1;
        if(dynamic)row.counts[OTHER]=nTri;
        else{
          const c=cos(D[j+3]),sn=sin(D[j+3]);
          // Place() for the room-enabled static page, including surface jitter.
          if(!(flag&8192)&&(flag&3072)!==2048&&!(m===7&&flag&64&&D[j+11]>=64&&D[j+11]<72)&&
            m!==3&&m!==13&&m!==14&&!(w===1&&h===1&&d===1)){
            const q=D[j+11]*7.313+w*.617+h*.291+d*.473,e=q-floor(q);
            w+=.03*e;h+=.01*e;d+=.03*e;
          }
          let shared=31;
          for(let v=lo*6,index=0,off=0;index<n;v+=6,index++,off+=3){
            const X=w*VERT[v],Z=d*VERT[v+2];
            const x=dx+c*X+sn*Z,y=dy+h*VERT[v+1],z=dz+c*Z-sn*X;
            const a=(r[0]*x+r[2]*z)/tx,b=(up[0]*x+up[1]*y+up[2]*z)/ty,t=f[0]*x+f[1]*y+f[2]*z;
            const bits=outcode(a,b,t);
            shared&=bits;flags[index]=bits;
            scratch[off]=a;scratch[off+1]=b;scratch[off+2]=t;
            if(!bits){
              const q=1/t;
              points[off]=W*.5*(1+a*q);points[off+1]=H*.5*(1-b*q);points[off+2]=q;
            }
          }
          if(shared)row.counts[OUT]=nTri;
          else for(let k=mesh.first,end=k+mesh.count;k<end;k+=3){
            const v=INDEX[k]-lo,u=INDEX[k+1]-lo,t=INDEX[k+2]-lo;
            if(flags[v]&flags[u]&flags[t]){row.counts[OUT]++;continue;}
            const a=v*3,b=u*3,e=t*3;
            const mode=(flags[v]|flags[u]|flags[t])?
              clipped([scratch[a],scratch[a+1],scratch[a+2]],[scratch[b],scratch[b+1],scratch[b+2]],[scratch[e],scratch[e+1],scratch[e+2]]):
              tri(points[a],points[a+1],points[a+2],points[b],points[b+1],points[b+2],points[e],points[e+1],points[e+2]);
            if(!write){
              row.counts[mode]++;
              if(mode!==OUT&&isBack())row.back[mode]++;
              if(level===1&&mode!==OUT&&mode!==DEGENERATE&&!isBack()){
                sample.front++;
                if(centre()===0)sample.misses++;
                else if(centre()===1)sample.behind++;
                else {assert.notEqual(mode,HIDDEN);sample.exposedOrTied++;}
              }
            }
          }
        }
        if(write)continue;
        if(row.counts[OUT]===nTri)row.entirelyOutside=nTri;
        else if(row.counts[OUT]+row.counts[HIDDEN]===nTri){
          row.hiddenInstances=1;row.entirelyHidden=nTri;row.hiddenInThoseInstances=row.counts[HIDDEN];
        }else canSkip=false;
        onInstance?.(label,dist,row);
        plus(total,row);plus(bucket(groups,group),row);plus(bucket(types,wall?'blocker':'other'),row);
        const band=dist<144?'under144':dist<360?'144to360':dist<900?'360to900':dist<1800?'900to1800':'1800plus';
        plus(bucket(ranges,band),row);
      }
      if(!write)onGroup?.(label,count*nTri,canSkip);
      if(!write&&canSkip){fullCalls++;callTriangles+=count*nTri;}
    }
  }
  assert.equal(total.triangles,reference.triangles);
  if(level===1){
    assert.equal(sample.front,sample.misses+sample.behind+sample.exposedOrTied);
    assert.equal(sample.front,[HIDDEN,CLEAR,MAYBE].reduce((n,k)=>n+total.counts[k]-total.back[k],0));
  }
  assert(total.hiddenInThoseInstances<=total.counts[HIDDEN]);
  assert(callTriangles<=total.entirelyHidden+total.entirelyOutside);
  return {view:reference.view,camera:s,near,sample,calls:calls.length,fullCalls,callTriangles,occluders,
    pixels:depth.pixels(),total:describe(total),types:sorted(types),groups:sorted(groups),rangeToOrigin:sorted(ranges)};
}
async function run(){
  const L=await load('monument',8);
  const report={seed:8,width:W,height:H,views:[]};
  for(const view of ['fountain','pondfront']){
    const scene=submissions(L,view),primary=evaluate(L,scene);
    const summary=({total,pixels,occluders,fullCalls,callTriangles})=>({total,pixels,occluders,fullCalls,callTriangles});
    const narrow=summary(evaluate(L,scene,0)),expanded=summary(evaluate(L,scene,2));
    assert(expanded.total.hidden>=primary.total.hidden&&primary.total.hidden>=narrow.total.hidden);
    report.views.push({...primary,narrow,expanded});
  }
  console.log(JSON.stringify(report,null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  if(process.argv.includes('--self-test'))selfTest();
  else await run();
}
function selfTest(){
  const d=mask(12,12);
  // A right triangle 10 m away. Front face clockwise on a y-down screen.
  d.write(0,0,.1,0,11,.1,11,0,.1);
  const p=d.pixels();assert.equal(p.conservative,28);assert.equal(p.possible,78);
  assert(p.centres>=55&&p.centres<=66); // 11 centres lie exactly on the hypotenuse.
  const sample=(x,y,q)=>d.test(x,y,q,x+.15,y,q,x,y+.15,q);
  assert.equal(sample(2,2,.04),-1,'hidden');
  assert.equal(d.centres(2,2,.04,2,2.1,.04,2.1,2,.04),0,'subpixel');
  assert.equal(d.centres(2,2,.04,2,4,.04,4,2,.04),1,'covered pixel centres');
  assert.equal(d.centres(2,2,.2,2,4,.2,4,2,.2),2,'exposed pixel centres');
  assert.equal(sample(2,2,.2),1,'near witness');
  assert.equal(sample(8,8,.04),1,'outside wall');
  assert.equal(sample(2,2,.1),0,'same depth');
  assert.equal(sample(2,2,1/10.02),0,'within bias');
  assert.equal(sample(5.05,5.05,.04),0,'edge cell');
  assert.equal(d.test(2,2,.04,11,8,.04,3,3,.04),1,'partly exposed');
  assert.equal(d.test(1,1,.04,1.1,1,.12,1,1.1,.04),1,'depth crossing');
  const empty=mask(12,12);
  empty.write(0,0,.1,11,0,.1,0,11,.1);
  assert.equal(empty.pixels().possible,0,'backface');
  const ramp=mask(12,12);
  ramp.write(0,0,.15,0,11,.05,11,0,.15);
  assert.equal(ramp.test(1,1,.1,1.1,1,.1,1,1.1,.1),-1,'near end of ramp');
  assert.equal(ramp.test(1,7,.1,1.1,7,.1,1,7.1,.1),1,'far end of ramp');
  const cross=clip([[0,0,.1],[0,1,1],[1,0,1]]);
  assert.equal(cross.length,4);
  assert(cross.every(v=>v[2]>=near-1e-9));
  assert.equal(clip([[-3,0,1],[-2,0,1],[-2,1,1]]).length,0);
  assert.equal(clip([[-2,0,1],[0,2.1,1],[-2,1,1]]).length,0,'missed corner');
  const large=clip([[-9,-5,1],[0,5,1],[9,-5,1]]);
  assert.equal(large.length,4,'spans the viewport');
  assert.equal(blocker('box',195,10,60,10),'tower');
  assert.equal(blocker('box',0,10,60,10),'mass');
  assert(!blocker('box',3,10,60,10));
  assert(!blocker('monparkleaf0',8388639,10,12,10));
  assert.equal(blocker('mtcorner2',16,8,22,8),'architecture');
  assert.equal(blocker('mtinside2',16,4,4,1),'mixed');
  assert.equal(blocker('bk314',16,8,22,8),'mixed');
  assert(!blocker('bk314',31,8,22,8));
  console.log('PASS wall, crossing depth, partial visibility, subpixel, margin, winding, clipping and materials');
}
