// Station 07. All kit dimensions are local metres. Designed for the B12
// survey and its existing solids, including its working rail and quay roads.
import assert from 'node:assert/strict';
const {abs,min,max,hypot,ceil,cos,sin,PI}=Math;
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const unit=a=>a.map(x=>x/hypot(...a));
const on=(a,b,t)=>a+(b-a)*t;
const coord=(x,X,v,V,y,h,mat)=>({x,X,v,V,y,h,mat});
const ext=p=>coord(...[0,2,1].flatMap(i=>[min(...p.map(q=>q[i])),max(...p.map(q=>q[i]))]));
const even=(a,b,n)=>Array.from({length:n+1},(_,i)=>on(a,b,i/n));
// Cut just 15 of the 196 one-metre top quads. Keep both shoulders,
// sides and the soffit. Surface returns face the recess on all four edges.
const tray=[-12,3,-1109.75,-1102.25,6.355,6.4];
function recess(group){
  const m=group.meshes.find(q=>q.name==='sxDeck'),[x,X,v,V,y,h]=tray;
  const prior=m.faces;
  let count=0;
  m.faces=[];
  function push(P,N){
    if(dot(cross(sub(P[1],P[0]),sub(P[2],P[0])),N)<0)P.reverse();
    m.faces.push({P,N:P.map(()=>N)});
  }
  for(const f of prior){
    const b=ext(f.P);
    if(b.x<x||b.X>X||b.y!==h||f.N[0][1]!==1){m.faces.push(f);continue}
    assert.equal(b.X-b.x,1);count++;
    for(const [a,c,z] of [[b.v,v,h],[v,V,y],[V,b.V,h]])
      push([[b.x,z,a],[b.x,z,c],[b.X,z,c],[b.X,z,a]],[0,1,0]);
    for(const a of [v,V])push([[b.x,h,a],[b.X,h,a],[b.X,y,a],[b.x,y,a]],[0,0,a===v?1:-1]);
  }
  for(const a of [x,X])push([[a,y,v],[a,y,V],[a,h,V],[a,h,v]],[a===x?1:-1,0,0]);
  assert.equal(count,X-x);
}
const id='gx07';
export function architecture(old,bridge){
  const s=structuredClone(old),{groups:g,palette}=s;
  const finishes=s.finishes={};
  // Linear RGB from wall-back.js. slab, armor, mech as in wall-look.js
  // and future-look.js, raw and plain are from square.js. No new light.
  const colors={
    poured:[195,.30,.292,.275], warm:[195,.235,.228,.212], ashlar:[195,.19,.197,.205],
    plate:[193,.19,.197,.205], shell:[193,.105,.11,.116], housing:[194,.16,.16,.156],
    smoke:[65,.085,.09,.098], iron:[0,.038,.041,.046], slit:[0,.012,.014,.017],
    ivory:[0,.62,.625,.62], nickel:[0,.30,.292,.275], web:[65,.105,.11,.116],
    yellow:[0,.92,.484,.062], orange:[0,.64,.176,.042], oxide:[193,.19,.075,.032],
    khaki:[193,.26,.15,.05], trim:[0,.19,.197,.205], sill:[16,.115,.12,.126],
    axle:[16,.085,.09,.098], enamel:[16,.26,.15,.05], paint:[16,.92,.484,.062],
    wear:[65,.255,.25,.244], track:[193,.18,.183,.181], rail:[16,.32,.325,.32]
  };
  for(const [k,[m,...rgb]] of Object.entries(colors)){finishes[k]=m;palette[k]=rgb}
  const tones={stone:'poured',shade:'shell',dark:'iron',plinth:'ashlar',roof:'plate',rust:'warm',mark:'plate',arch:'plate',blue:'ashlar',stair:'trim'};
  for(const [key,group] of Object.entries(g)){
    for(const q of group.boxes){
      if(q.v< -1182||q.V> -1037||q.x< -100||q.X>222||['paving','roadEdges'].includes(key))continue;
      q.mat=key==='staging'?({rust:'plate',arch:'plate',blue:'shell',shade:'web'})[q.mat]:
        key==='station'&&q.mat==='rust'?'ashlar':
        key==='station'&&q.mat==='mark'?'shell':
        key==='winch'&&q.mat==='mark'?'khaki':tones[q.mat]||q.mat;
    }
    if(key==='bridge')for(const m of group.meshes)if(m.name.includes('Sill'))m.mat='sill';
  }
  let group;
  const start=part=>group=g[id+part]={boxes:[],meshes:[]};
  function box(x,X,v,V,y,h,mat){
    const q=coord(x,X,v,V,y,h,mat);
    assert(palette[mat]&&[X-x,V-v,h-y].every(k=>k>.001),JSON.stringify(q));
    group.boxes.push(q);
    return q;
  }
  // Local horizontal extent, vertical extent, distance out from wall.
  const face=(axis,base,side)=>(a,b,y,h,l,r,t)=>{
    const p=base+l*side,q=base+r*side;
    return axis==='u'?box(min(p,q),max(p,q),a,b,y,h,t):box(a,b,min(p,q),max(p,q),y,h,t);
  };
  const east=u=>face('u',u,1),west=u=>face('u',u,-1);
  const north=v=>face('v',v,-1),south=v=>face('v',v,1);
  // Successive simple convex extrusions share one draw per finish.
  // Keep spans so the fitting test can recover every individual solid.
  function prism(a,b,mat){
    let m=group.meshes.find(q=>q.mat===mat);
    if(!m){
      const {x,y,v}=ext([...a,...b]);
      m={name:Object.keys(g).at(-1)+mat,mat,origin:[x,y,v],faces:[],spans:[]};
      group.meshes.push(m);
    }
    const centre=[0,1,2].map(i=>[...a,...b].reduce((n,p)=>n+p[i],0)/(2*a.length));
    const k=m.faces.length;
    function quad(P){
      const n=unit(cross(sub(P[1],P[0]),sub(P[2],P[0])));
      assert(n.every(Number.isFinite));
      const N=dot(n,sub(P[0],centre))>0?n:n.map(x=>-x);
      if(N!==n)P.reverse();
      m.faces.push({P,N:P.map(()=>N)});
    }
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad([a[i],a[j],b[j],b[i]]);
    }
    for(const r of [a,b])for(let i=1;i<r.length-1;i+=2)quad([r[0],r[i],r[i+1],r[i+2]]);
    m.spans.push([k,m.faces.length]);
  }
  function drum(x,X,v,y,r,mat){
    const ring=u=>even(0,PI*2,24).slice(0,-1).map(t=>[u,y+r*sin(t),v+r*cos(t)]);
    prism(ring(x),ring(X),mat);
  }
  function slope(x,X,v,V,y,h,d,t){
    const q=(z,a)=>[[x,a,z],[X,a,z],[X,a+d,z],[x,a+d,z]];
    prism(q(v,y),q(V,h),t);
  }
  // Folded metal skins. Each shutter is closed, with a top weather box
  // and a kick bar. Vent recesses have real fins and a projecting hood.
  function grille(f,a,b,y,h,n=5,cap=.34){
    f(a,b,y,h,0,.09,'slit');
    f(a,b,h,h+.115,0,cap,'plate');
    f(a,b,y-.09,y,0,.14,'web');
    for(const u of [a,b-.1])f(u,u+.1,y,h,.09,.21,'trim');
    for(const k of even(y+.09,h-.15,n-1))f(a+.1,b-.1,k,k+.065,.09,.205,'smoke');
  }
  function shutter(f,a,b,y,h,hot='yellow'){
    f(a,b,y,h,0,.12,'iron');
    for(const l of [a,b-.18]){
      f(l,l+.18,y,h,.12,.28,'shell');
      f(l,l+.18,y+.54,y+.81,.28,.309,hot);
    }
    f(a-.14,b+.14,h,h+.37,0,.53,'plate');
    f(a+.18,b-.18,y+.08,h-.12,.12,.16,'web');
    f(a+.18,b-.18,y,y+.08,.12,.24,'nickel');
    for(let i=1;i<(h-y-.14)/.43;i++)
      f(a+.21,b-.21,y+i*.43,y+i*.43+.037,.16,.215,'trim');
    f((a+b)/2-.24,(a+b)/2+.24,y+.59,y+.7,.16,.25,'iron');
  }
  // Handrail on a level slab, continuous across intermediate posts.
  function fence(f,a,b,y,step=2.2,low=true,colour='nickel'){
    const n=ceil((b-a)/step),bars=even(a+.06,b-.06,n);
    f(a,b,y+1.076,y+1.145,.03,.128,colour);
    for(let i=0;i<bars.length;i++){
      const k=bars[i];
      f(k-.056,k+.056,y,y+.15,0,.16,'plate');
      f(k-.043,k+.043,y+.15,y+1.076,.044,.122,'smoke');
      if(i&&low)f(bars[i-1]+.043,k-.043,y+.51,y+.565,.055,.11,'web');
    }
  }
  function casing(f,a,b,y,h){
    f(a,b,y,h,0,.23,'plate');
    f(a+.09,a+.16,y,h,.23,.28,'iron');
    if(b-a>.28)for(const k of [y+.2,h-.38])f(a+.16,b-.08,k,k+.12,.23,.29,'nickel');
  }
  // Raised 07 enamel service plate. Uses the valley's heavy squared
  // proportions, including the open right stem of the seven.
  function number(f,a,y,k=1){
    f(a,a+2*k,y,y+1.35*k,0,.095,'iron');
    const bar=(x,X,l,r,t='ivory')=>f(a+x*k,a+X*k,y+l*k,y+r*k,.095,.12,t);
    for(const x of [.18,.75])bar(x,x+.15,.18,1.17);
    for(const z of [.18,1.02])bar(.33,.75,z,z+.15);
    bar(1.1,1.8,1.02,1.17,'yellow');bar(1.65,1.8,.18,1.02,'yellow');
  }

  // West platform. Leave a single unobstructed rail at the centre of
  // the overlook, with the working stair and lift passages on either end.
  start('Platform');
  const limits=[[-1166,-1158.5],[-1157,-1154],[-1150,-1147],[-1142,-1138.5],[-1137,-1118.5],[-1117,-1098.5],[-1097,-1078.5],[-1077,-1070],[-1065,-1062],[-1057,-1046]];
  for(const [a,b] of limits){
    const f=east(171.22);
    if(a===-1117){
      fence(f,a,-1109.6,10.5);fence(f,-1109.58,-1102.42,10.5,7.2,false);
      fence(f,-1102.4,b,10.5);
      for(const u of [-1109.25,-1103.13])
        east(171.348)(u,u+.38,11.576,11.645,0,.017,'yellow');
    }else fence(f,a,b,10.5);
  }
  for(const z of [-1158.5,-1138.5,-1118.5,-1098.5,-1078.5,-1058.5]){
    const f=west(171.2);
    f(z,z+1.5,10.66,11.3,0,.24,'shell');
    f(z+.21,z+1.29,11.3,16.18,0,.105,'iron');
    f(z+.34,z+1.16,11.3,16.18,.105,.18,'plate');
    f(z,z+1.5,16.18,17.6,0,.4,'shell');
    for(const u of [z+.17,z+1.13])f(u,u+.2,16.18,17.6,.4,.56,'plate');
    const A=east(172.2);
    A(z,z+1.5,10.5,11.03,0,.2,'shell');
    A(z+.04,z+1.46,11.03,11.19,0,.12,'yellow');
    A(z,z+1.5,16.9,17.6,0,2.4,'shell');
    if(z===-1118.5||z===-1098.5)number(A,z+.11,12.1,.64);
  }
  // Raised grip plates are small, separated castings, clear of all routes.
  for(const z of [-1157,-1137,-1117,-1097,-1077,-1057]){
    box(171.42,171.6,z,z+1.74,10.5,10.523,'yellow');
  }
  for(let z=-1112;z< -1100;z+=1.5){
    box(171.73,172.04,z,z+1.45,10.5,10.522,'smoke');
    for(let i=0;i<6;i++)box(171.761,172.009,z+.045+.236*i,z+.155+.236*i,10.522,10.532,'trim');
  }
  for(let i=0;i<6;i++){
    const z=-1166+20*i,w=west(170.8),base=west(171.2);
    w(z,z+20,17.6,17.91,0,.175,'iron');
    w(i===3?z+8:z+.13,i===2?z+12:z+19.87,19.21,19.5,0,.14,'plate');
    if(i>=1&&i<=4){
      w(z+.38,z+19.62,18.12,18.92,0,.07,'slit');
      for(const l of [z+.6,z+6.5,z+12.4])w(l,l+5.55,18.31,18.8,.07,.215,'trim');
      w(z+7.45,z+9.1,18.8,18.92,.07,.215,'orange');
    }
    const b=west(174);
    if(i===2||i===3){
      b(i===3?z+9:z+.1,i===2?z+11:z+19.9,19.6,20.07,0,.29,'smoke');
    }else b(z+.1,z+19.9,19.6,20.07,0,.29,'smoke');
    if(i%2)grille(b,i===3?z+9:z+3,z+16,20.44,21.73,4);
    else for(const v of i===2?[z+.5]:[z+.5,z+16])casing(b,v,v+2.7,20.07,22.33);
    // Set the fascia back from stair tops and the lift aprons.
    if(i>=2&&i<=3){
      base(z,z+20,9.2,9.48,0,.18,'smoke');
      base(z,z+20,8.82,9.02,0,.34,'web');
      for(const l of [z+.24,z+10.24])base(l,l+8.6,9.64,10.32,0,.104,'plate');
    }
    const x=west(172.8),p=z+8.4;
    x(p,p+3.2,.14,1.06,0,.46,'ashlar');
    x(p,p+3.2,7.29,8.8,0,1.16,'plate');
    x(p+.41,p+2.79,6.87,7.29,0,.61,'shell');
    for(const v of [p+.43,p+2.54])x(v,v+.23,1.06,6.87,0,.24,'trim');
  }
  // Covers over the platform cable way. The stamped rectangular
  // lifting pockets and paired screw heads alternate with a ribbed nose.
  // A 10 mm backing carries 14 mm anti-slip plates.
  for(let j=0;j<6;j++){
    const a=-1113.2+2.4*j,b=a+2.4;
    box(172.13,173.48,a,b,10.5,10.51,'iron');
    box(172.17,172.31,a+.014,b-.014,10.51,10.53,'trim');
    box(173.3,173.42,a+.014,b-.014,10.51,10.53,'trim');
    for(const v of [a+.24,b-.34])for(const t of [172.2,173.33])box(t,t+.063,v,v+.063,10.53,10.539,'nickel');
    box(172.33,173.28,a+.027,b-.027,10.51,10.524,j%3===1?'plate':'track');
    const c=(a+b)/2;
    box(172.43,172.61,c-.3,c+.3,10.524,10.528,'iron');
    for(const t of [c-.22,c+.17])box(172.45,172.59,t,t+.05,10.528,10.538,'nickel');
    box(172.81,173.12,a+.14,a+.48,10.524,10.534,'smoke');
    for(let k=0;k<3;k++)box(172.84,173.09,a+.167+k*.103,a+.203+k*.103,10.534,10.54,j%3===1?'yellow':'nickel');
  }
  // Safety plate below each pier, away from the stair heads.
  for(const z of [-1117,-1102.4]){
    for(let i=0;i<(z===-1117?3:2);i++){
      const v=z+.32+i*1.9;
      box(171.39,171.415,v,v+1.65,10.5,10.76,'shell');
      box(171.415,171.446,v+.21,v+.91,10.58,10.68,'yellow');
    }
  }
  start('Stair');
  for(const {hi,dir} of s.steps){
    const at=t=>hi+t*dir,Z=(a,b)=>[min(at(a),at(b)),max(at(a),at(b))];
    // The post lines stand inside the stringer, in the outer 0.18 m.
    for(const x of [166.25,170.97])for(const j of [0,35]){
      let prev;
      for(const k of [0,5,10,15,20,25,30,34]){
        const t=(k+.5)*.32+(j?15.2:0),y=10.5-.148*(k+j);
        box(x,x+.12,...Z(t-.07,t+.07),y,y+.99,k===0?'yellow':'smoke');
        if(prev){
          for(const offset of [.51,.915]){
            const m=(prev.y-y)/(t-prev.t);
            slope(x+.014,x+.106,at(prev.t+.07),at(t-.07),prev.y+offset-.07*m,y+offset+.07*m,.073,'rail');
          }
        }
        prev={t,y};
      }
    }
    fence(east(166.26),...Z(-4.98,-.05),10.5);
    if(dir===-1)fence(east(166.26),...Z(11.2,15.2),5.32);
    fence(west(171.14),...Z(11.2,15.2),5.32);
    const side=west(166.2);
    // Ventilated space under the upper flights. Back face of the shutter
    // bears on the deep stair core. No cuts into the supporting treads.
    shutter(side,...Z(-4.57,-.78),.14,4.25,dir>0?'yellow':'orange');
    grille(side,...Z(-4.62,1),6.1,7.68,6);
    for(const [a,b,y,h] of [[-4.95,-4.79,.14,10.3],[-.41,-.06,.14,5.2],[2.35,2.9,.14,8.71],[8.5,9.1,.14,5.8],[16,16.45,.14,4.35]])
      casing(side,...Z(a,b),y,h);
    if(dir<0){
      shutter(side,...Z(10,14.8),.14,3.72);
      grille(side,...Z(4,7.92),1.64,3.87,7);
    }else{
      number(side,at(3.7),2.24,1.66);
    }
    for(const t of [16.62,19.62,22.62])side(...Z(t,t+2.85),.27,.5,0,.21,'shell');
  }
  // West shaft doors, recessed motor screens, tall guide housings. The
  // two roof heads face opposite service aisles.
  start('Shaft');
  for(const [i,v] of [-1152,-1060].entries()){
    const f=west(166.2);
    shutter(f,v-1.87,v+1.87,.14,3.34);
    for(const a of [v-3.83,v+2.64]){
      casing(f,a,a+1.19,.14,16.6);
      f(a+.32,a+.89,4.3,16.15,.23,.42,'iron');
      f(a+.43,a+.78,4.3,16.15,.42,.52,'smoke');
    }
    grille(f,v-2.1,v+2.1,4.86,6.56);
    f(v-2.36,v+2.36,7.04,8.26,0,.46,'shell');
    number(f,v-1.94,9.6,1.94);
    f(v-2.36,v+2.36,13.2,13.5,0,.57,'yellow');
    grille(f,v-2.1,v+2.1,14.12,16.12,6);
    f(v-4,v+4,16.6,17.9,0,.78,'shell');
    f(v-3.68,v+3.68,16.83,17.14,.78,.89,'oxide');
    f(v-4,v+4,18.16,18.4,0,.22,'nickel');
    box(166.72,169.78,v+(i?-3.5:-.6),v+(i?.6:3.5),19.4,21.32,'housing');
    const d=east(170.6);
    shutter(d,v-1.48,v+1.48,10.5,13.45);
    for(const side of [north(v-4),south(v+4)]){
      side(166.4,167.45,.72,16.8,0,.38,'shell');
      side(166.63,167.1,9.86,13.14,.38,.49,'orange');
      grille(side,167.89,170.23,13.42,15.95,7);
    }
  }

  start('Counter');
  const e=south(-1126.8);
  // The overhead landing carries a rain lip and a suspended roller track
  // on the counter side only. Paired deep post caps carry both girders.
  for(const f of [e,north(-1130.8)]){
    f(137.6,166.2,5.32,5.52,0,.22,'smoke');
    f(137,166.2,6.17,6.32,0,.124,'nickel');
    for(const t of [137.3,142.2,147.1,152,156.9,161.8])
      f(t,t+3.94,5.62,6.08,0,.062,'shell');
    for(const x of [138,157]){
      f(x,x+1.3,.175,.64,0,.28,'plate');
      f(x+.11,x+1.19,.64,3.69,0,.12,'plate');
      f(x+.11,x+1.19,1.34,1.63,.12,.15,'yellow');
      f(x-.53,x+1.83,3.69,4.74,0,.29,'web');
      f(x+.15,x+1.15,3.88,4.57,.29,.335,'nickel');
    }
  }
  const end=west(137);
  end(-1130.7,-1126.9,5.58,6.26,0,.23,'web');
  for(const x of [139.3,158.3]){
    box(x,x+2.64,-1130.8,-1126.8,4.27,4.74,'shell');
    box(x,x+1.33,-1130.8,-1126.8,3.71,4.27,'plate');
  }
  box(139.3,145,-1129.62,-1127.97,1.18,1.31,'nickel');
  box(139.3,145,-1129.6,-1129.46,1.31,2.57,'smoke');
  box(139.3,145,-1129.79,-1127.79,2.57,2.84,'shell');
  box(144.82,145,-1129.46,-1128.1,1.31,2.57,'plate');
  box(140,141.62,-1129.44,-1128.71,1.31,1.85,'housing');
  box(143.18,143.91,-1129.08,-1128.55,1.31,1.56,'khaki');
  box(142.32,145.62,-1127.95,-1127.52,4.04,4.74,'plate');
  box(142.82,143.06,-1127.93,-1127.52,3.44,4.04,'iron');
  box(145.06,145.3,-1127.93,-1127.52,3.44,4.04,'iron');
  box(142.32,145.62,-1127.98,-1127.42,2.85,3.44,'yellow');
  for(const x of [142.58,142.9,143.22,143.54,143.86])e(x,x+.17,5.62,6.08,.062,.099,'yellow');
  for(const v of [-1130.45,-1127.51])box(140.63,157,v,v+.36,4.01,4.27,'smoke');

  // Cantilevered cargo shelters, one long rail locker on the south
  // apron and a short covered inspection bench on the north one.
  start('Cargo');
  for(const [x,X,v] of [[127,135,-1086],[126,133,-1141]]){
    const t=v===-1086?-1075:-1132;
    for(const a of [x+.55,X-1.3]){
      box(a,a+.75,t-3.8,t-1.5,4.28,4.8,'web');
      box(a,a+.75,v+1,t-3.8,4.49,4.8,'smoke');
      box(a,a+.75,t-2.52,t-1.5,3.54,4.28,'plate');
      for(const r of [t-1.62,t-.5])box(a-.12,a+.87,r,r+.12,.95,1.34,'plate');
    }
    for(const [p,q,h] of [[v+.5,v+3,3.45],[v+3.4,v+6,2.3]]){
      const f=north(p),a=x+.5,b=X-.5;
      f(a,b,.95,1.15,0,.14,'smoke');
      f(a,b,h-.19,h,0,.12,'trim');
      for(const j of even(a+.16,b-.32,h>3?7:4))f(j,j+.16,1.15,h-.19,0,.114,'web');
      for(const r of [a+.19,b-.49])box(r,r+.3,p,q,h,h+.134,'iron');
      for(const F of [west(a),east(b)]){
        F(p,q,1.08,h-.1,0,.082,'iron');
        for(const z of [p+.04,p+1.23])F(z,z+1.18,1.16,h-.18,.082,.15,h>3?'plate':'smoke');
        for(const z of [p+.25,p+2.04])F(z,z+.102,1.16,h-.18,.15,.208,'nickel');
        F(p+.55,p+1.01,1.36,1.66,.15,.18,'orange');
      }
    }
    for(const F of [west(x),east(X)]){
      F(v+.13,t-.13,.29,.78,0,.076,'iron');
      for(const k of [v+.53,t-1.14])F(k,k+.64,.29,.78,.076,.18,'yellow');
      F(v+1,t,4.8,5.32,0,.182,'shell');
      F(v+1.22,v+2.49,5.04,5.32,.182,.22,'orange');
    }
    const c=x+.43;
    for(let j=0;j<(x===127?2:1);j++){
      const a=c+j*3.6;
      box(a,a+2.89,v+1.5,v+4.7,5.4,5.62,'shell');
      box(a+.21,a+2.68,v+1.68,v+4.52,5.62,5.76,'iron');
      for(let k=0;k<5;k++)box(a+.28,a+2.61,v+1.81+k*.52,v+2.08+k*.52,5.76,5.87,'plate');
    }
    box(x+.23,X-.23,t-.5,t-.24,5.4,5.69,'web');
  }
  // The cranes use the same folded channels as the lift shafts. Build
  // the drive wheel on the end of the existing travelling block. Keep
  // the centre bay and the flat roof of the bridge unobstructed.
  start('Winch');
  for(const f of [east(-79.7),west(-92.3)]){
    // Outer flanges sit on the top and underside to keep the web exposed.
    for(const z of [-1118.87,-1095.37]){
      f(z,z+2.74,13.17,16.4,0,.51,'shell');
      f(z+.29,z+2.45,13.47,15.9,.51,.64,'trim');
      f(z+.84,z+1.91,14.32,14.75,.64,.72,'yellow');
    }
  }
  for(const x of [-92.3,-80.54]){
    for(const [v,V] of [[-1118.94,-1115],[-1112,-1092.54]]){
      box(x,x+.84,v,V,18.5,18.98,'smoke');
      box(x+.14,x+.7,v,V,18.98,19.17,'nickel');
      if(V-v>10)fence(east(x+.35),v+.2,V-.2,19.17,2.38);
    }
    box(x,x+.84,-1116,-1095.5,16.02,16.4,'iron');
  }
  const front=east(-79.7);
  for(const z of even(-1118.82,-1093.04,8)){
    front(z,z+.33,16.4,18.5,0,.21,'smoke');
    front(z+.06,z+.27,16.56,18.33,.21,.25,'nickel');
  }
  front(-1109.16,-1102.29,17.12,17.83,.28,.39,'iron');
  for(const z of [-1107.1,-1104.1])front(z,z+.34,17.18,17.78,0,.28,'web');
  for(const z of [-1108.82,-1108.23,-1107.64,-1107.05])front(z,z+.31,17.12,17.83,.39,.47,'yellow');
  // Trolley cap, drum with nested lip and spindle, hung spreader.
  box(-92.82,-79.18,-1114.72,-1112.28,21.7,22.16,'shell');
  box(-91.75,-81.19,-1114.38,-1112.63,22.16,23.22,'housing');
  for(const w of [-90.4,-82.79]){
    box(w,w+.49,-1115.42,-1115,18.5,21.62,'smoke');
    box(w,w+.49,-1112,-1111.58,18.5,21.62,'smoke');
    for(const v of [-1114.8,-1112.54])box(w,w+.21,v,v+.21,8.16,11.6,'iron');
  }
  for(const [x,X,r,t] of [[-80.7,-80.25,1.46,'axle'],[-80.25,-79.6,1.28,'paint'],[-79.6,-79.19,1.14,'axle'],[-79.19,-78.83,.71,'enamel'],[-78.83,-78.6,.42,'rail']])
    drum(x,X,-1113.5,13.91,r,t);
  box(-90.94,-81.4,-1115,-1112,7.61,8.16,'shell');
  for(const x of [-90.74,-82.5])box(x,x+.86,-1114.9,-1112.1,7.23,7.61,'yellow');
  // The deck's existing 1.12 m parapets do the guarding. Add a service
  // rail, a legible series of clamps and a pair of tow heads at the crest.
  start('Bridge');
  for(const [i,v] of [-1110.88,-1101.7].entries()){
    const f=(i?north(-1102):south(-1110));
    f(-13.93,13.93,6.64,7.22,0,.041,'iron');
    for(let j=0;j<7;j++){
      const x=-13.86+3.96*j;
      f(x,x+3.84,6.7,7.16,.041,.093,j===3?'khaki':'plate');
      for(const t of [x+.16,x+3.6])f(t,t+.08,6.73,7.13,.093,.142,'smoke');
      if(j%3===0)f(x+.38,x+1,6.8,7.04,.093,.111,'ivory');
    }
    for(const x of [-13.2,-5.2,4.5,12.8]){
      box(x,x+.76,v,v+.59,7.52,7.65,'iron');
      box(x+.07,x+.69,v+.074,v+.516,7.65,7.98,'plate');
      box(x+.07,x+.69,v+.074,v+.516,7.98,8.05,'yellow');
    }
    for(const [a,b] of [[-12.44,-5.2],[-4.44,4.5],[5.26,12.8]]){
      box(a,b,v+.225,v+.365,7.765,7.857,'nickel');
      for(const x of even(a,b,4).slice(1,-1))box(x-.08,x+.08,v+.19,v+.4,7.52,7.765,'smoke');
    }
  }
  // Rebuild only the wearing face at the level crest. A 45 mm tray takes
  // the inset plates. Nothing projects above the surveyed running surface.
  start('Crest');
  recess(g.bridge);
  const [x0,x1,a0,a1,D,H]=tray;
  const v0=-1106;
  const insert=(x,X,a,b,y,h,mat)=>box(x,X,v0+a,v0+b,y,h,mat);
  const side=(i,x,X,a,b,y,h,mat)=>insert(x,X,i===1?a:-b,i===1?b:-a,y,h,mat);
  // Central expansion gland, cast steel fingers, flush wear tread. The
  // flexible seals close the pockets flush with the steel tread.
  for(const [x,X] of [[x0,-7.73],[-7.21,-1.88],[-1.36,x1]]){
    insert(x,X,-.25,.25,D,H,'track');
    for(const i of [-1,1]){
      side(i,x,X,.25,.28,D,H-.004,'iron');
      side(i,x,X,.28,1.66,D,H,'wear');
      side(i,x,X,1.66,1.72,D,H-.004,'iron');
      side(i,x,X,1.72,2.15,D,H,'track');
      side(i,x,X,2.15,2.19,D,H-.004,'iron');
      side(i,x,X,2.19,3.03,D,H,'wear');
    }
  }
  for(const x of [-7.73,-1.88]){
    insert(x,x+.52,-3.03,3.03,D,H-.036,'iron');
    for(const t of [x,x+.436])insert(t,t+.084,-3.03,3.03,H-.036,H,'nickel');
    const p=6.06/37;
    for(let i=0;i<37;i++){
      const z=-3.03+i*p;
      const t=i%2?x+.145:x+.084;
      insert(t,t+.291,z+.011,z+p-.011,H-.036,H,i%2?'web':'trim');
      const lip=i%2?x+.084:x+.375;
      insert(lip,lip+.061,z+.011,z+p-.011,H-.036,H,'iron');
      insert(x+.084,x+.436,z,z+.011,H-.036,H,'iron');
      insert(x+.084,x+.436,z+p-.011,z+p,H-.036,H,'iron');
    }
  }
  // Curb-side cleanouts. Grates where runoff enters, capped inspection
  // pockets at each bearing. Leave the caps removable in rectangular sections.
  for(const i of [-1,1]){
    side(i,x0,x1,3.03,3.1,D,H,'smoke');
    side(i,x0,x1,3.66,3.75,D,H,'trim');
    for(let j=0;j<5;j++){
      const x=x0+3*j;
      side(i,x,x+3,3.1,3.66,D,H-.033,'iron');
      side(i,x,x+.12,3.1,3.66,H-.033,H,'web');
      if((j+(i+1)/2)%2){
        for(let k=0;k<20;k++){
          const t=x+.125+.144*k;
          side(i,t,t+.091,3.1,3.66,H-.033,H,'trim');
        }
      }else{
        side(i,x+.125,x+2.98,3.1,3.66,H-.033,H-.009,'plate');
        for(const t of [x+.21,x+2.7])for(const k of [3.19,3.5])side(i,t,t+.093,k,k+.094,H-.009,H,'nickel');
        side(i,x+.65,x+1.16,3.23,3.34,H-.009,H,'yellow');
        side(i,x+1.23,x+1.74,3.23,3.34,H-.009,H,'yellow');
      }
    }
  }
  start('Roof');
  // Handling roof seen at hand height. Rail sections stop at the
  // pre-existing change in level and leave the return route free.
  fence(west(83.66),-1064.9,-1052.1,11,2.18);
  fence(south(-1064.96),76.08,83.47,11,2.4);
  const booth=north(-1054);
  grille(booth,87.28,90.4,8.97,10.32);
  casing(booth,91.72,92.82,8.16,10.79);
  box(87.33,92.8,-1053.88,-1049.3,11,11.37,'web');
  box(88.7,91.48,-1053.53,-1050.73,11.37,12.81,'housing');
  grille(west(88.7),-1053.38,-1050.89,11.61,12.62,4,.23);
  box(84.08,91.82,-1063.3,-1062.94,8,8.28,'web');
  box(84.08,91.82,-1062.73,-1062.37,8,8.28,'web');
  for(const x of [84.53,90.95]){
    box(x,x+.51,-1063.37,-1062.27,8.28,8.46,'plate');
    box(x+.035,x+.475,-1063.22,-1062.42,8.46,8.61,'yellow');
  }
  for(const v of [-1063.82,-1050.32]){
    const f=east(93);
    f(v-.5,v,.14,5.1,.04,.34,'iron');
    f(v-.5,v,5.1,6,0,.34,'plate');
    f(v-.49,v-.01,2.42,2.76,.34,.39,'yellow');
  }
  const dock=east(93);
  dock(-1065,-1049,6,6.54,0,.48,'shell');
  grille(dock,-1063.32,-1057.21,6.74,7.82,4);
  dock(-1055,-1053,6.85,7.35,0,.13,'orange');
  // Around the court and along the transfer axis. Keep different
  // openings for roll-up bays, heat rejection and weather-protected docks.
  start('Facades');
  function duct(f,a,y,h){
    f(a,a+.79,y,h,0,.59,'shell');
    f(a+.12,a+.66,y,h,.59,.78,'trim');
    for(const k of even(y+.19,h-.37,ceil((h-y)/4)))f(a+.04,a+.75,k,k+.12,.78,.84,'smoke');
  }
  function intake(f,a,b,h,side=1){
    const t=side>0?a:b-2;
    f(a,b,h,h+.32,0,1.13,'plate');
    for(const u of [a+.36,b-.84])f(u,u+.48,h-.61,h,0,.74,'smoke');
    f(t,t+2,h+.06,h+.26,1.13,1.18,'orange');
    grille(f,a+1.17,b-1.17,h-1.71,h-.42,4,.41);
  }
  function roof(x,X,v,V,y,n){
    const h=y+1.72+.51*n;
    box(x,X,v,V,y,y+.42,'web');
    box(x+.16,X-.16,v+.17,V-.17,y+.42,h,'plate');
    grille(east(X-.16),v+.54,V-.54,y+.66,h-.23,5);
    for(let i=0;i<n;i++){
      const u=x+(X-x)*(i+1)/(n+1);
      box(u-.58,u+.58,v+.44,V-.44,h,h+.5,'smoke');
      box(u-.46,u+.46,v+.57,V-.57,h+.5,h+.61,'nickel');
    }
  }
  const feed=east(87);
  shutter(feed,-1093.4,-1087.3,.14,3.44);
  shutter(feed,-1081.81,-1073.28,.14,3.22,'orange');
  grille(feed,-1086.86,-1082.91,1.8,3.2,4);
  for(const v of [-1098.5,-1069.31])casing(east(92),v,v+2.57,.14,3.83);
  intake(east(89.2),-1092.4,-1078.9,10.76);
  duct(east(89.2),-1075.36,7.12,11.88);
  for(const x of [65.33,86.9])casing(north(-1099),x,x+4.68,.41,3.84);
  grille(north(-1099),72.8,84.96,1.35,3.33);
  roof(68.21,74.84,-1092.79,-1084.11,13,2);
  intake(east(60),-1097.8,-1085,11.82,-1);
  grille(east(60),-1097.68,-1086.18,14.23,16.38);
  duct(east(60),-1083.9,.2,17.77);
  shutter(east(60),-1094.15,-1087,.14,5.81);
  intake(north(-1099),39,56,15.9);
  grille(north(-1099),41,54,8.18,10.81);
  roof(39,46.81,-1093.62,-1084.19,21,2);
  // A tall double intake and two progressively lower ones along the opposite bank.
  for(const [i,x] of [53,73,93].entries()){
    const F=east(x);
    shutter(F,-1139.12+i,-1132.41+i,.14,4.34-i*.35,i===1?'orange':'yellow');
    grille(F,-1128,-1122,1.58,3.35);
    duct(F,-1142,.45,[11.2,9.4,8.46][i]);
    intake(F,-1139.45,-1124.3,11.16-i*1.62,i%2?-1:1);
    const f=south(-1118);
    shutter(f,x-14.4,x-7.86,.14,3.93);
    casing(f,x-4.82,x-1.42,.4,4.78);
  }
  intake(east(92.2),-1129.43,-1120.32,16.46,-1);
  grille(east(92.2),-1128.66,-1121.11,10.05,11.91);
  duct(east(92.2),-1141.21,9.05,18.72);
  duct(east(92.2),-1139.74,9.05,18.72);
  grille(east(92.2),-1138.1,-1133.28,14.35,17.58,7);
  roof(83.12,90.72,-1141.59,-1134.62,19,2);
  intake(east(94.2),-1176,-1151,22.74);
  for(const v of [-1155,-1153.42,-1151.84])duct(east(94.2),v,10.3,19.81);
  // South and north ends of the 39 x 80 court.
  for(const [i,f,a,b,H] of [[0,south(-1158),123,144,20.5],[1,north(-1052),123,141,10.5],[2,north(-1052),154,169,7.5]]){
    const h=i===2?5.4:6.7;
    shutter(f,a+5.41,b-4.5,[.45,.46,.45][i],h-.87,i===1?'orange':'yellow');
    casing(f,b-3.61,b-.72,.66,h-.53);
    intake(f,a+.4,b-.84,H-.45,i===1?1:-1);
    if(i!==2)for(const v of [a+.63,a+1.81])duct(f,v,1,h-.26);
    if(i===0){
      grille(f,126,135,10.38,13.61,7);
      duct(f,140.32,8.15,17.8);
      number(f,136,10,1.69);
      intake(south(-1162.5),125.44,141,26.31);
    }
  }
  // Quay gear visible almost broadside at the bridge.
  for(const [i,x,v,h] of [[0,-22,-1120,11],[1,-21,-1093,7]]){
    const F=i?north(v):south(v);
    shutter(F,x+.65,x+4.86,.14,3.78);
    casing(F,-15.78,-13.54,.57,4.28);
    intake(F,x+.48,-13.45,h-.49,i?-1:1);
    const f=east(-13);
    grille(f,v+(i?1.2:-9.78),v+(i?9.78:-1.2),1.34,3.7,5);
    grille(f,v+(i?2.11:-10.1),v+(i?9.81:-1.46),h-1.95,h-.39);
    duct(f,v+(i?17.42:-25.41),.58,h-.27);
  }
  grille(east(-13),-1142,-1132,13.07,15.31);
  roof(-19.36,-14.39,-1087.16,-1077.32,8,1);
  // Four different works flank the hoist.
  shutter(east(-70),-1136.26,-1127.62,.14,4.79);
  intake(east(-70),-1136.8,-1117,11.66);
  duct(east(-70),-1121.07,.86,8.67);
  grille(south(-1116),-89.22,-73.55,8.3,10.87);
  shutter(south(-1116),-78.38,-71.81,.14,4.85);
  casing(east(-78),-1094.67,-1091.31,.14,11.41);
  grille(east(-78),-1090.57,-1075.65,8.28,10.14);
  intake(north(-1095.5),-93.2,-79.24,11.13,-1);
  shutter(north(-1095.5),-91.36,-84.13,.14,5.45);
  intake(east(-36.5),-1138,-1122,11.76,-1);
  grille(east(-36.5),-1134,-1122,5.57,7.9);
  for(const a of [-62.7,-48.4])shutter(south(-1116),a,a+8.86,.14,4.33);
  grille(south(-1120),-50.86,-38.91,10.26,11.87);
  intake(east(-37),-1094.44,-1081.5,7.41);
  grille(east(-37),-1091.7,-1083.87,1.39,3.45);
  for(const a of [-69.61,-56.3])shutter(north(-1095.5),a,a+8.41,.14,3.83);
  grille(north(-1095.5),-46.54,-38.85,1.36,3.74,7);
  roof(-49.81,-40.5,-1091.28,-1081.62,8,2);
  return s;
}

