// The fine surface of every drone: paint, metal, plastic, rubber, carbon cloth, and how each one wears. The pictures come from bake-surface.mjs.
// They are laid on from three sides by where a point is on the vehicle, so no model needs its own unwrapping, and they stay put when it moves or bends.
import { SIDE, KINDS, PICTURE } from './surface-maps.js';
export const LAYERS = { PAINT: 0, METAL: 1, PLASTIC: 2, RUBBER: 3, CARBON: 4, WEAR: 5 };
// how wide one square of it is, in metres, on a vehicle of this size
export const squareOf = size => Math.min(.46, Math.max(.07, size * .2));
let going; // four numbers a dot, one square after another
export function surfaceMaps() { return going ??= (async () => { const im = new Image(); im.src = PICTURE; await im.decode(); const c = document.createElement('canvas'); c.width = SIDE * 4; c.height = SIDE * KINDS; const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); g.drawImage(im, 0, 0); const A = new Uint8Array(SIDE * SIDE * KINDS * 4);
  for (let l = 0; l < KINDS; l++) { const px = g.getImageData(0, l * SIDE, SIDE * 4, SIDE).data; for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) for (let k = 0; k < 4; k++) A[((l * SIDE + y) * SIDE + x) * 4 + k] = px[(y * SIDE * 4 + k * SIDE + x) * 4]; } return { side: SIDE, kinds: KINDS, data: A }; })(); }
// smaller and smaller copies, for the city's engine, which does not make its own
export function smaller({ side, kinds, data }) { const L = [data]; for (let n = side; n > 1; n >>= 1) { const a = L.at(-1), m = n >> 1, b = new Uint8Array(m * m * kinds * 4); for (let l = 0; l < kinds; l++) for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let k = 0; k < 4; k++) { const o = (l * n * n + y * 2 * n + x * 2) * 4 + k; b[((l * m + y) * m + x) * 4 + k] = (a[o] + a[o + 4] + a[o + n * 4] + a[o + n * 4 + 4] + 2) >> 2; } L.push(b); } return L; }
let shared; export function surfaceTexture(T) { if (shared) return shared; const plain = new Uint8Array(KINDS * 4).fill(128), t = shared = new T.DataArrayTexture(plain, 1, 1, KINDS); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  if (typeof Image !== 'undefined') surfaceMaps().then(m => { t.dispose(); t.image = { data: m.data, width: m.side, height: m.side, depth: m.kinds }; t.needsUpdate = true; }); return t; }

