// T-092 · one section at Paper and Ink only. Do not rebuild by mesh type.
// The live vehicle layer may append extra rows after this installer runs.
export function paperStreet(w,trial){
 const {rows,launch}=trial,D=w.data;
 const lights=[],source=w.lights.length/12;
 const check=(ok,what)=>{if(!ok)throw Error('Paper and Ink '+what)};
 check(w.listen&&!w.paperStreet&&rows.length===12,'needs the frozen arcade');
 const trees=rows.filter(q=>q.mesh!=='box');
 for(const q of rows){
  const off=q.i*12;
  check(q.row.every((x,j)=>x===D[off+j]),'stale record '+q.i);
  if(q.mesh==='box'){
   // The existing steel arm extends 2.30 m out over the kerb. Aim the
   // beam back over the path. Adjacent lamps are 34 m apart.
   const c=Math.cos(q.g),s=Math.sin(q.g),x=q.x-2.30*s,z=q.z-2.30*c;
   const head=q.head.row;
   check(head.every((x,j)=>D[12*q.head.id+j]===x),'stale lamp head '+q.i);
   check(Math.hypot(head[0]-x,head[1]-18.33,head[2]-z)<.002,'fixture '+q.i);
   const length=Math.hypot(6.4,8.1);
   lights.push(x,18.27,z,16.8,295,227,144,9,6.4*s/length,-8.1/length,6.4*c/length,.04);
   continue;
  }
  const k=.89+.18*q.row[11];
  D.set([.122*k,.264*k,.078*k],off+8);
  if(q.mesh!=='pine')continue;
  const idx=w.draws.findIndex(d=>d.first<=q.i&&q.i<d.first+d.count&&d.mesh==='pine');
  check(idx>=0,'pine group');
  const old=w.draws[idx];
  check(!old.mover&&old.live===undefined&&!old.room,'static street planting');
  const solid=w.solids.find(b=>b[0]==='pine'&&Math.abs(b[1]-q.x)<.001&&Math.abs(b[3]-q.z)<.001);
  check(solid,'pine collision');
  // The new trunk and crown share one ID and the standard close, middle
  // and distant broadleaf models. Root, yaw and phase stay fixed.
  D.set([4.76,8.82,4.76],off+4);
  solid[0]='leaf';solid.splice(5,3,...D.subarray(off+4,off+7));
  const before=q.i-old.first,after=old.count-before-1;
  const replacement={mesh:'leaf',first:q.i,count:1,x:q.x,y:q.row[1]+4.41,z:q.z,r:6.25,near:old.near};
  const parts=[];
  if(before)parts.push({...old,count:before});
  parts.push(replacement);
  if(after)parts.push({...old,first:q.i+1,count:after});
  w.draws.splice(idx,1,...parts);
 }
 check(lights.length===36&&trees.length===9,'unexpected street inventory');
 const bank=new Float32Array(w.lights.length+lights.length);
 bank.set(w.lights);bank.set(lights,w.lights.length);w.lights=bank;
 check(!w.shotsExtra.paperStart,'duplicate launch');
 w.shotsExtra.paperStart=launch;
 w.paperStreet={source,lamps:lights.length/12,trees:trees.map(t=>t.i)};
}
