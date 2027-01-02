import {approaches} from './lock-water.js';
// Gate 07, at the head of the canal. The market and lock towers are fixed
// features of the terrain. Shop plots on the route beyond it vary by seed.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {kit} from './room-kit.js';
import {keeperShell} from './lock-shell.js';
import {interiors} from './lock-fittings.js';
import {pilotConsole} from './lock-console.js';
import {keeperRest} from './lock-rest.js';

const office={
  lockdoor:[-4.132,-6.848,1.65,180,1,78,'Watch entrance'],
  lockroom:[-4.091,-1.012,1.65,150,8,86,'The watch floor'],
  lockwindow:[-3.192,2.566,1.65,117,12,89,'Beside the console'],
  lockchair:[-5.18,-1.02,1.47,158,15,86,'Watch chair'],
  lockpilot:[-6.35,1.381,1.354,180,13,79,'On watch'],
  lockchart:[-5.15,1.57,1.25,181,18,69,'Channel chart'],
  locklog:[-7.33,1.308,1.39,178,20,64,'Handover book'],
  lockgear:[-4.031,-.653,1.46,-44,13,72,'Switchgear'],
  locktools:[-9.302,-.702,1.48,116,12,76,'Parts bench'],
  lockpress:[-10.064,1.406,1.21,71,6,66,'Tool rail'],
  lockhooks:[-8.213,-.458,1.452,12,3,83,'Crew lockers'],
  lockshift:[-9.636,2.649,1.455,-63,12,83,'Watch change'],
  lockbay:[-10.016,-5.927,1.65,180,1,82,'Office frontage'],
  lockquay:[0,45.39,-10.09,0,0,84,'Canal approach'],
  lockbridge:[0,42.4,28.91,0,32,77,'Gate and market'],
  lockfront:[-16.116,24.741,3.61,-29,5,77,'From the west bank'],
  lockabove:[0,3.7,34.287,0,81,90,'Market alignment'],
  lockmarket:[4.142,-13.4,3.91,168,7,94,'Two front doors'],
  lockstreet:[29,-10.595,2.029,103,0,67,'Fuxing approach'],
  lockprom:[-1.991,-9.46,1.65,178,-1,74,'Market walk'],
  lockgate:[-7.21,-7.295,1.632,176,-1,61,'Water gate'],
  locktake:[0,-5.572,1.65,180,5,91,'The public walk'],
  lockview:[0,2.97,1.65,180,11,81,'Public lookout'],
  lockgauge:[14.9,8.6,-17.851,0,2,61,'Water level'],
  lockplate:[-6.317,6.671,-15.781,2,3,68,'Steel connections'],
  locklatch:[.042,5.981,-19.329,0,2,67,'Centre joint'],
  locksignal:[1.651,12.723,-4.546,7,0,67,'Lock number'],
  lockruns:[12.138,22.772,-4.54,-19,4,70,'Spillway'],
  lockwide:[-6.749,2.967,1.862,180,4,74,'Long window']
};
const home={
  lockflat:[4.132,-6.848,1.65,180,2,78,'Rental entrance'],
  lockliving:[5.88,-1.68,1.65,144,10,88,'Living room'],
  lockbed:[7.47,2.248,1.65,-90,13,81,'Sleeping alcove'],
  lockpillow:[8.76,2.664,1.09,-78,8,66,'Bedside'],
  lockseat:[9.07,1.259,1.26,151,15,65,'Window seat'],
  lockcloset:[8.62,3.08,1.42,-27,6,71,'Storage wall'],
  lockrest:[7.13,.82,1.48,-119,16,73,'From the hall'],
  lockdesk:[2.864,1.247,1.313,172,13,71,'Home workstation'],
  lockeye:[2.864,2.391,1.354,163,7,86,'At the controls'],
  locktable:[6.094,2.711,1.481,41,19,77,'After the shift'],
  lockdinner:[5.274,2.846,1.164,19,9,80,'From the window'],
  lockkitchen:[5.463,-.797,1.424,-23,13,67,'Galley'],
  lockhob:[6.261,-1.957,1.307,9,20,64,'Cooktop'],
  lockbasin:[7.523,-1.572,1.382,-11,18,72,'Sink and drainer'],
  lockbath:[8.984,-1.034,1.601,-43,22,82,'Wet room'],
  lockshower:[10.98,-1.24,1.41,0,0,83,'Shower bay'],
  lockhall:[7.543,-.548,1.48,64,6,83,'Inner passage'],
  lockmeal:[2.196,-5.4,1.65,180,19,69,'Meal hatch'],
  lockinside:[3.527,-1.803,1.258,47,19,72,'Indoor collection'],
  lockbowl:[4.549,2.158,1.371,8,39,52,'Noodle supper'],
  locktea:[4.078,.77,1.271,-146,36,57,'At the table'],
  lockpeg:[10.09,1.364,1.295,-22,6,63,'End of shift'],
  lockcross:[6.481,-12.789,1.669,-6,1,77,'Back to the market']
};
const floor=34.051,origin=5727.6;
export function lockHouse(w,batches,start){
  if(w.lockHouse||!w.shots.canal||!w.shotsExtra.entrance)return start;
  const base=frame(0,floor,origin,0);
  const style={biome:'under',type:'lock',accent:[.034,.128,.104],variant:0,flip:1,H:3.901,frontEdge:3.926};
  const A=kit(base,381,style),B=kit(base,382,{...style,H:3.082,type:'home'}),E=kit(base,383,{...style,frontEdge:-99});
  keeperShell(w,base,A,B,E);
  const G=kit(frame(0,10,5728,0),384,{...style,frontEdge:-99});
  approaches(E,G);
  interiors(A,B,E);pilotConsole(A);keeperRest(B);
  for(const s of [-1,1]){
    const K=s<0?A:B,views=s<0?office:home;
    const f=frame(s*6.635,floor,origin,Math.PI);
    const local=([x,v])=>[f.x-x,-v];
    const H=s<0?3.901:3.082;
    Object.assign(f,{type:s<0?'lock':'home',title:s<0?'Gate 07 · Canal watch':'Gate 07 · Keeper’s flat',
      keys:Object.keys(views).slice(0,3),looks:[],volume:{center:-.143,w:10.38,d:7.528,H,back:-3.972},
      layout:s<0?'Watch desk, equipment store and bench over the west gate':'One bedroom, canal desk and a meal hatch on the market walk'});
    register(f,'under',f.title,{...style,offset:s*2.503});
    const fixture=(role,x,v,y)=>f.mark(role,...local([x,v]),y);
    f.property.footprint={width:10.38,depth:7.528,storeys:1};
    const lights=s<0?[
      [-6.355,3.13,1.019,5.316,[.913,.943,1],2.331],[-10.205,2.329,.314,3.764,[1,.714,.487],1.983],
      [-3.468,2.724,-2.531,3.522,[1,.736,.519],1.848],[-8.92,2.695,-2.118,3.941,[.591,.773,1],1.342]
    ]:[
      [9.44,2.56,1.95,4.6,[1,.718,.459],1.71],[4.51,2.293,1.455,4.459,[1,.643,.378],1.923],
      [6.322,2.517,-2.31,3.683,[1,.774,.524],1.93],[10.027,2.396,-2.012,3.281,[.878,.921,1],1.636]
    ];
    for(const p of lights)K.point(...p);
    f.lights=new Float32Array(K.lamps);
    if(s<0){
      f.route=[[-4.132,-6.848],[-4.132,-2.497],[-4.091,-1.012],[-3.153,.437],[-3.192,2.566]].map(local);
      f.freightEntry='lockdoor';
      f.freightRoute=[[-4.132,-6.848],[-4.132,-1.176],[-9.272,-1.176],[-9.302,-.702]].map(local);
      fixture('canal chart',-5.713,2.654,1.055);fixture('radio',-4.991,2.432,.901);
      fixture('parts bench',-11.167,.31,.971);fixture('switchgear',-2.744,-2.574,1.079);
    }else{
      f.property.housing=['Gate 07 · Keeper’s flat','Rent'];
      f.route=[[4.132,-6.848],[4.132,-2.018],[4.273,-1.116],[7.493,-1.116],[7.47,2.248]].map(local);
      fixture('operator desk',2.851,3.32,.765);fixture('meal hatch',2.175,-3.994,.493);
      fixture('hob',5.672,-3.044,.933);fixture('wash basin',9.16,-3.029,.821);
      fixture('sleeping alcove',10.19,2.194,.557);
    }
    for(const [key,[x,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
      const shot=w.shotsExtra[key]={x,y:floor+h,z:origin+v,dist:0,yaw,pitch,fov,mood:'day',
        indoor:Math.abs(x-f.x)<5.12&&v<3.824&&v> -3.48&&h<H};
      w.walkSpots.push(shot);
      if(!f.keys.includes(key))f.looks.push({key,label,id:key==='locktools'?'receiving':key});
    }
    delete f.mark;
    w.places.push([f.title,...f.at(s*2.503,5.734),f.keys[0]]);
    w.interiors.push(f);
  }
  const prior=w.cameraRadius,clip=roomEnvelope(base,25.17,14.686,4.57);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  for(const K of [A,B,E,G])for(const {mesh,near,rows} of K.groups.values()){
    const side=K===G||K===E?0:K===A?-1:1;
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:side*6.635,
      y:K===G?24:floor+1.925,z:origin,r:K===G?40:side?7.16:17.51,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  w.lockHouse=true;
  return start;
}
