import {filmWGSL} from './job-film.js';
import {groundcover} from './groundcover-look.js';
// The final surface pass for the library's three WebGPU pages. All coordinates
// are local metres. Derivative widths are captured by GEO before diverging.
// Only fragments inside nearby windows trace the extra planes. No instances,
// textures, shadow casters or scene buffers are created for this pass.
const ROOM = /* wgsl */`
// Ray in the plane of a bay, per metre of depth. This stays fixed to a
// building as it turns, and works on both the street and return facades.
fn bayRay(o:O,I:Inst,side:bool)->vec2f{
  let r=rot(o.w-g.eye.xyz,-I.a.w);
  return select(r.xy,r.zy,side)/max(abs(select(r.z,r.x,side)),.10*length(r)+1e-5);
}
// Cylindrical and faceted cladding uses an arclength instead of the box UV.
fn wrapRay(o:O,n:vec3f)->vec2f{
  let r=o.w-g.eye.xyz;
  return vec2f(dot(r.xz,vec2f(n.z,-n.x)),r.y)/max(abs(dot(r,n)),.10*length(r)+1e-5);
}
fn insetMask(p:vec2f,b:vec2f,k:f32)->f32{
  let d=abs(p)-b;
  return 1.-smoothstep(-k,k,max(d.x,d.y));
}
// A bay behind a window. The ray hits one of five walls. A nearer furniture
// plane, an overhead lamp and a curtain occlude the wall at different depths.
// Return the change of reflected and transmitted light relative to plain glass.
fn bayRoom(uv:vec2f,size:vec2f,slope:vec2f,r:f32,home:bool,px:f32)->vec3f{
  let z=2.4+2.5*fract(r*31.);
  let halfSize=max(size*.5,vec2f(.27));
  let start=clamp(uv,-halfSize,halfSize);
  let span=halfSize+vec2f(.20,.17);
  let edge=(span-sign(slope)*start)/max(abs(slope),vec2f(.0001));
  let t=min(z,min(edge.x,edge.y));
  let hit=(start+slope*t)/span;
  let wall=select(hit,vec2f(t/z*2.-1.,hit.y),edge.x<z&&edge.x<edge.y);
  let k=clamp(px*(1.+.4*length(slope))/min(span.x,span.y),.008,.25);
  let tint=select(vec3f(.73,.88,1.04),vec3f(1.09,.97,.84),home||r>.73);
  var light=tint*(.87+.31*hit.y)*mix(1.12,.70,t/z);
  if(edge.y<min(edge.x,z)){
    if(slope.y>0.){
      // Recessed downlights and office strips in the ceiling.
      let strip=insetMask(vec2f(abs(hit.x)-.52,fract(t/1.45)-.5),select(vec2f(.08,.35),vec2f(.065),home),k);
      light=tint*(.90+2.35*strip);
    } else {
      let floorLine=ln(start.x+slope.x*t,.23,.007,px);
      light=vec3f(.43,.36,.30)*(.95-.22*floorLine);
    }
  } else {
    // Built-in shelving, a framed print, or a recess on the back wall.
    let p=wall-vec2f((fract(r*13.)-.5)*.48,.06);
    let recess=insetMask(p,vec2f(.63,.60),k);
    if(r<.36){
      let grid=(p+vec2f(1.2,1.))*vec2f(11.,3.4);
      let a=hash2(floor(grid)+r*8.);
      let books=step(fract(grid.y),.38+.53*a);
      let shelf=insetMask(vec2f(0.,fract(grid.y)-.05),vec2f(.8,.045),k);
      light*=1.-recess*(.15+.40*books+.26*shelf);
    } else if(r<.78){
      let mount=insetMask(p,vec2f(.54,.39),k);
      let printArea=insetMask(p,vec2f(.49,.34),k);
      light*=1.-.74*mount;
      light+=mix(vec3f(.12,.17,.22),vec3f(.5,.36,.19),smoothstep(.0,.10,p.y+.24*p.x))*printArea;
    }
    light*=.70+.30*smoothstep(-.98,-.6,hit.y);
  }
  // At the middle plane a sofa, or a workstation and its screen.
  let midZ=z*(.31+.28*fract(r*7.));
  if(midZ<t){
    let p=(start+slope*midZ)/span-vec2f((fract(r*29.)-.5)*.56,0.);
    let top=select(-.47,-.34,home);
    let body=insetMask(p-vec2f(0.,top-.36),vec2f(.74,.36),k);
    let detail=insetMask(p-vec2f(.13,top+.22),select(vec2f(.25,.17),vec2f(.22,.11),home),k);
    light*=1.-.73*body-.56*detail;
    if(!home){ light+=vec3f(.05,.12,.18)*detail; }
  }
  let lampZ=z*.36;
  if(home&&r>.42&&lampZ<t){
    let u=(start+slope*lampZ)/span-vec2f((fract(r*17.)-.5)*.79,.48);
    let wire=insetMask(u-vec2f(0.,.27),vec2f(.01,.27),k);
    let shade=insetMask(u,vec2f(max(.05,.14-u.y*.32),.095),k);
    light=light*(1.-.68*wire)+vec3f(2.0,1.43,.84)*shade;
  }
  if(home&&r<.67){
    let cloth=(start.x+slope.x*.09)/halfSize.x;
    let lace=smoothstep(.55+r*.52,.61+r*.52,abs(cloth));
    let pleat=cos(cloth*37.+r*5.)*(1.-smoothstep(.025,.11,px));
    light=mix(light,vec3f(.89,.78,.66)*(.88+.19*pleat),.73*lace);
  }
  return light*(.68+.32*smoothstep(.01,.42,t));
}
`;

// Bridge bays share a passage behind the mullions. Intersect the ceiling,
// floor and opposite wall without partitioning the walk at each pane.
const passage = /* wgsl */`
        var inside=vec3f(1.);
        if(concourse){
          let ray=bayRay(o,I,an.x>.6);
          let start=fr.y*ch;
          let bound=(1.84-sign(ray.y)*start)/max(.001,abs(ray.y));
          let t=min(5.,bound);
          let along=uv.x+t*ray.x;
          let height9=start+t*ray.y;
          let aa9=clamp(far*3.,.04,.4);
          let bay=abs(fract(along/7.)-.5)*7.;
          if(bound<5.){
            let lamp=insetMask(vec2f(bay,t-2.4),vec2f(2.6,.17),aa9);
            inside=select(vec3f(.31,.36,.4),vec3f(.72,.78,.83)+lamp*2.,ray.y>0.);
          }else{
            let panel=insetMask(vec2f(bay,height9-.12),vec2f(3.27,1.32),aa9);
            inside=mix(vec3f(.23,.27,.3),vec3f(.61,.77,.85),panel);
            inside+=vec3f(1.,.84,.57)*insetMask(vec2f(0.,height9-1.42),vec2f(1.,.075),aa9);
          }
          let rail=abs(start+.46*ray.y+.95);
          inside*=.36+.64*smoothstep(.025,.025+aa9,rail);
        }else{inside=bayRoom(fr*size,hw*size*2.,bayRay(o,I,an.x>.6),faceSeed,old,far);}`;
