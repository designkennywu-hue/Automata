// Return stair and covered tea landing on the wider side of the pontoon.
import {lay,MESH} from '../meshes.js';
import {tube,box} from './under-base.js';
import {metal,steel,honey,wood,ink,stone,brass,bronze} from './room-kit.js';
const dark=[.029,.062,.069],zinc=[.287,.312,.299],white=[.788,.733,.596];
const west=-17.932,east=-15.356,run=4.48,rise=2.15,turn=-2.407,end=turn+run;
function stringer(){
  if(MESH.inNaruRail)return;
  const guard=[],cap=[],side=[];
  for(const s of [-1,1]){
    const p=(i,h=0)=>[s*1.103,i*rise+h,i*run];
    tube(cap,[p(0,1.185),p(1,1.185)],.044,9);
    for(const h of [.275,.54,.806,1.01])tube(guard,[p(0,h),p(1,h)],.019,6);
    for(let i=0;i<=7;i++)tube(guard,[p(i/7,-.05),p(i/7,1.176)],.032,7);
    tube(side,[p(0,-.041),p(1,-.041)],.105,6);
  }
  lay('inNaruRail',guard);lay('inNaruGrip',cap);lay('inNaruString',side);
}
export function naruStair(E,f){
  stringer();
  const {b,cyl,emit}=E;
  const flights=f.flights=[{x:west,y:0,z:end,dir:-1,run,rise},{x:east,y:rise,z:turn,dir:1,run,rise}];
  for(const {x,y,z,dir} of flights){
    for(let i=0;i<14;i++){
      const t=z+dir*(i+.5)*.32,H=y+rise*(i+1)/14;
      b(x,H-.172,t,2.178,.169,.324,dark,metal);
      b(x,H-.041,t,2.212,.041,.317,zinc,metal);
      b(x,H-.001,t-dir*.133,2.107,.004,.038,white,metal);
    }
    for(const [n,c,m] of [['Rail',steel,metal],['Grip',honey,wood],['String',ink,metal]])
      emit('inNaru'+n,x,y,z,1,1,1,c,m,dir>0?0:Math.PI,.63,225);
  }
  b(-16.649,1.867,-3.732,4.972,.283,2.682,zinc,metal);
  b(-14.256,4.036,3.583,4.641,.264,3.042,zinc,metal);
  function rail(x,v,len,angle,y){
    const n=Math.ceil(len/1.02);
    for(let i=0;i<=n;i++){
      const dx=len*(i/n-.5);
      cyl(x+dx*Math.cos(angle),y,v-dx*Math.sin(angle),.063,1.162,steel);
    }
    for(const h of [.23,.464,.781,1.104])b(x,y+h,v,len+.023,.055,.06,h>1?honey:steel,h>1?wood:metal,angle);
  }
  rail(-16.659,-4.957,4.834,0,2.15);
  for(const x of [-19.057,-14.207])rail(x,-3.677,2.541,Math.PI/2,2.15);
  rail(-14.278,5.021,4.581,0,4.3);
  rail(-16.52,3.541,2.949,Math.PI/2,4.3);
  // Continue the landing to the whole opening, clear of the last tread.
  b(-13.083,4.037,1.725,2.294,.263,.696,zinc,metal);
  rail(-13.097,1.426,2.205,0,4.3);
  rail(-14.204,1.728,.619,Math.PI/2,4.3);
  // Continuous stringer posts meet the plinth and the shade.
  for(const x of [-19.278,-13.996])for(const v of [-4.976,4.846]){
    b(x,0,v,.224,8.184,.223,dark,metal);
    b(x,.004,v,.302,.279,.303,zinc,metal);
    b(x,.281,v,.316,.044,.318,bronze,brass);
    b(x,7.637,v,.283,.328,.282,steel,metal);
  }
  b(-16.586,7.861,-.081,6.139,.218,10.511,ink,metal);
  b(-16.581,8.055,-.083,6.195,.193,10.55,white,metal);
  for(let i=-4;i<=4;i++)b(-16.591,7.766,i*1.14,5.886,.108,.083,dark,metal);
  for(let i=0;i<27;i++)b(-19.388,.182,-4.778+i*.364,.184,7.655,.084,steel,metal,.477);
  for(const v of [-3.565,3.563])E.lit(-16.62,7.779,v,4.841,.087,.192,[1,.734,.422],3.31);
  f.flightPath=[[west,6.854],[west,end],[west,turn],[west,-3.692],[east,-3.692],[east,turn],[east,end],[east,3.306]];
  f.upperFloor=4.3;
  f.upperRoute=f.flightPath.map(([x,v],i)=>[x,v,i<2?0:i<6?2.15:4.3]);
  f.upperRoute.push([-13.776,3.238],[-13.183,2.608],[-10.775,2.6],[0,2.6],[0,-2.794]);
  f.mark('tea stair',west,3);
}
