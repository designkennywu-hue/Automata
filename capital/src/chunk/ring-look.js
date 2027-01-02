// What the Old Town's surfaces look like: limewashed plaster, beaver-tail tiles, timber, setts, window glass, leaves and petals, and the farmland round it. Only this biome's page switches it on.
// A baked face carries a palette number in the length of its direction, so one block of houses can hold every colour in one drawing.
import { MATS as F } from './future-look.js'; import { CX, CZ, LEVEL } from './flat.js';
export const MATS = { ...F, plain: 0, stone: 1, paving: 3, tile: 5, person: 6, glow: 7, plaster: 9, water: 11, rock: 12, vehicle: 14, leaf: 15, wall: 9 + 128, roof: 5 + 128, beam: 128, sett: 3 + 128, pane: 64, flora: 15 + 128, field: 12 + 128 };
export const W = { cream: 0, ochre: 1, salmon: 2, pink: 3, blue: 4, red: 5, lilac: 6, white: 7, yellow: 8, sage: 9, teal: 10, navy: 11, peach: 12, wine: 13, sky: 14, buff: 15, ashlar: 16, rubble: 17, gold: 18, brick: 19, lime: 20, terra: 21, trim: 22, carved: 23, honey: 24, liner: 25 };
export const R = { clay: 0, brown: 1, old: 2, dark: 3, slate: 4, glazed: 5, pale: 6, grey: 7, rust: 8 }, B = { dark: 0, oak: 1, ox: 2, grey: 3, white: 4, green: 5, blue: 6, teal: 7, gold: 8, iron: 9, stone: 10, board: 11, plank: 12, cream: 13, sage: 14, orange: 15, patina: 21 };
export const S = { sett: 0, kerb: 1, flag: 2, gravel: 3, lawn: 4, soil: 5, tar: 6, paint: 7, yard: 8, iron: 9, grate: 10, patch: 11, joint: 12, stud: 13, brick: 14, slate: 15, slab: 16, cobble: 17, rough: 18, rail: 19 };
export const BEAM = [[.065, .038, .024], [.135, .072, .038], [.17, .036, .025], [.15, .12, .095], [.62, .60, .55], [.035, .10, .065], [.05, .12, .24], [.02, .14, .14], [.56, .36, .08], [.018, .018, .021], [.46, .28, .20], [.025, .032, .028], [.21, .145, .088], [.58, .50, .37], [.27, .36, .24], [.62, .19, .03]];
// Fired tin glaze uses the beam batch's palette channel, with its own
// surface response. The original timber/metal indices stay unchanged.
export const Ceramic={blue:16,gold:17,white:18,cream:19,teal:20};
BEAM.push([.018,.09,.315],[.75,.373,.047],[.818,.806,.72],[.792,.706,.54],[.01,.24,.25],[.062,.155,.119]);
const WALLS = [[.64, .54, .38], [.60, .36, .12], [.62, .28, .16], [.60, .27, .25], [.19, .31, .42], [.50, .14, .055], [.38, .30, .45], [.68, .66, .60], [.66, .46, .14], [.29, .37, .25], [.035, .23, .23], [.045, .14, .33], [.64, .40, .25], [.28, .06, .07], [.36, .46, .52], [.42, .37, .30], [.44, .27, .20], [.40, .33, .25], [.50, .38, .23], [.33, .12, .075], [.66, .55, .40], [.44, .155, .080], [.70, .61, .48]], ROOFS = [[.36, .125, .065], [.22, .098, .06], [.30, .095, .055], [.135, .078, .058], [.07, .085, .10], [.30, .11, .05], [.40, .20, .125], [.19, .135, .105], [.29, .15, .10]], FLOORS = [[.20, .138, .115], [.33, .305, .27], [.29, .255, .22], [.36, .30, .225], [.085, .135, .035], [.16, .105, .065], [.075, .074, .074], [.6, .6, .57], [.25, .215, .155], [.075, .072, .070], [.060, .060, .060], [.040, .040, .042], [.045, .040, .036], [.46, .42, .34], [.31, .105, .070], [.075, .090, .135], [.46, .31, .235], [.21, .19, .175], [.34, .29, .245], [.22, .21, .20]];
const v = a => `vec3f(${a.map(q => q.toFixed(4)).join(',')})`, arr = (n, a) => `const ${n}=array<vec3f,${a.length}>(${a.map(v).join(',')});\n`;
// The offline architecture proof reads the same base paints as WGSL.
WALLS.push([.633,.533,.409],[.504,.379,.244],[.314,.258,.181]);
export const PALETTES = {wall:WALLS,beam:BEAM,roof:ROOFS,sett:FLOORS};
const FUNCS = arr('RWALL', WALLS) + arr('RROOF', ROOFS) + arr('RBEAM', BEAM) + arr('RFLOOR', FLOORS) + /* wgsl */`
// stones of uneven size: x how far inside a stone, y its number
fn rubble(p:vec2f)->vec2f{ let i=floor(p); let f=p-i; var a=9.; var b=9.; var id=0.; for(var x=-1;x<2;x++){ for(var y=-1;y<2;y++){ let c=vec2f(f32(x),f32(y)); let s=hash2(i+c); let q=c+vec2f(.5)+(vec2f(s,hash2(i.yx+c.yx*1.7+3.1))-.5)*.72-f; let d=dot(q,q); if(d<a){ b=a; a=d; id=s; } else if(d<b){ b=d; } } } return vec2f(sqrt(b)-sqrt(a),id); }
// setts laid in shallow arcs: x how far inside a sett, y its number
fn setts(p:vec2f)->vec2f{ let w=1.7; let c=floor(p.x/w); let x=p.x-(c+.5)*w; let r=1.55; let y=p.y+sqrt(max(r*r-x*x,.01)); let row=floor(y/.125); let s=asin(clamp(x/r,-1.,1.))*r/.13+fract(row*.5)+hash(row+c*7.)*.25; let col=floor(s); let e=vec2f(.5)-abs(vec2f(s-col,y/.125-row)-.5); return vec2f(min(e.x,e.y),hash2(vec2f(col+c*31.,row))); }
`;
const at = `vec3f(${CX.toFixed(1)},${LEVEL.toFixed(1)},${CZ.toFixed(1)})`;
const PLACE = /* wgsl */` let ring=ribc&&!rawc&&(m==9u||m==5u||m==3u||m==0u); let rid=max(i32(round(length(o.ln)))-1,0); let rl=o.w-${at}; let fx=dpdx(o.l); let fy=dpdy(o.l);
  if(ring){ let N=normalize(o.ln); if(N.y>.97||m==3u){ uv=rl.xz; } else { let ac=normalize(vec3f(N.z,0.,-N.x)); uv=vec2f(dot(rl,ac),dot(rl,cross(N,ac))); } }`;
