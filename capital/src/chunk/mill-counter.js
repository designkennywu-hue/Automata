// Dark joinery and repeated brass hardware after Lisbon's Ferragens Guedes.
// https://www.lojascomhistoria.pt/lojas/ferragens-guedes
// Shrouded wheel, red casting and twin jaws after the Rekord manual duplicator.
// https://www.autoremotecontrols.com/silca-rekord-manual-key-machine-d833000zb
import {MESH,lay} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {wood,brass,metal,linen,bronze,paper,ink,blue,rust,steel,mist,shade,walnut,honey} from './room-kit.js';

const gold=[.79,.49,.158], cream=[.683,.61,.418], red=[.478,.04,.019], pi=Math.PI;
function fittings(){
  if(MESH.millPull)return;
  let F=[];
  const finish=name=>{lay(name,F);F=[];};
  // Sheet brass label holder and returned grip.
  box(F,-.066,0,0,.066,.05,.007);
  tube(F,[[-.052,.009,0],[-.052,.008,.019],[-.046,.004,.026],[.046,.004,.026],[.052,.008,.019],[.052,.009,0]],.005,6);
  finish('millPull');
  // Open scoops with cutaway cheeks.
  box(F,-.147,0,-.184,.147,.008,.184);
  box(F,-.147,.008,-.184,.147,.207,-.175);
  box(F,-.147,.008,.175,.147,.083,.184);
  for(const q of [-1,1]){
    const x=q*.147,r=q*.139;
    for(const [u,v,y,t] of [[-.175,.074,.207,.207],[.074,.175,.207,.083]]){
      for(const X of [x,r])quad(F,[[X,.008,u],[X,.008,v],[X,t,v],[X,y,u]],[X===x?q:-q,0,0]);
      quad(F,[[x,y,u],[x,t,v],[r,t,v],[r,y,u]],[0,1,0]);
    }
  }
  finish('millScoop');
  // Several bundled bolts in a bin.
  for(let i=0;i<7;i++){
    const x=(i%4)*.058-.091,y=.04+Math.floor(i/4)*.05,z=i%2*.056-.05;
    tube(F,[[x,y,z-.096],[x+.016,y,z+.137]],.019,6);
    box(F,x-.008,y-.022,z+.134,x+.04,y+.022,z+.162);
  }
  finish('millStock');
  // Swan neck and rose on a ceramic sink sample board.
  const p=[[0,.105,0],[0,.218,0]];
  for(let i=1;i<=10;i++)p.push([0,.218+.079*Math.sin(pi*i/10),.079-.079*Math.cos(pi*i/10)]);
  tube(F,p.concat([[0,.185,.158]]),.011,10);
  tube(F,[[-.064,.139,.051],[.064,.139,.051]],.009);
  tube(F,[[0,.087,0],[0,.105,.051],[0,.139,.051]],.012);
  finish('millTap');
  // A folded hood with a bullnose over the edge.
  const arc=[[.02,-.11],[.065,-.11],[.085,-.09],[.085,.028],[.079,.056],[.065,.073],[.042,.083]];
  for(let i=1;i<arc.length;i++){
    const [a,b]=arc[i-1],[c,d]=arc[i];
    quad(F,[[-.159,a,b],[.159,a,b],[.159,c,d],[-.159,c,d]],[0,d-b,b===d?-1:a-c]);
    quad(F,[[-.159,a-.005,b-.003],[-.159,c-.005,d-.003],[.159,c-.005,d-.003],[.159,a-.005,b-.003]],[0,b-d,c-a]);
    for(const x of [-.159,.159])quad(F,[[x,a,b],[x,c,d],[x,c-.005,d-.003],[x,a-.005,b-.003]],[x,0,0]);
  }
  finish('millHood');
  tube(F,[[0,0,0],[0,.016,.028],[0,.077,.186]],.01);
  tube(F,[[0,.065,.16],[0,.094,.228],[0,.099,.244]],t=>t===.5?.019:.015);
  finish('millLever');
  // Freehand picking numbers in blue pencil. Centre the strokes on a
  // slanted writing line so the labels hold up at the shopkeeper's distance.
  const digits=[
    [[0,0],[5,25],[-5,18]], [[-8,16],[-6,22],[0,25],[7,23],[7,17],[-7,0],[8,2]],
    [[-6,23],[7,24],[0,15],[6,13],[7,7],[1,1],[-8,3]],
    [[2,25],[-9,8],[7,9],[4,0],[8,20]], [[7,23],[-6,24],[-7,13],[4,14],[8,8],[3,1],[-7,1]],
    [[8,24],[-3,21],[-8,10],[-6,3],[1,1],[7,5],[5,12],[-6,13]],
    [[-7,24],[8,24],[-5,0]], [[-5,3],[-6,9],[5,18],[5,24],[-4,24],[-7,20],[4,9],[4,2],[-5,3]]
  ];
  for(const [variant,id] of ['1724','3326','4518','2163','6721','7244'].entries()){
    for(let i=0;i<4;i++){
      const points=digits[+id[i]-1],baseline=9+(i+variant)%3;
      const nib=([u,v],a,b)=>[(u+v*.107+(i-1.5)*27+a)*.001,(baseline+v+b)*.001,0];
      for(let j=1;j<points.length;j++){
        const p=points[j-1],q=points[j],u=q[0]-p[0],v=q[1]-p[1],k=1.44/Math.hypot(u,v);
        quad(F,[nib(p,v*k,-u*k),nib(p,-v*k,u*k),nib(q,-v*k,u*k),nib(q,v*k,-u*k)],[0,0,1]);
      }
    }
    finish('millPencil'+variant);
  }
  // Stamped blanks on pegs. The hole in the bow carries the key.
  const ring=(i,r,z)=>[Math.sin(i*pi/6)*r,.005+Math.cos(i*pi/6)*r,z];
  for(let i=0;i<12;i++){
    for(const z of [-.002,.002])quad(F,[ring(i,.017,z),ring(i+1,.017,z),ring(i+1,.006,z),ring(i,.006,z)],[0,0,z]);
    for(const r of [.006,.017])quad(F,[ring(i,r,.002),ring(i+1,r,.002),ring(i+1,r,-.002),ring(i,r,-.002)],ring(i+.5,r===.006?-1:1,0));
  }
  box(F,-.006,-.074,-.0018,.006,-.009,.0018);
  box(F,.006,-.066,-.0018,.014,-.057,.0018);
  box(F,.006,-.047,-.0018,.012,-.038,.0018);
  finish('millBlank');
  // Seven segment total on the customer-facing VFD. Amount 12,50.
  for(const [x,active] of [[-.066,"bc"],[-.028,"abdeg"],[.024,"acdfg"],[.062,"abcdef"]]){
    for(const [j,t] of [[0,"d"],[1,"g"],[2,"a"]])if(active.includes(t))box(F,x-.011,.026*j,0,x+.011,.026*j+.004,.002);
    for(const [j,t] of [[0,"e"],[1,"f"],[2,"c"],[3,"b"]])if(active.includes(t)){
      const u=x+(j>=2?.012:-.016),v=.004+(j%2)*.026;
      box(F,u,v,0,u+.004,v+.022,.002);
    }
  }
  box(F,-.005,-.005,0,0,.004,.002);
  finish('millAmount');
  const roll=[[0,0],[.002,.042],[.005,.065],[.013,.073],[.026,.075],[.046,.07],[.068,.057],[.087,.041]];
  for(let j=1;j<roll.length;j++){
    const [u,v]=roll[j-1],[r,s]=roll[j];
    const L=[[-.043,v,u],[.043,v,u],[.043,s,r],[-.043,s,r]];
    quad(F,L,[0,u-r,s-v]);quad(F,L,[0,r-u,v-s]);
  }
  finish('millReceipt');
  // Wound string around the wrapped part.
  for(const q of [-1,1])tube(F,[[0,0,0],[.052*q,.013,-.02],[.068*q,.01,-.009],[.061*q,.01,.005],[0,0,0],[.033*q,.001,.046],[.048*q,.001,.051]],.0025,5);
  finish('millTwine');
}
export function millCounter(K,f){
  fittings();
  const part=(s,x,y,z,c,m=metal,a=0,k=1,r=36)=>K.emit(s,x,y,z,k,k,k,c,m,a,.477,r);
  const b=(x,y,z,w,h,d,c,m=wood,r=70)=>K.emit('box',x,y,z,w,h,d,c,m,0,.433,r);
  const disc=(x,y,z,w,d,c,m=metal,a=0)=>K.emit('disc',x,y-w/2,z,w,w,d,c,m,a,.496,36);
  const cylinder=(x,y,z,w,h,c,m=brass)=>K.emit('cyl',x,y,z,w,h,w,c,m,0,.49,36);
  let ticketNo=0;
  const ticket=(x,y,z,k=1)=>{
    b(x,y,z,.116*k,.044*k,.003,paper,linen,40);
    part('millPencil'+ticketNo++%6,x,y,z+.0021,blue,linen,0,k,22);
  };
  function drawer(x,y,z,w,h,i){
    b(x,y,z,w,h,.031,shade(walnut,.63+.07*((i*5)%9)));
    part('millPull',x,y+h*.47,z+.015,gold,brass);
    ticket(x,y+h*.47+.014,z+.023,.73);
  }
  // Traditional counter and inset bank of sample fittings.
  b(-2.5,0,-3.204,2.774,.107,.606,shade(walnut,.49));
  b(-2.5,.104,-3.2,2.832,.781,.635,shade(walnut,.29));
  b(-2.5,.084,-3.2,2.869,.058,.712,walnut);
  b(-2.5,.877,-3.2,2.875,.047,.716,walnut);
  b(-2.5,.924,-3.19,2.934,.055,.784,honey);
  b(-2.5,.936,-2.795,2.906,.009,.008,bronze,brass);
  for(let i=0;i<8;i++){
    const x=-3.741+.355*i;
    for(let j=0;j<4;j++)drawer(x,.151+j*.181,-2.867,.342,.17,i+j);
  }
  for(const x of [-3.918,-1.082])b(x,.134,-3.198,.041,.735,.678,walnut);
  // Shallow rack faces the operator. The low open crown allows sight of repairs.
  b(-2.5,0,-5.016,2.746,.093,.418,ink);
  b(-2.5,.089,-5.214,2.846,1.064,.048,walnut);
  for(const x of [-3.93,-2.5,-1.07])b(x,.091,-4.998,.047,1.06,.493,walnut);
  for(let j=0;j<5;j++){
    const y=.09+j*.258;
    b(-2.5,y,-4.993,2.908,.033,.536,j===4?honey:walnut);
    if(j===4)break;
    for(let i=0;i<8;i++){
      const x=-3.73+.35*i+.01*(i>3?1:-1),z=-4.97+(i*7+j*3)%5*.015;
      if(j===0||j===1&&i<4){
        b(x,y+.033,-4.986,.343,.221,.364,walnut);
        drawer(x,y+.035,-4.79,.343,.214,j+i);
      }else{
        part('millScoop',x,y+.033,z,[blue,rust,steel,blue][(Math.floor(i/2)+j)%4],metal,0,1,64);
        if((i+j)%4!==1)part('millStock',x,y+.041,z,i%2?mist:bronze,i%2?metal:brass);
        ticket(x,y+.05,z+.185);
      }
    }
  }
  for(let i=0;i<6;i++){
    const x=-3.68+i*.31,z=-5.046,c=i%3===1?mist:gold,m=i%3===1?metal:brass;
    b(x,1.155,z+.053,.236,.035,.294,cream);
    cylinder(x,1.19,z,.083,.017,c,m);
    cylinder(x,1.207,z,.044,.113,c,m);
    part('millTap',x,1.19,z,c,m,(i%3-1)*.391,i%2?.9:1);
    ticket(x,1.157,z+.202,.66);
  }
  for(let i=0;i<3;i++)for(let j=0;j<[3,1,2][i];j++){
    const x=-1.799+i*.284;
    b(x,1.155+j*.101,-4.973,.259,.098,.394,j===1?blue:cream,linen);
    b(x,1.225+j*.101,-4.973,.266,.024,.407,j===1?shade(blue,.57):walnut);
    ticket(x,1.168+j*.101,-4.775,.92);
  }
  f.mark('parts drawers',-2.544,-4.934,1.143);
  // Short manual duplicator. The right-hand cutter and left-hand follower
  // register to separate jaws on the same sliding carriage.
  const cx=-3.336,cz=-3.227,deck=.979;
  b(cx,deck,cz,.602,.011,.558,ink,linen);
  for(const q of [-1,1])for(const r of [-1,1])cylinder(cx+.156*q,.99,cz+.15*r,.051,.024,ink,metal);
  b(cx,1.014,cz,.38,.054,.409,red,metal);
  b(cx,1.068,cz-.092,.349,.204,.182,red,metal);
  for(const q of [-1,1]){
    b(cx+.161*q,1.068,cz+.083,.052,.087,.208,red,metal);
    b(cx+.161*q,1.155,cz+.028,.048,.049,.123,red,metal);
    b(cx+.161*q,1.018,cz+.205,.046,.024,.006,cream,metal);
    disc(cx+q*.162,1.127,cz+.142,.036,.059,mist,metal,pi/2);
    disc(cx+.174*q,1.23,cz-.076,.067,.019,ink,metal,pi/2);
    for(let j=0;j<6;j++)b(cx+.175*q,1.111+j*.013,cz-.089,.004,.005,.118,ink,metal,34);
  }
  b(cx,1.069,cz+.104,.26,.007,.178,steel,metal);
  disc(cx,1.127,cz+.142,.019,.298,mist,metal,pi/2);
  b(cx,1.112,cz+.131,.226,.047,.082,mist,metal);
  for(const q of [-1,1]){
    const x=cx+.077*q;
    b(x,1.159,cz+.112,.061,.032,.085,ink,metal);
    b(x,1.191,cz+.086,.014,.005,.101,gold,brass);
    cylinder(x,1.191,cz+.143,.041,.005,gold);
    cylinder(x,1.196,cz+.144,.019,.0012,ink,metal);
    b(x,1.196,cz+.098,.06,.022,.071,steel,metal);
    cylinder(x,1.218,cz+.099,.021,.025,mist,metal);
    cylinder(x,1.243,cz+.099,.039,.021,ink,metal);
    b(x,1.264,cz+.099,.014,.037,.038,mist,metal);
    disc(x,1.3,cz+.099,.039,.019,mist,metal,pi/2);
  }
  const cutter=cx+.077;
  disc(cutter,1.245,cz+.018,.112,.022,gold,brass,pi/2);
  disc(cutter,1.245,cz+.018,.046,.041,steel,metal,pi/2);
  disc(cutter,1.245,cz+.018,.022,.058,mist,metal,pi/2);
  b(cx-.077,1.2,cz+.012,.022,.052,.06,mist,metal);
  b(cx-.077,1.191,cz+.037,.012,.018,.018,ink,metal);
  part('millHood',cx,1.237,cz+.002,mist);
  part('millLever',cx,1.134,cz+.163,mist);
  b(cx,1.323,cz-.024,.251,.003,.063,ink,linen);
  for(let i=0;i<3;i++){
    const x=cx-.077+i*.069,z=cz-.028;
    cylinder(x,1.326,z,.036,.004,i===1?rust:gold);
    cylinder(x,1.33,z,.015,.001,ink,metal);
    b(x+.031,1.326,z,.038,.004,.013,gold,brass);
  }
  f.mark('key duplicator',cx,cz,1.242);

  // Sample blanks hanging by their bows on a freestanding stock card.
  b(-3.796,deck,-3.241,.224,.026,.227,walnut);
  b(-3.796,deck+.026,-3.282,.206,.314,.021,shade(walnut,.6));
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    if(i===2&&j===0)continue;
    const x=-3.868+i*.048,y=1.117+j*.129,c=[gold,mist,gold,bronze][(i+j)%4];
    b(x,y+.004,-3.254,.007,.007,.043,steel,metal,36);
    part('millBlank',x,y,-3.245,c,brass);
  }
  ticket(-3.796,1.27,-3.27,.9);

  // The receipt and wrapping area. Cord passes down both sides of the parcel.
  b(-2.55,.979,-3.197,.738,.009,.527,blue,linen);
  b(-2.634,.988,-3.159,.392,.121,.249,shade(honey,1.24),linen);
  b(-2.634,1.108,-3.159,.006,.005,.255,paper,linen);
  b(-2.634,1.109,-3.159,.397,.005,.005,paper,linen);
  for(const q of [-1,1]){
    b(-2.634+.197*q,.988,-3.159,.004,.122,.005,paper,linen);
    b(-2.634,.988,-3.159+.125*q,.006,.121,.004,paper,linen);
  }
  part('millTwine',-2.634,1.114,-3.159,paper,linen);
  ticket(-2.721,1.044,-3.033);
  // Jute spool on a weighted cast-iron base.
  const sx=-2.288,sz=-3.346;
  cylinder(sx,.988,sz,.147,.022,ink,metal);
  cylinder(sx,1.01,sz,.123,.011,walnut,wood);
  cylinder(sx,1.021,sz,.108,.121,paper,linen);
  for(let j=0;j<8;j++)cylinder(sx,1.024+j*.015,sz,.112,.005,cream,linen);
  cylinder(sx,1.142,sz,.123,.01,walnut,wood);
  cylinder(sx,1.152,sz,.032,.026,gold);
  // Order pad with a push stamp.
  b(-2.303,.988,-3.035,.154,.021,.166,paper,linen);
  b(-2.303,1.009,-3.09,.158,.005,.024,red,linen);
  b(-2.27,1.014,-3.01,.064,.019,.043,walnut);
  b(-2.27,1.009,-3.01,.067,.005,.046,red,metal);
  cylinder(-2.27,1.033,-3.01,.021,.042,walnut,wood);
  cylinder(-2.27,1.075,-3.01,.043,.027,walnut,wood);
  const till=-1.603;
  b(till,.979,-3.253,.436,.022,.436,ink,metal);
  b(till,1.001,-3.253,.451,.084,.46,cream,metal);
  b(till,1.005,-3.486,.415,.066,.01,ink,metal);
  b(till,1.009,-3.493,.405,.058,.014,steel,metal);
  b(till,1.085,-3.195,.427,.065,.31,cream,metal);
  b(till,1.15,-3.144,.416,.089,.188,cream,metal);
  b(till,1.239,-3.146,.398,.021,.159,walnut);
  b(till,1.163,-3.049,.305,.065,.007,bronze,brass);
  ticket(till,1.171,-3.044);
  // Cashier keys behind the printer.
  b(till,1.15,-3.293,.378,.009,.094,steel,metal);
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)
    b(till-.16+i*.04,1.159,-3.263-.031*j,.035,.012,.026,i===8?red:i<2?ink:paper,metal,32);
  b(till-.121,1.26,-3.157,.117,.004,.017,ink,metal);
  part('millReceipt',till-.121,1.263,-3.157,paper,linen);
  b(till+.094,1.26,-3.157,.044,.141,.039,ink,metal);
  b(till+.094,1.361,-3.157,.238,.112,.049,steel,metal);
  b(till+.094,1.368,-3.13,.221,.098,.011,ink,metal);
  part('millAmount',till+.094,1.39,-3.124,[.422,.841,.633],metal);
  f.mark('repair ticket register',till,-3.157,1.245);
  // Brass bench bell on its stepped base and steel press.
  cylinder(-1.907,.979,-2.934,.146,.014,ink,metal);
  cylinder(-1.907,.993,-2.934,.126,.009,bronze);
  K.emit('dome',-1.907,1.002,-2.934,.121,.052,.121,gold,brass,0,.45,36);
  cylinder(-1.907,1.052,-2.934,.016,.024,mist,metal);
  cylinder(-1.907,1.076,-2.934,.032,.007,gold);
}
