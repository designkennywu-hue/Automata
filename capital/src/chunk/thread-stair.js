// Thread Lane. References for a blue gate, per-floor bell and terrazzo stair
// https://travel.yam.com/article/118021 and for sized laundry compartments
// https://www.itake.space/laundrytutotrial/ . Metres are fit to this fictional
// parcel. The tailor's ticket reader and brass hanger emblem are local.
import {MESH,lay} from '../meshes.js';
import {tube,box,quad} from './under-base.js';
import {stone,tile,metal,wood,linen,brass,bronze,walnut,paper,porcelain,mist,
  steel,rust,ink,blue,lamp} from './room-kit.js';
const jade=[.097,.235,.206],peacock=[.026,.117,.16],mosaic=stone|192,
  celadon=[.314,.477,.417],aged=[.511,.479,.402],vermilion=[.519,.043,.019];

// Reuse the concertina grille and the aggregate in each tread. No extra
// collision shapes from the wirework or individual stones.
function details(){
  if(MESH.threadGrille)return;
  const G=[],A=[],H=[];
  for(let i=0;i<5;i++){
    const x=i*.038;
    box(G,x,0,-.068,x+.022,2.32,.068);
    if(i<4)for(let j=0;j<4;j++)for(const q of [-1,1])
      tube(G,[[x+.012,.03+j*.57,q*.08],[x+.05,.30+j*.57,q*.08],[x+.012,.57+j*.57,q*.08]],.008,4);
  }
  lay('threadGrille',G);
  tube(H,[[-.198,.015,0],[-.203,.028,0],[0,.116,0],[.203,.028,0],[.198,.015,0],[-.198,.015,0]],.008,6);
  tube(H,[[0,.116,0],[0,.144,0],[.024,.156,0],[.029,.182,0],[.009,.2,0],[-.019,.195,0],[-.028,.178,0]],.008,6);
  lay('threadHanger',H);
  for(let i=0;i<84;i++){
    const p=Math.sin(9781*i+337)*1647,r=p-Math.floor(p),
      x=(i%21-10+.428*Math.sin(9*p))*.068,y=-.047-(Math.floor(i/21)+.369*Math.sin(17*p))*.028,d=.003+.007*r;
    quad(A,[[x-d,y,0],[x+.46*d,y-d*.66,0],[x+d,y,0],[x,y+.9*d,0]],[0,0,1]);
  }
  for(const z of [-.068,-.045])quad(A,[[-.735,0,z],[.735,0,z],[.735,0,z+.009],[-.735,0,z+.009]],[0,1,0]);
  lay('threadGrit',A);
  // 春 cut into a red diamond on the sliding door. Strokes are in a
  // 10 x 10 calligraphic grid, viewed from the foot of the upper flight.
  const strokes=[],diamond=[];
  quad(diamond,[[0,0,0],[.5,.5,0],[0,1,0],[-.5,.5,0]],[0,0,1]);
  for(const [x,y,X,Y,r] of [[1.5,1.4,8.7,1.3,.3],[2.1,2.81,7.94,2.71,.28],
    [.5,4.07,9.5,4,.37],[5,.18,4.06,3.76,.37],[4.06,3.76,2.53,5.52,.35],
    [2.53,5.52,.28,6.98,.3],[5.95,4.09,7.3,5.71,.36],[7.3,5.71,9.66,6.95,.33],
    [3,5.87,3.08,9.82,.32],[6.99,5.87,6.93,9.83,.32],[3,6.08,7.2,6.03,.29],
    [3.15,7.76,6.81,7.69,.24],[3.16,9.46,6.86,9.44,.28]]){
    const d=Math.hypot(X-x,Y-y),u=(y-Y)*r/d,v=(X-x)*r/d;
    quad(strokes,[[x+u,y+v],[X+u,Y+v],[X-u,Y-v],[x-u,y-v]]
      .map(([a,b])=>[(a-5)/10,1-b/10,0]),[0,0,1]);
  }
  lay('threadSpring',strokes);lay('threadPaper',diamond);
}

