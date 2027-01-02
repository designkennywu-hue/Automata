// The Garage's workshop on the screen: the shape and baked light in workshop-data.js, with paint, wear, labels and reflections added here.
// The room is drawn into a picture of its own first, where it gets its glow, soft distance and contrast; the drone is then drawn over it. Used by the screens (ui/src/stage.js) and by the test drive (open-floor.js), and made to look the same in both.
import * as T from 'three'; import { ROOM, LABELS } from './workshop-shape.js'; import { HEAD, MESH, LIGHT } from './workshop-data.js';
export { ROOM };
// how high the lift stands for what is on it: small drones come up to a good height, big ones stand on the floor
export const liftFor = size => size < 1.3 ? ROOM.lift : 0;
// how the lights in the scene sit beside the room's own light, on the screen and in the test drive
export const LIGHTS = { air: 1.25, sun: 1, cool: .2, sky: 0 };
// the room can arrive as the drones do: a wire drawing first, here in plain grey, whose pieces turn solid one by one. come: 0 all drawn, 1 all solid; turn: when each piece has its go
const GOT = 'float gotten(float t){ return clamp((come*1.2-t)/.2,0.,1.); }', DRAWN = 'vec3(.16)';
const VERT = `attribute float turn; varying float vT; attribute vec2 stuff; attribute vec4 tint; attribute vec2 spot; varying vec3 vC; varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec3 vS;
#ifdef LABEL
attribute vec2 sheet; varying vec2 vQ;
#endif
void main(){ vT=turn; vC=pow(tint.rgb,vec3(2.2)); vS=vec3(stuff,tint.a); vU=spot; vP=position*16.3835; vN=normal;
#ifdef LABEL
vQ=sheet;
#endif
gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.); }`;
const FRAG = `uniform float come; varying float vT; uniform float drop; uniform vec3 eye; uniform samplerCube around; uniform vec3 lo; uniform vec3 hi; uniform float shine; uniform float bright; uniform vec2 res; uniform float ink; uniform vec3 under; uniform sampler2D dark; uniform sampler2D mirror; uniform sampler2D deep; uniform vec2 span; uniform float cut; uniform sampler2D light; uniform sampler2D grain; uniform sampler2D words; uniform mat4 seen;
varying vec3 vC; varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec3 vS;
#ifdef LABEL
varying vec2 vQ;
#endif
float soft(float d){ float w=fwidth(d); return clamp(.5-d/max(w,1e-5),0.,1.); }
float rect(vec2 p,vec2 c,vec2 h){ vec2 d=abs(p-c)-h; return max(d.x,d.y); }
float seam(float x,float w){ float f=fwidth(x), d=abs(fract(x+.5)-.5); return (1.-smoothstep(w,w+f,d))*min(1.,w*2./f+.15); }
float bands(float x,float f){ float w=fwidth(x)*.7; float q=abs(fract(x)-.5); return smoothstep(.25-w,.25+w,q)*f; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
${GOT}
void main(){
  if(vP.y<cut) discard;
  // still a drawing here? Then only a breath of grey, which hides the lines behind it
  float mark=.07, when=vT;
  #ifdef FLOOR
  { vec2 k=vP.xz/2.1667; when=hash(floor(k)+11.); mark=max(mark,.55*max(seam(k.x,.003),seam(k.y,.003))); }
  #endif
  bool bare=come<1. && fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=gotten(when);
  #ifdef LABEL
  if(bare) discard;
  #endif
  if(vS.z>.5){ if(bare) gl_FragColor=vec4(${DRAWN}*mark,mark); else gl_FragColor=vec4(vec3(1.1,1.02,1.16)*1.5*bright,1.); return; }
  vec3 N=normalize(vN), v=normalize(vP-eye), n=abs(N), c=vC; vec2 q=n.y>.6?vP.xz:n.x>.6?vP.zy:vP.xy; vec3 li=texture2D(light,vU).rgb; li*=li*3.; vec2 wave=vec2(0.); float L=dot(li,vec3(.3,.6,.1)), rough=vS.x, metal=vS.y, alpha=1., paint=0.;
  vec4 a=texture2D(grain,q*.31), b=texture2D(grain,q*1.7+.37); float cloud=a.r, fine=b.g;
  #ifdef FLOOR
  vec2 p=vP.xz; float r=length(p); c=vec3(.7,.695,.68); rough=.2;
  vec2 tile=p/2.1667; float gap=max(seam(tile.x,.0021),seam(tile.y,.0021)), lip=max(seam(tile.x+.003,.0016),seam(tile.y+.003,.0016)); float own=hash(floor(tile)); c*=.9+.14*own; wave=(vec2(own,hash(floor(tile)+7.))-.5)*.011; wave+=(textureLod(grain,p*.31,4.5).rg-.5)*.03; c*=1.+.12*lip; c*=1.-.72*gap; rough+=.06*hash(floor(tile)+3.)+.3*gap;
  float worn=smoothstep(.66,.8,b.r*.6+a.g*.5);
  // painted bay: two corners of a square in yellow bands, and bands leading in from the door
  vec2 s2=abs(p-vec2(-.2,.2)); float edge=abs(max(s2.x,s2.y)-3.9)-.27, corner=min(s2.x,s2.y); float keep=soft(edge)*soft(1.3-corner)*step(0.,-(p.x+.2)*(p.y-.2));
  float y=bands((p.x+p.y)*.78,1.)*keep; y=max(y,bands((p.x*.35+p.y)*.86,1.)*soft(rect(p,vec2(-8.,3.5),vec2(1.45,1.72)))); y=max(y,bands((p.x-p.y)*.78,1.)*soft(rect(p,vec2(3.2,8.1),vec2(4.6,.34))));
  y*=1.-.5*worn; c=mix(c,vec3(.9,.53,.008)*(.9+.2*cloud),y); rough=mix(rough,.42,y); paint=y;
  // covers let into the floor, each with four deep slots; and a grille
  for(int i=0;i<4;i++){ vec2 o=i==0?vec2(-4.9,-.6):i==1?vec2(1.7,5.5):i==2?vec2(5.2,-5.):vec2(-3.4,7.6); vec2 k=p-o; float box=rect(k,vec2(0.),vec2(.62,.24)); c*=1.-.55*soft(abs(box)-.006); c*=1.+.12*soft(abs(box+.016)-.006); vec2 s=vec2(abs(abs(k.x)-.3),k.y); float sl=rect(s,vec2(0.),vec2(.17,.085)), in1=soft(sl)*step(abs(k.x),.6); c=mix(c,mix(vec3(.012),vec3(.12),smoothstep(-.02,.085,-k.y)),in1); c*=1.+.3*soft(abs(sl-.009)-.005); rough=mix(rough,.8,in1); }
  { vec2 k=p-vec2(-4.6,4.9); float box=rect(k,vec2(0.),vec2(1.5,.42)), g=soft(box), w=fwidth(k.y)*12.; c*=1.-g*.8*mix(smoothstep(.16,.26,abs(fract(k.y*12.)-.5)),.5,clamp(w*1.2,0.,1.)); c*=1.-.5*soft(abs(box)-.008); rough=mix(rough,.7,g); }
  // long scuffs and tyre marks, and dust where nobody walks
  float scuff=smoothstep(.62,.8,texture2D(grain,vec2(p.x*.11+p.y*.05,p.y*.9-p.x*.3)).b)*cloud; c*=1.-.07*scuff; rough+=.16*scuff+.26*(cloud-.5)+.05*(fine-.5);
  c*=1.-.6*soft(abs(r-${ROOM.R}-.11)-.008); li*=1.-drop*.8*exp(-max(0.,r-${ROOM.R})*5.)*step(${ROOM.R}-.1,r)-drop*.2*exp(-max(0.,r-${ROOM.R})*1.3);
  #else
  // soot in the corners, streaks under the seams, and dirt kicked up along the foot of the wall
  float shut=smoothstep(.62,.12,L), low=exp(-max(0.,vP.y)*4.5)*step(.0,vP.y+.01), run=texture2D(grain,vec2(q.x*2.3,q.y*.16)).b;
  #ifndef LIFT
  float grime=(1.-n.y)*(.55*low*smoothstep(.3,.7,cloud+fine*.3)+.1*smoothstep(.5,.85,run)*cloud)+.3*shut*smoothstep(.3,.7,fine); c*=mix(vec3(1.),vec3(.62,.58,.52),min(.8,grime)); rough+=.25*grime;
  #endif
  c*=.965+.07*cloud; rough+=.22*(cloud-.5)+.14*(fine-.5);
  // edges rubbed a little brighter
  vec3 dn=fwidth(vN); float turn=length(dn)/max(1e-4,length(fwidth(vP))); 
  #ifdef LIFT
  turn=0.;
  #endif
  float rim=.8*smoothstep(25.,90.,turn)*(1.-metal); c=mix(c,min(vec3(.95),c*1.3+.05),rim*.6); li*=1.+rim*.35*clamp(N.y+.35,0.,1.);
  #ifdef LIFT
  if(vN.y>.5){ float r=length(vP.xz), ang=atan(vP.z,vP.x)/6.2831853; c*=1.-.45*soft(abs(r-.62)-.004); c*=1.-.3*soft(abs(r-.95)-.0025); c*=1.-.5*seam(ang*96.,.03)*soft(abs(r-1.08)-.025); c*=1.-.55*seam(ang*8.+.5,.006)*step(.62,r)*step(r,1.15); rough=mix(rough,.34+.12*cloud,step(r,1.15)); c*=1.-.1*smoothstep(.6,.8,texture2D(grain,vP.xz*.6).b); }
  #endif
  #endif
  #ifdef LABEL
  vec4 w=texture2D(words,vQ); alpha=w.a*(1.-.6*smoothstep(.55,.75,fine*.6+cloud*.5)); if(alpha<.01) discard; c=pow(w.rgb,vec3(2.2)); rough=.5; metal=0.;
  #endif
  // the brightest light falls in the middle of the hall
  li*=.86+.2*exp(-dot(vP.xz,vP.xz)*.02); L=dot(li,vec3(.3,.6,.1)); li=mix(li*vec3(.95,.98,1.06),li*vec3(1.,.985,.965),smoothstep(.1,.8,L));
  float mine=0.;
  #if defined(FLOOR) || defined(LIFT)
  // the drone's own soft shadow, darkest where it touches
  mine=ink; vec2 su=(vP.xz-under.xy)/under.z;
  #ifdef FLOOR
  mine*=1.-drop;
  #else
  mine*=step(.5,vN.y);
  #endif
  if(mine>0. && max(abs(su.x),abs(su.y))<1.){ float o=texture2D(dark,su*.5+.5).r*mine*smoothstep(1.,.8,max(abs(su.x),abs(su.y))); li*=pow(vec3(1.-min(.96,o*1.5)),vec3(1.05,1.,.92)); }
  #endif
  rough=clamp(rough,.12,1.); vec3 col=c*(1.-metal)*li;
  if(shine>0.){ vec3 d=reflect(v,N); d+=vec3(1e-5); vec3 t=max((hi-vP)/d,(lo-vP)/d); float k=max(0.,min(min(t.x,t.y),t.z)), face=clamp(dot(-v,N),0.,1.); vec3 f0=mix(vec3(.04),c,metal), F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-face,5.); vec3 s=textureLod(around,(vP+d*k-vec3(0.,1.6,0.))*vec3(-1.,1.,1.),sqrt(rough)*6.5).rgb; col+=s*F*clamp(L*1.25,0.,1.)*shine;
    #if defined(FLOOR) || defined(LIFT)
    if(N.y>.9 && vP.y>-.03){ // the true mirror image: crisp where things touch the floor, softer the further they are from it, and drawn out towards the eye as on any polished floor
      vec4 m=seen*vec4(vP,1.); vec2 u=m.xy/m.w*.5+.5; float here=1./gl_FragCoord.w, far=0.; for(int i=0;i<8;i++){ float g=float(i)*2.4; float z=textureLod(deep,u+vec2(cos(g)*res.y/res.x,sin(g))*.012*sqrt(float(i)/8.),0.).r; far+=min(30.,max(0.,span.x*span.y/(span.y-z*(span.y-span.x))-here)); } far*=.125; u+=wave*min(1.,far/here*1.6);
      float wide=clamp((.02+rough*rough*1.9)*far/(here+far)*.55,.0008,.09); vec4 h=vec4(0.); float w=0., lod=max(0.,log2(wide*res.y*.5*.55)); for(int i=0;i<20;i++){ float g=float(i)*2.39996, q=sqrt((float(i)+.5)/20.), k=exp(-q*q*1.6); h+=k*textureLod(mirror,u+vec2(cos(g)*(.35+.65*face)*res.y/res.x,sin(g))*q*wide,lod); w+=k; } h/=w; vec3 seenThere=h.rgb+s*(1.-h.a);
      float f=(.22+.6*pow(1.-face,2.6))*(1.-.55*smoothstep(.2,.6,rough))*(1.-metal); f=mix(f,1.,metal*.75);
      #ifdef FLOOR
      f*=1.-.85*gap;
      #endif
      vec3 plain=c*(1.-metal)*li; col=plain*(1.-f*.9)+mix(seenThere,seenThere*c,metal)*f; }
    #endif
  }
  gl_FragColor=vec4(col*alpha,alpha);
  if(bare) gl_FragColor=vec4(${DRAWN}*mark,mark);
}`;
const LINE = { vertexShader: 'attribute float turn; uniform float come; varying float vK; varying float vY; ' + GOT + ' void main(){ vK=1.-gotten(turn); vY=position.y; vec4 p=modelViewMatrix*vec4(position,1.); p.xyz*=.998; gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float cut; varying float vK; varying float vY; void main(){ if(vK<.01||vY<cut) discard; float a=vK*.6; gl_FragColor=vec4(' + DRAWN + '*a,a); }' };
// shares a mesh out into pieces, each with its own go, and finds the edges of all but the smallest. Things close together, such as a panel and its bolts, go together
function* pieces(g, label) { const P = g.attributes.position.data.array, I = g.index.array, n = P.length / 10, m = I.length, K = 16.3835 / 32767, ids = new Map(), first = [], spot = new Int32Array(n), turn = new Float32Array(n);
  if (label) return [turn.fill(1), [], []]; // labels last, when what they are on is there
  for (let i = 0; i < n; i++) { const k = ((P[i * 10] + 32768) * 65536 + P[i * 10 + 1] + 32768) * 65536 + P[i * 10 + 2] + 32768; let id = ids.get(k); if (id === undefined) { ids.set(k, id = first.length); first.push(i); } spot[i] = id; if (!(i & 2047)) yield; }
  const up = Int32Array.from(first, (_, i) => i), top = x => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; }; for (let t = 0; t < m; t += 3) { const a = top(spot[I[t]]); up[top(spot[I[t + 1]])] = a; up[top(spot[I[t + 2]])] = a; if (!(t % 6144)) yield; }
  const box = new Map(); for (let i = 0; i < first.length; i++) { const r = top(i); let b = box.get(r); if (!b) box.set(r, b = [9, 9, 9, -9, -9, -9].map(v => v * 1e5)); for (let c = 0; c < 3; c++) { const v = P[first[i] * 10 + c] * K; if (v < b[c]) b[c] = v; if (v > b[c + 3]) b[c + 3] = v; } if (!(i & 2047)) yield; }
  for (const b of box.values()) { b.size = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]); const s = Math.sin([0, 1, 2].reduce((a, c) => a + Math.floor((b[c] + b[c + 3]) / 2 / 2.2) * [12.9898, 78.233, 37.719][c], b.size > 6 ? b.size : 0)) * 43758.5453; b.turn = s - Math.floor(s); }
  for (let i = 0; i < n; i++) { turn[i] = box.get(top(spot[i])).turn; if (!(i & 2047)) yield; }
  const E = new Map(), at = [], who = [], p = i => [P[i * 10], P[i * 10 + 1], P[i * 10 + 2]]; for (let t = 0; t < m; t += 3) { if (!(t % 1536)) yield; const v = [spot[I[t]], spot[I[t + 1]], spot[I[t + 2]]]; if (v[0] === v[1] || v[1] === v[2] || v[2] === v[0] || box.get(top(v[0])).size < .5) continue; const [a, b, c] = v.map(q => p(first[q])), N = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], l = Math.hypot(...N) || 1; for (let j = 0; j < 3; j++) { const q = v[j], r = v[(j + 1) % 3], key = Math.min(q, r) * 4194304 + Math.max(q, r), e = E.get(key); if (e) e[2] ||= (e[3] * N[0] + e[4] * N[1] + e[5] * N[2]) / l < .8, e[6] = true; else E.set(key, [q, r, false, N[0] / l, N[1] / l, N[2] / l, false]); } }
  let c = 0; for (const [q, r, sharp, , , , both] of E.values()) { if (sharp || !both) for (const s of [q, r]) { at.push(...p(first[s]).map(v => v * K)); who.push(turn[first[s]]); } if (!(c++ & 2047)) yield; } return [turn, at, who]; }