export const SURF_HEAD = `
uniform highp sampler2DArray srfMap; uniform float srfTile; uniform vec2 srfLow; varying vec4 vRestN; varying float vRim;
float srfRough=0., srfBare=0., srfDull=0., srfOpen=1.; vec2 srfH=vec2(0.);
float srfOver(float a, float soft){ float w=max(soft,fwidth(a)*.75); return smoothstep(-w*.5,w,a)*clamp(.16/w,0.,1.); }
vec3 srfSide; // how much of each of the three sides shows here
// slope comes back along the vehicle's own axes; the result is (rough, light)
vec2 srfLay(float kind, vec3 p, vec3 dx, vec3 dy, float deep, inout vec3 G){ vec2 o=vec2(0.); vec4 c;
 if(srfSide.y>.02){ c=textureGrad(srfMap,vec3(p.xz,kind),dx.xz,dy.xz); o+=c.zw*srfSide.y; G-=vec3(c.x-.502,0.,c.y-.502)*(deep*srfSide.y); }
 if(srfSide.x>.02){ c=textureGrad(srfMap,vec3(p.yz+.37,kind),dx.yz,dy.yz); o+=c.zw*srfSide.x; G-=vec3(0.,c.x-.502,c.y-.502)*(deep*srfSide.x); }
 if(srfSide.z>.02){ c=textureGrad(srfMap,vec3(p.xy+.71,kind),dx.xy,dy.xy); o+=c.zw*srfSide.z; G-=vec3(c.x-.502,c.y-.502,0.)*(deep*srfSide.z); } return o; }
// wear, with its long way up and down on the sides
vec4 srfWear(vec3 p, vec3 dx, vec3 dy){ vec4 o=vec4(0.); if(srfSide.y>.02)o+=textureGrad(srfMap,vec3(p.xz,5.),dx.xz,dy.xz)*srfSide.y; if(srfSide.x>.02)o+=textureGrad(srfMap,vec3(p.zy+.37,5.),dx.zy,dy.zy)*srfSide.x; if(srfSide.z>.02)o+=textureGrad(srfMap,vec3(p.xy+.71,5.),dx.xy,dy.xy)*srfSide.z; return o; }
// scratches, turned to run along g on the side that shows most
float srfScratch(vec3 p, vec3 dx, vec3 dy, vec3 g){ vec2 q,a,b,d; if(srfSide.y>=srfSide.x&&srfSide.y>=srfSide.z){ q=p.xz;a=dx.xz;b=dy.xz;d=g.xz; }else if(srfSide.x>=srfSide.z){ q=p.yz;a=dx.yz;b=dy.yz;d=g.yz; }else{ q=p.xy;a=dx.xy;b=dy.xy;d=g.xy; }
 float t=floor(atan(d.x,d.y)/.3927+.5)*.3927, s=sin(t), c=cos(t); mat2 m=mat2(c,s,-s,c); return min(textureGrad(srfMap,vec3(m*q,5.),m*a,m*b).y, .12+textureGrad(srfMap,vec3(m*q*.43+.2,5.),m*a*.43,m*b*.43).y); }
`;
// runs where the colour is known and before the light. stuff is one of the kinds above, or GLASS
export const SURF_BODY = stuff => `
#ifdef STANDARD
 if(vRest.w>1.5){
  vec3 P=vRest.xyz, dX=dFdx(P), dY=dFdy(P), nR=normalize(vRestN.xyz), p=P/srfTile, dx=dX/srfTile, dy=dY/srfTile, G=vec3(0.), g0=vec3(0.); srfSide=pow(abs(nR),vec3(6.)); srfSide/=srfSide.x+srfSide.y+srfSide.z;
  srfOpen=.46+.54*clamp(vRestN.w*.5+.5,0.,1.);
  float S=dmgSize, pix=max(length(dX),length(dY)), rub=min(1.,length(vWear.xyz)), bend=min(1.,vWear.w), torn=clamp(vWear.w-1.,0.,1.), soot=0.;
  for(int i=0;i<DMG_MOST;i++){ if(dmgK[i].x<=0.)continue; float l=length((P-dmgAt[i])/dmgR[i]); soot=max(soot,dmgK[i].x*(1.-smoothstep(.2,1.3,l))); }
  // how sharply the surface turns here: an edge that sticks out is above nothing, a corner that folds in is below
  
#ifdef FLAT_SHADED
  vec3 Nv=vec3(0.,0.,1.);
#else
  vec3 Nv=normalize(vNormal);
#endif
  vec3 eX=dFdx(-vViewPosition), eY=dFdy(-vViewPosition); float turn=S*(dot(dFdx(Nv),eX)/max(dot(eX,eX),1e-12)+dot(dFdy(Nv),eY)/max(dot(eY,eY),1e-12)); if(!gl_FrontFacing)turn=-turn;
  float edge=max(smoothstep(30.,150.,turn)*(1.-smoothstep(.0035,.012,pix/S)),vRim*vRim*vRim*.85*smoothstep(.35,.7,vRestN.w*.5+.5)), fold=smoothstep(6.,40.,turn)*smoothstep(.05,.25,bend);
  vec4 wr=srfWear(p*.83,dx*.83,dy*.83), w2=srfWear(p.zxy*.31+.13,dx.zxy*.31,dy.zxy*.31); float area=w2.x*.5+w2.z*.5;
  vec3 col=diffuseColor.rgb; float lum=dot(col,vec3(.3,.6,.1));
#if !defined(DMG_GLASS)
  vec2 f=srfLay(float(SRF_KIND),p,dx,dy,SRF_DEEP,G), f2=srfLay(float(SRF_KIND),p.zxy*.29+.4,dx.zxy*.29,dy.zxy*.29,0.,g0);
  col*=1.+SRF_LIGHT*((f.y-.5)+.7*(f2.y-.5)); col+=SRF_LIGHT*.012*max(0.,f.y-.5); srfRough+=SRF_ROUGH*((f.x-.45)+.8*(f2.x-.45));
  G*=mix(.16,1.,smoothstep(.14,.46,roughness)); // polished panels are flat: only dull ones show their grain
  float chips=min(wr.x,.25+w2.x*.9)+.03, sc=1., amount=0.; if(rub>.01)sc=srfScratch(p,dx,dy,vWear.xyz/rub);
#endif
#if defined(DMG_PAINT) || defined(DMG_CARBON)
  // shine scuffed, then paint gone to the grey primer, then to metal. Edges and folds go first
  float worst=smoothstep(.42,.70,w2.x*.6+w2.w*.4), scuff=srfOver(rub*(.08+.50*area+.25*worst)-sc,.05), cut=srfOver(rub*rub*(.01+.30*area*worst+.10*worst)-sc,.03);
  amount=edge*(.07+.20*area+.5*bend+.35*rub)+fold*(.16+.55*bend)*(.4+area)+bend*bend*.20*area+torn*1.3; float prim=max(srfOver(amount-chips,.025),cut), bare=max(srfOver(amount-chips-.055,.03),srfOver(rub*rub*(.005+.26*area*worst)-.02-sc,.03));
  col=mix(col,mix(col*1.02+.018,vec3(.42),.16),scuff); col=mix(col,mix(vec3(.23,.235,.235),col,.12)*(1.+.4*(f.y-.5)),prim);
#if defined(DMG_CARBON)
  bare*=.0; col=mix(col,vec3(.045)*(1.+1.6*(f.y-.5)),prim);
#endif
  float shine=.34+.22*wr.w; col=mix(col,vec3(shine,shine*.99,shine*.97)*(.75+.5*f.x),bare); srfDull=max(scuff*.5,prim*.9*(1.-bare)); srfBare=bare; srfH-=vec2(dFdx(prim),dFdy(prim))*.0011*S+vec2(dFdx(bare),dFdy(bare))*.0006*S+vec2(dFdx(scuff),dFdy(scuff))*.0002*S;
#elif defined(DMG_METAL)
  float cut=srfOver(rub*(.06+.62*area)-sc,.06); amount=edge*(.35+.3*area)+fold*.5; col=mix(col,col*1.35+.06,srfOver(amount-chips,.25)*.8); col=mix(col,vec3(.62,.61,.60),cut*.75); col*=1.-.35*smoothstep(.3,.9,bend)*(1.-wr.w); srfDull=.35*smoothstep(.1,.6,bend)*w2.z; srfRough-=.10*cut; srfH-=vec2(dFdx(cut),dFdy(cut))*.0007*S;
#elif defined(DMG_RUBBER)
  float cut=srfOver(rub*(.05+.55*area)-sc,.10); col=mix(col,col*1.5+.035,cut*.8+edge*.25*w2.z); col*=1.-.6*smoothstep(.0,.10,bend*.25-wr.w); srfDull=.6; srfH-=vec2(dFdx(cut),dFdy(cut))*.0010*S;
#elif defined(DMG_PLASTIC)
  float cut=srfOver(rub*(.06+.60*area)-sc,.06), white=max(fold*(.35+.6*bend),smoothstep(.0,.09,bend*bend*.16-wr.w)); amount=edge*(.10+.3*area+.4*bend); col=mix(col,col*.75+.10,max(cut*.55,srfOver(amount-chips,.18)*.45)); col=mix(col,col*.45+.26,white*.55); srfDull=max(cut*.7,white*.6); srfH-=vec2(dFdx(cut),dFdy(cut))*.0009*S;
#else
  // glass: finger marks, scratches, then it stars and breaks out
  float hurtG=max(bend*1.3,rub*.6); srfRough+=.10*smoothstep(.55,.95,wr.z)+.05*w2.z; if(rub>.01){ float s0=srfScratch(p,dx,dy,vWear.xyz/rub); float c0=srfOver(rub*.4-s0,.05); col=mix(col,vec3(.75),c0*.45); diffuseColor.a=min(1.,diffuseColor.a+c0*.25); srfRough+=.3*c0; }
  if(hurtG>.05){ vec3 c=shards(P/S*mix(6.,15.,hurtG)); float crack=1.-smoothstep(.0,.02+.035*hurtG,c.y-c.x); if(c.z<(hurtG-.55)*1.3)discard; vec3 k=shards(P/S*41.+3.); crack=max(crack,(1.-smoothstep(0.,.06,k.y-k.x))*smoothstep(.35,.85,hurtG)); float tilt=(c.z-.5)*hurtG; srfH+=vec2(dot(dX,vec3(.6,-.5,.4)),dot(dY,vec3(.6,-.5,.4)))*tilt*.25; col=mix(col,vec3(.80,.84,.86),crack*.8); diffuseColor.a=clamp(diffuseColor.a+crack*.6+hurtG*.10,0.,1.); srfRough+=crack*.5+hurtG*.05; }
#endif
#if !defined(DMG_GLASS)
  // torn open: the raw inside of the sheet, dark at the bottom, bright along the lip
  if(torn>.01){ float deepIn=smoothstep(.25,.75,torn+.25*(wr.w-.5)), lip=smoothstep(.02,.16,torn)*(1.-deepIn); col=mix(col,vec3(.46,.455,.445)*(.6+.8*f.x),lip*.85); col=mix(col,vec3(.022,.022,.024)*(.6+wr.w),deepIn*.92); srfBare=max(srfBare*(1.-deepIn),lip); srfDull=max(srfDull,deepIn); srfOpen*=1.-.8*deepIn; }
  // dust and grease settle where nothing wipes: in corners, low down, and lightly on top
  float low=1.-smoothstep(srfLow.x,srfLow.y,P.y), nook=1.-clamp(vRestN.w*.5+.5,0.,1.), hollow=smoothstep(8.,60.,-turn), dirt=clamp(smoothstep(.42,1.05,nook*.75+hollow*.35+low*.30+wr.z*.42)+.10*smoothstep(.55,1.,wr.z)*(.4+.6*max(nR.y,0.)),0.,1.)*SRF_DIRT; vec3 soil=mix(vec3(.060,.054,.046),vec3(.165,.148,.122),.25+.75*max(low,.6*max(nR.y,0.))); col=mix(col,mix(soil,col,.25),dirt*.54); srfDull=max(srfDull,dirt*.8); srfBare*=1.-.5*dirt;
#endif
  float burnt=clamp(soot*smoothstep(.15,.75,.65*w2.z+.35*wr.x+soot*.25),0.,.88); col=mix(col,vec3(.020,.018,.017),burnt); srfDull=max(srfDull,burnt); srfBare*=1.-burnt;
  diffuseColor.rgb=max(col,vec3(0.)); srfH+=vec2(dot(G,dX),dot(G,dY)); }
#else
 if(vRest.w>1.5)for(int i=0;i<DMG_MOST;i++){ if(dmgK[i].x<=0.)continue; float l=length((vRest.xyz-dmgAt[i])/dmgR[i]); diffuseColor.rgb*=1.-.75*dmgK[i].x*(1.-smoothstep(.2,1.3,l)); }
#endif`;
// the same slope, turned to the screen: works however the part is moved or bent
export const SURF_NORMAL = ` if(vRest.w>1.5&&(srfH.x!=0.||srfH.y!=0.)){ vec3 a=dFdx(-vViewPosition), b=dFdy(-vViewPosition), r1=cross(b,normal), r2=cross(normal,a); float det=dot(a,r1)*(gl_FrontFacing?1.:-1.); vec3 gr=sign(det)*(srfH.x*r1+srfH.y*r2); float m=length(gr), lim=abs(det)*1.2; if(m>lim)gr*=lim/m; normal=normalize(abs(det)*normal-gr); }`;
export const FEEL = { // how deep, how much lighter and darker, how much duller and shinier, how dirty it gets
  PAINT: [.16, .22, .42, 1], METAL: [.55, .75, .75, .8], PLASTIC: [.55, .55, .55, .9], RUBBER: [.9, .9, .35, 1.25], CARBON: [.50, 1.5, .5, .7], GLASS: [0, 0, 0, 0] };
export const defines = stuff => { const [d, l, r, q] = FEEL[stuff], f = v => v.toFixed(3); return `\n#define SRF_KIND ${LAYERS[stuff] ?? 0}\n#define SRF_DEEP ${f(d)}\n#define SRF_LIGHT ${f(l)}\n#define SRF_ROUGH ${f(r)}\n#define SRF_DIRT ${f(q)}\n`; };
