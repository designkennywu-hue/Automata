// An apartment over an archive service yard. Local coordinates match
// Linden Café, with the two narrow passages flanking its kitchen.
// Rounded limestone portals set in pale masonry, after the deep openings
// of the Procuratie Vecchie https://davidchipperfield.com/projects/procuratie-vecchie-2
import {lay,MESH} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {brass,wood,metal,stone,porcelain,honey,bronze,lamp,steel,ink,shade,
  tile,linen,plaster,walnut,paper} from './room-kit.js';
const chalk=[.728,.672,.514],peach=[.647,.382,.269],brick=[.418,.177,.102],
  sage=[.072,.167,.138],wall=[.437,.361,.282],slate=[.139,.156,.137];
const {cos,sin,PI}=Math;
const start=-11.92,turn=-15.272,run=start-turn,step=1.656,outer=-6.522,inner=-4.136;
export const rise=4*step;
export const flights=Array.from({length:4},(_,i)=>[i%2?inner:outer,i%2?turn:start,i%2?1:-1,step*i]);
const rear=turn-1.139,front=start+1.211;
// Intermediate stops are on the landings. Keep the camera height linear
// along the flights and flat on the bridges across the stair.
export const ascent=[[outer,-9.688,0],...flights.flatMap(([x,z,d,y],i)=>{
  const end=z+d*run;
  return [[x,z,y],[x,end,y+step],[x,i%2?front:rear,y+step],
    [i===3?-1.136:i%2?outer:inner,i%2?front:rear,y+step]];
})];

function components(){
  if(MESH.folioVault)return;
  // Build a single arch from the spring to the underside of the header.
  // Two recessed masonry faces surround a return of cut voussoirs.
  const F=[],frame=[],joints=[];
  const pt=(a,r,d)=>[r*cos(a),r*sin(a),d];
  for(let i=0;i<32;i++){
    const a=i*PI/32,b=(i+1)*PI/32;
    const mid=(a+b)*.5;
    for(const s of [-1,1]){
      const z=s*.167;
      quad(F,[pt(a,1.45,z),pt(b,1.45,z),[1.45*cos(b),1.6,z],[1.45*cos(a),1.6,z]],[0,0,s]);
      quad(frame,[pt(a,1.238,s*.212),pt(a,1.451,s*.212),pt(b,1.451,s*.212),pt(b,1.238,s*.212)],[0,0,s]);
      if(!(i%2)&&i){
        const t=.0035;
        quad(joints,[pt(a-t,1.238,s*.213),pt(a-t,1.451,s*.213),
          pt(a+t,1.451,s*.213),pt(a+t,1.238,s*.213)],[0,0,s]);
      }
    }
    for(const [r,k] of [[1.238,-1],[1.451,1]]){
      quad(frame,[pt(a,r,-.212),pt(a,r,.212),pt(b,r,.212),pt(b,r,-.212)],[cos(mid)*k,sin(mid)*k,0]);
    }
  }
  lay('folioVault',F);lay('folioArch',frame);lay('folioKey',joints);
  // A separate inclined waist carries the stone treads. Local +z climbs.
  const base=[],p=(k,j,h)=>[k*.989,j*step+h,j*run];
  for(const k of [-1,1]){
    quad(base,[p(k,0,0),p(k,0,.158),p(k,1,.158),p(k,1,0)],[k,0,0]);
    const h=k>0?.158:0;
    quad(base,[p(-1,0,h),p(1,0,h),p(1,1,h),p(-1,1,h)],[0,k,0]);
  }
  lay('folioIncline',base);
  const rails=[];
  for(const k of [-1,1]){
    const x=k*.95;
    tube(rails,[[x,.996,-.143],[x,.996,.115],[x,step+.953,run-.106],[x,step+.953,run+.097]],.035,9);
    for(let j=0;j<20;j++){
      const z=run*(j+.5)/20,y=step*Math.ceil((j+1)/2)/10;
      box(rails,x-.013,y-.013,z-.013,x+.013,.981+(z-.085)*.515,z+.013);
    }
  }
  lay('folioIron',rails);
}

