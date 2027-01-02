// Linden service lane. Proportions of the raised handles, auxiliary
// wheels and tall load refer to a Venetian delivery at Piazza San Marco
// https://viarami.com/place/venice-part-two/
// and to the flat carts in the Jewish Ghetto photographed here
// https://www.marcdetollenaere.com/blog/early-morning-in-the-jewish-ghetto-in-venice
// The weather enclosure, hand-off arm and survey targets are original.
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {metal,brass,linen,wood,bronze,steel,ink,paper,walnut,shade} from './room-kit.js';

const {cos,sin,PI}=Math;
const vermilion=[.92,.067,.019],rust=[.515,.041,.012],linenEdge=[.922,.73,.389],
  sage=[.038,.111,.103],rubber=[.013,.018,.018],zinc=[.289,.31,.289],pearl=[.73,.708,.602];

function make(){
  if(MESH.folioHood)return;
  const cloth=[],band=[],steelwork=[],straps=[],arm=[],treads=[],badge=[];
  // Three ribs spread the rain sheet. The rings sag between the ribs,
  // with a second hem around each end to keep the textile under tension.
  const rib=(s,t,raise=0)=>[.337*sin(s*PI/2),1.507+(.512+raise)*cos(s*PI/2)
    -.046*sin(PI*2*t)**2,.654*t];
  const seam=(t,h=0)=>Array.from({length:19},(_,j)=>rib(j/9-1,t,h));
  for(let i=0;i<18;i++)for(let k=0;k<20;k++){
    const u=i/9-1,v=k/10-1;
    const P=[rib(u,v),rib(u+1/9,v),rib(u+1/9,v+.1),rib(u,v+.1)];
    const G=k===1||k===18||i===0||i===17?band:cloth;
    for(const q of [-1,1])quad(G,P,[q*sin(u*PI*.5),q*cos(u*PI*.5),0]);
  }
  for(const s of [-1,1]){
    const end=rib(0,s);
    for(let j=0;j<18;j++){
      const p=rib(j/9-1,s),q=rib((j+1)/9-1,s);
      quad(cloth,[p,q,[q[0],1.503,end[2]],[p[0],1.503,end[2]]],[0,0,s]);
    }
    tube(steelwork,[[s*.292,.328,-.537],[s*.292,1.458,-.537],[s*.326,1.503,-.579],
      [s*.326,1.503,.579],[s*.292,1.457,.537],[s*.292,.323,.537]],.018,7);
    tube(steelwork,[[s*.199,.353,-.556],[s*.199,.97,-.562],[s*.199,1.129,-.641],
      [s*.17,1.187,-.656],[s*.109,1.194,-.656]],.015,7);
    for(const t of [-1,1]){
      tube(straps,[[s*.196,.384,t*.526],[s*.196,.989,t*.542],
        [s*.196,1.49,t*.572]],.012,5);
    }
  }
  for(const t of [-1,0,1])tube(steelwork,seam(t),.011,6);
  tube(straps,[[-.133,1.195,-.656],[.133,1.195,-.656]],.022,8);
  lay('folioHood',cloth);lay('folioPiping',band);lay('folioChassis',steelwork);lay('folioWeb',straps);
  // Double rail of a folding gripper, with open space between the links.
  for(const s of [-1,1]){
    const z=s*.09;
    for(const o of [-.028,.028]){
      tube(arm,[[0,.28+o,z],[-.137,.503+o,z],[-.363,.211+o,z],[-.527,.218+o,z]],.015,7);
    }
    tube(arm,[[-.526,.231,z],[-.553,.178,z],[-.554,.147,z],[-.521,.128,z]],.012,6);
  }
  lay('folioRelayArm',arm);
  // Recessed slot capped by a sequence of open combs, one shared instance
  // per casting. Raised crowns are just 11 mm above the lane finish.
  for(let i=0;i<20;i++){
    const v=i*.05-.482;
    for(const q of [-1,1]){
      const u=q*.047;
      quad(treads,[[u-.03,.011,v-.01],[u+.03,.011,v-.01],
        [u+.03,.011,v+.01],[u-.03,.011,v+.01]],[0,1,0]);
    }
  }
  lay('folioGrating',treads);
  // Small wheel rims and hinge bosses never need a 48-sided disk.
  const rim=[];
  for(let j=0;j<14;j++){
    const a=PI*.5+j*PI/7,b=a+PI/7;
    const p=(t,z)=>[.5*cos(t),.5+.5*sin(t),z*.5];
    quad(rim,[p(a,-1),p(a,1),p(b,1),p(b,-1)],[cos(a),sin(a),0]);
    for(const s of [-1,1]){
      const m=[0,.5,s*.5];
      quad(rim,[p(a,s),p(b,s),m,m],[0,0,s]);
    }
  }
  lay('folioCaster',rim);
  // Twin open leaves, the same mark on the trolley and the receiver.
  for(const s of [-1,1]){
    const p=[[.022*s,.076,0],[.43*s,.239,0],[.43*s,.919,0],[.022*s,.766,0]];
    for(const q of [-1,1])quad(badge,p,[0,0,q]);
  }
  lay('folioLeaves',badge);
}

