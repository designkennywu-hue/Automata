// node capital/tools/check-seams.mjs [--extended|--mouth|--bridges] — inspect highway joins and optional curved road replays.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(process.env.CAPITAL_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const mod = p => import(pathToFileURL(resolve(ROOT, p)).href);
const [square, walk, reachMod, land, ground, solid, canal, city, rover, dashMod, cave, waysMod, worldMap] = await Promise.all([
  mod('src/square.js'), mod('src/walk.js'), mod('src/reach.js'), mod('src/land.js'),
  mod('src/ground.js'), mod('../drone/src/solid.js'), mod('src/canalcity.js'), mod('src/city.js'),
  mod('../drone/src/rover.js'), mod('../drone/src/dash.js'), mod('src/cave-roads.js'), mod('src/chunk/ways.js'),
  import(pathToFileURL(resolve(ROOT, 'src/world-map.json')).href, { with: { type: 'json' } })
]);

const { buildSquare } = square, { footing } = walk, { reach } = reachMod;
const { height } = land, { grounds } = ground, { under } = solid;
const { planDeep } = canal, { PLAN } = city;
const { createRover, rove, wheels, ROVER } = rover;
const { createDash, dash, rollers, DASH } = dashMod;
const { approach, caveGround, caveMains, crossings, streetLevel } = cave, { ways } = waysMod, WORLD = worldMap.default;
const world = buildSquare();
const DEEP = planDeep(PLAN.canal, PLAN.floor), H = DEEP.H;
const W = reach(world, footing(world), (x, z) => Math.max(height(x, z), world.plan.ground.at(x, z)?.y ?? -320));
const B = grounds(W);
const SEAMS = [
  ['east north', [3721.3, 24, 2867.8], [3721.1, 24, 2887.8]],
  ['east south', [3098.8, 64.5, 5742.9], [3103.9, 63.1, 5723.5]],
  ['west north', [-4431.8, 23.7, 2876.4], [-4427.4, 23.7, 2896.2]],
  ['west south', [-4267.6, 29.9, 5742.7], [-4268.5, 28.5, 5723.4]]
];
const probeFailures = [], driveFailureNotes = [], hypot = Math.hypot;
function seamFor(name, outer, canal) {
  const x = canal[0], z = canal[2];
  const ends = H.lines.filter(l => l.kind === 'way').flatMap(line => [0, line.xz.length - 1].map(i => {
    const p = line.xz[i], d = hypot(p[0] - x, p[1] - z);
    return { line, i, p, d };
  })).sort((a, b) => a.d - b.d);
  const seam = ends[0];
  if (!seam || seam.d > 30) throw Error(`No highway endpoint for ${name} (nearest ${seam?.d})`);
  const delta = [canal[0] - outer[0], canal[2] - outer[2]], span = hypot(...delta) || 1;
  return { name, outer, canal, line: seam.line, tangent: delta.map(v => v / span), span };
}
const seams = SEAMS.map(s => seamFor(...s));

// Nine stations along each fixed original gap, at both ±6 m offsets; test the exact x,z against the 2 m height tolerance.
let probes = 0, roadHits = 0;
for (const s of seams) for (const fraction of [.1, .2, .3, .4, .5, .6, .7, .8, .9]) for (const across of [-6, 6]) {
  const x = s.outer[0] + (s.canal[0] - s.outer[0]) * fraction - s.tangent[1] * across;
  const z = s.outer[2] + (s.canal[2] - s.outer[2]) * fraction + s.tangent[0] * across;
  const y = s.outer[1] + (s.canal[1] - s.outer[1]) * fraction;
  const actual = under(B, x, z, y + 2);
  const hit = Number.isFinite(actual) && Math.abs(actual - y) <= 2;
  probes++;
  if (hit) roadHits++;
  else probeFailures.push(`${s.name} road probe x=${x.toFixed(1)} z=${z.toFixed(1)} y=${y.toFixed(1)}`);
}

