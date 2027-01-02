// A network per elevation layer. Segment contacts catch side streets that
// end on a kerb and crossings that have no shared vertex in the map.
const len=Math.hypot, tau=2*Math.PI;
const point=(a,s,o=0)=>[a.x+a.dx*s-a.dz*o,a.z+a.dz*s+a.dx*o];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const bez=(a,b,c,t)=>mix(mix(a,b,t),mix(b,c,t),t);
const dist=(a,b)=>len(a[0]-b[0],a[1]-b[1]);
export function streetNetwork(roads) {
  const grid=new Map(), bins=new Map(), nodes=[], ends=[];
  const bin=x=>Math.floor(x/40), key=(x,z)=>x*65536+z;
  function node(x,z) {
    const i=bin(x),j=bin(z);
    for(let u=i-1;u<=i+1;u++) for(let v=j-1;v<=j+1;v++)
      for(const n of bins.get(key(u,v))||[]) if(len(x-n.x,z-n.z)<2) return n;
    const n={x,z,arms:[]}, k=key(i,j);
    if(!bins.has(k)) bins.set(k,[]);
    bins.get(k).push(n);nodes.push(n);return n;
  }
  function attach(n,s,t) {
    for(const sign of [-1,1]) {
      const run=sign===1?s.l-t:t;
      if(run<1.3) continue;
      const dx=sign*s.dx,dz=sign*s.dz;
      const old=n.arms.find(a=>a.dx*dx+a.dz*dz>.93);
      if(old && old.h>=s.h) continue;
      const a={x:n.x,z:n.z,dx,dz,h:s.h,angle:Math.atan2(dz,dx),main:s.r.main,run};
      if(old) Object.assign(old,a); else n.arms.push(a);
    }
  }
  for(const r of roads) for(let i=1;i<r.p.length;i++) {
    const [x,z]=r.p[i-1],[u,v]=r.p[i],l=len(u-x,v-z);
    if(l<.1) continue;
    const s={x,z,l,dx:(u-x)/l,dz:(v-z)/l,h:r.half,r,i};
    if(i===1) ends.push([s,0,x,z]);
    if(i===r.p.length-1) ends.push([s,l,u,v]);
    const seen=new Set();
    for(let a=bin(Math.min(x,u)-14);a<=bin(Math.max(x,u)+14);a++)
    for(let b=bin(Math.min(z,v)-14);b<=bin(Math.max(z,v)+14);b++){
      const k=key(a,b);
      if(!grid.has(k)) grid.set(k,[]);
      for(const q of grid.get(k)){
        if(seen.has(q)||q.r===r&&Math.abs(i-q.i)<=1) continue;
        seen.add(q);
        const det=s.dx*q.dz-s.dz*q.dx;
        if(Math.abs(det)<.42) continue;
        const X=q.x-x,Z=q.z-z,t=(X*q.dz-Z*q.dx)/det,f=(X*s.dz-Z*s.dx)/det;
        const fits=(a,d,h)=>d>=(a.i===1?-h-.55:-.05)&&d<=a.l+(a.i===a.r.p.length-1?h+.55:.05);
        if(!fits(s,t,q.h)||!fits(q,f,s.h))continue;
        const n=node(x+s.dx*t,z+s.dz*t);
        attach(n,s,t);attach(n,q,f);
        for(const [seg,d,h] of [[s,t,q.h],[q,f,s.h]]) {
          if(d<h+1)seg.start=true;
          if(seg.l-d<h+1)seg.end=true;
        }
      }
      grid.get(k).push(s);
    }
  }
  for(const [s,t,x,z] of ends) {
    if(t?s.end:s.start)continue;
    const n=node(x,z);
    attach(n,s,t);
    // Seam with another ribbon, including collinear continuations.
    n.connected=(grid.get(key(bin(x),bin(z)))||[]).some(q=>{
      if(q.r===s.r)return false;
      const d=Math.min(q.l,Math.max(0,(x-q.x)*q.dx+(z-q.z)*q.dz));
      return len(x-q.x-q.dx*d,z-q.z-q.dz*d)<q.h+1;
    });
  }
  return nodes.filter(n=>n.arms.length).map(n=>{
    for(const a of n.arms){
      a.space=Infinity;
      for(let i=bin(n.x)-1;i<=bin(n.x)+1;i++)for(let j=bin(n.z)-1;j<=bin(n.z)+1;j++)
        for(const b of bins.get(key(i,j))||[]){
          const dx=b.x-n.x,dz=b.z-n.z,s=dx*a.dx+dz*a.dz;
          if(s>0 && Math.abs(dx*a.dz-dz*a.dx)<a.h*.75)a.space=Math.min(a.space,s*.5);
        }
    }
    n.arms.sort((a,b)=>a.angle-b.angle);
    n.w=Math.max(...n.arms.map(a=>a.h));
    return n;
  });
}

