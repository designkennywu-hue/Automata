import * as T from 'three';
import { range, training } from './training.js';
import { circuit, grid } from './circuit.js';
import { canyon, center } from './canyon.js';
import { city, cityList, cityStart, cityRunway } from './city-block.js';

export const starts = { circuit:grid, training:[0,-109], canyon:[center(426),426], city:cityStart, range:[0,0] };
export const startFor = (zone,kind) => zone==='city' && kind==='valkyrie' ? cityRunway : starts[zone];

// White structures share finishes. The timing bridge gets an extra dark finish.
function builders(scene,boxes,name){
  const group=new T.Group();
  group.name=name; scene.add(group);
  const finishes=[0xf9fafb,0xd3d9df,0xaeb8c1,0xf1f3f6].map((color,i)=>
    new T.MeshLambertMaterial({color,side:T.DoubleSide,vertexColors:i===3}));
  if(name==='circuit') finishes.push(new T.MeshLambertMaterial({color:0x202428}));
  const instances=finishes.map(()=>[]);
  const mesh=(geometry,id=0,cast=true)=>{
    const m=new T.Mesh(geometry,finishes[id]);
    m.castShadow=cast; m.receiveShadow=true; group.add(m);
  };
  const detail=(x,z,w,h,d,y=0,id=0)=>{
    instances[id].push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y+h/2,z));
  };
  const block=(x,z,w,h,d,y=0,id=0)=>{
    detail(x,z,w,h,d,y,id);
    boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y,y1:y+h});
  };
  const slab=(x,z,w,d,id)=>detail(x,z,w,.012,d,.003,id);
  function finish(){
    instances.forEach((list,i)=>{
      if(!list.length) return;
      const m=new T.InstancedMesh(new T.BoxGeometry(),finishes[i],list.length);
      list.forEach((p,k)=>m.setMatrixAt(k,p));
      m.castShadow=m.receiveShadow=true;
      group.add(m);
    });
  }
  return {block,detail,slab,mesh,boxes,group,finish};
}

// The existing ground, ray and wheel samplers accept an indexed list.
// Include a margin for foot probes and for rays marching in six-metre steps.
function indexSolids(boxes) {
  const cells=new Map(), step=20, key=(x,z)=>x+128*z;
  const cell=v=>Math.floor(v/step);
  for(const b of boxes) {
    for(let x=cell(b.x0-5);x<=cell(b.x1+5);x++)
      for(let z=cell(b.z0-5);z<=cell(b.z1+5);z++){
        const k=key(x,z);
        if(!cells.has(k)) cells.set(k,[]);
        cells.get(k).push(b);
      }
  }
  const empty=[];
  boxes.list=(x,z)=>cells.get(key(cell(x),cell(z)))??empty;
}

export function buildObstacles(scene,boxes) {
  let track, blocks;
  for(const [name,build] of Object.entries({circuit,training,canyon,city,range})){
    const kit=builders(scene,boxes,name);
    const result=build(kit);
    if(name==='circuit') track=result;
    if(name==='city') blocks=result;
    kit.finish();
  }
  indexSolids(boxes);
  cityList(boxes,blocks);
  return track;
}