function stair(A){
  const {b,emit,lit}=A;
  for(const [x,z,d,y] of flights){
    const angle=d===1?0:PI;
    emit('folioIncline',x,y-.315,z,1,1,1,wall,stone,angle,.203,440);
    emit('folioIron',x,y,z,1,1,1,slate,metal,angle,.237,148);
    for(let j=0;j<10;j++){
      const h=y+step*(j+1)/10,v=z+d*(j+.5)*run/10;
      b(x,h-.296,v,1.975,.296,run/10,shade(chalk,1-.027*(j%3)),stone);
      b(x,h-.004,v-d*.123,1.829,.007,.029,bronze,brass);
      b(x,h-.149,v-d*.169,1.936,.131,.009,j?wall:sage,tile);
    }
  }
  // Only the front, uppermost landing continues to the apartment door.
  for(let i=1;i<=4;i++){
    const h=i*step,back=i%2!==0;
    const z=back?turn-1.221:start+1.282;
    const l=-7.545,r=i===4?.118:-3.115;
    if(i===4){
      // Stop the landing at the doorway. The apartment parquet starts
      // behind the sill and must never share a top face with the gallery.
      b(-5.143,h-.195,z,4.804,.195,2.564,chalk,stone);
      b(-1.3115,h-.195,-10.448,2.859,.195,2.184,chalk,stone);
    }else b((l+r)/2,h-.195,z,r-l,.195,back?2.442:2.564,chalk,stone);
    b((l+r)/2,h-.307,z,r-l,.112,back?2.275:2.41,wall,plaster);
    if(!back){
      const v=start+2.507;
      b((l+r)/2,h,v,r-l,.214,.128,peach,plaster);
      b((l+r)/2,h+.966,v,r-l,.093,.118,slate,metal);
      b((l+r)/2,h+1.059,v,r-l,.043,.161,honey,wood);
      const n=Math.ceil((r-l)/.139);
      for(let j=0;j<n;j++)b(l+(j+.5)*(r-l)/n,h+.214,v,.021,.752,.029,slate,metal);
      if(i===4){
        b(.079,h,-10.459,.084,1.061,2.057,sage,metal);
        b(.079,h+1.061,-10.459,.152,.04,2.098,honey,wood);
      }
    }
    b(-7.501,h+1.16,z,.119,1.061,.781,sage,metal);
    // Flat bronze step count on an enamel landing plate.
    for(let j=0;j<i;j++)b(-7.436,h+1.438,z+.19*(j-(i-1)/2),.023,.496,.092,bronze,brass);
    if(i<4){
      b(-5.5,h-.392,z,1.455,.086,.21,slate,metal);
      lit(-5.5,h-.413,z,1.292,.025,.183,lamp,1.59);
    }
  }
  for(const y of [step,step*3]){
    b(-5.242,y+.224,-17.618,4.36,.067,.133,chalk,stone);
    b(-5.242,y+1.16,-17.596,1.223,.719,.186,sage,metal);
    for(let j=0;j<(y>3?3:1);j++)
      b(-5.242+.17*(j-(y>3?1:0)),y+1.27,-17.493,.068,.496,.041,paper,stone);
    b(-5.242,y+2.131,-17.52,.814,.114,.33,slate,metal);
    lit(-5.242,y+2.086,-17.462,.693,.057,.167,lamp,1.506);
  }
  // The west and rear walls rise clear of the stone podium reveals.
  b(-7.633,0,-13.523,.166,10.079,8.282,wall,plaster);
  b(-5.271,0,-17.759,4.896,10.079,.164,peach,plaster);
  b(-2.954,0,-14.694,.277,10.082,5.965,peach,plaster);
  b(-2.964,0,-10.517,.256,rise-.195,2.387,wall,stone);
  for(const x of [-7.538,-5.346,-3.106]){
    b(x,0,-9.384,.186,10.141,.159,sage,metal);
    for(const y of [0,3.312,rise])b(x,y,-9.384,.239,.316,.239,chalk,stone);
  }
  b(-5.326,2.682,-9.37,4.606,.306,.269,peach,plaster);
  b(-5.326,2.988,-9.37,4.768,.127,.314,chalk,stone);
  b(-4.214,0,-9.41,2.105,2.682,.16,sage,metal);
  for(let j=0;j<8;j++)b(-5.094+j*.25,.194,-9.294,.13,2.199,.114,walnut,wood);
  b(-4.804,1.113,-9.185,.362,.683,.115,ink,metal);
  for(let j=0;j<5;j++)b(-4.807,1.175+j*.081,-9.115,.291,.036,.036,bronze,brass);
  lit(-4.807,1.623,-9.117,.224,.073,.026,lamp,1.374);
  for(const [x,z] of [[outer,-10.747],[inner,-16.24]]){
    b(x,9.81,z,1.407,.183,.268,sage,metal);
    lit(x,9.769,z,1.22,.042,.179,lamp,1.712);
  }
  b(-5.286,9.997,-13.566,5.177,.344,8.644,wall,stone);
}

