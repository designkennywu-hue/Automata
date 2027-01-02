// The page's surfaces and light, put together when the page is built: plan colours (../plain.js), drawn fronts (front.wgsl), photographed-like surfaces near you, and the game's own full light.
import {readFileSync} from 'node:fs';
import {FEEL} from '../../drone/src/surface.js';
const path=s=>new URL(s,import.meta.url);
const lin=s=>'vec3f('+s.match(/../g).map(h=>((parseInt(h,16)/255)**2.2).toFixed(4)).join(',')+')';
const TINTS='cfc8b8 d8d0bf e0dfda bdbfbf a19f99 857b72 564b47 7d4a3f 96664f a98f86 b9a68a 8b969e 484b4f a5aea2 af9c80 655746'.split(' ').map(lin).join(',');
// plan colour -> surface name in the kit, strength of its own colour
const SURF={4:['slab',.8],5:['slab',.8],20:['asphalt',.38],21:['asphalt',.38],22:['asphalt',.38],23:['asphalt',.38],24:['asphalt',.38],27:['asphalt',.38],12:['asphalt',.38],13:['asphalt',.38],48:['slab',.9],49:['slab',.7],43:['slab',.7],26:['brickWall',.5],52:['asphalt',.7],38:['soil',.35],46:['soil',.35],51:['soil',.35],44:['soil',.4],39:['soil',.3],40:['soil',.3],41:['soil',.3],45:['soil',.3],19:['soil',.3],50:['soil',.3],0:['soil',.3],3:['soil',.3],6:['soil',.4]};
export function look(K){
 const layer=n=>{const m=K.materials.find(m=>m.name===n)||K.materials[0];return[m.layer,m.scale]};
 let t=readFileSync(path('../plain.js'),'utf8');const sub=(a,b)=>{if(!t.includes(a))throw Error('plain.js changed: '+a.slice(0,50));t=t.replace(a,()=>b)};
 const w=readFileSync(path('front.wgsl'),'utf8').replace('TINTS',TINTS);if(/[`\\]|\$\{/.test(w))throw Error('front.wgsl holds a character that breaks the page');
 sub("'525e66','525e66','57626a','5b6369','636c70'","'74736f','74736f','72716d','757470','7a7873'");sub("'416849','4e7346','768542','607c47'","'5a8149','678c4b','8c9a4c','74944f'");sub("'c5aa61','dfc77e','acb466'","'a39a68','afa577','96a362'");sub("'d9c8ab','ada293'","'c8bca6','a59c8f'");
 const pick=Object.entries(SURF).map(([id,[n,k]])=>{const[l,s]=layer(n);return `case ${id}u:{ return vec4f(${l}.,${s.toFixed(2)},${k.toFixed(2)},1.); }`}).join(' ');
 const wl=(a,n)=>{const[l,s]=layer(n);return `if(${a}){ return vec2f(${l}.,${s.toFixed(2)}); }`};
 const s=readFileSync(path('drone.wgsl'),'utf8').replace('FEEL',['PAINT','METAL','PLASTIC','RUBBER','CARBON'].map(k=>'vec4f('+FEEL[k].map(v=>v.toFixed(3)).join(',')+')').join(','));
 sub("before(src,'@fragment fn fs')+`","before(src,'@fragment fn fs').replace('var signs:texture_2d<f32>','var signs:texture_2d_array<f32>')+`");
 sub('@fragment fn fs(o:O)->F {\n let part',w+s+`
fn groundSkin(id:u32)->vec4f{ switch(id){ ${pick} default:{ return vec4f(0.); } } }
fn wallSkin(s:u32)->vec2f{ ${wl('s==5u||s==7u','brickWall')} ${wl('s==0u||s==6u||s==12u||s==13u||s==16u||s==10u','ashlar')} ${wl('true','plaster')} return vec2f(0.); }
@diagnostic(off,derivative_uniformity) @fragment fn fs(o:O)->F {\n let part`);
 sub(' let id=u32(clamp(round(o.ln.x)',` let code=u32(max(round(o.ln.x),0.));
 let px=max(max(fwidth(o.ln.y),fwidth(o.ln.z)),.002); let gpx=max(length(fwidth(o.w.xz)),.003); let wpx=length(fwidth(o.w)); let wx=dpdx(o.w); let wy=dpdy(o.w);
 let id=u32(clamp(round(o.ln.x)`);
 sub(' return F(vec4f(colour,0.),vec4f(n,1.),vec4f(0.));',` var nrm=n; var shine=0.; var rough=.85; var kind=1.; let E=normalize(o.w-g.eye.xyz);
 if(region&&code>=65536u){ colour=unpack(code); let m=u32(round(o.ln.y)); if(m==1u){shine=.12;} if(m==2u){shine=.28;} if(m==3u){shine=.95;} }
 else if(region&&code>=128u){ let k=code-128u; let s=front(k&31u,(k>>5u)&15u,k>>9u,o.ln.y,o.ln.z,o.w,n,E,px); colour=s.c; nrm=s.n; shine=s.k;
  let near=1.-smoothstep(.02,.10,px); let fs=k&31u; if(near>0.&&shine<.1&&fs!=19u&&fs!=21u&&fs!=22u&&fs!=24u&&fs!=14u&&fs!=15u){ let q=wallSkin(k&31u); let T=normalize(cross(vec3f(0.,1.,0.),n)+vec3f(1e-5,0.,0.)); let uv=vec2f(dot(o.w,T),-o.w.y)/q.y; let a=textureSampleGrad(ta,tq,uv,i32(q.x),vec2f(dot(wx,T),-wx.y)/q.y,vec2f(dot(wy,T),-wy.y)/q.y); let b=textureSampleGrad(tb,tq,uv,i32(q.x),vec2f(dot(wx,T),-wx.y)/q.y,vec2f(dot(wy,T),-wy.y)/q.y); let l=dot(a.rgb*a.rgb,vec3f(.3,.5,.2)); colour*=mix(1.,clamp(l/.30,.35,1.6),.6*near); let m2=b.xy*2.-1.; nrm=normalize(nrm+near*(T*m2.x+vec3f(0.,1.,0.)*-m2.y)*.8); } }
 else if(region&&id>=60u&&id<=63u){ let p=o.w*5.5; let a=vn2(p.xz+p.y*.7); let b=.5*vn2(p.xy*1.9+p.z)+.5*vn2(p.zy*3.7+p.x*2.); let near=1.-smoothstep(.08,.5,wpx); colour*=mix(1.,.35+.7*a+.65*b,near); nrm=normalize(n+near*2.1*(vec3f(a,b,vn2(p.zy*1.7))-.5)); kind=6.; }
 else if(region&&id==1u){ let t=g.eye.w*.35; let q=o.w.xz; let a=vn2(q*.55+t)+.5*vn2(q*2.1-t); let b=vn2(q*.6-t+9.)+.5*vn2(q*2.3+t); colour=vec3f(.022,.060,.066); nrm=normalize(vec3f((a-.75)*.10,1.,(b-.75)*.10)); rough=.08; kind=3.; }
 else if(region&&n.y>.5){ colour=ground(id,colour,o.w,gpx); if(id==0u||id==3u||id==19u||(id>=38u&&id<=47u)||(id>=50u&&id<=58u)){ let l=dot(colour,vec3f(.3,.6,.1)); colour=mix(vec3f(l)*vec3f(.96,1.03,.90),colour,.68)*.82; } let s=groundSkin(id); let near=1.-smoothstep(.05,.45,gpx); if(s.w>0.&&near>0.){ let uv=o.w.xz/s.y; let a=textureSampleGrad(ta,tq,uv,i32(s.x),wx.xz/s.y,wy.xz/s.y); let b=textureSampleGrad(tb,tq,uv,i32(s.x),wx.xz/s.y,wy.xz/s.y); let l=dot(a.rgb*a.rgb,vec3f(.3,.5,.2)); let m=textureSampleLevel(ta,tq,uv,i32(s.x),9.); let l0=max(dot(m.rgb*m.rgb,vec3f(.3,.5,.2)),.02); colour*=mix(1.,clamp(l/l0,.3,1.9),s.z*near)*mix(1.,b.w,near*.6); let m2=b.xy*2.-1.; nrm=normalize(nrm+near*vec3f(m2.x,0.,m2.y)*select(.9,.35,s.z<.55)); rough=mix(.88,clamp(b.z,.35,1.),near); } }
 var glow=vec3f(0.); var metal=0.;
 if(!region){ let bits=u32(part.b.w); if((bits&15u)==7u){ glow=colour*min(part.c.w,3.)*.9; colour*=.4; rough=.35; } else if((bits&512u)!=0u){ let D=droneSkin(o,colour,part.c.w); colour=D.c; rough=D.r; metal=D.m; nrm=D.n; } else { rough=.42; } }
 if(shine>.02){ rough=select(.42,.07,shine>=.18); if(shine>=.18){kind=3.;} if(shine>.5){ glow=colour*(shine-.5)*.9; colour*=.35; } if(shine>.94){ glow=colour*6.; rough=.8; kind=1.; } }
 return F(vec4f(sqrt(clamp(colour,vec3f(0.),vec3f(1.))),kind/16.),vec4f(nrm,rough),vec4f(glow,metal));`);
 // the light
 const at=t.indexOf(' light(src){'),end=t.lastIndexOf('};');
 t=t.slice(0,at)+` light(src){
 const shared=src.slice(0,src.indexOf('@fragment fn fs'))
  .replace('if(all(abs(a.xy)<vec2f(.97)))','if(a.z>=0. && a.z<=1. && all(abs(a.xy)<vec2f(.97)))')
  .replace('if(all(abs(b.xy)<vec2f(.98)))','if(b.z>=0. && b.z<=1. && all(abs(b.xy)<vec2f(.98)))');
 return shared+LIT;
}};
const LIT=${JSON.stringify(readFileSync(path('light.wgsl'),'utf8'))};
`;
 return t;
}
// small changes to the game's engine, made while the page is built; the engine file itself stays as it is
export function engine(t){
 const sub=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw Error('engine.js changed ('+n+'): '+a.slice(0,70));t=t.replace(a,()=>b)};
 sub("requiredFeatures: timing ? ['timestamp-query'] : []","requiredFeatures: [...(timing ? ['timestamp-query'] : []),'indirect-first-instance']");
 sub("import {holdSun,inBounce}","import {nearby} from "+JSON.stringify(new URL('stream.js',import.meta.url).pathname)+";import {droneMaps} from "+JSON.stringify(new URL('drone-maps.js',import.meta.url).pathname)+";import {holdSun,inBounce}");
 sub("const geoB = bg(geo, plain ? [ub, inst] :","const NEAR=await nearby(dev,mod,{ub,HEAD:SH.HEAD,HDR,DEPTH,K:world.kit,solids:world.things});\n  const geoB = bg(geo, plain ? [ub, inst, null, null, NEAR.TA.createView(), NEAR.TB.createView(), NEAR.samp, (await droneMaps(dev)).createView({dimension:'2d-array'})] :");
 sub("plain ? [ub, d, a, n, null, ao, smA, cmp, nt.createView(), rep]","plain ? [ub, d, a, n, e, ao, smA, cmp, nt.createView(), rep, null, null, q, lin, null, ...G]");
 sub("for (const k of redo ? [0, 1] : [0]) { const p","NEAR.cull(enc,vp,sh[0],cam.eye,reach,slopeX,slopeY,r0);\n    for (const k of redo ? [0, 1] : [0]) { const p");
 sub("inSun(k ? r1 : r0)); p.end(); }","inSun(k ? r1 : r0)); if(!k&&r0<400)NEAR.draw(p,true,cam.eye); p.end(); }");
 sub("solids(p, seen, 110, inView); p.end(); }","solids(p, seen, 110, inView); NEAR.draw(p,false,cam.eye); p.end(); }");
 sub("if (!plain) { pass(T.bv[0]","if (1) { pass(T.bv[0]");
 sub("const out = { // the drone","const out = { near:NEAR, // the drone");
 return t;
}
