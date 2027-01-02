// Three independently lifted sashes. Dimensions are measured from the
// inside window reveal in the apartment plan. Keep a clear operable slot
// above the sill guard, including the line from the desk to the parcel bank.
import {glazing} from './vale-glass.js';
import {metal,brass,bronze,steel,linen,ink,wood,lamp,shade} from './room-kit.js';

export function courtWindow(world,unit,wall){
  const glass=glazing(world,unit),old=world.atrialGlass;
  const enamel=[.096,.207,.184],rubber=[.018,.025,.022],silver=[.434,.445,.407];
  const pane=(l,r,b,t,z)=>glass.end(l-2.2,r-2.2,b,t,t,z-2,-1);
  const band=(l,r,h,z,w,d,c)=>wall(l,r,h,h+w,z-d/2,z+d/2,c,metal);
  const bays=[[1.665,2.3755],[2.4225,3.621],[3.659,4.115]];
  for(const [j,[l,r]] of bays.entries()){
    const x=(l+r)/2;
    // Fixed kick panel, exterior top light and an inner sliding light
    // held on the counterweight track. Both leaves have a real edge.
    pane(l,r,.74,1.019,-.084);
    band(l,r,1.019,-.084,.036,.065,enamel);
    band(l,r,1.055,-.084,.009,.052,silver);
    for(const [z,h,c] of [[-.119,1.772,enamel],[-.048,j===2?1.715:1.75,silver]]){
      const top=h+.688;
      pane(l+.02,r-.02,h+.032,top-.021,z);
      for(const a of [l,r-.02])wall(a,a+.02,h,top,z-.016,z+.016,c,metal);
      band(l+.02,r-.02,h,z,.032,.034,c);
      band(l+.02,r-.02,top-.021,z,.021,.034,c);
      band(l+.02,r-.02,h+.03,z+.017,.007,.006,rubber);
    }
    // Thumb lift and a paired bronze latch remain above the seated view.
    const y=(j===2?1.715:1.75)+.007;
    band(x-.067,x+.067,y,.004,.016,.024,bronze);
    for(const u of [x-.057,x+.057])band(u-.009,u+.009,y,-.019,.016,.033,steel);
    for(const u of [l,r-.011])wall(u,u+.011,1.064,1.721,-.09,-.032,rubber,metal);
    if(j===1)pane(l,r,2.507,2.895,-.096);
  }
  glass.finish(-2.078);
  // All City glass shares one pass. Keep both banks in the cull sphere.
  if(old)for(const axis of ['x','y','z'])world.atrialGlass[axis]=(old[axis]+world.atrialGlass[axis])/2;
  // Recessed shade box with pull cord, woven privacy curtain drawn
  // to the bedside, and a dusk-coloured turned hem on each pleat.
  band(1.622,4.236,2.939,.061,.105,.139,ink);
  band(1.642,4.216,2.922,.031,.02,.066,silver);
  wall(1.663,3.642,2.783,2.923,.012,.036,[.71,.625,.441],linen);
  wall(1.663,3.642,2.771,2.785,.008,.044,bronze,brass);
  for(const x of [3.687,3.708])wall(x,x+.006,1.396,2.934,.019,.025,ink,linen);
  band(3.684,3.717,1.378,.022,.029,.027,bronze);
  for(let i=0;i<10;i++){
    const x=3.99+i*.034,t=Math.sin(i*.98),z=.099+.019*t;
    const c=shade([.528,.248,.153],.941+.103*t);
    wall(x,x+.034,.773,2.925,z-.027,z+.027,c,linen);
    wall(x,x+.034,.798,.824,z+.027,z+.03,[.796,.574,.301],linen);
    band(x+.011,x+.024,2.924,.087,.018,.036,bronze);
  }
  // Two flush downlights above the foot of the bed, each set inside
  // a dark trim ring. No extra dynamic light sources.
  for(const x of [2.084,3.769]){
    wall(x-.077,x+.077,3.369,3.4,2.313,2.467,ink,metal);
    wall(x-.056,x+.056,3.363,3.37,2.334,2.446,lamp,7);
  }
}