function drive(s, vehicle, direction, speed) {
  const { make, step, show, params } = vehicle;
  const T = s.tangent, normal = [-T[1], T[0]], yaw = Math.atan2(-direction * T[0], -direction * T[1]);
  const lane = direction * 7;
  const start = direction > 0
    ? [s.outer[0] - T[0] * 12 + normal[0] * lane, s.outer[2] - T[1] * 12 + normal[1] * lane]
    : [s.canal[0] + T[0] * 12 + normal[0] * lane, s.canal[2] + T[1] * 12 + normal[1] * lane];
  const grade = (s.canal[1] - s.outer[1]) / s.span;
  const hint = direction > 0 ? s.outer[1] : s.canal[1];
  const sampledSpawnDeck = under(B, start[0], start[1], hint + 2);
  if (!Number.isFinite(sampledSpawnDeck)) driveFailureNotes.push(`${s.name} ${vehicle.name} ${direction > 0 ? 'forward' : 'reverse'} no deck under spawn`);
  const spawnDeck = Number.isFinite(sampledSpawnDeck) ? sampledSpawnDeck : hint;
  const velocity = [direction * T[0] * speed, 0, direction * T[1] * speed];
  const c = make([start[0], spawnDeck + params.ride, start[1]], velocity, yaw);
  const throttle = Math.min(1, speed / params.speed);
  const dt = 1 / 120, total = 20;
  let minClearance = Infinity, speedMin = Infinity, speedMax = 0, reached = false, fell = false, frames = 0;
  for (let t = 0; t < total; t += dt) {
    const sticks = { f: throttle, r: 0, sport: vehicle.name === 'Rover' && speed > 5 };
    step(c, sticks, B, [], dt);
    if (frames++ % 2) show(c, B, 1 / 60);
    const dx = c.p[0] - start[0], dz = c.p[2] - start[1];
    const along = dx * T[0] + dz * T[1];
    const roadAt = direction > 0 ? along - 12 : s.span + 12 + along;
    if (roadAt >= 0 && roadAt <= s.span) {
      const expected = s.outer[1] + grade * roadAt;
      const deck = under(B, c.p[0], c.p[2], expected + 2);
      const clearance = c.p[1] - params.ride - deck;
      minClearance = Math.min(minClearance, clearance);
      if (!Number.isFinite(deck) || Math.abs(deck - expected) > 2 || clearance < -2) fell = true;
      const v = hypot(c.v[0], c.v[2]);
      speedMin = Math.min(speedMin, v);
      speedMax = Math.max(speedMax, v);
    }
    if (direction > 0 ? along >= s.span + 24 : along <= -(s.span + 24)) { reached = true; break; }
  }
  return { reached, fell, speedMin, speedMax, minClearance, spawnDeck, frames, lane };
}

const vehicles = [
  { name: 'Rover', make: createRover, step: (c, s, b, p, dt) => rove(c, s, b, p, dt), show: wheels, params: { ...ROVER, speed: ROVER.speed, reverse: ROVER.reverse } },
  { name: 'Dash', make: createDash, step: dash, show: rollers, params: { ...DASH, speed: DASH.speed, reverse: DASH.reverse } }
];
const driveRuns = [];
for (const s of seams) for (const vehicle of vehicles) for (const direction of [1, -1]) for (const speed of [5, 100 / 3.6]) {
  const result = drive(s, vehicle, direction, speed);
  driveRuns.push({ seam: s.name, vehicle: vehicle.name, direction, speed, ...result });
  if (!result.reached || result.fell) driveFailureNotes.push(`${s.name} ${vehicle.name} ${direction > 0 ? 'forward' : 'reverse'} ${speed.toFixed(2)}m/s ${result.reached ? 'fell' : 'did not clear join'} (section speed ${result.speedMin.toFixed(1)}–${result.speedMax.toFixed(1)} m/s, clearance ${result.minClearance.toFixed(2)} m, spawn deck ${result.spawnDeck.toFixed(1)} m)`);
}

