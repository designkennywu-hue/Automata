// T-053. Two-dimensional area, stairs and moving footprint only.
// Run --survey once against the frozen B18 snapshot, then node ... --verify.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='/tmp/astra-b19/linen',root=fileURLToPath(new URL('../../',import.meta.url)),file=root+'research/linen-plan.';
const verify=process.argv.includes('--verify'),fresh=process.argv.includes('--survey');
const check=()=>{for(const b of [18,19])for(const m of ['ready','reviewing'])assert(!existsSync(root+'../Plan/collab/B'+b+'.'+m),'Review underway');};
const read=p=>JSON.parse(readFileSync(p,'utf8'));
check();mkdirSync(dir,{recursive:true});
if(fresh)await import('./linen-plan-survey.mjs');
const prior=!fresh&&existsSync(file+'json')?read(file+'json'):null;
const survey=prior?.survey??read(dir+'/survey.json');
const mask=prior?.mask??readFileSync(dir+'/mask.txt','utf8');
const {lease,shell,frame,objects,corridor}=survey;
const {sin,cos,min,max,PI,abs,sqrt,ceil,hypot}=Math,R=x=>+x.toFixed(4);
const U=shell.width,E=U-.2;
const core=[[.20,6.84,4.10,14.80],[4.10,9.95,6.65,14.80]];
const area=([a,b,c,d])=>(c-a)*(d-b);
const inside=[.20,.20,E,14.80],gross=area(inside),privateArea=gross-core.reduce((v,p)=>v+area(p),0);
const bay=[7.32,13.075,9.72,14.125],dock=[8.52,13.60];
const gates={ground:[.31,1.72],lobby:[12.76,14.44],home:[12.84,14.36]};
const walls={
 rear:[0,0,U,.20],west:[0,.20,.20,15],east:[E,.20,U,15],
 facade:[1.72,14.80,U,15],jamb:[0,14.8,.31,15],
 turnWall:[.20,6.84,4.10,7.04],spine:[1.89,9.32,2.21,12.44],
 railWest:[.20,9.32,.29,12.44],railEast:[3.81,9.32,3.90,12.44],
 stairSide:[3.90,7.04,4.10,12.76],stairEnd:[3.90,14.44,4.10,14.8],
 liftN:[4.10,9.95,6.65,10.15],liftS:[4.10,12.18,6.65,12.38],
 foyerW:[6.45,9.95,6.65,12.84],foyerS:[6.45,14.36,6.65,14.80],
 bathroom:[4.10,6.84,6.65,9.95],cook:[6.65,9.95,7.28,12.20],
 table:[8.78,10.14,9.84,11.84],bench:[9.88,12.68,E,14.68],
 shoes:[6.65,14.47,7.72,14.80]
};
const obstacles={};
for(const i of [5799,5800,14470,15031,40569,40570,40571,40572])obstacles[i]=objects[i].plan;
const flights=14,rise=1.75,run=3.12,steps=ceil(rise/.166),step=rise/steps;
const grid=[21,48],gap=([x,z],[a,b,c,d])=>hypot(max(a-x,0,x-c),max(b-z,0,z-d));
const blocked=(u,v)=>Object.values(walls).some(w=>gap([u,v],w)<.0001);
let tiles=0,negative=0;
for(let i=0;i<=grid[0];i++)for(let j=0;j<=grid[1];j++){
 const u=bay[0]+.05*j,v=bay[1]+.05*i;
 assert(!blocked(u,v));if(blocked(u+.30,v))negative++;tiles++;
}
// A conservative inner rectangle for the parking pair over ±5° yaw
// and any 50 mm shift of the body origin.
const side=.525-.4-.05-.62*sin(5*PI/180),end=1.2-.4-.05-.62;
assert(side>0&&end>0&&negative>0&&tiles===1078);
const route=[],phases=[];
function point(u,v,heading,h=0){route.push({u,v,heading,h});}
function line(u,v,h){
 const p=route.at(-1),a=Math.atan2(v-p.v,u-p.u),l=hypot(v-p.v,u-p.u),n=ceil(l/.015);
 assert(abs(sin(a-p.heading))<.0001&&cos(a-p.heading)>.99);
 for(let i=1;i<=n;i++)point(p.u+(u-p.u)*i/n,p.v+(v-p.v)*i/n,a,h??p.h);
}
function arc(x,z,r,a,b,h){
 const n=ceil(abs(a-b)*r/.015);
 assert(hypot(x+r*cos(a)-route.at(-1).u,z+r*sin(a)-route.at(-1).v)<1e-5);
 for(let j=1;j<=n;j++){
  const t=a+(b-a)*j/n;
  point(x+r*cos(t),z+r*sin(t),t+Math.sign(b-a)*PI/2,h);
 }
}
function flight(k){
 const z=k%2?9.32:12.44,dir=k%2?1:-1,u=k%2?3.01:1.09;
 phases.push([u,z,k*rise,u,z+dir*run,(k+1)*rise]);
 line(u,z,k*rise);
 for(let i=1;i<=steps;i++)line(u,z+dir*i*run/steps,k*rise+i*step);
}
point(-5.65,17.07,0);
line(.14,17.07);arc(.14,16.12,.95,PI/2,0,0);
line(1.09,15);
for(let k=0;k<14;k+=2){
 flight(k);line(1.09,9.15);arc(2.05,9.15,.96,PI,2*PI,(k+1)*rise);
 flight(k+1);line(3.01,12.64);
 if(k<12)arc(2.05,12.64,.96,0,PI,(k+2)*rise);
}
arc(3.97,12.64,.96,PI,PI/2,24.50);line(...dock);
function sweep(sequence){
 let tight={clear:99},len=0,previous;
 for(const {u,v,h,heading} of sequence){
   if(previous)len+=hypot(u-previous.u,v-previous.v);previous={u,v};
   const all=h===0?{...walls,...obstacles}:walls;
   for(const off of [.62,-.45]){
     const q=[u+off*cos(heading),v+off*sin(heading)];
     for(const [k,o] of Object.entries(all)){
       const clear=gap(q,o)-.40;
       if(clear<tight.clear)tight={clear:R(clear),at:[R(u),R(v),R(h)],name:k};
     }
   }
 }
 return {n:sequence.length,horizontal:R(len),tight};
}
const inbound=sweep(route),outbound=sweep(route.toReversed().map(p=>({...p,heading:p.heading+PI})));
const turnGap=min(...Object.values(walls).map(p=>gap(dock,p)))-1.02;
console.log('plan',privateArea,'journeys',inbound,outbound,'turn',turnGap,'parking',side,end,tiles,negative);
assert(min(inbound.tight.clear,outbound.tight.clear,turnGap)>.05,'review pinch');
assert(privateArea>79.3&&shell.i===14245&&shell.k===540&&lease.id==='bay-2657-69024');
assert(corridor.blocked===0&&steps===11&&abs(shell.H-shell.y-flights*rise)<.001);
assert(survey.survey.every(t=>t.open>t.old&&t.targets['11257']?.open&&t.targets['105134']?.open&&t.targets['105133']?.open));
const origin=([u,v])=>[shell.x+(u-U/2)*shell.axis[0]-(v-7.5)*shell.axis[1],shell.z+(u-U/2)*shell.axis[1]+(v-7.5)*shell.axis[0]].map(R);
const photo=root+'chunk/shots/city/reviewLinen18/ln8Seat-night.jpg';
const data={title:'Linen 8A, City seed 8. Proposal only. Local [u,v] metres from back left of plot 540.',origin:origin([0,0]),east:shell.axis,
 survey,inside,core,privateArea:R(privateArea),gross:R(gross),gates,walls,obstacles,
 stairs:{flights,rise,run,steps,riser:R(step),tread:R(run/steps),phases},
 parking:{bay,dock,world:origin(dock),h:shell.H,side:R(side),end:R(end),tiles,negative,turnGap:R(turnGap)},
 journey:{street:origin([-5.65,17.07]),inbound,outbound},photoHash:createHash('sha256').update(readFileSync(photo)).digest('hex'),mask};
if(verify)assert.deepEqual(JSON.parse(JSON.stringify(data)),read(file+'json'));
else writeFileSync(file+'json',JSON.stringify(data,null,2)+'\n');
check();
const {plate}=await import('./linen-plan-plate.mjs');
const svg=plate(data,photo);
if(verify)assert.equal(svg,readFileSync(file+'svg','utf8'));
else {
 writeFileSync(file+'svg',svg);
 execFileSync('rsvg-convert',['-o',file+'png',file+'svg']);
}
