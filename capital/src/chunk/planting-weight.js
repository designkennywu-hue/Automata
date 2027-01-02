// Only surveyed lawns participate. Roads, footpaths, rock and water keep
// their own surfaces. The field also drives blade colour and placement.
export const TURF_FLAG = 1048576;

// Match the shader's integer hash including signed coordinates. Use independent
// rotated grids so neither the field boundary nor the view origin resets phase.
const {floor,imul}=Math;
function lattice(x,z){
  let h=imul(x,0x8da6b343)^imul(z,0xd8163841)^0x627956cd;
  h=imul(h^(h>>>16),0x7feb352d);
  h=imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>8)/16777216;
}
function noise(u,v){
  const a=floor(u),b=floor(v);
  let x=u-a,z=v-b;
  x=x*x*(3-2*x);z=z*z*(3-2*z);
  const low=lattice(a,b)*(1-x)+lattice(a+1,b)*x;
  const high=lattice(a,b+1)*(1-x)+lattice(a+1,b+1)*x;
  return low+(high-low)*z;
}
// Broad moisture, local growth and small disruptions. Preserve the dry
// and wet tails for distribution. The shader handles tint independently.
export function turfWeight(x,z){
  const wet=noise(.052*x-.017*z,.017*x+.052*z);
  const growth=noise(.139*x+.143*z,-.143*x+.139*z);
  const broken=noise(.586*x-.394*z,.394*x+.586*z);
  return Math.min(1,Math.max(0,.46*wet+.70*growth+.43*broken-.295));
}
export const turfWGSL = /* wgsl */`
fn turfNoise(p:vec2f)->f32{
  let c=bitcast<vec2u>(vec2i(floor(p)));
  let f=fract(p);
  let k=f*f*(3.-2.*f);
  let x=vec4u(c.x)+vec4u(0u,1u,0u,1u);
  let z=vec4u(c.y)+vec4u(0u,0u,1u,1u);
  var h=(x*0x8da6b343u)^(z*0xd8163841u)^vec4u(0x627956cdu);
  h=(h^(h>>vec4u(16u)))*0x7feb352du;
  h=(h^(h>>vec4u(15u)))*0x846ca68bu;
  let q=vec4f((h^(h>>vec4u(16u)))>>vec4u(8u))*(1./16777216.);
  return mix(mix(q.x,q.y,k.x),mix(q.z,q.w,k.x),k.y);
}
fn turfWeight(p:vec2f)->f32{
  let perp=vec2f(-p.y,p.x);
  let wet=turfNoise(.052*p+.017*perp);
  let growth=turfNoise(.139*p-.143*perp);
  let broken=turfNoise(.586*p+.394*perp);
  return clamp(.46*wet+.70*growth+.43*broken-.295,0.,1.);
}
`;
