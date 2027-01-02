// node chunk/audit/vegetation-models.mjs
// Standalone CPU turntable and silhouette regression for the production models.
// Only the mesh sink is replaced. No terrain, game, external assets or GPU.
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=fileURLToPath(new URL('../../src/chunk/',import.meta.url));
const baked=await build({
  stdin:{contents:`
    import {relief} from './foliage-volume.js';
    import {grow,groundModels,bushModels} from './foliage-models.js';
    import {faces,MESH} from '../meshes.js';
    import {bakeLayers, layers, SIZE} from './foliage-atlas.js';
    for(const pine of [true,false])for(const mid of [true,false])for(let i=0;i<3;i++)
      grow((pine?'pine':'leaf')+(mid?'Middle':'Close')+i,7891+i*15747,pine,mid);
    groundModels();bushModels();
    for(const k of ['turfBladesFar','turfBladesMiddle']){
      faces[k]=faces.turfBladesClose.slice(0,MESH[k].count/3);
      MESH[k].triangles=MESH[k].count/3;
    }
    const mips=[];
    bakeLayers((i,j,n,data)=>{(mips[i]??=[]).push(data)});
    export {faces,MESH,mips,relief};`,resolveDir:src},
  bundle:true,format:'iife',globalName:'specimens',write:false,
  plugins:[{name:'capture',setup(b){
    b.onLoad({filter:/\/meshes\.js$/},()=>({contents:`
      export const faces={},MESH={};
      export function lay(name,F){
        faces[name]=F;
        MESH[name]={triangles:F.reduce((n,{P})=>n+(P[2]===P[3]||P[1]===P[2]?1:2),0)};
      }`}));
  }}]
});
const code=baked.outputFiles[0].text;
const started=performance.now();
const {faces,MESH,mips,relief}=Function(code+';return specimens;')();
console.log('Templates and mip bake in ms',Math.round(performance.now()-started));
const names=[
  ['leaf','0','Broadleaf 01'],['leaf','1','Broadleaf 02'],['leaf','2','Narrow leaf'],
  ['pine','0','Pine 01'],['pine','1','Pine 02'],['pine','2','Pine 03'],
  ['turfBlades','','Short turf'],['bankGrass','','Bank grass'],
  ['wildOats','','Wild oats'],['bankFern','','Fern'],['bush','0','Shrub']
];
function coverage(a){
  let n=0;
  for(let i=3;i<a.length;i+=4)n+=a[i]>=104;
  return n*4/a.length;
}
let drift=0;
for(const chain of mips.slice(0,6))for(const tex of chain.slice(0,6)){
  assert(coverage(tex)>.06 && coverage(tex)<.9);
  drift=Math.max(drift,Math.abs(coverage(tex)-coverage(chain[0])));
}
assert(drift<.04,'alpha coverage');
console.log('Maximum drift in mask coverage', (100*drift).toFixed(2),'percentage points');
for(const [prefix,id,title] of names){
  const lawn=prefix==='turfBlades';
  const keys=(id||lawn?['Close','Middle','Far']:['Close','Middle']).map(t=>prefix+t+id);
  const costs=keys.map(k=>MESH[k].triangles);
  if(id)assert.equal(costs[2],6);
  assert(costs[1]<costs[0]*.45,title);
  if(lawn)assert.deepEqual(costs,[5632,512,128]);
  else assert(costs[0] <= (id ? 2000 : 100),title);
  for(const key of keys){
    for(const {P,N} of faces[key]){
      assert([...P,...N].flat().every(Number.isFinite),key);
      assert(N.every(([u,v,raw])=>{
        const layer=raw>=60?raw-64:raw;
        if(layer>=8)assert.equal(Math.fround(raw),raw,'vertex precision');
        if(id&&layer>=8&&layer<14){
          const [x,y,z,sky]=relief(layer);
          assert(Math.abs(Math.hypot(x,y,z)-1)<1e-6&&sky>=0&&sky<=1);
        }
        return layer<8||(layer<8+mips.length&&u>=0&&v>=0&&u<=1&&v<=1);
      }),key);
    }
    for(const a of [0,.9,2.8])for(const tilt of [.08,.68,1.48])
      assert(coverage(specimen(faces,mips,key,a,lawn?400:148,tilt))>(lawn?.0004:.006),key+' silhouette at '+tilt);
    if(id){
      const l=specimen(faces,mips,key,.54,148,.35,-1.1);
      const r=specimen(faces,mips,key,.54,148,.35,1.1);
      let changed=0;
      for(let i=0;i<l.length;i+=4){
        assert.equal(l[i+3],r[i+3],key+' mask should be independent of lighting');
        changed+=Math.abs(l[i+1]-r[i+1])>5;
      }
      assert(changed>40,key+' directional light');
    }
  }
  console.log(title,...costs);
}

