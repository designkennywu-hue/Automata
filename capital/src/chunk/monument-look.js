// What makes the Monument district cold and wet: new surfaces, standing water on everything that faces the sky, and falling rain. Only this biome's page switches it on.
import { MATS as M } from './future-look.js'; import { CX, CZ, LEVEL } from './flat.js'; import * as TUN from './monument-tunnel.js'; import { ROOFS as RV } from './monument-river.js';
import {naruFrame} from './naru-site.js';
const berth=naruFrame(),nuCos=Math.cos(berth.a).toFixed(6),nuSin=Math.sin(berth.a).toFixed(6);
// tower: a dark curtain wall with storeys, piers, plant floors and scattered lit windows. figure: rain-streaked dark stone for the statue.
export const MATS = { ...M, tower: 3 + 64 + 128, figure: 5 + 64 + 128 };
const n = v => (+v).toFixed(2), ROOFS = [...TUN.ROOFS, { u0: 966, u1: 1232, v0: 436.6, v1: 443.4, h: 6 }, { u0: 1017.4, u1: 1025.6, v0: 629.5, v1: 715.3, h: 0 }]; // the glass footbridge under the expressway, the tiled underpass
// 1 where the rain is kept off, fading in over a few metres behind each opening
// ---- river, part 1: the roads and bridges over the low ground also keep the rain off
const RVLOW = Math.min(...RV.rows.filter((r, i) => Math.abs(RV.u0 + i * RV.step) < 1300).map(r => r[0]), ...RV.spans.map(s => s[1])) - 40; // nothing of the river lies south of this, but for its far ends
const RVCOVER = /* wgsl */`
const RVR=array<vec3f,${RV.rows.length}>(${RV.rows.map(r => `vec3f(${n(r[0])},${n(r[1])},${r[2]}.)`).join(',')});
fn rvcover(q:vec3f)->f32{ var k=0.; if(q.y>5.||q.y<-9.5||(q.z<${n(RVLOW)}&&abs(q.x)<1240.)){ return 0.; } let f=clamp((q.x-(${n(RV.u0)}))/${n(RV.step)},0.,${n(RV.rows.length - 1.01)}); let i=u32(f); let e=mix(RVR[i].xy,RVR[i+1u].xy,fract(f));
  let m=min(min(${RV.spans.map(s => `abs(q.x-(${n(s[0])}))`).slice(0, 2).join(',')}),min(${RV.spans.map(s => `abs(q.x-(${n(s[0])}))`).slice(2).join(',')})); let y=-7.4+6.25*smoothstep(26.,191.,m); k=step(q.y,y)*smoothstep(0.,1.6,12.8-min(abs(q.z-e.x),abs(q.z-e.y)));
  ${RV.spans.map(s => `{ let t=(q.z-(${n(s[1])}))/${n(s[2] - s[1])}; k=max(k,step(abs(t-.5),.5)*smoothstep(0.,1.6,13.2-abs(q.x-(${n(s[0])})))*step(q.y,-1.9+${n(s[3])}*sin(3.1416*t))); }`).join(' ')} return k; }
`;
// what the tubes under the riverside roads throw on the ground, the columns and the ceiling round them: q in the city's own metres, n which way the surface looks
const RVTUBES = /* wgsl */`
fn rvtubes(q:vec3f,n:vec3f)->vec3f{ if(q.y>-.2||q.y<-9.||(q.z<${n(RVLOW)}&&abs(q.x)<1240.)||rvcover(q-vec3f(0.,.5,0.))<.02){ return vec3f(0.); } let f=clamp((q.x-(${n(RV.u0)}))/${n(RV.step)},0.,${n(RV.rows.length - 1.01)}); let i=u32(f+.5); let r=RVR[i]; if(r.z<.5){ return vec3f(0.); } let north=abs(q.z-r.y)<abs(q.z-r.x); let p=vec3f(${n(RV.u0)}+f32(i)*${n(RV.step)},-1.65,select(r.x+4.,r.y-4.,north)); let l=p-q; let d=length(l); let k=max(dot(vec3f(n.x,n.y,-n.z),l/d),0.)/(d*d+7.)*smoothstep(15.,8.,abs(l.x))*smoothstep(1.,3.,17.-d*.8); return k*select(vec3f(.62,.86,1.),vec3f(1.,.72,.42),r.z>1.5); }
`;
const COVER = RVCOVER + RVTUBES + /* wgsl */`
fn cover(p:vec3f)->f32{ let q=vec3f(p.x-${n(CX)},p.y-${n(LEVEL)},${n(CZ)}-p.z); var k=rvcover(q);
  // Terminal soffit and lower stair canopy. Project onto the actual
  // river tangent so rain stays outside at both glass corners.
  if(abs(p.z-${n(berth.z)})<9. && abs(p.x-(${n(berth.x)}))<22. && p.y<${n(berth.y+7.89)}){
    let delta=p.xz-vec2f(${n(berth.x)},${n(berth.z)});
    let uv=vec2f(dot(delta,vec2f(${nuCos},-${nuSin})),dot(delta,vec2f(${nuSin},${nuCos})));
    let edge=max(abs(uv)-vec2f(12.62,5.66),vec2f(0.));
    if(dot(edge,edge)<.945 || (abs(uv.x+16.586)<3.07 && abs(uv.y+.081)<5.25 && p.y<${n(berth.y+7.86)})){ return 1.; }
  }
  ${ROOFS.map(r => `{ let e=min(min(q.x-(${n(r.u0)}),${n(r.u1)}-q.x),min(q.z-(${n(r.v0)}),${n(r.v1)}-q.z)); k=max(k,step(q.y,${n(r.h)})*step(0.,e)); }`).join(' ')} return k; }
`;
const TOWER = /* wgsl */`if(m==3u&&rawc&&ribc){ // office tower: piers, storeys, panels and glass, in real metres
    let H=I.b.y; let W=select(select(I.b.x,I.b.z,an.x>.6),1.5708*(I.b.x+I.b.z),(f&16u)!=0u); let q=vec2f(mu+W*.5,o.l.y); let px=max(mfw.x,mfw.y); let s1=hash(seed*31.7+.3); let s2=hash(seed*17.9+4.1); let kind=floor(hash(seed*7.77)*4.999); let base=I.c.rgb;
    if(up){ let g1=max(ln(uv.x,3.6,.06,fw.x),ln(uv.y,3.6,.06,fw.y)); col=base*(.55+.5*mid+.3*(fine-.5))*(1.-.35*g1); rough=.7; h=fine*.03; }
    else {
      let sh=H/max(round(H/(3.7+.7*s1)),1.); let bw0=select(select(select(select(1.5,1.9,kind==1.),7.2,kind==2.),3.1,kind==3.),2.4,kind==4.); let bw=W/max(round(W/bw0),1.); let u=q/vec2f(bw,sh); let id=floor(u); let fr=fract(u)-.5; let rows=round(H/sh);
      var hw=vec2f(.455,.35); if(kind==1.){hw=vec2f(.29,.44);} if(kind==2.){hw=vec2f(.488,.24);} if(kind==3.){hw=vec2f(.31,.30);} if(kind==4.){hw=vec2f(.40,.40);}
      let every=floor(13.+9.*s2); let mr=abs((id.y+3.)%every); let plant=step(mr,.5+step(.5,s1))*step(H,1e4)*step(30.,H); let top=step(rows-1.5,id.y); let blank=max(plant,top);
      // big piers every few bays carry the eye upward; one storey in each group reads as a ledge
      let pn0=select(6.,4.,kind==3.); let pb=bw*pn0; let pd=abs(fract(q.x/pb+.5)-.5)*pb; let pr=select(.42,.85,kind==2.||s2>.6); let pier=clamp((pr-pd)/max(mfw.x,.0005)+.5,0.,1.)*min(1.,pr*2./max(mfw.x,.0005)); let edge=min(q.x,W-q.x); let corner=smoothstep(.1,-.1,edge-1.1)*select(1.,0.,(f&16u)!=0u); let solid=max(pier,f32(corner>.5));
      let aa=max(mfw/vec2f(bw,sh),vec2f(.002)); let c=clamp((hw-abs(fr))/aa+.5,vec2f(0.),vec2f(1.)); let soft=smoothstep(.35,1.2,max(aa.x,aa.y)); let near=1.-smoothstep(.02,.10,px); var w=mix(c.x*c.y,hw.x*hw.y*4.,soft)*(1.-blank)*(1.-solid);
      // stone and metal: tone by panel, by storey group and by great patches of weather
      let ph=hash2(id+seed*13.); let k=1.-soft; let panel=max(ln(q.x,bw,.05,mfw.x),ln(q.y+sh*.5,sh,.05,mfw.y)); col=base*(.62+.55*big+.3*(mid-.5))*mix(1.,.84+.32*ph,k*.8)*(1.+.35*pier)*(1.-.4*panel*k); rough=.62+.12*(mid-.5); h=pier*.25+mid*.02; 
      let lou=smoothstep(.25,.75,abs(fract(q.y/.42)-.5)*2.); let lk=1.-smoothstep(.12,.35,px); col*=1.-blank*(.42-.25*lou*lk)*(1.-pier*.7); h-=blank*.12;
      // glass: nearly black, with the grey sky in it; blinds, frames, a reveal under each lintel
      let r=hash2(id+seed*91.); let blind=step(.70,hash2(id*1.31+seed*7.))*smoothstep(-max(.001,px/sh),max(.001,px/sh),fr.y+.105*wrapRay(o,gn).y/sh-hw.y+hw.y*2.*hash2(id*2.7+seed)); let d2=(hw-abs(fr))*vec2f(bw,sh); let frame=near*(1.-step(.05,min(d2.x,d2.y))); let reveal=near*smoothstep(hw.y-.10,hw.y,fr.y); let glass=mix(vec3f(.014,.019,.023),vec3f(.07,.075,.075)*(.6+.5*hash2(id+9.)),blind*.6*k);
      col=mix(col,mix(glass,base*.7,frame)*(1.-.5*reveal),w); rough=mix(rough,mix(.13+.10*ph,.34,max(soft,frame)),w); h-=w*.2*k;
      // light: whole runs of a floor, gathered in a few parts of the tower; most of it is dark
      let zone=hash2(floor(vec2f(q.x/21.,q.y/(sh*7.)))+seed*3.); let busy=smoothstep(.42,.95,zone); let run=step(1.-.30*busy,hash2(vec2f(floor(q.x/(5.+9.*zone)),id.y)+seed*57.)); let one=step(.988-.05*busy,r); let lit=mix(max(run*step(.22,r),one),.03+.22*busy*busy,soft); let hue=hash2(vec2f(floor(q.x/9.),id.y)+seed*5.); var lc=mix(vec3f(1.,.60,.28),vec3f(1.,.80,.56),hash(hue*7.)); if(hue>.80){lc=vec3f(.72,.90,1.);} let room=mix((.55+.9*smoothstep(-hw.y,hw.y,fr.y))*(1.-.55*step(.5,hash(r*61.))*step(fr.y,-.02)),.9,soft); em=lc*w*lit*room*(.35+1.5*hash2(id+3.))*(1.-.7*frame)*(1.-.5*blind)*g.misc.z*1.5;
      // The frame remains fixed while the desk and the ceiling strips
      // separate as the pilot passes a glazed office.
      if(w>.01&&near>.001){
        let mask9=w*near*(1.-frame)*(1.-.8*blind);
        let room9=bayRoom(fr*vec2f(bw,sh),2.*hw*vec2f(bw,sh),wrapRay(o,gn),r,false,px);
        col*=mix(vec3f(1.),room9,.8*mask9); em*=mix(vec3f(1.),room9,mask9);
        // Preserve warm interior contrast behind rain-darkened glazing.
        let peak9=max(em.r,max(em.g,em.b));
        em/=1.+1.55*max(0.,peak9-.16)*near;
        let rim9=1.-smoothstep(.02,.065+px,abs(min(d2.x,d2.y)-.075));
        em+=vec3f(.006,.009,.013)*rim9*near*w;
      }
      // red eyes on the plant floors of the tallest
      let lamp1=step(.93,hash2(vec2f(floor(q.x/14.),id.y)+seed))*blank; em+=vec3f(.9,.95,1.)*lamp1*smoothstep(.10,.04,abs(fr.y))*step(abs(fract(q.x/14.)-.5),.09)*.9*(1.-smoothstep(.4,1.2,px));
      // rain runs in long dark bands from every ledge
      let dr=textureSampleLevel(nt,ns,vec3f(mu/7.+seed*9.,o.l.y/210.,.4),0.); let runs=smoothstep(.44,.68,dr.x*.55+dr.y*.45); col*=1.-.45*runs*(1.-w*.6); col*=1.-.25*smoothstep(.5,.75,st.x); col=mix(col,col*1.35+.01,(1.-w)*smoothstep(.56,.74,dr.z)*.5); rough=mix(rough,min(rough,.40),runs*.6*(1.-w));
    }
  } else if(m==5u&&rawc&&ribc){ // the figure: cast in tall drums of dark stone, streaked by a century of rain
    let base=I.c.rgb; let p=o.w; let s=textureSampleLevel(nt,ns,vec3f(p.x/6.3,p.y/95.,p.z/6.3),0.); let s2=textureSampleLevel(nt,ns,vec3f(p.x/1.9+.3,p.y/31.,p.z/1.9),0.); let near=1.-smoothstep(.02,.14,far); let dark=smoothstep(.46,.70,s.x*.6+s.y*.4); let pale=smoothstep(.54,.74,s.z*.6+s2.x*.4)*smoothstep(-.35,.5,gn.y+.35);
    col=base*(.50+.34*big+.30*(mid-.5)+.2*(fine-.5)*near)*tc; col*=1.-.50*dark; col=mix(col,vec3f(.21,.235,.235)*(.6+.5*mid),pale*.26); col=mix(col,vec3f(.16,.185,.185),smoothstep(.35,.95,gn.y)*.24); let j=ln(p.y+.8*sin(p.x*.07),8.6,.10,f3w.y); col*=1.-.38*j*near; h=fine*.05+mid*.05-j*.05; rough=mix(.56,.36,clamp(dark+.3*fine,0.,1.)); metal=0.;
  } else `;
