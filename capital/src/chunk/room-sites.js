import {cityLeases} from './city-blocks.js';
// Local coordinates are metres. +v points out through the street door.
// A site is centred on the ground-floor room, with the sill at v=3.6.
const plazas = {
  square:   [[380, .07, 98, -90], [-380, .07, -2, 90], [380,.07,346,-90]],
  // The two tracks pass on either side of the island at x −64 and −54.
  // Leave both the car and its end swing clear along the shop walls.
  oldtown:  [[-47.57, 10.17, 6646, 0], [-70.57,10.17,6656.9,-90]],
  under:    [[28, 34.09, 5437, 180]],
  coast:    [[-745, 13.16, 6889, -90], [-568,13.16,6984,-90]],
  wall:     [[380, 330.19, 6282, 180]],
  monument: [[-26, 10.25, 6800, 90]]
};
const { cos, sin, abs, hypot, PI } = Math;
export function frame(x,y,z,a) {
  const c=cos(a),s=sin(a);
  return {x,y,z,a, at:(u,v)=>[x+u*c+v*s,z+v*c-u*s], local:(X,Z)=>[(X-x)*c-(Z-z)*s,(Z-z)*c+(X-x)*s]};
}
// Rounded crowns can have an overlapping square footprint while their
// nearest branch is still clear. Include a 25 cm margin for wind and variation.
export function crownClear(mesh,w,d,u,v,half,left,right){
  if(mesh!=='leaf'&&mesh!=='pine')return false;
  const dx=Math.max(0,abs(u)-half),dz=Math.max(0,left-v,v-right);
  return hypot(dx,dz)>Math.max(w,d)*.5+.25;
}
export function sites(world, biome, terrain, limit=5) {
  if (plazas[biome]) return plazas[biome].map(([x,y,z,a])=>frame(x,y,z,a*PI/180));
  const D=world.data, options=[], lots=[], grid=new Map();
  const crowns=biome==='future'?new Map():null;
  const key=(i,j)=>i*65536+j, cell=x=>Math.floor(x/20);
  // Use the actual generated setbacks and plinths, including for alternative
  // seeds. Long road meshes and the independently moving traffic aren't hosts.
  for(const batch of world.draws){
    if(batch.mover || batch.mesh.startsWith('drone') || batch.mesh.startsWith('land')) continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      const x=D[i], y=D[i+1], z=D[i+2], w=D[i+4], h=D[i+5], d=D[i+6];
      if(y>85||y<0||h<.06||abs(x)>920||abs(z-6800)>870||w>150||d>150) continue;
      const k=key(cell(x),cell(z));
      if(!grid.has(k)) grid.set(k,[]);
      grid.get(k).push(i);
      if(crowns&&(batch.mesh==='leaf'||batch.mesh==='pine'))crowns.set(i,batch.mesh);
      if(batch.mesh!=='box'||w<8.55||w>45||d<7.35||d>38||h<3.95||![0,1,2,9].includes(D[i+7]&15))continue;
      const cost=hypot(x+(biome==='future'?86:0),z-(biome==='future'?7127:6800)) + .9*abs(w-11) + .4*abs(d-10);
      options.push([cost,i]);
    }
  }
  function clear(f,index,depth=0) {
    // No through walls, stairwells, pillars, trees, awning posts or other
    // buildings in the proposed envelope or the approach to the door.
    for(let X=cell(f.x)-1;X<=cell(f.x)+1;X++)for(let Z=cell(f.z)-1;Z<=cell(f.z)+1;Z++){
      const list=grid.get(key(X,Z)); if(!list)continue;
      for(const i of list){
        if(i===index || D[i+1]>f.y+3.33 || D[i+1]+D[i+5]<f.y+.06)continue;
        const [u,v]=f.local(D[i],D[i+2]), a=D[i+3]-f.a, c=abs(cos(a)),s=abs(sin(a));
        const w=D[i+4]*.5,d=D[i+6]*.5,b=c*w+s*d,r=c*d+s*w;
        // Canopy's mature trees have rounded crowns. A rotated box corner
        // can reach a doorway several metres beyond the nearest branch.
        const tree=crowns?.get(i);
        if(tree&&crownClear(tree,w*2,d*2,u,v,4.02,-3.68,3.68)
          &&crownClear(tree,w*2,d*2,u,v,1.53,3.40,8.86)
          &&(!depth||crownClear(tree,w*2,d*2,u,v,3,-3.6-depth,-3.46)))continue;
        if(depth&&abs(u)<3+b&&v< -3.46+r&&v> -3.6-depth-r)return false;
        if(abs(u)<4.02+b&&abs(v)<3.68+r || abs(u)<1.53+b&&abs(v-6.13)<2.73+r)return false;
      }
    }
    return true;
  }
  function level(f){
    if(!terrain)return true;
    // An alley can end at a cut, retaining wall or the far side of a kerb.
    // Check the aisle plus both edges of the actual landing.
    for(const u of [0,-.85,.85]){
      let prev=0;
      for(let j=-24;j<=82;j++){
        const [x,z]=f.at(u,j/10);
        if(terrain.ground(x,z)>f.y+.16)return false;
        if(j<42)continue;
        const delta=terrain.floor(x,z,f.y+.15)-f.y;
        if(delta<-.78||delta>.18||j>42&&abs(delta-prev)>.245)return false;
        prev=delta;
      }
    }
    return true;
  }
  const ground=(x,z)=>world.plan.ground.at(x,z)?.y;
  // First keep recognisable neighbourhood landmarks. Then infill their blocks
  // with smaller clients, without occupying another side of the same building.
  options.sort((a,b)=>a[0]-b[0]);
  function candidate(i,lease){
    const x=D[i],y=D[i+1],z=D[i+2],w=D[i+4],h=D[i+5],d=D[i+6];

    for(const side of [2,0,1,3]){
      const a=D[i+3]+side*PI/2, L=side%2?d:w, B=side%2?w:d;
      if(L<8.55||B<7.35)continue;
      const q=B/2-3.6, x0=x+q*sin(a), z0=z+q*cos(a);
      if(lease&&hypot(x0-lease[1],z0-lease[2])>.025)continue;
      const g=ground(x0+sin(a)*4.4,z0+cos(a)*4.4);
      if(!Number.isFinite(g)||y>g+.55||g-y>.8)continue;
      const sill=Math.max(y+.09,g+.26);
      const f=frame(x0,sill,z0,a);
      if(sill+3.58>y+h-.05 || !clear(f,i) || !level(f))continue;
      const depth=Math.min(4.7,B-7.39);
      if(depth>=2.65&&clear(f,i,depth)){
        let ok=true;
        if(terrain)for(let u=-2.9;u<=3;u+=.48)for(let v=-3.5;v>=-3.6-depth;v-=.27)
          if(terrain.ground(...f.at(u,v))>sill+.05)ok=false;
        if(ok)f.extra=depth;
      }
      f.rise=sill-g;
      f.host={i,y,h,L,B,mat:D[i+7],color:Array.from(D.subarray(i+8,i+11)),seed:D[i+11]};
      return f;
    }
  }

  const authored=biome==='city'&&world.tradeLots?.some(lot=>lot.defaultLayout);
  const assigned=new Map();
  if(authored){
    for(const lease of cityLeases){
      const [,x,z]=lease;
      for(const [,i] of options){
        // The largest possible host is 45 m across. A lot may face any
        // of its four edges, so compare the final room centre in candidate.
        if(abs(x-D[i])>20||abs(z-D[i+2])>20||lots.some(q=>q.host.i===i))continue;
        const f=candidate(i,lease);
        if(!f)continue;
        f.lease=lease[0];assigned.set(f.lease,f);lots.push(f);
        break;
      }
    }
  }
  const anchors=authored?cityLeases.slice(0,5):[];
  const missing=anchors.filter(([type])=>!assigned.has(type));
  const primary=authored?lots.length+missing.length:5;
  for(const spacing of [80,29])for(const [,i] of options){
    if(lots.length>=(spacing===80?primary:limit))break;
    if(lots.some(q=>q.host.i===i||hypot(q.x-D[i],q.z-D[i+2])<spacing))continue;
    const f=candidate(i);
    if(!f)continue;
    lots.push(f);
    if(missing.length)assigned.set(missing.shift()[0],f);
  }
  if(authored){
    const main=anchors.map(([type])=>assigned.get(type)).filter(Boolean);
    return main.concat(lots.filter(q=>!main.includes(q)));
  }
  const extra=lots.splice(5);
  if(biome==='suburb'&&lots.length>=4){
    // Preserve bookmark order. Reserve a deep house for the apartment and
    // the broad, low service frontage for repairs on each generated map.
    const best=score=>lots.reduce((a,b)=>score(a)>score(b)?a:b);
    const home=best(f=>(f.extra||0)+Math.min(f.host.h,6)-.24*f.host.L);
    const garage=best(f=>f===home?-Infinity:f.host.L-f.host.h);
    const studio=[lots[3],lots[2],lots[0],...lots].find(f=>f!==home&&f!==garage);
    const other=lots.filter(f=>f!==home&&f!==garage&&f!==studio);
    return [home,other[0],studio,garage,...other.slice(1),...extra];
  }
  return lots.concat(extra);
}
