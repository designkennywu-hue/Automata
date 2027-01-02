// Project the final sampled centreline onto slope and grade-change constraints.
// Locked samples are shared with another deck. A short landing can be relaxed
// within its shoulder, but its last section always stays at the surveyed height.
export function gradeCurve(L,limit,locked) {
  const n=L.y.length, fix=new Uint8Array(n), y=L.y.slice(), ds=new Float64Array(n);
  fix[0]=fix[n-1]=1;
  if(locked)for(const i of locked)fix[i]=1;
  for(let i=1;i<n;i++)ds[i]=Math.max(.001,Math.hypot(L.xz[i][0]-L.xz[i-1][0],L.xz[i][1]-L.xz[i-1][1]));
  // Alternating projections in metres. Only move stations involved in a violation.
  for(let pass=0;pass<4096;pass++){
    let error=0;
    for(let k=1;k<n;k++){
      const i=pass%2?n-k:k, a=i-1, b=i+1;
      const dy=y[i]-y[a], diff=Math.abs(dy)-limit*ds[i];
      if(diff>0&&(!fix[a]||!fix[i])){
        const shift=Math.sign(dy)*diff/(2-fix[a]-fix[i]);
        if(!fix[a])y[a]+=shift;
        if(!fix[i])y[i]-=shift;
        error=Math.max(error,diff);
      }
      if(b===n)continue;
      const p=1/ds[i], q=1/ds[b], curvature=(y[b]-y[i])*q-(y[i]-y[a])*p;
      const excess=Math.abs(curvature)-.027;
      if(excess<=0)continue;
      const u=fix[a]?0:p, v=fix[i]?0:-p-q, w=fix[b]?0:q;
      const magnitude=u*u+v*v+w*w;
      if(!magnitude)continue;
      const scale=Math.sign(curvature)*excess/magnitude;
      y[a]-=u*scale;y[i]-=v*scale;y[b]-=w*scale;
      error=Math.max(error,excess);
    }
    if(error<.00001)break;
  }
  L.y=y;
}
