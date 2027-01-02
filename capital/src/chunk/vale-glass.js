// The inclined panes, their normal and the contact plane all use the same
// measured span. There is no opaque roof between the panes and the sky.
export function glazing(world,f){
  const vertices=[],c=Math.cos(f.a),s=Math.sin(f.a);
  const solid=(x,z,hw,hd,bottom,top,slope=0)=>{
    const [cx,cz]=f.at(x,z),ex=Math.abs(c)*hw+Math.abs(s)*hd,ez=Math.abs(s)*hw+Math.abs(c)*hd;
    const y=f.y+top;
    (world.plan.barriers??=[]).push({cx,cz,c,s,hw,hd,
      x0:cx-ex,x1:cx+ex,z0:cz-ez,z1:cz+ez,y0:f.y+bottom,y1:y+hw*Math.abs(slope),
      tilt:(X,Z)=>y+slope*((X-cx)*c-(Z-cz)*s)});
  };
  // Parallel uprights, or an inclined roof strip running along local z.
  function sheet(a,b,d,e,normal){
    for(const [p,i,j] of [[a,0,0],[b,1,0],[d,1,1],[a,0,0],[d,1,1],[e,0,1]]){
      const [x,z]=f.at(p[0],p[2]),[u,y,v]=normal;
      vertices.push(x,p[1]+f.y,z,i,c*u+s*v,y,c*v-s*u,j);
    }
  }
  function roof(x,y,X,Y,back,front){
    const slope=(Y-y)/(X-x),len=Math.hypot(slope,1),depth=front-back;
    sheet([x,y,back],[X,Y,back],[X,Y,front],[x,y,front],[-slope/len,1/len,0]);
    const n=Math.max(1,Math.ceil(Math.abs(y-Y)/.174));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,mid=y+(Y-y)*t;
      solid(x+(X-x)*t,(back+front)/2,(X-x)/(2*n),depth/2,
        mid-Math.abs(Y-y)/(2*n)-.038,mid,slope);
    }
  }
  function end(x,X,y,h,H,z,sign){
    sheet([x,y,z],[X,y,z],[X,H,z],[x,h,z],[0,0,sign]);
    solid((x+X)/2,z,(X-x)/2,.025,y,(h+H)/2,(H-h)/(X-x));
  }
  function side(x,z,Z,y,h,sign){
    sheet([x,y,z],[x,y,Z],[x,h,Z],[x,h,z],[sign,0,0]);
    solid(x,(z+Z)/2,.025,(Z-z)/2,y,h);
  }
  function finish(center){
    const [x,z]=f.at(0,center);
    const previous=world.atrialGlass?.vertices;
    const combined=new Float32Array((previous?.length||0)+vertices.length);
    if(previous)combined.set(previous);
    combined.set(vertices,previous?.length||0);
    world.atrialGlass={x,z,y:f.y+7,vertices:combined};
  }
  return {roof,end,side,finish};
}

// A single, depth-tested overlay after opaque lighting. Panes are clear
// enough to see the galleries from the roof. At a grazing angle the
// reflected sky and sun become dominant. No extra scene or shadow pass.
export const canopyShader=`
struct RoofVertex { xyz_u:vec4f, normal_v:vec4f };
@group(0) @binding(1) var<storage,read> sheets:array<RoofVertex>;
struct RoofOut {
 @builtin(position) p:vec4f, @location(0) ray:vec3f,
 @location(1) n:vec3f, @location(2) uv:vec2f
};
@vertex fn vs(@builtin(vertex_index) id:u32)->RoofOut{
 let point=sheets[id];
 let e=point.xyz_u.xyz-g.eye.xyz;
 var p=vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),
             dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz));
 p.x+=g.jit.x*p.w;
 p.y+=g.jit.y*p.w;
 return RoofOut(p,e,point.normal_v.xyz,vec2f(point.xyz_u.w,point.normal_v.w));
}
@fragment fn fs(inV:RoofOut)->@location(0) vec4f{
 let direction=normalize(inV.ray);
 let n=normalize(inV.n);
 let light=reflect(direction,n);
 let facing=abs(dot(n,direction));
 let curve=pow(clamp(1.-facing,0.,1.),5.);
 let dayStrength=smoothstep(.6,1.3,g.sunc.w);
 let sky=mix(vec3f(.47,.59,.67),vec3f(.073,.236,.393),smoothstep(.0,.84,light.y));
 let inside=mix(vec3f(.063,.121,.133),vec3f(.243,.199,.143),smoothstep(.12,.96,-light.y));
 let environment=mix(inside,sky*(.09+.91*dayStrength),smoothstep(-.22,.18,light.y));
 let highlight=pow(clamp(dot(light,g.sun.xyz),0.,1.),236.);
 let join=max(0.,abs(inV.uv.x-.5)-.467)*3.;
 let tint=vec3f(.019,.053,.061)+environment+g.sunc.xyz*highlight*.92;
 let fade=1.-smoothstep(90.,165.,length(inV.ray));
 return vec4f(tint,(.121+.51*curve+join)*fade);
}`;

export async function canopyGlass(world,dev,mod,buf,bind,uniform,head,hdr,depth){
  const module=await mod('Alder Court glazing',head+canopyShader);
  const pipeline=await dev.createRenderPipelineAsync({layout:'auto',vertex:{module},
    primitive:{topology:'triangle-list',cullMode:'none'},
    fragment:{module,targets:[{format:hdr,blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'zero',dstFactor:'one'}}}]},
    depthStencil:{format:depth,depthCompare:'greater',depthWriteEnabled:false}});
  // A shop can be more than a block from the vault. Cull by address
  // while sharing one pipeline and at most one transparent render pass.
  const panels=[world.atrialGlass,...(world.shopPanes||[])].map(({x,y,z,vertices})=>({
    x,y,z,count:vertices.length/8,group:bind(pipeline,[uniform,buf(vertices,GPUBufferUsage.STORAGE)])
  }));
  return (encoder,T,eye)=>{
    let p;
    for(const {x,y,z,count,group} of panels){
      if((x-eye[0])**2+(y-eye[1])**2+(z-eye[2])**2>186**2)continue;
      if(!p){
        p=encoder.beginRenderPass({colorAttachments:[{view:T.lit,loadOp:'load',storeOp:'store'}],depthStencilAttachment:{view:T.d,depthReadOnly:true}});
        p.setPipeline(pipeline);
      }
      p.setBindGroup(0,group);p.draw(count);
    }
    p?.end();
  };
}
