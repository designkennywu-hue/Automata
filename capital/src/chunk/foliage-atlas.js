import {project} from './foliage-impostors.js';
// Linear channel masks. R lightness, G fold, B tint, A coverage.
export const SIZE=256;
export const OVAL=0, LANCE=1, NEEDLE=2, TURF=3, OATS=4, FERN=5;
export const layers=6;
export function botanicalLayer(kind) {
  let seed=971+kind*14591;
  const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const {abs,sin,cos,sqrt,min,max,floor,ceil,hypot}=Math;
  const pixels=new Uint8ClampedArray(SIZE*SIZE*4);
  function blade(x,y,u,v,w,curve,light,tint,stem=false){
    const dx=u-x,dy=v-y,l=hypot(dx,dy)||1,c=dx/l,s=dy/l;
    const pad=abs(curve)+w+1,fold=(roll()-.5)*.7;
    const x0=max(0,floor(min(x,u)-pad)),x1=min(SIZE,ceil(max(x,u)+pad));
    const y0=max(0,floor(min(y,v)-pad)),y1=min(SIZE,ceil(max(y,v)+pad));
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
      const a=i+.5-x,b=j+.5-y,t=(a*c+b*s)/l;
      if(t<0||t>1)continue;
      const arch=4*t*(1-t),off=b*c-a*s-curve*arch;
      let radius=w*(stem?1-.61*t:arch*(1.2-.45*t));
      if(abs(off)>radius+.45)continue;
      const k=(j*SIZE+i)*4,alpha=min(1,radius+.45-abs(off));
      const rib=abs(off)/max(.01,radius),side=off>0?1:-1;
      const vein=w>3 && (abs(off)<.39||abs((t-.095*rib)*7%1-.5)<.045);
      const shade=stem?1:.78+.27*t+.09*side+fold*side*.26+.15*rib+(vein?.24:0);
      const cover=pixels[k+3]/255*(1-alpha),weight=alpha/(cover+alpha);
      pixels[k]+=(light*shade-pixels[k])*weight;
      pixels[k+1]+=(128+side*49+fold*92-rib*23-pixels[k+1])*weight;
      pixels[k+2]+=(tint-pixels[k+2])*weight;
      pixels[k+3]=(alpha+cover)*255;
    }
  }
  if(kind===TURF||kind===OATS){
    for(let i=0;i<9;i++){
      const x=38+roll()*177,bias=(roll()-.5)*51,high=88+108*roll();
      for(let j=0;j<14;j++){
        const fan=roll()-.5,y=252+8*roll(),tip=max(8,y-high*(.74+.44*roll())*(1-.9*abs(fan)));
        blade(x+roll()*23-12,y,x+bias+fan*94,tip,1+roll()*1.68,fan*47,101+135*roll(),40+roll()*180);
      }
      if(kind!==OATS||i%2)continue;
      const u=x+bias,v=48+roll()*45;
      blade(x,256,u,v,.95,0,182,227,true);
      for(let k=0;k<14;k++){
        const t=k/14,q=u+bias*.16*t,z=v-t*37;
        blade(q,z,q+(k%2?1:-1)*(1-t*.6)*6,z-9,1.2,0,213+roll()*40,252);
      }
    }
  }else{
    const needle=kind===NEEDLE,fern=kind===FERN,thin=kind===LANCE;
    const trunk=(x,y,u,v,w)=>blade(x,y,u,v,w,0,86,209,true);
    trunk(126,256,132,14,needle?3:2.3);
    const count=fern?22:needle?13:7;
    for(let i=0;i<count;i++)for(const side of [-1,1]){
      const t=(i+roll()*.47)/count,x=126+t*6,y=236-t*209;
      const span=(fern?109:85)*sqrt(1-t*t)*(.76+roll()*.37);
      const end=x+side*span,tip=max(12,y-(fern?34:54)*(1-t*.37)*(.7+roll()*.7));
      if(fern){
        blade(x,y,end,tip,5.3-t*2,-side*6,135+roll()*65,69+roll()*110);continue;
      }
      trunk(x,y,end,tip,needle?1.7:1.35);
      const pairs=needle?19:thin?7:5;
      for(let j=0;j<pairs;j++)for(const q of [-1,1]){
        const f=(j+roll()*.72)/pairs,ox=x+(end-x)*f,oy=y+(tip-y)*f;
        const a=(needle?.43:.59)+q*(.45+roll()*.81);
        const len=(needle?21:thin?34:31)*(.66+.58*roll())*(1-.45*t*t);
        const w=needle?1.36:len*(thin?.126:.24);
        blade(ox,oy,ox+side*cos(a)*len,max(3,oy-sin(a)*len),w,q*w*.32,
          100+roll()*97+38*t,42+roll()*149);
      }
    }
  }
  return new Uint8Array(pixels.buffer);
}
export function reduce(src,n){
  const next=new Uint8Array(n*n);
  for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){
    let a=0,r=0,g=0,b=0;
    for(let i=0;i<4;i++){
      const p=4*((y+(i>>1))*n+x+(i&1)),k=src[p+3];
      a+=k;r+=src[p]*k;g+=src[p+1]*k;b+=src[p+2]*k;
    }
    if(!a)continue;
    const p=y*n+2*x;
    next[p]=r/a;next[p+1]=g/a;next[p+2]=b/a;next[p+3]=Math.min(255,a*.25);
  }
  // Match silhouette coverage to the preceding level at the shader cutoff.
  if(n>=16){
    const histogram=new Uint32Array(256);
    let visible=0;
    for(let i=3;i<src.length;i+=4)visible+=src[i]>=104;
    for(let i=3;i<next.length;i+=4)histogram[next[i]]++;
    let tail=0,threshold=255;
    while(threshold>1 && tail+histogram[threshold]<visible/4)tail+=histogram[threshold--];
    const scale=104/threshold;
    for(let i=3;i<next.length;i+=4)next[i]=Math.min(255,Math.round(next[i]*scale));
  }
  return next;
}

