// Speed you can see: how fast every drone part crosses the picture, motion blur made from that, and the hot and misty things around a drone (jets, smoke, vapour, sparks, glare, bent air).
import { HEAD, FULL, INST } from './shaders.js';
export const JETS = 4, BITS = 700, KIND = { smoke: 0, ribbon: 1, cone: 2, jet: 3, glare: 4, spark: 5 };
// ---- 1. where each drone part was one picture ago, against where it is now
export const MOVE = HEAD + INST + /* wgsl */`
@group(0) @binding(2) var<storage,read> was:array<Inst>; @group(0) @binding(3) var<uniform> lo:vec4u; @group(0) @binding(4) var dt:texture_depth_2d;
struct O{ @builtin(position) p:vec4f, @location(0) a:vec4f, @location(1) b:vec4f };
fn clip(w:vec3f)->vec4f{ let e=w-g.eye.xyz; return vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz)); }
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@builtin(instance_index) i:u32)->O{ var o:O; let c=clip(place(v,inst[i])); o.a=c; o.b=g.pvp*vec4f(place(v,was[i-lo.x]),1.); o.p=c; o.p.x+=g.jit.x*c.w; o.p.y+=g.jit.y*c.w; return o; }
@fragment fn fs(o:O)->@location(0) vec4f{ let d=textureLoad(dt,vec2i(o.p.xy),0); if(o.p.z<d*.9985){ discard; } if(o.b.w<=.05||g.misc.w>.5){ return vec4f(0.,0.,0.,1.); } return vec4f((o.b.xy/o.b.w-o.a.xy/o.a.w)*vec2f(.5,-.5),0.,1.); }`;
const R = /* wgsl */`
struct Jet{ a:vec4f, b:vec4f, c:vec4f }; // start and width, end and power, colour
struct K{ k:vec4f, size:vec4f, jets:array<Jet,4> }; // shutter, how many jets, bent air
`;
// ---- 2. the picture itself: bent air, blur, and the light a jet throws on what is near it
export const BLUR = HEAD + FULL + R + /* wgsl */`
@group(0) @binding(1) var<uniform> q:K; @group(0) @binding(2) var t:texture_2d<f32>; @group(0) @binding(3) var dt:texture_depth_2d; @group(0) @binding(4) var mv:texture_2d<f32>; @group(0) @binding(5) var ga:texture_2d<f32>; @group(0) @binding(6) var gn:texture_2d<f32>; @group(0) @binding(7) var ls:sampler; @group(0) @binding(8) var nt:texture_3d<f32>; @group(0) @binding(9) var ns:sampler;
fn px(uv:vec2f)->vec2i{ return clamp(vec2i(uv*g.res.xy),vec2i(0),vec2i(g.res.xy)-1); }
fn trim(v:vec2f)->vec2f{ let a=vec2f(g.res.x/g.res.y,1.); let l=length(v*a); return v*min(1.,.055/max(l,1e-6)); }
// how far this spot travels while the shutter is open; z is 1 on the drone
fn go(uv:vec2f)->vec3f{ let c=px(uv); let m=textureLoad(mv,c,0); if(m.a>.5){ return vec3f(trim(m.xy*q.k.x),1.); } let d=max(textureLoad(dt,c,0),g.res.w/30000.); let w=g.eye.xyz+rayAt(uv+g.jit.xy*vec2f(.5,-.5))*(g.res.w/d); let p=g.pvp*vec4f(w,1.); if(p.w<=.05||g.misc.w>.5){ return vec3f(0.); } return vec3f(trim(((p.xy/p.w)*vec2f(.5,-.5)+.5-uv)*q.k.x),0.); }
fn closest(rd:vec3f,j:Jet,far:f32)->vec3f{ // nearest point of the line of sight to the jet: gap, depth, how far along
  let u=j.b.xyz+(j.b.xyz-j.a.xyz)*far-j.a.xyz; let o=g.eye.xyz-j.a.xyz; let a=dot(rd,rd); let b=dot(rd,u); let c=dot(u,u); let d=dot(rd,o); let e=dot(u,o); let s=clamp((a*e-b*d)/max(a*c-b*b,1e-5),0.,1.); let z=max((b*s-d)/a,.05); return vec3f(length(o+rd*z-u*s),z,s); }
@fragment fn fs(v:V)->@location(0) vec4f{ var uv=v.uv; let aspect=g.res.x/g.res.y; let z0=g.res.w/max(textureLoad(dt,px(uv),0),1e-7); let rd=g.fwd.xyz+g.right.xyz*(uv.x*2.-1.)+g.up.xyz*(1.-uv.y*2.);
  // hot air behind a jet bends what is seen through it
  for(var i=0u;i<u32(q.k.y);i++){ let j=q.jets[i]; let h=closest(rd,j,1.6); if(z0<h.y){continue;} let wide=j.a.w*(2.6+5.*h.z); let k=smoothstep(wide,0.,h.x)*j.b.w*smoothstep(0.,.12,h.z)*(1.-h.z*.6)*q.k.z*smoothstep(1.5,6.5,h.y); if(k<=.001){continue;} let w=g.eye.xyz+rd*h.y; let f=1./max(j.a.w*9.,.3); let dir=normalize(j.b.xyz-j.a.xyz); let s=textureSampleLevel(nt,ns,(w-dir*g.eye.w*9.)*f*.35,0.)+textureSampleLevel(nt,ns,(w-dir*g.eye.w*14.)*f*.9,0.)*.5; let o=(s.zw-.75*.5*2.*.98)*k*j.a.w*.85/h.y; let to=uv+vec2f(o.x/aspect,o.y); if(g.res.w/max(textureLoad(dt,px(to),0),1e-7)>h.y){ uv=to; } }
  let own=go(uv); let me=own.xy; var top=vec2f(0.); var tl=0.; let j=ign(v.p.xy);
  if(own.z<.5){ for(var i=0;i<8;i++){ let a=(f32(i)+j)*.7854; let r=select(.010,.024,(i&1)==1); let m=textureLoad(mv,px(uv+vec2f(cos(a)/aspect,sin(a))*r),0); if(m.a>.5){ let o=trim(m.xy*q.k.x); let l=length(o); if(l>tl){ tl=l; top=o; } } } }
  var col=vec3f(0.); var ws=0.; let full=vec2f(textureDimensions(t)); let l0=length(me*full);
  if(max(l0,length(top*full))<.6){ col=textureSampleLevel(t,ls,uv,0.).rgb; } else { let n=i32(clamp(max(l0,length(top*full))*.4,6.,14.)); let two=tl>0.0008;
    for(var i=0;i<n;i++){ let s=(f32(i)+j)/f32(n)-.5; let w2=two&&(i&1)==1; let way=select(me,top,w2); let at=uv+way*s; if(any(at<vec2f(0.))||any(at>vec2f(1.))){continue;} let m=textureLoad(mv,px(at),0); var w=1.; if(own.z<.5&&m.a>.5){ let his=length(trim(m.xy*q.k.x)); w=1.-smoothstep(his*.5-.0006,his*.5+.0006,length(way*s)); w*=step(.0008,his); } let c=min(textureSampleLevel(t,ls,at,0.).rgb,vec3f(24.)); let e=w/(1.+dot(c,vec3f(.03))); col+=c*e; ws+=e; }
    if(ws>0.){ col/=ws; } else { col=textureSampleLevel(t,ls,uv,0.).rgb; } }
  // the jet lights the ground, the walls and the drone
  let c=px(uv); let d=textureLoad(dt,c,0); if(d>0.&&q.k.y>0.){ let ray=g.fwd.xyz+g.right.xyz*(uv.x*2.-1.)+g.up.xyz*(1.-uv.y*2.); let p=g.eye.xyz+ray*(g.res.w/d); let A=textureLoad(ga,c,0).rgb; let N=textureLoad(gn,c,0); let nn=normalize(N.xyz); let V=normalize(ray); let rr=reflect(V,nn);
    for(var i=0u;i<u32(q.k.y);i++){ let J=q.jets[i]; let u=J.b.xyz-J.a.xyz; let s=clamp(dot(p-J.a.xyz,u)/dot(u,u),.12,.75); let L=J.a.xyz+u*s-p; let r2=dot(L,L); if(r2>420.){continue;} let l=L/sqrt(r2); let fall=J.b.w*(1.-r2/420.)*(1.-r2/420.); let flick=.86+.14*sin(g.eye.w*61.+sin(g.eye.w*37.)*3.); let size=J.a.w*J.a.w*340.; col+=A*J.c.rgb*max(dot(nn,l),0.)*fall*flick*size/(r2+.35)*.24;
      let w=dot(rr,L); if(w>0.){ let gap=length(L-rr*w); let blur=w*(N.w*N.w*.9+.02)+J.a.w; col+=J.c.rgb*exp(-gap*gap/(blur*blur))*fall*flick*(J.a.w*J.a.w)/(blur*blur)*5.*(.05+.95*pow(1.-max(dot(nn,-V),0.),5.)); } } }
  return vec4f(max(col,vec3f(0.)),1.); }`;
