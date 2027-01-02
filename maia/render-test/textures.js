// All surface textures, painted by the graphics card at start. Nothing is downloaded and every tile repeats without a seam.
// Solid layers: colour + height, then bump + roughness. Leaf layers: colour + cut-out.
export const LAYERS=['ashlar','stone','brick','slab','asphalt','bark','rubble','wood','soil','metal','cloth','granite','leaf','needle','flower','blade'];
export const TEX=/*wgsl*/`
struct U{layer:f32,a:f32,b:f32,c:f32}; @group(0) @binding(0) var<uniform> u:U;
struct V{@builtin(position) p:vec4f,@location(0) uv:vec2f}
@vertex fn vs(@builtin(vertex_index) i:u32)->V{let q=vec2f(f32((i<<1u)&2u),f32(i&2u));return V(vec4f(q*2.-1.,0.,1.),vec2f(q.x,1.-q.y));}
fn h1(p:vec2f)->f32{var q=fract(p*vec2f(.1031,.1030)+.17);q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*7.31+q.y);}
fn h2(p:vec2f)->vec2f{return vec2f(h1(p),h1(p+71.7));}
fn wr(p:vec2f,n:vec2f)->vec2f{return p-n*floor(p/n);}
fn vn(p:vec2f,n:vec2f)->f32{let i=floor(p);let f=fract(p);let s=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(wr(i,n)),h1(wr(i+vec2f(1.,0.),n)),s.x),mix(h1(wr(i+vec2f(0.,1.),n)),h1(wr(i+1.,n)),s.x),s.y);}
fn fb(p:vec2f,f:vec2f,o:i32)->f32{var a=.5;var s=0.;var q=f;for(var i=0;i<o;i++){s+=a*vn(p*q+f32(i)*17.,q);q*=2.;a*=.5;}return s/(1.-pow(.5,f32(o)));}
fn wo(p:vec2f,n:vec2f)->vec3f{let i=floor(p);var a=9.;var b=9.;var id=0.;for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let c=i+vec2f(f32(x),f32(y));let k=wr(c,n);let d=length(c+.15+.7*h2(k)-p);if(d<a){b=a;a=d;id=h1(k+5.);}else if(d<b){b=d;}}}return vec3f(a,b,id);}
struct S{c:vec3f,h:f32,r:f32}
fn blocks(p:vec2f,n:vec2f,gap:f32,rnd:f32)->vec4f{let r=floor(p.y*n.y);let x=p.x*n.x+.5*(r-2.*floor(r/2.));let id=vec2f(wr(vec2f(floor(x),0.),n).x,r);let f=vec2f(fract(x),fract(p.y*n.y));let d=min(f,1.-f)/n;let e=min(d.x,d.y);let w=rnd*(vn(p*40.,vec2f(40.))-.5);return vec4f(smoothstep(gap*.5,gap*1.6,e+w),h1(id+3.),h1(id+9.),e);}
fn surf(L:i32,p:vec2f)->S{
 let f=fb(p,vec2f(4.),7);let g=fb(p+.37,vec2f(16.),6);let m=fb(p+.11,vec2f(2.),4);
 switch L{
 case 0:{let b=blocks(p,vec2f(3.,6.),.0024,.002);let pit=smoothstep(.62,.75,g);let tool=.5+.5*sin((p.y+p.x*.3)*700.+f*9.);
  var c=mix(vec3f(.60,.50,.36),vec3f(.74,.65,.50),b.y*.6+f*.4);c=mix(c,vec3f(.50,.42,.31),b.z*.25);c*=.82+.36*f;c*=1.-.22*pit;c=mix(vec3f(.30,.25,.19),c,b.x);return S(c,b.x*(.62+.2*b.y)+.16*f-.14*pit+.035*tool,.86-.08*f);}
 case 1:{let pit=smoothstep(.66,.8,g);var c=mix(vec3f(.62,.53,.39),vec3f(.76,.68,.53),f);c*=.88+.24*m;c*=1.-.2*pit;return S(c,.5+.3*f-.16*pit+.1*g,.82);}
 case 2:{let b=blocks(p,vec2f(8.,16.),.0045,.0035);let chip=smoothstep(.6,.78,fb(p+b.y,vec2f(24.),4));var c=mix(vec3f(.42,.13,.075),vec3f(.60,.245,.145),b.y);c=mix(c,vec3f(.50,.27,.19),step(.84,b.z)*.7);c*=.72+.56*g;c=mix(c,vec3f(.62,.46,.36),chip*.25);c=mix(vec3f(.33,.27,.21)*(.7+.6*g),c,b.x);return S(c,b.x*(.55+.28*b.y)+.16*g-.12*chip,.80-.12*b.z);}
 case 3:{let b=blocks(p,vec2f(2.,2.),.0032,.0012);let cr=wo(p*3.+(f-.5)*.5,vec2f(3.));let k=smoothstep(.018,.0,cr.y-cr.x)*step(.55,m);var c=mix(vec3f(.47,.44,.385),vec3f(.60,.565,.50),f*.6+b.y*.4);c*=.86+.28*g;let spot=smoothstep(.72,.8,fb(p+.7,vec2f(10.),3));c*=1.-.22*spot;c=mix(vec3f(.2,.18,.15),c,b.x*(1.-.7*k));return S(c,b.x*.7+.12*g-.3*k,.84);}
 case 4:{let a=wo(p*90.,vec2f(90.));let c=mix(vec3f(.10),vec3f(.25,.24,.23),a.z*a.z)*(.7+.6*f);return S(c,.7-.6*a.x+.2*m,.82);}
 case 5:{let w=(fb(p,vec2f(5.,3.),4)-.5)*.22;let q=vec2f((p.x+w)*9.,p.y*1.6);let r=wo(vec2f(q.x,q.y+fb(p,vec2f(8.,4.),3)),vec2f(9.,2.));let fur=smoothstep(.0,.42,r.y-r.x);let st=fb(p,vec2f(64.,6.),4);let c=mix(vec3f(.085,.055,.038),mix(vec3f(.30,.205,.145),vec3f(.40,.31,.24),r.z),fur)*(.55+.9*st);return S(c,fur*.7+st*.3,.93);}
 case 6:{let r=floor(p.y*7.+(vn(p*7.,vec2f(7.))-.5)*.35);let n=vec2f(4.,7.);let y=p.y*7.+(vn(p*7.,vec2f(7.))-.5)*.35;let x=p.x*4.+h1(vec2f(wr(vec2f(r,0.),vec2f(7.)).x,2.))*.9+(vn(p*9.+3.,vec2f(9.))-.5)*.3;let id=vec2f(wr(vec2f(floor(x),0.),n).x,wr(vec2f(r,0.),vec2f(7.)).x);let q=vec2f(fract(x),fract(y));let d=min(min(q.x,1.-q.x)*1.7,min(q.y,1.-q.y));let e=smoothstep(.02,.2,d+(g-.5)*.12);var c=mix(vec3f(.40,.345,.26),vec3f(.66,.585,.455),h1(id))*(.65+.7*g);c=mix(vec3f(.17,.145,.11),c,smoothstep(.0,.35,e));return S(c,e*(.6+.25*h1(id+4.))+.2*g,.9);}
 case 7:{let st=fb(p,vec2f(3.,90.),5);return S(mix(vec3f(.27,.135,.065),vec3f(.42,.235,.125),st)*(.8+.4*f),.5+.3*st,.55+.2*st);}
 case 8:{let a=wo(p*26.,vec2f(26.));let b=wo(p*9.,vec2f(9.));return S(mix(vec3f(.085,.055,.035),vec3f(.22,.15,.095),a.z)*(.6+.8*f),.5-.45*a.x+.35*(1.-b.x),.95);}
 case 9:{let s=smoothstep(.62,.8,g);return S(vec3f(.55)*(.8+.4*f)*(1.-.35*s),.5+.06*g-.1*s,.42+.3*s+.1*f);}
 case 10:{let w=sin(p.x*1600.)*sin(p.y*1600.);return S(vec3f(.72)*(.86+.28*m),.5+.1*w+.25*m,.9);}
 default:{let a=wo(p*70.,vec2f(70.));let c=mix(vec3f(.34,.31,.265),vec3f(.56,.52,.45),a.z*.6+f*.4)*(.75+.5*m);return S(c,.5+.3*f-.2*a.x,.8);}
 }}
fn sd(p:vec2f,l:f32,w:f32)->f32{let t=clamp(p.y/l,0.,1.);return abs(p.x)-w*sqrt(max(0.,t))*pow(max(0.,1.-t),.62)*1.9+select(0.,1.,p.y<0.||p.y>l);}
fn rot(p:vec2f,a:f32)->vec2f{let c=cos(a);let s=sin(a);return vec2f(c*p.x-s*p.y,s*p.x+c*p.y);}
fn leafy(L:i32,uv:vec2f)->vec4f{
 var q=vec2f(uv.x-.5,1.-uv.y);var o=vec4f(.10,.16,.05,0.);
 if(L==12){ // a twig with many small leaves
  if(abs(q.x+.03*sin(q.y*7.))<.006&&q.y<.9){o=vec4f(.16,.11,.07,1.);}
  for(var i=0;i<30;i++){let k=f32(i);let r=h2(vec2f(k,4.));let t=.06+.84*k/30.;let s=select(-1.,1.,i%2==0);let b=vec2f(s*(.02+.26*r.x*sin(3.14*min(1.,t*.9+.12))),t-.05+.06*r.y);var d=rot(q-b,s*(.5+.9*r.y));let l=.135+.06*r.x;
   if(sd(d,l,.036)<0.){let v=d.y/l;let rib=smoothstep(.0045,.001,abs(d.x))+.35*smoothstep(.2,.0,abs(fract((v*7.-abs(d.x)*38.))-.5));let c=mix(vec3f(.085,.155,.038),vec3f(.19,.27,.07),r.y*.75+.25*v);o=vec4f(c*(.85+.3*rib)*(1.-.2*step(0.,d.x)),1.);}}
 }else if(L==13){ // a flat conifer spray
  for(var i=0;i<13;i++){let t=.04+.9*f32(i)/13.;let l=(1.-t)*.40+.07;for(var j=0;j<2;j++){let s=f32(j)*2.-1.;var d=rot(q-vec2f(0.,t),s*1.02);if(d.y>0.&&d.y<l){let w=.030*(1.-.5*d.y/l);let n=abs(fract(d.y*58.+abs(d.x)*26.)-.5);if(abs(d.x)<w&&n<.30){o=vec4f(mix(vec3f(.030,.085,.050),vec3f(.085,.17,.085),d.y/l)*(.75+.6*h1(vec2f(f32(i),f32(j)))),1.);}if(abs(d.x)<.004){o=vec4f(.13,.09,.055,1.);}}}}
 }else if(L==14){ // blossoms over a few leaves; white here, coloured by the plant
  for(var i=0;i<12;i++){let r=h2(vec2f(f32(i),8.));let d=rot(q-vec2f((r.x-.5)*.5,.02+.3*r.y),(r.x-.5)*2.4);if(sd(d,.30,.05)<0.){o=vec4f(mix(vec3f(.07,.13,.035),vec3f(.15,.23,.07),r.y),.9);}if(abs(q.x-(r.x-.5)*.7*q.y)<.005&&q.y<.75){o=vec4f(.11,.17,.06,.9);}}
  for(var i=0;i<11;i++){let r=h2(vec2f(f32(i),31.));let b=vec2f((r.x-.5)*.72,.48+.4*r.y);let d=q-b;let a=atan2(d.y,d.x);let R=.085+.035*r.x;let e=length(d);if(e<R*(.72+.28*abs(cos(a*2.5+r.x*6.)))){o=vec4f(vec3f(.92)*(.62+.45*e/R)*(.85+.15*cos(a*5.)),1.);if(e<R*.22){o=vec4f(.75,.48,.08,.9);}}}
 }else{for(var i=0;i<22;i++){let r=h2(vec2f(f32(i),13.));let x=(r.x-.5)*.5;let k=(r.y-.5)*.75;let t=q.y/(.55+.43*r.x);if(t<1.&&abs(q.x-x-k*t*t)<.014*(1.-t)+.002){o=vec4f(mix(vec3f(.08,.13,.035),vec3f(.27,.33,.11),t)*(.7+.5*r.y),1.);}}}
 return o;}
struct O{@location(0) a:vec4f,@location(1) b:vec4f}
@fragment fn fs(v:V)->O{let L=i32(u.layer);
 if(L>11){let c=leafy(L,v.uv);return O(vec4f(sqrt(c.rgb),c.a),vec4f(.5,.5,.62,1.));}
 let s=surf(L,v.uv);let e=1./u.a;let x=surf(L,v.uv+vec2f(e,0.)).h-surf(L,v.uv-vec2f(e,0.)).h;let y=surf(L,v.uv+vec2f(0.,e)).h-surf(L,v.uv-vec2f(0.,e)).h;let n=normalize(vec3f(-x*u.b,y*u.b,1.));
 return O(vec4f(sqrt(s.c),s.h),vec4f(n.xy*.5+.5,s.r,clamp(.45+.75*s.h,0.,1.)));}
`;
export const MIP=/*wgsl*/`
@group(0) @binding(0) var t:texture_2d<f32>; @group(0) @binding(1) var s:sampler;
struct V{@builtin(position) p:vec4f,@location(0) uv:vec2f}
@vertex fn vs(@builtin(vertex_index) i:u32)->V{let q=vec2f(f32((i<<1u)&2u),f32(i&2u));return V(vec4f(q*2.-1.,0.,1.),vec2f(q.x,1.-q.y));}
@fragment fn fs(v:V)->@location(0) vec4f{return textureSampleLevel(t,s,v.uv,0.);}
`;
export async function textures(dev,N=2048){
 const mips=Math.log2(N)+1,usage=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING,mk=()=>dev.createTexture({size:[N,N,LAYERS.length],mipLevelCount:mips,format:'rgba8unorm',usage}),A=mk(),B=mk();
 const m=dev.createShaderModule({code:TEX}),q=dev.createShaderModule({code:MIP}),pipe=dev.createRenderPipeline({layout:'auto',vertex:{module:m},fragment:{module:m,targets:[{format:'rgba8unorm'},{format:'rgba8unorm'}]}}),mp=dev.createRenderPipeline({layout:'auto',vertex:{module:q},fragment:{module:q,targets:[{format:'rgba8unorm'}]}}),smp=dev.createSampler({magFilter:'linear',minFilter:'linear'});
 const bump=[9,7,11,8,4,10,12,3,7,1.5,2,4];
 for(let l=0;l<LAYERS.length;l++){const ub=dev.createBuffer({size:16,usage:64|8});dev.queue.writeBuffer(ub,0,new Float32Array([l,N,(bump[l]||1)*N/2048,0]));const e=dev.createCommandEncoder(),view=(T,i)=>T.createView({dimension:'2d',baseArrayLayer:l,arrayLayerCount:1,baseMipLevel:i,mipLevelCount:1});
  let p=e.beginRenderPass({colorAttachments:[A,B].map(T=>({view:view(T,0),loadOp:'clear',storeOp:'store'}))});p.setPipeline(pipe);p.setBindGroup(0,dev.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ub}}]}));p.draw(3);p.end();
  for(const T of[A,B])for(let i=1;i<mips;i++){p=e.beginRenderPass({colorAttachments:[{view:view(T,i),loadOp:'clear',storeOp:'store'}]});p.setPipeline(mp);p.setBindGroup(0,dev.createBindGroup({layout:mp.getBindGroupLayout(0),entries:[{binding:0,resource:view(T,i-1)},{binding:1,resource:smp}]}));p.draw(3);p.end()}
  dev.queue.submit([e.finish()]);await dev.queue.onSubmittedWorkDone()}
 return[A,B]}
