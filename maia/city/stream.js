// Near detail: kit pieces and special shapes in 128 m tiles round the camera. The graphics card picks what is in view and how fine each piece is drawn.
import {textures} from './kit/textures.js';
export const Q=128,MAX=900000,TRI=36;
const INSTANCE=/*wgsl*/`struct N{a:vec4f,b:vec4f,c:vec4u}; `; // a: place, turn  b: size, seed  c: tint, piece, fade-out distance (float bits), spare
const CULL=INSTANCE+/*wgsl*/`
struct P{c:vec4f,to:vec4f,k:vec4u}; struct U{vp:mat4x4f,sh:mat4x4f,eye:vec4f,n:vec4u,s:vec4f};
@group(0) @binding(0) var<uniform> u:U; @group(0) @binding(1) var<storage,read> inst:array<N>; @group(0) @binding(2) var<storage,read> pc:array<P>; @group(0) @binding(3) var<storage,read_write> args:array<atomic<u32>>; @group(0) @binding(4) var<storage,read_write> seen:array<u32>;
fn add(slot:u32,i:u32){ let j=atomicAdd(&args[slot*5u+1u],1u); seen[atomicLoad(&args[slot*5u+4u])+j]=i; }
@compute @workgroup_size(128) fn main(@builtin(global_invocation_id) id:vec3u){ let i=id.x; if(i>=u.n.x){return;} let I=inst[i]; if(I.c.y==0xffffffffu){return;} let p=pc[I.c.y]; let s=I.b.xyz; let m=max(s.x,max(s.y,s.z));
 let cs=cos(I.a.w); let sn=sin(I.a.w); let l=p.c.xyz*s; var w=I.a.xyz+vec3f(l.x*cs+l.z*sn,l.y,l.z*cs-l.x*sn); var r=p.c.w*m; if((I.c.w&0x40000000u)!=0u&&I.c.w<0x80000000u){ w=I.a.xyz; r+=length(l); } let d=max(0.,distance(w,u.eye.xyz)-r*.6)*u.s.x; let n=p.k.y; if(d>p.to[n-1u]){return;}
 var k=0u; if(n>1u&&d>p.to.x){k=1u;} if(n>2u&&d>p.to.y){k=2u;}
 let q=u.vp*vec4f(w,1.); if(q.w>-r&&abs(q.x)<q.w+r*u.s.y&&abs(q.y)<q.w+r*u.s.z){ add(p.k.x+k,i); }
 let z=u.sh*vec4f(w,1.); let e=r*u.s.w; if(d<160.&&p.k.z==0u&&abs(z.x)<1.+e&&abs(z.y)<1.+e){ add(p.k.x+3u,i); } }`;
