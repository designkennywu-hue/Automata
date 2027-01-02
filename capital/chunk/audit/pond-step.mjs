// From capital/ run node chunk/audit/pond-step.mjs. Fixed routes through
// the real park and both wings of Songrim. No teleport between landings.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';
const scene=await load('monument',8),{world:w,W}=scene,move=scene.cameraCollision(W);
const room=key=>w.interiors.find(s=>s.keys.includes(key));
const f=room('pondsteps'),o=room('optics'),h=room('folio');
assert(f&&o&&h,'Missing a pond-side address');
assert.deepEqual(f.property.housing,['Pond house','Buy']);
for(const role of ['threshold','kitchen hatch','operator','paired controls','charging rail',
  'tea table','quilt','wardrobe','cook line','drainboard','wash basin']){
  assert(f.property.fixtures.some(q=>q.role===role),role+' is missing');
}
const local=p=>f.local(...p),leave=s=>s.route.slice().reverse().map(p=>local(s.at(...p)));
const walk=[[-85.94,6803],[-86.33,6823.4],[-84.55,6823.4]].map(local);
const distance=(p,q)=>Math.hypot(...p.map((v,j)=>v-q[j]));
function test(label,path,base=f.y){
  const {offset,turnHeight}=roundTrip(scene,f,path,base);
  assert(Math.abs(turnHeight-f.y)<.065,label+' final height mismatch');
  const points=path.map(p=>f.at(...p)),full=points.concat(points.slice(0,-1).reverse());
  let y=base,prev=[points[0][0],base+1.65,points[0][1]],length=0,max=0,step=0;
  for(let i=1;i<full.length;i++){
    const origin=full[i-1],target=full[i],run=distance(origin,target),steps=Math.ceil(run/.055);
    if(i<points.length)length+=run;
    for(let k=1;k<=steps;k++){
      const [x,z]=origin.map((v,j)=>v+(target[j]-v)*k/steps);
      const ground=W.floor(x,z,y,.244);
      step=Math.max(step,Math.abs(y-ground));y=ground;
      const desired=[x,y+1.65,z];
      prev=move(prev,desired);max=Math.max(max,distance(prev,desired));
    }
  }
  assert(step<.245,label+' high step '+step);
  assert(max<.06,label+' camera correction '+max);
  console.log(label,length.toFixed(2)+' m one way, Prowl return '+offset.toFixed(3)+' m, eye '+
    max.toFixed(3)+' m, step '+step.toFixed(3)+' m');
}
const hall=f.route.slice(0,5),entry=f.route[0];
test('Court to desk',f.route);
test('Optics to desk',[...leave(o),...walk,...f.route],o.y);
test('Folio to desk',[...leave(h),...[[-74.647,6780.91],[-84.77,6780.91]].map(local),...walk,...f.route],h.y);
test('Kitchen',[entry,[0,2.129],[-3.194,2.129],[-3.194,.798]]);
test('Bedroom',[...f.route,[3.589,-2.516],[3.539,.717]]);
test('Bath',[...hall,[-1.663,-1.683],[-2.048,-2.826],[-3.243,-2.826]]);
test('Parcel hatch',[entry,[0,4.789],[-2.205,4.826]]);
for(const key of [...f.keys,...f.looks.map(q=>q.key)]){
  const {x,y,z}=w.shotsExtra[key],p=[x,y,z];
  assert(distance(move(p,p),p)<.025,key+' camera blocked');
}
const draws=w.draws.filter(d=>d.tenant&&d.x===f.x&&d.z===f.z);
console.log(draws.length,'batches,',draws.reduce((n,d)=>n+d.count,0),'instances,',
  draws.reduce((n,d)=>n+d.count*scene.MESH[d.mesh].count/3,0),'triangles');
