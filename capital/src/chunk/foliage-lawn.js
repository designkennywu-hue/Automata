// City lawns. One 2 m square of progressive, two-sided blade geometry.
// Each successive prefix adds finer blades. Kept roots never jump when the
// prefix changes. Coverage is independent of the position of the tile centre.
import {turfWeight} from './planting-weight.js';
export const limits=[32,16,7], counts=[128,512,3584], curvedStart=2560;
// In the close level draw the longer lived half first. At the outer
// edge of the close band the other half has already faded completely.
const survivors=counts[1]+(counts[2]-counts[1])/2;
const fadeFloor=.68,halfway=fadeFloor+(1-fadeFloor)*.5;
const {cos,sin,abs,min,max}=Math;
const fract=x=>x-Math.floor(x);
export function makeLawnMeshes(lay,meshes){
  if(meshes.turfBladesClose)return;
  const F=[],edge=[];
  let state=83975;
  function rnd(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  for(let i=0;i<counts[2];i++){
    const tier=i<counts[0]?0:i<counts[1]?1:2;
    // Low discrepancy roots with local jitter. The two offsets stored in
    // the normal attribute identify each root for wrapping, wind and LOD.
    const x=fract(.5+.754877666*i+.031*rnd())-.5;
    const z=fract(.5+.569840296*i+.031*rnd())-.5;
    const angle=rnd()*6.2831853,a=sin(angle),b=cos(angle);
    const order=.01+.98*rnd();
    const rank=tier<2?order:.5*order+(i<survivors?.5:0);
    const height=.61+.56*rnd()+.14*rnd();
    const lean=(.009+.032*rnd())*height;
    // Coordinates here are fractions of a 2 m tile. Actual widths are
    // 4–10 mm near the eye, with wider surviving blades in the sparse tail.
    const half=(tier===0?.0036:tier===1?.0029:.0022)*(.58+.53*rnd());
    const point=(t,w)=>[x+a*lean*.5*t*t+b*w, t===0?-.09:height*t,z+b*lean*.5*t*t-a*w];
    const n=[x,z,tier+rank];
    const A=point(0,-half),B=point(0,half),E=point(1,0);
    const first=F.length;
    if(i>=curvedStart){
      const C=point(.58,.68*half),D=point(.58,-.68*half);
      F.push({P:[A,B,C,D],N:[n,n,n,n]},{P:[D,C,E,E],N:[n,n,n,n]});
    }else F.push({P:[A,B,E,E],N:[n,n,n,n]});
    // A 1 m boundary tile has one quarter of the area. Retain one
    // quarter of each tier so no dense strip appears along a sidewalk.
    if(i%4===0)for(let k=first;k<F.length;k++)edge.push(F[k]);
  }
  for(const [name,faces,area] of [['turfBlades',F,1],['turfEdge',edge,.25]]){
    lay(name+'Close',faces);
    const full=meshes[name+'Close'];
    full.botanical=true;
    // All the high-rank survivors use one triangle per blade.
    full.trimmed={...full,count:3*survivors*area};
    for(const [level,count] of [['Middle',counts[1]],['Far',counts[0]]])
      meshes[name+level]={...full,count:3*count*area};
  }
}

// World-space corner weights are shared across adjoining tiles. A dry
// area grows shorter and warmer, never a grid of empty squares.
export function lawnTiles(S,allowed,put){
  const corners=new Map();
  function growth(x,z){
    const key=x*131072+z;
    if(!corners.has(key))corners.set(key,turfWeight(x,z));
    return corners.get(key);
  }
  function tile(x,z,r){
    const p=S.at(x,z);
    let valid=p?.type==='grass'&&!S.atCorner?.(x,z,2*r)&&allowed(x,z,r+.06);
    if(valid){
      const edge=r+.06;
      for(let u=-1;u<=1&&valid;u++)for(let v=-1;v<=1;v++){
        if(!u&&!v)continue;
        const q=S.at(x+u*edge,z+v*edge);
        if(q?.type!=='grass'||abs(q.y-p.y)>.004){valid=false;break;}
      }
    }
    if(!valid){
      // Subdivide only along planted boundaries. Leave hard surfaces bare.
      if(r===1)for(const u of [-.5,.5])for(const v of [-.5,.5])tile(x+u,z+v,.5);
      return;
    }
    const g00=growth(x-r,z-r),g10=growth(x+r,z-r),g01=growth(x-r,z+r),g11=growth(x+r,z+r);
    const seed=fract(x*.754877666+z*.569840296);
    put('turfBlades',x,p.y-.002,z,seed*6.2831853,2*r,.122,2*r,[g00,g10,g01],15,limits[0],false,g11,24);
  }
  for(const id of S.lawns){
    const x=Math.round(id/65536),z=id-x*65536;
    for(let i=1;i<8;i+=2)for(let j=1;j<8;j+=2)tile(x*8+i,z*8+j,1);
  }
}

// One frustum check per visible tile in a surviving 24 m batch. Join
// consecutive equal prefixes, keeping the existing instance indices intact.
export function submitLawn(d,D,M,eyeX,eyeY,eyeZ,reach,visible,out){
  const scale=min(1.1,reach);
  const tile={x:0,y:0,z:0,rx:0,ry:.23,rz:0,r:0};
  let pending,start=0;
  for(let i=d.first,end=i+d.count;i<end;i++){
    const j=i*12,x=D[j],y=D[j+1],z=D[j+2],r=D[j+4]*.5+.07;
    const dx=max(0,abs(x-eyeX)-r),dz=max(0,abs(z-eyeZ)-r);
    const dist2=(dx*dx+(y-eyeY)**2+dz*dz)/(scale*scale);
    let m;
    if(dist2<=limits[0]**2){
      tile.x=x;tile.y=y;tile.z=z;tile.rx=tile.rz=r;tile.r=1.46*r+.06;
      if(visible(tile)){
        const small=r<1;
        if(dist2<=limits[2]**2){
          const close=small?M.turfEdgeClose:M.turfBladesClose;
          m=dist2>=(limits[2]*halfway)**2?close.trimmed:close;
        }else if(dist2<=limits[1]**2)m=small?M.turfEdgeMiddle:M.turfBladesMiddle;
        else m=small?M.turfEdgeFar:M.turfBladesFar;
      }
    }
    if(m!==pending){
      if(pending)out.push(pending,i-start,start);
      pending=m;start=i;
    }
  }
  if(pending)out.push(pending,d.first+d.count-start,start);
}

// Dedicated grass vertices skip the generic prop jitter and the polar
// clump lighting. No alpha cards and no texture lookup for short blades.
export const lawnVertex=/* wgsl */`
fn turfVertex(v:vec3f,root:vec3f,i:u32,I:Inst)->Spray{
  var o:Spray;
  o.id=i; o.layer=-3; o.coverage=vec4f(0.,1.,0.,1.);
  let phase=I.a.w;
  let seed=fract(phase*vec2f(2.712,.973));
  let uv=fract(root.xy+.5+seed);
  let bottom=I.a.xyz+vec3f((uv.x-.5)*I.b.x,0.,(uv.y-.5)*I.b.z);
  let delta=bottom-g.eye.xyz;
  let D=length(delta);
  let rank=fract(root.z);
  let reach=clamp(.36/length(g.up.xyz),.6,1.1);
  let limit=select(select(${limits[0]}.,${limits[1]}.,root.z>=1.),${limits[2]}.,root.z>=2.)*reach;
  let cutoff=limit*mix(${fadeFloor},1.,rank);
  if(D>=cutoff){
    o.pos=vec4f(0.,0.,-1.,1.); return o;
  }
  let fade=1.-smoothstep(.73*cutoff,cutoff,D);
  let growth=mix(mix(I.c.x,I.c.y,uv.x),mix(I.c.z,I.c.w,uv.x),uv.y);
  let detail=fract(rank*63.311+phase*1.395);
  let height=(.048+.064*growth)*(.82+.36*detail);
  let tip=max(0.,v.y);
  let offset=rot(vec3f(v.x-root.x,0.,v.z-root.y),phase)*2.;
  let wind=sin(dot(bottom.xz,vec2f(.49,.23))-g.eye.w*1.75);
  let gust=vec2f(.012,.005)*(wind+.34)*(1.+.58*g.ship.w);
  let xz=offset.xz+gust*tip*tip*fade;
  let w=bottom+vec3f(xz.x,v.y*height*fade,xz.y);
  let e=w-g.eye.xyz;
  o.pos=vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),
    dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz));
  o.pos.x+=g.jit.x*o.pos.w; o.pos.y+=g.jit.y*o.pos.w;
  let slope=fract(vec2f(rank,detail)*vec2f(31.91,17.71))-.5;
  o.norm=normalize(vec3f(slope.x,.71+.25*tip,slope.y));
  let tint=mix(vec3f(.116,.126,.047),vec3f(.045,.097,.033),.13+.74*growth);
  let brightness=(.49+.79*min(1.,tip))*(.76+.44*detail);
  o.local=tint*brightness;
  o.uv=vec2f(0.); o.sky=tip;
  return o;
}
`;
