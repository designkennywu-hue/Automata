// A roof for the Garrison wall's armory: the sky's soft light and its reflections fade with distance from the three doors. The shade is greyer here than in the bright biomes. Only this biome's page switches it on.
import { HALLBOX as B, BAY, BACK, VALLEY, TUG } from './wall-size.js'; import { MATS as M } from './future-look.js';
// slab: pale poured panels, tens of metres each, some fallen out, weeping dark streaks. shanty: homes stacked on homes: cages, awnings, vents, few lights.
// clutter: a ground so built over that it reads as texture: strips of roofs, ducts and yards seen from above.
export const MATS = { ...M, slab: 3 + 64 + 128, shanty: 5 + 64 + 128, clutter: 4 + 64 + 128 };
const FN = /* wgsl */`
fn indoor(p:vec3f)->f32{ let q=vec3f(p.x-${B.x.toFixed(1)},p.y-${B.y0.toFixed(1)},${B.z1.toFixed(1)}-p.z); if(abs(q.x)>${B.half.toFixed(1)}||q.y< -3.||q.y>${B.h.toFixed(1)}||q.z<0.||q.z>${B.deep.toFixed(1)}){return 1.;} var m=1e4; ${B.doors.map(d => `m=min(m,length(vec2f(max(abs(q.x-(${d.toFixed(1)}))-${(B.w / 2).toFixed(1)},0.),q.z)));`).join(' ')} return .05+.80*exp(-m/38.); }
fn shade(p:vec3f)->f32{ let tv=6360.-p.z; if(tv>-14.&&tv<300.&&p.y<44.&&abs(abs(p.x)-374.)<30.){ return .05+.80*exp(-min(tv+14.,300.-tv)/26.); } let q=vec3f(abs(p.x),p.y-${B.y0.toFixed(1)},${(6360).toFixed(1)}-p.z); if(q.x>${(BAY.half + 1).toFixed(1)}||q.y< -3.||q.y>${BAY.h.toFixed(1)}||q.z<${(-BAY.v0).toFixed(1)}||q.z>${(-BAY.v1).toFixed(1)}){return indoor(p);} return .05+.80*exp(-(${(-BAY.v1).toFixed(1)}-q.z)/38.); }
`;
// dust, not sea air: blue light and blue distance turn a warm grey; lamps and signs keep their colour
const HAZE = 'let dustb=max(col.r,max(col.g,col.b)); let dustk=clamp((col.b-min(col.r,col.g))/max(col.b,.0001)*1.6,0.,1.)*(1.-smoothstep(1.2,2.6,dustb)); col=mix(col,dot(col,vec3f(.30,.50,.20))*vec3f(1.05,1.,.945),.80*dustk); ';
const swaps = [['fn day()->f32{', x => FN + x], ['*occ*1.7; let nt', x => '*occ*1.7*shade(p); let nt'], ['*occ*1.7; }', x => '*occ*1.7*shade(p); }'], ['mix(vec3f(.066,.056,.050),vec3f(.046,.082,.150),n.y*.5+.5)', () => 'mix(vec3f(.080,.074,.070),vec3f(.078,.096,.124),n.y*.5+.5)'], ['var e=sky(R); if(rough<.25)', x => 'var e=sky(R)*shade(p); if(rough<.25)']];
const WALLS = /* wgsl */`if(m==3u&&rawc&&ribc){ // slab
    let H=select(I.b.y,I.b.z,up); let W=select(select(I.b.x,I.b.z,an.x>.6),I.b.x,up); let q=select(vec2f(mu+W*.5,o.l.y),o.l.xz+I.b.xz*.5,up); let pw=select(mfw,vec2f(fwL.x,fwL.z),up); let px=max(pw.x,pw.y); let hs=seed*71.+floor(pn.x*2.2+.5)*3.7+floor(pn.y*2.2+.5)*11.3+select(0.,29.,up); let base=I.c.rgb;
    // tall lifts, each cut into its own panels, and those cut again here and there
    let cw=W/max(round(W/clamp(W*.3,3.,17.)),1.); let ix=floor(q.x/cw); let rh=clamp(H*.2,2.5,15.)*(.7+.7*hash(ix*3.1+hs)); let qy=q.y+rh*hash(ix*7.7+hs); let iy=floor(qy/rh); let id=hash2(vec2f(ix*1.7,iy*2.3)+hs); let t2=hash(id*29.+1.); let t3=hash(id*47.+7.); var lp=vec2f(q.x-ix*cw,qy-iy*rh); var sz=vec2f(cw,rh); if(t2<.55){ let n2c=2.+step(.3,t2); let j=floor(lp.x/cw*n2c); sz.x=cw/n2c; lp.x-=j*sz.x; if(t2<.25){ let r=floor(lp.y/rh*3.); sz.y=rh/3.; lp.y-=r*sz.y; } } let sub=hash2(floor((q+vec2f(0.,qy-q.y))/sz)+hs*1.3);
    let d=min(lp,sz-lp); let e=min(d.x,d.y); let k=1.-smoothstep(.3,1.,px/min(sz.x,sz.y)); let near=1.-smoothstep(.02,.12,px);
    col=base*(.70+.42*big+.24*(mid-.5))*mix(1.,.84+.30*sub,k)*mix(vec3f(1.),tc,.35); rough=.74+.14*(mid-.5); metal=0.; h=fine*.02+mid*.03+smoothstep(0.,.12+px,e)*.06;
    let j=seam(e,.055,px)*k; col*=1.-.66*j; let e0=min(min(q.x-ix*cw,cw-q.x+ix*cw),min(qy-iy*rh,rh-qy+iy*rh)); let j0=seam(e0,.16,px)*k; col*=1.-.72*j0; h-=j0*.12;
    // chipped corners, tie holes, lost panels with the works showing
    let chip=smoothstep(.56,.70,n2.x*.5+n1.y*.5+.22*smoothstep(.9,.0,e))*smoothstep(1.4,.1,e)*k; col*=1.-.62*chip; h-=chip*.08; let bo=abs(fract(q/vec2f(2.4,1.8))-.5)*vec2f(2.4,1.8); col*=1.-.5*smoothstep(.075,.05,length(bo))*near;
    if(!up){ let gone=step(.955,sub)*k*step(8.,H); let ribs=smoothstep(.25,.75,abs(fract(q.y/.9)-.5)*2.); let inn=clamp((e-.2)/max(px,.001),0.,1.); col=mix(col,vec3f(.016,.017,.019)*(1.+2.2*ribs*(1.-smoothstep(.2,.6,px))),gone*inn); h-=gone*inn*.35;
      let slot=step(.90,sub)*(1.-step(.955,sub))*k*step(8.,H); let sd=max(abs(lp.x-sz.x*.5)-min(sz.x*.16,1.1),abs(lp.y-sz.y*.5)-sz.y*.34); col=mix(col,vec3f(.014),slot*clamp(-sd/max(px,.001)+.5,0.,1.));
      em=vec3f(1.,.07,.03)*step(.975,hash(sub*47.+7.))*smoothstep(.34+px,.10+px*.5,length(lp-vec2f(sz.x*.12,sz.y*.86)))*5.*clamp(.4/max(px,.001),.0,1.);
      let dr=textureSampleLevel(nt,ns,vec3f(q.x/6.+hs,o.w.y/150.,.4),0.); let d2=textureSampleLevel(nt,ns,vec3f(q.x/1.7+hs,o.w.y/44.,.2),0.); let runs=smoothstep(.46,.70,dr.x*.55+dr.y*.25+d2.x*.2); let breakup=smoothstep(.35,.65,n0.x*.6+n0.y*.4); col*=1.-.42*runs*(.35+.65*breakup); col*=1.-.30*smoothstep(.5,.72,d2.y)*near; col*=1.-.30*smoothstep(min(H*.3,40.),0.,q.y); }
    else { let g0=smoothstep(.45,.7,n0.x*.5+n1.y*.5); col*=1.-.40*g0; col=mix(col,vec3f(.10,.075,.05),smoothstep(.60,.78,n0.y*.6+n2.x*.4)*.35); }
  } else if(m==5u&&rawc&&ribc){ // shanty
    let H=I.b.y; let W=select(select(I.b.x,I.b.z,an.x>.6),1.5708*(I.b.x+I.b.z),(f&16u)!=0u); let base=I.c.rgb; let px=max(mfw.x,mfw.y); let hs=seed*53.+floor(pn.x*2.2+.5)*3.7+floor(pn.y*2.2+.5)*11.3; col=base*(.6+.6*big+.4*(mid-.5))*tc; rough=.85; metal=0.; h=mid*.05;
    if(!up){ let q=vec2f(mu+W*.5,o.l.y); let sh=H/max(round(H/3.),1.); let iy=floor(q.y/sh); let g3=floor(iy/(2.+floor(hash(hs)*3.))); let bw=W/max(round(W/(3.2+2.6*hash(g3*5.3+hs))),1.); let qx=q.x+bw*hash(g3*2.9+hs)*.0; let ix=floor(qx/bw); let id=hash2(vec2f(ix*1.3,iy*2.1)+hs); let t2=hash(id*37.+2.); let t3=hash(id*61.+5.); let blk=hash2(vec2f(floor(ix/2.),floor(iy/2.))+hs*2.1); let fr=vec2f(qx/bw-ix,q.y/sh-iy); let lp=fr*vec2f(bw,sh); let k=1.-smoothstep(.25,.9,px/sh); let near=1.-smoothstep(.02,.09,px); let aa=max(px,.004);
      let hue=mix(vec3f(1.10,1.,.84),vec3f(.82,.98,1.10),blk); col*=mix(vec3f(1.),hue*(.55+.95*t2),.85*k);
      // a recessed room behind a cage, a glazed box pushed out, or a patched blank wall with a cooler
      let kind=t3; let lo=vec2f(.07,.10); let hi=vec2f(.93,.86); let dd=min((fr-lo),(hi-fr))*vec2f(bw,sh); let ins=clamp(min(dd.x,dd.y)/aa+.5,0.,1.); let litp=step(.90,hash(id*83.+3.))*step(.2,hash2(vec2f(floor(iy/5.),floor(ix/4.))+hs)); let warm=mix(vec3f(1.,.60,.25),vec3f(.80,.93,1.),step(.72,hash(id*19.)));
      if(kind<.62){ let deep=mix(vec3f(.020,.021,.022),vec3f(.055,.055,.052)*(.5+t2),smoothstep(.86,.1,fr.y)*.7); col=mix(col,deep,ins*k*.92); h-=ins*.3*k; let win=step(.18,fr.x)*step(fr.x,.18+.5*t2+.1)*step(.38,fr.y)*step(fr.y,.80); em=warm*litp*win*ins*(.7+.9*fr.y)*g.misc.z*1.7*k; let bars=clamp((.03-abs(fract(lp.x/.26)-.5)*.26)/aa+.5,0.,1.)*near; let sill=step(fr.y,.40); let par=clamp((.40-fr.y)*sh/aa,0.,1.)*step(.35,t2); col=mix(col,base*hue*(.45+.7*t2),max(par*k,bars*.8)*ins); }
      else if(kind<.86){ let pane=ins*step(.07,abs(fract(fr.x*3.)-.5)*.5+.02); col=mix(col,vec3f(.03,.036,.04)*(1.+2.*t2),pane*k*.85); em=warm*litp*pane*(.5+.7*fr.y)*g.misc.z*1.6*k; col*=1.+.25*smoothstep(.1,0.,abs(fr.y-.90))*k; }
      else { let u2=lp-vec2f(bw*.3,sh*.42); let ac=max(abs(u2.x)-.42,abs(u2.y)-.30); col=mix(col,vec3f(.16,.16,.15)*(.6+.6*step(.05,abs(fract(lp.y/.12)-.5)*.12)),clamp(-ac/aa+.5,0.,1.)*k); }
      // Behind the cage, leave the exposed machinery and solid panels alone.
      if(kind<.86&&near>.001&&ins>.01){
        let opening=select(ins,ins*step(.40,fr.y),kind<.62);
        let room9=bayRoom((fr-.5)*vec2f(bw,sh),vec2f(bw,sh),wrapRay(o,gn),id,true,px);
        col*=mix(vec3f(1.),room9,.7*near*opening);
        em*=mix(vec3f(1.),room9,near*opening);
      }
      // slab edges, the shadow under each, pipes that run down through everything
      let fl=clamp((.13-lp.y)/aa+.5,0.,1.)*k; col=mix(col,base*1.5,fl); col*=1.-.55*smoothstep(.5,0.,sh-lp.y)*k; let pp=abs(fract(q.x/7.3+hs)-.5)*7.3; col=mix(col,base*.5,clamp((.11-pp)/aa+.5,0.,1.)*k); col=mix(col,col*mix(.72,1.,smoothstep(.2,.8,hash2(vec2f(ix,iy)))),1.-k);
      if(k<1.){ em+=vec3f(1.,.68,.35)*litp*.10*(1.-k)*g.misc.z; }
      let dr=textureSampleLevel(nt,ns,vec3f(q.x/4.+hs,o.w.y/70.,.4),0.); col*=1.-.55*smoothstep(.45,.7,dr.x*.6+dr.y*.4); col=mix(col,vec3f(.13,.055,.025)*(.5+mid),smoothstep(.60,.78,dr.z*.6+n1.x*.4)*.45); }
    else { col*=.7; let g=floor(o.l.xz/vec2f(3.7,2.9)); col*=.6+.8*hash2(g+hs); }
  } else if(m==4u&&rawc&&ribc){ // clutter
    let base=I.c.rgb; col=base; rough=.82; metal=.1; h=mid*.05; if(up){ let w0=o.w.xz; let pz=max(f3w.x,f3w.z); let zone=floor(w0/vec2f(46.,38.)); let turn=hash2(zone)>.5; var w=select(w0,w0.yx,turn); let row=floor(w.y/4.6); let len=5.+13.*hash(row*3.3+zone.x); let cx=floor(w.x/len+hash(row*1.7)*9.); let id=hash2(vec2f(cx,row)+zone*1.9); let f2=vec2f(fract(w.x/len+hash(row*1.7)*9.)*len,fract(w.y/4.6)*4.6); let e=min(min(f2.x,len-f2.x),min(f2.y,4.6-f2.y)); let k=1.-smoothstep(.5,2.6,pz); let ht=hash(id*17.); let gap=smoothstep(.75,.35,e); let shd=smoothstep(1.7,.3,select(f2.y,f2.x,turn))*step(.4,ht);
      var c2=base*(.45+1.15*ht); let tint=hash(id*41.); if(tint>.965){c2=mix(c2,vec3f(.42,.40,.36),.7);} else if(tint>.945){c2=mix(c2,vec3f(.26,.075,.03),.7);} else if(tint>.93){c2=mix(c2,vec3f(.05,.14,.17),.7);} let rib=mix(1.,.7+.5*step(.5,fract(f2.x/.8)),(1.-smoothstep(.15,.5,pz))*step(.5,hash(id*7.))); c2*=rib; c2*=1.-.75*gap; c2*=1.-.45*shd; col=mix(base*.62,c2,k)*(.7+.6*mid); h+=(1.-gap)*.4*ht*k; if(tint<.012){ em=vec3f(1.,.62,.28)*g.misc.z*.8*k*(1.-gap); } }
    else { let y=fract(o.l.y/1.3); col*=.6+.6*step(.3,y); }
  } else `;
