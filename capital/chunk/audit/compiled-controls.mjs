// Exercise the compiled library's event handlers without a WebGPU backend.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const name=process.argv[2]??'city', three=['city','town','suburb'], page=three.includes(name)?name:'city';
const html=fs.readFileSync((process.env.PAGES||'./chunk/')+page+'.html','utf8');
const intervals=[],frames=[],ids={},elements=[],errors=[],noop=()=>{},context={};
const fake=new Proxy({}, {get(o,k){return k==='then'?undefined:()=>fake}});
let writes=0;
const stall=process.argv.includes('--stall-shader'),held=Promise.withResolvers();
let deadline,destroyed=0;
const main2d=new Proxy({fillText(str,...args){assert(!/NaN|undefined/.test(String(str)));assert(args.every(Number.isFinite));},getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4)}},measureText(){return {width:12}}},{get(o,k){return o[k]??(()=>fake)}});
class El{
 set textContent(value){this._text=value;if(this.children)this.children.length=0}get textContent(){return this._text||''}
 constructor(tag,id){this.tagName=tag.toUpperCase();this.classList={toggle:noop,add:noop,remove:noop,contains:()=>false};this.children=[];this.dataset={};this.style={setProperty:noop};this.attrs={};this.textContent='';this.parentElement=fake;this.title='';this.value='';if(id)this.id=id;elements.push(this)}
 set id(x){this._id=x;ids[x]=this} get id(){return this._id}
 append(...kids){for(const k of kids){this.children.push(k);if(typeof k==='object')k.parentElement=this}}
 prepend(...kids){this.append(...kids)} after(...kids){this.parentElement.append(...kids)}
 setAttribute(k,v){this.attrs[k]=''+v}getAttribute(k){return this.attrs[k]}
 addEventListener(){} remove(){} blur(){} click(){this.onclick?.()} focus(){}
 toDataURL(){return ""} getContext(t){return t==='webgpu'?fake:main2d} getBoundingClientRect(){return {left:0,top:0,width:1280,height:720}}
 querySelector(){return fake}querySelectorAll(){return []}
}
const document={body:new El('body'),documentElement:new El('html'),addEventListener:noop,createElement:t=>new El(t),querySelector:s=>ids[s.slice(1)]||null,querySelectorAll:s=>s==='#fleet button'?ids.fleet.children:s==='#shots button'?elements.filter(e=>e.tagName==='BUTTON'):[]};
for(const [,t,id] of html.matchAll(/<(\w+) id="([\w-]+)"/g))new El(t,id);
ids.shots.append(ids.bar,ids.fleet,ids.views);ids.stage.append(ids.c);
const device=new Proxy({
 lost:new Promise(()=>{}),destroy:()=>{destroyed++},
 createShaderModule:({code,label})=>{assert(!code.includes('undefined'));return {label,getCompilationInfo:()=>stall&&label==='solid'?held.promise:{messages:[]}}},
 createBuffer:({size})=>Object.assign(new context.GPUBuffer(),{size,destroy:noop}),
 queue:{writeBuffer(buf,offset,arr){assert(arr.byteLength+offset<=buf.size);writes++},writeTexture:noop,submit:noop},
},{get(o,k){return o[k]??(k==='then'?undefined:()=>fake)}});
const gpu={requestAdapter:()=>({features:new Set(),limits:{maxStorageBufferBindingSize:1<<30,maxBufferSize:1<<30},requestDevice:()=>device}),getPreferredCanvasFormat:()=>''};
Object.assign(context,{window:context,document,navigator:{gpu},console:{...console,error:e=>errors.push(e)},location:{protocol:'file:',search:page===name?'':'?biome='+name,hash:'#inside',pathname:page+'.html'},localStorage:{getItem:()=>null,setItem:noop},URL,URLSearchParams,TextDecoder,TextEncoder,performance,devicePixelRatio:1,Blob,atob,btoa,Image:class{},createImageBitmap:()=>fake,OffscreenCanvas:class{getContext(){return main2d}},GPUBuffer:class{},GPUBufferUsage:{},GPUTextureUsage:{},GPUMapMode:{},addEventListener:noop,MutationObserver:class{observe(){}},requestAnimationFrame:fn=>frames.push(fn),setInterval:fn=>intervals.push(fn),clearInterval:noop,setTimeout:noop,clearTimeout:noop});
if(stall)Object.assign(context,{
  removeEventListener:noop,
  setTimeout:(cb,ms)=>{if(ms===90000){deadline=cb;return cb}},
  clearTimeout:id=>{if(deadline===id)deadline=null}
});
const fromStudio=name==='oldtown'&&process.argv.includes('--mill-route');
if(fromStudio){
  context.location.search+='&route=millrepair';
  context.location.hash='#cvdesk';
}
const afterHours=name==='city'&&process.argv.includes('--closed');
if(afterHours)context.location.search='?shop=closed';
const scope=vm.createContext(vm.constants.DONT_CONTEXTIFY);Object.assign(scope,context);scope.window=scope;
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]).runInContext(scope);
await new Promise(resolve=>setImmediate(resolve));
if(stall){
  assert.equal(ids.wait.textContent,'Compiling surface shaders');
  deadline();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(destroyed,1);assert.equal(deadline,null);
  const diagnostic=ids.wait.textContent;
  assert.match(diagnostic,/Could not start: WebGPU timed out.*Compiling surface shaders.*solid shader/);
  held.resolve({messages:[]});await new Promise(resolve=>setImmediate(resolve));
  assert.equal(ids.wait.textContent,diagnostic);assert.equal(destroyed,1);
  assert.equal(errors.length,1);assert(!scope.__cap);
  console.log(diagnostic,'Late shader completion stayed rejected.');
  process.exit(0);
}
if(errors.length)throw errors[0];
const cap=scope.__cap;
assert.equal(scope.__BIOMES__.length,11);assert.equal(scope.__BIOME__,name);assert(cap);
for(const cb of intervals)cb();
assert(ids.visits);const panel=ids.visits.children, buttons=panel[2].children;
const initial=cap.world.shotsExtra[fromStudio?'cvdesk':'inside'];
assert.equal(cap.cam.x,initial.x);
assert.equal(cap.cam.z,initial.z);
if(name==='city'){
  const tailor=cap.world.interiors.find(site=>site.type==='tailor');
  assert.equal(tailor.shopClosed,afterHours);
  assert.equal(tailor.property.openForIntake,!afterHours);
}
let count=0;
for(const [i,room] of cap.world.interiors.entries()){
 if(i||fromStudio){panel[1].selectedIndex=i;panel[1].onchange();}
 for (const [index,look] of room.looks.entries()) {
   const b=panel[3].children.at(index-room.looks.length);
   b.click(); const target=cap.world.shotsExtra[look.key];
   assert.equal(cap.cam.x,target.x); assert.equal(cap.cam.z,target.z);
   count++;
 }
 assert.equal(ids['preview-upper'].hidden,!room.upperRoute);
 if(room.freightEntry){
   const dock=ids['preview-freight'],[u,v]=room.freightRoute[0],[x,z]=room.at(u,v);
   dock.click();
   assert.equal(dock.getAttribute('aria-pressed'),'true');
   assert(Math.hypot(cap.cam.x-x,cap.cam.z-z)<.001,'Wrong freight departure');
   let cycles=0;
   while(dock.getAttribute('aria-pressed')==='true'&&cycles++<1400)cap.world.advanceVisit(cap.cam,{},1/30,(a,b)=>b);
   const [endX,endZ]=room.at(...room.freightRoute.at(-1));
   assert(cycles<1400&&Math.hypot(cap.cam.x-endX,cap.cam.z-endZ)<.001,'Wrong freight arrival');
   console.log('Separate freight entry and arrival checked');
 }
 if(room.upperRoute){
   const tour=ids['preview-upper'];
   tour.click();
   assert.equal(tour.getAttribute('aria-pressed'),'true');
   assert.equal(ids['preview-route'].getAttribute('aria-pressed'),'false');
   let t=0;
   while(tour.getAttribute('aria-pressed')==='true'&&t++<1500)cap.world.advanceVisit(cap.cam,{},1/30,(p,q)=>q);
   assert(t<1500);
   const select=room.apartmentTours?.find(x=>x.key===ids['visit-unit'].value);
   const [u,v,y=room.upperFloor]=(select?.route??room.upperRoute).at(-1);
   const [x,z]=room.at(u,v);
   assert(Math.hypot(cap.cam.y-room.y-y-1.65,cap.cam.x-x,cap.cam.z-z)<1e-6);
   tour.click();tour.click();assert.equal(tour.getAttribute('aria-pressed'),'false');
   count++;
 }
 if(room.apartmentTours){
   const sel=ids['visit-unit'];
   assert(!sel.hidden);
   assert.equal(sel.children.length,room.apartmentTours.length);
   for(const p of room.apartmentTours){
     sel.value=p.key;sel.onchange();
     const shot=cap.world.shotsExtra[p.key];
     assert.equal(cap.cam.x,shot.x);assert.equal(cap.cam.y,shot.y);
     const btn=ids['preview-upper'];btn.click();
     assert.equal(btn.getAttribute('aria-pressed'),'true');
     let t=0;
     while(btn.getAttribute('aria-pressed')==='true'&&t++<1700)cap.world.advanceVisit(cap.cam,{},1/30,(a,b)=>b);
     assert(t<1700);assert(Math.abs(cap.cam.y-shot.y)<.001);assert.equal(cap.cam.x,shot.x);
     assert.equal(sel.value,p.key);count++;
   }
   console.log('Verified selector and '+room.apartmentTours.length+' climbs');
 }
 ids['preview-route'].click();
 assert.equal(ids['preview-route'].getAttribute('aria-pressed'),'true');
 let steps=0;
 while(ids['preview-route'].getAttribute('aria-pressed')==='true'&&steps++<1500)cap.world.advanceVisit(cap.cam,{},1/30,(p,q)=>q);
 assert(steps<1500);
 if(room.type==='tailor'){
   const stop=afterHours?room.pickup.at(-1):[0,-5.185];
   const [x,z]=room.at(...stop);
   assert(Math.hypot(cap.cam.x-x,cap.cam.z-z)<.001,'Wrong tailor route endpoint');
 }
 for(const [j,b] of buttons.entries()){
   b.click(); const shot=cap.world.shotsExtra[room.keys[j]];
   assert.equal(cap.cam.z,shot.z); assert.equal(cap.cam.x,shot.x); assert.equal(cap.cam.yaw,shot.yaw);
   count++;
 }
}
if(cap.world.districtTours.length){
 const pick=ids['district-tour'],go=ids['preview-district'];
 assert(pick&&go);
 if(fromStudio){
   const trip=cap.world.districtTours[pick.selectedIndex];
   assert.equal(trip.origin,'cvdesk');
   assert.equal(trip.target,'millrepair');
   console.log('Matched the studio origin among routes to the same bench');
 }
 for(const [i,route] of cap.world.districtTours.entries()){
   pick.selectedIndex=i;pick.onchange();
   go.click();
   assert.equal(go.getAttribute('aria-pressed'),'true');
   let steps=0;
   while(go.getAttribute('aria-pressed')==='true'&&steps++<Math.ceil(30*(route.metres/1.5+6)))cap.world.advanceVisit(cap.cam,{},1/30,(a,b)=>b);
   const [x,z,y]=route.track.at(-1);
   assert(Math.hypot(cap.cam.x-x,cap.cam.z-z,cap.cam.y-y-1.65)<.01,route.name);
   assert.equal(go.getAttribute('aria-pressed'),'false');
   count++;
 }
}
if(name==='oldtown'){
 const row=ids['mill-gardens'].children;
 const keys='milllane millrow millloggia millloft millhip millpair millbeds millstore milltools'.split(' ');
 assert.equal(row.length,keys.length);
 for(const [i,key] of keys.entries()){
   row[i].click();
   const view=cap.world.shotsExtra[key];
   assert.equal(cap.cam.x,view.x);assert.equal(cap.cam.z,view.z);
 }
 console.log('Verified',keys.length,'garden cameras');
}
ids['street-pace'].click();assert.equal(cap.world.streetPace,true);
for(const fn of frames.slice())fn(1220);
if(cap.world.map){
  const canvas=ids.finder.children[1],map=cap.world.map,room=cap.world.interiors[0];
  const [x,z]=room.at(0,4);
  canvas.onclick({clientX:(x-map.x0)*1280/map.size,clientY:(z-map.z0)*720/map.size});
  assert.equal(cap.cam.x,cap.world.shotsExtra.entrance.x);
}
console.log(name,'initialized,',count,'room controls,',writes,'buffer writes,',cap.world.walkSpots.length,'street locations');
