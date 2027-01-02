// From capital/ run node tools/blender/bake-test.mjs. Everything except the
// single source GLB is generated under a temporary directory and then removed.
// Geometry expectations below are analytic, independent of Three.js.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {crc32,deflateSync} from 'node:zlib';
import {bake} from './bake-glb.mjs';

const temp=mkdtempSync(join(tmpdir(),'bake-check-'));
const filename=join(temp,'fixture.glb'),output=join(temp,'output');
const useful=[],failures=[];
function test(name,check){
  try{check();useful.push(name);}
  catch(e){failures.push([name,e.message]);}
}
function approx(a,b,tol=1e-5){
  assert.equal(a.length,b.length);
  assert(a.every((q,i)=>Math.abs(q-b[i])<=tol),JSON.stringify({got:a,expected:b,tol}));
}
function padded(raw,pad=0){
  return Buffer.concat([raw,Buffer.alloc((-raw.length)&3,pad)]);
}
function pack({g,bin}){
  const text=padded(Buffer.from(JSON.stringify(g)),32),body=padded(bin);
  const head=Buffer.alloc(20),tail=Buffer.alloc(8);
  head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+body.length,8);
  head.writeUInt32LE(text.length,12);head.writeUInt32LE(0x4e4f534a,16);
  tail.writeUInt32LE(body.length);tail.writeUInt32LE(0x004e4942,4);
  return Buffer.concat([head,text,tail,body]);
}
function convert(f){
  writeFileSync(filename,Buffer.isBuffer(f)?f:pack(f));
  return bake(filename,output);
}

// Position and normal share one interleaved view with both view and accessor
// offsets. Vertices (0,0,0), (1,0,0), (0,1,1) have normal (0,-1,1) normalised.
function fixture(bits=16,smooth=true){
  const step=bits/8,bin=Buffer.alloc(108+4*step);
  const vec=[[0,0,0],[1,0,0],[0,1,1]];
  for(let i=0;i<3;i++){
    const values=[...vec[i],0,-Math.SQRT1_2,Math.SQRT1_2];
    values.forEach((v,k)=>bin.writeFloatLE(v,12+i*32+k*4));
    if(bits)bin.writeUIntLE(i,108+(i+1)*step,step);
  }
  const g={
    asset:{version:'2.0'},scene:0,scenes:[{nodes:[0,2]}],
    nodes:[
      {matrix:[1,0,0,0,0,1,0,0,0,0,1,0,10,1,-5,1],children:[1]},
      {mesh:0,translation:[0,2,4],scale:[-2,3,.5],rotation:[0,Math.SQRT1_2,0,Math.SQRT1_2]},
      {name:'COLLISION_parent',children:[3],translation:[100,0,0]},
      {mesh:0}
    ],
    meshes:[{primitives:[{attributes:{POSITION:0,...(smooth?{NORMAL:1}:{})},
                           ...(bits?{indices:2}:{}),material:0}]}],
    materials:[{name:'plaster',pbrMetallicRoughness:{baseColorFactor:[.1,.3,.75,1]}}],
    buffers:[{byteLength:bin.length}],
    bufferViews:[{buffer:0,byteOffset:8,byteLength:96,byteStride:32,target:34962}],
    accessors:[{type:'VEC3',componentType:5126,bufferView:0,byteOffset:4,count:3,min:[0,0,0],max:[1,1,1]},
      {type:'VEC3',componentType:5126,bufferView:0,byteOffset:16,count:3}]
  };
  if(bits){
    g.bufferViews.push({buffer:0,byteOffset:108,byteLength:4*step,target:34963});
    g.accessors.push({type:'SCALAR',componentType:({8:5121,16:5123,32:5125})[bits],
                      bufferView:1,byteOffset:step,count:3});
  }
  return {g,bin};
}
function matrixTest(bits,smooth){
  const data=convert(fixture(bits,smooth));
  assert.equal(data.groups.length,2);
  const shell=data.groups.find(g=>!g.proxy),proxy=data.groups.find(g=>g.proxy);
  assert.equal(shell.name,'plaster');approx(shell.tint,[.1,.3,.75]);
  assert.equal(proxy.name,'collision');assert.equal(proxy.indices.length,3);
  const rows=g=>g.indices.map(i=>g.vertices.slice(i*6,i*6+6));
  // Reversing winding under a negative determinant keeps the cross product
  // parallel to the transformed normal. Nonuniform scale tests inverse transpose.
  const l=Math.sqrt(37);
  const expected=[[10,3,-1],[10.5,6,-1],[10,3,1]];
  assert.equal(shell.indices.length,3);
  rows(shell).forEach((v,i)=>approx(v,[...expected[i],6/l,-1/l,0]));
  approx(rows(proxy)[0],[100,0,0,0,-Math.SQRT1_2,Math.SQRT1_2]);
}

