// T-049. Two corner massing changes only. Both existing gates stay put.
// Same local metres and height datum (City y=10) as the approved B6 boxes.
import assert from 'node:assert/strict';
import {base,world,local,theta} from './junction-block-base.mjs';
const replace=new Set(['A2','D1']);
export const retained=base.boxes.filter(b=>!replace.has(b.id));
export const blocks=[];
function stall(id){
  return function(u,U,v,V,y,Y,color,enclosed=false){
    assert(u<U&&v<V&&y<Y&&base.palette[color]);
    blocks.push({id,u,U,v,V,y,Y,color,enclosed});
  };
}
const a=stall('A2');
// Instrument hire. Cases arrive via the north court. Expose the collection
// bay to the west path. A low drum store closes the south end of the hall.
a(22.4,34,-184,-162.6,-.01,5.18,'bay',true);
a(18,34,-162.6,-160,-.01,2.55,'brick',true);
a(18.6,34,-162.6,-160.52,2.55,4.72,'glass');
a(18,18.6,-162.6,-160,2.55,4.72,'cream');
for(const x of [22,28,33.45])a(x,x+.55,-160.52,-160,2.55,4.72,'cream');
a(18,34,-162.6,-160,4.72,5.18,'cream');
for(const v of [-187,-179.4,-171.45,-163.35])a(18,18.66,v,v+.75,-.01,4.48,'cream');
for(const x of [25.69,33.3])a(x,x+.7,-187,-184,-.01,5.18,'cream');
a(18,19.15,-187,-162.6,4.48,5.18,'timber');
// Collection counter and four large cases in two banks. A direct cart
// passage remains open between the columns and the counter.
a(21.32,22.4,-179,-174.25,.38,1.34,'terra');
a(21.16,22.4,-179.06,-174.19,1.34,1.49,'timber');
for(const [v,h,col] of [[-173.1,2.54,'teal'],[-171.8,2.2,'amber'],[-168.9,2.65,'terra'],[-167.6,2.12,'sage']]){
  a(21.5,22.4,v,v+1.15,.38,h,col);
  a(21.5,22.4,v,v+1.15,h,h+.23,'iron');
}
// The hire hall carries a shallow gallery. The two upper storeys step
// away from the corner and from the orchard skyline.
a(18,34,-187,-160,5.18,5.58,'cream');
a(18,18.34,-187,-160,5.58,6.56,'cream');
a(18.34,34,-160.34,-160,5.58,6.56,'cream');
a(18.34,34,-187,-186.66,5.58,6.56,'cream');
a(20.5,34,-185.6,-162,5.58,9.62,'teal');
a(22.4,34,-184,-164,9.62,13.88,'cream');
// Growers' stall opposite the bakery. Keep the southern cold store and
// north opening. Open both sides of the sorting floor towards the orchard.
const d=stall('D1');
d(23,38,167.5,170,-.01,4.58,'ochre',true);
d(34.5,38,161.5,167.5,-.01,4.58,'brick',true);
for(const v of [155,161])d(23,23.65,v,v+.65,-.01,3.8,'ochre');
d(37.35,38,155,155.65,-.01,3.8,'ochre');
d(23,38,155,155.65,3.8,4.58,'ochre');
d(23,23.65,155.65,167.5,3.8,4.58,'ochre');
// Deep stepped roof over the selling bay. Keep the original 5.20 m
// height above paving and the existing marker at (30.5,156.2).
d(23,38,155,161.65,4.58,4.98,'steel');
d(23,38,161.65,170,4.58,5.58,'teal');
d(24.5,38,156,161.65,4.98,5.58,'cream');
for(const [x,X,v,tints] of [[25,28.75,157,['clay','amber','sage']],[32.25,36,157,['amber','clay','sage']],[25,28.75,163,['sage','clay','amber']]]){
  d(x,X,v,v+1.3,.38,1.15,'timber');
  d(x-.12,X+.12,v-.08,v+1.38,1.15,1.31,'board');
  for(let k=0;k<3;k++)d(x+k*1.25,x+k*1.25+1.15,v,v+1.28,1.31,1.72,tints[k]);
}
export const extra={
  pickup:[[12,-165],[17.5,-165.5],[20.1,-165.5],[20.1,-176.55]],
  figStall:[[15,151],[23,150.4],[30.5,150.4],[30.5,160.4],[26.5,160.4]]
};
export function bays(){
  const old=base.boxes.filter(q=>replace.has(q.id));
  const pending=[...old];
  const replaced=[];
  const tol=.001;
  function keep(r){
    const [x,y,z,a,w,h,d]=r,[u,v]=local([x,z]);
    const i=pending.findIndex(b=>Math.max(Math.abs((b.u+b.U)*.5-u),Math.abs((b.v+b.V)*.5-v),
      Math.abs(w-b.U+b.u),Math.abs(d-b.V+b.v),Math.abs(y-10-b.y),Math.abs(b.Y-b.y-h))<tol);
    if(i<0)return true;
    replaced.push(pending.splice(i,1)[0]);
    return false;
  }
  const range=(a,b)=>Math.min(a.U,b.U)-Math.max(a.u,b.u);
  for(const [i,p] of blocks.entries()){
    const lot=base.plots.find(q=>p.id===q.key);
    assert(p.u>=lot.u&&p.U<=lot.U&&p.v>=lot.v&&p.V<=lot.V&&p.Y<=lot.h+.38001);
    for(const q of [...retained,...blocks.slice(0,i)]){
      const overlap=Math.min(range(p,q),Math.min(p.V,q.V)-Math.max(p.v,q.v),Math.min(p.Y,q.Y)-Math.max(p.y,q.y));
      assert(overlap<1e-6,'Intersecting masses '+JSON.stringify([p,q]));
    }
    if(p.y>.38)assert(blocks.some(q=>q.id===p.id&&Math.abs(p.y-q.Y)<1e-6&&range(p,q)>.01&&Math.min(p.V,q.V)-Math.max(p.v,q.v)>.01),'Unsupported '+JSON.stringify(p));
  }
  function add(batch,tint){
    assert.equal(pending.length,0,'Missing original box '+JSON.stringify(pending[0]));
    for(const {u,U,v,V,y,Y,color} of blocks){
      const [x,z]=world([(u+U)/2,(v+V)/2]);
      batch('box',[x,10+y,z,-theta,U-u,Y-y,V-v,8208,...tint(base.palette[color]),.4]);
    }
    return {removed:replaced.length,added:blocks.length};
  }
  return {keep,add};
}