// the labels, drawn once on a sheet: dark grey stencils and small stickers
function drawLabels() { const k = 2, cv = document.createElement('canvas'); cv.width = 1024 * k; cv.height = 1024 * k; const g = cv.getContext('2d'); g.scale(k, k); const F = (w, s) => `${w} ${s}px "DIN Condensed","Bahnschrift Condensed","Arial Narrow","Helvetica Neue",Arial,sans-serif`, ink = '#6c6c6b', text = (t, x, y, s, c = ink, w = 700, a = 'left') => { g.font = F(w, s); g.fillStyle = c; g.textAlign = a; g.fillText(t, x, y); }, at = (n, f) => { const [x, y, w, h] = LABELS[n]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); }, rows = (x, y, n, w, s = 9) => { g.fillStyle = ink; for (let i = 0; i < n; i++) { let u = x; const end = x + w * (i === n - 1 ? .55 : .92 + .08 * Math.sin(i * 7)); while (u < end) { const l = 5 + (Math.sin(u * 3.1 + i) * .5 + .5) * 22; g.fillRect(u, y + i * s, Math.min(l, end - u), s * .4); u += l + 4; } } };
  for (const [n, a] of [['stage', '01'], ['two', '02']]) at(n, () => { text(a, 10, 142, 180, '#7b7b7a'); text('BAY', 168, 142, 74, '#7b7b7a'); g.fillStyle = '#7b7b7a'; g.fillRect(168, 62, 120, 8); rows(14, 172, 5, 260, 12); text('HALL C', 330, 90, 26); text('LIFT 1350 KG', 330, 118, 22); });
  at('exit', () => { text('EXIT', 8, 108, 122, '#7b7b7a'); g.strokeStyle = '#7b7b7a'; g.lineWidth = 12; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(240 + i * 46, 28); g.lineTo(274 + i * 46, 66); g.lineTo(240 + i * 46, 104); g.stroke(); } text('KEEP CLEAR', 392, 66, 24); rows(392, 78, 3, 110, 10); });
  at('plate', (w, h) => { g.fillStyle = '#c9c8c4'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 8); g.fill(); g.strokeStyle = '#77767a'; g.lineWidth = 2; g.stroke(); text('PANEL 4C', 16, 36, 28, '#3a3b3e'); rows(16, 50, 5, 150); g.fillStyle = '#3a3b3e'; for (let i = 0; i < 26; i++) g.fillRect(186 + i * 2.2, 50, i % 3 ? 1 : 1.7, 52); for (const [x, y] of [[9, 9], [w - 9, 9], [9, h - 9], [w - 9, h - 9]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } });
  const warn = (n, draw) => at(n, () => { g.fillStyle = '#e9ab12'; g.strokeStyle = '#1b1c1e'; g.lineJoin = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(64, 14); g.lineTo(116, 108); g.lineTo(12, 108); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1b1c1e'; draw(); }); warn('volts', () => { g.beginPath(); g.moveTo(72, 40); g.lineTo(48, 76); g.lineTo(62, 76); g.lineTo(56, 100); g.lineTo(82, 64); g.lineTo(67, 64); g.closePath(); g.fill(); }); warn('hot', () => { text('!', 64, 98, 66, '#1b1c1e', 800, 'center'); });
  at('load', () => { text('MAX 240 KG', 8, 52, 46, '#55565a'); rows(8, 70, 4, 220, 12); }); at('code', () => { g.fillStyle = '#4a4b4f'; for (let i = 0; i < 60; i++) if (Math.sin(i * 12.9) > -.3) g.fillRect(10 + i * 3, 12, Math.sin(i * 5.7) > .2 ? 2.6 : 1.4, 62); text('C4 0117 220', 10, 104, 26, '#4a4b4f'); });
  at('stripe', (w, h) => { g.fillStyle = '#e0a00e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1c1e'; for (let x = -64; x < w; x += 64) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 64, 0); g.lineTo(x + 96, 0); g.lineTo(x + 32, h); g.fill(); } }); at('arrows', (w, h) => { g.fillStyle = ink; for (let i = 0; i < 7; i++) { const x = 8 + i * 70; g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 26, 10); g.lineTo(x + 48, 32); g.lineTo(x + 26, 54); g.lineTo(x, 54); g.lineTo(x + 22, 32); g.fill(); } });
  at('lines', () => rows(8, 12, 9, 236, 12)); at('push', () => { text('PUSH TO OPEN', 8, 44, 36); rows(8, 60, 4, 190, 12); }); at('grid', () => { g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(6, 6, 240, 112); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(6 + i * 60, 6); g.lineTo(6 + i * 60, 118); g.stroke(); } rows(14, 20, 8, 46, 12); rows(74, 20, 5, 46, 12); rows(134, 20, 8, 46, 12); text('7', 206, 86, 64, ink, 700, 'center'); });
  at('fire', () => { g.fillStyle = '#c3281c'; g.fillRect(8, 8, 112, 112); text('FIRE', 64, 78, 44, '#fff', 700, 'center'); }); at('tag', () => { g.fillStyle = '#c3281c'; g.beginPath(); g.roundRect(8, 30, 112, 68, 8); g.fill(); text('A1', 64, 82, 54, '#fff', 700, 'center'); });
  const px = new Uint8Array(g.getImageData(0, 0, cv.width, cv.height).data.buffer); for (let i = 3; i < px.length; i += 4) if (!px[i]) px[i - 3] = px[i - 2] = px[i - 1] = 112; const t = new T.DataTexture(px, cv.width, cv.height); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; }
