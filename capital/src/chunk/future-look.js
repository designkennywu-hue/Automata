// New surfaces for the Canopy biome, added to the shared shader when the city page is built. Nothing else uses these numbers.
// screen: a moving advert on the big faces of a box, or all round a drum. Its seed picks the advert; its colour tints it (white = free choice).
// mech: a wall of layered panels, ducts, vents and small windows on its own colour, for anything from a 1 m box to a 400 m tower.
// armor: heavy stained plate with bolted seams, for the Garrison wall and its machines.
export const MATS = { screen: 7 + 128, mech: 2 + 64 + 128, armor: 1 + 64 + 128 };

const FUNCS = /* wgsl */`
fn small3(b:vec3f)->f32{ return min(b.x,min(b.y,b.z)); }
// Cover of a joint of half width w at distance d from it; far away it thins to its average.
fn seam(d:f32,w:f32,fw:f32)->f32{ let k=max(fw,.0005); return clamp((w-d)/k+.5,0.,1.)*min(1.,2.*w/k+.08); }
// One made-up letter: up to nine strokes on a small frame. q runs 0..1 across it.
fn glyph(q:vec2f,s:f32,k:f32)->f32{ let u=(q-.5)*vec2f(2.5,2.3); var d=9.; for(var i=0;i<3;i++){ let c=f32(i)-1.; let a=hash(s*7.1+c*3.3); let b=hash(s*3.9+c*5.7+2.);
    if(a>.28){ let half=select(.86,.45,a>.75); d=min(d,max(abs(u.y-c*.8),abs(u.x-select(0.,.42*sign(b-.5),a>.75))-half)); }
    if(b>.42){ let half=select(.92,.48,b>.78); d=min(d,max(abs(u.x-c*.76),abs(u.y-select(0.,.44*sign(a-.5),b>.78))-half)); } }
  return clamp((.15-d)/max(k*2.4,.01)+.5,0.,1.); }
// Lines of letters. p is in line heights from the top left, size the block's width and number of lines.
fn lines(p:vec2f,size:vec2f,s:f32,k:f32)->f32{ if(any(p<vec2f(0.))||any(p>size)){return 0.;} let y=floor(p.y); let len=size.x*(.55+.45*hash(y*1.7+s*31.)); let g=vec2f(p.x/.78,fract(p.y)/.74); let x=floor(g.x); if(g.y>1.||(x+1.)*.78>len||hash2(vec2f(x,y)+s*17.)<.15){return 0.;} return mix(glyph(vec2f(fract(g.x)*1.12-.06,1.-g.y),hash2(vec2f(x*1.3,y*2.1)+s*53.),k),.40,smoothstep(.16,.42,k)); }
fn paint(p:vec2f,z:f32)->vec4f{ return textureSampleLevel(nt,ns,vec3f(p,z),0.); }
// One advert. P: place on the screen from the bottom left, with the short side 1 long; A: the screen's size in the same units; px: a pixel there.
fn advert(P:vec2f,A:vec2f,s:f32,t:f32,px:f32)->vec3f{
  let pick=floor(hash(s*3.71+.2)*7.); let kind=hash(s*8.13+.7); let r1=hash(s*5.3+1.1); let r2=hash(s*9.7+3.3); let r3=hash(s*2.9+6.1);
  var a=vec3f(.10,.025,.42); var b=vec3f(.80,.09,.78); var c=vec3f(.06,.60,1.); var w=vec3f(1.,.86,1.); // violet, pink, cyan
  if(pick==1.){a=vec3f(.70,.10,.015);b=vec3f(1.,.36,.03);c=vec3f(1.,.74,.10);w=vec3f(1.,.95,.78);} if(pick==2.){a=vec3f(.01,.12,.26);b=vec3f(.02,.50,.62);c=vec3f(1.,.20,.42);w=vec3f(.80,1.,.98);} if(pick==3.){a=vec3f(1.,.62,.02);b=vec3f(1.,.80,.12);c=vec3f(.045,.03,.06);w=vec3f(.05,.035,.05);}
  if(pick==4.){a=vec3f(.95,.22,.20);b=vec3f(1.,.55,.36);c=vec3f(.16,.12,.62);w=vec3f(1.,.92,.84);} if(pick==5.){a=vec3f(.80,.86,.92);b=vec3f(.62,.78,.95);c=vec3f(.90,.07,.12);w=vec3f(.06,.05,.12);} if(pick==6.){a=vec3f(.03,.02,.10);b=vec3f(.42,.04,.50);c=vec3f(1.,.42,.06);w=vec3f(1.,.80,.92);}
  // colour fields laid on with long strokes that drift
  let an=(r1-.5)*2.4; let q=vec2f(P.x*cos(an)-P.y*sin(an),P.x*sin(an)+P.y*cos(an)); let W=paint(q*.11+vec2f(t*.0016,0.),s*7.3+t*.0021); let fine=1.-smoothstep(.006,.03,px);
  let f1=paint(vec2f(q.x*.10+W.x*.12,q.y*.22+W.y*.10),s*3.1+.3+t*.0014).x; let br=paint(vec2f(q.x*.32+W.z*.05,q.y*1.9+W.x*.16),s*5.7+t*.0009); let f2=f1*.6+W.y*.4+(br.x-.5)*.34; let go=P.y/A.y+(r2-.5)*.4;
  var col=mix(a,b,smoothstep(.30,.66,f2+(go-.5)*.5)); col=mix(col,c,smoothstep(.55,.60,W.z*.55+br.y*.45+(P.x/A.x-.5)*(r3-.5)*.5)*.9); col=mix(col,mix(w,b,.25),smoothstep(.60,.64,f1*.45+br.z*.55)*.8); col*=1.+(br.w-.5)*.55*fine;
  // loose dabs of paint on top
  for(var i=0;i<2;i++){ let wild=select(0.,1.,kind>=.84); let z=1.-.45*f32(i); let ds=vec2f(.17,.034)*z; let qd=q+f32(i)*3.7+(br.xy-.5)*.02*wild; let dg=vec2f(qd.x/ds.x+floor(qd.y/ds.y)*.37,qd.y/ds.y); let di=floor(dg); let dh=hash2(di+s*61.+f32(i)*9.); let df=fract(dg)-.5; let dab=step(.86+.06*f32(i)-.20*wild,dh+.35*(f1-.5)+.25*(W.y-.5))*smoothstep(.5,.40,abs(df.x)+.1*(br.x-.5))*smoothstep(.5,.34,abs(df.y))*(1.-smoothstep(.008,.022,px)); let d3=fract(dh*37.); col=mix(col,select(select(b,c,d3>.35),w,d3>.7),dab*.8); }
  // a sweep of light crosses now and then
  let sw=fract(t*.045+r3)*2.4-.7; col+=mix(c,vec3f(1.),.5)*.30*smoothstep(.22,0.,abs((P.x/A.x+P.y/A.y*.35)-sw));
  let tall=A.y>A.x*1.25; let slim=A.y>A.x*3.4||A.x>A.y*3.4; let k=px;
  if(slim){ // a shop sign: one row or one column of big letters
    let along=select(P.x,A.y-P.y,A.y>A.x); let across=select(P.y,P.x,A.y>A.x); let n=max(max(A.x,A.y)-.5,1.); let cell=vec2f(select(along-.25,across-.12,A.y>A.x)/select(.86,.76,A.y>A.x),select(across-.14,along-.25,A.y>A.x)/select(.72,.94,A.y>A.x)); let id=floor(select(cell.x,cell.y,A.y>A.x));
    let inb=step(0.,along-.25)*step(along,n+.1)*step(hash(id*1.9+s*41.),.84); let lp=select(vec2f(fract(cell.x)*1.15-.07,cell.y),vec2f(cell.x,1.-fract(cell.y)*1.15+.07),A.y>A.x); let g=select(0.,glyph(lp,hash(id*2.3+s*19.),k*1.3),all(lp>vec2f(-.05))&&all(lp<vec2f(1.05)));
    col=mix(mix(col,a,.55),select(w,c,r2>.7&&pick!=3.),mix(g,.36,smoothstep(.10,.30,k))*inb); return col; }
  let mid=vec2f(select(A.x*(.30+.4*step(.5,r1)),A.x*(.42+.16*r1),tall),select(.0,A.y*.10,tall)); let big=select(1.,min(A.x,A.y*.62),tall); let u=(P-mid)/big; let aa=max(k/big,.004)*1.2; var body=9.; var lit=u.x; var marks=vec2f(0.);
  if(kind<.40){ // a face and shoulders, in a few flat strokes
    let way=sign(r2-.5); let wob=(paint(u*.35,s*4.+t*.001).xy-.5)*.07; let v=u+wob-vec2f(0.,.02*sin(t*.35+s*9.)); let f=v-vec2f(0.,.56); let face=length(f*vec2f(1.28,1.)-vec2f(0.,-.02))-.225; let jaw=length((f-vec2f(way*.02,-.13))*vec2f(1.5,1.))-.15; let head=min(face,jaw); let neck=max(abs(v.x+way*.02)-.095,abs(v.y-.26)-.14); let sh=length(vec2f(max(abs(v.x)-.26,0.),max(v.y-.02,0.)))-.15;
    let curl=(paint(u*vec2f(.9,.5)+s,s*2.+t*.002).x-.5)*.22; let hair=min(length((f-vec2f(-way*.06,.07))*vec2f(1.05,1.))-.29,select(9.,max(abs(f.x+way*.10)-.24,abs(f.y+.16)-.26),r3>.45))+curl; col=mix(col,mix(a*.22,c*.45,smoothstep(.0,.5,f.y+f.x*way+curl*2.)),smoothstep(aa,-aa,hair)*.96);
    let fringe=f.y-.10-way*f.x*.55+curl*.8; body=min(max(head,fringe-.02),min(neck,sh)); lit=f.x*way+.02+.10*step(v.y,.22);
    let ey=(f-vec2f(way*.035,.0))*vec2f(1.,1.); let eyes=max(abs(abs(ey.x)-.092)-.045,abs(ey.y+.012*cos(ey.x*30.))-.012); let brow=max(abs(abs(ey.x)-.095)-.058,abs(ey.y-.052)-.009); let lips=length((f-vec2f(way*.035,-.165))*vec2f(1.,2.7))-.052; let nose=max(abs(f.x-way*(.045-.12*(f.y+.05)))-.006,abs(f.y+.055)-.04); marks=vec2f(smoothstep(aa,-aa,min(min(eyes,brow),nose)),smoothstep(aa,-aa,lips)); }
  else if(kind<.54){ // a bottle, turning slowly in the light
    let v=vec2f(u.x-.0,u.y-.05); let base=length(max(abs(v-vec2f(0.,.28))-vec2f(.13,.24),vec2f(0.)))-.05; let nk=max(abs(v.x)-.055,abs(v.y-.62)-.10); let cap=max(abs(v.x)-.075,abs(v.y-.75)-.05); body=min(min(base,nk),cap); lit=v.x+.05*sin(t*.3); let label=step(abs(v.y-.27),.12); body=min(body,9.); col=mix(col,w,smoothstep(.55,.0,length(v-vec2f(0.,.4)))*.45); lit+=label*.0; }
  else if(kind<.70){ // rings and a sun
    let v=u-vec2f(0.,.48); let r=length(v); let R=.30+.02*sin(t*.25+s*7.); body=r-R; col=mix(col,w,smoothstep(aa,-aa,abs(r-R*1.28)-.012)+.7*smoothstep(aa,-aa,abs(r-R*1.5)-.006)); lit=v.x*.7+v.y*.7; }
  else if(kind<.84){ // a skyline in front of a low sun
    let v=vec2f(P.x,P.y-A.y*.02); let so=length(P-vec2f(A.x*(.3+.4*r1),A.y*.46))-.24; col=mix(col,mix(w,c,.25),smoothstep(aa,-aa,so)); for(var i=0;i<3;i++){ let z=f32(i); let bw=.17-.035*z; let x=v.x/bw+z*7.3+s*31.+t*.006*(z+1.); let hh=hash(floor(x)*2.7+z*5.+s*3.); let top=A.y*(.50-.12*z)*(.45+.75*hh)+.05*step(abs(fract(x)-.5),.18); let ins=smoothstep(aa,-aa,v.y-top); let wi=step(.80,hash2(floor(vec2f(x*6.,v.y/.022))+z*9.))*step(.35,fract(v.y/.022))*(1.-smoothstep(.004,.014,px)); col=mix(col,mix(mix(b,a*.3,.35+.3*z),select(w,c,hh>.5),wi*.6),ins*.96); } }
  let inside=smoothstep(aa,-aa,body); if(inside>0.){ let g=paint(u*vec2f(.35,.5)+W.xy*.1,s*11.+t*.002); var bc=mix(c,b,smoothstep(-.18,.2,lit+(g.x-.5)*.6)); bc=mix(bc,w,smoothstep(.10,.16,lit+(g.y-.5)*.35)); bc=mix(bc,a*.35,smoothstep(-.06,-.20,lit+(g.z-.5)*.4)); bc=mix(bc,a*.18,marks.x*.92); bc=mix(bc,mix(c,vec3f(.8,.03,.08),.5),marks.y*.9); col=mix(col,bc,inside*.95); }
  // letters: a headline, and small print
  let hl=select(A.y*.17,A.x*(.17+.10*r3),tall); let tw=select(A.x*.46,A.x*.88,tall); let at=vec2f(select(select(A.x*.05,A.x*.50,r1<.5),A.x*.07,tall),select(A.y*.90,A.y*.955,tall)); let hp=vec2f(P.x-at.x,at.y-P.y)/hl; let ink=select(w,mix(w,c,.85),r2>.72);
  { let ce=vec2f(tw*.42,hl*.9); let away=max(abs(vec2f(P.x-at.x,at.y-P.y)-ce)-ce*.7,vec2f(0.))/hl; col=mix(col,a*.75,.55*smoothstep(1.1,0.,length(away))); }
  var tx=lines(hp,vec2f(tw/hl,select(2.,1.+step(.5,r2),tall)),s,k/hl*1.4); if(kind>=.84){ tx=max(tx,lines(vec2f(P.x-at.x,at.y-hl*2.3-P.y)/(hl*1.25),vec2f(tw/hl/1.25,select(2.,floor(A.y*.6/hl/1.25),tall)),s+4.,k/hl)); }
  let quiet=kind>=.70&&kind<.84; let sl=hl*.24; let sp=vec2f(P.x-at.x,select(A.y*.32,A.y*.085+sl*1.2,tall)-P.y)/sl; tx=max(tx,lines(sp,vec2f(tw/sl*.8,select(5.,3.,tall)),s+9.,k/sl*1.4)*select(.9,0.,quiet));
  let plate=select(0.,1.,r3>.55&&!quiet)*step(sp.x,tw/sl*.85)*step(-.4,sp.x)*step(-.4,sp.y)*step(sp.y,select(5.2,3.2,tall)); col=mix(col,a*.45,plate*.7);
  return mix(col,ink,clamp(tx,0.,1.)); }
`;
// Where a point is on a wall, measured round the shape, so one pattern runs right round drums and eight-sided towers.
const PLACE = /* wgsl */`
  let mech=m==2u&&rawc&&ribc; let scrn=m==7u&&ribc&&!rawc; let pn=normalize(o.ln.xz/max(I.b.xz,vec2f(.001))+vec2f(1e-6,0.)); let mu=o.l.x*pn.y-o.l.z*pn.x+select(0.,atan2(pn.x,pn.y)*(I.b.x+I.b.z)*.25,(f&16u)!=0u); let mfw=vec2f(min(fwidth(mu),fwidth(o.l.x)+fwidth(o.l.z)),max(fwidth(o.l.y),.0001));`;
