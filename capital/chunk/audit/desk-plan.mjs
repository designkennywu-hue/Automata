// From capital/ run node chunk/audit/desk-plan.mjs [--stage].
// Source-only desk studies. --stage builds each page under /tmp/astra-b2.
// Only the isolated variants receive the furniture transforms and review views.
import {readFileSync,writeFileSync,mkdirSync,cpSync,symlinkSync,existsSync,lstatSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {truth} from './truth.mjs';
import {trial,flatOf} from './berth.mjs';

const here=dirname(fileURLToPath(import.meta.url)),capital=join(here,'../..'),repo=join(capital,'..');
const output=join(capital,'research'),temporary='/tmp/astra-b2';
const layouts=[
  {id:'A',title:'Angled console',centre:[-4.76,.718],degrees:27,stand:[-4.27,-.57],stop:[-2.72,.301],walk:[[-2.879,.489],[-3.12,-.13],[-3.53,-.299],[-3.78,-.401],[-4.04,-.518]]},
  {id:'B',title:'End desk',centre:[-5.70,.328],degrees:-78,stand:[-4.02,.436],stop:[-3.505,.438],walk:[[-2.879,.489]]}
];
const deg=Math.PI/180;
const rounded=(k,x)=>typeof x==='number'?+x.toFixed(5):x;

// Self-contained for staging. Move the entire original workstation as a rigid
// body. Independent trials start from the unmodified City, never from each other.
export function applyDesk(world,layout){
  const f=world.interiors.find(o=>o.property.id===world.threadLane?.shop);
  if(!f)throw Error('Missing Thread Lane');
  const T=f.y+f.upperFloor,D=world.data,angle=layout.degrees*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  const shift=(u,v)=>[layout.centre[0]+c*(u+4.619)+s*(v-1.314),
                      layout.centre[1]+c*(v-1.314)-s*(u+4.619)];
  const ids=[];
  for(const d of world.draws){
    if(!d.tenant||Math.abs(d.x-f.x)>.1||Math.abs(d.z-(f.z-1))>.1)continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const [u,v]=f.local(D[i],D[i+2]),h=D[i+1]-T;
      if(!(u> -5.8&&u< -3.4&&v>.10&&v<1.70&&h>=0&&h<1.6))continue;
      const [x,z]=f.at(...shift(u,v));
      ids.push(i/12);D[i]=x;D[i+2]=z;D[i+3]+=angle;
    }
  }
  if(ids.length!==178)throw Error('Resurvey furniture assembly, received '+ids.length+' instances');
  const table=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>shift(-4.619+a*1.132,1.314+b*.3855));
  const seat=shift(-4.612,.532),screen=shift(-4.567,1.53);
  const make=(local,h,turn)=> {
    const [x,z]=f.at(...local);
    // Local +v faces the other side of the lane. Frame the lit service
    // sash with the edge of the console in the near field.
    return {x,y:T+h,z,dist:0,yaw:f.a*180/Math.PI-180+turn,pitch:5,fov:53,indoor:true};
  };
  const poses={};
  for(const mood of ['day','night'])for(const [tag,local,h,turn] of [
    ['seat',seat,1.34,layout.id==='A'?6:-22],['stand',layout.stand,1.65,layout.id==='A'?8:-21]]){
    const name='desk'+layout.id+'-'+tag+'-'+mood;
    poses[name]={...make(local,h,turn),mood};
    world.shotsExtra[name]=poses[name];
  }
  const desk=f.property.fixtures.find(t=>t.role==='upper apartment workstation');
  if(desk)[desk.x,desk.z]=f.at(...shift(-4.565,1.124));
  return {seat,screen,table,poses,moved:ids.length,ids};
}

function stage(layout){
  const out=join(temporary,'desk-'+layout.id),root=join(out,'capital');
  if(existsSync(out))assert(!lstatSync(out).isSymbolicLink(),'Unexpected test path');
  mkdirSync(join(root,'chunk'),{recursive:true});
  for(const dir of ['capital/src','capital/chunk/library','drone/src']){
    cpSync(join(repo,dir),join(out,dir),{recursive:true});
  }
  for(const path of ['capital','drone','']){
    const dest=join(out,path,'node_modules');
    if(!existsSync(dest))symlinkSync(join(repo,path||'capital','node_modules'),dest,'dir');
  }
  for(const file of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(capital,file),join(root,file));
  const name=join(root,'src/chunk/interiors.js'),body=readFileSync(name,'utf8'),hook='  return world;\n}';
  assert.equal(body.split(hook).length,2);
  const replacement="  if(name==='city')applyDesk(world,"+JSON.stringify(layout)+");\n"+hook;
  writeFileSync(name,body.replace(hook,replacement)+'\n'+applyDesk.toString()+'\n');
  execFileSync(process.execPath,[join(root,'chunk/build.mjs'),'city',out],{cwd:root});
  const page=readFileSync(join(out,'city.html'),'utf8');
  assert(page.includes('Resurvey furniture assembly'));
}

