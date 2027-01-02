// Only Monument's hand-built park trees use this path. Existing instance
// indices and collision geometry are left intact. The eye and sun have
// independent visibility tests, so an unseen branch can still cast a shadow.
const park=/^monpark(?:slim)?(?:wood|leaf)\d$/;
export function parkRanges(draws,data,meshes,{farPixels=12}={}){
  const trees=draws.filter(d=>park.test(d.mesh)&&meshes[d.mesh+'Mid']&&meshes[d.mesh+'~']);
  if(!trees.length)return null;
  for(const d of trees){
    d.park={near:meshes[d.mesh],mid:meshes[d.mesh+'Mid'],far:meshes[d.mesh+'~'],bounds:[]};
    for(let i=d.first;i<d.first+d.count;i++){
      const o=i*12,x=data[o],z=data[o+2],h=data[o+5],y=data[o+1]+h*.5;
      const scale=Math.max(data[o+4],data[o+6],h);
      // All three meshes lie inside the source normalized cube. Include
      // the lateral wind envelope and the small extent below the roots.
      const r=scale*.99+.4;
      const jitter=(Math.sin(.113*x+.273*z)*.1+1);
      d.park.bounds.push({x,y,z,r,h,scale:scale*jitter});
    }
  }
  let ex,ey,ez,f;
  function frame(x,y,z,pixels){
    ex=x;ey=y;ez=z;f=pixels;
  }
  // Span merging is especially important at a park edge. A long draw can
  // contain hundreds of trees on both sides of a narrow opening.
  function submit(d,keep,put,coarse){
    const q=d.park;
    // A distant run already trades down to the original silhouette. Do not
    // promote entire hillside groups back to a more expensive tree level.
    let model=null,start=0,end=0;
    for(let j=0;j<d.count;j++){
      const p=q.bounds[j];
      if(!keep(p))continue;
      const dx=ex-p.x,dy=ey-p.y-.15*p.h,dz=ez-p.z;
      const size=f*p.scale/Math.sqrt(dx*dx+dy*dy+dz*dz);
      const m=coarse?q.far:size>88?q.near:size>farPixels?q.mid:q.far;
      const i=d.first+j;
      if(m!==model||i>end+(m===q.far?4:m===q.mid?1:0)){
        if(model)put(model,end-start,start);
        start=i;model=m;
      }
      end=i+1;
    }
    if(model)put(model,end-start,start);
  }
  return {frame,submit};
}