const SCREEN = /* wgsl */`else if(scrn){ // a screen: casing, bezel, and the advert behind a grid of lamps
    let drum=(f&16u)!=0u; let blade=I.b.x<I.b.z; let wide=select(max(I.b.x,I.b.z),1.5708*(I.b.x+I.b.z),drum); let tall=I.b.y; let face=select(select(an.z,an.x,blade)>.6,!up,drum); let T=vec2f(mu+wide*.5,o.l.y); let lo=min(wide,tall); let px=max(mfw.x,mfw.y);
    let bz=clamp(lo*.022,.03,.32); let e=min(select(min(T.x,wide-T.x),9.,drum),min(T.y,tall-T.y)); let on=clamp((e-bz)/max(px,.0005)+.5,0.,1.); col=vec3f(.030,.032,.036)*(1.+.8*smoothstep(bz*.45,0.,e)); rough=.5; h=0.;
    if(face&&on>0.){ let day=g.fwd.w; let t=g.eye.w; let pit=clamp(lo/110.,.022,.11); let near=1.-smoothstep(.22,.5,px/pit); let Q=mix(T,(floor(T/pit)+.5)*pit,near);
      // two adverts take turns; the change is a quick ragged wipe
      let beat=t/(9.+9.*hash(seed*77.))+seed*13.; let turn=floor(beat); let ph=fract(beat); let edge=ph*26.; let row=hash2(vec2f(floor(T.y/lo*14.),turn)); let other=((i32(turn)&1)==1)!=(edge<1.&&row>edge); let s=fract(seed*.731+select(.137,.659,other));
      var c=advert((Q-bz)/(lo-2.*bz),vec2f(wide-2.*bz,tall-2.*bz)/(lo-2.*bz),s,t,px/lo);
      let hi=max(I.c.r,max(I.c.g,I.c.b)); let sat=(hi-min(I.c.r,min(I.c.g,I.c.b)))/max(hi,.001); let lum=dot(c,vec3f(.25,.6,.15)); c=mix(c,(lum*.8+.12)*I.c.rgb/max(hi,.001)*1.5,sat*.45);
      let tileN=floor(T/clamp(lo/6.,.5,2.4)); let ms=clamp(lo/6.,.5,2.4); let cut=max(ln(T.x,ms,.02,mfw.x),ln(T.y,ms,.02,mfw.y))*(1.-smoothstep(.02,.12,px)); let led=mix(1.,1.75*smoothstep(.52,.20,length(fract(T/pit)-.5)),near*.75);
      c*=led*(1.-.55*cut)*(.95+.10*hash2(tileN+seed*9.))*(.97+.03*sin(T.y/lo*9.-t*1.7)); em=c*mix(1.45,1.15,day)*on; col=mix(col,vec3f(.016),on); rough=.42; } }
  `;
