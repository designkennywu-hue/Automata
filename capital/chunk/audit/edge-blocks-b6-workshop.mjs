// Scale study. All distances are in the street frame, with the datum at y 10.
export function workshop({at,box,boxes,put,entries,localItem,pave,faces,plots,palette,level,high,curb,routes}){
  Object.assign(palette,{paper:'ffcc66',red:'dc4426',iron:'293e44',linen:'ffe2a3',pine:'367e73',
    clay:'af6542',amber:'f89a35',sail:'d4b479',rope:'77623c',charcoal:'344b52',oxblood:'782f2f',
    sage:'6e938b',copper:'bf6a3c',dust:'c9b797',tealRoof:'428984',work:'ffdd8c'});
  const mark=entries.length;
  const part=id=>(...args)=>box(id,...args);
  const fab=part('lantern shop'), rig=part('gantry'),deck=level+4.8;
  const site=plots.find(t=>t.key==='B6');site.use='Lantern rigging workshop';site.h=15.42;
  // Bespoke faces are in world coordinates. Keep the complete forms in
  // the contact mesh so a bot cannot pass through a suspended paper shade.
  const toWorld=([u,v,y])=>{const [x,z]=at(u,v);return [x,10+y,z]};
  function polygons(id,col,quads){
    const tris=[];
    for(const [a,b,c,d] of quads)tris.push([a,b,c].map(toWorld),[a,c,d].map(toWorld));
    faces(id,tris,col);
  }
  function beam(id,u,U,v,V,y,Y,t,color){
    // Both end cuts are plumb. The grip is continuous over all 32 treads.
    const a=[u,v,y],b=[U,v,y],c=[U,V,Y],d=[u,V,Y];
    const [e,f,g,h]=[a,b,c,d].map(([x,z,w])=>[x,z,w+t]);
    polygons(id,color,[[d,c,b,a],[e,f,g,h],[a,b,f,e],[b,c,g,f],[c,d,h,g],[d,a,e,h]].map(q=>q.reverse()));
  }
  const pendants=[];
  function pendant(id,u,v,bottom,top,r,col='red'){
    pendants.push({id,u,v,bottom,top,r,col});
    const h=top-bottom,n=16;
    const rings=[[0,.34],[.047,.34],[.07,.49],[.15,.80],[.27,.958],[.48,1],
      [.52,1],[.73,.958],[.85,.8],[.93,.49],[.953,.34],[1,.34]];
    const colours=['iron','paper',col,col,col,'paper',col,col,col,'paper','iron'];
    for(let k=1;k<rings.length;k++){
      const point=(i,j)=>[u+Math.sin(i*2*Math.PI/n)*r*rings[j][1],
        v+Math.cos(i*2*Math.PI/n)*r*rings[j][1],bottom+h*rings[j][0]];
      const q=[];
      for(let i=0;i<n;i++)q.push([point(i,k-1),point(i+1,k-1),point(i+1,k),point(i,k)]);
      polygons(id,colours[k-1],q);
    }
    for(const [a,b] of [[bottom,bottom+h*.047],[top-h*.047,top]])
      localItem('cyl',u,v,a,.65*r,b-a,.65*r,'iron',id);
    // Use closed geometry so the underside is visible to upward rays.
    localItem('box',u,v,bottom-h*.085,.115*r,h*.085,.115*r,'amber',id);
  }
  // Open workshop with a deep shade and a pair of north-facing roof lights.
  fab(65,78,-32,-31.7,deck,9.18,'pine');
  fab(65,65.36,-31.7,-25.2,deck,9.18,'pine');
  fab(77.64,78,-31.7,-25.2,deck,9.18,'pine');
  for(const u of [65.4,70.4,77.12])fab(u,u+.31,-25.7,-25.32,deck,9.18,'iron');
  fab(65,78,-32,-24.8,9.18,9.5,'iron');
  for(const v of [-31.9,-28.45]){
    fab(65.1,77.9,v,v+.24,9.5,10.42,'glass');
    beam('skylight',65,78,v,v+3.38,10.42,9.5,.16,'tealRoof');
  }
  fab(65.36,77.64,-31.7,-31.36,deck,6.2,'timber');
  for(const x of [65.6,70.66,75.74])fab(x,x+.15,-31.64,-31.37,6.2,9.18,'iron');
  for(const y of [6.24,7.45,8.6])fab(65.36,77.64,-31.36,-31.05,y,y+.07,'board');
  // A hoop bench on the visitor's left, hanging paper shades on the right.
  for(const x of [66.0,69.4])fab(x,x+.26,-27.18,-25.88,deck,6.04,'timber');
  fab(65.84,69.84,-27.3,-25.78,6.04,6.21,'board');
  for(const [x,r,col] of [[66.5,.74,'red'],[67.66,1.01,'amber'],[68.96,.9,'iron']])
    localItem('ring',x,-26.3,6.21,r,r,.16,col,'hoop');
  fab(71,77.15,-26.13,-25.84,8.74,9.18,'timber');
  for(const [u,b,t,r,col] of [[71.98,6.37,8.42,.69,'paper'],[73.95,6.2,8.62,.89,'red'],[76.1,6.81,8.36,.57,'amber']]){
    fab(u-.035,u+.035,-26.04,-25.94,t,8.74,'iron');
    pendant('samples',u,-25.99,b,t,r,col);
  }
  // A counterweighted test frame reaches the street, where crews can
  // check the full-size lantern before lowering it onto a festival cart.
  for(const u of [66,72.35]){
    for(const [v,y] of [[-23.94,deck],[-7.66,-.01]]){
      rig(u,u+.58,v,v+.62,y,14.48,'iron');
      for(const [a,b,col] of [[-.09,.67,'oxblood']]){
        rig(u+a,u+b,v-.06,v,5.64,6.17,col);
        rig(u+a,u+b,v+.62,v+.68,5.64,6.17,col);
      }
    }
    rig(u-.12,u+.7,-24.54,2.03,14.48,15.42,'iron');
    rig(u-.17,u+.75,-24.61,2.13,15.42,15.8,'amber');
  }
  for(const v of [-24.05,-7.7,-1.86,.96])rig(66.7,72.23,v,v+.48,14.53,15.37,'oxblood');
  rig(66.58,72.35,-7.66,-7.04,12.69,13.33,'iron');
  rig(66.58,72.35,-23.94,-23.32,12.69,13.33,'iron');
  rig(68.86,70.07,-2.08,-1.16,13.78,14.53,'iron');
  rig(69.36,69.57,-1.72,-1.52,13.22,13.78,'iron');
  pendant('festival lantern',69.465,-1.62,6.92,13.22,2.56);
  for(const u of [73.08,77.39]){
    for(const i of [0,8,16,24,31]){
      const v=-10.46-i*.3;
      fab(u,u+.12,v-.11,v,-.01,level+1.03+.15*i,'iron');
    }
    beam('stair rail',u-.018,u+.138,-19.87,-10.4,level+5.735,level+1,.112,'iron');
  }
  fab(65.22,73.02,-20.2,-20.04,deck,deck+.31,'oxblood');
  for(const u of [65.22,68.98,72.88])fab(u,u+.14,-20.19,-20.05,deck+.31,deck+1.06,'iron');
  fab(65.22,73.02,-20.2,-20.04,deck+1.06,deck+1.19,'iron');
  // A shelter for the dispatch counter at the stair foot.
  fab(65.3,72.55,-20,-19.81,.38,3.1,'iron');
  fab(65.22,72.66,-20,-18.85,3.1,3.42,'terra');
  fab(66,71.98,-19.81,-19.34,.38,1.47,'timber');
  fab(66,71.98,-19.81,-19.22,1.47,1.57,'board');
  for(const u of [66,71.82])fab(u,u+.16,-19.81,-19.65,1.57,3.1,'sail');
  routes.hoops=[[2,0],[75,0],[75,-8],[75,-18],[75,-22.08],[68,-22.08],[68,-24.74]];
  routes.paper=[[2,0],[75,0],[75,-8],[75,-18],[75,-23.72],[75.36,-27.77],[73.6,-29.55]];
  const mark2=entries.length;
  const {yards,paths,noTree}=layYards({part,pave,high,curb,level,routes,localItem});
  return {pendants,yards,paths,noTree,mark,mark2,
    views(camera){
      camera('workbench',[69.1,-20.86,6.79],[71.05,-26.7,6.95],70);
      camera('yard',[124,55,1.99],[143,49,2.75],63);
      camera('railYards',[174,89,19.2],[104,37,1.7],54);
    }};
}

