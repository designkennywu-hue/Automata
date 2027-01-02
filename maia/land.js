// Height queries use the exact triangles shown by the engine.
let sample=()=>0;
let access=null;
export function setLand(fn,fort=null){sample=fn;access=fort}
function at(x,z){
 const a=access;
 if(!a||Math.abs(x-a.origin[0])>65||Math.abs(z+a.origin[1])>215)return null;
 const dx=x-a.origin[0],dn=-z-a.origin[1],u=dx*a.along[0]+dn*a.along[1],s=dx*a.side[0]+dn*a.side[1];
 if(u<a.start||u>a.exit||s<(u<30?-3.35:a.left)||s>a.right)return null;
 return {u,s};
}
export function caveAt(x,z){
 const q=at(x,z);if(!q)return null;
 const a=access;
 return {floor:a.floor,roof:q.u>=a.shaft?a.top+3.35:a.roof,lip:q.u<a.mouth?-Infinity:Infinity};
}
// The lift shaft is enclosed and roofed. It is never a surface well.
export function inWell(){return false}
export const edgeN=()=>0,edgeS=()=>0;
export const height=(x,z)=>{
 const q=at(x,z);
 if(q&&(q.u<access.mouth||q.u>=access.shaft))return access.floor;
 return sample(x,z);
};
export const terrain=(_v,i)=>({first:i.length,count:0});
