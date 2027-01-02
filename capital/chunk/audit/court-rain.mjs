// Limit the change to the private court. A lighting pass sees a point and
// normal, but has lost the wall's height. Emit individual drips where we
// still know that height, in the material pass. Leave the rain itself alone.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export function wallLighting(text){
  const needle='alb*=1.-.30*k*smoothstep(.36,.62,run.x);';
  assert.equal(text.split(needle).length,2);
  return text.replace(needle,'let flatWall=m==0u && abs(gn0.y)<.43; alb*=1.-k*select(.30*smoothstep(.36,.62,run.x),.084,flatWall);');
}
const runs=`
        if(g.ship.w>.01 && !roofC && surfaceC==2 && I.b.y>.44){
          // Use the actual high edge, measured in metres. Sill returns
          // start a separate run. No stain starts in the middle of a wall.
          let downR=max(0.,I.b.y-o.l.y);
          let acrossR=select(o.l.x,o.l.z,abs(o.ln.x)>.6);
          let slotR=acrossR/.91;
          let stationR=vec2f(floor(slotR),floor(I.a.x*11.+I.a.z*3.+I.a.y*7.));
          let fallR=hash2(stationR+vec2f(1.,7.));
          let seedR=hash2(stationR+vec2f(2.,17.));
          let widthR=.011+.032*seedR*seedR;
          let lengthR=min(.86*I.b.y,.21+2.38*fallR*fallR);
          let bendR=.006*sin(4.6*downR+9.*fallR);
          let offsetR=abs((fract(slotR)-(.19+.62*seedR))*.91+bendR);
          let footprintR=clamp(spanC*.62,.003,.11);
          let grainR=1.-smoothstep(.003,widthR+footprintR,offsetR);
          let dripR=grainR*(1.-smoothstep(lengthR*.21,lengthR,downR));
          let fadeR=widthR/(widthR+footprintR)*(1.-smoothstep(.07,.23,spanC));
          let dampR=dripR*g.ship.w*fadeR*(.12+.15*fallR);
          col*=1.-dampR;
          rough=mix(rough,.26,dampR);
        }`;
export function wallRuns(text){
  const needle='rough=mix(rough,.105,wetC*(.67+.32*smoothstep(.33,.64,mid)));';
  assert.equal(text.split(needle).length,2);
  return text.replace(needle,needle+runs);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  let count=0,maxLength=0,maxWidth=0,maxSpread=0;
  for(const height of [.45,1,3,5,17,45.5])for(let i=0;i<=100;i++)for(const j of [0,.1,.38,.95,1]){
    const f=i/100,length=Math.min(.86*height,.21+2.38*f*f),w=.011+.032*j*j;
    const edge=(.19+.62*j)*.91;
    for(const span of [0,.02,.065,.15,.23]){
      const spread=w+Math.max(.003,Math.min(.11,span*.62))+.006;
      assert(edge-spread>0&&edge+spread<.91);
      assert(length<height);
      maxSpread=Math.max(maxSpread,2*spread);
    }
    maxLength=Math.max(maxLength,length);maxWidth=Math.max(maxWidth,2*w);count++;
  }
  assert.throws(()=>wallLighting(''),/Expected/);assert.throws(()=>wallRuns(''),/Expected/);
  console.log({count,maxLength,maxWidth,maxSpread});
}
