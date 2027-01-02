// The Square post room. Opening heights, case widths and hardware here
// are original metric estimates, with the old desks still in use alongside
// a modern parcel line. Sources for arrangement and details:
// Finnish postal museum, labelled cases and bags beneath the shelf
// https://www.viestintuojat.fi/
// https://b.micr.io/KdDGn/assets/b3e1dd03-6cfe-4d8c-a84b-2a339d51abe1.jpg
// Chelmsford sorting office, bright sling carts with low steel bases
// https://www.bloomberg.com/news/articles/2022-06-04/post-office-workers-launch-fresh-strike-in-pay-dispute
// Roller pitch, taped-up cartons, folded steel rails and supports
// https://www.beumergroup.com/products-systems/logistics-systems/parcel-belt-conveyor/
// https://www.damon-group.com.au/products/carton-conveyor-systems/belt-driven-roller-conveyors
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin,box} from './under-base.js';
import {wood,metal,brass,linen,china,steel,bronze,ink,paper,shade,walnut,honey} from './room-kit.js';
import {crewMark} from './crew-carrier.js';

const {PI,sin,cos}=Math, gold=[.683,.414,.125],dark=[.071,.026,.008],oat=[.524,.398,.252],
  vermilion=[.624,.044,.019],enamel=[.019,.094,.077],pale=[.882,.856,.751],ochre=[.959,.456,.034],
  kraft=[.558,.328,.134],rubber=[.016,.018,.021],lagoon=[.013,.208,.236],tin=[.391,.44,.445];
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
  lay('inPostSort'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1){
  const {o,d}=fixtures.get(id);
  K.emit('inPostSort'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,.615,62);
}
// Eighteen labeled routes. Batch the small brass number plates, every
// partition, the index slips and the varying stacks of letters by finish.
const routePitch=.269;
function casework(){
  const parts=[[],[],[],[],[],[],[],[]], [oak,brasswork,index,gilt]=parts;
  const digits=['1110111','0010010','1011101','1011011','0111010',
    '1101011','1101111','1010010','1111111','1111011'];
  let seed=384;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<18;j++){
    const cx=(j-8.5)*routePitch+(j<9?-.025:.025);
    for(const [s,num] of [[-1,Math.floor((j+1)/10)],[1,(j+1)%10]]){
      const x=cx+s*.032;
      digits[num].split('').forEach((bit,i)=>{
        if(bit==='0')return;
        const y=2.406+.047*(i===0?1:i===3?0:i===6?-1:i<3?.5:-.5);
        if(i%3===0)box(gilt,x-.024,y-.005,-6.499,x+.024,y+.005,-6.488);
        else {
          const q=x+(i%3===1?-.019:.019);
          box(gilt,q-.005,y-.018,-6.499,q+.005,y+.018,-6.488);
        }
      });
    }
    for(let i=0;i<7;i++){
      const y=.992+i*.189;
      box(oak,cx-.1345,y-.03,-6.913,cx+.1345,y,-6.548);
      if(j%9!==8)box(oak,cx+.129,y,-6.911,cx+.14,y+.159,-6.554);
      box(brasswork,cx-.082,y-.029,-6.548,cx+.082,y-.001,-6.537);
      box(index,cx-.077,y-.025,-6.537,cx+.077,y-.005,-6.535);
      if(rand()<.245)continue;
      let h=y;
      const n=1+Math.floor(6*rand()),shift=(rand()-.5)*.028;
      for(let k=0;k<n;k++){
        const w=.088+rand()*.018,z=-6.596+rand()*.097,x=cx+shift+.013*(rand()-.5);
        const H=h+.006+.017*rand();
        box(parts[rand()<.2?6+(j%2):4+(k%2)],x-w,h,z-.153,x+w,H,z);
        h=H;
      }
    }
  }
  parts.forEach((p,i)=>part('Case'+i,p));
  const stamp=[],foot=[],seat=[];
  profile(stamp,[[.019,0],[.02,.007],[.01,.014],[.012,.047],[.02,.069],[.017,.081],[.012,.085]],12);
  profile(foot,[[.16,0],[.184,.007],[.173,.023],[.057,.048],[.037,.065],[.027,.36],
    [.039,.38],[.034,.413],[.024,.417],[.024,.567],[.113,.592]],18);
  tube(foot,sample(19,t=>[.152*sin(t),.206,.152*cos(t)]).concat([[0,.206,.152]]),.012,8,true);
  for(let i=0;i<4;i++)tube(foot,[[0,.206,0],[.152*sin(i*PI/2),.206,.152*cos(i*PI/2)]],.01);
  profile(seat,[[.143,.592],[.177,.602],[.183,.627],[.17,.641],[.127,.641],[.082,.635]],24);
  part('Stamp',stamp);part('Foot',foot);part('Seat',seat);
}
function desk(K){
  const {b,cyl}=K;
  for(const x of [-4.4155,-1.9445]){
    b(x,.877,-6.453,2.468,.077,.975,walnut);
    b(x,.94,-6.917,2.44,1.497,.036,dark);
    for(const u of [x-1.216,x+1.216]){
      b(u,.954,-6.706,.038,1.526,.452,walnut);
      b(u,.957,-6.47,.021,1.515,.024,bronze,brass);
      if(x>-3&&u<x)continue; // Centre post shared between both desks.
      const leg=Math.abs(u+3.18)<.05?-3.18:u;
      for(const z of [-6.844,-6.068]){
        b(leg,.055,z,.093,.822,.091,walnut);
        b(leg,0,z,.107,.061,.11,bronze,brass);
      }
    }
    b(x,.951,-6.727,2.385,.011,.344,honey);
    b(x,2.286,-6.71,2.393,.048,.407,honey);
    b(x,2.334,-6.691,2.393,.146,.386,enamel,metal);
    b(x,2.48,-6.703,2.467,.031,.471,bronze,brass);
    b(x,.753,-6.068,2.33,.124,.076,dark);
    b(x,.895,-5.965,2.46,.024,.013,bronze,brass);
    b(x,.166,-6.836,2.35,.11,.077,walnut);
    for(const side of [-1,1]){
      const u=x+side*.57;
      b(u,.76,-6.013,1.117,.11,.041,walnut);
      b(u,.781,-5.986,.204,.062,.014,bronze,brass);
      b(u,.79,-5.977,.188,.043,.006,paper,linen);
      b(u,.794,-5.965,.105,.022,.025,gold,brass);
    }
  }
  [shade(honey,.8),bronze,paper,gold,pale,shade(paper,.9),kraft,[.382,.531,.58]].forEach((c,i)=>
    put(K,'Case'+i,-3.18,0,0,c,i===0?wood:i===1||i===3?brass:linen));
  for(const [x,z] of [[-3.935,-5.551],[-2.564,-5.889]]){
    put(K,'Foot',x,0,z,enamel);put(K,'Seat',x,0,z,honey,wood);
  }
  for(const [x,n] of [[-5.381,7],[-5.044,3],[-3.574,9],[-1.353,12],[-.993,6]]){
    b(x,.954,-6.244,.293,.015,.427,enamel,metal);
    for(const sign of [-1,1])b(x+.142*sign,.969,-6.245,.011,.08,.423,enamel,metal);
    let h=.969;
    for(let j=0;j<n;j++){
      const t=.007+(j%3)*.008;
      b(x+.012*sin(j),h,-6.212+.044*cos(j),.211,t,.142,[paper,pale,oat][j%3],linen,.099*cos(j));
      h+=t;
    }
  }
  for(const x of [-4.322,-1.952]){
    b(x,.954,-6.226,.702,.008,.451,enamel,linen);
    b(x+.231,.962,-6.334,.136,.023,.104,bronze,brass);
    b(x+.231,.985,-6.334,.128,.002,.097,ink,linen);
    for(const u of [x+.192,x+.266]){
      cyl(u,.962,-6.164,.057,.013,ink,metal);
      cyl(u,.975,-6.164,.054,.023,bronze,brass);
      put(K,'Stamp',u,.998,-6.164,u<x+.2?vermilion:walnut,wood);
    }
    for(let j=0;j<4;j++)b(x-.102,.962+j*.004,-6.276+.038*j,.22,.004,.114,pale,linen,-.334+.131*j);
    b(x-.023,.978,-6.192,.036,.002,.027,vermilion,linen);
    for(let j=0;j<3;j++)b(x-.119,.978,-6.158+j*.011,.079-j*.008,.002,.004,ink,linen,.06);
  }
}
// Sewn side gores, dropped centres between suspension hooks, contrasting
// woven bands. Inner skin follows the same folds and darkens inside the bag.
function sacks(){
  for(const cart of [false,true]){
    const outer=[],inner=[],trim=[],frame=[],name=cart?'Cart':'Sack';
    const rx=cart ? .371 : .283,rz=cart ? .513 : .263,base=cart ? .248 : .126,tall=cart ? .737 : .925;
    const rows=[[0,.69],[.046,.932],[.137,.991],[.419,1.009],[.68,.908],[.73,.913],
      [.753,.917],[.768,.921],[.918,.949],[.943,.979],[1,1]];
    const G=rows.map(([h,r])=>sample(32,t=>{
      const wav=sin(5*t+4*h)*.038+sin(11*t+h*7)*.048+sin(3*t+h)*.039;
      const coord=(q,d)=>Math.sign(q)*Math.pow(Math.abs(q),.56)*d*(r+wav*(1-h*.68));
      const dip=.112*cos(2*t)**2*h**3+.011*sin(7*t)*h;
      return [coord(sin(t),rx),base+tall*h-dip,coord(cos(t),rz)];
    }));
    const C=rows.map(([h])=>[0,base+h*tall,0]);
    for(let j=1;j<G.length;j++){
      skin([5,7,10].includes(j)?trim:outer,[G[j-1],G[j]],[C[j-1],C[j]]);
    }
    skin(inner,G.map(row=>row.map(([x,y,z])=>[x*.977,y,z*.977])),C);
    for(const face of inner){
      face.P.reverse();face.N.reverse();face.N=face.N.map(n=>n.map(q=>-q));
    }
    for(let i=0;i<32;i++){
      const a=G[0][i],b=G[0][(i+1)%32],o=[0,base,0];
      quad(inner,[a,b,o,o],[0,1,0]);quad(outer,[a,b,o,o],[0,-1,0]);
    }
    const lip=G[G.length-1];
    tube(trim,lip.concat([lip[0]]),.012,7,true);
    for(const i of [4,12,20,28]){
      const [x,y,z]=lip[i],X=Math.sign(x)*(rx+.032),Z=Math.sign(z)*(rz+.032);
      tube(frame,[[x,y-.03,z],[x,y+.027,z],[X,base+tall+.044,Z],[X,base-.013,Z]],.015,9);
    }
    for(const s of [-1,1]){
      const x=s*(rx+.032),z=s*(rz+.032);
      tube(frame,[[x,base+tall,-rz-.032],[x,base+tall,rz+.032]],.013);
      tube(frame,[[-rx-.032,base+tall,z],[rx+.032,base+tall,z]],.013);
      if(cart){
        for(const h of [.429,.734])tube(frame,[[x,h,-rz-.032],[x,h,rz+.032]],.009);
        for(const v of [-.273,0,.273])tube(frame,[[x,.205,v],[x,.986,v]],.007);
        tube(frame,[[x,.815,.542],[x,1.002,.661],[x,1.002,.784]],.017);
      }
    }
    if(cart)tube(frame,[[-.41,1.002,.784],[.41,1.002,.784]],.017);
    for(const [suffix,P] of [['Outer',outer],['Inner',inner],['Trim',trim],['Frame',frame]])part(name+suffix,P);
  }
  const tyre=[],hub=[];
  for(const [F,P] of [[tyre,[[.069,-.023],[.078,-.018],[.078,.018],[.069,.023]]],
    [hub,[[.034,-.03],[.048,-.024],[.048,.024],[.034,.03]]]]){
    profile(F,P,16);
    // Profile points share references, so rotate after copying.
    const rotate=([x,y,z])=>[y,-x,z];
    for(const face of F)for(const key of ['P','N']){
      const cache=new Map();
      face[key]=face[key].map(p=>{
        if(!cache.has(p))cache.set(p,rotate(p));
        return cache.get(p);
      });
    }
  }
  part('Tyre',tyre);part('Hub',hub);
}
function bag(K,x,z,c,t,cart=false){
  const {b}=K,name=cart?'Cart':'Sack';
  put(K,name+'Outer',x,0,z,c,linen);
  put(K,name+'Inner',x,0,z,shade(c,.43),linen);
  put(K,name+'Trim',x,0,z,t,linen);
  put(K,name+'Frame',x,0,z,tin);
  if(cart){
    b(x,.2,z,.86,.048,1.157,ochre,metal);
    b(x,.184,z,.869,.034,1.164,rubber,metal);
    for(const s of [-1,1])for(const v of [-1,1]){
      const q=x+.348*s,r=z+v*.498;
      put(K,'Tyre',q,.078,r,rubber);put(K,'Hub',q,.078,r,tin);
      b(q,.155,r,.102,.036,.085,steel,metal);
      for(const k of [-1,1])b(q+.038*k,.071,r,.013,.092,.049,steel,metal);
    }
    b(x,.976,z+.784,.38,.052,.078,rubber,metal);
    b(x+.427,.537,z,.025,.196,.352,enamel,metal);
    b(x+.411,.596,z,.035,.156,.041,steel,metal);
    crewMark(K,x+.44,.635,z,.177,PI/2);
    // Reinforced fabric base below the upper layer of taped parcels.
    b(x,.248,z,.453,.537,.653,kraft,linen);
    parcel(K,x+.021,.785,z-.2,.473,.312,.302,kraft);
    parcel(K,x-.037,.785,z+.19,.501,.18,.321,paper);
    parcel(K,x-.056,.972,z+.178,.354,.115,.252,oat);
  }else{
    b(x,.069,z,.716,.057,.659,enamel,metal);
    for(const u of [-1,1])for(const v of [-1,1])
      b(x+.312*u,0,z+.29*v,.074,.078,.066,rubber,metal);
    for(const s of [-1,1])b(x+s*.086,1.021,z+.297,.018,.042,.031,steel,metal);
    b(x,.951,z+.297,.215,.081,.026,bronze,brass);
    b(x,.961,z+.311,.195,.061,.005,pale,linen);
    b(x,.972,z+.314,.097,.013,.003,ink,linen);
    b(x-.052,.998,z+.314,.055,.014,.003,t,linen);
  }
}
// Small address and routing labels have a black strip code, destination
// block, stamp, and blank margin for a clerk's cancellation.
function lineParts(){
  const code=[],bank=[],drive=[],loop=[];
  for(let i=0;i<21;i++){
    const x=-.045+i*.0045;
    box(code,x,0,.011,x+(i%4===1 ? .0032 : .0016),.0017,.034);
  }
  for(let i=0;i<3;i++)box(code,-.046,0,-.033+i*.009,.013-.007*i,.0016,-.03+i*.009);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.079;
    tube(bank,[[x,0,-.443],[x,0,.443]],.036,12);
    tube(drive,[[x,0,.436],[x,0,.519]],.013,8);
    box(drive,x-.011,-.011,.518,x+.011,.011,.53);
  }
  tube(loop,[[0,.834,-.5],[0,.754,-.541],[0,.593,-.545],[-.031,.516,-.519],
    [-.268,.495,-.475],[-.391,.54,-.466],[-.458,.634,-.46],[-.458,.731,-.46]],.013);
  part('Code',code);part('Bank',bank);part('Drive',drive);part('Loop',loop);
}
function parcel(K,x,y,z,w,h,d,c,priority=false){
  const {b}=K,tape=priority?ochre:c===kraft?oat:kraft;
  b(x,y,z,w,h,d,c,linen);
  for(const side of [-1,1]){
    const u=x+side*w*.371;
    b(u,y+.002,z,.026,h+.0016,d+.004,tape,linen);
    b(u,y+h+.0036,z,.027,.002,d+.007,priority?ochre:paper,linen);
  }
  b(x,y+h,z,.987*w,.002,.036,tape,linen);
  b(x,y+h+.002,z,.979*w,.001,.004,shade(kraft,.54),linen);
  b(x,y+h+.003,z,.128,.002,.092,pale,linen);
  b(x+.042,y+h+.005,z-.022,.026,.002,.025,priority?vermilion:lagoon,linen);
  put(K,'Code',x,y+h+.005,z,rubber,linen);
  if(priority){
    crewMark(K,x,y+h*.5,z+d*.5+.0005,.229);
    b(x,y+h*.215,z-d*.5-.002,.161,.137,.005,pale,linen);
    for(const s of [-1,1])for(const k of [-1,1]){
      const u=x+w*.455*s,v=z+d*.446*k;
      b(u,y+h-.051,v,.1*w,.058,d*.122,ink,metal);
      b(u,y+.009,v,.101*w,.043,d*.119,ink,metal);
    }
  }
}
function conveyor(K){
  const {b,cyl}=K,x=5.96,z=-5.851;
  for(let j=0;j<6;j++){
    const u=x+(j-2.5)*.948;
    put(K,'Bank',u,.834,z,tin);
    put(K,'Drive',u,.834,z,bronze,brass);
    for(const k of [-1,1])b(u,.741,z+k*.477,.945,.123,.079,enamel,metal);
  }
  for(const k of [-1,1]){
    const r=z+k*.482;
    b(x,.716,r,5.694,.025,.074,steel,metal);
    b(x,.861,r,5.697,.009,.087,tin,metal);
    b(x,.91,r,5.656,.037,.044,steel,metal);
    for(let j=0;j<5;j++){
      const u=x+(j-2)*1.321;
      b(u,.096,r,.093,.62,.067,enamel,metal);
      b(u,.69,r,.151,.029,.086,bronze,brass);
      b(u,.806,r+k*.047,.043,.13,.028,tin,metal);
      b(u,.068,r,.111,.048,.089,steel,metal);
      cyl(u,.026,r,.049,.045,tin);
      cyl(u,0,r,.148,.026,rubber);
      if(k===1)b(u,.209,z,.086,.084,.976,steel,metal);
    }
    b(x,.31,r,5.353,.054,.053,enamel,metal);
    b(x,.78,r+k*.038,5.673,.018,.01,ochre,metal);
  }
  // Motor, drive housing, recessed ventilation grille and service access.
  const u=3.698;
  b(u,.419,z,.801,.305,.846,steel,metal);
  b(u,.424,z+.486,.843,.298,.149,enamel,metal);
  b(u-.124,.449,z+.564,.428,.227,.016,rubber,metal);
  for(let i=0;i<10;i++)b(u-.124,.46+.021*i,z+.579,.411,.009,.017,tin,metal);
  b(u+.244,.552,z+.567,.231,.114,.017,ochre,metal);
  b(u+.244,.565,z+.579,.198,.09,.013,enamel,metal);
  for(const dx of [-.039,.039])
    K.emit('disc',u+.244+dx,.584,z+.594,.049,.049,.034,dx<0?vermilion:pale,china);
  // A small scanning gate leaves the destination card and the parcel
  // accessible on the delivery side. The stop sits on the handrail.
  const gate=5.457;
  for(const k of [-1,1]){
    b(gate,.737,z+k*.559,.213,.266,.092,enamel,metal);
    b(gate,.973,z+k*.532,.111,.833,.115,tin,metal);
    b(gate,1.057,z+k*.45,.127,.099,.07,rubber,metal);
    b(gate,1.069,z+k*.414,.055,.061,.012,vermilion,china);
    b(gate,1.747,z+k*.536,.143,.083,.146,enamel,metal);
  }
  b(gate,1.709,z,.109,.12,.933,tin,metal);
  b(gate,1.581,z,.217,.134,.414,enamel,metal);
  b(gate,1.555,z,.117,.026,.313,rubber,metal);
  b(gate,1.544,z,.018,.012,.224,vermilion,china);
  b(gate,1.625,z+.209,.119,.047,.006,ochre,metal);
  b(gate,.991,z+.598,.182,.069,.123,ochre,metal);
  cyl(gate,1.06,z+.623,.052,.028,rubber);
  cyl(gate,1.088,z+.623,.105,.041,vermilion,china);
  put(K,'Loop',gate,0,z,rubber);
  parcel(K,3.674,.87,z-.058,.733,.447,.503,kraft);
  parcel(K,4.638,.87,z+.149,.373,.19,.374,paper);
  parcel(K,6.533,.87,z+.062,.697,.439,.492,lagoon,true);
  parcel(K,7.956,.87,z-.038,.574,.316,.378,oat);
}
export function postSort(K,f){
  if(!MESH.inPostSortCase0){casework();sacks();lineParts();}
  desk(K);
  for(const [x,c,t,n] of [[.142,oat,vermilion,12],[1.036,paper,lagoon,4],[1.93,oat,enamel,9]]){
    const z=-5.808;
    bag(K,x,z,c,t);
    // Low mail stacks with several pieces projecting above the mouth.
    K.b(x,.126,z,.342,.494,.292,shade(kraft,.675),linen);
    for(let i=0;i<n;i++){
      K.b(x+.023*sin(i),.62+i*.031,z+.03*cos(i),.294,.031,.191,
        [paper,shade(paper,.76),kraft,pale][i%4],linen,.28*sin(i));
    }
    if(n>8)parcel(K,x,.62+n*.031,z,.334,.105,.221,n===9?kraft:pale);
  }
  bag(K,4.96,-.77,vermilion,shade(vermilion,.443),true);
  conveyor(K);board(K,f);
  f.mark('letter-case',-3.18,-6.53,1.456);
  f.mark('hand-stamp',-1.76,-6.164,1.045);
  f.mark('postal-sack',.142,-5.808,1.041);
  f.mark('parcel-cart',4.96,-.77,1.011);
  f.mark('parcel-scanner',5.457,-5.851,1.555);
  f.mark('dispatch-parcel',6.533,-5.789,1.309);
}

