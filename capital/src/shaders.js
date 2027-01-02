// All picture-making lives here. World units are metres, y is up.
export const HEAD = /* wgsl */`
struct G { vp:mat4x4f, pvp:mat4x4f, sh0:mat4x4f, sh1:mat4x4f, eye:vec4f, right:vec4f, up:vec4f, fwd:vec4f, sun:vec4f, sunc:vec4f, fog:vec4f, look:vec4f, res:vec4f, jit:vec4f, ship:vec4f, misc:vec4f, pil:vec4f, wall:vec4f, art:vec4f, tex:vec4f, vol:vec4f };
@group(0) @binding(0) var<uniform> g:G;
fn ign(p:vec2f)->f32{ let q=p+5.588238*(g.res.z%64.); return fract(52.9829189*fract(dot(q,vec2f(.06711056,.00583715)))); }
fn hash(n:f32)->f32{ return fract(sin(n*12.9898)*43758.5453); }
fn hash2(p:vec2f)->f32{ return fract(sin(dot(p,vec2f(127.1,311.7)))*43758.5453); }
fn rayAt(uv:vec2f)->vec3f{ let n=vec2f(uv.x*2.-1.,1.-uv.y*2.)-g.jit.xy; return g.fwd.xyz+g.right.xyz*n.x+g.up.xyz*n.y; }
`;
export const FULL = /* wgsl */`
struct V{ @builtin(position) p:vec4f, @location(0) uv:vec2f };
@vertex fn vs(@builtin(vertex_index) i:u32)->V{ var o:V; let q=vec2f(f32((i<<1u)&2u),f32(i&2u)); o.p=vec4f(q*2.-1.,0.,1.); o.uv=vec2f(q.x,1.-q.y); return o; }
`;
export const INST = /* wgsl */`
struct Inst{ a:vec4f, b:vec4f, c:vec4f };
@group(0) @binding(1) var<storage,read> inst:array<Inst>;
fn rot(p:vec3f,a:f32)->vec3f{ let c=cos(a); let s=sin(a); return vec3f(p.x*c+p.z*s,p.y,p.z*c-p.x*s); }
// The drone carries its lean where other things carry their size: pitch, roll, and spin for the rotors.
fn lean(v:vec3f,I:Inst)->vec3f{ var q=rot(v,I.b.z); if((u32(I.b.w)&512u)!=0u){ q=vec3f(v.xy,v.z*I.b.z); } let a=vec2f(cos(I.b.x),sin(I.b.x)); let b=vec2f(cos(I.b.y),sin(I.b.y)); let r=vec3f(q.x*b.x-q.y*b.y,q.x*b.y+q.y*b.x,q.z); return rot(vec3f(r.x,r.y*a.x-r.z*a.y,r.y*a.y+r.z*a.x),I.a.w); }
// A thing knocked over or bent (cardboard.js) carries yaw, pitch and roll in one number, 256 steps each.
fn spin(v:vec3f,I:Inst)->vec3f{ let k=u32(I.a.w); let T=6.2831853/256.; let fine=(u32(I.b.w)&2048u)!=0u; let S=select(T,T/16.,fine); let o=select(0.,128.,fine); let y=f32(k&255u)*T; let x=(f32((k>>8u)&255u)-o)*S; let z=(f32((k>>16u)&255u)-o)*S; let a=vec3f(v.x*cos(z)-v.y*sin(z),v.x*sin(z)+v.y*cos(z),v.z); return rot(vec3f(a.x,a.y*cos(x)-a.z*sin(x),a.y*sin(x)+a.z*cos(x)),y); }
fn treeYaw(I:Inst)->f32{ return f32(u32(I.a.w)&1023u)*.00613592315; }
fn turnN(n:vec3f,I:Inst)->vec3f{ if((u32(I.b.w)&1024u)!=0u){ return spin(n,I); } if((u32(I.b.w)&4194304u)!=0u){ return rot(n,treeYaw(I)); } return rot(n,I.a.w); }
fn place(v:vec3f,I:Inst)->vec3f{ if((u32(I.b.w)&256u)!=0u){ return lean(v,I)+I.a.xyz; } if((u32(I.b.w)&1024u)!=0u){ return spin(v*I.b.xyz,I)+I.a.xyz; }
  let f=u32(I.b.w); let m=f&15u; let t=g.eye.w; var u=v; let up=m==6u&&abs(v.x)>.405&&fract(I.c.w*(53.+sign(v.x)*9.))<.34;
  if(up){ u.y=1.60-v.y+.03*sin(t*(3.+I.c.w*3.)+I.c.w*60.); u.z=-v.z; u.x=v.x*(1.+.10*(u.y-.8)/.36); } var p=u*I.b.xyz;
  if(m==10u){ p.x+=sin(t*.23+I.c.w*90.)*9.; p.z+=cos(t*.19+I.c.w*70.)*9.; p.y-=(t*(.6+I.c.w))%30.; }
  if(m==6u){ p.x+=sin(t*1.3+I.c.w*40.)*.05*v.y; p.y*=.94+.12*hash(I.c.w*7.1); }
  if(m!=6u&&m!=8u&&m!=10u&&m!=14u&&!(I.b.x==1.&&I.b.y==1.&&I.b.z==1.)&&m!=13u&&m!=3u){ let e=fract(I.c.w*7.313+dot(I.b.xyz,vec3f(.617,.291,.473))); p+=u*vec3f(.03,.01,.03)*e; }
  if(m==8u){ p.z+=(sin(t*1.1+v.y*5.+I.c.w*9.)*.9+sin(t*2.3+v.y*11.+v.x*3.)*.35)*(1.-v.y)*I.b.x*.09; }
  if((f&4194304u)!=0u){
    let bits=u32(I.a.w);
    let tip=(vec2f(f32((bits>>10u)&127u),f32((bits>>17u)&127u))-64.)*.0008;
    let height=clamp(v.y,0.,1.);
    let flex=height*height*(1.5-.5*height);
    let delta=tip*I.b.y*flex;
    return rot(p,treeYaw(I))+I.a.xyz+vec3f(delta.x,0.,delta.y);
  }
  p=rot(p,I.a.w)+I.a.xyz; if((f&32u)!=0u){ p+=g.ship.xyz; } return p; }
`;
export const SHADOW = HEAD + INST + /* wgsl */`
@group(0) @binding(2) var<uniform> which:vec4f;
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@builtin(instance_index) i:u32)->@builtin(position) vec4f{ let w=vec4f(place(v,inst[i]),1.); if(which.x<.5){ return g.sh0*w; } return g.sh1*w; }
`;
// ---------- bounced light: the city drawn small from the sun, then a grid of points that collects what sunlit faces throw back ----------
export const SUNSEE = HEAD + INST + /* wgsl */`
@group(0) @binding(2) var<uniform> sv:mat4x4f;
struct O{ @builtin(position) p:vec4f, @location(0) n:vec3f, @location(1) @interpolate(flat) i:u32, @location(2) y:f32 };
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@builtin(instance_index) i:u32)->O{ var o:O; let I=inst[i]; let w=place(v,I); o.p=sv*vec4f(w,1.); o.n=turnN(normalize(n/max(I.b.xyz,vec3f(.001))),I); if((u32(I.b.w)&15u)==13u){ o.n=vec3f(0.,1.,0.); } o.i=i; o.y=w.y; return o; }
struct F{ @location(0) a:vec4f, @location(1) n:vec4f };
@fragment fn fs(o:O)->F{ let I=inst[o.i]; let m=u32(I.b.w)&15u; let n=normalize(o.n); var c=I.c.rgb*.85; if(m==13u){c=vec3f(.06);} if(m==11u||m==7u||m==10u){c=vec3f(.02);} if((m==2u||m==9u)&&n.y<.6){c*=.72;} if(m==12u&&n.y>.8&&o.y<700.){c=vec3f(.09,.10,.05);} return F(vec4f(c,1.),vec4f(n*.5+.5,1.)); }
`;
export const GATHER = /* wgsl */`
struct Q{ at:vec4f, was:vec4f, right:vec4f, up:vec4f, sun:vec4f, mid:vec4f, k:vec4f };
@group(0) @binding(0) var<uniform> q:Q; @group(0) @binding(1) var ca:texture_2d<f32>; @group(0) @binding(2) var cn:texture_2d<f32>; @group(0) @binding(3) var cd:texture_depth_2d; @group(0) @binding(4) var ls:sampler;
@group(0) @binding(5) var r0:texture_3d<f32>; @group(0) @binding(6) var g0:texture_3d<f32>; @group(0) @binding(7) var b0:texture_3d<f32>; @group(0) @binding(8) var r1:texture_storage_3d<rgba16float,write>; @group(0) @binding(9) var g1:texture_storage_3d<rgba16float,write>; @group(0) @binding(10) var b1:texture_storage_3d<rgba16float,write>;
fn h3(p:vec3f)->f32{ return fract(sin(dot(p,vec3f(12.9898,78.233,37.719)))*43758.5453); }
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){ let N=vec3f(48.,20.,48.); if(any(vec3f(id)>=N)){return;} let x=q.at.xyz+(vec3f(id)+.5)*q.at.w; let size=f32(textureDimensions(ca).x); let R=q.k.x; let reach=q.at.w*5.; let me=vec3f(dot(x,q.right.xyz),dot(x,q.up.xyz),dot(x,q.sun.xyz));
  var sr=vec4f(0.); var sg=vec4f(0.); var sb=vec4f(0.); let spin=fract(h3(vec3f(id))+q.k.y*.618034); let lift=fract(h3(vec3f(id.zxy)+7.)+q.k.y*.7548777);
  for(var i=0;i<48;i++){ let u=(f32(i)+lift)/48.; let a=f32(i)*2.39996+spin*6.28318; let l=me.xy+vec2f(cos(a),sin(a))*u*reach; let c=vec2f(l.x-q.mid.x,l.y-q.mid.y)/R; if(any(abs(c)>vec2f(.995))){continue;} let t=vec2i((c*vec2f(.5,-.5)+.5)*size); let d=textureLoad(cd,t,0); if(d>=1.){continue;}
    let z=q.mid.z-(d*18000.-9000.); let p=q.right.xyz*l.x+q.up.xyz*l.y+q.sun.xyz*z; let n=textureLoad(cn,t,0).xyz*2.-1.; let v=x-p; let l2=dot(v,v); let w=v/sqrt(max(l2,1e-4)); let f=max(dot(n,w),0.)*6.28318*u*reach*reach/48./(3.14159*max(l2,q.at.w*q.at.w*.36))*smoothstep(reach*reach*2.2,reach*reach*.6,l2); if(f<=0.){continue;} let C=textureLoad(ca,t,0).rgb*f; let y=vec4f(.25,-w*.5); sr+=y*C.r; sg+=y*C.g; sb+=y*C.b; }
  let o=(x-q.was.xyz)/q.was.w/N; let keep=select(0.,q.k.z,all(o>vec3f(.01))&&all(o<vec3f(.99)));
  textureStore(r1,id,mix(sr,textureSampleLevel(r0,ls,o,0.),keep)); textureStore(g1,id,mix(sg,textureSampleLevel(g0,ls,o,0.),keep)); textureStore(b1,id,mix(sb,textureSampleLevel(b0,ls,o,0.),keep)); }`;
