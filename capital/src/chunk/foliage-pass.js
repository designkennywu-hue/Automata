// Library-only two-sided cutouts. The solid and distant depth pipelines stay
// opaque. Reuse the existing vertex buffer, instance stream and frame uniforms.
import {lawnVertex} from './foliage-lawn.js';
import {closeStart,closeEnd,farStart,farEnd} from './foliage-lod.js';
import {leafTexture} from './foliage-atlas.js';

// Material 15 is also used for green paint and planter boxes. Opt in only
// living meshes. This bit fits in the 24-bit integer range of a float.
export const BREEZE=8388608, GROUND=524288, SHORT=262144;
export const windWGSL=/* wgsl */`
fn breeze(v:vec3f,I:Inst)->vec3f{
  let relative=I.a.xyz-g.eye.xyz;
  let distance2=dot(relative,relative);
  if(distance2>20736.){return vec3f(0.);}
  let small=(u32(I.b.w)&${GROUND}u)!=0u;
  let tip=clamp(v.y,0.,1.);
  let h=select(tip*tip,tip*(.23+.77*tip),small);
  let p=I.a.xz;
  let t=g.eye.w;
  let wave=sin(dot(p,vec2f(.191,.094))-t*1.76);
  let gust=sin(dot(p,vec2f(.051,-.087))-t*.79);
  let flutter=sin(dot(v*I.b.xyz,vec3f(4.1,2.7,3.8))+I.c.w*13.+t*5.7);
  let flex=select(min(.125,I.b.y*.009),min(.085,I.b.y*.182),small);
  let wind=h*flex*(1.-smoothstep(4900.,20736.,distance2))*(1.+g.ship.w*.42);
  let tilt=wind*(.28+.48*wave+.42*gust+.175*flutter);
  return vec3f(tilt,-abs(tilt)*.12,wind*.25*gust+tilt*.46);
}
`;
const vertex=shadow=>/* wgsl */`
@group(0) @binding(2) var leaves:texture_2d_array<f32>;
@group(0) @binding(3) var leafFilter:sampler;
struct Spray {
  @builtin(position) pos:vec4f,
  @location(0) local:vec3f,
  @location(1) uv:vec2f,
  @location(2) norm:vec3f,
  @location(3) @interpolate(flat) id:u32,
  @location(4) @interpolate(flat) layer:i32,
  @location(5) @interpolate(flat) coverage:vec4f,
  @location(6) sky:f32
}
${lawnVertex}
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@builtin(instance_index) i:u32)->Spray {
  let I=inst[i];
  if((u32(I.b.w)&${SHORT}u)!=0u){ return turfVertex(v,n,i,I); }
  var w=place(v,I);
  // On a spray, the normal slot stores UV, layer and optional relief. Branches and individual
  // blades keep their modelling normals. No extra vertex stream.
  let intermediate=n.z>60.;
  let nz=select(n.z,n.z-64.,intermediate);
  var layer=select(-1,i32(nz)-8,nz>=8.);
  let small=(u32(I.b.w)&${GROUND}u)!=0u;
  var normal=vec3f(n.xy,nz);
  var sky=1.;
  if(layer>=0 && layer<6){
    if(small){
      // Draw the clump as a curved fan. The underside stays darker.
      normal=vec3f(v.x*1.63,.27+v.y*.59,v.z*1.63);
    }else{
      // Unpack the cluster gradient and local sky exposure carried by the
      // fractional part of the layer. No additional texture or buffer.
      let bits=u32(fract(nz)*65536.);
      let xy=vec2f(f32(bits&31u),f32((bits>>5u)&31u))*(2./31.)-1.;
      let z=1.-abs(xy.x)-abs(xy.y);
      normal=vec3f(xy-sign(xy)*max(0.,-z),z);
      sky=f32(bits>>10u)/63.;
    }
  }else if(layer<0 && !small){ layer=-2; }
  var buried=false;
  if(small){
    let viewScale=max(.6,.36/length(g.up.xyz));
    let radius=41.*min(viewScale,1.3);
    let fade=smoothstep(radius*(.62+fract(I.c.w*3.71)*.14),radius,distance(g.eye.xyz,I.a.xyz));
    buried=fade>=1.;
    w.y-=fade*max(0.,v.y+.06)*I.b.y;
  }
  // Interleaved coverage makes a smooth handoff without blending order or
  // a whole stand of trees swapping on the same frame.
  var o:Spray;
  o.id=i; o.layer=layer; o.sky=sky;
  o.local=v; o.uv=n.xy;
  o.norm=turnN(normalize(normal),I);
  o.coverage=vec4f(0.,1.,0.,1.);
  if(buried){ o.pos=vec4f(0.,0.,-1.,1.); return o; }
  if(!small){
    let D=max(.001,distance(g.eye.xyz,I.a.xyz));
    let pixels=abs(I.b.y)*g.res.y*${shadow?'.35':'.5'}/(D*length(g.up.xyz));
    let nearMix=smoothstep(${closeStart}.,${closeEnd}.,pixels);
    let farMix=smoothstep(${farStart}.,${farEnd}.,pixels);
    o.coverage.y=nearMix;
    if(intermediate){ o.coverage=vec4f(nearMix,farMix,0.,1.); }
    if(layer>=6){
      o.coverage=vec4f(farMix,1.,0.,1.);
      // Partition coverage by viewing direction. Each pixel resolves one
      // projection, so overlapping planes cannot cut a line into the crown.
      let axis=(layer-6)%3;
      var face=select(vec3f(0.,0.,1.),vec3f(1.,0.,0.),axis==1);
      if(axis==2){ face=vec3f(0.,1.,0.); }
      let view=${shadow?'g.sun.xyz':'(g.eye.xyz-I.a.xyz)/D'};
      let axisN=turnN(face,I);
      let side=dot(axisN,view);
      o.norm=select(-axisN,axisN,side>=0.);
      let front=turnN(vec3f(0.,0.,1.),I);
      let top=turnN(vec3f(0.,1.,0.),I);
      let right=cross(top,front);
      let factors=vec3f(dot(view,front),dot(view,right),dot(view,top));
      let sq=max(vec3f(0.),factors*factors-vec3f(.045));
      let weight=sq*sq/max(1e-8,dot(sq,sq));
      if(axis==0){ o.coverage.w=weight.x; }
      if(axis==1){ o.coverage.z=weight.x; o.coverage.w=weight.x+weight.y; }
      if(axis==2){ o.coverage.z=weight.x+weight.y; }
      if(axis!=2){
        // Face the vertical views toward the eye in azimuth only. This
        // preserves the projected height and keeps the trunk pinned.
        let lateral=select(right,front,axis==1);
        let look=view-top*factors.z;
        let horizontal=look/max(1e-5,length(look));
        let tangent=cross(top,horizontal)*select(1.,-1.,axis==1)*sign(side);
        let width=select(v.x*I.b.x,v.z*I.b.z,axis==1);
        w+=(tangent-lateral)*width;
      }
    }
    if(o.coverage.y<=o.coverage.x || o.coverage.w<=o.coverage.z){
      o.pos=vec4f(0.,0.,-1.,1.); return o;
    }
  }
  ${shadow?'o.pos=g.sh0*vec4f(w,1.);':`
  // Avoid cancellation at large world coordinates. Match the terrain's
  // eye-relative projection and jitter exactly at each stalk's root.
  let e=w-g.eye.xyz;
  o.pos=vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),
    dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz));
  o.pos.x+=g.jit.x*o.pos.w; o.pos.y+=g.jit.y*o.pos.w;`}
  return o;
}
fn sampleSpray(o:Spray)->vec4f{
  let dx=dpdx(o.uv); let dy=dpdy(o.uv);
  if(o.coverage.x>0. || o.coverage.y<1. || o.coverage.z>0. || o.coverage.w<1.){
    let noise=fract(52.982*fract(dot(floor(o.pos.xy),vec2f(.06711056,.00583715))));
    let direction=fract(noise*17.);
    if(noise<o.coverage.x || noise>=o.coverage.y || direction<o.coverage.z || direction>=o.coverage.w){ discard; }
  }
  if(o.layer<0){ return vec4f(.62,.5,.5,1.); }
  let s=textureSampleGrad(leaves,leafFilter,o.uv,o.layer,dx,dy);
  if(s.a<.405){ discard; }
  return s;
}
`;
const color=/* wgsl */`
@group(0) @binding(4) var grain:texture_3d<f32>;
@group(0) @binding(5) var wrapGrain:sampler;
struct Out { @location(0) a:vec4f, @location(1) n:vec4f, @location(2) e:vec4f }
@fragment fn fs(o:Spray)->Out{
  let texel=sampleSpray(o);
  if(o.layer == -3){
    return Out(vec4f(o.local*(1.-.17*g.ship.w),15./16.),
      vec4f(normalize(o.norm),.85-.22*g.ship.w),vec4f(0.));
  }
  let I=inst[o.id];
  let small=(u32(I.b.w)&${GROUND}u)!=0u;
  let p=o.local*I.b.xyz;
  let wet=g.ship.w;
  var N=normalize(o.norm);
  var col=I.c.rgb;
  var rough=.73;
  let distant=o.layer>=6;
  if(distant){
    // Projected normals recover the volume across each distant silhouette.
    // Filtered small features converge toward the crown's facing direction.
    let axis=(o.layer-6)%3;
    let xy=(texel.rg-vec2f(128./255.))*(255./126.);
    var tangent=vec3f(xy,0.);
    if(axis==1){ tangent=vec3f(0.,xy.y,xy.x); }
    if(axis==2){ tangent=vec3f(xy.x,0.,xy.y); }
    N=normalize(turnN(tangent,I)+o.norm*sqrt(max(.015,1.-dot(xy,xy))));
  }
  if(distant && texel.b<.094){
    col=vec3f(.085,.059,.038); rough=.91;
  }else if(o.layer == -2){
    let cut=textureSampleLevel(grain,wrapGrain,p/vec3f(.72,3.2,.72)+I.c.w,0.);
    let chip=textureSampleLevel(grain,wrapGrain,p/vec3f(.28,.61,.28)+cut.xyz*.09,0.);
    let ridge=smoothstep(.24,.61,cut.r*.69+chip.g*.31);
    let foot=smoothstep(-.03,.54,p.y+.17*cut.b);
    let bark=mix(vec3f(.035,.023,.016),vec3f(.151,.117,.085),ridge);
    col=bark*(.61+.55*chip.r)*(.59+.41*foot);
    N=normalize(N+(cut.xyz-.5)*.24+(chip.xyz-.5)*.12); rough=.91;
  }else{
    let height=smoothstep(.0,.94,o.local.y);
    let openness=clamp(.73*height+.56*length(o.local.xz),0.,1.);
    let ao=select(.47+.70*openness,.26+1.13*height,small);
    let warm=select(texel.b-.5,0.,distant);
    let pigment=select(texel.r,max(.0,(texel.b-40./255.)/.84),distant);
    let shelter=select(.53+.53*o.sky,1.,distant||small);
    col*=vec3f(1.+.64*warm,1.+.19*warm,1.-.36*warm)*ao*shelter*(.27+pigment*1.37);
    if(o.layer==4 && texel.b>.94){ col=mix(col,vec3f(.39,.292,.115),.64*height); }
    if(!distant){
      let fold=(texel.g-.5)*.94;
      let edge=vec3f(N.z,.15,-N.x);
      N=normalize(N+edge*fold+vec3f(0.,.24*(texel.r-.5),0.));
    }
    rough=.77-.16*height+.09*warm;
  }
  return Out(vec4f(col*(1.-.17*wet),15./16.),vec4f(N,rough-.24*wet),vec4f(0.));
}
`;
const depth=/* wgsl */`
@fragment fn fs(o:Spray){ _=sampleSpray(o); }
`;
export function foliageCode(shared,shadow){
  return shared+vertex(shadow)+(shadow?depth:color);
}
export async function foliagePass(dev,SH,mod,bg,vbl,ub,inst,noise,rep,HDR,DEPTH){
  const shared=SH.HEAD+SH.INST;
  const texture=leafTexture(dev);
  const sampler=dev.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',lodMaxClamp:6});
  async function program(shadow){
    const label=shadow?'Plant shadows':'Botanical cutouts';
    const module=await mod(label,foliageCode(shared,shadow));
    const pipeline=await dev.createRenderPipelineAsync({label,layout:'auto',
      vertex:{module,buffers:vbl},primitive:{cullMode:'none'},
      fragment:{module,targets:shadow?[]:[{format:'rgba8unorm'},{format:HDR},{format:HDR}]},
      depthStencil:{format:DEPTH,depthWriteEnabled:true,depthCompare:shadow?'less':'greater',
        depthBias:shadow?2:0,depthBiasSlopeScale:shadow?2.2:0}});
    const args=[ub,inst,texture,sampler];
    if(!shadow)args.push(noise.createView(),rep);
    return [pipeline,bg(pipeline,args)];
  }
  const [eye,sun]=await Promise.all([program(false),program(true)]);
  // Submit after buildings write depth. At most one pipeline change per pass.
  const queue=[];
  return {
    push(mesh,count,start){queue.push(mesh,count,start);},
    draw(pass,shadow){
      if(!queue.length)return;
      const [pipeline,bindings]=shadow?sun:eye;
      pass.setPipeline(pipeline);pass.setBindGroup(0,bindings);
      for(let i=0;i<queue.length;i+=3){
        const m=queue[i];
        pass.drawIndexed(m.count,queue[i+1],m.first,0,queue[i+2]);
      }
      queue.length=0;
    }
  };
}