// Optional curved crossings follow each built slip and both cave approach directions.
// The polyline is sampled as rendered; vehicles start 12 m before the endpoint and
// are judged by closest route progress, so the tests exercise the real bends.
const extendedRuns = [], extendedFailures = [], mouthRuns = [], mouthFailures = [], bridgeRuns = [], bridgeFailures = [];
const mouthMode=process.argv.includes('--mouth'), bridgeMode=process.argv.includes('--bridges'), curvedMode=mouthMode||bridgeMode;
if (process.argv.includes('--extended')||curvedMode) {
  const {lanePath}=await mod("src/chunk/boundaries.js");
  const HC = ways(approach(WORLD.cave.fly, WORLD.cave.ramp), caveGround);
  let paths = [
    ...H.lines.filter(l => l.merge).map(l => ({ name: `slip ${l.name}`, xz: lanePath(l), y: l.y, half: l.half })),
    ...HC.lines.map(l => ({ name: `cave ${l.name}`, xz: l.xz, y: l.xz.map((_, i) => HC.high(l, l.s[i])), half: l.half }))
  ];
  function pathData(path) {
    const pts = path.xz.map((p, i) => ({ x:p[0], z:p[1], y:path.y[i] }));
    let len = 0; for (let i=1;i<pts.length;i++) { pts[i].s=len+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z); len=pts[i].s; }
    pts[0].s=0; return { pts, len };
  }
  function sample(pd, s, lane=0) {
    const {pts,len}=pd; s=Math.max(0,Math.min(len,s)); let i=1; while(i<pts.length-1 && pts[i].s<s)i++;
    const a=pts[i-1],b=pts[i],d=Math.max(.0001,b.s-a.s),t=(s-a.s)/d,tx=(b.x-a.x)/d,tz=(b.z-a.z)/d;
    return { x:a.x+(b.x-a.x)*t-tz*lane,z:a.z+(b.z-a.z)*t+tx*lane,y:a.y+(b.y-a.y)*t,tx,tz };
  }
  function progress(pd,x,z) {
    let best={d:Infinity,s:0}; const p=pd.pts;
    for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b.x-a.x,dz=b.z-a.z,q=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a.x-q*dx,z-a.z-q*dz);if(d<best.d)best={d,s:a.s+q*(b.s-a.s)};}
    if(best.s===0){const a=p[0],b=p[1],dx=b.x-a.x,dz=b.z-a.z;return ((x-a.x)*dx+(z-a.z)*dz)/(Math.hypot(dx,dz)||1);}
    if(best.s===pd.len){const a=p.at(-2),b=p.at(-1),dx=b.x-a.x,dz=b.z-a.z;return pd.len+((x-b.x)*dx+(z-b.z)*dz)/(Math.hypot(dx,dz)||1);}
    return best.s;
  }
  if(mouthMode){
    paths=[];
    function makePath(name,xz,y,half,meta={}){return{name,xz,y,half,meta};}
    function dataOf(path){return pathData(path);}
    function nearestStation(pd,x,z){let best={d:Infinity,s:0};for(let i=1;i<pd.pts.length;i++){const a=pd.pts[i-1],b=pd.pts[i],dx=b.x-a.x,dz=b.z-a.z,q=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a.x-q*dx,z-a.z-q*dz);if(d<best.d)best={d,s:a.s+q*(b.s-a.s)};}return best;}
    function windowAround(path,center,span){const pd=dataOf(path),lo=Math.max(0,center-span/2),hi=Math.min(pd.len,center+span/2),n=Math.max(1,Math.ceil((hi-lo)/4)),pts=Array.from({length:n+1},(_,i)=>sample(pd,lo+(hi-lo)*i/n));return{...path,xz:pts.map(p=>[p.x,p.z]),y:pts.map(p=>p.y),meta:{...path.meta,window:[+lo.toFixed(1),+hi.toFixed(1)],fullLength:+pd.len.toFixed(1)}};}
    const HC=ways(approach(WORLD.cave.fly,WORLD.cave.ramp),caveGround);
    const grouped=new Map();for(const road of caveMains.filter(r=>r.kind==='drive')){if(!grouped.has(road.name))grouped.set(road.name,[]);grouped.get(road.name).push(road);}
    const joined=[];
    for(const [name,segments] of grouped){let points=segments[0].p.slice(),ids=[segments[0].id];for(const seg of segments.slice(1)){const last=points.at(-1),first=seg.p[0],end=seg.p.at(-1);if(hypot(last[0]-first[0],last[1]-first[1])<2)points.push(...seg.p.slice(1));else if(hypot(last[0]-end[0],last[1]-end[1])<2)points.push(...seg.p.slice(0,-1).reverse());else{points.push(...seg.p); }ids.push(seg.id);}joined.push({name,id:ids.join(','),p:points,half:segments[0].half});}
    for(const ramp of HC.lines.filter(l=>l.name==='Mouth ramp'||l.name==='West Gallery ramp')){
      const end=ramp.xz.at(-1);let nearest=null;
      for(const road of joined){const source=makePath(road.name,road.p,road.p.map(p=>caveGround(...p)+.23),road.half,{roadIds:road.id});const pd=dataOf(source),q=nearestStation(pd,end[0],end[1]);if(!nearest||q.d<nearest.d)nearest={road,source,...q};}
      if(!nearest)continue;
      paths.push(windowAround(nearest.source,nearest.s,50));
      paths.at(-1).name=`${ramp.name} → ${nearest.road.name}`;
      paths.at(-1).meta={...paths.at(-1).meta,landingDistanceM:+nearest.d.toFixed(2),rampEnd:end.map(v=>+v.toFixed(1))};
    }
    const road=DEEP.roads[58],dam=makePath('dam road:58',road.p,road.p.map(()=>DEEP.level+.2),road.half,{roadId:58});
    const dp=dataOf(dam);let crossing=null;
    for(let i=1;i<dp.pts.length;i++){const a=dp.pts[i-1],b=dp.pts[i],fa=a.z-PLAN.canal(a.x),fb=b.z-PLAN.canal(b.x);if(fa===0||fa*fb<=0){const t=Math.abs(fa)/(Math.abs(fa)+Math.abs(fb)||1),s=a.s+t*(b.s-a.s);if(!crossing||Math.abs(fa)<crossing.error)crossing={s,error:Math.abs(fa)};}}
    if(crossing){paths.push(windowAround(dam,crossing.s,240));paths.at(-1).name='dam road:58';paths.at(-1).meta={...paths.at(-1).meta,canalCrossingStationM:+crossing.s.toFixed(1),centerlineOffsetM:0};}
  } else if (bridgeMode) {
    paths=[];
    const makePath=(name,xz,y,half,meta={})=>({name,xz,y,half,meta});
    function nearestStation(pd,x,z){let best={d:Infinity,s:0};for(let i=1;i<pd.pts.length;i++){const a=pd.pts[i-1],b=pd.pts[i],dx=b.x-a.x,dz=b.z-a.z,q=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a.x-q*dx,z-a.z-q*dz);if(d<best.d)best={d,s:a.s+q*(b.s-a.s)};}return best;}
    function joinRoad(name) {
      const segments=caveMains.filter(r=>r.kind==='drive'&&r.name===name);
      if(!segments.length) throw Error(`No cave road named ${name}`);
      let points=segments[0].p.slice();
      for(const seg of segments.slice(1)){const last=points.at(-1),first=seg.p[0],end=seg.p.at(-1);if(hypot(last[0]-first[0],last[1]-first[1])<2)points.push(...seg.p.slice(1));else if(hypot(last[0]-end[0],last[1]-end[1])<2)points.push(...seg.p.slice(0,-1).reverse());else points.push(...seg.p);}
      return {name,p:points,half:segments[0].half};
    }
    for(const crossing of crossings){
      const road=joinRoad(crossing.id.startsWith('cave.basin')?'Basin Street':'Mouth Road');
      const source=makePath(`bridge ${road.name}`,road.p,road.p.map(p=>streetLevel(p[0],p[1])+.23),road.half,{crossingId:crossing.id,spanM:crossing.span,road:road.name});
      const pd=pathData(source),center=nearestStation(pd,crossing.x,crossing.z),extent=crossing.span+185;
      if(center.d>20||center.s-extent<0||center.s+extent>pd.len)throw Error(`Bridge ${crossing.id} road coverage insufficient: offset ${center.d.toFixed(1)} m, station ${center.s.toFixed(1)}/${pd.len.toFixed(1)} m`);
      const n=Math.ceil(extent*2/4),lo=center.s-extent,pts=Array.from({length:n+1},(_,i)=>sample(pd,lo+2*extent*i/n));
      paths.push({...source,xz:pts.map(p=>[p.x,p.z]),y:pts.map(p=>p.y),meta:{...source.meta,window:[+lo.toFixed(1),+(center.s+extent).toFixed(1)],centerOffsetM:+center.d.toFixed(2)}});
    }
  }
  for (const path of paths) {
    let pd=pathData(path);
    // Keep each added run short while retaining its real centerline curvature.
    if (!curvedMode&&pd.len > 50) {
      const lo=(pd.len-50)/2, n=12, crop=Array.from({length:n+1},(_,i)=>sample(pd,lo+50*i/n));
      pd=pathData({xz:crop.map(p=>[p.x,p.z]),y:crop.map(p=>p.y)});
    }
    for (const vehicle of vehicles) for (const direction of [1,-1]) for (const speed of [5,100/3.6]) {
      const lane=path.name.startsWith("slip")?0:direction*3.2;
      const at=sample(pd,direction>0?0:pd.len,lane), tx=at.tx*direction,tz=at.tz*direction;
      const start={x:at.x-tx*12,z:at.z-tz*12,y:at.y}, yaw=Math.atan2(-tx,-tz);
      const deck=under(B,start.x,start.z,start.y+2), spawn=Number.isFinite(deck)?deck:start.y;
      const {make,step,show,params}=vehicle,c=make([start.x,spawn+params.ride,start.z],[tx*speed,0,tz*speed],yaw);
      const dt=1/120;let reached=false,fell=false,frames=0,minSpeed=Infinity,maxSpeed=0;
      const total=curvedMode?Math.min(180,Math.max(24,(pd.len+36)/Math.max(1,speed)*2.5+8)):24;
      let furthest=direction>0?-Infinity:Infinity,minClearance=Infinity,failAt=null;
      for(let t=0;t<total;t+=dt){const u=progress(pd,c.p[0],c.p[2]),ahead=direction*Math.max(7,speed*.65);
        const target=sample(pd,u+ahead,lane), extra=u+ahead-Math.max(0,Math.min(pd.len,u+ahead));
        const heading=Math.atan2(c.p[0]-target.x-target.tx*extra,c.p[2]-target.z-target.tz*extra);
        const r=Math.sin(c.yaw-heading)*1.9;
        const throttle=Math.min(1,speed/params.speed+.15*(speed-Math.hypot(c.v[0],c.v[2])));
        step(c,{f:throttle,r,sport:vehicle.name==='Rover'&&speed>5},B,[],dt);if(frames++%2)show(c,B,1/60);
        const s=progress(pd,c.p[0],c.p[2]);furthest=direction>0?Math.max(furthest,s):Math.min(furthest,s);if(s>=0&&s<=pd.len){const v=Math.hypot(c.v[0],c.v[2]);minSpeed=Math.min(minSpeed,v);maxSpeed=Math.max(maxSpeed,v);const target=sample(pd,s),d=under(B,c.p[0],c.p[2],target.y+2),clearance=c.p[1]-params.ride-d;minClearance=Math.min(minClearance,clearance);if(!Number.isFinite(d)||Math.abs(d-target.y)>2||clearance < -2){fell=true;failAt={s:+s.toFixed(1),x:+c.p[0].toFixed(1),z:+c.p[2].toFixed(1),deckError:Number.isFinite(d)?+Math.abs(d-target.y).toFixed(2):null,clearance:Number.isFinite(clearance)?+clearance.toFixed(2):null};}}
        if(direction>0?progress(pd,c.p[0],c.p[2])>=pd.len+18:progress(pd,c.p[0],c.p[2])<=-18){reached=true;break;}
      }
      const distance=direction>0?furthest+12:pd.len+12-furthest,required=pd.len+30;
      const result={path:path.name,vehicle:vehicle.name,direction,speed,reached,fell,cause: fell ? 'lost deck/contact' : reached ? null : 'did not clear path',pathM:+pd.len.toFixed(1),distanceM:+distance.toFixed(1),requiredM:+required.toFixed(1),lastProgressM:+progress(pd,c.p[0],c.p[2]).toFixed(1),lastPosition:c.p.map(v=>+v.toFixed(1)),minClearanceM:Number.isFinite(minClearance)?+minClearance.toFixed(2):null,sectionSpeedMin:Number.isFinite(minSpeed)?+minSpeed.toFixed(1):null,sectionSpeedMax:+maxSpeed.toFixed(1),failureAt:failAt,meta:path.meta};
      if(bridgeMode){bridgeRuns.push(result);if(!reached||fell)bridgeFailures.push(result);}else if(mouthMode){mouthRuns.push(result);if(!reached||fell)mouthFailures.push(result);}else{extendedRuns.push(result);if(!reached||fell)extendedFailures.push(result);}
    }
  }
}

