// Copied into a temporary City source tree by trial.mjs. No production hooks.
import {VERT, INDEX, MESH} from '../meshes.js';
import {STRIPS} from '../textures.js';
import model from './field.json';
import strip from './field-strip.js';
const centre=[1350,10,6800];
export function installField(world,total){
  const {groups}=model, [x,y,z]=centre;
  if(groups.filter(g=>g.proxy).length!==1||groups.filter(g=>g.tile!=null).length!==1||
      !groups.some(g=>g.tile===0&&g.name==='plaster'))throw Error('Expected one proxy and one plaster tile');
  // Existing world-projected plaster layer. Only the isolated copy uses this tile.
  STRIPS[2]=strip;
  const data=new Float32Array(world.data.length+12*groups.length*total);
  data.set(world.data);
  const cols=total===1?1:20,rows=total/cols;
  // Column-major order keeps each half contiguous for the renderer.
  const positions=Array.from({length:total},(_,i)=>[x+8*(Math.floor(i/rows)-(cols-1)/2),y,z+16*(i%rows-(rows-1)/2)]);
  let first=world.data.length/12;
  const proxy=[],visible=[];
  for(const part of groups){
    const {mesh,vertices,indices}=part;
    if(!MESH[mesh]){
      const base=VERT.length/6;
      MESH[mesh]={first:INDEX.length,count:indices.length};
      for(const v of vertices)VERT.push(v);
      for(const i of indices)INDEX.push(base+i);
    }
    const size=total===1?1:100;
    for(let offset=0;offset<total;offset+=size){
      const draw={mesh,first:first+offset,count:size,x:positions[offset][0]+(size===1?0:36),y:y+3.8,z,r:size===1?8:89};
      if(!part.proxy){visible.push(draw);world.draws.push(draw)}
      else proxy.push(draw);
    }
    for(const p of positions)data.set([...p,0,1,1,1,part.finish|16,...part.tint,.25],12*first++);
  }
  world.data=data;world.copies=first;
  const camera=(x,y,z,dist,yaw,pitch,fov)=>({x,y,z,dist,yaw,pitch,fov,mood:'day'});
  const views={
    probeFace:camera(x,y+3.5,z+2,15,23,9,40),
    probeDoor:camera(x,y+1.32,z+9,0,0,0,58),
    probeField:camera(x,y+3,z,236,0,63,49),
    probeHalf:camera(x+80,y+3,z,135,0,85,34)
  };
  Object.assign(world.shotsExtra,views);
  world.field={visible,proxy,positions,views};
}
