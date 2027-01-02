// Verify the entire walk as one trip, so a cobble, curb or railing
// at the seam between the tours cannot be hidden by camera resets.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access} from './walk-access.mjs';
import {stepStart,high,low,run as flightRun,landing,wheelLine} from '../../src/chunk/river-terraces.js';
const scene=await load('monument',8),{world:w,W}=scene,f=w.riverLink;
const select=target=>w.districtTours.find(q=>q.target===target)?.track;
const keys=Object.keys(w.shotsExtra).filter(k=>/^(hg|cy|rw)/.test(k));
const identity=(x,z)=>[x,z];
const {test,finish}=access(scene,{at:identity,local:identity,y:3,keys,looks:[]});
function run(name,arr){
  assert(arr.every(p=>p.length===3&&p.every(Number.isFinite)));
  test(name,arr.map(([x,z])=>[x,z]),{from:arr[0][2],to:arr.at(-1)[2]});
}
for(const key of ['cyair','hgbay','hgriver','hghatch','hgwest'])run(key,select(key));
run('Locker aisle',f.lockers);
run('Parcel exchange',f.parcels);
run('River stair',f.stair);
run('Bicycle switchback',f.wheels);
run('River grove',f.park);
const joins=(...arr)=>arr.flat().filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.001);
const approach=select('nrbank'),inside=select('nrread');
run('Sori to ferry through park',joins(w.riverWalk,f.stair,f.park,approach,inside));
run('River avenue to stores',joins(f.wheels,f.park,[[w.shotsExtra.nrquay.x,w.shotsExtra.nrquay.z,3.021]],select('nrreceive')));
const flat=w.interiors.find(room=>room.keys.includes('folio'));
const home=flat.upperRoute.map(([u,v,h])=>[...flat.at(u,v),flat.y+h]).reverse();
const gate=w.riverWalk.findIndex(([x,z])=>Math.hypot(x+86.25,z-6767.22)<.01);
assert(gate>=0,'Missing park junction');
run('Pond flat to ferry via ramps',joins(home,[[home.at(-1)[0],6780.8,10.174],[-85.94,6780.8,10.174]],
  w.riverWalk.slice(gate),f.wheels,f.park,approach,inside));
finish();

// Sample each half of the stair on both sides of the risers. A controller
// can select either adjacent tread when its centre is over a nosing.
let samples=0;
function probe(u,v,h,tolerance){
  const y=f.y+h,actual=W.floor(...f.at(u,v),y,.18);
  assert(Math.abs(actual-y)<=tolerance,`Surface at ${u}, ${v} expected ${y}, got ${actual}`);
  samples++;
}
for(let i=0;i<3;i++)for(let j=0;j<=16;j++){
  const v=stepStart-i*(flightRun+landing)-j*flightRun/16,h=high-(16*i+j)*(high-low)/48;
  for(const x of [-2.24,-1.496,-.746,.746,1.496,2.24])
    for(const dz of [-.01,0,.01])probe(x,v+dz,h,.164);
}
for(const k of [2,6,10,14]){
  const [x,v,h]=wheelLine[k],[end,,base]=wheelLine[k+1];
  for(const offset of [-1.066,0,1.066])for(let j=0;j<=200;j++)
    probe(x+(end-x)*j/200,v+offset,h+(base-h)*j/200,.026);
}
console.log('Stair and ramp surface probes',samples);
