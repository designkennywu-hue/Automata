// What the cove is made of, and its light: worn poured concrete with rock breaking through, blown sand, a turquoise sea, painted steel, printed boards. Only this biome's page switches it on.
import { MAT } from '../square.js'; import { MATS as F } from './future-look.js'; import { CX, CZ, LEVEL } from './flat.js'; import { QUAY, SHORE, UPPER } from './cove-plan.js'; import { MAIN, FAR, BOARD } from './cove-form.js';
export const MATS = { ...MAT, ...F, field: 12 + 128 };
export const KIND = { wall: 1, land: 2, sea: 3, deck: 4, board: 5, shutter: 6, steel: 7, tile: 8, sign: 9, plaster: 10, pane: 11, road: 12, cloth: 13, wood: 14 };
const at = `vec3f(${CX.toFixed(1)},${LEVEL.toFixed(1)},${CZ.toFixed(1)})`;
// after dark. The lamps along the promenade stand every STEP metres from V1, so any point can find its own without a list; cove-biome.js stands the posts at the same places
export const LAMPS = { V1: -40, STEP: 8.5, N: 22 };
const f1 = q => q.toFixed(3), v3 = a => `vec3f(${a.map(f1).join(',')})`;
const DARK = /* wgsl */`
var<private> quays:array<f32,${LAMPS.N + 1}>=array<f32,${LAMPS.N + 1}>(${Array.from({ length: LAMPS.N + 1 }, (_, i) => f1(QUAY(LAMPS.V1 + i * LAMPS.STEP))).join(',')});
var<private> posts:array<f32,6>=array<f32,6>(${Array.from({ length: 6 }, (_, i) => f1(SHORE(56 + 7.5 * i) + 6.2 + (i ? 0 : 1.78))).join(',')}); // the terrace's own lamps
fn late()->f32{ return 1.-clamp(g.fwd.w,0.,1.); } // 1 in the evening and at night
fn night()->f32{ return late()*(1.-smoothstep(.6,1.1,g.sunc.w)); } // 1 only at night
fn quayAt(v:f32)->f32{ let k=clamp((v-${f1(LAMPS.V1)})/${f1(LAMPS.STEP)},0.,${f1(LAMPS.N - .01)}); let i=i32(k); return mix(quays[i],quays[i+1],k-f32(i)); }
`;
const FN = DARK + /* wgsl */`
fn sdBox(p:vec2f,b:vec2f)->f32{ let q=abs(p)-b; return length(max(q,vec2f(0.)))+min(max(q.x,q.y),0.); }
fn palm(p:vec2f,h:f32)->f32{ let trunk=max(abs(p.x-.03*sin(p.y*7.))-.010,abs(p.y-h*.5)-h*.5); let c=p-vec2f(.03*sin(h*7.),h); let r=length(c); let a=atan2(c.y+r*r*2.2,c.x); let fr=r-.17*(.30+.70*pow(abs(cos(a*4.5+.4)),.8))*(1.+.12*sin(a*40.)); return min(trunk,fr); }
// the printed board: a bottle at dusk, a hot beach with palms, two pieces of sea. q runs 0..1 from the bottom left
fn board(q:vec2f,px:f32,s:f32)->vec3f{ let aa=max(px,.0015); let sx=.43; let left=q.x<sx; let sy=select(.300,.345,left); let low=q.y<sy; var c=vec3f(0.);
  let gx=min(abs(q.x-sx),min(q.x,1.-q.x)); let gy=min(abs(q.y-sy),min(q.y,1.-q.y)); 
  if(left&&!low){ let p=vec2f((q.x/sx-.5)*.52,(q.y-sy)/(1.-sy)); let w=paint(p*1.3,s+2.); c=mix(vec3f(.62,.13,.07),vec3f(.07,.028,.055),smoothstep(.05,.75,p.y+(w.x-.5)*.35)); c+=vec3f(.42,.18,.15)*smoothstep(.62,.95,p.y)*smoothstep(.2,-.2,p.x);
    let bl=hash(floor((p.x+.4)*11.)*3.1+s); let sk=step(p.y,.24+.34*bl*step(-.02,p.x)+.05); c=mix(c,vec3f(.030,.022,.035)+vec3f(.8,.3,.12)*step(.86,hash2(floor(p*vec2f(70.,60.))))*.4,sk*.88);
    let t=vec2f(p.x+.035-(p.y-.4)*.06,p.y-.42); let body=sdBox(t,vec2f(.085,.21))-.022; let neck=sdBox(t-vec2f(.0,.31),vec2f(.022,.10))-.006; let sh=sdBox(t-vec2f(0.,.225),vec2f(.055,.03))-.03; let bot=min(min(body,neck),sh); let shine=smoothstep(.02,.0,abs(t.x+.07))*.45+smoothstep(.012,.0,abs(t.x-.075))*.7; c=mix(c,vec3f(.022,.026,.036)+vec3f(.55,.75,.80)*shine+vec3f(1.,.10,.04)*smoothstep(.02,-.22,t.y)*.75,smoothstep(aa,-aa,bot)); c=mix(c,vec3f(.75,.80,.82),smoothstep(aa,-aa,abs(bot)-.0022)*.5);
    c=mix(c,vec3f(.92,.86,.82),lines(vec2f(p.x+.17,.115-p.y)/.034,vec2f(10.,2.),s*.7+.2,px/.02)*.85); if(p.y<.055){ c=mix(vec3f(.88,.84,.80),vec3f(.80,.20,.20),step(0.,p.x)); } }
  else if(!low){ let p=vec2f((q.x-sx)/(1.-sx)-.5,(q.y-sy)/(1.-sy)); let w=paint(p*vec2f(.8,2.),s+5.); c=mix(vec3f(.90,.30,.10),vec3f(.80,.115,.030),smoothstep(.35,1.,p.y+(w.x-.5)*.3)); let bl=hash(floor((p.x+1.)*24.)*1.7+s); let sk=step(p.y,.16+.13*bl); c=mix(c,mix(vec3f(.50,.20,.26),vec3f(.38,.22,.40),bl),sk*.75*smoothstep(.05,.2,p.y)); let sand=smoothstep(.145,.13,p.y+.02*sin(p.x*9.)); c=mix(c,vec3f(.62,.36,.25)*(.8+.5*w.y),sand); let fk=vec2f(fract(p.x*13.)-.5,(p.y-.05-.05*hash(floor(p.x*13.)))*16.); c=mix(c,vec3f(.09,.03,.03),smoothstep(.0,.0-aa*9.,sdBox(fk,vec2f(.05,.35)))*step(.45,hash(floor(p.x*13.)+7.)));
    let pa=min(palm(vec2f(p.x+.36,p.y-.13),.52),palm(vec2f(p.x-.40,(p.y-.12)*1.35),.32)); c=mix(c,vec3f(.050,.018,.022),smoothstep(aa,-aa,pa));
    let lb=sdBox(p-vec2f(.10,.575),vec2f(.19,.095)); c=mix(c,vec3f(.92,.10,.045),smoothstep(aa,-aa,lb)); c=mix(c,vec3f(.95,.70,.06),smoothstep(aa,-aa,abs(lb)-.010)); c=mix(c,vec3f(.95,.72,.08),smoothstep(aa,-aa,sdBox(p-vec2f(.10,.50),vec2f(.19,.022)))); c=mix(c,vec3f(1.,.90,.70),lines(vec2f(p.x+.04,.655-p.y)/.064,vec2f(4.4,2.),s+.31,px/.03));
    let hd=vec2f(p.x+.42,.965-p.y)/.13; var g=0.; let id=floor(hd.x/.86); if(hd.y>0.&&hd.y<1.&&hd.x>0.&&id<6.){ g=glyph(vec2f(fract(hd.x/.86)*1.12-.06,1.-hd.y),hash(id*3.7+s),px/.05); } c=mix(c,vec3f(.055,.015,.018),g); }
  else if(left){ let p=vec2f(q.x/sx,q.y/sy); let w=paint(p*vec2f(.7,1.6),s+9.+g.eye.w*.01); let w2=paint(p*vec2f(2.2,5.),s+4.); c=mix(vec3f(.25,.62,.55),vec3f(.012,.21,.28),smoothstep(.25,.95,p.y+(w.x-.5)*.5)); c=mix(c,vec3f(.86,.95,.92),smoothstep(.56,.68,w2.x*.6+w.y*.4)*smoothstep(.75,.2,p.y)); for(var i=0;i<3;i++){ c=mix(c,vec3f(.012,.045,.06),smoothstep(aa*3.,-aa*3.,sdBox(p-vec2f(.38+.14*f32(i),.40),vec2f(.018,.20)))); } c=mix(c,vec3f(.85,.95,.95),lines(vec2f(p.x-.04,.94-p.y)/.085,vec2f(10.5,1.),s+.77,px/.03)*.9); }
  else { let p=vec2f((q.x-sx)/(1.-sx),q.y/sy); let w=paint(p*vec2f(.9,1.4),s+13.); let w2=paint(p*vec2f(3.,4.),s+3.); let sh=p.y-.80+.42*(p.x-.45)*(p.x-.45)*2.+(w.x-.5)*.10; c=mix(vec3f(.012,.33,.29),vec3f(.10,.55,.47),smoothstep(-.7,-.05,sh)); c*=.75+.55*w2.y; c=mix(c,vec3f(.90,.97,.94),smoothstep(.035,.0,abs(sh+.02))*.9+smoothstep(.62,.72,w2.x)*smoothstep(.6,1.,p.x)*.5); c=mix(c,vec3f(.70,.52,.38),smoothstep(-.005,.02,sh)); let gd=p*vec2f(9.,6.); let gi=floor(gd); let gf=fract(gd)-.5-(vec2f(hash2(gi),hash2(gi+5.))-.5)*.5; c=mix(c,vec3f(.05,.05,.05),step(.80,hash2(gi*1.7+s))*smoothstep(.12,.07,length(gf*vec2f(1.6,.7)))); }
  let edge=min(gx,gy*1.2); return mix(vec3f(.90,.88,.84),c,smoothstep(.0035,.0035+aa,edge)); }
`;
const SKIN = /* wgsl */`if(m==12u&&ribc&&!rawc){ let kd=i32(floor(I.c.w+.01)); let sv=fract(I.c.w); let rl=vec3f(o.w.x-${at}.x,o.w.y-${at}.y,${at}.z-o.w.z); let t=g.eye.w; let L=length(o.ln); let near=1.-smoothstep(.02,.14,far); let base=I.c.rgb; tc=mix(vec3f(1.),tc,.85);
    if(kd==1){ // poured concrete, panelled, patched and stained, with living rock where it has broken through
      let wl=smoothstep(.22,.70,(L-1.)/.9+(mid-.5)*.5); let ax=abs(o.n); let flat3=ax.y>.72; var q=select(vec2f(rl.z*1.12,rl.y),vec2f(rl.x*1.06,rl.y),ax.z>ax.x); if(flat3){q=rl.xz;} let qfw=max(far,.001);
      let ps=select(select(1.,.62,sv<.4),.40,sv<.2); let big3=vec2f(5.2,3.8)*ps; let b0=floor(q/big3); let hb=hash2(b0+3.1); let cut=select(vec2f(1.),select(vec2f(2.,1.),select(vec2f(1.,2.),vec2f(2.,3.),hb>.72),hb>.5),hb>.26); let sz=big3/cut; let id=floor(q/sz); let hs1=hash2(id*1.3+17.); let hs2=hash2(id*2.1+5.); let lp=q-id*sz; let d=min(lp,sz-lp); let e=min(d.x,d.y); let j=seam(e,.028,qfw); let k=1.-smoothstep(.12,.6,qfw);
      var con=mix(vec3f(.250,.238,.196),vec3f(.480,.445,.365),smoothstep(.25,.72,big*.55+mid*.45))*(.80+.30*hs1*k+.12*(1.-k))*(.84+.30*fine*near+.10*(1.-near)); con*=mix(vec3f(1.),vec3f(.80,1.,.985),step(.62,hs2)*k*.8);
      // streaks run down it, moss sits in the damp, rust below the seams
      let s1=textureSampleLevel(nt,ns,vec3f(q.x/3.7,rl.y/36.,.3),max(0.,log2(max(far*22.,1.)))); let s2=textureSampleLevel(nt,ns,vec3f(q.x/1.4,rl.y/11.,.7),max(0.,log2(max(far*60.,1.)))); let run=smoothstep(.46,.70,s1.x*.55+s2.y*.25+n0.y*.25)*select(1.,.25,flat3); con*=1.-.40*run*(1.-.75*smoothstep(.05,.16,far)); con*=select(1.,.50,sv<.2); con=mix(con,vec3f(.105,.130,.092),smoothstep(.56,.72,n1.w*.5+n0.x*.5)*.55); con=mix(con,vec3f(.30,.155,.065),smoothstep(.64,.78,s2.z*.55+n1.z*.45)*.42);
      con*=1.-.62*j*k; h=fine*.012+mid*.05-j*.03*k+smoothstep(0.,.07,e)*.02*k+hs1*.02*k;
      // odd panels carry paint, louvres, dark slots or stencilled marks
      let wall3=!flat3&&k>.02; if(wall3){ let pc=hash2(id*3.3+29.); let ins=smoothstep(.10,.13+qfw,e);
        if(pc>.965&&sz.x<4.){ con=mix(con,mix(vec3f(.045,.245,.250),vec3f(.60,.235,.040),step(.5,hs1))*(.75+.5*mid),.72*ins*k*smoothstep(.42,.52,n1.y*.5+n2.x*.5)); }
        else if(pc>.905){ let lv=smoothstep(.2,.8,abs(fract(lp.y/.16)-.5)*2.); con=mix(con,vec3f(.030,.036,.036)*(1.+2.*lv),ins*k*.92); h-=ins*.05*k; }
        else if(pc>.86){ let sl=sdBox(lp-sz*.5,sz*vec2f(.30,.10)); con=mix(con,vec3f(.018,.022,.022),smoothstep(qfw,-qfw,sl)*k); }
        if(late()>.05&&!(o.w.z<${(CZ - 800).toFixed(1)})){ var lit=0.; if(pc>.86&&pc<=.905){ lit=smoothstep(qfw,-qfw,sdBox(lp-sz*.5,sz*vec2f(.30,.10)))*step(.50,hs1); } else if(pc<.075&&rl.y>9.){ let wn=vec2f(3.,2.); let wq=(lp-sz*.18)/(sz*.64)*wn; let wi=floor(wq); if(all(wq>vec2f(0.))&&all(wq<wn)){ lit=smoothstep(qfw,-qfw,sdBox((fract(wq)-.5)*sz*.64/wn,sz*.64/wn*vec2f(.36,.30)))*step(.52,hash2(wi+id*7.3))*(.45+.75*hash2(wi+id*3.1+5.)); } } em+=mix(vec3f(1.,.56,.22),vec3f(.35,.80,.78),step(.86,hs2))*lit*k*(1.-wl)*late()*g.misc.z*mix(.55,1.,night())*(.05+.36*hs1*hs1)*(.75+.5*fine); }
        if(pc>.82&&pc<=.86){ con=mix(con,mix(vec3f(.05,.09,.09),vec3f(.70,.68,.60),step(.4,hs2)),lines(vec2f(lp.x-sz.x*.12,sz.y*.80-lp.y)/(sz.y*.17),vec2f(sz.x*.7/(sz.y*.17),2.),pc*7.,qfw/(sz.y*.12))*.75*k); }
        let bolt=1.-smoothstep(.022,.04,length(d-vec2f(.16))); con*=1.-.55*bolt*near;
        let pit=smoothstep(.66,.74,n2.w*.55+n1.x*.45); con*=1.-.50*pit*near; h-=pit*.03; }
      // rock: beds and cracks, warm where the sun has baked it
      let bd=rl.y+(n0.x-.5)*7.+(n1.z-.5)*1.5+rl.x*.05; let b2=textureSampleLevel(nt,ns,vec3f(.63,bd/7.,.2),0.); let b3=textureSampleLevel(nt,ns,vec3f(.13,bd/1.9,.6),0.); let f1=textureSampleLevel(nt,ns,vec3f(rl.x/3.4,rl.y/6.5,rl.z/3.4),max(0.,log2(max(far*20.,1.)))); let crack=1.-smoothstep(.0,.030,abs(f1.x-.5)); let hd2=b2.y*.6+b3.x*.4;
      var rock=mix(vec3f(.300,.232,.160),vec3f(.560,.490,.375),smoothstep(.30,.68,hd2*.6+mid*.4))*(.72+.42*big+.34*(fine-.5)*near); rock*=1.-.42*crack*near; rock*=1.-.36*run; rock=mix(rock,vec3f(.085,.115,.055),smoothstep(.56,.70,n1.y*.5+n0.z*.5)*.5); let hr=hd2*.22+f1.x*.18+mid*.14+fine*.02-crack*.05;
      if(late()>.05&&o.w.z<${(CZ - 800).toFixed(1)}&&!flat3){ let c0=vec2f(4.6,4.2); let wi=floor(q/c0); let wq=(fract(q/c0)-.5)*c0; let quarter=hash2(floor(q/vec2f(23.,33.6))+11.); let on=step(mix(.93,.50,quarter*quarter),hash2(wi*1.7+3.)); let aw=max(qfw*.6,.05); let ins=smoothstep(aw,-aw,sdBox(wq,vec2f(1.45,1.05))); em+=mix(vec3f(1.,.60,.27),vec3f(.62,.82,.95),step(.80,hash2(wi+41.)))*on*mix(ins,.29,smoothstep(1.5,4.,qfw))*(.35+.65*hash2(wi+7.))*g.misc.z*mix(.16,.60,night())*smoothstep(4.,14.,rl.y); }
      col=mix(con,rock,wl); h=mix(h,hr,wl); rough=.88-.10*run; if(wl<.5){ tl=-1; tc=vec3f(1.); }
      // blown sand on every ledge and piled at the foot of the walls; weed and wet at the waterline
      let dust=max(smoothstep(.55,.85,gn.y+(mid-.5)*.3),smoothstep(5.5,2.6,rl.y+(mid-.5)*2.6)*.55); col=mix(col,vec3f(.60,.50,.355)*(.80+.35*fine),dust*.80); let turf=smoothstep(.62,.85,gn.y+(mid-.5)*.2)*smoothstep(32.,40.,rl.y); col=mix(col,mix(vec3f(.080,.105,.040),vec3f(.40,.32,.20),smoothstep(.40,.62,far0.x*.4+n0.y*.35+n1.x*.25))*(.7+.6*mid),turf*.9); let tide=smoothstep(1.1,.1,rl.y+(mid-.5)*.8); col=mix(col,vec3f(.050,.070,.042),tide*.85); rough=mix(rough,.35,tide);
    } else if(kd==2){ // open ground: beach, then scrub, then bare rock where it is steep
      let steep=1.-smoothstep(.70,.86,o.n.y+(mid-.5)*.14); let q=rl.xz; let foot=textureSampleLevel(nt,ns,vec3f(q.x/1.1,.4,q.y/1.1),max(0.,log2(max(far*28.,1.)))); let dent=smoothstep(.36,.60,foot.x*.6+foot.y*.4); var sand=mix(vec3f(.70,.575,.405),vec3f(.86,.775,.610),smoothstep(.25,.7,big*.4+mid*.4+fine*.2))*(.90+.14*dent*near+.05*(1.-near)); sand*=1.-.25*smoothstep(.62,.74,n1.w*.5+n2.z*.5); let wet=smoothstep(.34,.06,rl.y+(mid-.5)*.22+.04*sin(t*.5+n0.x*20.)); sand*=mix(1.,.56,wet); let up2=smoothstep(3.6,8.,rl.y+(mid-.5)*4.); let dry=smoothstep(.40,.62,far0.x*.4+n0.y*.35+n1.x*.25); var grass=mix(vec3f(.080,.105,.040),vec3f(.300,.235,.115),dry)*(.75+.5*mid); let tuft=smoothstep(.42,.60,n2.x*.5+n1.z*.5); grass=mix(grass,grass*vec3f(.52,.60,.50),tuft*.75); grass=mix(grass,vec3f(.40,.32,.205)*(.8+.4*mid),smoothstep(.55,.68,n1.w*.45+n2.z*.3+n0.z*.25)*.8); let dry9=max(smoothstep(150.,240.,abs(rl.x-16.)),smoothstep(-90.,-170.,rl.z)); sand=mix(sand,vec3f(.52,.405,.265)*(.78+.45*mid),up2*dry9*.8); grass=mix(grass,vec3f(.36,.30,.17)*(.7+.6*mid),dry9*.45); sand=mix(sand,grass,mix(1.,.42,dry9)*up2*max(smoothstep(.26,.46,n0.x*.35+n1.y*.35+n2.y*.3),smoothstep(10.,30.,rl.y)*.93)*.96);
      let bed2=mix(.5+.5*sin((rl.y+(n0.x-.5)*9.)*1.3),.5,smoothstep(.12,.7,far)); let rk=mix(vec3f(.30,.225,.15),vec3f(.50,.42,.31),bed2*.4+mid*.6)*(.7+.6*big); col=mix(sand,rk,steep); rough=mix(.93,.30,wet*(1.-steep)); h=mix(dent*.035*near+fine*.008,mid*.5+fine*.05,steep); tc=vec3f(1.); tl=-1;
    } else if(kd==3){ // the sea: sand glows through the shallows, light nets drift over it, foam runs up the beach, the sun breaks on it
      tc=vec3f(1.); tl=-1; let dp=L-10.; let lod=max(0.,log2(max(far*9.,1.))); let a1=textureSampleLevel(nt,ns,vec3f(o.w.x/6.1+t*.018,t*.040,o.w.z/4.4-t*.021),lod); let a2=textureSampleLevel(nt,ns,vec3f(o.w.x/2.1-t*.045,t*.08+3.,o.w.z/1.5+t*.035),lod+1.4); let a3=textureSampleLevel(nt,ns,vec3f(o.w.x/38.+a1.x*.03,t*.010,o.w.z/27.+t*.004),max(0.,lod-2.)); let a4=textureSampleLevel(nt,ns,vec3f(o.w.x/14.-t*.008,t*.02+7.,o.w.z/8.),max(0.,lod-1.));
      let c1=1.-smoothstep(0.,.085,abs(a1.x*.6+a2.y*.4-.5)); let c2=1.-smoothstep(0.,.085,abs(a1.z*.6+a2.w*.4-.5)); let nets=max(c1*c1,c2*c2)*(1.-smoothstep(.05,.35,far)); let d0=max(dp,0.)*(.75+.6*a3.x);
      col=vec3f(.78,.70,.50)*exp(-d0*vec3f(2.5,.50,.62))+vec3f(.0015,.150,.132)*(1.-exp(-d0*.95)); let deep3=smoothstep(4.,30.,dp); col=mix(col,vec3f(.004,.135,.165),deep3); let swell=smoothstep(.34,.66,a4.x*.45+a3.y*.35+a1.y*.2); let open9=max(smoothstep(90.,190.,abs(rl.x-16.)),smoothstep(230.,330.,rl.z)); col*=mix(mix(.48,1.28,swell),mix(.80,1.08,swell),open9); col=mix(col,mix(vec3f(.085,.180,.150),vec3f(.020,.110,.125),smoothstep(1.5,7.,dp)),open9*.62); col=mix(col,col*vec3f(.75,.80,1.08),smoothstep(.52,.70,a3.z)*.6); col+=nets*vec3f(.10,.24,.18)*exp(-d0*.28)*(.35+.9*swell);
      let wash=dp*1.+.055*sin(t*.55+a3.z*14.)+(a1.x-.5)*.10+(a2.y-.5)*.06; let foam=clamp(max(smoothstep(.13,.05,wash),(smoothstep(.34,.29,wash)-smoothstep(.27,.17,wash))*.7*smoothstep(.38,.58,a2.x)),0.,1.); col=mix(col,vec3f(.80,.83,.78),foam*(1.-smoothstep(.4,1.5,far)*.4)); rough=mix(.09,.7,foam); h=(a1.x*.085+a2.x*.030+a4.y*.10)*(1.-smoothstep(.35,2.4,far));
      col=mix(col,mix(vec3f(.012,.205,.185),vec3f(.006,.125,.150),smoothstep(3.,14.,dp)),smoothstep(.25,1.6,far)*step(1.,dp)*.85); let gc=vec2f(o.w.x,o.w.z)/.42; let gi=floor(gc); let gp=fract(t*.5*(.5+hash2(gi+9.))+hash2(gi)); let glit=step(.946,hash2(gi+floor(t*.35+hash2(gi)*3.)))*smoothstep(.35,.05,length(fract(gc)-.5)*(1.+abs(gp-.5)))*smoothstep(.45,.7,swell*.6+a1.w*.5)*(1.-smoothstep(.12,.42,far)); em+=vec3f(1.,.98,.90)*glit*1.9*g.fwd.w;
      let q0=rl.x-quayAt(rl.z);
      // Backwash from the stone edge breaks up the reflection under the
      // promenade. Swell moves the foam band in and out along the pilings.
      if(rl.z > -44. && rl.z < 150. && q0 > -.5 && q0 < 3.){
        let crest = q0 - .45 + (a1.z - .5)*.9 + .16*sin(t*1.1 + rl.z*2.2);
        let lace = (1.-smoothstep(.03,.46,abs(crest)))*smoothstep(.27,.66,a2.y);
        col=mix(col*mix(vec3f(.34,.54,.55),vec3f(1.),smoothstep(.25,2.6,q0)),vec3f(.58,.84,.75),lace*.76);
        rough=max(rough,lace*.61);
      }
      if(late()>.05&&rl.z>-44.&&rl.z<150.&&q0>-3.&&q0<40.){ let qd=max(q0,0.); let dv=(fract((rl.z-${f1(LAMPS.V1)})/${f1(LAMPS.STEP)}+.5)-.5)*${f1(LAMPS.STEP)}; let near9=exp(-(qd*qd*.16+dv*dv*.20)); em+=vec3f(.010,.46,.38)*(near9*1.1+exp(-qd*.30)*.20)*(.45+.55*swell+nets*1.3)*(1.-foam*.6)*late()*mix(.30,.75,night()); }
    } else if(kd==4){ // terraces: pale slabs under sand, trodden and spilt on
      let p=rl.xz; let s=vec2f(1.6,1.6); let id=floor(p/s); let d=min((.5-abs(fract(p.x/s.x)-.5))*s.x,(.5-abs(fract(p.y/s.y)-.5))*s.y); let j=mix(1.,smoothstep(.006,.020+far,d),near)*select(1.,1.,gn.y>.5); col=base*(.84+.16*hash2(id)*near+.22*(mid-.5)+.12*(fine-.5))*(.72+.28*j); let stain=smoothstep(.52,.72,n1.y*.6+n0.x*.4); col*=1.-.26*stain; let blown=smoothstep(.46,.66,n1.x*.5+n0.z*.35+n2.y*.15)*smoothstep(.4,.9,gn.y); col=mix(col,vec3f(.66,.53,.36)*(.82+.32*fine),blown*.92); let grime=smoothstep(.44,.66,n0.y*.5+n1.w*.35+n2.y*.15); col*=mix(vec3f(1.),vec3f(.62,.56,.48),grime*.75); if(gn.y<.5){ let r2=textureSampleLevel(nt,ns,vec3f((p.x+p.y)/2.2,rl.y/14.,.5),0.); col*=1.-.45*smoothstep(.48,.68,r2.x); let ti=smoothstep(.9,.1,rl.y+(mid-.5)*.5); col=mix(col,vec3f(.060,.085,.050),ti*.8); } rough=.84; h=j*.010+fine*.006; tc=vec3f(1.); tl=-1;
    } else if(kd==5){ let q=vec2f(.5+o.l.x/I.b.x*sign(o.ln.z),o.l.y/I.b.y); col=select(vec3f(.02),board(q,max(fw.x,fw.y)/I.b.y,sv*10.),an.z>.6); em=col*mix(mix(.75,.46,night()),.30,g.fwd.w); col*=.62; rough=.42; tc=vec3f(1.); tl=-1; h=0.;
    } else if(kd==6){ let sl=abs(fract(o.l.y/.24)-.5)*2.; let nr=1.-smoothstep(.05,.16,far); col=base*(.70+.45*mid)*(1.-.40*smoothstep(.55,1.,sl)*nr)*(1.-.35*smoothstep(.5,.7,st.x*.4+n1.y*.6)); col=mix(col,vec3f(.12,.07,.04),smoothstep(.60,.74,n2.x*.5+n1.z*.5)*.6); h=-sl*.03*nr; rough=.6; tc=vec3f(1.); tl=-1;
    } else if(kd==7){ // painted steel in long plates, chalked by the sun, rusting at the joints
      let ax=abs(o.n); var q=select(vec2f(rl.z,rl.y),vec2f(rl.x,rl.y),ax.z>ax.x); if(ax.y>.6){q=rl.xz;} let s=vec2f(4.2,1.5); let id=floor(q/s+vec2f(.5*fract(floor(q.y/s.y)*.5)*2.,0.)); let lp=fract(q/s+vec2f(.5*fract(floor(q.y/s.y)*.5)*2.,0.))*s; let e=min(min(lp.x,s.x-lp.x),min(lp.y,s.y-lp.y)); let j=seam(e,.022,far); let hh=hash2(id+1.7); let r2=textureSampleLevel(nt,ns,vec3f((q.x)/2.6,rl.y/16.,.5),0.); col=base*(.78+.45*hh)*(.80+.40*mid); col=mix(col,vec3f(.33,.40,.38),smoothstep(.55,.75,n1.x*.6+n2.y*.4)*.40); col*=1.-.5*j; col*=1.-.42*smoothstep(.50,.70,r2.x*.7+mid*.3); col=mix(col,vec3f(.20,.09,.04),smoothstep(.62,.74,n1.z*.5+r2.y*.5)*.7); rough=.50+.2*mid; h=-j*.02+hh*.008; tc=vec3f(1.); tl=-1;
    } else if(kd>=10){ tc=vec3f(1.); tl=-1; let one=fract(sv*37.7);
      if(kd==10){ // sun-baked plaster over mud brick: trowelled, patched, streaked under every edge, sand blown up its foot. h is measured from the building's own floor
        let ax=abs(o.n); let flat3=ax.y>.70; var q=select(vec2f(rl.z,rl.y),vec2f(rl.x,rl.y),ax.z>ax.x); if(flat3){q=rl.xz;} let g1=textureSampleLevel(nt,ns,vec3f(q.x/2.9,q.y/6.8,one),max(0.,log2(max(far*22.,1.)))); let g2=textureSampleLevel(nt,ns,vec3f(q.x/.9,q.y/2.4,one+.3),max(0.,log2(max(far*60.,1.)))); let g3=textureSampleLevel(nt,ns,vec3f(q.x/6.3,q.y/5.1,one+.6),max(0.,log2(max(far*12.,1.))));
        col=base*(.80+.24*big+.22*(mid-.5)+.10*(fine-.5)*near); let fade=smoothstep(.40,.66,g3.x); col=mix(col,base*vec3f(1.10,1.04,.94),fade*.45); let run=smoothstep(.50,.72,g1.x*.6+g2.y*.4)*select(1.,.3,flat3); col*=1.-.095*run; let patch9=smoothstep(.60,.635,g3.y*.6+n1.z*.4); col=mix(col,base*vec3f(.88,.83,.77),patch9*.6);
        let bare=smoothstep(.735,.755,g3.z*.62+n1.w*.38)*select(1.,.0,flat3); let bs=vec2f(.46,.17); let br=floor(q.y/bs.y); let bl=vec2f(fract(q.x/bs.x+.5*fract(br*.5)*2.),fract(q.y/bs.y)); let bj=min(min(bl.x,1.-bl.x)*bs.x,min(bl.y,1.-bl.y)*bs.y); let brick9=vec3f(.49,.368,.244)*(.84+.32*hash2(vec2f(floor(q.x/bs.x+.5*fract(br*.5)*2.),br)))*mix(1.,mix(.55,1.,smoothstep(.006,.020,bj)),near); col=mix(col,brick9,bare);
        let crack=1.-smoothstep(.0,.016,abs(n1.x-.5)); col*=1.-.35*crack*near*smoothstep(.5,.6,g3.w); let foot9=smoothstep(1.5,.0,o.l.y+(mid-.5)*1.3)*select(1.,.0,flat3); col=mix(col,vec3f(.60,.485,.33)*(.8+.35*fine),foot9*.62); let top9=smoothstep(.62,.92,gn.y+(mid-.5)*.25); col=mix(col,vec3f(.70,.585,.42)*(.8+.35*fine),top9*.38*smoothstep(.40,.60,n0.y*.5+n1.x*.5));
        // Fine chalk on the lime render. Filter with the footprint in metres.
        let chalk9=textureSampleLevel(nt,ns,rl/.41,max(0.,log2(max(far*156.,1.)))).w-.5;
        col*=1.+.095*chalk9*near;
        rough=.86+.08*chalk9; h=mid*.009+(fine*.003+chalk9*.00055)*near-bare*.01+patch9*.003-crack*.004; em+=col*vec3f(1.,.47,.17)*late()*mix(.25,1.,night())*exp(-max(o.l.y,0.)/3.4)*(.07+.42*smoothstep(.40,.66,textureSampleLevel(nt,ns,vec3f(rl.x/62.,.37,rl.z/62.),0.).x))*select(1.,.4,flat3); // lamplight from the street, washing up the walls
      } else if(kd==11){ // an opening or a pane: dark and cool by day, some of them lit after dark
        // Keep rock relief off glazing. The top of the reflected hemisphere
        // sees open sky, while downward rays retain the sheltered interior.
        tl=-1;
        let viewC=normalize(o.w-g.eye.xyz);
        let reflectedC=reflect(viewC,gn);
        let grazingC=pow(1.-clamp(abs(dot(viewC,gn)),0.,1.),3.);
        let skyFillC=vec3f(.073,.131,.163)*smoothstep(-.07,.52,reflectedC.y)
          *(.22+.54*grazingC)*clamp(g.sunc.w,.0,1.)*g.fwd.w;
        let id=floor(o.l*vec3f(.55,.30,.55)+.5); let k9=hash2(id.xy*1.7+vec2f(id.z*2.3,one*91.)); let sky9=.5+.5*o.n.y; col=mix(vec3f(.020,.024,.026),vec3f(.055,.090,.100),smoothstep(.35,.7,n1.x)*.6); rough=.145; let on=step(.52,k9); em+=mix(vec3f(1.,.55,.21),vec3f(1.,.74,.42),hash2(id.yz+3.))*on*late()*g.misc.z*mix(.28,.62,night())*(.45+.55*hash2(id.xz+9.))*(.75+.5*mid); h=0.;
        if(near>.001&&abs(gn.y)<.3){
          // Recessed masonry openings already own their jambs and sills.
          // Project the room on the dominant axis of the local pane grid.
          let side9=an.x>an.z;
          let pane9=select(o.l.xy,o.l.zy,side9);
          let extent9=vec2f(1./.55,1./.30);
          let at9=(fract(pane9/extent9+.5)-.5)*extent9;
          let room9=bayRoom(at9,extent9,bayRay(o,I,side9),k9,true,far);
          col*=mix(vec3f(1.),room9,.86*near);
          em*=mix(vec3f(1.),room9,near);
          em+=room9*.010*near*g.fwd.w;
        }
        em+=skyFillC;
      } else if(kd==12){ // streets: trodden sand over old paving. base says how much paving shows: pale is swept stone, dark is dirt
        let q=rl.xz; let a9=sv*6.28; let p=vec2f(q.x*cos(a9)-q.y*sin(a9),q.x*sin(a9)+q.y*cos(a9)); let s=vec2f(1.5,.75); let ro=floor(p.y/s.y); let e=vec2f(fract(p.x/s.x+hash(ro)*.9),fract(p.y/s.y)); let d=min(min(e.x,1.-e.x)*s.x,min(e.y,1.-e.y)*s.y); let hh=hash2(vec2f(floor(p.x/s.x+hash(ro)*.9),ro)); let k9=1.-smoothstep(.06,.30,far); let j=mix(.93,smoothstep(.008,.030,d),k9);
        var slab9=base*.86*(.86+.20*hh*k9+.10*(1.-k9)+.26*(mid-.5))*(.62+.38*j); let foot=textureSampleLevel(nt,ns,vec3f(q.x/1.1,.4,q.y/1.1),max(0.,log2(max(far*28.,1.)))); let dent=smoothstep(.36,.60,foot.x*.6+foot.y*.4); let sand9=mix(vec3f(.60,.475,.315),vec3f(.74,.62,.44),big*.5+mid*.5)*(.88+.16*dent*near); let over=smoothstep(.38,.62,n1.x*.40+n0.z*.40+n2.y*.20+(.40-base.r)*.9); col=mix(slab9,sand9,over); let worn=smoothstep(.55,.72,n0.w*.5+n1.y*.5); col*=1.-.20*worn; let damp=smoothstep(.66,.74,n1.z*.6+n0.x*.4); col*=1.-.28*damp; rough=mix(.86,.62,damp); h=mix(j*.012,dent*.03*near,over)+fine*.006; let lamp9=textureSampleLevel(nt,ns,vec3f(q.x/62.,.37,q.y/62.),0.).x; em+=col*vec3f(1.,.47,.17)*late()*mix(.2,1.,night())*(.05+.34*smoothstep(.42,.66,lamp9))*smoothstep(.22,.46,base.r);
      } else if(kd==13){ // canvas and robes: woven, sun-faded in stripes of dust, light comes through it
        let w9=textureSampleLevel(nt,ns,o.l/vec3f(1.7,2.6,1.7)+one,max(0.,log2(max(far*20.,1.)))); col=base*(.72+.55*w9.x)*(.92+.16*fine*near); let faded=smoothstep(.48,.70,w9.y); col=mix(col,vec3f(dot(base,vec3f(.3,.6,.1)))*1.25*vec3f(1.06,1.,.86),faded*.35); em+=col*.10*g.fwd.w+col*vec3f(1.,.50,.20)*late()*mix(.2,1.,night())*exp(-max(o.l.y,0.)/6.)*(.08+.34*smoothstep(.42,.66,textureSampleLevel(nt,ns,vec3f(rl.x/62.,.37,rl.z/62.),0.).x)); rough=.95; h=fine*.006;
      } else { // old timber: grain along its length, grey where the sun has had it
        let ax=abs(o.ln); let lq=select(vec2f(o.l.x+o.l.z,o.l.y),vec2f(o.l.y+o.l.z,o.l.x),I.b.x>I.b.y); let gr=textureSampleLevel(nt,ns,vec3f(lq.x/.16,lq.y/2.3,one),max(0.,log2(max(far*90.,1.)))); col=base*(.60+.75*gr.x)*(.85+.3*mid); col=mix(col,vec3f(.40,.35,.28),smoothstep(.45,.7,n1.y)*.30); rough=.85; h=gr.x*.008; }
    } else if(kd==8){ let q=select(vec2f(mu8(o.l,an),o.l.y),o.l.xz,up); let s=vec2f(.42,.21); let sh=.5*fract(floor(q.y/s.y)*.5)*2.; let lp=(.5-abs(fract(q/s+vec2f(sh,0.))-.5))*s; let j=mix(.9,smoothstep(.003,.014,min(lp.x,lp.y)),1.-smoothstep(.01,.06,far)); col=base*(.70+.30*j)*(.88+.16*hash2(floor(q/s+vec2f(sh,0.)))+.22*(mid-.5)); col*=1.-.32*smoothstep(.5,.7,st.x*.4+n1.x*.6); rough=.45; h=j*.006; tc=vec3f(1.); tl=-1;
    } else { // a painted sign: one row or one column of made-up letters
      let q=vec2f(.5+o.l.x/I.b.x*sign(o.ln.z),o.l.y/I.b.y); let tall=I.b.y>I.b.x; let A=select(I.b.x/I.b.y,I.b.y/I.b.x,tall); let al=select(q.x,1.-q.y,tall)*A; let ac=select(q.y,q.x,tall); let n8=al/1.0-.35; let id=floor(n8); let on=step(.35,al)*step(al,A-.4)*step(hash(id*1.9+sv*41.),.86); let lp=select(vec2f(fract(n8)*1.2-.1,(ac-.18)/.64),vec2f((ac-.18)/.64,1.-(fract(n8)*1.2-.1)),tall); let pg=max(fw.x,fw.y)/min(I.b.x,I.b.y); let gl=select(0.,glyph(lp,hash(id*2.3+sv*19.),pg*2.),all(lp>vec2f(0.))&&all(lp<vec2f(1.)))*on; let ink=select(vec3f(.95,.90,.78),vec3f(.10,.045,.02),dot(base,vec3f(.3,.6,.1))>.22); let rim=step(min(min(q.x,1.-q.x)*I.b.x,min(q.y,1.-q.y)*I.b.y),.07); col=mix(base*(.78+.4*mid),ink,select(0.,max(gl,rim*.55),an.z>.6)); col*=1.-.3*smoothstep(.5,.7,n1.x*.5+st.x*.5); em=col*mix(mix(.60,.50,night()),.05,g.fwd.w); rough=.6; tc=vec3f(1.); tl=-1; h=0.; }
  } else `;