// ---- 3. everything with no hard edge, one flat card each, worked out inside the card
export const MIST = HEAD + R + /* wgsl */`
struct B{ a:vec4f, b:vec4f, c:vec4f, d:vec4f }; // place and size, second place and size, colour and strength, [kind, number of its own, age, strength at the second end]
@group(0) @binding(1) var<uniform> q:K; @group(0) @binding(2) var<storage,read> bits:array<B>; @group(0) @binding(3) var dt:texture_depth_2d; @group(0) @binding(4) var nt:texture_3d<f32>; @group(0) @binding(5) var ns:sampler; @group(0) @binding(6) var sm:texture_depth_2d_array; @group(0) @binding(7) var sc:sampler_comparison;
struct O{ @builtin(position) p:vec4f, @location(0) uv:vec2f, @location(1) @interpolate(flat) i:u32, @location(2) @interpolate(flat) lit:f32 };
fn clip(w:vec3f)->vec4f{ let e=w-g.eye.xyz; return vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz)); }
fn deep(uv:vec2f)->f32{ return g.res.w/max(textureLoad(dt,clamp(vec2i(uv*g.res.xy),vec2i(0),vec2i(g.res.xy)-1),0),1e-7); }
fn sunny(p:vec3f)->f32{ let a=g.sh0*vec4f(p,1.); if(all(abs(a.xy)<vec2f(.97))){ return textureSampleCompareLevel(sm,sc,a.xy*vec2f(.5,-.5)+.5,0,a.z-.0003); } let b=g.sh1*vec4f(p,1.); if(all(abs(b.xy)<vec2f(.97))){ return textureSampleCompareLevel(sm,sc,b.xy*vec2f(.5,-.5)+.5,1,b.z-.0004); } return 1.; }
@vertex fn vs(@builtin(vertex_index) k:u32,@builtin(instance_index) i:u32)->O{ var o:O; let b=bits[i]; let c=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,-1.),vec2f(1.,1.),vec2f(-1.,1.))[k]; let kind=u32(b.d.x); let R=normalize(g.right.xyz); let U=normalize(g.up.xyz); var w=b.a.xyz; o.uv=c; o.i=i; o.lit=1.;
  if(kind==0u||kind==2u){ let s=b.a.w*select(1.,2.5,kind==2u); w+=(R*c.x+U*c.y)*s; o.lit=(sunny(b.a.xyz)+sunny(b.a.xyz+vec3f(0.,b.a.w*.7,0.))+sunny(b.a.xyz+g.sun.xyz*b.a.w))/3.; }
  else if(kind==4u){ let m=clip(b.a.xyz); let at=m.xy/m.w*vec2f(.5,-.5)+.5; var see=0.; for(var y=-1;y<=1;y++){ for(var x=-1;x<=1;x++){ see+=step(m.w-b.a.w*1.5,deep(at+vec2f(f32(x),f32(y))*.004)); } } o.lit=see/9.*step(.3,m.w); w+=(R*c.x*b.b.x+U*c.y)*b.b.w; }
  else { let e=mix(b.a.xyz,b.b.xyz,c.y*.5+.5); let u=b.b.xyz-b.a.xyz; var side=cross(u,e-g.eye.xyz); let l=length(side); side=select(R,side/max(l,1e-6),l>1e-4*length(u)); w=e+side*c.x*mix(b.a.w,b.b.w,c.y*.5+.5); if(kind==1u){ o.lit=sunny(e); }
    if(kind==3u){ let mid=(b.a.xyz+b.b.xyz)*.5; let h=length(u)*.5+b.a.w*3.; w=mid+(R*c.x+U*c.y)*h; } }
  var p=clip(w); if(kind==3u||kind==2u){ let m=clip(select((b.a.xyz+b.b.xyz)*.5,b.a.xyz,kind==2u)); if(m.w<.3){ p.w=-1.; } } o.p=p; return o; }
// light from the sun and the sky on mist
fn white(l:f32)->vec3f{ return g.sunc.rgb*g.sun.w*.30*l+vec3f(.115,.165,.215)*g.sunc.w*mix(2.6,1.35,smoothstep(.6,1.3,g.sunc.w)); }
fn span(o:vec3f,d:vec3f,u:vec3f,L:f32,r:f32)->vec2f{ let a=d-u*dot(d,u); let b=o-u*dot(o,u); let A=max(dot(a,a),1e-6); let B=dot(a,b); let D=B*B-A*(dot(b,b)-r*r); if(D<=0.){ return vec2f(1.,0.); } let s=sqrt(D); let du=dot(d,u); let k=select(du,1e-5,abs(du)<1e-5); let t0=-dot(o,u)/k; let t1=(L-dot(o,u))/k; return vec2f(max(max((-B-s)/A,min(t0,t1)),.05),min((-B+s)/A,max(t0,t1))); }
@fragment fn fs(o:O)->@location(0) vec4f{ let b=bits[o.i]; let kind=u32(b.d.x); let uv=o.p.xy/q.size.xy; let z=deep(uv); let T=g.eye.w; let rd=g.fwd.xyz+g.right.xyz*(uv.x*2.-1.)+g.up.xyz*(1.-uv.y*2.); let me=1./o.p.w; let j=ign(o.p.xy);
  if(kind==0u){ // smoke: a ball of thin cloud, lit from the sun's side
    let r2=dot(o.uv,o.uv); if(r2>=1.){ discard; } let h=sqrt(1.-r2); let R=normalize(g.right.xyz); let U=normalize(g.up.xyz); let F=normalize(g.fwd.xyz); let n=R*o.uv.x+U*o.uv.y-F*h; let s=vec3f(b.d.y*.37,b.d.y*.71-b.d.z*.10,b.d.y*.13); let k=textureSampleLevel(nt,ns,n*.17+s,0.); let f=textureSampleLevel(nt,ns,n*.44+s*1.7,0.); let puff=k.x*.30+k.y*.34+f.y*.20+f.z*.16; let body=smoothstep(0.,1.25,h*h*1.35+(puff-.5)*2.5-.16-b.d.z*.22)*smoothstep(0.,.5,h); let soft=clamp((z-me+b.a.w*.35)/(b.a.w*.9),0.,1.)*smoothstep(.4,1.6,me); let al=body*b.c.a*soft; let nn=normalize(n+(vec3f(f.x,f.y,k.z)-.5)*1.5); let lit=(dot(nn,g.sun.xyz)*.5+.5); var col=b.c.rgb*(g.sunc.rgb*g.sun.w*.30*o.lit*(lit*lit*1.15+.12)+vec3f(.115,.165,.215)*g.sunc.w*(1.05+.55*nn.y));
    for(var i=0u;i<u32(q.k.y);i++){ let J=q.jets[i]; let L=mix(J.a.xyz,J.b.xyz,.35)-(b.a.xyz+n*b.a.w*.6); col+=b.c.rgb*J.c.rgb*J.b.w*J.a.w*J.a.w*70./(dot(L,L)+.5); } return vec4f(col*al,al); }
  if(kind==1u||kind==5u){ let y=o.uv.y*.5+.5; let x=o.uv.x; let soft=clamp((z-me)/.15,0.,1.); var k=exp(-x*x*4.5)*(1.-x*x)*mix(b.c.a,b.d.w,y)*soft; if(kind==5u){ return vec4f(b.c.rgb*k,0.); } k*=smoothstep(.5,3.,me); return vec4f(b.c.rgb*white(o.lit)*k,k); }
  if(kind==4u){ let r=length(o.uv); let round=exp(-r*r*26.)*.55+exp(-r*7.)*.18; let bar=exp(-abs(o.uv.x)*4.2)*exp(-o.uv.y*o.uv.y*5200.)*.75; let k=(select(round,bar,b.b.x>1.5))*(1.-smoothstep(.75,1.,max(abs(o.uv.x),abs(o.uv.y))))*o.lit*b.c.a; return vec4f(b.c.rgb*k,0.); }
  if(kind==3u){ // a jet: a bright core that pinches into diamonds, inside a ragged coloured sheath
    let ax=b.b.xyz-b.a.xyz; let L=length(ax); let u=ax/L; let ro=g.eye.xyz-b.a.xyz; let r=b.a.w; let s=span(ro,rd,u,L,r*2.2); let t1=min(s.y,z); if(t1<=s.x){ discard; } let n=22; let st=(t1-s.x)/f32(n); let dl=st*length(rd); let e1=normalize(cross(u,vec3f(.13,1.,.07))); let e2=cross(u,e1); var sum=vec3f(0.); let cell=r*3.1;
    for(var i=0;i<n;i++){ let p=ro+rd*(s.x+st*(f32(i)+j)); let a=dot(p,u); let x=a/L; let q2=p-u*a; let nz=textureSampleLevel(nt,ns,vec3f(dot(q2,e1),dot(q2,e2),a*.45-T*7.)*(.16/r)+b.d.y,0.); let wob=(nz.x-.5)*x*1.5; let w=r*(1.+.55*smoothstep(0.,.25,x)-.75*x)*(1.+wob); let k=length(q2)/max(w,1e-3); let end=pow(max(1.-x,0.),1.4)*smoothstep(-.01,.02,x);
      let sheath=exp(-k*k*2.6)*end*(.55+.9*nz.y); let ph=fract(a/cell); let tri=1.-abs(ph*2.-1.); let dia=smoothstep(.16,0.,length(q2)/r-tri*.62)*smoothstep(.15,.95,tri)*exp(-a/cell*.42)*step(0.,a); let core=exp(-k*k*9.)*exp(-x*3.4)*end; sum+=(b.c.rgb*sheath*1.0+mix(b.c.rgb,vec3f(1.,.92,.86),.72)*(dia*5.+core*2.1)*vec3f(1.))*dl/r; }
    return vec4f(sum*b.c.a*2.6,0.); }
  // the vapour cone: a thin skirt of cloud thrown out around the body
  let u=normalize(b.b.xyz); let r=b.a.w; let L=r*1.15; let ro=g.eye.xyz-(b.a.xyz+u*L*.45); let bk=-u; let s=span(ro,rd,bk,L,r*1.35); let t1=min(s.y,z); if(t1<=s.x){ discard; } let n=22; let st=(t1-s.x)/f32(n); var al=0.; let e1=normalize(cross(u,vec3f(.13,1.,.07))); let e2=cross(u,e1);
  for(var i=0;i<n;i++){ let p=ro+rd*(s.x+st*(f32(i)+j)); let a=dot(p,bk); let x=a/L; let q2=p-bk*a; let h=length(q2); let shell=r*(.16+.80*pow(max(x,0.),.75)); let nz=textureSampleLevel(nt,ns,vec3f(q2.x,q2.y,q2.z)*(.42/r)+vec3f(0.,T*.9,x*.25-T*1.6),0.); let k=(h-shell)/(r*(.05+.10*x)); al+=exp(-k*k)*smoothstep(0.,.25,x)*smoothstep(1.,.78,x+(nz.y-.5)*.5)*(.35+1.1*nz.x)*st*length(rd)/r; }
  let k=(1.-exp(-al*1.5))*b.c.a*smoothstep(.6,2.,me); return vec4f(white(o.lit)*k,k); }`;
