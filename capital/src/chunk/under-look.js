// The Under City's surfaces and light: bedded limestone and damp faults, a tall opening of cyan daylight at the far end, and neon that fills the air between.
import { fortressGeo, MATS as W } from './wall-look.js'; import { CX, CZ, LEVEL } from './flat.js'; import { TEAR } from './under-plan.js'; import { GRID as G, SLANT } from './under-field.js';
export const MATS = W; const n = v => (+v).toFixed(3), patch = (src, list) => { for (const [find, make] of list) { if (src.split(find).length !== 2) throw new Error('under look: not found once: ' + find.slice(0, 70)); src = src.replace(find, () => make(find)); } return src; };
const HERE = `vec3f(p.x-${n(CX)},p.y-${n(LEVEL)},${n(CZ)}-p.z)`;
// wide soft lights that shape the rock: u, y, v, reach, colour
const BIG = [[-30, 250, 250, 210, [1.0, .93, .74], 1.15], [40, 330, 620, 260, [.36, .72, .78], .9], [-150, 200, 900, 220, [.62, .58, 1], .35], [70, 210, 1230, 200, [.50, .95, 1], 1.1], [-20, 210, -540, 220, [.95, .92, .76], .8], [40, 230, -930, 240, [.42, .74, .80], 1]];
const FN = /* wgsl */`
fn sunk(p:vec3f)->f32{ return 0.; }
struct Fld{ c:vec3f, d:vec3f, see:f32, sun:f32 };
const SUNV=vec3f(${n(SLANT[0] / Math.hypot(1, ...SLANT))},${n(1 / Math.hypot(1, ...SLANT))},${n(-SLANT[1] / Math.hypot(1, ...SLANT))});
// 1 out in the open, past the sea cliff or over the mountain
fn outk(q:vec3f)->f32{ return max(max(smoothstep(1478.,1500.,q.z),smoothstep(560.,600.,q.y)),max(smoothstep(452.,470.,abs(q.x)),smoothstep(-1356.,-1380.,q.z))); }
// the lit part of the cave: everything but the dark outer chamber the first view looks out of
fn hallk(z:f32)->f32{ return max(smoothstep(-40.,260.,z),1.-smoothstep(-400.,-270.,z)); }
fn cellAt(q:vec3i)->vec4f{ let c=clamp(q,vec3i(0),vec3i(${G.nu - 1},${G.ny - 1},${G.nv - 1})); return pillars[u32((c.z*${G.ny}+c.y)*${G.nu}+c.x)]; }
fn unpk(w:f32)->vec4f{ let k=u32(w); return vec4f(vec3f(f32(k&63u),f32((k>>6u)&63u),f32((k>>12u)&63u))/31.5-1.,f32((k>>18u)&7u)/7.); }
fn unsun(w:f32)->f32{ return f32(u32(w)>>21u)/7.; }
// the baked light at a point, smoothly between cells
fn fieldAt(p:vec3f)->Fld{ let q=(${HERE}-vec3f(${n(G.u0)},${n(G.y0)},${n(G.v0)}))/${n(G.c)}-.5; let b=floor(q); let f=q-b; var o=Fld(vec3f(0.),vec3f(0.),0.,0.); if(outk(${HERE})>.99){ o.see=1.; o.sun=1.; return o; } for(var i=0;i<8;i++){ let s=vec3i(i&1,(i>>1u)&1,(i>>2u)&1); let w3=mix(1.-f,f,vec3f(s)); let w=w3.x*w3.y*w3.z; let v=cellAt(vec3i(b)+s); let e=unpk(v.w); o.c+=v.rgb*w; o.d+=e.xyz*w*dot(v.rgb,vec3f(.3,.5,.2)); o.see+=e.w*w; o.sun+=unsun(v.w)*w; } o.d/=max(dot(o.c,vec3f(.3,.5,.2)),1e-5); return o; }
const BP=array<vec4f,${BIG.length}>(${BIG.map(([u, y, v, r]) => `vec4f(${n(CX + u)},${n(LEVEL + y)},${n(CZ - v)},${n(r)})`).join(',')});
const BC=array<vec3f,${BIG.length}>(${BIG.map(([, , , , c, k]) => `vec3f(${c.map(e => n(e * k)).join(',')})`).join(',')});
const TEARP=vec3f(${n(CX + TEAR.u)},${n(LEVEL + 105)},${n(CZ - TEAR.v0)});
// daylight, dimmed as the eye nears the opening, so the quarter below it stays a night street
fn dayk()->f32{ return g.sunc.w/1.5*mix(1.,.30,smoothstep(930.,1130.,${n(CZ)}-g.eye.z)*(1.-outk(vec3f(g.eye.x-${n(CX)},g.eye.y-${n(LEVEL)},${n(CZ)}-g.eye.z)))); }
// sea haze breaks up into a cooler cloud deck overhead
fn usky(d:vec3f)->vec3f{ let y=max(d.y,0.); var c=mix(vec3f(.47,.78,.84),vec3f(.056,.224,.39),pow(smoothstep(0.,.95,y),.7)); let w=d.xz/(y+.16); let a=textureSampleLevel(nt,ns,vec3f(w.x*.11+g.eye.w*.0006,.3,w.y*.17),0.); let b=textureSampleLevel(nt,ns,vec3f(w.x*.43,.7,w.y*.6),0.); let m=a.x*.75+b.y*.25; let k=smoothstep(.02,.12,y); c=mix(c,vec3f(.56,.86,.86),k*.55*smoothstep(.42,.60,m)); c=mix(c,vec3f(.86,.95,.88),k*.75*smoothstep(.55,.74,m)); c+=vec3f(.9,.75,.5)*pow(max(dot(d,SUNV),0.),60.); return c*dayk(); }
// what falls on a surface: neon, the far daylight, the wide lights, a little teal air. rock takes all of it; the city keeps to its own lamps
fn fall(p:vec3f,nn:vec3f,rock:f32)->vec3f{ let q=${HERE}; let F=fieldAt(p+nn*4.5); var s=F.c/(1.+dot(F.c,vec3f(.3,.5,.2))*.55)*max(.42+.85*dot(nn,F.d),.06)*1.5;
  let deep=hallk(q.z); let dk=dayk(); let ou=outk(q); let dr=g.sunc.w/1.5;
  s+=vec3f(1.55,1.34,1.0)*F.sun*max(dot(nn,SUNV),0.)*mix(1.15,.80,ou)*dr*mix(.75,1.,rock)+ou*vec3f(.15,.26,.30)*(.62+.38*nn.y)*dr;
  let l=TEARP-p; let r=length(l); let w=max(dot(nn,l/r)*.75+.25,0.); s+=vec3f(.42,.98,1.06)*w*F.see*dk*2.6/(1.+r*r/(330.*330.))*mix(.22,1.,rock);
  for(var i=0;i<${BIG.length};i++){ let e=BP[i].xyz-p; let r2=dot(e,e); let k=max(dot(nn,e/sqrt(r2+1.))*.7+.3,0.); s+=BC[i]*k*k/(1.+r2/(BP[i].w*BP[i].w)*2.2)*mix(.13,1.,rock)*deep*mix(.35,1.,dk); }
  s+=mix(vec3f(.012,.024,.036),vec3f(.040,.080,.092)*mix(.35,1.,dk),deep)*(.7+.3*nn.y)*mix(.55,1.,rock); return s; }
fn envAt(p:vec3f,R:vec3f)->vec3f{ let F=fieldAt(p+R*26.); let q=${HERE}; let ou=outk(q); if(ou>.5){ return usky(vec3f(R.x,abs(R.y),R.z)); } let deep=hallk(q.z); let up=smoothstep(.0,.7,R.y); return min(F.c*.34,vec3f(.55))+vec3f(.022,.066,.080)*mix(.12,1.,deep)*dayk()*(.5+.9*up)+vec3f(.5,1.,1.05)*pow(max(dot(R,normalize(TEARP-p)),0.),24.)*F.see*dayk()*1.6; }
// the air: it takes on the colour of the light passing through it, and grows paler and more teal the deeper you look
fn murk(col:vec3f,o:vec3f,d:vec3f,T0:f32,j:f32)->vec3f{ let T=min(T0,2100.); var tr=1.; var s=vec3f(0.); let dk=dayk(); for(var i=0;i<18;i++){ let a=(f32(i)+j)/18.; let t=T*a*a; let dt=T*2.*a/18.; let p=o+d*t; let q=${HERE}; let v=cellAt(vec3i(floor((q-vec3f(${n(G.u0)},${n(G.y0)},${n(G.v0)}))/${n(G.c)}+fract(vec3f(j*7.3,j*13.7,j*23.1)+f32(i)*.618)-.5))); let e=unpk(v.w);
    let puff=.45+1.1*textureSampleLevel(nt,ns,p/vec3f(380.,120.,380.)+vec3f(g.eye.w*.0016,0.,0.),0.).x; let deep=hallk(q.z); let ou=outk(q); let den=mix(1.,.16,ou)*puff*(mix(.00006,.00046,deep)+.0004*smoothstep(1000.,1400.,q.z)*(1.-ou)+.0004*exp(-max(q.y,0.)/28.)*deep); let k=1.-exp(-den*dt);
    let far=1./(1.+dot(p-TEARP,p-TEARP)/(420.*420.)); let day=vec3f(.13,.33,.38)*mix(.18,1.,dk)*(.20+.22*deep*smoothstep(0.,300.,q.y)+(1.2*e.w+.15)*far); s+=tr*k*mix(day*mix(.12,1.,deep)+min(v.rgb,vec3f(5.))*.95,vec3f(.42,.84,.88)*dk,ou)+tr*(1.-ou)*min(dt,160.)*(.00016*unsun(v.w)*vec3f(1.0,1.12,.98)*dk*(.35+puff*.7)); tr*=1.-k; }
    let far=o+d*min(T0,9000.); let fo=outk(vec3f(far.x-${n(CX)},far.y-${n(LEVEL)},${n(CZ)}-far.z)); if(T0<8900.){ let k=fo*(1.-exp(-max(T0-250.,0.)/3400.)); return mix(col,vec3f(.42,.84,.88)*dk,k)*tr+s; } return col*tr+s; }
`;
export const underLight = src => patch(src, [['fn day()->f32{', x => FN + x],
  ['col=sky(dir); } else {', () => 'col=usky(dir); } else {'],
  ['*occ*1.7; let nt', () => '*occ*0.; let nt'], ['*occ*1.7; }', () => '*occ*0.; }'],
  ['if(g.tex.w>0.&&s>.01&&nl>.02', x => 's*=sunk(p); ' + x], ['bounce(p,n)*sun*g.tex.w*2.3', () => 'bounce(p,n)*sun*g.tex.w*2.3*sunk(p)'],
  ['i<arrayLength(&pillars);i++', () => 'i<0u;i++'],
  ['// Warm threshold bounce gives way', x => 'col+=(alb+fr*select(.25,.03,m==11u))*fall(p,n,select(0.,1.,m==12u))*(.22+.78*occ);\n    ' + x],
  ['var e=sky(R); if(rough<.25)', () => 'var e=envAt(p,R); if(rough<.25)'],
  ['col=haze(col,E.rgb,p,o,dir,T);', () => 'col+=E.rgb;'],
  ['let hs=vec2f(textureDimensions(air));', x => 'col=murk(col,o,dir,T,j); ' + x]]);