// ---------- solid things: writes colour, surface direction, roughness and glow ----------
export const GEO = HEAD + INST + /* wgsl */`
@group(0) @binding(2) var nt:texture_3d<f32>;
@group(0) @binding(3) var ns:sampler;
@group(0) @binding(7) var signs:texture_2d<f32>;
@group(0) @binding(4) var ta:texture_2d_array<f32>; @group(0) @binding(5) var tb:texture_2d_array<f32>; @group(0) @binding(6) var tq:sampler;
struct O{ @builtin(position) p:vec4f, @location(0) w:vec3f, @location(1) n:vec3f, @location(2) l:vec3f, @location(3) ln:vec3f, @location(4) @interpolate(flat) i:u32 };
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@builtin(instance_index) i:u32)->O{ var o:O; let I=inst[i]; let w=place(v,I); let e=w-g.eye.xyz; o.p=vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz)); o.p.x+=g.jit.x*o.p.w; o.p.y+=g.jit.y*o.p.w; o.w=w; o.ln=n; o.n=turnN(normalize(n/max(I.b.xyz,vec3f(.001))),I); o.l=v*I.b.xyz; if((u32(I.b.w)&256u)!=0u){ o.n=lean(n,I); o.l=v; } o.i=i; return o; }
struct F{ @location(0) a:vec4f, @location(1) n:vec4f, @location(2) e:vec4f };
// A line that thins to its average instead of flickering when far away.
fn ln(u:f32,per:f32,w:f32,fw:f32)->f32{ let d=abs(fract(u/per-.5)-.5)*per; let k=max(fw,.0001); return clamp((w*.5+k*.5-d)/k,0.,1.)*min(1.,w/k+.15)*(1.-smoothstep(per*.35,per*.9,k)); }
// Meter-wide pixel footprints must not turn a 14 cm stripe into a white
// pavement. Integrate overlap in metres, including the along-road phase of
// dashed lines. UV gradients were captured before any material branches.
fn roadStripe(d:f32,r:f32,px:f32)->f32{
  let w=max(px,.001);
  return clamp(r+w*.5-abs(d),0.,min(2.*r,w))/w;
}
fn roadDashes(x:f32,period:f32,duty:f32,px:f32)->f32{
  let w=max(px/period,.001);
  let phase=fract(x/period);
  let ends=phase+vec2f(-.5,.5)*w;
  let integral=floor(ends)*duty+min(fract(ends),vec2f(duty));
  return clamp((integral.y-integral.x)/w,0.,1.);
}
fn bump(n:vec3f,w:vec3f,h:f32,k:f32)->vec3f{ let dx=dpdx(w); let dy=dpdy(w); let r1=cross(dy,n); let r2=cross(n,dx); let det=dot(dx,r1); var gr=sign(det)*(dpdx(h)*r1+dpdy(h)*r2); gr*=k*min(1.,abs(det)*.32/max(length(gr),1e-9)); return normalize(max(abs(det),1e-6)*n-gr); }
@fragment fn fs(o:O)->F{
  let I=inst[o.i]; let f=u32(I.b.w); let m=f&15u; let seed=I.c.w; let onShip=(f&32u)!=0u; let q=select(o.w,o.l+seed*50.,onShip);
  let far2=textureSample(nt,ns,vec3f(q.z*.9-q.x*.4,9.,q.x*.9+q.z*.4)/4300.); let r1=textureSample(nt,ns,vec3f(o.w.x/31.,g.eye.w*.03,o.w.z/31.)); let far0=textureSample(nt,ns,vec3f(q.x*.8+q.z*.6,3.,q.z*.8-q.x*.6)/613.); let n0=textureSample(nt,ns,q/170.); let n1=textureSample(nt,ns,q/23.); let n2=textureSample(nt,ns,q/3.1); let st=textureSample(nt,ns,vec3f(q.x/131.,q.y/900.+.37,q.z/131.));
  let big=n0.x*.5+n0.y*.3+n0.z*.2; let mid=n1.x*.45+n1.y*.35+n1.z*.2; let fine=n2.x*.4+n2.y*.3+n2.z*.3;
  var n=normalize(o.n); var gn=n; let fl=cross(dpdy(o.w),dpdx(o.w)); if(m==13u){ gn=fl/max(length(fl),1e-12); if(gn.y<0.){gn=-gn;} n=gn; } let an=select(abs(o.ln),vec3f(0.,1.,0.),m==13u); let rawc=(f&64u)!=0u; let ribc=(f&128u)!=0u; var uv=o.l.xy; if(an.x>.6){uv=o.l.zy;} if(an.y>.6){uv=o.l.xz;} if(m==13u){uv=o.ln.xz; if(I.c.b==8.){uv=o.w.xz;}}
  let fw=fwidth(uv); let f3w=fwidth(o.w); let far=select(max(fw.x,fw.y),max(f3w.x,max(f3w.y,f3w.z)),m==12u); let up=an.y>.6;
  // rounded edges catch light: bend the surface near a box's corners
  if((f&16u)==0u){ let hs=I.b.xyz*.5; let c=vec3f(o.l.x,o.l.y-hs.y,o.l.z); let e=hs-abs(c); let bw=clamp(far*1.6,.12,min(1.2,min(hs.x,hs.z)*.3)); var bn=vec3f(0.); if(an.x<.6){bn.x=sign(c.x)*smoothstep(bw,0.,e.x);} if(an.y<.6){bn.y=sign(c.y)*smoothstep(bw,0.,e.y);} if(an.z<.6){bn.z=sign(c.z)*smoothstep(bw,0.,e.z);} n=normalize(n+rot(bn,I.a.w)*.9); }
  var col=I.c.rgb; var rough=.8; var metal=0.; var em=vec3f(0.); var h=fine*.05;
  // photographed surfaces: which one, and how many metres it covers. They bring grain, cracks and bumps; the city keeps its own colours.
  let unit=I.b.x==1.&&I.b.y==1.&&I.b.z==1.; var tl=-1; var tm=4.; var hue=.2; if(m==1u||m==2u){tl=0;tm=5.4;} if(m==9u){ if(rawc&&!up){tl=1;tm=3.;hue=.45;}else{tl=2;tm=3.2;} } if(m==5u){tl=3;tm=2.5;hue=.4;} if(m==13u&&(I.c.b<2.5||I.c.b>3.5)){tl=4;} if(m==3u){tl=5;tm=6.;} if(m==12u){ if(gn.y+(mid-.5)*.25>.82&&o.w.y<700.){tl=7;tm=3.;}else{tl=6;tm=9.;} } if(m==15u&&unit){tl=7;tm=3.;} if(g.tex.x<.5||onShip){tl=-1;}
  // Across/along coordinates describe paint only. Their Jacobian collapses
  // on unmarked fans, so project the road albedo and bump in world metres.
  var tu=uv; if(m==13u){tu=o.w.xz;} if(m==12u){ tu=select(select(o.l.xy,o.l.zy,an.x>an.z),o.l.xz,an.y>max(an.x,an.z)); } if(!unit&&m!=13u){ tu+=vec2f(13.7,7.1)*seed; } let tX=dpdx(tu); let tY=dpdy(tu); let tw=max(length(tX),length(tY))/tm; let tk=1.-smoothstep(.12,.45,tw); var tc=vec3f(1.); var tn=vec2f(0.); var tg=0.; let flip=vec2f(1.,-1.);
  var tp=tu/tm; if(tl==5){ let s=tp*3.; let id=floor(s); tp=(floor(vec2f(hash2(id+3.7),hash2(id*1.3+9.1))*2.999)+s-id)/3.; } // every paving slab is one of nine, picked by chance
  if(tl>=0&&tk>0.){ let a=textureSampleGrad(ta,tq,tp*flip,tl,tX/tm*flip,tY/tm*flip); let avg=textureSampleLevel(ta,tq,vec2f(.5),tl,9.); let lw=vec3f(.25,.6,.15); let l=dot(a.rgb,lw)/dot(avg.rgb,lw); let r=vec2f(tu.x*.8+tu.y*.6,tu.y*.8-tu.x*.6)/(tm*5.3); let b=textureSampleGrad(ta,tq,r,tl,tX/(tm*5.3),tY/(tm*5.3)); tc=mix(vec3f(l),a.rgb/avg.rgb,hue)*mix(1.,dot(b.rgb,lw)/dot(avg.rgb,lw),select(.4,0.,tl==5)); tc=mix(vec3f(1.),tc,tk*g.tex.y); tn=(textureSampleGrad(tb,tq,tp*flip,tl,tX/tm*flip,tY/tm*flip).xy*2.-1.)*tk*g.tex.z; tg=(a.a-avg.a)*tk; }
  let early=m==1u||m==2u||m==3u||m==5u||m==9u; if(early){ col*=tc; }
  if(m==1u&&(rawc||ribc)){ // raw concrete: board marks, bolt holes, pits, rust and damp; or cast in ribs
    let gy=uv.y+hash(seed*7.)*3.; let bd=ln(uv.y,.32,.05,fw.y)*select(1.,0.,up); let lift=ln(gy,3.4,.10,fw.y); let ps=hash2(floor(vec2f(uv.x/2.6,gy/3.4))+seed*13.); let pj=ln(uv.x,2.6,.05,fw.x); let near=1.-smoothstep(.02,.16,far);
    let run=smoothstep(.40,.74,st.x*.4+st.z*.3+st.w*.3)*smoothstep(.2,.66,n0.y*.6+n1.x*.4)*select(1.,.3,up); let rust=smoothstep(.60,.80,st.w*.5+n0.z*.3+n1.y*.2)*select(1.,0.,up); let hole=near*(1.-smoothstep(.05,.075,length((fract(vec2f(uv.x/1.3,gy/1.7))-.5)*vec2f(1.3,1.7))));
    let cor=select(0.,ln(uv.x,1.1,.42,fw.x),ribc&&!up); let pit=smoothstep(.68,.80,n2.z*.5+n2.w*.5)*near; col*=(.58+.50*big+.42*(mid-.5))*(1.-.13*ps)*(1.-.45*run)*(1.-.22*max(lift,pj*select(1.,0.,ribc)))*(1.-.10*bd)*(1.-.5*cor)*(1.-.55*hole)*(1.-.22*pit); col=mix(col,col*vec3f(1.32,.92,.66),rust*.6); col=mix(col,vec3f(dot(col,vec3f(.33)))*vec3f(.86,1.,.80),smoothstep(6.,0.,o.l.y)*.35*run); let foot=smoothstep(5.,0.,o.l.y)*mid*select(1.,0.,up); col*=1.-.32*foot; rough=.86-.1*run; h=fine*.07+mid*.10-bd*.02-lift*.05-cor*.24-hole*.06-pit*.05;
  } else if(m==1u){ // monumental concrete: poured slabs, water stains, soot under edges
    let pw=select(14.,9.,I.b.y<60.); let ph=select(7.,4.5,I.b.y<60.); let j=max(ln(uv.x+select(0.,pw*.5,(i32(floor(uv.y/ph))&1)==1),pw,.14,fw.x),ln(uv.y,ph,.14,fw.y)); let cell=hash2(floor(vec2f(uv.x/pw,uv.y/ph))+seed);
    let streak=smoothstep(.42,.78,st.x*.35+st.z*.35+st.w*.3)*smoothstep(.25,.7,n0.y)*select(1.,0.,up); col*=(.62+.5*big+.32*(mid-.5))*(1.-.08*cell)*(1.-.38*streak)*(1.-.45*j); rough=.80+.15*mid-.12*streak; col=mix(col,vec3f(dot(col,vec3f(.33)))*vec3f(1.06,1.,.95),.5); h=fine*.06+mid*.10-j*.10;
  } else if(m==2u||m==9u){ // offices, and the old town's plaster walls
    let old=m==9u; let band=m==2u&&rawc; let slot=m==2u&&ribc; var cw=select(4.6,3.1,old); var ch=select(4.4,3.3,old); if(band){cw=3.0;ch=3.5;} if(slot){cw=2.1;ch=3.9;} if(old){ let pv=hash(seed*41.3); cw=2.5+1.5*pv; } if(old&&rawc&&!up&&tl<0){ let br=max(ln(uv.y,.24,.035,fw.y),ln(uv.x+select(0.,.25,(i32(floor(uv.y/.24))&1)==1),.5,.03,fw.x)); col*=1.-.28*br; h=-br*.02; } col*=.68+.45*big+.3*(mid-.5); col*=1.-.35*smoothstep(.5,.75,st.x)*select(1.,0.,up); rough=.82; h=fine*.05;
    if(!up){ let flatw=(f&16u)==0u; let wide=select(I.b.x,I.b.z,an.x>.6); let cols=max(floor((wide-.5)/cw),1.); let rows=floor((I.b.y+.25)/ch); let shiftx=select(0.,cols*.5,flatw); let u=vec2f(uv.x/cw+shiftx,uv.y/ch); let id=floor(u); let fr=fract(u)-.5; var hw=select(vec2f(.25,.36),vec2f(.17+.09*hash(seed*17.7),.24+.08*hash(seed*5.9)),old); if(band){hw=vec2f(.485,.26);} if(slot){hw=vec2f(.27,.46);} let aa=max(fw/vec2f(cw,ch),vec2f(.002)); let c=clamp((hw-abs(fr))/aa+.5,vec2f(0.),vec2f(1.)); let soft=smoothstep(.35,1.3,max(aa.x,aa.y)); let whole=step(id.y+1.,rows+.01)*step(0.,uv.y)*select(1.,step(0.,id.x)*step(id.x+1.,cols+.01),flatw); let w=mix(c.x*c.y,hw.x*hw.y*4.,soft)*whole;
      let r=hash2(id+seed*91.); // homes: scattered and amber. offices: whole runs of a floor, everyone or no one
      let run=step(.87,hash2(vec2f(floor(id.x/9.),id.y)+seed*57.)); let lit=select(max(run*step(.2,r),step(select(.988,.90,band||slot),r)),step(.86,r),old); let lk=mix(lit,select(.10,.055,old),soft); let warm=mix(vec3f(1.,.72,.44),vec3f(1.,.52+.14*hash2(id*1.7+seed*13.),.24),select(0.,1.,old));
      let near=(1.-smoothstep(.02,.09,far)); let d2=hw-abs(fr); let frame=near*(1.-step(select(.022,.035,old),min(d2.x*cw/3.,d2.y*ch/3.)*1.)); let bars=near*max(1.-step(.035,abs(fr.x)*cw),select(0.,1.-step(.035,abs(fr.y-hw.y*.35)*ch),old))*select(1.,0.,slot); let reveal=near*smoothstep(hw.y-.10,hw.y,fr.y); let sill=near*step(abs(fr.x),hw.x+.03)*step(-hw.y-.05,fr.y)*step(fr.y,-hw.y)*whole; let blind=step(.62,hash2(id*1.31+seed*7.))*step(hw.y-hw.y*2.*hash2(id*2.7+seed),fr.y); let glass=mix(vec3f(.030,.038,.046),vec3f(.17,.16,.14)*(.6+.5*hash2(id+9.)),blind*.8*(1.-soft)); col=mix(col,mix(glass,vec3f(.13,.125,.115),max(frame,bars))*(1.-.6*reveal),w); col=mix(col,col*1.35+.03,sill); rough=mix(rough,mix(.12,.5,max(max(frame,bars),blind*.6)),w); em=mix(warm,vec3f(.95,.66,.38),soft)*w*lk*(1.2+2.2*hash2(id+3.))*g.misc.z*(1.-.7*max(frame,bars))*(1.-.45*blind); h-=w*.18*(1.-soft); }
  } else if(m==13u){ // roads: worn asphalt, lanes, arrows of light on wet tar; o.ln = (across, 1, along)
    let hf=I.c.r; let ln2=I.c.g; let kind=I.c.b; let ax=abs(uv.x); let near=1.-smoothstep(.3,2.,far); let patchy=hash2(floor(vec2f(o.w.x/3.4+7.,o.w.z/11.)))*step(.72,hash2(floor(vec2f(o.w.x/3.4+3.,o.w.z/11.)))); var tar=vec3f(.058,.058,.060)*(.75+.35*mid+.35*(fine-.5)*near)*(1.-.35*patchy); rough=.62+.2*fine; h=fine*.03*near; var paint=0.; let aa=max(fw.x,.01); let dash=roadDashes(uv.y,9.,.36,fw.y);
    if(kind>7.5){
      // Junctions have no single lane axis. Keep tar grain in world space
      // and put paint into the approach mesh so stripes cannot Z-fight.
      tar=vec3f(.055,.055,.057)*(.72+.42*mid+.35*(fine-.5)*near);
      let side=o.ln.y-ax; let s=uv.y;
      if(kind>11.5){
        let edgeDist=o.ln.y-max(ax,abs(s));
        let hatch=max(ln(uv.x+s,4.4,.19,fw.x+fw.y),ln(uv.x-s,4.4,.19,fw.x+fw.y));
        let border=roadStripe(edgeDist-.15,.07,max(aa,fw.y));
        tar=mix(tar,vec3f(.62,.37,.044),max(hatch,border)*(.57+.26*fine));
      }else if(kind>10.5){
        let hatch=abs(fract((s+ax*.58)/1.38)-.5)*1.38;
        let lines=(roadStripe(hatch,.078,fw.y+.58*aa))*step(.4,s)*step(s,2.5);
        paint=max(lines,roadStripe(s-2.65,.105,fw.y))*step(.3,side);
      }else if(kind>8.5){
        let wide=kind<9.5;
        let period=1.04;
        let bar=abs(fract(uv.x/period+.5)-.5)*period;
        if(wide && s>.48 && s<4.12 && side>.38){
          paint=roadDashes(uv.x+.215,period,.43/period,aa);
        }
        let stop=select(1.55,4.9,wide);
        if(uv.x < -.16 && side>.32){
          paint=max(paint,roadStripe(s-stop,.18,fw.y));
          if(!wide && s>.22 && s<1.03 && bar<.38*(s-.22)){paint=1.;}
        }
      }
      paint*=.96-.22*smoothstep(.54,.72,fine);
    }else if(kind<.5){ let wear=smoothstep(.9,.2,abs(fract(ax/3.1)-.5)*2.); tar*=1.-.16*wear; if(hf>4.){ paint=(roadStripe(abs(ax-.16),.07,aa))*.9; if(hf>7.){ paint=max(paint,(roadStripe(abs(ax-3.5),.07,aa))*dash); } } let gut=smoothstep(hf-.55,hf-.35,ax); tar=mix(tar,vec3f(.15,.148,.14),gut);
    } else if(kind<1.5){ let sh=select(1.6,.4,ln2<2.5); let k=(ax-sh)/3.6; paint=max((roadStripe(abs(ax-sh+.2),.08,aa)),(roadStripe(abs(ax-(sh+3.6*ln2)-.1),.09,aa))); if(k>.5&&k<ln2-.5){ paint=max(paint,(roadStripe(abs(fract(k-.5)-.5)*3.6,.07,aa))*dash); } tar*=1.-.2*smoothstep(.8,.2,abs(fract(k*2.)-.5)*2.); let jt=ln(uv.y,40.,.3,fw.y); tar*=1.-.6*jt;
    } else if(kind<2.5){ paint=roadDashes(ax+.55,1.1,.5,aa)*.9; } else if(kind>6.5 && kind<7.5){
      // Access lanes carry their actual half-width in the second attribute.
      let edge=o.ln.y-ax;
      tar=mix(tar*.88,vec3f(.16,.15,.14),1.-smoothstep(.18,.32,edge));
      paint=(roadStripe(abs(edge-.4),.06,aa))*.70;
      if(o.ln.y>4.){paint=max(paint,(roadStripe(ax,.065,aa))*dash*.78);}
    } else if(kind>5.5){ let nl=floor((hf-.7-ln2)/3.3); let k=(ax-ln2)/3.3; if(k>.5&&k<nl-.5){ paint=(roadStripe(abs(fract(k-.5)-.5)*3.3,.07,aa))*dash; } paint=max(paint,roadStripe(abs(ax-ln2-.18),.08,aa)); paint=max(paint,roadStripe(abs(ax-ln2-nl*3.3),.08,aa)); if(hf>12.&&k>nl-1.&&k<nl){ tar=mix(tar,vec3f(.17,.052,.042)*(.75+.35*mid),.8); } let gut=smoothstep(hf-.55,hf-.35,ax); tar=mix(tar,vec3f(.15,.148,.14),gut);
    } else if(kind>4.5){ let span=o.ln.y;
      let nose=abs(uv.x-span*.5);
      let outline=roadStripe(min(ax,abs(span-uv.x)),.105,aa);
      paint=max(ln(uv.y+nose*1.25,2.6,.55,fw.y+aa),outline)*.96; } else if(kind>3.5){ paint=(roadStripe(abs(ax-hf+.62),.08,aa))*.95*smoothstep(.55,.92,o.ln.y); if(ln2>1.5){ paint=max(paint,(roadStripe(ax,.07,aa))*dash); } } else { let tr=abs(ax-2.35); let rail=roadStripe(abs(tr-.72),.05,aa); let sl=roadDashes(uv.y,.65,.38,fw.y)*step(tr,1.3)*near; tar=vec3f(.12,.112,.10)*(.7+.5*fine); tar=mix(tar,vec3f(.055,.045,.038),sl); tar=mix(tar,vec3f(.42,.41,.40),rail); rough=mix(.9,.3,rail); }
    col=mix(tar,vec3f(.50,.49,.45)*(.6+.4*mid),clamp(paint,0.,1.)*(.55+.3*fine)); let pud=smoothstep(.56,.66,far0.x*.3+big*.4+mid*.3+(g.look.w-.5)*.3)*select(0.,1.,kind<2.5 || kind>7.5); col*=mix(1.,.6,pud); rough=mix(rough,.09,pud); h*=1.-pud;
  } else if(m==14u){ // things that drive: glass, lamps, tyres by position
    let q=o.l/I.b.xyz; let tall=I.b.y>2.2; let y0=select(.62,.44,tall); let y1=select(.94,.84,tall); let side=step(.5,an.x)+step(.5,an.z); let glass=step(y0,q.y)*step(q.y,y1)*select(step(.30,an.y+an.x*.6)*step(-.22,q.z)*step(q.z,.44),1.,tall)*select(1.,step(.12,fract(o.l.z/2.4)),tall); let tyre=step(q.y,select(.21,.10,tall)); col=mix(col*(.8+.3*mid),vec3f(.02,.026,.03),glass); col=mix(col,vec3f(.012),tyre); rough=mix(.34,.10,glass); rough=mix(rough,.9,tyre); metal=.25*(1.-tyre); h=0.;
    let ly=step(.30,q.y*select(1.,1.8,tall))*step(q.y*select(1.,1.8,tall),.50); let lx=step(.24,abs(q.x))*step(abs(q.x),.45); let px=length(o.w-g.eye.xyz)*length(g.up.xyz)*2./g.res.y; let bo=1.+min(px,2.)*2.; em=vec3f(1.,.88,.66)*step(q.z,-.485)*ly*lx*9.*bo*g.fwd.w*0.+vec3f(1.,.88,.66)*step(q.z,-.485)*ly*lx*mix(9.,2.,g.fwd.w)*bo+vec3f(1.,.05,.025)*step(.485,q.z)*ly*lx*mix(5.,1.6,g.fwd.w)*bo; em+=select(vec3f(0.),vec3f(1.,.74,.42)*glass*step(.6,an.x)*.55*g.misc.z*(1.-.7*g.fwd.w),tall&&I.b.z>18.);
  } else if(m==15u){ // leaves and needles, with the trunk below them
    let q=o.l/I.b.xyz; let bark=step(length(q.xz),.052)*step(q.y,.42); let k=select(hash2(floor(vec2f(o.l.x+o.l.z*.7,o.l.y)*3.)+seed*9.),big*.7+mid*.5-.1,I.b.x==1.&&I.b.y==1.&&I.b.z==1.); col*=(.55+.9*fine)*(.7+.6*k)*(.55+.6*smoothstep(.2,1.,q.y)); col=mix(col,vec3f(.065,.052,.042),bark); rough=.95; h=fine*.12;
  } else if(m==3u){ // wet paving
    let P=vec2f(6.,6.); let j=max(ln(uv.x,P.x,.09,fw.x),ln(uv.y,P.y,.09,fw.y)); let j2=max(ln(uv.x,42.,.9,fw.x),ln(uv.y,42.,.9,fw.y)); let cell=hash2(floor(uv/P)); let near=1.-smoothstep(1.2,5.,far);
    let pud=smoothstep(.50,.62,big*.25+far0.x*.2+far0.y*.2+mid*.35+(g.look.w-.5)*.35); col*=(.7+.35*mid+.2*(cell-.5)*near)*(1.-.45*j)*(1.+.5*j2); col*=mix(1.,.5,pud); rough=mix(.40+.2*fine+.1*cell*near,.045,pud); h=(fine*.035-j*.05+cell*.012*near)*(1.-pud)*near;
  } else if(m==4u){ // blackened hull plate
    let j=max(ln(uv.x+hash(floor(uv.y/6.)+seed)*17.,17.,.16,fw.x),ln(uv.y,6.,.16,fw.y)); let cell=hash2(floor(vec2f(uv.x/17.,uv.y/6.))+seed); col*=(.7+.6*cell*.6)*(.75+.5*mid)*(1.-.5*j); metal=.65; rough=.34+.3*mid+.15*cell; h=-j*.08+cell*.02;
    let s=ln(uv.y+3.,24.,.7,fw.y)*step(.72,hash2(floor(vec2f(uv.x/5.,uv.y/24.))+seed*3.)); em=vec3f(.75,.92,1.)*s*2.4*select(1.,0.,up);
  } else if(m==5u){ // clay tiles
    let r=ln(uv.y,.42,.13,fw.y)*select(1.,0.,tl>=0); col*=(.6+.55*big+.4*(mid-.5))*(1.-.4*r)*(.85+.3*hash(seed*31.)); col=mix(col,vec3f(dot(col,vec3f(.33)))*vec3f(1.10,.98,.90),.34); let moss=smoothstep(.52,.72,n1.y*.6+n0.x*.4); col=mix(col,vec3f(.075,.080,.055),moss*.35); rough=.62; h=-r*.04;
  } else if(m==6u){ // people
    let q=o.l/I.b.xyz; let hd=smoothstep(.862,.872,q.y)*step(abs(q.x),.3); let hand=step(.405,abs(q.x))*step(q.y,.53); let skin=mix(vec3f(.40,.25,.17),vec3f(.20,.115,.075),hash(seed*5.1)); let hair=mix(vec3f(.018,.014,.012),vec3f(.26,.19,.13),step(.72,hash(seed*8.3))*hash(seed*2.9)); let face=smoothstep(-.02,.06,q.z)*(1.-smoothstep(.955,.965,q.y));
    col*=.75+.5*hash(seed*3.3); col=mix(col,mix(hair,skin,max(face,step(.90,hash(seed*6.7)))),hd); col=mix(col,skin,hand); rough=.8; h=0.;
    if(seed<1.&&hash(seed*17.3)<g.pil.w){ // seeds above 1 are the people beside you: they carry no light
       let tint=mix(vec3f(1.,.60,.26),vec3f(.80,.92,1.),step(.45,hash(seed*23.1))); let px=length(o.w-g.eye.xyz)*length(g.up.xyz)*2./g.res.y; let head=smoothstep(.86,.93,q.y); em=tint*mix(hand*14.,head*12.*(.4+hash(seed*41.)),smoothstep(.05,.16,px))*(1.+min(px,1.2)*5.)*(.75+.25*sin(g.eye.w*(3.+seed*9.)+seed*80.)); }
  } else if(m==10u){ em=I.c.rgb*(.15+1.5*seed*seed); col=vec3f(.3);
  } else if(m==7u && rawc){
    let blade=I.b.x<I.b.z;
    let wide=max(I.b.x,I.b.z);
    let u=select(o.l.x*o.ln.z,-o.l.z*o.ln.x,blade);
    let st=clamp(vec2f(.5+u/wide,1.-o.l.y/I.b.y),vec2f(.01),vec2f(.99));
    let texel=select(vec2f(256.,64.),vec2f(64.,256.),blade);
    let tile=select(vec2f(seed%4.,floor(seed/4.)),vec2f(seed,1.),blade);
    let lod=clamp(log2(max(.01,max(fw.x*texel.x/wide,fw.y*texel.y/I.b.y))),0.,4.);
    let glyph=textureSampleLevel(signs,tq,(tile+st)*texel/vec2f(1024.,512.),lod).r;
    let face=select(an.z,an.x,blade)>.6;
    let letters=select(vec3f(.98,.91,.74),vec3f(.028,.035,.045),I.c.g>.42);
    col=select(vec3f(.075,.082,.085),mix(I.c.rgb,letters,glyph),face);
    em=col*select(0.,mix(1.55,.21,g.fwd.w),face); rough=.36;
  } else if(m==7u){ em=I.c.rgb*seed*mix(1.,.22,g.fwd.w); col=vec3f(.02); rough=.4;
  } else if(m==8u){ // banner: bone cloth, a ring crossed by a spear
    let u=vec2f(o.l.x/I.b.x,(o.l.y-I.b.y*.70)/I.b.x); let r=length(u); let aa=max(fw.y/I.b.x,.002); let ring=1.-smoothstep(.035,.035+aa,abs(r-.27)); let taper=.055*(1.-smoothstep(-.1,.62,abs(u.y))); let sp=(1.-smoothstep(taper,taper+aa,abs(u.x)))*step(abs(u.y),.62); col=mix(col*(.75+.4*mid),vec3f(.018),max(ring,sp)); let hem=step(.47,abs(u.x)); col*=1.-.5*hem; rough=.9;
  } else if(m==11u){ // water carried in the air
    // A sheltered industrial basin breaks up reflections with short,
    // irregular ripples. Reuse the sampled noise, including at distance.
    let harbour=(1.-smoothstep(-50.,50.,o.w.x))*(1.-smoothstep(2890.,3140.,o.w.z))*(1.-smoothstep(-300.,-224.,o.w.y));
    rough=.07+harbour*(.105+.135*r1.z);
    h=(r1.x*.3+r1.y*.25)*(.7+.8*harbour)*(1.-smoothstep(.5,4.,far));
    col+=vec3f(.008,.033,.023)*harbour*r1.w; }
  else if(m==12u){ // living rock: tilted beds, dark gullies
    let nr=1.-smoothstep(.12,.9,far); let mid2=mix(.5,mid,nr); let fin2=mix(.5,fine,nr); let a1=mix(vec4f(.5),n1,nr); let a2=mix(vec4f(.5),n2,nr); let bed=o.w.y+(n0.x-.5)*70.+o.w.x*.05; let b1=textureSampleLevel(nt,ns,vec3f(.5,bed/210.,.2),0.); let steep=1.-smoothstep(.55,.9,o.n.y); let f3=textureSampleLevel(nt,ns,vec3f(q.x*.77+q.z*.64,o.w.y*2.2,q.z*.77-q.x*.64)/1730.+far2.xyz*.35,0.); let gul=textureSampleLevel(nt,ns,vec3f(q.x/977.+far2.y*.3,q.y/5200.,q.z/977.),0.); col=mix(vec3f(.30,.29,.275),vec3f(.47,.45,.42),b1.y*.6+b1.z*.4)*(.30+.45*f3.y+.40*far2.w+.25*(big-.5)+.4*(mid2-.5)); col*=1.-.55*steep*smoothstep(.42,.66,gul.x*.5+gul.z*.5); let low=1.-smoothstep(240.,820.,o.w.y+(n0.y-.5)*160.); let gentle=smoothstep(.66,.88,o.n.y+(a1.x-.5)*.16); let scrub=smoothstep(.36,.64,far2.x*.34+far0.y*.14+n0.z*.18+a1.y*.18+a2.x*.16); let meadow=mix(vec3f(.118,.112,.066),vec3f(.056,.070,.038),scrub)*(.55+.55*mid2+.45*fin2); col=mix(col*mix(vec3f(1.),vec3f(1.10,1.,.86),g.fwd.w),meadow,gentle*low*(.72+.28*scrub)*step(-300.,o.w.y)); let tuft=smoothstep(.55,.66,a1.y*.5+a2.x*.5)*smoothstep(.42,.60,o.n.y)*low*(1.-gentle); col=mix(col,vec3f(.052,.062,.032),tuft*.75); rough=.9; h=(gul.w*60.+f3.w*40.+n0.w*4.*f3.x+n1.w*1.6);  }
  if(!early){ col*=tc; }
  if((f&512u)!=0u&&m==0u){ rough=fract(seed); metal=floor(seed)*.1; h=0.;
    let rub=length(o.ln)-1.; // a longer normal means a worn place: thin streaks through the shine, then through the paint down to metal
    if(rub>.03){ let s1=textureSampleLevel(nt,ns,vec3f(o.l.x*1.9+o.l.y*1.3,o.l.y*2.3,o.l.z*.11),0.); let s2=textureSampleLevel(nt,ns,o.l*vec3f(.9,.9,.7),0.); let line=smoothstep(.70-.32*rub,.84-.30*rub,s1.z*.55+s1.w*.25+s2.x*.2); let bare=line*smoothstep(.30,.80,rub+.3*(s2.y-.5)); let l0=dot(col,vec3f(.33)); col=mix(col,mix(col,vec3f(l0*.7+.20),.5),line*min(1.,rub*2.)); col=mix(col,vec3f(.33,.33,.34),bare*.85); rough=mix(rough,.55,line*.7); metal=mix(metal,.75,bare); } } // drone parts bring their own finish
  // snow settles on what faces the sky, thins where people walk
  if(g.fog.w>0.&&(f&512u)==0u&&(m<=3u||m==5u||m==9u||m==12u)){ let inSq=step(abs(o.w.x),345.)*step(-440.,o.w.z)*step(o.w.z,600.); let base=smoothstep(.62,.92,gn.y); let lie=smoothstep(.40,.60,far2.y*.25+far2.z*.2+far0.x*.2+far0.z*.15+mid*.2+(g.fog.w-.5)*.3); let road=step(abs(o.w.x),33.)*step(630.,o.w.z); let track=select(1.,smoothstep(.42,.60,st.y*.5+st.x*.5+.12),m==3u||m==12u); let k=base*lie*track*(1.-inSq)*(1.-road*.93)*.92*mix(1.,smoothstep(480.,900.,o.w.y+(mid-.5)*200.),g.fwd.w); col=mix(col,vec3f(.42,.45,.485),k); rough=mix(rough,.86,k); }
  n=bump(n,o.w,h,(1.-smoothstep(.12,.55,far))*select(1.,0.,m==7u||(m==3u&&far>3.)));
  let p1=dpdx(o.w); let p2=dpdy(o.w); if(tl>=0){ let dry=smoothstep(.16,.42,rough); let c2=cross(p2,n); let c1=cross(n,p1); let sg=sign(dot(p1,c2)); let U=(c2*tX.x+c1*tY.x)*sg; let W=(c2*tX.y+c1*tY.y)*sg; n=normalize(n+(U*tn.x+W*tn.y)*inverseSqrt(max(max(dot(U,U),dot(W,W)),1e-20))*dry); rough=clamp(rough+tg*.8*dry,.05,1.); }
  let id=f32(m)/16.; return F(vec4f(col,id),vec4f(n,rough),vec4f(em,metal));
}`;
// ---------- darkness in the gaps ----------
export const AO = HEAD + FULL + /* wgsl */`
@group(0) @binding(1) var dt:texture_depth_2d; @group(0) @binding(2) var nn:texture_2d<f32>;
fn wp(uv:vec2f,d:f32)->vec3f{ return g.eye.xyz+rayAt(uv)*(g.res.w/max(d,1e-7)); }
@fragment fn fs(v:V)->@location(0) vec4f{
  let c=vec2i(v.p.xy); let d=textureLoad(dt,c,0); if(d<=0.){ return vec4f(1.); } let p=wp(v.uv,d); let n=textureLoad(nn,c,0).xyz; let z=g.res.w/d; let R=clamp(z*.035,.6,34.); let pr=clamp(R/z/length(g.up.xyz)*g.res.y*.5,4.,140.);
  if(g.tex.w>0.){ // how much open sky each spot sees, measured along four directions
    let V=normalize(g.eye.xyz-p); let X=normalize(g.right.xyz); let Y=normalize(g.up.xyz); let j=ign(v.p.xy); let j2=fract(j*7.31+.37); var vis=0.; let q0=p+n*z*.0012;
    for(var s=0;s<2;s++){ let a=(f32(s)+j)*1.570796; let d2=vec2f(cos(a),sin(a)); let D=X*d2.x-Y*d2.y; let O=D-V*dot(D,V); let A=normalize(cross(D,V)); let P=n-A*dot(n,A); let pl=max(length(P),1e-4); let cn=clamp(dot(P,V)/pl,-1.,1.); let N=sign(dot(O,P))*acos(cn); var h=vec2f(cos(N+1.570796),cos(N-1.570796)); let lo=h;
      for(var k=0;k<5;k++){ let u=(f32(k)+j2)/5.; let r=(u*u*.96+.04)*pr; for(var e=0;e<2;e++){ let s2=c+vec2i(round(d2*max(r,1.2)*select(-1.,1.,e==0))); if(any(s2<vec2i(0))||any(s2>=vec2i(g.res.xy))){continue;} let w=wp((vec2f(s2)+.5)/g.res.xy,textureLoad(dt,s2,0))-q0; let l=length(w)+1e-4; let f=1.-smoothstep(R*.4,R*1.5,l); let hc=mix(lo[e],dot(w/l,V),f); h[e]=max(h[e],hc); } }
      let h1=N+min(acos(clamp(h.x,-1.,1.))-N,1.570796); let h0=N+max(-acos(clamp(h.y,-1.,1.))-N,-1.570796); let sn=sin(N); vis+=pl*(cn+2.*h0*sn-cos(2.*h0-N)+cn+2.*h1*sn-cos(2.*h1-N))*.25; }
    return vec4f(mix(pow(clamp(vis*.5,0.,1.),1.5),1.,smoothstep(3500.,7000.,z))); }
  var occ=0.; let j=ign(v.p.xy); let a0=j*6.283; for(var i=0;i<14;i++){ let k=(f32(i)+fract(j*7.3))/14.; let a=a0+f32(i)*2.39996; let q=vec2f(cos(a),sin(a))*pr*(k*k*.95+.05); let s=clamp(c+vec2i(q),vec2i(0),vec2i(g.res.xy)-1); let sd=textureLoad(dt,s,0); let w=wp((vec2f(s)+.5)/g.res.xy,sd)-p; let l=length(w)+1e-4; occ+=max(0.,dot(n,w/l)-.08)*(1.-smoothstep(R*.5,R*1.6,l)); }
  let ao=pow(clamp(1.-occ/14.*2.3,0.,1.),1.35); return vec4f(mix(ao,1.,smoothstep(3500.,7000.,z))); }`;
