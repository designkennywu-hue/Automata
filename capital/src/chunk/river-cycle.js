// Seoul Ddareungi references for the shared step-through silhouette, basket,
// rim paint, compact docks and adjacent inflation post. Estimated metres.
// https://www.khan.co.kr/article/202203290858011
// https://ya-nido.tistory.com/12
// Repair stand arms, hanging tools and gauge arrangement
// https://www.iplgroup.com/products/bike-repair-station-pump
import {lay,MESH} from '../meshes.js';
import {tube,quad,box} from './under-base.js';
import {letters} from './channel-letters.js';
import {metal,linen,glow,steel,ink,shade} from './room-kit.js';
const {sin,cos,PI}=Math,tau=2*PI,g=.045,
  ivory=[.816,.822,.724],jade=[.013,.351,.171],pine=[.024,.124,.105],
  tubeBlack=[.014,.017,.019],nickel=[.482,.502,.493],orange=[.847,.235,.043],
  mint=[.147,.771,.536],navy=[.021,.062,.097],red=[.559,.041,.023];
// Encode each profile once, retaining the installation pivot in metres.
const fixtures=new Map();
function part(id,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((x,i)=>Math.max(.0001,x-lo[i])),o=lo.map((x,i)=>i===1?x:x+d[i]*.5);
  for(const f of F){
    const cache=new Map();
    f.P=f.P.map(p=>{
      if(!cache.has(p))cache.set(p,p.map((x,i)=>(x-o[i])/d[i]));
      return cache.get(p);
    });
    f.N=f.N.map(n=>{
      const v=n.map((x,i)=>x*d[i]),l=Math.hypot(...v)||1;
      return v.map(x=>x/l);
    });
  }
  lay('inHangangHire'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('inHangangHire'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,m===glow?1.75:.698,range);
}
const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function forms(){
  if(MESH.inHangangHireEnamel)return;
  letters('CYCLE');letters('AIR');
  const Enamel=[],Rubber=[],Rim=[],Wire=[],Hardware=[],Basket=[],Cable=[],Stand=[],Tools=[];
  const rod=(F,a,b,r=.012,n=6)=>tube(F,[a,b],r,n);
  // 660 mm tyres. Crossed spokes alternate sides of the hub flange.
  for(const x of [-.56,.56]){
    for(const [F,r,w] of [[Rubber,.308,.022],[Rim,.278,.014]]){
      const path=arc(32,t=>[x+r*cos(t*tau),.33+r*sin(t*tau),0]);
      tube(F,path,w,6,true);
    }
    rod(Hardware,[x,.33,-.076],[x,.33,.076],.026,10);
    for(let i=0;i<22;i++){
      const a=tau*i/22,s=i%2?1:-1;
      rod(Wire,[x+.021*cos(a+s),.33+.021*sin(a+s),s*.031],
        [x+.272*cos(a),.33+.272*sin(a),0],.0018,3);
    }
    // Folded mudguard with rolled edges.
    const pt=(i,s)=>[x+.352*cos(.017+i*.164),.33+.352*sin(.017+i*.164),s*.037];
    for(let i=0;i<20;i++){
      const p=[pt(i,-1),pt(i+1,-1),pt(i+1,1),pt(i,1)];
      for(const s of [-1,1])quad(Enamel,p,[s*cos(i*.164),s*sin(i*.164),0]);
    }
    for(const s of [-1,1])tube(Hardware,arc(20,t=>pt(t*20,s)),.004,4);
  }
  tube(Enamel,[[-.163,.739,0],[-.059,.296,0]],.029,9);
  tube(Enamel,[[-.068,.34,0],[.003,.339,0],[.109,.378,0],[.338,.604,0],[.432,.738,0]],.041,10);
  rod(Enamel,[.451,.657,0],[.394,.83,0],.035,9);
  rod(Hardware,[.401,.802,0],[.35,.987,0],.018);
  for(const s of [-1,1]){
    tube(Enamel,[[.456,.679,.021*s],[.474,.626,.057*s],[.517,.405,.063*s],[.562,.33,.06*s]],.016,7);
    tube(Enamel,[[-.149,.664,0],[-.197,.621,.043*s],[-.56,.33,.061*s],[-.062,.298,.032*s]],.014,6);
    tube(Hardware,[[.349,.978,0],[.358,.987,s*.129],[.311,1.031,s*.197],[.183,1.024,s*.277]],.013,7);
    rod(Rubber,[.281,1.03,s*.215],[.175,1.024,s*.281],.019);
    rod(Hardware,[.298,1.018,s*.196],[.255,.981,s*.281],.006);
    tube(Cable,[[.305,1.02,s*.191],[.355,.931,s*.22],[.341,.865,s*.175],[.362,.806,s*.071],[.452,.656,s*.029]],.004,5);
    const p=[-.056+s*.134,.302+s*.088,s*.089];
    rod(Hardware,[-.056,.302,s*.087],p,.013);
    box(Rubber,p[0]-.042,p[1]-.012,p[2]-.052+s*.052,p[0]+.042,p[1]+.012,p[2]+.052+s*.052);
    rod(Hardware,[-.552,.337,s*.065],[-.751,.697,s*.076],.006);
    rod(Hardware,[-.552,.337,s*.065],[-.396,.697,s*.076],.006);
    rod(Hardware,[.567,.339,s*.061],[.698,.731,s*.107],.006);
    rod(Hardware,[.411,.784,s*.021],[.683,.731,s*.09],.008);
  }
  box(Rim,-.773,.695,-.084,-.354,.72,.084);
  box(Hardware,-.692,.716,-.068,-.533,.747,.068);
  rod(Hardware,[-.057,.3,-.095],[-.057,.3,.095],.021);
  // Broad chain guard masks the ring, leaving both crank arms accessible.
  for(const z of [.056,.072])for(let i=0;i<20;i++){
    const p=j=>[-.057+.086*cos(j*PI/10),.30+.086*sin(j*PI/10),z],C=[-.057,.30,z];
    quad(Hardware,[p(i),p(i+1),C,C],[0,0,z===.072?1:-1]);
  }
  rod(Hardware,[-.057,.3,.056],[-.057,.3,.072],.086,20);
  tube(Rubber,[[-.558,.365,.055],[-.058,.389,.062],[.022,.35,.062],[.029,.259,.062],[-.049,.211,.062],[-.559,.295,.055],[-.586,.336,.055],[-.558,.365,.055]],.008,5,true);
  // Tapered wire basket with raised lip, bolted to the head tube.
  const loop=h=>[[.486,.732+h*.195,-.132-h*.036],[.723+.045*h,.732+h*.195,-.132-h*.036],
    [.723+.045*h,.732+h*.195,.132+h*.036],[.486,.732+h*.195,.132+h*.036],[.486,.732+h*.195,-.132-h*.036]];
  for(const h of [0,.35,.7,1])tube(Basket,loop(h),h===1?.008:.004,5,true);
  for(let i=0;i<4;i++)for(let k=0;k<6;k++){
    const at=h=>loop(h)[i].map((x,j)=>x+(loop(h)[i+1][j]-x)*k/6);
    rod(Basket,at(0),at(1),.003,4);
    if(i===1)rod(Basket,at(0),[.486,.732,at(0)[2]],.003,4);
  }
  // The dock clamps the tyre, not the fork. Two low return rails guide it.
  for(const s of [-1,1])tube(Stand,[[-.515,.025,.066*s],[-.448,.093,.066*s],[-.352,.338,.066*s],[-.272,.436,.066*s],[-.175,.46,.066*s],[0,.412,.066*s]],.018,7);
  tube(Tools,[[0,1.152,0],[-.258,1.026,.032],[-.312,.727,.127],[-.279,.299,.034],[-.184,.216,.008],[-.142,.309,-.07],[-.138,.643,-.13]],.012,8);
  for(const [key,F] of Object.entries({Enamel,Rubber,Rim,Wire,Hardware,Basket,Cable,Stand,Tools}))part(key,F);
}
function bike(K,x,z,i){
  const {b,emit,cyl}=K;
  for(const [name,c,d] of [['Rubber',tubeBlack,148],['Rim',i===7?pine:jade,148],['Wire',nickel,62],
    ['Enamel',i===4?[.629,.739,.71]:ivory,148],['Hardware',steel,62],['Basket',ink,148],['Cable',ink,62]])
    put(K,name,x,g,z,c,metal,0,1,d);
  const h=.818+(i%4)*.039;
  cyl(x-.158,g+.704,z,.035,h-.704,nickel);
  emit('inSeat',x-.166,g+h,z,.226,.056,.168,ink,linen);
  emit('inSeat',x-.067,g+h+.012,z,.116,.041,.061,ink,linen);
  b(x-.776,g+.691,z,.024,.05,.122,red,metal);
  b(x-.813,g+.54,z,.018,.06,.068,orange,metal);
  b(x-.789,g+.701,z,.007,.026,.084,ivory,metal);
  b(x+.764,g+.823,z,.016,.077,.122,jade,metal);
  b(x+.774,g+.844,z,.008,.036,.066,ivory,metal);
  for(const s of [-1,1]){
    b(x-.456,g+.571,z+.067*s,.224,.128,.012,pine,metal);
    b(x-.454,g+.596,z+.076*s,.158,.015,.008,mint,metal);
    b(x-.483,g+.634,z+.076*s,.102,.015,.008,ivory,metal);
  }
}
function docks(K,f){
  const {b,lit}=K;
  const X=10.626;
  b(X,g,-1.81,.196,.048,9.147,steel,metal);
  for(let i=0;i<10;i++){
    const z=-5.94+.918*i,filled=[0,1,4,6,7,8].includes(i);
    b(X,g+.048,z,.167,.619,.234,ivory,metal);
    b(X,g+.667,z,.193,.067,.258,pine,metal);
    b(X-.097,g+.591,z,.038,.092,.163,ink,metal);
    lit(X-.119,g+.623,z,.011,.023,.122,filled?mint:orange,1.597);
    put(K,'Stand',X-.078,g,z,steel,metal,0,1,148);
    b(X-.568,g,z,.154,.028,.233,jade,metal);
    if(filled)bike(K,X-1.014,z,i);
  }
  f.mark?.('bike hire bay',9.612,-5.022,g+.8);
}
function station(K,f){
  const {b,lit,cyl,emit}=K;
  const x=8.56,z=4.96;
  b(x,g,z,.739,.052,1.236,steel,metal);
  b(x,g+.052,z,.326,1.421,.566,pine,metal);
  b(x,g+1.473,z,.378,.058,.618,jade,metal);
  b(x-.168,g+.542,z+.071,.028,.784,.359,ink,metal);
  // Swivel tools are parked below the two covered service arms.
  for(let i=0;i<4;i++){
    const v=z-.043+.078*i,y=g+.678+.097*(i%3);
    cyl(x-.202,y+.114,v,.005,g+1.318-y-.114,nickel);
    cyl(x-.202,y,v,.026,.114,i%2?orange:jade);
    cyl(x-.202,y-.099,v,.009,.099,nickel);
    b(x-.202,g+1.297,v,.064,.019,.022,tinGray,metal);
    if(i%2)b(x-.202,y-.113,v,.017,.023,.057,steel,metal);
  }
  for(const s of [-1,1]){
    const v=z+.167*s;
    b(x-.392,g+1.421,v,.517,.043,.041,tinGray,metal);
    b(x-.556,g+1.415,v,.242,.057,.054,ink,metal);
    b(x-.671,g+1.416,v,.024,.054,.059,orange,metal);
  }
  const p=z-.426;
  cyl(x,g+.052,p,.144,.926,nickel);
  cyl(x,g+.977,p,.081,.138,ink);
  cyl(x,g+1.115,p,.031,.189,steel);
  b(x,g+1.304,p,.052,.048,.321,tubeBlack,metal);
  put(K,'Tools',x,g,p,ink,metal);
  emit('disc',x-.073,g+.801,p,.131,.131,.057,ink,metal,-PI/2);
  emit('disc',x-.104,g+.812,p,.109,.109,.009,ivory,metal,-PI/2);
  b(x-.111,g+.843,p,.005,.043,.009,orange,metal);
  b(x-.122,g+.621,p-.13,.071,.094,.028,steel,metal);
  b(x-.061,g+.634,p-.083,.082,.032,.117,steel,metal);
  b(x-.104,g+1.131,p,.197,.032,.049,steel,metal);
  b(x-.166,g+.104,z,.027,.294,.376,ivory,metal);
  emit('valeAIR',x-.19,g+.187,z,.267,.098,.008,pine,metal,-PI/2);
  lit(x-.179,g+1.355,z,.025,.026,.453,mint,1.58);
  f.mark?.('bike pump',x,p,g+1.304);
  f.mark?.('shared hand tools',x-.202,z+.089,g+.694);
}
const tinGray=[.359,.398,.399];
function pylon(K,x,z){
  const {b,lit,emit}=K;
  b(x,g,z,.479,.067,.813,steel,metal);
  b(x,g+.067,z,.222,2.473,.648,navy,metal);
  b(x,g+1.806,z,.236,.567,.667,pine,metal);
  lit(x-.124,g+2.206,z,.011,.017,.567,mint,2);
  emit('valeCYCLE',x-.132,g+1.976,z,.527,.112,.009,ivory,glow,-PI/2,1.65,148);
  b(x-.121,g+.873,z,.052,.767,.561,ink,metal);
  b(x-.149,g+.918,z,.009,.654,.479,tinGray,metal);
  b(x-.157,g+1.084,z,.008,.441,.43,navy,metal);
  for(let i=0;i<6;i++){
    const v=z-.161+i*.062;
    b(x-.164,g+1.166,v,.01,.269,.042,i===2||i===3?orange:jade,metal);
    lit(x-.171,g+1.382,v,.006,.031,.019,ivory,1.177);
  }
  b(x-.164,g+.952,z,.073,.083,.216,ink,metal);
  lit(x-.203,g+.974,z,.008,.014,.148,mint,1.27);
  for(let i=0;i<6;i++)b(x-.114,g+.213+i*.043,z,.014,.016,.412,steel,metal);
}
export function cycleStand(K,f){
  forms();docks(K,f);station(K,f);pylon(K,6.144,-6.662);
}
