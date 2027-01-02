// T-054, Wall private experiment. The CPU spawn matrix is a one-time
// sentinel. Later GPU-only uploads are tracked separately even when off.
export function parkedFleet(world,draws,parts,meshes,kinds) {
  const parked=new Float32Array([0,-900,0,0,.01,.01,.01,16,0,0,0,1]);
  const data=world.data,groups=[],byDraw=new Map(),byName=new Map(),byKind=new Map();
  let lo=Infinity,hi=0;
  const test=(ok,reason)=>{if(!ok)throw Error('Unrecognised fleet: '+reason)};
  const fresh=i=>{
    for(let k=0;k<12;k++)if(data[i*12+k]!==parked[k])return false;
    return true;
  };
  const drawMap=new Map(),worldRows=new Set(world.draws);
  for(const d of draws)if(d.mesh?.startsWith('drone-'))drawMap.set(d.mesh,drawMap.has(d.mesh)?null:d);
  test(kinds.length===12&&new Set(kinds).size===12,'incomplete owner list');
  for(const kind of kinds){
    const models=parts.filter(p=>p.kind===kind),rows=[];
    test(models.length,kind);
    const g={kind,rows,reason:null,writes:0};
    for(const [index,p] of models.entries()){
      const name='drone-'+kind+'-'+index,d=drawMap.get(name),mesh=meshes[name];
      test(p.name===name&&worldRows.has(d)&&d.count===1&&!d.r&&!d.mover&&!d.room,name);
      const i=d.first;
      if(!index)g.head=i;
      test(Number.isSafeInteger(i)&&i>=0&&i===g.head+index&&mesh?.count>0&&mesh.first>=0,name+' span');
      test(d.live===undefined&&d.back===undefined&&fresh(i),name+' moved');
      rows.push({d,name,i,part:p.part,mesh,count:mesh.count,start:mesh.first});
      byDraw.set(d,g);byName.set(name,g);
    }
    g.end=g.head+rows.length;
    groups.push(g);byKind.set(kind,g);
    lo=Math.min(lo,g.head);hi=Math.max(hi,g.end);
  }
  groups.sort((a,b)=>a.head-b.head);
  for(let i=1;i<groups.length;i++)test(groups[i].head>=groups[i-1].end,'shared ranges');
  for(const d of draws)if(!byDraw.has(d)&&d.first<hi&&d.first+d.count>lo)
    test(!groups.some(g=>d.first<g.end&&d.first+d.count>g.head),'alias '+d.mesh);

  const retire=(g,r)=>{g.reason??=r};
  return {
    lo,hi,enabled:true,invalid:null,
    write(i,n){
      if(!Number.isSafeInteger(i)||i<0||!Number.isSafeInteger(n)||n<0){this.invalid='instance write';return}
      if(i>=hi||i*12+n<=lo*12||!n)return;
      for(const g of groups)if(i<g.end&&i*12+n>g.head*12){g.writes++;retire(g,'upload')}
    },
    skin(names){
      if(!Array.isArray(names)){this.invalid='skin write';return}
      for(const name of names){const g=byName.get(name);if(g)retire(g,'skin')}
    },
    begin(active){
      if(world.data!==data)this.invalid='data replaced';
      if(active!=null){
        const g=byKind.get(active);
        if(!g){this.invalid='unknown pilot';return}
        retire(g,'selected');
      }
      for(const g of groups)if(!g.reason)for(const {d,i,name,mesh,count,start} of g.rows){
        if(d.live!==undefined||d.back!==undefined){retire(g,'live/back');break}
        if(d.first!==i||d.count!==1||d.mesh!==name||d.r||d.mover||d.room||meshes[name]!==mesh||
           mesh.count!==count||mesh.first!==start||!fresh(i)){retire(g,'range changed');break}
      }
    },
    skip(d){
      return this.enabled&&!this.invalid&&d.live===undefined&&d.back===undefined&&byDraw.get(d)?.reason===null;
    },
    inspect(){
      return {enabled:this.enabled,invalid:this.invalid,groups:groups.map(g=>({
        kind:g.kind,head:g.head,end:g.end,parts:g.rows.map(r=>r.part),
        reason:g.reason,writes:g.writes,eligible:this.skip(g.rows[0].d)
      }))};
    }
  };
}
