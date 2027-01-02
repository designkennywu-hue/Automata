// 09, one authorized stair attempt. Keep the approach, rise, doors,
// building and controller from B10. The same data patch carries into B11.
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const close=(a,b)=>Math.abs(a-b)<1e-6;
export function change09(state){
  const rackStart=5969.25,run=3.0,landing=5966.8-run-5962.2;
  const changed={step:0,landing:0,rack:0};
  for(const d of state.draws){
    const i=12*d.first,[x,y,z,a,w,h,l]=state.data.slice(i,i+7);
    if(d.mesh!=='box'||x< -732.6||x> -730||z<5962||z>5976||a!==0)continue;
    function depth(lo,hi,key){
      const centre=(lo+hi)/2;
      d.z=centre;d.r=Math.hypot(w,h,hi-lo)/2+.015;
      state.data[i+2]=centre;state.data[i+6]=hi-lo;
      changed[key]++;
    }
    if(close(w,1.125)&&close(l,3.26/12)){
      const k=Math.round((5966.8-z)*12/3.26-.5);assert(k>=0&&k<12);
      depth(5966.8-(k+1)*run/12,5966.8-k*run/12,'step');
    }else if(close(w,2.25)&&close(l,1.14))depth(5962.2,5962.2+landing,'landing');
    else if(close(w,.59)&&close(l,6.98))depth(rackStart,5974.98,'rack');
  }
  assert.deepEqual(changed,{step:48,landing:2,rack:2});
  return {changed,landing,run,rackStart};
}
export function landingCheck(snap){
  const {W}=snap,geo=truth(snap),circles=[];
  for(const [level,z] of [[10.17,5967.68],[11.97,5963],[13.77,5967.68],[15.57,5963],[17.37,5967.68]]){
    const x=-731.155;let checks=0;
    for(const r of [0,.375,.75])for(let k=0;k<(r===0?1:64);k++){
      const X=x+r*Math.cos(k*Math.PI/32),Z=z+r*Math.sin(k*Math.PI/32);
      const f=W.floor(X,Z,level,.04),hit=geo.ray([X,level+.06,Z],[0,-1,0],.12);
      assert(hit&&Math.abs(hit.p[1]-level)<.002&&Math.abs(f-level)<.002,'Landing height '+[X,Z,level]);
      assert(!geo.ray([X,level+.055,Z],[0,1,0],2.05),'Landing headroom '+[X,Z,level]);
      checks++;
    }
    circles.push({x,z,level,r:.75,checks});
  }
  return circles;
}
// The recorded command only permits a single attempt. Other modes carry
// forward its result and test the level surfaces, independently of gameplay.
export async function attempt(snap,route,change,out){
  const file=join(out,'09.json');
  assert(!existsSync(file),'The approved attempt is already logged');
  const circles=landingCheck(snap);
  const {roundTrip}=await import('./civic-routes.mjs'),identity=(x,z)=>[x,z];
  const result={circles,route,change,status:'started'};
  writeFileSync(file,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  try{
    result.trip=roundTrip(snap,{local:identity,at:identity,y:10.17},route);
    assert(Math.abs(result.trip.turnHeight-17.37)<.002);
    result.status='returned';
  }catch(e){
    result.status='ground hatch';result.failure=e.message;
  }
  writeFileSync(file,JSON.stringify(result,null,2)+'\n');
  console.log('09 attempt',result.status,result.trip??result.failure);
}
export function record(out,route,change){
  const result=JSON.parse(readFileSync(join(out,'09.json'),'utf8'));
  assert.deepEqual(result.route,route);assert.deepEqual(result.change,change);
  assert(['returned','ground hatch'].includes(result.status));
  return result;
}
