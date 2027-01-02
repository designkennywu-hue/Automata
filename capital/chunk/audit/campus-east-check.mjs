// Physical and drawn checks for the isolated second half of 2c.
import assert from 'node:assert/strict';
import {area,edges,add,sub,dot,mul,middle,segment,pairs,mix,ext,apart,distance,intersect} from './campus-west-mesh.mjs';
import {truth} from './truth.mjs';

export function cameras(fixed,plan,paths){
  const {f}=plan;
  const aim=([x,z],h,[X,Z],H,fov=64)=>({x,y:10+h,z,dist:0,
    yaw:Math.atan2(x-X,z-Z)*180/Math.PI,
    pitch:Math.atan2(h-H,Math.hypot(x-X,z-Z))*180/Math.PI,fov,mood:'day'});
  return {...fixed,
    eastRoad:aim(f.at(f.d+7,-1.10),1.66,f.at(f.d-34,-1.10),4,58),
    eastNorth:aim(f.at(-8,-1.1),1.66,f.at(37,-1.10),4.5,62),
    eastCup:aim(f.at(27,-1.5),1.58,paths.shop29.at(-1),1.55,68),
    eastAir:aim([-287,6165],178,[-264,5979],4.1,49),
    eastLane:aim([-299,6097],72,[-349,5971],1.2,54),
    kiln36:aim(paths.kilnYard[0],1.58,paths.kilnYard.at(-1),1.92,65),
    kilnCourt:aim([-341.61,5988.69],1.55,[-338.58,6004.22],2.18,65),
    radio40:aim([-229.541,6031.6],1.58,[-229.51,5998.82],6.8,66),
    radioAvenue:aim([-232.38,6084],1.69,[-229.3,6056.54],12.4,65),
    market43:aim([-163.10,5955.95],1.6,paths.market43[1],3.95,65),
    house43:aim([-150.61,5989.02],1.59,[-128.72,5978.68],3.45,68)
  };
}

// The B10 data uses dedicated volumes for non-box shapes. Put all of them
// back in the comparison set before checking any new work.
export function inherit(model,base){
  for(const d of model.state.draws){
    const v=base.volumes[d.mesh];if(!v)continue;
    const [x,y,z,a,b,h,l]=model.state.data.slice(12*d.first,12*d.first+7);
    assert(a===0&&b===1&&h===1&&l===1);
    const p=v.p.map(([u,,w])=>[x+u,z+w]),top=Math.max(...v.p.map(r=>r[1]));
    model.retained.push({key:d.mesh,p,lim:ext(p),y:y-10,h:y-10+top});
  }
  assert.equal(model.state.draws.length,model.retained.length+Object.keys(base.ground.patches).length);
  const start=model.state.draws.length;
  return ()=>{
    const records={...base.volumes};
    for(const d of model.state.draws.slice(start)){
      if(d.mesh==='box')continue;
      const v=model.state.volumes[d.mesh];
      d.mesh=d.mesh.replace(/^western/,'eastern');
      assert(v&&!records[d.mesh]);
      records[d.mesh]=v;
    }
    model.state.volumes=records;
  };
}

export function compare(model,views,plan){
  const all=[...model.retained],overlaps=[],eyes=[],strip=[],stranded=[];
  for(const q of model.pieces){
    let contact=q.y<1e-6;
    for(const t of all){
      const dy=Math.min(q.h,t.h)-Math.max(q.y,t.y);
      if(dy<-.00001||apart(q.lim,t.lim))continue;
      const hit=intersect(q.p,t.p),a=Math.abs(area(hit));
      if(a<.00001)continue;
      if(dy>.00001)overlaps.push({piece:q.key,other:t.key,m2:a,dY:dy,at:hit[0]});
      if(Math.abs(q.y-t.h)<.00001)contact=true;
    }
    if(!contact)stranded.push(q.key);
    all.push(q);
  }
  const band=plan.lane(-3,3,0),lim=ext(band);
  for(const q of all)if(q.y<2.85&&!apart(q.lim,lim)){
    const clipped=intersect(q.p,band),a=Math.abs(area(clipped));
    if(a>.00001)strip.push({id:q.key,m2:a});
  }
  for(const [key,c] of Object.entries(views))for(const b of all){
    if(b.y+.005>c.y-10||b.h<c.y-10)continue;
    if(edges(b.p).every(e=>dot(sub([c.x,c.z],e.a),e.in)>-.22))eyes.push([key,b.key]);
  }
  return {kept:model.retained.length,placed:model.pieces.length,overlaps,eyes,strip,stranded};
}

