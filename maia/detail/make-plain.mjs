// plain.js with the detail look added. Reads ../plain.js so the two never drift apart.
import {readFileSync} from 'node:fs';
const path=s=>new URL(s,import.meta.url);
const TINTS='cfc8b8 d8d0bf e0dfda bdbfbf a19f99 857b72 564b47 7d4a3f 96664f a98f86 b9a68a 8b969e 484b4f a5aea2 af9c80 655746'.split(' ').map(s=>'vec3f('+s.match(/../g).map(h=>((parseInt(h,16)/255)**2.2).toFixed(4)).join(',')+')').join(',');
export function plain(){
 let t=readFileSync(path('../plain.js'),'utf8');const sub=(a,b)=>{if(!t.includes(a))throw Error('plain.js changed: '+a.slice(0,50));t=t.replace(a,()=>b)};
 const w=readFileSync(path('front.wgsl'),'utf8').replace('TINTS',TINTS);if(/[`\\]|\$\{/.test(w))throw Error('front.wgsl holds a character that breaks the page');
 sub("'525e66','525e66','57626a','5b6369','636c70'","'525e66','525e66','57626a','5b6369','67686a'");
 sub("'416849','4e7346','768542','607c47'","'5a8149','678c4b','8c9a4c','74944f'");
 sub('@fragment fn fs(o:O)->F {\n let part',w+'\n@fragment fn fs(o:O)->F {\n let part');
 sub(' let id=u32(clamp(round(o.ln.x)',` let code=u32(max(round(o.ln.x),0.));
 let px=max(max(fwidth(o.ln.y),fwidth(o.ln.z)),.002); let gpx=max(length(fwidth(o.w.xz)),.003); let wpx=length(fwidth(o.w));
 let id=u32(clamp(round(o.ln.x)`);
 sub(' return F(vec4f(colour,0.),vec4f(n,1.),vec4f(0.));',` var nrm=n; var shine=0.; let E=normalize(o.w-g.eye.xyz);
 if(region&&code>=65536u){ colour=unpack(code); let m=u32(round(o.ln.y)); if(m==1u){shine=.12;} if(m==2u){shine=.28;} if(m==3u){shine=.95;} }
 else if(region&&code>=128u){ let k=code-128u; let s=front(k&31u,(k>>5u)&15u,k>>9u,o.ln.y,o.ln.z,o.w,n,E,px); colour=s.c; nrm=s.n; shine=s.k; }
 else if(region&&id>=60u&&id<=63u){ let p=o.w*5.5; let a=vn2(p.xz+p.y*.7); let b=.5*vn2(p.xy*1.9+p.z)+.5*vn2(p.zy*3.7+p.x*2.); let near=1.-smoothstep(.08,.5,wpx); colour*=mix(1.,.35+.7*a+.65*b,near); nrm=normalize(n+near*2.1*(vec3f(a,b,vn2(p.zy*1.7))-.5)); }
 else if(region&&id==1u){ let t=g.eye.w*.35; let q=o.w.xz; let a=vn2(q*.55+t)+.5*vn2(q*2.1-t); let b=vn2(q*.6-t+9.)+.5*vn2(q*2.3+t); colour=vec3f(.030,.085,.090); nrm=normalize(vec3f((a-.75)*.10,1.,(b-.75)*.10)); shine=.22; }
 else if(region&&n.y>.5){ colour=ground(id,colour,o.w,gpx); }
 return F(vec4f(colour,shine),vec4f(nrm,1.),vec4f(0.));`);
 // the light: glass mirrors the sky, lit rooms and lamps glow
 sub(' let distance=length(p-g.eye.xyz);',` var glow=vec3f(0.);
 let sk=textureLoad(ga,c,0).a;
 if(sk>.02){ let E=normalize(ray); let R=reflect(E,n); let base=select(sk*.55,.045,sk>=.5); let f=base+(1.-base)*pow(1.-max(-dot(E,n),0.),5.)*.85; let up=smoothstep(-.02,.30,R.y); let street=vec3f(.10,.105,.11)*g.sunc.w; glow=mix(street,skyV(normalize(vec3f(R.x,max(R.y,.03),R.z))),up)*f*mix(1.,occlusion,.5)+g.sunc.rgb*g.sun.w*sun*pow(max(dot(R,g.sun.xyz),0.),180.)*.6*step(.1,sk); if(sk>.5){ glow+=textureLoad(ga,c,0).rgb*(sk-.5)*.9; } }
 let distance=length(p-g.eye.xyz);`);
 sub('mix(rgb,vec3f(.28,.39,.49),fog)','mix(rgb+glow,vec3f(.28,.39,.49),fog)');
 return t;
}
export function map(){
 let t=readFileSync(path('../map.js'),'utf8');const sub=(a,b)=>{if(!t.includes(a))throw Error('map.js changed: '+a.slice(0,50));t=t.replace(a,()=>b)};
 // small street things are only drawn nearby
 sub("if(kind==='city')groups.push","if(kind==='near')d.near=560;\n  if(kind==='city')groups.push");return t;
}