const VERT=(H,more)=>H+INSTANCE+/*wgsl*/`struct M{a:vec4f,b:vec4f};
@group(0) @binding(1) var<storage,read> inst:array<N>; @group(0) @binding(2) var<storage,read> seen:array<u32>; @group(0) @binding(3) var<storage,read> mats:array<M>;
fn rgb(c:u32)->vec3f{ let v=vec3f(f32((c>>16u)&255u),f32((c>>8u)&255u),f32(c&255u))/255.; return v*v*(v*.3+.7); }
fn rgb5(c:u32)->vec3f{ let v=vec3f(f32((c>>11u)&31u)/31.,f32((c>>5u)&63u)/63.,f32(c&31u)/31.); return v*v*(v*.3+.7); }
fn turn(v:vec3f,a:f32)->vec3f{ let c=cos(a); let s=sin(a); return vec3f(v.x*c+v.z*s,v.y,v.z*c-v.x*s); }
// a thing knocked over carries its lean in the spare number: pitch and roll, 32768 steps each; otherwise that number is the slope of the road
fn pose(v:vec3f,I:N)->vec3f{ let q=I.c.w; if((q&0x40000000u)==0u||q>=0x80000000u){return turn(v,I.a.w);} let p=f32(q&32767u)*.000191747598; let r=f32((q>>15u)&32767u)*.000191747598; let a=vec3f(v.x*cos(r)-v.y*sin(r),v.x*sin(r)+v.y*cos(r),v.z); return turn(vec3f(a.x,a.y*cos(p)-a.z*sin(p),a.y*sin(p)+a.z*cos(p)),I.a.w); }
fn slope(I:N)->f32{ return select(bitcast<f32>(I.c.w),0.,(I.c.w&0x40000000u)!=0u&&I.c.w<0x80000000u); }
fn sway(v:vec3f,I:N,kind:u32)->vec3f{ if(kind!=1u){return vec3f(0.);} let t=g.eye.w; let h=I.b.w*.37+dot(v,vec3f(.9,.4,.7)); return vec3f(sin(t*1.3+h),.4*sin(t*1.9+h*2.),cos(t*1.1+h*1.3))*.018*min(v.y,4.); }
`+more;
const SHADOW=/*wgsl*/`struct O{@builtin(position) p:vec4f,@location(0) uv:vec2f,@location(1) @interpolate(flat) m:u32};
@group(0) @binding(4) var ta:texture_2d_array<f32>; @group(0) @binding(6) var sm:sampler;
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) m:f32,@builtin(instance_index) i:u32)->O{ let I=inst[seen[i]]; let k=u32(m)&255u; let w=pose(v*I.b.xyz+sway(v,I,u32(mats[k].b.w)&7u),I)+I.a.xyz+vec3f(0.,v.z*slope(I),0.); return O(g.sh0*vec4f(w,1.),uv,k); }
@fragment fn fs(o:O){ let M=mats[o.m]; if((u32(M.b.w)&7u)==1u&&textureSampleLevel(ta,sm,o.uv/M.a.y,i32(M.a.x),1.).a<.42){discard;} }`;
// the surfaces of the render test, writing what the game's own light pass reads: colour and kind, direction and roughness, glow and metal
export const SURFACE=/*wgsl*/`
@group(0) @binding(4) var ta:texture_2d_array<f32>; @group(0) @binding(5) var tb:texture_2d_array<f32>; @group(0) @binding(6) var sm:sampler;
fn h3(p:vec3f)->f32{var q=fract(p*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
fn n3(p:vec3f)->f32{let i=floor(p);let f=fract(p);let s=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3f(1.,0.,0.)),s.x),mix(h3(i+vec3f(0.,1.,0.)),h3(i+vec3f(1.,1.,0.)),s.x),s.y),mix(mix(h3(i+vec3f(0.,0.,1.)),h3(i+vec3f(1.,0.,1.)),s.x),mix(h3(i+vec3f(0.,1.,1.)),h3(i+1.),s.x),s.y),s.z);}
// a dim room behind each pane, with shelves, a curtain or a lamp
fn inside(p:vec3f,d:vec3f,N:vec3f,T:vec3f,seed:f32)->vec3f{let q=vec2f(dot(p,T),p.y)/vec2f(3.2,3.6);let id=floor(q);let f=fract(q);let v=vec3f(dot(d,T)/3.2,d.y/3.6,max(.02,-dot(d,N))/4.);let t=min(min((select(0.,1.,v.x>0.)-f.x)/v.x,(select(0.,1.,v.y>0.)-f.y)/v.y),1./v.z);let h=vec3f(f,0.)+v*t;let r=h3(vec3f(id,seed));let sh=.4+.6*(1.-h.z);var c=mix(vec3f(.10,.085,.07),vec3f(.16,.145,.13),r)*sh;if(h.y>.985){c*=1.6;}if(h.y<.015){c=vec3f(.07,.04,.025);}let book=.6*step(.6,r)*step(.98,h.z)*step(h.y,.75);c=mix(c,vec3f(.16,.09,.05)*(.4+h3(vec3f(floor(h.x*40.),floor(h.y*9.),r))),book);if(f.x<.13*r||f.x>1.-.15*r){c=vec3f(.34,.31,.26);}return c*.55+step(.86,r)*vec3f(.55,.34,.15)*exp(-3.*length(h-vec3f(.5,.7,.6)));}
struct F{@location(0) a:vec4f,@location(1) n:vec4f,@location(2) e:vec4f};
fn surface(M:M,w:vec3f,n0:vec3f,f0:vec3f,uv0:vec2f,tint:vec3f,seed:f32,dx:vec3f,dy:vec3f,ux:vec2f,uy:vec2f,ff:bool)->F{
 let fl=u32(M.b.w);let kind=fl&7u;let own=(fl&8u)!=0u;let L=i32(M.a.x);let bk=select(1.,-1.,!ff&&kind!=1u);var N=normalize(n0)*bk;let fN=normalize(f0)*bk;let V=normalize(w-g.eye.xyz);
 var T=normalize(cross(vec3f(0.,1.,0.),fN)+vec3f(1e-5,0.,0.));var B=vec3f(0.,1.,0.);var uv=vec2f(dot(w,T),w.y);var gx=vec2f(dot(dx,T),dx.y);var gy=vec2f(dot(dy,T),dy.y);
 if(abs(fN.y)>.72){T=vec3f(1.,0.,0.);B=vec3f(0.,0.,1.);uv=w.xz;gx=dx.xz;gy=dy.xz;}
 if(own){uv=uv0;gx=ux;gy=uy;let c1=cross(dy,N);let c2=cross(N,dx);let t=c1*ux.x+c2*uy.x;let q=c1*ux.y+c2*uy.y;let k=inverseSqrt(max(max(dot(t,t),dot(q,q)),1e-20));T=t*k;B=q*k;}
 uv/=M.a.y;gx/=M.a.y;gy/=M.a.y;if(!own){uv.y=-uv.y;gx.y=-gx.y;gy.y=-gy.y;}
 let t=textureSampleGrad(ta,sm,uv,L,gx*.7,gy*.7);let u=textureSampleGrad(tb,sm,uv,L,gx*.7,gy*.7);var c=t.rgb*t.rgb*M.b.rgb;let rough=clamp(u.z+M.a.z,.05,1.);
 if(kind==1u){let mip=log2(max(length(gx),length(gy))*1024.);if(t.a*(1.+max(0.,mip-1.)*.22)<.42){discard;}if(!ff){N=-N;}return F(vec4f(sqrt(c*vec3f(.66,.70,.74)*tint*(.86+.28*fract(seed*.137))),6./16.),vec4f(N,.62),vec4f(0.));}
 if(kind==3u){return F(vec4f(sqrt(c),1./16.),vec4f(N,.8),vec4f(c*tint*2.2,0.));}
 if(kind==2u){let q=n3(vec3f(floor(uv*M.a.y/vec2f(.8,1.)),3.))-.5;N=normalize(N+T*(q*.012+.006*(n3(w*1.3)-.5))+B*.008*(n3(w*1.1+9.)-.5));return F(vec4f(.10,.10,.10,3./16.),vec4f(N,.05),vec4f(inside(w,V,fN,T,seed),0.));}
 if(kind==4u){let q=w*2.4;let tm=g.eye.w;let x=n3(q+vec3f(tm*.5,0.,tm*.3))-n3(q+vec3f(.4+tm*.5,0.,tm*.3));let z=n3(q+vec3f(7.,0.,tm*.6))-n3(q+vec3f(7.,0.,.4+tm*.6));return F(vec4f(sqrt(c*.25),3./16.),vec4f(normalize(vec3f(x*.12,1.,z*.12)),.05),vec4f(0.));}
 let nm=u.xy*2.-1.;let nz=sqrt(max(.05,1.-dot(nm,nm)));N=normalize(T*nm.x-B*nm.y*select(-1.,1.,own)+N*nz);
 // age: broad colour change, rain streaks down walls
 if(M.a.w<.5&&M.a.y<20.){let q=n3(w*.23)*.6+n3(w*.9)*.4;c*=.80+.40*q;if(abs(fN.y)<.5){let st=n3(vec3f(dot(w,T)*2.6,w.y*.16,4.))*.6+n3(vec3f(dot(w,T)*8.,w.y*.3,8.))*.4;c*=mix(vec3f(1.),vec3f(.62,.58,.52),smoothstep(.5,.85,st)*.6);}}
 return F(vec4f(sqrt(clamp(c*tint,vec3f(0.),vec3f(1.))*mix(.72,1.,u.w)),1./16.),vec4f(N,rough),vec4f(0.,0.,0.,M.a.w));}
`;
const SOLID=SURFACE+/*wgsl*/`
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) @interpolate(flat) m:u32,@location(4) @interpolate(flat) f:vec3f,@location(5) @interpolate(flat) c:vec4f,@location(6) fade:f32};
@vertex fn vs(@location(0) v:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) m:f32,@builtin(instance_index) i:u32)->O{ let I=inst[seen[i]]; let code=u32(m); let k=code&255u; let w=pose(v*I.b.xyz+sway(v,I,u32(mats[k].b.w)&7u),I)+I.a.xyz+vec3f(0.,v.z*slope(I),0.); let e=w-g.eye.xyz;
 var o:O; o.p=vec4f(dot(e,g.right.xyz)/dot(g.right.xyz,g.right.xyz),dot(e,g.up.xyz)/dot(g.up.xyz,g.up.xyz),g.res.w,dot(e,g.fwd.xyz)); o.p.x+=g.jit.x*o.p.w; o.p.y+=g.jit.y*o.p.w; o.w=w; o.n=pose(n/max(I.b.xyz,vec3f(.001)),I); o.f=o.n; o.uv=uv; o.m=k;
 let paint=(u32(mats[k].b.w)&16u)!=0u; var c=vec3f(1.); if(paint){c=rgb(I.c.x);} if(code>255u){c=rgb5(code>>8u);} o.c=vec4f(c,I.b.w); let far=bitcast<f32>(I.c.z); o.fade=smoothstep(far,far*.86,length(e)*length(g.up.xyz)*1.4826); return o; }
@fragment fn fs(o:O,@builtin(front_facing) ff:bool)->F{ let dx=dpdx(o.w);let dy=dpdy(o.w);let ux=dpdx(o.uv);let uy=dpdy(o.uv); let r=surface(mats[o.m],o.w,o.n,o.f,o.uv,o.c.rgb,o.c.w,dx,dy,ux,uy,ff); if(o.fade<ign(o.p.xy)){discard;} return r; }`;
export async function nearby(dev,mod,o){
 const {ub,HEAD,HDR,DEPTH,K}=o,BU=GPUBufferUsage,names=Object.keys(K.json.pieces),NP=names.length,slots=NP*4;
 const buf=(size,usage)=>dev.createBuffer({size:Math.max(32,size),usage:usage|BU.COPY_DST}),fill=(b,d,at=0)=>dev.queue.writeBuffer(b,at,d);
 const nv=K.json.vertices*TRI,vb=buf(nv,BU.VERTEX),ib=buf(K.json.indices*4,BU.INDEX);fill(vb,new Uint8Array(K.bin,0,nv));fill(ib,new Uint8Array(K.bin,nv,K.json.indices*4));
 const mats=buf(K.json.materials.length*32,BU.STORAGE);fill(mats,new Float32Array(K.json.materials.flatMap(m=>[m.layer,m.scale,m.rough||0,m.metal||0,...m.color,(m.kind||0)+8*(m.own?1:0)+16*(/_t$/.test(m.name)||m.tint?1:0)])));
 const inst=buf((MAX+1)*48,BU.STORAGE),pieces=buf(NP*48,BU.STORAGE),args=buf(slots*20,BU.STORAGE|BU.INDIRECT),U=buf(208,BU.UNIFORM);let seen=buf(1<<22,BU.STORAGE);
 const pdata=new ArrayBuffer(NP*48),pf=new Float32Array(pdata),pu=new Uint32Array(pdata),last=[],first=new Uint32Array(slots*5);
 names.forEach((n,i)=>{const p=K.json.pieces[n],b=p.box,l=p.lods,c=[0,1,2].map(k=>(b[k]+b[k+3])/2),id=p.id??i;pf.set([...c,Math.hypot(...[0,1,2].map(k=>(b[k+3]-b[k])/2)),...[0,1,2].map(k=>l[Math.min(k,l.length-1)].to),0],id*12);pu.set([id*4,Math.min(3,l.length),p.noShadow?1:0,0],id*12+8);last[id]=l[Math.min(2,l.length-1)].to;
  for(let k=0;k<4;k++){const q=l[k===3?Math.min(1,l.length-1):Math.min(k,l.length-1)];first.set([q.count,0,q.first,0,0],(id*4+k)*5)}});fill(pieces,pdata);
 const [TA,TB]=await textures(dev,o.tex||1024),samp=dev.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',addressModeU:'repeat',addressModeV:'repeat',maxAnisotropy:8});
 const [cu,sh,so]=await Promise.all([mod('choose',CULL),mod('near shadow',VERT(HEAD,SHADOW)),mod('near solid',VERT(HEAD,SOLID))]),vbl=[{arrayStride:TRI,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:1,offset:12,format:'float32x3'},{shaderLocation:2,offset:24,format:'float32x2'},{shaderLocation:3,offset:32,format:'float32'}]}];
 const [cuP,shP,soP]=await Promise.all([dev.createComputePipelineAsync({layout:'auto',compute:{module:cu}}),
  dev.createRenderPipelineAsync({layout:'auto',vertex:{module:sh,buffers:vbl},fragment:{module:sh,targets:[]},primitive:{cullMode:'none'},depthStencil:{format:DEPTH,depthWriteEnabled:true,depthCompare:'less',depthBias:2,depthBiasSlopeScale:2.2}}),
  dev.createRenderPipelineAsync({layout:'auto',vertex:{module:so,buffers:vbl},fragment:{module:so,targets:[{format:'rgba8unorm'},{format:HDR},{format:HDR}]},primitive:{cullMode:'none'},depthStencil:{format:DEPTH,depthWriteEnabled:true,depthCompare:'greater'}})]);
 const bg=(p,e)=>dev.createBindGroup({layout:p.getBindGroupLayout(0),entries:e.map(([binding,r])=>({binding,resource:r instanceof GPUBuffer?{buffer:r}:r}))});let B;
 const bind=()=>{B={cull:bg(cuP,[[0,U],[1,inst],[2,pieces],[3,args],[4,seen]]),sh:bg(shP,[[0,ub],[1,inst],[2,seen],[3,mats],[4,TA.createView()],[6,samp]]),so:bg(soP,[[0,ub],[1,inst],[2,seen],[3,mats],[4,TA.createView()],[5,TB.createView()],[6,samp]])}};bind();
 // one still row for the special shapes
 {const r=new ArrayBuffer(48);new Float32Array(r).set([0,0,0,0,1,1,1,0]);new Uint32Array(r).set([0xffffff,0xffffffff],8);new Float32Array(r)[10]=420;fill(inst,r,MAX*48)}
 const tiles=new Map(),busy=new Set(),free=[[0,MAX]],count=new Uint32Array(NP);let top=0,dirty=true,drawn=[],tint0=0,S={tiles:0,pieces:0,reach:420,on:true};
 const take=n=>{for(let i=0;i<free.length;i++){const f=free[i];if(f[1]>=n){const at=f[0];f[0]+=n;f[1]-=n;if(!f[1])free.splice(i,1);return at}}return-1},give=(at,n)=>{free.push([at,n]);free.sort((a,b)=>a[0]-b[0]);for(let i=free.length-1;i>0;i--)if(free[i-1][0]+free[i-1][1]===free[i][0]){free[i-1][1]+=free[i][1];free.splice(i,1)}};
 function layout(){ // where each list of visible pieces starts
  let at=1;drawn=[];for(let id=0;id<NP;id++){if(!count[id])continue;for(let k=0;k<4;k++){first[(id*4+k)*5+4]=at;at+=count[id]}drawn.push(id)}
  if(at*4>seen.size){const old=seen;seen=buf(at*8,BU.STORAGE);dev.queue.onSubmittedWorkDone().then(()=>old.destroy());bind()}fill(seen,new Uint32Array([MAX]));dirty=false;S.pieces=at>>2}
 function put(key,raw){const h=new Uint32Array(raw,0,4),n=h[0],nt=h[1],f=new Float32Array(raw,16,n*10),u=new Uint32Array(raw,16,n*10),at=n?take(n):0;if(at<0)return;const rows=new ArrayBuffer(n*48),F=new Float32Array(rows),I=new Uint32Array(rows),t={at,n,nt,own:new Map(),F,I};
  for(let i=0;i<n;i++){const s=i*10,d=i*12,id=ids[u[s]];if(!(id>=0)){I[d+9]=0xffffffff;continue}F.set([f[s+1],f[s+2],f[s+3],f[s+4],f[s+5],f[s+6],f[s+7],u[s+9]%997],d);I[d+8]=u[s+8];I[d+9]=id;F[d+10]=last[id];t.own.set(id,(t.own.get(id)||0)+1);}
  if(n)fill(inst,rows,at*48);for(const [id,c]of t.own)count[id]+=c;top=Math.max(top,at+n);if(nt){if(!same){const q=new Float32Array(raw,16+n*40,nt*27);for(let i=8;i<q.length;i+=9){const c=q[i],k=c&255;q[i]=c-k+mid[k]}}t.vb=buf(nt*3*TRI,BU.VERTEX);fill(t.vb,new Uint8Array(raw,16+n*40,nt*3*TRI))}
  const [i,j]=key.split('_').map(Number);t.far=key==='far';t.x=t.far?1e9:(i+.5)*Q;t.z=-(j+.5)*Q;tiles.set(key,t);dirty=true;o.solids?.add(key,t)}
 function drop(key){const t=tiles.get(key);tiles.delete(key);o.solids?.drop(key);if(t.n){const v=new Uint32Array(t.n*12).fill(0xffffffff);fill(inst,v,t.at*48);give(t.at,t.n)}for(const [id,c]of t.own)count[id]-=c;if(t.vb)dev.queue.onSubmittedWorkDone().then(()=>t.vb.destroy());dirty=true}
 let index=null,ids=[],mid=[],same=true;const load=async key=>{busy.add(key);try{const r=await fetch(new URL('tiles/'+key+'.bin.gz',location.href),{cache:'no-store'});if(r.ok){const raw=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(!tiles.has(key))put(key,raw)}}catch(e){console.warn('tile',key,e)}finally{busy.delete(key)}};
 // pieces that move: one row each, kept for good; rows of 48 bytes are sent again every frame
 function movers(list){const L=list.map(n=>K.json.pieces[n]?.id??-1),at=take(L.length),rows=new ArrayBuffer(L.length*48),F=new Float32Array(rows),I=new Uint32Array(rows);top=Math.max(top,at+L.length);L.forEach(id=>{if(id>=0)count[id]++});dirty=true;
  return{F,I,L,show(i,on){I[i*12+9]=on&&L[i]>=0?L[i]:0xffffffff},send(){fill(inst,rows,at*48)}}}
 return Object.assign(S,{kinds:K.json.pieces,movers,edit(t,i){fill(inst,t.F.subarray(i*12,i*12+12),(t.at+i)*48)},TA,TB,samp,tilesMap:tiles,setIndex({tiles:a,names:n,materials:m}){const at=new Map(K.json.materials.map((q,i)=>[q.name,i]));ids=n.map(q=>K.json.pieces[q]?.id??-1);mid=m.map(q=>at.get(q)??0);same=mid.every((q,i)=>q===i);index=new Set(a.filter(k=>k!=='far'));if(a.includes('far'))load('far')},get waiting(){return busy.size},
  // which tiles belong round this spot; called a few times a second
  want(x,y,z){if(!index)return;const R=S.reach,gone=[];for(const [k,t]of tiles)if(!t.far&&Math.hypot(t.x-x,t.z-z)>R+Q*1.6)gone.push(k);gone.forEach(drop);if(y>1400||busy.size>7)return;const a=Math.floor(x/Q),b=Math.floor(-z/Q),n=Math.ceil(R/Q)+1,L=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const k=(a+i)+'_'+(b+j);if(!index.has(k)||tiles.has(k)||busy.has(k))continue;const d=Math.hypot((a+i+.5)*Q-x,-(b+j+.5)*Q-z);if(d<R+Q*.7)L.push([d,k])}L.sort((p,q)=>p[0]-q[0]);for(const [,k]of L.slice(0,8-busy.size))load(k);S.tiles=tiles.size-1},
  cull(enc,vp,shm,eye,reach,sx,sy,r0){if(!S.on)return;if(dirty)layout();if(!drawn.length)return;fill(args,first);const d=new ArrayBuffer(208),f=new Float32Array(d);f.set(vp,0);f.set(shm,16);f.set(eye,32);new Uint32Array(d).set([top,0,0,0],36);f.set([1/Math.max(.6,reach),sx,sy,1/r0],40);fill(U,d);const p=enc.beginComputePass();p.setPipeline(cuP);p.setBindGroup(0,B.cull);p.dispatchWorkgroups(Math.ceil(top/128));p.end()},
  draw(p,shadow,eye){if(!S.on)return;p.setPipeline(shadow?shP:soP);p.setBindGroup(0,shadow?B.sh:B.so);if(drawn.length){p.setVertexBuffer(0,vb);p.setIndexBuffer(ib,'uint32');for(const id of drawn){if(shadow)p.drawIndexedIndirect(args,(id*4+3)*20);else for(let k=0;k<pu[id*12+9];k++)p.drawIndexedIndirect(args,(id*4+k)*20)}}
   const far=shadow?170:420;for(const t of tiles.values())if(t.vb&&Math.hypot(t.x-eye[0],t.z-eye[2])<far+Q){p.setVertexBuffer(0,t.vb);p.draw(t.nt*3,1,0,0)}}});
}
