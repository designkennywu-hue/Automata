// During an hour change, the world-space projection of a stationary eye
// can cross a grid cell every frame. Test motion in the *captured* frame.
// Refresh on a real cell crossing, a zoom, a cut or a large sun change.
const wideLimit=Math.cos(.52*Math.PI/180),bounceLimit=Math.cos(1.45*Math.PI/180);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function holdSun(q,r,cell,frame,focus,dir,indirect=false){
  if(!q||q.r!==r||frame-q.at>=(indirect?5:4))return false;
  const cosine=dot(q.sun,dir);
  // Keep static-camera rules identical in settled weather. Ignore values
  // so small that a dot product cannot distinguish them from round-off.
  if(cosine>1-1e-12||cosine<(indirect?bounceLimit:wideLimit))return false;
  const margin=cell*.5;
  return Math.abs(dot(focus,q.sr)-q.a)<=margin &&
         Math.abs(dot(focus,q.su)-q.b)<=margin &&
         Math.abs(dot(focus,q.sun)-q.z)<=margin;
}

// A bounced-light capture uses its own square footprint. An object behind
// the camera can still light a visible wall. Test the whole padded volume.
export function inBounce(q,d){
  if(d.mover||d.near&&d.near<950)return false;
  const u=q.sr,v=q.su;
  const dx=Math.abs(d.x*u[0]+d.y*u[1]+d.z*u[2]-q.a);
  const dy=Math.abs(d.x*v[0]+d.y*v[1]+d.z*v[2]-q.b);
  if(dx>=q.r+d.r||dy>=q.r+d.r)return false;
  if(d.rx===undefined||d.ry===undefined||d.rz===undefined)return true;
  return dx<=q.r+d.rx*Math.abs(u[0])+d.ry*Math.abs(u[1])+d.rz*Math.abs(u[2]) &&
         dy<=q.r+d.rx*Math.abs(v[0])+d.ry*Math.abs(v[1])+d.rz*Math.abs(v[2]);
}