// Closed convex pieces. Axis-aligned boxes are exact. Rail wedges and
// the drum get the full convex separating-axis test after broad phase.
export function checkFit(spec,old,bridge){
  for(const key of ['frame','paths','ramp','steps','views'])assert.deepEqual(spec[key],old[key]);
  old=structuredClone(old);
  recess(old.groups.bridge);
  const rows=[],eps=1e-6,counts={},areas={};
  function add(key,q,k,faces){
    if(key.startsWith(id)&&!faces){
      const {x,X,v,V,y,h,mat}=q,d=X-x,w=V-v,t=h-y;
      areas[mat]=(areas[mat]||0)+2*(d*w+w*t+d*t);
    }
    rows.push({key,k,q,faces,links:[],root:!key.startsWith(id)});
  }
  for(const [key,g] of Object.entries(spec.groups)){
    if(key.startsWith(id))counts[key]={boxes:g.boxes.length,custom:g.meshes.reduce((n,m)=>n+m.spans.length,0)};
    else{
      const clean=({mat,...q})=>q;
      assert.deepEqual(g.boxes.map(clean),old.groups[key].boxes.map(clean));
      assert.deepEqual(g.meshes.map(clean),old.groups[key].meshes.map(clean));
    }
    g.boxes.forEach((q,i)=>add(key,q,i));
    if(key.startsWith(id))for(const m of g.meshes)for(const [a,b] of m.spans){
      const faces=m.faces.slice(a,b);
      for(const {P,N} of faces){
        for(const [a,b,c] of [[0,1,2],[0,2,3]]){
          const normal=unit(cross(sub(P[b],P[a]),sub(P[c],P[a])));
          assert(dot(normal,N[0])>.99999,'Bad normals in '+key+' '+m.name);
        }
      }
      add(key,ext(faces.flatMap(t=>t.P)),m.mat+a,faces);
    }
  }
  const [v,V]=bridge.deckV,[l,r]=bridge.clearV;
  for(const [x,,h] of bridge.points)if(abs(x)<=14)assert.equal(h,6.4);
  for(const [i,a,b] of [[0,v,l],[1,r,V]])add('sill',coord(-14,14,a,b,6.4,7.52),i);
  const [x,X,v0,V0,y,h]=tray;
  add('tray',coord(x,X,v0,V0,5.4,y),0);
  const axes=[[1,0,0],[0,1,0],[0,0,1]];
  const points=({faces,q})=>faces?faces.flatMap(t=>t.P):
    [q.x,q.X].flatMap(x=>[q.v,q.V].flatMap(v=>[q.y,q.h].map(y=>[x,y,v])));
  const edges=r=>r.faces?r.faces.flatMap(f=>f.P.map((a,i)=>sub(a,f.P.at(i-1)))):axes;
  function sat(a,b,depth){
    const span=(N,P)=>{
      const q=P.map(p=>dot(p,N));
      return [min(...q),max(...q)];
    };
    const A=points(a),B=points(b),E=edges(a),F=edges(b);
    const test=axis=>{
      if(hypot(...axis)<1e-8)return true;
      const N=unit(axis),[l,r]=span(N,A),[u,w]=span(N,B);
      depth=min(depth,r-u,w-l);
      return depth>=-eps;
    };
    for(const f of [...a.faces||[],...b.faces||[]])if(!test(f.N[0]))return depth;
    if(depth>eps)for(const e of E)for(const f of F)if(!test(cross(e,f)))return depth;
    return depth;
  }
  const penetrations=[],label=({key,k,q})=>[key,k,q];
  rows.sort((a,b)=>a.q.x-b.q.x);
  for(let i=0;i<rows.length;i++){
    const A=rows[i],a=A.q;
    for(let j=i+1;j<rows.length;j++){
      const B=rows[j],b=B.q;
      if(b.x>a.X+eps)break;
      if(A.root&&B.root)continue;
      const lo=min(a.X,b.X)-b.x,hi=min(a.V,b.V)-max(a.v,b.v),dy=min(a.h,b.h)-max(a.y,b.y);
      const d=min(lo,hi,dy);
      if(d< -eps||[lo,hi,dy].filter(x=>x<eps).length>1)continue;
      const depth=A.faces||B.faces?sat(A,B,d):d;
      if(depth>eps)penetrations.push([depth,label(A),label(B)]);
      else if(depth>=-eps){A.links.push(B);B.links.push(A)}
    }
  }
  const roots=rows.filter(r=>r.root);
  for(const a of roots)for(const b of a.links)if(!b.root){b.root=true;roots.push(b)}
  const unattached=rows.filter(r=>!r.root).map(label);
  return {counts,unattached,penetrations,areas};
}