// clouds, fine speckle and streaks that repeat without a seam
function makeGrain() { const n = 512, D = new Uint8Array(n * n * 4), lay = (fx, fy, s) => { const R = Float32Array.from({ length: fx * fy }, () => (s = (s * 16807) % 2147483647) / 2147483647), e = t => t * t * (3 - 2 * t); return (x, y) => { const u = x / n * fx, v = y / n * fy, i = u | 0, j = v | 0, a = e(u - i), b = e(v - j), k = (p, q) => R[(q % fy) * fx + p % fx]; return (k(i, j) * (1 - a) + k(i + 1, j) * a) * (1 - b) + (k(i, j + 1) * (1 - a) + k(i + 1, j + 1) * a) * b; }; }; const sum = L => (x, y) => { let v = 0, w = 0; for (const [f, k] of L) { v += f(x, y) * k; w += k; } return v / w; };
  const C = [sum([[lay(4, 4, 7), 1], [lay(9, 9, 31), .6], [lay(21, 21, 77), .4], [lay(60, 60, 5), .2]]), sum([[lay(40, 40, 91), 1], [lay(128, 128, 15), .8], [lay(256, 256, 3), .5]]), sum([[lay(6, 90, 19), 1], [lay(14, 200, 47), .8]])]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; for (let c = 0; c < 3; c++) D[i + c] = Math.max(0, Math.min(255, ((C[c](x, y) - .5) * 1.7 + .5) * 255)); D[i + 3] = 255; } const t = new T.DataTexture(D, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
const bytes = async b => new Uint8Array(await (await fetch('data:application/octet-stream;base64,' + b)).arrayBuffer());
// the drone seen from under the floor, twice: straight up, for how much of the tubes' light it keeps from each spot; and as a mirror would show it
function meeting(gl, shared) {
  const half = { type: T.HalfFloatType }, below = new T.WebGLRenderTarget(384, 384, { ...half, depthTexture: new T.DepthTexture(384, 384) }), raw = new T.WebGLRenderTarget(192, 192, half), dark = new T.WebGLRenderTarget(192, 192, half);
  const up = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), back = new T.PerspectiveCamera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), own = new T.Scene(), flat = new T.Camera(), full = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', REACH = 2.4, HIGH = 4; quad.frustumCulled = false; own.add(quad); up.up.set(0, 0, 1); back.matrixAutoUpdate = false;
  const lay = (uniforms, fragmentShader) => new T.ShaderMaterial({ uniforms, vertexShader: full, fragmentShader, depthTest: false, depthWrite: false });
  // all in drone sizes. A small patch held h over the floor and d to the side hides h*h/(pi*(d*d+h*h)^2) of the light from above
  const shut = lay({ t: { value: below.depthTexture } }, `varying vec2 u; uniform sampler2D t; void main(){ float spin=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), o=0.; for(int i=0;i<72;i++){ float s=(float(i)+.5)/72., r=2.*pow(s,1.5), a=float(i)*2.39996+spin; vec2 q=u+vec2(cos(a),sin(a))*r/${(REACH * 2).toFixed(2)}; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) continue; float z=texture2D(t,q).r; if(z>.9999) continue; float h=max(.035,z*${HIGH.toFixed(1)}), w=6.2832*r*3.*sqrt(s)/72.; o+=w*h*h/(3.1416*pow(r*r+h*h,2.)); } gl_FragColor=vec4(min(o,1.),0.,0.,1.); }`);
  const soft = lay({ t: { value: raw.texture } }, 'varying vec2 u; uniform sampler2D t; void main(){ float o=0.,w=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ float k=exp(-float(x*x+y*y)*.3); o+=k*texture2D(t,u+vec2(x,y)/192.).r; w+=k; } gl_FragColor=vec4(o/w,0.,0.,1.); }');
  shared.dark.value = dark.texture; const size2 = new T.Vector2(), F = new T.Matrix4().makeScale(1, -1, 1), X = new T.Matrix4().makeScale(-1, 1, 1);
  let last = null; const meet = (scene, cam, x, z, size, at, pose) => { const was = gl.getRenderTarget(), auto = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.getDrawingBufferSize(size2); shared.res.value.copy(size2);
    if (!pose || pose !== last) { last = pose; const R = REACH * size; up.left = -R; up.right = R; up.top = R; up.bottom = -R; up.near = 0; up.far = HIGH * size; up.position.set(x, -.002 * size, z); up.lookAt(x, 1, z); up.updateProjectionMatrix(); gl.setRenderTarget(below); gl.clear(); gl.render(scene, up); quad.material = shut; gl.setRenderTarget(raw); gl.render(own, flat); quad.material = soft; gl.setRenderTarget(dark); gl.render(own, flat); shared.under.value.set(x - at.x, z - at.z, R); }
    gl.setRenderTarget(was); gl.shadowMap.autoUpdate = auto; };
  // the camera turned over in a level surface at height y, and its picture turned left for right so it keeps its hand
  const sound = lay({ t: { value: null } }, 'uniform sampler2D t; vec4 ok(ivec2 p){ vec4 c=texelFetch(t,clamp(p,ivec2(0),textureSize(t,0)-1),0); uvec4 b=floatBitsToUint(c)&0x7f800000u; return any(equal(b,uvec4(0x7f800000u)))?vec4(-1.):clamp(c,0.,16.); } void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=ok(p); if(c.a<0.){ vec4 s=vec4(0.); float w=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec4 q=ok(p+ivec2(x,y)); if(q.a>=0.){ s+=q; w+=1.; } } c=s/max(w,1.); } gl_FragColor=c; }');
  const into = ({ to, clean }, uniform, y) => (scene, cam, room, at, before) => { gl.getDrawingBufferSize(size2); const a = Math.max(4, size2.x >> 1), b = Math.max(4, size2.y >> 1), was = gl.getRenderTarget(), auto = gl.shadowMap.autoUpdate, clear = gl.autoClear; if (to.width !== a || to.height !== b) { to.setSize(a, b); clean.setSize(a, b); } const Y = at.y + y(); F.makeScale(1, -1, 1).setPosition(0, 2 * Y, 0); cam.updateMatrixWorld(); back.matrix.copy(cam.matrixWorld).premultiply(F).multiply(X); back.matrixWorldNeedsUpdate = true; back.updateMatrixWorld(true); back.near = cam.near; back.far = cam.far; back.projectionMatrix.copy(cam.projectionMatrix).multiply(X).premultiply(X); back.projectionMatrixInverse.copy(back.projectionMatrix).invert();
    shared.span.value.set(cam.near, cam.far); before(Y); gl.shadowMap.autoUpdate = false; gl.setRenderTarget(to); gl.autoClear = true; gl.clear(); gl.render(room, back); gl.autoClear = false; gl.render(scene, back); gl.autoClear = clear; /* one broken pixel would spread through every blurred size, so they are made from a mended copy */ quad.material = sound; sound.uniforms.t.value = to.texture; gl.setRenderTarget(clean); gl.render(own, flat); gl.setRenderTarget(was); gl.shadowMap.autoUpdate = auto; uniform.seen.value.multiplyMatrices(back.projectionMatrix, back.matrixWorldInverse); };
  meet.into = into; meet.back = back; return meet; }
