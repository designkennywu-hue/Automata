// T-017 alternate 1 m paver layout. Keep every joint in place. Move
// diffuse, roughness and both normal components together with the stone.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const {floor,imul}=Math;
export function paver(x,z){
  // Integer noise avoids periodicities and the CPU/GPU sin discrepancy.
  let h=(imul(x,0x9e3779b1)^imul(z,0x85ebca77)^0x243f6a88)>>>0;
  h=imul(h^(h>>>16),0x7feb352d)>>>0;
  h=imul(h^(h>>>15),0x846ca68b)>>>0;
  return (h^(h>>>16))>>>0;
}
export function place(x,z){
  const i=floor(x),j=floor(z),n=paver(i,j),m=(n>>>2)%9,r=n%4;
  const a=x-i-.5,b=z-j-.5;
  return {m,r,x:m%3+.5+[a,-b,-a,b][r],z:floor(m/3)+.5+[b,a,-b,-a][r]};
}
export const layoutWGSL=`
        var texC=pC/metresC; var uxC=xC/metresC; var uyC=yC/metresC;
        if(surfaceC==5){
          let blockC=bitcast<vec2u>(vec2i(floor(pC)));
          var pickC=(blockC.x*0x9e3779b1u)^(blockC.y*0x85ebca77u)^0x243f6a88u;
          pickC=(pickC^(pickC>>16u))*0x7feb352du;
          pickC=(pickC^(pickC>>15u))*0x846ca68bu;
          pickC=pickC^(pickC>>16u);
          let sourceC=(pickC>>2u)%9u;
          let centreC=vec2f(f32(sourceC%3u),f32(sourceC/3u))+.5;
          let turnC=pickC&3u;
          let armC=select(vec2f(1.,0.),vec2f(0.,1.),(turnC&1u)!=0u)*select(1.,-1.,turnC>=2u);
          let rotateC=mat2x2f(armC,vec2f(-armC.y,armC.x));
          texC=(centreC+rotateC*(fract(pC)-.5))/metresC;
          uxC=rotateC*uxC; uyC=rotateC*uyC;
        }`;
export function varyPaving(s){
  const anchor='let texC=pC/metresC; let uxC=xC/metresC; let uyC=yC/metresC;';
  assert.equal(s.split(anchor).length,2);
  return s.replace(anchor,layoutWGSL)
    .replace('aC*xC.x+bC*yC.x','aC*uxC.x+bC*uyC.x')
    .replace('aC*xC.y+bC*yC.y','aC*uxC.y+bC*uyC.y')
    .replace('let deltaC=vec2f(abs(pC.x),abs(pC.y));','let deltaC=pC;');
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=readFileSync(process.argv[2]||'/tmp/astra-b8/maps/raw/layer-5.rgba');
  assert.equal(data.length,1024*1024*16);
  const frac=x=>x-floor(x),edge=x=>Math.min(frac(x),1-frac(x));
  const index=x=>floor(1024*frac(x/3));
  function signal(x,z,trial){
    if(trial){
      const t=place(x,z);
      // A turn never turns a joint into the middle of a slab.
      assert(Math.abs(Math.min(edge(x),edge(z))-Math.min(edge(t.x),edge(t.z)))<1e-8);
      x=t.x;z=t.z;
    }
    return data[4*(index(z)*4096+index(x))+1];
  }
  function correlation(dx,dz,trial){
    let x=0,y=0,xy=0,xx=0,yy=0,n=0;
    for(let i=-5;i<12-dx;i++)for(let j=64;j<79-dz;j++)
      for(let u=1;u<=16;u++)for(let v=1;v<=16;v++){
        const a=signal(i+u/17,j+v/17,trial),b=signal(i+dx+u/17,j+dz+v/17,trial);
        x+=a;y+=b;xy+=a*b;xx+=a*a;yy+=b*b;n++;
      }
    return {n,r:(n*xy-x*y)/Math.sqrt((n*xx-x*x)*(n*yy-y*y))};
  }
  const placements=new Set();
  for(let i=-5;i<12;i++)for(let j=64;j<79;j++){
    const {m,r}=place(i,j);placements.add(m*4+r);
    for(const d of [0,.000001,.999999])for(const u of [0,.1,.5,.99]){
      signal(i+d,j+u,true);signal(i+u,j+d,true);
    }
  }
  assert.equal(placements.size,36);
  const results=[[3,0],[0,3],[6,0],[0,6]].map(([x,z])=>({x,z,control:correlation(x,z,false),trial:correlation(x,z,true)}));
  assert(results.every(p=>p.control.r>.99&&Math.abs(p.trial.r)<.25));
  console.log(JSON.stringify({placements:placements.size,results},null,2));
}
