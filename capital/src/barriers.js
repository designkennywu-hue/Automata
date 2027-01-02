// Match the two ends of each rendered parapet. A tilted top follows the
// grade. Split large rises to bound the collision underside on switchbacks.
export function barrier(out, a, b, width, height) {
  const dx=b[0]-a[0], dz=b[2]-a[2], dy=b[1]-a[1], len=Math.hypot(dx,dz);
  if(len<.001) return;
  const c=dx/len, s=-dz/len, count=Math.max(1,Math.ceil(Math.abs(dy)/.65));
  const hw=len/(2*count)+.05, hd=width/2, slope=dy/len;
  const ex=hw*Math.abs(c)+hd*Math.abs(s), ez=hw*Math.abs(s)+hd*Math.abs(c);
  for(let i=0;i<count;i++) {
    const t=(i+.5)/count, cx=a[0]+dx*t, cz=a[2]+dz*t, y=a[1]+dy*t;
    const rise=hw*Math.abs(slope);
    out.push({barrier:true,cx,cz,c,s,hw,hd,x0:cx-ex,x1:cx+ex,z0:cz-ez,z1:cz+ez,
      y0:y-rise,y1:y+height+rise,
      tilt:(x,z)=>y+height+((x-cx)*c-(z-cz)*s)*slope});
  }
}
