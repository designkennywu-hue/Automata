// node chunk/audit/room-culling.mjs [town city suburb future towers]
// node chunk/audit/room-culling.mjs --arcade   (City seed 8 only)
// Compare static tenant mesh submissions at identical cameras. These are
// CPU-side draw and triangle counts, not GPU timings or frame-rate estimates.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {drawRanges,markRanges,cameraTest,visibleRoomSpan} from '../../src/draw-ranges.js';
import {canopyMesh} from '../../src/chunk/trees.js';

function camera({x,y,z,dist=0,yaw,pitch,fov},aspect=16/9){
  const a=yaw*Math.PI/180,p=pitch*Math.PI/180;
  const sa=Math.sin(a),ca=Math.cos(a),sp=Math.sin(p),cp=Math.cos(p);
  const f=[-sa*cp,-sp,-ca*cp],r=[ca,0,-sa],u=[-sa*sp,cp,-ca*sp];
  const ty=Math.tan(fov*Math.PI/360),tx=ty*aspect;
  const eye=f.map((n,i)=>[x,y,z][i]-n*dist),vp=[];
  for(let j=0;j<3;j++)vp.push(r[j]/tx,u[j]/ty,0,f[j]);
  for(let j=0;j<4;j++)vp.push(-eye[0]*vp[j]-eye[1]*vp[4+j]-eye[2]*vp[8+j]);
  const visible=cameraTest(vp,Math.hypot(1,1/tx),Math.hypot(1,1/ty));
  return {eye,visible,reach:Math.max(.6,.36/ty)};
}
function replay(ranges,singles,meshes,views,world){
  const simple={leaf:420,cyl:300,car:320,...world.simple};
  let before=0,after=0,calls=0,kept=0;
  for(const {eye,visible,reach} of views){
    markRanges(ranges,...eye,reach);
    let current,stop=-1,start=-1,end=-1;
    const finish=()=>{
      if(end>start){kept++;after+=(end-start)*current.count/3;}
    };
    for(const d of ranges){
      if(!d.count||d.r&&!visible(d))continue;
      const low=meshes[d.mesh+'~'];
      const far=d.near&&d.near<=(d.mesh==='cyl'?2000:4200)&&
        (d.nearest2??d.eye2)>((d.nearest2===undefined?d.r:0)+(d.profileDistance??simple[d.mesh]??1e9)*reach)**2;
      const close=d.nearest2===undefined||d.nearest2<=(d.mesh==='car'?2916:1296);
      const detail=close?canopyMesh(d,...eye):d.mesh;
      const m=low&&d.r&&far?low:(meshes[detail]||meshes[d.mesh]);
      if(m!==current||stop!==d.first){
        finish();start=end=-1;calls++;current=m;
      }
      before+=m.count*d.count/3;
      stop=d.first+d.count;
      let a=d.first,b=stop;
      if(d.room){
        const hit=visibleRoomSpan(d.room,visible);
        a=hit?d.room.first:stop;b=hit?d.room.end:stop;
        assert(a>=d.first&&b<=stop&&a<=b);
        // The more expensive reference submits every prop separately.
        // Check both trimmed ends including an entirely invisible batch.
        for(let i=d.first;i<stop;i++)if(i<a||i>=b)
          assert(!visible(singles.get(i)),d.mesh+' clipped visible instance '+i);
      }
      if(a<b){if(start<0)start=a;end=b;}
    }
    finish();
  }
  assert(kept<=calls&&after<=before);
  return {views:views.length,before,after,calls,kept};
}
function arcade(w,measure){
  const f=w.interiors.find(site=>site.type==='mall');
  assert(f?.tenants.length&&w.shotsExtra.passage,'Missing City arcade or shared passage');
  const anchors=[camera(w.shotsExtra.passage)],all=[];
  for(const t of f.tenants){
    const y=f.y+f.flights[0].rise*t.level+1.56;
    for(const depth of [-1.33,1.4]){
      const [x,z]=f.at(t.x+t.side*depth,t.z);
      const view=camera({x,y,z,yaw:f.a*180/Math.PI-90*t.side,pitch:6,fov:74});
      if(t.anchor)anchors.push(view);
      all.push(view);
    }
  }
  assert.equal(anchors.length,5);
  for(const [key,views] of [['anchors',anchors],['shops',all]]){
    const result=measure(views);
    assert(result.after>0&&result.after<result.before);
    console.log('city',key,JSON.stringify(result));
  }
  // Verify stock traversal in the final packed buffer. City floats are
  // quantized to roughly half a millimetre at this distance from origin.
  const bindings=w.draws.find(d=>d.tenant&&d.mesh==='inBindings'&&
    d.near===62&&Math.hypot(d.x-f.x,d.z-f.z)<.01);
  assert(bindings?.count>0,'Missing books');
  let side=-1,along=-Infinity;
  for(let i=bindings.first;i<bindings.first+bindings.count;i++){
    const [u,v]=f.local(w.data[i*12],w.data[i*12+2]),next=u<0?-1:1;
    assert(next>side||next===side&&next*v>=along-.001,'Stock out of bay order');
    side=next;along=side*v;
  }
}
const mallOnly=process.argv.includes('--arcade');
const names=mallOnly?['city']:process.argv.slice(2);
if(!names.length)names.push('town','city','suburb','future','towers');
for(const name of names){
  const {world:w,VERT,INDEX,MESH}=await load(name);
  const draws=w.draws.filter(d=>d.tenant);
  const ranges=drawRanges({data:w.data,draws},MESH,VERT,INDEX,true);
  const singles=[],snapshots=[];
  for(const d of ranges)if(d.room){
    snapshots.push([d,d.first,d.count,d.near,d.r]);
    let at=d.first;
    for(const p of d.room.parts){
      assert.equal(p.first,at);assert(p.end>p.first);
      at=p.end;
    }
    assert.equal(at,d.first+d.count);
    for(let j=d.first;j<at;j++)singles.push({first:j,count:1,r:1,mesh:d.mesh});
  }
  const refs=drawRanges({data:w.data,draws:singles},MESH,VERT,INDEX,true);
  const lookup=new Map(refs.map(d=>[d.first,d]));
  if(mallOnly){
    arcade(w,views=>replay(ranges,lookup,MESH,views,w));
    continue;
  }
  if(name==='wall'||name==='future')for(const [type,prefix] of name==='wall'?[['rescue','rsc']]:[['clinic','meranti'],['kopitiam','kopi'],['teahaus','bay']]){
    const site=w.interiors.find(f=>f.type===type);
    if(!site)continue;
    const views=Object.entries(w.shotsExtra).filter(([k])=>k.startsWith(prefix)).map(([,p])=>camera(p));
    assert.equal(views.length,site.keys.length+site.looks.length);
    for(const route of [site.route,site.alternate,site.freightRoute]){
      for(let j=1;j<route.length;j++){
        const [a,b]=route[j-1],u=route[j][0]-a,v=route[j][1]-b;
        for(let i=0;i<4;i++){
          const [x,z]=site.at(a+u*i/4,b+v*i/4);
          views.push(camera({x,y:site.y+(i%2?.58:1.65),z,pitch:0,fov:75,
            yaw:(site.a+Math.atan2(-u,-v))*180/Math.PI}));
        }
      }
    }
    console.log(name,type,JSON.stringify(replay(ranges,lookup,MESH,views,w)));
  }
  const homes=w.interiors.filter(f=>f.type==='home');
  const keys=new Set(homes.flatMap(f=>[...f.keys,'desk','galley','bedroom','bath']));
  const seats=[...keys].filter(k=>w.shotsExtra[k]?.fov).map(k=>camera(w.shotsExtra[k]));
  const turns=[];
  for(const site of (homes.length?homes:w.interiors.slice(0,1))){
    // Rapid jumps between outside, threshold, operator and back room.
    // Alternate narrow and wide fields of view and both aspect ratios.
    for(let i=0;i<40;i++){
      const [x,z]=site.at(Math.sin(i*4.37)*2.7,[7.75,2.3,-2.57,3.61][i%4]);
      turns.push(camera({x,y:site.y+1.65,z,dist:0,yaw:i*137+site.a*180/Math.PI,
        pitch:Math.cos(i*2.81)*44,fov:i%3===0?97:55},i%5===0?4/3:16/9));
    }
  }
  if(seats.length)console.log(name,'home',JSON.stringify(replay(ranges,lookup,MESH,seats,w)));
  console.log(name,'rapid',JSON.stringify(replay(ranges,lookup,MESH,turns,w)));
  // The shadow pass and LOD selection retain the entire parent span.
  for(const [d,first,count,near,r] of snapshots)
    assert.deepEqual([d.first,d.count,d.near,d.r],[first,count,near,r]);
  assert(!drawRanges({data:w.data,draws},MESH,VERT,INDEX).some(d=>d.room),
    'Unexpected standalone room split');
}
