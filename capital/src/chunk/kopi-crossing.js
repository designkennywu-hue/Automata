// A low table across the service lane. Use the coffee shop's bearing for
// the drive-over ramps. The clinic's tiled apron is skewed by 2.83 degrees.
// Visual precedent: Ang Mo Kio Street 31. Painted blocks follow the ramp.
// https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/road_commuter_facilities/friendly-streets.html
import {MESH,lay} from '../meshes.js';
import {quad} from './under-base.js';
import {metal,stone,tile,shade,brass,ink,steel,bronze} from './room-kit.js';
import {slate,ivory} from './fern-materials.js';

const tar=[.103,.116,.113],mark=[.742,.711,.593],gold=[.817,.415,.05],pave=[.413,.393,.325];
const top=[0,1,0],grit=stone|128;

function shapes(){
  if(MESH.inKopiCamber)return;
  // A single sealed profile supplies both road approaches. The opposite
  // faces agree at the central slab. The markings follow the same grade.
  const F=[],P=(u,v)=>[u,.555-.89*u,v];
  quad(F,[P(-.5,-.5),P(-.5,.5),P(.5,.5),P(.5,-.5)],top);
  for(const a of [-.5,.5]){
    quad(F,[P(a,.5),P(a,-.5),[a,0,-.5],[a,0,.5]],[a,0,0]);
    quad(F,[P(-.5,a),P(.5,a),[.5,0,a],[-.5,0,a]],[0,0,a]);
  }
  lay('inKopiCamber',F);
  const paint=[];
  for(let j=0;j<13;j++){
    const u=j%2?-.431:.08,U=u+.347,v=(j-6.43)/13,V=v+.066;
    quad(paint,[P(u,v),P(u,V),P(U,V),P(U,v)],top);
  }
  lay('inKopiChecks',paint);
  // Tactile studs share a mesh so the array costs one placement per end.
  const studs=[];
  for(let j=-10;j<=10;j++)for(let i=-2;i<=2;i++){
    const p=(h,k)=>[.047*j+(.015-.004*h)*Math.cos(k*Math.PI/4),h,.182*i+(.055-.012*h)*Math.sin(k*Math.PI/4)];
    for(let k=0;k<8;k++){
      const a=p(0,k),c=p(1,k);
      quad(studs,[a,c,p(1,k+1),p(0,k+1)],[Math.cos((k+.5)*Math.PI/4),.05,Math.sin((k+.5)*Math.PI/4)]);
      if(k<3)quad(studs,[p(1,0),p(1,1+k*2),p(1,2+k*2),p(1,3+k*2)],top);
    }
  }
  lay('inKopiStuds',studs);
}

function channel({b},z,start,end,y){
  const n=Math.ceil((end-start)/.683),d=(end-start)/n;
  b((start+end)/2,y-.061,z,end-start,.048,.166,ink,metal);
  for(let i=0;i<n;i++){
    const x=start+d*(i+.5);
    b(x,y-.025,z,d-.009,.021,.144,steel,metal);
    for(let j=-4;j<=4;j++)b(x+j*d*.103,y-.007,z,.025,.007,.093,ink,metal);
  }
  for(const q of [-1,1])b((start+end)/2,y-.023,z+q*.084,end-start,.022,.018,steel,metal);
}

export function crossing(K){
  shapes();
  const {b,cyl,emit,roll}=K;
  // Roll the old 111 mm shop step down to the new floor. The raised
  // table sits 53 mm above the road, 11 mm above the older tiled walk.
  b(-.124,-.084,4.35,10.974,.059,1.512,slate,stone);
  for(let j=0;j<2;j++)for(let i=-7;i<=7;i++){
    const x=i*.716-.169;
    b(x,-.04,3.956+j*.721,.71,.039,.714,shade(pave,.871+roll()*.226),grit);
  }
  channel(K,5.116,-5.538,5.196,-.001);
  b(0,-.067,7.926,2.806,.062,5.446,tar,grit);
  for(const q of [-1,1]){
    const turn=q<0?Math.PI:0;
    emit('inKopiCamber',q*1.844,-.065,7.926,.878,.06,5.447,tar,grit,turn,.438,212);
    emit('inKopiChecks',q*1.844,-.061,7.926,.878,.06,5.441,gold,metal,turn,.748,192);
    b(q*1.341,-.009,7.926,.073,.009,5.415,mark,metal);
    for(let j=0;j<4;j++){
      const x=q*(2.596+j*.746);
      b(x,-.063,5.362,.58,.014,.069,mark,metal);
    }
  }
  for(let j=0;j<6;j++)b(0,-.01,5.556+.898*j,2.451,.011,.454,shade(mark,.91+.07*roll()),metal);
  for(const z of [4.683,10.836]){
    b(0,-.029,z,1.463,.035,.394,gold,tile);
    emit('inKopiStuds',0,.006,z,1.427,.008,.334,[.495,.252,.047],brass,0,.234,54);
  }
  // Slip the last apron beneath the skewed clinic tiles. An underlap
  // covers sub-centimetre rounding at the join between the two systems.
  b(.018,-.07,11.019,2.248,.049,.74,pave,grit);
  for(const q of [-1,1]){
    const x=q*1.665;
    cyl(x,-.014,4.688,.219,.12,slate);
    cyl(x,.091,4.688,.109,.914,ink);
    for(let j=0;j<3;j++)cyl(x,.198+.277*j,4.688,.118,.137,ivory);
    cyl(x,.988,4.688,.131,.038,bronze,brass);
  }
  // A steel drop-off drain follows the opposite wall below the hatch.
  channel(K,-11.37,-5.082,4.685,-.031);
  for(let j=-4;j<=4;j++)b(j*1.067,-.073,-10.456,1.058,.049,1.638,shade(pave,.723+roll()*.17),grit);
  for(const x of [1.898,4.246]){
    b(x,-.09,-11.856,.059,.016,.737,gold,metal);
    b(x+(x<3?.167:-.167),-.09,-12.238,.385,.016,.057,gold,metal);
  }
}
