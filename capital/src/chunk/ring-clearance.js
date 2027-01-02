// Move street fittings at build time. A point-to-rail distance alone misses
// the end of the car as it turns. Sweep the full 2.53 × 7.844 m roof along
// each constant-heading segment, with 10 cm additional modelling clearance.
import {LINE} from './ring-plan.js';
import {LEVEL} from './flat.js';
const {abs,max,min,floor,cos,sin,hypot}=Math;
function corridors(){
  const cells=new Map(),key=(x,z)=>floor(x/8)+floor(z/8)*65536;
  for(let i=1;i<LINE.length;i++){
    const [x0,z0]=LINE[i-1],[x1,z1]=LINE[i],d=hypot(x1-x0,z1-z0);
    if(!d)continue;
    const x=(x0+x1)*.5,z=(z0+z1)*.5,l=d/2+4.023;
    const q={x,z,c:(z1-z0)/d,s:(x1-x0)/d,l};
    // Include the largest shopfront radius for the broad phase.
    const r=l+5;
    for(let X=floor((x-r)/8);X<=floor((x+r)/8);X++)
      for(let Z=floor((z-r)/8);Z<=floor((z+r)/8);Z++){
        const k=X+Z*65536;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(q);
      }
  }
  return (x,z)=>cells.get(key(x,z));
}
function fits(segments,x,z,a,w,b){
  const c=cos(a),s=sin(a),r=1.365;
  for(const q of segments){
    const u=x-q.x,v=z-q.z,p=abs(c*q.c+s*q.s),t=abs(s*q.c-c*q.s);
    if(abs(u*q.c-v*q.s)>r+w*p+b*t||abs(u*q.s+v*q.c)>q.l+w*t+b*p)continue;
    if(abs(u*c-v*s)>w+r*p+q.l*t||abs(u*s+v*c)>b+r*t+q.l*p)continue;
    return false;
  }
  return true;
}

// The street name is baked into world-space lettering. Reserve the full
// width of the plate before placing its post and lettering on either face.
let candidates;
export function fitsSign(x,z,a,width,halfDepth=.085) {
  const seg=(candidates??=corridors())(x,z);
  return !seg||fits(seg,x,z,a,width*.5+.04,halfDepth);
}

// Keep complete assemblies together. Mesh names here denote reusable parts
// of shop awnings, easels, flower tubs, apparel, lamps and bicycle frames.
const families={
  ringawning0:'shade',ringawning1:'shade',ringawnarm:'shade',
  ringeasel:'board',ringchalk:'board',ringboard:'board',
  ringbloom:'pot',ringpot:'pot',ringhydra:'pot',ringbush:'pot',ringgreens:'pot',
  ringbikewheels:'bike',ringbikeframe:'bike',ringpost:'lamp',ringpostglass:'lamp',
  ringtrio:'lantern',ringtrioglass:'lantern',ringhydrant:'hydrant',ringbrolly:'parasol',
  ringcherry0wood:'tree',ringcherry0leaf:'tree',ringcherry1wood:'tree',ringcherry1leaf:'tree',
  ringlime0wood:'tree',ringlime0leaf:'tree',ringlime1wood:'tree',ringlime1leaf:'tree',
  ringbarrel:'cask',ringhoops:'cask',ringpostbox:'postbox',ringpostslot:'postbox',
  ringbench:'bench',ringbin:'bin',ringbollard:'bollard',ringchair:'chair',
  ringhead:'person',ringcoat:'person',ringhair:'person',ringskirt:'person',
  ringlegs:'person',ringhat:'person'
};
const dims={person:[.31,.25],hydrant:[.27,.27],lamp:[.29,.76],bike:[1.08,.42],lantern:[1.2,1.2],
  bench:[.83,.31],postbox:[.29,.23],bin:[.33,.33],bollard:[.19,.19],chair:[.34,.36],board:[.411,.35]};
export function railSetbacks(T){
  const nearest=candidates??=corridors(),groups=new Map();
  for(const [id,A] of Object.entries(T.by)){
    const mesh=id.split('@')[0];
    if(!families[mesh]&&mesh!=='box')continue;
    for(let i=0;i<A.length;i+=12){
      const x=A[i],z=A[i+2],w=A[i+4],h=A[i+5],d=A[i+6],y=A[i+1];
      if(y>LEVEL+3.45||y+h<LEVEL)continue;
      // The planting trough under a greens/bloom pair is a box.
      if(mesh==='box'&&(w!==1.5||h!==.5||d!==.55))continue;
      const seg=nearest(x,z);
      if(!seg)continue;
      const type=families[mesh]||'pot',k=type+'_'+x+'_'+z;
      if(!groups.has(k))groups.set(k,{x,z,type,seg,parts:[],a:A[i+3],w:0,d:0});
      const g=groups.get(k);
      g.parts.push([A,i]);
      g.w=max(g.w,w);g.d=max(g.d,d);
    }
  }
  for(const g of groups.values()){
    const {parts,x,z,type,a,seg}=g;
    if(type==='tree'){
      // Pollard the crown in plan, keeping the trunk base, roots and
      // blossom carpet at their planted position. Twin wood and leaf
      // instances share one scale so branches still end in the canopy.
      const radius=.632*g.w;
      let k=1;
      while(k>.33&&!fits(seg,x,z,0,radius*k,radius*k))k-=.04;
      for(const [A,i] of parts){A[i+4]*=k;A[i+6]*=k;}
      continue;
    }
    if(type==='shade'){
      // Keep the attachment at the masonry line. Retract the two fabrics
      // and the folding arms in unison before narrowing the end clearances.
      const free=(w,d)=>fits(seg,x-sin(a)*d*.5,z-cos(a)*d*.5,a,w*.503,d*.511);
      if(free(g.w,g.d))continue;
      let w=g.w,d=g.d;
      while(!free(w,d)&&(w>.67*g.w||d>.19)){
        if(d>.19)d-=.09;
        else w-=.13;
      }
      for(const [A,i] of parts){A[i+4]=w;A[i+6]=d;}
      continue;
    }
    if(type==='parasol'){
      // On the curved stretch use a smaller canopy centred on its own table.
      let k=1;
      while(k>.35&&!fits(seg,x,z,a,1.51*k,1.51*k))k-=.05;
      for(const [A,i] of parts){A[i+4]*=k;A[i+6]*=k;}
      continue;
    }
    const [w,d]=dims[type]||[g.w*.59,g.d*.59];
    if(fits(seg,x,z,a,w,d))continue;
    // Move as little as possible. Prefer a curb-parallel shift where the
    // track curves away from the street. No additional random calls here.
    let X=x,Z=z;
    search:for(let k=1;k<=24;k++)for(let j=0;j<16;j++){
      const angle=a+j*Math.PI/8,u=x+.147*k*cos(angle),v=z-.147*k*sin(angle);
      if(fits(seg,u,v,a,w,d)){X=u;Z=v;break search;}
    }
    for(const [A,i] of parts){A[i]=X;A[i+2]=Z;}
    if(type==='lamp'||type==='lantern'){
      const L=T.lights;
      for(let i=0;i<L.length;i+=12)if(abs(L[i]-x)<.02&&abs(L[i+2]-z)<.02){L[i]+=X-x;L[i+2]+=Z-z;}
    }
  }
}