// smooths the grain out of the corner shading without crossing edges
export const AOSOFT = HEAD + FULL + /* wgsl */`
@group(0) @binding(1) var dt:texture_depth_2d; @group(0) @binding(2) var nn:texture_2d<f32>; @group(0) @binding(3) var raw:texture_2d<f32>;
@fragment fn fs(v:V)->@location(0) vec4f{ let c=vec2i(v.p.xy); let me=textureLoad(raw,c,0).x; let d=textureLoad(dt,c,0); if(g.tex.w<=0.||d<=0.){ return vec4f(me); } let z=g.res.w/d; let n=textureLoad(nn,c,0).xyz; let gx=min(abs(g.res.w/max(textureLoad(dt,c+vec2i(1,0),0),1e-7)-z),abs(z-g.res.w/max(textureLoad(dt,c-vec2i(1,0),0),1e-7))); let gy=min(abs(g.res.w/max(textureLoad(dt,c+vec2i(0,1),0),1e-7)-z),abs(z-g.res.w/max(textureLoad(dt,c-vec2i(0,1),0),1e-7))); let tol=(gx+gy)*2.+z*.002; var s=me; var w=1.;
  for(var y=-2;y<=2;y++){ for(var x=-2;x<=2;x++){ if(x==0&&y==0){continue;} let q=clamp(c+vec2i(x,y),vec2i(0),vec2i(g.res.xy)-1); let dz=abs(g.res.w/max(textureLoad(dt,q,0),1e-7)-z); let k=exp(-f32(x*x+y*y)*.18)*max(1.-dz/tol,0.)*pow(max(dot(n,textureLoad(nn,q,0).xyz),0.),6.); s+=textureLoad(raw,q,0).x*k; w+=k; } } return vec4f(s/w); }`;
