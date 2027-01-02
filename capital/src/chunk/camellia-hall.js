// Camellia, street side. A small receiver stays outside the shared passage.
// The full-size return trolley and bank remain behind the block. The clear
// cubby follows the Chunghwa Post 340 × 470 × 240 mm compartment dimensions.
// https://www.post.gov.tw/post/internet/Postal/index.jsp?ID=1506568354956
// Taipei entrance, recessed mail and tiled piers
// https://note.com/amy_trip/n/n56dc25478259
// Front-access residential parcel cabinet as a fitting reference only
// https://www.juicygarden.jp/c/category/p7ntnt-003363
import {MESH,lay} from '../meshes.js';
import {quad} from './under-base.js';
import {wood,stone,metal,linen,brass,china,glow,bronze,porcelain,
  ink,steel,mist,walnut,honey,paper,rust,shade} from './room-kit.js';

const jade=[.035,.169,.152],sage=[.242,.357,.29],biscuit=[.695,.564,.388],
  ochre=[.818,.312,.044],brick=[.376,.063,.022],ocean=[.026,.071,.087],
  putty=[.383,.337,.256],lamp=[1,.821,.542],mosaic=stone|192;

// Rounded stencil digits for the studio, plus a parcel-and-arrow mark for
// the right-hand passage. Mesh lettering remains legible without an atlas.
function plates(){
  if(MESH.camellia01)return;
  const number=[],arrow=[];
  function stroke(arr,...pts){
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[u,v]=pts[i],k=.036/Math.hypot(y-v,x-u);
      const dx=(v-y)*k,dy=(x-u)*k;
      quad(arr,[[x+dx,y+dy,0],[u+dx,v+dy,0],[u-dx,v-dy,0],[x-dx,y-dy,0]],[0,0,1]);
    }
  }
  const loop=[];
  for(let i=0;i<=20;i++){
    const t=i*Math.PI/10;
    loop.push([-.246+.176*Math.cos(t),.5+.357*Math.sin(t)]);
  }
  stroke(number,...loop);
  stroke(number,[.093,.697],[.273,.852],[.273,.149]);
  stroke(number,[.116,.149],[.432,.149]);
  stroke(arrow,[-.466,.14],[-.466,.752],[-.242,.904],[-.038,.752],[-.038,.14],[-.466,.14]);
  stroke(arrow,[-.458,.76],[-.232,.644],[-.04,.76]);
  stroke(arrow,[-.232,.644],[-.232,.156]);
  stroke(arrow,[.053,.514],[.462,.514]);
  stroke(arrow,[.253,.807],[.464,.514],[.253,.228]);
  lay('camellia01',number);
  lay('camelliaTurn',arrow);
}

function address({b,emit},x,y,z,s){
  b(x,y,z,.344*s,.206*s,.03,bronze,brass);
  b(x,y+.011*s,z+.017,.325*s,.184*s,.018,jade);
  emit('camellia01',x,y+.013*s,z+.029,.185*s,.178*s,.013,paper,china);
  for(const side of [-1,1])emit('disc',x+side*.141*s,y+.095*s,z+.028,.014,.014,.011,bronze,brass);
}

function receiver(f,A){
  const {b,emit,lit}=A,x=-1.194;
  // Clear of the paired timber shutter on the left and entry on the right.
  // Cabinet is anchored through the raised plinth to the original pier.
  b(x,-.012,3.949,.439,.112,.544,steel,stone);
  b(x,.099,3.952,.401,.075,.511,ink);
  b(x,.169,3.696,.422,1.621,.088,jade);
  for(const q of [-1,1])b(x+.19*q,.17,3.978,.04,1.62,.487,jade);
  b(x,.171,3.955,.353,.809,.455,ink);
  for(let j=0;j<3;j++){
    const y=.181+j*.264;
    b(x,y,4.178,.335,.248,.059,j===1?biscuit:sage);
    b(x-.062,y+.134,4.211,.131,.053,.017,porcelain,china);
    b(x-.053,y+.157,4.222,.081,.008,.009,putty,linen);
    b(x+.097,y+.141,4.228,.087,.026,.053,steel);
    b(x+.097,y+.076,4.21,.029,.029,.016,ink);
  }
  // The fourth door is folded out. Rear panel at 3.740, lip at 4.210.
  b(x,.962,3.975,.344,.075,.47,steel);
  b(x,1.277,3.974,.344,.032,.472,ink);
  b(x,.998,4.362,.337,.039,.303,sage);
  for(const q of [-1,1])b(x+q*.109,.983,4.213,.056,.043,.065,bronze,brass);
  b(x,1.028,4.494,.239,.022,.024,bronze,brass);
  b(x,1.037,3.971,.254,.126,.308,biscuit,linen);
  b(x+.049,1.04,3.972,.037,.128,.315,brick,linen);
  b(x-.052,1.069,4.128,.114,.071,.009,paper,linen);
  for(let i=0;i<8;i++)b(x-.088+i*.01,1.081,4.135,i%3?.005:.009,.042,.006,ink,linen);
  // Reader, receipt slot, addressed enamel tab and folded rain cap.
  b(x,1.303,3.962,.344,.482,.467,jade);
  b(x,1.335,4.204,.283,.201,.043,ink);
  lit(x,1.392,4.229,.229,.112,.019,[.062,.368,.31],1.24);
  for(let j=0;j<3;j++)b(x-.023,1.412+j*.027,4.241,.127-j*.022,.011,.009,porcelain);
  b(x,1.352,4.226,.147,.023,.016,steel);
  b(x,1.358,4.237,.118,.009,.012,ink);
  address(A,x,1.554,4.207,.958);
  b(x,1.781,3.974,.458,.067,.61,jade);
  b(x,1.756,4.255,.436,.051,.069,ochre);
  lit(x,1.282,4.245,.248,.023,.091,lamp,1.94);
  b(x,1.301,4.236,.327,.036,.118,steel);
  f.mark('delivery hatch',x,4.21,1.037);
}