// A tiny constant PNG makes a test of the packed channels unambiguous.
function chip(rgb){
  const block=(name,data)=>{
    const out=Buffer.alloc(data.length+12);
    out.writeUInt32BE(data.length);out.write(name,4);data.copy(out,8);
    out.writeUInt32BE(crc32(out.subarray(4,-4)),out.length-4);return out;
  };
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    block('IHDR',Buffer.from([0,0,0,1,0,0,0,1,8,2,0,0,0])),
    block('IDAT',deflateSync(Buffer.from([0,...rgb]))),block('IEND',Buffer.alloc(0))]);
}
function strips(channels=true){
  const f=fixture(),{g}=f;
  g.images=[];g.textures=[];
  const add=rgb=>{
    const png=chip(rgb);
    const bufferView=g.bufferViews.push({buffer:0,byteOffset:f.bin.length,byteLength:png.length})-1;
    f.bin=Buffer.concat([f.bin,padded(png)]);
    const source=g.images.push({bufferView,mimeType:'image/png'})-1;
    return {index:g.textures.push({source})-1};
  };
  const m=g.materials[0],p=m.pbrMetallicRoughness;
  p.baseColorTexture=add([55,145,217]);
  if(channels){
    m.normalTexture=add([105,174,243]);p.metallicRoughnessTexture=add([227,69,12]);
  }
  // Supply real UVs even though the engine currently projects by face.
  const uv=Buffer.alloc(24);uv.writeFloatLE(1,8);uv.writeFloatLE(1,20);
  const bufferView=g.bufferViews.push({buffer:0,byteOffset:f.bin.length,byteLength:24,target:34962})-1;
  g.meshes[0].primitives[0].attributes.TEXCOORD_0=g.accessors.push({type:'VEC2',bufferView,componentType:5126,count:3})-1;
  f.bin=Buffer.concat([f.bin,uv]);g.buffers[0].byteLength=f.bin.length;
  return f;
}
function samples(path){
  // Independent Apple image decoder. Read the centre of each 512px strip.
  const script=`
import Foundation
import CoreGraphics
import ImageIO
let source=CGImageSourceCreateWithURL(URL(fileURLWithPath:CommandLine.arguments.last!) as CFURL,nil)!
let image=CGImageSourceCreateImageAtIndex(source,0,nil)!
precondition(image.width==2048 && image.height==512)
var data=[UInt8](repeating:0,count:2048*512*4)
data.withUnsafeMutableBytes { mem in
  let target=CGContext(data:mem.baseAddress,width:2048,height:512,bitsPerComponent:8,
    bytesPerRow:8192,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
  target.draw(image,in:CGRect(x:0,y:0,width:2048,height:512))
}
for i in 0..<4 { let o=(256*2048+256+i*512)*4;print(data[o],data[o+1],data[o+2]) }
`;
  return execFileSync('swift',['-module-cache-path',join(tmpdir(),'biome-proof-modules'),'-e',script,path],
                      {encoding:'utf8'}).trim().split(/\s+/).map(Number);
}

