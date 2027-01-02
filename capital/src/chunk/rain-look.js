import { finishGeometry, finishLighting } from './finish-look.js';
import { vehicleGeo } from './city-cars.js';
import { cityGeometry,cityLighting } from './city-surface.js';
// Rain you can switch on at any hour, in any biome. It greys the light, wets whatever faces the open sky, and falls as streaks.
// While it rains the sun stands almost overhead, so its shadow picture doubles as a map of what is under a roof: there it stays dry.
const patch = (src, list) => { for (const [find, make] of list) { if (src.split(find).length !== 2) throw new Error('rain: not found once: ' + find.slice(0, 70)); src = src.replace(find, () => make(find)); } return src; };
// Under City lies in a cave, where no rain falls.
// Monument was built wet and knows its own roofs. There the switch only stops the rain and lets the ground dry.
const own = () => /[?&]biome=monument\b/.test(globalThis.location?.search || ''), cave = () => /[?&]biome=under\b/.test(globalThis.location?.search || ''), KEY = () => own() ? 'rain-monument' : 'rain';
// A repeatable wet run must leave the operator's saved weather untouched.
const trial=new URLSearchParams(globalThis.location?.search||'');
const trialWeather=trial.get('timings')==='1' ? trial.get('weather') : null;
const transient=trialWeather==='rain'||trialWeather==='dry';
let on = transient ? trialWeather==='rain' : null, dry = null; export const raining = () => { if (cave()) return false; if (on === null) { on = own(); try { const v = localStorage.getItem(KEY()); if (v) on = v === 'on'; } catch { } } return on; };
export const setRain = v => { on = v; if(transient)return; try { localStorage.setItem(KEY(), v ? 'on' : 'off'); } catch { } };
// T is where the light is heading. before: forget the last hour's wetness. after: turn this hour's light into a wet one
export const before = T => { dry ??= T.wet; T.wet = dry; };
export const after = T => { T.rain = raining() ? 1 : 0; if (own()) { if (!T.rain) T.wet = .35; return; } if (!T.rain) return; const day = Math.min(1, Math.max(0, (T.sky - .6) / .6));
  T.sun *= .10; T.sunHeight = 84; T.clear = 0; T.snow = 0; T.pillars *= .3; T.sky *= T.style > .5 ? 1 - .22 * day : 1 + .38 * day; T.fog = Math.max(T.fog, Math.min(T.fog + .28, .75)) * (T.style > .5 && T.fog > .6 ? .8 : 1); T.windows = Math.max(T.windows, .55 + .5 * (1 - day)); T.exposure *= 1.12; T.bloom += .04; T.wet = Math.max(T.wet, .9); };
