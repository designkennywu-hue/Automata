import {canopyGlass} from './vale-glass.js';
// Clear shopfronts. Cache nearby illuminated fixtures in pane coordinates.
// Reflect them as area lights, without rendering a second view of the city.
export async function shopGlass(world,dev,mod,buf,bind,uniform,head,hdr,depth){
  const windows=world.draws.filter(d=>d.mesh==='tglaze');
  if(!windows.length)return world.atrialGlass?canopyGlass(world,dev,mod,buf,bind,uniform,head,hdr,depth):null;
  const A=world.data, grid=new Map(), key=(x,z)=>Math.floor(x/12)*65536+Math.floor(z/12);
  for(const d of world.draws)if(d.mesh==='box'){
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if((A[i+7]&15)!==7||A[i+11]<1)continue;
      const k=key(A[i],A[i+2]);
      if(!grid.has(k))grid.set(k,[]);
      grid.get(k).push(i);
    }
  }
  const data=[];
  for(const d of windows)for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
    const [x,y,z,a,w,h]=A.subarray(i,i+6),c=Math.cos(a),s=Math.sin(a);
    data.push(x,y,z,a,w,h,c,s);
    const lamps=[];
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      for(const j of grid.get(key(x+12*u,z+12*v))||[]){
        const dx=A[j]-x,dz=A[j+2]-z,l=dx*c-dz*s,r=dx*s+dz*c,b=A[j+1]+A[j+5]/2-y;
        if(Math.abs(r)<.12||Math.abs(r)>12||Math.abs(l)>w+4||Math.abs(b-h/2)>5)continue;
        const t=A[j+3]-a,width=Math.abs(Math.cos(t))*A[j+4]+Math.abs(Math.sin(t))*A[j+6];
        lamps.push({score:l*l+r*r+(b-h/2)**2,row:[l,b,r,width/2,...A.subarray(j+8,j+11).map(v=>v*Math.min(5,A[j+11])),A[j+5]/2]});
      }
    }
    lamps.sort((a,b)=>a.score-b.score);
    for(let k=0;k<4;k++)data.push(...(lamps[k]?.row||[0,0,0,0,0,0,0,0]));
  }
  const module=await mod('Shop glass',head+`
struct Pane { origin:vec4f, size:vec4f, lamps:array<vec4f,8> };
@group(0) @binding(1) var<storage,read> panes:array<Pane>;
struct V { @builtin(position) p:vec4f, @location(0) local:vec2f, @location(1) eye:vec3f, @location(2) @interpolate(flat) id:u32 };
@vertex fn vs(@builtin(vertex_index) i:u32,@builtin(instance_index) id:u32)->V{
 let a=panes[id].size; let right=vec3f(a.z,0.,-a.w); let normal=vec3f(a.w,0.,a.z);
 let q=vec2f(f32(i&1u)-.5,f32(i>>1u))*a.xy;
 let eye=g.eye.xyz-panes[id].origin.xyz;
 let e=right*q.x+vec3f(0.,q.y,0.)-eye;
 var p=vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz));
 p.x+=g.jit.x*p.w;p.y+=g.jit.y*p.w;
 if(dot(eye,eye)>900.){p=vec4f(2.,2.,2.,1.);}
 return V(p,q,vec3f(dot(eye,right),eye.y,dot(eye,normal)),id);
}
@fragment fn fs(v:V)->@location(0) vec4f{
 let ray=vec3f(v.local-v.eye.xy,v.eye.z);
 let fade=1.-smoothstep(16.,28.,length(ray));
 let fres=.085+.56*pow(1.-abs(normalize(ray).z),5.);
 let slope=ray.xy/max(.05,abs(ray.z));
 var colour=vec3f(.055,.115,.16)*(.8+.45*normalize(ray).y);
 for(var j=0u;j<8u;j+=2u){
   let l=panes[v.id].lamps[j];let light=panes[v.id].lamps[j+1u];
   if(l.z*ray.z<=0.){continue;}
   let d=abs(v.local+slope*abs(l.z)-l.xy)-vec2f(l.w,light.w);
   let blur=.025+.014*abs(l.z);
   let edge=max(d.x,d.y);
   let band=1.-smoothstep(-blur,blur,edge);
   let halo=1.-smoothstep(0.,blur*4.,edge);
   colour+=light.rgb*(1.12*band+.2*halo);
 }
 return vec4f(colour,fres*fade);
}`);
  const pipeline=await dev.createRenderPipelineAsync({layout:'auto',vertex:{module},primitive:{topology:'triangle-strip'},
    fragment:{module,targets:[{format:hdr,blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'zero',dstFactor:'one'}}}]},
    depthStencil:{format:depth,depthCompare:'greater',depthWriteEnabled:false}});
  const group=bind(pipeline,[uniform,buf(new Float32Array(data),GPUBufferUsage.STORAGE)]);
  return (encoder,T)=>{
    const p=encoder.beginRenderPass({colorAttachments:[{view:T.lit,loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:T.d,depthReadOnly:true}});
    p.setPipeline(pipeline);p.setBindGroup(0,group);p.draw(4,data.length/40);p.end();
  };
}
