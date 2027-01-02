// Clear faces of the rooms on 80. Each opening is [side, start, end],
// gapped generously at reveals. The axial bounds are always expanded into
// the tower's frame, never sampled with the batch centre alone.
const rooms=[
  // The existing home has two full-height glazed faces and one new door.
  [-5.73,5.72,-5.73,5.72,[[-2,-.64,1.17],[1,-6,6],[2,-6,6]],3.714],
  [-37.8,-29.25,-35.65,-24.34,[[2,-38,-32.15]]],
  [-37.8,-4.96,-24.34,-20.38,[[-2,-38,-32.15],[1,-24.46,-20.26]]],
  [-4.96,5.84,-26,-17.5,[[-1,-24.46,-20.26],[1,-26.16,-17.34],[2,1.03,4.95]]],
  [1.15,4.83,-17.5,-10.61,[[-2,1,5],[2,1,5]]],
  [-1.81,5.84,-10.61,-6,[[-2,1,5],[-1,-9.41,-7.21],[2,-.62,1.14]]],
  [-25,-3.5,-16.86,-12.26,[[2,-7.04,-4.64]]],
  [-10.61,-2.04,-12.067,-6,[[-2,-7.04,-4.64],[1,-9.41,-7.21]]]
];
// A projection that straddles any side of any opening is retained.
// Stay conservative through the entire height of every doorway.
function through(d,near,far,a,b,l,r,y,Y,h,H){
  if(far<d)return false;
  const n=Math.max(d,near);
  return b*d>=l*(l<0?far:n)&&a*d<=r*(r>0?far:n)&&
    Y*d>=(-.13-h)*far&&y*d<=(H+.14-h)*far;
}
export function levelVisibility(world,F,levels=[{base:0,rooms}]){
  // Bounds on each floor are local to its finished surface. Never assign
  // a stair void to a room and keep the band at each landing conservative.
  const c=Math.cos(F.a),s=Math.sin(F.a),C=Math.abs(c),S=Math.abs(s);
  let ex,ey,ez,u,v,h,room;
  function hide(d,x,y,z){
    if(x!==ex||y!==ey||z!==ez){
      ex=x;ey=y;ez=z;
      room=null;h=y-F.y;
      for(const level of levels){
        const altitude=h-level.base;
        if(altitude<=.44||altitude>=2.89)continue;
        u=(x-F.x)*c-(z-F.z)*s;v=(x-F.x)*s+(z-F.z)*c;
        for(const r of level.rooms)if(u>r[0]+.45&&u<r[1]-.45&&v>r[2]+.45&&v<r[3]-.45){
          room=r;h=altitude;break;
        }
        break;
      }
    }
    if(!room||d.rx===undefined)return false;
    const du=(d.x-x)*c-(d.z-z)*s,dv=(d.x-x)*s+(d.z-z)*c;
    const ru=C*d.rx+S*d.rz,rv=S*d.rx+C*d.rz;
    const a=du-ru,b=du+ru,p=dv-rv,q=dv+rv,t=d.y-y-d.ry,T=d.y-y+d.ry;
    const H=room[5]??3.32;
    if(a+u<room[1]+.38&&b+u>room[0]-.38&&p+v<room[3]+.38&&q+v>room[2]-.38&&
      t+h<H+.46&&T+h>-.29)return false;
    for(let i=0;i<room[4].length;i++){
      const edge=room[4][i],side=edge[0];
      if(side===1?through(room[1]-u,a,b,p,q,edge[1]-v,edge[2]-v,t,T,h,H):
        side===-1?through(u-room[0],-b,-a,p,q,edge[1]-v,edge[2]-v,t,T,h,H):
        side===2?through(room[3]-v,p,q,a,b,edge[1]-u,edge[2]-u,t,T,h,H):
        through(v-room[2],-q,-p,a,b,edge[1]-u,edge[2]-u,t,T,h,H))return false;
    }
    return true;
  }
  // Main pass only. Keep animated groups, shadows, glass and near-door
  // views on the normal path and leave previously installed tests alone.
  // Cloud Towers also has skyline structure with no distance cutoff.
  // Let drawRanges assign this test only after it has computed bounds.
  // Custom room sets (e.g. Old Town) retain their own visibility rules.
  if(levels[0]?.rooms===rooms&&world.skyBay?.landing)world.skylineVisibility=hide;
  for(const d of world.draws)
    if(d.r&&d.near&&!d.hiddenFrom&&!d.fixed&&!d.mover&&d.live===undefined&&!d.mesh.startsWith('drone'))
      d.hiddenFrom=hide;
}
