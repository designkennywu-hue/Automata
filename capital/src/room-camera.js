// A large free-flight eye keeps oblique outdoor views clear of surfaces.
// In a confined room the corner of the actual near plane must fit through
// a doorway with the eye. Keep the projection and sweep on the same scale.
const flight=.72, interior=.304;
export function roomEnvelope(f,width,depth,height) {
  const u=width/2+.22,v=depth/2+.22;
  return ([x,y,z])=>{
    if(y<f.y-1.63||y>f.y+height+1.63||Math.abs(x-f.x)>u+v+2||Math.abs(z-f.z)>u+v+2)return flight;
    const [a,b]=f.local(x,z);
    const edge=Math.max(0,Math.abs(a)-u,Math.abs(b)-v,f.y-y,y-f.y-height);
    if(edge>=1.58)return flight;
    const t=edge/1.58;
    return interior+(flight-interior)*t*t*(3-2*t);
  };
}
export function roomNear(radius,tangent,aspect){
  // Include the subpixel jitter allowance of a viewport down to 64 px.
  const corner=Math.hypot(1,tangent*1.016,tangent*aspect*1.016);
  return Math.min(.3,(radius-.006)/corner);
}