const BAYS = /* wgsl */`
      // A blind changes transmitted light, never the outer glass surface.
      pane9=w*(1.-max(frame,bars))*(1.-soft);
      // A pale lower return and slim jamb catch light inside the frame.
      if(flatw&&whole>.5&&far<.09){
        let lip9=min(d2.x*cw,d2.y*ch);
        let fade9=1.-smoothstep(.012,.09,far);
        let edge9=1.-smoothstep(.016,.028+far,abs(lip9-.038));
        let rebate9=select(.035,.095,fr.y<0.&&d2.y*ch<=d2.x*cw);
        col+=vec3f(1.,.96,.88)*rebate9*edge9*fade9*w;
        col*=1.-.19*sill*fade9*smoothstep(.065,.12,(-fr.y-hw.y)*ch);
      }
      // Weather collects at the two ends of a projecting plaster sill.
      if(old&&!rawc&&flatw&&whole>.5&&far<.095){
        let below9=(-fr.y-hw.y)*ch-.13;
        let length9=.18+.46*r;
        let trail9=abs((abs(fr.x)-hw.x)*cw-.036+.035*(mid-.5));
        let run9=(1.-smoothstep(.012,.067+far,trail9))*step(0.,below9)
          *(1.-smoothstep(.0,length9,below9))*(1.-smoothstep(.025,.095,far));
        col*=1.-run9*(.07+.12*st.x);
      }
      if(flatw&&w>.001&&far<.14){
        let size=vec2f(cw,ch);
        let faceSeed=hash2(id*vec2f(1.16,2.71)+o.ln.xz*31.+seed*59.);
        let through=(1.-smoothstep(.035,.14,far))*w*(1.-max(frame,bars))*(1.-.83*blind);
        let inside=bayRoom(fr*size,hw*size*2.,bayRay(o,I,an.x>.6),faceSeed,old,far);
        col*=mix(vec3f(1.),inside,through*.86);
        em*=mix(vec3f(1.),inside,through);
        // Transmitted sky is weak, but gives an unlit room some depth by day.
        em+=inside*through*.012*clamp(g.sunc.w-.58,0.,1.);
        // Reflected light should not erase the room at low exposure.
        em+=max(inside-vec3f(.35),vec3f(0.))*through*.009;
        // Keep the outer pane legible over blinds and shaded rooms.
        let upper9=smoothstep(-hw.y,hw.y,fr.y);
        let shade9=pane9*(1.-smoothstep(.04,.14,far));
        em+=vec3f(.004,.006,.009)*shade9*(.32+upper9)*clamp(g.sunc.w,.18,1.);
        let cloth9=fr.y*ch+.105*bayRay(o,I,an.x>.6).y;
        let slat9=(.5+.5*cos(cloth9*117.45))*(1.-smoothstep(.008,.027,far));
        col*=1.-blind*shade9*(.12+.16*upper9+.13*slat9);
        let border9=1.-smoothstep(.0,.065+far,min(d2.x*cw,d2.y*ch));
        em+=vec3f(.005,.007,.009)*border9*w*near*(1.-soft);
        rough=mix(rough,.105+.105*faceSeed+.06*mid,through);
      }
`;

// Home fronts use measured panels. The bottom step and porch post are geometry.
const DOORS = /* wgsl */`
    if(an.z>.7&&abs(I.b.y-2.1)<.01&&abs(I.b.x-1.05)<.055&&abs(I.b.z-.16)<.01){
      let k=clamp(far,.002,.055);
      let edge=min(I.b.x*.5-abs(uv.x),min(uv.y,2.1-uv.y));
      let surround=1.-smoothstep(.06-k,.06+k,edge);
      let two=select(1.,2.,seed>.44);
      let halfPanel=.42/two;
      let x=select(uv.x,abs(uv.x)-halfPanel,two>1.);
      let y=select(uv.y-.56,uv.y-1.48,uv.y>1.);
      let span=vec2f(halfPanel-.026,.36);
      let field=insetMask(vec2f(x,y),span,k);
      let panel=insetMask(vec2f(x,y),span-.025,k);
      let metalwork=insetMask(vec2f(uv.x-.365,uv.y-1.02),vec2f(.065,.022),k);
      let upper=panel*step(1.,uv.y)*step(.56,seed);
      col*=1.-.60*field+.38*panel;
      col=mix(col,vec3f(.19,.18,.16),.65*surround);
      col=mix(col,vec3f(.047,.066,.074),upper);
      col=mix(col,vec3f(.44,.27,.13),metalwork);
      em+=vec3f(.21,.12,.05)*g.misc.z*upper;
      rough=mix(rough,.18,max(metalwork,upper)); metal=.74*metalwork;
      h+=.013*surround-.018*field+.011*panel+.025*metalwork;
    }
`;
// The same crown mesh is used for saplings, street trees and stands of pine.
// Instead of a checker pattern, split the colour into sunlit sprays, deep leaf
// clusters and damp bark. The smallest leaves merge into the canopy at distance.
const CROWN = /* wgsl */`
  var gap9=false;
  if(m==15u&&(f&4096u)!=0u&&!unit){
    // Soft grasses share a material with trees but have no central trunk.
    let tipG=smoothstep(.0,.87,o.l.y/max(.01,I.b.y));
    col=I.c.rgb*mix(vec3f(.45,.42,.38),vec3f(1.39,1.26,.94),tipG)*(.81+.4*fine);
    rough=.78; h=.0006*fine;
  }
  if(m==15u&&!unit&&!ribc&&!rawc&&(f&4096u)==0u){
    let local9=o.l/max(I.b.xyz,vec3f(.01));
    let branch9=dot(o.ln,o.ln)>3.;
    let trunk9=branch9||(length(local9.xz)<.052&&local9.y<.42);
    let close9=1.-smoothstep(.016,.13,far);
    if(trunk9){
      // Coarse lateral fissures and short scaling plates. Noise coordinates
      // are local metres, independent of crown diameter and instance angle.
      let split9=textureSampleLevel(nt,ns,o.l/vec3f(.88,4.2,.88)+seed,log2(max(1.,far*73.)));
      let chip9=textureSampleLevel(nt,ns,(o.l+.016*split9.xyz)/vec3f(.32,.66,.32),log2(max(1.,far*200.)));
      let ridge9=smoothstep(.2,.55,split9.w*.68+chip9.z*.32);
      let pale9=smoothstep(.49,.77,split9.x*.51+chip9.w*.49);
      let damp9=1.-smoothstep(.06,.69,o.l.y+.19*(n2.w-.5));
      let wood9=mix(vec3f(.068,.047,.029),vec3f(.189,.158,.113),pale9);
      col=mix(vec3f(.079,.061,.042),wood9*(.49+.71*ridge9),close9)*(1.-.36*damp9);
      h=close9*(.0036*ridge9+.0015*chip9.x); rough=.82+.1*split9.x;
    } else {
      let cluster=.28*n1.y+.34*n2.x+.23*n2.z+.15*n2.w;
      let spray=smoothstep(.27,.68,cluster);
      let young=clamp(.25*local9.y+.68*spray,0.,1.);
      let warm=mix(vec3f(.81,.94,1.07),vec3f(1.21,1.03,.75),young);
      let green=I.c.g>I.c.r&&I.c.g>I.c.b;
      col*=select(vec3f(1.),warm,green)*(.65+.70*spray);
      gap9=close9>.1 && .65*n2.w+.35*n2.z < .24*close9;
      let leaf9=smoothstep(.25,.68,n2.w*.65+n2.z*.35);
      col*=1.+close9*.48*(leaf9-.5);
      h=mix(h,.028*leaf9+.055*spray,close9);
      rough=.76+.14*(1.-leaf9);
    }
  }
`;
const FINISH = suburb => /* wgsl */`
  // Flat, unflagged trim only. Keep the custom metals, baked palette, drone
  // parts, cloth, signage and field meshes on their authored finishes.
  if(f==0u&&far<.20){
    let detail=1.-smoothstep(.04,.20,far);
    let timber=I.c.r>I.c.g*1.24&&I.c.g>I.c.b*1.09&&I.c.b<.20;
    let across=select(I.b.x,I.b.z,an.x>.6);
    let along=select(I.b.y,I.b.z,up);
    let plank=select(uv,uv.yx,across>along);
    let grain=textureSampleLevel(nt,ns,vec3f(plank.x/.53,plank.y/6.,seed),max(0.,log2(max(far*54.,1.))));
    let marks=select(.35*(fine-.5),.52*(grain.w-.5)+.22*(grain.y-.5),timber);
    col*=1.+detail*(marks+.16*(mid-.5));
    rough=mix(rough,clamp(.64+.3*marks+.10*mid,.50,.9),detail);
    h=mix(h,.003*grain.w+.004*fine,detail);
    ${suburb ? DOORS : ''}
  }
  if((m==1u||m==2u||m==9u)&&!up&&(f&16u)==0u&&I.b.y>2.5&&!(rawc&&ribc)){
    // A dirty splash course, mineral runoff beneath the cap and a darker
    // return under the roof. Damp stays off the polished glass.
    let matt=smoothstep(.50,.74,rough);
    let head=max(I.b.y-o.l.y,0.);
    let foot=1.-smoothstep(.035,.54,o.l.y+(mid-.5)*.36);
    let drip=smoothstep(.44,.72,st.x*.54+n1.y*.29+n2.y*.17);
    let eave=(1.-smoothstep(.0,.19+.39*drip,head));
    let patina=matt*(1.-smoothstep(.12,.56,far));
    col*=1.-patina*(.25*eave+foot*(.19+.17*drip)+.07*drip);
    rough=mix(rough,.58,patina*foot*drip);
  }
`;