// Extend directional values by one texel into transparent borders so
// bilinear sampling does not pull normals toward black at branch tips.
function extendNormals(bytes,n){
  for(let j=0;j<bytes.length;j+=4){
    if(bytes[j+3])continue;
    const x=(j>>2)%n;
    const near=x>0&&bytes[j-1]?j-4:x<n-1&&bytes[j+7]?j+4:
      bytes[j+3-4*n]?j-4*n:bytes[j+3+4*n]?j+4*n:-1;
    if(near<0)continue;
    bytes[j]=bytes[near];bytes[j+1]=bytes[near+1];bytes[j+2]=bytes[near+2];
  }
}
// Save only the canonical source for each set of three views.
const templates=new Map();
export function registerCrown(name,faces){
  if(!templates.has(name))templates.set(name,{faces,start:layers+templates.size*3});
  return templates.get(name).start;
}
export function bakeLayers(write){
  const masks=[];
  function upload(layer,bytes){
    const keep=layer<layers?[]:null;
    for(let n=SIZE,mip=0;;n>>=1,mip++){
      if(keep)keep.push(bytes);else extendNormals(bytes,n);
      write(layer,mip,n,bytes);
      if(n===1)break;
      bytes=reduce(bytes,n);
    }
    if(keep)masks.push(keep);
  }
  for(let i=0;i<layers;i++)upload(i,botanicalLayer(i));
  for(const {faces,start} of templates.values())for(let i=0;i<3;i++)
    upload(start+i,project(faces,i,masks,SIZE));
}
export function leafTexture(dev){
  const tex=dev.createTexture({label:'Botanical sprays',size:[SIZE,SIZE,layers+templates.size*3],format:'rgba8unorm',
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST,mipLevelCount:1+Math.log2(SIZE)});
  bakeLayers((layer,mip,n,bytes)=>{
    dev.queue.writeTexture({texture:tex,mipLevel:mip,origin:[0,0,layer]},bytes,{bytesPerRow:n*4},[n,n,1]);
  });
  return tex.createView({dimension:'2d-array'});
}
