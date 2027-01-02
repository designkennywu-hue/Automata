import {fileURLToPath} from 'node:url';
// From capital/ run node chunk/audit/approaches.mjs [square city ...].
// Drive the real Prowl body at low gait, without jumping, rescue or resets.
// This checks measured geometry and contact, not the follow camera, operating
// range, limb animation, or the fit of another machine with a different load.
import { load } from './load.mjs';
import { strict as assert } from 'node:assert';

const wanted=process.argv.slice(2);
const names=wanted.length?wanted:'city town suburb towers future square oldtown under wall coast monument'.split(' ');
const empty={interiors:0,freight:0,flights:0,museum:0,failed:0};
const near=.35;
const localString=(f,p)=>f.local(p[0],p[2]).map(v=>v.toFixed(2)).join(', ');

function traverse(scene,f,points,startHeight,expectedRise=0){
  const {W,B,prowl:{createProwl,PROWL,prowl}}=scene;
  const [x,z]=f.at(...points[0]);
  const h=W.floor(x,z,startHeight+.1,.19);
  assert(Math.abs(h-startHeight)<1,'Approach misses start floor');
  const first=f.at(...points[1]);
  const yaw=Math.atan2(x-first[0],z-first[1]);
  const p=createProwl([x,h+PROWL.stand,z],[0,0,0],yaw,true);
  const route=points.slice(1).concat(points.slice(0,-1).reverse());
  let high=h;
  for(const [i,target] of route.entries()){
    const [gx,gz]=f.at(...target);
    const distance=()=>Math.hypot(gx-p.p[0],gz-p.p[2]);
    const limit=Math.ceil((7+distance())*120);
    let reached=false;
    for(let tick=0;tick<limit;tick++){
      B.select(p.p);
      const range=distance();
      const look=Math.atan2(p.p[0]-gx,p.p[2]-gz);
      const forward=range<near?0:Math.min(1,.43+1.28*range);
      prowl(p,{f:forward,r:0,look,low:true,sport:false,jump:false},B,1/120);
      if(p.hit>0||!p.grip||!p.p.every(Number.isFinite))throw Error('Lost support or hit geometry at '+localString(f,p.p));
      high=Math.max(high,p.floor);
      if(range<near&&Math.hypot(p.v[0],p.v[2])<.05){reached=true;break;}
    }
    if(!reached)throw Error('Stopped at '+localString(f,p.p)+' heading for '+target.map(v=>v.toFixed(2)).join(', '));
    if(i===points.length-2&&expectedRise>0)assert(Math.abs(p.floor-startHeight-expectedRise)<.12,'Missed upper landing');
  }
  assert(Math.abs(p.floor-h)<.245,'Missed return floor');
  return high-h;
}

function checkMuseum(scene,totals){
  const {world:w,W,cameraCollision,MESH,VERT,INDEX}=scene;
  const m=w.museum,move=cameraCollision(W);
  const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  assert(m?.count>0&&w.lampZones?.length,'Museum or lighting zones missing');
  const zones=w.lampZones.filter(({x,z})=>Math.hypot(x-m.x,z-m.z)<29);
  assert.equal(zones.length,9,'Expected three rows of museum lights');
  for(const {x,y,z,lights} of zones){
    assert(lights.length===48&&lights.every(Number.isFinite),'Invalid museum lights');
    let active;
    w.lamps([x,y,z],(offset,data)=>{
      if(offset===w.lights.byteLength-lights.byteLength)active=data;
    });
    assert.deepEqual(active,lights,'Local light switch at '+x+', '+z);
  }
  for(const [name,{first,count}] of Object.entries(MESH))if(name.startsWith('mu')){
    assert(count>0&&count%3===0&&first+count<=INDEX.length,name);
    for(let i=first;i<first+count;i++)for(let k=0;k<6;k++)assert(Number.isFinite(VERT[6*INDEX[i]+k]),name);
  }
  for(const key of ['museum','exhibition','orbit','collection','conservation','relay']){
    const {x,y,z}=w.shotsExtra[key],eye=[x,y,z];
    assert(dist(eye,move(eye,eye))<.03,'Obstructed museum camera '+key);
  }
  let samples=0;
  for(const [name,route] of Object.entries(m.routes)){
    const height=m.y+(name==='upper'?m.upper:0);
    const climb=traverse(scene,m,route,height);
    if(name==='orbit')assert(Math.abs(climb-m.upper)<.13,'Missed the museum bridge');
    const [x,z]=m.at(...route[0]);
    let p=[x,W.floor(x,z,height+.07)+1.65,z];
    const points=route.concat(route.slice(0,-1).reverse());
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],steps=Math.ceil(dist(a,b)/.086);
      for(let i=1;i<=steps;i++){
        const [x,z]=m.at(...a.map((u,k)=>u+(b[k]-u)*i/steps));
        const h=W.floor(x,z,p[1]-1.65,.3);
        const q=[x,h+1.65,z];
        assert(Math.abs(q[1]-p[1])<=.245&&!W.solid(x,z,h+.14,h+1.89)&&dist(move(p,q),q)<.045,'Blocked '+name+' at '+localString(m,q));
        p=q;samples++;
      }
    }
    totals.museum++;
  }
  console.log('Museum',samples,'eye and body checks on both levels');
}

export function verifyApproaches(name,scene){
  const totals={...empty},{world:w}=scene;
  let count=0;
  for(const [i,f] of w.interiors.entries()){
    const label=name+' #'+(i+1)+' '+f.title;
    try{
      traverse(scene,f,f.route,f.y);
      totals.interiors++;
      if(f.freightRoute){
        traverse(scene,f,f.freightRoute,f.y);
        totals.freight++;
      }
    }catch(e){console.error(label,e.message);totals.failed++;}
    if(f.flightPath){
      // Test both flights in one continuous ascent and descent, including
      // the crosswise turn. Straight run-outs pass through the back wall.
      count+=f.flights.length;
      try{
        const rise=f.flights.reduce((sum,flight)=>sum+flight.rise,0);
        traverse(scene,f,f.flightPath,f.y,rise);
        totals.flights+=f.flights.length;
      }catch(e){console.error(label,'connected flights',e.message);totals.failed++;}
      continue;
    }
    for(const {x,y,z,dir,run,rise} of f.flights||[]){
      count++;
      try{
        traverse(scene,f,[[x,z-dir*.874],[x,z+dir*(run+1.193)]],f.y+y,rise);
        totals.flights++;
      }catch(e){console.error(label,'flight at',x,y,z,e.message);totals.failed++;}
    }
  }
  if(name==='square')checkMuseum(scene,totals);
  console.log(name,w.interiors.length,'primary routes,',count,'hall flights,',w.copies,'instances,',w.infrastructure?.length||0,'stations');
  return totals;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const totals={...empty};
  for(const name of names){
    const result=verifyApproaches(name,await load(name));
    for(const key in totals)totals[key]+=result[key];
  }
  console.log('Completed',totals);
  process.exitCode=totals.failed?1:0;
}