function sight(scene,flat,view,local){
  const T=flat.y+flat.upperFloor,move=scene.cameraCollision(scene.W);
  const [u,v,h]=local,[a,b]=flat.at(u,v),eye=[a,T+h,b];
  const after=move(eye,eye),shift=Math.hypot(...after.map((n,i)=>n-eye[i]));
  let samples=0,pane=0,lit=0;
  const seen=[];
  // Left-hand illuminated insert in the existing wood-lined service window
  // at the stair landing. Count the first visible triangle, including glow.
  for(let i=0;i<=12;i++)for(let j=0;j<=18;j++){
    const x=-5.64+i*.03,y=.60+j*.05,z=9.58,[X,Z]=flat.at(x,z);
    const delta=[X-after[0],T+y-after[1],Z-after[2]],range=Math.hypot(...delta);
    const ray=view.ray(after,delta.map(t=>t/range),range+.1);
    samples++;
    if(!ray)continue;
    const [a,b]=flat.local(ray.p[0],ray.p[2]);
    if(b>9.20&&b<9.65){
      pane++;
      if((ray.b.mat&15)===7){
        lit++;
        seen.push({u:a,v:b,rise:ray.p[1]-T,metres:ray.t,flag:ray.b.mat});
      }
    }
  }
  const candidate=seen.sort((a,b)=>Math.abs(a.u+5.47)+Math.abs(a.rise-1.26)-Math.abs(b.u+5.47)-Math.abs(b.rise-1.26))[0];
  return {local,eye,shift,samples,pane,lit,candidate};
}

// Check a 56 cm diameter upright body between ankle and head height with
// Prowl's narrow-phase wall primitive. Sweep the actual indoor camera too.
function human(scene,f,layout){
  const {W,B,prowl}=scene,T=f.y+f.upperFloor,move=scene.cameraCollision(W);
  const path=[[1.954,2.574],[1.954,.506],...layout.walk,layout.stand];
  const full=[...path,...path.slice(0,-1).reverse()];
  let prev,correction=0,blocks=0,steps=0,metres=0,worstStep=0,y=T;
  for(let j=1;j<full.length;j++){
    const [a,b]=full[j-1],[c,d]=full[j],len=Math.hypot(c-a,d-b),n=Math.ceil(len/.035);
    metres+=len;
    for(let i=0;i<=n;i++){
      const u=a+(c-a)*i/n,v=b+(d-b)*i/n,[x,z]=f.at(u,v);
      const h=W.floor(x,z,y,.12),eye=[x,h+1.65,z];
      worstStep=Math.max(worstStep,Math.abs(h-y));y=h;
      B.select(eye);prev=move(prev||eye,eye);
      correction=Math.max(correction,Math.hypot(...prev.map((r,k)=>r-eye[k])));
      if(prowl.wall(B,[x,h+1.50,z],.28,h-.43)||W.solid(x,z,h+.07,h+1.78))blocks++;
      steps++;
    }
  }
  return {path,metres,steps,blocks,worstStep,correction};
}
function test(scene,layout){
  const w=scene.world,f=flatOf(w);
  const {ids,...report}=applyDesk(w,layout);
  const ground=(x,z)=>w.foundationGround?w.foundationGround(x,z):Math.max(scene.height(x,z),w.plan.ground.at(x,z)?.y??-400);
  const W=scene.reach(w,null,ground),B=scene.grounds(W);
  const temp={...scene,W,B};
  const view=truth(temp,[6,8,10,15],true);
  const seated=sight(temp,f,view,[...report.seat,1.34]),standing=sight(temp,f,view,[...layout.stand,1.65]);
  const returnPath=trial(temp,{to:'desk',stop:layout.stop});
  const rack=trial(temp),walking=human(temp,f,layout);
  console.log('Walking',walking);
  const stress=[];
  for(const dt of [1/60,1/120])for(const shift of [-.06,0,.06])for(const angle of [-3,0,3]){
    const {path,...r}=trial(temp,{dt,shift,angle});
    stress.push(r);
  }
  assert.equal(stress.length,18);
  assert([rack,returnPath,...stress].every(t=>t.success),'Prowl parking failed');
  assert([seated,standing].every(v=>v.lit>v.samples/2&&v.shift<.001),'Sash obscured or eye corrected');
  assert(!walking.blocks&&walking.correction<.001&&walking.worstStep<.12,'Desk approach blocked');
  console.log(layout.id,JSON.stringify({table:report.table,seated,standing,desk:returnPath.offset,locker:rack.offset},rounded));
  return {...layout,...report,seated,standing,returnPath,rack,walking,stress};
}