export function ranges(snap,spec,atlas){
  const {world:w,MESH,W}=snap,views=spec.views;
  assert.deepEqual(w.shotsExtra,views);assert.equal(w.draws.length,spec.draws.length+atlas.drone.length);
  assert.deepEqual(w.draws.slice(-atlas.drone.length).map(d=>[d.mesh,d.first,d.count]),atlas.drone);
  assert.deepEqual(w.infrastructure.map(({x,y,z,radius,id})=>({x,y,z,radius,id})),atlas.infra);
  let tris=0;
  for(const d of w.draws){
    assert(d.first>=0&&d.count>0&&Number.isFinite(d.first+d.count)&&d.first+d.count<=w.copies&&MESH[d.mesh]?.count,d.mesh);
    if(!d.mesh.startsWith('drone'))tris+=MESH[d.mesh].count*d.count/3;
  }
  const move=snap.cameraCollision(W),corrections={},centres={},geo=truth(snap);
  for(const [name,c] of Object.entries(views)){
    const p=[c.x,c.y,c.z],a=c.yaw*Math.PI/180,b=c.pitch*Math.PI/180;
    corrections[name]=Math.hypot(...move(p,p).map((v,i)=>v-p[i]));
    const hit=geo.ray(p,[-Math.sin(a)*Math.cos(b),-Math.sin(b),-Math.cos(a)*Math.cos(b)],630);
    centres[name]=hit?{distance:hit.t,at:hit.p}:null;
  }
  const cam=views.poster,spawn=snap.dropSpot({W,land:()=>10,cam,eye:[cam.x,cam.y,cam.z]});
  for(let i=0;i<160;i++){
    const x=spawn.p[0]-Math.sin(spawn.yaw)*i*.5,z=spawn.p[2]-Math.cos(spawn.yaw)*i*.5;
    assert(Math.abs(W.floor(x,z,10.3)-10)<.001&&!W.solid(x,z,10.06,13.5),'No launch way '+i);
  }
  console.log('Camera shifts',Object.entries(corrections).filter(([,d])=>d>.0001));
  return {draws:spec.draws.length,tris,corrections,centres,spawn,droneRanges:atlas.drone.length,publicSites:atlas.infra.length};
}

export function passages(snap,paths,views){
  const {W}=snap,geo=truth(snap),samples={},faults=[];
  const weights={eastDrive:1.7,eastWalk:1.1,eastReserve:2.75,kilnCart:2,kilnYard:2,radio40:2.5,market43:2};
  for(const [key,p] of Object.entries(paths)){
    let count=0;
    for(const [a,b] of pairs(p)){
      const axis=segment(a,b),n=Math.ceil(axis.d*5);
      for(let k=0;k<n;k++)for(const d of weights[key]?[0,-weights[key],weights[key]]:[0]){
        const [x,z]=axis.at((k+.5)*axis.d/n,d);
        const f=W.floor(x,z,10,.06),hit=geo.ray([x,10.09,z],[0,-1,0],.15);
        const high=key.startsWith('cup')?2.15:2.85;
        if(Math.abs(f-10)>.002||!hit||Math.abs(hit.p[1]-10)>.002||W.solid(x,z,10.06,10+high)||geo.ray([x,10.06,z],[0,1,0],high-.06))
          faults.push({key,x,z,d,f,hit:hit?.p[1]});
        count++;
      }
    }
    samples[key]=count;
  }
  // At body height and at low bot height, look from the street through
  // the opening to nine targets spanning four metres in the kiln yard.
  const {x,z}=views.kiln36,target=paths.kilnYard.at(-1),yard=[];
  for(const height of [.75,1.58]){
    for(let k=-4;k<=4;k++){
      const p=[target[0]+k*.5,target[1]],v=sub(p,[x,z]),d=Math.hypot(...v);
      const hit=geo.ray([x,10+height,z],[v[0]/d,0,v[1]/d],d+15);
      yard.push({height,k,d,wall:hit?.t,clear:!hit||hit.t>d});
    }
  }
  const bridge=[];
  for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
    const h=geo.ray([-229.52+i,10.1,6010.68+j],[0,1,0],10);
    bridge.push(h?.p[1]-10);
  }
  console.log('Headroom/floor faults',faults.length,faults.slice(0,4),'Yard',yard.filter(r=>r.clear).length,
    'Bridge underside',Math.min(...bridge),Math.max(...bridge));
  return {samples,faults,yard,bridge};
}

export async function testRoutes(snap,paths){
  const {roundTrip}=await import('./civic-routes.mjs'),identity=(x,z)=>[x,z],frame={local:identity,at:identity,y:10};
  const trips={};
  for(const [name,p] of Object.entries(paths)){
    try{
      const t=roundTrip(snap,frame,p,snap.W.floor(...p[0],10.4));
      trips[name]={...t,metres:pairs(p).reduce((n,[a,b])=>n+distance(a,b),0)};
    }catch(e){trips[name]={failure:e.message};console.error('Failed',name,e.message);}
  }
  return trips;
}