export const ease = (S, T, k) => { S.rain = (S.rain || 0) + ((T.rain || 0) - (S.rain || 0)) * k; S.wet += (T.wet - S.wet) * k; };
const FALL = /* wgsl */`
// A light leak of .00021 spans 3.78 m in the 18 km shadow volume.
// That tolerance lets drops fall past a whole apartment ceiling. A
// near-map texel is about 29 mm on foot. Keep the distant cascade's
// existing bias. Both the film and the drops use the same roof test.
fn rainExposure(p:vec3f)->f32{
  return shadowTap9(p,min(.00021,(2.*g.jit.z/3072.)/18000.));
}
fn downpour(o:vec3f,d:vec3f,T:f32)->f32{ var s=0.; let flat0=length(d.xz); if(flat0<.18){ return 0.; } let a=atan2(d.x,d.z); let t0=g.eye.w; for(var i=0;i<6;i++){ let D=3.2*pow(1.9,f32(i)); let t=D/flat0; if(t>T){break;} let p=o+d*t;
    let y=p.y+t0*(8.5+f32(i)*.3); let wd=.13+D*.016; let x=(a*D+p.y*.07)/wd+f32(i)*17.3; let ci=floor(x); let r=hash(ci*1.37+f32(i)*5.1); let len=1.5+D*.05+1.6*r; let yy=y/len+r*31.; let hh=hash2(vec2f(ci,floor(yy))+f32(i)*3.); if(hh<.42){continue;} let fy=fract(yy); let fx=(fract(x)-.5-(hash(hh*17.)-.5)*.6)*wd; let px=t*length(g.up.xyz)*2./g.res.y; let hw=max(.0045+.0006*D,px*.55); if(abs(fx)>hw*2.5){continue;}
    s+=exp(-fx*fx/(hw*hw))*smoothstep(0.,.35,fy)*smoothstep(1.,.6,fy)*(.35+.65*hash(hh*7.))*min(.0045/hw*2.2,1.)*exp(-D*.012)*rainExposure(p); }
  return s*smoothstep(.18,.45,flat0); }
`, SOAK = /* wgsl */`
    if(g.ship.w>.01&&m!=16u&&m!=6u&&m!=7u&&m!=8u&&m!=10u&&m!=14u){ let gn0=n; let up=smoothstep(.55,.93,n.y); let q0=p+n*.18+vec3f((j-.5)*.7,.12,(fract(j*7.3)-.5)*.7); let bare=g.ship.w*rainExposure(q0); let dist=length(p-o); let near=1.-smoothstep(60.,260.,dist);
      if(up>0.&&bare>.01){ let a0=textureSampleLevel(nt,ns,vec3f(p.x/19.,.31,p.z/47.),0.); let a1=textureSampleLevel(nt,ns,vec3f(p.x/4.1,.7,p.z/6.7),0.); let hard=select(1.,.35,m==12u); let film=up*bare*hard; let pud=mix(.25,smoothstep(.44,.58,a0.x*.45+a0.y*.2+a1.x*.35),near)*smoothstep(.93,.995,gn0.y);
        if(m!=11u){ alb*=mix(1.,mix(.66,.46,pud),film); rough=min(rough,mix(rough,mix(.36-.12*a1.y,.06,pud),film)); n=normalize(mix(n,vec3f(0.,1.,0.),pud*film*.85)); }
        if(dist<34.){ var rn=vec2f(0.); for(var i=0;i<2;i++){ let z=.55+.32*f32(i); let g0=p.xz/z+f32(i)*7.3; let gi=floor(g0); let hh=hash2(gi+3.1*f32(i)); let t=fract(g.eye.w*(1.1+.5*hh)+hh*9.); let c0=(fract(g0)-.5-(vec2f(hash(hh*13.),hash(hh*29.))-.5)*.5)*z; let l=length(c0); let rr=t*z*.42; rn+=c0/max(l,.004)*exp(-pow((l-rr)/.022,2.))*(1.-t)*(1.-t); } n=normalize(n+vec3f(rn.x,0.,rn.y)*.5*(1.-smoothstep(12.,34.,dist))*film); } }
      if(up<1.&&m!=11u){ let k=g.ship.w*(1.-up)*smoothstep(-.2,.3,n.y+.25); let run=textureSampleLevel(nt,ns,vec3f(p.x/5.3,p.y/61.,p.z/5.3),0.); alb*=1.-.30*k*smoothstep(.36,.62,run.x); rough=mix(rough,min(rough,.5),k*.6); } }
`;
const wetLighting = src => own() ? patch(src, [['*rain(o,dir,T); ', () => '*rain(o,dir,T)*g.ship.w; ']]) : patch(src, [
  ['@fragment fn fs(v:V)->@location(0) vec4f{\n  let c=vec2i(v.p.xy); let d=textureLoad(dt,c,0); let ray=rayAt(v.uv);', x => FALL + x],
  ['let n=normalize(N.xyz); let rough=N.w;', () => 'var n=normalize(N.xyz); var rough=N.w;'], ['let alb=A.rgb*(1.-metal);', () => 'var alb=A.rgb*(1.-metal);'], ['let m=u32(A.w*16.+.5);\n', x => x + SOAK],
  ['return vec4f(max(col,vec3f(0.)),1.);\n}', x => 'if(g.ship.w>.01){ let veil=.75*g.ship.w*smoothstep(80.,1600.,T); col=mix(col,dot(col,vec3f(.25,.6,.15))*vec3f(.92,1.,1.07),veil); col+=(sky(vec3f(dir.x,.35,dir.z))*.34+vec3f(.005))*downpour(o,dir,T)*g.ship.w; } ' + x]]);
const wetGeometry = src => own() ? patch(src, [['let film=flatk*mix(1.,.72,cv)', () => 'let film=mix(.12,1.,g.ship.w)*flatk*mix(1.,.72,cv)'], ['*(1.-smoothstep(.02,.08,far))*film);', () => '*(1.-smoothstep(.02,.08,far))*film*g.ship.w);']]) : src;

// Every library page passes through these two hooks after its own materials.
export function rainGeo(src) {
  const city=globalThis.__BIOME__==='city';
  const wet=wetGeometry(src);
  const geometry=finishGeometry(city?vehicleGeo(wet):wet,patch);
  return city?cityGeometry(geometry,patch):geometry;
}
export function rainLight(src) {
  const light=finishLighting(wetLighting(src),patch);
  return globalThis.__BIOME__==='city'?cityLighting(light,patch):light;
}