const results=[];
for(const l of layouts){
  const r=test(await load('city',8),l);
  results.push(r);
  if(process.argv.includes('--stage'))stage(l);
}

writeFileSync(join(output,'thread-options.json'),JSON.stringify({seed:8,layouts:results},rounded,2)+'\n');
writeFileSync(join(output,'thread-options.svg'),draw(results));

// Plan survey in metres, same station and footprint as apartment-plan.svg.
// Only the furniture under test, waypoints and measured rays vary by panel.
function draw(results){
  const metre=49,ink='#193744',teal='#02746a',plum='#9b365f',blue='#1967a2';
  const svg=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1640 1300" width="1640" height="1300" role="img" aria-labelledby="title desc">
<title id="title">Thread Lane • Two desk placements and a route to the locker</title>
<desc id="desc">Same-scale plans of a flat above an alterations shop. The desk turns either diagonally or almost against the end wall. Both seats look across the lane towards a lit service window. The balcony bay connects to a staircase and a locker on the street.</desc>
<style>text{font-family:Helvetica,Arial,sans-serif}path,polyline{stroke-linejoin:round;stroke-linecap:round}</style>
<rect width="1640" height="1300" fill="#f7f6f0"/>`];
  const add=s=>svg.push(s);
  const label=(x,y,copy,size=18,fill=ink,bold=0,anchor='start')=>add(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold?'bold':'normal'}" fill="${fill}" text-anchor="${anchor}">${copy}</text>`);
  const line=(p,color,width,dash='')=>add(`<polyline points="${p.map(v=>v.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`);
  label(54,47,'B2     /     CITY    08     /     UPPER FLAT',17,teal,1);
  label(52,96,'Thread Lane   ·   Two desks above the tailor',39,ink,1);
  label(1582,49,'Same scale   •   Lane below   •   Metres',19,ink,0,'end');
  line([[1385,90],[1581,90]],ink,3);
  for(const n of [0,1,2,4]){
    const x=1385+n*metre;
    line([[x,83],[x,98]],ink,2);
    label(x,78,n,16,ink,0,'middle');
  }
  for(const [i,L] of results.entries()){
    const dx=425+790*i,dy=520;
    const mark=(u,v,t,n=16,fill=ink)=>label(dx+u*metre,dy+v*metre,t,n,fill,0,'middle');
    add(`<rect x="${dx-372}" y="127" width="744" height="964" rx="10" fill="#fff" stroke="#dde2df" stroke-width="2"/>`);
    label(dx-344,173,L.id+'    '+L.title,28,ink,1);
    label(dx+343,172,(L.degrees>0?'+':'−')+Math.abs(L.degrees)+'°    /    '+L.centre.map(x=>x.toFixed(3)).join(', '),18,teal,1,'end');
    label(dx-344,205,i?'A direct walk past the sofa. Turn away from the screen for the view.':'Approach around the chair. The screen spans half the frame width.',17);
    add(`<g transform="translate(${dx} ${dy}) scale(${metre})">
<path d="M-6.945 3.59V-5.94H6.998V3.59Z" fill="#fbf9f2"/>
<path d="M-6.945 -5.942H-1.076V-1.733H-6.945Z" fill="#f5eade"/>
<path d="M-1.076 -5.942H3.356V-3.24H-1.076ZM-6.945 1.759H3.356V3.589H-6.945Z" fill="#deeeea"/>
<path d="M3.562 -5.942H6.998V3.589H3.562Z" fill="#e4ebed"/>
<path d="M-6.945 3.589V-5.942H6.998V3.589M3.459 -5.942V1.538M-6.94 -1.733H-5.166M-2.985 -1.733H-1.007M-1.076 -1.765V-3.928M-1.076 -5.678V-5.94M1.132 -5.942V-3.24H-1.003M2.844 -3.24H3.34" stroke="#284753" stroke-width=".112" fill="none"/>
<path d="M-6.945 1.744H.854M2.959 1.744H3.356M-6.945 3.515H6.998M5.26 1.495H6.998" stroke="#3f6570" stroke-width=".068"/>
<path d="M-6.834 1.64v.20M-5.31 1.64v.20M-3.786 1.64v.20M-2.262 1.64v.20M-.738 1.64v.20M.786 1.64v.20M2.991 1.64v.20" stroke="#1d3946" stroke-width=".071"/>
<path d="M5.274 -2.42V1.45M3.562 -4.518H6.998" stroke="#708a95" stroke-width=".044"/>
<g fill="#e6d3b2" stroke="#90714f" stroke-width=".023">
<rect x="-6.088" y="-5.513" width="2.388" height="2.321" rx=".06"/>
<rect x="-2.156" y="-3.586" width=".948" height="1.564"/>
<rect x="-.928" y="-5.865" width=".812" height=".846" fill="white"/>
<rect x="2.458" y="-5.823" width=".864" height="1.465" fill="#c5e0ec"/>
<rect x="-1.045" y="-3.147" width="2.418" height=".722"/>
<rect x=".099" y="-1.335" width="1.793" height=".813"/>
<rect x="-3.502" y="-1.517" width="2.094" height=".76" rx=".081" fill="#a5c4bd"/>
<rect x="-6.933" y="-.285" width=".455" height="1.95"/>
<rect x="-6.912" y="1.976" width=".752" height="1.287"/>
<rect x="-3.45" y="1.935" width="2.4" height="1.05" fill="#ffdf95" stroke="#ae660c" stroke-width=".042"/>
</g>
<rect x="-6.94" y="3.59" width="13.94" height="5.96" fill="#f1f3f3"/>
<path d="M-6.94 9.54H7" stroke="#708a95" stroke-width=".055"/>
<rect x="-5.742" y="9.33" width="1.036" height=".21" fill="#ffc751" stroke="#864c0a" stroke-width=".04"/>
<polygon points="${L.table.map(v=>v.join(',')).join(' ')}" fill="#e4bcd0" stroke="#8a3e63" stroke-width=".035"/>`);
    for(let j=0;j<14;j++)line([[3.575,-2.42+j*.29769],[6.98,-2.42+j*.29769]],'#849ca7',.022);
    const [x,y]=L.screen,a=L.degrees*deg;
    line([-1,1].map(n=>[x+n*.4455*Math.cos(a),y-n*.4455*Math.sin(a)]),ink,.088);
    const dot=(at,r,color,fill='#fff')=>add(`<circle cx="${at[0]}" cy="${at[1]}" r="${r}" fill="${fill}" stroke="${color}" stroke-width=".052"/>`);
    const rack=L.rack.path.slice(0,(L.rack.path.length+1)/2);
    line(rack.slice(0,9),teal,.072);
    line(rack.slice(8),teal,.072,'.18 .11');
    line(L.walking.path,blue,.068);
    const c=L.seated.candidate;
    line([L.seat,[c.u,c.v]],plum,.064,'.14 .12');
    dot(rack[0],.10,teal);dot(rack.at(-1),.12,teal);
    dot(L.seat,.285,plum,'#f6e2ec');dot(L.seat,.067,plum,plum);dot(L.stand,.115,blue);
    add('</g>');
    mark(-4.89,-4.21,'Bedroom');mark(.02,-4.07,'Wash');mark(2.08,-3.78,'Bath');mark(.16,-2.67,'Galley');
    mark(-2.45,-1.04,'Sofa');mark(1,-.82,'Table');mark(5.26,-5.15,'Stair');mark(5.26,-3.88,'Half landing');
    mark(-.29,3.15,'Balcony');mark(-2.25,2.30,'Bay',15);mark(1.36,1.30,'Entry',15);
    mark(4.50,4.55,'Locker below',17,teal);mark(.11,6.52,'THREAD LANE',17,'#536a73');
    mark(-4.13,7.51,c.metres.toFixed(2)+' m',17,plum);
    mark(-2.54,9.43,'Lit service window',18,plum);
    label(dx-343,1030,'Round trip on foot    '+L.walking.metres.toFixed(2)+' m',19,blue,1);
    label(dx+343,1030,'Prowl to desk approach and back    '+L.returnPath.metres.toFixed(2)+' m',17,teal,0,'end');
    label(dx-343,1064,'Rays reaching the light    '+L.seated.lit+' / '+L.seated.samples+' seated     •     '+L.standing.lit+' / '+L.standing.samples+' standing',18);
  }
  for(const [x,color,name,dash] of [[55,plum,'Seated sightline','8 6'],[395,blue,'Walk to standing spot'],[801,teal,'Prowl route'],[1128,teal,'Street level below','8 6']]){
    line([[x,1131],[x+67,1131]],color,4,dash);label(x+83,1137,name,19,color,1);
  }
  const runs=results.flatMap(L=>L.stress),peak=k=>Math.max(...runs.map(r=>r[k]));
  add('<rect width="1640" height="126" y="1174" fill="#193744"/>');
  label(54,1220,'Locker return   /   '+runs.filter(r=>r.success).length+' of '+runs.length+' stops within 5 cm and 5°',24,'white',1);
  label(1585,1220,'Worst centre error   '+(peak('offset')*100).toFixed(2)+' cm     •     Worst yaw error   '+peak('yawError').toFixed(3)+'°',20,'white',1,'end');
  label(54,1264,'Offline steering, unloaded. Wall corrections occurred on turns. Routes join target points. The light marks a service hatch at a stair landing.',19,'#d6ebe8');
  return svg.join('\n')+'\n</svg>\n';
}
