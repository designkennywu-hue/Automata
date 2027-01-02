// Exposed frames and cycle priority adapted from the Magok approach
// https://www.yna.co.kr/view/AKR20201022179600004
// Materials and crosswalk language https://mediahub.seoul.go.kr/archives/2014026
import {lay,MESH} from '../meshes.js';
import {bar,letters} from './channel-letters.js';
import {quad,box,tube} from './under-base.js';
import {wood,metal,steel,stone,ink,brass,bronze} from './room-kit.js';
const oil=[.016,.067,.079],warm=[.982,.688,.416],cream=[.849,.824,.714],amber=[.982,.558,.101],
  oak=[.374,.172,.055],dark=[.073,.102,.116],pale=[.528,.521,.463],cedar=[.215,.117,.048];
function build(){
  if(MESH.inWalkRoof)return;
  for(const id of ['FERRY','CITY','NARU','RAMP'])letters(id);
  const roof=[],fin=[],brace=[],lines=[],light=[],drain=[],arrow=[],tactile=[],battens=[];
  // A line of separate bowed portals frames the opening. No pillars
  // across the gaps where the hire and parcel queues meet the walkway.
  const path=(s,j,v)=>[s*(2.622+.791*Math.cos(j*Math.PI/18)),2.817+.791*Math.sin(j*Math.PI/18),v];
  const rib=(v,s,F,r)=>{
    const arc=Array.from({length:10},(_,i)=>path(s,i,v));
    tube(F,[...arc,[0,3.608,v]],r,8);
  };
  for(const s of [-1,1]){
    for(let j=0;j<11;j++){
      const v=-10.49+j*2.085;
      rib(v,s,roof,.083);
      if(j===0||j===10){
        box(brace,3.313*s-.155,.038,v-.166,3.313*s+.155,.393,v+.166);
        box(roof,3.39*s-.087,.353,v-.11,3.39*s+.087,2.861,v+.11);
        rib(v+.069,s,light,.026);
      }
      if(j%2===1)box(brace,s*2.965-.041,3.576,v-.069,s*2.965+.041,5.716,v+.069);
    }
    for(let j=0;j<16;j++){
      const x=s*(.125+j*.157);
      box(fin,x-.048,3.658,-10.592,x+.048,3.799,10.511);
      if(j===5||j===14)box(light,x-.022,3.612,-10.516,x+.022,3.654,10.453);
    }
    for(let j=0;j<6;j++){
      const [x,y]=path(s,j*1.51,0);
      box(battens,x-.038,y+.073,-10.483,x+.038,y+.133,10.404);
    }
    for(let j=0;j<21;j++){
      const z=-11.47+j*1.167;
      for(let i=0;i<9;i++){
        const x=s*2.897,d=z+.112*i;
        box(drain,x-.079,.047,d,x+.079,.05,d+.047);
      }
    }
    for(let j=0;j<12;j++){
      const z=-49.552+2.196*j;
      box(lines,s*3.006-.024,.046,z,s*3.006+.024,.049,z+2.128);
    }
    // transverse joints break at the tactile strips.
    for(let j=0;j<18;j++){
      const z=-49.623+1.481*j;
      box(drain,s<0?-2.969:.999,.0455,z,s<0?-.999:2.969,.047,z+.012);
    }
  }
  for(const [a,b] of [[-50.53,-22.51],[-17.332,11.01]]){
    for(let j=0;j<4;j++){
      const x=.664+j*.069;
      for(let v=a;v<b-.474;v+=.492)
        box(tactile,x,.046,v,x+.031,.052,v+.447);
    }
  }
  bar(arrow,-.419,0,.419,0,.086,0,.019);
  for(const s of [-1,1])bar(arrow,-.402,0,-.101,s*.281,.076,.018,.039);
  for(const [id,F] of Object.entries({Roof:roof,Fin:fin,Ceiling:battens,Brace:brace,Line:lines,
    Lamp:light,Drain:drain,Arrow:arrow,Trace:tactile}))lay('inWalk'+id,F);
}
export function wayfinding(K){
  build();
  const {emit,b,cyl,lit}=K;
  for(const [n,c,m,d] of [['Roof',oil,metal,361],['Brace',steel,metal,272],['Fin',oak,wood,163],
    ['Ceiling',cedar,wood,166],['Line',pale,stone,116],['Lamp',warm,7,180],['Drain',dark,metal,75],
    ['Trace',bronze,brass,91]])
    emit('inWalk'+n,0,0,0,1,1,1,c,m,0,n==='Lamp'?1.821:.156,d);
  // Overhead ID is readable from both approaches and stays well over
  // head height. The columns at the two service aisles share its finish.
  for(const s of [-1,1]){
    const v=s>0?10.578:-10.704;
    b(0,2.786,v,4.968,.713,.179,oil,metal);
    // Both fascias are seen twice, once on entering and once on leaving.
    // The direction of travel determines the destination, not the beam.
    for(const face of [-1,1]){
      const label=face>0?(s>0?'NARU':'FERRY'):'CITY';
      emit('vale'+label,0,2.946,v+face*.103,label==='FERRY'?2.032:1.721,.372,.026,cream,metal,face>0?0:Math.PI,.452,165);
      for(const side of [-1,1]){
        b(side*1.681,2.956,v+face*.102,.552,.033,.025,amber,metal);
        b(side*1.678,3.112,v+face*.102,.334,.029,.025,cream,metal);
      }
    }
    lit(0,2.756,v,4.642,.033,.095,warm,1.348);
    for(const side of [-1,1])b(side*2.263,3.491,v,.039,.256,.046,steel,metal);
  }
  // The old bank promenade curves to the west. Seat the direction board
  // beyond the turning area so a passing machine keeps a full clear lane.
  function board(x,z,y,text,angle,w){
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const a of [-1,1]){
      cyl(x+c*a*(w*.5-.211),y,z-s*a*(w*.5-.211),.081,2.616,steel);
      cyl(x+c*a*(w*.5-.211),y,z-s*a*(w*.5-.211),.143,.179,oil);
    }
    b(x,y+1.629,z,w,.838,.156,oil,metal,angle);
    b(x,y+2.46,z,w+.075,.069,.275,slate,metal,angle);
    emit('vale'+text,x+.428*c+.09*s,y+1.886,z-.428*s+.09*c,w-1.49,.362,.035,cream,metal,angle,.335,151);
    emit('inWalkArrow',x-.5*(w-1.138)*c+.096*s,y+2.057,z+.5*(w-1.138)*s+.096*c,.826,.816,.681,amber,metal,angle,.538,127);
  }
  board(-3.853,-51.684,.017,'FERRY',.232,3.496);
  board(-7.488,39.682,6.537,'RAMP',0,2.904);
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=s*3.112,v=-27.5-j*9.445;
    cyl(x,.045,v,.094,3.219,oil);
    b(x,3.23,v,.464,.074,.433,steel,metal);
    lit(x,3.155,v,.388,.069,.328,warm,1.76);
  }
}
const slate=[.087,.145,.159];
