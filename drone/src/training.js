import * as T from 'three';
import {COURSE,SLOPES,stairs} from './terrain.js';

export const RINGS = [[0,6,-32,0],[22,10,-62,.8],[54,16,-74,1.5],[82,24,-48,2.6],[78,12,-8,3.1],
  [46,7,22,4.1],[6,14,44,4.7],[-34,22,30,5.6],[-46,12,-12,6.2],[-22,7,-40,7]];

export function range(kit) {
  const {block,detail,mesh,boxes,slab}=kit;
  // Original climbing deck, loose props, target lane and flight rings share
  // the central apron. Keep a clear corridor through every pair of rings.
  for(const b of COURSE) {
    boxes.push(b);
    if(!b.tilt) detail((b.x0+b.x1)/2,(b.z0+b.z1)/2,b.x1-b.x0,b.y1-b.y0,b.z1-b.z0,b.y0,1);
  }
  for(const [axis,from,to,a,b,h] of SLOPES){
    const g=new T.ExtrudeGeometry(new T.Shape([[from,0],[to,0],[to,h]].map(p=>new T.Vector2(...p))),
      {depth:b-a,bevelEnabled:false});
    if(axis==='x') g.translate(0,0,a);
    else g.rotateY(-Math.PI/2).translate(b,0,0);
    mesh(g,0);
  }
  for(const e of [-1,1]) {
    block(e*6,-8,3,1.1,.8);
    block(e*9.5,-17,3,1.1,.8);
  }
  block(-10,-24,5,2,4);
  slab(0,-23,19,42,1);
  mesh(new T.RingGeometry(2,2.24,64).rotateX(-Math.PI/2).translate(0,.036,0),2);
  for(const x of [10,22]) block(x,10,3,9,3);
  block(16,10,15,1.6,3,9);
  // Roof-to-roof jumps behind the ring course.
  [14,22,11,19,30,16,12,24,18].forEach((h,i)=>{
    const x=48+i%3*18,z=63+Math.floor(i/3)*18;
    block(x,z,11,h,11,0,1);
    for(let y=3;y<h-.4;y+=3) detail(x,z,11.1,.12,11.1,y,2);
    detail(x,z,11.09,.24,11.09,h-.24,0);
  });
}

export function training(kit) {
  const {block,detail,slab,boxes,mesh}=kit;
  const posts=(x,z,w,h)=>{for(const e of [-1,1]) block(x+e*w/2,z,.22,h,.22,0,1);};
  // Each lane runs north. A shared apron at both ends allows a continuous
  // out-and-back route. Floor stripes and start ticks remain monochrome.
  const lanes=[-12,0,12,24];
  for (const [i,x] of lanes.entries()) {
    slab(x,-171,8,115,1);
    for (const e of [-1,1]) {
      detail(x+e*3.72,-171,.095,.012,114,.023,0);
      for(let j=0;j<11;j++) detail(x+e*3.16,-121-10*j,1,.014,.16,.023,0);
    }
    for(let j=0;j<=i;j++) detail(x+(j-i/2)*.9,-115,.58,.016,2,.023,0);
  }
  // Vault lane. Alternating hurdles lead into a cargo net and a low crawl.
  for(let i=0;i<7;i++){
    const z=-124-i*6,h=[.48,.84,.58,1.12,.74,1.36,1.64][i];
    posts(-12,z,5.8,h);
    block(-12,z,5.8,.24,.34,h-.24);
  }
  posts(-12,-169,6,5.25);
  block(-12,-169,6,.24,.26,5.01);
  // A climbable face with raised woven strands on each side.
  block(-12,-169,5.86,5,.057,0,1);
  for(let i=-8;i<=8;i++) detail(-12+i*.338,-169,.054,5,.112,0,0);
  for(let i=1;i<15;i++) detail(-12,-169,5.9,.062,.132,i*.34,0);
  for(let i=0;i<6;i++) {
    const z=-183-i*2;
    posts(-12,z,5,1.16);
    block(-12,z,5,.14,.27,1.02);
  }
  for(let i=0;i<3;i++) block(-12,-204-7*i,6,1.28+.46*i,.62);

  // Precision lane. Split stepping stones, narrow beams and a stepped tower.
  for(let i=0;i<9;i++) {
    const h=.24+(i%5)*.19;
    block(i%2?1:-1,-123-i*3,2.45,h,2.14);
  }
  for(let i=0;i<3;i++) {
    const x=(i-1)*1.16,z=-157-i*7,h=.32+i*.21;
    block(x,z,.82,.21,7.4,h);
    for(const e of [-1,1]) block(x,z+e*3,.57,h,.57,0,1);
  }
  for(const b of stairs(0,-182,5,24,.2,.47)) block(0,(b.z0+b.z1)/2,5,b.y1,.47);
  block(0,-197.28,6,.48,8,4.32);
  for(const e of [-1,1]){
    for(const z of [-194,-200]) block(e*2.6,z,.44,7,.44);
    block(e*2.6,-197,.16,.16,6,6.78);
  }
  for(let i=0;i<4;i++) block(0,-204-i*5.3,4.8,4-i,3.9);

  // Agility lane. A pair of A-frames with inset treads, then three tunnels.
  for(const center of [-132,-153]) {
    for(const e of [-1,1]){
      const from=center+e*6;
      const tilt=(_x,z)=>3.6*Math.max(0,Math.min(1,(z-from)/(center-from)));
      const g=new T.ExtrudeGeometry(new T.Shape([[from,0],[center,0],[center,3.6]].map(p=>new T.Vector2(...p))),
        {depth:5,bevelEnabled:false});
      mesh(g.rotateY(-Math.PI/2).translate(14.5,0,0),1);
      for(let i=0;i<24;i++) {
        const z=from-e*(i+.5)*.25;
        boxes.push({x0:9.5,x1:14.5,z0:z-.125,z1:z+.125,y0:0,y1:tilt(0,z),tilt,ramp:true});
        if(i%2===1) detail(12,z,4.94,.095,.146,tilt(0,z)-.026,0);
      }
    }
  }
  for(let i=0;i<3;i++){
    const z=-174-i*16;
    for(const e of [-1,1]) block(12+e*2.1,z,.3,2.55,10,0,1);
    block(12,z,4.5,.3,10,2.55);
    for(let j=0;j<=10;j++) detail(12,z-5+j,4.62,.079,.1,2.82,2);
  }
  // Traverse lane. Overhead ladders, low slalom and wall-to-wall jumps.
  for(let i=0;i<3;i++) {
    const z=-128-14*i;
    for(const end of [z-4,z+4]) posts(24,end,5,3.4);
    for(const e of [-1,1]) block(24+e*2.5,z,.22,.22,8,3.18);
    for(let j=0;j<12;j++) block(24,z-3.85+j*.7,5,.105,.125,3.22,1);
  }
  for(let i=0;i<8;i++) block(24+(i%2?1.66:-1.66),-171-i*6,4.2,2.3+i*.55,.5);
  // Side viewing bleachers.
  for(let i=0;i<7;i++) block(36+i*1.22,-164,1.22,.54*(i+1),66,0,i%2);
}
