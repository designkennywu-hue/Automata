// Reuse the library grass photograph and the noise already sampled by GEO.
// Warp in metres before taking derivatives. Both sets of UVs, gradients
// and tangent normals then describe the same continuous patch of turf.
import {slopeCoat} from './cloud-slope-look.js';
import {TURF_FLAG,turfWGSL} from './planting-weight.js';

const coat = /* wgsl */`
    let footprintG=max(length(tX),length(tY));
    let detailG=1.-smoothstep(.025,.19,footprintG);
    let photoG=1.-smoothstep(.14,.54,footprintG);
    var lushG=.5;
    if(footprintG<1.6){
      lushG=mix(.5,turfWeight(o.w.xz),1.-smoothstep(.27,1.6,footprintG));
    }
    // The broad colour range stays within live greens. Restrict exposed
    // soil and pale seed litter to the dry tails of the finer fields.
    let growthG=clamp(.13+.74*lushG+.32*(big-.5)+.21*(mid-.5),0.,1.);
    let meadowG=mix(vec3f(.118,.128,.048),vec3f(.046,.098,.034),growthG);
    let soilG=smoothstep(.63,.86,.29*(1.-lushG)+.29*n1.w+.19*n0.z+.23*n2.z);
    let strawG=detailG*smoothstep(.65,.85,.48*n2.w+.30*n1.z+.22*(1.-lushG));
    let rootG=vec3f(.088,.061,.035)*(.83+.34*mid);
    var grainG=vec3f(1.);
    if(tl==7&&photoG>.001){
      // Two differently oriented crops and a shared linear-light mean.
      // Restore some contrast lost when two independent samples overlap.
      let axisG=mat2x2f(.857493,.514496,-.514496,.857493);
      let uvA=tu*flip/2.83;
      let uvB=(axisG*tu/1.91+vec2f(.137,.396))*flip;
      let dxA=tX*flip/2.83; let dyA=tY*flip/2.83;
      let dxB=axisG*tX*flip/1.91; let dyB=axisG*tY*flip/1.91;
      let aG=textureSampleGrad(ta,tq,uvA,7,dxA,dyA);
      let bG=textureSampleGrad(ta,tq,uvB,7,dxB,dyB);
      let avgG=textureSampleLevel(ta,tq,vec2f(.5),7,9.);
      let wG=smoothstep(.20,.80,.50*n1.z+.32*n0.w+.18*n2.x);
      let texG=mix(aG,bG,wG);
      let weightsG=vec3f(.25,.60,.15);
      let lG=dot(texG.rgb,weightsG)/max(.004,dot(avgG.rgb,weightsG));
      let dyeG=mix(vec3f(lG),texG.rgb/max(vec3f(.004),avgG.rgb),.16);
      let gainG=1.+1.2*wG*(1.-wG);
      grainG=clamp(1.+(dyeG-1.)*(gainG*photoG*g.tex.y),vec3f(.26),vec3f(2.1));
      if(detailG>.001&&g.tex.z>0.){
        let naG=textureSampleGrad(tb,tq,uvA,7,dxA,dyA).xy*2.-1.;
        let nbG=textureSampleGrad(tb,tq,uvB,7,dxB,dyB).xy*2.-1.;
        tn=mix(naG,transpose(axisG)*nbG,wG)*(detailG*g.tex.z*gainG);
      }
      tg=(texG.a-avgG.a)*detailG*.68;
    }
    // Differential height makes low tufts catch light from above the blade
    // cutoff. The same mound darkens in its creases. Reuse sampled noise.
    let clumpG=.56*n1.y+.27*n1.z+.17*n2.x;
    let reliefG=smoothstep(.26,.74,clumpG);
    let tuftG=(1.-smoothstep(.10,.44,footprintG))*(.5+.5*growthG);
    let seamG=(1.-reliefG)*(1.-reliefG);
    let thatchG=mix(meadowG,vec3f(.213,.174,.073),strawG*.55);
    col=mix(thatchG,rootG,soilG)*grainG*(.87+.16*mid+.10*fine);
    col*=1.+tuftG*(.135*reliefG-.37*seamG);
    rough=.82+.10*mid+.046*seamG;
    h=.009*mid+.057*tuftG*reliefG
      +detailG*(.010*fine+.007*strawG)-.012*soilG;
`;

export function groundcover(src,patch) {
  if(!['city','town','suburb','towers','future','wall'].includes(globalThis.__BIOME__)){
    return patch(src,[['let onShip=(f&32u)!=0u;',s=>s+' let meadowMask=false;']]);
  }
  // Canopy's pedestrian decks drain between slabs. Keep joint relief
  // while reducing broad stains and pooled highlights in the dry state.
  if(globalThis.__BIOME__==='future'){
    src=patch(src,[
      ['let P=vec2f(6.,6.);',s=>'col=mix(col,I.c.rgb,.28); '+s],
      ['let pud=smoothstep(.50,.62,',()=> 'let pud=mix(.18,1.,smoothstep(.15,.85,g.look.w))*smoothstep(.50,.62,']
    ]);
  }
  if(globalThis.__BIOME__==='towers'){
    src=patch(src,[['else if(m==12u){ // living rock: tilted beds, dark gullies',s=>slopeCoat+s]]);
  }
  // Garrison's distant city overlay also sees the draped lawns as rock.
  // Keep its roof blocks off surveyed turf while preserving the horizon.
  if(globalThis.__BIOME__==='wall'){
    src=patch(src,[['if(m==12u&&unit){ let bl=floor',()=> 'if(m==12u&&unit&&!meadowMask){ let bl=floor']]);
  }
  return patch(src,[
    ['@fragment fn fs(o:O)->F{',s=>turfWGSL+s],
    ['let onShip=(f&32u)!=0u;',s=>s+' let meadowMask=(f&'+TURF_FLAG+'u)!=0u;'],
    ['if(g.tex.x<.5||onShip){tl=-1;}',s=>'if(meadowMask){tl=7; tm=3.;}'+s],
    ['let tX=dpdx(tu);',s=>'if(meadowMask){tu=o.w.xz+.23*(n1.xz-.5)+1.14*(n0.wy-.5);} '+s],
    ['if(tl>=0&&tk>0.){',()=> 'if(!meadowMask&&tl>=0&&tk>0.){'],
    ['if(m==1u&&(rawc||ribc)){',s=>'if(meadowMask){'+coat+'}else '+s],
    ['if(!early){ col*=tc; }',()=> 'if(!early&&!meadowMask){ col*=tc; }']
  ]);
}