const MECH = /* wgsl */`if(mech){ // sci-fi wall: big bays cut again and again into plates, each plate one of a few kinds
    let H=select(I.b.y,I.b.z,up); let W=select(select(select(I.b.x,I.b.z,an.x>.6),1.5708*(I.b.x+I.b.z),(f&16u)!=0u),I.b.x,up); let q=select(vec2f(mu+W*.5,o.l.y),o.l.xz+I.b.xz*.5,up); let pw=select(mfw,vec2f(fwL.x,fwL.z),up); let px=max(pw.x,pw.y); let hs=seed*97.+floor(pn.x*2.2+.5)*3.7+floor(pn.y*2.2+.5)*11.3+select(0.,29.,up);
    let small=min(W,H); let pm=clamp(small/9.,.32,1.7); let rw=select(clamp(H/9.,4.,30.),clamp(small/3.,3.,16.),up)*(.8+.45*hash(hs)); let A=W/max(round(W/rw),1.); let nA=max(round(W/rw),1.); var cx=clamp(floor(q.x/A),0.,nA-1.); let bl=select(0.,(hash(cx*3.3+hs)-.5)*.62*A,cx>0.); let br=select(0.,(hash(cx*3.3+3.3+hs)-.5)*.62*A,cx<nA-1.); if(q.x<cx*A+bl){cx-=1.;}else if(q.x>=(cx+1.)*A+br){cx+=1.;} // bays of uneven width
    let x0=cx*A+select(0.,(hash(cx*3.3+hs)-.5)*.62*A,cx>0.); let x1=(cx+1.)*A+select(0.,(hash(cx*3.3+3.3+hs)-.5)*.62*A,cx<nA-1.); let hc=hash2(vec2f(cx,hs)); let B=H/max(round(H/(A*(1.1+1.5*hc))),1.); let cy=floor(min(q.y,H-.001)/B); let c0=vec2f(x0,cy*B); let s0=vec2f(x1-x0,B); let hid=hash2(vec2f(cx*1.7+3.,cy*2.3)+hs); let slot=!up&&nA>2.&&s0.x<A*1.05&&hash(hc*91.+1.)<.34; let calm=!slot&&hash(hid*47.+3.)<.36; let homes=slot||(!calm&&hash(hid*29.+5.)<.38);
    var lo=c0; var sz=s0; var id=hid; for(var i=0;i<6;i++){ if(max(sz.x,sz.y)<pm*2.6||(i>1&&hash(id*71.3+f32(i))<select(.16,.55,calm))){break;} let r=mix(.26,.74,hash(id*43.7+1.)); var side=0.; if(sz.x*2.1>sz.y&&sz.x>pm*1.5){ side=step(r*sz.x,q.x-lo.x); lo.x+=side*r*sz.x; sz.x*=mix(r,1.-r,side); }else{ side=step(r*sz.y,q.y-lo.y); lo.y+=side*r*sz.y; sz.y*=mix(r,1.-r,side); } id=hash(id*57.1+side*3.7+f32(i)*.9); }
    let lp=q-lo; let d=min(lp,sz-lp); let e=min(d.x,d.y); let dm=min(q-c0,c0+s0-q); let em0=min(dm.x,dm.y); let ms=min(sz.x,sz.y); let k=1.-smoothstep(.22,.85,px/ms); let k0=1.-smoothstep(.3,1.,px/A); let near=1.-smoothstep(.015,.07,px); let t1=hash(id*31.7+2.); let t2=hash(id*17.3+5.); let t3=hash(id*23.9+8.); let above=sz.y-lp.y;
    let base=I.c.rgb*mix(vec3f(1.),tc,.45); let orange=base.r>base.b*2.4; let accent=select(vec3f(.62,.19,.025),vec3f(.10,.11,.125),orange);
    // tone: bay by bay, then plate by plate; a few plates are bare primer or nearly black
    col=base*(.70+.42*big+.22*(mid-.5))*mix(1.,.80+.40*hid,k0)*mix(1.,.80+.42*t2,k)*mix(vec3f(1.),mix(vec3f(1.07,1.,.90),vec3f(.92,1.,1.10),t3),.7*k); if(t3>.94){ col=mix(col,vec3f(.40,.385,.35)*(.8+.4*mid),.6*k); } if(t3<.07){ col*=1.-.5*k; }
    let sunk=select(0.,1.,slot||(hash(hid*61.+4.)<.14&&!up)); col*=1.-.38*sunk*k0; col*=1.-sunk*k0*.45*max(smoothstep(B*.16+.5,0.,c0.y+B-q.y)*select(1.,0.,slot),smoothstep(s0.x*.22,0.,dm.x));
    rough=.56+.16*t2+.1*(mid-.5); metal=.12; let jw=clamp(pm*.045,.016,.07); let jM=clamp(A*.016,.03,.30); let bev=smoothstep(0.,jw*2.6+px,e-jw); h=bev*(.025+.06*t2)*min(1.,pm)+fine*.012+mid*.03;
    let inn=e-clamp(ms*.10,.05,.5); let in1=clamp(inn/max(px,.0005)+.5,0.,1.); var ty=select(t1,t1*.55,ms<pm*.8); if(calm&&ty>.40){ty*=.42;} if(ty>.76&&!homes){ty=(ty-.76)*2.6;} if(slot&&ty<.30&&ms>pm){ty=.9;} if(homes&&!slot&&ty>.53&&ty<.62){ty=.9;}
    if(ty>.40&&ty<=.53){ // sunken bay with machinery
      let g=lp/vec2f(pm*.62,pm*.40); let gi=floor(g); let gh=hash2(gi+id*77.); let gf=abs(fract(g)-.5); let gk=1.-smoothstep(.15,.6,px/(pm*.4)); let block=smoothstep(.47,.38,max(gf.x,gf.y))*step(.35,gh); col*=1.-in1*mix(.56,mix(.72,.30+.3*gh,block),gk); col*=1.-.55*in1*smoothstep(clamp(sz.y*.3,.2,2.2),0.,above-clamp(ms*.10,.05,.5)); h-=in1*(.22-block*.12*gk); }
    else if(ty>.53&&ty<=.66){ // upright ducts side by side
      let per=sz.x/max(round(sz.x/(pm*.62)),1.); let x=abs(fract(lp.x/per)-.5)*2.; let rk=1.-smoothstep(.2,.7,px/per); let tube=sqrt(max(1.-x*x,0.)); let band=ln(lp.y,pm*2.7,.12*pm,pw.y); col*=mix(.80,.38+.66*tube,rk)*(1.+.25*band); h+=tube*per*.36*rk+band*.03; }
    else if(ty>.66&&ty<=.76){ // vent slats
      let per=clamp(pm*.24,.10,.36); let y=fract(lp.y/per); let vk=1.-smoothstep(.2,.7,px/per); col*=1.-in1*(1.-mix(.52,mix(.22,.86,smoothstep(.15,.85,y)),vk)); h+=in1*(y*per*.5*vk-.08); }
    else if(ty>.76&&!up){ // small windows in strips, a few of them lit
      let g=vec2f(sz.x/max(round(sz.x/(pm*.80)),1.),sz.y/max(round(sz.y/(pm*1.25)),1.)); let u=lp/g; let gi=floor(u); let fr=abs(fract(u)-.5); let hw=vec2f(.40,.25); let a=max(pw/g,vec2f(.002)); let cc=clamp((hw-fr)/a+.5,vec2f(0.),vec2f(1.)); let soft=smoothstep(.35,1.2,max(a.x,a.y)); let win=mix(cc.x*cc.y,hw.x*hw.y*4.,soft); let r=hash2(gi+id*91.); let row=hash(gi.y*3.1+id*37.); let lit=mix(step(.86,r)+step(.92,row)*step(.3,r),.13,soft); let room=mix(mix(.35,1.25,smoothstep(.2,.95,fract(u.y)))*(1.-.6*step(.5,hash(r*61.))*step(fract(u.y),.52))*(1.-.7*near*step(abs(fract(u.x*2.)-.5),.03)),.8,smoothstep(.1,.4,max(a.x,a.y))); let wc=mix(mix(vec3f(1.,.44,.12),vec3f(1.,.74,.42),hash(r*9.)),vec3f(1.,.56,.24),soft);
      col*=1.-.16*in1; col=mix(col,vec3f(.026,.034,.042),win); rough=mix(rough,.16,win*(1.-soft)); h-=win*.10*(1.-soft); em+=wc*win*min(lit,1.)*room*(.6+1.3*hash(r*5.+1.))*lamp; }
    else if(ty<.16){ // a hatch let into a plain plate
      let hd=e-ms*.22; let hl=seam(abs(hd),jw*.6,px)*k; col*=1.-.45*hl; h-=hl*.03; if(near>0.){ let bo=length(d-ms*.22-.16*pm); col*=1.-.35*near*smoothstep(.05*pm,.03*pm,bo); } }
    // joints, worn upper edges, bolts
    let j=seam(e,jw,px)*k; let J=seam(em0,jM,px); col*=1.-.62*max(j,J*.9); h-=max(j*.05,J*.22); let worn=near*smoothstep(jw*1.8,0.,abs(e-jw*2.4))*smoothstep(.45,.70,n2.x*.5+n1.y*.5); col=mix(col,col*1.5+.03,worn*.6); col*=1.-.4*near*smoothstep(.030,.018,length(d-vec2f(jw+.09)))*step(.8,ms);
    if(!up){
      // pipes that run the whole height of a bay, with collars, and their shade beside them
      if(W>3.&&hash(hc*39.+1.)<.62){ let rr=clamp(A*.016,.05,.34)*(.7+.7*hash(hc*13.)); let n=1.+floor(hash(hc*7.)*3.); let px0=q.x-x0-(.12+.5*hash(hc*51.))*s0.x; let i=clamp(floor(px0/(rr*2.5)+.5),0.,n-1.); let x=(px0-i*rr*2.5)/rr; let on=clamp((1.-abs(x))*rr/max(pw.x,.0005)+.5,0.,1.)*min(1.,rr*2./max(pw.x,.0005)); let shade=smoothstep(rr*2.6,0.,abs(px0-(n-1.)*rr*1.25)-(n-1.)*rr*1.25-rr); col*=1.-.42*shade; let tube=sqrt(max(1.-x*x,0.)); let col2=ln(q.y+hc*7.,max(rr*17.,2.),rr*1.1,pw.y); let pc=select(base*(.75+.5*hash(hc*3.+i)),accent*.9,hash(hc*21.+i)<.30); col=mix(col,pc*(.45+.68*tube)*(1.-.35*col2),on); h=mix(h,.10+tube*rr*.8+col2*.05,on); em*=1.-on; rough=mix(rough,.5,on); }
      // thin painted stripes along some bays
      if(hash(hid*19.+7.)<.30){ let o1=jM+A*.035; let sw=clamp(A*.008,.025,.14); let dx=select(q.x-c0.x,c0.x+s0.x-q.x,hid>.5); let st1=select(seam(abs(dx-o1),sw,px),seam(abs(q.y-c0.y-o1*2.),sw*1.3,px),hash(hid*83.)<.35); col=mix(col,accent*(.7+.5*mid),st1*.88); }
      // lamps too small to be windows
      { let g=vec2f(3.9,3.1)*clamp(small/14.,.5,1.3); let u=q/g; let gi=floor(u); let r=hash2(gi*1.37+hs); if(r<.10){ let r2=hash(r*311.); let c=(vec2f(.2+.6*r2,.2+.6*hash(r*97.))-fract(u))*g; let hw=vec2f(.13,.055)*select(vec2f(1.),vec2f(.5,3.),r2>.6)+px*.45; let on=clamp((hw.x-abs(c.x))/px+.5,0.,1.)*clamp((hw.y-abs(c.y))/px+.5,0.,1.); em+=mix(vec3f(1.,.36,.07),vec3f(1.,.80,.52),step(.7,r2))*on*2.6*lamp*(1.-smoothstep(.35,1.1,px)*.8); } }
      // grime: long runs from the sky side, drips under plate tops, dirt at the foot
      let run=smoothstep(.44,.76,st.x*.4+st.z*.35+st.w*.25)*smoothstep(.25,.7,n0.y*.6+n1.x*.4); let dr=textureSampleLevel(nt,ns,vec3f(mu/2.3+hs,o.l.y/61.,.4),0.); let drip=smoothstep(.52,.74,dr.x*.6+dr.y*.4)*exp(-above/(1.+sz.y*.35))*k; col*=1.-.34*run-.30*drip; col=mix(col,col*vec3f(1.30,.86,.55),smoothstep(.56,.76,dr.z*.5+n1.z*.5)*.5*k); col*=1.-.30*smoothstep(min(H*.3,5.),0.,o.l.y)*mid; rough+=.12*run; }
    else { col=mix(col*.88,vec3f(dot(col,vec3f(.33)))*vec3f(1.04,1.,.94),.25+.3*smoothstep(.4,.7,n1.y)); col*=1.-.30*smoothstep(.5,.75,n0.w*.5+n1.w*.5); rough=max(rough,.7); metal=0.; }
    rough=clamp(rough,.14,.9);
  } else `;
