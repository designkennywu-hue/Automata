// Street-sized groupings for the private Court Walk kit. A cluster is
// one rigid, noninteractive finish, never a collision or task object.
const swatches={
  leaf:[[.039,.119,.058],[.058,.187,.076],[.138,.315,.089],[.224,.407,.111]],
  clay:[[.412,.136,.052],[.109,.209,.181]],
  soil:[[.084,.047,.022]],
  paint:[[.026,.055,.062],[.615,.375,.142],[.108,.154,.15]],
  wood:[[.313,.153,.056]],
  sign:[[.97,.83,.586],[.644,.085,.038],[.024,.185,.159],[.033,.081,.218]],
  lit:[[1,.723,.324]],
  stone:[[.151,.181,.176],[.39,.359,.298],[.285,.155,.098]]
};
const gap=(a,b)=>a.reduce((d,x,i)=>d+(Math.sqrt(x)-Math.sqrt(b[i]))**2,0);
export function cluster(parts){
  const buckets=new Map();
  for(const p of parts){
    const palette=swatches[p.kind],id=palette.reduce((j,c,i)=>gap(p.color,c)<gap(p.color,palette[j])?i:j,0);
    const name='cwKit_'+p.kind+'_'+id;
    if(!buckets.has(name))buckets.set(name,{name,kind:p.kind,color:palette[id],parts:[]});
    buckets.get(name).parts.push(p);
  }
  return [...buckets.values()].map(({name,color,kind,parts})=>{
    // Centre the mesh in its own bounding box to keep vertex precision.
    // Compute bounds from geometry rather than mounting points.
    const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
    for(const p of parts){
      const offset=[p.u,p.y,p.v];
      for(const {P} of p.faces)for(const q of P)for(let j=0;j<3;j++){
        const x=q[j]+offset[j];
        lo[j]=Math.min(lo[j],x);hi[j]=Math.max(hi[j],x);
      }
    }
    const [u,y,v]=lo.map((x,j)=>(x+hi[j])*.5);
    const faces=[];
    for(const p of parts){
      const dx=p.u-u,dy=p.y-y,dz=p.v-v;
      for(const {P,N} of p.faces)faces.push({P:P.map(q=>[q[0]+dx,q[1]+dy,q[2]+dz]),N});
    }
    return {name,kind,color,u,y,v,faces};
  });
}