const SHOP = /* wgsl */`
    // Many kit windows were single luminous rectangles. Keep the lamp
    // colour and the district's occupancy, add depth and frame spacing.
    if(f==7u&&an.z>.8&&I.b.z<=.16&&I.b.x>=1.2&&I.b.y>=1.10&&I.b.y<=3.05&&I.c.r>.84&&I.c.g>.48&&I.c.b>.23&&far<.23){
      let nk=1.-smoothstep(.06,.23,far);
      let count=max(round(I.b.x/3.5),1.);
      let width=I.b.x/count;
      let u=(o.l.x+I.b.x*.5)/width;
      let pix=vec2f((fract(u)-.5)*width,o.l.y-I.b.y*.5);
      let size=vec2f(width,I.b.y);
      let edge=size*.5-abs(pix);
      let seam9=1.-smoothstep(.038-far,.064+far,min(edge.x,edge.y));
      let r=hash2(floor(I.a.xz*.24)+floor(u)*1.7+seed*87.);
      let inside=bayRoom(pix,size,bayRay(o,I,false),r,I.b.y<1.88,far);
      col=mix(col,vec3f(.042,.050,.056)*inside,nk);
      em*=mix(vec3f(1.),inside*(1.-.90*seam9),nk);
      rough=mix(rough,mix(.17,.59,seam9),nk);
      h=mix(h,.014*seam9,nk);
    }
`;

