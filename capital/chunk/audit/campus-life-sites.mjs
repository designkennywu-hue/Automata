// B12 City 8. All x,z coordinates are world metres. All heights are above
// the 10 m datum. These are convex masses for a private layout study only.
import assert from 'node:assert/strict';
import {quad} from './campus-west-blocks.mjs';
import {distance,area,intersect,segment,middle,rect,mix,sub,dot,edges} from './campus-west-mesh.mjs';

export function releaseMarket(state,block){
  // Keep the cabinets, studio, original two homes, and all other plots.
  // Open just the bases of the two diagonal halls, beneath the same floors.
  const cuts=block.buildings.slice(2,4);
  assert.deepEqual(cuts.map(q=>q.label),['Workshop','Parts']);
  const data=[],draws=[],dropped=[];
  for(const d of state.draws){
    const cut=cuts.find(q=>distance(middle(q.p),[d.x,d.z])<.001);
    if(cut){
      assert(Math.abs(d.y-10-cut.h/2)<1e-6&&state.volumes[d.mesh]);
      dropped.push({id:d.first,key:d.mesh,type:cut.label});delete state.volumes[d.mesh];continue;
    }
    draws.push({...d,first:data.length/12});data.push(...state.data.slice(d.first*12,d.first*12+12));
  }
  assert.equal(dropped.length,2);state.draws=draws;state.data=data;
  return dropped;
}

function kiln(solid,old,paths){
  // Octagonal brick flue. The firing chamber stands clear of the 4 m
  // through-cart passage and in front of the unaltered store.
  const x=-335.06;
  const put=(k,l,r,b,d,y,t,w)=>solid('36 '+k,rect(x+l,x+r,b,d),y,t,w);
  const chamfer=(k,w,b,d,c,y,t,col)=>{
    const u=x-w,v=x+w;
    solid('36 '+k,[[u+c,b],[v-c,b],[v,b+c],[v,d-c],[v-c,d],[u+c,d],[u,d-c],[u,b+c]],y,t,col);
  };
  put('chamber',-2.70,2.7,5999.53,6000.20,0,3.55,'wine');
  put('mouth',-1.48,1.48,6000.2,6000.55,0,2.28,'iron');
  put('fire bed',-1.28,1.28,6000.55,6001.39,0,.36,'red');
  put('hearth',-1.44,1.44,6000.55,6001.71,.36,.56,'ochre');
  for(const [l,r] of [[-2.70,-1.48],[1.48,2.70]])put('jamb',l,r,6000.2,6001.92,0,3.55,'red');
  put('springing',-1.48,1.48,6000.2,6001.92,2.28,3.55,'copper');
  put('brim',-2.83,2.83,5999.53,6001.99,3.55,3.94,'apricot');
  chamfer('shoulder',2.18,5999.57,6001.94,.55,3.94,4.80,'red');
  chamfer('throat',1.54,5999.62,6001.90,.56,4.8,5.82,'wine');
  chamfer('chimney',1.02,5999.74,6001.78,.60,5.82,13.46,'red');
  chamfer('collar',1.27,5999.59,6001.93,.74,13.46,14.14,'citrus');
  chamfer('crown',1,5999.76,6001.76,.59,14.14,15.09,'wine');
  paths.firing=[...old.kilnYard,[x,6002.92]];
}

function market(solid,old,paths,block){
  const route=segment(...old.market43.slice(0,2)),bays=[];
  for(const [side,{p,h,label}] of block.buildings.slice(2,4).entries()){
    // Local u runs back into each hall, v runs downstream along the lane.
    const face=side?[p[0],p[1],p[2],p[3]]:[p[1],p[0],p[3],p[2]];
    const inner=side?.58:.21,cut=side?3.70:4.20,t=side?'apricot':'jade';
    const put=(k,l,r,a,b,y,Y,col)=>solid('43 '+label+' '+k,quad(face,l,r,a,b),y,Y,col);
    const openings=side?[0,.38,.7,1]:[0,.255,.555,.805,1];
    put('stockroom',inner,1,0,1,0,cut,side?'brick':'teal');
    for(const [i,l] of openings.entries()){
      const r=openings[i+1];
      put('pier',0,inner,Math.max(0,l-.015),Math.min(1,l+.015),0,cut-.53,t);
      if(!r)continue;
      const clr=side?['red','copper','ochre'][i]:['jade','ochre','sage','red'][i],mid=(l+r)/2;
      const counter=side?.69*inner:.7*inner;
      put('counter',counter,inner,l+.024,r-.024,0,.84,side?'wine':'ink');
      put('worktop',counter-.012,inner,l+.018,r-.018,.84,1.03,'plaster');
      // The lower, projecting awnings fit into the 6 m setbacks and leave
      // the whole 4 m cart strip open. Each is keyed into both end piers.
      const reach=side?-.076:-.052;
      put('awning',reach,inner,l,r,cut-.53,cut,clr);
      const start=mix(face[0],face[3],mid),end=mix(start,mix(face[1],face[2],mid),counter*.48);
      const id='stall'+side+'_'+i;
      paths[id]=[route.at(route.along(start)),start,end];
      bays.push({id,frontage:distance(face[0],face[3])*(r-l-.03),depth:distance(start,end)/.48,under:cut-.53});
    }
    put('tie',-.025,1,0,1,cut,cut+.49,side?'citrus':'copper');
    put('upper',0,1,0,1,cut+.49,h,t);
  }
  return bays;
}

