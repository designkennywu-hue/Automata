import {fileURLToPath} from 'node:url';
// Exercise the same collision sweep as the playable library, all the way
// through each doorway, across the second room and back to the pavement.
// node chunk/audit/rooms.mjs [city,town,...] [seed]
import { load } from './load.mjs';
import { strict as assert } from 'node:assert';
const all='city,town,suburb,towers,square,oldtown,future,wall,monument,coast,under';
export function verifyRooms(name,scene){
  let upperTours=0, checked=0, routes=0, annexes=0, flights=0, failures=0;
  const {world:w,W,MESH,VERT,INDEX,cameraCollision,ms,walkingPace}=scene;
  assert.ok(w.interiors?.length,name+' has no rooms');
  assert.equal(w.copies*12,w.data.length);
  assert.ok(w.data.every(Number.isFinite),name+' instance data');
  assert.ok(w.lights.every(Number.isFinite),name+' light data');
  for(const [mesh,{first,count}] of Object.entries(MESH)){
    if(!/^(in[A-Z]|leafClose|pineClose|streetBed|bankGrass|carClose|serviceVan|dockPad)/.test(mesh))continue;
    assert(count>0&&count%3===0&&first+count<=INDEX.length,mesh);
    for(let j=first;j<first+count;j++){
      const k=INDEX[j]*6;
      for(let v=k;v<k+6;v++)assert.ok(Number.isFinite(VERT[v]),mesh+' invalid vertex');
    }
  }
  for(const d of w.draws) {
    assert(MESH[d.mesh] && (!d.tenant || MESH[d.mesh].count>0),d.mesh);
    assert(d.first+d.count<=w.copies,d.mesh+' buffer overrun');
  }
  const move=cameraCollision(W), err=[], distance=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]));
  const addresses=new Set();
  for(const f of w.interiors){
    assert(f.property.id&&!addresses.has(f.property.id),'Duplicate address '+f.property.id);
    addresses.add(f.property.id);
    assert(f.property.fixtures.every(m=>m.role&&Number.isFinite(m.x+m.y+m.z)),f.title+' invalid task position');
    const issues=[];
    const eye=([u,v])=>{const [x,z]=f.at(u,v);return [x,f.y+1.65,z]};
    if(f.extra)annexes++;
    // Thread Lane appends the outdoor fixtures to every bank, padding
    // other rooms with dark slots for the workroom and the upstairs desk.
    const dusk=w.threadLane?.street?.dusk;
    if(dusk){
      const shop=f.property.id===w.threadLane.shop;
      assert.equal(f.lights.length,(8+dusk.count)*12,'Thread Lane upload size');
      assert.equal(dusk.count*12,w.threadLane.street.practicals.length);
      for(let j=0;j<8;j++)assert.equal(f.lights[j*12+1]===-900,!shop&&j>=4,'Missing or unmasked local light in '+f.title);
      assert.deepEqual(f.lights.slice(8*12),w.interiors[0].lights.slice(8*12),'Street lamp bank changed between rooms');
    }else assert.equal(f.lights.length,4*12,'Shader expects four local lights');
    const door=w.shotsExtra[f.keys[0]], a=door.yaw*Math.PI/180;
    let pos=[door.x,door.y,door.z];
    for(let j=0;j<51;j++)pos=move(pos,[pos[0]-.102*Math.sin(a),pos[1],pos[2]-.102*Math.cos(a)]);
    const limit=f.entryPlane==null?2.86:Math.min(f.entryPlane-.6,f.route[0][1]-5.17);
    if(f.local(pos[0],pos[2])[1]>limit)issues.push('forward key blocked at entrance');
    for(const route of [f.route,f.alternate].filter(Boolean)){
      routes++;
      const stops=route.map(eye);
      assert(distance(stops[0],[door.x,door.y,door.z])<.001);
      assert(route.at(-1)[1]<-2 && (!f.extra||route.at(-1)[1]<=-3.6-.48*f.extra));
      let p=stops[0],prev=W.floor(p[0],p[2],f.y+.15),step=0;
      for(const direction of ['in','out']){
        let max=0,worst;
        for(let k=1;k<stops.length;k++){
          const start=stops[k-1],end=stops[k],n=Math.ceil(distance(start,end)/.10);
          for(let j=1;j<=n;j++){
            const q=start.map((v,i)=>v+(end[i]-v)*j/n);
            p=move(p,q);
            const deviation=distance(p,q);
            if(deviation>max){max=deviation;worst=f.local(q[0],q[2]);}
            const h=W.floor(q[0],q[2],f.y+.15);
            step=Math.max(step,Math.abs(h-prev));prev=h;
          }
        }
        if(max>.06)issues.push(direction+' blocked by '+max.toFixed(2)+' near '+worst.map(v=>v.toFixed(2)));
        stops.reverse();
      }
      if(!(step<=.31))issues.push('floor change '+step.toFixed(2));
    }
    // Follow the actual floor in both directions, including the start
    // and run-out of every stair. A straight line misses blocked landings.
    for(const {x,y,z,dir,run,rise} of f.flights||[]){
      flights++;
      const n=Math.ceil((run+1.72)/.065);
      let prev=f.y+y,p;
      const step=j=>{
        const [X,Z]=f.at(x,z+dir*((run+1.72)*j/n-.79));
        const h=W.floor(X,Z,prev,.264);
        const q=[X,h+1.65,Z];
        if(Math.abs(h-prev)>.242||distance(move(p||q,q),q)>.053)return false;
        p=q;prev=h;return true;
      };
      let ok=true;
      for(let j=0;j<=n&&ok;j++)ok=step(j);
      ok&&=Math.abs(prev-f.y-y-rise)<.09;
      for(let j=n-1;j>=0&&ok;j--)ok=step(j);
      if(!ok||Math.abs(prev-f.y-y)>.09)issues.push('stair landing '+x.toFixed(2)+' @ '+(prev-f.y).toFixed(2));
    }
    let touring=false;
    w.tourState=active=>touring=active;
    const cam={...door},goal={};
    w.preview(f);
    for(let frame=0;touring&&frame<2400;frame++)w.advanceVisit(cam,goal,1/30,move);
    const last=eye(f.route.at(-1));
    if(touring||distance([cam.x,cam.y,cam.z],last)>.078)issues.push('route preview stopped before destination');
    w.cancelVisit();
    if(f.freightRoute){
      // Start at the selected freight entry like the library UI. A sweep
      // from the public door can strike objects between independent bays.
      const freightCam={...(f.freightEntry?w.shotsExtra[f.freightEntry]:door)},end=eye(f.freightRoute.at(-1));
      assert(distance([freightCam.x,freightCam.y,freightCam.z],eye(f.freightRoute[0]))<.001,
        'Freight departure disagrees with route at '+f.title);
      w.preview(f,'freight');
      for(let k=0;touring&&k<2400;k++)w.advanceVisit(freightCam,goal,1/30,move);
      if(touring||distance([freightCam.x,freightCam.y,freightCam.z],end)>.078)issues.push('freight tour interrupted');
      w.cancelVisit();
    }
    if(f.upperRoute){
      upperTours++;
      const upperCam={...w.shotsExtra[f.looks.find(o=>o.id==='entryhall').key]};
      const stops=f.upperRoute.map(eye).map(([x,y,z],i)=>[x,y+(f.upperRoute[i][2]??f.upperFloor),z]);
      const start=[upperCam.x,upperCam.y,upperCam.z];
      assert(distance(start,stops[0])<.001);
      w.preview(f,true);
      for(let frame=0;touring&&frame<2400;frame++)w.advanceVisit(upperCam,goal,1/30,move);
      if(touring||distance([upperCam.x,upperCam.y,upperCam.z],stops.at(-1))>.078)issues.push('upper tour interrupted');
      w.cancelVisit();
      let p=start,limit=0;
      for(const q of [stops,stops.slice().reverse()]){
        for(let j=1;j<q.length;j++){
          const a=q[j-1],b=q[j],n=Math.ceil(distance(a,b)/.08);
          for(let k=1;k<=n;k++){
            const target=b.map((v,i)=>a[i]+(v-a[i])*k/n);
            p=move(p,target);limit=Math.max(limit,distance(p,target));
          }
        }
      }
      if(limit>.06)issues.push('upper route correction '+limit.toFixed(3));
    }
    for(const key of f.keys.concat(f.looks.map(o=>o.key))){
      const shot=w.shotsExtra[key], at=[shot.x,shot.y,shot.z];
      if(distance(move(at,at),at)>.025)issues.push('camera inside object at '+key);
      assert(walkingPace(w,shot)<3);
      w.lamps(at,(offset,v)=>{assert.ok(v.every(Number.isFinite)); assert(offset+v.byteLength<=w.lights.byteLength);});
    }
    if(issues.length){failures++;err.push(f.title+' @ '+[f.x,f.y,f.z].map(x=>x.toFixed(1)).join(',')+': '+issues.join(', '));}
    checked++;
  }
  console.log(name,w.interiors.length+' interiors',w.draws.filter(d=>d.tenant).reduce((s,d)=>s+d.count,0)+' room instances',ms,err.length?'\n'+err.join('\n'):'OK');
  return {checked,routes,upperTours,annexes,flights,failures};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const values={checked:0,routes:0,upperTours:0,annexes:0,flights:0,failures:0};
  for(const name of (process.argv[2]||all).split(',')){
    const current=verifyRooms(name,await load(name,+process.argv[3]||undefined));
    for(const key in values)values[key]+=current[key];
  }
  const {checked,routes,upperTours,annexes,flights,failures}=values;
  console.log(checked+' sites, '+routes+' routes, '+upperTours+' upper tours, '+annexes+' annexes, '+flights+' flights, '+failures+' failures');
  process.exitCode=failures?1:0;
}