// ---------- light and air ----------
const SHARED = HEAD + FULL + /* wgsl */`
struct L{ p:vec4f, c:vec4f, d:vec4f };
@group(0) @binding(1) var dt:texture_depth_2d; @group(0) @binding(2) var ga:texture_2d<f32>; @group(0) @binding(3) var gn:texture_2d<f32>; @group(0) @binding(4) var ge:texture_2d<f32>; @group(0) @binding(5) var ao:texture_2d<f32>;
@group(0) @binding(6) var sm:texture_depth_2d_array; @group(0) @binding(7) var sc:sampler_comparison; @group(0) @binding(8) var nt:texture_3d<f32>; @group(0) @binding(9) var ns:sampler;
@group(0) @binding(10) var<storage,read> lights:array<L>; @group(0) @binding(11) var<storage,read> pillars:array<vec4f>; @group(0) @binding(12) var hist:texture_2d<f32>; @group(0) @binding(13) var ls:sampler; @group(0) @binding(14) var air:texture_2d<f32>;
fn sh1(p:vec3f)->f32{ let a=g.sh0*vec4f(p,1.); if(all(abs(a.xy)<vec2f(.97))){ return textureSampleCompareLevel(sm,sc,a.xy*vec2f(.5,-.5)+.5,0,a.z-.00021); } let b=g.sh1*vec4f(p,1.); if(all(abs(b.xy)<vec2f(.98))){ return textureSampleCompareLevel(sm,sc,b.xy*vec2f(.5,-.5)+.5,1,b.z-.00016-g.jit.w*8e-8); } return 1.; }
fn shadow(p:vec3f,n:vec3f,j:f32)->f32{ // softens like a real, wide light
  let a=g.sh0*vec4f(p,1.); let near=all(abs(a.xy)<vec2f(.95)); let r=select(g.jit.w,g.jit.z,near); let tx=2.*r/3072.; let q=p+n*tx*select(3.6,1.8,near)+g.sun.xyz*tx*select(2.6,1.,near); let wide=max(tx*1.4,select(.9,.35,near)); let t=normalize(cross(g.sun.xyz,vec3f(0.,1.,.01))); let b=cross(t,g.sun.xyz); var s=0.;
  for(var i=0;i<6;i++){ let k=sqrt((f32(i)+.5)/6.)*wide; let an=j*6.283+f32(i)*2.39996; s+=sh1(q+t*cos(an)*k+b*sin(an)*k); } return s/6.; }
fn cloudy(d:vec3f)->f32{ let u=d.xz/(abs(d.y)+.12); let a=textureSampleLevel(nt,ns,vec3f(u*vec2f(.17,.30)+g.eye.w*.0006,.3),0.); let b=textureSampleLevel(nt,ns,vec3f(u*vec2f(.62,1.05)+g.eye.w*.0012,.7),0.); return smoothstep(.40,.62,a.x*.4+a.y*.28+b.x*.2+b.y*.12); }
fn day()->f32{ return smoothstep(.6,1.3,g.sunc.w); }
// ---- the vivid look (g.art.x is 1): its own sky, air and colour. The original look never enters these. ----
fn skyV(d:vec3f)->vec3f{ let y=max(d.y,0.); let up=pow(smoothstep(0.,.75,y),.62); let k=cloudy(d)*smoothstep(.03,.22,y); let m=max(dot(d,g.sun.xyz),0.); let low=1.-g.fwd.w; let side=pow(max(dot(normalize(d.xz+vec2f(1e-4)),normalize(g.sun.xz)),0.),3.);
  var D=mix(mix(vec3f(.180,.330,.500),vec3f(.225,.250,.390),low),mix(vec3f(.010,.055,.225),vec3f(.026,.070,.200),low),up); D+=vec3f(.42,.20,.07)*low*side*exp(-y*6.); D=mix(D,mix(vec3f(.50,.55,.62),vec3f(.56,.44,.42),low)*(.72+.5*m),k*.80); D+=vec3f(1.,.84,.58)*(pow(m,10.)*.10+pow(m,160.)*.55+smoothstep(.99955,.9998,m)*14.);
  var N=mix(vec3f(.054,.128,.262),vec3f(.013,.034,.090),pow(y,.6)); N=mix(N,N*.55+vec3f(.008,.016,.032),k*.6); return mix(N,D,day())*g.sunc.w; }
fn haze(col:vec3f,lamp:vec3f,w:vec3f,o:vec3f,d:vec3f,T:f32)->vec3f{ let nt=1.-day(); let H=mix(1500.,1000.,nt); let ya=max(o.y,-330.); let yb=max(w.y,-330.); let dy=ya-yb; let ea=exp(-ya/H); let den=select((exp(-yb/H)-ea)*H/select(dy,1.,abs(dy)<2.),ea,abs(dy)<2.); var a=T*(den+.10)*g.art.y*mix(1./8200.,1./3300.,nt); a=a*a/(a+mix(.42,.22,nt)); let k=exp(-a*mix(vec3f(1.6,1.35,.70),vec3f(1.12,1.,.86),nt));
  var h=skyV(normalize(vec3f(d.x,max(d.y,.05),d.z)))*mix(mix(.66,.56,g.fwd.w),.94,nt); let l=dot(h,vec3f(.25,.6,.15)); h=mix(h,mix(l*vec3f(1.12,.84,1.22),l*vec3f(.24,.80,2.45),g.fwd.w),mix(.34,.78,g.fwd.w)*(1.-nt)); return col*k+h*(1.-k)+lamp*pow(k.g,.42); }
fn cool(c:vec3f)->vec3f{ if(g.art.x>.5){ return mix(c*vec3f(.20,.38,.72),c*vec3f(1.05,1.10,1.32),day()); } return mix(c,vec3f(dot(c,vec3f(.30,.45,.25)))*mix(vec3f(.93,1.,1.13),vec3f(.86,1.,1.24),g.fwd.w),day()*.72); }
fn sky(d:vec3f)->vec3f{ if(g.art.x>.5){ return skyV(d); } let y=max(d.y,0.); var c=mix(vec3f(.085,.150,.175),vec3f(.010,.026,.038),pow(y,.36)); let w=max(dot(normalize(d.xz+vec2f(1e-4)),normalize(g.sun.xz)),0.); c+=vec3f(.20,.15,.105)*pow(w,5.)*exp(-y*7.); let k=cloudy(d); let hit=(g.eye.xz+d.xz*(1500./max(d.y,.03))-vec2f(0.,-900.))/4200.; let lamp=exp(-dot(hit,hit)); c=mix(c,vec3f(.012,.020,.025)+c*.18,k*.92*smoothstep(0.,.07,y))+vec3f(.105,.162,.18)*lamp*(1.-k)*smoothstep(0.,.10,y)*(1.-day()*.7); var D=mix(vec3f(.165,.160,.166),vec3f(.040,.052,.070),smoothstep(0.,.75,y))+vec3f(.20,.115,.062)*pow(w,4.)*exp(-y*5.); D*=1.-.45*k*smoothstep(.04,.35,y)*(1.-g.fwd.w); if(g.fwd.w>0.){ let wisp=smoothstep(.0,.9,k)*smoothstep(.02,.25,y); var B=mix(vec3f(.235,.300,.365),vec3f(.040,.098,.215),smoothstep(0.,.62,y)); B+=vec3f(.16,.12,.07)*pow(w,6.)*exp(-y*4.); B=mix(B,vec3f(.40,.42,.44),wisp*.62); D=mix(D,B,g.fwd.w); } return mix(c,D,day())*g.sunc.w; }
fn od(o:vec3f,d:vec3f,t:f32)->f32{ let H=g.fog.y; let k=d.y/H; let a=g.fog.x*exp(-max(o.y,-20.)/H); if(abs(k*t)<1e-3){ return a*t; } return a*(1.-exp(clamp(-k*t,-40.,40.)))/k; }
// Is the way from p to a pillar blocked by the great wall? (seen from above)
fn blocked(p:vec3f,q:vec2f)->f32{ let w=g.wall; let d=q-p.xz; let lo=(vec2f(-w.x,w.y-w.z)-p.xz)/(d+vec2f(1e-4)); let hi=(vec2f(w.x,w.y+w.z)-p.xz)/(d+vec2f(1e-4)); let a=min(lo,hi); let b=max(lo,hi); let t0=max(a.x,a.y); let t1=min(b.x,b.y); return select(1.,.12+.88*smoothstep(w.w*.7,w.w*1.6,p.y),t0<t1&&t1>0.&&t0<1.); }
// Light pillars solved exactly along the view ray. halo: the soft glow in the mist. core: the shaft itself.
fn halo(o:vec3f,d:vec3f,T:f32)->vec3f{ var s=0.; let a=max(dot(d.xz,d.xz),.0004); let ra=sqrt(a); for(var i=0u;i<u32(g.misc.y);i++){ let P=pillars[i]; let q=o.xz-P.xz; let t0=-dot(q,d.xz)/a; let c=q+d.xz*t0; let e=sqrt(dot(c,c)+60.); let tc=clamp(t0,0.,T); let y=o.y+d.y*tc-P.y; s+=(atan(ra*(T-t0)/e)-atan(-ra*t0/e))/(ra*e)*exp(-abs(y-60.)/g.pil.z-od(o,d,tc)*.75)*smoothstep(-90.,60.,y)*P.w; } return vec3f(.55,.82,.92)*s*g.pil.x*.030; }
fn core(o:vec3f,d:vec3f,T:f32,det:f32)->vec3f{ var s=0.; let a=max(dot(d.xz,d.xz),.0004); let ra=sqrt(a); let side=vec2f(d.z,-d.x)/ra; for(var i=0u;i<u32(g.misc.y);i++){ let P=pillars[i]; let q=o.xz-P.xz; let t0=-dot(q,d.xz)/a; if(t0<=0.||t0>=T){continue;} let c=q+d.xz*t0; let y0=o.y+d.y*t0-P.y; var x=dot(c,side); let R=g.pil.y*(.42+min(y0*.0125,3.2)); if(abs(x)>R*3.5||y0<0.){continue;}
  var body=1.; let rise=smoothstep(8.,150.,y0); if(det>.5){ let n=textureSampleLevel(nt,ns,vec3f(P.x*.137,y0/210.-g.eye.w*.012,P.x*.071+x*.004),0.); let m=textureSampleLevel(nt,ns,vec3f(x*.013+P.x*.13,y0/85.-g.eye.w*.022,P.x*.07),0.); x+=(m.x-.5)*R*1.1*rise; body=mix(1.,smoothstep(.22,.80,n.x*.3+n.y*.25+m.y*.25+m.z*.2)*1.5,rise); }
  s+=exp(-x*x/(R*R))*body*(.15+1.6*exp(-y0/62.))*exp(-y0/g.pil.z)*smoothstep(0.,3.,y0)*exp(-od(o,d,t0)*.5)*P.w; } return vec3f(.74,.90,.95)*s*g.pil.x*.34; }
fn ggx(n:vec3f,v:vec3f,l:vec3f,r:f32)->f32{ let h=normalize(v+l); let a=max(r*r,.012); let nh=max(dot(n,h),0.); let k=nh*nh*(a*a-1.)+1.; let nv=max(dot(n,v),.05); let nl=max(dot(n,l),0.); return min(a*a/(3.1416*k*k)*.25/max(nl*(1.-a*.5)+a*.5,.05)/max(nv*(1.-a*.5)+a*.5,.05),60.); }
fn wpos(uv:vec2f,d:f32)->vec3f{ return g.eye.xyz+rayAt(uv)*(g.res.w/max(d,1e-7)); }
fn mirror(p:vec3f,r:vec3f,j:f32)->vec4f{ // reflections found by walking the picture itself
  var t=.6+length(p-g.eye.xyz)*.004; var pt=0.; for(var i=0;i<24;i++){ let q=p+r*(t*(1.+j*.35)); let c=g.vp*vec4f(q,1.); if(c.w<=.5){break;} let nd=c.xy/c.w; if(any(abs(nd)>vec2f(.99))){break;} let uv=nd*vec2f(.5,-.5)+.5; let d=textureLoad(dt,vec2i(uv*g.res.xy),0); let z=g.res.w/max(d,1e-7); if(d>0.&&c.w>z+.02*z*.1&&c.w-z<max((t-pt)*2.2,1.5)){ let e=smoothstep(.99,.8,max(abs(nd.x),abs(nd.y))); let pc=g.pvp*vec4f(q,1.); let pu=pc.xy/pc.w*vec2f(.5,-.5)+.5; return vec4f(min(textureSampleLevel(hist,ls,pu,0.).rgb,vec3f(12.)),e); } pt=t; t*=1.32; } return vec4f(0.); }
`;
export const AIR = SHARED + /* wgsl */`
@fragment fn fs(v:V)->@location(0) vec4f{
  let c=min(vec2i(v.p.xy)*2,vec2i(g.res.xy)-1); let d=textureLoad(dt,c,0); let ray=rayAt((vec2f(c)+.5)/g.res.xy); let dir=normalize(ray); let j=ign(v.p.xy); let o=g.eye.xyz; let T=select(length(ray)*g.res.w/max(d,1e-7),9000.,d<=0.);
  // air: march through mist, asking at each step whether light reaches it
  let TT=min(T,5200.); var tr=1.; var fogc=vec3f(0.); let ph=.35+1.5*pow(max(dot(dir,g.sun.xyz),0.),6.); let amb=(cool(vec3f(.092,.150,.172))+vec3f(.012,.004,.004)*day())*g.sunc.w; var pt=0.;
  for(var i=0;i<18;i++){ let k=(f32(i)+j)/18.; let t=TT*k*k; let dtt=TT*(2.*k)/18.; let p=o+dir*t; let nz=textureSampleLevel(nt,ns,p/vec3f(620.,210.,620.)+vec3f(g.eye.w*.0035,0.,g.eye.w*.002),0.); let nn=mix(1.,clamp((nz.x*.6+nz.y*.4-.30)*3.,0.,2.4),g.fog.z); let dens=g.fog.x*exp(-max(p.y,0.)/g.fog.y)*nn; let a=1.-exp(-dens*dtt); let s=sh1(p); fogc+=tr*a*(amb*1.15+g.sunc.rgb*g.sun.w*ph*s*.115); tr*=1.-a; }
  fogc+=halo(o,dir,min(T,6000.));
  for(var b=0;b<4;b++){ let S=array<vec4f,4>(vec4f(-298.,262.,-545.,74.),vec4f(-345.,212.,-535.,52.),vec4f(-440.,330.,-560.,95.),vec4f(430.,360.,-570.,90.))[b]; let R=S.w*vec3f(1.25,.8,.7); let c0=S.xyz+vec3f(sin(g.eye.w*.02+f32(b))*14.,0.,0.); let q=(o-c0)/R; let e=dir/R; let A=dot(e,e); let B=dot(q,e); let D=B*B-A*(dot(q,q)-1.); if(D<=0.){continue;} let t0=max((-B-sqrt(D))/A,0.); let t1=min((-B+sqrt(D))/A,T); if(t1<=t0){continue;}
    var a=0.; var l=0.; let w=select(1.,.35,b>1); let dt1=(t1-t0)/12.; for(var i=0;i<12;i++){ let p=o+dir*(t0+(f32(i)+j)*dt1); let r=length((p-c0)/R); let up=vec3f(-g.eye.w*.6,-g.eye.w*1.4,0.); let n=textureSampleLevel(nt,ns,(p+up)/150.,0.); let m=textureSampleLevel(nt,ns,(p+up*1.5)/41.+n.xyz*.25,0.); let f=n.x*.35+n.y*.30+m.x*.2+m.y*.15; let den=smoothstep(.0,.30,(f-.5)*3.6+.30-r*r*.75)*(1.-smoothstep(.75,1.,r))*w; let k=1.-exp(-den*dt1*.055); let hi=textureSampleLevel(nt,ns,(p+up+vec3f(0.,14.,10.))/150.,0.); let lit=.35+1.5*clamp((n.x-hi.x)*2.2+.35,0.,1.)+m.z*.4; l+=(1.-a)*k*lit; a+=(1.-a)*k; }
    fogc=fogc*(1.-a)+vec3f(.50,.62,.65)*l*g.pil.x*.15; tr*=1.-a; }
  // mist beyond the marched part
  if(T>5200.){ let e=1.-exp(-od(o+dir*5200.,dir,min(T,30000.)-5200.)); fogc+=tr*e*(amb*1.15+g.sunc.rgb*g.sun.w*ph*.09); tr*=1.-e; }
  // distance itself: far things turn to the colour of the horizon
  if(d>0.&&g.art.x<.5){ let ks=dir.y/1500.; let len=max(T-1200.,0.); let y0=exp(-max(o.y+dir.y*1200.,0.)/1500.); let q=select((1.-exp(clamp(-ks*len,-20.,20.)))/ks,len,abs(ks*len)<1e-3); let e=(1.-exp(-q*y0/10500.))*day(); let hz=sky(normalize(vec3f(dir.x,.05,dir.z)))*.92; fogc+=tr*e*hz; tr*=1.-e; }
  // Broken banks of mist above the sunken city, and a ceiling that swallows the tops of the ramparts
  for(var b=0;b<2;b++){ var lo=vec3f(-7000.,-330.,3000.); var hi=vec3f(7600.,-20.,5600.); if(b==1){ if(o.y>420.){continue;} lo=vec3f(-900.,330.,640.); hi=vec3f(900.,900.,3020.); }
    let iv=1./(dir+vec3f(1e-5)); let ta=(lo-o)*iv; let tb=(hi-o)*iv; let mn=min(ta,tb); let mx2=max(ta,tb); let t0=max(max(mn.x,max(mn.y,mn.z)),0.); let t1=min(min(mx2.x,min(mx2.y,mx2.z)),min(T,t0+4200.)); if(t1<=t0){continue;}
    var a=0.; var l=vec3f(0.); let dt1=(t1-t0)/22.; for(var i=0;i<22;i++){ let p=o+dir*(t0+(f32(i)+j)*dt1); let wind=vec3f(g.eye.w*3.,0.,g.eye.w*1.2); let hh=(p.y-lo.y)/(hi.y-lo.y); let n=textureSampleLevel(nt,ns,(p+wind)/vec3f(1500.,700.,1500.),0.); var den=0.; var up=hh;
      if(b==0){
        let m=textureSampleLevel(nt,ns,(p+wind*1.6)/vec3f(340.,130.,290.),0.);
        let east=smoothstep(2800.,4700.,p.x+(n.x-.5)*950.);
        let f=n.x*.43+n.y*.22+m.x*.20+m.y*.10+m.z*.05;
        let bank=smoothstep(.535,.69,f+.018*east);
        let altitude=hh+(m.z-.5)*.16+(n.y-.5)*.28;
        let layer=smoothstep(.17,.47,altitude)*(1.-smoothstep(.51,.89,altitude));
        let edge=smoothstep(0.,190.,min(min(p.x-lo.x,hi.x-p.x),min(p.z-lo.z,hi.z-p.z)));
        let local=smoothstep(18.,150.,length(p-o));
        den=bank*edge*local*mix(.000048,.00148,layer)*mix(.26,1.,east)*mix(1.15,.85,day());
        up=clamp(.14+hh*.75+(f-.5)*.9,0.,1.);
      }
      else { den=smoothstep(.02,.75,hh+(n.x-.5)*.5)*.0042*smoothstep(900.,560.,abs(p.x)); up=.45; }
      let k=1.-exp(-den*dt1); l+=(1.-a)*k*(amb*(.62+1.0*up)+g.sunc.rgb*g.sun.w*(.012+.085*up*up)); a+=(1.-a)*k; if(a>.985){break;} }
    let far=exp(-od(o,dir,t0)*.8); fogc=fogc*(1.-a*far)+l*far; tr*=1.-a; }
  return vec4f(fogc,tr);
}`;
export const LIGHT = SHARED + /* wgsl */`
@group(0) @binding(15) var vr:texture_3d<f32>; @group(0) @binding(16) var vg:texture_3d<f32>; @group(0) @binding(17) var vb:texture_3d<f32>;
fn bounce(p:vec3f,n:vec3f)->vec3f{ let u=(p+n*g.vol.w*.75-g.vol.xyz)/g.vol.w/vec3f(48.,20.,48.); let e=min(u,1.-u); let f=smoothstep(.0,.10,min(e.x,min(e.y*.6,e.z))); if(f<=0.){ return vec3f(0.); } let w=vec4f(1.,n); return max(vec3f(dot(textureSampleLevel(vr,ls,u,0.),w),dot(textureSampleLevel(vg,ls,u,0.),w),dot(textureSampleLevel(vb,ls,u,0.),w)),vec3f(0.))*f; }
// the last small gap between a thing and its shadow, found by walking the picture toward the sun
fn touch(p:vec3f,n:vec3f,z:f32,j:f32)->f32{ let len=clamp(z*.014,.35,9.); let o=p+n*z*.0011; for(var i=0;i<8;i++){ let t=(f32(i)+.35+j*.65)/8.; let q=o+g.sun.xyz*len*t*t; let c=g.vp*vec4f(q,1.); if(c.w<=.4){break;} let nd=c.xy/c.w; if(any(abs(nd)>vec2f(.998))){break;} let d=textureLoad(dt,vec2i((nd*vec2f(.5,-.5)+.5)*g.res.xy),0); let gap=c.w-g.res.w/max(d,1e-7); if(d>0.&&gap>z*.0009&&gap<len*.55){ return 1.-smoothstep(.55,1.,t)*.8; } } return 0.; }
@fragment fn fs(v:V)->@location(0) vec4f{
  let c=vec2i(v.p.xy); let d=textureLoad(dt,c,0); let ray=rayAt(v.uv); let dir=normalize(ray); let j=ign(v.p.xy); var col=vec3f(0.); var T=9000.; let o=g.eye.xyz;
  if(d<=0.){ col=sky(dir); } else {
    let p=o+ray*(g.res.w/d); T=length(p-o); let A=textureLoad(ga,c,0); let N=textureLoad(gn,c,0); let E=textureLoad(ge,c,0); let n=normalize(N.xyz); let rough=N.w; let metal=E.w; let occ=textureLoad(ao,c,0).x; let V=-dir; let alb=A.rgb*(1.-metal); let f0=mix(vec3f(.04),A.rgb*1.4,metal); let m=u32(A.w*16.+.5);
    let fr=f0+(max(vec3f(1.-rough),f0)-f0)*pow(1.-max(dot(n,V),0.),5.);
    // the dying daylight
    let nl=max(dot(n,g.sun.xyz),0.); var s=select(0.,shadow(p,n,j),nl>0.||m==6u); if(g.tex.w>0.&&s>.01&&nl>.02&&m!=15u&&T<420.){ s*=1.-touch(p,n,g.res.w/d,j)*smoothstep(420.,200.,T); } let sun=g.sunc.rgb*g.sun.w; col+=(alb/3.1416*(nl+select(0.,.12,m==8u||m==6u))+fr*ggx(n,V,g.sun.xyz,rough)*nl)*sun*s*select(1.,smoothstep(.03,.30,nl),m==12u);
    // the sky's soft light, darker in gaps
    let hemi=mix(vec3f(.055,.066,.070),vec3f(.115,.185,.215),n.y*.5+.5)*g.sunc.w; if(g.art.x>.5){ col+=alb*mix(mix(vec3f(.016,.034,.072),vec3f(.034,.078,.170),n.y*.5+.5),mix(vec3f(.066,.056,.050),vec3f(.046,.082,.150),n.y*.5+.5),day())*g.sunc.w*occ*1.7; let nt=1.-day(); col=mix(col,dot(col,vec3f(.25,.6,.15))*vec3f(.56,.90,1.62),nt*.8); } else { col+=alb*cool(hemi)*occ*1.7; }
    // sunlight thrown back by the walls and ground around it
    if(g.tex.w>0.){ col+=alb/3.1416*bounce(p,n)*sun*g.tex.w*2.3*mix(occ,1.,.35); }
    // the pillars light everything around them
    var pl=0.; for(var i=u32(g.misc.y);i<arrayLength(&pillars);i++){ let P=pillars[i]; let q=P.xz-p.xz; let h=max(length(q),6.); let k=max(dot(n.xz,q/h),0.)*1.2+max(n.y,0.)*.55; if(k<=0.){continue;} pl+=k/(h+14.)*P.w*blocked(p,P.xz)*exp(-h*.0006); } col+=alb*vec3f(.70,.90,1.)*pl*g.pil.x*5.2*(.35+.65*occ);
    for(var i=0u;i<u32(g.misc.x);i++){ let l=lights[i]; let q=l.p.xyz-p; let r2=dot(q,q); if(r2>l.p.w*l.p.w){continue;} let r=sqrt(r2); let u=q/r; let cone=smoothstep(l.d.w,min(l.d.w+.35,1.),dot(-u,l.d.xyz)); let w=1.-r2/(l.p.w*l.p.w); let nn=max(dot(n,u),0.); col+=(alb/3.1416+fr*ggx(n,V,u,max(rough,.12)))*nn*l.c.rgb*cone*w*w/(r2+l.c.w)*(.4+.6*occ); }
    // Warm threshold bounce gives way to cooler harbour fill.
    if(p.y< -80.&&p.z<3080.&&p.x< -300.&&p.x> -4700.){
      let mouth=smoothstep(2200.,2860.,p.z);
      let under=(1.-smoothstep(2880.,3080.,p.z))*(1.-smoothstep(-216.,-80.,p.y));
      let scatter=mix(vec3f(.034,.082,.132),vec3f(.16,.109,.074),mouth);
      col+=under*occ*scatter*alb*(.6+.45*max(n.y,0.));
      let veil=under*smoothstep(65.,680.,T)*(.24+.32*mouth)*(.4+.6*day());
      col=mix(col,scatter*.61,veil);
    }
    // wet and polished things mirror what is above them
    if(rough<.47&&m!=6u){ let rr=normalize(reflect(dir,normalize(n+(vec3f(hash(j+.1),hash(j+.4),hash(j+.7))-.5)*rough*rough*.9))); let R=vec3f(rr.x,abs(rr.y),rr.z); var e=sky(R); if(rough<.25){ e+=core(p,R,2500.,0.)*(1.-rough*.9); } // Outside the screen-space reflection the cavern reflects
      // scattered roof light, avoiding a bright sky under solid rock.
      let shelter=select(0.,1.-smoothstep(2430.,2980.,p.z),m==11u&&p.y< -260.&&p.x<0.);
      e=mix(e,vec3f(.034,.075,.112)*g.sunc.w,shelter*.94);
      let h=mirror(p,rr,j); e=mix(e,h.rgb,h.a); col+=e*fr*mix(1.,occ,.6)*(1.-smoothstep(.34,.47,rough)); }
    if(g.art.x>.5){ col=haze(col,E.rgb,p,o,dir,T); } else { col+=E.rgb*g.look.x*0.+E.rgb; }
  }
  let hs=vec2f(textureDimensions(air)); let hp=v.uv*hs-.5; let hb=floor(hp); let hf=hp-hb; let z=g.res.w/max(d,1e-6); var sum=vec4f(0.); var ws=0.; // borrow mist only from neighbours at the same distance
  for(var i=0;i<4;i++){ let q=vec2i(i&1,i>>1u); let h=clamp(vec2i(hb)+q,vec2i(0),vec2i(hs)-1); let hz=g.res.w/max(textureLoad(dt,min(h*2,vec2i(g.res.xy)-1),0),1e-6); let b=mix(1.-hf,hf,vec2f(q)); let w=(b.x*b.y+.01)/(.003+abs(hz-z)/max(z,hz)); sum+=textureLoad(air,h,0)*w; ws+=w; }
  let A2=sum/ws; col=col*A2.a+A2.rgb+core(o,dir,T,1.);
  return vec4f(max(col,vec3f(0.)),1.);
}`;

