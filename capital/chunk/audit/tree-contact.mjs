import assert from 'node:assert/strict';
import { cardboard } from '../../src/cardboard.js';

function fixture(hz, size=7, mesh='leaf', kind='crawl') {
  const data=new Float32Array([0,0,0,0,size,size,size,15,1,1,1,0]);
  const events=[], rows=[], logs=[];
  let drops=0;
  const sim=cardboard({move:(_,r)=>rows.push(r)}, {raw:{drop:()=>drops++}},
    {data,draws:[{first:0,count:1,mesh}]});
  const frame=(x,y=.8,z=0)=>events.push(...sim.step(1/hz,[x,y,z],kind,{land:()=>0,addLog:b=>logs.push(b)}).map(e=>e.k));
  return {logs,frame,events,rows,sim,get drops(){return drops}};
}
for(const hz of [30,60,120]){
  const walk=(f,y,z)=>{for(let i=0;i<=hz;i++) f.frame(-5+10*i/hz,y,z)};
  const under=fixture(hz); walk(under,.6,1.5);
  assert.deepEqual(under.events,[]);
  const leaves=fixture(hz); walk(leaves,4.3,1.6);
  assert.deepEqual(leaves.events,['rustle']);
  const trunk=fixture(hz);
  for(let i=0;i<=hz;i++) trunk.frame(-5+4.4*i/hz);
  for(let i=0;i<3*hz;i++) trunk.frame(-.65+.04*Math.sin(i));
  assert.deepEqual(trunk.events,['knock']);
  assert.ok(trunk.rows.some(r=>r[7]&4194304 && ((r[3]>>10)&127)>64));
  trunk.frame(-1.4); trunk.frame(-.62);
  assert.deepEqual(trunk.events,['knock','knock']);
  for(let i=0;i<10*hz;i++){trunk.frame(-.62);leaves.frame(5,4.3,1.6)}
  assert.equal(trunk.sim.count+leaves.sim.count,0);
  const small=fixture(hz,3,'pine','car');
  for(let i=0;i<4*hz;i++) small.frame(Math.min(-1,-5+i*25/hz),1.2);
  assert.deepEqual(small.events.filter(k=>k!=='rustle'),['snap','landTree']);
  assert.equal(small.drops,1);
  assert.equal(small.logs.length,4);
  for(const b of small.logs) assert.ok(b.cx>0 && b.tilt(b.cx,b.cz)>b.y0);
  const jump=fixture(hz); jump.frame(-100);jump.frame(-.5);jump.frame(-.5);
  assert.deepEqual(jump.events,[]);
  console.log('pass',hz,'Hz');
}

// Warm a cell before landing, then check both flight and ground queries.
import {reach} from '../../src/reach.js';
import {grounds} from '../../src/ground.js';
const w=reach({plan:{},copies:0,data:[],draws:[]},null,()=>0);
const B=grounds(w,[10000,0,7000],true);
assert.equal(B.list(10000,7000).length,0);
B.addLog({cx:10000,cz:7000,x0:9999,x1:10001,z0:6999,z1:7001,y0:1,y1:2,hw:1,hd:1,c:1,s:0,tilt:()=>2});
assert.equal(B.list(10000,7000).length,1);
assert.ok(w.solid(10000,7000,1.1,1.9));
