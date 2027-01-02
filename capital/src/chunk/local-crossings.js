import {holds} from '../fabric.js';

// Project buildable frontages onto the through street. Gaps are lane mouths,
// including the short back lanes that do not appear in the arterial graph.
export function localCrossings(c,plots,trees,flip,y,free){
  const {x,z,nx,nz,width}=c.collector;
  const along=([u,v])=>(v-z)*nx-(u-x)*nz;
  const across=([u,v])=>(u-x)*nx+(v-z)*nz;
  const at=(t,r)=>[x-nz*t+nx*r,z+nx*t+nz*r];
  const half=width/2-1.7;
  const openings=[], crossings=c.collector.crossings=[];
  for(const sign of [-1,1]){
    const spans=[];
    for(const p of plots){
      const face=p.filter(q=>Math.abs(sign*across(q)-width/2)<.04).map(along);
      if(face.length>=2)spans.push([Math.min(...face),Math.max(...face)]);
    }
    spans.sort((a,b)=>a[0]-b[0]);
    for(let i=1;i<spans.length;i++){
      const a=spans[i-1][1],b=spans[i][0];
      if(b-a>=3.8&&b-a<13)openings.push({a,b,t:(a+b)/2,sign});
    }
  }
  for(const q of openings){
    q.paired=openings.some(o=>o.sign!==q.sign&&Math.abs(o.t-q.t)<2);
  }
  const point=(t,r)=>{const [u,v]=at(t,r);return [u,y+.173,v]};
  const stripe=(a,b,l,r)=>flip('chalk',point(a,l),point(b,l),point(b,r),point(a,r));
  for(const {t,a,b} of openings.sort((p,q)=>Number(q.paired)-Number(p.paired))){
    for(const delta of [0,-.6,.6,-1.2,1.2]){
      const m=t+delta;
      if(m<a+1.6||m>b-1.6||trees.some(v=>Math.abs(v-m)<2.1)||
        crossings.some(v=>Math.abs(v-m)<54))continue;
      if(![-1,1].every(s=>[-2,2].every(d=>holds(c.lot,...at(m+d,s*width/2))&&free(...at(m+d,s*half),2))))continue;
      crossings.push(m);
      const n=Math.round(half*2/.84),pitch=(half*2-.32)/n;
      for(let i=0;i<n;i++){
        const r=-half+.16+pitch*(i+.5);
        stripe(m-1.5,m+1.5,r-.21,r+.21);
      }
      break;
    }
  }
  // Narrow residential streets have no centreline.
  if(width<11)return;
  const range=c.lot.map(along);
  for(let t=Math.min(...range)+4;t<Math.max(...range)-4;t+=6){
    if(crossings.some(v=>Math.abs(v-t)<4)||openings.some(o=>t>o.a-2&&t<o.b+2))continue;
    if([-1.5,1.5].every(d=>holds(c.lot,...at(t+d,0))))stripe(t-1.5,t+1.5,-.06,.06);
  }
}