// Beds stay horizontal across the walls and roof. Runoff and fractures
// follow gravity. Reuse the rock texture and normal map for close approaches.
const GEOLOGY = /* wgsl */`
  if(m==12u){
    let q=vec3f(o.w.x-${n(CX)},o.w.y-${n(LEVEL)},${n(CZ)}-o.w.z);
    let arc=textureSampleLevel(nt,ns,q/vec3f(520.,900.,520.),0.);
    let bedY=q.y+.087*q.x-.043*q.z+(arc.w-.5)*11.+(n0.y-.5)*1.6+(mid-.5)*.32;
    let layer=textureSampleLevel(nt,ns,vec3f(q.x/660.,bedY/97.,q.z/780.),max(0.,log2(max(far*.45,1.))));
    let cut=textureSampleLevel(nt,ns,q/vec3f(53.,193.,47.)+n0.xyz*.016,max(0.,log2(max(far*.87,1.))));
    let nearRock=1.-smoothstep(.06,.95,far);
    let joinRock=1.-smoothstep(.014,.06+.025*nearRock,abs(cut.z*.76+n1.x*.18+fine*.06-.51));
    let fissure=joinRock*smoothstep(.35,.68,cut.y*.63+arc.z*.37)*nearRock;
    let seamRock=(1.-smoothstep(.016,.064,abs(layer.w-.52)))*smoothstep(.30,.74,n0.x)*nearRock;
    let mineral=smoothstep(.49,.72,layer.z*.56+arc.x*.24+n1.y*.20);
    let calcite=smoothstep(.60,.79,layer.w*.55+cut.y*.24+n1.z*.21);
    let insideRock=1.-smoothstep(1470.,1510.,q.z);
    let front=(1.-smoothstep(-20.,120.,q.z+(arc.w-.5)*120.))*smoothstep(-400.,-290.,q.z+(arc.w-.5)*90.);
    let exposed=max(1.-insideRock,smoothstep(230.,250.,q.y)*smoothstep(.05,.25,gn.y));
    let dark=mix(vec3f(.023,.039,.052),vec3f(.092,.067,.043),mineral);
    var c=mix(vec3f(.165,.234,.245),vec3f(.385,.305,.211),mineral);
    c=mix(c,dark,front);
    c=mix(c,vec3f(.51,.48,.41),calcite*.41*(1.-front));
    c*=.63+.43*layer.y+.21*arc.y+.15*(fine-.5);
    c*=1.-.45*fissure-.22*seamRock;
    // Rising damp and narrow seeps along porous beds catch the neon field.
    let coast9=1.-smoothstep(330.,420.,q.z)*(1.-smoothstep(1500.,1520.,q.z));
    let surf9=1.-smoothstep(1.25,3.60,q.y+(mid-.5)*1.4);
    let streak9=smoothstep(.51,.72,cut.x*.53+st.y*.24+n1.y*.23);
    let damp=max(surf9*coast9,streak9*(.28+.72*insideRock)*(.82-.37*gn.y));
    let sand9=smoothstep(.55,.80,gn.y)*(1.-smoothstep(8.,20.,q.y+(mid-.5)*7.))*coast9;
    let sand=mix(vec3f(.44,.30,.17),vec3f(.72,.58,.37),.35*big+.65*fine);
    c=mix(c,sand*mix(1.,.50,front),sand9);
    let moss=exposed*smoothstep(.46,.79,gn.y+.17*(mid-.5))*smoothstep(11.,24.,q.y);
    c=mix(c,mix(vec3f(.054,.097,.061),vec3f(.156,.151,.062),mid),moss);
    col=c*(1.-.36*damp)*mix(vec3f(1.),tc,.73-.51*sand9);
    rough=mix(.89,.31,damp*(1.-.63*sand9));
    tn*=.83-.48*sand9;
    h=(.021*fine+.15*mid+.24*layer.z-.067*fissure-.038*seamRock)*(1.-.88*sand9);
  }
  if(m==11u){ let q=vec3f(o.w.x-${n(CX)},o.w.y-${n(LEVEL)},${n(CZ)}-o.w.z); col=vec3f(.008,.045,.060); em+=vec3f(.002,.030,.040)*max(smoothstep(-150.,120.,q.z)*(1.-smoothstep(280.,460.,q.z)),1.-smoothstep(-420.,-280.,q.z))*(.4+n0.x)*g.sunc.w; rough=.055+.06*r1.z; }
`;
export const underGeo = src => patch(fortressGeo(src), [
  ['if(!early){ col*=tc; }', x => 'if(!early&&m!=12u){ col*=tc; }' + GEOLOGY],
  ['.25>.82&&o.w.y<700.', () => '.25>.82&&o.w.y< -900.'], ['if(m==12u&&unit){ let bl', () => 'if(m==12u&&unit&&o.w.y< -900.){ let bl'], ['em=col*select(0.,mix(1.55,.21,g.fwd.w),face)', () => 'em=col*select(0.,.95,face)'], ['&&o.w.z>6420.&&gn.y>.8', () => '&&gn.y>.8'],
  ['step(.90,hash(id*83.+3.))*step(.2,', () => 'step(.80,hash(id*83.+3.))*step(.2,']]);