function arcade({b,emit,lit}){
  // Bell and speaker remain on the opposite pier to the carrier.
  b(1.138,1.108,3.685,.231,.648,.124,steel);
  b(1.138,1.124,3.754,.202,.606,.04,ocean);
  for(let j=0;j<4;j++)b(1.138,1.532+j*.037,3.778,.154,.012,.011,mist);
  emit('disc',1.138,1.424,3.785,.063,.063,.031,steel);
  emit('disc',1.138,1.432,3.805,.047,.047,.014,ink);
  for(let j=0;j<3;j++){
    b(1.104,1.154+j*.084,3.778,.103,.051,.015,biscuit,china);
    emit('disc',1.211,1.159+j*.084,3.79,.036,.036,.031,bronze,brass);
  }
  lit(1.138,1.689,3.779,.08,.016,.012,[.157,.718,.569],1.46);
  // Pendant lamps have a flush box and short drops to the canopy.
  b(0,2.926,4.221,.467,.022,.161,ink);
  for(const s of [-1,1]){
    const u=2.719*s;
    // Sill, slide track, pin drops, louvred soffit and latch furniture.
    b(u,.137,3.687,2.663,.075,.211,mist,stone);
    b(u,2.101,3.692,2.672,.087,.173,jade);
    b(u,2.131,3.778,2.591,.023,.033,bronze,brass);
    for(const q of [-1,1]){
      b(u+q*1.237,.218,3.709,.037,1.876,.047,steel);
      for(const h of [.413,1.724])b(u+q*1.209,h,3.749,.104,.106,.035,bronze,brass);
      b(u+q*.133,.847,3.737,.091,.435,.038,walnut,wood);
      b(u+q*.133,.716,3.754,.061,.087,.044,steel);
      b(u+q*.133,.722,3.779,.018,.042,.018,ink);
    }
    b(u,2.685,3.684,2.772,.066,.223,sage);
  }
  // Narrow non-slip mat sits outside the existing oxide threshold lines.
  b(.006,-.012,4.017,1.573,.021,.696,ink,linen);
  for(let j=-5;j<=5;j++)b(.006,.008,4.017+j*.059,1.539,.012,.039,shade(putty,.651+.037*(j%3)),linen);
  for(const s of [-1,1])b(s*.764,.011,4.017,.028,.014,.65,bronze,brass);
  b(0,-.012,4.533,1.926,.016,.165,ink);
  for(let i=0;i<24;i++)b(-.919+i*.08,.003,4.533,.037,.011,.15,steel);
  for(const v of [4.451,4.614])b(0,-.001,v,1.952,.019,.02,mist);
}

