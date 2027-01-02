// T-059. Run on the frozen T-052 private source clone, before appending the
// fittings. The caller writes passage-city.json. No world/room index moves.
import assert from 'node:assert/strict';
import {closeSync,copyFileSync,existsSync,mkdirSync,openSync,readFileSync,readSync,realpathSync,writeFileSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const stock='/tmp/astra-b20/link/after/capital';
const finish='src/chunk/finish-look.js';
const soffit=-59.25,diffuser=-59.5;
const concreteRows={99:'left bearing',100:'right bearing',102:'soffit infill',104:'soffit infill',106:'lintel end'};
const lampRows={36:'bay lamp',101:'hatch light',103:'hatch light',105:'hatch light',137:'bay lamp',
  162:'pickup bench diffuser',194:'courier lamp diffuser',231:'tuning table 28.96 diffuser',
  237:'tuning table 35.12 diffuser',243:'tuning table 41.19 diffuser',295:'bench light',
  322:'bench light',349:'bench light',408:'potting light diffuser',473:'garden threshold diffuser'};
const joint='if(gap9){discard;}';
const bay='pane9=w*(1.-max(frame,bars))*(1.-soft);';

// B16's worn underside was material -3, the plastered concrete photograph
// on layer 2. Preserve the triangular blend, 3.2 m scale and world phase.
// Use the geometric normal across bearing / infill joins. No edge highlights
// belong there. The slots and their perimeter are defined by the real boxes.
const faces=/* wgsl */`
    if(f==8393u && seed==${soffit} && gn.y< -.62){
      let axis59=0.03498706799973025;
      let pos59=rot(o.w-vec3f(-522.738,10.,5918.913),-axis59);
      let uv59=pos59.xz/3.2;
      let dx59=rot(p1,-axis59).xz/3.2;
      let dy59=rot(p2,-axis59).xz/3.2;
      let grid59=vec2f(uv59.x-.57735*uv59.y,1.1547*uv59.y)*1.73;
      let cell59=fract(grid59);
      let flip59=cell59.x+cell59.y>1.;
      let shift59=select(1.,-1.,flip59);
      let root59=floor(grid59)+select(0.,1.,flip59);
      let pt59=select(cell59,1.-cell59,flip59);
      let wt59=vec3f(1.-pt59.x-pt59.y,pt59);
      let offsets59=mat2x2f(.75487766,.56984029,-.41421356,.7320508);
      let atA59=uv59+fract(offsets59*root59);
      let atB59=uv59+fract(offsets59*(root59+vec2f(shift59,0.)));
      let atC59=uv59+fract(offsets59*(root59+vec2f(0.,shift59)));
      let sample59=textureSampleGrad(ta,tq,atA59,2,dx59,dy59)*wt59.x+
                   textureSampleGrad(ta,tq,atB59,2,dx59,dy59)*wt59.y+
                   textureSampleGrad(ta,tq,atC59,2,dx59,dy59)*wt59.z;
      let tex59=textureSampleGrad(tb,tq,atA59,2,dx59,dy59).xy*wt59.x+
                textureSampleGrad(tb,tq,atB59,2,dx59,dy59).xy*wt59.y+
                textureSampleGrad(tb,tq,atC59,2,dx59,dy59).xy*wt59.z;
      let avg59=max(textureSampleLevel(ta,tq,vec2f(.5),2,9.).rgb,vec3f(.014));
      let fade59=smoothstep(8.,31.,distance(g.eye.xyz,o.w));
      let micro59=(tex59*2.-1.)*(1.-.68*fade59);
      let tint59=mix(sample59.rgb/avg59,vec3f(1.),.15+.51*fade59);
      let run59=textureSampleLevel(nt,ns,vec3f(pos59.x/7.41+pos59.y*.002,pos59.y/38.33,pos59.z/43.+pos59.x/29.),0.).x;
      let damp59=.085*smoothstep(.61,.82,run59);
      let wet59=.17*g.ship.w;
      col=mix(I.c.rgb,vec3f(.172,.163,.152),.28)*clamp(tint59,vec3f(.16),vec3f(2.2))*
          (.89+.21*mid+.15*(big-.5))*(1.-damp59)*(1.-.26*wet59);
      rough=mix(clamp(sample59.a+.035*(fine-.5)-.09*damp59,.08,.965),.105,wet59*(.67+.32*smoothstep(.33,.64,mid)));
      let a59=cross(p2,gn); let b59=cross(gn,p1); let hand59=sign(dot(p1,a59));
      let u59=(a59*dx59.x+b59*dy59.x)*hand59;
      let v59=(a59*dx59.y+b59*dy59.y)*hand59;
      let gain59=inverseSqrt(max(1e-19,max(dot(u59,u59),dot(v59,v59))));
      n=normalize(gn+(u59*micro59.x-v59*micro59.y)*gain59*(.96-.57*wet59));
      metal=0.; em=vec3f(0.);
    }else if(f==8199u && seed==${diffuser}){
      // Warm diffuser with a quieter edge return. Keep the night intensity.
      let daylight59=smoothstep(.60,1.45,g.sunc.w);
      let down59=select(.52,1.,gn.y< -.6);
      let edge59=min(I.b.x*.5-abs(o.l.x),I.b.z*.5-abs(o.l.z));
      let cover59=.89+.11*smoothstep(.001,.015,edge59);
      let glow59=mix(.658,.79,daylight59)*down59*cover59;
      col=I.c.rgb*mix(.024,.48,daylight59);
      em=I.c.rgb*glow59*(.995+.01*fine);
      n=gn; rough=.42; metal=0.;
    }
`;

// Cylinders do not enter the flat bayRoom branch. Add one gathered linen
// panel in the actual glazing cell, 66 mm inside the side-face projection.
// Preserve occupancy, the metal edge and the pane's specular reflection.
// No camera coordinates or dependence on CPU / Chrome copy indices.
const curtain=/* wgsl */`
      if(f==82u && o.ln.x< -.6 && o.ln.z>0. && all(id==vec2f(1.)) &&
         all(abs(I.a.xyz-vec3f(-241.974045,10.21,5942.754883))<vec3f(.003)) && w>.001){
        let aa59=clamp(far,.001,.08);
        let cloth59=uv+.066*bayRay(o,I,true);
        let rise59=clamp((6.16-cloth59.y)/1.82,0.,1.);
        let wind59=.013*sin(3.9*rise59)+.018*rise59*sin(cloth59.x*9.);
        let pleat59=(cloth59.x-3.012+wind59)/.137;
        let theta59=6.2831853*(pleat59+.063*sin(pleat59*1.83));
        let light59=.5+.5*cos(theta59-.48);
        let depth59=.5+.5*sin(theta59+.21);
        let veil59=mix(.41,.13+.59*light59*light59+.18*depth59,1.-smoothstep(.018,.071,aa59));
        let tape59=insetMask(vec2f(0.,cloth59.y-6.009),vec2f(2.,.025),aa59);
        let cord59=insetMask(vec2f(cloth59.x-3.124,0.),vec2f(.009,2.),aa59);
        let hem59=1.-.44*tape59-.58*cord59;
        let fill59=veil59*hem59*(.9+.13*rise59+.035*fine);
        let backing59=mix(vec3f(.095,.035,.018),vec3f(.64,.367,.179),fill59);
        let trim59=max(frame,bars);
        let fade59=w*(1.-smoothstep(.044,.105,far));
        let transmission59=backing59*clamp(g.misc.z,0.,1.32)*lk*(1.-.94*trim59);
        col=mix(col,mix(backing59*.37,vec3f(.058,.054,.049),trim59),fade59);
        em=mix(em,transmission59,fade59);
      }
`;

export function restoreFinish(site,e,g){
  assert(isAbsolute(site));
  const file=realpathSync(join(site,finish));
  assert(file.startsWith(realpathSync('/tmp')+'/')&&file!==realpathSync(join(stock,finish)),'fresh private copy required');
  const src=readFileSync(file,'utf8');
  assert.equal(src.split(joint).length,2);
  assert.equal(src.split(bay).length,2);
  assert(src.includes('if(f==8197u && seed==-52.25)')&&src.includes('seed==-52.75'),'T-052 paving absent');
  assert(!src.includes(curtain)&&!src.includes(faces),'duplicate finish');
  const header=Buffer.alloc(256),fd=openSync(join(site,'src/textures.js'),'r');
  try{readSync(fd,header);}finally{closeSync(fd);}
  assert.equal(header.toString().split('Order: ')[1].split(', ')[2],'plastered_wall_04');
  assert.match(header.toString(),/SIZE = 512,/);
  assert.match(readFileSync(join(site,'chunk/rooms.mjs'),'utf8'),/if\(\(f&8192u\)==0u&&\(f&3072u\)!=2048u/);
  assert.equal(e.append.length,12*g.names.length);
  const a=e.append;
  const ids=obj=>Object.keys(obj).map(Number);
  for(const [i,tag] of Object.entries({...concreteRows,...lampRows})){
    const slot=g.names[i], index=12*i;
    assert.equal(slot.tag,tag);
    assert.equal(slot.k,e.expected.copies+(+i));
    assert.equal(slot.id,+i<295?1674:1677);
    assert.equal(a[index+7],concreteRows[i]?8393:7);
    if(concreteRows[i]){
      assert(Math.abs(a[index+1]-13.63)<1e-5);
      assert.deepEqual(a.slice(index+8,index+11),[.491,.441,.386]);
    }else assert.deepEqual(a.slice(index+8,index+12),[1,.713,.351,.658]);
  }
  assert.equal(g.names.filter((_,i)=>a[12*i+11]===-52.25).length,38);
  assert.equal(g.names.filter((_,i)=>a[12*i+11]===-52.75).length,9);
  for(let i=11;i<a.length;i+=12)assert(![soffit,diffuser].includes(Math.fround(a[i])));
  writeFileSync(file,src.replace(joint,()=>joint+faces).replace(bay,()=>bay+curtain));
  for(const i of ids(concreteRows))a[i*12+11]=soffit;
  for(const i of ids(lampRows)){
    a[i*12+7]=8199; // room bit suppresses the 30 mm vertex jitter, low four bits still 7
    a[i*12+11]=diffuser;
  }
  return {ceiling:ids(concreteRows),lamps:ids(lampRows),markers:{soffit,diffuser},drawsAdded:0,copiesAdded:0,
    lampY:13.63,ceilingLayer:2,bay:{source:203571,flag:82,cell:[1,1],setback:.066,foldPitch:.137}};
}

async function selfTest(){
  const {checkFinishCamera}=await import('./passage-finish-proof.mjs');
  const check=checkFinishCamera();
  const dir='/tmp/astra-b20/finish/capital';
  for(const b of [19,20,21])for(const kind of ['ready','reviewing'])
    assert(!existsSync(new URL(`../../../Plan/collab/B${b}.${kind}`,import.meta.url)),'hold during review');
  for(const sub of ['src/chunk','chunk'])mkdirSync(join(dir,sub),{recursive:true});
  for(const f of ['package.json','src/textures.js','chunk/rooms.mjs',...['rain-look','finish-look','city-cars','city-surface','groundcover-look','planting-weight','job-film'].map(s=>'src/chunk/'+s+'.js')])
    copyFileSync(join(stock,f),join(dir,f));
  const e=JSON.parse(readFileSync(stock+'/src/chunk/passage-city.json'));
  const g=JSON.parse(readFileSync('/tmp/astra-b20/link/changes.json'));
  const before=structuredClone(e),bad=structuredClone(g);
  bad.names[137].tag='missing';
  assert.throws(()=>restoreFinish(dir,e,bad));assert.deepEqual(before,e);
  const result=restoreFinish(dir,e,g);
  assert.throws(()=>restoreFinish(dir,e,g));
  for(const i of result.lamps){
    assert.equal(e.append[i*12+7]&15,7);
    assert.equal(e.append[i*12+11],diffuser);
    before.append[i*12+7]=8199;before.append[i*12+11]=diffuser;
  }
  for(const i of result.ceiling)before.append[i*12+11]=soffit;
  assert.deepEqual(before,e);
  globalThis.__BIOME__='city';
  const {roomShaders}=await import(stock+'/chunk/rooms.mjs');
  const {future}=await import(stock+'/src/chunk/future-look.js');
  const module=roomShaders(future(readFileSync(stock+'/src/shaders.js','utf8')));
  writeFileSync(join(dir,'src/shaders.js'),module);
  const {GEO}=await import(dir+'/src/shaders.js');
  const original=await import(stock+'/src/chunk/rain-look.js'),patched=await import(dir+'/src/chunk/rain-look.js');
  for(const job of ['', '&jobSeed=1']){
    globalThis.location={search:'?biome=city'+job};
    const baseline=original.rainGeo(GEO),after=patched.rainGeo(GEO);
    assert.equal(after.split(faces).length,2);
    assert.equal(after.split(curtain).length,2);
    assert(after.replace(faces,'').replace(curtain,'')===baseline);
    assert(!/dpd[xy]|textureSample\(/.test(curtain+faces));
    const stack=[],pairs={'(':')','[':']','{':'}'};
    for(const c of after.replace(/\/\/.*|\/\*[\s\S]*?\*\//g,'').match(/[(){}[\]]/g)){
      if(c in pairs)stack.push(pairs[c]);else assert.equal(c,stack.pop());
    }
    assert(!stack.length);
    writeFileSync('/tmp/astra-b20/finish/'+(job?'job':'city')+'.wgsl',after);
  }
  console.log(JSON.stringify({result,check},null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href&&process.argv.includes('--test'))await selfTest();
