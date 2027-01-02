// From capital/ run node chunk/audit/retail-routes.mjs [city suburb towers] [--verbose]
// Default parcels only. Start each visit on the pavement, approach the tenant
// via the public circulation and return with the same low-gait Prowl. A clear
// arrival does not establish cargo clearance, arm reach or lift operation.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';
import {lettering} from '../../src/chunk/room-signs.js';

const sites={
  city:{seed:8,levels:3,bays:5,plan:'shop',sideTurn:.17,service:'locker'},
  suburb:{seed:7,levels:2,bays:7,plan:'counter',sideTurn:.17,service:'charge'},
  towers:{seed:8,levels:2,bays:3,plan:'counter',sideTurn:1.35,service:'charge'}
};
const roles=['books','coffee','bakery','ceramics','planter','noodle counter'];
const verbose=process.argv.includes('--verbose');
const selected=process.argv.slice(2).filter(name=>name!=='--verbose');
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const fmt=n=>n.toFixed(3),point=p=>p.map(fmt).join(', ');
let failed=0,trips=0,visits=0,deliveries=0;

// Use the live floor, including the approach ramp and every individual tread.
// Bookmarks are checked separately and never supply points for the walks.
function walk(W,move,f,route,base,turn){
  const path=route.map(p=>f.at(...p)),[x,z]=path[0];
  let y=W.floor(x,z,base+.12),eye=[x,y+1.65,z],length=0;
  for(const target of [turn,base]){
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],d=distance(a,b),n=Math.ceil(d/.075);
      length+=d;
      for(let i=1;i<=n;i++){
        const [X,Z]=a.map((v,k)=>v+(b[k]-v)*i/n),h=W.floor(X,Z,y,.265);
        const intended=[X,h+1.65,Z];
        eye=move(eye,intended);
        const step=Math.abs(h-y),correction=distance(eye,intended);
        if(!(step<=.245&&correction<=.06))
          throw Error('Blocked at '+point(f.local(X,Z))+' on +'+fmt(h-f.y)+
            ' m, step '+fmt(step)+' m, eye shift '+fmt(correction)+' m');
        y=h;
      }
    }
    assert(Math.abs(y-target)<.24,'Wrong walking level at '+point(f.local(...path.at(-1))));
    path.reverse();
  }
  return length;
}

