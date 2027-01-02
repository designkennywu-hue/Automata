// The position chooses the stratum. A surface and the cavern below it can share XZ.
import {caveAt,inWell,height,edgeN,edgeS} from './land.js';
export function layerAt(x,y,z){
  const cave=caveAt(x,z);
  if(cave){
    const shaft=inWell(x,z), open=shaft||z>=cave.lip;
    if(shaft ? y<=height(x,z)-.5 : y<=cave.roof)
      return {id:'cave',floor:cave.floor,roof:open?Infinity:cave.roof,shaft};
  }
  const canal=Math.abs(x)<7600&&z>edgeN(x)&&z<edgeS(x);
  return {id:canal?'canal':'surface',floor:height(x,z),roof:Infinity,shaft:false};
}
export function wheelFloor(layer,land,x,z){
  if(layer.id==='cave'){
    const c=caveAt(x,z);
    if(c)return c.floor;
  }
  return land(x,z);
}

// Named cave destinations also work when approached from the surface.
// A live map click carries the current stratum into the new column.
export function mapPoint(x,z,from,land,name=''){
  const cave=caveAt(x,z), prior=layerAt(...from);
  const deep=/^(cave mouth|hanging bazaar|black harbour|lampenstadt|underworld|pillar slums)$/i.test(name);
  if(cave&&(deep||(!name&&prior.id==='cave'))){
    const above=deep?8:Math.min(35,Math.max(4,from[1]-prior.floor));
    return {x,z,y:Math.min(cave.roof-6,cave.floor+above),dist:0};
  }
  return {x,z,y:land(x,z)+4};
}