// ---------- blends frames over time for clean edges ----------
export const TAA = HEAD + FULL + /* wgsl */`
@group(0) @binding(1) var cur:texture_2d<f32>; @group(0) @binding(2) var hist:texture_2d<f32>; @group(0) @binding(3) var dt:texture_depth_2d; @group(0) @binding(4) var ls:sampler; @group(0) @binding(5) var mv:texture_2d<f32>;
fn tm(c:vec3f)->vec3f{ return c/(1.+max(c.r,max(c.g,c.b))); } fn itm(c:vec3f)->vec3f{ return c/max(1.-max(c.r,max(c.g,c.b)),.002); }
// a sharper look-up into the last picture, so it does not soften a little more with every move
fn past(uv:vec2f,size:vec2f)->vec3f{ let p=uv*size; let c=floor(p-.5)+.5; let f=p-c; let w0=f*(-.5+f*(1.-.5*f)); let w1=1.+f*f*(-2.5+1.5*f); let w2=f*(.5+f*(2.-1.5*f)); let w3=f*f*(-.5+.5*f); let w12=w1+w2; let a=(c-1.)/size; let b=(c+w2/w12)/size; let d=(c+2.)/size;
  var s=tm(textureSampleLevel(hist,ls,b,0.).rgb)*w12.x*w12.y; var k=w12.x*w12.y; s+=tm(textureSampleLevel(hist,ls,vec2f(a.x,b.y),0.).rgb)*w0.x*w12.y; k+=w0.x*w12.y; s+=tm(textureSampleLevel(hist,ls,vec2f(d.x,b.y),0.).rgb)*w3.x*w12.y; k+=w3.x*w12.y; s+=tm(textureSampleLevel(hist,ls,vec2f(b.x,a.y),0.).rgb)*w12.x*w0.y; k+=w12.x*w0.y; s+=tm(textureSampleLevel(hist,ls,vec2f(b.x,d.y),0.).rgb)*w12.x*w3.y; k+=w12.x*w3.y; return max(s/k,vec3f(0.)); }
@fragment fn fs(v:V)->@location(0) vec4f{
  let size=vec2f(textureDimensions(hist)); let ju=g.jit.xy*vec2f(.5,-.5); let at=(v.uv+ju)*g.res.xy; let c=vec2i(floor(at)); let mx=vec2i(g.res.xy)-1; let grow=size/g.res.xy; var m1=vec3f(0.); var m2=vec3f(0.); var near=0.; var nc=clamp(c,vec2i(0),mx); var me=vec3f(0.); var ws=0.; var sure=0.;
  for(var y=-1;y<=1;y++){ for(var x=-1;x<=1;x++){ let r=c+vec2i(x,y); let q=clamp(r,vec2i(0),mx); let s=tm(textureLoad(cur,q,0).rgb); m1+=s; m2+=s*s; let o=(vec2f(r)+.5-at)*grow; let k=exp(-2.*dot(o,o))+1e-5; me+=s*k; ws+=k; sure=max(sure,k); let d=textureLoad(dt,q,0); if(d>near){near=d;nc=q;} } }
  me/=ws; m1/=9.; let sg=sqrt(max(m2/9.-m1*m1,vec3f(0.))); let ruv=(vec2f(nc)+.5)/g.res.xy; let w=g.eye.xyz+rayAt(ruv)*(g.res.w/max(near,g.res.w/60000.)); var pc=g.pvp*vec4f(w,1.); var go=(pc.xy/pc.w)*vec2f(.5,-.5)+.5-(ruv-ju); let own=textureLoad(mv,nc,0); if(own.a>.5){ go=own.xy; pc.w=1.; } /* the drone's parts move by themselves */ let uv=v.uv+go;
  if(g.misc.w>.5||any(uv<vec2f(0.))||any(uv>vec2f(1.))||pc.w<=0.){ return vec4f(itm(me),1.); }
  let was=past(uv,size); let h=clamp(was,m1-sg*1.35,m1+sg*1.35); let gone=smoothstep(.04,.22,length(was-h)); let mv=length(go*size); return vec4f(itm(mix(h,me,mix(.07,.16,clamp(mv*.1,0.,1.))*mix(.45,1.,smoothstep(.1,.7,sure))+gone*.35)*(1.+(hash2(v.p.xy+fract(g.res.z*.618)*97.)-.5)*.003)),1.); } // the tiny dither stops rounding errors from piling up`;
