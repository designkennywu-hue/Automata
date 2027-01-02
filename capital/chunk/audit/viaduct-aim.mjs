// T-090. The fixed B1 picture and the east route are different sightlines.
// A projected target indicates the intended aim only, never light visibility.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {printStall} from './viaduct-stall.mjs';
import {src,json,read} from './idle-city-base.mjs';
const fit=json(src+'/research/viaduct-fit.json'),before=json(src+'/chunk/shots/city/B29/island.json');
const w={copies:0,data:new Float32Array(0),lights:new Float32Array(0),listen:true,draws:[],solids:[]};
printStall(w,fit.kiosk);
assert.deepEqual(w.printStall.sources,before.after.stall.sources);
const {x,y,z,yaw,pitch,fov}=fit.camera,{sin,cos,tan,PI}=Math;
const a=yaw*PI/180,b=pitch*PI/180;
function project([X,Y,Z]){
 const dx=X-x,dy=Y-y,dz=Z-z;
 const forward=-dx*sin(a)*cos(b)-dy*sin(b)-dz*cos(a)*cos(b);
 if(forward<=0)return 'behind eye';
 const s=540/(forward*tan(fov*PI/360));
 const u=Math.round(960+s*(dx*cos(a)-dz*sin(a))),v=Math.round(540-s*(-dx*sin(a)*sin(b)+dy*cos(b)-dz*cos(a)*sin(b)));
 if(u<0||u>=1920)return 'outside horizontal view';
 return u+', '+v+(v<0?' (above picture)':v>=1080?' (below picture)':'');
}
const values=(arr,n=2)=>Array.from(arr,x=>+x.toFixed(n)).join(', ');
const rows=w.printStall.sources.map(({name,from,to,radius},i)=>{
 const light=w.lights.slice(12*i,12*(i+1));
 assert(Math.abs(Math.hypot(...light.slice(8,11))-1)<1e-5);
 return '| '+[name,values(from),values(light.slice(8,11),3),radius,values(light.slice(4,7)),values(to),project(to)].join(' | ')+' |';
});
const [X,Z]=fit.routes.Press.at(-1);
const lines=['# Interchange light study · B29 control','',
'The [original eye](../chunk/shots/city/B29/island/viaductNight.jpg) is at '+values([x,y,z])+' m with yaw '+yaw+'°, pitch '+pitch+'° and a '+fov+'° vertical field of view. The table reads the six generated lights and projects their intended targets at 1920 × 1080. Positions and directions follow world X, Y, Z. Strength is the RGB value sent to the shader. A cone may light other objects, including surfaces in front of its target.','',
'| Source | Position | Direction | Reach, m | Strength | Target | Pixel x, y |','|---|---|---|---:|---|---|---|',...rows,'',
'## What the eye can see','',
'- The counter target lies behind the display. The forecourt target projects just 14 pixels lower and reaches the narrow kerb strip. Open a service bay beside the sheet and aim across the island ground.',
'- The centre of the overhead beam is above the picture. Probe the visible edge about 35 to 45 m along the north road and check the underside from a second, upward view. A brighter centre alone will leave the frame dark.',
'- The near pier reads, but the intended east pier is outside the frame. Use a second fixed eye looking along the east link and keep the original camera for the main comparison.',
'- The approach points to a spot behind the camera. The Press threshold at '+values([X,10.19,Z])+' is also '+project([X,10.19,Z])+'. Confirm the route and its destination with the turn into the Press apron. Keep the B1 eye unchanged.','',
'First trial to test after review · combine the counter and forecourt pools, retain one source for the visible soffit and one for each pier, and move the approach lamp to the Press entrance. Five lamps in total. Compare the occupied surface footprints at night, the same daylight pictures and an approach before accepting. No road, hedge, crossing or signal changes.',''];
const page=lines.join('\n'),file=src+'/research/viaduct-aim.md';
if(process.argv.includes('--verify'))assert.equal(read(file),page);else writeFileSync(file,page);
console.log('Verified',rows.length,'original lights. Press threshold',project([X,10.19,Z]));
