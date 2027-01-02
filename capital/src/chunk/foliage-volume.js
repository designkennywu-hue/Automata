// Bake a soft volume for each woody template, once, before instancing.
// A splat estimates leaf area per cell. Its gradient points out of each
// cluster, and the area above a vertex estimates how much sky it sees.
const side=24,plane=side*side;
const {min,max,round,floor,abs,hypot}=Math;
const cell=t=>min(side-2,max(1,round(t*18+11.5)));
const at=([x,y,z])=>cell(x)+cell(z)*side+cell(y-.5)*plane;
const quant=x=>round(min(1,max(0,x))*31);

// Octahedral direction (5+5 bits) and sky transmission (6 bits). A binary
// fraction preserves the integer texture ID and the middle-level offset.
// Even the largest code plus 64 is exactly representable in float32.
export function packRelief(x,y,z,sky){
  const k=1/(abs(x)+abs(y)+abs(z)||1);
  const u=x*k,v=y*k;
  const a=z<0?(1-abs(v))*(u<0?-1:1):u;
  const b=z<0?(1-abs(u))*(v<0?-1:1):v;
  return (quant(.5+.5*a)+32*quant(.5+.5*b)+1024*round(sky*63))/65536;
}
export function relief(code){
  const q=round((code-floor(code))*65536);
  let x=(q&31)*(2/31)-1,y=((q>>5)&31)*(2/31)-1;
  const z=1-abs(x)-abs(y),t=max(0,-z);
  x+=x<0?t:-t;y+=y<0?t:-t;
  const l=hypot(x,y,z)||1;
  return [x/l,y/l,z/l,(q>>10)/63];
}
export function shadeClusters(faces){
  let density=new Float32Array(side*plane),scratch=new Float32Array(density.length);
  const all=[];
  for(const f of faces){
    if(f.N[0][2]<8)continue;
    all.push(f);
    const [a,b,c,d]=f.P;
    const span=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const len=hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);
    // Area of this spray in cell units, distributed across the surface.
    const amount=span*len*36;
    for(const t of [.16,.5,.84])for(const s of [.16,.5,.84]){
      const p=a.map((v,i)=>(1-t)*((1-s)*v+s*b[i])+t*((1-s)*d[i]+s*c[i]));
      density[at(p)]+=amount;
    }
  }
  // Separable tent filter, with a zero border on each axis.
  for(let pass=0;pass<3;pass++)for(const jump of [1,side,plane]){
    for(let y=1;y<side-1;y++)for(let z=1;z<side-1;z++){
      const i0=y*plane+z*side;
      for(let i=i0+1;i<i0+side-1;i++)
        scratch[i]=.25*(density[i-jump]+2*density[i]+density[i+jump]);
    }
    [scratch,density]=[density,scratch];
  }
  scratch.fill(0);
  for(let i=plane*(side-1)-1;i>=plane;i--)
    scratch[i]=density[i+plane]+.80*scratch[i+plane];
  for(const f of all)f.N=f.N.map(([u,v,layer],j)=>{
    const p=f.P[j],i=at(p);
    const [x,y,z]=p;
    const dx=density[i-1]-density[i+1],dz=density[i-side]-density[i+side];
    const dy=density[i-plane]-density[i+plane];
    const k=.83/(.125+hypot(dx,dy,dz));
    const sky=1/(1+.19*scratch[i]+.09*density[i]);
    const code=packRelief(k*dx+1.42*x,k*dy+.26+.87*(y-.52),k*dz+1.42*z,sky);
    return [u,v,layer+code];
  });
}
