// A native glazed room is a banded City box (2 + 64) so the existing
// bayRoom shader sees true local UVs, a 3.0 m wide cell and a 3.5 m storey.
// Leave it outside the merged finish clusters, which lose local UVs.
import assert from 'node:assert/strict';
import {distance,segment,dot,sub} from './campus-west-mesh.mjs';

function pair(b,x,w,y,h,index){
  const pitch=w/2,tone=['jade','oak','red','blue'][index%4];
  b(x,x+w,-.11,0,y,y+h,'ink','reveal');
  for(let j=0;j<2;j++){
    const a=x+j*pitch+.052,c=a+pitch-.104;
    b(a,c,-.171,-.11,y+.046,y+h-.046,tone,'shutter');
    const edge=j?c-.12:a+.12;
    for(const top of [y+.183,y+h-.309]){
      b(a+.037,c-.037,-.208,-.171,top,top+.112,'oak','strap');
      b(edge-.061,edge+.061,-.251,-.208,top+.009,top+.102,'bronze','hinge');
    }
    const n=Math.max(4,Math.floor((h-.9)/.208));
    for(let i=0;i<n;i++){
      const u=y+.42+(h-.861)/n*i;
      b(a+.114,c-.114,-.207,-.171,u,u+.069,'tin','vent');
    }
  }
}
export function glazing(K,spec){
  const windows=[],kinds=[];
  let index=0;
  function glass(b,x,w,y,k){
    const D=.136,lo=b.at(x,0),hi=b.at(x+w,0),edge=segment(lo,hi);
    const dir=dot(edge.v,sub(b.at(x,-.1),lo))>0?1:-1;
    const [X,Z]=edge.at(edge.d/2,dir*D/2),a=-Math.atan2(edge.u[1],edge.u[0]);
    const p=edge.box(0,edge.d,Math.min(dir*D,0),Math.max(dir*D,0));
    K.put('10 pane '+k,p,y,y+3.5,'stone');
    const block=K.blocks.at(-1);
    windows.push({block,X,Z,y,w:distance(lo,hi),h:3.5,D,a,seed:[.083,.124,.362,.719,.627,.49,.985][windows.length]});
    // Recessed return and narrow projecting drip. Only the sides and head
    // are on the same plane as the shop fronts, the pane stands proud.
    for(const level of [y-.094,y+3.5])b(x-.068,x+w+.068,-.289,0,level,level+.094,k%2?'oak':'stone','sill');
    for(const u of [-.077,edge.d])K.put('10 window return',edge.box(u,u+.077,Math.min(dir*.21,0),Math.max(dir*.21,0)),y,y+3.5,'tin');
  }
  const station=(tag,frame)=>{
    const b=K.station(tag,frame);
    let kind;
    const place=(x,c,z,Z,y,h,col,part)=>{
      if(['arm','hanging blade','lit edge','trade'].includes(part))return;
      if(part==='recess'){
        const i=index++;
        kind=[0,3,5,9,13,15].includes(i)?'room':[1,4,6,8,10,12,14].includes(i)?'pair':'slats';
        kinds.push({tag,i,kind});
        if(kind==='room'){
          const w=i===3?3.112:i===13?3.01:Math.min(c-x,6.66);
          glass(b,(x+c-w)/2,w,i===3?.39:i===13?5.97:7.623,i);
          return;
        }
        if(kind==='pair'){pair(b,x,c-x,y,h-y,i);return;}
      }
      if((kind==='room'&&part==='sill')||(kind!=='slats'&&part==='slat'))return;
      b(x,c,z,Z,y,h,col,part);
    };
    return Object.assign(place,b);
  };
  function emit(){
    assert(index===17&&windows.length===6);
    for(const {block,X,Z,y,w,h,D,a,seed} of windows){
      const i=K.blocks.indexOf(block);assert(i>=0);K.blocks.splice(i,1);
      spec.draws.push({mesh:'box',x:X,y:y+10+h/2,z:Z,r:Math.hypot(w,h,D)/2+.01,count:1,first:spec.data.length/12});
      spec.data.push(X,10+y,Z,a,w,h,D,66,.37,.366,.32,seed);
    }
    return kinds;
  }
  return {station,emit};
}
