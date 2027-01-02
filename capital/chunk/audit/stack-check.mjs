// Reproduce all wall geometry ranges, then independently test every
// omitted triangle in world metres against the actual eye.
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {control,save,read} from './idle-fleet-base.mjs';
import {farRails} from './stack-rails.mjs';
import {cameras} from './audit-cameras.mjs';
assert(!readdirSync('../Plan/collab').some(k=>/^B\d+\.(ready|reviewing)$/.test(k)));
const root='/tmp/astra-b21/stack',home=process.env.ROOT=control+'/capital';
const {choice,views}=JSON.parse(read(root+'/choice.json'));
const {load}=await import('./load.mjs');
const {drawRanges,cameraTest,markRanges}=await import(home+'/src/draw-ranges.js');
const L=await load('wall',8),{world:w,MESH:M}=L,D=w.data;
const V=new Float32Array(L.VERT),I=new Uint32Array(L.INDEX),draws=drawRanges(w,M,V,I,true);
const {abs,tan,sin,cos,hypot,PI}=Math;
const one=choice.f.i,rails=farRails({D,V,I,M,draws,one});
assert.equal(M.wshome0r.count/3,708);
const results={one,extra:rails.bytes,views:{},sweep:[]};
const geom=(j,id)=>{
 const i=12*j,t=id*6;
 const mul=D[i+11]*7.313+D[i+4]*.617+D[i+5]*.291+D[i+6]*.473;
 const jitter=mul-Math.floor(mul);
 const x=V[t]*(D[i+4]+.03*jitter),z=V[t+2]*(D[i+6]+.03*jitter),a=D[i+3];
 return [D[i]+cos(a)*x+sin(a)*z,D[i+1]+V[t+1]*(D[i+5]+.01*jitter),D[i+2]+cos(a)*z-sin(a)*x];
};
function signed(j,i,eye){
 const [a,b,c]=[I[i],I[i+1],I[i+2]].map(t=>geom(j,t));
 const sub=v=>v.map((x,k)=>x-a[k]),[u,v,r]=[b,c,eye].map(sub);
 const n=u.map((x,k)=>u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3]);
 return n.reduce((s,x,k)=>s+x*r[k],0)/hypot(...n);
}
function probe(q,rail=rails,detail=true){
 const a=q.yaw*PI/180,p=q.pitch*PI/180,ty=tan(q.fov*PI/360),tx=ty*16/9;
 const f=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)],r=[cos(a),0,-sin(a)],up=[-sin(a)*sin(p),cos(p),-cos(a)*sin(p)];
 const eye=[q.x,q.y,q.z].map((v,k)=>v-f[k]*(q.dist||0)),vp=[];
 for(let i=0;i<3;i++)vp.push(r[i]/tx,up[i]/ty,0,f[i]);
 for(let i=0;i<4;i++)vp.push(-eye[0]*vp[i]-eye[1]*vp[4+i]-eye[2]*vp[8+i]);
 markRanges(draws,...eye,Math.max(.6,.36/ty));
 const keep=cameraTest(vp,hypot(1,1/tx),hypot(1,1/ty));
 let worst=-Infinity,skipped=0,all=0,full=0,trial=0,last=null,next=-1,old=null,base=-1;
 rail.begin(eye);
 for(const d of draws)if(/^wshome[0-7]r$/.test(d.mesh)&&(!d.r||keep(d))){
   const m=M[d.mesh];
   if(m!==old||d.first!==base)full++;
   old=m;base=d.first+d.count;
   let row=d.first;
   function put(mm,n,j){
    assert(j===row&&n>0&&n+j<=d.first+d.count);row+=n;
    if(mm!==last||j!==next)trial++;
    last=mm;next=row;
    all+=n*m.count/3;
    if(mm===m)return;
    skipped+=n*(m.count-mm.count)/3;
    if(!detail)return;
    let b=mm.first;
    for(let i=m.first;i<m.first+m.count;i+=3){
     if(b<mm.first+mm.count&&[0,1,2].every(k=>I[i+k]===rail.indices[b+k])){b+=3;continue}
     for(let t=j;t<j+n;t++){
      if(rail===rails)assert.equal(t,one);
      const s=signed(t,i,eye);assert(s<-.2,'Omitted face at signed distance '+s);worst=Math.max(worst,s);
     }
    }
    assert.equal(b,mm.first+mm.count);
   }
   if(!rail.emit(d,put))put(m,d.count,d.first);
   assert.equal(row,d.first+d.count);
 }
 assert.equal(skipped,rail.saved);
 return {full,trial,all,skipped,worst:Number.isFinite(worst)?worst:null,tested:rail.tested,copies:rail.copies};
}
for(const [k,q] of Object.entries(views)){
 const row=results.views[k]=probe(q);
 assert(row.tested===1&&row.copies===1&&row.skipped>0,k);
}
const lens=views['stack150-day'];
for(let dist=165;dist>=90;dist-=.25){
 const [x,y,z]=choice.f.at.map((v,k)=>v+([lens.x,lens.y,lens.z][k]-v)*dist/150);
 const row=probe({...lens,x,y,z});
 assert.equal(row.tested,1);
 if(results.sweep.at(-1)?.skipped!==row.skipped)results.sweep.push({dist,...row});
}
assert(results.sweep.length>=2&&!results.sweep.at(-1).skipped);
rails.write(one+1,12);assert(!rails.invalid);
rails.write(one-1,13);assert(rails.invalid);
assert.equal(probe(lens).skipped,0);
if(process.argv.includes('--all')){
 const all=farRails({D,V,I,M,draws}),shots=cameras(w,'wall');
 results.district={extra:all.bytes};
 for(const v of ['neon','gate','exchangeGate'])results.district[v]=probe(shots[v],all);
}
save(root+'/check.json',results);
console.log(results);
