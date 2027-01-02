// The B10 review requested three spatial revisions. Preserve the measured
// paths, untouched building data, trade anchors, cameras and street grade.
import assert from 'node:assert/strict';
import {quad} from './campus-west-blocks.mjs';
import {area,add,sub,mul,mix,segment,middle,rect,distance,half,edges,dot} from './campus-west-mesh.mjs';
export function removeWestFixtures(state,ten,west){
  const canopies=west.road.trees.slice(0,2),houses=ten.buildings.map(q=>middle(q.p));
  const data=[],draws=[],dropped=[];
  for(const d of state.draws){
    const pt=[d.x,d.z],tree=canopies.some(q=>distance(q,pt)<.001),i=houses.findIndex(q=>distance(q,pt)<.001);
    if(i>=0||tree){
      if(i>=0){
        assert(Math.abs(d.y-10-ten.buildings[i].h/2)<1e-6);
        delete state.volumes[d.mesh];
      }
      dropped.push({id:d.first,type:tree?'pit, stem or canopy':ten.buildings[i].label});continue;
    }
    draws.push({...d,first:data.length/12});data.push(...state.data.slice(d.first*12,d.first*12+12));
  }
  assert.equal(dropped.length,11);state.draws=draws;state.data=data;
  return {dropped,canopies};
}
export function reviseWest(model,atlas,ten,paths,views){
  const solid=model.solid,plan=atlas.plots[1974],p=plan.poly;
  // Open the southwest corner of the nearest right-hand wall. Keep the
  // upper floor on the two back walls and an offset corner column.
  const corner=(part,l,r,a,b,y,h,col)=>solid('1974 '+part,quad(p,l,r,a,b),y,h,col);
  corner('side',.57,1,0,1,0,3.8,'clay');
  corner('rear',0,.57,0,.25,0,3.8,'jade');
  corner('pier',.042,.102,.808,.919,0,3.8,'brick');
  corner('bench',.134,.542,.27,.39,0,.46,'copper');
  corner('beam',0,1,0,1,3.8,4.35,'ochre');
  corner('upper',.09,1,0,.93,4.35,plan.height,'plaster');
  paths.corner1974=[[-728.98,5996.1],[-724.58,5992.68],[-719.3,5992.62],[-719.5,5997.72]];
  // The exposed row ends lead into the central aisle. Three paired
  // seating banks step towards the stage without blocking the cross route.
  const seat=(part,x,X,z,Z,y,h,t)=>solid('07 '+part,rect(x,X,z,Z),y,h,t);
  const banks=[];
  for(const [i,[x,X,z,l,r]] of [[-695.52,-690.67,5911.10,-686.46,-682.02],
      [-694.42,-690.37,5915.17,-686.23,-682.05],[-693.64,-689.93,5919.20,-686.05,-681.94]].entries()){
    for(const [a,b] of [[x,X],[l,r]]){
      const rise=(3-i)*.15;
      seat('plinth',a,b,z,z+1.63,0,rise,'clay');
      seat('bank',a,b,z,z+.66,rise,rise+.34,'wine');
      seat('seat',a,b,z,z+.72,rise+.34,rise+.44,'ochre');
      for(let k=0;k<2-i;k++)seat('step',a,b,z+1.63+k*.39,z+2.02+k*.39,0,rise-(k+1)*.15,'step');
      banks.push({a,b,z,rise});
    }
  }
  paths.stageAisle=[[-689,5904.15],[-688.58,5911],[-687.95,5922],...paths.stage07.slice(-2)];
  paths.seatCrossing=[[-698.15,5914.15],[-685.5,5914.16],[-683.2,5914.21]];
  // A pair of support fins frames each opening. A deep bay, a low listening
  // bench and the wall behind are real solids with an unobstructed return.
  const bays=[];
  for(const [i,m] of ten.buildings.entries()){
    const front=i<3,at=(u,v)=>mix(mix(m.p[0],m.p[1],front?1-u:u),mix(m.p[3],m.p[2],front?1-u:u),v);
    const bay=(part,x,X,z,Z,y,h,t)=>solid('10 '+m.label+' '+part,[at(x,z),at(X,z),at(X,Z),at(x,Z)],y,h,t);
    const shell=['sage','jade','teal','plaster','ink'][i],colour=['copper','plaster','apricot','teal','ochre'][i];
    const n=[3,2,2,3,3][i],w=[.49,.46,.51,.49,.46][i],h=[3.85,3.50,3.18,4.08,3.75][i];
    bay('rear wall',w,1,0,1,0,h,shell);
    let last=0;
    for(let k=0;k<n;k++){
      const a=(k+.11)/n,b=(k+.90)/n,span=b-a;
      bay('pier',0,w,last,a,0,h-.36,colour);
      const deep=k%2===0;
      const lo=deep?a+.09*span:b-.34*span,hi=lo+.22*span;
      bay('listening seat',.134,w,lo,hi,0,.54,'wine');
      bay('music stand',w-.057,w,lo,hi,.54,1.69,'ochre');
      const z=(a+b)/2,door=at(0,z),inside=at(w*.66,z);
      const onPath=segment(...paths.pass10),approach=onPath.at(onPath.along(door));
      const name='listen'+i+'_'+k;
      paths[name]=[approach,door,inside];bays.push({name,door,inside,h:h-.36});
      last=b;
    }
    bay('end pier',0,w,last,1,0,h-.36,colour);
    bay('lintel',0,w,0,1,h-.36,h,i%2?'copper':'citrus');
    bay('upper',0,1,0,1,h,m.h,shell);
  }
  // Open end pavilion. The paired slotted towers hold a stepped lintel
  // clear of the full six-metre route under the last listening bays.
  const f=segment(...paths.pass10),gate=(part,a,b,x,X,y,h,t)=>solid('10 music '+part,f.box(a,b,x,X),y,h,t);
  const g=f.d-5.78;
  for(let i=0;i<3;i++){
    const a=g+i*.99,b=a+.78,z=3.21+i*.21,h=4.1+i*1.74;
    for(const side of [-1,1]){
      const [l,r]=[z*side,(z+.53)*side].sort((u,v)=>u-v);
      gate('fin',a,b,l,r,0,h,i===1?'citrus':'brick');
    }
    gate('canopy',a,b,-z-.53,z+.53,h,h+.5,i===2?'red':'copper');
  }
  // The listening shell ends the sightline across the side lane. Its
  // three nested frames sit inside one another, stepping 0.40 m towards
  // the audience. The low wings double as seating.
  const end=f.d+5.56;
  gate('soundboard',end-.28,end,-4.92,4.92,0,5.02,'red');
  for(const [i,t] of ['wine','ochre','red'].entries()){
    const a=end-.68-i*.4,b=a+.4,w=2.22+1.32*i,h=2.37+.84*i;
    for(const s of [-1,1]){
      const [l,r]=[s*(w-1.16),s*w].sort((a,b)=>a-b);
      gate('shell',a,b,l,r,0,h,t);
    }
    gate('crown',a,b,-w,w,h,h+.78,t);
  }
  gate('rostrum',end-1.84,end-.28,-1.05,1.05,0,.15,'ochre');
  for(const s of [-1,1]){
    const [l,r]=[s*1.27,s*3.48].sort((a,b)=>a-b);
    gate('gallery',end-2.41,end-1.51,l,r,0,.45,'ochre');
  }
  paths.listeningShell=[paths.pass10[1],f.at(end-1.1)];
  return {banks,bays,corner:{id:1974,part:'open ground storey',clear:3.8},musicGate:3.21};
}
