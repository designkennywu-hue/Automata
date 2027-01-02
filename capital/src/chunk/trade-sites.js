// Place larger commercial buildings on the city's old parking and works lots.
// All dimensions follow the plot, in metres. The wider, more public edge gets
// the entrance. Keep a forecourt inside the lot and the entire lane outside.
import {frame} from './room-sites.js';
import {edges} from '../fabric.js';
const {min,abs,sin,cos,PI}=Math;
export function reserveTrade(lots,kind,p,r,y,cell,inside,open,clash) {
  if(!cell || lots.length>=6)return;
  const {x,z,a,L,W}=r;
  const k=[.94,.87,.78].find(k=>inside(p,x,z,a,L*k,W*k,.34)&&open(x,z,a,L*k+1,W*k+1,2)&&!clash(x,z,a,L*k,W*k));
  if(!k||L*k<29||W*k<18.5)return;
  const first=kind==='parking'&&!lots.some(t=>t.format==='warehouse');
  const span=min(59,L*k-.8), depth=min(36,W*k-.8);
  const used=t=>lots.filter(q=>q.format===t).length;
  const format=first&&span>=40&&depth>=27?'warehouse':
    span>38&&depth<24&&used('depot')<2?'depot':used('market')<=used('bakery')?'market':'bakery';
  // Vary the front width and rear setback, keeping loading doors off corners.
  const w=min(span,{warehouse:59,market:38,depot:48,bakery:27}[format]);
  const d=min(depth-5.3,{warehouse:31,market:21,depot:17,bakery:15}[format]);
  const score=sign=>min(...edges(cell.lot).map(e=>{
    const t=sign*depth/2;
    return (x+sin(a)*t-e.a[0])*e.in[0]+(z+cos(a)*t-e.a[1])*e.in[1];
  }));
  const g=score(1)<=score(-1)?a:a+PI;
  const setback=depth*.5-5.08;
  const site=frame(x+sin(g)*(setback-3.6),y+.092,z+cos(g)*(setback-3.6),g);
  const n=used(format)+1;
  const title={warehouse:'Freshway Wholesale',market:'Freshway Market',bakery:'Willow Bakehouse',depot:'Dispatch Freight'}[format];
  const key={warehouse:'wholesale',market:'freshway',bakery:'bakehouse',depot:'freight'}[format]+(n===1?'':n);
  const f={...site,w,d,format,key,title:title+(n===1?'':' '+n),type:{warehouse:'grocery',market:'grocery',depot:'parcel',bakery:'bakery'}[format]};
  lots.push(f);
  return f;
}

// Parked vehicles and trees get their normal random draws even when a
// retail footprint supersedes the parking. Later parcels stay reproducible.
export function clearTradeLand(lots,x,z) {
  return lots.some(f=>{
    if(abs(f.x-x)>45||abs(f.z-z)>45)return false;
    const [u,v]=f.local(x,z);
    // Extend the clear pedestrian approach to the kerb in front of the doors.
    return abs(u)<f.w/2+1.1&&v>2.4-f.d&&v<(abs(u)<5.5?9.85:8.5);
  });
}

const shops={freshway:'Freshway Local',cornerProduce:'Corner produce',dispatch:'Dispatch counter',willow:'Willow bread shop'};
export function shopViews(tenants,places,views) {
  for(const [key,title] of Object.entries(shops)){
    const choices=tenants.filter(t=>t.merchant===key).sort((a,b)=>b.width-a.width);
    for(const [i,t] of choices.entries()){
      const id='shop-'+key+(i?i+1:'');
      const [x,z]=t.entrance;
      places.push([title+(i?' '+(i+1):''),x,z,id]);
      views[id]={...(t.streetShot||t.shot),indoor:true};
      views[id+'-in']={...t.shot,indoor:true};
    }
  }
}