function locker(f,{b,emit,lit}){
  const x=4.296;
  // Four shut lockers, a central return and a code reader in a dry reveal.
  b(x,0,3.068,1.424,2.757,.205,jade,mosaic);
  for(const q of [-1,1])b(x+q*.666,0,3.38,.088,2.764,.445,jade,metal);
  b(x,0,3.331,1.264,.977,.453,ink,metal);
  b(x,1.574,3.335,1.269,1.183,.452,ink,metal);
  b(x,.031,3.551,1.268,.136,.12,steel,metal);
  for(const h of [.181,1.593])for(const q of [-1,1]){
    const u=x+q*.309;
    b(u,h,3.582,.606,.746,.06,h<1?jade:celadon,metal);
    b(u,h+.537,3.618,.493,.139,.029,peacock,metal);
    b(u-.118,h+.576,3.642,.175,.058,.027,paper,linen);
    b(u+.117,h+.56,3.646,.177,.037,.078,bronze,brass);
    lit(u+.181,h+.641,3.638,.031,.012,.017,q>0?lamp:celadon,1.42);
    for(let j=0;j<4;j++)b(u,h+.084+j*.038,3.629,.289,.019,.039,steel,metal);
  }
  b(x,2.369,3.574,1.26,.381,.101,peacock,metal);
  emit('threadHanger',x,2.423,3.649,1.45,1.21,1.2,bronze,brass,0,.24,148);
  for(const q of [-1,1])b(x+q*.46,2.525,3.639,.214,.012,.022,bronze,brass);
  b(x,.927,3.393,1.278,.099,.434,steel,metal);
  // Fold-down tray at pickup height. Raised hinge knuckles and rubber lip.
  b(x,.983,3.803,1.244,.043,.376,celadon,metal);
  for(const q of [-1,1]){
    b(x+.535*q,.975,3.629,.125,.068,.082,bronze,brass);
    b(x+.604*q,1.022,3.805,.031,.038,.326,jade,metal);
  }
  b(x,1.014,3.971,1.206,.023,.031,ink,metal);
  b(x,1.537,3.444,1.246,.048,.418,peacock,metal);
  lit(x-.156,1.521,3.574,.74,.023,.026,lamp,1.95);
  // Folded trousers, linen and paper band with a torn order stub.
  for(let j=0;j<3;j++){
    const h=1.029+j*.065,u=x-.114+.021*j;
    b(u,h,3.43,.554-.032*j,.059,.403,[blue,rust,paper][j],linen,.033*j);
    b(u,h+.023,3.633,.484-.037*j,.013,.022,[steel,vermilion,aged][j],linen);
  }
  b(x+.041,1.224,3.449,.115,.013,.407,paper,linen);
  b(x+.041,1.081,3.659,.114,.156,.011,paper,linen);
  for(let i=0;i<8;i++)b(x+.002+.01*i,1.133,3.668,i%3?.004:.008,.049,.006,ink,linen);
  b(x+.493,1.024,3.407,.272,.514,.424,steel,metal);
  b(x+.493,1.141,3.621,.219,.311,.04,ink,metal);
  lit(x+.493,1.262,3.647,.152,.146,.016,celadon,1.48);
  b(x+.493,1.303,3.661,.088,.062,.019,blue,metal);
  lit(x+.493,1.172,3.648,.052,.013,.011,lamp,1.57);
  f.mark('collection hatch',x,3.803,1.026);
}