// Split-flap dispatch schedule. Hand-set stencil strokes are kept on the
// two blades, with a thin mechanical break across each line of lettering.
// The local face looks toward -x in the room. Reading direction is +z.
function boardParts(){
  const glyphs={
    A:[14,17,17,31,17,17,17],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],
    E:[31,16,16,30,16,16,31],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
    L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],
    O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4],Z:[31,1,2,4,8,16,31],
    0:[14,17,17,17,17,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
    3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
    9:[14,17,17,15,1,1,14],'.':[0,0,0,0,0,0,4]
  };
  const title=[],body=[],time=[],blades=[],bin=[];
  function text(F,str,x,y,size,tile){
    const z=tile ? .15 : .093;
    for(const c of str){
      if(tile){
        box(blades,x-.081,y-.105,.079,x+.081,y-.002,.146);
        box(blades,x-.081,y+.002,.079,x+.081,y+.105,.146);
      }
      glyphs[c]?.forEach((bits,i)=>{
        const h=y+(3-i)*size;
        for(let j=0;j<5;j++){
          if(!(bits&(16>>j)))continue;
          const a=x+(j-2.5)*size;
          while(j<4&&(bits&(8>>j)))j++;
          const b=x+(j-1.5)*size;
          const stripe=(l,H)=>quad(F,[[a,l,z],[b,l,z],[b,H,z],[a,H,z]],[0,0,1]);
          if(tile&&i===3){stripe(h-size*.5,h-.002);stripe(h+.002,h+size*.5);}
          else stripe(h-size*.5,h+size*.5);
        }
      });
      x+=.174;
    }
  }
  text(title,'PARTENZE',-2.096,2.733,.021,false);
  text(title,'VIA',.471,2.733,.021,false);
  text(title,'ORA',1.59,2.733,.021,false);
  [['MUSEO   ','03','08.15'],['ARCHIVIO','07','09.40'],['PALAZZO ','12','11.30'],
   ['STAZIONE','18','14.05']].forEach(([route,n,hour],i)=>{
      const y=2.437-i*.243;
      text(body,route,-2.096,y,.021,true);
      text(body,n,.558,y,.021,true);
      text(time,hour,1.416,y,.021,true);
   });
  // Inclined brass pockets with a turned rim. Angled gussets leave the
  // upper third of each routing slip visible for sorting.
  const a=[-.34,.901,.256],b=[.34,.901,.256],c=[.34,1.157,.374],d=[-.34,1.157,.374];
  quad(bin,[a,b,c,d],[0,-1,2]);
  quad(bin,[d,c,b,a],[0,1,-2]);
  box(bin,-.341,.881,.072,.341,.901,.26);
  for(const s of [-1,1]){
    const x=.34*s;
    const pts=[[x,.895,.078],[x,.895,.254],[x,1.157,.374],[x,1.352,.078]];
    quad(bin,pts,[1,0,0]);quad(bin,pts.slice().reverse(),[-1,0,0]);
    tube(bin,[[x,.901,.256],[x,1.157,.374],[x,1.352,.078]],.009);
  }
  tube(bin,[d,c],.013);
  part('Hopper',bin);
  part('Heading',title);part('Flaps',blades);part('Times',time);part('Routes',body);
}
function board(K,f){
  if(!MESH.inPostSortHeading)boardParts();
  const {b}=K,z=-.212,angle=-PI/2;
  b(9.557,.749,z,.086,2.204,4.876,walnut);
  b(9.504,1.538,z,.034,1.35,4.664,enamel,metal);
  // Base under the title is x=9.487. Mesh coordinates are relative to
  // the face of the dado, with the blade mount standing 79 mm proud.
  const panel=(id,x,v,col,mat)=>put(K,id,x,0,v,col,mat,angle);
  panel('Heading',9.575,z,gold,brass);
  panel('Flaps',9.575,z,rubber,metal);
  panel('Times',9.575,z,ochre,china);
  panel('Routes',9.575,z,pale,china);
  for(const s of [-1,1])b(9.49,.778,z+s*2.389,.066,2.156,.033,bronze,brass);
  for(const y of [1.489,2.591,2.903])b(9.481,y,z,.069,.02,4.731,gold,brass);
  for(const v of [-.155,1.116])b(9.455,1.58,z+v,.111,.981,.017,bronze,brass);
  for(let j=0;j<6;j++){
    const v=z+(j-2.5)*.773;
    panel('Hopper',9.594,v,bronze,brass);
    b(9.479,.928,v,.082,.26,.54,dark,wood);
    for(let i=0;i<(j*7+1)%5;i++){
      const y=1.235+.046*cos(j*7+i);
      b(9.414-i*.029,.901,v+.031*sin(j+i),.024,y-.901,.372,i%2?kraft:paper,linen);
      b(9.4-i*.029,y-.056,v+.14,.006,.036,.052,j%2?vermilion:enamel,linen);
    }
  }
  for(let i=-4;i<=4;i++)b(9.448,.403,z+i*.917,.304,.124,.086,steel,metal);
  b(9.297,.367,z,.072,.188,7.765,walnut,wood);
  b(9.25,.398,z,.047,.129,7.782,rubber,metal);
  b(9.236,.494,z,.028,.016,7.771,bronze,brass);
  f.mark('dispatch-board',9.423,z,2.096);
}
