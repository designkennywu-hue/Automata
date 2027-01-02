// T-055 final surfaces, staged from the B19 revision. Keep the dimensions
// and transforms of the accepted buildings and every single placed object.
import assert from 'node:assert/strict';
import {local,json} from './lantern-kit-base.mjs';
import {O,Z} from './junction-block-base.mjs';
export function completeCorner(src,m,parts){
 const {range,result}=json('/tmp/astra-b20/lantern/survey.json');
 assert(result.some(t=>t.mesh==='jb_verge'&&t.mat===8208));
 assert(result.some(t=>t.key==='paperArcade'&&t.mesh==='box'&&t.mat===8208));
 for(const [i,j] of [[1,19.35],[24,19.35],[6,32.35],[25,33.65],[29,40]]){
   const [x,y,z,a,w,h,d,t]=m.data.slice(i*12,i*12+8);
   assert.equal(t,8208);assert(Math.abs(h-5.19)<.001&&Math.abs(y-9.99)<.001);
   assert(Math.abs(local([x,z])[0]-j)<.001);
 }
 for(const i of [3366,3368]){
   const p=parts.find(r=>r.i===i);
   assert(p.tag==='paper blind'&&p.y===6.004&&Math.abs(p.V-p.v-.055)<.0001);
 }
 const verge=m.draws.find(t=>t.mesh==='jb_verge'),id=12*verge.first;
 assert.equal(m.data[id+7],8208);
 const rgb=m.data.slice(id+8,id+11).map(n=>n.toFixed(8)).join(',');
 const [endX,endY]=local([O,Z+18]);
 const change=(key,rep)=>{
   assert.equal(src.split(key).length,2,key);
   src=src.replace(key,()=>rep);
 };
 const [u,v,h]=range.jb_paper;
 assert(u[0]>66.8&&u[1]<72.1&&v[0]>-4.3&&v[1]<1.1&&h[0]>17.1&&h[1]<23.);
 change('if(ljUnit&&abs(ljP.y)<3.&&ljP.x>66.8&&ljP.x<72.1&&o.w.y>17.1)',
   'if(ljUnit&&ljP.y > -4.30&&ljP.y<1.10&&ljP.x>66.8&&ljP.x<72.1&&o.w.y>17.1&&o.w.y<23.)');
 change('let ljNight=1.-smoothstep(.05,.94,g.fwd.w);','let ljNight=smoothstep(.10,.96,g.misc.z);');
 // Keep the previous first-floor surfaces except for the measured glazing.
 change('if(ljLane&&abs(I.a.w+.02396746)<.00002&&I.a.y<15.21){',`
  if(ljLane&&abs(I.a.w+.02396746)<.00002&&(I.a.y<15.21||(f==7u&&abs(I.a.y-16.004)<.001))){
    // Old 5.19 m ground storey. Both corner piers have a ceramic base.
    if(f==8208u&&abs(I.b.y-5.19)<.001&&abs(I.a.y-9.99)<.001){
      let pillarJ=min(I.b.x,I.b.z)<.78;
      let wallJ=vec2f(uv.x,o.w.y-10.38);
      let panelJ=select(vec2f(1.28,1.37),vec2f(.10,.05),pillarJ);
      let blockJ=wallJ/panelJ;
      let gapJ=(.5-abs(fract(blockJ)-.5))*panelJ;
      let jointJ=select(.003,.0017,pillarJ);
      let smallJ=1.-smoothstep(.004,.041,ljPx);
      let cutJ=(1.-smoothstep(jointJ*.4,jointJ+ljPx,min(gapJ.x,gapJ.y)))*min(1.,2.5*jointJ/ljPx);
      let faceJ=mix(select(.012,.084,pillarJ),cutJ,smallJ);
      let footJ=1.-smoothstep(.05,.34,wallJ.y+.052*(fine-.5));
      let agedJ=(.88+.09*mid+.057*fine-.32*footJ+.10*smallJ*(hash2(floor(blockJ))-.5));
      col=mix(I.c.rgb*agedJ,select(vec3f(.134,.105,.073),vec3f(.214,.169,.129),pillarJ),.74*faceJ);
      rough=select(.79,.39,pillarJ)+.13*faceJ; h=.00072*fine-.0021*faceJ;
    }`);
 const front=src.indexOf('  if(ljLane&&ljUnit&&!ljRoad&&o.w.y<10.65)');
 assert(front>0);
 const gravel=/* wgsl */`
  // Crushed stone along the outside of cycle repair. Border follows the
  // actual fan line from (19,12) to the surveyed edge of the main walk.
  if(ljUnit&&all(abs(I.c.rgb-vec3f(${rgb}))<vec3f(.00001))&&
     ljP.x<43.&&ljP.y>10.&&ljP.y<39.){
    let aGr=vec2f(19.,12.);
    let bGr=vec2f(${endX},${endY});
    let lineGr=bGr-aGr;
    let distGr=ljP-aGr;
    let segGr=clamp(dot(distGr,lineGr)/dot(lineGr,lineGr),0.,1.);
    let rimGr=min(length(distGr-lineGr*segGr),min(length(ljP-vec2f(19.,clamp(ljP.y,12.,34.))),abs(o.w.x-${O})));
    let scaleGr=vec2f(.047,.039);
    let keyGr=ljP/scaleGr;
    let cellGr=floor(keyGr);
    var pebGr=vec2f(1.);
    var dyeGr=.5;
    for(var jGr=-1;jGr<=1;jGr++){
      for(var iGr=-1;iGr<=1;iGr++){
        let offGr=vec2f(f32(iGr),f32(jGr));
        let seedGr=cellGr+offGr;
        let shiftGr=vec2f(hash2(seedGr+1.73),hash2(seedGr+53.12));
        let ddGr=length(fract(keyGr)-offGr-.14-.72*shiftGr);
        if(ddGr<pebGr.x){dyeGr=hash2(seedGr+3.74);pebGr=vec2f(ddGr,pebGr.x);}
        else{pebGr.y=min(pebGr.y,ddGr);}
      }
    }
    let sharpGr=1.-smoothstep(.008,.051,ljAA);
    let edgeGr=(1.-smoothstep(.02,.15,pebGr.y-pebGr.x))*sharpGr;
    let hueGr=mix(vec3f(.201,.159,.126),vec3f(.472,.424,.323),mix(.47,dyeGr,sharpGr));
    let stoneGr=hueGr*(.65+.38*mid+.25*fine+.12*big-.52*edgeGr);
    let bandGr=1.-smoothstep(.117,.124+ljAA,rimGr);
    let line2Gr=1.-smoothstep(.002,.006+ljAA,abs(fract(ljP.y/.63+.5)-.5)*.63);
    let lipGr=vec3f(.25,.218,.169)*(.78+.36*mid-.36*line2Gr);
    let fadeGr=1.-smoothstep(30.,38.5,max(ljP.x,ljP.y));
    col=mix(col,mix(stoneGr,lipGr,bandGr),fadeGr);
    rough=.84;h=.0029*(.5-pebGr.x)*sharpGr-.002*edgeGr+.00096*fine;
  }`;
 return src.slice(0,front)+gravel+'\n'+src.slice(front);
}
