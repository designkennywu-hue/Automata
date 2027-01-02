// Dense centre only. Keep the common shader, G-buffer and pass count intact.
// Work in local metres and reuse the existing derivative and noise samples.
const reveal = /* wgsl */`
        // The masonry opening and its glazing are two separate planes. The
        // rear edge of the reveal moves with the eye, even on return walls.
        let slopeB=bayRay(o,I,an.x>.6);
        let depthB=select(select(.158,.069,band||slot),.213,old);
        let glassB=fr*size+slopeB*depthB;
        let roomB=hw*size;
        let pxB=max(far,.003);
        let backB=insetMask(glassB,roomB,pxB);
        let clearB=insetMask(glassB,roomB-vec2f(.052,.061),pxB);
        let borderB=max(frame,bars);
        let fadeB=(1.-smoothstep(.043,.14,pxB))*w;
        let jambB=(1.-backB)*fadeB;
        let trimB=(backB-clearB)*fadeB;
        let revealB=I.c.rgb*mix(.45,.72,smoothstep(-.2,.2,-glassB.y))*(.92+.16*mid);
        col=mix(col,revealB,jambB);
        col=mix(col,vec3f(.068,.073,.075),trimB);
        rough=mix(rough,.73,jambB);
        rough=mix(rough,.33,trimB);
        em*=1.-.94*(jambB+trimB);
        let through=fadeB*clearB*(1.-borderB)*(1.-.83*blind);
        let inside=bayRoom(glassB,roomB*2.,slopeB,faceSeed,old,far);
`;

const carriageway = /* wgsl */`
    // Highway and boulevard coordinates come straight from their swept
    // centrelines. Exclude rails, crossings, slip islands and hatching.
    let mainRd=kind>5.5&&kind<6.5;
    let fastRd=kind>.5&&kind<1.5;
    if((mainRd||fastRd)&&far<.54){
      let laneRd=select(3.6,3.3,mainRd);
      let dividerRd=select(select(1.6,.4,ln2<2.5),ln2,mainRd);
      let countRd=select(ln2,floor((hf-.7-ln2)/3.3),mainRd);
      let dRd=ax-dividerRd;
      let spanRd=laneRd*countRd;
      let laneMaskRd=step(.0,dRd)*step(dRd,spanRd);
      let alongRd=uv.y+.25*(mid-.5);
      let tRd=fract(dRd/laneRd)-.5;
      let trackRd=abs(abs(tRd*laneRd)-.765+.082*(big-.5)+.045*(mid-.5));
      let resolveRd=1.-smoothstep(.09,.54,far);
      let useRd=(1.-smoothstep(.052,.265+aa,trackRd))*laneMaskRd*resolveRd;
      let dustRd=smoothstep(spanRd-.19,spanRd+.5,dRd)*resolveRd;
      let chipRd=smoothstep(.48,.81,n1.y*.37+n2.z*.48+mid*.15);
      let jointRd=abs(fract(alongRd/18.+.5)-.5)*18.;
      let sealRd=(1.-smoothstep(.006,.03+fw.y,jointRd))*(1.-smoothstep(.016,.094,far));
      let repairRd=sealRd*smoothstep(.32,.63,big+.11*mid)*laneMaskRd;
      tar*=1.-useRd*(.064+.155*mid)-.36*repairRd;
      tar=mix(tar,vec3f(.176,.147,.103),dustRd*(.12+.18*mid));
      paint*=1.-resolveRd*min(.78,chipRd*(.45+.30*useRd)+.18*repairRd);
      rough=max(.493,rough-.095*useRd-.14*repairRd+.041*dustRd);
      h=h*.36+.002*paint-.003*useRd-.003*repairRd;
    }
`;

export function cityGeometry(src,patch){
  return patch(src,[
    ['let through=(1.-smoothstep(.035,.14,far))*w*(1.-max(frame,bars))*(1.-.83*blind);\n        let inside=bayRoom(fr*size,hw*size*2.,bayRay(o,I,an.x>.6),faceSeed,old,far);',()=>reveal],
    ['let blind=step(.62,hash2(id*1.31+seed*7.))',()=>`let blind=step(.62,mix(hash2(id*1.31+seed*7.),
      hash2(vec2f(floor(id.x/3.),id.y)+seed*23.),select(.44,0.,old)))`],
    ['*(1.-.35*patchy);',()=> '*(1.-.09*patchy);'],
    ['tar*=1.-.2*smoothstep(.8,.2,abs(fract(k*2.)-.5)*2.);',()=> ''],
    ['col=mix(tar,vec3f(.50,.49,.45)',x=>carriageway+x],
    // Wet roads are handled by the rain pass with its shelter mask. Keep
    // deliberate wetness overrides available above the dry weather default.
    ['col*=mix(1.,.6,pud); rough=mix(rough,.09,pud); h*=1.-pud;',()=>
      'let dampRd=pud*smoothstep(.5,.94,g.look.w); col*=mix(1.,.6,dampRd); rough=mix(rough,.09,dampRd); h*=1.-dampRd;']
  ]);
}

export function cityLighting(src,patch){
  return patch(src,[
    // The distant cascade retains its broad bias. Near the camera, measure
    // it in texels with a larger margin for grazing sun on sloped geometry.
    ['let bias9=select(.00021,min(.00021,tx/18000.),shelter9);',()=>`
      let grazingB=1.-clamp(dot(n,g.sun.xyz),0.,1.);
      let offsetB=select(1.52+grazingB*1.47,1.,room9);
      let bias9=select(.00021,min(.00021,tx*offsetB/18000.),near);`],
    ['let wide=select(max(tx*1.4,select(.9,.35,near)),tx*1.4,shelter9);',()=>
      'let wide=select(max(tx*1.4,select(.9,.195,near)),tx*1.4,shelter9);'],
    ['vec3f(.180,.330,.500)',()=> 'vec3f(.253,.351,.462)'],
    ['vec3f(.010,.055,.225)',()=> 'vec3f(.040,.116,.242)'],
    ['vec3f(.24,.80,2.45)',()=> 'vec3f(.77,1.,1.23)'],
    // Warmer reflected light underneath structures. Preserve the directional
    // irradiance cache, attenuating its contribution at contact occlusions.
    ['vec3f(.066,.056,.050),vec3f(.046,.082,.150)',()=> 'vec3f(.076,.067,.057),vec3f(.067,.095,.131)'],
    ['bounce(p,n)*sun*g.tex.w*2.3*mix(occ,1.,.35)',()=> 'bounce(p,n)*sun*g.tex.w*2.3*mix(occ,1.,.19)'],
    // An off-screen downward ray sees street-level radiance. A valid mirror
    // hit still takes precedence over this hemisphere approximation.
    ['let h=mirror(p,rr,j);',x=>`
      if(m!=16u&&rr.y<0.){
        let streetB=mix(vec3f(.019,.024,.029),vec3f(.112,.104,.093),day())*g.sunc.w;
        e=mix(e,streetB*(.51+.49*occ),smoothstep(.0,.39,-rr.y));
      }
    `+x]
  ]);
}
