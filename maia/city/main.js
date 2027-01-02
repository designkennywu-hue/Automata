import {traffic} from './traffic.js';
import {createThings} from './things.js';
import {createEngine} from '../../capital/src/engine.js';
import {reach} from '../../capital/src/reach.js';
import {createFleet,FLEET,CODES} from '../../capital/src/fleet.js';
import {showDamage} from '../../drone/src/wreck.js';
import {compile} from './map.js';
import {drive} from '../drive73.js';
import {roadViews} from '../views73.js';
import {height} from '../land.js';

const S={sun:6.2,sunHeight:37,sunAngle:-128,sky:1.48,pillars:0,pillarSize:3,pillarHeight:430,
 fog:.048,fogNoise:0,fogHeight:360,windows:0,torches:0,wet:0,exposure:.72,bloom:.035,
 grain:0,shipX:0,shipY:0,shipZ:0,snow:0,lens:0,crowd:0,clear:1,traffic:0,scale:1,
 style:1,haze:.78,vivid:.2,contrast:1.09,textures:0,grainy:0,bumps:0,bounce:1,motion:0};
const canvas=document.querySelector('#c'),keys=new Set(),cam={},goal={},me={on:false};
const radians=a=>a*Math.PI/180, api=window.maia;
function view(){
 const a=radians(cam.yaw),p=radians(cam.pitch),fwd=[-Math.sin(a)*Math.cos(p),-Math.sin(p),-Math.cos(a)*Math.cos(p)];
 const right=[Math.cos(a),0,-Math.sin(a)],up=[-Math.sin(a)*Math.sin(p),Math.cos(p),-Math.cos(a)*Math.sin(p)];
 const eye=[cam.x,cam.y,cam.z].map((v,i)=>v-fwd[i]*cam.dist),dist=cam.dist||Math.max(44,eye[1]-height(eye[0],eye[2]));
 return {eye,right,up,fwd,dist,fov:radians(cam.fov),focus:eye.map((v,i)=>v+dist*fwd[i]),lens:0};
}
function report(n,label){
 api.progress=n;api.message=label;document.querySelector('progress').value=n;document.querySelector('#message').textContent=label;
}
function views(){
 const h=(x,z,yaw,pitch=-4,fov=69)=>({x,z,yaw,pitch,fov,dist:0});
 const list={
  station:h(718,1100,160,-18,71),
  shed:{x:751,y:366,z:1089,dist:0,yaw:147,pitch:22,fov:68},
  exchange:h(1400,501,-97,-35,80),
  lantern:h(704,649,44,-6,70),
  bridge:{x:807.796,y:315.18,z:-594.145,yaw:50,pitch:-6,fov:72,dist:0},
  fort:{x:369,y:427,z:-771,dist:0,yaw:-141,pitch:10,fov:56},
  aerial:{x:780,y:325,z:260,dist:2120,yaw:-76,pitch:70,fov:66},
  skyline:{x:903,y:406,z:-871,dist:0,yaw:-158,pitch:3,fov:50}
 };
 for(const v of Object.values(list)){
  v.x*=1.15;v.z*=1.15;v.dist*=1.15;
  if(v.y===undefined)v.y=height(v.x,v.z)+1.8;
 }
 return Object.assign(list,roadViews);
}
async function open(){
 const load={},t0=performance.now(),mark=k=>load[k]=Math.round(performance.now()-t0);
 report(4,'Opening the valley');
 const get=async(f,k)=>{const r=await fetch(new URL(f,location.href),{cache:'no-store'});if(!r.ok)throw Error('Missing '+f);return r[k]()};
 const [world,kj,kb,index]=await Promise.all([compile(report),get('kit/kit.json','json'),get('kit/kit.bin','arrayBuffer'),get('tiles/index.json','json')]);mark('mesh');world.kit={json:kj,bin:kb};
 // props, trunks and cars stop a vehicle, small things fly (things.js)
 const things=createThings(world.kit);world.things=things;world.junk=things.junk;
 report(62,'Checking solid ground');const W=reach(world,null,height);W.wheelDeck=world.wheelDeck;things.join(W);mark('collision');
 report(74,'Preparing the view');const E=await createEngine(canvas,world,S);mark('gpu');E.near.setIndex(index);let asked=0;const cars=traffic(E.near,W);things.edit=E.near.edit;things.cars=cars;
 report(92,'Preparing vehicles');
 const pilot=createFleet({W,E,world,keys,canvas}),shots=views();world.shots=shots;
 const heath=world.stats.heath;
 world.stats.outlooks?.forEach((v,i)=>{shots['look'+(i+1)]=v});
 if(world.stats.outlooks){
  const at=(x,y,north,yaw,pitch,fov=65)=>({x,y,z:-north,yaw,pitch,fov,dist:0});
  shots.cropRoad=at(2225.12,343.26,-4250.76,-87.29,3,69);
  shots.region=at(0,12600,0,0,90,70);
  shots.centralRidge=at(782,330,-1426,-36.375,1,42);
  shots.oldRidge=at(-4899,350,3519,-29,-2,46);
  shots.islands=at(-5400,1550,-950,-23,44,72);
  shots.valley=at(-440,1400,-2490,-20,22,60);
  shots.pit=at(4400,1100,-3280,0,54);
 }
 if(heath){
  const [x,north]=heath.start.map(v=>v*1000),[tx,tn]=heath.end.map(v=>v*1000);
  shots.heath={x,y:heath.eye,z:-north,yaw:Math.atan2(x-tx,tn-north)*180/Math.PI,
   pitch:Math.atan2(heath.eye-heath.top,heath.metres)*180/Math.PI,dist:0,fov:47};
 }
 let last=performance.now(),id,closed=false,kept={};
 const stop=()=>{if(me.on)pilot.stop();me.on=false;keys.clear()};
 function go(name){
  if(!Object.hasOwn(shots,name))return false;
  stop();Object.assign(cam,shots[name]);Object.assign(goal,cam);
  me.home=name==='station'?{p:[823,height(823,1284),1284],yaw:radians(-6.6)}:
    {p:[cam.x,W.floor(cam.x,cam.z,cam.y),cam.z],yaw:radians(cam.yaw)};
  E.cut();return true;
 }
 function pick(kind){
  if(!FLEET.some(f=>f[0]===kind))throw Error('Unknown vehicle '+kind);
  if(me.on)stop();
  kept={};pilot.pick(kind);pilot.start([...me.home.p],me.home.yaw);me.on=true;E.cut();
  canvas.focus();return true;
 }
 function setDamage(parts){
  const H=pilot.harm;
  for(const part of H.hurts.parts){
   const old=parts.find(p=>p.name===part.name);
   if(old){part.hurt=old.hurt;part.gone=old.gone}
  }
  H.hurts.version++;H.feel();if(H.W)showDamage(H.W,H.hurts);
 }
 function readDamage(){
  return pilot.harm.hurts.parts.map(({name,hurt,gone})=>kept[name]?.hurt>hurt?kept[name]:{name,hurt,gone});
 }
 function remember(){kept=Object.fromEntries(readDamage().map(p=>[p.name,p]))}
 function dispose(){
  if(closed)return;
  closed=true;cancelAnimationFrame(id);api.ready=false;
  try{stop()}finally{
   E.dev.destroy();world.release();window.__cap=null;
   Object.assign(api,{pick:null,setDamage:null,readDamage:null,dispose:null});
  }
 }
 addEventListener('pagehide',dispose,{once:true});
 for(const [sel,list,fn]of [['#views',Object.keys(shots),go],['#drones',FLEET.map(f=>f[0]),pick]]){
  for(const k of list){let b=document.createElement('button');b.value=k;b.dataset.s=k;b.textContent=k;b.onclick=()=>fn(k);document.querySelector(sel).append(b)}
 }
 addEventListener('keydown',e=>{
  keys.add(e.code);if(e.code==='Space')e.preventDefault();if(e.repeat)return;
  if(e.code==='Escape'){
   if(parent!==window)parent.postMessage({type:'maia-home'},location.origin);else go('station');
   return;
  }
  if(parent===window&&CODES.includes(e.code))return pick(FLEET[CODES.indexOf(e.code)][0]);
  if(!me.on)return;
  if(e.code==='KeyP'||e.code==='KeyR')remember();
  if(e.code==='KeyR'){pilot.start([...me.home.p],me.home.yaw);E.cut()}else pilot.press(e.code);
 });
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 canvas.addEventListener('pointerdown',e=>canvas.setPointerCapture(e.pointerId));
 canvas.addEventListener('pointermove',e=>{if(e.buttons&&me.on){pilot.look-=e.movementX*.004;pilot.tilt=Math.min(1.5,Math.max(-1.5,pilot.tilt-e.movementY*.004))}});
 const fit=()=>E.size(innerWidth,innerHeight,1);fit();addEventListener('resize',fit);
 function frame(now){
  if(closed)return;
  const dt=Math.min(.05,Math.max(.0001,(now-last)/1000));last=now;
  try{
   if(me.on)pilot.advance(dt,now/1000);
   const lens=me.on?pilot.lens(now/1000):view();
   world.selectCells(lens.eye);if(now-asked>160){asked=now;E.near.want(...lens.eye)}
   cars.step(dt,now/1000,lens.eye,me.on);
   E.draw(lens,now/1000);
   if(E.errs.length)throw Error(E.errs[0]);
   id=requestAnimationFrame(frame);
  }catch(e){window.alertFailure(e);console.error(e)}
 }
 go('station');frame(performance.now());await E.idle();
 if(api.failed||E.errs.length)throw Error(api.failed||E.errs[0]);mark('ready');
 document.querySelector('#wait').hidden=true;
 window.__cap={E,W,things,cars,load,pilot,cam,goal,world,me,go,testDrive:job=>drive(W,job),walk:on=>on?pick(pilot.kind):stop(),command:q=>{if(q.do==='set'&&q.k in S)S[q.k]=q.v}};
 window.__MAIA__=true;
 Object.assign(api,{pick,setDamage,readDamage,dispose,ready:true});report(100,'Ready');
}
open().catch(e=>{window.alertFailure(e);console.error(e)});