export const DOWN = FULL + /* wgsl */`
@group(0) @binding(0) var t:texture_2d<f32>; @group(0) @binding(1) var s:sampler;
@fragment fn fs(v:V)->@location(0) vec4f{ let p=1./vec2f(textureDimensions(t)); var c=textureSampleLevel(t,s,v.uv,0.).rgb*.25; for(var i=0;i<4;i++){ let a=f32(i)*1.5708+.785; let q=vec2f(cos(a),sin(a)); c+=min(textureSampleLevel(t,s,v.uv+q*p*1.41,0.).rgb,vec3f(40.))*.125; c+=min(textureSampleLevel(t,s,v.uv+q*p*2.83,0.).rgb,vec3f(40.))*.0625; } return vec4f(c,1.); }`;
export const UP = FULL + /* wgsl */`
@group(0) @binding(0) var t:texture_2d<f32>; @group(0) @binding(1) var s:sampler;
@fragment fn fs(v:V)->@location(0) vec4f{ let p=1./vec2f(textureDimensions(t)); var c=textureSampleLevel(t,s,v.uv,0.).rgb*.25; for(var i=0;i<4;i++){ let a=f32(i)*1.5708; let q=vec2f(cos(a),sin(a)); c+=textureSampleLevel(t,s,v.uv+q*p,0.).rgb*.125; c+=textureSampleLevel(t,s,v.uv+vec2f(q.x-q.y,q.x+q.y)*p,0.).rgb*.0625; } return vec4f(c,1.); }`;
// ---------- lens: what is far from the focus melts into soft discs ----------
export const LENS = HEAD + FULL + /* wgsl */`
@group(0) @binding(1) var t:texture_2d<f32>; @group(0) @binding(2) var dt:texture_depth_2d; @group(0) @binding(3) var s:sampler;
// a negative lens belongs to a vehicle: only what lies beyond up.w softens, up to one small widest disc
fn widest()->f32{ return select(.030,min(.030,-g.right.w/g.up.w),g.right.w<0.)*g.res.y; }
fn coc(d:f32)->f32{ let off=d/g.res.w-1./g.up.w; return min(select(abs(off),max(0.,-off),g.right.w<0.)*abs(g.right.w)*g.res.y,widest()); }
@fragment fn fs(v:V)->@location(0) vec4f{ let c=vec2i(v.p.xy); let me=textureLoad(t,c,0); let mc=coc(textureLoad(dt,c,0)); let R=widest(); if(g.right.w==0.){ return me; } let mine=g.right.w<0.; if(mine&&mc<.6){ return me; } let N=select(32,12,mine); /* a vehicle's small discs need few samples, and what is sharp costs nothing */ var sum=vec3f(0.); var ws=0.; var cov=0.; let spin=ign(v.p.xy); if(mc<.8){ var any=false; for(var i=0;i<10;i++){ let a=f32(i)*2.39996+spin; let k=sqrt((f32(i)+.7)/10.)*R; if(coc(textureLoad(dt,clamp(c+vec2i(vec2f(cos(a),sin(a))*k),vec2i(0),vec2i(g.res.xy)-1),0))>max(k*.6,2.)){ any=true; break; } } if(!any){ return me; } }
  for(var i=0;i<N;i++){ let k=sqrt((f32(i)+spin)/f32(N)); let a=f32(i)*2.39996+spin*6.283; let q=v.p.xy+vec2f(cos(a),sin(a))*k*R; let u=clamp(q,vec2f(.5),g.res.xy-.5); let sc=coc(textureLoad(dt,vec2i(u),0)); let w=smoothstep(k*R-1.5,k*R+1.5,sc); let col=min(textureSampleLevel(t,s,u/g.res.xy,0.).rgb,vec3f(14.)); let W=w/max(sc*sc,1.); sum+=col*W; ws+=W; cov+=w*(R*R)/max(sc*sc,R*R*.04)/f32(N); }
  if(ws<=0.){ return me; } let b=max(clamp(cov*1.3,0.,1.),smoothstep(.8,2.5,mc)); return vec4f(mix(me.rgb,sum/ws,b*smoothstep(0.,.35,cov+mc)),1.); }`;