async function review(name){
  assert(Object.hasOwn(sites,name),'Unknown retail site '+name);
  const {seed,bays,levels,plan,sideTurn,service}=sites[name];
  const scene=await load(name,seed),{world:w,W}=scene,move=scene.cameraCollision(W);
  const f=w.interiors.find(s=>s.type==='mall');
  assert(f?.tenants?.length===2*levels*bays,'Incomplete tenant list');
  assert.equal(f.flights.length,levels-1,'Missing gallery stairs');
  const [a,b]=f.flights,pitch=a.rise;
  const shops=new Map(f.tenants.map(t=>[t.id,t]));
  assert.equal(shops.size,f.tenants.length,'Duplicate bay');
  const fixtures=f.property.fixtures;
  const stock=new Set(fixtures.filter(m=>m.role.endsWith(' display')));
  assert.equal(stock.size,shops.size,'Missing or duplicated display');
  // Capture the lettering selected for this very world. The laundry and
  // bookshops may both be present, so the unmodified sign list is insufficient.
  const atlas=new Map(),plates=[],D=w.data;
  lettering({save(){},restore(){},fillRect(){},fillText(text,x,y){
    atlas.set(32+4*Math.floor((y-512)/64)+Math.floor(x/256),text);
  }},w);
  for(const draw of w.draws){
    if(!draw.tenant||draw.mesh!=='box')continue;
    for(let i=12*draw.first;i<12*(draw.first+draw.count);i+=12){
      if(D[i+7]!==71||D[i+11]<32||D[i+11]>=64)continue;
      const [u,v]=f.local(D[i],D[i+2]);
      plates.push({u,v,h:D[i+1]-f.y,cell:D[i+11]});
    }
  }
  const before=trips,seen=visits,errors=failed;
  function attempt(label,test){
    try{test();}
    catch(error){failed++;console.error(name,label,error.message);}
  }
  function travel(label,route,level,pad){
    const base=pad?.y??f.y,turn=f.y+level*pitch;
    const length=walk(W,move,f,route,base,turn);
    const robot=roundTrip(scene,f,route,base);
    assert(Math.abs(robot.turnHeight-turn)<.15,'Wrong destination floor '+fmt(robot.turnHeight-f.y));
    if(pad)assert(robot.offset+scene.prowl.PROWL.radius<=pad.radius,'Missed return pad '+pad.id);
    trips++;
    if(verbose)console.log(name,label,'round trip',fmt(length),'m in plan, stop',point(route.at(-1)));
  }

  // The first stair leads to the rear bridge. To reach City level three,
  // cross to the west gallery and turn through its opening to the next flight.
  const lane=t=>t.x-t.side*1.33;
  const street=[[0,7.96],[0,4.22]];
  const paths=[[...street,[0,sideTurn]]];
  const bottom=a.z-a.dir*1.1,top=a.z+a.dir*(a.run+1.15);
  paths.push([...street,[0,bottom],[a.x,bottom],[a.x,top]]);
  if(b){
    const west=lane(shops.get('2W1')),start=b.z-b.dir*.753;
    paths.push([...paths[1],[west,top],[west,start],[b.x,start],[b.x,b.z+b.dir*(b.run+1.136)]]);
  }
  // Cross the shop threshold and continue beyond the till. At a concession,
  // stop in front of the stock, leaving the gated staff passage alone.
  const garden=t=>name==='suburb'&&(t.id==='1E1'||t.id==='1E2');
  const reading=t=>name==='suburb'&&(t.id==='2W1'||t.id==='2W2');
  function arrive(start,t){
    if(reading(t)){
      const points=f.shopWalk[t.id==='2W1'?'books':'pastry'].map(([x,z])=>[x,z]);
      const [u,v]=points.at(-1);
      assert(u<t.x-.7&&v>t.z-t.width/2&&v<t.z+t.width/2);
      return [...start,[points[0][0],start.at(-1)[1]],...points];
    }
    if(garden(t)){
      const path=f.serviceRoutes[t.id==='1E1'?'coffee':'florist'];
      assert(path.at(-1)[0]>t.x+2&&Math.abs(path.at(-1)[1]-t.z)<t.width/2);
      return [...start,...path];
    }
    if(name==='suburb'&&t.side===1&&t.level===0){
      // Pass the projecting garden window on the central aisle before
      // turning down the conventional run of five counters.
      const z=t.z+1.026, aisle=4.813;
      return [...start,[0,-1.092],[aisle,-1.092],[aisle,z],[t.x-1.021,z]];
    }
    const inside=t.plan==='shop',z=t.z+(inside?0:1.026);
    const end=t.x+t.side*(inside?3.64:-1.021);
    const path=[...start,[lane(t),start.at(-1)[1]]];
    if(Math.abs(z-start.at(-1)[1])>.43)path.push([lane(t),z]);
    return [...path,[end,z]];
  }
  for(let level=0;level<levels;level++)for(const side of [-1,1]){
    let edge=3.212; // Inside face of the street window jamb, in the building frame.
    for(let index=0;index<bays;index++){
      const id=(level+1)+(side<0?'W':'E')+(index+1),t=shops.get(id);
      assert(t,'Missing bay '+id);
      attempt(id+' fixture',()=>{
        assert(t.level===level&&t.side===side&&t.index===index&&t.plan===((garden(t)||reading(t))?'shop':plan),'Wrong location or plan');
        assert.equal(t.role,roles[t.design],'Role and stock design disagree');
        assert(t.width>0&&Math.abs(t.z+t.width/2-edge)<.02,'Frontage gap or overlap at '+fmt(edge));
        assert(Math.abs(t.x*side+t.depth-(garden(t)?f.volume.alder.right:reading(t)?-f.volume.alder.upper.left:f.volume.w*.5))<.02,'Lease misses exterior wall');
        // Match by space first, independent of array order, so adjacent stores
        // cannot use each other's work markers even if they sell the same goods.
        const matches=[...stock].filter(m=>{
          const [u,v]=f.local(m.x,m.z);
          return Math.abs(m.y-f.y-level*pitch-1)<.65&&Math.abs(v-t.z)<t.width/2&&
            (u-t.x)*side>0&&(u-t.x)*side<1;
        });
        assert.equal(matches.length,1,'Expected one display at '+point([t.x,t.z]));
        const m=matches[0],y=f.y+level*pitch;
        assert.equal(m.role,t.role+' display','Wrong tenant display');
        assert(W.solid(m.x,m.z,y+.12,y+1.26),'No display support at '+point(f.local(m.x,m.z)));
        stock.delete(m);
      });
      attempt(id+' signage',()=>{
        assert(t.name&&atlas.get(32+t.sign)===t.name,'Directory and atlas disagree for '+t.name);
        const signs=plates.filter(p=>Math.abs(p.v-t.z)<t.width/2&&p.h>level*pitch+1.5&&p.h<level*pitch+3.3);
        const front=signs.filter(p=>Math.abs((p.u-t.x)*side+(garden(t)?.009:reading(t)?.157:.341))<.1);
        assert(front.length===1&&front[0].cell===32+t.sign,'Wrong fascia at '+point([t.x,t.z]));
        if(garden(t)||reading(t)){
          const neighbour=shops.get(t.connectedTo);
          assert(neighbour&&neighbour.connectedTo===id&&neighbour!==t,'Missing shared entrance');
        }else if(plan==='shop'){
          const wall=signs.filter(p=>(p.u-t.x)*side>1&&(p.u-t.x)*side<t.depth);
          assert(wall.length===1&&wall[0].cell===front[0].cell,'Return sign disagrees with fascia');
        }
      });
      edge=t.z-t.width/2;
      attempt(id+' '+t.role,()=>{
        travel(id+' '+t.role,arrive(paths[level],t),level);
        visits++;
      });
    }
  }
  if(stock.size)attempt('unmatched displays',()=>assert.fail(Array.from(stock,m=>point(f.local(m.x,m.z))).join(' / ')));

  if(name==='city')attempt('west gallery',()=>{
    const book=shops.get('1W1'),pots=shops.get('1W2');
    assert(book.connectedTo===pots.id&&pots.connectedTo===book.id&&book.anchor&&
      book.anchor===pots.anchor,'Shared gallery leases disconnected');
    const u=book.x-2.26;
    assert(book.role==='books'&&pots.role==='ceramics','Expected adjacent books and ceramics');
    travel('books to ceramics',[...paths[0],[lane(book),sideTurn],[lane(book),book.z],
      [u,book.z],[u,pots.z],[lane(pots),pots.z]],0);
  });

  // One approach to the receiving trolley, then a continuous trip from the
  // associated street pad via receiving to the last western lease and back.
  const trolley=fixtures.find(m=>m.role==='receiving trolley');
  assert(trolley&&distance(f.local(trolley.x,trolley.z),f.freightRoute.at(-1))<1.1,'Freight route misses trolley');
  attempt('trolley',()=>travel('trolley',f.freightRoute,0));
  attempt('delivery',()=>{
    const pad=w.infrastructure.find(p=>p.role===service&&f.property.services.includes(p.id));
    assert(pad?.machines.includes('prowl')&&w.interiors[pad.site]===f,'No connected Prowl pad');
    const start=f.local(pad.x,pad.z),t=shops.get('1W'+bays);
    const receiving=[start,[0,start[1]],...f.freightRoute.slice(1)];
    travel(pad.id+' via trolley to '+t.id,arrive(receiving,t),0,pad);
    deliveries++;
  });
  const poses=new Set([...f.keys,...f.looks.map(o=>o.key)]);
  for(const key of poses)attempt(key,()=>{
    const {x,y,z}=w.shotsExtra[key],eye=[x,y,z],shift=distance(eye,move(eye,eye));
    assert(shift<=.025,'Eye moved '+fmt(shift)+' m at '+point(f.local(x,z)));
  });
  console.log(name,'seed',seed,visits-seen,'tenant visits,',trips-before,'round trips,',
    poses.size,'camera checks,',failed-errors,'failures');
}
for(const name of selected.length?selected:Object.keys(sites)){
  try{await review(name);}
  catch(error){failed++;console.error(name,error.message);}
}
console.log({trips,visits,deliveries,failed});
process.exitCode=failed?1:0;
