// Light well between the merchant and the tea works. A gutter discharges
// into a trapped floor channel. Neither the downpipe nor the projecting
// service shelf occupies the line of a door opening.
import {metal,brass,stone,tile,wood,china,linen,walnut,steel,ink,bronze,
  honey,porcelain,blue,paper,shade,lamp} from './room-kit.js';
const {PI}=Math;
const pine=[.042,.133,.092],mist=[.493,.545,.416],umber=[.124,.047,.026],
  lead=[.111,.144,.151], slab=[.352,.349,.305],mantle=[.819,.719,.518],
  red=[.431,.061,.022],brick=[.412,.178,.093];
function returnCase(K,x,y,v,w,d,k){
  const {b}=K;
  const h=.414+k*.036;
  b(x,y,v,w,h,d,k?walnut:honey);
  // Each band wraps the full case once. Slats and corner boards are
  // separate on the front and the back.
  for(const q of [-1,1])b(x+q*w*.271,y+.002,v,.037,h+.008,d+.091,lead,metal);
  for(const side of [-1,1]){
    const z=v+side*(d*.5+.013);
    for(let i=0;i<4;i++)b(x,y+.043+i*.097,z,w-.049,.072,.043,k?honey:walnut);
    for(const q of [-1,1]){
      b(x+q*(w*.5-.048),y,z,.075,h,.055,umber);
    }
    b(x,y+.117,z+side*.024,.297,.188,.024,paper,linen);
    b(x,y+.153,z+side*.041,.212,.044,.011,red,linen);
    for(let j=-1;j<=1;j++)b(x,y+.228+j*.023,z+side*.042,.172+j*.033,.009,.01,ink,linen);
  }
  b(x,y+h+.005,v,w+.047,.038,d+.063,walnut);
}
export function teaCourt(f,K){
  const {b,cyl,emit,plant,lit}=K;
  for(let j=0;j<4;j++){
    for(let i=0;i<7;i++){
      const x=(i-3)*.654,v=-2.979-j*.681;
      b(x,.003,v,.647,.026,.677,shade(slab,.82+.2*K.roll()),stone,0,.27);
      if(i===0||i===6)b(x,.029,v,.573,.006,.574,mist,tile|192,0,.339);
    }
  }
  for(const q of [-1,1]){
    const x=q*2.102;
    b(x,.032,-4.088,.139,.013,2.582,lead,metal);
    for(let j=0;j<22;j++)b(x,.046,-2.852-j*.116,.117,.008,.049,ink,metal);
    b(q*2.314,0,-4.159,.129,.436,2.608,slab,stone);
    // Raised brackets carry a sliding canopy above the narrow court.
    b(q*2.146,3.301,-4.129,.093,.087,2.984,lead,metal);
    for(const v of [-3.048,-3.82,-4.569,-5.171]){
      b(q*2.284,3.275,v,.335,.114,.098,lead,metal);
      b(q*2.411,3.071,v,.093,.236,.126,ink,metal);
    }
    for(const y of [1.16,2.428,3.228])b(q*2.279,y,-5.193,.221,.041,.123,lead,metal);
  }
  // Open part of the roof. Separately hung scallops read as canvas, and
  // stop short of the face of the brickwork, leaving the gutter visible.
  b(0,3.34,-5.196,4.675,.106,.122,ink,metal);
  for(let j=0;j<17;j++){
    const x=(j-8)*.259,col=j%3?mantle:pine;
    b(x,3.396,-4.909,.258,.044,1.032,col,linen);
    b(x,3.175,-4.403,.257,.241,.04,col,linen);
    emit('inSeat',x,3.105,-4.403,.251,.15,.043,col,linen);
  }
  b(0,3.427,-4.404,4.499,.055,.069,lead,metal);
  b(0,5.863,-5.277,5.252,.135,.157,lead,metal);
  cyl(-2.198,.051,-5.224,.143,5.831,lead,metal);
  cyl(-2.198,5.557,-5.224,.203,.263,lead,metal);
  for(const y of [.245,2.31,4.711])cyl(-2.198,y,-5.224,.16,.071,bronze,brass);
  // A high-level ventilation screen over the factory leaves the
  // ground-floor sashes independent of the exhaust.
  b(0,3.755,-5.428,2.794,1.662,.138,umber);
  b(0,3.839,-5.343,2.65,1.505,.059,ink,metal);
  for(let k=0;k<3;k++){
    const u=(k-1)*.873;
    for(let j=0;j<11;j++){
      const y=3.927+j*.13;
      b(u,y,-5.297,.756,.093,.092,pine,wood);
      b(u,y+.072,-5.237,.76,.019,.051,shade(pine,1.47),wood);
    }
    b(u-.417,3.839,-5.328,.062,1.492,.159,walnut);
  }
  b(0,3.764,-5.288,2.956,.131,.287,mantle,stone);
  b(0,5.391,-5.315,2.951,.115,.295,mantle,stone);
  for(let j=0;j<7;j++)b((j-3)*.675,5.628,-5.33,.112,.23,.447,umber,wood);
  // The downpipe feeds a small herb bench, against the blank wall.
  b(-2.032,.472,-3.795,.62,.079,1.574,walnut);
  for(const v of [-3.193,-4.404]){
    b(-2.136,.042,v,.279,.431,.176,brick,stone|64);
    b(-2.197,.354,v,.324,.102,.212,slab,stone);
  }
  plant(-2.024,.551,-3.341,.537,blue);
  plant(-2.044,.551,-3.869,.371,mist);
  plant(-2.028,.551,-4.293,.595,red);
  for(const v of [-3.511,-4.283]){
    b(-2.289,1.867,v,.218,.042,.113,lead,metal);
    cyl(-2.219,1.489,v,.021,.379,lead,metal);
    plant(-2.188,1.384,v,.444,umber);
  }
  // Work light, high above head level, and two low copper lanterns.
  b(-.217,2.698,-5.247,.108,.244,.432,pine,metal);
  emit('inShade',-.217,2.642,-5.014,.424,.226,.424,blue,metal);
  lit(-.217,2.605,-5.013,.295,.044,.284,lamp,2.341);
  b(0,2.636,-10.806,3.617,.095,.826,lead,metal);
  for(const q of [-1,1]){
    b(q*1.681,2.374,-10.743,.113,.318,.162,lead,metal);
    lit(q*1.681,2.379,-10.841,.082,.274,.068,lamp,1.762);
  }
  // Ventilation above the tea cleaner. Only the exposed wall over the
  // rice delivery yard carries a louvred metal screen. Below it, take the
  // rain from the rear roof out to the lane through a freestanding shoe.
  for(const z of [-7.381,-9.049]){
    b(-2.611,3.172,z,.107,1.795,1.432,slab,stone);
    b(-2.678,3.242,z,.045,1.651,1.292,ink,metal);
    for(const q of [-1,1])b(-2.711,3.214,z+q*.638,.089,1.712,.072,lead,metal);
    for(let i=0;i<12;i++){
      b(-2.717,3.298+i*.133,z,.095,.079,1.21,pine,metal);
      b(-2.771,3.357+i*.133,z,.02,.024,1.213,mist,metal);
    }
    b(-2.729,4.898,z,.326,.11,1.537,lead,metal);
    b(-2.701,3.126,z,.29,.075,1.522,mantle,stone);
  }
  const pipeZ=-10.044;
  cyl(-2.761,.243,pipeZ,.125,5.661,lead);
  for(let i=0;i<4;i++){
    cyl(-2.761,.618+1.64*i,pipeZ,.139,.042,ink);
    b(-2.664,.623+1.64*i,pipeZ,.238,.039,.099,lead,metal);
  }
  b(-2.681,5.811,pipeZ,.295,.122,.167,lead,metal);
  b(-2.781,.176,pipeZ-.053,.151,.116,.229,lead,metal);
  cyl(-2.784,.063,pipeZ-.105,.139,.144,lead);
  // Folded skids on a low plinth. They face the rear working lane and
  // leave the 1.96 m receiving door open for outgoing and incoming loads.
  const x=1.691,v=-11.085;
  for(const s of [-1,1])b(x+s*.394,.002,v,.091,.124,.659,walnut);
  b(x,.122,v,1.051,.049,.703,honey);
  returnCase(K,x,.171,v,.918,.539,0);
  returnCase(K,x-.069,.629,v+.012,.706,.473,1);
  f.mark('Returnable chests',x,v,1.121);
}