// Water: a film on whatever faces up, deeper in the hollows, ringed by drops; walls only get darker.
const WET = /* wgsl */`
  // shopfronts of the back lanes: glass with a lit room behind it, worked out from the way you look in
  if(m==7u&&!rawc&&!ribc&&I.b.y>2.&&I.b.y<3.&&min(I.b.x,I.b.z)<.4&&max(I.b.x,I.b.z)>1.2&&!(abs(I.b.x-6.6)<.01&&abs(I.b.y-2.5)<.01)){ let side=I.b.x<I.b.z; let Wd=max(I.b.x,I.b.z); let ld=rot(normalize(o.w-g.eye.xyz),-I.a.w); let gu=select(o.l.x,o.l.z,side)+Wd*.5; let dz=max(abs(select(ld.z,ld.x,side)),.05); let du=select(ld.x,ld.z,side)/dz; let dv=ld.y/dz; let hgt=I.b.y; let sd=hash(seed*91.7+floor(o.w.x/9.)+floor(o.w.z/9.)*3.1);
    let Dp=2.4+2.2*sd; let tb=Dp; let tv=select((-.02-o.l.y)/min(dv,-.001),(hgt+.25-o.l.y)/max(dv,.001),dv>0.); let ts=select(-gu/min(du,-.001),(Wd-gu)/max(du,.001),du>0.); let tt=min(tb,min(tv,ts)); let hp=vec3f(gu+du*tt,o.l.y+dv*tt,tt); var room=vec3f(.42); let fall=mix(1.,.55,tt/Dp);
    let sg=vec2f(floor(hp.x/.16+sd*50.),floor(hp.y/.42)); let gd=hash2(sg+sd*77.); let gh=.35+.6*hash2(sg*1.7+sd*13.); let onsh=step(fract(hp.y/.42),gh)*step(.18,fract(hp.y/.42)+.12)*step(gd,.86); let goods=mix(vec3f(.16,.13,.10),mix(vec3f(.52,.47,.40),vec3f(.75*hash(gd*31.),.62*hash(gd*57.),.60*hash(gd*83.)),.55)*(.35+.65*hash(gd*19.)),onsh*.75);
    if(tt>=tb-.001){ room=mix(goods,vec3f(.62,.58,.52)*(.5+.5*smoothstep(0.,2.4,hp.y)),step(.72,sd)); } else if(tt>=ts-.001){ let s2=vec2f(floor(hp.z/.18),floor(hp.y/.42)); room=mix(vec3f(.30,.27,.23),vec3f(.5,.42,.34)*hash2(s2+sd*9.)*1.3,.6)*.8; } else if(dv>0.){ room=vec3f(.5)+vec3f(2.2)*step(abs(fract(hp.x/1.7)-.5),.09)*step(.3,fract(hp.z/1.3)); } else { room=vec3f(.17,.15,.13)*(.8+.4*step(.5,fract(floor(hp.x/.5)*.5+floor(hp.z/.5)*.5))); }
    let pt=vec3f(gu+du*1.1,o.l.y+dv*1.1,1.1); let ci=floor(pt.x/1.3+sd*7.); let cx=(fract(pt.x/1.3+sd*7.)-.5)*1.3; let ch=hash(ci*3.7+sd*19.); let body=step(length(vec2f(cx/mix(.25,.17,smoothstep(1.,.2,pt.y)),max(abs(pt.y-.70)-.56,0.)/.16)),1.)+step(length(vec2f(cx,pt.y-1.56)),.105); let table=step(pt.y,.78)*step(abs(cx),.48)*step(.5,ch); if(tt>1.1){ room=mix(room,vec3f(.055,.05,.05)+.10*vec3f(ch,hash(ch*9.),hash(ch*21.)),min(1.,body*step(.62,ch))); room=mix(room,vec3f(.15,.10,.07),table*(1.-step(.62,ch)*body)); }
    let nb=max(1.,round(Wd/1.55)); let mx=abs(fract(gu/Wd*nb+.5)-.5)*Wd/nb; let door=step(abs(gu/Wd*nb-floor(nb*sd)-.5),.5); let fr0=max(max(step(mx,.045),step(o.l.y,mix(.42,.10,door))),max(step(hgt-.08,o.l.y),step(abs(o.l.y-2.02),.03))); let post=step(.80,hash2(vec2f(floor(gu/.42),floor(o.l.y/.56))+sd*41.))*step(o.l.y,1.7)*step(.5,sd)*step(.06,fract(gu/.42))*step(.05,fract(o.l.y/.56)); let shut0=step(.88,fract(sd*7.3)); let slat=.6+.4*step(.3,fract(o.l.y/.09));
    let fz=1.-smoothstep(.05,.22,far); var pic=mix(vec3f(.42,.38,.33),room*fall,fz); pic=mix(pic,vec3f(.35,.32,.30)*(.4+hash2(vec2f(floor(gu/.42),floor(o.l.y/.56)))),post*.8); em*=pic*1.15*(1.-fr0)*(1.-shut0); col=mix(vec3f(.015,.017,.02),vec3f(.045,.047,.05)*slat,max(fr0*.8,shut0)); rough=mix(.12,.5,max(fr0,shut0)); }
  if(m==7u&&!rawc&&!ribc&&abs(I.b.x-6.6)<.01&&abs(I.b.y-2.5)<.01){ let sx=abs(fract(uv.x/1.65)-.5)*1.65; let sg=vec2f(uv.x/.21,o.l.y/.46); let shelf=hash2(floor(sg)+seed*40.)*step(.16,fract(sg.y)); em*=select(.04,1.,sx<.76&&o.l.y>.35)*mix(.10,.62,smoothstep(.2,2.3,o.l.y))*(.30+.75*shelf); } // shop windows under the railway
  // ---- river, part 2: wide open water at the river's level. Slow broad swells, small ripples in patches where the wind reaches, calm lanes between, and rings of rain close by
  if(m==11u&&abs(o.w.y-${n(LEVEL - 9)})<.8){ let t=g.eye.w; let P=o.w.xz; let D=length(o.w-g.eye.xyz); let e=clamp(far*1.5,.12,6.); let wa=textureSampleLevel(nt,ns,vec3f(P.x*.94+P.y*.34,t*3.,P.y*.94-P.x*.34)/vec3f(910.,900.,530.),0.); let wb=textureSampleLevel(nt,ns,vec3f(P.x*.6-P.y*.8,t*2.,P.y*.6+P.x*.8)/vec3f(233.,300.,121.),0.); let wind=smoothstep(.36,.66,wa.x*.55+wa.y*.2+wb.x*.25);
    let h0=rvh(P,t,wind); let hx=rvh(P+vec2f(e,0.),t,wind); let hz=rvh(P+vec2f(0.,e),t,wind); var s=vec2f(h0-hx,h0-hz)/e; let calm=1.-.85*smoothstep(120.,1500.,D); s*=calm;
    let dry=rvcover(vec3f(o.w.x-${n(CX)},o.w.y-${n(LEVEL)},${n(CZ)}-o.w.z)); if(far<.09&&dry<.5){ for(var i=0;i<3;i++){ let z=.7+.45*f32(i); let g0=P/z+f32(i)*7.3; let gi=floor(g0); let hh=hash2(gi+3.1*f32(i)); let tt=fract(t*(.8+.4*hh)+hh*9.); let c0=(fract(g0)-.5-(vec2f(hash(hh*13.),hash(hh*29.))-.5)*.5)*z; let l=length(c0); let rr=tt*z*.44; let wv=exp(-pow((l-rr)/.028,2.))*(1.-tt)*(1.-tt); s+=c0/max(l,.004)*wv*.34*(1.-smoothstep(.03,.09,far)); } }
    n=normalize(vec3f(s.x,1.,s.y)); col=mix(vec3f(.0105,.0185,.0185),vec3f(.021,.033,.031),wind*.7+.3*wb.y); rough=mix(.05,.13,wind)+.10*smoothstep(200.,2200.,D); h=0.; em=vec3f(0.); }
  if(m!=7u&&m!=11u){ em+=col*rvtubes(vec3f(o.w.x-${n(CX)},o.w.y-${n(LEVEL)},${n(CZ)}-o.w.z),gn)*120.; }
  if((f&8192u)==0u&&m!=6u&&m!=7u&&m!=8u&&m!=10u&&m!=11u&&m!=14u){ let cv=cover(o.w); let flatk=smoothstep(.72,.95,gn.y); let street=m==13u||(m==3u&&!ribc); let low=1.-smoothstep(1.5,5.,o.w.y-${n(LEVEL)});
    if(street){ let g3=dot(col,vec3f(.3,.5,.2)); col=mix(col,vec3f(g3)*vec3f(.92,1.,1.05),.78); }
    let ws=textureSampleLevel(nt,ns,vec3f(o.w.x/19.,.31,o.w.z/47.),0.); let wt=textureSampleLevel(nt,ns,vec3f(o.w.x/4.1,.7,o.w.z/6.7),0.); let pud=smoothstep(.47,.57,ws.x*.40+n1.x*.22+wt.x*.20+big*.18+(g.look.w-.9)*.3)*mix(1.,.55,cv); let film=flatk*mix(1.,.72,cv)*select(select(.55,.0,m==15u||m==12u),1.,street);
    col*=mix(1.,mix(.62,.40,pud),film); rough=mix(rough,mix(.30-.10*wt.y,.05,pud),film*select(.75,1.,street)); h*=1.-pud*film*.95; tn*=1.-pud*film*.9;
    if(street&&cv<.5&&far<.08){ // rings where drops land
      var rn=vec2f(0.); for(var i=0;i<2;i++){ let z=.55+.32*f32(i); let g0=o.w.xz/z+f32(i)*7.3; let gi=floor(g0); let hh=hash2(gi+3.1*f32(i)); let t=fract(g.eye.w*(1.1+.5*hh)+hh*9.); let c0=(fract(g0)-.5-(vec2f(hash(hh*13.),hash(hh*29.))-.5)*.5)*z; let l=length(c0); let rr=t*z*.42; let wv=exp(-pow((l-rr)/.022,2.))*(1.-t)*(1.-t); rn+=c0/max(l,.004)*wv; } n=normalize(n+vec3f(rn.x,0.,rn.y)*.55*(1.-smoothstep(.02,.08,far))*film); }
    if(m==12u&&unit){ let U=o.w.x-${n(CX)}; let Vv=${n(CZ)}-o.w.z; let dy=o.w.y-${n(LEVEL)};
      // the river parks and their banks: rough wet grass, worn in places; mud and stones by the water
      let green=max(smoothstep(-.35,-1.1,dy),.82); let gr=mix(vec3f(.030,.044,.026),vec3f(.062,.066,.040),smoothstep(.35,.7,n1.x*.5+big*.5))*(.65+.5*mid+.35*(fine-.5)); col=mix(col,mix(gr,vec3f(.050,.047,.041)*(.7+.6*mid),smoothstep(-7.35,-8.6,dy)),green); rough=mix(rough,.85,green);
      // woods on the hills, in tufts
      let hill=smoothstep(-1700.,-1790.,Vv); let tuft=textureSampleLevel(nt,ns,vec3f(o.w.x/38.,.2,o.w.z/38.),0.); col=mix(col,mix(vec3f(.012,.021,.016),vec3f(.040,.056,.036),smoothstep(.34,.68,tuft.x*.55+tuft.z*.45)),hill); h+=hill*(tuft.x+tuft.z)*1.2;
      let away=select(max(max(-1290.-U,U-2090.),max(Vv-1540.,min(U-1260.,-900.-Vv))),0.,dy<-.9)*(1.-hill); let bl=floor(o.w.xz/vec2f(74.,52.)); let lane=max(step(fract(o.w.x/74.),.17),step(fract(o.w.z/52.),.2)); col=mix(col,mix(vec3f(.045,.051,.054)*(.6+.9*hash2(bl))*(.55+.9*hash2(floor(o.w.xz/vec2f(17.,13.))+bl*3.)),vec3f(.028,.032,.034),lane)*(.7+.6*mid),smoothstep(0.,8.,away)); } // the city goes on beyond the grid
    if(m<=2u||m==9u||m==5u){ col*=1.-.26*(1.-flatk)*(1.-cv)*smoothstep(.38,.66,st.x*.5+st.z*.5); } }
`;
const RAIN = /* wgsl */`
fn rain(o:vec3f,d:vec3f,T:f32)->f32{ var s=0.; let flat0=length(d.xz); if(flat0<.18){ return 0.; } let a=atan2(d.x,d.z); let t0=g.eye.w; for(var i=0;i<6;i++){ let D=3.2*pow(1.9,f32(i)); let t=D/flat0; if(t>T){break;} let p=o+d*t; if(cover(p)>.5){continue;}
    let y=p.y+t0*(8.5+f32(i)*.3); let wd=.13+D*.016; let x=(a*D+p.y*.07)/wd+f32(i)*17.3; let ci=floor(x); let r=hash(ci*1.37+f32(i)*5.1); let len=1.5+D*.05+1.6*r; let yy=y/len+r*31.; let hh=hash2(vec2f(ci,floor(yy))+f32(i)*3.); if(hh<.42){continue;} let fy=fract(yy); let fx=(fract(x)-.5-(hash(hh*17.)-.5)*.6)*wd; let px=t*length(g.up.xyz)*2./g.res.y; let hw=max(.0045+.0006*D,px*.55); s+=exp(-fx*fx/(hw*hw))*smoothstep(0.,.35,fy)*smoothstep(1.,.6,fy)*(.35+.65*hash(hh*7.))*min(.0045/hw*2.2,1.)*exp(-D*.012); }
  return s*smoothstep(.18,.45,flat0); }
`;
// ---- river, part 3: its height at a point; and in the light, reflections drawn out towards the eye, the way lamps stand in moving water
const RVWAVE = /* wgsl */`
fn rvh(p:vec2f,t:f32,w:f32)->f32{ let a=textureSampleLevel(nt,ns,vec3f(p.x*.83+p.y*.56,t*1.6,p.y*.83-p.x*.56)/vec3f(74.,60.,39.),0.); let b=textureSampleLevel(nt,ns,vec3f(p.x*.45-p.y*.89,t*1.3,p.y*.45+p.x*.89)/vec3f(19.,23.,11.7),0.); let c=textureSampleLevel(nt,ns,vec3f(p.x*.97+p.y*.24,t*.8,p.y*.97-p.x*.24)/vec3f(5.3,9.,3.1),0.); return a.x*.62+a.y*.3+(b.x*.30+b.y*.12)*(.35+.65*w)+c.x*.085*w; }
`;
// lit windows and lamps count for more than the picture shows of them, but never more than what is brighter than the sky (or the water would feed on itself)
const RVLAMP = /* wgsl */`fn rvlamp(c:vec3f,ls:f32)->vec3f{ let k=dot(c,vec3f(.3,.5,.2)); return c*(1.+3.*smoothstep(1.5,4.,k/ls))*min(1.,3./max(k*4.,.001)); }
`;
const RVSMEAR = `var rn0=(vec3f(hash(j+.1),hash(j+.4),hash(j+.7))-.5)*rough*rough*.9; if(m==11u&&p.y<${n(LEVEL - 7)}){ let hd=normalize(vec3f(dir.x,0.,dir.z)); rn0=hd*(hash(j+.1)+hash(j+.63)-1.)*(.06+.35*rough)+vec3f(hd.z,0.,-hd.x)*(hash(j+.31)-.5)*.012; } let rr=normalize(reflect(dir,normalize(n+rn0)));`;
const patch = (src, list) => { for (const [find, make] of list) { if (src.split(find).length !== 2) throw new Error('monument look: not found once: ' + find.slice(0, 70)); src = src.replace(find, () => make(find)); } return src; };
// the light of the shops, lying in the lanes when they are seen from afar; close by, real lamps take over
const LANEGLOW = /* wgsl */`
  let walk=m==3u&&!rawc&&!ribc&&abs(I.c.w-.777)<.0005; if((m==13u&&abs(I.c.b-.01)<.004)||walk){ let a=textureSampleLevel(nt,ns,vec3f(o.w.x/310.,.2,o.w.z/310.),0.); let b=textureSampleLevel(nt,ns,vec3f(o.w.x/57.,.6,o.w.z/57.),0.); let k=max(smoothstep(.40,.66,a.x*.45+b.x*.55),select(0.,.75+.5*b.z,walk)); let c5=textureSampleLevel(nt,ns,vec3f(o.w.x/9.,.4,o.w.z/9.),0.); let tone=mix(vec3f(1.,.56,.24),mix(vec3f(1.,.74,.46),vec3f(1.,.44,.36),.6*smoothstep(.54,.66,b.y)),smoothstep(.42,.60,a.y)); em+=tone*(.05+.95*k)*(.35+1.3*c5.x*c5.y*2.)*(.05+.20*max(g.misc.z-1.,0.))*smoothstep(45.,190.,distance(o.w,g.eye.xyz)); }
`;
export const wetGeo = src => patch(src, [
  // river: far street lamps stay a point of light wide
  ['let w=place(v,I); let e=w-g.eye.xyz; o.p=vec4f(', () => 'var w=place(v,I); if((u32(I.b.w)&15u)==7u&&abs(I.c.w-10.)<.01&&dot(n,n)<.95){ w+=n*clamp(distance(w,g.eye.xyz)/230.-1.,0.,4.); } let e=w-g.eye.xyz; o.p=vec4f('],
  ['fn small3(b:vec3f)->f32{', x => COVER + RVWAVE + x],
  ['if(m==3u){tl=5;tm=6.;}', () => 'if(m==3u&&!ribc){tl=5;tm=6.;}'], ['if(m==5u){tl=3;tm=2.5;hue=.4;}', () => 'if(m==5u){tl=select(3,0,ribc);tm=select(2.5,5.4,ribc);hue=.2;}'],
  ['if(early){ col*=tc; }\n  ', x => x + TOWER],
  ['  n=bump(n,o.w,h,', x => LANEGLOW + WET + x]]);
