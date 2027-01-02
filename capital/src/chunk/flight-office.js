// Flight mount workshop reception. Cast pivot frames and inclined timber
// board after Darnay's draughting table. Wing rib bays, wire bracing, spar
// stations and sections after the Science Museum's Wright drawing.
// https://www.selency.nl/p/EYZ8TDWW/drawing-table-of-architect-darnay-1920
// https://collection.sciencemuseumgroup.org.uk/documents/aa110135771
// Original, fictional tracing. All dimensions estimated in metres.
import {MESH,lay} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {metal,wood,brass,linen,china,bronze,ink,walnut,paper,honey,steel,shade} from './room-kit.js';

const {cos,sin,PI}=Math, black=[.014,.021,.022],enamel=[.026,.116,.111],
  mint=[.161,.501,.475],pale=[.912,.861,.725],pewter=[.381,.42,.431],
  navy=[.016,.071,.117],wine=[.35,.048,.028],gold=[.692,.409,.108];
const centre=4.28,along=5.11,height=1.137,angle=.537;
const sample=(n,fn)=>Array.from({length:n},(_,j)=>fn(j*PI*2/n,j));
function profile(F,P,n=12){
  const rows=P.map(([r,y])=>sample(n,t=>[r*sin(t),y,r*cos(t)]));
  for(let j=1;j<P.length;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,A=rows[j-1],B=rows[j],t=(i+.5)*PI*2/n,dy=P[j][1]-P[j-1][1];
    quad(F,[A[i],A[k],B[k],B[i]],[sin(t)*dy,P[j-1][0]-P[j][0],cos(t)*dy]);
  }
  for(const j of [0,P.length-1]){
    const A=rows[j];
    for(let i=2;i<n;i++)quad(F,[A[0],A[i-1],A[i],A[i]],[0,j===0?-1:1,0]);
  }
}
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
  lay('inAeroDesk'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1){
  const {o,d}=fixtures.get(id);
  K.emit('inAeroDesk'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,.615,62);
}
// Print lines on front of the translucent plan. Horizontal axis follows
// the span. The lower gutters hold a rib section and two detail callouts.
function print(F){
  const line=(a,b,c,d,w=.003,z=.061)=>{
    const l=Math.hypot(c-a,d-b),x=w*.5*(d-b)/l,y=w*.5*(a-c)/l;
    quad(F,[[a+x,b+y,z],[a-x,b-y,z],[c-x,d-y,z],[c+x,d+y,z]],[0,0,1]);
  };
  const path=(P,w,z)=>P.slice(1).forEach((p,j)=>line(...P[j],...p,w,z));
  const rect=(x,y,w,h,t)=>path([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],t);
  rect(-.757,-.404,1.514,.807,.004);
  rect(-.744,-.392,1.489,.783,.0017);
  // A tapering starboard wing with a rounded plywood tip.
  const lower=x=>-.098+(x+.668)*.078;
  const upper=x=>.323-(x+.668)*.041;
  const rib=(x,v)=>lower(x)+(upper(x)-lower(x))*v;
  path([[-.668,lower(-.668)],[.576,lower(.576)],[.632,.026],[.664,.068],
    [.68,.157],[.657,.223],[.617,.253],[.576,upper(.576)],[-.668,upper(-.668)],[-.668,lower(-.668)]],.006);
  for(let i=1;i<=20;i++){
    const x=-.668+i*.0622;
    line(x,lower(x),x,upper(x),.0037);
    line(x+.007,lower(x),x+.007,upper(x),.0018);
    line(x,.342,x,.356,.002);
  }
  for(const v of [.207,.251,.716,.746])line(-.668,rib(-.668,v),.628,rib(.628,v),.004,.0612);
  for(let j=0;j<5;j++){
    const x=-.668+j*.2488,u=x+.2488;
    for(const [a,b] of [[.251,.716],[.716,.251]])line(x,rib(x,a),u,rib(u,b),.0026,.0614);
  }
  line(-.668,.349,.576,.349,.002);
  line(-.668,-.119,.576,-.119,.002);
  for(const x of [-.668,.576])line(x,-.132,x,lower(x),.002);
  for(let i=0;i<2;i++){
    const x=-.675+i*.462,y=-.286;
    const section=[[0,0],[.014,.035],[.066,.066],[.151,.067],[.241,.054],[.39,-.006],[.151,.011],[.032,-.012],[0,0]];
    path(section.map(([a,b])=>[x+a,y+b*(1-i*.26)]),.0038);
    rect(x+.059,y,.021,.046,.003);
    rect(x+.186,y+.015,.016,.027,.003);
    line(x-.013,y-.039,x+.397,y-.039,.0016);
  }
  rect(.269,-.39,.476,.192,.003);
  for(let i=0;i<4;i++)line(.27,-.233-i*.037,.743,-.233-i*.037,.002);
  line(.563,-.39,.563,-.199,.002);
  for(let i=0;i<4;i++){
    line(.297,-.215-i*.037,.496-i*.023,-.215-i*.037,.006);
    line(.594,-.215-i*.037,.668+i*.015,-.215-i*.037,.006);
  }
}
function shapes(){
  if(MESH.inAeroDeskOak)return;
  const oak=[],frame=[],glass=[],sheet=[],dye=[],ruler=[],steelwork=[],rim=[],inkwell=[];
  box(oak,-1.045,-.571,-.051,1.045,.571,.029);
  box(frame,-.89,-.486,.029,.89,.486,.046);
  box(glass,-.876,-.476,.046,.876,.475,.054);
  box(sheet,-.798,-.444,.054,.794,.436,.059);
  print(dye);
  // Sliding straightedge, clamps, bevel square and tensioned parallel wires.
  for(const side of [-1,1]){
    const p=side*.917;
    box(ruler,p-.013,-.559,.029,p+.013,.552,.06);
    box(steelwork,p-.038,-.364,.036,p+.038,-.289,.095);
    for(const t of [-.439,.424])box(ruler,side*.753-.048,t-.019,.059,side*.753+.048,t+.019,.073);
    tube(steelwork,[[p,.542,.079],[p,-.536,.079]],.003);
    for(const t of [.526,-.529])box(ruler,p-.028,t-.016,.03,p+.028,t+.016,.086);
  }
  box(steelwork,-.957,-.547,.028,.961,-.524,.103);
  box(ruler,-.93,-.359,.075,.927,-.333,.092);
  for(let i=0;i<80;i++)box(frame,-.81+i*.02,-.355,.092,-.807+i*.02,i%5?-.349:-.339,.094);
  tube(ruler,[[-.534,-.516,.077],[.112,-.516,.077]],.008);
  tube(frame,[[-.527,-.496,.067],[-.152,-.496,.067]],.009);
  tube(ruler,[[.801,.097,.065],[.801,-.167,.065],[.511,-.167,.065],[.801,.097,.065]],.009,6,true);
  for(const [k,F] of Object.entries({Oak:oak,Frame:frame,Light:glass,Sheet:sheet,Drawing:dye,Tools:ruler,Fittings:steelwork})){
    const turn=([u,t,n])=>[t*cos(angle)-n*sin(angle),t*sin(angle)+n*cos(angle),u];
    for(const face of F){face.P=face.P.map(turn);face.N=face.N.map(turn);}
    part(k,F);
  }
  // Cast A-frame and curved, slotted pitch quadrant.
  for(const s of [-1,1]){
    tube(rim,[[0,.993,s*.695],[s*.372,.081,s*.695]],.036);
    tube(rim,[[0,.993,s*.695],[-s*.372,.081,s*.695]],.036);
    tube(rim,[[0,.634,s*.695],[0,1.103,s*.695]],.041);
    tube(rim,[[.311,.22,s*.695],[-.311,.22,s*.695]],.016);
    const c=t=>[.256*sin(t),1.043-.256*cos(t),s*.712];
    tube(rim,Array.from({length:17},(_,j)=>c(-1+j*.137)),.02);
    for(const a of [-1,1.19])tube(rim,[c(a),[0,1.065,s*.711]],.026);
  }
  tube(rim,[[0,1.036,-.777],[0,1.036,.777]],.034);
  tube(rim,[[-.285,.229,-.694],[-.285,.229,.694]],.023);
  part('Stand',rim);
  profile(inkwell,[[.033,0],[.042,.012],[.04,.036],[.024,.057],[.021,.078],[.024,.089]],12);
  part('Ink',inkwell);
}

