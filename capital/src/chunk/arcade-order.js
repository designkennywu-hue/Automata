// Only stock profiles used by the shops. Leave the shared box/cylinder
// batches, signs, doors, planting and structural instances in place.
const stock = new Set(['inBindings','inFlask','inBowl','inBun','inBread']);

// Run once before the City mall's instance ranges and collision are built.
// Follow the west side from entrance to rear, then the east side back.
// Adjacent rows across floors now share a bay instead of spanning the court.
// visibleRoomSpan can trim either end without another draw or a new mesh.
export function orderArcade(K,f){
  for(const {mesh,near,rows} of K.groups.values()){
    if(!stock.has(mesh)||near!==62||rows.length<24*12)continue;
    const order=[];
    for(let i=0;i<rows.length;i+=12){
      const [u,v]=f.local(rows[i],rows[i+2]);
      const side=u<0?-1:1;
      order.push({i,side,along:side*v});
    }
    order.sort((a,b)=>a.side-b.side||a.along-b.along);
    const original=rows.slice();
    let j=0;
    for(const {i} of order)for(let k=i;k<i+12;k++)rows[j++]=original[k];
  }
}