function foyer(f,{b,emit,lit,plaque},T){
  b(5.28,2.761,3.468,3.432,T-2.766,.252,aged,mosaic);
  // Eliminate the void behind the locker when looking back down the stairs.
  b(4.305,0,1.61,1.47,T-.233,.106,celadon,mosaic);
  b(5.091,2.852,2.52,.156,T-3.09,2.019,aged,mosaic);
  b(6.067,2.409,3.434,1.853,.068,.219,peacock,metal);
  b(6.067,2.447,3.411,1.83,.324,.074,celadon,mosaic);
  for(let j=0;j<17;j++)b(5.189+j*.109,2.475,3.485,.017,.292,.035,jade,metal);
  b(6.082,2.781,3.607,1.711,.504,.062,peacock,metal);
  plaque(6.082,2.834,3.656,1.517,8,peacock);
  // Rubber scraper mat inside the tracked gate and a waxed tile border.
  b(6.069,.002,3.449,1.836,.014,.198,steel,metal);
  b(6.062,.001,2.404,1.771,.009,1.876,celadon,tile|128);
  b(6.103,.011,2.734,1.127,.012,.69,peacock,linen);
  for(let j=0;j<7;j++)b(6.103,.022,2.468+.089*j,1.057,.006,.031,steel,linen);
  for(const x of [5.328,6.825])b(x,.008,2.404,.033,.006,1.873,jade,stone);
  for(const z of [3.382,3.5])b(6.077,.011,z,1.86,.01,.013,bronze,brass);
  for(const x of [5.155,6.945])b(x,.018,3.471,.104,2.398,.192,peacock,metal);
  emit('threadGrille',5.203,.043,3.468,1,1,1,peacock,metal,0,.33,148);
  b(5.402,.076,3.469,.044,2.296,.196,steel,metal);
  b(5.403,.879,3.621,.036,.384,.046,bronze,brass);
  for(const y of [.895,1.209])b(5.403,y,3.584,.038,.035,.093,bronze,brass);
  // Entry buzzer, speaker grille, name label and polished bell.
  b(5.125,1.128,3.597,.206,.551,.096,ink,metal);
  b(5.125,1.143,3.659,.182,.515,.042,mist,metal);
  emit('disc',5.125,1.524,3.686,.099,.099,.019,ink,metal);
  for(let j=0;j<5;j++)b(5.126,1.378+.019*j,3.686,.119,.009,.012,steel,metal);
  b(5.124,1.292,3.693,.143,.051,.015,paper,linen);
  emit('disc',5.125,1.184,3.697,.076,.076,.042,bronze,brass);
  // Shallow letterboxes recessed into the stair's right wall, facing inward.
  b(6.984,.839,2.399,.095,.867,1.423,peacock,metal);
  for(let j=0;j<3;j++){
    const z=1.945+.451*j;
    b(6.93,.871,z,.043,.779,.425,j===1?celadon:mist,metal);
    b(6.904,1.422,z,.025,.053,.342,ink,metal);
    b(6.891,1.476,z,.071,.036,.368,steel,metal);
    b(6.895,1.278,z,.037,.083,.145,paper,linen);
    emit('disc',6.887,1.076,z-.111,.041,.041,.034,bronze,brass,-Math.PI/2);
    if(j===1)b(6.867,1.427,z-.028,.077,.026,.217,paper,linen,.107);
  }
  b(6.121,T-.297,2.496,1.191,.073,.182,steel,metal);
  lit(6.121,T-.32,2.496,1.046,.032,.122,[1,.868,.658],2.23);
  f.mark('separate apartment entry',6.123,3.46,.019);
}


