// Mirror the engine's analytic diffuse contribution before multiplying by
// surface albedo, AO, exposure and tone mapping. Not a brightness score.
export function lightEstimate(e,f){
 const {max,min,PI,hypot}=Math;
 function at(u,v,y,n){
  const [x,z]=f.at(u,v);
  let sum=0;
  for(let k=0;k<e.lamps.length;k+=12){
   const [X,Y,Z,R,r,g,b,w,A,B,C,T]=e.lamps.slice(k,k+12);
   const a=X-x,c=Z-z,d=Y-y,dist=hypot(a,d,c);
   if(dist>=R)continue;
   const m=max(0,min(1,(-(a*A+d*B+c*C)/dist-T)/(min(1,T+.35)-T)));
   const cone=m*m*(3-2*m),fall=(1-dist*dist/(R*R))**2;
   sum+=(.2126*r+.7152*g+.0722*b)*cone*fall*max(0,(a*n[0]+d*n[1]+c*n[2])/dist)/PI/(dist*dist+w);
  }
  return +sum.toFixed(4);
 }
 const up=[0,1,0],normal=[f.U[0],0,f.U[1]];
 return {floor:at(f.mid,5.67,10.21,up),lowerWall:at(f.lo+.03,6.96,10.72,normal),
  ledge:at(f.lo-.02,5.67,11.18,up),menu:at(f.lo+.02,5.67,13.04,normal),
  kitchen:at(f.lo-1.274,5.67,11.56,normal)};
}