const SKIN = /* wgsl */`if(ring){ let wet=g.look.w; let k=1.-smoothstep(.03,.12,far); h=0.;
    if(m==9u){ let c0=RWALL[min(rid,${WALLS.length - 1})]; let y=rl.y; let foot=smoothstep(1.3,.0,y+(mid-.5)*1.3)*select(1.,0.,up);
      if(rid>=${W.carved}){
        // One continuous limestone block around a turned lip. Sample the
        // volume in world space so the grain survives changes of face normal.
        let grain=textureSampleLevel(nt,ns,o.w*vec3f(.242,.731,.242),0.);
        let fleck=textureSampleLevel(nt,ns,o.w*2.19,0.);
        let pore=smoothstep(.69,.89,fleck.x*.72+grain.y*.28);
        let vein=1.-smoothstep(.017,.079,abs(grain.z*.58+grain.y*.34+fleck.w*.08-.316));
        let damp=select(.12,.71,rid==${W.liner})*(.49+.4*grain.x+.29*wet);
        col=c0*(.81+.29*grain.w+.14*(fleck.z-.5)-.23*pore-.138*vein);
        col=mix(col,col*vec3f(.48,.569,.474),damp);
        h=(fleck.z-.4*pore-.27*vein)*.003; rough=.79-.35*damp+.073*grain.z;
      } else if(rid<16){ // limewash over rough plaster: cloudy, streaked under the sills, damp at the foot, fallen away in places
        col=c0*tc*(.80+.34*big+.42*(mid-.5)+.16*(fine-.5)); let run=smoothstep(.50,.80,st.x*.4+st.z*.35+st.w*.25); col*=1.-.22*run; col=mix(col,vec3f(dot(col,vec3f(.33)))*vec3f(.78,.74,.66),.55*foot); rough=.9; h=fine*.012+mid*.03;
        let bare=smoothstep(.665,.68,n1.y*.45+n0.z*.3+n1.w*.25+.05*foot)*step(y,3.4); if(bare>0.&&!up){ let q=rubble(uv*vec2f(3.1,4.4)); col=mix(col,RWALL[17]*(.55+.7*q.y)*(.45+.55*smoothstep(.02,.14,q.x)),bare); h-=bare*.02; }
      } else if(rid==17){ let q=rubble(uv*vec2f(2.7,3.9)); let j=mix(.72,smoothstep(.02,.15,q.x),k); col=mix(c0,vec3f(.34,.20,.15),step(.62,q.y)*.7)*(.55+.75*mix(.5,q.y,k))*(.48+.52*j)*(.8+.4*mid); col=mix(col,vec3f(.07,.085,.04),smoothstep(.52,.70,n1.x*.6+n0.y*.4)*.55*(.4+foot)); h=j*.035; rough=.92; }
      else { let br=rid==19||rid==21; let s=select(vec2f(.62,.31),vec2f(.23,.075),br); let row=floor(uv.y/s.y); let x=uv.x/s.x+.5*fract(row*.5)*2.+hash(row)*.3; let id2=hash2(vec2f(floor(x),row)); let d=min((.5-abs(fract(x)-.5))*s.x,(.5-abs(fract(uv.y/s.y)-.5))*s.y); let j=mix(.93,smoothstep(.004,.014+fw.x*.5,d),k); col=c0*(.68+.5*mix(.5,id2,k)+.3*(mid-.5))*(.55+.45*j)*(1.-.35*foot); h=j*.014+fine*.01; rough=.88; }
      if(up){ col*=.8; }
    } else if(m==5u){ // beaver tails: small round-ended tiles in lapped rows, no two fired quite alike
      let c0=RROOF[min(rid,${ROOFS.length - 1})]; let s=vec2f(.21,.19); let row=floor(uv.y/s.y); let x=uv.x/s.x+.5*fract(row*.5)*2.; let fx=fract(x)-.5; let fy=fract(uv.y/s.y); let id2=hash2(vec2f(floor(x),row)); let tip=fy-1.1*fx*fx; let gap=max(1.-smoothstep(0.,.13,abs(tip)),step(tip,0.)*.55); let slit=smoothstep(.44,.49,abs(fx)); let kk=1.-smoothstep(.028,.085,far); let patchy=smoothstep(.35,.7,n1.z*.5+n1.x*.5);
      col=c0*(.62+.35*big+.45*(mid-.5))*mix(1.,.55+.9*id2,kk*.75+.2); col=mix(col,vec3f(dot(col,vec3f(.4)))*vec3f(1.15,.86,.68),.35*step(.7,id2)*kk); col=mix(col,col*.62,patchy*.6); if(rid==5){ let d2=abs(fract(uv.x/1.5)-.5)+abs(fract(uv.y/1.5)-.5); let z=smoothstep(.0,.03,abs(d2-.5)-.09); col=mix(mix(vec3f(.42,.29,.05),vec3f(.04,.13,.055),step(d2,.5)),vec3f(.24,.055,.03),z)*(.7+.6*id2); }
      col*=1.-.62*gap*kk; col*=1.-.3*slit*kk; col=mix(col,vec3f(.10,.105,.05),smoothstep(.56,.74,n1.y*.55+n0.x*.45)*.55); rough=mix(.72,.3,wet*.8); h=(fy*.018-gap*.012)*kk;
    } else if(m==0u){ let c0=RBEAM[min(rid,${BEAM.length - 1})]; let gr=textureSampleLevel(nt,ns,vec3f(o.w.x+o.w.z,o.w.y,o.w.z-o.w.x)*vec3f(.21,.09,.21),0.); col=c0*(.72+.42*fine+.30*(gr.x-.5)+.2*mid); rough=select(.8,.34,rid==8||rid==9); metal=select(0.,.7,rid==8); h=fine*.01;
      if(rid==${B.patina}){
        let patina=smoothstep(.35,.62,.5*gr.y+.25*fine+.25*mid);
        col=mix(vec3f(.225,.105,.043),c0,patina)*(.77+.37*fine);
        rough=.29+.43*patina; metal=.83-.67*patina; h=fine*.002;
      }else if(rid>=${Ceramic.blue}){
        col=c0*(.92+.09*mid+.057*(fine-.5)); rough=.184+.106*gr.x; h=(fine-.5)*.001;
      }
    }
    else { let c0=RFLOOR[min(rid,${FLOORS.length - 1})]; let pud=smoothstep(.55,.66,big*.3+far0.x*.2+mid*.5+(wet-.5)*.32)*step(.12,wet); rough=.86; var hold=0.; let kk=1.-smoothstep(.05,.26,far);
      if(rid==0){ let q=setts(uv); let j=mix(.80,smoothstep(.0,.16,q.x),kk); let i2=mix(.5,q.y,kk); col=mix(c0,mix(vec3f(.225,.19,.165),vec3f(.15,.12,.112),step(.72,i2)),step(.45,i2))*(.62+.62*i2)*(.42+.58*j)*(.72+.35*big+.35*mid); col=mix(vec3f(.120,.096,.086)*(.72+.35*big+.35*mid),col,kk); h=j*.022*kk+.022*(1.-kk); hold=1.; let green=smoothstep(.52,.68,n1.x*.5+n0.y*.3+n1.w*.2); col=mix(col,vec3f(.055,.075,.028),green*(1.-smoothstep(.02,.22,q.x))*.85*kk); col*=1.-.38*step(.965,q.y)*kk; }
      else if(rid==1){ let x=max(uv.x,uv.y); let q=vec2f(fract(uv.x/.42),fract(uv.y/.42)); let e=min(.5-abs(q.x-.5),.5-abs(q.y-.5)); col=c0*(.72+.4*hash2(floor(uv/.42))*kk+.3*mid)*(.62+.38*mix(.9,smoothstep(.0,.05,e),kk)); hold=1.; h=x*0.; }
      else if(rid==2){ let q=rubble(uv*1.25); let j=mix(.85,smoothstep(.015,.07,q.x),kk); col=c0*(.68+.55*mix(.5,q.y,kk))*(.5+.5*j)*(.8+.4*mid); h=j*.015; hold=1.; col=mix(col,vec3f(.06,.08,.03),smoothstep(.5,.66,n1.z*.6+n0.x*.4)*(1.-smoothstep(.01,.08,q.x))*.8*kk); }
      else if(rid==9||rid==10){ // cast iron: a raised chequer on covers, slots on gratings
        let k9=1.-smoothstep(.004,.016,far); let a9=fract(vec2f(uv.x+uv.y,uv.x-uv.y)/.075); let stud=smoothstep(.12,.2,min(min(a9.x,1.-a9.x),min(a9.y,1.-a9.y))); let sl=smoothstep(.30,.38,abs(fract((uv.x*.8+uv.y*.6)/.065)-.5)); let pat=select(stud,sl,rid==10); col=mix(c0*.75,c0*mix(select(.62,.12,rid==10),1.35,pat),k9); col=mix(col,vec3f(.13,.065,.035),smoothstep(.5,.75,n2.x*.5+n1.y*.5)*.5); rough=.5; metal=.5; h=pat*.008*k9; }
      else if(rid>=14&&rid<=18){ // laid in rows: red brick, blue slate, broad pink slabs, grey cobbles, rough court stones
        var SZ=array<vec2f,5>(vec2f(.24,.085),vec2f(.62,.27),vec2f(1.35,.82),vec2f(.27,.145),vec2f(.74,.46)); let sz=SZ[rid-14]; let row=floor(uv.y/sz.y); let x=uv.x/sz.x+.5*fract(row*.5)*2.+hash(row)*.35; let i2=hash2(vec2f(floor(x),row+f32(rid)*7.)); let d=min((.5-abs(fract(x)-.5))*sz.x,(.5-abs(fract(uv.y/sz.y)-.5))*sz.y); let gap=select(.006,.016,rid>=17); let k9=1.-smoothstep(sz.y*.25,sz.y*1.1,far); let j=mix(.86,smoothstep(gap*.3,gap+fw.x*.4+.004,d),k9); let i3=mix(.5,i2,k9); col=c0*(.66+.62*i3)*(.40+.60*j)*(.76+.3*big+.35*mid); if(rid==16||rid==18){ col=mix(col,col*vec3f(1.18,1.05,.84),step(.6,i3)); } if(rid>=17){ col=mix(col,vec3f(.055,.075,.03),smoothstep(.52,.68,n1.x*.5+n0.y*.5)*(1.-j)*k9); } h=j*select(.006,.02,rid>=17)*k9+.02*(1.-k9); hold=1.; rough=select(.85,.7,rid==15); }
      else if(rid==13){ let a9=length(fract(uv/.12)-.5); let k9=1.-smoothstep(.006,.02,far); let s9=smoothstep(.34,.24,a9); col=c0*mix(.95,.72+.5*s9,k9)*(.8+.4*mid); h=s9*.008*k9; }
      else if(rid==4||rid==8){ let mx=select(1.,smoothstep(.40,.56,n0.x*.4+mid*.6),rid==8); col=mix(c0*(.7+.6*fine),RFLOOR[4]*(.6+.5*mid+.5*fine),mx)*tc; h=fine*.03; }
      else { col=c0*tc*(.66+.36*mid+.4*fine*select(.4,1.,rid==3)+.15*big); h=fine*.012; hold=select(0.,1.,rid==6||rid==11); if(rid==6){ col*=1.-.30*smoothstep(.60,.74,n1.z*.55+n2.x*.2+n0.y*.25); } if(rid==7){ col=mix(col,vec3f(.09),smoothstep(.50,.66,n2.x*.45+n1.y*.55)*.7); } }
      if(hold>0.){ let j=clamp(h/.022,0.,1.); col*=mix(1.,.50,wet*.75); rough=mix(rough,mix(.46,.27,wet),wet); col*=mix(1.,.72,pud); rough=mix(rough,.06,pud); h*=1.-.92*pud; } }
  } else if(m==0u&&rawc&&!ribc){ // a window: dark glass with a curtain or two, lit rooms after dark. A seed over 1 is a shop: shelves and light
    let q=vec2f(o.l.x/I.b.x,o.l.y/I.b.y); let shop=seed>1.; let s=fract(seed*7.13); let lace=smoothstep(.0,.06,abs(q.x)-(.20+.12*s+.03*sin(o.l.y*9.)))*step(.35,s); let fold=.75+.25*sin(o.l.x*95.+s*9.); let sky2=smoothstep(.1,1.,q.y+q.x*.3); col=mix(vec3f(.020,.026,.032)+vec3f(.03,.04,.05)*sky2,vec3f(.42,.40,.35)*fold,lace*.75);
    let room=mix(vec3f(1.,.36,.07),vec3f(1.,.50,.17),s); let on=select(step(.40,s),1.,shop); em=room*on*g.misc.z*(.24+.16*q.y+.10*s)*mix(1.,.6*fold,lace);
    if(shop){ let u=vec2f(o.l.x/.19,o.l.y/.19); let row=vec2f(o.l.x,o.l.y)/vec2f(.125,.42); let id2=hash2(floor(row)+seed*31.); let f2=fract(row)-vec2f(.5,.0); let tall=.35+.5*fract(id2*7.3); let wd=(.20+.22*fract(id2*3.7))*select(1.,.42,id2>.45&&f2.y>tall*.62); let thing=step(abs(f2.x),wd)*step(f2.y,tall*1.25)*step(.12,id2)*step(q.y,.70); let bulb=smoothstep(.055,.035,length(vec2f((fract(o.l.x/.85+.5)-.5)*.85,(q.y-.86)*2.2))); let shelf=step(fract(row.y),.06); let hue=mix(mix(vec3f(.30,.07,.04),vec3f(.38,.24,.08),step(.3,id2)),mix(vec3f(.045,.10,.05),vec3f(.40,.33,.24),step(.84,id2)),step(.45,id2)); let kk=1.-smoothstep(.02,.10,far); col=mix(vec3f(.05,.036,.026)*(1.+q.y),mix(hue*.5,vec3f(.10,.06,.03),shelf),max(thing,shelf)*kk); em=(room*(.05+.17*q.y*q.y)*mix(1.,.3,max(thing,shelf)*kk)+col*vec3f(1.,.72,.45)*.42)*max(g.misc.z,.16)*1.25+vec3f(1.,.62,.25)*bulb*(1.2+1.6*g.misc.z); }
    // Keep shop displays and lace at the glass, with rented rooms behind.
    if(!shop&&far<.11){
      let a=(1.-smoothstep(.02,.11,far))*(1.-.88*lace);
      let inside=bayRoom((q-vec2f(0.,.5))*I.b.xy,I.b.xy,bayRay(o,I,false),s,true,far);
      col*=mix(vec3f(1.),inside,.83*a); em*=mix(vec3f(1.),inside,a);
      em+=inside*a*.009*g.fwd.w;
    }
    rough=.10+.055*s; h=0.;
  } else if(m==15u&&ribc&&!rawc){ // leaves and petals: each card its own tint
    let petal=I.c.r>I.c.g*1.15||I.c.b>I.c.g*1.1; let s0=select(17.,27.,petal); let sc=s0*exp2(-max(0.,ceil(log2(max(far*s0*2.2,1e-4))))); let L=normalize(cross(fx,fy)+vec3f(1e-12)); let ac=normalize(cross(L,vec3f(.31,.9,.29))); let bc=cross(L,ac); let q=rubble(vec2f(dot(o.l,ac)*select(1.7,1.,petal),dot(o.l,bc))*sc+seed*7.); let hole=1.-.85*smoothstep(.03,.12,far); if(q.x<select(.15,.17,petal)*hole||q.y<select(.12,.22,petal)*hole){ discard; }
    // each card breaks up into small leaves, or petals with a deeper heart
    col*=(.62+.70*q.y)*(.8+.4*mid)*select(.72+.5*smoothstep(.1,.7,q.x),1.12-.35*smoothstep(.45,.9,q.x),petal); if(petal){ col=mix(col,vec3f(dot(col,vec3f(.33)))*1.35,step(.8,q.y)*.45); } em=col*select(.16,.13,petal)*g.fwd.w; rough=.9; h=0.;
  } else if(m==12u&&ribc&&!rawc){ // the country round the town: parcels of vines, hay and grass in strips, woods on the heights
    let tilt=.35; let p0=vec2f(rl.x*cos(tilt)-rl.z*sin(tilt),rl.x*sin(tilt)+rl.z*cos(tilt))+(far0.xy-.5)*22.; let pc=vec2f(58.,104.); let cx2=floor(p0.x/pc.x); let py=p0.y+hash(cx2)*60.; let id3=vec2f(cx2,floor(py/pc.y)); let t0=hash2(id3); let t1=hash2(id3+7.7); let e=min((.5-abs(fract(p0.x/pc.x)-.5))*pc.x,(.5-abs(fract(py/pc.y)-.5))*pc.y); let a=(t1-.5)*.7; let across=p0.x*cos(a)+p0.y*sin(a); let row=mix(.5,smoothstep(.22,.36,abs(fract(across/2.3)-.5)),1.-smoothstep(.35,1.1,far)); let kk=1.-smoothstep(.2,1.,far);
    let grass=vec3f(.092,.142,.034)*(.62+.45*mix(.5,mid,kk)+.35*big+.3*(mix(.5,fine,kk)-.5)); let vine=mix(vec3f(.050,.105,.020),mix(vec3f(.15,.125,.055),vec3f(.11,.13,.045),t1),row)*(.75+.3*t0+.3*big); let hay=vec3f(.33,.255,.095)*(.75+.35*big+.12*row); col=select(select(grass*(.85+.4*t1),hay,t0>.90),vine,t0<.70); col=mix(grass*.8,col,smoothstep(.8,2.2,e)); let near=smoothstep(500.,640.,length(rl.xz)); col=mix(grass,col,near);
    let wood=smoothstep(70.,96.,rl.y+(n0.x-.5)*50.+(far0.z-.5)*70.); let crown=n1.x*.5+n1.y*.3+n0.w*.2; col=mix(col,vec3f(.030,.058,.020)*(.35+1.35*crown),wood); h=mix(fine*.04,n1.x*2.6+n1.y*1.2,wood); rough=.95;
  } else `;