// Turn the two sloping dado bands into a continuous horizontal course at
// the half landing. Inlay grit 4 mm proud of the brass-edged concrete steps.
function flightFit(f,{emit,b,cyl,lit,plant},T){
  const half=T*.5;
  if(!MESH.threadDado){
    const F=[],B=[];
    quad(F,[[0,0,0],[0,0,1],[0,2,1],[0,1,0]],[1,0,0]);
    quad(B,[[.005,1,0],[.005,2,1],[.005,2.042,1],[.005,1.042,0]],[1,0,0]);
    lay('threadDado',F);lay('threadBorder',B);
  }
  for(const {x,y,z,run,rise,dir,n} of f.flights){
    for(let j=0;j<n;j++)
      emit('threadGrit',x,y+rise*(j+1)/n+.004,z+dir*(j*run/n-.004),
        j%2?1:.939,1,1,j%3?steel:aged,stone,dir<0?0:Math.PI,.23,62);
    const side=dir===1?3.57:6.99,turn=dir<0?Math.PI:0;
    // Stop the high band at the edge of the door pocket.
    const length=dir>0?run-.845:run,dh=rise*length/run;
    for(const [mesh,c] of [['threadDado',celadon],['threadBorder',jade]])
      emit(mesh,side,y+1.115-dh,z,1,dh,length,c,mosaic,turn,0,148);
    b(side,half-1,-3.469,.032,2.11,2.092,celadon,mosaic);
    b(side,half+1.108,-3.469,.055,.087,2.096,jade,metal);
  }
  // A deep return at the back of the stairs becomes a vented service
  // cupboard. Louvres sit in a real recess with pipes behind them.
  b(5.282,half-.008,-4.501,3.412,1.119,.074,celadon,mosaic);
  b(5.282,half+1.102,-4.461,3.412,.088,.049,jade,metal);
  b(5.282,half+1.185,-4.496,3.418,1.061,.046,aged,mosaic);
  for(const q of [-1,1]){
    b(5.283+q*1.376,half+2.246,-4.594,.664,1.029,.402,aged,mosaic);
    cyl(5.282+q*.701,half+2.141,-4.792,.088,1.361,steel);
    b(5.282+q*1.023,half+2.234,-4.447,.067,1.062,.189,peacock,metal);
  }
  b(5.282,half+3.271,-4.608,3.433,T+3.124-half-3.271,.426,aged,mosaic);
  b(5.282,half+2.214,-4.444,2.265,.078,.236,peacock,metal);
  for(let i=0;i<9;i++)b(5.282,half+2.292+i*.113,-4.519,2.039,.067,.158,jade,metal);
  b(5.284,half+2.104,-4.403,1.188,.108,.123,steel,metal);
  lit(5.284,half+2.135,-4.332,1.073,.053,.034,[1,.886,.724],2.1);
  // Utility meters with dials, feed conduits, panel handles and posted notes.
  for(let j=0;j<3;j++){
    const x=5.667+.34*j;
    cyl(x,half+.169,-4.39,.041,1.11,steel);
    b(x,half+1.184,-4.385,.311,.541,.125,steel,metal);
    b(x,half+1.218,-4.308,.281,.476,.043,mist,metal);
    emit('disc',x,half+1.443,-4.268,.212,.212,.072,peacock,metal);
    b(x,half+1.514,-4.224,.154,.061,.018,paper,linen);
    for(let k=-2;k<=2;k++)b(x+.024*k,half+1.523,-4.211,.015,.041,.009,ink,metal);
    b(x,half+1.304,-4.265,.117,.038,.079,bronze,brass);
  }
  b(4.66,half+1.27,-4.418,1.067,.708,.091,walnut,wood);
  b(4.66,half+1.301,-4.356,.999,.65,.056,peacock,metal);
  for(const [x,h,c] of [[4.142,1.35,paper],[4.493,1.47,aged],[4.835,1.406,vermilion]]){
    const u=x+.128;
    b(u,half+h,-4.316,.232,.364,.033,c,linen);
    emit('disc',u,half+h+.318,-4.291,.03,.03,.019,bronze,brass);
    for(let j=0;j<4;j++)b(u,half+h+.082+j*.049,-4.293,j===3?.084:.162,.013,.012,c===vermilion?paper:steel,linen);
  }
  plant(3.943,half+.003,-4.107,.756,peacock);
}