function undercroft(A){
  const {b,lit,emit}=A;
  b(2.389,0,-17.683,10.452,rise-.2,.226,peach,plaster);
  b(7.646,0,-14.35,.19,rise-.226,6.9,wall,stone);
  // Clear aisle through successive arched returns to the handover drawers.
  for(const [j,v] of [-10.148,-12.995,-15.718].entries()){
    const y=2.485,x=6.126;
    for(const sign of [-1,1]){
      b(x+sign*1.346,0,v,.213,y,.425,chalk,stone);
      b(x+sign*1.346,0,v,.244,.272,.484,shade(wall,.784),stone);
      b(x+sign*1.346,y-.104,v,.236,.103,.488,paper,stone);
    }
    emit('folioVault',x,y,v,1,1,1,peach,plaster,0,.272,440);
    emit('folioArch',x,y,v,1,1,1,chalk,stone,0,.355,440);
    emit('folioKey',x,y,v,1,1,1,wall,stone,0,.282,148);
    b(x,4.085,v,2.905,2.299,.336,peach,plaster);
    if(!j){
      b(x,4.065,v+.21,2.946,.148,.146,chalk,stone);
      b(x,4.443,v+.062,1.317,1.352,.316,sage,metal);
      for(let k=0;k<8;k++)b(x,4.547+.152*k,v+.241,1.244,.058,.096,bronze,brass);
    }
  }
  b(1.018,0,-9.987,7.648,6.342,.262,peach,plaster);
  for(let j=0;j<3;j++){
    const x=-1.468+j*2.451;
    b(x,.265,-9.822,2.148,4.613,.097,wall,stone);
    b(x,.383,-9.744,1.934,4.296,.071,sage,metal);
    for(let k=0;k<14;k++)b(x,.548+k*.286,-9.694,1.816,.056,.061,slate,metal);
    b(x,2.481,-9.648,2.033,.125,.097,bronze,brass);
  }
  b(.868,6.19,-10.651,7.645,.191,1.51,wall,stone);
  // Climate lockers for flat proofs. Two vented charging compartments
  // carry the same green enamel and brass handles as the stair gate.
  for(const [j,v] of [-11.576,-14.369,-16.633].entries()){
    const h=3.149;
    b(4.107,.013,v,1.325,h,j===2?1.733:2.466,wall,stone);
    b(4.78,.192,v,.078,h-.384,j===2?1.604:2.331,sage,metal);
    for(const q of [-1,1]){
      const z=v+q*(j===2?.38:.559);
      for(let i=0;i<(q===1&&j===0?8:4);i++){
        if(!j&&q===1&&i===4)continue;
        const d=q===1&&j===0?.212:.427,y=.352+i*d;
        b(4.848,y,z,.083,d-.027,j===2?.697:1.017,shade(sage,.77+i*.047),metal);
        b(4.909,y+d/2-.037,z,.065,.05,.228,bronze,brass);
        b(4.901,y+d/2-.037,z-.232,.037,.048,.1,paper,linen);
      }
      for(let k=0;k<8;k++)b(4.842,2.089+.062*k,z,.071,.026,j===2?.667:.945,ink,metal);
    }
    b(4.762,2.852,v,.358,.073,j===2?1.725:2.457,slate,metal);
    lit(4.833,2.834,v,.192,.024,j===2?1.453:2.142,lamp,1.734);
  }
  for(const z of [-11.403,-14.421]){
    b(7.496,1.23,z,.149,1.24,.469,slate,metal);
    b(7.381,1.681,z,.103,.536,.29,bronze,brass);
    lit(7.3,1.742,z,.079,.414,.188,lamp,1.384);
  }
}
// Return window at the blind end of the vault. A proof and its ochre
// transit case occupy the lit drawer one bay back from the arcade.
function returns(A){
  const {b,lit,cyl}=A;
  const claret=[.462,.041,.018],gilt=[.678,.318,.064];
  b(6.178,.103,-17.519,2.441,3.223,.148,wall,stone);
  b(6.178,.213,-17.421,2.249,2.957,.093,sage,wood);
  b(6.178,1.043,-17.362,2.049,1.463,.093,[.033,.067,.07],metal);
  for(let j=0;j<8;j++){
    const x=5.293+.253*j;
    b(x,1.142,-17.302,.033,1.277,.049,bronze,brass);
    b(x,.341,-17.355,.199,.558,.071,shade(sage,1.41),wood);
    b(x,2.712,-17.299,.119,.178,.057,j===4?gilt:chalk,stone);
  }
  b(6.178,1.012,-17.237,2.213,.105,.58,chalk,stone);
  b(6.178,1.106,-16.981,2.196,.041,.06,bronze,brass);
  b(6.178,2.51,-17.249,2.284,.092,.417,slate,metal);
  lit(6.178,2.478,-17.198,1.765,.034,.213,lamp,1.925);
  for(const x of [5.732,6.516]){
    b(x,1.36,-17.237,.538,.694,.037,claret,wood);
    b(x,1.394,-17.214,.494,.631,.016,paper,linen);
    for(let i=0;i<5;i++)b(x-.016,1.5+.066*i,-17.199,.165+.053*(i%4),.022,.015,ink,linen);
    b(x,1.881,-17.198,.394,.071,.014,sage,linen);
  }
  b(5.364,1.116,-17.136,.221,.162,.174,ink,metal);
  b(5.366,1.277,-17.134,.162,.021,.116,gilt,brass);
  // Lower the drawer by omitting a section of its original face.
  const v=-11.017;
  b(4.983,1.189,v,.392,.038,1.016,slate,metal);
  b(5.176,1.188,v,.049,.19,1.02,claret,metal);
  for(const q of [-1,1])b(4.97,1.22,v+.49*q,.364,.124,.035,bronze,brass);
  b(4.994,1.227,v,.298,.087,.883,gilt,linen);
  b(4.997,1.314,v,.289,.02,.805,paper,linen);
  for(const x of [4.906,5.085])b(x,1.334,v,.034,.014,.798,claret,linen);
  b(5.207,1.244,v,.012,.074,.381,paper,linen);
  for(const s of [-1,1])b(5.239,1.234,v+s*.318,.09,.086,.043,bronze,brass);
  b(5.28,1.247,v,.035,.045,.666,bronze,brass);
  lit(4.951,1.546,v,.034,.037,.401,lamp,1.684);
  b(4.912,1.523,v,.041,.092,.458,claret,metal);
  // A single supply line is strapped to the wall on the return side.
  for(const v of [-10.766,-16.29]){
    cyl(7.449,0,v,.083,3.829,bronze,brass);
    for(const h of [.316,1.45,2.576,3.636])b(7.483,h,v,.225,.068,.136,slate,metal);
  }
}
export function folioCourt(A){
  components();
  // Carry the existing level passages over the final 85 mm of the lane.
  A.b(0,-.148,-13.412,15.451,.148,8.689,slate,stone);
  for(const x of [-6.771,6.784])A.b(x,-.026,-9.046,1.936,.031,.23,steel,metal);
  stair(A);undercroft(A);returns(A);
  for(const [x,y,z] of [[6.173,3.426,-11.717],[6.125,3.438,-15.36],
    [-5.275,2.709,-10.826],[-5.275,4.678,-15.931]])A.point(x,y,z,5.804,[1,.786,.501],1.78);
}