// Bit 8192 marks a surface with a measured finish. Low four bits distinguish
// the craft, bit 16 is still used by non-box meshes. Tags are kept on the CPU
// and decoded as plain in GEO, so ceramic never invokes the water shader.
const TACTILE = /* wgsl */`
  if((f&8192u)!=0u&&!meadowMask){
    let kind9=f&15u;
    let mat9=I.c.rgb;
    let pix9=max(far,.0001);
    let mill9=1.-smoothstep(.001,.009,pix9);
    let detail9=1.-smoothstep(.006,.065,pix9);
    let coarse9=1.-smoothstep(.04,.24,pix9);
    let base9=uv+vec2f(seed*7.1,seed*9.3);
    let fw9=max(fw,vec2f(.0001));
    let across9=select(I.b.x,I.b.z,an.x>.6);
    let along9=select(I.b.y,I.b.z,up);
    let grain9=select(base9,base9.yx,across9>along9);
    col=mat9; h=0.; rough=.68; metal=0.; em=vec3f(0.);
    if((f&2097152u)!=0u){
      // Shelved goods. One instance can carry a whole stack of cartons.
      // Match the divisions at the corners and fade print below pixel scale.
      let extentC=max(vec2f(.02),vec2f(across9,along9));
      let countsC=max(vec2f(1.),round(extentC/vec2f(.415,select(.342,.415,up))));
      let gridC=(uv/extentC+vec2f(.5,select(0.,.5,up)))*countsC;
      let texelC=fw9*countsC/extentC;
      let packC=fract(gridC);
      let tintC=hash2(floor(gridC)+seed*137.);
      let widthC=max(texelC.x,texelC.y);
      let readC=1.-smoothstep(.055,.29,widthC);
      let distC=min(packC,1.-packC);
      let seamC=(1.-smoothstep(.003,.022+widthC,min(distC.x,distC.y)))*readC;
      let bandC=abs(packC.y-.16-.55*step(.58,seed));
      let printC=(1.-smoothstep(.052,.069+widthC,bandC))*readC;
      let tapeC=(1.-smoothstep(.048,.064+widthC,abs(packC.x-.5)))*readC;
      let labelC=abs(packC-vec2f(.29,.41));
      let paperC=(1.-smoothstep(1.,1.09+widthC*6.,max(labelC.x*5.3,labelC.y*8.2)))*readC;
      let barsC=step(.55,fract(packC.x*29.+seed))*(1.-smoothstep(.004,.018,widthC));
      col=mat9*(.84+.28*tintC+.066*mid);
      col=mix(col,vec3f(.86,.755,.55),select(.56*printC,.68*tapeC,up));
      col=mix(col,vec3f(.81,.786,.703)*(1.-.81*barsC),paperC);
      col*=1.-.53*seamC;
      h=.0006*fine+.00039*paperC-.004*seamC;
      rough=.74-select(.18*printC,.41*tapeC,up)-.17*paperC;
    } else if(kind9<=1u){
      // Oil follows the grain. A board is 145 x 725 mm on the parquet.
      // A diagonal row offset yields a continuous right-angle herringbone
      // pattern with one board end meeting the long side of its neighbour.
      var b9=grain9;
      var key9=seed;
      var seam9=0.;
      var value9=1.;
      let floor9=uv+vec2f(0.,min(0.,seed));
      if(kind9==1u&&(f&192u)!=0u){
        // 140 and 185 mm plank floors. End joints offset independently in
        // each run, quantised to a quarter board. Filter bevels by coverage.
        let broad9=(f&128u)!=0u;
        let sizeP=select(vec2f(.140,2.7),vec2f(.185,3.),broad9);
        let rowP=floor(floor9.x/sizeP.x);
        let startP=.25*floor(hash(rowP*8.711)*4.);
        let pP=floor9/sizeP+vec2f(0.,startP);
        let localP=fract(pP);
        let gapP=min(localP,vec2f(1.)-localP)*sizeP;
        let darkP=min(gapP.x,gapP.y);
        seam9=(1.-smoothstep(.0005,.0024+pix9,darkP))*detail9*min(1.,.004/pix9);
        key9=hash2(floor(pP)+41.);
        b9=localP*sizeP+vec2f(19.2,5.73)*key9;
        value9=1.+coarse9*(.284*(key9-.5)-.083*seam9);
      }else if(kind9==1u){
        let grid9=vec2f(floor9.x+floor9.y,floor9.y-floor9.x)*(.70710678/.145);
        let cell9=floor(grid9);
        let row9=fract((cell9.x-cell9.y)/10.)<.5;
        let axes9=select(grid9.yx-vec2f(cell9.x+1.,0.),grid9-vec2f(cell9.y,0.),row9);
        let pl9=vec2f(fract(axes9.x/10.)*10.,fract(axes9.y));
        let d9=min(pl9,vec2f(5.,1.)-pl9)*.145;
        seam9=(1.-smoothstep(.0005,.002+pix9,min(d9.x,d9.y)))*detail9*min(1.,.004/pix9);
        key9=hash2(floor(axes9/vec2f(10.,1.))+select(17.,41.,row9));
        b9=pl9.yx*.145+vec2f(key9*9.,key9*4.);
        value9=1.+coarse9*(.27*(key9-.5)+select(-.042,.042,row9));
      }
      let rings9=textureSampleLevel(nt,ns,vec3f(b9/vec2f(.28,2.96),key9),max(0.,log2(96.*pix9)));
      let stria9=sin(b9.x*420.+rings9.x*16.+rings9.z*5.)*mill9;
      let grainV9=(.34*(rings9.z-.5)+.25*(rings9.w-.5))*detail9+.058*stria9;
      col=mat9*(value9+.11*(mid-.5)+grainV9)*(1.-.54*seam9);
      // Broad sawn surfaces take highlights from real lamps. Keep their
      // roughness above the expensive screen reflection threshold.
      rough=clamp(.54+.06*key9-.24*grainV9+.16*seam9,.48,.74);
      h=.0018*grainV9-.0019*seam9;
    } else if(kind9==2u&&(f&192u)==192u){
      // Terraces inn. Cobalt rosettes on square glazed tiles. An anchored
      // 148 mm course continues over the separate piers and window heads.
      // Fade toward area coverage as the individual petals go subpixel.
      let faceA=vec2f(select(o.w.x,o.w.z,an.x>.6),select(o.w.y,o.w.z,up));
      let unitA=faceA/.148;
      let cellA=floor(unitA);
      let qA=fract(unitA)-.5;
      let edgeA=.5-max(abs(qA.x),abs(qA.y));
      let resA=1.-smoothstep(.008,.048,pix9);
      let aaA=clamp(pix9/.148,.008,.14);
      let hueA=hash2(cellA+.39)-.5;
      let jointA=mix(.053,1.-smoothstep(.007,.018+min(aaA,.044),edgeA),resA);
      let lobeA=vec2f(max(abs(qA.x),abs(qA.y)),min(abs(qA.x),abs(qA.y)));
      let leafA=length((lobeA-vec2f(.242,.0))*vec2f(.58,1.));
      let paintA=1.-smoothstep(.063,.074+aaA,min(leafA,abs(length(qA)-.437)*2.6));
      let glazeA=vec3f(.72,.703,.601)*(.964+.092*hueA);
      let dyeA=mix(vec3f(.018,.079,.184),mat9,.18+.075*hueA);
      let patternA=mix(glazeA,dyeA,mix(.34,paintA,resA));
      let wearA=smoothstep(.836,.973,hash2(cellA+vec2f(63.,7.)))*resA;
      col=mix(patternA*(.95+.09*mid-.049*wearA),vec3f(.334,.304,.274),jointA);
      rough=mix(.262+.059*hueA+.128*wearA,.792,jointA);
      h=.00047*mid-.0025*jointA+.00032*hueA*resA;
    } else if(kind9==2u&&(f&192u)!=0u){
      // Limestone porcelain. Large cut faces, thin eased edges, soft
      // fossils and low gloss distinguish the concourse from the washroom.
      let gridP=select(vec2f(.6,1.2),vec2f(.6,.6),(f&128u)!=0u);
      let unitsP=(uv+vec2f(0.,min(0.,seed)))/gridP;
      let blockP=floor(unitsP);
      let faceP=hash2(blockP+17.);
      let pP=(fract(unitsP)-.5)*gridP;
      let seamP=gridP*.5-abs(pP);
      let lineP=min(seamP.x,seamP.y);
      let jointP=(1.-smoothstep(.0004,.0024+pix9,lineP))*min(1.,.0036/pix9)*coarse9;
      let rimP=(1.-smoothstep(.001,.006+pix9,lineP))*detail9;
      let poolP=textureSampleLevel(nt,ns,vec3f((pP+faceP)/vec2f(.851,.278),faceP),max(0.,log2(142.*pix9)));
      let shellP=smoothstep(.642,.76,.5*poolP.y+.5*poolP.w)*detail9;
      col=mat9*(.945+.11*faceP+.164*(poolP.z-.5)*coarse9-.128*shellP-.29*jointP);
      rough=.432+.061*mid+.123*shellP+.238*jointP;
      h=.00062*poolP.z-.0013*rimP-.0018*jointP;
    } else if(kind9==2u){
      // Staggered glazed field tile. Matte grout, bevel and a pooled glaze.
      let tile9=select(vec2f(.24,.12),vec2f(.24),up);
      let run9=(uv+vec2f(0.,min(0.,seed)))/tile9;
      let p9=run9+vec2f(select(fract(floor(run9.y)*.5),0.,up),0.);
      let d9=(.5-abs(fract(p9)-.5))*tile9;
      let a9=1.-smoothstep(.001,.003+pix9,min(d9.x,d9.y));
      let joint9=a9*min(1.,.006/pix9)*coarse9;
      let rim9=(1.-smoothstep(.0,.01+pix9,min(d9.x,d9.y)))*detail9;
      let dye9=hash2(floor(p9)+max(0.,seed)*16.);
      col=mix(mat9*(1.+(.17*(dye9-.5)-.12*rim9)*coarse9),vec3f(.24,.23,.20),joint9);
      rough=mix(.185+.075*dye9,.86,joint9);
      h=.00051*mid-.0026*joint9-.0011*rim9+.0005*dye9*detail9;
    } else if(kind9==3u&&(f&192u)==192u){
      // Printed jackets, using the actual plane of a leaning folio or
      // a flat copy. Integrate fine rules at the pixel footprint.
      let qJ=select(vec2f(-o.l.z/I.b.z+.5,o.l.y/I.b.y),
                    vec2f(-o.l.z/I.b.z+.5,.5-o.l.x/I.b.x),up);
      let pxJ=clamp(pix9/max(.08,I.b.z),.002,.2);
      let keyJ=hash(seed*251.7);
      let hazeJ=vec3f(.735,.738,.65);
      let darkJ=vec3f(.074,.094,.102);
      var jacketJ=mat9*(.94+.12*mid);
      let lightJ=dot(mat9,vec3f(.3,.59,.11))>.354;
      let inkJ=select(hazeJ,darkJ,lightJ);
      if((an.x>.6&&I.b.y>.1)||(up&&I.b.y<.1)){
        let marginJ=select(.078,.011,keyJ>.68);
        let coverJ=insetMask(qJ-vec2f(.5,.429),vec2f(.5-marginJ,.411-marginJ),pxJ);
        let pJ=qJ+seed*13.;
        let heightJ=.41+.135*sin(pJ.x*5.)+.041*sin(pJ.x*18.)+.052*(mid-.5);
        let bankJ=smoothstep(heightJ-pxJ,heightJ+pxJ,qJ.y);
        let skyJ=mix(vec3f(.451,.586,.663),hazeJ,qJ.y);
        let groveJ=mix(vec3f(.081,.135,.08),vec3f(.522,.508,.262),mid);
        var imageJ=mix(groveJ*(.32+1.23*fine),skyJ,bankJ);
        if(keyJ<.38){
          let blockJ=floor(qJ.x*7.);
          let faceJ=1.-smoothstep(.0,pxJ,qJ.y-.233-.484*hash(seed+blockJ));
          let windowJ=insetMask(fract(qJ*vec2f(14.,12.))-.5,vec2f(.287,.31),pxJ*8.);
          imageJ=mix(skyJ,mix(mix(mat9,hazeJ,.22),darkJ,windowJ),faceJ);
        }else if(keyJ>.676){
          let printInkJ=mix(darkJ,vec3f(.748,.155,.062),fract(seed*76.));
          let pointJ=(qJ-vec2f(.273+.419*seed,.428))*vec2f(1.,1.3);
          let silhouetteJ=select(length(pointJ),abs(pointJ.x)+abs(pointJ.y),keyJ>.838);
          let radiusJ=.16+.213*fract(seed*53.);
          let fillJ=1.-smoothstep(radiusJ-pxJ,radiusJ+pxJ,silhouetteJ);
          let hatchJ=.5+.5*cos(51.*(pointJ.x+pointJ.y));
          imageJ=mix(mix(hazeJ,mat9,qJ.x),printInkJ,
            fillJ*mix(1.,.426+.574*hatchJ,step(.908,keyJ)*detail9));
        }
        jacketJ=mix(jacketJ,imageJ,coverJ);
        let rowJ=floor(qJ.x*17.);
        let printJ=insetMask(qJ-vec2f(.415,.885),vec2f(.326,.042),pxJ)
          *mix(.6,step(.264,hash(rowJ+seed)),1.-smoothstep(.009,.046,pxJ));
        let ruleJ=insetMask(qJ-vec2f(.241,.804),vec2f(.153,.009),pxJ);
        jacketJ=mix(jacketJ,inkJ,clamp(printJ+ruleJ,0.,1.));
      }else{
        let edgeJ=select(o.l.x/I.b.x+.5,o.l.y/I.b.y,I.b.y<.1);
        jacketJ=mix(jacketJ,hazeJ,.83*insetMask(vec2f(edgeJ-.5,0.),vec2f(.393,.5),pxJ));
      }
      col=jacketJ; rough=.536+.096*mid; h=.00022*fine;
    } else if(kind9==9u&&(f&192u)==192u){
      // Skim plaster. A broad trowel variation and sub-millimetre tooth
      // use the existing noise fields, with no extra texture reads.
      let tooth9=(fine-.5)*detail9;
      col=mat9*(1.+.078*(mid-.5)+.046*(big-.5)+.064*tooth9);
      rough=.864+.054*tooth9;
      h=.00032*tooth9+.00059*(mid-.5);
    } else if(kind9==3u&&(f&64u)!=0u){
      // Quarter-turn, half-metre loop pile. Adjacent tiles have the same
      // dye but present different nap to the eye. Resolve rows at close range.
      let blockT=floor(uv*2.);
      let flipT=fract((blockT.x+blockT.y)*.5)>.25;
      let napT=select(uv,uv.yx,flipT);
      let hueT=hash2(blockT);
      let loopT=textureSampleLevel(nt,ns,vec3f(napT/vec2f(.087,.517),hueT),max(0.,log2(307.*pix9)));
      let ribT=cos(napT.x*1256.64+2.2*loopT.z)*mill9;
      let jointT=max(ln(uv.x,.5,.002,fw9.x),ln(uv.y,.5,.002,fw9.y));
      col=mat9*(1.+.173*(hueT-.5)*coarse9+.27*(loopT.z-.5)*detail9+.053*ribT-.25*jointT);
      rough=.887+.066*loopT.y;
      h=.0014*loopT.w+.00048*ribT-.002*jointT;
    } else if(kind9==3u){
      // Warp and weft are only resolved within arm's reach. At grazing
      // angles a soft nap scatters more light than the face of the fabric.
      let weave9=cos(base9.x*1680.)*cos(base9.y*1970.)*(1.-smoothstep(.0006,.0022,pix9));
      let graze9=1.-clamp(abs(dot(gn,normalize(g.eye.xyz-o.w))),0.,1.);
      let nap9=textureSampleLevel(nt,ns,vec3f(base9/.22,seed),max(0.,log2(126.*pix9)));
      col=mat9*(.93+.14*mid+.23*(nap9.z-.5)*detail9+.088*weave9)+vec3f(.038)*graze9*graze9;
      rough=.86+.085*nap9.w; h=.00027*weave9+.0016*nap9.w*detail9;
      // Cloth-bound editions. The five physical spines are indexed in
      // local Z, irrespective of shelf orientation. Fade the gold rules
      // as they approach a pixel, leaving just the binding and page block.
      if((f&128u)!=0u){
        let vol9=(o.l.z/I.b.z+.5)*5.;
        let dye9=hash(floor(vol9)+seed*19.);
        let cut9=abs(fract(vol9)-.5)*I.b.z*.2;
        let page9=smoothstep(.001,.004+pix9,I.b.z*.091-cut9);
        let edge9=vec3f(.812,.742,.577)*(.86+.14*dye9+.064*(nap9.w-.5));
        let band9=min(abs(o.l.y-.034),abs(o.l.y-I.b.y*(.63+.08*dye9)));
        let foil9=(1.-smoothstep(.003,.005+pix9,band9))*page9*mill9;
        col=mix(col,select(vec3f(.041,.047,.038),edge9,dye9>.35),.27+.6*dye9);
        let line9=abs(o.l.y-I.b.y*(.46+.22*dye9));
        let stamp9=(1.-smoothstep(.016,.018+pix9,line9))*page9*detail9;
        col=mix(col,select(edge9,vec3f(.089,.076,.052),dye9>.5),.78*stamp9);
        if(up){
          col=mix(col,edge9,page9);
          rough=.904;
        }else if(an.x>.6){
          col=mix(col,vec3f(.682,.409,.137),foil9);
          rough=mix(rough,.39,foil9);
          metal=.56*foil9;
        }
      }
    } else if(kind9==9u&&(f&192u)==64u){
      // Folded and painted steel exposed to rain. Use the existing filtered
      // noise for the enamel. Only longer drips survive at the lane scale.
      let ageP=clamp(.14+.64*fract(seed*9.13),0.,1.);
      let runoffP=.5+.5*sin(uv.x*43.3+seed*117.+.9*big+.22*o.w.y);
      let washP=coarse9*smoothstep(.47,.89,runoffP*.41+.36*big+.23*mid);
      let endP=select(uv.y,min(I.b.z*.5-abs(uv.y),I.b.x*.5-abs(uv.x)),up);
      let lipP=1.-smoothstep(.003,.021+pix9,abs(endP));
      let pitP=detail9*smoothstep(.639,.79,.6*mid+.4*fine+.103*lipP);
      let oxideP=ageP*pitP*(.12+.73*lipP+.25*washP);
      let enamelP=mat9*(1.+.115*(mid-.5)+.042*(fine-.5)-.27*ageP*washP);
      col=mix(enamelP,vec3f(.229,.092,.035)*(.7+.56*mid),oxideP);
      rough=.365+.104*ageP+.17*oxideP+.084*washP;
      metal=.092+.167*oxideP;
      h=.00021*fine-.0008*oxideP;
    } else if(kind9==4u||kind9==9u){
      let brass9=kind9==4u;
      let uv9=select(base9/.22,grain9/vec2f(.092,1.44),brass9);
      let grainM9=textureSampleLevel(nt,ns,vec3f(uv9,seed),max(0.,log2(205.*pix9)));
      let brush9=(grainM9.w-.5)*mill9;
      let dull9=smoothstep(.52,.74,n1.y*.55+n2.z*.45);
      let edges9=1.-min(1.,dot(n,gn));
      if(brass9){
        let tarnish9=dull9*detail9;
        col=min(vec3f(.68),mat9*(1.+.13*brush9)*mix(vec3f(1.),vec3f(.68,.77,.73),tarnish9));
        rough=.26+.10*tarnish9+.12*brush9; metal=.86-.16*tarnish9;
      } else {
        col=mat9*(1.+.09*brush9+.20*edges9);
        rough=.54+.08*brush9-.06*edges9; metal=.08;
      }
      h=.00045*brush9;
    } else if(kind9==5u&&(f&192u)==192u){
      // Wanhua lane. The 46 mm ceramic face and 4 mm joint are an art
      // choice. Fade the high-frequency edge to area-weighted coverage,
      // keeping rain tracks active when individual tiles are subpixel.
      let cellT=vec2f(uv.x,select(o.w.y,uv.y,up)) * 20.;
      let gapT=(.5-abs(fract(cellT)-.5))*.05;
      let fineT=1.-smoothstep(.004,.024,pix9);
      let bondT=mix(.1536,1.-smoothstep(.001,.0025+min(pix9,.0035),min(gapT.x,gapT.y)),fineT);
      let blockT=floor(cellT);
      let tintT=hash2(blockT+vec2f(22.67,3.67))-.5;
      let repairedT=smoothstep(.925,.989,hash2(floor(blockT/vec2f(5.,7.))+vec2f(91.,17.)));
      let runT=vec2f(uv.x*8.2+seed*.6,o.w.y*.28);
      let rainT=textureSampleLevel(nt,ns,vec3f(runT,seed),clamp(log2(max(.01,174.*pix9)),0.,5.)).x;
      let stainT=smoothstep(.496,.823,rainT*.65+big*.21+mid*.14)*select(1.,.14,up)*coarse9;
      let layerT=mix(mat9,mat9*vec3f(.81,.91,.93),repairedT*coarse9);
      let glazeT=layerT*(1.+.21*tintT*fineT+.069*(fine-.5)-.28*stainT);
      col=mix(glazeT,vec3f(.211,.201,.182)*(.72+.46*mid-.16*stainT),bondT);
      rough=.289+.389*bondT+.134*stainT+.09*tintT*fineT;
      h=.00046*fine-.00168*bondT+.00064*tintT*fineT;
    } else if(kind9==5u&&(f&64u)!=0u){
      // Half-bond brick. Anchor vertical courses to elevation so the joint
      // crosses a split plinth. Average mortar coverage beyond pixel scale.
      let courseB=select(o.w.y,uv.y,up)/.0762;
      let unitB=vec2f(uv.x/.2032+fract(floor(courseB)*.5),courseB);
      let cellB=hash2(floor(unitB)+seed*91.);
      let arrisB=(.5-abs(fract(unitB)-.5))*vec2f(.2032,.0762);
      let edgeB=min(arrisB.x,arrisB.y)+.0022*(fine-.5);
      let mortarB=mix(.16,1.-smoothstep(.003,.006+pix9,edgeB),detail9);
      let firedB=mat9*(1.+.48*(cellB-.5)*coarse9+.246*(mid-.5)+.215*(fine-.5));
      let saltB=smoothstep(.685,.842,.5*mid+.5*big);
      col=mix(firedB+vec3f(.076,.067,.05)*saltB,vec3f(.248,.215,.173)*(.8+.35*mid),mortarB);
      rough=.775+.11*mortarB+.075*mid;
      h=.00185*fine-.0047*mortarB+.0021*cellB*detail9;
    } else if(kind9==5u&&(f&128u)!=0u){
      // Dressed limestone. World height keeps the beds continuous across
      // separate jambs, buttresses and quoins on a sloping civic plot.
      let plane9=select(o.w.y,uv.y,up);
      let course9=floor(plane9/.384);
      let shift9=select(0.,.407,(i32(course9)&1)==1);
      let stone9=vec2f(uv.x+shift9,plane9);
      let cell9=floor(stone9/vec2f(.814,.384));
      let tint9=hash2(cell9+.397);
      let bond9=max(ln(stone9.x,.814,.012,fw9.x),ln(plane9,.384,.014,fw9.y));
      let chisel9=textureSampleLevel(nt,ns,vec3f(stone9/vec2f(.72,.21),seed),max(0.,log2(124.*pix9)));
      let pore9=(chisel9.x-.5)*detail9;
      let wear9=smoothstep(.57,.8,.51*mid+.49*big);
      col=mat9*(.935+.11*(mid-.5)+.14*tint9+.12*pore9-.36*bond9-.17*wear9);
      rough=.76+.096*mid+.065*bond9;
      h=.0018*fine+.0011*pore9-.005*bond9;
    } else if(kind9==5u){
      // A polished cement matrix with pale shell, quartz and dark aggregate.
      let chips9=textureSampleLevel(nt,ns,vec3f(base9/.33,seed),max(0.,log2(84.*pix9)));
      let speck9=smoothstep(.54,.68,chips9.z*.6+chips9.w*.4)*detail9;
      let dark9=(1.-smoothstep(.28,.42,chips9.w))*detail9;
      let joint9=max(ln(uv.x,1.22,.003,fw9.x),ln(uv.y,1.22,.003,fw9.y))*coarse9;
      col=mat9*(1.+.17*(mid-.5)+.12*(fine-.5)-.33*dark9-.46*joint9);
      col+=vec3f(.078,.072,.063)*speck9;
      rough=.52+.08*mid-.04*speck9+.13*joint9;
      h=.0014*fine+.00049*speck9-.0025*joint9;
    } else if(kind9==11u&&(f&192u)==128u){
      // Honed marble cut in a single piece. Broad veins drift through
      // the stone. Filter their finer edges before they become subpixel.
      let cloudM=textureSampleLevel(nt,ns,vec3f(base9*vec2f(.76,1.53),seed),max(0.,log2(151.*pix9)));
      let warpM=(cloudM.w-.5)*.67+(mid-.5)*.119+(fine-.5)*.037;
      let lineM=abs(fract(dot(base9,vec2f(1.15,-1.93))+warpM)-.5);
      let strandM=(1.-smoothstep(.004,.021+pix9*6.,lineM))*mill9;
      let veinM=(1.-smoothstep(.021,.133,lineM))*detail9;
      col=mat9*(1.+.178*(cloudM.z-.5)+.05*(fine-.5)-.082*veinM-.127*strandM);
      rough=.307+.081*cloudM.x+.028*veinM;
      h=.00009*fine-.000055*strandM;
    } else if(kind9==11u){
      let pool9=smoothstep(.3,.71,fine);
      col=mat9*mix(vec3f(.94,.96,.98),vec3f(1.04,1.02,.99),pool9);
      rough=.147+.064*pool9; h=.0007*fine;
    } else if(kind9==12u){
      // Unit terrain retains the lawn's original colour and physical height.
      // The photographed grass map is shared by verges and garden plots.
      let patch9=smoothstep(.36,.68,.51*big+.29*mid+.2*far0.y);
      let straw9=smoothstep(.57,.76,n1.w*.64+n2.x*.36);
      let root9=vec3f(.12,.085,.039)*(.80+.45*mid);
      let meadow9=mat9*mix(vec3f(.78,.92,.86),vec3f(1.27,1.05,.77),patch9);
      col=mix(meadow9,root9,.40*straw9)*mix(vec3f(1.),tc,.85);
      rough=.88+.06*mid; h=.018*fine+.023*mid;
    } else if(kind9==13u){
      // These meshes already have joints. Use only the grain of the
      // scanned surfaces, with a thinner relief where a coating fills it.
      let coat9=f&192u;
      if(coat9==64u){
        // Individually modelled glazed vestibule tiles, no second grout grid.
        let glaze9=(fine-.5)*coarse9+.18*(n2.w-.5)*detail9;
        col=mat9*(1.+.058*glaze9);
        rough=.266+.062*glaze9+.043*seed;
        h=.00021*glaze9;
      }else{
        let stripe9=coat9==128u;
        let cement9=coat9==192u;
        let strength9=select(select(.81,.32,stripe9),.58,cement9);
        let grain9=clamp(tc,vec3f(.54),vec3f(1.54));
        let tide9=(fine-.5)*.12+(mid-.5)*.14;
        let wear9=smoothstep(.53,.77,n2.w)*detail9*select(.0,.17,stripe9);
        col=mat9*mix(vec3f(1.),grain9,strength9)*(1.+tide9*coarse9-wear9);
        rough=select(select(.774,.513,stripe9),.683,cement9)+.055*(mid-.5);
        tn*=strength9;
        tg*=.53*strength9;
        h=.00053*fine*detail9-.00067*wear9;
      }
    }
  }
`;

