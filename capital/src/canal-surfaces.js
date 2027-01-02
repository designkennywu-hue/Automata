import {roadReserve} from './road-reserve.js';

// The last three vertex attributes may be lane coordinates. Interpolate them
// with the clipped edge so lane markings retain their phase at each cut.
function trim(layers, name, mask, claim=false) {
  const original=layers[name];
  if(!original) return;
  const result=[];
  function emit(_,a,b,c) {
    const v=[a,b,c,c];
    result.push({P:v.map(p=>p.slice(0,3)),N:v.map(p=>p.slice(3))});
  }
  for(const {P,N} of original) {
    const [a,b,c,d]=P.map((p,i)=>p.concat(N[i]));
    mask.surface(emit,name,a,b,c);
    if(P[2]!==P[3]) mask.surface(emit,name,a,c,d);
    if(claim) mask.add(...P);
  }
  layers[name]=result;
}

// Only resolve coplanar surfaces on the city floor. Highway decks, rails,
// upper walks and the undercity use separate vertical spaces.
export function finishFloor(layers) {
  const streets=roadReserve(), banks=roadReserve();
  for(const name of ['apron','streetmain','streetside','streetlocal','streetbridge','streetmarket','streetlane'])
    trim(layers,name,streets,true);
  trim(layers,'streetwalk',streets,true);
  for(const {P} of layers.streetwalk||[]) banks.add(...P);
  for(const name of ['streetwater','lake']) trim(layers,name,banks,true);
  for(const name of ['streetlawn','streetpad0','streetpad1','streetpad2','streetpad3','streetpad4'])
    trim(layers,name,banks);
}