function layYards({part,pave,high,curb,level,routes,localItem}){
  const yards=[],paths=[],f=part('fence'),beam=part('shed frame'),store=part('stock');
  function pad(name,u,U,v,V,finish='dust',tiles=[{u,U,v,V}]){
    yards.push({name,u,U,v,V,finish,tiles});
    for(const t of tiles)pave(name,t.u,t.U,t.v,t.V,level,finish);
  }
  function link(name,u,U,v,V,q){
    paths.push({name,u,U,v,V});pave(name,u,U,v,V,q?(x,t)=>curb(x,q)+(level-curb(x,q))*(Math.abs(t)-6)/(Math.max(Math.abs(v),Math.abs(V))-6):level,'stone');
  }
  function fence(u,v,x,z){
    const w=x===u,len=w?z-v:x-u,n=Math.ceil(len/4);
    if(len<.5)return;
    const plank=(a,b,y,Y,t,c)=>w?f(u-t,u+t,v+a,v+b,y,Y,c):f(u+a,u+b,v-t,v+t,y,Y,c);
    for(let i=0;i<=n;i++){
      const a=len*i/n;plank(a-.068,a+.068,-.01,2.45,.068,'steel');
      if(i===n)break;
      const end=len*(i+1)/n;
      plank(a+.068,end-.068,level,.8,.053,'steel');
      for(const y of [1.07,1.68,2.25])plank(a+.068,end-.068,y,y+.1,.055,'beam');
    }
  }
  function shelter(u,U,v,V,h,c){
    const n=Math.ceil((U-u)/6);
    for(let i=0;i<=n;i++)for(const z of [v+.35,V-.55]){
      const x=u+.3+(U-u-.8)*i/n;beam(x,x+.2,z,z+.2,-.01,h,'iron');
    }
    beam(u,U,v,V,h,h+.34,c);
    beam(u,U,v,v+.35,h+.34,h+.78,'steel');
  }
  function load(u,v,n,c,w=2.4,d=1.8){
    for(let i=0;i<n;i++){
      const y=level+i*1.11;
      store(u,u+w,v,v+d,y,y+.14,'timber');
      store(u+.04,u+w-.04,v+.04,v+d-.04,y+.14,y+1.11,c);
      for(const a of [u+.36,u+w-.45])store(a,a+.12,v,v+.04,y+.14,y+1.11,'iron');
    }
  }
  // The two workshops share a straight service passage. Leave a gap in
  // each fence for it and another to reach the original stage lane.
  pad('Paper and bamboo',56,106,-75,-40);
  pad('Frame cutting',106,132,-60,-40,'gravel');
  pad('Truss stacks',114,138,-40,-16);
  link('Stage gate',49,56,-52,-46);
  link('Frames from street',120,124,-16,-6,-1);
  link('Frame apron',118,120,-16,-10);
  link('Frame shop gate',112,114,-27,-22);
  fence(56,-75,106,-75);fence(56,-74.7,56,-52);fence(56,-46,56,-40.3);
  fence(56,-40,99,-40);fence(106,-74.7,106,-52);fence(106,-46,106,-40.32);
  fence(106.32,-60,132,-60);fence(132,-59.7,132,-40.3);
  fence(114,-39.7,114,-27);fence(114,-22,114,-16.3);
  fence(132,-40,138,-40);fence(138,-39.7,138,-16.3);
  fence(114,-16,118,-16);fence(124,-16,138,-16);
  shelter(58,93,-73,-62,5.25,'tealRoof');
  shelter(108,125,-58,-52.5,4.96,'brick');
  for(let i=0;i<4;i++){
    for(const z of [-70.7,-68.2,-65.6])load(59+i*7.5,z,1+(i%3),i%2?'sail':'linen',5.6,1.65);
    for(const z of [-59.8,-56.7])load(58+i*10.7,z,(i%3)+1,'timber',9.4,1.57);
  }
  for(const z of [-56.76,-54.84])load(111,z,3,'ochre',11.2,1.36);
  for(const x of [126,129.7,133.4])for(const z of [-38,-27.4])load(x,z,x>130?3:2,'copper',2.46,8.85);
  // A second line of working plots connects the wash and repair buildings.
  pad('Returnable crates',82,118,39,66,'gravel');
  // Retain the existing work apron at the corner. Avoid coplanar paving.
  pad('Cart overhaul',118,158,39,75,'dust',[
    {u:118,U:158,v:39,V:70},{u:122,U:158,v:70,V:75}]);
  pad('Replacement parts',126,162,78,118,'gravel');
  pad('Washed crates',122,151,13,39,'stone');
  link('Wash branch',122,128,6,13,1);
  link('Crates from street',118,122,21,29);
  link('Wheels from cargo lane',78,82,50,56);
  link('Repair court link',122,126,75,78);
  link('Spare parts gate',126,158,75,78);
  fence(82,39,105,39);fence(82,39.3,82,50);fence(82,56,82,65.7);
  fence(82,66,110,66);fence(115,66,118,66);
  fence(118,39,118,50);fence(118,56,118,65.7);fence(118,66.3,118,70);
  fence(122,13,122,21);fence(122,29,122,38.7);fence(128,13,151,13);
  fence(151,13.3,151,38.7);fence(151,39,158,39);
  fence(158,39.3,158,74.7);fence(132,75,158,75);
  fence(126,85,126,117.7);fence(126,118,162,118);
  fence(162,78,162,117.7);fence(132,78,161.7,78);
  shelter(84,105,40,49,5.6,'blue');shelter(138,156,42,56,6.3,'tealRoof');
  shelter(136,160,103,116,6,'steel');shelter(133,149,15,24,4.8,'roof');
  for(let i=0;i<4;i++){
    for(const z of [41.3,44.1,46.5])load(85+i*4,z,(i%3)+2,i%2?'sail':'terra');
    for(const z of [57.2,60.4])load(87+i*5.76,z,1+(i%3),'teal',4.4);
    for(const z of [16.3,19.75])load(134.6+i*3.23,z,2,'cream');
    load(130.5+i*4.9,29,1+i%2,'teal',3.92,5);
    for(const z of [105,110])load(138+i*5.4,z,2+i%3,'ochre',4,3.5);
  }
  // A pair of open cart frames, spare wheel stacks and return trolleys.
  for(const [u,v,c] of [[140,46,'brick'],[149,46,'orange'],[130,59,'blue'],[141,63,'teal'],[145,83,'brick'],[138,91,'amber']]){
    for(const x of [u+.58,u+4.18]){
      for(const z of [v,v+2.28]){
        localItem('ring',x,z,level,1.12,1.12,.31,'iron','wheels');
        localItem('disc',x,z,level+.095,.93,.93,.15,'steel','wheels');
      }
      store(x-.105,x+.105,v,v+2.28,.84,1.04,'iron');
      store(x-.105,x+.105,v+.21,v+2.07,1.04,1.14,'steel');
    }
    store(u,u+4.86,v+.2,v+2.08,1.14,1.52,c);
    store(u,u+.18,v+.2,v+2.08,1.52,2.56,'iron');
    store(u+4.68,u+4.86,v+.2,v+2.08,1.52,2.56,'iron');
  }
  routes.bamboo=[[2,0],[46,0],[46,-49],[67,-49],[103,-49],[103,-62]];
  routes.frames=[[2,0],[121.4,0],[121.4,-29],[121.4,-49],[112,-49]];
  routes.wash=[[2,0],[125,0],[125,26],[138,26],[138,23.5]];
  routes.wheels=[[2,0],[75,0],[75,53],[125,53],[125,72],[129,72],[129,98],[143,98]];
  routes.crates=[[2,0],[75,0],[75,53],[99,53],[99,56]];
  const noTree=(u,v,r)=>[...yards,...paths].some(b=>u>b.u-r&&u<b.U+r&&v>b.v-r&&v<b.V+r);
  return {yards,paths,noTree};
}