export function finishGeometry(src,patch){
  const cleanup=(globalThis.__BIOME__==='city'||globalThis.__BIOME__==='towers')&&/^[123]$/.test(new URLSearchParams(globalThis.location?.search||'').get('jobSeed'));
  if(globalThis.__BIOME__==='towers')src=patch(src,[
    ['if(band){cw=3.0;ch=3.5;}',s=>s+' let concourse=band&&seed<0.; if(concourse){cw=3.5;ch=4.5;}'],
    ['if(band){hw=vec2f(.485,.26);}',s=>s+' if(concourse){hw=vec2f(.482,.36);}'],
    ['let lk=mix(lit,',()=> 'let lk=mix(select(lit,.065+.035*r,concourse),'],
  ]);
  const bays=globalThis.__BIOME__==='towers'
    ? BAYS.replace(/let inside=bayRoom[^;]+;/,passage)
    : BAYS;
  src=groundcover(src,patch);
  // Monument draws its own curtain walls before the common bay shader.
  if(src.includes('h-=w*.2*k;')) src=patch(src,[
    ['h-=w*.2*k;',x=>x+' pane9=w*(1.-frame)*k;']
  ]);
  const suburb=globalThis.__BIOME__==='suburb';
  const house = suburb ? `
      var cols=max(floor((wide-.5)/cw),1.);
      if(old&&flatw&&I.b.y>=2.65&&I.b.y<6.4&&wide>=3.&&min(I.b.x,I.b.z)>2.2){
        // Fit the standard bungalow and two-storey wall modules. The
        // terrace floor may be 2.8 m, smaller than a city shop storey.
        ch=I.b.y/max(round(I.b.y/2.85),1.);
        cols=max(floor((wide-.35)/3.),1.);
        cw=wide/cols;
      }
  ` : '';
  return patch(src,[
    ['@fragment fn fs(o:O)->F{',x=>ROOM+x],
    ['let m=f&15u; let seed=I.c.w;',()=> 'let m=select(f&15u,0u,(f&8192u)!=0u); let seed=I.c.w;'],
    // The old G-buffer used 0/16 through 15/16. The remaining 16/16
    // is a dry, sheltered surface. Lawns stay exposed to the weather.
    ['var rough=.8;',x=>x+' var pane9=0.;'],
    ['let id=f32(m)/16.; return F(',()=>`
      if(pane9>0.){
        n=normalize(mix(n,gn,pane9));
        rough=mix(rough,.095+.025*fract(seed),pane9);
        // Cool ambient fill behind dark panes.
        let darkPane9=1.-smoothstep(.025,.14,dot(col+em,vec3f(.25,.6,.15)));
        em+=vec3f(.0015,.003,.005)*darkPane9*pane9;
        ${globalThis.__BIOME__==='monument'?`
        let windowPeak9=max(em.r,max(em.g,em.b));
        // Preserve shelf contrast by using a gentler shoulder for midtones.
        let gain9=smoothstep(.045,.35,windowPeak9);
        em*=mix(1.,.25+.15*gain9,pane9);
        `:''}
      }
      if(gap9){discard;}${cleanup?filmWGSL:""} let id=select(f32(m)/16.,1.,(f&16384u)!=0u); return F(`],
    ['if(g.tex.x<.5||onShip){tl=-1;}',x=>`
      if((f&8192u)!=0u&&(f&15u)==12u){tl=7;tm=3.;}
      // Local street finishes reuse the packed asphalt and concrete scans.
      // Derivatives cross the transitions between separate stamped meshes.
      let street9=(f&8207u)==8205u;
      if(street9&&(f&192u)!=64u){
        let stone9=(f&192u)==192u;
        tl=select(4,0,stone9);tm=select(2.73,1.88,stone9);hue=.13;
      }
    `+x],
    ['if(!unit&&m!=13u){ tu+=vec2f(13.7,7.1)*seed; }',x=>'if(street9 && up){tu=o.w.xz;}else '+x],
    // Match the large-scale colour sample's derivatives to its rotated axes.
    ['tX/(tm*5.3),tY/(tm*5.3)',()=> 'vec2f(.8*tX.x+.6*tX.y,.8*tX.y-.6*tX.x)/(tm*5.3),vec2f(.8*tY.x+.6*tY.y,.8*tY.y-.6*tY.x)/(tm*5.3)'],
    // Fine aggregate only where the camera resolves it. Use the plaster
    // normal atlas for grain so brick courses never repeat in miniature.
    ['tg=(a.a-avg.a)*tk;',x=>x+`
      let tooth9=1.-smoothstep(.002,.012,tw*tm);
      if(!up && tl<=2 && tooth9>0.){
        let grain9=textureSampleGrad(tb,tq,tu*flip*2.4,2,tX*flip*2.4,tY*flip*2.4).xy*2.-1.;
        tn+=grain9*(.38*tooth9*g.tex.z);
        let grit9=clamp(grain9.x+grain9.y,-.45,.45)*tooth9;
        tc*=1.+.13*grit9*g.tex.y;
        tg+=.07*grit9*g.tex.y;
      }
    `],
    ['let bw=clamp(far*1.6,.12,min(1.2,min(hs.x,hs.z)*.3));',()=>`
      let join9=min(hs.x,min(hs.y,hs.z));
      let box9=min(clamp(far*1.35,.009,.16),max(.0006,join9*.25));
      let bw=select(min(box9,min(hs.x,hs.z)*.3),max(.0006,min(.011,join9*.26)),(f&8192u)!=0u);
    `],
    ['  n=bump(n,o.w,h,',x=>TACTILE+x],
    ['col*=.68+.45*big+.3*(mid-.5); col*=1.-.35*smoothstep(.5,.75,st.x)*select(1.,0.,up);',()=>`
      let lime9=old&&!rawc&&!up;
      col*=select(.68+.45*big+.3*(mid-.5),.765+.22*big+.16*(mid-.5),lime9);
      col*=1.-select(.35,.14,lime9)*smoothstep(.5,.75,st.x)*select(1.,0.,up);
    `],
    ['let cols=max(floor((wide-.5)/cw),1.);',x=>house||x],
    // Blinds hang behind the pane. Project onto the cloth at a fixed
    // setback in metres, then filter the hem and slats at screen scale.
    ['step(hw.y-hw.y*2.*hash2(id*2.7+seed),fr.y)',()=>`smoothstep(-aa.y,aa.y,
      fr.y+bayRay(o,I,an.x>.6).y*.105/ch-(hw.y-hw.y*2.*hash2(id*2.7+seed)))`],
    ['h-=w*.18*(1.-soft);',x=>x+bays],
    ['em=I.c.rgb*seed*mix(1.,.22,g.fwd.w); col=vec3f(.02); rough=.4;',x=>globalThis.__BIOME__==='monument'?x:x+SHOP],
    ['hash2(floor(vec2f(o.l.x+o.l.z*.7,o.l.y)*3.)+seed*9.)',()=>'(.34*n1.z+.23*n2.w+.43*n2.y)'],
    ['// snow settles on what faces the sky',x=>CROWN+FINISH(suburb)+x]
  ]);
}

