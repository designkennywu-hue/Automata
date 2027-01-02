// Read only the detached survey. All plot and route vertices in world metres.
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {json} from './campus-join-model.mjs';
const root='/tmp/astra-b16/passages',M=json(root+'/map.json'),s=4.25;
const col={grass:'#cfdfbf',walk:'#f5dfb1',lane:'#a1aaad',waylane:'#848f98',verge:'#b5cdab',land:'#d5cfbd',pad:'#cdc1b4',box:'#d8ccbb',inSeat:'#ac8974',car:'#987d76'};
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1740" height="835" viewBox="0 0 1740 835"><rect width="100%" height="100%" fill="#fcfaf5"/><g font-family="Helvetica,Arial,sans-serif" fill="#172c3b">';
const text=(x,y,t,size=18,attrs='')=>svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+attrs+'>'+t+'</text>';
text(33,44,'City 8  /  60 m around each passage exit',31,'font-weight="bold"');
text(33,75,'Registered footprints + one-metre ground samples   ·   +X right, +Z down   ·   Source before the private cuts',19);
svg+='<path d="M1515 52v12h170V52M1600 55v9" fill="none" stroke="#19303b" stroke-width="3"/>';
text(1515,42,'0');text(1591,42,'20');text(1665,42,'40 m');
M.ends.forEach((e,i)=>{
  const x=290+i*580,z=393,local=([u,v])=>[+(x+(u-e.o[0])*s).toFixed(2),+(z+(v-e.o[1])*s).toFixed(2)];
  const path=(p,color,w=0,stroke='none',attr='')=>svg+='<path d="M'+p.map(local).join('L')+'" fill="'+color+'" stroke-width="'+w+'" stroke="'+stroke+'" '+attr+'/>';
  const dot=(p,r,color,edge='none',w=1.5)=>{const [u,v]=local(p);svg+='<circle cx="'+u+'" cy="'+v+'" r="'+r+'" fill="'+color+'" stroke="'+edge+'" stroke-width="'+w+'"/>'};
  const circle='<circle cx="'+x+'" cy="'+z+'" r="'+s*60+'"/>';
  text(x,118,'0'+(i+1)+'   /   '+e.name+'     ·     '+e.id,23,'text-anchor="middle" font-weight="bold"');
  svg+='<clipPath id="c'+i+'">'+circle+'</clipPath><g clip-path="url(#c'+i+')">';
  for(const [name,list] of Object.entries(M.floors[i].surface)){
    svg+='<path fill="'+(col[name]??'#edede9')+'" d="'+list.map(([u,v])=>'M'+(x+u*s)+' '+(z+v*s)+'h4.45v4.45h-4.45Z').join('')+'"/>';
  }
  for(const p of M.plots.filter(t=>t.distances[i]<=60)){
    path(p.p.concat([p.p[0]]),p.id===e.id?'#ba7d5b':'#e1b697',1.3,'#895f4b');
    if(p.point)dot(p.point,5,'#6d3264','white');
  }
  for(const b of M.before){
    path(b.p,'none',6*s,'#2499ac','stroke-opacity=".32" stroke-linejoin="round"');
    path(b.p,'none',1.7,'#11667b','stroke-dasharray="6 4"');
  }
  for(const t of M.trees)dot([t.x,t.z],Math.max(3,t.source[4]*s*.42),'#476f46','#fdfcef',.5);
  for(const t of M.shifts){
    dot(t.p,6,'#c44027','white');path([t.p,t.to],'none',3,'#cd4327');dot(t.to,6,'#fdf8ec','#cd4327',2.5);
  }
  for(const p of M.plots.filter(t=>t.id>=1673&&t.id<=1677&&t.distances[i]<60)){
    const a=p.p.reduce(([x,y],[u,v])=>[x+u/p.p.length,y+v/p.p.length],[0,0]),[u,v]=local(a);
    text(u+(p.id===e.id?-83:p.id===1673?(i?92:36):0),v+6,p.id,17,'text-anchor="middle" font-weight="bold" stroke="#ffe5ca" stroke-width="3" paint-order="stroke"');
  }
  path([e.o,e.view],'none',6,'white');path([e.o,e.view],'none',3,'#0f2852');
  const [u,v]=local(e.view);svg+='<path transform="translate('+u+' '+v+') rotate('+Math.atan2(v-z,u-x)*180/Math.PI+')" d="M5 0L-12 -8L-12 8Z" fill="#0f2852"/>';
  dot(e.o,7,'#0f2852','white',2);svg+='</g><g stroke="#263641" stroke-width="2" fill="none">'+circle+'</g>';
  text(x,681,['Walk at 5.4 m, traffic at 10 m','Radio block at 35.44 m','Cross path at 40.5–43.3 m'][i],21,'font-weight="bold" text-anchor="middle"');
  text(x,709,['Keep the road clear for its full 27.6 m.','Face the existing wall between reserved cuts.','Leave the bypass open beside the garden.'][i],17,'text-anchor="middle"');
});
svg+='<path d="M30 735H1710" stroke="#ccbda9"/>';
for(const [x,c,t] of [[50,'#ba7d5b','Host'],[165,'#e1b697','Other plot'],[330,'#6d3264','Lease'],[455,'#f5dfb1','Walk'],[572,'#848f98','Road'],[710,'#476f46','Tree'],[820,'#c44027','Tree move to ring'],[1056,'#2499ac','6 m reservation'],[1300,'#0f2852','Exit and outward direction']]){
 svg+='<circle cx="'+x+'" cy="764" r="9" fill="'+c+'"/>';text(x+17,770,t);
}
text(37,813,'Four approach trees move 1.88–2.85 m and one kerb pine moves 6.63 m.   ·   17 contacts fall to zero across 4,305 samples.',19);
writeFileSync(root+'/map.svg',svg+'</g></svg>');
execFileSync('rsvg-convert',['-o',root+'/map.png',root+'/map.svg']);
