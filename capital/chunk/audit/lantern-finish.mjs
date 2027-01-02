// T-055. Only the temporary City snapshot imports the generated WGSL.
// Identify the surveyed custom meshes by their unique linear tint + world
// transform. All transforms and all gameplay material numbers remain fixed.
import assert from 'node:assert/strict';
import {X,Z,C,S} from './junction-block-base.mjs';
export function lanternFinish(source,model){
 const code=mesh=>{
   const d=model.draws.find(t=>t.mesh==='jb_'+mesh);
   const r=model.data.slice(d.first*12,d.first*12+12);
   assert.deepEqual(r.slice(0,8),[0,0,0,0,1,1,1,8208]);assert.equal(r[11],.4);
   const match=model.draws.filter(t=>t.mesh.startsWith('jb_')&&r.every((v,i)=>Math.abs(v-model.data[12*t.first+i])<.00001));
   assert.equal(match.length,1,mesh);
   return 'all(abs(I.c.rgb-vec3f('+r.slice(8,11).map(n=>n.toFixed(8)).join(',')+'))<vec3f(.00001))';
 };
 const once=(a,b)=>{
   assert.equal(source.split(a).length,2,a);
   source=source.replace(a,()=>b);
 };
 // Reuse the same unmarked fan path as the original road. Lighting and
 // hashed asphalt variation stay in lockstep at the flush join.
 const start=`let ljD=o.w.xz-vec2f(${X},${Z});
  let ljP=vec2f(dot(ljD,vec2f(${C},${S})),dot(ljD,vec2f(${-S},${C})));
  let ljLane=ljP.x>=10.1&&ljP.x<69.47&&abs(ljP.y)<22.25;
  let ljUnit=f==8208u&&all(I.a.xyz==vec3f(0.))&&all(I.b.xyz==vec3f(1.));
  let ljRoad=ljLane&&ljUnit&&${code('road')};
  let m=select(select(f&15u,0u,(f&8192u)!=0u),13u,ljRoad); let seed=I.c.w;`;
 once('let m=select(f&15u,0u,(f&8192u)!=0u); let seed=I.c.w;',start.replaceAll('\n',' '));
 once("['var rough=.8;',x=>x+' var pane9=0.;'],",`['var rough=.8;',x=>x+' var pane9=0.;'],
    ['if(I.c.b==8.){uv=o.w.xz;}',()=> 'if(I.c.b==8.||ljRoad){uv=o.w.xz;}'],
    ['let kind=I.c.b;',()=> 'let kind=select(I.c.b,8.,ljRoad);'],`);
 once('if((f&8192u)!=0u&&!meadowMask){','if((f&8192u)!=0u&&!meadowMask&&!ljRoad){');
 const shade=/* wgsl */`
  // Wear follows the threshold and the running line under the two arcades.
  let ljAA=max(.0005,max(f3w.x,f3w.z));
  let ljPx=max(.0005,max(far,ljAA));
  let ljNight=1.-smoothstep(.05,.94,g.fwd.w);
  if(ljLane&&ljUnit&&!ljRoad&&o.w.y<10.65){
    let run=ljP.x;
    let crossLane=abs(ljP.y);
    let kerb=${code('kerb')}||${code('fill')};
    let walk=${code('walk')}||${code('stone')}||${code('walkway')}||${code('ramp')};
    let gutter=abs(seed-.8702)<.00001;
    if(kerb||walk||gutter){
      let sideArc=run>=22.&&crossLane>=3.&&crossLane<10.5;
      let shopArc=run>=19.&&run<22.&&crossLane>=6.;
      let hall=(sideArc||shopArc)&&!kerb&&!gutter;
      let edge=select(crossLane-3.,run-19.,shopArc);
      let t=select(ljP,ljP.yx,shopArc);
      let slab=select(vec2f(.75,.50),vec2f(.30),hall);
      var cells=(t-vec2f(0.,select(3.,19.,shopArc)))/slab;
      if(!hall){cells.x+=.5*(floor(cells.y)%2.);}
      let sep=(.5-abs(fract(cells)-.5))*slab;
      let joint=select(.0045,.0026,hall);
      let coverage=1.-smoothstep(joint*.35,joint+ljAA*.74,min(sep.x,sep.y));
      let groove=coverage*min(1.,joint*2.4/ljAA)*(1.-smoothstep(.06,.18,ljAA));
      let dye=hash2(floor(cells)+vec2f(1.,179.));
      let border=hall&&(edge<.30||(edge>2.7&&edge<3.0));
      let worn=select(0.,1.-smoothstep(.1,.56,abs(edge-1.68)+.17*(mid-.5)),hall);
      let corner=length(vec2f((run-21.96)*.74,min(abs(ljP.y+15.8),abs(ljP.y-16.62))));
      let scuff=max(.64*worn,1.-smoothstep(.22,1.32,corner+.13*fine));
      let edgeSoil=1.-smoothstep(.02,.32,min(abs(crossLane-3.),abs(run-19.)));
      let fleck=(fine-.5)*(1.-smoothstep(.01,.06,ljAA));
      let dry=select(vec3f(.382,.348,.289),vec3f(.507,.456,.351),hall);
      let inset=select(dry,select(vec3f(.148,.238,.206),vec3f(.342,.143,.081),ljP.y<0.),border);
      col=inset*(.98+.22*(dye-.5)+.38*(mid-.5)+.33*fleck-.165*scuff-.21*edgeSoil);
      col=mix(col,vec3f(.083,.079,.068),.93*groove);
      rough=select(.76,.52,hall)-.18*scuff+.15*groove;
      h=.0018*fleck+.0013*(dye-.5)-.0036*groove;
      if(kerb||gutter){
        let across=select(run,ljP.y,abs(gn.x)>.56);
        let seam=(1.-smoothstep(.003,.008+ljAA,abs(fract(across+.5)-.5)))*min(1.,.016/ljAA);
        let stain=1.-smoothstep(10.02,10.21,o.w.y+.055*(mid-.5));
        col=select(vec3f(.374,.347,.296),vec3f(.106,.105,.086),gutter)*
          (.95+.36*(mid-.5)+.28*fleck-.25*stain-.57*seam);
        h=.0019*fleck-.004*seam; rough=select(.79,.53,gutter);
      }
    }
  }
  if(ljUnit&&abs(ljP.y)<3.&&ljP.x>66.8&&ljP.x<72.1&&o.w.y>17.1){
    let gold=${code('paper')};
    if(gold||${code('red')}){
      let rib=(1.-smoothstep(.015,.031+ljAA,abs(fract((o.w.y-17.22)/.205+.5)-.5)*.205))*min(1.,.045/ljAA);
      let lamp=1.-smoothstep(.05,3.,abs(o.w.y-20.07));
      let lit=select(vec3f(1.52,.184,.024),vec3f(2.9,1.28,.246),gold);
      col=I.c.rgb*(.93+.19*(mid-.5)-.31*rib);
      em=lit*(.66+.47*lamp)*(.099+ljNight)*(.98-.56*rib+.21*(fine-.5));
      rough=.74;h=.0035*rib;
    }
  }
  if(ljLane&&abs(I.a.w+.02396746)<.00002&&I.a.y<15.21){
    if(f==8197u){
      let soffit=abs(gn.y)>.84;
      let dim=select(vec2f(max(I.b.x,I.b.z),I.b.y),I.b.xz,soffit);
      let d=dim*.5-abs(uv-vec2f(0.,select(I.b.y*.5,0.,soffit)));
      let fix=1.-smoothstep(.012,.021+ljPx,length(d-vec2f(.067)));
      let seam=1.-smoothstep(.002,.006+ljPx,abs(fract(uv.y/1.2+.5)-.5)*1.2);
      let line=seam*min(1.,.012/ljPx)*select(0.,1.,soffit);
      col=I.c.rgb*(.90+.084*(mid-.5)+.072*(fine-.5)-.31*line-.65*fix);
      rough=.79;h=.0004*(fine-.5)-.0024*line;
    }
    if(f==7u&&abs(min(I.b.x,I.b.z)-.055)<.0002&&I.b.y>.55&&!up){
      // Two woven panels behind the glass. Their gap, hem, heading and
      // cord move relative to the frame as the viewer goes past.
      let vert=I.b.x<I.b.z;
      let width=max(I.b.x,I.b.z);
      let ray=bayRay(o,I,vert);
      let cloth=uv+ray*.108;
      let edge=cloth.x+.5*width;
      let phase=6.2831853*(edge/.128+.083*sin(4.*cloth.y+seed*51.));
      let fold=(.25*cos(phase)-.12*sin(2.*phase))*(1.-smoothstep(.018,.102,ljPx));
      let gathered=edge-width*(.36+.19*fract(seed*8.))+.012*sin(cloth.y*2.3);
      let slit=1.-smoothstep(.013,.025+ljPx,abs(gathered));
      let hem=1.-smoothstep(.02,.027+ljPx,abs(cloth.y-.19-.008*cos(phase)));
      let draw=1.-smoothstep(.004,.009+ljPx,abs(edge-.093));
      let top=smoothstep(.68,.99,cloth.y/I.b.y);
      let tint=mix(vec3f(1.,.65,.34),vec3f(.62,.41,.215),top);
      let through=vec3f(.038,.028,.016)*(.69+.52*mid);
      col=vec3f(.043,.035,.027)*(.76+fold);
      em=mix(tint*(.29+.08*ljNight)*(.8+fold-.28*hem-.35*draw),through,slit);
      rough=.29;h=0.;
    }
  }
`;
 once('\n`;\n\nexport function finishGeometry',shade+'\n`;\n\nexport function finishGeometry');
 return source;
}