// the same walk for the river, but water never finds water, or its lights would feed on each other
const rvmirror = src => { const a = src.indexOf('fn mirror('), b = src.indexOf('return vec4f(0.); }', a) + 19; return patch(src.slice(a, b), [['fn mirror(', () => 'fn rvmirror('], ['if(d>0.&&', x => `if(q.y>${n(LEVEL - 8.7)}&&d>0.&&`]]) + '\n'; };
export const wetLight = src => patch(src, [
  // a covered sky: no hard glitter of the sun on the water
  ['fr*ggx(n,V,g.sun.xyz,rough)*nl)*sun*s', () => 'fr*ggx(n,V,g.sun.xyz,rough)*nl*select(1.,.06,m==11u))*sun*s'],
  ['let rr=normalize(reflect(dir,normalize(n+(vec3f(hash(j+.1),hash(j+.4),hash(j+.7))-.5)*rough*rough*.9)));', () => RVSMEAR],
  // under a roof or an overhang the wet ground mirrors shade, not sky
  ['let h=mirror(p,rr,j); e=mix(e,h.rgb,h.a); col+=e*fr*mix(1.,occ,.6)', () => `let ls=max(dot(e,vec3f(.3,.5,.2)),.02); e*=(1.-.88*cover(p))*mix(1.,occ*occ,.9); var h=vec4f(0.); if(m!=11u||p.y>${n(LEVEL - 7)}){ h=mirror(p,rr,j); } else { h=rvmirror(p,rr,j); let hd=normalize(vec3f(dir.x,0.,dir.z)); h=vec4f(rvlamp(h.rgb,ls),1.)*h.a; for(var q=1;q<4;q++){ let j2=fract(j+.618*f32(q)); let r2=normalize(reflect(dir,normalize(n+hd*(hash(j2+.1)+hash(j2+.63)-1.)*(.06+.35*rough)+vec3f(hd.z,0.,-hd.x)*(hash(j2+.31)-.5)*.012))); let h2=rvmirror(p,r2,j2); h+=vec4f(rvlamp(h2.rgb,ls),1.)*h2.a; } h=vec4f(h.rgb/max(h.a,.001),h.a*.25); } e=mix(e,h.rgb,h.a); col+=e*fr*mix(1.,occ,.6)`],
  ['@fragment fn fs(v:V)->@location(0) vec4f{\n  let c=vec2i(v.p.xy); let d=textureLoad(dt,c,0); let ray=rayAt(v.uv);', x => COVER + RAIN + RVLAMP + rvmirror(src) + x],
  ['return vec4f(max(col,vec3f(0.)),1.);\n}', x => 'col+=(sky(vec3f(dir.x,.35,dir.z))*.30+vec3f(.004))*rain(o,dir,T); ' + x]]);