function passage({b,emit,lit}){
  for(const q of [-1,1]){
    const v=2.147+q*.209;
    // Existing boxes are only the front leaves. Rails return to the wall.
    for(const h of [.681,1.548])b(q*1.038,h,v,.219,.047,.806,steel);
    for(const p of [-1,1])b(q*1.101,.698,v+p*.378,.105,.859,.044,jade);
    for(let j=0;j<4;j++){
      emit('disc',q*.907,.781+j*.206,v-.194,.048,.048,.026,bronze,brass,-q*Math.PI/2);
      b(q*.898,.793+j*.206,v-.194,.016,.022,.009,ink);
    }
    // Old door frames remain. Supply and call cable clip to the jambs
    // and cross the hall above the visitors, never along the floor.
    for(const z of [.607,-2.21]){
      b(q*1.073,2.151,z,.153,.089,1.196,walnut,wood);
      for(const h of [.309,.442,1.782])b(q*1.028,h,z-.421,.049,.104,.07,steel);
      b(q*1.048,2.267,z,.129,.124,.514,jade);
      for(let j=0;j<(q<0?1:2)+(z<0?2:0);j++)b(q*.982,2.292,z-.13+j*.086,.013,.071,.041,paper,china);
    }
    b(q*1.078,2.972,-.411,.062,.079,6.916,steel);
    b(q*1.091,2.894,-.411,.031,.031,6.916,bronze,brass);
    for(let j=0;j<5;j++)b(q*1.092,2.866,2.72-j*1.612,.126,.225,.049,jade);
    b(q*1.102,.027,-.454,.058,.109,6.817,jade);
  }
  // Timber ceiling battens, power tray and short hangers over the aisle.
  b(0,3.491,-.539,.108,.058,8.012,steel);
  for(const v of [2.242,-1.616,-5.022])b(0,3.499,v,.379,.053,.113,steel);
  for(const v of [1.927,-.841,-3.166]){
    b(0,3.284,v,2.288,.254,.135,walnut,wood);
    b(0,3.252,v,2.274,.039,.119,honey,wood);
    for(const q of [-1,1])b(q*1.035,3.088,v,.193,.176,.174,jade);
  }
  for(const q of [-1,1]){
    // Inset stone in the floor between worn oxide border bands.
    for(let n=0;n<8;n++)b(q*.379,0,2.979-.912*n,.752,.003,.905,
      shade([.359,.342,.297],1+.037*Math.sin(n*1.89+q)),mosaic);
    for(const z of [.607,-2.21]){
      b(q*.921,.003,z,.216,.011,.918,steel);
      for(let j=-2;j<=2;j++)b(q*(.919+.032*j),.012,z,.012,.006,.889,mist);
    }
  }
}

