// Locate the B15 fragments by first hit in the submitted static buffers.
// The camera and clipping planes are identical on both sides. This is a
// colour and depth diagnostic, without the game's materials or sky.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {targets} from './station-bank.mjs';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b16/station',json=p=>JSON.parse(readFileSync(p));
const paths=json(join(dir,'paths.json')),stage=process.argv[2];
const out=join(paths.after.base,'pixels');
mkdirSync(out,{recursive:true});
const hash=b=>createHash('sha256').update(b).digest('hex');
const save=(name,o)=>writeFileSync(join(out,name+'.json'),JSON.stringify(o,null,2)+'\n');
const views=['exchangePlatform','exchangeGround','exchangeLink','exchangeRoof'];
const crop=[416,340,592,432], [left,top,right,bottom]=crop;
if(!stage){
  for(const name of ['before','after'])
    execFileSync(process.execPath,[fileURLToPath(import.meta.url),name],{stdio:'inherit'});
  const a=json(join(out,'before.json')),b=json(join(out,'after.json'));
  for(const k of ['early','retained','late'])assert.equal(a[k],b[k],'Unrelated instance changed: '+k);
  for(const k of views){
    const A=a.eyes[k],B=b.eyes[k];
    assert.equal(A.rest,B.rest,'Outside gap '+k);
    if(k==='exchangePlatform'){
      for(const [group,i,,,n] of targets)assert.equal(A.panels[group+'#'+i].n,n);
      assert.equal(A.extra,0);
      assert(B.extra>500,'Insufficient visible applied detail');
      const old=readFileSync(join(out,'before-patch.rgb')),current=readFileSync(join(out,'after-patch.rgb'));
      let changed=0,bounds=[right,bottom,left,top];
      for(let y=top,j=0;y<bottom;y++)for(let x=left;x<right;x++,j+=3){
        if(old[j]===current[j]&&old[j+1]===current[j+1]&&old[j+2]===current[j+2])continue;
        changed++;
        const [a,b,c,d]=bounds;
        bounds=[Math.min(a,x),Math.min(b,y),Math.max(c,x),Math.max(d,y)];
      }
      const result={size:[1920,1080],crop,changed,bounds,old:A.hits,new:B.hits,added:B.extra,scope:'CPU flat-colour pass, closest face only'};
      console.log(result);save('delta',result);
    }else{
      assert.equal(A.hits+B.hits,0,'Changed geometry in '+k);
    }
  }
  console.log('Three other CPU images identical. Platform outside crop identical.');
  process.exit(0);
}
assert(['before','after'].includes(stage));
process.env.ROOT=paths[stage].root;
const old=json(join(paths.before.root,'src/chunk/exchange.json'));
process.argv.splice(2,Infinity,'wall',out,'size=1920x1080','range=2200','seed=8');
const {world:w,VERT,INDEX,MESH,render,instance,paint,png,depth,width:W,height:H}=await import(join(src,'chunk/audit/geometry.mjs'));
const slots=new Map(),first=w.exchange.first;
let end=first;
for(const [group,g] of Object.entries(old.groups)){
  for(const [name,i] of targets)if(name===group)slots.set(end+i,name+'#'+i);
  end+=g.boxes.length+g.meshes.length;
}
assert.equal(slots.size,targets.length);
const final=first+w.exchange.instances;
assert.equal(final-end,stage==='before'?0:json(join(dir,'fit.json')).quality.boxes);
const saved=w.data.slice(12*first,12*end);
for(const id of slots.keys()){
  // Ignore only material, RGB and seed. Keep position, orientation and scale.
  const slot=12*(id-first);
  saved.fill(0,slot+7,slot+12);
}
const result={first,end,retained:hash(saved),early:hash(w.data.subarray(0,12*first)),late:hash(w.data.subarray(12*final)),eyes:{}};
if(stage==='after'){
  result.tall=await highContacts();
  assert.deepEqual(result.tall.crossings,[]);
  console.log('Retained contacts',result.tall);
}
for(const key of views){
  render(old.views[key]);
  const {raw}=paint(),rest=Buffer.from(raw),platform=key==='exchangePlatform';
  let hits=0,extra=0;
  const panels={};
  for(let j=0;j<instance.length;j++){
    const id=instance[j],added=id>=end&&id<final;
    if(!slots.has(id)&&!added)continue;
    const x=j%W,y=Math.floor(j/W);
    assert(platform&&x>=left&&x<right&&y>=top&&y<bottom,'Outside platform gap at '+[x,y]);
    const name=added?'Added':slots.get(id);
    const r=panels[name]??={n:0,x,X:x,y,Y:y,near:Infinity,far:0};
    r.n++;r.x=Math.min(r.x,x);r.X=Math.max(r.X,x);r.Y=y;
    r.near=Math.min(r.near,1/depth[j]);r.far=Math.max(r.far,1/depth[j]);
    hits++;if(added)extra++;
  }
  if(platform){
    png(join(out,stage+'-exchangePlatform.png'),raw);
    const crop=Buffer.alloc((right-left)*(bottom-top)*3);
    for(let y=top;y<bottom;y++){
      const at=y*(1+W*3)+1;
      raw.copy(crop,3*(y-top)*(right-left),at+3*left,at+3*right);
      rest.fill(0,at+3*left,at+3*right);
    }
    writeFileSync(join(out,stage+'-patch.rgb'),crop);
  }
  result.eyes[key]={hits,extra,panels,rest:hash(rest)};
  console.log(stage,key,hits,'including',extra,'new details');
}
save(stage,result);
// Second check on actual post-build geometry. Check overpass and later
// dressing against the 111 additions even when the other base exceeds
// y=25 locally or was emitted after the exchange. No cutoff by distance.
async function highContacts(){
  const {Box3,Vector3,Triangle}=await import(join(src,'node_modules/three/build/three.module.js'));
  const D=w.data, boxes=[];
  const vector=(...xyz)=>new Vector3(...xyz);
  const at=(i,p)=>{
    const k=12*i,a=D[k+3],c=Math.cos(a),s=Math.sin(a),x=p.x*D[k+4],z=p.z*D[k+6];
    return vector(D[k]+c*x+s*z,D[k+1]+D[k+5]*p.y,D[k+2]+c*z-s*x);
  };
  const all=new Box3(),shapes=new Map();
  const V=i=>vector(...VERT.slice(i*6,i*6+3));
  for(let i=end;i<final;i++){
    const b=new Box3(at(i,vector(-.5,0,-.5)),at(i,vector(.5,1,.5))).expandByScalar(-.002);
    boxes.push(b);all.union(b);
  }
  const triangle=new Triangle(),crossings=[];
  let kept=0,exact=0;
  const point=vector();
  for(const d of w.draws){
    const mesh=MESH[d.mesh];
    if(!mesh?.count||d.mover||d.mesh.startsWith('drone'))continue;
    let points=shapes.get(d.mesh);
    if(!points){
      const b=new Box3();
      for(let k=mesh.first;k<mesh.first+mesh.count;k++)b.expandByPoint(point.fromArray(VERT,INDEX[k]*6));
      points=[b.min.x,b.max.x].flatMap(x=>[b.min.y,b.max.y].flatMap(y=>[b.min.z,b.max.z].map(z=>vector(x,y,z))));
      shapes.set(d.mesh,points);
    }
    for(let i=d.first;i<d.first+d.count;i++){
      if(i>=first&&i<final)continue;
      const b=new Box3().setFromPoints(points.map(p=>at(i,p)));
      if(!all.intersectsBox(b))continue;
      const items=boxes.filter(q=>b.intersectsBox(q));
      if(!items.length)continue;
      kept++;
      for(let k=mesh.first;k<mesh.first+mesh.count;k+=3){
        triangle.set(...[0,1,2].map(j=>at(i,V(INDEX[k+j]))));
        exact++;
        for(const r of items)if(r.intersectsTriangle(triangle))
          crossings.push([d.mesh,i,k,boxes.indexOf(r)]);
      }
    }
  }
  return {kept,exact,crossings};
}
