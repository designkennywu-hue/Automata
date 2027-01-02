// The test renderer: textured surfaces, one very sharp sun shadow map, bounced light from a 3D grid, reflections, haze and a film-like finish.
import {textures} from './textures.js';
export const MATS=[]; const ids={};
// layer, metres per tile, colour, roughness change, metal, kind (0 solid, 1 leaf, 2 window glass, 3 light, 4 water), 1 = uses its own texture coordinates
export const mat=(name,layer,scale,col=[1,1,1],rough=0,metal=0,kind=0,own=0)=>{ids[name]=MATS.length;MATS.push([layer,scale,rough,metal,...col,kind+8*own]);return ids[name]};
export const id=n=>{if(!(n in ids))throw Error('no material '+n);return ids[n]};
const COMMON=/*wgsl*/`
struct G{vp:mat4x4f,inv:mat4x4f,prev:mat4x4f,sun:mat4x4f,eye:vec4f,dir:vec4f,res:vec4f,lo:vec4f,dim:vec4f,k:vec4f}
struct M{a:vec4f,b:vec4f}
const PI=3.14159265;
fn ign(p:vec2f,f:f32)->f32{return fract(52.9829189*fract(dot(p+5.588238*f,vec2f(.06711056,.00583715))));}
fn h3(p:vec3f)->f32{var q=fract(p*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
fn n3(p:vec3f)->f32{let i=floor(p);let f=fract(p);let s=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3f(1.,0.,0.)),s.x),mix(h3(i+vec3f(0.,1.,0.)),h3(i+vec3f(1.,1.,0.)),s.x),s.y),mix(mix(h3(i+vec3f(0.,0.,1.)),h3(i+vec3f(1.,0.,1.)),s.x),mix(h3(i+vec3f(0.,1.,1.)),h3(i+1.),s.x),s.y),s.z);}
fn sky(d:vec3f,L:vec3f)->vec3f{let y=max(d.y,0.);var c=mix(vec3f(.58,.72,.88),vec3f(.085,.205,.47),pow(y,.42));c*=1.05;let s=max(dot(d,L),0.);c+=vec3f(1.,.82,.58)*(.16*pow(s,8.)+.5*pow(s,90.));let w=n3(d*vec3f(3.,9.,3.)/(.25+y))*.6+n3(d*vec3f(8.,20.,8.)/(.25+y))*.4;c=mix(c,vec3f(.86,.90,.95),.20*smoothstep(.55,.9,w)*smoothstep(.02,.3,y));return select(c,mix(c,vec3f(.30,.27,.22),min(1.,-d.y*6.)),d.y<0.);}
`;
const GEO=COMMON+/*wgsl*/`
struct I{x:vec4f,y:vec4f,z:vec4f,c:vec4f}
@group(0) @binding(0) var<uniform> g:G; @group(0) @binding(1) var<storage,read> inst:array<I>; @group(0) @binding(2) var<storage,read> mats:array<M>;
@group(0) @binding(3) var ta:texture_2d_array<f32>; @group(0) @binding(4) var tb:texture_2d_array<f32>; @group(0) @binding(5) var s:sampler;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) @interpolate(flat) m:u32,@location(4) @interpolate(flat) f:vec3f,@location(5) @interpolate(flat) c:vec4f}
fn go(v:vec3f,n:vec3f,uv:vec2f,m:f32,i:u32,vp:mat4x4f)->O{let q=inst[i];let w=vec3f(dot(q.x.xyz,v)+q.x.w,dot(q.y.xyz,v)+q.y.w,dot(q.z.xyz,v)+q.z.w);let N=normalize(vec3f(dot(q.x.xyz,n),dot(q.y.xyz,n),dot(q.z.xyz,n)));return O(vp*vec4f(w,1.),w,N,uv,u32(m),N,q.c);}
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) m:f32,@builtin(instance_index) i:u32)->O{return go(v,n,uv,m,i,g.vp);}
@vertex fn vsun(@location(0) v:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) m:f32,@builtin(instance_index) i:u32)->O{return go(v,n,uv,m,i,g.sun);}
@fragment fn fsun(o:O){let a=mats[o.m].a;let k=u32(mats[o.m].b.w)&7u;let t=textureSampleLevel(ta,s,o.uv,i32(a.x),2.).a;if(k==1u&&t<.45){discard;}}
struct F{@location(0) a:vec4f,@location(1) n:vec4f,@location(2) x:vec4f,@location(3) e:vec4f}
fn room(p:vec3f,d:vec3f,N:vec3f,T:vec3f,seed:f32)->vec3f{ // a dim room behind each pane, with a curtain or a lamp
 let q=vec2f(dot(p,T),p.y)/vec2f(3.2,3.6);let id=floor(q);let f=fract(q);let v=vec3f(dot(d,T)/3.2,d.y/3.6,max(.02,-dot(d,N))/4.);let t=min(min((select(0.,1.,v.x>0.)-f.x)/v.x,(select(0.,1.,v.y>0.)-f.y)/v.y),1./v.z);let h=vec3f(f,0.)+v*t;let r=h3(vec3f(id,seed));let sh=.4+.6*(1.-h.z);var c=mix(vec3f(.10,.085,.07),vec3f(.16,.145,.13),r)*sh;if(h.y>.985){c*=1.6;}if(h.y<.015){c=vec3f(.07,.04,.025);}let book=.6*step(.6,r)*step(.98,h.z)*step(h.y,.75);c=mix(c,vec3f(.16,.09,.05)*(.4+h3(vec3f(floor(h.x*40.),floor(h.y*9.),r))),book);if(f.x<.13*r||f.x>1.-.15*r){c=vec3f(.34,.31,.26);}return c*.55+step(.86,r)*vec3f(.55,.34,.15)*exp(-3.*length(h-vec3f(.5,.7,.6)));}
@fragment fn fs(o:O,@builtin(front_facing) ff:bool)->F{
 let a=mats[o.m].a;let b=mats[o.m].b;let fl=u32(b.w);let kind=fl&7u;let own=(fl&8u)!=0u;let L=i32(a.x);
 var N=normalize(o.n);var fN=normalize(o.f);let dx=dpdx(o.w);let dy=dpdy(o.w);let ux=dpdx(o.uv);let uy=dpdy(o.uv);let V=normalize(o.w-g.eye.xyz);
 var T=normalize(cross(vec3f(0.,1.,0.),fN)+vec3f(1e-5,0.,0.));var B=vec3f(0.,1.,0.);var uv=vec2f(dot(o.w,T),o.w.y);var gx=vec2f(dot(dx,T),dx.y);var gy=vec2f(dot(dy,T),dy.y);
 if(abs(fN.y)>.72){T=vec3f(1.,0.,0.);B=vec3f(0.,0.,1.);uv=o.w.xz;gx=dx.xz;gy=dy.xz;}
 if(own){uv=o.uv;gx=ux;gy=uy;let c1=cross(dy,N);let c2=cross(N,dx);let t=c1*ux.x+c2*uy.x;let q=c1*ux.y+c2*uy.y;let k=inverseSqrt(max(max(dot(t,t),dot(q,q)),1e-20));T=t*k;B=q*k;}
 uv/=a.y;gx/=a.y;gy/=a.y;if(!own){uv.y=-uv.y;gx.y=-gx.y;gy.y=-gy.y;}
 let bias=.6;let t=textureSampleGrad(ta,s,uv,L,gx*bias,gy*bias);let u=textureSampleGrad(tb,s,uv,L,gx*bias,gy*bias);
 var c=t.rgb*t.rgb*b.rgb;var tint=o.c.rgb;var rough=clamp(u.z+a.z,.04,1.);var ao=u.w;var e=vec3f(0.);
 if(kind==1u){let mip=log2(max(length(gx),length(gy))*2048.);if(t.a*(1.+max(0.,mip-1.)*.22)<.42){discard;}if(!ff){N=-N;}N=normalize(N);
  if(L==14){c=select(c,t.rgb*t.rgb*tint,t.a>.95||min(t.r,min(t.g,t.b))>.55);tint=vec3f(1.);}
  c*=tint;return F(vec4f(sqrt(c),.62),vec4f(N,1.),vec4f(0.,1.,0.,0.),vec4f(0.,0.,0.,1.));}
 if(kind==3u){return F(vec4f(sqrt(c),1.),vec4f(N,0.),vec4f(0.,1.,0.,0.),vec4f(c*tint*o.c.w,1.));}
 if(kind==2u){let q=n3(vec3f(floor(uv*a.y/vec2f(.8,1.)),3.))-.5;N=normalize(N+T*(q*.012+.006*(n3(o.w*1.3)-.5))+B*.008*(n3(o.w*1.1+9.)-.5));return F(vec4f(.10,.10,.10,.04),vec4f(N,2.),vec4f(0.,1.,0.,0.),vec4f(room(o.w,V,fN,T,o.c.w),1.));}
 if(kind==4u){let w=o.w*2.4;let tm=g.k.x;let x=n3(w+vec3f(tm*.5,0.,tm*.3))-n3(w+vec3f(.4+tm*.5,0.,tm*.3));let z=n3(w+vec3f(7.,0.,tm*.6))-n3(w+vec3f(7.,0.,.4+tm*.6));return F(vec4f(sqrt(c*.25),.05),vec4f(normalize(vec3f(x*.12,1.,z*.12)),2.),vec4f(0.,1.,0.,0.),vec4f(0.,0.,0.,1.));}
 let nm=u.xy*2.-1.;let nz=sqrt(max(.05,1.-dot(nm,nm)));N=normalize(T*nm.x-B*nm.y*select(-1.,1.,own)+N*nz);
 // age: broad colour change, rain streaks down walls, dust on ledges
 if(a.w<.5){let w=n3(o.w*.23)*.6+n3(o.w*.9)*.4;c*=.80+.40*w;if(abs(fN.y)<.5&&L<2){let st=n3(vec3f(dot(o.w,T)*2.6,o.w.y*.16,4.))*.6+n3(vec3f(dot(o.w,T)*8.,o.w.y*.3,8.))*.4;c*=mix(vec3f(1.),vec3f(.58,.54,.47),smoothstep(.5,.85,st)*.75);}}
 return F(vec4f(sqrt(c*tint),rough),vec4f(N,0.),vec4f(a.w,ao,0.,0.),vec4f(0.,0.,0.,1.));}
`;
const LIT=COMMON+/*wgsl*/`
@group(0) @binding(0) var<uniform> g:G; @group(0) @binding(1) var sm:texture_depth_2d; @group(0) @binding(2) var cs:sampler_comparison; @group(0) @binding(3) var ls:sampler;
@group(0) @binding(4) var sr:texture_3d<f32>; @group(0) @binding(5) var sg:texture_3d<f32>; @group(0) @binding(6) var sb:texture_3d<f32>; @group(0) @binding(7) var rad:texture_3d<f32>;
fn cell(p:vec3f)->vec3f{return (p-g.lo.xyz)/(g.dim.xyz);}
fn inside(u:vec3f)->bool{return all(u>vec3f(.004))&&all(u<vec3f(.996));}
fn bounce(p:vec3f,n:vec3f)->vec3f{let u=cell(p);let q=clamp(u,vec3f(.006),vec3f(.994));let a=textureSampleLevel(sr,ls,q,0.);let b=textureSampleLevel(sg,ls,q,0.);let c=textureSampleLevel(sb,ls,q,0.);let E=max(vec3f(a.x+1.7*dot(a.yzw,n),b.x+1.7*dot(b.yzw,n),c.x+1.7*dot(c.yzw,n)),vec3f(.15*a.x,.15*b.x,.15*c.x));
 let f=mix(vec3f(.10,.095,.08),vec3f(.34,.44,.60),.5+.5*n.y);let d=max(max(abs(u.x-.5),abs(u.z-.5)),u.y-.5);return mix(E,f,smoothstep(.44,.5,d));}
fn cone(o:vec3f,d:vec3f,far:f32)->vec4f{var c=vec3f(0.);var a=0.;var t=.7;for(var i=0;i<56;i++){let u=cell(o+d*t);if(!inside(u)||a>.97||t>far){break;}let v=textureSampleLevel(rad,ls,u,0.);c+=(1.-a)*v.rgb;a+=(1.-a)*min(1.,v.a*1.3);t+=.38+.02*t;}return vec4f(c,a);}
`;
const LIGHT=LIT+/*wgsl*/`
@group(0) @binding(8) var ga:texture_2d<f32>; @group(0) @binding(9) var gn:texture_2d<f32>; @group(0) @binding(10) var gx:texture_2d<f32>; @group(0) @binding(11) var ge:texture_2d<f32>; @group(0) @binding(12) var gd:texture_depth_2d; @group(0) @binding(13) var old:texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.,0.,1.);}
fn wpos(px:vec2f,z:f32)->vec3f{let n=vec2f(px.x/g.res.x*2.-1.,1.-px.y/g.res.y*2.);let q=g.inv*vec4f(n,z,1.);return q.xyz/q.w;}
fn sunlit(p:vec3f,n:vec3f,j:f32,soft:bool)->f32{let q=g.sun*vec4f(p+n*.035,1.);let uv=q.xy*vec2f(.5,-.5)+.5;if(any(uv<vec2f(0.))||any(uv>vec2f(1.))){return 1.;}let R=vec2f(f32(textureDimensions(sm).x));if(!soft){return textureSampleCompareLevel(sm,cs,uv,q.z-.0002);}
 var bl=0.;var nb=0.;let a0=j*6.283;for(var i=0;i<8;i++){let r=sqrt((f32(i)+.5)/8.)*30.;let a=a0+f32(i)*2.4;let z=textureLoad(sm,vec2i(clamp(uv*R+r*vec2f(cos(a),sin(a)),vec2f(0.),R-1.)),0);if(z<q.z-.0003){bl+=z;nb+=1.;}}
 if(nb<.5){return 1.;}let gap=(q.z-bl/nb)*g.k.w;let w=clamp(gap*.0095*g.k.z,1.1,34.);var s=0.;for(var i=0;i<12;i++){let r=sqrt((f32(i)+.5)/12.)*w;let a=a0+f32(i)*2.4;s+=textureSampleCompareLevel(sm,cs,uv+r*vec2f(cos(a),sin(a))/R,q.z-.0002);}return s/12.;}
fn occ(px:vec2f,p:vec3f,n:vec3f,j:f32,dist:f32)->f32{let R=clamp(.95*g.res.y/dist,5.,150.);var o=0.;for(var i=0;i<14;i++){let r=(f32(i)+j)/14.;let a=(f32(i)*2.4+j*6.283);let q=px+vec2f(cos(a),sin(a))*R*r*r+.5*sign(vec2f(cos(a),sin(a)));if(any(q<vec2f(0.))||any(q>=g.res.xy)){continue;}let z=textureLoad(gd,vec2i(q),0);if(z<=0.){continue;}let d=wpos(q,z)-p;let l=length(d);o+=max(0.,dot(d/max(l,1e-4),n)-.09)*smoothstep(1.7,.25,l);}return clamp(1.-o/14.*2.5,0.,1.);}
fn ssr(o:vec3f,d:vec3f,j:f32)->vec4f{var t=.15+.25*j;for(var i=0;i<30;i++){let p=o+d*t;let q=g.vp*vec4f(p,1.);if(q.w<=.1){break;}let u=q.xy/q.w*vec2f(.5,-.5)+.5;if(any(u<vec2f(0.))||any(u>vec2f(1.))){break;}let z=textureLoad(gd,vec2i(u*g.res.xy),0);if(z>q.z/q.w&&z>0.){let b=wpos(u*g.res.xy,z);if(distance(b,p)<.35+.22*t){let e=min(min(u.x,1.-u.x),min(u.y,1.-u.y));let h=g.prev*vec4f(b,1.);let pu=h.xy/h.w*vec2f(.5,-.5)+.5;return vec4f(textureSampleLevel(old,ls,pu,0.).rgb,smoothstep(0.,.07,e));}}t*=1.17;t+=.05;}return vec4f(0.);}
@fragment fn fs(@builtin(position) fp:vec4f)->@location(0) vec4f{
 let ip=vec2i(fp.xy);let z=textureLoad(gd,ip,0);let L=g.dir.xyz;let sc=vec3f(1.,.845,.64)*g.dir.w;let j=ign(fp.xy,g.k.y);let far=z<=0.;let p=wpos(fp.xy,select(z,1e-5,far));let V=normalize(g.eye.xyz-p);let dist=select(distance(p,g.eye.xyz),900.,far);var c=sky(-V,L);
 if(far){let s=dot(-V,L);c+=vec3f(20.,16.,10.)*smoothstep(.99996,.99999,s);}
 else{
  let A=textureLoad(ga,ip,0);let Nk=textureLoad(gn,ip,0);let X=textureLoad(gx,ip,0);let al=A.rgb*A.rgb;let N=normalize(Nk.xyz);let k=i32(Nk.w+.5);let rough=max(A.a,.045);let metal=X.x;
  let nl=dot(N,L);let vis=sunlit(p,select(N,L,k==1),j,true);let ao=occ(fp.xy,p,N,j,dist)*mix(1.,X.y,.55);
  let H=normalize(V+L);let nv=max(dot(N,V),.02);let nh=max(dot(N,H),0.);let vh=max(dot(V,H),0.);let f0=mix(vec3f(.04),al,metal);let a=rough*rough;let a2=a*a;let D=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.));let vis2=.5/mix(2.*max(nl,0.)*nv,max(nl,0.)+nv,a);let Fr=f0+(1.-f0)*pow(1.-vh,5.);
  let amb=bounce(p+N*.55,N);let dif=al*(1.-metal);
  let aoc=mix(vec3f(ao),vec3f(1.),.28*al*(1.-ao)*2.);
  c=dif*amb*aoc;
  if(k==1){let th=pow(max(dot(-V,L),0.),3.);c+=dif*sc*vis*(.62*max(nl,0.)+.16)/PI*1.25;c+=al*vec3f(1.15,1.25,.42)*sc*vis*(.30*max(-nl,0.)+.55*th)/PI*1.3;c+=dif*bounce(p-N*.5,-N)*.35*ao;c+=sc*vis*.022*pow(nh,24.)*max(nl,0.);}
  else{c+=(dif/PI+D*vis2*Fr)*sc*max(nl,0.)*vis;}
  // reflections
  if(k!=1){let R=reflect(-V,N);let fe=f0+(max(vec3f(1.-rough),f0)-f0)*pow(1.-nv,5.);var s=vec3f(0.);
   if(rough<.3){var q=sky(R,L);let v=cone(p+N*.5,R,42.);q=v.rgb+q*(1.-v.a);let r=ssr(p+N*.04,R,j);q=mix(q,r.rgb,r.a);s=q;if(k==2){s*=1.35;}}
   else{s=mix(bounce(p+N*.6,R),sky(R,L)*.0+bounce(p+N*.6,R),1.);s*=mix(ao,1.,.2);}
   c+=s*fe*mix(1.,.55,rough*(1.-metal));}
  c+=textureLoad(ge,ip,0).rgb;
  // distance haze takes the sky's colour
  let fogd=max(0.,dist-18.);let hz=1.-exp(-fogd*.0011);c=mix(c,mix(vec3f(.56,.66,.76),vec3f(.98,.88,.72),.45*pow(max(dot(-V,L),0.),4.)),hz);}
 // sunlight caught in the air between buildings
 var sh=0.;let m=min(dist,60.);for(var i=0;i<7;i++){let t=(f32(i)+j)/7.*m;sh+=sunlit(g.eye.xyz-V*t,vec3f(0.),0.,false);}let ph=.25+1.4*pow(max(dot(-V,L),0.),6.);c+=sc*vec3f(1.,.95,.88)*sh/7.*(1.-exp(-m*.0016))*ph*.13;
 return vec4f(min(c,vec3f(40.)),1.);}
`;
const GI=LIT+/*wgsl*/`
@group(0) @binding(8) var va:texture_3d<f32>; @group(0) @binding(9) var vn:texture_3d<f32>; @group(0) @binding(10) var ve:texture_3d<f32>;
@group(1) @binding(0) var outR:texture_storage_3d<rgba16float,write>;
@compute @workgroup_size(4,4,4) fn light(@builtin(global_invocation_id) i:vec3u){let s=textureDimensions(va);if(any(i>=s)){return;}let a=textureLoad(va,i,0);if(a.a<.01){textureStore(outR,i,vec4f(0.));return;}let n=textureLoad(vn,i,0).xyz;let l=length(n);let N=n/max(l,.01);let p=g.lo.xyz+(vec3f(i)+.5)/vec3f(s)*g.dim.xyz;
 let q=g.sun*vec4f(p+N*.5+g.dir.xyz*.15,1.);let uv=q.xy*vec2f(.5,-.5)+.5;var v=0.;for(var k=0;k<4;k++){v+=textureSampleCompareLevel(sm,cs,uv+(vec2f(f32(k&1),f32(k>>1u))-.5)*.35/g.dim.w,q.z-.0006)*.25;}
 let leaf=step(l,.35);let sun=vec3f(1.,.845,.64)*g.dir.w*v*mix(max(dot(N,g.dir.xyz),0.),.35,leaf)/PI;let e=textureLoad(ve,i,0).rgb*14.;textureStore(outR,i,vec4f((a.rgb*(sun+bounce(p+N*.8,N))+e)*a.a,a.a));}
`;
const PROBE=LIT+/*wgsl*/`
@group(1) @binding(0) var oR:texture_storage_3d<rgba16float,write>; @group(1) @binding(1) var oG:texture_storage_3d<rgba16float,write>; @group(1) @binding(2) var oB:texture_storage_3d<rgba16float,write>; @group(1) @binding(3) var<storage,read_write> acc:array<vec4f>;
@compute @workgroup_size(4,4,4) fn probe(@builtin(global_invocation_id) i:vec3u){let s=textureDimensions(oR);if(any(i>=s)){return;}let n=i.x+s.x*(i.y+s.y*i.z);let st=g.dim.xyz/vec3f(s);var p=g.lo.xyz+(vec3f(i)+.5)*st;
 var o=p;var best=textureSampleLevel(rad,ls,cell(p),0.).a;if(best>.25){for(var k=0;k<6;k++){var d=vec3f(0.);d[k/2]=select(-.8,.8,k%2==0);let a=textureSampleLevel(rad,ls,cell(p+d),0.).a;if(a<best-.05){best=a;o=p+d;}}}
 var r=vec4f(0.);var q=vec4f(0.);var b=vec4f(0.);let K=6;let f=g.k.y;let h=h3(vec3f(i)+.5);for(var k=0;k<K;k++){let m=f*f32(K)+f32(k);let u=fract(h+m*.754877666);let v=fract(h3(vec3f(i.zxy)+9.)+m*.569840296);let z=1.-2.*u;let t=sqrt(max(0.,1.-z*z));let d=vec3f(t*cos(v*6.2831853),z,t*sin(v*6.2831853));let c=cone(o,d,46.);var S=sky(d,vec3f(0.,-1.,0.))*1.15;if(d.y<0.){S=vec3f(.16,.15,.13);}let L=min(c.rgb+S*(1.-c.a),vec3f(6.));let w=vec4f(1.,d);r+=w*L.r;q+=w*L.g;b+=w*L.b;}
 let N=min(f,400.);let a=1./(N+1.);let k=n*3u;let kk=f32(K);acc[k]=mix(acc[k],r/kk,a);acc[k+1u]=mix(acc[k+1u],q/kk,a);acc[k+2u]=mix(acc[k+2u],b/kk,a);textureStore(oR,i,acc[k]);textureStore(oG,i,acc[k+1u]);textureStore(oB,i,acc[k+2u]);}
`;
const POST=COMMON+/*wgsl*/`
@group(0) @binding(0) var<uniform> g:G; @group(0) @binding(1) var a:texture_2d<f32>; @group(0) @binding(2) var b:texture_2d<f32>; @group(0) @binding(3) var s:sampler; @group(0) @binding(4) var d:texture_depth_2d;
struct V{@builtin(position) p:vec4f,@location(0) uv:vec2f}
@vertex fn vs(@builtin(vertex_index) i:u32)->V{let q=vec2f(f32((i<<1u)&2u),f32(i&2u));return V(vec4f(q*2.-1.,0.,1.),vec2f(q.x,1.-q.y));}
fn yc(c:vec3f)->vec3f{let t=c/(1.+max(c.r,max(c.g,c.b)));return vec3f(dot(t,vec3f(.25,.5,.25)),t.r-t.b,-.5*t.r+t.g-.5*t.b);}
fn cy(c:vec3f)->vec3f{let t=max(vec3f(c.x+.5*c.y-.5*c.z,c.x+.5*c.z,c.x-.5*c.y-.5*c.z),vec3f(0.));return t/max(.02,1.-max(t.r,max(t.g,t.b)));}
fn cat(uv:vec2f)->vec3f{let R=g.res.xy;let p=uv*R-.5;let i=floor(p);let f=p-i;let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let w=w1+w2;let u0=(i-.5)/R;let u1=(i+.5+w2/w)/R;let u2=(i+2.5)/R;var c=textureSampleLevel(b,s,u1,0.).rgb*w.x*w.y;c+=textureSampleLevel(b,s,vec2f(u0.x,u1.y),0.).rgb*w0.x*w.y+textureSampleLevel(b,s,vec2f(u2.x,u1.y),0.).rgb*w3.x*w.y+textureSampleLevel(b,s,vec2f(u1.x,u0.y),0.).rgb*w.x*w0.y+textureSampleLevel(b,s,vec2f(u1.x,u2.y),0.).rgb*w.x*w3.y;let k=w.x*w.y+w0.x*w.y+w3.x*w.y+w.x*w0.y+w.x*w3.y;return max(c/k,vec3f(0.));}
@fragment fn taa(v:V)->@location(0) vec4f{let i=vec2i(v.p.xy);var m1=vec3f(0.);var m2=vec3f(0.);var z=0.;var zi=i;let hi=vec2i(g.res.xy)-1;for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let q=clamp(i+vec2i(x,y),vec2i(0),hi);let c=yc(textureLoad(a,q,0).rgb);m1+=c;m2+=c*c;let e=textureLoad(d,q,0);if(e>z){z=e;zi=q;}}}
 let cur=yc(textureLoad(a,i,0).rgb);m1/=9.;let sd=sqrt(max(m2/9.-m1*m1,vec3f(0.)));let px=vec2f(zi)+.5;let n=vec2f(px.x/g.res.x*2.-1.,1.-px.y/g.res.y*2.);let w=g.inv*vec4f(n,max(z,1e-5),1.);let q=g.prev*vec4f(w.xyz/w.w,1.);let uv=q.xy/q.w*vec2f(.5,-.5)+.5+(v.p.xy-px)/g.res.xy;
 if(g.k.z>1e6||any(uv<vec2f(0.))||any(uv>vec2f(1.))||g.res.z>.5){return vec4f(cy(cur),1.);}
 let still=g.res.w;let ex=mix(1.15,3.,still);var h=yc(cat(uv));h=clamp(h,m1-sd*ex,m1+sd*ex);return vec4f(cy(mix(h,cur,mix(.09,.045,still))),1.);}
@fragment fn down(v:V)->@location(0) vec4f{let t=1./vec2f(textureDimensions(a));var c=textureSampleLevel(a,s,v.uv,0.).rgb*.25;for(var i=0;i<4;i++){let o=vec2f(f32(i&1)*2.-1.,f32(i>>1u)*2.-1.);c+=textureSampleLevel(a,s,v.uv+o*t*1.5,0.).rgb*.1875;}return vec4f(min(c,vec3f(12.)),1.);}
fn agx(x:vec3f)->vec3f{let m=mat3x3f(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);var v=clamp((log2(max(m*x,vec3f(1e-9)))+12.47393)/16.5,vec3f(0.),vec3f(1.));let y=v*v;let w=y*y;v=15.5*w*y-40.14*w*v+31.96*w-6.868*y*v+.4298*y+.1191*v-.00232;let l=dot(v,vec3f(.2126,.7152,.0722));v=pow(max(v,vec3f(0.)),vec3f(1.38));v=mix(vec3f(dot(v,vec3f(.2126,.7152,.0722))),v,1.36);let n=mat3x3f(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(n*v,vec3f(0.),vec3f(1.));}
@fragment fn out(v:V)->@location(0) vec4f{let i=vec2i(v.p.xy);let hi=vec2i(g.res.xy)-1;let c=textureLoad(a,i,0).rgb;var n=vec3f(0.);for(var k=0;k<4;k++){let o=array<vec2i,4>(vec2i(1,0),vec2i(-1,0),vec2i(0,1),vec2i(0,-1))[k];let q=textureLoad(a,clamp(i+o,vec2i(0),hi),0).rgb;n+=q/(1.+q);}let t=c/(1.+c);let sh=clamp(t+(t-n*.25)*.42,vec3f(0.),vec3f(.985));var x=sh/(1.-sh);
 var bl=vec3f(0.);for(var m=1;m<6;m++){bl+=textureSampleLevel(b,s,v.uv,f32(m)).rgb*.2;}x=mix(x,bl,.05);var av=0.;for(var i=0;i<9;i++){let c=textureSampleLevel(b,s,vec2f(.2+.3*f32(i%3),.25+.25*f32(i/3)),5.).rgb;av+=log(dot(c,vec3f(.2126,.7152,.0722))+.004)/9.;}x*=clamp(pow(.34/exp(av),.72),.75,7.);let q=v.uv-.5;x*=1.-.32*dot(q,q);x=agx(x*g.eye.w);x+=(ign(v.p.xy,g.k.y)-.5)/255.;return vec4f(x,1.);}
`;
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const inv=m=>{const a=Array.from({length:4},(_,r)=>[0,1,2,3].map(c=>m[c*4+r]).concat([0,1,2,3].map(c=>+(c===r))));for(let i=0;i<4;i++){let p=i;for(let r=i;r<4;r++)if(Math.abs(a[r][i])>Math.abs(a[p][i]))p=r;[a[i],a[p]]=[a[p],a[i]];const d=a[i][i];a[i]=a[i].map(v=>v/d);for(let r=0;r<4;r++)if(r!==i){const f=a[r][i];a[r]=a[r].map((v,k)=>v-f*a[i][k])}}const o=new Float32Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=a[r][c+4];return o};
const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const viewM=(e,r,u,b)=>new Float32Array([r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,-dot(r,e),-dot(u,e),-dot(b,e),1]);
export async function renderer(canvas,scene,o={}){
 const ad=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});if(!ad)throw Error('This browser has no WebGPU');
 const time=ad.features.has('timestamp-query'),want=Math.min(8192,ad.limits.maxTextureDimension2D),dev=await ad.requestDevice({requiredFeatures:time?['timestamp-query']:[],requiredLimits:{maxBufferSize:Math.min(ad.limits.maxBufferSize,1<<30),maxStorageBufferBindingSize:Math.min(ad.limits.maxStorageBufferBindingSize,1<<29),maxTextureDimension2D:want,maxColorAttachmentBytesPerSample:32}});
 const errs=[];dev.addEventListener('uncapturederror',e=>{if(errs.length<5)errs.push(e.error.message.slice(0,900))});
 const ctx=canvas.getContext('webgpu'),fmt=navigator.gpu.getPreferredCanvasFormat();ctx.configure({device:dev,format:fmt,alphaMode:'opaque',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC});
 const mod=async(label,code)=>{const m=dev.createShaderModule({label,code}),i=await m.getCompilationInfo();for(const q of i.messages)if(q.type==='error')throw Error(`${label} line ${q.lineNum}: ${q.message} :: ${code.split('\n')[q.lineNum-1].slice(Math.max(0,q.linePos-80),q.linePos+80)}`);return m};
 const [geo,lit,gi,pr,post]=await Promise.all([mod('surfaces',GEO),mod('light',LIGHT),mod('grid light',GI),mod('bounce',PROBE),mod('finish',POST)]),[TA,TB]=await textures(dev,o.tex||2048),TU=GPUTextureUsage,BU=GPUBufferUsage;
 const buf=(d,usage)=>{const b=dev.createBuffer({size:Math.max(16,d.byteLength),usage:usage|BU.COPY_DST});dev.queue.writeBuffer(b,0,d);return b},U=dev.createBuffer({size:416,usage:BU.UNIFORM|BU.COPY_DST}),vb=buf(scene.verts,BU.VERTEX),ins=buf(scene.inst,BU.STORAGE),mb=buf(new Float32Array(MATS.flat()),BU.STORAGE);
 const samp=dev.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',addressModeU:'repeat',addressModeV:'repeat',maxAnisotropy:8}),lin=dev.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'}),cmp=dev.createSampler({compare:'less-equal',magFilter:'linear',minFilter:'linear'});
 const bl=dev.createBindGroupLayout({entries:[{binding:0,visibility:3,buffer:{}},{binding:1,visibility:1,buffer:{type:'read-only-storage'}},{binding:2,visibility:2,buffer:{type:'read-only-storage'}},...[3,4].map(b=>({binding:b,visibility:2,texture:{viewDimension:'2d-array'}})),{binding:5,visibility:2,sampler:{}}]}),pl=dev.createPipelineLayout({bindGroupLayouts:[bl]}),vbl=[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:1,offset:12,format:'float32x3'},{shaderLocation:2,offset:24,format:'float32x2'},{shaderLocation:3,offset:32,format:'float32'}]}];
 const geoP=await dev.createRenderPipelineAsync({layout:pl,vertex:{module:geo,entryPoint:'vs',buffers:vbl},fragment:{module:geo,entryPoint:'fs',targets:['rgba8unorm','rgba16float','rgba8unorm','rgba16float'].map(format=>({format}))},primitive:{cullMode:'none'},depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'greater'}}),sunP=await dev.createRenderPipelineAsync({layout:pl,vertex:{module:geo,entryPoint:'vsun',buffers:vbl},fragment:{module:geo,entryPoint:'fsun',targets:[]},primitive:{cullMode:'none'},depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'less',depthBias:2,depthBiasSlopeScale:1.6}});
 const geoB=dev.createBindGroup({layout:bl,entries:[{binding:0,resource:{buffer:U}},{binding:1,resource:{buffer:ins}},{binding:2,resource:{buffer:mb}},{binding:3,resource:TA.createView()},{binding:4,resource:TB.createView()},{binding:5,resource:samp}]});
 const SM=dev.createTexture({size:[want,want],format:'depth32float',usage:TU.RENDER_ATTACHMENT|TU.TEXTURE_BINDING}),smv=SM.createView();
 const g3=scene.grid,t3=(size,format,usage)=>dev.createTexture({size,dimension:'3d',format,usage}),up=(d,format)=>{const t=t3(g3.size,format,TU.TEXTURE_BINDING|TU.COPY_DST);dev.queue.writeTexture({texture:t},d,{bytesPerRow:g3.size[0]*4,rowsPerImage:g3.size[1]},g3.size);return t};
 const va=up(g3.albedo,'rgba8unorm'),vn=up(g3.normal,'rgba8snorm'),ve=up(g3.glow,'rgba8unorm'),P=g3.size.map(v=>v/2),RAD=t3(g3.size,'rgba16float',TU.STORAGE_BINDING|TU.TEXTURE_BINDING),SH=[0,1,2].map(()=>t3(P,'rgba16float',TU.STORAGE_BINDING|TU.TEXTURE_BINDING)),acc=dev.createBuffer({size:P[0]*P[1]*P[2]*48,usage:BU.STORAGE});
 // one layout for everything that reads the light, so passes can share it
 const base=(vis,rad=1)=>[{binding:0,visibility:vis,buffer:{}},{binding:1,visibility:vis,texture:{sampleType:'depth'}},{binding:2,visibility:vis,sampler:{type:'comparison'}},{binding:3,visibility:vis,sampler:{}},...[4,5,6].map(b=>({binding:b,visibility:vis,texture:{viewDimension:'3d'}})),...(rad?[{binding:7,visibility:vis,texture:{viewDimension:'3d'}}]:[])],res=(rad=1)=>[{binding:0,resource:{buffer:U}},{binding:1,resource:smv},{binding:2,resource:cmp},{binding:3,resource:lin},...SH.map((t,i)=>({binding:4+i,resource:t.createView()})),...(rad?[{binding:7,resource:RAD.createView()}]:[])];
 const sto=b=>({binding:b,visibility:4,storageTexture:{access:'write-only',format:'rgba16float',viewDimension:'3d'}});
 const g0=dev.createBindGroupLayout({entries:[...base(4,0),...[8,9,10].map(b=>({binding:b,visibility:4,texture:{viewDimension:'3d'}}))]}),g1=dev.createBindGroupLayout({entries:[sto(0)]}),giP=await dev.createComputePipelineAsync({layout:dev.createPipelineLayout({bindGroupLayouts:[g0,g1]}),compute:{module:gi,entryPoint:'light'}}),giB=[dev.createBindGroup({layout:g0,entries:[...res(0),{binding:8,resource:va.createView()},{binding:9,resource:vn.createView()},{binding:10,resource:ve.createView()}]}),dev.createBindGroup({layout:g1,entries:[{binding:0,resource:RAD.createView()}]})];
 const p0=dev.createBindGroupLayout({entries:[{binding:0,visibility:4,buffer:{}},{binding:3,visibility:4,sampler:{}},{binding:7,visibility:4,texture:{viewDimension:'3d'}}]}),p1=dev.createBindGroupLayout({entries:[sto(0),sto(1),sto(2),{binding:3,visibility:4,buffer:{type:'storage'}}]}),prP=await dev.createComputePipelineAsync({layout:dev.createPipelineLayout({bindGroupLayouts:[p0,p1]}),compute:{module:pr,entryPoint:'probe'}}),prB=[dev.createBindGroup({layout:p0,entries:[{binding:0,resource:{buffer:U}},{binding:3,resource:lin},{binding:7,resource:RAD.createView()}]}),dev.createBindGroup({layout:p1,entries:[...SH.map((t,i)=>({binding:i,resource:t.createView()})),{binding:3,resource:{buffer:acc}}]})];
 const l0=dev.createBindGroupLayout({entries:[...base(2),...[8,9,10,11,13].map(b=>({binding:b,visibility:2,texture:{}})),{binding:12,visibility:2,texture:{sampleType:'depth'}}]}),litP=await dev.createRenderPipelineAsync({layout:dev.createPipelineLayout({bindGroupLayouts:[l0]}),vertex:{module:lit},fragment:{module:lit,targets:[{format:'rgba16float'}]}});
 const q0=dev.createBindGroupLayout({entries:[{binding:0,visibility:2,buffer:{}},{binding:1,visibility:2,texture:{}},{binding:2,visibility:2,texture:{}},{binding:3,visibility:2,sampler:{}},{binding:4,visibility:2,texture:{sampleType:'depth'}}]}),ql=dev.createPipelineLayout({bindGroupLayouts:[q0]}),pp=(entryPoint,format)=>dev.createRenderPipelineAsync({layout:ql,vertex:{module:post,entryPoint:'vs'},fragment:{module:post,entryPoint,targets:[{format}]}}),[taaP,downP,outP]=await Promise.all([pp('taa','rgba16float'),pp('down','rgba16float'),pp('out',fmt)]);
 const sun=nrm(o.sun||[.47,.74,.50]),[lo,hi]=scene.bounds,half=Math.hypot(hi[0]-lo[0],hi[2]-lo[2])/2,mid=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2],R=half*1.02,F=half*2+hi[1],sb=sun,sr=nrm(cross([0,1,0],sb)),su=cross(sb,sr),se=mid.map((v,i)=>v+sb[i]*F),SUN=mul(new Float32Array([1/R,0,0,0,0,1/R,0,0,0,0,-1/(2*F),0,0,0,0,1]),viewM(se,sr,su,sb));
 const S={sun,exposure:o.exposure||1.3,strength:7.2,errs,dev,gpuMs:0,tris:0,frame:0,bounce:0};let T,W=0,H=0,prev,last='',fresh=true,still=0,baked=false;
 const tex=(w,h,format,mip=1)=>dev.createTexture({size:[w,h],format,mipLevelCount:mip,usage:TU.RENDER_ATTACHMENT|TU.TEXTURE_BINDING});
 function size(w,h){w|=0;h|=0;if(w===W&&h===H||w<8||h<8)return;W=canvas.width=w;H=canvas.height=h;if(T)T.all.forEach(t=>t.destroy());const a=tex(w,h,'rgba8unorm'),n=tex(w,h,'rgba16float'),x=tex(w,h,'rgba8unorm'),e=tex(w,h,'rgba16float'),d=tex(w,h,'depth32float'),c=tex(w,h,'rgba16float'),t=[tex(w,h,'rgba16float'),tex(w,h,'rgba16float')],B=tex(w>>1,h>>1,'rgba16float',6),all=[a,n,x,e,d,c,...t,B],v=q=>q.createView(),bv=i=>B.createView({baseMipLevel:i,mipLevelCount:1}),qb=(p,r)=>dev.createBindGroup({layout:q0,entries:[{binding:0,resource:{buffer:U}},{binding:1,resource:p},{binding:2,resource:r},{binding:3,resource:lin},{binding:4,resource:v(d)}]});
  T={all,a:v(a),n:v(n),x:v(x),e:v(e),d:v(d),c:v(c),t:t.map(v),bm:[0,1,2,3,4,5].map(bv),lit:[0,1].map(i=>dev.createBindGroup({layout:l0,entries:[...res(),{binding:8,resource:v(a)},{binding:9,resource:v(n)},{binding:10,resource:v(x)},{binding:11,resource:v(e)},{binding:12,resource:v(d)},{binding:13,resource:v(t[i])}]})),taa:[0,1].map(i=>qb(v(c),v(t[i]))),dn:[0,1].map(i=>qb(v(t[i]),v(a))),mips:[0,1,2,3,4].map(i=>qb(bv(i),v(a))),out:[0,1].map(i=>qb(v(t[i]),v(B)))};fresh=true}
 const Q=time?{s:dev.createQuerySet({type:'timestamp',count:2}),r:dev.createBuffer({size:16,usage:BU.QUERY_RESOLVE|BU.COPY_SRC}),m:dev.createBuffer({size:16,usage:BU.COPY_DST|BU.MAP_READ}),busy:false}:null,hal=(i,b)=>{let f=1,r=0;for(;i;i=Math.floor(i/b)){f/=b;r+=f*(i%b)}return r};
 const draws=(p,far)=>{p.setBindGroup(0,geoB);p.setVertexBuffer(0,vb);let n=0;for(const d of scene.draws){p.draw(d.count,d.n,d.first,d.at);n+=d.count/3*d.n}return n};
 function draw(cam,now){if(!T)return;const cp=Math.cos(cam.pitch),f=[-Math.sin(cam.yaw)*cp,Math.sin(cam.pitch),-Math.cos(cam.yaw)*cp],b=f.map(v=>-v),r=nrm(cross([0,1,0],b)),u=cross(b,r),t=1/Math.tan(cam.fov*Math.PI/360),V=viewM(cam.p,r,u,b),P0=new Float32Array([t*H/W,0,0,0,0,t,0,0,0,0,0,-1,0,0,.08,0]),clean=mul(P0,V),key=[...cam.p,cam.yaw,cam.pitch,cam.fov].map(v=>v.toFixed(4)).join();still=key===last?Math.min(1,still+.1):0;last=key;
  const k=S.frame%24+1;P0[8]=(hal(k,2)-.5)*2/W;P0[9]=(hal(k,3)-.5)*2/H;const vp=mul(P0,V),d=new Float32Array(104);d.set(vp,0);d.set(inv(vp),16);d.set(prev||clean,32);d.set(SUN,48);d.set([...cam.p,S.exposure],64);d.set([...sun,S.strength],68);d.set([W,H,+fresh,still],72);d.set([...g3.lo,0],76);d.set([...g3.dim,R],80);d.set([now,S.frame,want/(2*R),2*F],84);dev.queue.writeBuffer(U,0,d);
  const e=dev.createCommandEncoder(),i=S.frame&1,ts=Q&&!Q.busy;
  if(!baked){const p=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:smv,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});p.setPipeline(sunP);draws(p);p.end();baked=true}
  if(S.bounce<(o.bounces||260)){const wg=s=>s.map(v=>Math.ceil(v/4));if(S.bounce%6===0){const p=e.beginComputePass();p.setPipeline(giP);p.setBindGroup(0,giB[0]);p.setBindGroup(1,giB[1]);p.dispatchWorkgroups(...wg(g3.size));p.end()}const p=e.beginComputePass();p.setPipeline(prP);p.setBindGroup(0,prB[0]);p.setBindGroup(1,prB[1]);p.dispatchWorkgroups(...wg(P));p.end();S.bounce++}
  {const p=e.beginRenderPass({colorAttachments:[T.a,T.n,T.x,T.e].map(view=>({view,loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]})),depthStencilAttachment:{view:T.d,depthClearValue:0,depthLoadOp:'clear',depthStoreOp:'store'},...(ts?{timestampWrites:{querySet:Q.s,beginningOfPassWriteIndex:0}}:{})});p.setPipeline(geoP);S.tris=draws(p);p.end()}
  const full=(view,pipe,bg,last)=>{const p=e.beginRenderPass({colorAttachments:[{view,loadOp:'clear',storeOp:'store'}],...(last&&ts?{timestampWrites:{querySet:Q.s,endOfPassWriteIndex:1}}:{})});p.setPipeline(pipe);p.setBindGroup(0,bg);p.draw(3);p.end()};
  full(T.c,litP,T.lit[i]);full(T.t[1-i],taaP,T.taa[i]);full(T.bm[0],downP,T.dn[1-i]);for(let m=0;m<5;m++)full(T.bm[m+1],downP,T.mips[m]);full(ctx.getCurrentTexture().createView(),outP,T.out[1-i],true);
  if(ts){e.resolveQuerySet(Q.s,0,2,Q.r,0);e.copyBufferToBuffer(Q.r,0,Q.m,0,16);Q.busy=true}dev.queue.submit([e.finish()]);if(ts)Q.m.mapAsync(1).then(()=>{const a=new BigInt64Array(Q.m.getMappedRange());S.gpuMs=Number(a[1]-a[0])/1e6;Q.m.unmap();Q.busy=false}).catch(()=>{});
  prev=clean;fresh=false;S.frame++}
 return Object.assign(S,{size,draw,idle:()=>dev.queue.onSubmittedWorkDone()})}