// ---------- film: exposure, glow, ACES curve, cold grade, grain ----------
export const FILM = HEAD + FULL + /* wgsl */`
@group(0) @binding(1) var t:texture_2d<f32>; @group(0) @binding(2) var b:texture_2d<f32>; @group(0) @binding(3) var s:sampler;
fn aces(x:vec3f)->vec3f{ let m=mat3x3f(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777); let n=mat3x3f(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); let v=m*x; let a=v*(v+.0245786)-.000090537; let c=v*(.983729*v+.4329510)+.238081; return clamp(n*(a/c),vec3f(0.),vec3f(1.)); }
fn cv(x:vec3f)->vec3f{ return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.)); }
fn vivid(x:vec3f,gr:f32,q:vec2f)->vec3f{ var c=x*(1.-dot(q,q)*.28); c=.18*pow(max(c,vec3f(1e-5))/.18,vec3f(g.art.w)); let pk=max(c.r,max(c.g,c.b)); c=mix(c/pk*cv(vec3f(pk)),cv(c),.5);
  var L=pow(max(mat3x3f(.4122215,.2119035,.0883025,.5363325,.6806995,.2817188,.0514460,.1073970,.6299787)*c,vec3f(0.)),vec3f(1./3.)); var o=mat3x3f(.2104543,1.9779985,.0259040,.7936178,-2.4285922,.7827718,-.0040720,.4505937,-.8086758)*L; let ch=length(o.yz); let s=1.+g.art.z*(1.-smoothstep(.04,.26,ch)*.75); let day=smoothstep(.6,1.3,g.sunc.w); let sw=1.-smoothstep(.15,.6,o.x); let hw=smoothstep(.6,1.,o.x)*day; o=vec3f(o.x,o.yz*s)+vec3f(0.,-.004,-.020)*sw*.4+vec3f(0.,.002,.010)*hw*.4;
  L=mat3x3f(1.,1.,1.,.3963378,-.1055613,-.0894842,.2158038,-.0638542,-1.2914855)*o; c=mat3x3f(4.0767417,-1.2684380,-.0041961,-3.3077116,2.6097574,-.7034186,.2309699,-.3413194,1.7076147)*(L*L*L); c=clamp(c,vec3f(0.),vec3f(1.)); return select(1.055*pow(c,vec3f(1./2.4))-.055,c*12.92,c<=vec3f(.0031308))+gr*.012; }
@fragment fn fs(v:V)->@location(0) vec4f{ let p=1./vec2f(textureDimensions(t)); let c0=textureSampleLevel(t,s,v.uv,0.).rgb; let nb=(textureSampleLevel(t,s,v.uv+vec2f(p.x,0.),0.).rgb+textureSampleLevel(t,s,v.uv-vec2f(p.x,0.),0.).rgb+textureSampleLevel(t,s,v.uv+vec2f(0.,p.y),0.).rgb+textureSampleLevel(t,s,v.uv-vec2f(0.,p.y),0.).rgb)*.25; var c=max(c0+clamp((c0-nb)*.45,-c0*.3,c0*.3),vec3f(0.));
  c=mix(c,textureSampleLevel(b,s,v.uv,0.).rgb,g.look.y); let q=v.uv-.5; if(g.art.x>.5){ return vec4f(vivid(c*g.look.x*1.8,hash2(v.p.xy+g.res.z%61.)-.5,q),1.); } c*=1.-dot(q,q)*.75; c=aces(c*g.look.x*1.8); let l=dot(c,vec3f(.2126,.7152,.0722)); c=mix(vec3f(l),c,.92); c=mix(c*vec3f(.86,1.02,1.05),c*vec3f(1.03,1.,.95),smoothstep(.0,.65,l)); c=pow(c,vec3f(1./2.2)); c=mix(c,c*c*(3.-2.*c),.38); let gr=hash2(v.p.xy+g.res.z%61.)-.5; c+=gr*g.look.z*(1.-l*.6); return vec4f(c,1.); }`;