export function folioCart(c,A){
  make();
  let seed=0;
  const e=(name,x,y,z,w,h,d,C,m=metal,a=0,r=62)=>
    A.emit(name,x,y,z,w,h,d,C,m,a,++seed*.618034%1,r);
  const b=(...a)=>e('box',...a);
  // The lane changes level from -9 mm to +42 mm across the little
  // granite lip. The docking plate bridges this joint under both axles.
  const X=7.916,V=6.378;
  b(7.711,-.009,V,.411,.051,1.706,zinc);
  b(X,.042,V,.767,.023,1.712,steel);
  b(X-.365,.065,V,.019,.012,1.647,bronze,brass);
  b(X+.365,.065,V+.129,.019,.012,1.389,bronze,brass);
  for(const [v,D] of [[-.288,.302],[.422,.151]]){
    for(const s of [-1,1]){
      const u=X+s*.278,y=.065;
      e('folioCaster',u,y,V+v,D,D,.064,rubber,metal,PI/2);
      e('folioCaster',u+s*.034,y+.197*D,V+v,D*.606,D*.606,.013,zinc,metal,PI/2);
      e('folioCaster',u+s*.043,y+.358*D,V+v,D*.284,D*.284,.016,bronze,brass,PI/2);
      b(u-s*.046,y+D*.5-.02,V+v,.033,.348-D*.5,.05,sage);
    }
  }
  const put=(name,color,m=metal)=>e(name,X,.065,V,1,1,1,color,m,0,148);
  put('folioHood',vermilion,linen);put('folioPiping',linenEdge,linen);
  put('folioChassis',bronze,brass);put('folioWeb',sage,linen);
  b(X,.364,V,.652,.057,1.154,sage);
  b(X,.422,V,.583,.149,1.049,rust);
  for(let j=0;j<6;j++){
    const y=.572+j*.117;
    b(X,y,V,.546,.111,.989,j%2?pearl:paper,linen);
    for(const s of [-1,1]){
      b(X+s*.269,y+.058,V,.024,.029,1.004,shade(sage,.81+.063*j));
      b(X+s*.284,y+.036,V-.176,.016,.031,.11,bronze,brass);
      b(X+s*.284,y+.036,V+.215,.012,.038,.149,linenEdge,linen);
    }
    b(X,y+.017,V-.499,.214,.07,.014,j%2?walnut:sage,wood);
    b(X,y+.028,V-.51,.152,.043,.011,paper,linen);
  }
  b(X,1.284,V,.579,.051,1.052,sage);
  b(X,1.335,V,.559,.185,1.032,vermilion,linen);
  for(const s of [-1,1]){
    b(X+s*.295,1.426,V,.032,.121,1.066,rust,linen);
    e('folioLeaves',X,1.663,V+.659*s,.338,.236,.01,paper,linen);
    for(const t of [-1,1]){
      b(X+s*.308,.439,V+t*.423,.043,.881,.051,rust);
      b(X+s*.313,1.179,V+t*.421,.047,.064,.062,bronze,brass);
    }
  }
  // Docking saddle at the boundary between the dry podium and the lane.
  // Freight clears on the left. The blade edge is at least .75 m away.
  b(8.336,.042,5.666,.065,.023,.266,zinc);
  b(8.299,.065,5.666,.221,.17,.278,sage);
  b(8.293,.235,5.601,.101,1.533,.144,zinc);
  b(8.27,.816,5.632,.158,.764,.228,rust);
  b(8.276,1.521,5.614,.152,.672,.208,sage);
  b(8.262,2.085,5.621,.247,.137,.301,bronze,brass);
  e('folioRelayArm',8.247,1.89,5.626,1,1,1,rust,metal);
  for(const [x,h] of [[8.247,2.17],[8.11,2.393],[7.884,2.101],[7.72,2.108]]){
    e('folioCaster',x,h-.041,5.626,.082,.082,.224,bronze,brass);
    e('folioCaster',x,h-.023,5.507,.046,.046,.019,ink);
  }
  // The full-size proof receiver above the crane doubles as the visible
  // identification panel from the custodian's desk and from the arch.
  b(7.964,2.418,5.641,.681,.347,.144,vermilion);
  b(7.959,2.766,5.64,.715,.029,.19,bronze,brass);
  e('folioLeaves',7.964,2.453,5.716,.359,.269,.01,paper,linen);
  e('folioLeaves',7.964,2.454,5.566,.387,.269,.01,paper,linen);
  // Reader on the third podium pilaster opposite the kitchen. Its stowed
  // linkage clears even a loaded cart. Looking down from the apartment,
  // the crimson cap repeats the markings at the far end of the lane.
  const z=3.989-16.96*.5;
  b(7.722,2.641,z,.078,.589,.211,sage);
  b(7.653,2.839,z,.106,.193,.268,bronze,brass);
  e('folioRelayArm',7.631,2.653,z,1,1,1,vermilion);
  for(const [x,h] of [[7.631,2.933],[7.494,3.156],[7.268,2.864],[7.104,2.871]]){
    e('folioCaster',x,h-.041,z,.082,.082,.223,bronze,brass);
    e('folioCaster',x,h-.021,z-.117,.042,.042,.015,ink);
  }
  b(7.126,2.612,z,.318,.201,.316,vermilion);
  b(7.126,2.563,z,.244,.049,.259,sage);
  b(7.126,2.548,z,.173,.015,.187,steel);
  b(7.126,2.519,z,.121,.029,.116,ink);
  e('folioLeaves',7.126,2.628,z-.161,.231,.17,.01,paper,linen);
  e('folioLeaves',7.126,2.628,z+.161,.231,.17,.01,paper,linen);
  // Drain joins the cross-channel behind the café loading door. The
  // traffic strip and the right-angle turn at (6.78,-6.39) stay clear.
  const slot=7.369;
  b(slot,-.009,-1.44,.166,.005,15,ink);
  for(const s of [-1,1])b(slot+s*.081,-.007,-1.44,.009,.011,14.993,bronze,brass);
  for(let i=0;i<15;i++)e('folioGrating',slot,-.009,-8.44+i,1,1,1,zinc);
}

