// Keep the JS and WGSL transition bands identical. These are projected
// heights in internal render pixels. FOV, zoom and render scale all count.
export const farStart=52,farEnd=78,closeStart=164,closeEnd=218;
export const shrub=/^(?:parkBush|fbush|gbush|shrub[01]|ringbush)$/;
export function crownRanges(draws,data,meshes){
  for(const d of draws){
    if(!d.count||d.mover||d.live!==undefined)continue;
    const type=shrub.test(d.mesh)?'bush':d.mesh;
    if(type!=='bush'&&type!=='leaf'&&type!=='pine')continue;
    const variant=type==='bush'?0:d.first%3;
    const levels=['Close','Middle','Far'].map(k=>meshes[type+k+variant]);
    if(!levels.every(m=>m?.botanical))continue;
    let high=0,low=Infinity,radius=0;
    const x=d.x||0,y=d.y||0,z=d.z||0;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const h=Math.abs(data[i+5]);
      high=Math.max(h,high);low=Math.min(h,low);
      radius=Math.max(radius,(data[i]-x)**2+(data[i+1]-y)**2+(data[i+2]-z)**2);
    }
    d.crown={data,levels,high,low,r:Math.sqrt(radius)+.02,x,y,z};
  }
}
// Only submit levels that can contribute within the range. Vertices reject
// fully faded individual instances before rasterization in mixed batches.
export function submitCrown(d,x,y,z,pixels,shadow,queue){
  const c=d.crown;
  const dist=Math.sqrt((x-c.x)**2+(y-c.y)**2+(z-c.z)**2);
  const scale=pixels*(shadow?.7:1);
  const near=c.high*scale/Math.max(.001,dist-c.r);
  const far=c.low*scale/Math.max(.001,dist+c.r);
  if(near<farStart){queue.push(c.levels[2],d.count,d.first);return;}
  if(far>closeEnd){queue.push(c.levels[0],d.count,d.first);return;}
  if(near<closeStart&&far>farEnd){queue.push(c.levels[1],d.count,d.first);return;}
  // A block can include a foreground specimen and many distant trees.
  // Trim the two expensive ranges, retaining short holes to limit calls.
  // Only mixed ranges need this walk. No transforms move in the buffer.
  const data=c.data;
  let a=-1,b=-1,m=-1,n=-1,f=-1,g=-1;
  for(let j=d.first;j<d.first+d.count;j++){
    const i=j*12;
    const dx=data[i]-x,dy=data[i+1]-y,dz=data[i+2]-z;
    const px=Math.abs(data[i+5])*scale/Math.max(.001,Math.sqrt(dx*dx+dy*dy+dz*dz));
    if(px>=closeStart-.1){
      if(a>=0&&j-b>4){queue.push(c.levels[0],b-a+1,a);a=-1;}
      if(a<0)a=j;
      b=j;
    }
    if(px>=farStart-.1&&px<=closeEnd+.1){
      if(m>=0&&j-n>10){queue.push(c.levels[1],n-m+1,m);m=-1;}
      if(m<0)m=j;
      n=j;
    }
    if(px<=farEnd+.1){
      if(f<0)f=j;
      g=j;
    }
  }
  if(a>=0)queue.push(c.levels[0],b-a+1,a);
  if(m>=0)queue.push(c.levels[1],n-m+1,m);
  if(f>=0)queue.push(c.levels[2],g-f+1,f);
}
