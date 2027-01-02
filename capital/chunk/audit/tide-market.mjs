// node chunk/audit/tide-market.mjs [8] from capital. All transitions on
// the actual pier, including the skiff landing, are traversed both ways.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

const scene=await load('coast',Number(process.argv[2]??8)),{world:w}=scene;
const find=type=>w.interiors.find(f=>f.type===type);
const market=find('fishmonger'),home=find('home'),supply=find('supply');
assert(w.tideMarket&&market&&supply&&home,'Missing pier address');
assert(home.property.neighbours.some(q=>q.id===market.property.id),'Market missing from nearby clients');
const pad=w.infrastructure.find(q=>q.id==='coast-1-locker');
assert(pad,'Missing chandlery collection locker');
const {test,finish}=access(scene,market,[home,supply]);
const fish=points(market),loft=points(home),desk=points(home,home.upperRoute),marine=points(supply);
const berth=points(market,market.pierRoute),pier=-574.86;
const join = path=>[...path.slice().reverse(),[pier,path[0][1]],...fish];
const locker=[[pad.x,pad.z],[pier,6973.32],...fish];
test('Tideway workroom to ice store',[...loft.slice().reverse(),...fish],{from:home.y});
test('Tideway desk to ice store',join(desk),{from:home.y+home.upperFloor});
test('Chandlery stockroom to scales',join(marine),{from:supply.y});
test('Chandlery locker to fish market',locker,{pad});
test('Fish market to west skiff',[...fish,...berth],{from:13.06,to:10.72});
test('Tideway desk to west skiff',[...join(desk),...berth],{from:home.y+home.upperFloor,to:10.72});
test('Locker to west skiff',[...locker,...berth],{pad,to:10.72});
finish();