// a picture to mirror into, and what a surface needs to show it
const glass = () => { const to = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4, T.FloatType) }), clean = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); return { to, clean, u: { mirror: { value: clean.texture }, deep: { value: to.depthTexture }, seen: { value: new T.Matrix4() } } }; };

// the room's picture is finished here: tubes glow, what lies far behind the drone goes soft, whites stay white and darks go deep
function finishing(gl, fade, come) {
  const shot = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4) }), glow = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), U = { t: { value: shot.texture }, d: { value: shot.depthTexture }, g: { value: glow.texture }, res: { value: new T.Vector2() }, near: { value: 1 }, far: { value: 2 }, focus: { value: 5 }, fade, come }, full = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const pick = new T.ShaderMaterial({ uniforms: U, vertexShader: full, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 res; void main(){ vec3 s=vec3(0.); for(int y=0;y<2;y++) for(int x=0;x<2;x++) { vec3 q=texture2D(t,u+(vec2(x,y)*2.-1.)/res).rgb; if(!any(equal(floatBitsToUint(q)&0x7f800000u,uvec3(0x7f800000u)))) s+=min(q,4.); } s*=.25; gl_FragColor=vec4(max(s-1.05,0.),1.); }', depthTest: false, depthWrite: false });
  const last = new T.ShaderMaterial({ uniforms: U, vertexShader: full, depthTest: false, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, fragmentShader: `varying vec2 u; uniform sampler2D t,d,g; uniform vec2 res; uniform float near,far,focus,fade,come;
float away(vec2 p){ float z=texture2D(d,p).x; return near*far/(far-z*(far-near)); }
float blur(float z){ return clamp((1./focus-1./max(z,focus))*focus*1.5-.22,0.,1.)*res.y*.0042*come; }
void main(){ vec2 p=u; float r=blur(away(p)); vec4 c=texture2D(t,p); if(r>.5){ float spin=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), w=1.; for(int i=0;i<16;i++){ float a=float(i)*2.39996+spin, k=sqrt((float(i)+.5)/16.)*r; vec2 q=p+vec2(cos(a),sin(a))*k/res; float m=smoothstep(k-1.,k+1.,blur(away(q))+.5); c+=min(texture2D(t,q),vec4(6.))*m; w+=m; } c/=w; } c.rgb/=max(c.a,.001);
  vec3 b=vec3(0.); for(int i=1;i<6;i++){ float l=float(i); vec2 e=exp2(l)*2./res; for(int k=0;k<4;k++) b+=textureLod(g,p+e*vec2(k<2?-1.:1.,k==0||k==2?-1.:1.),l).rgb*.25; } vec3 x=c.rgb+b*.16*vec3(1.,.93,1.07);
  x*=1.17; x=.3*pow(max(x,0.)/.3,vec3(1.14)); x=x/pow(1.+pow(x,vec3(3.6)),vec3(1./3.6)); // deep darks, and whites that end softly
  vec2 k=(u-.5)*vec2(1.,.92); x*=1.-.34*smoothstep(.3,.8,length(k)); x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.006;
  gl_FragColor=vec4(x,1.);
  #include <colorspace_fragment>
  float a=c.a*fade; gl_FragColor=vec4(gl_FragColor.rgb*a,a); }` });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), last), own = new T.Scene(), q2 = new T.Mesh(quad.geometry, pick), flat = new T.Camera(), size = new T.Vector2(); quad.frustumCulled = q2.frustumCulled = false; quad.renderOrder = -1000; own.add(q2);
  return { quad, draw(room, cam, focus) { const was = gl.getRenderTarget(); gl.getDrawingBufferSize(size); if (shot.width !== size.x || shot.height !== size.y) { shot.setSize(size.x, size.y); glow.setSize(Math.max(4, size.x >> 2), Math.max(4, size.y >> 2)); } U.res.value.copy(size); U.near.value = cam.near; U.far.value = cam.far; U.focus.value = focus; gl.setRenderTarget(shot); gl.clear(); gl.render(room, cam); gl.setRenderTarget(glow); gl.render(own, flat); gl.setRenderTarget(was); } }; }
