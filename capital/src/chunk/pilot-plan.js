export function pilotPlan(w=4.4,d=4,h=3.4,mirrored=false){
  if(w<4.32||w>4.72||d<3.92||d>4.42||h<3.25||h>3.65) return;
  const fixed=[],openings=[],stops=[];
  const mx=x=>mirrored?w-x:x;
  function fixture(kind,x0,z0,x1,z1,height){
    fixed.push({kind,x:mx((x0+x1)/2),z:(z0+z1)/2,width:x1-x0,depth:z1-z0,height});
  }
  function stop(name,x,z){stops.push({name,x:mx(x),z});}
  // Metres from inside face of window wall. Unfolded daybed remains single width.
  // Kitchen and bathroom share the same riser line. Sliding doors in both thresholds.
  fixture("wet partition",0,2.25,1.56,2.34,h-.4);
  fixture("wet return",1.47,0,1.56,1.19,h-.4);
  fixture("shower tray",.01,.01,1.46,.86,.055);
  fixture("basin",.01,.92,.43,1.39,.83);
  fixture("wc",.01,1.53,.507,2.17,.46);
  const kitchen=[{lo:2.35,hi:2.861,depth:.548},{lo:2.861,hi:d-.469,depth:.414},
    {lo:d-.469,hi:d-.01,depth:.476}];
  for(const {lo,hi,depth} of kitchen)fixture("kitchen",.012,lo,depth,hi,.91);
  // The front lip of the seat runs below the desktop. Reserve the
  // whole desktop for walking and count the exposed part of the chair.
  fixture("desk",1.612,.01,2.98,.613,.748);
  fixture("seat",1.987,.613,2.505,1.055,.853);
  fixture("daybed",w-.91,.19,w-.01,2.23,.459);
  fixture("locker",w-.54,d-.694,w-.01,d-.01,h-.32);
  fixture("dock",w-1.12,d-.686,w-.56,d-.023,.492);
  openings.push({side:"entry",center:mx(2.43),width:1.036},{side:"window",center:mx(2.89),width:2.53},{side:"bath",x:mx(1.516),z:1.72,width:1.06});
  stop("sill",2.43,d-.01);
  stop("centre",2.43,2.75);
  stop("charging",w-.899,(d-.694+2.23)*.5);
  stop("kitchen",1.168,d-.797);
  stop("workstation",2.831,1.723);
  stop("bedside",w-1.408,1.864);
  stop("washroom",1.041,1.739);
  return {w,d,h,mirrored,kitchen,fixed,openings,stops,serviceHeight:h-.4};
}

export function clearPlan(plan,r=.35){
  const {w,d,fixed,stops,openings}=plan,s=.025;
  const nx=Math.ceil(w/s), nz=Math.ceil(d/s), total=nx*nz;
  const open=new Uint8Array(total),queue=[], reached=new Uint8Array(total);
  let overlap=0;
  for (let i=0;i<fixed.length;i++){
    const a=fixed[i];
    for(const b of fixed.slice(0,i))if(Math.abs(a.x-b.x)<(a.width+b.width)/2-1e-6&&Math.abs(a.z-b.z)<(a.depth+b.depth)/2-1e-6)overlap++;
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=i*s,z=j*s,entry=openings[0];
    if(x<r||x>w-r||z<r||z>d-r&&Math.abs(x-entry.center)>entry.width/2-r)continue;
    if(fixed.some(b=>Math.max(0,Math.abs(b.x-x)-b.width/2)**2+Math.max(0,Math.abs(b.z-z)-b.depth/2)**2<r*r))continue;
    open[j*nx+i]=1;
  }
  const k=({x,z})=>Math.min(nz-1,Math.round(z/s))*nx+Math.round(x/s);
  const start=k(stops[0]);
  if(open[start]){queue.push(start);reached[start]=1;}
  for(let i=0;i<queue.length;i++)for(let off of [-1,1,-nx,nx]){
    const p=queue[i]+off;
    if(!reached[p]&&open[p]){queue.push(p);reached[p]=1;}
  }
  return {overlap,unreachable:stops.filter(v=>!reached[k(v)]).map(v=>v.name)};
}

