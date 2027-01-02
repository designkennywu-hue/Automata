// Continue side streets out to a parallel collector. Select shared borders
// only after routing the original arterials, preserving the downtown plan.
export function growCity({V,E,C,at,used,key,gates,cx,cz}){
  const rim=[...E.values()].filter(e=>e.cells.length===1);
  const outer=new Map();
  function extend(i,side){
    if(outer.has(i))return outer.get(i);
    const v=V[i], j=V.length;
    V.push({x:v.x+side*172,z:v.z});
    used.push(j);at.push([]);outer.set(i,j);
    return j;
  }
  for(const side of [-1,1]){
    const edges=rim.filter(e=>side*(V[e.b].z-V[e.a].z)>.92*e.l && e.l>=125)
      .sort((a,b)=>V[a.a].z-V[b.a].z);
    for(const {a,b} of edges.slice(0,side<0?3:2)){
      const ids=[b,a,extend(a,side),extend(b,side)], index=C.length;
      C.push(ids);
      ids.forEach((u,k)=>{
        const v=ids[(k+1)%4], id=key(u,v);
        if(!E.has(id)){
          const l=Math.hypot(V[u].x-V[v].x,V[u].z-V[v].z);
          const e={a:u,b:v,l,kind:'lane',cells:[]};
          E.set(id,e); at[u].push(e);at[v].push(e);
        }
        E.get(id).cells.push(index);
      });
    }
  }
  // Extend both ends in two tiers. Solve the depth from the existing area
  // and the available frontage, preserving every original junction.
  const area=ids=>ids.reduce((s,i,k)=>{
    const a=V[i],b=V[ids[(k+1)%ids.length]];
    return s+(a.x*b.z-a.z*b.x)/2;
  },0);
  const target=C.reduce((s,c)=>s+area(c),0);
  const ends=rim.filter(e=>Math.abs(V[e.a].x-V[e.b].x)>.94*e.l && e.l>160);
  const vectors=new Map();
  for(const {a,b} of ends){
    const side=Math.sign(V[a].x-V[b].x);
    for(const i of [a,b]){
      const road=at[i].find(e=>e.kind==='main');
      let drift=0;
      if(road && gates.includes(i)){
        const v=V[i], w=V[road.a===i?road.b:road.a],r=Math.hypot(v.x-cx,v.z-cz);
        const dx=(v.x-w.x)/road.l+(v.x-cx)/r,dz=(v.z-w.z)/road.l+(v.z-cz)/r;
        if(side*dz>Math.abs(dx)*.85) drift=dx/Math.abs(dz);
      }
      vectors.set(i,{side,drift});
    }
  }
  // Limit changes in width between neighbouring blocks.
  for(const {a,b} of ends){
    const A=vectors.get(a),B=vectors.get(b);
    if((B.drift-A.drift)*A.side>0.23){
      if(gates.includes(a))B.drift=A.drift+A.side*.19;
      else A.drift=B.drift-B.side*.19;
    }
  }
  const rows=new Map();
  for(const [i,{side,drift}] of vectors){
    const ids=[i];
    for(let n=1;n<=2;n++){
      ids.push(V.length);used.push(V.length);at.push([]);V.push({});
    }
    rows.set(i,ids);
  }
  const quads=[];
  for(const {a,b} of ends)for(let k=0;k<2;k++){
    const A=rows.get(a),B=rows.get(b);
    quads.push([B[k],A[k],A[k+1],B[k+1]]);
  }
  function position(depth){
    for(const [i,ids] of rows){
      const {side,drift}=vectors.get(i);
      for(let j=1;j<=2;j++){
        const d=depth*(j===1?.53:1);
        Object.assign(V[ids[j]],{x:V[i].x+d*drift,z:V[i].z+d*side});
      }
    }
  }
  let lo=0,hi=1100;
  for(let i=0;i<30;i++){
    const d=(lo+hi)/2;position(d);
    if(quads.reduce((s,c)=>s+area(c),0)<target)lo=d;else hi=d;
  }
  // Mark the expansion boundary for area and connectivity checks.
  for(const ids of quads){
    const index=C.push(ids)-1;
    ids.forEach((a,k)=>{
      const b=ids[(k+1)%4], id=key(a,b);
      if(!E.has(id)){
        const l=Math.hypot(V[a].x-V[b].x,V[a].z-V[b].z);
        const gate=gates.find(i=>rows.get(i)?.includes(a)&&rows.get(i).includes(b));
        const e={a,b,l,kind:gate===undefined?'lane':'main',cells:[],gate,expansion:true};
        E.set(id,e);at[a].push(e);at[b].push(e);
      }
      E.get(id).cells.push(index);
    });
  }
}