// The courier turns right toward the rear bank. The apartment's separate
// door, address, buzzer and shoe bench are all on this side of its sill.
function studio(A){
  const {b,emit,lit}=A;
  address(A,.799,1.542,-6.075,1.279);
  b(.81,1.029,-6.063,.194,.337,.081,jade);
  b(.81,1.222,-6.015,.132,.086,.023,mist);
  for(let j=0;j<3;j++)b(.81,1.236+j*.021,-6.002,.092,.008,.011,ink);
  emit('disc',.81,1.083,-6.003,.071,.071,.035,bronze,brass);
  lit(.809,1.33,-6.016,.087,.011,.023,lamp,1.36);
  b(1.169,.003,-6.036,.041,2.417,.048,sage);
  for(const h of [.411,1.322,2.291])b(1.169,h,-6.044,.063,.04,.126,steel);
  b(1.008,1.186,-6.041,.342,.03,.034,sage);
  b(.255,2.434,-6.036,2.411,.108,.144,jade);
  b(.255,2.392,-5.948,.851,.059,.207,bronze,brass);
  lit(.255,2.372,-5.898,.766,.026,.076,lamp,1.825);
  // Architectural enamel indicating the service route, with the same
  // ochre top edge and green face as the locker bank around the corner.
  b(1.486,1.542,-6.061,.644,.321,.083,jade);
  b(1.487,1.861,-6.059,.662,.042,.097,ochre);
  emit('camelliaTurn',1.486,1.568,-6.014,.491,.268,.018,paper,china);
  b(-1.059,1.858,-6.017,.954,.246,.024,walnut,wood);
  for(let i=0;i<8;i++)b(-1.432+i*.106,1.887,-5.996,.048,.192,.029,honey,wood);
  // Storage beside the withdrawn leaf, only on the solid wall return.
  const x=-2.046;
  b(x,0,-5.813,.643,.073,.442,jade);
  for(const q of [-1,1])b(x+q*.319,.068,-5.813,.041,.521,.447,walnut,wood);
  for(const h of [.084,.301,.533])b(x,h,-5.808,.628,.043,.432,honey,wood);
  for(let j=0;j<3;j++)for(const q of [-1,1]){
    const u=x+(j===0?-.144:.138)+q*.063,y=j===2?.344:.127;
    b(u,y,-5.816,.108,.024,.267,porcelain,linen);
    b(u,y+.023,-5.823,.101,.058,.225,[ocean,rust,putty][j],linen);
    b(u,y+.078,-5.746,.087,.037,.067,[sage,brick,biscuit][j],linen);
  }
  b(x,.583,-5.803,.762,.049,.495,walnut,wood);
  emit('inSeat',x,.632,-5.786,.728,.079,.443,[.539,.245,.103],linen);
  b(x,.954,-6.058,.728,.238,.077,jade);
  for(const q of [-1,1]){
    b(x+q*.262,.995,-5.984,.031,.088,.075,bronze,brass);
    b(x+q*.262,1.044,-5.948,.033,.104,.023,bronze,brass);
  }
  b(x,1.432,-5.991,.771,.052,.238,honey,wood);
  for(const q of [-1,1])b(x+q*.247,1.324,-6.009,.044,.118,.207,bronze,brass);
  emit('inPot',x-.158,1.484,-5.987,.201,.193,.201,rust,china);
  emit('cyl',x-.158,1.665,-5.987,.173,.016,.173,ink,stone);
  for(let j=0;j<9;j++){
    const a=j*2.399,l=.137+.057*Math.sin(2.02*j);
    emit('inBlade',x-.158+Math.sin(a)*l*.46,1.669,-5.987+Math.cos(a)*l*.46,
      .094,.081+l,.172,[.113,.247,.077],8192|15,a);
  }
  for(let i=0;i<2;i++){
    b(x+.128,1.484+.063*i,-5.967,.238,.062,.161,i?sage:biscuit,linen);
    b(x+.115,1.499+.063*i,-5.884,.117,.031,.009,paper,linen);
  }
  // Turn the tiled base around the solid return behind the shoe bench.
  // Pin a shallow rain rail and key box to that return without entering
  // the service turn. The metal shelf is slotted to drain into its tray.
  b(-2.551,.014,-5.011,.058,1.054,2.138,sage,mosaic);
  b(-2.522,1.067,-5.011,.091,.056,2.139,honey,wood);
  b(-2.499,.012,-5.019,.07,.102,2.127,jade);
  b(-2.202,.005,-6.067,.696,1.048,.068,sage,mosaic);
  b(-2.202,1.056,-6.074,.702,.045,.031,honey,wood);
  b(-2.489,1.307,-4.807,.166,.68,.452,walnut,wood);
  for(let j=0;j<3;j++){
    b(-2.388,1.336+j*.212,-4.804,.041,.189,.394,jade);
    b(-2.364,1.426+j*.212,-4.862,.023,.068,.159,paper,china);
    emit('disc',-2.357,1.394+j*.212,-4.694,.047,.047,.023,bronze,brass,Math.PI/2);
  }
  b(-2.249,.004,-4.555,.442,.071,.639,jade);
  for(let j=0;j<6;j++)b(-2.412+j*.065,.074,-4.555,.036,.028,.61,steel);
  for(const q of [-1,1]){
    b(-2.318,.098,-4.551+.253*q,.041,.431,.038,jade);
    b(-2.328,.518,-4.553+.249*q,.371,.043,.053,bronze,brass);
  }
  b(-2.158,.516,-4.554,.055,.048,.534,bronze,brass);
  for(let j=0;j<2;j++){
    const u=-2.294+j*.02,v=-4.693+j*.22,h=.696+j*.125;
    emit('cyl',u,.101,v,.017,h+.127,.017,ink);
    emit('cyl',u,.164,v,.091,h-.151,.095,j?sage:ocean,linen);
    emit('cyl',u,.524,v,.102,.032,.102,biscuit);
    b(u,.213+h,v+.036,.036,.051,.102,honey,wood);
    b(u,.157+h,v+.079,.034,.089,.039,walnut,wood);
  }
  b(1.301,.008,-6.048,1.264,.138,.098,jade);
  b(1.301,.145,-6.043,1.266,.026,.087,bronze,brass);
  // Threshold mat and a concealed track stay within a few mm of the floor.
  b(0,.003,-5.748,1.111,.016,.578,brick,linen);
  for(const q of [-1,1])b(0,.018,-5.748+q*.216,1.063,.009,.019,biscuit,linen);
  b(0,.001,-6.093,1.025,.018,.089,steel);
  b(0,.016,-6.095,1.013,.009,.022,ink);
}

export function camelliaHall(f,K){
  plates();
  // Keep the established seed stream of the shells and roller leaves.
  let i=0;
  const emit=(mesh,x,y,z,w,h,d,c,m=metal,a=0,s=(++i*.618034)%1)=>
    K.emit(mesh,x,y,z,w,h,d,c,m,a,s,Math.max(w,h,d)<.53?62:148);
  const b=(...args)=>emit('box',...args);
  const lit=(x,y,z,w,h,d,c,power)=>b(x,y,z,w,h,d,c,glow,0,power);
  const A={emit,b,lit};
  receiver(f,A);
  arcade(A);
  passage(A);
  studio(A);
  Object.assign(f.extraViews??={},{
    camelliapost:[-.345,5.831,1.42,17,9,59,'Street parcel hatch'],
    camelliasill:[-.158,-3.677,1.559,6,9,76,'Studio landing']
  });
}
