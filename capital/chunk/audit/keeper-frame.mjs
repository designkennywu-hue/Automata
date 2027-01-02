// T-083 · approved B16 exchange only. No new camera, lamp, collision or vehicle code.
// Coordinates in metres from the existing Station crew room slab's NW top corner.
import assert from 'node:assert/strict';
import {join} from 'node:path';
export const base='/tmp/astra-b16/station/after-f03esT',dir='/tmp/astra-b27/frame';
export const delta='capital/src/chunk/exchange.json';
export const positions=['Seat','Stand'].map((mode,i)=>({key:'cross'+mode,
  cam:{x:154.51,y:i?12.5:12.045,z:5316.36,dist:0,yaw:17,pitch:0,fov:58}}));
export const controls=['exchangePlatform','exchangeGround','exchangeLink','exchangeRoof'];
export const command=(folder,tag='live-cross')=>'node chunk/look.mjs wall '+join(dir,tag)+
 ' pages='+join(folder,'pages')+' seed=8 size=1920x1080 '+['day','night'].flatMap(hour=>positions.map(
 ({key,cam})=>[key+(hour==='night'?'Night':''),...Object.values(cam),hour].join(','))).join(' ');
export function keeperFrame(spec){
  assert.deepEqual(spec.frame.originXYZ,[0,10,6360]);
  const finish=spec.groups.gx07Finish;
  assert(spec.after&&finish.boxes.length===1073&&Object.values(spec.groups).at(-1)===finish&&!finish.meshes.length);
  const n=v=>+v.toFixed(6),parts=[];
  function box(name,mat,x,X,z,Z,y,Y){
    assert(x<X&&z<Z&&y<Y&&spec.finishes[mat]===16);
    const b={x:n(154+x),X:n(154+X),v:n(-1049.6+z),V:n(-1049.6+Z),y:n(.85+y),h:n(.85+Y),mat};
    parts.push({name,x,X,z,Z,y,Y,b});
    finish.boxes.push(b);
  }
  // Full-depth recessed jamb. Carry its plane into a future north return,
  // never stepping the reveal forward where the ray to 07 grazes the corner.
  box('north jamb','fx_trim',.12,.24,2.54,2.66,0,4.55);
  box('south jamb','fx_trim',.12,.24,6.11,6.23,0,4.55);
  box('head','fx_trim',.12,.24,2.66,6.11,3.49,3.59);
  // Hung between both jambs. Rebate to leave the 0.89 m worktop intact.
  box('sill','fx_fold',.03,.15,2.66,6.11,.65,.75);
  for(const [end,z,Z] of [['north',5.118,5.15],['south',6.08,6.11]]){
    box('port '+end+' seat','fx_trim',.11,.205,z,Z,.75,.80);
    box('port '+end+' stile','fx_louvre',.173,.205,z,Z,.80,3.49);
  }
  box('port base','fx_fold',.173,.205,5.15,6.08,1.37,1.40);
  box('port top','fx_louvre',.173,.205,5.15,6.08,2.28,2.31);
  box('return top','fx_chalk',.16,1.05,4.84,5.52,.70,.74);
  box('return west end','fx_fold',.192,.237,4.88,5.48,0,.70);
  box('return east end','fx_fold',.973,1.018,4.88,5.48,0,.70);
  return parts;
}