function landing({b,cyl,emit,plant,lit,print},T){
  // A sliding timber leaf pockets behind the balustrade. Keep the inner
  // face flush to the stair wall, outside the inclined rail and posts.
  for(const z of [1.591,3.502])b(3.465,T,z,.252,2.408,.149,walnut);
  b(3.477,T+2.398,2.547,.271,.142,2.091,walnut);
  b(3.468,T+.003,2.534,.268,.017,1.79,bronze,brass);
  b(3.558,T+.04,1.106,.024,2.324,.913,walnut);
  b(3.59,T+2.369,1.609,.083,.053,1.966,bronze,brass);
  for(const [h,H] of [[.155,.629],[.933,1.295]]){
    b(3.57,T+h,1.107,.007,H,.716,bronze,brass);
    b(3.575,T+h+.023,1.107,.006,H-.045,.668,[.274,.117,.059],wood);
  }
  b(3.586,T+1.173,1.495,.024,.241,.072,bronze,brass);
  b(3.598,T+1.198,1.495,.012,.188,.042,steel,metal);
  emit('threadPaper',3.584,T+1.313,1.107,.634,.634,1,vermilion,linen,Math.PI/2,.83,62);
  emit('threadSpring',3.59,T+1.472,1.107,.32,.32,1,paper,brass,Math.PI/2,.47,62);
  b(3.616,T+.039,3.402,.078,2.306,.071,peacock,metal);
  b(4.423,T+.039,3.402,.072,2.306,.071,peacock,metal);
  b(4.019,T+.043,3.405,.799,.39,.054,peacock,metal);
  for(let j=-4;j<=4;j++)b(4.019+.081*j,T+.432,3.405,.024,1.831,.028,mist,metal);
  for(const h of [.416,1.103,2.251])b(4.019,T+h,3.4,.812,.074,.078,jade,metal);
  // Lacquered jambs with alternating brass studs.
  for(const z of [1.601,3.493]){
    b(3.61,T+.074,z,.024,2.259,.092,vermilion,linen);
    for(let j=0;j<5;j++)
      emit('disc',3.629,T+.177+j*.504,z,.031,.031,.021,bronze,brass,Math.PI/2);
  }
  b(3.589,T+2.575,2.526,.055,.291,.662,peacock,metal);
  // Porcelain house number 2.
  for(const y of [2.616,2.712,2.808])b(3.622,T+y,2.526,.028,.025,.119,paper,metal);
  for(const q of [-1,1])b(3.621,T+2.669+.048*q,2.526-.047*q,.031,.089,.027,paper,metal);
  b(3.731,T+2.968,2.522,.326,.159,.459,bronze,brass);
  lit(3.73,T+2.92,2.523,.248,.074,.375,lamp,2.3);
  b(5.24,T+.011,1.459,.055,1.09,.067,steel,metal);
  b(5.285,T+1.068,1.471,.155,.071,.122,bronze,brass);
  // The extended landing has a shoe cupboard and a bowl for keys.
  b(6.592,T+.021,2.481,.663,.097,1.386,ink);
  b(6.599,T+.115,2.478,.583,.664,1.306,walnut);
  for(let j=0;j<3;j++){
    const z=2.059+.421*j;
    b(6.282,T+.121,z,.039,.636,.405,aged,wood);
    for(let i=0;i<6;i++)b(6.259,T+.22+i*.067,z,.027,.026,.339,mist,metal);
    b(6.227,T+.683,z,.077,.038,.13,bronze,brass);
  }
  b(6.587,T+.778,2.484,.714,.051,1.403,aged,stone);
  print(6.984,T+1.228,2.267,.923,.617,jade,-Math.PI/2,1);
  b(6.879,T+2.158,2.282,.303,.088,.549,bronze,brass);
  lit(6.764,T+2.122,2.282,.066,.039,.497,lamp,1.834);
  plant(6.548,T+.832,2.882,.694,rust);
  cyl(6.491,T+.83,2.397,.227,.058,bronze,brass);
  cyl(6.491,T+.885,2.397,.202,.011,peacock,metal);
  for(const q of [-1,1]){
    cyl(6.492,T+.896,2.397+.031*q,.037,.012,paper,brass);
    b(6.524,T+.896,2.397+.031*q,.058,.011,.017,bronze,brass);
  }
  // Two pairs of slippers tucked along the cabinet rather than in the aisle.
  for(let j=0;j<4;j++){
    const z=2.02+.143*j+(j>1?.157:0),turn=.036*(j-1),x=5.985+.026*Math.sin(j*6.97);
    b(x,T+.005,z,.25,.024,.104,ink,linen,turn);
    b(x,T+.026,z,.248,.013,.101,aged,linen,turn);
    b(x+.036,T+.038,z,.102,.042,.104,j>1?rust:blue,linen,turn);
    b(x+.011,T+.076,z,.01,.007,.096,porcelain,linen,turn);
  }
  for(let i=0;i<3;i++)b(6.454,T+.829+.029*i,2.045,.201,.027,.269,[ink,paper,blue][i],linen,.129*i);
}

export function threadStair(f,K,T){
  details();
  locker(f,K);
  foyer(f,K,T);
  flightFit(f,K,T);
  landing(K,T);
  Object.assign(f.special??={},{
    threadpost:[5.021,5.186,1.361,16,3,70],
    halfturn:[6.127,-2.748,T/2+1.55,54,1,77],
    threadkey:[5.68,2.532,T+1.514,85,1,77],
    threadstep:[6.127,2.572,1.57,4,-14,74],
    threadporch:[4.398,2.524,T+1.541,-89,16,74]
  });
}
