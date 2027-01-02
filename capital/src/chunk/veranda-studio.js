// The upstairs right sash faces the neighbouring repair shop. The curved
// console and the glass are independent so the shutter still reads outside.
import {MESH,lay} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {metal,brass,stone,wood,plaster,linen,china,glow,bronze,walnut,honey,paper,ink,shade,steel} from './room-kit.js';
const {sin,cos,PI}=Math;
const blue=[.024,.084,.156],felt=[.105,.237,.262],cream=[.737,.644,.489],
  dark=[.016,.024,.033],clay=[.537,.131,.057],saffron=[.749,.356,.042],
  mint=[.228,.941,.829],glacier=[.321,.613,.78],opal=[.873,.856,.687];

function profiles(){
  if(MESH.inMillSeat)return;
  const shell=[],edge=[],grid=[],screen=[],copper=[],route=[],rim=[],sticks=[];
  const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const arc=(a,t)=>{
    const q=2.97*(a-.5),d=.324+.028*t-.042*sin(t*PI),v=.167+.451*t+.095*sin(a*PI);
    return [-.268-d*cos(q),v,d*sin(q)];
  };
  const cloth=row(9,t=>row(32,a=>arc(a,t)));
  skin(shell,cloth,cloth.map(r=>[-.256,r[16][1],0]),false);
  for(const p of shell.slice())shell.push({P:p.P.slice().reverse(),N:p.N.slice().reverse().map(n=>n.map(k=>-k))});
  for(const i of [0,9])tube(edge,cloth[i],.012,7);
  for(const j of [0,32])tube(edge,cloth.map(r=>r[j]),.012,7);
  for(let j=0;j<5;j++){
    const a=.4*PI*j;
    tube(rim,[[0,.116,0],[-.19*cos(a),.098,.19*sin(a)],[-.293*cos(a),.075,.293*sin(a)]],.019,7);
  }
  // Curved enamel fascia and a raised schematic in the same cylindrical
  // coordinates. No flat decals or separate screen render targets.
  const p=(u,v,w=0)=>[1.343*(cos(u/1.343)-1)-w,v,u];
  const band=(l,r,b,t,w,A,n)=>{
    for(let j=0;j<n;j++){
      const a=l+(r-l)*j/n,c=l+(r-l)*(j+1)/n;
      quad(A,[p(a,b,w),p(a,t,w),p(c,t,w),p(c,b,w)],[-1,0,0]);
    }
  };
  band(-.601,.601,0,.421,0,screen,22);
  for(const q of screen.slice())
    screen.push({P:q.P.map(([x,y,z])=>[x+.024,y,z]).reverse(),N:q.N.map(n=>n.map(k=>-k)).reverse()});
  for(const y of [0,.421])for(let i=0;i<22;i++){
    const a=-.601+i*1.202/22,b=a+1.202/22;
    quad(screen,[p(a,y),p(b,y),p(b,y,-.024),p(a,y,-.024)],[0,y?1:-1,0]);
  }
  for(const y of [.004,.416])tube(copper,row(24,s=>p(1.2*s-.6,y)),.009,7);
  for(const q of [-1,1])tube(copper,[p(.6*q,.003),p(.6*q,.416)],.01,7);
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    const a=-.391+i*.107+(.021*cos(j*3)),b=.041+.056*j;
    if((i===4&&j>2)||(i===2&&j<3))continue;
    band(a,a+.059+.022*cos(i*6+j*3),b,b+.038,.004,grid,3);
  }
  const link=(a,b)=>tube(route,row(11,k=>p(a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1]),.013)),.004,6);
  const pin=[[-.355,.194],[-.108,.194],[-.108,.252],[.119,.252],[.119,.307],[.349,.307]];
  pin.forEach((q,i)=>{if(i)link(pin[i-1],q);});
  for(const [u,v] of [pin[0],pin.at(-1)]){
    tube(route,row(18,k=>p(u+.019*cos(k*2*PI),v+.019*sin(k*2*PI),.014)),.003,5);
  }
  for(const q of [-1,1]){
    for(let j=0;j<13;j++){
      const a=q*.497,b=.056+j*.025;
      band(a-.045,a-.034+.074*(.5+.5*cos(j*1.247+q)),b,b+.011,.006,j<3?route:grid,3);
    }
  }
  for(let i=0;i<2;i++){
    const z=(i-.5)*.396;
    tube(sticks,[[0,0,z],[-.011,.088,z],[-.029,.12,z],[-.014,.187,z]],.021,9);
    tube(sticks,[[-.032,.163,z],[-.026,.193,z],[-.016,.196,z+.04]],.026,10);
  }
  for(const [n,F] of Object.entries({Seat:shell,Welt:edge,Castors:rim,Grid:grid,Glass:screen,Bead:copper,Route:route,Sticks:sticks}))
    lay('inMill'+n,F);
}
export function studio(K,f,L,D){
  profiles();
  const {b,cyl,emit,lit}=K,R=L/2-.2,z=-.205*D,X=R-.475,A=-PI/2;
  const mount=(id,x,y,v,c,m,e=.323)=>emit('inMill'+id,x,y,v,1,1,1,c,m,0,e,42);
  // Oiled desk edge with a recessed felt work surface.
  for(const s of [-1,1]){
    const v=z+s*.877;
    b(X,.031,v,.689,.053,.086,blue,metal);
    b(X+.033,.083,v,.11,.637,.061,blue,metal);
    b(X,.673,v,.625,.054,.091,bronze,brass);
    b(X,.706,v,.748,.019,.109,walnut);
  }
  b(X,.724,z,.786,.054,1.958,honey);
  b(X-.394,.735,z,.017,.03,1.933,bronze,brass);
  b(X-.071,.778,z,.584,.009,1.149,felt,linen);
  b(X+.214,.787,z,.186,.024,.413,dark,metal);
  b(X+.253,.804,z,.051,.462,.111,steel,metal);
  for(const [id,c,m,e] of [['Bead',bronze,brass],['Glass',dark,metal],['Grid',[.105,.392,.461],glow,.874],['Route',mint,glow,1.68]])
    mount(id,X+.199,1.042,z,c,m,e);
  // Two manual sticks, thumb rockers, dial and equipment status lamps.
  b(X-.158,.787,z,.323,.033,.708,blue,metal);
  for(const q of [-1,1]){
    const v=z+q*.198;
    cyl(X-.143,.82,v,.133,.026,ink);cyl(X-.143,.845,v,.108,.009,bronze,brass);
    b(X-.143,1.02,v,.022,.009,.029,q<0?saffron:clay);
    for(let j=0;j<3;j++){
      const a=X-.248+.094*j;
      b(a,.822,z+.308*q,.053,.013,.034,j===1?clay:steel,metal);
      lit(a,.836,z+.308*q,.033,.004,.012,j===0?saffron:mint,1.162);
    }
  }
  mount('Sticks',X-.143,.846,z,ink,metal);
  b(X-.159,.824,z,.267,.005,.171,ink,metal);
  for(let i=0;i<7;i++){
    const t=.105+.076*cos(i*.874);
    lit(X-.253+t*.5,.831,z-.06+i*.019,t,.004,.009,i>4?mint:glacier,1.754);
  }
  for(const q of [-1,1]){
    b(X+.171,.779,z+.712*q,.182,.242,.132,blue,metal);
    for(const y of [.851,.956])emit('disc',X+.076,y-.044,z+.712*q,.094,.094,.023,ink,metal,A);
    for(const y of [.851,.956])emit('disc',X+.061,y-.018,z+.712*q,.036,.036,.018,bronze,metal,A);
  }
  // Parked chair leaves the aisle to the bathroom and storage unobstructed.
  const chair=R-.924;
  mount('Castors',chair,0,z,steel,metal);
  for(let i=0;i<5;i++)cyl(chair-.287*cos(i*PI*.4),.003,z+.287*sin(i*PI*.4),.059,.064,ink);
  cyl(chair,.109,z,.087,.275,blue);cyl(chair,.351,z,.298,.058,bronze,brass);
  emit('inSeat',chair,.401,z,.552,.106,.606,clay,linen);
  mount('Seat',chair+.294,.307,z,clay,linen);mount('Welt',chair+.294,.308,z,cream,linen);
  K.mug(X-.153,.779,z+.773,blue);
  // Matching claim slip and the removed scoring handle.
  b(X-.132,.779,z-.758,.369,.009,.22,paper,linen,.066);
  for(let i=0;i<5;i++)b(X-.212+i*.025,.789,z-.737,.004,.003,i===3?.073:.122,blue);
  b(X-.022,.789,z-.746,.034,.021,.325,walnut);
  b(X-.022,.787,z-.568,.049,.036,.072,steel,metal);
  cyl(X-.021,.824,z-.55,.049,.009,bronze,brass);
  b(X-.023,.802,z-.804,.041,.022,.132,clay);
  f.mark('pilot desk',X-.154,z,.847);f.mark('repair ticket',X-.195,z-.756,.792);
  // The cabinet fits between the bright side window and the wet wall.
  const v=-.411*D-.413,face=R-.562;
  b(R-.267,.035,v,.445,.842,1.716,walnut);
  b(R-.295,.862,v,.571,.067,1.799,honey);
  for(let j=0;j<3;j++){
    const a=v-.555+.555*j;
    b(face+.044,.104,a,.069,.676,.547,blue);
    b(face+.001,.449,a,.032,.033,.189,bronze,brass);
    b(face+.004,.679,a,.024,.059,.143,cream,linen);
    for(let k=0;k<3;k++)b(face-.01,.712,a-.025+.027*k,.007,.018,.017,ink,metal);
  }
  const bank=v+.337;
  b(R-.321,.929,bank,.415,.088,.842,ink,metal);
  for(let j=0;j<4;j++){
    const a=bank-.301+j*.201;
    b(R-.302,1.017,a,.301,.23,.169,j===2?clay:blue,metal);
    b(R-.302,1.247,a,.306,.031,.175,ink,metal);
    for(let k=0;k<4;k++)lit(R-.457,1.083+k*.031,a,.008,.013,.091,k>j&&j!==2?saffron:mint,.994);
    for(const q of [-1,1])cyl(R-.283+q*.063,1.277,a,.037,.021,bronze,brass);
  }
  K.plant(R-.284,.929,v-.574,.579,teal);
  // Two labelled gauge rails and the vacant hooks for the tool away
  // for repair. The shallow shelf hangs off the same slatted back.
  b(R-.046,1.423,v,.066,.906,1.568,walnut);
  for(let j=0;j<16;j++)b(R-.092,1.434,v-.727+j*.097,.037,.881,.084,honey);
  for(const y of [1.574,2.067]){
    b(R-.126,y,v,.044,.043,1.469,ink,metal);
    for(let j=0;j<7;j++)b(R-.173,y+.007,v-.634+j*.207,.079,.055,.017,bronze,brass);
  }
  for(let j=0;j<5;j++){
    const w=v-.427+.207*j,h=.234+j*.033;
    b(R-.214,2.107-h,w,.026,h,.033,steel,metal);
    cyl(R-.217,2.091-h,w,.055,h*.47,j%2?clay:blue,wood);
    b(R-.226,2.066,w,.038,.065,.143,ink,metal);
  }
  b(R-.189,1.463,v+.126,.195,.035,1.238,blue);
  for(let j=0;j<4;j++)b(R-.177,1.5,v-.369+.285*j,.144,.086,.236,[clay,cream,felt,blue][j],wood);
  // Short fronts keep the rig visible in the shallow supply bins.
  for(let j=0;j<4;j++)b(R-.256,1.524,v-.369+.285*j,.026,.043,.092,paper,linen);
  for(let j=0;j<7;j++){
    const x=R-1.741+(j-3)*.197;
    b(x,0,z-.588,.196,.009,2.456,shade(felt,j%2?.789:.981),linen);
    for(const q of [-1,1])b(x,.009,z-.588+q*1.142,.195,.003,.038,cream,linen);
  }
  K.pendant(.297*L,2.247,-.327*D,2.878,0);
  f.mark('charging cabinet',R-.456,bank,1.064);
}
const teal=[.027,.179,.135];
