// T-036. Plan and sections only. From capital, node chunk/audit/wall-exchange.mjs
// Reads the approved A candidate, never runs the game or changes that file.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {EAST,WEST,AXIS,STATION,CROSS,MASSES} from '../../src/chunk/wall-size.js';
const src='research/wall-layout.json',dest='research/wall-exchange';
const base=JSON.parse(readFileSync(src)),A=base.plans[2];
assert.equal(A.name,'A · Station exchange');
assert.equal(A.roads.length,96);
const {abs,min,max,hypot,sin,cos,PI,ceil}=Math;
const round=(v,d=3)=>Number(v.toFixed(d));
const length=p=>p.slice(1).reduce((s,[x,y,z=0],i)=>s+hypot(x-p[i][0],y-p[i][1],z-(p[i][2]||0)),0);
const pairs=p=>p.slice(1).map((q,i)=>[p[i],q]);
const bounds=p=>[min(...p.map(t=>t[0])),min(...p.map(t=>t[1])),max(...p.map(t=>t[0])),max(...p.map(t=>t[1]))];
const rect=([x,y,w,d])=>[x-w/2,y-d/2,x+w/2,y+d/2];
function offset(x,y,[a,b],[c,d]){
  const dx=c-a,dy=d-b,t=min(1,max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
  return hypot(x-a-t*dx,y-b-t*dy);
}
// Road sweep against a rectangle. Use four slab axes and the segment
// normal. End circles fill the inside joints of a bent road.
function touches([l,t,r,b],[x,y],[X,Y],width){
  const h=width/2-1e-7;
  if(min(x,X)>=r+h||max(x,X)<=l-h||min(y,Y)>=b+h||max(y,Y)<=t-h)return false;
  const a=X-x,c=Y-y;
  if(abs((x-(l+r)/2)*c-(y-(t+b)/2)*a)>(r-l)*abs(c)/2+(b-t)*abs(a)/2+h*hypot(a,c))return false;
  const dist=(x,y)=>hypot(max(l-x,0,x-r),max(t-y,0,y-b));
  if(dist(x,y)<=h||dist(X,Y)<=h)return true;
  return [[l,t],[l,b],[r,b],[r,t]].some(([u,v])=>offset(u,v,[x,y],[X,Y])<=h)||
    (max(x,X)>=l&&min(x,X)<=r&&max(y,Y)>=t&&min(y,Y)<=b&&
      abs((x-(l+r)/2)*c-(y-(t+b)/2)*a)<=(r-l)*abs(c)/2+(b-t)*abs(a)/2);
}
const hit=(b,roads)=>roads.some(r=>pairs(r.p).some(([a,c])=>touches(b,a,c,r.width)));
const overlap=([l,t,r,b],[x,y,X,Y])=>l<X&&x<r&&t<Y&&y<b;
const path=(name,width,p)=>({name,width,p});
const plan={name:'Station exchange · revised A',source:src+' / plans[2]',extent:base.extent,
  units:'m. [u,v,rise] = [world x, world z minus 6360, world y minus 10]',plotFields:base.plotFields,
  frame:{originXYZ:[0,10,6360],yawRad:0,axes:['+X east','+Z toward hangar','+Y up'],routeFields:base.routeFields,
    groundRise:.14,worldXYZ:'[u,10+rise,6360+v]'},
  open:A.open,raised:A.raised};
const roads=A.roads;
// The through road bows toward the eastern viaduct as it releases from
// the canyon bents. Ends are tangent to the original N/S alignment.
const ease=(a,b,u,U)=>Array.from({length:b-a+1},(_,i)=>{
  const t=i/(b-a);return [u+(U-u)*t*t*(3-2*t),a+i];
});
const curve=[...ease(-1000,-930,109,143),...ease(-930,-662,143,59).slice(1)];
const at=v=>curve[v+1000][0];
const east=path('Rail exchange',22,[[109,-1026],...curve,[59,-648]]);
const quay=[
  path('Winch bend',10,[[-26,-1186],[-26,-1174],[-49,-1156],[-72,-1148],[-109,-1148]]),
  path('Cable return',10,[[-109,-1064],[-62,-1064],[-44,-1058],[-26,-1040],[-26,-1026]]),
  path('Low quay',4,[[-26,-1174],[-26,-1040]])
];
const revised=[east,...quay,path('Parcel gate',6,[[26,-962],[at(-962),-962]])];
const replaced=[0,34,89,90,94];
assert.deepEqual(roads[34].p,[[-26,-1186],[-26,-1026]]);
assert.deepEqual(roads[90].p,[[109,-1026],[109,-898]]);
plan.changes={replacedRoadIndices:replaced,originalRoads:replaced.map(i=>roads[i]),
  westThroughRemovedM:134,westBypassWidth:4,eastDeflectionAt930M:34,eastLengthM:round(length(east.p))};
plan.roads=roads.filter((_,i)=>!replaced.includes(i)).concat(revised);
const yards=plan.open.map(t=>bounds(t.p));
assert(!yards.some(q=>hit(q,revised)));
// End both inclines at the kerbs, leaving the full 22 m freight streets
// flat. Reserve short grade transitions at the four deck breaks.
function vertical(d,run,t,grade){
  return grade*(d<t?d*d/(2*t):d<=run-t?d-t/2:run-t-(run-d)**2/(2*t));
}
const bridgeGrade=6.26/(84-6);
const deckY=x=>6.4-vertical(max(0,min(84,abs(x)-14)),84,6,bridgeGrade);
const bridge=plan.bridge={v:-1106,width:10,clear:8,deckDepth:1.0,transition:6,
  deckV:[-1111,-1101],clearV:[-1110,-1102],levelU:[-14,14],inclineAbsU:[14,98],
  flatLandingsU:[[-120,-98],[98,120]],bearingWidth:1.4,
  opening:{centreUV:[0,-1106],betweenBearingCentres:31,clearU:[-14.8,14.8],clearWidth:29.6,
    levelSoffit:5.4,waterRise:.45,overWater:4.95,bankCapRise:4.6,overCap:.8,
    lowLaneWidthWest:4,lowLaneWidthEast:10,axialRailFootingV:[[-1136,-1128],[-1084,-1076]]},
  points:Array.from({length:219},(_,i)=>[i-109,-1106,deckY(i-109)]),gradePct:100*bridgeGrade,
  below:{westPath:[-28,-24],eastStreet:[21,31],westClearM:deckY(28)-1-.14,eastClearM:deckY(31)-1-.14},
  pierLines:[-61,-37,-15.5,15.5,37,61],abutments:[-77,77],
  pierClearM:26-4-5,bankReserve:[-14,-1111,14,-1101]};
const fixed=[[-415,-1295,-255,-1205],[255,-1295,415,-1205],[166.2,-1166,201.8,-1046],
  ...CROSS.piers.flatMap(x=>[-9.4,9.4].map(y=>rect([x,CROSS.v(x)+y,8,6.4]))),
  ...Array.from({length:24},(_,i)=>[-9.4,9.4].map(x=>rect([x,-664-i*52,6.4,8]))).flat()];
assert(!fixed.some(q=>hit(q,revised)));
// Replace only envelopes cut by the realignment, plus the quay warehouse
// group, the shoulder of the rail bend and the station receiving door.
const removed=[],plots=[];
for(const q of A.plots){
  const [x,v]=q,west=x>-100&&x<0&&v>-1186&&v<-1026;
  if(west||hit(rect(q),revised)||(x===80.5&&v===-1055))removed.push(q);else plots.push(q);
}
const added=[
  [-78,-1166,31,18,12,'Winch repair'],[-51,-1128,29,24,9,'Cable stores'],[-82,-1128,24,24,13,'Slings'],
  [-56,-1084,38,23,8,'Return inspection'],[-86,-1084,16,23,12,'Tool room'],
  [-78,-1049,33,14,13,'Crew kitchen'],
  [82,-1057,22,16,11,'Receiving door'],
  [108,-935,21,32,14,'Rail scales'],[113,-912,20,10,9,'Load office'],
  [173,-847,42,72,37,'Parcel servicing'],[136,-762,27,58,26,'Tyre shop'],
  [116,-712,39,30,17,'Tow workshop'],[39,-714,12,53,9,'Crew rooms']
];
for(const q of added){
  const b=rect(q);
  assert(!hit(b,plan.roads)&&!yards.concat(fixed).some(p=>overlap(b,p))&&!plots.some(p=>overlap(b,rect(p))),q[5]);
  plots.push(q);
}
plan.plots=plots;plan.changes.removed=removed;plan.changes.added=added;
const main=q=>abs(q[0])>=24&&q[1]<=-648&&q[5]!=='works';
plan.mainPlots=plots.filter(main).length;
assert(!plots.some(q=>hit(rect(q),revised)));
// A single cross-section through the middle of the platform. The gate
// lifts are 46 metres off the cut so are not drawn on the section.
const v=bridge.v,rim=MASSES.find(b=>b.id==='Ec');
const section=plan.section={v,water:[-7.6,7.6,.45],banks:[[-11.1,-8.1,4.6],[8.1,11.1,4.6]],axis:AXIS.y(v),
  station:{v0:STATION.v0,v1:STATION.v1,u:STATION.u,track:EAST.y,platform:10.5,crown:22.4},
  cuts:plots.filter(([x,z,w,d])=>x>0&&abs(z-v)<d/2),
  rim:[rim.u0,rim.top],square:bounds(plan.open[0].p),pierGrid:[-1132,-1080]};
assert.deepEqual(section.rim,[430,360]);
assert.equal(EAST.u(v),184);
console.log('Plots',A.plots.length,'minus',removed.length,'plus',added.length,plan.mainPlots);

// Smooth the station turn and lay out four level-ended climbs. Rise is
// integrated from a linear grade transition, not divided by total route.
const flat=(p,h=.14)=>p.map(([x,y])=>[x,y,h]);
function arc(x,v,r,a,b,h=.14){
  const n=ceil(abs(a-b)*r*2);
  return Array.from({length:n+1},(_,i)=>{
    const t=a+(b-a)*i/n;return [x+r*cos(t),v+r*sin(t),h];
  });
}
function join(...legs){
  const p=[];
  for(const leg of legs)for(const q of leg)if(!p.length||length([p.at(-1),q])>1e-8)p.push(q);
  return p;
}
const toe=.14,crest=70.12,run=200,transition=16,R=12.5,step=(crest-toe)/4,g=step/(run-transition);
const rise=d=>vertical(d,run,transition,g);
const ramp=plan.ramp={deckWidth:21,kerbs:1.2,clearWidth:18.6,leadWidth:10,laneWidth:7.4,
  radius:R,innerR:R-10.5,outerR:R+10.5,run,transition,step,gradePct:100*g,
  replacedGradePct:[100*35.5/240,100*34/240],tangents:[],turns:[],decks:[]};
const flight=[];
for(let i=0;i<4;i++){
  const y=-625.6+25*i,h=toe+i*step,x=i%2?296:96,d=i%2?-1:1;
  ramp.tangents.push({x0:x,x1:x+d*run,v:y,y0:h,y1:h+step});
  const leg=Array.from({length:run+1},(_,j)=>[x+d*j,y,h+rise(j)]);
  flight.push(leg);
  if(i===3)break;
  const end=x+d*run;
  ramp.turns.push({centre:[end,y+R],radius:R,top:h+step,side:d});
  flight.push(arc(end,y+R,R,-PI/2,-PI/2+d*PI,h+step));
}
const top=flat([[5,-440],[5,-100]],crest);
top[1][2]=70;
const turn=join(...flight);
const approach=join(flat([[174.9,-1060]],10.5),[[168.4,-1060,10.5],[168.4,-1060,toe],[166,-1060,toe],[160,-1060,toe]],
  arc(121.5,-1047.5,R,-PI/2,-PI),flat(east.p));
const climb=join(flat([[59,-648]]),arc(71.5,-638.1,R,PI,PI/2),turn,arc(71.5,-538.1,R,-PI/2,-PI,crest),
  arc(46.5,-518.1,R,0,PI/2,crest),arc(17.5,-493.1,R,-PI/2,-PI,crest),top);
const mirror=p=>p.map(([x,v,h])=>[-x,v,h]);
const crossHead=join(arc(-49.5,-639.1,9.5,PI,PI*1.5),arc(47,-660.6,12,PI/2,0));
const lowBack=mirror(climb).toReversed().slice(0,-1);
const shortApproach=approach.slice(0,-1).toReversed();
const descent=join(lowBack,crossHead,shortApproach);
const suffix=A.transfer.out.slice(A.transfer.out.findIndex(([x,v])=>x===5&&v===-100)+1);
const prefix=A.transfer.back.slice(0,A.transfer.back.findIndex(([x,v])=>x===-5&&v===-100));
const out=join(approach,climb,suffix),back=join(prefix,descent);
plan.transfer={out,back,outM:round(length(out)),backM:round(length(back)),stationToToe:round(length(approach)),
  botSpur:A.transfer.botSpur,botExtraM:A.transfer.botExtraM,verticalM:A.transfer.verticalM};
const noH=p=>p.map(([x,v])=>[x,v]);
const upToDoor=climb.slice(0,-1);
const supply=path('supply',7.4,noH(join(mirror(upToDoor).toReversed().slice(0,-1),crossHead)));
plan.roads.push(supply,path('supply',7.4,noH(upToDoor)));
for(const p of [turn,mirror(turn)])ramp.decks.push(path('switchback',21,noH(p)));
// Test a 2 m radius circle down both station-to-hangar routes. Include the
// 900 mm open buffer between the two at-grade piers and the route edge where
// the old supply road crossed the channel head. Lifts and deck excluded.
const gate=[[-11.2,-656.8,11.2,-653.2],...[-9.4,9.4].map(x=>rect([x,-640,6.4,8]))];
const checks=plan.checks={diameter:4,samples:0,minimumRoadMargin:Infinity,maxGradePct:0,
  armStraightRunM:800,turnsM:3*PI*R,climbM:length(climb.slice(0,-1)),crossHeadGapM:9.2,
  crossHeadMarginM:.9,rampMargins:{stairs:1.45,landing:2.1,toeRoad:3.9},apronTurnR:12.5};
const obstacles=[...plots.map(rect),...fixed,...gate];
const tests=plan.roads.filter(t=>t.name!=='bridge').flatMap(r=>pairs(r.p).map(([p,q])=>[p,q,r.width/2]));
const circ=([x,v],r)=>[x-r,v-r,x+r,v+r];
function verify(points){
  for(const [a,b] of pairs(points)){
    const d=hypot(b[0]-a[0],b[1]-a[1]),n=ceil(d*2);
    if(!n)continue;
    const grade=abs(a[2]-b[2])/d;
    assert(grade<=g+1e-8,'Vertical step '+a);
    checks.maxGradePct=max(checks.maxGradePct,grade*100);
    for(let i=0;i<=n;i++){
      const x=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n;
      let margin=-Infinity;
      for(const [start,end,w] of tests){
        if(w-2<=margin||x<min(start[0],end[0])-w||x>max(start[0],end[0])+w||v<min(start[1],end[1])-w||v>max(start[1],end[1])+w)continue;
        margin=max(margin,w-offset(x,v,start,end)-2);
      }
      assert(margin>0,'Road discontinuity '+[x,v]);
      assert(!obstacles.some(p=>overlap(circ([x,v],2),p)),'Route meets reserved structure '+[x,v]);
      checks.minimumRoadMargin=min(checks.minimumRoadMargin,margin);checks.samples++;
    }
  }
}
verify(join(approach.slice(4),upToDoor));
verify(descent.slice(1,-4));
for(const deck of ramp.decks){
  const b=bounds(deck.p);
  assert(b[1]-10.5>=-640&&b[3]+10.5<=-538&&abs(b[0])>63.05&&abs(b[2])>63.05&&max(abs(b[0]),abs(b[2]))<319.5);
}
assert(!gate.some(p=>hit(p,[supply])));
assert.equal(bridge.v,-1106);
console.log('Changed',removed.map(p=>p.slice(0,2)),'checks',checks,plan.transfer.outM,plan.transfer.backM);

// A channel crossing is a separate reservation. Confirm grade at the two
// kerbs and the two unobstructed low through paths.
assert(max(...pairs(bridge.points).map(([a,b])=>abs(a[2]-b[2])))<=bridgeGrade+1e-9);
assert(abs(deckY(98)-.14)<1e-9&&bridge.below.eastClearM>4&&bridge.below.westClearM>4);
assert(!hit([111,-1066,113,-1062],[east]));
assert(hit([118,-959,148,-954],[east]));
const bands=[0,125,245].map((l,i)=>{
  const hs=plots.filter(p=>main(p)&&abs(p[0])>=l&&abs(p[0])<[125,245,430][i]).map(p=>p[4]).sort((a,b)=>a-b);
  return {count:hs.length,median:(hs[(hs.length-1)>>1]+hs[hs.length>>1])/2};
});
plan.heightBands=bands;
plan.place={receiving:[93,-1060,.14],dispatch:[-109,-1106,.14],queue:[160,-1060,.14],
  newGate:[166.2,-1060,.14],lift:[168.4,-1060,10.5],platform:[174.9,-1060,10.5]};
plan.ramp.halfPath=upToDoor;
plan.ramp.returnFromWest=crossHead;
plan.ramp.topOpening=[53.25,67];
plan.stationFootprint=[166.2,-1166,201.8,-1046];
plan.lowServiceRule='Move all old bank fittings in v -1114 to -1098. Keep two low paths and the opening clear.';
plan.limit='Reservation only. Requires platform and W2 conversions, fittings and traffic relocation, structural checks and a loaded drive.';
console.log('Bridge',bridge.gradePct,bridge.below,'height',bands);

// Measured SVG drafted directly in local coordinates, rasterised without
// importing a scene or reference picture. Two cuts use true 1:1 aspect.
const W=1850,H=1560;
const ink='#142c3c',dim='#475f68',soft='#d4dfdb',bg='#f5f4ed',white='#ffffff',land='#e9ede6',
  old='#9c7387',accent='#b24420',burn='#de6433',sea='#087b79',blue='#26668a',gold='#e3ae5e',dark='#233c51';
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><style>text{font-family:Arial,Helvetica,sans-serif;fill:'+ink+'}.mono{font-family:Menlo,monospace}</style>';
const N=x=>round(x,2);
const box=(x,y,w,h,color,more='')=>svg+='<rect x="'+N(x)+'" y="'+N(y)+'" width="'+N(w)+'" height="'+N(h)+'" fill="'+color+'" '+more+'/>';
const stroke=(p,c,w=1,dash='',extra='')=>svg+='<polyline fill="none" stroke="'+c+'" stroke-width="'+N(w)+'" '+(dash?'stroke-dasharray="'+dash+'" ':'')+extra+' points="'+p.map(([x,y])=>N(x)+','+N(y)).join(' ')+'"/>';
const text=(x,y,msg,size=16,c=ink,weight=400,align='start',extra='')=>svg+='<text x="'+N(x)+'" y="'+N(y)+'" font-size="'+size+'" style="fill:'+c+'" font-weight="'+weight+'" text-anchor="'+align+'" '+extra+'>'+msg+'</text>';
const label=(x,y,msg,c=ink,sz=15,align='start')=>text(x,y,msg,sz,c,700,align,'paint-order="stroke" stroke="'+bg+'" stroke-width="4" stroke-linejoin="round"');
function dot(x,y,r,c){svg+='<circle cx="'+N(x)+'" cy="'+N(y)+'" r="'+r+'" fill="'+c+'"/>'}
function num(x,y,j,c=accent){dot(x,y,14,white);dot(x,y,12,c);text(x,y+5,j,14,white,700,'middle')}
function head(x,y,num,title,subtitle){
  text(x,y,num,18,sea,700);text(x+44,y,title,22,ink,700);text(x,y+25,subtitle,15,dim);
}
box(0,0,W,H,bg);
box(0,0,W,103,ink);
text(40,33,'GARRISON WALL     /     T-036     /     OPTION A REVISED',15,'#9ad1c8',700);
text(38,81,'Station exchange',42,white,700);
text(593,45,'Two new turns in the valley',23,white,700);
text(593,74,'The quay yields to loading. The freight street follows the railway.',17,'#c5d5dc');
text(1410,44,'14.79%  →  9.51%',26,'#ffc18a',700);
text(1410,74,'Maximum switchback grade',17,white);
function areaMap(name,x,y,l,t,r,b,k){
  const m=([u,v])=>[x+(u-l)*k,y+(v-t)*k],sz=[(r-l)*k,(b-t)*k];
  const rect=([u,v,U,V],c,more)=>box(...m([u,v]),(U-u)*k,(V-v)*k,c,more);
  const line=(p,c,w,d='',style='')=>stroke(p.map(m),c,k*w,d,style);
  const note=(u,v,s,col=ink,f=15,align='middle')=>label(...m([u,v]),s,col,f,align);
  const mark=(u,v,n,col)=>num(...m([u,v]),n,col);
  box(x,y,...sz,land);
  svg+='<defs><clipPath id="'+name+'"><rect x="'+x+'" y="'+y+'" width="'+sz[0]+'" height="'+sz[1]+'"/></clipPath></defs><g clip-path="url(#'+name+')">';
  for(let v=-1900;v<-400;v+=100)line([[-450,v],[450,v]],soft,.6);
  for(let u=-400;u<=400;u+=100)line([[u,-1900],[u,-400]],soft,.6);
  for(const p of plan.open)rectBounds(p.p,'#aac8ac');
  function rectBounds(p,col){rect(bounds(p),col)}
  for(const p of plots){
    const [u,v,w,d,h]=p;
    if(u+w/2<l||u-w/2>r||v+d/2<t||v-d/2>b)continue;
    rect([u-w/2+1.7,v-d/2+2,u+w/2+1.7,v+d/2+2],'#a7b7b6');
    rect([u-w/2,v-d/2,u+w/2,v+d/2],h>70?'#627788':h>25?'#819397':'#aebcb7','stroke="'+bg+'" stroke-width=".6"');
    if(added.includes(p))rect([u-w/2,v-d/2,u+w/2,v+d/2],'#dfbd8d','stroke="#8b6032" stroke-width=".8"');
  }
  for(const q of fixed.slice(0,2))rect(q,dark);
  rect([-7.6,-1900,7.6,-656],'#559aac');
  for(const u of [-9.6,9.6])rect([u-1.5,-1900,u+1.5,-656],dim);
  for(const road of plan.roads)if(!['supply','bridge','Low quay'].includes(road.name)){
    line(road.p,revised.includes(road)?'#c5895e':'#c6cfca',road.width+1.2);
    line(road.p,revised.includes(road)?'#f9dfba':white,road.width);
  }
  for(const road of [roads[34],roads[90],roads[94]])line(road.p,old,1.9,'6 5');
  line(quay[2].p,sea,4);
  for(const p of [quay[0].p,quay[1].p])line(p,accent,1.6);
  if(name==='overview'){
    rect([-330,-538,330,-440],'#bcc6c5');
    rect([-52,-638,52,-512],'#a0aeb0');
    rect([-12.5,-640,12.5,-512],'#5690a2');
    for(const e of [-1,1])for(let i=0;i<36;i++)line([[e*14,-635+3.4*i],[e*50,-635+3.4*i]],bg,.65);
    for(const road of ramp.decks)line(road.p,'#7f9396',21,'','stroke-linejoin="round"');
    for(const r of [upToDoor,mirror(upToDoor)])line(r,white,7.4);
    line(crossHead,white,7.4);
  }
  for(const t of plan.raised){
    const c=t.name==='rail'?blue:'#738890';
    line(t.p,c,t.width,'','opacity=".54"');
    line(t.p,c,1.4,'7 4');
  }
  for(const q of fixed.slice(3))rect(q,dim);
  rect(plan.stationFootprint,'#a4bdc7','stroke="'+blue+'" stroke-width="1.2"');
  for(const e of [-1,1])rect([184+e*9.1-3.7,-1166,184+e*9.1+3.7,-1046],'#e3b86d');
  for(const u of [168.4,199.6])for(const v of [-1060,-1152])rect([u-2.2,v-4,u+2.2,v+4],dark);
  for(const u of [181,187])line([[u,-1166],[u,-1046]],blue,1.4);
  line(bridge.points,ink,11.2);line(bridge.points,gold,9.4);
  for(const u of bridge.pierLines)line([[u,-1111],[u,-1101]],'#9c601b',.9);
  line(approach,burn,3.3,'','stroke-linejoin="round"');
  if(name==='overview'){
    line(upToDoor,burn,3.3);line(mirror(upToDoor),sea,3);line(crossHead,sea,3);
  }
  return {m,line,note,rect,mark,done(){svg+='</g>';box(x,y,...sz,'none','stroke="#94a6a2" stroke-width="1"')}};
}
head(40,140,'01','The last 880 metres','u runs east. Increasing v leads to the hangar. The station and both ends of the bridge stay fixed.');
const M=areaMap('overview',40,184,-430,-1320,430,-440,1.09);
for(const u of [-335,335])text(...M.m([u,-1245]),'RING FOOT',16,white,700,'middle');
M.note(-335,-1119,'Ring forum');M.note(310,-1093,'Rim stores');
M.note(-310,-1015,'HIGH ROAD  +52',ink,14);M.note(-296,-932,'Machining',dim);
M.note(-277,-807,'Expressway',ink);M.note(215,-802,'Parcel servicing',ink);
M.note(-244,-687,'Ramp workshops');M.note(203,-664,'Rail approach');
M.note(0,-460,'HANGAR  +70');M.note(-209,-469,'Return',sea);M.note(220,-469,'Outbound',accent);
M.mark(-28,-1141,'1');M.mark(143,-931,'2');M.mark(294,-607,'3');M.mark(0,-648.6,'4',sea);
M.note(140,-1088,'Square',ink,14);M.note(-174,-1090,'Drivers’ court',ink,14);
M.note(-205,-1140,'Slips',dim,14);
M.line([[218,-1106],[430,-1106]],accent,1.4,'5 5');
M.line([[0,-1106],[218,-1106]],accent,1.4,'5 5');
M.note(413,-1113,'A',accent);
M.line([[-400,-1295],[-300,-1295]],ink,3);
M.note(-350,-1299,'100 m',ink,14);M.done();
head(1020,140,'02','The handover','The west platform at +10.5 looks across the 39 × 80 m square. Cut A runs along the bridge.');
const B=areaMap('station',1020,184,-176,-1187,214,-1020,2);
B.note(-80,-1164,'Winch repair',ink,14);
B.note(-139,-1095,'Drivers’',ink,14);B.note(-139,-1086,'court',ink,14);
B.note(-73,-1081,'Inspection',ink,14);
B.note(-12,-1170,'Water',blue,14);
B.note(139.8,-1125,'Station');B.note(139.8,-1115,'square');
B.note(82,-1053,'Intake',ink,13);
B.note(50,-1115,'10 m bridge',ink,14);
B.note(175,-1171,'07  /  rail',blue,14);
B.note(135,-1042,'Freight lift',accent,14);
B.line([[150,-1045],[168.4,-1057]],accent,1);
B.mark(-25,-1140,'1');B.note(-50,-1091,'4 m path',sea,13);
B.line([[0,-1106],[214,-1106]],accent,.8,'6 4');
B.note(5,-1115,'A',accent);B.note(210,-1114,'A',accent);
B.line([[-167,-1176],[-142,-1176]],ink,1.7);B.note(-154,-1167,'25 m',ink,13);
B.done();
head(1020,568,'03','A   /   Channel to east rim','At v −1106 the valley floor is level. Heights in metres above local grade. Equal scales on both axes.');
function cut(x,y,k,r,z){
  const X=u=>x+u*k,Y=h=>y-h*k;
  const line=(pts,c,w,d)=>stroke(pts.map(([u,h])=>[X(u),Y(h)]),c,w,d);
  const tile=(a,b,bot,top,c)=>box(X(a),Y(top),(b-a)*k,(top-bot)*k,c);
  const name=(u,h,s,sz=15,c=ink,where='middle')=>text(X(u),Y(h),s,sz,c,700,where);
  const leader=(p,s,where='start')=>{line(p,dim,1);const [u,h]=p.at(-1);name(u,h+4/k,s,14,ink,where)};
  const bar=(lo,hi,Y,d,col)=>tile(lo,hi,Y-d,Y,col);
  tile(-12,r,-3,0,ink);
  tile(-7.6,7.6,0,.45,blue);tile(8.1,11.1,0,4.6,dim);
  for(const h of z?[10,20,30,40]:[100,200,300,360]){
    line([[-12,h],[r,h]],'#bdccc9',1,'3 4');name(-14,h-4/k,'+'+h,12,dim,'end');
  }
  // Show the bridge deck with real underside. Only the load-bearing
  // central section is separated from ground, then the approach is on fill.
  for(let i=0;i<98;i++){
    const a=deckY(i+.5);
    tile(i,i+1,i<77?a-1:0,a,gold);
  }
  for(const p of [15.5,37,61])tile(p-.7,p+.7,0,deckY(p)-.95,dim);
  tile(-12,0,5.4,6.4,gold);bar(98,120,.14,.14,burn);bar(121,160,.14,.14,sea);
  bar(-5.2,5.2,section.axis,1.45,blue);
  bar(-2.8,2.8,section.axis-1.45,4.6,dim);
  bar(178.8,189.2,9.4,1.45,blue);
  for(const u of [174.9,193.1]){
    tile(u-3.7,u+3.7,8.8,10.5,dim);
    tile(u-1.2,u+1.2,0,8.8,ink);
  }
  const roof=Array.from({length:33},(_,j)=>[184+15*cos(PI*j/32),10.4+12*sin(PI*j/32)]);
  line(roof,blue,max(1,k*.7));
  if(!z){
    for(const [u,v,w,d,h] of section.cuts){
      tile(u-w/2,u+w/2,0,h,h>70?'#728991':'#91a6a7');
      name(u,h+6,'+'+h,14);
    }
    tile(430,r,0,360,dark);
    leader([[430,360],[410,360],[410,354]],'Ec   +360','end');
    name(8,-14,'0',14);name(184,-14,'184',14);name(430,-14,'430 m',14);
    line([[-11,0],[-11,48],[204,48],[204,0]],sea,1.4,'5 3');
    name(95,54,'Enlarged below',14,sea);
    leader([[236,.14],[236,53],[224,65]],'14 m street','end');
  }else{
    leader([[6,6.4],[14,22],[33,22]],'Deck +6.4');
    leader([[26,3.2],[35,14],[45,14]],'Quay +0.14');
    leader([[184,22.4],[180,31],[157,31]],'Vault +22.4','end');
    leader([[174.9,10.5],[162,18],[152,18]],'Platform +10.5','end');
    name(11,36,'Armory railway  +36.36',14,blue,'start');
    name(109,-6,'Freight',13,accent);name(140,-6,'Square',13,sea);name(184,-6,'Rail +9.4',13,blue);
  }
}
cut(1094,1117,1.395,506,false);
const key=(y,n,title,copy)=>{
 num(1044,y-4,n,n==='4'?sea:accent);text(1070,y,title,17,ink,700);text(1070,y+24,copy,15,dim);
};
box(1020,638,602,292,bg);
key(666,'1','West quay   /   the bridge separates two trades','Winches enter from the north. Returns use the south. Bots pass below.');
key(734,'2','Rail bend   /   34 m east of the old line','Room for scales, a load office and a clear turn south of the high road.');
key(802,'3','Four climbs   /   one-way on each bank','Three level turns take the load off the slope before the next climb.');
key(870,'4','Return   /   water gate and rail feet','A 7.4 m lane threads a 9.2 m gap with 0.90 m to spare on each side.');
text(1020,1212,'04',18,sea,700);text(1064,1212,'A   /   Under the bridge',22,ink,700);
text(1020,1238,'Clear height over the 10 m east street is 4.14 m. The west path has 4.38 m.',15,dim);
cut(1104,1439,3.36,207,true);
text(1020,1512,'Plan clearances only. Rehouse old fittings. Test gates, crossing traffic and a load in blocks.',15,dim);
head(40,1192,'05','East switchback   /   mirrored on the return','200 m inclines. Level turns at +17.64, +35.13 and +52.63. The old spine is dashed in plum on the plan.');
for(const [i,T] of ramp.tangents.entries()){
  const y=1250+i*35;
  box(52,y,902,26,'#e5e8df');
  text(65,y+19,'0'+(i+1),15,ink,700);
  const sign=String(i%2?'←':'→');
  text(116,y+18,sign,18,accent,700);
  const end=T.y1;
  text(164,y+19,'+'+T.y0.toFixed(2)+' m',15,ink,700);
  text(935,y+19,'+'+end.toFixed(2)+' m',15,ink,700,'end');
  box(255,y+5,46,16,'#ebb36e');box(301,y+5,481,16,burn);box(782,y+5,46,16,'#ebb36e');
  text(542,y+18,'168 m  ·  9.51%',14,white,700,'middle');
}
text(52,1413,'Each 16 m amber end eases from or to level. The straight portions gain 17.495 m per run.',16,dim);
text(52,1443,'Deck 21 m   /   clear 18.6 m   /   traffic 7.4 m   /   turn radius 12.5 m',17,ink,700);
const legend=[[52,burn,'Out'],[160,sea,'Return'],[299,blue,'Rail'],[413,'#819397','Existing A plot'],[635,'#dfbd8d','New plot'],[790,'#aac8ac','Open']];
for(const [x,c,s] of legend){box(x,1495,27,14,c);text(x+37,1508,s,15,dim,700)}
svg+='</svg>';
execFileSync('rsvg-convert',['-w','2775','-o',dest+'.png'],{input:svg,maxBuffer:10e6});
writeFileSync(dest+'.json',JSON.stringify(plan,(_,v)=>typeof v==='number'?round(v,6):v)+'\n');
