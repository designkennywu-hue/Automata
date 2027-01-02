// Ground-floor infills for B12's private court. All box limits in the
// survey's coordinates. Existing slots stay put for cw-kit supports.
import assert from 'node:assert/strict';
const tones={
  brick:[-3,.634,.267,.117],shell:[-3,.747,.653,.486],lintel:[-1,.411,.407,.372],
  jade:[-4,.055,.238,.228],cup:[-4,.68,.75,.602],sea:[-2,.061,.246,.246],
  rail:[-2,.034,.076,.088],ash:[-1,.19,.2,.214],chrome:[-2,.433,.496,.5],
  wine:[-2,.548,.056,.034],mustard:[-2,.795,.382,.071],gold:[-11,.645,.339,.093],
  rice:[-2,.845,.726,.527],black:[-2,.019,.034,.032],board:[-12,.309,.143,.054],
  glass:[-2,.055,.115,.143],glass2:[-2,.105,.202,.217],light:[-7,1,.74,.4],
  floor:[-6,.353,.351,.315],terra:[-3,.467,.148,.062],paper:[-13,.895,.776,.549]
};
export function furnish(q,survey,plan,at,slots){
  const {data,draws,lights,rails}=q,base=draws.length,A=survey.angle;
  const report={base,modified:[],records:[],signs:[],lights:[]};
  function put(mesh,x,y,z,w,h,d,finish,index=draws.length,yaw=A,material=8208,reach){
    const [X,Z]=at(x,z),[seed,...col]=Array.isArray(finish)?finish:tones[finish];
    assert(w>0&&h>0&&d>0&&index<=draws.length,[x,y,z,w,h,d]);
    const record=[X,10+y,Z,yaw,w,h,d,material,...col,seed];
    assert(record.every(Number.isFinite));data.splice(index*12,12,...record);
    draws[index]={mesh,first:index,count:1,x:X,y:10+y+h/2,z:Z,r:reach??Math.hypot(w,h,d)/2+.012};
    if(index<base)report.modified.push(index);
    return index;
  }
  function box(l,r,n,f,b,t,k,i){
    const idx=put('box',(l+r)/2,b,(n+f)/2,r-l,t-b,f-n,k,i);
    report.records.push({idx,l,r,n,f,b,t,k});return idx;
  }
  function panel(shop,i,tint){
    const [x,z,y,face]=shop.signMounts[i],p=shop.signs[i],d=p.d,w=p.w,h=p.h;
    const side=face==='north'?-1:1,west=face==='west';
    const anchor=west?[x-.076-d/2,z]:[x,z+side*(.076+d/2)];
    const I=put('box',anchor[0],y,anchor[1],w,h,d,[p.slot,...tint],undefined,A+(west?Math.PI/2:0),71);
    if(west)box(x-.076,x,z-w/2-.055,z+w/2+.055,y-.055,y+h+.02,'rail');
    else box(x-w/2-.055,x+w/2+.055,Math.min(z,z+side*.076),Math.max(z,z+side*.076),y-.055,y+h+.02,'rail');
    slots.push(p.slot);report.signs.push({id:shop.id,index:I,slot:p.slot,anchor,y,face,d,w,h});
  }
  function lamp(x,y,z,range,power,cool=false){
    const [X,Z]=at(x,z),rgb=cool?[.684,.86,1]:[1,.674,.375];
    const v=[X,10+y,Z,range,...rgb.map(a=>a*power),.56,0,-1,0,-.48];
    lights.push(...v);report.lights.push(v);
  }
  // A continuous 1:12.5 surface, actual geometry used by both engine and renderer.
  function ramp(name,l,r,n,f,east){
    const w=r-l,d=f-n,h=.18,x=(r+l)/2,z=(n+f)/2;
    const point=(u,t,v)=>[(u-.5)*w,t,(v-.5)*d];
    const a=point(0,.0005,0),b=point(0,east?.0005:h,1),c=point(1,h,1),j=point(1,east?h:.0005,0);
    const top=[a,b,c,j],floor=top.map(([u,,v])=>[u,0,v]);
    const quad=(P,normal)=>({P,N:P.map(()=>normal)});
    const norm=east?[-(h-.0005)/w,1,0]:[0,1,-(h-.0005)/d];
    const faces=[quad(top,norm.map(k=>k/Math.hypot(...norm)))];
    const ns=[[-1,0,0],[0,0,1],[1,0,0],[0,0,-1]];
    // The high face bears on the landing. The other faces reach grade.
    for(let i=0;i<4;i++)if(i!==(east?2:1)){
      const k=(i+1)%4;
      faces.push(quad([floor[i],floor[k],top[k],top[i]],ns[i]));
    }
    rails[name]=faces;
    put(name,x,0,z,1,1,1,'floor',undefined,A,8208,Math.hypot(w,d)/2+.58);
  }
  const {diner,repair}=plan;
  const [u,v]=diner.point,[r,t]=repair.point;
  const original=(i,id)=>{
    const b=survey.boxes[i-275];assert.equal(b.id,id);
    const [x,z]=at((b.u0+b.u1)/2,(b.v0+b.v1)/2);
    assert(Math.hypot(data[12*i]-x,data[12*i+2]-z)<1e-5);return b;
  };
  for(const i of [1467,1475,1476,1477,1478,1479,1480,1490,1491,1492,1493,1494,1495])original(i,1710);
  original(275,1812);
  // Keep all six remaining seats. The released stool slots are now the
  // serving corner's landing, edge protection and the kitchen pass.
  box(7.37,7.6,4.4,7.7,0,3.28,'rail',1467);
  box(7.37,7.6,2.6,4.4,2.44,3.28,'sea',1476);
  box(5.634,5.89,2.70,2.762,2.02,2.44,'rail',1475);
  box(4.61,5.74,3.96,4.44,0,.12,'black',1478);
  box(4.565,5.785,3.92,4.49,.12,.888,'wine',1479);
  box(4.54,5.81,3.88,4.53,.888,.96,'board',1480);
  ramp('leaseDinerSlope',diner.pad[0],...diner.ramp.slice(1),false);
  box(...diner.pad,0,.18,'floor',1477);
  box(5.95,5.99,2.2,4.4,.18,.235,'gold',1490);
  box(u+.874,u+.914,2.2,4.4,.18,.235,'gold',1491);
  box(5.99,7.37,4.4,4.53,0,.88,'jade',1492);
  box(5.99,7.37,4.4,4.91,.88,.96,'board',1493);
  box(5.99,6.08,4.53,4.91,0,.88,'board',1494);
  box(7.28,7.37,4.53,4.91,0,.88,'board',1495);
  panel(diner,0,[.604,.094,.044]);panel(diner,1,[.029,.171,.165]);
  // Replace the west edge of the old mass with its real bearing wall.
  // Its slot carries the unchanged street planters and paving joint.
  const south=101.72,L=r-1.08,R=r+1.08;
  box(12.2,12.4,95.8,south,0,3.4,'brick',275);
  box(12.4,18.7,95.8,96,0,3.4,'cup');
  box(18.7,18.9,95.8,south,0,3.4,'shell');
  box(12.4,18.7,96,101.52,0,.18,'floor');
  // Glazed ticket desk behind a separate parts window.
  box(12.4,L,101.52,south,0,1.09,'jade');
  box(12.4,L,101.52,south,2.43,3.40,'jade');
  box(12.4,12.82,101.52,south,1.09,2.43,'jade');
  box(15.68,L,101.52,south,1.09,2.43,'jade');
  box(R,18.7,101.52,south,0,3.4,'jade');
  box(L,R,101.52,south,2.64,3.4,'shell');
  box(L,L+.05,101.52,south,0,2.64,'rail');
  box(R-.05,R,101.52,south,0,2.64,'rail');
  box(L+.05,R-.05,101.52,south,0,.18,'floor');
  box(12.2,18.9,95.8,102.1,3.4,3.68,'lintel');
  box(12.2,18.9,95.8,101.75,3.68,11.7,'shell');
  ramp('leaseRepairSlope',...repair.ramp,true);
  // The apron follows the oblique edge of the four-metre workshop path.
  // Keep the full-width landing under the door, clear of the pedestrian line.
  box(14.49,15.45,south,103.58,0,.18,'floor');
  box(15.45,16.1,south,103.622,0,.18,'floor');
  box(16.1,18.90,south,103.665,0,.18,'floor');
  box(14.49,15.45,103.55,103.58,.18,.207,'gold');
  box(15.45,16.1,103.592,103.622,.18,.207,'gold');
  box(16.1,18.9,103.635,103.665,.18,.207,'gold');
  box(18.86,18.9,south,103.635,.18,.207,'gold');
  panel(repair,0,[.032,.137,.184]);panel(repair,1,[.618,.135,.035]);

  lamp(6.99,2.41,3.6,3.25,4.6);
  lamp(17.15,2.52,102.05,3.7,5.25);lamp(14.89,2.81,97.56,4.65,8.7,true);
  const cylinder=(u,v,y,w,h,k)=>put('cyl',u,y,v,w,h,w,k);
  const hoop=(u,v,y,w,d,k)=>put('ring',u,y,v,w,w,d,k);
  // North hand-off. A recessed backstop collects trays beside the stove.
  box(5.99,7.37,4.79,4.91,.96,1.068,'rail');
  box(5.99,7.37,4.28,4.31,.46,.525,'gold');
  for(const x of [6.153,7.197]){
    box(x-.016,x+.016,4.31,4.40,.3,.678,'gold');
    for(const y of [.333,.62])box(x-.048,x+.048,4.30,4.31,y,y+.02,'rice');
  }
  for(let j=0;j<4;j++)box(6.035,6.416,4.47,4.735,.960+j*.032,.992+j*.032,j%2?'mustard':'wine');
  // Enamel soup pots, steel lids, lidded cups and waiting chopsticks.
  for(const x of [6.628,6.938]){
    cylinder(x,4.63,.96,.228,.155,x>6.9?'sea':'wine');
    cylinder(x,4.63,1.115,.252,.023,'rice');
    cylinder(x,4.63,1.138,.094,.026,'black');
  }
  for(const [x,v] of [[4.767,4.24],[5.231,4.304],[3.805,5.174],[3.65,6.983]]){
    cylinder(x,v,.96,.163,.019,'rice');
    cylinder(x,v,.979,.118,.096,'cup');
    cylinder(x,v,1.075,.092,.009,'terra');
  }
  cylinder(5.61,4.327,.96,.136,.145,'sea');
  for(let i=0;i<6;i++)cylinder(5.58+(i%3)*.029,4.31+Math.floor(i/3)*.026,1.105,.014,.115+(i%3)*.016,'board');
  // Curtains share a narrow brass rail. Edge seams hang clear of the landing.
  box(4.55,5.928,2.645,2.687,2.397,2.44,'gold');
  for(const x of [4.782,5.304,5.738]){
    box(x-.083,x+.083,2.68,2.7,2.102,2.244,'rice');
    box(x-.063,x+.063,2.665,2.68,2.165,2.189,'wine');
  }
  for(const x of [6.26,6.955]){
    cylinder(x,3.6,2.706,.026,.574,'rail');
    cylinder(x,3.6,2.646,.126,.06,'gold');
    cylinder(x,3.6,2.478,.262,.168,'wine');
    cylinder(x,3.6,2.445,.286,.033,'gold');
    cylinder(x,3.6,2.439,.212,.006,'light');
  }
  // White ceramic ledge and two-pack takeaway parcel held in a paper band.
  box(5.116,5.426,4.75,5.11,.96,1.091,'paper');
  box(5.111,5.431,4.745,5.115,1.091,1.121,'wine');
  box(5.235,5.312,4.745,5.115,1.121,1.137,'rice');
  // Counter top is extended toward the kitchen, under the parcel.
  box(4.90,5.61,4.53,5.18,.888,.96,'board');
  for(const x of [4.91,5.5])box(x,x+.064,5.091,5.155,0,.888,'rail');
  // Customer jamb faces and supply entrance reveals. No door leaf in swing.
  box(2.78,2.83,2.63,2.852,0,2.44,'gold');
  box(4.49,4.54,2.63,2.852,0,2.44,'gold');
  for(const z of [15.82,18.70])box(4.79,5.09,z,z+.05,0,2.64,'rail');
  // The west pass has a till, packed orders, stacked steamers and a
  // queue of tear-off tickets beneath the canopy. Keep the centre free.
  for(const [i,z] of [10.21,10.66].entries()){
    box(4.226,4.62,z,z+.36,1,1.206,i?'rice':'paper');
    box(4.217,4.63,z-.01,z+.37,1.206,1.244,'wine');
    box(4.209,4.226,z+.113,z+.245,1,1.206,'mustard');
  }
  for(let i=0;i<4;i++){
    const y=1+i*.105;
    cylinder(4.415,12.91,y,.383,.076,'board');
    cylinder(4.415,12.91,y+.076,.404,.029,'mustard');
  }
  cylinder(4.415,12.91,1.42,.099,.04,'rail');
  box(4.239,4.694,13.226,13.665,1,1.106,'sea');
  box(4.424,4.458,13.339,13.558,1.106,1.241,'rail');
  box(4.39,4.482,13.28,13.621,1.241,1.476,'rail');
  box(4.377,4.39,13.32,13.581,1.277,1.437,'cup');
  box(4.274,4.315,10.13,12.409,2.131,2.19,'rail');
  for(let i=0;i<6;i++){
    const z=10.248+i*.171;
    box(4.284,4.299,z,z+.146,1.91+.036*(i%2),2.131,i===4?'mustard':'paper');
    box(4.277,4.284,z+.03,z+.113,2.043,2.067,'wine');
  }
  // Exhaust, cookware and hanging ladles along the east kitchen line.
  box(6.731,7.42,9.62,13.86,2.168,2.504,'chrome');
  box(6.91,7.42,10.87,12.11,2.504,3.31,'ash');
  for(const z of [10.13,10.99,11.85,12.71,13.57]){
    cylinder(7.075,z,.92,.562,.038,'rail');
    cylinder(7.075,z,.958,.45,.299,z>11?'cup':'wine');
    cylinder(7.075,z,1.257,.481,.03,'chrome');
    cylinder(7.075,z,1.287,.099,.05,'rail');
  }
  box(6.772,6.853,9.77,13.61,2.135,2.168,'rail');
  for(let i=0;i<4;i++){
    const z=9.94+i*.237;
    box(6.786,6.82,z,z+.036,1.758+i*.035,2.135,'chrome');
    cylinder(6.803,z+.018,1.706+i*.035,.143,.052,'chrome');
  }
  lamp(6.309,2.091,11.822,3.24,4.97);
  // Ticket window and service counter occupy a distinct alcove.
  box(12.82,15.68,101.17,101.87,1.09,1.165,'board');
  box(12.82,15.68,101.50,101.8,2.32,2.43,'rail');
  for(const x of [12.82,13.683,15.614])box(x,x+.066,101.55,101.724,1.165,2.32,'gold');
  for(let i=0;i<5;i++)box(12.886,13.683,101.64,101.696,1.166+.23*i,1.325+.23*i,'rail');
  box(13.925,14.256,101.417,101.661,1.165,1.242,'black');
  box(13.961,14.217,101.48,101.564,1.242,1.478,'rail');
  box(13.985,14.193,101.564,101.577,1.331,1.444,'cup');
  for(const u of [14.665,15.13]){
    box(u,u+.315,101.32,101.642,1.165,1.378,u>15?'wine':'mustard');
    box(u+.01,u+.305,101.33,101.63,1.378,1.401,'rail');
    box(u+.057,u+.257,101.642,101.655,1.228,1.318,'paper');
    box(u+.088,u+.227,101.655,101.664,1.269,1.282,'rail');
  }
  // Brass-edged roller, perforated transom, slotted handcase returns.
  box(12.4,L,101.722,101.791,2.56,3.18,'rail');
  for(let i=0;i<17;i++){
    const x=12.443+i*.211;
    box(x,x+.127,101.791,101.845,2.587,3.153,i%4?'sea':'gold');
  }
  for(const x of [12.47,15.85])box(x,x+.113,101.72,101.722,2.56,3.18,'gold');
  box(L,R,101.33,101.52,2.64,2.83,'rail');
  for(let i=0;i<4;i++)box(L+.132,R-.132,101.28,101.33,2.651+i*.041,2.677+i*.041,'chrome');
  for(let i=0;i<5;i++)box(18.368,18.617,101.72,101.76,.35+i*.28,.453+i*.28,'mustard');
  // Two dark soffit plates and their working lamps.
  for(const x of [14.12,17.15]){
    box(x-.661,x+.661,101.823,102.04,3.28,3.4,'rail');
    box(x-.534,x+.534,101.899,101.979,3.258,3.28,'light');
  }
  lamp(14.1,2.234,101.735,2.74,4.2);
  // Deep parts rack, board ends and organised tool bins along the west wall.
  for(const z of [96.12,98.0,99.86])box(12.42,12.98,z,z+.06,.18,2.422,'rail');
  for(const [n,f] of [[96.18,98],[98.06,99.86]])for(let i=0;i<6;i++){
    const h=.338+i*.404;
    box(12.42,12.98,n,f,h,h+.041,'chrome');
    if(i===5)continue;
    for(let j=0;j<4;j++){
      const z=n+.035+.436*j,len=.368;
      const tone=['sea','wine','mustard','rail'][(i*3+j*j)%4];
      box(12.49,12.95,z,z+len,h+.041,h+.286,tone);
      box(12.95,12.972,z+.074,z+.281,h+.151,h+.204,'paper');
    }
  }
  // Open workbench, motor casing and bench vise. Tool rail above it.
  for(const x of [13.09,16.284])for(const z of [96.08,96.68])box(x,x+.076,z,z+.076,.18,1.037,'rail');
  box(13.09,16.36,96.05,96.79,1.037,1.13,'board');
  box(13.18,16.24,96.062,96.675,.41,.479,'rail');
  box(13.271,14.054,96.09,96.609,.479,.902,'wine');
  for(let j=0;j<3;j++)box(13.342,13.979,96.609,96.645,.53+j*.123,.605+j*.123,'chrome');
  cylinder(15.736,96.52,1.13,.428,.072,'rail');
  box(15.56,15.914,96.32,96.701,1.202,1.329,'wine');
  for(const z of [96.32,96.577]){
    box(15.501,15.968,z,z+.114,1.329,1.451,'wine');
    box(15.48,15.989,z,z+.114,1.451,1.482,'chrome');
  }
  box(15.705,15.761,96.701,96.926,1.238,1.281,'chrome');
  box(15.71,15.756,96.926,96.958,1.04,1.482,'rail');
  box(13.522,14.464,96.132,96.736,1.13,1.24,'sea');
  box(13.622,14.364,96.211,96.643,1.24,1.697,'sea');
  hoop(13.997,96.643+.0515*Math.sin(2*Math.PI/5),1.259,.394,.103,'mustard');
  box(13.906,14.089,96.643,96.783,1.391,1.521,'rail');
  box(14.846,16.507,96,96.13,1.644,1.728,'gold');
  for(let i=0;i<6;i++)box(14.89+i*.247,14.958+i*.247,96.04,96.103,1.377+(i%2)*.095,1.644,'chrome');
  // Small returns stand with strapped cases inside the delivery aisle.
  box(15.12,15.82,98.95,100.90,.18,.303,'rail');
  for(let i=0;i<3;i++){
    const z=99.017+.623*i;
    box(15.147,15.777,z,z+.555,.303,.784,'sea');
    box(15.127,15.8,z-.012,z+.567,.784,.846,'gold');
    box(15.777,15.799,z+.09,z+.459,.496,.584,'rice');
  }
  for(const x of [13.74,15.51]){
    box(x-.012,x+.012,97.565,97.598,2.913,3.40,'rail');
    box(x-.5,x+.5,97.51,97.651,2.85,2.913,'rail');
    box(x-.47,x+.47,97.531,97.633,2.839,2.85,'light');
  }
  // Meter, copper feeds and service isolators. Permanently against the
  // rear wall, clear of the loading path and the returning turn.
  box(17.091,18.39,96,96.103,.56,2.223,'rail');
  for(const x of [17.238,17.674,18.105]){
    box(x-.083,x+.083,96.016,96.083,.18,.56,'gold');
    box(x-.128,x+.128,96.103,96.264,.792,1.581,'chrome');
    box(x-.112,x+.112,96.264,96.319,1.212,1.507,'cup');
    box(x-.077,x+.077,96.319,96.36,1.348,1.446,'rail');
    box(x-.052,x+.052,96.264,96.383,.964,1.083,'wine');
    box(x-.067,x+.067,96.013,96.08,2.223,3.4,'gold');
  }
  // Upper repair frontage. The projecting casements step back from the
  // original face. Leave a blank pier between the work lights and vent.
  for(const [i,y] of [4.32,8.13].entries()){
    const h=y+2.37;
    box(12.536,17.561,101.75,102.092,y-.145,y,'cup');
    box(12.536,17.561,101.75,102.092,h,h+.128,'rail');
    for(let j=0;j<5;j++){
      const x=12.636+j*.964;
      box(x,x+.964,101.75,101.841,y,h,(j+i)%3?'glass':'glass2');
      box(x,x+.071,101.841,101.95,y,h,'rail');
      box(x+.071,x+.964,101.841,101.929,y+1.62,y+1.695,'sea');
    }
    box(17.456,17.527,101.75,101.95,y,h,'rail');
    box(17.909,18.633,101.75,101.834,y+.28,y+1.78,'rail');
    for(let j=0;j<9;j++)box(17.937,18.609,101.834,101.971,y+.327+j*.156,y+.388+j*.156,'gold');
  }
  box(12.2,18.9,101.75,102.1,11.32,11.7,'brick');
  report.added=draws.length-base;return report;
}
