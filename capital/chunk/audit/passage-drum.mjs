// The eastern opening is beside the housing drum. None of the tower,
// balcony or trim instances move. A potting table gives residents a stop.
import assert from 'node:assert/strict';
export function drum(S){
  const {after,lo:a,hi:b,mid:m,q,copy,box,plant,selected,slab,lamp,route,eye}=S;
  const tower=selected.filter(s=>s.mesh==='cyl'||s.i===202290);
  assert.equal(tower.length,9);
  assert.equal(tower.filter(t=>Math.abs(t.source[4]-11.70)<.001).length,7);
  assert(Math.abs(a-Math.max(...tower.map(t=>t.r))-1.15)<.002);
  for(const t of selected)copy(t,t.i===203571);
  // Keep original 10.20 lawn and bridge the 200 mm to the private
  // campus surface. The spine and central drum bear at 10.21.
  function patch(l,r,h,t){
    slab('outer lawn',l,r,-4.7,0,0,h,t);
    slab('housing garden',l,r,0,13,h,h,t);
    slab('outer lawn',l,r,13,17.7,h,0,t);
  }
  patch(0,a,.21,'moss');
  patch(b,q.length,.20,'moss');
  if(!after)patch(a,b,.20,'moss');
  if(after){
    for(const [l,r,t] of [[a,a+1.88,'stone'],[a+1.88,a+2,'ochre'],[a+2,b-.18,'slate'],[b-.18,b,'stone']]){
      const grade=[[-4.7,0],[0,.228],[.75,.20],[12.25,.20],[13,.228],[17.7,0]];
      for(let j=1;j<grade.length;j++){
        const [v,h]=grade[j-1],[w,H]=grade[j];slab('nursery walk',l,r,v,w,h,H,t);
      }
    }
    // Pot exchange entirely outside the six-metre opening. The canopy
    // follows the bench and the long strip remains open to the sky.
    const l=b+.19,r=b+4.72;
    for(let j=0;j<3;j++){
      const d=1.004+j*3.747,high=3.669+[.34,.91,.05][j];
      for(const u of [l+.15,r-.342]){
        for(const v of [d,d+3.174]){
          box('pad',u-.07,u+.25,v-.07,v+.25,.2,.51,'clay');
          box('frame',u,u+.18,v,v+.18,.51,high,'jade');
        }
      }
      box('sun hood',l,r,d-.149,d+3.61,high,high+.222,'jade');
      box('edge',l-.12,r+.12,d-.198,d+3.658,high+.222,high+.337,'rice');
      for(let i=0;i<3;i++){
        const v=d+.345+i*1.108;
        box('roof louvers',l+.22,r-.22,v,v+.52,high+.337,high+.553,'sky');
      }
      box('bench light',l+.611,l+1.261,d+.749,d+2.83,high-.096,high,'lamp');
      lamp('plant light',l+.922,d+1.842,high-.133,6.22,10.8);
      box('table base',l+.68,l+1.74,d+.394,d+2.97,.20,.936,'clay');
      box('table',l+.42,l+1.82,d+.29,d+3.09,.936,1.045,'stone');
      for(let k=0;k<3;k++){
        const v=d+.73+k*.923;
        box('pot',l+.753,l+1.451,v-.299,v+.299,1.045,1.428,k===1?'rice':'brick');
        box('flat rim',l+.709,l+1.495,v-.338,v+.338,1.428,1.491,'soil');
        plant('seedling',l+1.102,v,1.491,.74,1.13+.317*((k+j)%3),j===1);
      }
      box('catchment',r-1.139,r-.61,d+.18,d+3.132,.20,1.014,'sky');
      for(let k=0;k<4;k++){
        const v=d+.37+k*.739;
        box('buckets',r-1.129,r-.617,v,v+.433,1.014,1.461,'rice');
      }
    }
    // Twin garden markers terminate opposite views. Each opening is
    // framed by a flowering tree and a colour-coded slatted marker.
    for(const near of [true,false]){
      const x=b+1.33,d=near?-2.14:15.17,t=near?'jade':'red';
      const foot=v=>.2*(near?4.7+v:17.7-v)/4.7;
      const bottom=foot(d)-.051;
      // A paired tree in a low box carries the colour across the 6 m
      // opening. Keep clear of the tower apron and preserve the sky.
      const y=a-1.432;
      box('return bin',y-1.05,y+1.05,d-.94,d+.94,.2*(near?4.7+d-.94:17.7-d-.94)/4.7,.96,t);
      box('return rim',y-1.139,y+1.139,d-1.011,d+1.011,.96,1.12,'rice');
      plant('return tree',y,d,1.12,5.2,near?7.72:5.95,near);
      // Narrow, upward-stepping slats pick out the entrance from the
      // opposite end. The lower faces bear on the full planter rim.
      for(let k=0;k<4;k++){
        const u=y+.452+.174*k, high=2.315+.56*k;
        box('return beacon',u,u+.148,d-.532,d+.532,1.12,high,t);
        box('return tip',u,u+.148,d-.554,d+.554,high,high+.19,'gilt');
      }
      box('bin',x-.99,x+.99,d-.94,d+.94,bottom,.782,'brick');
      box('rim',x-1.06,x+1.06,d-1.011,d+1.011,.782,.91,t);
      plant('roof garden',x,d,.91,5.31,near?6.7:8.11,!near);
      for(let j=0;j<3;j++){
        const v=d-.73+.597*j,u=x-1.212;
        const H=2.643+.558*(near?2-j:j);
        box('marker',u,u+.144,v,v+.242,foot(v)-.015,H,t);
        box('tip',u-.024,u+.168,v-.02,v+.262,H,H+.142,'gilt');
      }
    }
    // Balcony-side bench, held off the drum and off the pedestrian way.
    for(const d of [1.5,9.12]){
      box('seat base',a-.716,a-.155,d,d+2.33,.21,.542,'wall');
      box('seat',a-.822,a-.049,d-.097,d+2.427,.542,.683,'oak');
    }
    route('towerWalk',[a+.96,-5.09],[a+.96,0],[a+.96,13],[a+.96,18.53]);
    route('towerService',[b-2,18.49],[b-2,13],[b-2,.17],[b-2,-5.01]);
    route('plantReturn',[m,-5.17],[m,6.51],[b-.652,6.51]);
    route('seedPickup',[m,18.37],[m,2.58],[b-.692,2.58]);
  }
  eye('drumCourt',m-1.12,-2.96,1.67,m-.06,5.8,3.14,68);
  eye('drumLane',m-.46,15.16,1.68,m-.08,7.33,3.18,69);
  eye('drumGarden',a+1.36,10.63,1.78,b+.94,5.18,2.16,69);
}
