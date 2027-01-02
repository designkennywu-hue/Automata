// From capital/ run node chunk/audit/desk-revision.mjs.
// Stage only City seed 8. Both builds are isolated copies. No deployed pages
// or original B2 evidence are written.
import {readFileSync,writeFileSync,mkdirSync,cpSync,symlinkSync,existsSync,lstatSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {trial,flatOf} from './berth.mjs';
import {truth} from './truth.mjs';
const here=dirname(fileURLToPath(import.meta.url)),capital=join(here,'../..'),repo=join(capital,'..');
const dest='/tmp/astra-b3/desk',base=join(dest,'original'),out=join(capital,'chunk/shots/city/B3-desk');
const source=readFileSync(join(here,'desk-plan.mjs'),'utf8');
const layout=JSON.parse(readFileSync(join(capital,'research/thread-options.json'),'utf8')).layouts.find(o=>o.id==='B');
// Reuse the exact B2 assembly and poses, without executing its CLI or
// overwriting either B2 layout. Validate the resulting cameras below.
const apply=source.slice(source.indexOf('export function applyDesk('),source.indexOf('function stage(layout)'));
assert(apply.startsWith('export function applyDesk('));
function patch(path,from,to){
  const body=readFileSync(path,'utf8');
  assert.equal(body.split(from).length,2,'Review '+path+' at '+from);
  writeFileSync(path,body.replace(from,to));
}
function stage(dir,revision){
  const root=join(dir,'capital'),chunk=join(root,'src/chunk');
  if(existsSync(dir))assert(!lstatSync(dir).isSymbolicLink());
  mkdirSync(join(root,'chunk'),{recursive:true});
  for(const part of ['capital/src','capital/chunk/library','drone/src'])
    cpSync(join(repo,part),join(dir,part),{recursive:true});
  for(const path of ['capital','drone','']){
    const link=join(dir,path,'node_modules');
    if(!existsSync(link))symlinkSync(join(repo,path||'capital','node_modules'),link,'dir');
  }
  for(const file of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(capital,file),join(root,file));
  const {id,centre,degrees,stand}=layout,config=JSON.stringify({id,centre,degrees,stand});
  const path=join(chunk,'interiors.js'),hook='  const offset=world.lights.byteLength, update=world.lamps;';
  // Compare the two original proposals against the same untouched shell.
  // Once the approved room ships, omit its call in these temporary copies.
  const accepted="  if(name==='city')threadWorkroom(world);";
  if(readFileSync(path,'utf8').includes(accepted))patch(path,accepted,'');
  patch(path,hook,`  if(name==='city'&&world.threadLane){applyDesk(world,${config});${revision?'revise(world);':''}}\n`+hook);
  writeFileSync(path,readFileSync(path,'utf8')+'\n'+apply+(revision?"\nimport {revise} from './desk-workroom.mjs';\n":""));
  if(!revision)return;
  copyFileSync(join(here,'desk-workroom.mjs'),join(chunk,'desk-workroom.mjs'));
  const kit=join(chunk,'lane-tailor.js');
  writeFileSync(kit,readFileSync(kit,'utf8')+'\nexport {sewing,display};\n');
  // Retain the shoe bench and both stairs, remove only the old hatch dressing.
  patch(join(chunk,'thread-opposite.js'),'  landing(K,lower,window);','  shoeBench(K,lower,false);');
  const file=join(chunk,'taipei-lane.js');
  // Keep the lower safety grille and its 1.071 m high rail. The centre
  // sash is stacked clear of the opening between the two retained jambs.
  patch(file,'3.586,.022,2.36,.021','3.586,.022,lo< -6?.635:2.36,.021');
  patch(file,'j<6;j++)b(-6.834+1.524*j,T,1.744','j<6;j++)if(j!==1)b(-6.834+1.524*j,T,1.744');
  patch(file,'-6.536,T+.01,2.619','-6.536,T+.01,-2.503');
  patch(file,'-6.145,T+.165+i*.115,2.619','-6.145,T+.165+i*.115,-2.503');
  const counter=join(chunk,'thread-counter.js');
  patch(counter,'if(i!==2)pane(x,X','if(i>2)pane(x,X');
  const body=readFileSync(counter,'utf8');
  const line=body.slice(body.indexOf('  b(-5.322,T+2.471'),body.indexOf('  // Take load on the parapet'));
  assert(line.includes('threadCotton'));
  patch(counter,line,line.replaceAll('2.561','2.738').replace('2.562','2.739')
    .replace('-5.322,T+2.471','.078,T+2.871').replace('-6.019,-4.603','-.619,.797')
    .replace('T+2.489','T+2.889').replace('.028,.635','.028,.235').replace('T+2.461','T+2.861')
    .replace("Cotton',x,T+2.488","Cotton',x+5.4,T+2.888").replace('b(x+.34*q*w,T+2.464','b(x+5.4+.34*q*w,T+2.864'));
  execFileSync(process.execPath,[join(root,'chunk/build.mjs'),'city',dir],{cwd:root});
  assert(readFileSync(join(dir,'city.html'),'utf8').includes('Resurvey the opposite tenement'));
}
function run(args,dir){
  execFileSync(process.execPath,args,{cwd:capital,env:{...process.env,ROOT:join(dir,'capital')},stdio:'inherit'});
}
function imagePair(dir){
  run([join(here,'geometry.mjs'),'city',join(dir,'frames'),'deskB-seat-day','deskB-stand-day','seed=8','size=960x540','range=30'],dir);
}
if(!process.argv.includes('--measure')){
  stage(dest,true);
  stage(base,false);
  imagePair(dest);
  imagePair(base);
  mkdirSync(out,{recursive:true});
  run([join(here,'sheet.mjs'),join(base,'frames'),join(dest,'frames'),out,'city-deskB-seat-day','city-deskB-stand-day'],dest);
}

async function readScene(dir){
  process.env.ROOT=join(dir,'capital');
  const {load}=await import('./load.mjs?stage='+encodeURIComponent(dir));
  const scene=await load('city',8),f=flatOf(scene.world);
  assert.equal(scene.world.copies*12,scene.world.data.length);
  for(const [key,pose] of Object.entries(layout.poses)){
    const shot=scene.world.shotsExtra[key];
    for(const k of Object.keys(pose))assert(typeof shot[k]==='number'?Math.abs(shot[k]-pose[k])<.00001:shot[k]===pose[k],key+' '+k);
  }
  return {scene,f};
}

function testViews({scene,f},room){
  // Sample identical points 50 mm inside the original mass, projected
  // through the foreground and external stair. Count first static hits.
  const view=truth(scene,[],true),report={};
  for(const tag of ['seat','stand']){
    const {x,y,z,yaw,pitch}=scene.world.shotsExtra['deskB-'+tag+'-day'];
    const eye=[x,y,z],e=scene.cameraCollision(scene.W)(eye,eye);
    const shift=Math.hypot(...e.map((n,i)=>n-eye[i]));
    assert(shift<.001);
    const dir=yaw*Math.PI/180,p=pitch*Math.PI/180;
    const centre=view.ray(e,[-Math.sin(dir)*Math.cos(p),-Math.sin(p),-Math.cos(dir)*Math.cos(p)],30);
    const counts={flat:0,stair:0,facade:0,inside:0,garments:0};
    let total=0;
    for(let i=0;i<=50;i++)for(let j=0;j<=22;j++){
      const [X,Z]=room.at(.40+i*.06,.05),d=[X-x,4.41+j*.06+f.y-y,Z-z],range=Math.hypot(...d);
      const hit=view.ray(e,d.map(t=>t/range),range+4);
      total++;
      assert(hit,'Ray escaped solid back wall');
      const v=f.local(hit.p[0],hit.p[2])[1];
      if(hit.t>=range){
        counts.inside++;
        if(['inBlazer','inShirt','inRevers','inFittingCurtain'].includes(hit.b.name))counts.garments++;
      }else counts[v<5?'flat':v<9.35?'stair':'facade']++;
    }
    // Confirm the real renderer's nearest-room upload selects the flat.
    // Force a transition between cameras, as steady-state updates are cached.
    const {world}=scene;
    world.lamps([1e5,1e5,1e5],()=>{});
    let active=false;
    world.lamps(eye,(offset,lights)=>{
      if(f.lights.every((val,i)=>val===lights[i]))active=true;
    });
    assert(active,'Flat local lights were not selected');
    report[tag]={total,...counts,shift,lamps:f.lights.length/12,centre:centre.t};
  }
  return report;
}
function walk({scene,f},room){
  const {W,B,prowl}=scene,move=scene.cameraCollision(W);
  const scan=(path,base)=>{
    const route=[...path,...path.slice(0,-1).reverse()];
    let prev,steps=0,length=0,maxStep=0,eyeShift=0,y=base;
    for(let j=1;j<route.length;j++){
      const [a,b]=route[j-1],[c,d]=route[j],len=Math.hypot(c-a,d-b),n=Math.ceil(len/.01);
      length+=len;
      for(let i=0;i<=n;i++){
        const x=a+(c-a)*i/n,z=b+(d-b)*i/n,h=W.floor(x,z,y,.12),eye=[x,h+1.65,z];
        B.select(eye);prev=move(prev||eye,eye);
        maxStep=Math.max(maxStep,Math.abs(h-y));y=h;
        eyeShift=Math.max(eyeShift,Math.hypot(...prev.map((q,k)=>q-eye[k])));
        assert(!prowl.wall(B,[x,h+1.50,z],.28,h-.43)&&!W.solid(x,z,h+.07,h+1.78),'Walk blocked at '+f.local(x,z));
        steps++;
      }
    }
    assert(maxStep<.04&&eyeShift<.001,JSON.stringify({maxStep,eyeShift}));
    return {steps,length,maxStep,eyeShift};
  };
  return {
    landing:scan([room.at(2.977,-1.52),room.at(2.977,2.30)],f.y+room.floor),
    desk:scan([[1.954,2.574],[1.954,.506],...layout.walk,layout.stand].map(pt=>f.at(...pt)),f.y+f.upperFloor)
  };
}
const after=await readScene(dest),room=after.f.workroom;
assert(room);
const change=testViews(after,room),walking=walk(after,room);
console.log('Revised',change,walking);
const parking=[];
for(const dt of [1/60,1/120])for(const shift of [-.06,0,.06])for(const angle of [-3,0,3]){
  const {path,...r}=trial(after.scene,{dt,shift,angle});
  assert(r.success);parking.push(r);
}
const desk=trial(after.scene,{to:'desk',stop:layout.stop});
assert(desk.success);
const before=await readScene(base),prior=testViews(before,room);
// Direct diffuse contribution for a white horizontal test patch. These
// downward local lamps have a full cone at all positive normal cosines.
// Excludes sun, sky, occlusion, textures, exposure and post-processing.
function localLight({f}){
  const point=(u,v,h)=>{
    const [x,z]=f.at(u,v),y=f.y+f.upperFloor+h,D=f.lights;
    let white=0;
    for(let j=0;j<D.length;j+=12){
      const dy=D[j+1]-y,r=Math.hypot(x-D[j],dy,z-D[j+2]);
      if(dy<=0||r>=D[j+3])continue;
      assert.equal(D[j+9],-1);assert(D[j+11]<-.35);
      const weight=1-(r/D[j+3])**2;
      white+=(.2126*D[j+4]+.7152*D[j+5]+.0722*D[j+6])*dy/r*weight**2/((r*r+D[j+7])*Math.PI);
    }
    return white;
  };
  return {desk:point(-5.70,.328,.773),balcony:point(-5.657,2.553,.003)};
}
const lights={before:localLight(before),after:localLight(after)};
assert(lights.after.desk>lights.before.desk&&lights.after.balcony>lights.before.balcony);
const results={seed:8,prior,change,lights,walking,parking,desk,parts:room.parts,net:after.scene.world.copies-before.scene.world.copies};
console.log('Original',prior,'Extra instances',results.net);
for(const key of ['seat','stand']){
  assert(change[key].inside>prior[key].inside&&change[key].garments>0);
}
writeFileSync(join(out,'measurements.json'),JSON.stringify(results,(k,n)=>typeof n==='number'?+n.toFixed(6):n,2)+'\n');
const pair=(key,field,d=0)=>[prior[key],change[key]].map(t=>t[field].toFixed(d)).join(' → ');
const peak=k=>Math.max(...parking.map(t=>t[k]));
const table=['seat','stand'].map(tag=>
  '| '+tag+' | '+pair(tag,'centre',2)+' | '+pair(tag,'flat')+' | '+pair(tag,'stair')+' | '+pair(tag,'facade')+' | '+pair(tag,'inside')+' | '+pair(tag,'garments')+' |');
const metrics=[
  '# Thread Lane · desk B, City seed 8',
  '',
  '[Paired views](sheet.jpg) · [Measurements](measurements.json) · [Method and controls](../../../../research/thread-revision.md)',
  '',
  'Original B at left, revised B at right. Top row seated, bottom row standing. Same camera positions, 53° vertical field of view, 960 × 540 static geometry, 30 m range. The sheet omits live lighting and motion.',
  '',
  '## What intervenes',
  '',
  '| Pose | Centre depth (m) | Near side | Stair band | Façade band | Inside room | Of those, garments |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...table,
  '',
  'Counts use the first static hit for 1,173 rays through a common target plane just behind the former wall. The last column is a subset. Both eyes remained in place.',
  '',
  '## Local lights',
  '',
  'The active room supplies four lamps before and eight after. A white horizontal test patch at desk height receives '+lights.before.desk.toFixed(4)+' → '+lights.after.desk.toFixed(4)+' in relative diffuse units. On the loggia floor the result is '+lights.before.balcony.toFixed(4)+' → '+lights.after.balcony.toFixed(4)+'. The test omits sky, sun, ambient occlusion, exposure and tone mapping. Review the live day and night images separately.',
  '',
  '## Travel',
  '',
  '- Desk approach and return '+walking.desk.length.toFixed(3)+' m. Workroom landing through the new door and back '+walking.landing.length.toFixed(2)+' m. Maximum floor changes '+Math.round(walking.desk.maxStep*1000)+' and '+Math.round(walking.landing.maxStep*1000)+' mm respectively. No camera correction or blocked samples.',
  '- Unloaded Prowl returned from the street locker in '+parking.length+' of '+parking.length+' trials. Worst parked error '+(peak('offset')*100).toFixed(3)+' cm and '+peak('yawError').toFixed(4)+'°. Wall corrections during travel reached '+(peak('peakPush')*100).toFixed(2)+' cm per tick.',
  '- The separate desk trip covered '+desk.metres.toFixed(2)+' horizontal metres. It parked within '+(desk.offset*100).toFixed(2)+' cm and '+desk.yawError.toFixed(3)+'°.',
  '',
  'The revision adds '+results.net+' net scene instances. Visible frame time and GPU memory remain unmeasured.',''];
writeFileSync(join(out,'metrics.md'),metrics.join('\n'));
