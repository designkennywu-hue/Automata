// node chunk/audit/river-walk.mjs
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access} from './walk-access.mjs';

const scene=await load('monument',8),{world:w}=scene;
const route=w.riverWalk;
assert(route?.length>1,'Missing Sori to river walk');
const print=w.districtTours.find(t=>t.target==='soriprint');
assert.deepEqual(route[0],print.track.at(-1),'Start inside Sori');
assert.deepEqual(route.at(-1),[-41.46,5851,10.17],'Finish at the river curb');
assert(route.every(p=>p.length===3&&p.every(Number.isFinite)));

// The walk is in world metres. Each traversal follows actual floor samples
// in both directions without resetting to intermediate waypoint heights.
const identity=(x,z)=>[x,z];
const {test,finish}=access(scene,{
  at:identity,local:identity,y:route[0][2],looks:[],
  keys:['rwpark','rwturn','rwtrees','rwcross']
});
test('Sori to river avenue',route.map(([x,z])=>[x,z]),{to:route.at(-1)[2]});
finish();
