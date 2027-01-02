// Mill Road garden aprons. Use the lot's frame rather than the house
// builder's lifted origin: the driveway is always on the surveyed grade.
import {LEVEL} from './flat.js';
import {W,S,B} from './ring-look.js';

export function millPath({plan,F,t,n,m,hw,raised,yAt,bake,put}){
  const gate=hw*.3,edge=gate+.582,store=plan.kind==='store',r=store?.709:.638,
    sill=m-.182,base=raised>.05?raised:0,front=.571,bend=1.803;
  const p=(u,v)=>[F[0]+u*t[0]+v*n[0],F[1]+u*t[1]+v*n[1]];
  const h=(u,v)=>yAt(...p(u,v));
  const xyz=(u,v,y)=>{
    const [x,z]=p(u,v);return [x,LEVEL+y,z];
  };
  const mix=(a,b,s)=>a+(b-a)*s;
  // Keep the original gravel between the paving and the car. Its mesh
  // interpolates the gate and facade elevations instead of sampling within.
  const driveway=u=>Math.max(...[0,m].map(v=>
    mix(h(gate,v),h(gate+3,v),(u-gate)/3)))+.083;
  const entry=Math.max(driveway(edge),driveway(gate),h(edge,1.19)+.076);
  const high=Math.max(...[front,bend,(bend+sill)/2,sill].map(v=>h(r,v)));
  const landing=base+.035,low=Math.max(high+.048,entry-.047),
    change=landing-low,count=change>.146?Math.ceil((change-.042)/.158):0;
  const stop=m-1.442,run=count?Math.min(.349,(stop-bend-.12)/count):0,
    foot=count?stop-count*run:sill,start=count?low+.042:landing,
    step=count?(landing-start)/count:0;
  const fill={loggia:S.flag,loft:S.cobble,hip:S.rough,pair:S.sett,store:S.slab}[plan.kind]??S.flag;
  const trim=plan.kind==='loft'||plan.kind==='pair'?S.brick:S.slate;
  const face=(id,u0,u1,v0,v1,a,b)=>bake('sett',id,
    [xyz(u0,v0,a),xyz(u1,v0,a),xyz(u1,v1,b),xyz(u0,v1,b)],[0,1,0]);
  function edgeFace(u0,v0,a,u1,v1,b,normal,id=W.ashlar,c=h(u0,v0)-.105,d=h(u1,v1)-.105){
    bake('wall',id,[xyz(u0,v0,c),xyz(u1,v1,d),xyz(u1,v1,b),xyz(u0,v0,a)],
      [normal[0],0,normal[1]]);
  }
  const outward=[-n[0],-n[1]],port=[-t[0],-t[1]];
  // Two courses of dark edging return into the main walk. All patterns
  // share boundaries instead of placing decals on coincident stone faces.
  const bands=[[-r,-r+.066,S.kerb],[-r+.066,-r+.109,trim],
    [-r+.109,r-.109,fill],[r-.109,r-.066,trim],[r-.066,r,S.kerb]];
  for(const [u,U,id] of bands){
    const v=front+(u+r)*(bend-front)/(2*r),V=front+(U+r)*(bend-front)/(2*r);
    bake('sett',id,[xyz(r,v,low),xyz(edge,v,entry),xyz(edge,V,entry),xyz(r,V,low)],[0,1,0]);
  }
  edgeFace(r,front,low,edge,front,entry,outward);
  edgeFace(r,bend,low,edge,bend,entry,n);
  edgeFace(edge,front,entry,edge,bend,entry,t);
  // Mitred right-angle bend and an inset four-point stone in the turn.
  const center=(bend+front)*.5,ratio=(bend-front)/(2*r);
  const at=(u,v)=>xyz(u,center+ratio*v,low);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const rot=(u,v)=>at(c*u-s*v,s*u+c*v);
    const rings=i===1||i===2?[[.212,r-.109,fill],[r-.109,r-.066,trim],
      [r-.066,r,S.kerb]]:[[.212,r,fill]];
    for(const [lo,hi,id] of rings)
      bake('sett',id,[rot(-hi,hi),rot(hi,hi),rot(lo,lo),rot(-lo,lo)],[0,1,0]);
    bake('sett',trim,[rot(0,0),rot(-.071,.071),rot(0,.212),rot(.071,.071)],[0,1,0]);
    for(const q of [-1,1]){
      bake('sett',S.kerb,[rot(0,.212),rot(.212*q,.212),rot(.071*q,.071)],[0,1,0]);
    }
  }
  // A separate wicket is centred on the house. The gate stone overlaps
  // the kerb in plan, then steps up on steep sites before the mosaic.
  const kerb=Math.max(h(0,-.5)+.124,low-.408);
  const steps=Math.max(1,Math.ceil(Math.abs(low-kerb)/.14));
  const lead=-.543, rise=(low-kerb)/steps;
  for(let j=0;j<steps;j++){
    const v=lead+(front-lead)*j/steps,V=lead+(front-lead)*(j+1)/steps;
    const y=kerb+rise*j;
    for(const [a,b,id] of bands)face(id,a,b,v,V,y,y);
    edgeFace(-r,v,y,-r,V,y,port);edgeFace(r,v,y,r,V,y,t);
    if(Math.abs(rise)>.001)
      edgeFace(-r,V,Math.max(y,y+rise),r,V,Math.max(y,y+rise),rise>0?outward:n,W.gold,
        Math.min(y,y+rise),Math.min(y,y+rise));
  }
  edgeFace(-r,lead,kerb,r,lead,kerb,outward);
  const rot=Math.atan2(-t[1],t[0]);
  const part=(u,v,y,w,H,d,col,near=260)=>
    put('box',...xyz(u,v,y),w,H,d,'plain',col,{rot,near,seed:.407});
  // The uphill and downhill gates belong to the same parcel, yet each
  // street garden has a different use. Build the small retaining beds on
  // the falling side, away from the driveway and the pedestrian route.
  const {kind,st}=plan;
  function plant(mesh,u,v,y,w,H,d,col,a=0,near=260){
    put('ring'+mesh,...xyz(u,v,y),w,H,d,'flora',col,{rot:rot+a,near,seed:.744});
  }
  function planter(u,v,w,d,rise){
    const top=h(u+w/2,v)+rise,deep=h(u-w/2,v)-.38;
    part(u,v,deep,w,top-deep,d,[.487,.396,.285]);
    for(const j of [-1,1]){
      part(u+j*(w-.092)/2,v,top,.108,.078,d+.047,[.736,.633,.493]);
      part(u,v+j*(d-.082)/2,top,w-.202,.079,.102,[.772,.654,.505]);
    }
    part(u,v,top+.008,w-.209,.042,d-.197,[.095,.056,.039]);
    return top+.051;
  }
  const greens=[[.039,.133,.047],[.144,.232,.048],[.045,.204,.086]];
  function bloom(u,v,y,w,col,scale=1){
    plant('greens',u,v,y,w,.824*scale,.93,greens[0],0,130);
    plant('bloom',u,v,y+.107*scale,w,.79*scale,.924,col,0,130);
  }
  if(kind==='loggia'){
    const y=planter(-2.271,m-1.946,2.329,.758,.23);
    for(const [j,size] of [[0,.564],[1,.414],[2,.697]]){
      const u=-1.51-j*.726;
      put('ringpot',...xyz(u,m-1.946,y),size,size*.827,size,'plain',
        [[.513,.127,.047],[.164,.284,.245],[.375,.087,.042]][j],{near:260,rot,seed:.362});
      bloom(u,m-1.946,y+size*.769,size*1.373,j===1?[.798,.506,.084]:[.683,.052,.118],1.35);
    }
  }else if(kind==='loft'||kind==='hip'){
    const cherry=kind==='loft',u=cherry?-3.565:-3.932,v=m*(cherry?.42:.548);
    const y=planter(u,v,1.74,1.472,.174);
    const mesh=cherry?'cherry0':'lime1',H=cherry?3.677:4.668,w=cherry?3.438:3.555;
    put('ring'+mesh+'wood',...xyz(u,v,y-.058),w,H,w,'plain',[.105,.052,.029],
      {near:520,rot:rot+1.311,seed:.808});
    plant(mesh+'leaf',u,v,y-.058,w,H,w,cherry?[.672,.201,.263]:[.083,.207,.034],1.311,520);
    plant('bush',u+.447,v-.357,y,1.072,.74,.843,greens[0]);
    if(!cherry){
      const y2=planter(-1.893,1.514,1.48,.898,.25);
      bloom(-1.898,1.514,y2,1.335,[.793,.646,.504],1.65);
    }
  }else if(kind==='pair'){
    // Close the steep wedge between the stepped approach and the higher
    // drive with a narrow rain bed in three stone courses.
    const width=gate-r-.119,len=(m-bend-.48)/3;
    for(let j=0;j<3;j++){
      const u=(gate+r)/2,v=bend+.117+(j+.5)*len;
      const y=planter(u,v,width,len-.024,.214);
      plant('bush',u,v,y-.032,width*.89,.419,len*.91,greens[(2+j)%3],.18*j);
      plant('bloom',u,v,y+.052,width*.81,.394,len*.82,j===1?[.735,.475,.115]:[.872,.771,.591],0,130);
    }
    for(let j=0;j<3;j++){
      const u=-1.589-1.093*j,v=m*.544,y=planter(u,v,1.068,m*.547,.25);
      for(let i=0;i<3;i++)
        plant('bush',u,v+(i-1)*m*.16,y-.039,.769,.734+.229*((i+j)%3),.81,greens[j],j-i);
      bloom(u,v-m*.219,y,.839,j===1?[.737,.458,.111]:[.602,.045,.082]);
    }
  }else{
    // Low open crates of brass fittings. A painted hammer on the blade
    // sign is visible from the road without blocking the tool windows.
    const v=m-.791,oak=[.258,.114,.054],pine=[.467,.255,.107],brass=[.662,.417,.092];
    const y=planter(-2.35,v,2.25,1.043,.255);
    for(const u of [-2.866,-1.856]){
      part(u,v,y,.892,.066,.652,oak);
      for(const s of [-1,1]){
        part(u+s*.418,v,y+.068,.056,.293,.654,oak);
        for(let k=0;k<2;k++)part(u,v+s*.303,y+.084+.163*k,.778,.113,.046,pine);
      }
      for(let j=0;j<3;j++)for(const q of [-1,1]){
        const x=u+(j-1)*.234,z=v+q*.139;
        part(x,z,y+.067,.185,.286+(j%2)*.066,.194,q<0?brass:st.door,130);
        part(x,z,y+.354+(j%2)*.066,.121,.041,.113,oak,130);
      }
    }
    const u=-hw+.514;
    part(u,m-.619,base+2.861,.079,.114,1.263,[.065,.055,.043]);
    part(u,m-.82,base+2.119,.116,.726,.794,[.054,.132,.124]);
    for(const q of [-1,1]){
      part(u+q*.065,m-.82,base+2.206,.019,.422,.085,brass);
      part(u+q*.066,m-.82,base+2.632,.021,.134,.414,brass);
    }
  }
  for(const s of [-1,1]){
    const u=s*1.14,base=h(u,0),height={loggia:1.29,loft:1.164,hip:1.55,pair:1.861,store:1.419}[kind];
    part(u,0,base-.336,.325,height+.336,.346,store?[.414,.217,.116]:kind==="pair"?[.59,.603,.596]:[.657,.532,.398]);
    part(u,0,base+height,.403,.084,.418,[.819,.725,.585]);
    part(u,0,base+.046,.378,.257,.38,[.385,.354,.302]);
    if(s===(kind==='loft'||kind==='pair'?-1:1)){
      part(u,-.19,base+.893,.294,.232,.089,st.shut);
      part(u,-.239,base+1.034,.215,.035,.034,[.014,.014,.013],130);
      part(u,-.235,base+.932,.094,.043,.012,[.74,.676,.476],130);
    }
  }

  edgeFace(-r,front,low,-r,bend,low,port);
  function walk(v,V,y,Y,tread=false){
    const dy=tread?.058:0;
    if(tread)face(S.kerb,-r,r,v,v+dy,y,y);
    for(const [u,U,id] of bands)face(id,u,U,v+dy,V,y,Y);
    edgeFace(-r,v,y,-r,V,Y,port);
    edgeFace(r,v,y,r,V,Y,t);
  }
  walk(bend,foot,low,start);
  for(let i=0;i<count;i++){
    const v=foot+i*run,y=start+(i+1)*step;
    edgeFace(-r,v,y,r,v,y,outward,W.gold,y-step,y-step);
    walk(v,i===count-1?sill:v+run,y,y,true);
  }
  // Return beneath the separate door stone, concealing the high plinth
  // even when the eye is down beside the lower of the two beds.
  edgeFace(-r,sill,landing,-r,m-.042,landing,port);
  edgeFace(r,sill,landing,r,m-.042,landing,t);
  // A single wrought iron rail protects the downhill cheek. Set its posts
  // clear of the tread centre, with a shallow stone shoe under each foot.
  if(count>=2){
    const x=-r+.064,rot=Math.atan2(-t[1],t[0]);
    const post=(u,y,v,w,H,d,c)=>put('box',...xyz(u,v,y),w,H,d,'plain',c,
      {seed:.377,rot,near:130});
    for(let j=0;j<count;j++){
      const v=foot+j*run+.094,y=start+(j+1)*step;
      post(x,y,v,.112,.047,.112,[.376,.31,.242]);
      post(x,y+.036,v,.038,.838,.038,[.043,.044,.038]);
    }
    for(const lift of [.871,.254]){
      const v=foot+.035,V=stop-run+.156,a=start+step+lift-.059*step/run,b=landing+lift+.062*step/run;
      const point=(u,s,y)=>xyz(x+u,s,y);
      for(const q of [-1,1]){
        const l=.029*q;
        bake('beam',B.iron,[point(l,v,a-.029),point(l,V,b-.029),point(l,V,b+.029),point(l,v,a+.029)],[q*t[0],0,q*t[1]]);
        bake('beam',B.iron,[point(-.029,v,a+l),point(.029,v,a+l),point(.029,V,b+l),point(-.029,V,b+l)],[0,q,0]);
        const w=q>0?V:v,y=q>0?b:a;
        bake('beam',B.iron,[point(-.029,w,y-.029),point(.029,w,y-.029),point(.029,w,y+.029),point(-.029,w,y+.029)],[q*n[0],0,q*n[1]]);
      }
    }
  }
}