try{
  for(const bits of [0,8,16,32])for(const smooth of [true,false]){
    test('nested transforms '+bits+' bit '+(smooth?'normals':'flat'),()=>matrixTest(bits,smooth));
  }
  for(const full of [true,false]){
    test(full?'packed RGB, tangent X, tangent Y, roughness':'flat normal and roughness defaults',()=>{
      const data=convert(strips(full));
      assert.equal(data.strips.length,1);
      const expected=full?[105,174,69]:[128,128,200];
      approx(samples(join(output,data.strips[0])),[55,145,217,...expected.flatMap(v=>[v,v,v])],5);
    });
  }
  test('original probe',()=>{
    const path=fileURLToPath(new URL('../../assets/city/probe_shop_01_lod0.glb',import.meta.url));
    const raw=readFileSync(path),end=20+raw.readUInt32LE(12);
    const scene=JSON.parse(raw.toString('utf8',20,end));
    assert.equal(scene.images.length,3);
    for(const im of scene.images){
      const start=end+8+(scene.bufferViews[im.bufferView].byteOffset??0);
      assert.equal(im.mimeType,'image/png');
      assert.equal(raw.toString('hex',start,start+8),'89504e470d0a1a0a');
      assert.equal(raw.readUInt32BE(start+16),1024);assert.equal(raw.readUInt32BE(start+20),1024);
    }
    const r=bake(path,output);
    assert.equal(r.axis,'Y');assert.equal(r.units,'metres');
    const total=flag=>r.groups.filter(g=>g.proxy===flag).reduce((t,g)=>t+g.indices.length/3,0);
    assert.equal(total(false),2508);assert.equal(total(true),336);
    assert.equal(r.groups.length,7);assert.equal(r.strips.length,1);
    assert.deepEqual(JSON.parse(readFileSync(join(output,'mesh.json'))),JSON.parse(JSON.stringify(r)));
    for(const g of r.groups){
      assert(g.indices.every(i=>i>=0&&i<g.vertices.length/6));
      for(let j=0;j<g.vertices.length;j+=6)approx([Math.hypot(...g.vertices.slice(j+3,j+6))],[1]);
      for(let j=0;j<g.indices.length;j+=3){
        const row=i=>g.vertices.slice(g.indices[i]*6,g.indices[i]*6+6);
        const p=row(j),delta=i=>row(i).slice(0,3).map((v,k)=>v-p[k]);
        const [x,y,z]=delta(j+1),[a,b,c]=delta(j+2);
        const cross=[y*c-z*b,z*a-x*c,x*b-y*a],len=Math.hypot(...cross);
        assert(len>0&&cross.reduce((sum,v,i)=>sum+v*p[3+i],0)/len>.999,'Inverted or degenerate face in '+g.name);
      }
    }
  });
  const invalid={
    'wrong version':g=>g.asset.version='1.0',
    'external buffer':g=>g.buffers[0].uri='other.bin',
    'missing buffer bytes':g=>g.buffers[0].byteLength++,
    'past view end':g=>g.bufferViews[0].byteLength=8,
    'large byte offset':g=>g.accessors[0].byteOffset=256,
    'short stride':g=>g.bufferViews[0].byteStride=4,
    'sparse attribute':g=>g.accessors[0].sparse={count:1},
    'incorrect encoding':g=>g.accessors[0].componentType=5121,
    'non-finite position':(g,b)=>b.writeFloatLE(NaN,12),
    'out of range index':(g,b)=>b.writeUInt16LE(999,110),
    'incomplete triangle':g=>g.accessors[2].count=2,
    'degenerate only':(g,b)=>b.writeUInt16LE(1,110),
    'no visible geometry':g=>g.scenes[0].nodes=[2],
    'unsupported line primitive':g=>g.meshes[0].primitives[0].mode=1,
    'missing material':g=>g.meshes[0].primitives[0].material=22,
    'animation':g=>g.animations=[{}],
    'skin':g=>g.skins=[{}],
    'required extension':g=>g.extensionsRequired=['EXAMPLE'],
    'Draco':g=>g.meshes[0].primitives[0].extensions={KHR_draco_mesh_compression:{}},
    'meshopt':g=>g.bufferViews[0].extensions={EXT_meshopt_compression:{}},
    'cycle':g=>g.nodes[1].children=[0],
    'duplicate scene root':g=>g.scenes[0].nodes.push(0),
    'singular transform':g=>g.nodes[1].scale[2]=0,
    'zero quaternion':g=>g.nodes[1].rotation=[0,0,0,0],
    'incomplete translation':g=>g.nodes[1].translation=[10],
    'simultaneous matrix and TRS':g=>g.nodes[0].scale=[1,1,1]
  };
  for(const [name,change] of Object.entries(invalid)){
    test('reject '+name,()=>{const f=fixture();change(f.g,f.bin);assert.throws(()=>convert(f));});
  }
  test('reject bad header',()=>{const f=pack(fixture());f[0]=0;assert.throws(()=>convert(f));});
  test('reject truncated chunk',()=>{
    const f=pack(fixture()).subarray(0,-4);f.writeUInt32LE(f.length,8);assert.throws(()=>convert(f));
  });
  test('reject external image',()=>{
    const f=strips();f.g.images[0]={uri:'external.png'};assert.throws(()=>convert(f));
  });
  console.log(JSON.stringify({passed:useful.length,failed:failures.length,failures},null,2));
  if(failures.length)process.exitCode=1;
}finally{rmSync(temp,{recursive:true,force:true});}
