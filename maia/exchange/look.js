// Free look when no vehicle is picked. Same movement code as the biome library (capital/src/free-flight.js).
import {freeFlight} from '/free-flight.js';
export function freeLook(c,changed=()=>{}){
 const {W,cam,goal,me}=c,canvas=document.querySelector('#c'),keys=new Set(),rad=Math.PI/180,R=.6;
 const view=()=>{const a=cam.yaw*rad,p=cam.pitch*rad;return{eye:[cam.x,cam.y,cam.z],fwd:[-Math.sin(a)*Math.cos(p),-Math.sin(p),-Math.cos(a)*Math.cos(p)],right:[Math.cos(a),0,-Math.sin(a)]}};
 const hit=(x,y,z)=>[[0,0],[R,0],[-R,0],[0,R],[0,-R]].some(([i,j])=>W.solid(x+i,z+j,y-.5,y+.5));
 const land=([x,y,z])=>[x,Math.max(y,W.ground(x,z)+.9),z];
 // small steps, sliding along walls; a view that starts inside something may leave it
 function collide(a,b){
  if(Math.min(a[1]-W.ground(a[0],a[2]),b[1]-W.ground(b[0],b[2]))>320||hit(...a))return land(b);
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.8)),d=b.map((v,i)=>(v-a[i])/n);let p=a;
  for(let i=0;i<n;i++){const q=[d,[d[0],d[1],0],[0,d[1],d[2]],[0,d[1],0]].map(s=>land(p.map((v,k)=>v+s[k]))).find(q=>!hit(...q));if(!q)break;p=q}
  return p;
 }
 const above=()=>Math.max(0,cam.y-W.ground(cam.x,cam.z));
 let moved=false,looking=false,paused=false,drag=null,last=performance.now(),was=me.on;
 // gentle in a street, then the library's own speed from 120 m up
 const fly=freeFlight(cam,goal,keys,view,()=>W.ground(cam.x,cam.z),()=>{},(a,b)=>{moved=true;return collide(a,b)},()=>above()<120?14+4.3*above():null);
 const locked=()=>document.pointerLockElement===canvas,show=()=>changed(me.on?'drive':looking?'look':paused?'paused':'free');
 const set=on=>{looking=on;canvas.style.cursor=on?'crosshair':'';show()};
 const rest=()=>{paused=true;keys.clear();drag=null;set(false);if(locked())document.exitPointerLock()};
 const leave=()=>{ // step out where the vehicle is
  const l=c.pilot.lens(performance.now()/1000),f=l.fwd;c.walk(false);
  Object.assign(cam,{x:l.eye[0],y:l.eye[1],z:l.eye[2],yaw:Math.atan2(-f[0],-f[2])/rad,pitch:-Math.asin(Math.max(-1,Math.min(1,f[1])))/rad,dist:0,fov:68});Object.assign(goal,cam);c.E.cut();moved=true};
 const typing=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
 addEventListener('keydown',e=>{
  if(typing(e)||e.metaKey)return;
  if(e.code==='Escape'&&parent===window){e.preventDefault();e.stopImmediatePropagation();if(me.on)leave();else rest();return}
  if(me.on)return;
  if(e.code.startsWith('Arrow')||e.ctrlKey&&/^(Key[WASDQE]|Space)$/.test(e.code))e.preventDefault();
  if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('bare');
  keys.add(e.code)},true);
 addEventListener('keyup',e=>keys.delete(e.code),true);addEventListener('blur',()=>{keys.clear();drag=null});
 document.addEventListener('pointerlockchange',()=>{if(!me.on&&!locked()&&looking)rest()});
 document.addEventListener('pointerdown',e=>{if(!me.on&&looking&&e.target!==canvas)rest()},true);
 canvas.addEventListener('pointerdown',e=>{if(me.on||locked())return;drag={x:e.clientX,y:e.clientY,turn:e.button!==0||e.altKey||e.ctrlKey,moved:false}});
 canvas.addEventListener('pointermove',e=>{
  if(me.on)return;
  if(!drag){if(paused||e.pointerType!=='mouse'||!(e.movementX||e.movementY))return;if(!looking)set(true);fly.look(e.movementX,e.movementY);return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<3)return;
  Object.assign(drag,{moved:true,x:e.clientX,y:e.clientY});drag.turn?fly.look(dx,dy):fly.drag(dx,dy)});
 canvas.addEventListener('pointerup',e=>{const click=!me.on&&drag&&!drag.turn&&!drag.moved&&e.button===0;drag=null;if(!click)return;paused=false;set(true);try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}});
 canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{if(me.on)return;e.preventDefault();fly.wheel(Math.max(-160,Math.min(160,e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?600:1))),false)},{passive:false});
 const tick=now=>{
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(me.on!==was){was=me.on;keys.clear();drag=null;if(me.on){looking=false;canvas.style.cursor='';if(locked())document.exitPointerLock();document.body.classList.remove('bare')}show()}
  if(!me.on){fly.step(dt);
   // a vehicle picked near the ground starts right here
   if(moved&&above()<15&&!hit(cam.x,W.ground(cam.x,cam.z)+1.4,cam.z))me.home={p:[cam.x,W.floor(cam.x,cam.z,cam.y),cam.z],yaw:cam.yaw*rad}}
  requestAnimationFrame(tick)};
 show();requestAnimationFrame(tick);
 return{leave,get moved(){return moved},still(){moved=false}};
}