// heavy plate for walls and war machines: courses of big plates, bolted seams, worn edges and long rust runs; no windows
const ARMOR = /* wgsl */`if(m==1u&&rawc&&ribc){
    let H=select(I.b.y,I.b.z,up); let W=select(select(select(I.b.x,I.b.z,an.x>.6),1.5708*(I.b.x+I.b.z),(f&16u)!=0u),I.b.x,up); let q=select(vec2f(mu+W*.5,o.l.y),o.l.xz+I.b.xz*.5,up); let pw=select(mfw,vec2f(fwL.x,fwL.z),up); let px=max(pw.x,pw.y); let hs=seed*97.+floor(pn.x*2.2+.5)*3.7+floor(pn.y*2.2+.5)*11.3+select(0.,29.,up);
    // courses of uneven height, each cut into plates of its own length
    let c0=clamp(min(W*.6,H*.36),.5,13.); let nr=max(round(H/c0),1.); let ch=H/nr; let row=clamp(floor(q.y/ch),0.,nr-1.); let r1=hash(row*3.7+hs); let np=max(round(W/(ch*(1.5+2.4*r1))),1.); let cw=W/np; let shift=select(0.,r1*cw,np>1.5); let qx=q.x+shift; let ix=floor(qx/cw); let id=hash2(vec2f(ix*1.9+3.,row*2.7)+hs); let lp=vec2f(qx-ix*cw,q.y-row*ch); let sz=vec2f(cw,ch); let d=min(lp,sz-lp); let e=min(d.x,d.y); let above=ch-lp.y; let t2=hash(id*31.+2.); let t3=hash(id*17.+5.);
    let k=1.-smoothstep(.25,.9,px/ch); let near=1.-smoothstep(.015,.08,px); let base=I.c.rgb*mix(vec3f(1.),tc,.4); let jw=clamp(ch*.012,.012,.09);
    col=base*(.62+.62*big+.34*(mid-.5))*mix(1.,.78+.44*t2,k)*mix(vec3f(1.),mix(vec3f(1.09,1.,.90),vec3f(.92,1.,1.09),t3),.7*k); rough=.52+.20*t2+.14*(mid-.5); metal=.22; h=fine*.014+mid*.03+smoothstep(0.,jw*3.+px,e-jw)*(.03+.05*t2)*min(ch*.4,1.);
    // some plates carry a second, bolted plate, a sunken panel, or upright stiffening ribs
    let inn=e-clamp(ch*.13,.06,.7); let in1=clamp(inn/max(px,.0005)+.5,0.,1.); let kind=hash(id*53.+9.); let il=seam(abs(inn),jw*.7,px)*k;
    if(kind<.20){ col*=mix(1.,1.16,in1*k); h+=in1*.09; col*=1.-.5*il; } else if(kind<.34&&!up){ col*=1.-.42*in1*k*(1.-.35*smoothstep(ch*.5,0.,lp.y)); col*=1.-.4*in1*k*smoothstep(ch*.28,0.,above-clamp(ch*.13,.06,.7)); h-=in1*.16; } else if(kind<.50&&!up){ let per=cw/max(round(cw/(ch*.42)),1.); let x=abs(fract(lp.x/per)-.5)*per; let rib=clamp((ch*.05-x)/max(pw.x,.0005)+.5,0.,1.)*k; let sh=smoothstep(ch*.17,0.,x-ch*.05)*k; col*=1.-.34*sh*(1.-rib); col*=1.+.16*rib; h+=rib*.12; } else if(kind>.93){ let sy=fract(lp.y/clamp(ch*.07,.12,.5)); let vk=1.-smoothstep(.2,.7,px/clamp(ch*.07,.12,.5)); col*=1.-in1*(1.-mix(.5,mix(.18,.9,smoothstep(.15,.85,sy)),vk)); h+=in1*sy*.06*vk; }
    // seams, bolts beside them, bare metal along the upper edges
    let j=seam(e,jw,px)*k; col*=1.-.70*j; h-=j*.07; let bp=clamp(ch*.10,.28,1.1); let bo=vec2f(abs(fract(q.x/bp)-.5)*bp,abs(fract(q.y/bp)-.5)*bp); let bd=min(length(vec2f(bo.x,d.y-jw-bp*.22)),length(vec2f(bo.y,d.x-jw-bp*.22))); let br=bp*.085; let bk=(1.-smoothstep(.25,.9,px/br)); let bolt=smoothstep(br*1.15,br*.85,bd)*bk; col=mix(col,col*1.35+.012,bolt*.8); col*=1.-.4*bk*smoothstep(br*1.9,br*1.1,bd)*(1.-bolt); h+=bolt*.03;
    let wear=smoothstep(.40,.66,n2.x*.45+n1.y*.55)*k; let lip=smoothstep(jw*3.2+px,0.,abs(e-jw*2.)); col=mix(col,col*1.7+vec3f(.045,.047,.05),lip*wear*.75); let end=min(min(q.x,W-q.x),min(q.y,H-q.y)); let ew=clamp(small3(I.b.xyz)*.012,.02,.35); col=mix(col,col*1.9+vec3f(.06,.062,.064),smoothstep(ew*1.6+px,0.,end)*mix(.45,smoothstep(.34,.62,n1.x*.5+n2.y*.5),near)*.75);
    let scr=textureSampleLevel(nt,ns,vec3f(q.x/3.1+q.y/1.9+hs,q.y/27.+q.x/19.,.7),0.); col*=1.+.24*near*(smoothstep(.62,.80,scr.x)-smoothstep(.62,.80,scr.y));
    if(!up){ // rust starts at seams and runs down with the rain; soot gathers under ledges
      let dr=textureSampleLevel(nt,ns,vec3f(q.x/clamp(ch*.55,.8,7.)+hs,q.y/(ch*9.),.4),0.); let gate=smoothstep(.40,.66,st.x*.45+st.z*.35+n1.z*.2); let drip=smoothstep(.50,.74,dr.x*.6+dr.y*.4)*exp(-above/(ch*(.25+.9*t3))); let ru=clamp(drip*(.35+.9*gate)+.55*gate*smoothstep(.60,.78,dr.z*.6+n2.y*.4),0.,1.)*mix(.5,1.,k)*mix(.25,1.,smoothstep(1.,7.,min(W,H))); let hue=mix(vec3f(.30,.095,.028),vec3f(.13,.052,.026),n1.x); col=mix(col,hue*(.35+1.1*dot(base,vec3f(.33))/.12*.5),ru*.62); rough=mix(rough,.9,ru*.7); metal*=1.-ru;
      let run=smoothstep(.46,.78,st.x*.4+st.z*.35+st.w*.25); col*=1.-.42*run; col*=1.-.30*smoothstep(min(H*.25,14.),0.,H-q.y)*smoothstep(.3,.6,n0.y); col*=1.-.28*smoothstep(min(H*.2,9.),0.,q.y);
      // now and then a stencilled number, half worn away
      if(kind>=.50&&kind<.60&&cw>ch*1.4&&ch>1.2){ let th=ch*.30; let tx=lines(vec2f(lp.x-ch*.35,ch*.66-lp.y)/th,vec2f(3.9,1.),id*91.,px/th); col=mix(col,vec3f(.40,.39,.36),tx*k*.55*(1.-.7*smoothstep(.42,.62,n2.x*.5+n1.y*.5))); }
    } else { col=mix(col,vec3f(dot(col,vec3f(.33)))*vec3f(1.06,1.,.93)*1.08,.3); rough=max(rough,.62); col*=1.-.28*smoothstep(.5,.75,n0.w*.5+n1.w*.5); }
    rough=clamp(rough,.30,.92);
  } else `;
const swaps = [
  ['fn bump(n:vec3f,w:vec3f,h:f32,k:f32)->vec3f{', x => FUNCS + x],
  ['let far=select(max(fw.x,fw.y),max(f3w.x,max(f3w.y,f3w.z)),m==12u); let up=an.y>.6;', x => x + PLACE + ' let fwL=fwidth(o.l); let lamp=max(g.misc.z,.22);'],
  ['let early=m==1u||m==2u||m==3u||m==5u||m==9u; if(early){ col*=tc; }\n', x => x + '  ' + ARMOR.trimEnd() + ' ' + MECH.trimEnd() + ' '],
  ['} else if(m==7u){ em=I.c.rgb*seed*mix(1.,.22,g.fwd.w); col=vec3f(.02); rough=.4;', x => '} ' + SCREEN.trimEnd() + ' ' + x.slice(2)],
];
export function future(src) {
  for (const [find, make] of swaps) { if (src.split(find).length !== 2) throw new Error('future look: not found once: ' + find.slice(0, 60)); src = src.replace(find, () => make(find)); }
  return src;
}
