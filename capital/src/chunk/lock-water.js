// The lock and the apron are parts of the district, independent of the
// fit-out. Keep these groups outside the local lighting volume.
import {gateLeaves} from './lock-leaves.js';
import {lay,MESH} from '../meshes.js';
import {box,tube} from './under-base.js';
import {metal,ink,steel,bronze,mist,porcelain,stone,shade} from './room-kit.js';
const amber=[1,.461,.069],cream=[.839,.813,.624],cold=[.32,.863,.904],
  graphite=[.052,.073,.093],green=[.031,.177,.139],red=[.592,.021,.012];
const {PI,cos,sin}=Math;
function shape(){
  if(MESH.inLockBuoy)return;
  const rope=[],bands=[],buoy=[],posts=[],wire=[],edge=[],low=[];
  for(let i=0;i<4;i++){
    const arc=Array.from({length:13},(_,j)=>{
      const a=(i*.5+j/24)*PI;return [.326*cos(a),.326*sin(a),0];
    });
    tube(buoy,arc,.076,9);
    tube(bands,arc.slice(4,8),.081,9);
  }
  const loop=Array.from({length:49},(_,i)=>[.419*cos(i*PI/24),.419*sin(i*PI/24),.011]);
  tube(rope,loop,.013,5);
  for(const [n,F] of [['Buoy',buoy],['Band',bands],['Line',rope]])lay('inLock'+n,F);
  for(let i=0;i<7;i++){
    const x=-6+i*2;
    box(posts,x-.049,0,-.051,x+.049,1.132,.051);
    box(posts,x-.096,0,-.077,x+.096,.135,.077);
    box(edge,x-.051,.883,-.053,x+.051,1.036,.053);
  }
  box(low,-6.002,0,-.123,6.002,.172,.123);
  box(posts,-6.096,1.134,-.085,6.096,1.221,.085);
  for(let j=1;j<6;j++)box(wire,-6,.189+j*.148,-.012,6,.21+j*.148,.012);
  lay('inLockGuard',posts);lay('inLockWire',wire);
  lay('inLockBelt',edge);lay('inLockFoot',low);
}
export function approaches(E,K){
  shape();gateLeaves(K);
  const {emit,b,lit}=K;
  // Fixed enamel plate on the head wall. A generic illuminated shop
  // advert at this height would be mistaken for a third tenant.
  b(0,18.858,-2.456,13.538,2.884,.245,graphite,metal);
  emit('valeLOCK',-2.217,19.494,-2.304,6.621,1.664,.121,cream,7,0,1.276,387);
  emit('inLock07',2.097,19.477,-2.303,1.826,1.747,3,amber,7,0,1.735,387);
  for(const s of [-1,1]){
    const x=s*15.608;
    // External ladder access to the machine enclosure, signal cowls and
    // protection on the existing towers. No usable roof route is implied.
    for(const h of [21.034,25.674])b(x,h,2.548,6.151,.222,.321,steel,metal);
    b(x,21.429,2.578,4.667,3.886,.161,graphite,metal);
    for(let j=0;j<11;j++)b(x,21.558+j*.328,2.697,4.491,.178,.192,steel,metal);
    for(const y of [21.45,25.26])lit(x,y,2.796,4.456,.1,.046,cold,1.291);
    for(const k of [-1,1])b(x+s*2.028+k*.272,15.59,2.923,.061,11.166,.053,mist,metal);
    for(let i=0;i<35;i++)b(x+s*2.028,15.705+i*.312,2.927,.531,.042,.044,steel,metal);
    for(let i=0;i<5;i++)b(x+s*2.028,16.049+i*2.367,2.493,.657,.079,.891,graphite,metal);
    b(x,16.91,2.253,1.682,1.884,.259,ink,metal);
    b(x,18.749,2.774,1.91,.133,1.546,graphite,metal);
    b(x,16.762,2.477,1.567,.148,.774,steel,metal);
    lit(x,17.121,2.394,1.247,1.248,.027,red,3.651);
    b(x,25.936,.06,6.224,.159,6.96,ink,metal);
    for(let i=0;i<5;i++)b(x-2.851+i*1.423,26.081,3.247,.065,1.017,.071,steel,metal);
    for(const h of [26.578,27.094])b(x,h,3.246,5.784,.066,.068,amber,metal);
    // Rack down the full height of the chamber wall beside each fall.
    for(const i of [18.811,27.327]){
      b(s*i,-.21,-2.467,.475,17.52,.878,graphite,metal);
      b(s*i,-.208,-1.989,.343,17.516,.082,steel,metal);
    }
    for(let j=0;j<8;j++)b(s*(18.852+j*1.186),17.39,-2.239,.159,1.087,.156,steel,metal);
    for(const y of [17.99,18.46])b(s*23.006,y,-2.247,8.635,.079,.099,amber,metal);
  }
  // Public promenade. Align the breaks in the bollards to the doors
  // and the narrow public deck, leaving the Fuxing access straight.
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const x=s*(18.584+j*12.21);
      for(const [name,col,r] of [['Guard',steel,227],['Wire',mist,76],['Belt',amber,124],['Foot',graphite,400]])
        emit('inLock'+name,x,23.997,-6.41,1,1,1,col,metal,0,.472,r);
    }
    for(const x of [6.745,10.113,13.425]){
      E.cyl(s*x,-.041,-7.127,.217,.137,ink);
      E.cyl(s*x,.093,-7.127,.168,.837,graphite);
      E.cyl(s*x,.712,-7.127,.177,.123,amber);
      E.cyl(s*x,.929,-7.127,.177,.036,mist);
    }
    E.b(s*7.614,-.023,-7.595,9.921,.016,.145,amber,metal);
    for(let i=0;i<6;i++)E.b(s*(7.329+i*.886),-.026,-8.264,.217,.019,1.119,amber,metal,s*.52);
    for(let i=0;i<4;i++){
      const v=-8.23-i*1.013;
      E.b(s*1.317,-.028,v,2.358,.013,.411,porcelain,stone);
    }
    for(const [mesh,col] of [['Buoy',red],['Band',porcelain],['Line',mist]])
      E.emit('inLock'+mesh,s<0?-11.124:10.476,1.421,-3.867,1,1,1,col,metal,0,.829,96);
  }
}

