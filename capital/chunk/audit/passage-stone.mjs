// T-052. Apply in a private clone before serialising passage-city.json.
// node chunk/audit/passage-stone.mjs --test   (no page or browser needed)
import assert from 'node:assert/strict';
import {closeSync,copyFileSync,existsSync,mkdirSync,openSync,readFileSync,readSync,realpathSync,writeFileSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const base='/tmp/astra-b19/passages/capital';
const finish='src/chunk/finish-look.js';
const anchor='if(gap9){discard;}';
const stone=-52.25, soil=-52.75; // exact f32 sentinels only for f=8197
const wanted={
  1674:{'front track':3,'service passage':3,'rear track':3,'post footing':2,'rear support':2,'listening terrace':1},
  1677:{'nursery walk':3,'garden path':1,border:1,'potting deck':1,pad:12,'table base':3,table:3,'flat rim':9}
};

// B16 surface 5, specialised for the existing City 512 px layer. Derivatives
// come from the original unbranched fragment. A single world grid crosses
// stripe, slabs and splits. Tile selection does not depend on the copy seed.
const coat=/* wgsl */`
    if(f==8197u && seed==${stone}){
      let axisC=0.03498706799973025;
      let originC=vec3f(-522.738,10.,5918.913);
      let posC=rot(o.w-originC,-axisC);
      let dxC=rot(p1,-axisC); let dyC=rot(p2,-axisC);
      let roofC=abs(gn.y)>.62;
      let pC=select(vec2f(posC.x+posC.z,-posC.y),posC.xz,roofC);
      let xC=select(vec2f(dxC.x+dxC.z,-dxC.y),dxC.xz,roofC);
      let yC=select(vec2f(dyC.x+dyC.z,-dyC.y),dyC.xz,roofC);
      let blockC=bitcast<vec2u>(vec2i(floor(pC)));
      var pickC=(blockC.x*0x9e3779b1u)^(blockC.y*0x85ebca77u)^0x243f6a88u;
      pickC=(pickC^(pickC>>16u))*0x7feb352du;
      pickC=(pickC^(pickC>>15u))*0x846ca68bu;
      pickC=pickC^(pickC>>16u);
      let sourceC=(pickC>>2u)%9u;
      let centreC=vec2f(f32(sourceC%3u),f32(sourceC/3u))+.5;
      let turnC=pickC&3u;
      let armC=select(vec2f(1.,0.),vec2f(0.,1.),(turnC&1u)!=0u)*select(1.,-1.,turnC>=2u);
      let rotateC=mat2x2f(armC,vec2f(-armC.y,armC.x));
      let texC=(centreC+rotateC*(fract(pC)-.5))/3.;
      let uxC=rotateC*(xC/3.); let uyC=rotateC*(yC/3.);
      let smpC=textureSampleGrad(ta,tq,texC,5,uxC,uyC);
      let avgC=max(textureSampleLevel(ta,tq,vec2f(.5),5,9.).rgb,vec3f(.014));
      let norC=textureSampleGrad(tb,tq,texC,5,uxC,uyC).xy*2.-1.;
      let fieldC=hash2(floor(pC));
      let spanC=max(length(xC),length(yC));
      let panelC=1.+(fieldC-.5)*.115*(1.-smoothstep(.02,.12,spanC));
      let hsC=I.b.xyz*.5;
      let edC=max(vec3f(0.),hsC-abs(o.l-vec3f(0.,hsC.y,0.)));
      let trimC=select(select(min(edC.x,edC.y),min(edC.z,edC.y),abs(o.ln.x)>.6),min(edC.x,edC.z),roofC);
      let wearC=(1.-smoothstep(0.,.006+spanC,trimC))*(1.-smoothstep(.008,.036,spanC));
      let baseC=select(1.-smoothstep(.03,.74,posC.y),0.,roofC);
      let runC=textureSampleLevel(nt,ns,vec3f(pC.x/7.41+posC.y*.002,posC.y/38.33,posC.z/43.+posC.x/29.),0.).x;
      let dampC=baseC*(.12+.45*runC)+.085*smoothstep(.61,.82,runC);
      let hueC=mix(I.c.rgb,vec3f(.172,.163,.152),.28);
      col=hueC*clamp(smpC.rgb/avgC,vec3f(.16),vec3f(2.2))*panelC*(.89+.21*mid+.15*(big-.5))*(1.-dampC);
      col=mix(col,vec3f(.67,.627,.54),wearC*(.06+.19*fine));
      rough=clamp(smpC.a+.035*(fine-.5)-.09*dampC,.08,.965);
      let wetC=g.ship.w*select(.17,1.,roofC&&gn.y>.0);
      col*=1.-.26*wetC;
      rough=mix(rough,.105,wetC*(.67+.32*smoothstep(.33,.64,mid)));
      let aC=cross(p2,gn); let bC=cross(gn,p1); let handedC=sign(dot(p1,aC));
      let uC=(aC*uxC.x+bC*uyC.x)*handedC;
      let vC=(aC*uxC.y+bC*uyC.y)*handedC;
      let ampC=inverseSqrt(max(1e-19,max(dot(uC,uC),dot(vC,vC))));
      n=normalize(gn+(uC*norC.x-vC*norC.y)*ampC*(.96-.57*wetC));
      metal=0.; em=vec3f(0.);
    }else if(f==8197u && seed==${soil}){
      let grainJ=(fine-.5)*.14+(mid-.5)*.08;
      col=I.c.rgb*(1.+grainJ)*(.63+.73*fine);
      n=gn; rough=.95; metal=0.; em=vec3f(0.);
    }
`;

export function restoreStone(site,edits,changes){
  assert(isAbsolute(site));
  const file=realpathSync(join(site,finish));
  assert(file.startsWith(realpathSync('/tmp')+'/') && file!==realpathSync(join(base,finish)), 'use a fresh private clone');
  const src=readFileSync(file,'utf8');
  assert.equal(src.split(anchor).length,2);
  assert(!src.includes(coat),'already restored');
  const header=Buffer.alloc(256), fd=openSync(join(site,'src/textures.js'),'r');
  try {readSync(fd,header);} finally {closeSync(fd);}
  assert.equal(header.toString().split('Order: ')[1].split(', ')[5],'large_floor_tiles_02');
  assert.match(header.toString(),/SIZE = 512,/);
  assert.match(readFileSync(join(site,'chunk/rooms.mjs'),'utf8'),/if\(\(f&8192u\)==0u&&\(f&3072u\)!=2048u/);
  const a=edits.append, counts={1674:{},1677:{}}, touched=[];
  assert.equal(a.length,changes.names.length*12);
  let stripes=0, rims=0;
  for(const [i,{id,tag}] of changes.names.entries()){
    const j=i*12;
    if(a[j+7]!==8197)continue;
    assert(![stone,soil].includes(Math.fround(a[j+11])),'marker in source');
    if(!Object.hasOwn(wanted[id]??{},tag))continue;
    assert(a.slice(j,j+12).every(Number.isFinite));
    const rim=tag==='flat rim';
    if(rim)rims++;
    if(a[j+8]===.89){
      assert.deepEqual(a.slice(j+8,j+11),[.89,.518,.106]);
      assert(Math.abs(a[j+4]-(tag==='border'?.12:.11))<1e-6);
      stripes++;
    }
    counts[id][tag]=(counts[id][tag]??0)+1;
    touched.push([j+11,rim?soil:stone]);
  }
  assert.deepEqual(counts,wanted);
  assert.equal(stripes,5);
  writeFileSync(file,src.replace(anchor,()=>anchor+coat));
  for(const [i,x] of touched)a[i]=x;
  return {changed:touched.length,stone:touched.length-rims,soil:rims,yellowStrips:stripes,unchanged:changes.names.length-touched.length,counts,atlas:{layer:5,metres:3,size:512,averageMip:9},markers:{stone,soil}};
}

async function test(){
  for(const b of [18,19])for(const state of ['ready','reviewing'])
    assert(!existsSync(new URL(`../../../Plan/collab/B${b}.${state}`,import.meta.url)),'hold during review');
  const dir='/tmp/astra-b19/stone/capital';
  for(const sub of ['src/chunk','chunk'])mkdirSync(join(dir,sub),{recursive:true});
  for(const file of ['package.json','src/textures.js','chunk/rooms.mjs',...['rain-look','finish-look','city-cars','city-surface','groundcover-look','planting-weight','job-film'].map(s=>'src/chunk/'+s+'.js')]){
    copyFileSync(join(base,file),join(dir,file));
  }
  const edits=JSON.parse(readFileSync(join(base,'src/chunk/passage-city.json')));
  const changes=JSON.parse(readFileSync('/tmp/astra-b18/passages/changes.json'));
  // Extend with one unrelated ochre material to exercise the bike-door path.
  edits.append.push(1,2,3,0,.11,1,1,8197,.89,.518,.106,.521);
  changes.names.push({tag:'bike test',id:1677});
  const old=structuredClone(edits), bad=structuredClone(changes);
  bad.names.find(x=>x.tag==='front track').tag='missing';
  assert.throws(()=>restoreStone(dir,edits,bad));
  assert.deepEqual(edits,old);
  const result=restoreStone(dir,edits,changes);
  assert.throws(()=>restoreStone(dir,edits,changes));
  let n=0;
  edits.append.forEach((x,i)=>{
    if(x===old.append[i])return;
    assert.equal(i%12,11);
    assert(i<480*12&&[stone,soil].includes(x));
    old.append[i]=x; n++;
  });
  assert.equal(n,47); assert.deepEqual(edits,old);
  globalThis.__BIOME__='city';
  const {roomShaders}=await import(base+'/chunk/rooms.mjs');
  const module=roomShaders(readFileSync(join(base,'src/shaders.js'),'utf8'));
  writeFileSync(join(dir,'src/shaders.js'),module);
  const {GEO}=await import(dir+'/src/shaders.js');
  const {rainGeo}=await import(base+'/src/chunk/rain-look.js');
  const patched=await import(dir+'/src/chunk/rain-look.js');
  for(const job of ['', '&jobSeed=1']){
    globalThis.location={search:'?biome=city'+job};
    const before=rainGeo(GEO),after=patched.rainGeo(GEO);
    assert.equal(after.split(coat).length,2);
    assert.equal(after.replace(coat,''),before);
    assert(!/dpd[xy]|textureSample\(/.test(coat));
  }
  console.log(JSON.stringify(result));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href&&process.argv.includes('--test'))await test();