function radio(solid,old,paths){
  const put=(name,x,X,z,Z,y,h,col)=>solid('40 '+name,rect(x,X,z,Z),y,h,col);
  // The north gate frames the passage through to a real turn. Keep the
  // cross street entirely clear and repeat its rising baffles at the south.
  put('east return',-226.55,-224.91,5966.3,5972.82,0,5.18,'red');
  put('west front',-234.72,-233.47,5970.73,5972.82,0,5.18,'teal');
  put('west rear',-234.72,-233.47,5965.72,5967.02,0,5.18,'teal');
  put('north beam',-234.73,-224.67,5965.64,5973.69,5.18,6.44,'citrus');
  const baffles=(x,z,y,sym)=>{
    for(let i=0;i<4;i++){
      const X=x+i*2.44,Y=y+3.08+(sym?3-i:i)*1.53;
      put('acoustic fin',X,X+1.49,z,z+1.33,y,Y,i%2?'teal':'jade');
      put('lip',X-.22,X+1.71,z-.18,z+1.52,Y,Y+.54,'citrus');
    }
  };
  baffles(-234.59,5971.31,6.44,false);
  // The existing slabs leave just under two metres at the south end.
  // Keep their exact footprints. Carry an asymmetrical entrance canopy on
  // a folded west wall, with the soffit over the outer edge of the walk.
  put('west wall',-237.29,-231.21,6066.33,6067.01,0,5.32,'teal');
  put('blade',-231.21,-229.72,6066.01,6067.36,0,5.32,'red');
  put('east pier',-227.42,-225.64,6067.49,6067.73,0,5.32,'red');
  put('beam',-237.6,-227.82,6066.36,6069.28,5.32,6.21,'citrus');
  put('beam end',-227.82,-222.7,6067.63,6069.28,5.32,6.21,'citrus');
  baffles(-236.61,6067.66,6.21,true);
  const slit=[[-228.54,6071.15],[-228.54,6064.74],[-228.61,6059.18],[-229.47,6049.12],[-229.53,6028.25]];
  paths.radioEntry=[...slit,old.radio40[0],[-240,5963.42]];
  paths.radioTurn=[[-229.53,5986],old.radio40[0],[-240,5963.42],[-253.25,5963.44]];
}

function east(solid,plan,paths){
  const {f}=plan;
  const put=(k,a,b,l,r,y,h,t)=>solid('east '+k,f.box(f.d+a,f.d+b,l,r),y,h,t);
  const at=(s,v)=>f.at(f.d+s,v);
  // Split transfer forecourt. A single cart enters between loading tables,
  // facing the public counter on the other side of the crossing.
  put('dispatch',-38,-22,9.6,14,0,6.9,'jade');
  put('tall end',-28,-22,9.6,14,6.9,11.1,'ink');
  put('overhang',-28.4,-21.6,9.23,14.37,11.1,11.8,'citrus');
  for(const z of [-37.6,-30.6,-23.6])put('post',z,z+.8,4.24,5.04,0,4.64,'teal');
  put('cart shelter',-38.16,-21.94,3.55,9.6,4.64,5.38,'copper');
  for(const z of [-37.7,-27.91])put('loading table',z,z+5.4,8.16,9.6,0,.92,'apricot');
  put('store',-33,-20,-18,-10.4,0,8.45,'brick');
  put('storey',-32,-24,-17.41,-10.77,8.45,11.98,'apricot');
  put('storey shade',-32.3,-23.7,-17.88,-10.3,11.98,12.66,'wine');
  put('counter',-25.24,-20.54,-10.4,-8.33,0,.97,'copper');
  put('worktop',-25.31,-20.48,-10.4,-8.16,.97,1.12,'chalk');
  for(const z of [-32.45,-21.75])put('post',z,z+.7,-5.4,-4.7,0,4.19,'wine');
  put('kiosk roof',-33.45,-19.55,-10.4,-3.97,4.19,4.91,'ochre');
  paths.dispatch=[at(-37,1.7),at(-34,1.7),at(-34,6.48),at(-20.7,6.48),at(-16,1.7)];
  paths.transfer=[at(-29,-1.10),at(-29,-6.65),at(-22.08,-6.65),at(-19.13,-6.65),at(-16,-1.10)];
  paths.collect=[at(-30,6.48),at(-27.2,6.48),at(-27.2,-6.65),at(-23,-6.65)];
}
function west(solid){
  const put=(k,x,X,z,Z,y,h,t)=>solid('west '+k,rect(x,X,z,Z),y,h,t);
  put('west post',-739.74,-739.07,5980.64,5981.38,.17,5.08,'wine');
  put('east post',-732.85,-731.58,5980.96,5983.34,0,5.08,'red');
  put('shelter',-740.24,-731.11,5979.86,5984,5.08,5.84,'citrus');
  put('mast',-733.17,-731.51,5980.74,5983.59,5.84,10.01,'wine');
  put('beacon',-733.43,-731.25,5980.49,5983.84,10.01,13.55,'red');
  put('eaves',-733.64,-731.04,5980.28,5984.05,13.55,14.14,'sun');
}
export function sites(m,old,plan,marketBlock){
  const paths={},put=m.solid;
  kiln(put,old,paths);
  const bays=market(put,old,paths,marketBlock);
  radio(put,old,paths);east(put,plan,paths);west(put);
  return {bays,paths};
}