// rain has just stopped: roads keep a film of water, deeper in the hollows
const APRON = /* wgsl */`
  // Upper faces of the poured airfield only. The slots terminate at
  // each separate pour. Keep the separate runway and painted bars intact.
  if(gn.y>.94 && abs(o.w.y-330.)<.42 && o.w.z>6174.5 && o.w.z<6365. &&
      abs(o.w.x)<900. && abs(I.b.y-3.2)<.01 && min(I.b.x,I.b.z)>5. &&
      (o.w.z>6235. || o.w.z<6185.)){
    let slabAA=max(f3w.x,f3w.z);
    let slabFade=1.-smoothstep(.18,.61,slabAA);
    let slabSize=I.b.xz;
    let slabUnit=slabSize/max(round(slabSize/vec2f(5.4,4.75)),vec2f(1.));
    let slabUV=o.l.xz+slabSize*.5;
    let slabCell=abs(fract(slabUV/slabUnit+.5)-.5)*slabUnit;
    let cutD=min(slabCell.x,slabCell.y);
    let lipD=min(min(slabUV.x,slabUV.y),min(slabSize.x-slabUV.x,slabSize.y-slabUV.y));
    let cutJointG=seam(cutD,.009,slabAA)*slabFade;
    let gritG=clamp(.52*mid+.31*fine+.17*big,0.,1.);
    let rimG=(1.-smoothstep(.035,.42+slabAA,lipD))*gritG;
    let dirtG=(1.-smoothstep(.013,.16+slabAA,cutD))*slabFade*gritG;
    col*=1.-.28*cutJointG-.23*dirtG-.38*rimG;
    h-=.004*cutJointG;
    rough=clamp(rough+.064*dirtG-.046*rimG,.08,.99);
    // Two tyre tracks aligned to the parked tractor. The pair bends
    // clear of the mast then fades before the next drainage trench.
    let standG=o.w.xz-vec2f(${TUG.x.toFixed(3)},${TUG.z.toFixed(3)});
    if(dot(standG,standG)<324.){
      let axleG=vec2f(${Math.cos(TUG.a).toFixed(7)},${(-Math.sin(TUG.a)).toFixed(7)});
      let railG=dot(standG,vec2f(-axleG.y,axleG.x));
      let steeringG=smoothstep(2.2,16.,railG);
      let tyreG=abs(abs(dot(standG,axleG)-2.76*steeringG)-${TUG.halfTrack.toFixed(3)});
      let lengthG=smoothstep(-6.6,-4.1,railG)*(1.-smoothstep(9.,16.,railG));
      let rubberG=lengthG*slabFade*(.4+.6*gritG)*(.66*seam(tyreG,.107,slabAA)+
        .34*(1.-smoothstep(.061,.32+slabAA,tyreG)));
      col*=1.-.38*rubberG;
      rough=mix(rough,.46,rubberG*.61);
    }
  }
`;
const WET = /* wgsl */`
  if((m==13u||(m==3u&&!ribc))&&o.w.z>6420.&&gn.y>.8){ let ws=textureSampleLevel(nt,ns,vec3f(o.w.x/19.,.31,o.w.z/47.),0.); let pud=smoothstep(.48,.60,ws.x*.5+n1.x*.25+big*.25); let gr=dot(col,vec3f(.3,.5,.2)); col=mix(col,vec3f(gr),.5)*mix(.62,.40,pud); rough=mix(.36,.07,pud); h*=1.-pud*.95; tn*=1.-pud*.9; }
  // no open country here: all the land round the city is built over, down to the haze
  if(m==12u&&unit){ let bl=floor(o.w.xz/vec2f(83.,57.)); let fb=fract(o.w.xz/vec2f(83.,57.)); let lane=max(step(fb.x,.15),step(fb.y,.2)); let sb=floor(o.w.xz/vec2f(19.,14.)); let r0=hash2(sb+bl*3.); let edge=step(.12,min(fract(o.w.x/19.),fract(o.w.z/14.))); col=mix(vec3f(.155,.150,.142)*(.55+.6*hash2(bl))*(.45+.95*r0)*mix(.45,1.,edge),vec3f(.045,.046,.047),lane)*(.75+.5*mid); rough=.9; }
`;
const patch = (src, list) => { for (const [find, make] of list) { if (src.split(find).length !== 2) throw new Error('wall look: not found once: ' + find.slice(0, 70)); src = src.replace(find, () => make(find)); } return src; };
// Under City shares the fortress cladding and puddles, but has no airfield.
export const fortressGeo = src => patch(src, [
  ['if(m==3u){tl=5;tm=6.;}', () => 'if(m==3u&&!ribc){tl=5;tm=6.;}'], ['if(m==5u){tl=3;tm=2.5;hue=.4;}', () => 'if(m==5u){tl=select(3,0,ribc);tm=select(2.5,5.4,ribc);hue=.2;}'],
  ['if(early){ col*=tc; }\n  ', x => x + WALLS], ['  n=bump(n,o.w,h,', x => WET + x]]);
export const wallGeo = src => patch(fortressGeo(src), [['  n=bump(n,o.w,h,', x => APRON + x]]);
export function roofed(src) { for (const [find, make] of swaps) { if (src.split(find).length !== 2) throw new Error('wall look: not found once: ' + find); src = src.replace(find, () => make(find)); } return patch(src, [['return vec4f(max(col,vec3f(0.)),1.);\n}', x => HAZE + x]]); }
