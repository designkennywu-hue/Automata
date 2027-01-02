// ---- detail: fronts, glass, paving and leaves, drawn from a few numbers on each wall
const tints=array<vec3f,16>(TINTS);
struct Skin{ c:vec3f, n:vec3f, k:f32 };
fn box1(x:f32,a:f32,b:f32,k:f32)->f32{ return clamp((x-a)/k+.5,0.,1.)*clamp((b-x)/k+.5,0.,1.); }
fn vn2(p:vec2f)->f32{ let i=floor(p); let f=p-i; let s=f*f*(3.-2.*f); return mix(mix(hash2(i),hash2(i+vec2f(1.,0.)),s.x),mix(hash2(i+vec2f(0.,1.)),hash2(i+vec2f(1.,1.)),s.x),s.y); }
fn joint(x:f32,per:f32,w:f32,k:f32)->f32{ let d=abs(fract(x/per-.5)-.5)*per; return clamp((w*.5+k*.5-d)/k,0.,1.)*min(1.,w/k+.2)*(1.-smoothstep(per*.3,per*.8,k)); }
fn unpack(id:u32)->vec3f{ let v=id-65536u; return pow(vec3f(f32((v>>10u)&31u),f32((v>>5u)&31u),f32(v&31u))/31.,vec3f(2.2)); }
// one shop seen through its window: back wall with shelves, side walls, floor, lit ceiling
fn room(p:vec2f,d:vec3f,unit:f32,seed:f32)->vec3f{
 let W=6.4; let D=4.6; let x=p.x-unit*W; let tb=D/max(d.z,.05); let ts=select(x/max(-d.x,1e-4),(W-x)/max(d.x,1e-4),d.x>0.); let tv=select(p.y/max(-d.y,1e-4),(3.5-p.y)/max(d.y,1e-4),d.y>0.); let t=min(tb,min(ts,tv)); let q=vec3f(x,p.y,0.)+d*t;
 let warm=mix(vec3f(1.,.80,.55),vec3f(.92,.95,1.),step(.62,hash(seed+3.))); let deep=1.-.10*q.z;
 var c=vec3f(.30,.25,.20);
 if(t==tb){ let g=vec2f(q.x/.62,q.y/.52); let h=hash2(floor(g)+seed*7.); let shelf=step(.16,fract(g.y))*step(.1,fract(g.x)); c=mix(vec3f(.16,.11,.07),mix(vec3f(.30,.22,.15),vec3f(.10+.34*h*h,.09+.26*fract(h*7.3),.08+.22*fract(h*13.7)),.8),shelf*step(q.y,2.7)); }
 else if(t==tv){ if(d.y>0.){ let g=fract(vec2f(q.x/1.6,q.z/1.5))-.5; c=vec3f(.34)+1.4*smoothstep(.17,.12,length(g)); } else { c=vec3f(.16,.115,.08); } }
 else { c=mix(vec3f(.27,.24,.20),vec3f(.19,.14,.11),step(.7,hash(seed+9.))); }
 // a counter and a few stands in the way
 let tc=1.7/max(d.z,.05); let s=vec3f(x,p.y,0.)+d*tc; let u=floor(s.x/1.6); if(tc<t && s.y>0. && s.y<.95+.4*hash(u+seed) && fract(s.x/1.6)<.7 && hash(u*3.+seed*5.)<.62){ let h=hash(u+seed*11.); c=vec3f(.12+.22*h,.10+.18*fract(h*5.),.09+.16*fract(h*9.)); }
 return c*warm*deep;
}
fn front(style:u32,tint:u32,seed:u32,u:f32,v:f32,w:vec3f,n:vec3f,E:vec3f,px:f32)->Skin{
 let base=tints[tint]; let sd=f32(seed); let T=cross(vec3f(0.,1.,0.),n); let d=vec3f(dot(E,T),E.y,max(-dot(E,n),.02)); let sun=vec3f(dot(g.sun.xyz,T),g.sun.y,dot(g.sun.xyz,n));
 let grime=vn2(vec2f(u*.35+sd*9.,v*.12))*.6+vn2(vec2f(u*1.9,v*.5+sd))*.4; var wall=base*(.90+.16*grime);
 if(style==12u){ let j=joint(v,.9,.03,px)+joint(u,2.4,.025,px); return Skin(wall*(1.-.25*min(j,1.))*(.86+.1*grime),n,0.); }
 if(style==24u){ let row=floor(v/.33); let f=fract(v/.33); let k=1.-smoothstep(.06,.25,px); let h=hash2(vec2f(row,floor(u/.25+.5*(row%2.)))); let up=normalize(vec3f(0.,1.,0.)-n*n.y+vec3f(0.,1e-4,0.)); let hump=sin(6.283*u/.25); return Skin(base*mix(.86,(.72+.34*h)*(.62+.38*smoothstep(0.,.25,f)),k)*(.88+.2*grime),normalize(n+k*(T*hump*.35-up*.12)),0.); }
 if(style==22u){ let h=hash(floor(u/.14)+sd*5.); let j=joint(u,.14,.02,px); return Skin(wall*mix(.9,(.75+.4*h)*(1.-.7*j),1.-smoothstep(.05,.2,px)),n,0.); }
 if(style==13u){ return Skin(wall,n,0.); }
 if(style==14u){ let s=vn2(w.xz*.22)*.5+vn2(w.xz*1.7)*.5; let j=joint(w.x,3.2,.06,px)+joint(w.z,9.,.06,px); return Skin(mix(vec3f(.30,.29,.28),base,.35)*(.8+.32*s)*(1.-.22*min(j,1.)),n,0.); }
 if(style==15u){ let s=fract(v/.34); let a=mix(.62,smoothstep(0.,.8,s),1.-smoothstep(.1,.3,px)); return Skin(base*.55*a+.02,n,.04); }
 if(style==9u){ // roller shutters between plain piers
  let B=4.2; let x=fract(u/B)*B; let o=box1(x,.35,B-.35,px)*box1(v,-.1,2.9,px); let h=hash(floor(u/B)+sd*3.); let paint=mix(vec3f(.42,.44,.45),vec3f(.18+.35*h,.24+.2*fract(h*7.),.28+.2*fract(h*3.)),.55); let rib=mix(.85,.66+.34*sin(v*48.)*.5+.17,1.-smoothstep(.02,.08,px)); return Skin(mix(wall,paint*rib,o),n,0.); }
 if(style==8u){ // shops: low wall, big panes, a door in every unit
  let W=6.4; let k=floor(u/W); let x=u-k*W; let dk=floor(hash(k+sd*5.)*3.); let x0=.45+dk*1.9; let pane=fract((x-.3)/1.45)*1.45;
  let hole=box1(x,.28,W-.28,px)*box1(v,0.,3.18,px); let door=box1(x,x0,x0+1.15,px); let low=box1(v,-1.,.42,px)*(1.-door); let frame=max(joint(x-.3,1.45,.07,px),max(box1(v,2.5,2.57,px),max(box1(x,x0-.07,x0,px),box1(x,x0+1.15,x0+1.22,px))));
  let h=hash(k*1.7+sd); let trim=mix(vec3f(.045,.05,.055),vec3f(.10+.25*h,.10+.16*fract(h*5.),.08+.14*fract(h*11.)),step(.5,h)); let shut=step(.90,hash(k*2.3+sd*1.3));
  var c=room(vec2f(u,v),d/max(length(d),.1)*1.,k,hash(k+sd*13.)*40.); if(shut>.5){ c=vec3f(.40,.41,.42)*(.8+.2*sin(v*48.)*(1.-smoothstep(.02,.08,px))); }
  let solid=max(frame*(1.-shut),low); let glass=hole*(1.-solid); let col=mix(wall,mix(c,trim*(1.+.6*low),solid),hole); return Skin(col,n,select(0.,select(.5+.40*glass,0.,shut>.5),glass>.5)); }
 if(style==10u){ // tall glazed entrance between stone piers
  let B=4.6; let x=fract(u/B)*B; let o=box1(x,.62,B-.62,px)*box1(v,.35,3.75,px); let m=max(joint(x-.62,1.12,.07,px),box1(v,2.75,2.84,px)); let j=joint(v,.62,.03,px)*(1.-o); var c=room(vec2f(u,v),d/max(length(d),.1),floor(u/6.4),sd)*vec3f(.9,.82,.7); c=mix(c,vec3f(.16,.12,.08),m); return Skin(mix(wall*(1.-.3*j),c,o),n,select(0.,.5+.3*(1.-m),o>.5)); }
 if(style==11u){ // back wall at the ground: a door, a vent, a small high window
  let B=5.4; let k=floor(u/B); let x=u-k*B; let h=hash(k+sd*7.); let door=box1(x,1.,1.98,px)*box1(v,0.,2.15,px)*step(h,.45); let win=box1(x,2.9,3.9,px)*box1(v,1.55,2.5,px); let vent=box1(x,4.3,4.8,px)*box1(v,2.3,2.65,px); var c=mix(wall,vec3f(.13,.20,.24)+.1*h,door); c=mix(c,vec3f(.05,.06,.07),win); c=mix(c,vec3f(.25),vent); return Skin(c,n,.3*step(.5,win)); }
 // ---- upper floors: bay, storey, opening width and height, sill, panes across, panes up, depth
 var B=3.2; var F=3.7; var ww=2.; var wh=2.; var sill=.95; var nx=2.; var ny=2.; var dep=.28; var fr=vec3f(.06,.065,.07); var gl=.22; var tone=vec3f(.045,.06,.07);
 switch(style){
  case 1u:{ B=5.2; F=3.8; ww=4.3; wh=2.25; sill=.85; nx=4.; ny=1.; dep=.3; fr=vec3f(.05); }
  case 2u:{ B=1.5; F=3.9; ww=1.43; wh=2.95; sill=.75; nx=1.; ny=1.; dep=.05; gl=.42; tone=mix(vec3f(.03,.07,.09),vec3f(.05,.08,.075),step(.5,hash(sd))); }
  case 3u:{ B=1.6; F=3.6; ww=1.54; wh=1.75; sill=.95; nx=1.; ny=1.; dep=.22; gl=.3; }
  case 4u:{ B=3.6; F=3.1; ww=2.1; wh=1.55; sill=.85; nx=3.; ny=1.; dep=.16; fr=vec3f(.50,.51,.50); }
  case 5u:{ B=2.7; F=3.2; ww=1.2; wh=1.7; sill=.8; nx=2.; ny=3.; dep=.2; fr=mix(vec3f(.55,.53,.48),vec3f(.05,.07,.06),step(.6,hash(sd+2.))); }
  case 6u:{ B=2.4; F=3.8; ww=1.72; wh=3.2; sill=.45; nx=1.; ny=2.; dep=.5; gl=.3; }
  case 7u:{ B=4.6; F=4.4; ww=3.7; wh=3.1; sill=.85; nx=6.; ny=5.; dep=.22; fr=vec3f(.10,.12,.12); gl=.14; }
  case 16u:{ B=3.; F=4.2; ww=1.7; wh=4.0; sill=.1; nx=2.; ny=1.; dep=.6; gl=.34; tone=vec3f(.09,.065,.035); fr=vec3f(.10,.07,.04); }
  case 17u:{ B=4.2; ww=2.6; wh=2.38; sill=.72; nx=4.; ny=3.; dep=.4; fr=vec3f(.10,.08,.06); }
  case 18u:{ ww=1.2; F=3.6; wh=1.9; sill=.85; nx=2.; ny=3.; dep=.2; fr=vec3f(.55,.53,.48); }
  case 19u:{ ww=1.15; F=3.6; wh=1.7; sill=.85; nx=1.; ny=2.; dep=.08; fr=vec3f(.62,.61,.57); }
  case 20u:{ B=3.6; F=3.6; ww=2.7; wh=2.1; sill=.8; nx=3.; ny=2.; dep=.08; fr=vec3f(.60,.58,.52); }
  case 21u:{ B=4.; F=3.6; ww=3.; wh=1.; sill=1.7; nx=4.; ny=1.; dep=.08; if(hash2(vec2f(floor(u/4.),floor(v/3.6)+sd))<.5){ wh=.01; } }
  default:{}
 }
 if(style==17u){ F=3.6; }
 let k=vec2f(floor(u/B),floor(v/F)); let p=vec2f(u,v)-k*vec2f(B,F); let a0=vec2f((B-ww)*.5,sill); let a1=a0+vec2f(ww,wh);
 let hole=box1(p.x,a0.x,a1.x,px)*box1(p.y,a0.y,a1.y,px); let far=smoothstep(.30,1.1,px/min(1.,ww*.5));
 // wall between: brick or stone courses, a band at each floor, sill and lintel
 var nn=n; let close=1.-smoothstep(.03,.12,px);
 if(style==17u){ wall*=1.-.25*joint(v,.45,.03,px); }
 if(style==18u){ let h=hash2(k+sd); let s=box1(p.y,a0.y,a1.y,px)*max(box1(p.x,a0.x-.6,a0.x-.05,px),box1(p.x,a1.x+.05,a1.x+.6,px)); var sc=vec3f(.035,.10,.07); let q=fract(sd*.37); if(q>.33){ sc=vec3f(.05,.10,.17); } if(q>.66){ sc=vec3f(.12,.065,.035); } wall=mix(wall,sc*mix(1.,.75+.25*sin(p.y*90.),close),s*step(.12,h)); }
 if(style==19u){ wall*=1.-.35*joint(v,.2,.02,px); wall=mix(wall,vec3f(.66,.65,.60),box1(p.y,a0.y-.14,a1.y+.14,px)*box1(p.x,a0.x-.14,a1.x+.14,px)); }
 if(style==20u){ let s=step(p.x,1.05)-step(2.55,p.x); wall*=1.+.10*s*box1(p.x,.45,3.15,px); wall*=1.-.12*box1(p.x,.45,3.15,px)*box1(p.y,.1,.65,px); }
 if(style==21u){ wall*=1.-.3*joint(u,.25,.05,px); }
 if(style==5u||style==7u){ let row=floor(v/.15); let br=hash2(vec2f(row,floor(u/.44+.5*(row%2.)))); wall*=1.+close*(.24*br-.14); wall=mix(wall,base*.62+.12,close*.5*max(joint(v,.15,.02,px),joint(u+.22*(row%2.),.44,.02,px)));
  wall=mix(wall,tints[0]*.8,box1(p.y,a0.y-.14,a0.y,px)*box1(p.x,a0.x-.12,a1.x+.12,px)); wall=mix(wall,wall*.72,box1(p.y,a1.y,a1.y+.24,px)*box1(p.x,a0.x-.1,a1.x+.1,px)); }
 if(style==0u||style==6u||style==16u){ wall*=1.-.22*max(joint(v,F*.25,.03,px),joint(u+B*.5,B,.03,px)*step(f32(style),.5)); wall*=1.-.35*box1(p.y,a0.y-.16,a0.y-.04,px)*box1(p.x,a0.x-.1,a1.x+.1,px)*step(f32(style),.5); }
 if(style==1u||style==4u){ let t=.30; wall*=1.-.10*close*max(joint(u,t,.014,px),joint(v,t*.5,.014,px)); wall*=1.-.25*box1(p.y,F-.26,F-.18,px); }
 if(style==3u){ wall*=1.-.2*joint(u,3.2,.03,px); }
 // look into the opening: the sides of the reveal, then the glass behind them
 let q=p+d.xy/d.z*dep; let inside=step(a0.x,q.x)*step(q.x,a1.x)*step(a0.y,q.y)*step(q.y,a1.y);
 var c=wall*.72; var gloss=0.;
 if(inside>.5){
  let r=(q-a0)/vec2f(ww,wh); let h=hash2(k+vec2f(sd*3.1,sd*1.7)); let h2=fract(h*17.3); let pane=max(joint(q.x-a0.x,ww/nx,.06,px),joint(q.y-a0.y,wh/ny,.05,px)); let edge=1.-box1(q.x,a0.x+.06,a1.x-.06,px)*box1(q.y,a0.y+.06,a1.y-.06,px);
  c=tone*(.7+.6*h); let blind=step(1.-r.y,h2*.8)*step(.45,h); if(style!=16u){ c=mix(c,vec3f(.52,.49,.43)*(.6+.4*fract(h*9.)),blind*.72); } if(style==4u||style==5u){ let cu=max(step(r.x,.22*h2+.06),step(1.-.2*h-.05,r.x)); c=mix(c,vec3f(.55,.48,.40),cu*.7); }
  c=mix(c,fr,max(pane,edge)); gloss=select(gl,0.,max(pane,edge)>.5);
  // the head and side of the opening throw a shadow on the glass
  if(sun.z>0.){ let s=q+sun.xy/max(sun.z,.05)*dep; let lit=step(a0.x,s.x)*step(s.x,a1.x)*step(s.y,a1.y); c*=mix(.42,1.,lit); }
 } else { if(q.x<a0.x){ nn=T; } else if(q.x>a1.x){ nn=-T; } else if(q.y<a0.y){ nn=vec3f(0.,1.,0.); } else { nn=vec3f(0.,-1.,0.); } }
 if(style==2u){ let sp=box1(p.y,0.,a0.y,px)+box1(p.y,a1.y,F,px); wall=mix(vec3f(.07,.08,.085),tone*1.8+.02,min(sp,1.)); gloss=max(gloss,.22); }
 let open=ww*wh/(B*F); let avg=mix(wall,mix(tone*1.3,vec3f(.30,.28,.25),.14)+.015,hole);
 var col=mix(wall,c,hole); col=mix(col,mix(wall,tone*1.3+.05,mix(hole,open,smoothstep(.6,1.6,px/min(B,F)*3.))),far); let gg=mix(gloss,gl*.9,far)*hole;
 if(hole<.5||far>.5){ nn=n; }
 return Skin(col,nn,select(gg,max(gg,.2),style==2u));
}
fn ground(id:u32,c0:vec3f,w:vec3f,px:f32)->vec3f{
 var c=c0; let p=w.xz; let n1=vn2(p*.23); let n2=vn2(p*1.7+7.); let fine=1.-smoothstep(.04,.2,px);
 if(id==24u||id==27u||id==12u||id==13u){ c*=.84+.18*n1+.10*n2; c*=1.+fine*(.14*hash2(floor(p*31.))-.07); let patchy=step(.80,hash2(floor((p+vec2f(3.*n1,0.))/vec2f(5.,3.4)))); c*=1.-.07*patchy; let cr=abs(vn2(p*.55+3.)-.5)+.03*n2; c*=1.-.35*fine*(1.-smoothstep(.006,.016,cr)); }
 else if(id==4u){ let row=floor(p.y/.6); let j=max(joint(p.x+.3*(row%2.),.9,.018,px),joint(p.y,.6,.018,px)); let h=hash2(vec2f(floor((p.x+.3*(row%2.))/.9),row)); c*=(.88+.16*n1)*(1.+fine*.12*(h-.5))*(1.-.38*j); }
 else if(id==48u){ let j=max(joint(p.x,1.2,.02,px),joint(p.y,1.2,.02,px)); let h=hash2(floor(p/1.2)); c=mix(c,c*vec3f(.84,.80,.78),step(.62,h)*(1.-smoothstep(.5,1.4,px))); c*=(.90+.14*n1)*(1.-.35*j); }
 else if(id==26u){ let row=floor(p.y/.24); let h=hash2(vec2f(floor(p.x/.36+.5*(row%2.)),row)); let j=max(joint(p.y,.24,.025,px),joint(p.x+.18*(row%2.),.36,.025,px)); c*=(.85+.2*n1)*(1.+fine*.3*(h-.5))*(1.-.4*j); }
 else if(id==5u||id==49u||id==52u){ c*=(.84+.24*n1)*(.94+.1*n2)*(1.-.25*max(joint(p.x,3.,.025,px),joint(p.y,3.,.025,px))); }
 else if(id==6u||id==43u||id==46u||id==38u||id==44u||id==51u){ c*=.74+.34*n1+.22*n2*(1.-smoothstep(.3,1.2,px)); c*=1.+fine*(.5*hash2(floor(p*13.))-.25); }
 return c;
}
