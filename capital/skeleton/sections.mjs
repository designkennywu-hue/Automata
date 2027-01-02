// Boundary stations are computed on the original XYZ chords before either owner resamples.
export function compileRoutes(city,plans) {
  const seams=[], slips=[], links=[];
  for(const [kind,width,p] of city.decks){
    if(kind!==0)continue;
    for(let i=0;i+5<p.length;i+=3)for(const z of [2880,5740]){
      const [x0,y0,z0,x1,y1,z1]=p.slice(i,i+6);
      if(!(z0<=z&&z1>z||z0>z&&z1<=z)||Math.abs(x0)>=7600)continue;
      const t=(z-z0)/(z1-z0),x=x0+t*(x1-x0),y=y0+t*(y1-y0);
      const region=x>0?'east':'west',edge=z===2880?'north':'south',route='rim.'+region;
      const id=route+'.'+edge;
      if(width<=12){
        const fromWorld=(z1>z0)===(edge==='north');
        slips.push({id:id+(fromWorld?'.entry':'.exit'),seam:id,fromWorld,p});
        continue;
      }
      const d=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/d,tz=(z1-z0)/d;
      const grade=Math.max(-.06,Math.min(.06,(y1-y0)/d)),g=Math.hypot(grade,1);
      seams.push({id,route,edge,deck:route,owner:['world.'+edge,'canal'],direction:'both',
        modes:['rover','dash','traffic'],source:[i/3,i/3+1,t],xyz:[x,y,z],tangent:[tx,tz],
        grade,normal:[-tx*grade/g,1/g,-tz*grade/g],crossfall:0,width:25.2,
        lanes:[3.4,7,10.6],kerb:.36});
    }
  }
  if(seams.length!==4||new Set(seams.map(s=>s.id)).size!==4)throw Error('Ambiguous boundary crossings');
  for(const [district,plan] of Object.entries(plans)){
    const add=(p,w,i,mouth=false)=>{
      const owner=mouth?'mouth':district, surface=w>=7?'service':w>=5?'shared':'walk';
      links.push({id:owner+'.link.'+i,owner,deck:district==='under'?'cave':'terrain',direction:'both',
        outcome:surface,modes:surface==='walk'?['walk','crawl','prowl']:['walk','crawl','prowl','rover'],
        elevation:district==='under'?(mouth?'mouth-profile':-316):'terrain',width:w,p});
    };
    plan.st.forEach((s,i)=>{if(s.k==='link')add(s.p,s.w,i)});
    if(district==='under')plan.links.forEach((p,i)=>add(p,4,i,true));
  }
  const mains=plans.under.roads.map(({n,p})=>{
    const walk=/Stairs|Steps/.test(n);
    return {id:'cave.'+n.toLowerCase().replaceAll(' ','.')+'.'+p.slice(0,2).join('.'),name:n,
      owner:'under',deck:'cave',direction:'both',outcome:walk?'walk':'drive',
      modes:walk?['crawl','prowl','walk']:['dash','rover','traffic']};
  });
  return {seams,slips,links,mains};
}