// Sunlight scattered through a leaf reaches the shaded face. Use the existing
// shadow visibility so light stays out of enclosed courtyards. The low grazing
// lobe belongs only to green foliage, never to branches or petal cards.
const CANOPY = /* wgsl */`
    if(m==15u&&alb.g>alb.r&&alb.g>alb.b&&g.sun.w>.01){
      let through=max(-dot(n,g.sun.xyz),0.);
      let backlit=max(dot(dir,g.sun.xyz),0.);
      let scatter=through*(.32+.58*backlit*backlit*backlit);
      col+=alb*vec3f(1.10,1.,.61)*scatter*sun*s*occ/3.1416;
    }
`;
export function finishLighting(src,patch){
  // Only the main screen reflection. Monument also carries an independent
  // water-only copy of this function. Never borrow a clamped edge pixel.
  const start=src.indexOf('fn mirror('), end=src.indexOf('return vec4f(0.); }',start);
  if(start<0||end<start) throw Error('Missing screen reflection pass');
  const mirror=patch(src.slice(start,end),[
    ['var t=.6+',()=> 'if(g.misc.w>.5){return vec4f(0.);} var t=.6+'],
    ['smoothstep(.99,.8,max(abs(nd.x),abs(nd.y)))',()=> '(1.-smoothstep(.78,.99,max(abs(nd.x),abs(nd.y))))'],
    ['let pu=pc.xy/pc.w*vec2f(.5,-.5)+.5;',x=>`
      if(pc.w<=.5){break;}
      ${x}
      let margin9=min(pu,vec2f(1.)-pu);
      let safe9=smoothstep(.002,.052,min(margin9.x,margin9.y));
      if(safe9<=0.){break;}
      let depth9=1.-smoothstep(.5,1.,(c.w-z)/max((t-pt)*2.2,1.5));`],
    ['vec3f(12.)),e);',()=> 'vec3f(12.)),e*safe9*depth9);']
  ]);
  src=src.slice(0,start)+mirror+src.slice(end);
  return patch(src,[
    ['let fr=f0+',()=>`
      let paneReflect9=select(0.,1.-smoothstep(.125,.21,rough),(m==2u||m==9u)&&abs(n.y)<.35);
      let glassF9=mix(f0,vec3f(.064,.069,.076),paneReflect9);
      let fr=glassF9+`],
    ['max(vec3f(1.-rough),f0)-f0',()=> 'max(vec3f(1.-rough),glassF9)-glassF9'],
    // Interiors append the two front lights, rear light and porch light to
    // the street list. On sheltered finishes use only these four, even at
    // noon. This keeps hundreds of unshadowed lamps out of Old Town rooms.
    ['for(var i=0u;i<'+(src.includes('i<select(u32(g.misc.x)')?'select(u32(g.misc.x)':'u32(g.misc.x)'),x=>
      x.replace('i=0u','i=select(0u,max(4u,u32(g.misc.x))-4u,m==16u)')],
    // The 18 km shadow volume's normal .00021 bias is 3.78 m, more
    // than a room's clear height. Scale the contact offset and penumbra
    // in texels for near indoor surfaces. Keep the same six samples.
    ['fn sh1(p:vec3f)->f32{',()=>`
      fn sh1(p:vec3f)->f32{ return shadowTap9(p,.00021); }
      fn shadowTap9(p:vec3f,bias9:f32)->f32{`],
    ['0,a.z-.00021);',()=> '0,a.z-bias9);'],
    ['fn shadow(p:vec3f,n:vec3f,j:f32)->f32{',()=> 'fn shadow(p:vec3f,n:vec3f,j:f32,room9:bool)->f32{'],
    ['let wide=max(tx*1.4,select(.9,.35,near));',()=>`
      let shelter9=room9&&near;
      let bias9=select(.00021,min(.00021,tx/18000.),shelter9);
      let wide=select(max(tx*1.4,select(.9,.35,near)),tx*1.4,shelter9);`],
    ['s+=sh1(q+t*cos(an)*k+b*sin(an)*k);',()=> 's+=shadowTap9(q+t*cos(an)*k+b*sin(an)*k,bias9);'],
    ['shadow(p,n,j),nl>0.||m==6u);',()=> 'shadow(p,n,j,m==16u),nl>0.||m==6u||m==15u);'],
    // Only vitreous and metallic finishes need screen reflections indoors.
    // Preserve the room's real light and indirect bounce. Where a reflected
    // ray misses the screen, use warm ceiling fill in place of bright sky.
    ['if(rough<.25){ e+=core(p,R,2500.,0.)',()=> 'if(m!=16u&&rough<.25){ e+=core(p,R,2500.,0.)'],
    ['e=mix(e,vec3f(.034,.075,.112)*g.sunc.w,shelter*.94);',x=>x+`
      if(m==16u){
        let fill9=vec3f(.13,.106,.075)*(.56+.36*g.sunc.w);
        e=mix(e,fill9*(.52+.48*occ),.86);
      }
    `],
    ["// the sky's soft light, darker in gaps",x=>CANOPY+x]
  ]);
}
