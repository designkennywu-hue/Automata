// T-024. CPU replay of the study's real per-instance switch, not a forced
// substitution. Run from capital with node chunk/audit/monument-clip.mjs.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {crc32,deflateSync,inflateSync} from 'node:zlib';
import {drawRanges,markRanges,cameraTest} from '../../src/draw-ranges.js';
import {parkRanges} from '../../src/chunk/monument-visibility.js';
const args=process.argv.slice(2),option=(name,fallback)=>args.find(a=>a.startsWith(name+'='))?.slice(name.length+1)??fallback;
const folder=option('out','/tmp/astra-b8/motion'),W=360,H=192,FPS=24,N=96;
const rad=Math.PI/180,fov=72,f=540/Math.tan(36*rad),reach=Math.max(.6,.36/Math.tan(36*rad));
// Leave a rim for geometry.mjs's three-pixel contact shading. --verify
// checks these crops against full, uncropped 1920 x 1080 frame buffers.
const verify=args.includes('--verify'),pairs=args.includes('--pairs'),full=verify||pairs,
  rw=full?1920:W+8,rh=full?1080:H+8;
const cropFov=2*Math.atan(.5*rh/f)/rad;
assert(Math.abs(rh*.5/Math.tan(cropFov*.5*rad)-f)<1e-9);
process.argv=[process.execPath,process.argv[1],'monument',folder,'seed=8','size='+rw+'x'+rh,'range=1800'];
const G=await import('./geometry.mjs');
const {world:w,MESH:M,VERT,INDEX,instance:ids}=G,D=w.data;
const draws=drawRanges(w,M,VERT,INDEX,true),simple={leaf:420,cyl:300,car:320,...w.simple};
const study=parkRanges(draws,D,M,{farPixels:12}),control=parkRanges(draws,D,M,{farPixels:0});
const park=draws.filter(d=>d.park);
const round=x=>+x.toFixed(6);
function select(id,yaw,pitch){
  const group=park.find(d=>d.first<=id&&id<d.first+d.count),p=group.park.bounds[id-group.first];
  const stem=park.filter(d=>d.mesh===group.mesh.replace('leaf','wood')).flatMap(d=>d.park.bounds.flatMap((q,i)=>q.x===p.x&&q.z===p.z?[i+d.first]:[]));
  assert.equal(stem.length,1);
  const wood=stem[0],R=f*p.scale/12,centre=[p.x,p.y+.15*p.h,p.z];
  const a=yaw*rad,b=pitch*rad,c=Math.cos(a),s=Math.sin(a),u=Math.sin(b),v=Math.cos(b);
  const back=[s*v,u,c*v],right=[c,0,-s],up=[-s*u,v,-c*u];
  const base=centre.map((q,i)=>q+R*back[i]);
  const step=back.map((q,i)=>q*.5+right[i]*.088);
  const eye=j=>base.map((q,i)=>q+(j-(N-1)/2)*step[i]);
  return {id,wood,mesh:group.mesh,R,yaw,pitch,group:group.first,centre,back,right,up,step,eye};
}
function frame(t,j){
  const eye=t.eye(j),[x,y,z]=eye,cam={x,y,z,dist:0,yaw:t.yaw,pitch:t.pitch,fov:cropFov};
  // LOD and merged spans use the full 1080p frustum. Reduce the raster
  // window only after submission. Its optical centre is pixel (960,540).
  const vp=[];
  for(let i=0;i<3;i++)vp.push(t.right[i]*f/960,t.up[i]*f/540,0,-t.back[i]);
  for(let i=0;i<4;i++)vp.push(-x*vp[i]-y*vp[i+4]-z*vp[i+8]);
  const keep=cameraTest(vp,Math.hypot(1,f/960),Math.hypot(1,f/540));
  markRanges(draws,x,y,z,reach);
  const scale=t.R*12/Math.hypot(...eye.map((q,i)=>q-t.centre[i]));
  function render(selector,bare=false){
    selector.frame(...eye,f);
    let crown,wood,coarse;
    const scene=[];
    for(const d of bare?park:draws){
      if(d.mover||!d.count||d.live!==undefined||d.mesh.startsWith('drone')||d.r&&!keep(d))continue;
      const cutoff=(d.profileDistance??simple[d.mesh]??1e9)*reach;
      const low=d.r&&d.near&&d.near<=(d.mesh==='cyl'?2000:4200)&&
        (d.nearest2??d.eye2)>(cutoff+(d.nearest2===undefined?d.r:0))**2;
      if(d.park){
        selector.submit(d,keep,(m,count,first)=>{
          const level=m===d.park.far?'~':m===d.park.mid?'Mid':'',mesh=d.mesh+level;
          if(first<=t.id&&t.id<first+count){crown=level;coarse=!!low;}
          if(first<=t.wood&&t.wood<first+count)wood=level;
          if(bare){
            for(const id of [t.id,t.wood])if(first<=id&&id<first+count)scene.push({mesh,first:id,count:1});
          }else scene.push({mesh,first,count});
        },low);
      } else if(!bare)scene.push(low&&M[d.mesh+'~']?{...d,mesh:d.mesh+'~'}:d);
    }
    assert(!coarse&&crown===(selector===study&&scale<=12?'~':'Mid'),'Target was culled or forced far');
    assert(wood!==undefined);
    w.draws=scene;
    G.render(cam);
    const image=new Int32Array(W*H),raster=bare?null:G.paint().raw,raw=bare?null:Buffer.alloc(H*(1+3*W));
    for(let y=0;y<H;y++){
      const v=y+(rh-H)/2,u=(rw-W)/2,k=v*rw+u;
      image.set(ids.subarray(k,k+W),y*W);
      if(raw)raster.copy(raw,1+y*(3*W+1),1+3*k+v,1+3*k+v+3*W);
    }
    let leafPixels=0,woodPixels=0;
    for(const id of image){if(id===t.id)leafPixels++;else if(id===t.wood)woodPixels++;}
    return {image,raw,raster:pairs?raster:null,summary:{crown,wood,leafPixels,woodPixels,total:leafPixels+woodPixels}};
  }
  return {cam,scale,render};
}
function diff(t,A,B){
  let lost=0,gained=0,any=0;
  for(let i=0;i<A.image.length;i++){
    const a=A.image[i],b=B.image[i];if(a===b)continue;
    any++;
    if(a===t.id)lost++;if(b===t.id)gained++;
  }
  return {lost,gained,any};
}
const paths=[[511969,0,36],[509567,40,27],[512584,50,27],[509925,90,27],[512106,120,19],[518831,0,19],[518929,130,19],[519145,140,11],[509663,140,11],[509693,0,11],[509647,190,11],[519003,100,11]];
// The pair on either side of the 12 px crossing is sampled for the
// same tree in every strategy. Neither camera position depends on LOD.
if(args.includes('--sweep')){
  const changes=[];
  for(const key of paths){
    const t=select(...key),out={tree:t.id,wood:t.wood,yaw:t.yaw,pitch:t.pitch};
    for(const [label,selector] of [['prior',study],['steady',control]]){
      const left=frame(t,47),right=frame(t,48);
      const A=left.render(selector),B=right.render(selector);
      assert(left.scale>12&&right.scale<12);
      const member=v=>v===t.id||v===t.wood;
      let delta=0;
      for(let i=0;i<A.image.length;i++)delta+=Number(member(A.image[i])!==member(B.image[i]));
      out[label]={from:A.summary,to:B.summary,delta};
      if(label==='steady')assert.equal(A.summary.crown,B.summary.crown);
    }
    changes.push(out);
  }
  mkdirSync(folder,{recursive:true});
  writeFileSync(join(folder,'sweep.json'),JSON.stringify(changes,null,2)+'\n');
  console.log('Prior and steady changes in occupied pixels',changes.map(c=>[c.prior.delta,c.steady.delta]));
  process.exit();
}
if(args.includes('--survey')){
  for(const key of paths){
    const t=select(...key),r=frame(t,N/2),A=r.render(control),B=r.render(study);
    console.log(key,t.wood,A.summary,B.summary,diff(t,A,B));
  }
  process.exit();
}
const target=select(511969,0,36),rows=[];
const {id,wood}=target;
if(pairs){
  const poses={};
  for(const index of [0,47,48,95]){
    const {cam,render}=frame(target,index),name='crossing'+String(index).padStart(2,'0');
    poses[name]=cam;
    for(const [label,selector] of [['before',study],['after',control]]){
      const dir=join(folder,label);
      mkdirSync(dir,{recursive:true});
      const {raster}=render(selector);
      G.png(join(dir,name+'.png'),raster);
    }
  }
  writeFileSync(join(folder,'eyes.json'),JSON.stringify(poses,null,2)+'\n');
  process.exit();
}
function membership(a){return a===id||a===wood;}
function treeDelta(A,B){
  let count=0;
  for(let i=0;i<A.image.length;i++)if(membership(A.image[i])!==membership(B.image[i]))count++;
  return count;
}
function measure(){
  const frames=[];
  let prevA,prevB;
  for(let j=0;j<N;j++){
    const {cam,scale,render}=frame(target,j),A=render(control),B=render(study);
    const r={frame:j,eye:[cam.x,cam.y,cam.z].map(round),size:round(scale),
      control:A.summary,study:B.summary,delta:treeDelta(A,B),crownDiff:diff(target,A,B),
      motion:j?[treeDelta(prevA,A),treeDelta(prevB,B)]:[0,0]};
    for(const [record,selector] of [[r.control,control],[r.study,study]]){
      if(!record.leafPixels||!record.woodPixels)record.unoccluded=render(selector,true).summary;
    }
    rows.push(r);
    if(!j||j%16===0||prevB.summary.crown!==B.summary.crown||prevB.summary.wood!==B.summary.wood)
      console.log(j,r.size,[A.summary.total,B.summary.total],B.summary.crown,B.summary.wood,r.delta,r.motion);
    frames.push({A:A.raw,B:B.raw});
    prevA=A;prevB=B;
  }
  const changes=[];
  for(let i=1;i<N;i++)for(const k of ['crown','wood'])if(rows[i-1].study[k]!==rows[i].study[k])changes.push({frame:i,part:k});
  const counts={};
  for(const panel of ['control','study'])for(const key of ['total','leafPixels','woodPixels']){
    const zeros=rows.filter(r=>r[panel][key]===0);
    counts[panel+'_'+key]={emptyFrames:zeros.map(r=>r.frame),emptyInIsolation:zeros.filter(r=>!r[panel].unoccluded[key]).map(r=>r.frame)};
  }
  console.log(JSON.stringify({changes,counts}));
  const report={seed:8,projection:[1920,1080,fov],crop:[960-W/2,540-H/2,W,H],fps:FPS,
    target:{...target,wood},changes,counts,rows};
  writeFileSync(join(folder,'motion.json'),JSON.stringify(report,null,2)+'\n');
  return frames;
}
const frames=verify?[]:measure();
// Every panel is copied from the same two raster buffers. The enlargement
// is nearest-neighbour replication, with no extra coverage or smoothing.
const letters={
  A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
  E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110f',H:'1111111f111111',
  I:'0e04040404040e',J:'0702020202120c',K:'11121418141211',L:'1010101010101f',
  M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',
  Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
  U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
  Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e',
  2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',
  6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
  '.':'00000000000004','/':'01020204080810','-':'0000001f000000',' ':'00000000000000'
};
const width=780,height=540,row=width*3+1;
if(verify){
  const data=readFileSync(join(folder,'motion.png')),seen=new Set();
  let seq=0,j=0;
  for(let p=8;p<data.length;){
    const name=data.toString('ascii',p+4,p+8),end=p+data.readUInt32BE(p)+8;
    assert.equal(data.readUInt32BE(end),crc32(data.subarray(p+4,end)));
    if(name==='fcTL'||name==='fdAT')assert.equal(data.readUInt32BE(p+8),seq++);
    if(name==='fcTL'){
      assert.equal(data.readUInt16BE(p+28),1);
      assert.equal(data.readUInt16BE(p+30),FPS);
    }
    if(name==='IDAT'||name==='fdAT'){
      const raw=inflateSync(data.subarray(p+(name==='IDAT'?8:12),end)),samples=[];
      assert.equal(raw.length,height*row);
      const scene=j===N/2||j===N/2-1?frame(target,j):null;
      for(const [x,selector] of [[20,control],[400,study]]){
        const reference=scene?.render(selector).raw;
        for(let y=0;y<H;y++){
          const a=1+(52+y)*row+x*3,b=1+y*(1+3*W),line=raw.subarray(a,a+3*W);
          samples.push(line);
          if(reference)assert(line.equals(reference.subarray(b,b+3*W)),'Full frame differs at '+[j,x,y]);
        }
      }
      seen.add(crc32(Buffer.concat(samples)));j++;
    }
    p=end+4;
  }
  assert.equal(j,N);assert.equal(seen.size,N);
  console.log('PASS',N,'unique camera crops, sequence, checksums, 24 Hz and four full-resolution matches');
  process.exit();
}
function panel(index){
  const r=rows[index],{A,B}=frames[index],pixels=Buffer.alloc(row*height);
  const text=[238,244,247],mint=[124,222,193],amber=[255,191,104],muted=[178,197,209],bg=[19,30,43];
  const rect=(x,y,w,h,c)=>{
    assert(x>=0&&x+w<=width&&y>=0&&y+h<=height);
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixels.set(c,1+j*row+i*3);
  };
  rect(0,0,width,height,bg);
  function label(x,y,str,col){
    for(const char of str){
      const form=letters[char];assert(form,char);
      for(let j=0;j<7;j++)for(let i=0;i<5;i++)
        if(parseInt(form.slice(2*j,2*j+2),16)&(16>>i))rect(x+2*i,y+2*j,2,2,col);
      x+=12;
    }
  }
  const current=r.study.crown==='~'?amber:mint;
  label(20,18,'MONUMENT   1080P CROP   1X',text);
  label(400,18,'FRAME '+String(index).padStart(2,'0')+' / 95    '+r.size.toFixed(3)+' PX',current);
  function side(x,data,name,info,colour,changes){
    for(let y=0;y<H;y++){
      const a=1+y*(1+W*3);
      data.copy(pixels,1+(52+y)*row+x*3,a,a+3*W);
    }
    // The ticks are outside the 1:1 crop and point to the zoomed region.
    for(const u of [162,197])for(const v of [46,244])rect(x+u,v,1,6,colour);
    label(x,263,name+'   /   10X',colour);
    for(let y=0;y<16;y++)for(let u=0;u<36;u++){
      const a=1+(y+86)*(1+3*W)+3*(162+u);
      rect(x+u*10,293+10*y,10,10,data.subarray(a,a+3));
    }
    label(x,468,'TREE '+String(info.total).padStart(2,' ')+' PX   MOTION '+String(changes).padStart(2,' ')+' PX',text);
    label(x,496,'CROWN '+(info.crown==='~'?'FAR':'MID')+'    WOOD '+(info.wood==='~'?'FAR':'MID'),colour);
  }
  side(20,A,'CONTROL 0 PX',r.control,muted,r.motion[0]);
  side(400,B,'SWITCH 12 PX',r.study,current,r.motion[1]);
  rect(20,524,740,3,[43,63,76]);
  rect(20,524,Math.round((index+1)*740/N),3,current);
  rect(389,520,2,11,amber);
  return pixels;
}
// A 24 Hz lossless animated PNG. Each frame is independent so individual
// frames can also be inspected as ordinary PNGs in a static viewer.
const sig=Buffer.from('89504e470d0a1a0a','hex'),u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
function chunk(name,...data){
  const payload=Buffer.concat([Buffer.from(name),...data]);
  return Buffer.concat([u32(payload.length-4),payload,u32(crc32(payload))]);
}
const header=h=>chunk('IHDR',u32(width),u32(h),Buffer.from([8,2,0,0,0])),end=chunk('IEND');
const parts=[sig,header(height),chunk('acTL',u32(N),u32(0))];
let sequence=0;
for(let i=0;i<N;i++){
  const body=deflateSync(panel(i));
  parts.push(chunk('fcTL',u32(sequence++),u32(width),u32(height),u32(0),u32(0),Buffer.from([0,1,0,FPS,0,0])));
  parts.push(i?chunk('fdAT',u32(sequence++),body):chunk('IDAT',body));
}
const pair=Buffer.concat([panel(N/2-1),panel(N/2)]);
writeFileSync(join(folder,'crossing.png'),Buffer.concat([sig,header(2*height),chunk('IDAT',deflateSync(pair)),end]));
writeFileSync(join(folder,'motion.png'),Buffer.concat([...parts,end]));
