// The rim and valley share one table of cut positions. Use the actual
// directed edge and the width where the pavement ends, including skew.
// The sixth southern cut is for a slip road below the east viaduct.
export function valleyJunctions(T,rule,H){
  T.valleyCuts=[];
  for(const side of [-1,1]){
    const rim=T.last.filter(e=>side*e.o[1]>.8);
    for(const x of side>0?[-1364,-869,-279,593,1266,1606]:[-1683,-1364,-869,-655,-279,287,556,894,1096,1606]){
      const e=rim.find(e=>(e.A.x-x)*(e.B.x-x)<=0);
      if(!e)continue;
      const edge=T.E.get(Math.min(e.a,e.b)+'_'+Math.max(e.a,e.b));
      const half=rule[edge.kind].half;
      const spur=side===1&&x===1266;
      if(spur&&!H.lines.some(l=>l.kind==='ramp'&&Math.hypot(l.xz.at(-1)[0]-1270.36,l.xz.at(-1)[1]-7471.49)<1))continue;
      const width=spur?10.5:side===1&&x!==1606?12:8;
      const s=(e.A.x+e.o[0]*(half+2)-x)/e.o[1];
      const z=e.A.z+s*e.o[0]+e.o[1]*(half+2);
      const slope=-e.o[0]/e.o[1],r=(width*.5+(spur?0:.94))/Math.abs(e.o[1]);
      if(s<r+5||s>e.l-r-5)continue;
      if(!spur && H.near(x,z,width/2+6))continue;
      (edge.mouths??=[]).push({s,width:r});
      T.valleyCuts.push({x,z,slope,width,side,spur});
    }
  }
}