// CPU model inspection. Orthographic views of the unmodified generated
// triangles, using the real mip chain and shader coverage threshold.
function specimen(faces,mips,key,angle,size,tilt=.22,sun=.92){
  const {cos,sin,min,max,sqrt,floor,ceil,hypot}=Math;
  const tree=/^(leaf|pine|bush)/.test(key),pine=key.startsWith('pine');
  const fern=key.startsWith('bankFern'),oats=key.startsWith('wild');
  const lawn=key.startsWith('turfBlades');
  const ratio=lawn?23:pine?.57:tree?.91:fern?1.28:oats?1.53:key.startsWith("bankGrass")?1.95:3.1;

  const c=cos(angle),s=sin(angle),a=cos(tilt),b=sin(tilt);
  const S=size*.84/max(1,ratio*.94);
  // Transform the study light to the model so all levels see the same sun.
  const lx=.83*sin(sun+angle),ly=.558,lz=.83*cos(sun+angle);
  const lightAt=(x,y,z)=>{
    const length=hypot(x,y,z)||1;
    return .52+.18*y/length+.65*max(0,(x*lx+y*ly+z*lz)/length);
  };
  const rgb=fern?[57,115,69]:oats?[150,139,75]:pine?[60,93,62]:[93,130,54];
  const out=new Uint8ClampedArray(size*size*4),depth=new Float32Array(size*size).fill(-100);
  for(const f of faces[key]){
    const layer=f.N[0][2]-8;
    const far=tree&&key.includes('Far'),axis=(layer-6)%3;
    let lo=0,hi=1;
    if(far){
      const weights=[c*a,s*a,b].map(t=>max(0,t*t-.045)**2),sum=weights.reduce((x,y)=>x+y);
      lo=weights.slice(0,axis).reduce((x,y)=>x+y,0)/sum;
      hi=lo+weights[axis]/sum;
      if(hi<=lo)continue;
    }
    const vertices=f.P.map(([x,y,z],i)=>{
      const [u,v,raw]=f.N[i],code=raw>=60?raw-64:raw,layer=code>=8?floor(code):code;
      let w=ratio*(s*x+c*z);
      const py=y-(fern?.31:tree?.50:.44);
      let nx=c*x-s*z;
      if(far&&axis!==2){
        nx=axis===0?Math.sign(c)*x:-Math.sign(s)*z;
        w=0;
      }
      const wood=tree&&layer<8;
      let lum;
      if(wood)lum=lightAt(u,v,layer);
      else if(lawn)lum=lightAt((layer*31.91%1)-.5,.71+.25*y,(layer*17.71%1)-.5)*(.49+.79*min(1,max(0,y)));
      else if(!tree)lum=lightAt(x*1.63,.27+y*.59,z*1.63)*(.28+1.12*max(0,y));
      else{
        const ao=.47+.70*min(1,.73*max(0,y)+.56*hypot(x,z));
        const [X,Y,Z,sky]=relief(code);
        lum=layer>=14?ao:ao*lightAt(X,Y,Z)*(.53+.53*sky);
      }
      return [size*.5+nx*ratio*S,size*.513-(a*py-b*w)*S,w*a+py*b,u*256,v*256,layer,lum,wood];
    });
    for(const ids of [[0,1,2],[0,2,3]]){
      const [A,B,C]=ids.map(i=>vertices[i]);
      const ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1],det=ux*vy-uy*vx;
      if(Math.abs(det)<.002)continue;
      const l=max(0,floor(min(A[0],B[0],C[0]))),r=min(size,ceil(max(A[0],B[0],C[0])));
      const top=max(0,floor(min(A[1],B[1],C[1]))),base=min(size,ceil(max(A[1],B[1],C[1])));
      const index=A[5]-8,mask=index>=0;
      const level=mask?max(0,min(5,Math.round(Math.log2(sqrt(Math.abs(((B[3]-A[3])*(C[4]-A[4])-(B[4]-A[4])*(C[3]-A[3]))/det)))))):0;
      const tex=mask?mips[index][level]:null,dim=256>>level;
      for(let y=top;y<base;y++)for(let x=l;x<r;x++){
        if(far){
          const h=52.982*((x*.06711056+y*.00583715)%1);
          const q=((h%1)*17)%1;
          if(q<lo||q>=hi)continue;
        }
        const X=x+.5-A[0],Y=y+.5-A[1],i=(X*vy-Y*vx)/det,j=(Y*ux-X*uy)/det,h=1-i-j;
        if(i<0||j<0||h<0)continue;
        const d=i*B[2]+j*C[2]+h*A[2],p=y*size+x;
        if(d<depth[p])continue;
        let light=max(.19,i*B[6]+j*C[6]+h*A[6]);
        let k=1,warm=0,side=0,bark=A[7];
        if(mask){
          const u=min(dim-1,(i*B[3]+j*C[3]+h*A[3])>>level),v=min(dim-1,(i*B[4]+j*C[4]+h*A[4])>>level),t=(u+v*dim)*4;
          if(tex[t+3]<104)continue;
          if(index>=6){
            const axis=(index-6)%3;
            const U=(tex[t]-128)/126,V=(tex[t+1]-128)/126;
            const W=sqrt(max(.015,1-U*U-V*V))*Math.sign([c,s,1][axis]);
            light*=axis===0?lightAt(U,V,W):axis===1?lightAt(W,V,U):lightAt(U,W,V);
            bark=tex[t+2]<24;
            k=bark?1:.27+max(0,(tex[t+2]-40)/.84)*1.37/255;
          }else{
            k=.27+tex[t]*1.37/255; warm=tex[t+2]/255-.5;side=tex[t+1]/255-.5;
          }
        }
        const colour=bark?[111,83,60]:rgb;
        const w=light*sqrt(k)*(1+side*.36);
        depth[p]=d;
        out[4*p]=colour[0]*w*(1+warm*.42);
        out[4*p+1]=colour[1]*w*(1+warm*.13);
        out[4*p+2]=colour[2]*w*(1-warm*.25);
        out[4*p+3]=255;
      }
    }
  }
  return out;
}
const document=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Vegetation • Model study</title>
<style>
*{box-sizing:border-box}
body{background:#f6f6f1;color:#213d30;font:15px/1.45 system-ui,sans-serif;margin:0}
main{max-width:1400px;margin:auto;padding:3vh 4vw}
header,figcaption,.controls,label{display:flex;align-items:center;justify-content:space-between;gap:1em}
header{border-bottom:1px solid #bdc6b9;padding-bottom:12px}
header,figcaption,label{font:600 11px/1.5 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase}
h1{font:normal clamp(34px,5vw,60px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:.42em 0}
.controls{flex-wrap:wrap;margin-bottom:18px}select{padding:.62em 2em .62em .76em;border:1px solid #809585;border-radius:5px;background:white;font:inherit;color:inherit}
input{accent-color:#225637;width:clamp(92px,11vw,174px)}output{min-width:4em}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}figure{margin:0}figcaption{padding:10px 0;border-bottom:1px solid #bfcabc}
canvas{width:100%;display:block;background:radial-gradient(ellipse at 48% 36%,#fffef9,#e3e7dc)}
p{max-width:70ch;color:#485b50;margin:16px 0}
@media(max-width:580px){section{grid-template-columns:1fr}header{font-size:10px}}
</style></head><body>
<main><header><span>Biome Library</span><span>Model study &nbsp; / &nbsp; 01–11</span></header>
<h1>Vegetation</h1>
<div class="controls"><label>Specimen <select id="species"></select></label>
<label>Rotate <input id="turn" type="range" min="0" max="360" value="29"><output id="degrees" for="turn"></output></label>
<label>Elevation <input id="tilt" type="range" min="0" max="90" value="15"></label>
<label>Sun angle <input id="sun" type="range" min="-180" max="180" value="54"></label></div>
<section>
<figure><canvas width="640" height="640" aria-label="Close mesh"></canvas><figcaption>Close <span></span></figcaption></figure>
<figure><canvas width="640" height="640" aria-label="Middle mesh"></canvas><figcaption>Middle <span></span></figcaption></figure>
<figure><canvas width="640" height="640" aria-label="Far model"></canvas><figcaption>Far model <span></span></figcaption></figure>
</section>
<p>Rotate the specimens, raise the camera and move the sun to compare depth across detail levels. These CPU studies use the game’s geometry, baked shading data and masks with simplified lighting. The distant model is magnified here for inspection. The game adds wind, weather and dynamic shadows.</p>
</main>
<script>
${code}
${specimen.toString()}
const {faces,MESH,mips,relief}=specimens;
const names=${JSON.stringify(names)};
const select=document.querySelector('#species'),turn=document.querySelector('#turn');
names.forEach((n,i)=>select.add(new Option(n[2],i)));
const tilt=document.querySelector('#tilt'),sun=document.querySelector('#sun');
let task=0;
function paint(){
  task=0;
  const [type,id]=names[select.selectedIndex];
  document.querySelector('#degrees').value=turn.value+'°';
  document.querySelectorAll('figure').forEach((el,i)=>{
    el.hidden=i===2&&!id&&type!=='turfBlades';
    if(el.hidden)return;
    const key=type+['Close','Middle','Far'][i]+id, canvas=el.querySelector('canvas'), n=canvas.width;
    canvas.getContext('2d').putImageData(new ImageData(specimen(faces,mips,key,turn.value*Math.PI/180,n,tilt.value*Math.PI/180,sun.value*Math.PI/180),n,n),0,0);
    el.querySelector('span').textContent=MESH[key].triangles.toLocaleString()+' triangles';
  });
}
turn.oninput=tilt.oninput=sun.oninput=select.onchange=()=>{if(!task)task=requestAnimationFrame(paint)};
paint();
</script></body></html>`;
writeFileSync(new URL('Vegetation.html',import.meta.url),document);
