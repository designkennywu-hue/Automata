// A threshold shared by two craft streets and a tram island. In plan the
// two running tracks are 10 m apart. Leave the full 3 m sweep on each side
// entirely in the original track paving, including the rising rail heads.
import {lay,MESH} from '../meshes.js';
import {frame} from './room-sites.js';
import {kit,shade,stone,brass,metal,china,ink,bronze,paper,blue,steel} from './room-kit.js';

const cream=[.651,.576,.438],basalt=[.057,.052,.046],ochre=[.57,.305,.047];
// Dark bands and pale setts have common edges, no coplanar overlay. One
// repeat is instanced to fit each side. There are no individual stones
// in the collision index, just the continuous course below.
function paving(){
  if(MESH.inCalcada0)return;
  const n=24;
  for(const stripe of [0,1]){
    const faces=[];
    const vertex=(i,j)=>{
      const t=i/n;
      const v=j===0?-.5:j===7?.5:(j-3.5)*.136+.078*Math.sin(t*2*Math.PI);
      return [t-.5,0,v];
    };
    for(let i=0;i<n;i++)for(let j=stripe;j<7;j+=2){
      faces.push({P:[vertex(i,j),vertex(i,j+1),vertex(i+1,j+1),vertex(i+1,j)],N:Array(4).fill([0,1,0])});
    }
    lay('inCalcada'+stripe,faces);
  }
}
export function terracesCourt(world,batches,start){
  paving();
  const site=frame(-59,10.03,6663.46,0),K=kit(site,82,{frontEdge:-99,H:0});
  const {b,emit,lit,cyl}=K;
  function run(a,e,n){
    const pitch=(e-a)/n;
    b((a+e)*.5,-.021,0,e-a,.037,2.31,basalt,stone);
    for(let i=0;i<n;i++){
      const x=a+pitch*(i+.5);
      emit('inCalcada0',x,.018,0,pitch,1,1.94,cream,stone,0,.27,148);
      emit('inCalcada1',x,.018,0,pitch,1,1.94,basalt,stone,0,.66,148);
    }
    for(const side of [-1,1]){
      b((a+e)*.5,.016,side*1.063,e-a,.005,.087,paper,stone);
      for(let i=0;i<n*2;i++){
        const x=a+pitch*(i+.5)/2;
        b(x,.016,side*1.231,pitch*.5-.013,.013,.152,shade(cream,.6+.13*K.roll()),stone);
      }
    }
  }
  run(-20.76,-7.17,5);run(-2.83,2.83,2);run(7.17,13.04,2);
  // Warning tiles at the two pedestrian refuges and both outside edges.
  for(const x of [-6.84,-3.16,3.16,6.84]){
    b(x,-.02,0,.636,.041,2.315,ochre,stone);
    for(let j=-5;j<=5;j++){
      b(x,.021,j*.205,.537,.009,.046,shade(ochre,1.4),stone,0,.1,62);
    }
  }
  // A recessed enamel directory on the approach, modelled on both faces.
  // The line on it is the local route with the current stop in brass.
  for(const [x,z,sign] of [[-8.38,1.64,1],[9.23,1.64,-1]]){
    const col=sign===1?blue:[.216,.038,.029];
    for(const u of [-.456,.456]){
      cyl(x+u,0,z,.162,.179,steel,metal);
      cyl(x+u,.173,z,.08,2.183,ink,metal);
      cyl(x+u,2.332,z,.107,.072,bronze,brass);
    }
    b(x,.762,z,.892,1.498,.081,bronze,brass);
    for(const side of [-1,1]){
      const at=(u,y,w,h,c,m=china)=>b(x+u,y,z+side*.066,w,h,.007,c,m,0,.283,86);
      b(x,.794,z+side*.047,.839,1.435,.021,col,metal);
      at(0,.877,.734,1.013,cream);
      at(0,1.299,.646,.032,col);
      for(let j=-2;j<=2;j++){
        const u=j*.148;
        b(x+u,1.267,z+side*.076,.072,.095,.009,j?col:ochre,china);
        b(x+u,1.12-j%2*.065,z+side*.076,.104,.021,.009,ink,metal);
      }
      for(const k of [-1,1]){
        b(x+k*.198,1.524,z+side*.075,.277,.251,.011,k<0?blue:[.288,.065,.036],china);
        for(let j=0;j<3;j++)b(x+k*.198,1.58+j*.046,z+side*.086,.18-j*.024,.018,.006,paper,china);
      }
      at(0,1.976,.364,.045,paper);
      at(0,2.021,.061,.142,paper);
      for(const k of [-1,1])at(k*.24,2.001,.027,.114,paper);
      lit(x,2.199,z+side*.075,.811,.019,.022,[1,.74,.44],1.7);
    }
    b(x,2.254,z,1.116,.049,.29,ink,metal);
  }
  for(const {mesh,near,rows} of K.groups.values()){
    world.draws.push({mesh,near,first:start/12,count:rows.length/12,
      x:site.x,y:site.y+1,z:site.z,r:23,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  function view(type,key,x,y,z,yaw,pitch,fov){
    const cam={x,y,z,yaw,pitch,fov,dist:0,mood:'dawn'};
    world.shotsExtra[key]=cam;
    world.walkSpots.push(cam);
    world.interiors.find(f=>f.type===type).looks.push({key,id:key});
  }
  view('wine','landingcourt',-59.5,16.45,6667.98,-1.43,13.8,72);
  view('wine','cooper',-57.08,11.89,6655.288,-46,1.1,61);
  view('pottery','kilnside',-61.11,11.953,6658.085,79,1.1,72);
  view('pottery','crossing',-71.65,11.84,6663.18,-80.5,10,68);
  view('pottery','tiledwalk',-60.52,16.13,6672.22,-4.9,18.11,66);
  return start;
}
