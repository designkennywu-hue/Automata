// Interior sight lines run through three apertures. Boxes which might
// straddle a sill, jamb or an interior wall stay in the main pass.
function intersects(distance,near,far,x,X,y,Y,left,right,bottom,top){
  if(far<distance)return false;
  const n=Math.max(distance,near);
  return X*distance>=left*(left<0?far:n) && x*distance<=right*(right<0?n:far) &&
    Y*distance>=bottom*(bottom<0?far:n) && y*distance<=top*(top<0?n:far);
}
export function portVisibility(w,f){
  // Facing west, u = world Z, v = -world X.
  let ex,ey,ez,u,v,h,inside,cold,outside;
  function hidden(d,x,y,z){
    if(x!==ex||y!==ey||z!==ez){
      ex=x;ey=y;ez=z;
      u=z-f.z;v=f.x-x;h=y-f.y;
      inside=Math.abs(u)<3.24&&Math.abs(v)<3.945&&h>.413&&h<2.816;
      cold=inside&&v< -2.39&&u>1.061&&h<2.601;
      outside=Math.abs(u)>4.252||Math.abs(v)>4.999||h>3.883||h<-.626;
    }
    if(d.rx===undefined||!inside&&!(outside&&d.provisionStock))return false;
    const a=d.z-z-d.rz,b=d.z-z+d.rz,l=x-d.x-d.rx,r=x-d.x+d.rx,p=d.y-y-d.ry,q=d.y-y+d.ry;
    if(outside){
      // Only stock wholly enclosed in the shell qualifies. Look back from
      // the street through every opening on an eye-facing wall. Refuse the
      // shortcut near the plane of a reveal so a grazing peek stays intact.
      if(a+u< -3.594||b+u>3.594||l+v< -4.296||r+v>4.296||p+h<.018||q+h>3.127)return false;
      if(Math.abs(Math.abs(v)-4.36)<.18||Math.abs(u-3.673)<.18)return false;
      return !(v>4.356&&intersects(v-4.356,-r,-l,a,b,p,q,-3.25-u,2.38-u,-.161-h,2.845-h) ||
        v< -4.356&&intersects(-4.356-v,l,r,a,b,p,q,-3.37-u,-.087-u,1.71-h,3.073-h) ||
        u>3.672&&intersects(u-3.672,-b,-a,l,r,p,q,-2.063-v,.375-v,-.161-h,2.634-h));
    }
    if(cold){
      if(a+u<3.99&&b+u>.435&&l+v< -1.707&&r+v> -4.68&&p+h<3.259&&q+h> -.215)return false;
      return !intersects(-2-v,l,r,a,b,p,q,1.097-u,2.968-u,-.151-h,2.458-h);
    }
    if(a+u<3.99&&b+u> -3.99&&l+v<4.68&&r+v> -4.68&&p+h<3.54&&q+h> -.215)return false;
    return !intersects(4.356-v,l,r,a,b,p,q,-3.25-u,2.38-u,-.161-h,2.845-h) &&
      !intersects(v+4.356,-r,-l,a,b,p,q,-3.37-u,-.087-u,1.71-h,3.073-h) &&
      !intersects(3.672-u,a,b,l,r,p,q,-2.063-v,.375-v,-.161-h,2.634-h);
  }
  for(const d of w.draws){
    if(d.near&&d.r&&!d.hiddenFrom&&!d.fixed&&!d.mover&&d.live===undefined&&!d.mesh.startsWith('drone'))
      d.hiddenFrom=hidden;
  }
}
