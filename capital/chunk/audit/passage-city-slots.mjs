// Source equivalent of build.mjs City SHOTS, rooms.mjs and #views button
// filter. Check fresh lane and actual launch logic on both source worlds.
import assert from 'node:assert/strict';
import {scene,read,json,write,before,after,eyes,flag} from './passage-city-stage.mjs';
const dir=flag('before')?before:after,L=await scene(dir),{world:w,W}=L;
const code=p=>read(dir+'/capital/'+p);
const initial=code('chunk/build.mjs').split(' : city ? `export const SHOTS = ')[1].split(';`')[0];
const keys=[...initial.matchAll(/(\w+): \{ x:/g)].map(m=>m[1]);
assert.deepEqual(keys,['poster','market','junctions','evening','above']);
assert(code('chunk/rooms.mjs').includes('if(SHOTS[k].indoor) continue;'));
assert(code('chunk/rooms.mjs').includes('Object.assign(SHOTS, world.shotsExtra);'));
assert(code('src/main.js').includes("$('#views').append(b)"));
const shots={...(w.shots??Object.fromEntries(keys.map(k=>[k,{}]))),...w.shotsExtra};
// ui.js trades the park buttons for a selector once interiors are ready.
// play.mjs clicks #views button AFTER that move.
const ui=code('chunk/ui.js');
assert(ui.includes('of c.world.parkStops)')&&ui.includes('shots.querySelector(\'button[data-s="\'+key+\'"]\')?.remove()'));
const parks=new Set(w.interiors?.length?w.parkStops?.map(([id])=>id):[]);
const initialButtons=Object.keys(shots).filter(k=>!shots[k].indoor);
const buttons=initialButtons.filter(k=>!parks.has(k));
const removed=initialButtons.filter(k=>parks.has(k));
assert.equal(removed.length,parks.size);
assert.equal(buttons.at(-1),'passageRun-day');
const map=Object.fromEntries(Object.keys(eyes).map(k=>[k,buttons.indexOf(k)]));
for(const [name,t] of Object.entries(eyes)){
 assert.deepEqual(w.shotsExtra[name],t);assert(map[name]>=0);
 if(name.includes('-'))assert(name.endsWith('-'+t.mood));
}
const cam=shots['passageRun-day'],eye=[cam.x,cam.y,cam.z],land=w.foundationGround??((x,z)=>Math.max(L.height(x,z),w.plan.ground.at(x,z)?.y??-400));
const spawn=L.dropSpot({W,land,cam,eye});assert.deepEqual(spawn.p,eye);
const offsets=[],c=Math.cos(spawn.yaw),s=Math.sin(spawn.yaw);
for(const off of [-3,-1.5,0,1.5,3]){
 let h=10.02;
 for(let j=0;j<=300;j++){
   const x=eye[0]-s*j*.5+c*off,z=eye[2]-c*j*.5-s*off,f=W.floor(x,z,h+.5);
   assert(Math.abs(f-h)<.22&&!W.solid(x,z,f+.3,f+3.5),'launch obstruction at '+j/2+' offset '+off);
   h=f;
 }
 offsets.push({off,samples:301});
}
const result={map,buttons,removed,cam,spawn,offsets};
if(dir===after)assert.deepEqual(result,json(before+'/slots.json'));
write(dir+'/slots.json',result);console.log('slots',dir,map,spawn);