const patch = (src, list) => { for (const [find, make] of list) { if (src.split(find).length !== 2) throw new Error('cove look: not found once: ' + find.slice(0, 70)); src = src.replace(find, () => make(find)); } return src; };
export const coveGeo = src => patch(src, [['struct O{ @builtin(position)', x => FN + 'fn mu8(p:vec3f,a:vec3f)->f32{ return select(p.x,p.z,a.x>.6); }\n' + x], ['if(early){ col*=tc; }\n  ', x => x + SKIN]]);
const AIRFN = /* wgsl */`
// noon over the cove: a pale green-blue sky with bright broken cloud
fn skyC(d:vec3f)->vec3f{ let y=max(d.y,0.); let k=smoothstep(.12,.88,cloudy(d))*smoothstep(-.02,.10,y); var c=mix(vec3f(.415,.585,.570),vec3f(.060,.235,.330),smoothstep(0.,.75,y)); let m=max(dot(d,g.sun.xyz),0.); c=mix(c,vec3f(.70,.765,.730)*(.86+.30*m),k*.90); c+=vec3f(1.,.90,.70)*(pow(m,14.)*.16+pow(m,220.)*.7+smoothstep(.99955,.9998,m)*12.); return c*g.sunc.w*.92; }
`;
const patch4 = [[MAIN, BOARD.s, BOARD.y, BOARD.w, BOARD.h, BOARD.n]].map(([f, s, y, w, h, n]) => { const c = (k, j) => { const [u, v] = f.at(s + w * k, n); return v3([CX + u, LEVEL + y + h * j, CZ - v]); }; return { o: v3([f.o[0], 0, -f.o[1]]), a: c(-.28, .67), b: c(.21, .67), c: c(0, .17), A: w * h }; })[0];
const DARKLIGHT = /* wgsl */`
// one patch of the great board as a soft lamp
fn glowB(p:vec3f,n:vec3f,c:vec3f,o:vec3f,A:f32)->f32{ let q=c-p; let r2=dot(q,q); let u=q/sqrt(r2); return max(-dot(u,o),0.)*max(dot(n,u)*.85+.15,0.)*A/(3.14*r2+A)*smoothstep(70.,25.,sqrt(r2)); }
fn dusk9(p:vec3f,n:vec3f,alb:vec3f,occ:f32)->vec3f{ let v=${CZ.toFixed(1)}-p.z; let u=p.x-${CX.toFixed(1)}; let y=p.y-${LEVEL.toFixed(1)}; var s=vec3f(0.);
  // promenade lamps: hooded, so each throws a round pool; under each, a sea lamp on the quay wall
  if(v>-52.&&v<150.&&y<14.){ let i0=i32(floor((v-${f1(LAMPS.V1)})/${f1(LAMPS.STEP)})); for(var i=max(i0-1,0);i<=min(i0+2,${LAMPS.N - 1});i++){ let Q=vec2f(quays[i],${f1(LAMPS.V1)}+f32(i)*${f1(LAMPS.STEP)});
      let a=vec3f(Q.x-2.6-u,7.05-y,Q.y-v); let r2=dot(a,a); if(r2<196.){ let k=a/sqrt(r2); let w=1.-r2/196.; s+=vec3f(1.,.56,.24)*max(dot(vec3f(n.x,n.y,-n.z),k),0.)*(.05+smoothstep(.30,.86,k.y))*w*w/(r2+3.)*23.; }
      let b=vec3f(Q.x+1.2-u,.7-y,Q.y-v); let t2=dot(b,b); if(t2<100.){ let k=b/sqrt(t2); let w=1.-t2/100.; s+=vec3f(.08,.85,.72)*max(dot(vec3f(n.x,n.y,-n.z),k),0.)*w*w/(t2+2.)*5.; } } }
  if(v>48.&&v<108.&&y<9.){ let i0=clamp(i32(floor((v-56.)/7.5)),-1,5); for(var i=max(i0-1,0);i<=min(i0+2,5);i++){ let a=vec3f(posts[i]-u,6.3-y,56.+7.5*f32(i)-v); let r2=dot(a,a); if(r2<196.){ let k=a/sqrt(r2); let w=1.-r2/196.; s+=vec3f(1.,.56,.24)*max(dot(vec3f(n.x,n.y,-n.z),k),0.)*(.05+smoothstep(.20,.80,k.y))*w*w/(r2+3.)*10.; } } }
  let O=${patch4.o}; let away=dot(p-${patch4.c},O); let roof=mix(smoothstep(4.2,8.5,away),1.,smoothstep(${f1(UPPER - .7)},${f1(UPPER)},y));
  s+=roof*(vec3f(.95,.28,.24)*glowB(p,n,${patch4.a},O,${f1(patch4.A * .3)})+vec3f(1.05,.42,.10)*glowB(p,n,${patch4.b},O,${f1(patch4.A * .36)})+vec3f(.08,.62,.56)*glowB(p,n,${patch4.c},O,${f1(patch4.A * .34)}))*2.6;
  return alb/3.1416*s*(.35+.65*occ)*late()*mix(.55,1.,night()); }
fn outer(p:vec3f)->f32{ let u=p.x-${CX.toFixed(1)}; let v=${CZ.toFixed(1)}-p.z; return max(smoothstep(90.,190.,abs(u-16.)),max(smoothstep(-50.,-150.,v),smoothstep(75.,130.,p.y-${LEVEL.toFixed(1)}))); } // 0 at the cove, 1 in the open city
fn stars(d:vec3f)->f32{ let q=d.xz/(max(d.y,0.)+.35)*150.; let i=floor(q); let h=hash2(i); return step(.985,h)*smoothstep(.32,.05,length(fract(q)-.5))*smoothstep(.10,.45,d.y)*fract(h*917.); }
`;
const NOON = 'clamp(day()*g.fwd.w,0.,1.)';
export const coveLight = src => patch(src, [['fn haze(col:vec3f', x => DARK + DARKLIGHT + AIRFN + x], ['if(g.art.x>.5){ return skyV(d); }', () => `if(g.art.x>.5){ return mix(skyV(d)*mix(mix(vec3f(1.),mix(vec3f(.98,.62,.40),vec3f(.62,.62,.76),smoothstep(0.,.45,d.y)),late()),vec3f(.62),night())+vec3f(.55,.65,.80)*stars(d)*(1.-cloudy(d))*night(),skyC(d)*mix(1.,.72,outer(g.eye.xyz)),${NOON}); }`],
  // shade is filled by light off the water: green-blue from below, softer from above
  ['mix(vec3f(.066,.056,.050),vec3f(.046,.082,.150),n.y*.5+.5)', x => `mix(${x},mix(vec3f(.066,.068,.062),vec3f(.056,.086,.098),n.y*.5+.5),g.fwd.w)`],
  ['col=haze(col,E.rgb,p,o,dir,T);', x => `{ ${x} let q=${NOON}; let far9=1.-exp(-max(T-30.,0.)*mix(1.,.10,smoothstep(60.,260.,o.y))/560.); let town9=outer(p); let eye9=outer(o); col*=mix(1.,.56,town9*q); let veil=mix(mix(vec3f(.235,.440,.430),vec3f(.455,.590,.570),smoothstep(120.,900.,T)),mix(vec3f(.40,.335,.245),vec3f(.50,.52,.47),smoothstep(500.,2600.,T)),eye9)*g.sunc.w*.80; col=mix(col,veil,min(mix(far9,1.-exp(-max(T-60.,0.)/8500.),eye9),mix(.72,.60,smoothstep(400.,900.,T)))*q); }`],
  ['let sun=g.sunc.rgb*g.sun.w;', () => 'let sun=g.sunc.rgb*g.sun.w*mix(vec3f(1.),vec3f(1.05,.66,.36),late()*(1.-night()));'],
  // after dark little sky reaches the foot of the walls: gaps close to black, and the lamps do the rest
  ['vec3f(.56,.90,1.62),nt*.8);', x => `${x} if(g.fwd.w<.99){ let deep=smoothstep(-4.,46.,p.y-${LEVEL.toFixed(1)}); col*=mix(1.,mix(.50,mix(.62,.95,deep)*(.30+.70*occ),night()),late()); }`],
  ['for(var i=0u;i<u32(g.misc.x);i++){ let l=lights[i];', () => 'if(g.fwd.w<.95&&m!=16u){ col+=dusk9(p,n,alb,occ); } for(var i=0u;i<select(u32(g.misc.x),0u,g.fwd.w>.95&&m!=16u);i++){ let l=lights[i];']]);
