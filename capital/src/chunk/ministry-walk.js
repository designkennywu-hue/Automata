// A pedestrian crossing, a stop, a register office and a parcel hall share
// this section of the ministry frontage. Coordinates are local to the post.
import {stone,metal,brass,shade,wood,honey,walnut} from './room-kit.js';
const joint=[.09,.099,.097],trim=[.341,.286,.206],kerb=[.342,.354,.338];
export function ministryWalk(K){
  const {b}=K;
  // Pair the museum kerb with the civic walk. Keep the drains on the
  // seaward edge, well outside the 4 m clear pedestrian line.
  for(let j=0;j<43;j++){
    const x=-52.8+(j+.5)*1.44;
    b(x,-.0998,16.832,1.418,.006,.497,shade(kerb,.87+.04*((j*7)%5)),stone);
    if(j%6===0){
      b(x,-.0996,16.212,.914,.005,.326,joint,metal);
      for(let k=-6;k<=6;k++)b(x+k*.067,-.0944,16.212,.036,.004,.302,kerb,metal);
    }
    if(j%3===1) b(x,-.0997,13.802,.197,.004,.213,trim,brass);
  }
  // The slab carries the load. These are thin inlays above the stone,
  // broken at the existing bronze axes, the post apron and the shelter.
  function field(x0,x1,v0,v1,n,m){
    const dx=(x1-x0)/n,dv=(v1-v0)/m;
    for(let j=0;j<=m;j++){
      const v=v0+j*dv;
      b((x0+x1)/2,-.0996,v,x1-x0,.0029,j===0||j===m?.042:.019,joint,stone);
      if(j===m)break;
      for(let i=0;i<n;i++){
        const x=x0+(i+(j%2?.5:.026))*dx;
        b(x,-.0994,v+dv/2,.018,.0024,dv-.049,joint,stone);
      }
    }
  }
  field(-48.43,-26.911,9.214,15.582,10,5);
  field(-21.089,-10.679,9.214,15.582,5,5);
  field(-10.595,10.293,10.66,15.582,10,4);
  // A direct line from the stop to the ministry's double doors. Recessed
  // brass corner studs pick out the stone panels between the old inlays.
  for(let j=0;j<17;j++){
    const v=11.29-j*2.48;
    b(-24,-.0994,v,5.465,.004,.026,joint,stone);
    for(const s of [-1,1]){
      b(-24+s*1.121,-.0994,v-1.24,.021,.003,2.425,joint,stone);
      b(-24+s*2.511,-.0993,v-.273,.164,.005,.166,trim,brass);
    }
  }
  // Two garden seats and a pair of flared bronze jardinières
  // put a human scale against the ministry columns. Face the clear walk.
  for(const side of [-1,1]){
    const x=-24+side*4.857;
    const v=side>0?-5.782:-14.337;
    for(const sign of [-1,1]){
      const t=v+sign*2.061;
      b(x,-.1,t,1.344,.176,1.349,joint,stone);
      b(x,.076,t,1.246,.104,1.238,kerb,stone);
      K.plant(x,.18,t,(sign===side?1.089:1.776)+.318*K.roll(),[.132,.198,.153]);
      b(x-side*.321,-.095,v+sign*.974,.708,.447,.214,joint,stone);
      b(x-side*.321,.347,v+sign*.974,.763,.057,.235,trim,brass);
    }
    for(let k=0;k<5;k++)b(x-side*(.04+k*.129),.402,v,.118,.061,2.704,k%2?walnut:honey,wood);
    const t=side===1?-17.433:3.43;
    K.cyl(x,-.097,t,1.523,.116,joint,stone);
    K.cyl(x,.018,t,1.326,.17,kerb,stone);
    K.plant(x,.187,t,side>0?1.94:2.485,[.327,.158,.088]);
  }
  // Driveway stop marks align with the boarding area. Do not cover the
  // street centre marks or the crosswalk beside the dropped kerb.
  for(let i=0;i<11;i++)b(-46+i*1.889,.032-.23,21.93,1.102,.005,.113,trim,stone);
  for(const u of [-46.782,-26.3])b(u,.031-.23,20.403,.125,.006,3.163,trim,stone);
}