export const junctionMaterials={
  apron:['road',[3,1,8]], zebra:['road',[3,1,9]], yieldbar:['road',[3,1,10]],
  terminal:['road',[3,1,11]], keepClear:['road',[3,1,12]], guide:['plain',[.52,.50,.425]],
  gutter:['raw',[.115,.115,.109]], kerbTop:['stone',[.36,.345,.31]],
  warning:['plain',[.78,.43,.065]], iron:['plain',[.037,.042,.043]]
};

export function buildJunctions(roads,{flip,put,reserve,y,allowEnd=()=>true}) {
  const nodes=streetNetwork(roads), stats={crossings:0,bends:0,ends:0,corners:0};
  const P=([x,z],lift=0)=>[x,y(x,z)+lift,z];
  function quad(name,a,b,c,d,lift=0,uv) {
    flip(name,P(a,lift),P(b,lift),P(c,lift),P(d,lift),uv);
  }
  function stripe(a,b,w,name='guide') {
    const k=w*.5/(dist(a,b)||1),x=(b[1]-a[1])*k,z=(a[0]-b[0])*k;
    const at=(q,s)=>[q[0]+s*x,q[1]+s*z];
    quad(name,at(a,-1),at(a,1),at(b,1),at(b,-1),.016);
  }
  function apron(a,b,c) {
    if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))<.001)return;
    quad('apron',a,b,c,c);
  }
  function strip(a,start,end,type) {
    const h=a.h,p=(s,e)=>point(a,s,e*h),l=end-start;
    quad(type,p(start,-1),p(end,-1),p(end,1),p(start,1),.008,
      [[-h,h,0],[-h,h,l],[h,h,l],[h,h,0]]);
  }
  function edge(a,b,normalA,normalB) {
    const off=(p,n,d)=>[p[0]+d*n[0],p[1]+d*n[1]];
    const u=off(a,normalA,.26),v=off(b,normalB,.26);
    quad('gutter',off(a,normalA,-.25),off(b,normalB,-.25),b,a,.009);
    quad('kerbTop',a,b,v,u,.104);
    flip('streetcurb',P(a),P(b),P(b,.104),P(a,.104));
    flip('streetcurb',P(b),P(a),P(a,.104),P(b,.104));
  }
  for(const n of nodes) {
    const {x,z,w,arms}=n,center=[x,z],count=arms.length;
    if(count===1) {
      const a=arms[0];
      if(n.connected||a.run<6||!allowEnd(x,z,a))continue;
      stats.ends++;
      const back=[-a.dx,-a.dz],h=a.h;
      strip(a,0,Math.min(a.run*.8,5),'terminal');
      edge(point(a,.12,-h),point(a,.12,h),back,back);
      for(let k=-1;k<=1;k++) {
        const [px,pz]=point(a,.48,k*(h-.39)), base=y(px,pz);
        // Cylindrical end posts with inset reflective bands and shoes.
        for(const [bottom,height,width,col] of [[0,.13,.36,[.14,.14,.13]],[.13,.46,.19,[.038,.04,.041]],[.59,.14,.19,[.95,.58,.07]],[.73,.08,.20,[.055,.05,.042]]])
          put('cyl',px,base+bottom,pz,width,height,width,'plain',col,{seed:.51});
      }
      continue;
    }
    if(count===2 && arms[0].dx*arms[1].dx+arms[0].dz*arms[1].dz<-.985 && Math.abs(arms[0].h-arms[1].h)<.3)continue;
    if(arms.some(a=>Math.abs(y(...point(a,w))-y(x,z))>w*.16))continue;
    if(count===2)stats.bends++;else stats.crossings++;
    for(const a of arms)a.cut=w+.45;
    const corners=arms.map((a,i)=>{
      const b=arms[(i+1)%count],theta=(b.angle-a.angle+tau)%tau;
      if(theta<.74||theta>2.92)return null;
      const u=(b.h+a.h*Math.cos(theta))/Math.sin(theta),v=(a.h+b.h*Math.cos(theta))/Math.sin(theta);
      const r=Math.min(w>7?4.4:2.2,Math.min(a.h,b.h)*.82);
      if(Math.min(u,v)<-.4||Math.max(u,v)>w*2.2)return null;
      a.cut=Math.max(a.cut,u+r);b.cut=Math.max(b.cut,v+r);
      return {u,v,r};
    });
    for(const [i,a] of arms.entries()){
      const b=arms[(i+1)%count],corner=corners[i];
      const A=point(a,a.cut,a.h),B=point(b,b.cut,-b.h);
      apron(center,point(a,a.cut,-a.h),A);
      if(!corner) {
        const theta=(b.angle-a.angle+tau)%tau;
        if(theta>Math.PI+.18 && count===2){
          // Convex outside of an elbow. Sweep the outer edge between
          // tangent sections instead of chopping it with a diagonal.
          let prev=point(a,0,a.h);
          apron(center,A,prev);
          for(let j=1;j<=8;j++){
            const t=j/8, angle=a.angle+Math.PI/2+(theta-Math.PI)*t;
            const h=a.h+(b.h-a.h)*t;
            const next=[x+h*Math.cos(angle),z+h*Math.sin(angle)];
            apron(center,prev,next);
            const r=angle-(theta-Math.PI)/8;
            edge(prev,next,[Math.cos(r),Math.sin(r)],[Math.cos(angle),Math.sin(angle)]);
            prev=next;
          }
          apron(center,prev,B);
        }else apron(center,A,B);
      } else {
        const {u,v,r}=corner,C=point(a,u,a.h),U=point(a,u+r,a.h),V=point(b,v+r,-b.h);
        apron(center,A,U);apron(center,V,B);
        const normal=t=>mix([-a.dz,a.dx],[b.dz,-b.dx],t);
        const steps=w>7?6:3;
        for(let j=0;j<steps;j++) {
          const t=j/steps,k=(j+1)/steps,p=bez(U,C,V,t),q=bez(U,C,V,k);
          apron(center,p,q);
          reserve.add(P(C),P(p),P(q));
          edge(p,q,normal(t),normal(k));
        }
        stats.corners++;
      }
      if(count<3||a.h<2.45||a.space<a.cut+2.3)continue;
      if(a.h>=5 && a.run>a.cut+7){
        // Slotted storm inlet inset into the channel, clear of the zebra.
        const s=a.cut+5.9,o=a.h-.24;
        quad('iron',point(a,s,o-.17),point(a,s+.78,o-.17),point(a,s+.78,o+.17),point(a,s,o+.17),.012);
        for(let j=1;j<=5;j++)stripe(point(a,s+j*.13,o-.16),point(a,s+j*.13,o+.16),.048,'kerbTop');
      }
      const major=w>=7, through=a.h===w&&arms.some(b=>a.dx*b.dx+a.dz*b.dz<-.86&&b.h===w);
      if(through && arms.filter(b=>b.h>=w*.78).length===2)continue;
      const zebra=a.space>a.cut+5.5 && major && (a.h>=4||count>=4);
      strip(a,a.cut,a.cut+(zebra?5.4:2.25),zebra?'zebra':'yieldbar');
      if(zebra&&a.h>=6.8&&Math.min(a.run,a.space)>a.cut+12) {
        const lanes=Math.floor((a.h-1)/3.3);
        for(let j=0;j<lanes;j++) {
          const o=-1.95-j*3.3,s=a.cut+7;
          stripe(point(a,s+1,o),point(a,s+4.5,o),.19);
          const turn=j===0?-1:j===lanes-1?1:0;
          const side=arms.some(b=>(a.dx*b.dz-a.dz*b.dx)*turn>.55)?turn:0;
          const tip=point(a,s,o+side*.94);
          stripe(point(a,s+1.15,o),tip,.19);
          for(const e of [-1,1])stripe(tip,point(a,s+.87+side*e*.38,o+side*.36+e*.44),.19);
        }
      }
    }
    if(count===2) {
      const [a,b]=arms;
      const h=Math.min(a.h,b.h), lanes=h>7?[-.48,.48]:[0];
      for(const o of lanes) {
        const A=point(a,a.cut,o),B=point(b,b.cut,-o);
        for(let j=0;j<10;j++) if(h>7||j%3===0)stripe(bez(A,center,B,j/10),bez(A,center,B,(j+1)/10),.135);
      }
    } else if(w>=7) {
      const pair=arms.find(a=>a.h===w&&arms.some(b=>a.dx*b.dx+a.dz*b.dz<-.94&&b.h===w));
      if(count===4 && pair && arms.every(a=>a.h>=6 && (Math.abs(a.dx*pair.dx+a.dz*pair.dz)<.2||Math.abs(a.dx*pair.dx+a.dz*pair.dz)>.98))){
        const u=Math.min(...arms.map(a=>a.h))-.8;
        const c=(i,j)=>point(pair,u*i,u*j);
        quad('keepClear',c(-1,-1),c(1,-1),c(1,1),c(-1,1),.011,
          [[-u,u,-u],[u,u,-u],[u,u,u],[-u,u,u]]);
      }else if(pair)for(const o of [-3.6,3.6])for(let s=-w;s<w-1;s+=3)stripe(point(pair,s,o),point(pair,s+1.25,o),.145);
    }
  }
  return stats;
}
