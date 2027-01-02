import {SIGNS} from './room-signs.js';
import {fascia} from './mall-tenants.js';
import {wood,plaster,brass as alloy} from './room-kit.js';
// Bay numbers run from the public entrance to the service court. Each pair
// is west, east. Neighbouring programme types are selected together, with
// small concessions in the shallow podiums. 0 books, 1 coffee, 2 bakery,
// 3 ceramics, 4 flowers and 5 noodles. Slots are fictional design choices.
const floors={
  city:[['03415','41203'],['40231','15342'],['31502','03415']],
  suburb:[['4103245','1425043'],['0241530','3402314']],
  towers:[['013','425'],['341','503']]
};
const uses=['books','coffee','bakery','ceramics','planter','noodle counter'];
export function tenancy(f,S,level,side,index,face,z,width,depth){
  const slots=floors[S.biome][level][side>0?1:0];
  // Extended parcels keep the leases at the street end stable.
  const design=index<slots.length?+slots[index]:(+slots.at(-1)+1+(index-slots.length)*5)%6;
  const role=uses[design],x=side*face;
  const sign=fascia(design,level,side,index),name=sign===16?'文集書房':SIGNS[sign];
  const entry={level,side,index,design,role,x,z,width,depth,sign,name,
    plan:depth>3.15?'shop':'counter',id:(level+1)+(side<0?'W':'E')+(index+1)};
  if(S.biome==='city'&&!level&&side<0&&index<2&&depth>=6.1){
    entry.anchor='West design gallery';
    entry.connectedTo=index?'1W1':'1W2';
  }
  (f.tenants??=[]).push(entry);
  return entry;
}

// Retain the party pier at the shop front. The wide opening behind it
// lets the bookseller share a small exhibition with the ceramicist.
export function sharedGallery(K,face,z,depth,pitch,finish){
  const {b,lit}=K;
  const a=face+1.25,c=face+3.27,h=2.65;
  const wall=(u,v,y,t)=>b(-(u+v)*.5,y,z,v-u,t,.146,finish,plaster);
  wall(face,a,0,pitch);
  wall(c,face+depth,0,pitch);
  wall(a,c,h,pitch-h);
  const walnut=[.178,.075,.029],brass=[.48,.28,.11];
  for(const side of [-1,1]){
    const x=side===-1?-c:-a;
    b(x,0,z,.099,h,.274,walnut,wood);
    b(x-side*.051,.078,z,.014,2.519,.229,brass,alloy);
    for(const q of [-1,1]){
      b(x,.016,z+q*.134,.154,.198,.067,brass,alloy);
      b(x,.215,z+q*.145,.081,2.365,.042,walnut,wood);
    }
  }
  const door=-(a+c)*.5;
  b(door,h-.092,z,c-a+.121,.143,.327,walnut,wood);
  lit(door,h-.114,z,c-a-.247,.023,.063,[1,.724,.492],2.146);
}

// Match the existing street posts. Choose the longest consecutive run
// clear of neighbouring volumes, keeping a pier for the return sign.
export function streetGrid(w){
  const n=Math.ceil((w*.5-1.95)/1.535);
  return Array.from({length:n+1},(_,j)=>1.95+(w*.5-2.035)*j/n);
}
export function readingWindow(w,face,blocked){
  const posts=streetGrid(w).filter(x=>x>face+.787&&x<w/2-2.576);
  let best=null,start=posts[0];
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],b=posts[i];
    if(blocked.some(([left,right])=>left<b&&right>a)){start=b;continue;}
    if(!best||b-start>best.width)best={start,end:b,width:b-start};
  }
  return best;
}

// The recessed seat faces the books. Carry the opening through the
// wall, leaving the existing street mullions, spandrel and base intact.
export function windowReveal(K,face,w,pitch,opening){
  const {start,end,width}=opening,mid=-(start+end)/2;
  const sill=.899,head=2.917,cream=[.711,.666,.583],oak=[.731,.534,.301];
  const wall=(a,b,y,h,seed)=>K.b(-(a+b)/2,y,3.197,b-a,h,.176,cream,plaster,0,seed);
  // Exactly one roll, as for the uninterrupted wall.
  wall(face,start,0,pitch,K.roll());
  wall(end,w/2,0,pitch,.691);
  wall(start,end,0,sill,.276);
  wall(start,end,head,pitch-head,.393);
  for(const x of [start,end])K.b(-x,sill,3.216,.083,head-sill,.284,oak,wood,0,.417);
  K.b(mid,sill,3.238,width-.077,.056,.376,oak,wood,0,.323);
  K.b(mid,head-.079,3.241,width-.078,.079,.316,cream,plaster,0,.691);
}