const sectionSpeeds = driveRuns.filter(r => Number.isFinite(r.speedMin));
console.log(JSON.stringify({ root: ROOT, seams: seams.length, probes, roadHits, probeMisses: probes - roadHits,
  drives: driveRuns.length, drivePasses: driveRuns.filter(r => r.reached && !r.fell).length,
  driveFailures: driveRuns.filter(r => !r.reached || r.fell).length,
  actualSectionSpeedMin: sectionSpeeds.length ? Math.min(...sectionSpeeds.map(r => r.speedMin)) : null,
  actualSectionSpeedMax: sectionSpeeds.length ? Math.max(...sectionSpeeds.map(r => r.speedMax)) : null,
  extended: process.argv.includes('--extended') ? { paths: new Set(extendedRuns.map(r=>r.path)).size, drives: extendedRuns.length, passes: extendedRuns.filter(r=>r.reached&&!r.fell).length, failures: extendedFailures.slice(0,20) } : undefined,
  mouth: mouthMode ? { paths: [...new Set(mouthRuns.map(r=>r.path))], drives:mouthRuns.length,passes:mouthRuns.filter(r=>r.reached&&!r.fell).length,failures:mouthFailures } : undefined,
  bridges: bridgeMode ? { paths:[...new Set(bridgeRuns.map(r=>r.path))],drives:bridgeRuns.length,passes:bridgeRuns.filter(r=>r.reached&&!r.fell).length,failures:bridgeFailures } : undefined,
  firstFailures: [...probeFailures.slice(0, 10), ...driveFailureNotes.slice(0, 10)] }));
if (probeFailures.length || driveFailureNotes.length || extendedFailures.length || mouthFailures.length || bridgeFailures.length) process.exitCode = 1;