export function buildWorkshop(gl) {
  const root = new T.Group(), room = new T.Scene(), hall = new T.Group(), parts = {}, val = value => ({ value }); room.add(hall); room.matrixWorldAutoUpdate = true;
  const shared = { come: val(1), drop: val(0), around: val(null), shine: val(0), bright: val(6), res: val(new T.Vector2(1, 1)), ink: val(0), under: val(new T.Vector3(0, 0, 1)), dark: val(null), span: val(new T.Vector2(1, 2)), light: val(null), grain: val(null), words: val(null), lo: val(new T.Vector3(ROOM.x0, 0, ROOM.z0)), hi: val(new T.Vector3(ROOM.x1, ROOM.top, ROOM.z1)) }, eyeH = val(new T.Vector3()), eyeL = val(new T.Vector3()), fade = val(1);
  const cutH = val(-9), cutL = val(-9), onFloor = glass(), onLift = glass(), none = new T.DataTexture(new Uint8Array(4), 1, 1); none.needsUpdate = true; const meet = meeting(gl, shared), floorGlass = meet.into(onFloor, onFloor.u, () => hall.position.y), liftGlass = meet.into(onLift, onLift.u, () => 0), done = finishing(gl, fade, shared.come); root.add(done.quad); done.quad.visible = false;
  const lines = []; let lift = 0, ready = false; const S = { root, /* the room's own light, for scene.environment, once it is there */ air: null, get on() { return ready; }, /* how dark the drone's shadow is: 0 none, 1 full */ get ink() { return shared.ink.value; }, set ink(v) { shared.ink.value = v; },
    // draws the room behind what is in the scene, with the drone's soft shadow and reflection on its floor. Call before drawing the scene; hide is what is not the drone; with the same pose as last time the shadow is kept
    meet(scene, cam, hide, x, z, size, pose) { if (!ready) return; const was = hide.map(o => o.visible); for (const o of hide) o.visible = false; const at = room.position.copy(root.position); if (shared.ink.value > .003) meet(scene, cam, x, z, size, at, pose); S.see(cam);
      // the room and the drone as the floor shows them, and again as the raised lift's top does
      if (fade.value > .003) { const turned = Y => { const e = meet.back.matrixWorld.elements; eyeL.value.set(e[12], e[13], e[14]).sub(at); eyeH.value.copy(eyeL.value); eyeH.value.y += lift; parts.above.visible = true; if (parts['above:label']) parts['above:label'].visible = true; parts.floor.visible = false; if (parts['floor:label']) parts['floor:label'].visible = false; cutL.value = Y - at.y + .001; cutH.value = Y - at.y - hall.position.y + .001; for (const g of [onFloor, onLift]) { g.u.mirror.value = none; g.u.deep.value = none; } shared.bright.value = 2.3; }, lifts = v => { for (const k of ['lift', 'lift:label']) if (parts[k]) parts[k].visible = v; }, up = lift > .002;
        lifts(up); floorGlass(scene, cam, room, at, turned); if (up) { lifts(false); liftGlass(scene, cam, room, at, turned); } lifts(true); parts.floor.visible = true; if (parts['floor:label']) parts['floor:label'].visible = true; cutH.value = cutL.value = -9; shared.bright.value = 1; const L = up ? onLift : onFloor; onFloor.u.mirror.value = onFloor.clean.texture; onFloor.u.deep.value = onFloor.to.depthTexture; onLift.u.mirror.value = L.clean.texture; onLift.u.deep.value = L.to.depthTexture; if (!up) onLift.u.seen.value.copy(onFloor.u.seen.value);
        const M = new T.Matrix4(); onFloor.u.seen.value.multiply(M.makeTranslation(at.x, at.y + hall.position.y, at.z)); onLift.u.seen.value.multiply(M.makeTranslation(at.x, at.y, at.z)); }
      hide.forEach((o, i) => { o.visible = was[i]; }); S.see(cam); const c = cam.position; done.draw(room, cam, Math.max(.3, Math.hypot(c.x - x, c.y - size * .5, c.z - z) + size * .8)); }, mirror: onFloor.to, mirrors: [onFloor, onLift],
    get lift() { return lift; }, set lift(h) { lift = h; hall.position.y = -h - .004; if (parts.lift) for (const k of ['lift', 'lift:label']) parts[k].position.y = h < .002 ? -.006 : -.002; shared.drop.value = Math.min(1, h / ROOM.lift); },
    // how far the room has come: 0 a wire drawing, 1 solid. sketch() finds the lines for it, bit by bit, once the room is there
    get come() { return shared.come.value; }, set come(v) { shared.come.value = v; for (const l of lines) l.visible = v < 1; }, drawn: false,
    async sketch() { await S.ready; let t = performance.now(); for (const [name, mesh] of Object.entries(parts)) { if (name === 'floor') continue; const G = pieces(mesh.geometry, name.endsWith(':label')); let s; while (!(s = G.next()).done) if (performance.now() - t > 5) { await new Promise(r => setTimeout(r)); t = performance.now(); } const [turn, at, who] = s.value; mesh.geometry.setAttribute('turn', new T.BufferAttribute(turn, 1)); if (!at.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(at), 3)); g.setAttribute('turn', new T.BufferAttribute(new Float32Array(who), 1)); const l = new T.LineSegments(g, new T.ShaderMaterial({ ...LINE, uniforms: { come: shared.come, cut: mesh.material.uniforms.cut }, transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); l.frustumCulled = false; l.renderOrder = 5; l.visible = shared.come.value < 1; mesh.add(l); lines.push(l); } S.drawn = true; },
    get fade() { return fade.value; }, set fade(v) { fade.value = v; root.visible = v > .003; },
    // walls the camera has gone behind are left out, so it can always see in
    see(cam) { const p = eyeL.value.copy(cam.position).sub(root.position); eyeH.value.copy(p); eyeH.value.y += lift; if (!ready) return; const { x, z } = p, y = p.y + lift, show = (n, v) => { parts[n].visible = v; if (parts[n + ':label']) parts[n + ':label'].visible = v; }; show('back', z < ROOM.z1 - .5); show('side', x > ROOM.x0 + .5); show('front', z > ROOM.z0 + .5); show('near', x < ROOM.x1 - .5); show('above', y < 3.75); } };
  // the shape and the light come unpacked a moment later; until then there is only the drone
  S.ready = (async () => { const [body, photo] = await Promise.all([bytes(MESH).then(b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), bytes(LIGHT).then(b => createImageBitmap(new Blob([b], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))]);
    const light = new T.Texture(photo); light.flipY = false; light.generateMipmaps = true; light.minFilter = T.LinearMipmapLinearFilter; light.anisotropy = 4; light.needsUpdate = true; shared.light.value = light; shared.grain.value = makeGrain(); shared.words.value = drawLabels(); let at = 0;
    for (const [name, n, m, q] of HEAD) { const A = new T.InterleavedBuffer(new Int16Array(body, at, n * 10), 10), raw = A.array.buffer, g = new T.BufferGeometry(), B8 = new T.InterleavedBuffer(new Uint8Array(raw, at, n * 20), 20), I8 = new T.InterleavedBuffer(new Int8Array(raw, at, n * 20), 20), U16 = new T.InterleavedBuffer(new Uint16Array(raw, at, n * 10), 10); at += n * 20; g.setAttribute('position', new T.InterleavedBufferAttribute(A, 3, 0, true)); g.setAttribute('stuff', new T.InterleavedBufferAttribute(B8, 2, 6, true)); g.setAttribute('normal', new T.InterleavedBufferAttribute(I8, 3, 8, true)); g.setAttribute('tint', new T.InterleavedBufferAttribute(B8, 4, 12, true)); g.setAttribute('spot', new T.InterleavedBufferAttribute(U16, 2, 8, true)); g.setIndex(new T.BufferAttribute(new Uint32Array(raw, at, m), 1)); at += m * 4; if (q) { g.setAttribute('sheet', new T.BufferAttribute(new Float32Array(raw.slice(at, at + q * 4)), 2)); at += q * 4; }
      const up = name.startsWith('lift'), label = name.endsWith(':label'), d = {}; if (name === 'floor') d.FLOOR = 1; if (up) d.LIFT = 1; if (label) d.LABEL = 1; const mesh = new T.Mesh(g, new T.ShaderMaterial({ defines: d, uniforms: { ...shared, ...(up ? onLift.u : onFloor.u), cut: up ? cutL : cutH, eye: up ? eyeL : eyeH }, vertexShader: VERT, fragmentShader: FRAG, toneMapped: false, ...(label ? { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } : {}) })); mesh.frustumCulled = false; parts[name] = mesh; (up ? room : hall).add(mesh); if (up && !label) mesh.renderOrder = -1; }
    gl.initTexture(light); await gl.compileAsync(room, new T.PerspectiveCamera(), room).catch(() => {});
    // one look around from the middle of the hall with the tubes at full strength: what shiny things reflect, and the light the drone stands in
    { const rt = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), c = new T.CubeCamera(.1, 60, rt); const s = new T.Scene(); hall.position.y = 0; c.position.set(0, 1.6, 0); s.add(hall, c); eyeH.value.set(0, 1.6, 0); c.update(gl, s); room.add(hall); shared.around.value = rt.texture; shared.shine.value = 1; shared.bright.value = 1; const m = new T.PMREMGenerator(gl); S.air = m.fromCubemap(rt.texture).texture; m.dispose(); }
    ready = true; done.quad.visible = true; S.lift = lift; })();
  S.lift = 0; return S; }
