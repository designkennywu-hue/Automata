// Offline GLB 2.0 converter. One Y-up scene, embedded images and static
// indexed/unindexed triangles. Three's matrix helpers are bake-time only.
// Usage: node tools/blender/bake-glb.mjs input.glb output-dir
import {Matrix4,Matrix3,Vector3,Quaternion} from 'three';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url));
const finishes={stone:1,plaster:9,brick:73,concrete:65,metal:8201,glass:2,wood:8192,tile:5};
const sizes={5121:1,5123:2,5125:4,5126:4};
const reader={5121:'readUInt8',5123:'readUInt16LE',5125:'readUInt32LE',5126:'readFloatLE'};
function parse(b){
  assert(b.length>=28&&b.toString('ascii',0,4)==='glTF'&&b.readUInt32LE(4)===2&&b.readUInt32LE(8)===b.length,'Invalid GLB header');
  let gltf,bin;
  for(let p=12;p<b.length;){
    const len=b.readUInt32LE(p),type=b.readUInt32LE(p+4);p+=8;
    assert(len%4===0&&p+len<=b.length,'Truncated GLB chunk');
    if(type===0x4e4f534a){assert(!gltf&&p===20);gltf=JSON.parse(b.toString('utf8',p,p+len))}
    if(type===0x004e4942){assert(gltf&&!bin);bin=b.subarray(p,p+len)}
    p+=len;
  }
  assert(gltf?.asset.version==='2.0'&&bin&&gltf.buffers.length===1&&!gltf.buffers[0].uri&&bin.length>=gltf.buffers[0].byteLength,'Only one embedded buffer supported');
  assert(!gltf.animations?.length&&!gltf.skins?.length&&!gltf.extensionsRequired?.length,'Unsupported animation, skin or mandatory extension');
  return {g:gltf,bin};
}
function decode(g,bin){
  const parts=new Map(),tiles=[];
  assert(!g.bufferViews.some(v=>v.extensions?.EXT_meshopt_compression||v.extensions?.KHR_meshopt_compression),'Unsupported compressed buffer');
  function view(id){
    const v=g.bufferViews[id],o=v.byteOffset??0;
    assert(v.buffer===0&&Number.isSafeInteger(o)&&o>=0&&Number.isSafeInteger(v.byteLength)&&v.byteLength>0&&o+v.byteLength<=g.buffers[0].byteLength,'Invalid buffer range');
    return bin.subarray(o,o+v.byteLength);
  }
  function accessor(id,n){
    const a=g.accessors[id],bytes=sizes[a.componentType],offset=a.byteOffset??0;
    assert(!a.sparse&&!a.normalized&&Number.isSafeInteger(a.count)&&a.count>0,'Unsupported sparse, empty or normalized accessor');
    assert(n===3?a.type==='VEC3'&&a.componentType===5126:a.type==='SCALAR'&&[5121,5123,5125].includes(a.componentType),'Invalid attribute encoding');
    const data=view(a.bufferView),stride=g.bufferViews[a.bufferView].byteStride??bytes*n;
    assert(Number.isSafeInteger(stride)&&stride>=bytes*n&&Number.isSafeInteger(offset)&&offset>=0&&offset+stride*(a.count-1)+bytes*n<=data.length,'Invalid accessor range');
    return {count:a.count,get(i,k=0){assert(i>=0&&i<a.count,'Index out of range');return data[reader[a.componentType]](offset+i*stride+k*bytes)}};
  }
  const image=t=>{
    if(t==null)return null;
    const im=g.images[g.textures[t.index].source];
    assert(im.bufferView!=null&&['image/png','image/jpeg'].includes(im.mimeType),'Expected a packed PNG or JPEG');
    return view(im.bufferView);
  };
  const visited=new Set();
  function node(id,parent,proxy=false){
    assert(Number.isInteger(id)&&id>=0&&g.nodes[id]&&!visited.has(id),'Invalid, repeated or cyclic node');visited.add(id);
    const n=g.nodes[id],local=new Matrix4();
    for(const [key,count] of [['matrix',16],['translation',3],['scale',3],['rotation',4]]){
      if(key in n)assert(Array.isArray(n[key])&&n[key].length===count&&n[key].every(Number.isFinite),'Invalid node '+key);
    }
    assert(!n.matrix||!(n.scale||n.translation||n.rotation),'Matrix cannot be combined with TRS');
    if(n.rotation)assert(Math.abs(Math.hypot(...n.rotation)-1)<1e-4,'Invalid quaternion length');
    if(n.matrix)assert([3,7,11].every(i=>n.matrix[i]===0)&&n.matrix[15]===1,'Expected affine matrix');
    if(n.matrix)local.fromArray(n.matrix);
    else local.compose(new Vector3(...(n.translation??[0,0,0])),new Quaternion(...(n.rotation??[0,0,0,1])).normalize(),new Vector3(...(n.scale??[1,1,1])));
    const pose=new Matrix4().multiplyMatrices(parent,local),det=pose.determinant();
    assert(Number.isFinite(det)&&Math.abs(det)>1e-10,'Invalid node transform');
    const normals=new Matrix3().getNormalMatrix(pose);
    const mesh=g.meshes?.[n.mesh];
    if(n.mesh!=null)assert(mesh,'Missing mesh');
    proxy=proxy||/^COLLISION/i.test(n.name||'')||/^COLLISION/i.test(mesh?.name||'');
    for(const p of mesh?.primitives??[]){
      assert((p.mode??4)===4&&!p.targets&&!p.extensions?.KHR_draco_mesh_compression,'Expected static triangles');
      if('material' in p)assert(Number.isInteger(p.material)&&p.material>=0&&g.materials?.[p.material],'Missing material');
      const mat=g.materials?.[p.material]??{},m=mat.pbrMetallicRoughness??{};
      const name=proxy?'collision':(mat.name??'plain').toLowerCase();
      const type=Object.keys(finishes).find(k=>name.includes(k));
      const key=proxy?'proxy':'primitive-'+(p.material??'default');
      if(!parts.has(key)){
        const part={name,mesh:'probe'+parts.size,proxy,finish:finishes[type]??0,tint:(m.baseColorFactor??[1,1,1,1]).slice(0,3),roughness:m.roughnessFactor??1,vertices:[],indices:[]};
        if(!proxy&&m.baseColorTexture){
          part.tile=tiles.length;
          tiles.push([image(m.baseColorTexture),image(mat.normalTexture),image(m.metallicRoughnessTexture)]);
        }
        parts.set(key,part);
      }
      const group=parts.get(key),pos=accessor(p.attributes.POSITION,3),idx=p.indices==null?null:accessor(p.indices,1);
      const normal=p.attributes.NORMAL==null?null:accessor(p.attributes.NORMAL,3),count=idx?.count??pos.count;
      const point=(a,k)=>new Vector3(a.get(k),a.get(k,1),a.get(k,2));
      assert(count%3===0&&(!normal||normal.count===pos.count),'Incomplete triangles');
      const shared=new Map();
      for(let i=0;i<count;i+=3){
        const ids=(det<0?[0,2,1]:[0,1,2]).map(j=>idx?idx.get(i+j):i+j);
        const vs=ids.map(k=>point(pos,k).applyMatrix4(pose));
        const face=vs[1].clone().sub(vs[0]).cross(vs[2].clone().sub(vs[0]));
        if(face.lengthSq()<1e-18)continue;
        face.normalize();
        for(let j=0;j<3;j++){
          const k=ids[j];
          if(!normal||!shared.has(k)){
            const nv=normal?point(normal,k).applyNormalMatrix(normals):face;
            const row=[...vs[j].toArray(),...nv.toArray()];
            assert(row.every(Number.isFinite)&&nv.lengthSq()>.99,'Invalid vertex or normal');
            shared.set(k,group.vertices.length/6);
            group.vertices.push(...row.map(v=>+v.toFixed(6)));
          }
          group.indices.push(shared.get(k));
        }
      }
    }
    for(const child of n.children??[])node(child,pose,proxy);
  }
  for(const id of g.scenes[g.scene??0].nodes)node(id,new Matrix4());
  const groups=[...parts.values()];
  assert(groups.some(p=>!p.proxy)&&groups.every(p=>p.indices.length>0),'Missing visible triangles');
  return {groups,tiles};
}
export function bake(path,out){
  const raw=readFileSync(path),{g,bin}=parse(raw),{groups,tiles}=decode(g,bin);
  mkdirSync(out,{recursive:true});
  const strips=tiles.map((images,i)=>{
    const temp=mkdtempSync(join(tmpdir(),'shop-texture-'));
    try{
      const paths=images.map((img,k)=>{if(!img)return '-';const f=join(temp,String(k));writeFileSync(f,img);return f});
      const file='surface-'+i+'.jpg';
      execFileSync('swift',['-module-cache-path',join(tmpdir(),'biome-proof-modules'),join(here,'strip.swift'),...paths,join(out,file)]);
      return file;
    }finally{rmSync(temp,{recursive:true,force:true})}
  });
  const manifest={schema:1,units:'metres',axis:'Y',sourceBytes:raw.length,strips,groups};
  writeFileSync(join(out,'mesh.json'),JSON.stringify(manifest));
  return manifest;
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const [input,out]=process.argv.slice(2);
  if(!input||!out)throw Error('Expected input.glb and output directory');
  const {groups,strips}=bake(input,out);
  console.log(groups.map(p=>[p.name,p.finish,p.vertices.length/6,p.indices.length/3]),strips);
}