function table(K){
  const {b,cyl}=K;
  for(const [id,c,m] of [['Oak',honey,wood],['Frame',enamel,metal],['Light',[1.685,1.343,.819],china],
    ['Sheet',[.951,.798,.49],linen],['Drawing',navy,linen],['Tools',gold,brass],['Fittings',pewter,metal]]){
    put(K,id,centre,height,along,c,m);
  }
  put(K,'Stand',centre,0,along,black);
  for(const d of [-1,1]){
    const z=along+.695*d;
    b(centre,.044,z,.862,.064,.088,enamel,metal);
    for(const q of [-1,1]){
      cyl(centre+.369*q,0,z,.153,.052,black);
      cyl(centre+.369*q,.052,z,.122,.029,bronze,brass);
    }
    b(centre,.991,z,.317,.101,.104,black,metal);
    K.emit('disc',centre,.956,z+.082*d,.16,.16,.034,gold,brass);
    K.emit('disc',centre,.996,z+.109*d,.082,.082,.021,black,metal);
  }
  // Swivelling drafting stool pulled aside, preserving a clear close view.
  const x=3.072,z=6.212;
  cyl(x,0,z,.39,.043,black);cyl(x,.043,z,.163,.048,enamel);
  cyl(x,.091,z,.059,.461,pewter);cyl(x,.552,z,.217,.046,gold,brass);
  K.emit('inHoop',x,.213,z,.332,.019,.332,bronze,brass);
  b(x,.216,z,.311,.012,.013,steel,metal);
  b(x,.219,z,.016,.013,.308,steel,metal);
  cyl(x,.598,z,.396,.057,walnut,wood);
  cyl(x,.655,z,.382,.043,wine,linen);
}
function station(K){
  const {b,cyl}=K,x=2.94,z=2.567;
  b(x,0,z,.597,.071,1.637,black,metal);
  b(x,.071,z,.611,.835,1.746,walnut);
  b(x,.906,z,.723,.059,1.845,honey);
  b(x-.363,.907,z,.015,.033,1.83,bronze,brass);
  b(x-.324,.218,z,.043,.58,1.575,enamel,metal);
  for(const d of [-1,1]){
    b(x-.335,.114,z+d*.834,.046,.774,.026,bronze,brass);
    b(x-.352,.211,z+d*.78,.014,.593,.019,gold,brass);
    b(x-.357,.192,z+d*.555,.016,.624,.018,bronze,brass);
    for(let i=0;i<6;i++)b(x-.351,.256,z+d*(.59+i*.031),.015,.51,.009,bronze,brass);
    for(let j=0;j<4;j++){
      const y=.125+j*.18,v=z+d*.427;
      b(x+.319,y,v,.037,.167,.815,honey);
      b(x+.349,y+.07,v,.036,.036,.181,gold,brass);
      b(x+.339,y+.024,v,.012,.029,.104,paper,linen);
    }
  }
  for(const y of [.203,.807])b(x-.349,y,z,.031,.017,1.555,gold,brass);
  // Inlaid winged cartouche, a brass rosette above four tapered vanes.
  K.emit('disc',x-.362,.344,z,.323,.323,.034,gold,brass,PI/2);
  K.emit('disc',x-.384,.381,z,.25,.25,.024,wine,metal,PI/2);
  K.emit('disc',x-.398,.467,z,.077,.077,.022,gold,brass,PI/2);
  for(const d of [-1,1])for(let i=0;i<4;i++){
    const len=.331-.046*i;
    b(x-.353,.557-.047*i,z+d*(.164+len/2),.018,.031,len,gold,brass);
  }
  // Survey tablet at the edge and the conservator's paper register.
  b(x,.965,z-.469,.457,.033,.504,ink,metal);
  b(x-.043,.998,z-.469,.261,.007,.428,navy,china);
  b(x-.029,1.005,z-.478,.004,.003,.389,mint,china);
  b(x-.029,1.006,z-.472,.216,.0034,.005,mint,china);
  for(let i=0;i<15;i++){
    const t=(i-7)/7;
    b(x-.027+.043*t,1.008,z-.471+.021*t*7,.019+.114*(1-t*t),.004,.0035,pale,china);
  }
  for(let i=0;i<6;i++){
    const v=z-.646+.07*i;
    cyl(x+.159,.998,v,.049,.011,pewter);
    cyl(x+.159,1.009,v,.041,.009,i===4?wine:i===0?mint:enamel,china);
  }
  b(x,.965,z+.102,.492,.035,.479,wine,linen);
  for(const p of [-1,1]){
    b(x,1,z+.102+p*.115,.472,.023,.217,paper,linen);
    for(let j=0;j<11;j++)b(x+.189-.036*j,1.023,z+.102+p*.115,.004,.002,.163-.022*(j%4),ink,linen);
  }
  put(K,'Ink',x-.156,.965,z+.544,navy,china);
  cyl(x-.156,1.054,z+.544,.056,.023,bronze,brass);
  for(let i=0;i<3;i++)b(x-.137,.965,z+.685+i*.034,.234,.016,.015,i?walnut:gold,metal);
  // Rolled plans tied with fabric bands, in a leather chart canister.
  cyl(x,.965,z+.61,.065,.015,black);
  cyl(x,.98,z+.61,.041,.182,bronze,brass);
  cyl(x,1.162,z+.61,.061,.015,gold,brass);
  for(let i=0;i<3;i++){
    const u=x+.157,v=z+.487+i*.114;
    cyl(u,.965,v,.109,.109,enamel);
    cyl(u,1.074,v,.098,.171+i*.042,pale,linen);
    cyl(u,1.16,v,.099,.04,[wine,bronze,enamel][i],linen);
    cyl(u,1.245+i*.042,v,.064,.003,ink,linen);
  }
}
function archive(K){
  const {b,cyl}=K,x=5.89,z=2.716;
  b(x+.231,.067,z,.042,1.98,2.294,walnut);
  for(const d of [-1,1]){
    b(x,0,z+d*1.112,.491,2.052,.057,walnut);
    b(x-.249,.013,z+d*1.112,.019,2.015,.025,bronze,brass);
  }
  for(let j=0;j<6;j++){
    const h=.068+j*.389;
    b(x,h,z,.481,.038,2.168,honey);
    b(x-.244,h+.007,z,.016,.021,2.16,bronze,brass);
    if(j===5)break;
    const y=h+.038;
    for(let i=0;i<5;i++){
      const u=z+(i-2)*.417;
      if((i+j*2)%3){
        const H=.198+(i%3)*.037,c=[enamel,ink,wine,walnut][(i+2*j)%4];
        b(x,y,u,.401,H,.372,c,linen);
        b(x,y+H,u,.412,.036,.388,shade(c,1.36),linen);
        b(x-.21,y+.053,u,.024,.093,.157,bronze,brass);
        b(x-.224,y+.066,u,.007,.067,.135,paper,linen);
        b(x-.23,y+.091,u,.006,.012,.081,ink,linen);
      }else{
        for(let k=0;k<3;k++){
          const v=u+(k-1)*.123;
          cyl(x,y,v,.113,.301-.032*k,paper,linen);
          cyl(x,y+.126,v,.117,.061,j%2?wine:enamel,linen);
          cyl(x,y+.301-.032*k,v,.089,.003,ink,linen);
        }
      }
    }
  }
}
export function flightOffice(K,f){
  shapes();table(K);station(K);archive(K);
  f.mark('wing tracing',centre-.034,along,height+.057);
  f.mark('mount reception',2.94,2.567,.966);
  f.mark('flight records',5.646,2.716,1.26);
}