const patch = (src, list) => { for (const [find, make] of list) { if (src.split(find).length !== 2) throw new Error('old town look: not found once: ' + find.slice(0, 70)); src = src.replace(find, () => make(find)); } return src; };
export const oldGeo = src => patch(src, [
  ['fn small3(b:vec3f)->f32{', x => FUNCS + x],
  ['let an=select(abs(o.ln),', () => 'let an=select(abs(o.ln)/max(length(o.ln),1e-4),'],
  ['if(m==13u){uv=o.ln.xz; if(I.c.b==8.){uv=o.w.xz;}}', x => x + PLACE],
  ['if(m==3u){tl=5;tm=6.;}', x => x + ` if(ring&&m!=9u){ tl=-1; if(m==3u&&(rid==4||rid==8||rid==5)){tl=7;tm=3.;} if(m==3u&&(rid==6||rid==11)){tl=4;tm=4.;} }`],
  ['if(early){ col*=tc; }\n  ', x => x + SKIN]]);
// Street lamps rest in full daylight. Shops still use their own luminaires.
export const oldLight = src => patch(src, [['i<u32(g.misc.x);i++){ let l=lights[i];', () => 'i<select(u32(g.misc.x),0u,g.fwd.w>.95&&m!=16u);i++){ let l=lights[i];']]);
