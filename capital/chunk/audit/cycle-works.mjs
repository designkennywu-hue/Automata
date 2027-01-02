// From capital/ run node chunk/audit/cycle-works.mjs.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

const scene=await load('town'),{world:w,W}=scene,f=w.cycleWorks;
assert(f && f.property && w.shotsExtra.cyclestamp);
const {test,finish}=access(scene,f);
const x=f.route[0][0];
const path=(label,p)=>test(label,points(f,p),{maxRise:.049});
path('Door to wheel bench',f.route);
path('Repair ticket',[f.route[0],[x,-1.405],[-2.247,-2.107]]);
path('Repair lift',[f.route[0],[x,-2.16],[-2.341,-4.346]]);
path('Books for collection',[f.route[0],[x,-1.59],[-3.238,-1.59]]);
path('Replacement tyre',[f.route[0],[x,-3.734],[-1.469,-4.785]]);
const foot=f.at(x,5.39339),h=W.floor(...foot,w.ground(...foot),.27);
test('Slope to wheel bench',[foot,...points(f)],{from:h,maxRise:f.y-h+.05});
// Check all 17 transverse ramp edges and both sills exactly, including
// the downhill half. Two independent float transforms can leave a crack
// even when replaying the path at 60 Hz never lands on it.
let samples=0,worst=0,clear=0;
const toes=f.heights;
const rows=[-.05,0,.032,.102,.25,.3798,.38,.3802];
for(let r=0;r<=128;r++)rows.push(.38+(4.816-.38)*r/128);
for(let j=-14;j<=14;j++){
  const u=x+j*.104;
  for(const v of rows){
    const [X,Z]=f.at(u,v),offset=f.riseAt(v)*(1+j*.104*(toes[1]-toes[0])/(1.781*(toes[1]+toes[0])));
    const expected=f.y+offset,y=W.floor(X,Z,expected,.094);
    const error=Math.abs(expected-y);
    assert(error<.022,'Broken apron at '+[u,v,y,expected]);
    samples++;worst=Math.max(worst,error);
  }
}
// A straight loading envelope, 1.30 m across and 2.05 m above the
// surface. The test deliberately includes the parked folding leaves.
for(let j=-5;j<=5;j++)for(let i=0;i<=210;i++){
  const u=x+j*.13,v=4.91-i*.05;
  const p=f.at(u,v),y=W.floor(...p,f.y+f.riseAt(v),.189);
  assert(!W.solid(...p,y+.082,y+2.05),'Obstructed loading lane '+[u,v]);
  clear++;
}
console.log(samples,'slab heights. Worst error',worst.toFixed(4),'m.',clear,'clear loading columns.');
assert(w.atrialGlass.vertices.every(Number.isFinite));
for(const [key,m] of Object.entries(scene.MESH)){
  if(!key.startsWith('cycle'))continue;
  for(let i=m.first;i<m.first+m.count;i++){
    for(let k=0;k<6;k++)assert(Number.isFinite(scene.VERT[scene.INDEX[i]*6+k]),key+' invalid vertex or normal');
  }
}
finish();
