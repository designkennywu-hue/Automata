// Independent surface check. Compare the original drawn triangles to the
// game floor and sample headroom at every approved dimension, including
// all 88 tread centres and the three terrace destinations.
import {truth} from './truth.mjs';
import {add,mul,segment,distance,mix,sub} from './campus-west-mesh.mjs';
export function measure(snap,blocks,shops,world,routes,views){
  const {W}=snap,geo=truth(snap),counts={},blocked=[],eyes={};
  function test(key,[x,z],h,clear=2.06,body=false){
    counts[key]=(counts[key]??0)+1;
    const y=10+h,f=W.floor(x,z,y,.045),floor=geo.ray([x,y+.06,z],[0,-1,0],.12);
    const ceiling=geo.ray([x,y+.06,z],[0,1,0],clear-.06);
    if(Math.abs(f-y)>.002||!floor||Math.abs(floor.p[1]-y)>.002||ceiling||body&&W.solid(x,z,y+.07,y+clear))
      blocked.push({key,x,z,h,f,surface:floor?.p[1],ceiling:ceiling?.p[1]});
  }
  for(const b of blocks){
    const path=b.routes[0],axis=segment(...path.p),n=Math.ceil(axis.d*4);
    for(let k=0;k<=n;k++)for(const side of [-1,0,1])test('pass'+b.id,axis.at(axis.d*k/n,side*path.width/2),0,2.85,true);
    if(!b.access)continue;
    const accesses=b.access;for(const {kind,a,b,steps} of accesses){
      const s=segment(a,b),n=steps??Math.ceil(s.d*8);
      for(let k=0;k<n;k++)for(const side of [-1.1,0,1.1]){
        const level=a[2]+(b[2]-a[2])*(k+(steps?1:.5))/n;
        test(kind,s.at(s.d*(k+.5)/n,side),level,2.1);
      }
    }
    for(const [x,z,h] of b.stops)for(let k=0;k<24;k++)test('terrace',[x+Math.cos(k*Math.PI/12),z+Math.sin(k*Math.PI/12)],h);
  }
  for(let i=0;i<11;i++)for(let j=0;j<15;j++)test('linenSlab',world([13.01+i*.46,125.85+j*.52]),3.6,.085);
  for(const {point,door,threshold,r,id} of shops){
    test(id,point,threshold,2.10,true);
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24;test(id,add(point,mul([Math.cos(a),Math.sin(a)],r)),threshold);
    }
    for(const k of [.01,.25,.5,.75,.99])test(id,mix(...door,k),threshold,2.30);
  }
  for(const [x,z] of [routes.westWalk[0],routes.walkAcross.at(-1)])test('priorityEnds',[x,z],.17);
  const line=segment(...routes.walkAcross);
  for(let i=0;i<250;i++)test('priorityWalk',line.at(line.d*i/250),.17,2.1,true);
  for(const [name,{x,y,z,yaw,pitch}] of Object.entries(views)){
    const a=yaw*Math.PI/180,b=pitch*Math.PI/180,c=Math.cos(b);
    const hit=geo.ray([x,y,z],[-Math.sin(a)*c,-Math.sin(b),-Math.cos(a)*c],600);
    eyes[name]=hit&&{metres:hit.t,at:hit.p};
  }
  return {counts,blocked,eyes};
}