export const row=Array.from({length:10},(_,i)=>1688+i);
export function yard(m,atlas,leases,region,paths){
  const old=row.map(id=>atlas.plots[id]);
  assert(old.every(q=>edges(region).every(e=>dot(sub([q.x,q.z],e.a),e.in)>0)));
  assert(!leases.some(q=>row.includes(q.plot)));
  // Weavers' court. The short wings share a stepped west roof and the
  // long hall has three north-facing roof monitors. A blade across the
  // southeast corner marks the entrance on the collector side.
  const floor=[[-499.15,5967.32],[-454.46,5975.81],[-446.18,5998.34],[-502.55,5992.7]];
  const at=(u,v)=>mix(mix(floor[0],floor[1],u),mix(floor[3],floor[2],u),v);
  const put=(key,l,r,a,b,base,top,col)=>m.solid('18 '+key,quad(floor,l,r,a,b),base,top,col);
  const start=m.pieces.length;
  put('loft',0,.245,0,1,0,10.8,'copper');
  put('stair wing',.245,.408,.53,1,0,7.2,'plaster');
  put('stack',0,.245,0,.7,10.8,14.4,'plaster');
  put('stack',0,.245,0,.42,14.4,18,'red');
  put('looms',.37,1,0,.343,0,7.9,'jade');
  const shed=segment(floor[0],floor[1]),fall=p=>dot(sub(p,floor[0]),shed.v);
  for(let i=0;i<3;i++){
    const a=i*.343/3,b=a+.343/3;
    const catchment=quad(floor,.37,1,a,b),at= Math.min(...catchment.map(fall));
    m.solid('18 roof light',catchment,7.9,p=>8.55+.77*(fall(p)-at),i===2?'teal':'sage');
  }
  put('cutting room',.788,1,.343,1,0,10.8,'ink');
  put('corner',.805,.998,.388,.978,10.8,22.8,'copper');
  put('lantern',.829,.979,.5,.958,22.8,26.15,'ochre');
  put('dye house',.625,.788,.711,1,0,7.2,'apricot');
  put('table',.41,.553,.347,.385,0,.92,'ochre');
  put('bench',.695,.773,.46,.533,0,.58,'red');
  const south=at(.51,1),north=at(.304,0);
  paths.weavers=[[south[0],6000.58],south,at(.51,.465),at(.305,.459),north,[north[0],5966.83]];
  paths.looms=[[south[0],6000.58],south,at(.51,.651),at(.601,.61),at(.601,.424)];
  const pieces=m.pieces.slice(start),oldM3=old.reduce((n,q)=>n+area(q.poly)*q.height,0);
  const newM3Lower=pieces.reduce((n,q)=>n+area(q.p)*(q.low-q.y),0);
  assert(newM3Lower>=oldM3);
  for(const q of pieces){
    assert(Math.abs(area(intersect(q.p,region))-area(q.p))<.00001);
    for(const l of leases)assert(Math.abs(area(intersect(q.p,l.bay)))<1e-5,l.lease);
  }
  return {row,site:18,area:area(floor),floor,oldM3,newM3Lower,oldHeights:old.map(p=>p.height),tallest:Math.max(...pieces.map(q=>q.h))};
}
