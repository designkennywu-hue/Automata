// Leaf occupies the existing bookseller on Camellia Lane. Coordinates in
// metres from the arcade, with the workroom behind the display stacks.
import {streetEdge} from './leaf-neighbor.js';
import {proofStudio} from './leaf-print.js';
import {readingRoom} from './leaf-reading.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,tile,metal,plaster,wood,brass,steel,bronze,honey,walnut,paper} from './room-kit.js';
import {roomEnvelope} from '../room-camera.js';
import {glazing} from './vale-glass.js';
import {bookFront,upperPorches,bookCases,leafFloors,backLane} from './leaf-front.js';

const {abs,PI}=Math, door=2.53,H=3.09, teal=[.036,.117,.117], warm=[.621,.54,.401];
function lease(w){
  const bakery=w.interiors.find(s=>s.type==='pastry');
  if(!bakery)return;
  const [x,z]=bakery.at(7.9437,0),f=frame(x,bakery.y,z,bakery.a),D=w.data;
  const unit=w.retail?.find(t=>{
    if(t.type!=='shop'||t.use!=='press'||abs(t.width-9.473)>.009||abs(t.depth-4.785)>.009)return false;
    const [u,v]=f.local(t.x,t.z);
    return abs(u+3.4663)<.008&&abs(v)<.008;
  });
  if(!unit)return;
  // Match the complete tenancy before reusing any of the original slots.
  const found={},shelves=[],stock=[];
  for(const batch of w.draws){
    if(batch.tenant||batch.mover||batch.mesh!=='box')continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      if(abs(D[i]-x)>14||abs(D[i+2]-z)>16||abs(D[i+3]+PI-f.a)>.001)continue;
      const [u,v]=f.local(D[i],D[i+2]),y=D[i+1]-f.y;

      const at=(U,V,Y,W,A,B)=>abs(u-U)<.008&&abs(v-V)<.008&&abs(y-Y)<.007&&
        abs(D[i+4]-W)<.008&&abs(D[i+5]-A)<.007&&abs(D[i+6]-B)<.008;
      if(at(11.7684,-7.5,-.05,13.53,38.54,15))found.neighbor=i;
      else if(at(3.4363,-.2,3.09,2.6,.16,1.7))found.porch=i;
      else if(at(0,-10.193,-.05,9.473,3.3,9.615))found.rear=i;
      else if(at(0,-2.693,-.09,9.473,.09,5.385))found.floor=i;
      else if(at(0,-5.265,0,9.063,2.55,.22))found.partition=i;
      else if(at(0,-5.335,2.6,8.773,.36,.1))found.strip=i;
      else if(at(0,.15,2.7,9.173,.55,1.3))found.hood=i;
      else if(at(2.297,.83,2.729,1.91,.477,.067))found.name=i;
      else if(at(-3.786,-5.105,0,1.12,2.15,.14))found.panel=i;
      else if(at(0,-8.1,3.25,9.473,16,13.8))found.tower=i;
      else if(v> -5.11&&v< -4.87&&u>=-1.5&&u<=3.52&&y<2.2){
        if(D[i+7]===wood)shelves.push(i);
        else if(abs(D[i+4]-.3308)<.001&&abs(D[i+6]-.24)<.001)stock.push(i);
      }
    }
  }
  if(Object.keys(found).length!==10||shelves.length!==12||stock.length!==42)return;
  return {f,unit,found,shelves,stock};
}
function adapt(w,{f,unit,found:t,shelves,stock}){
  const D=w.data;
  function replace(i,u,y,v,width,height,depth,c,m){
    const [x,z]=f.at(u,v);
    D.set([x,f.y+y,z,f.a,width,height,depth,m,...c,.518],i);
  }
  replace(t.porch,3.436,3.103,-.194,2.598,.132,1.688,teal,metal);
  replace(t.rear,0,-.086,-10.1926,9.472,.086,9.614,warm,tile|16384);
  replace(t.partition,-1.499,0,-5.264,6.026,2.57,.219,teal,plaster|16384);
  replace(t.strip,0,2.573,-5.261,9.05,.515,.245,walnut,wood|16384);
  replace(t.hood,0,2.7,.15,9.17,.55,1.30,teal,metal);
  replace(t.name,.932,2.738,.828,5.721,.461,.091,teal,metal);
  replace(t.panel,-1.505,.213,-5.406,5.845,2.086,.087,walnut,wood|16384);
  for(const i of [...shelves,...stock]){
    const [u,v]=f.local(D[i],D[i+2]),[x,z]=f.at(u-2.227,v);
    D[i]=x;D[i+2]=z;D[i+7]|=16384;
  }
  const [x,z]=f.at(door,-.79);
  Object.assign(f.property,{id:unit.id,x,z,frontage:unit.width,footprint:{width:unit.width,depth:15,storeys:6},
    note:'Secondhand editions at the front. Fresh impressions dry behind the reading table. Paper arrives from the back alley.'});
  Object.assign(f.property.fixtures[0],{x,z});
  Object.assign(unit,{interior:unit.id,x,z,y:f.y});
}
function shell(w,f,K){
  const {b,lit}=K,G=glazing(w,f);
  b(0,H,-10.201,9.472,.156,9.594,paper,plaster);
  b(0,3.038,-5.395,9.101,.101,.068,walnut,wood);
  b(0,3.241,-.835,9.432,.031,.835,teal,metal);
  for(const s of [-1,1]){
    b(s*4.648,0,-10.193,.176,H,9.614,warm,plaster);
    b(s*4.522,.009,-10.184,.071,.126,9.215,teal,metal);
    b(s*4.44,0,-5.26,.184,2.59,.297,walnut,wood);
  }
  // The loading door on the opposite side of the lot slides into a
  // pocket. No steps, bollards or swinging panel in the narrow lane.
  for(const [a,z] of [[-4.56,1.539],[3.521,4.56]])b((a+z)/2,0,-14.908,z-a,H,.184,warm,plaster);
  b(door,2.79,-14.908,1.982,.3,.184,teal,metal);
  G.end(1.55,3.51,2.18,2.77,2.77,-14.916,-1);
  for(const x of [1.57,3.49])b(x,0,-14.909,.087,2.829,.21,teal,metal);
  for(const x of [2.219,2.841])b(x,2.178,-14.91,.043,.628,.158,teal,metal);
  b(door,2.116,-14.913,1.875,.104,.228,walnut,wood);
  b(door,.003,-14.913,1.829,.014,.267,bronze,brass);
  b(door,2.898,-15.067,1.26,.082,.152,steel,metal);
  lit(door,2.877,-15.089,1.209,.029,.073,[.76,.86,1],2);
  for(let j=0;j<15;j++)b(-4.179+.364*j,.15,-15.013,.044,2.741,.058,steel,metal);
  for(const z of [-12.059,-13.874]){
    b(.26,2.986,z,6.832,.104,.14,steel,metal);
    for(const x of [-1.833,2.133])lit(x,2.937,z,2.381,.058,.105,[1,.916,.759],2.3);
  }
  // Clerestory over the entrance, with physically separate sliding leaves.
  const pane=(a,X,y,h)=>{
    G.end(a,X,y,h,h,-.79,1);
    for(const x of [a,X])b(x,y,-.79,.057,h-y,.107,teal,metal);
  };
  for(const [a,X,n] of [[-4.417,1.569,4],[3.491,4.417,1]]){
    for(let j=0;j<n;j++)pane(a+j*(X-a)/n+.03,a+(j+1)*(X-a)/n-.03,.356,2.19);
    b((a+X)/2,0,-.79,X-a,.356,.143,teal,metal);
    b((a+X)/2,.322,-.787,X-a,.048,.183,bronze,brass);
  }
  pane(-4.417,4.417,2.248,2.58);
  for(let j=-17;j<=17;j++)b(j*.248,2.249,-.79,.034,.335,.116,honey,wood);
  b(0,2.17,-.79,8.836,.086,.141,walnut,wood);
  for(const x of [1.556,3.504]){
    b(x,0,-.786,.116,2.602,.207,teal,metal);
    b(x,.221,-.672,.022,2.16,.046,bronze,brass);
  }
  b(door,0,-.787,1.822,.014,.196,bronze,brass);
  G.finish(-7.5);
}
// Only test loose contents inside the sealed shell. Either the full arcade
// or the rear service opening must be between the eye and the contents.
// Project the padded bounds to the opening plane. A box crossing the
// plane stays visible, as do all shadow casters and the structure itself.
function contentsVisibility(f){
  const c=Math.cos(f.a),s=Math.sin(f.a),C=abs(c),S=abs(s);
  function misses(eye,low,high,t0,t1,min,max){
    return eye+(low-eye)*(low<eye?t0:t1)>max||eye+(high-eye)*(high>eye?t0:t1)<min;
  }
  return (d,x,y,z)=>{
    if(d.rx===undefined)return false;
    const u=(x-f.x)*c-(z-f.z)*s,v=(x-f.x)*s+(z-f.z)*c,h=y-f.y;
    if(v<.72&&v> -15.72){
      // Keep a near-plane allowance, including at the party walls.
      return v<-.12&&v> -14.82&&(abs(u)>5.56||h>4.1||h<-.94);
    }
    const front=v>0,eye=front?v:-15-v;
    const a=(d.x-f.x)*c-(d.z-f.z)*s,b=(d.x-f.x)*s+(d.z-f.z)*c;
    const r=C*d.rx+S*d.rz,t=S*d.rx+C*d.rz,depth=front?-b:b+15;
    if(depth<=t)return false;
    const t0=eye/(eye+depth-t),t1=eye/(eye+depth+t);
    return misses(u,a-r,a+r,t0,t1,front?-4.82:1.39,front?4.82:3.67)||
      misses(h,d.y-f.y-d.ry,d.y-f.y+d.ry,t0,t1,-.18,front?3.23:2.97);
  };
}
const views={
  leafdoor:[door,4.16,1.65,17,-8,78,'Street door'],
  leafinside:[door,-1.983,1.65,42,3,80,'Book counter'],
  leafreading:[door,-7.588,1.65,85,9,67,'Reading room'],
  leafpress:[1.66,-10.61,1.36,54,10,53,'Letterpress'],
  leafwheel:[.89,-11.55,1.01,70,12,58,'Handwheel'],
  leaftype:[-2.83,-11.5,1.55,-5,4,58,'Type cases'],
  leafpages:[.645,-7.8,1.21,88,31,48,'Open spread'],
  leafchairs:[1.09,-5.83,1.39,46,10,59,'Reader chairs'],
  leafdelivery:[door,-15.676,1.65,179,1,77,'Loading door'],
  leafsorting:[door,-12.29,1.65,-90,14,68,'Paper intake'],
  leafcross:[door,-9.812,1.601,179,3,63,'From the workroom'],
  leafgrate:[2.92,-15.938,1.287,130,43,70,'Rain channel'],
  leafnote:[.822,-15.969,1.449,155,7,82,'Delivery notice'],
  leafalley:[-1.67,-15.713,1.579,-99,-1,84,'Alley'],
  leafstack:[1.43,-4.04,1.53,64,3,74,'Editions'],
  leafporch:[.988,4.93,5.721,-27,-4,70,'Service balconies'],
  leafupper:[1.65,4.283,9.414,-6,-18,89,'Lane apartments'],
  leafprints:[-.16,-12.99,1.61,0,4,52,'Fresh impressions'],
  leafscale:[2.786,-12.28,1.372,-68,6,42,'Shipping scale'],
  leafexhibit:[-1.49,-8.47,1.48,180,0,58,'Panorama'],
  leafcard:[2.832,1.523,1.16,-33,14,44,'Fifty a copy'],
  leafeditions:[1.196,-1.973,1.489,47,4,63,'Used editions'],
  leafblade:[6.172,3.618,4.028,61,-4,52,'Projecting blade'],
  leafstock:[2.181,-3.428,1.518,-34,3,71,'Stacks'],
  leafservice:[6.95,4.05,1.57,2,-4,61,'Service frontage'],
  leafnext:[6.45,4.75,2.12,-35,-13,69,'Next-door building'],
  leafstreet:[-7.393,4.419,2.34,-48,-13,85,'Two shopfronts'],
  leafground:[-.472,-8.975,1.63,22,39,69,'Floor transition'],
  leafway:[2.53,-2.823,1.543,-1,3,62,'Public aisle'],
  leafproof:[-2.423,-10.439,1.721,-43,18,68,'Press floor'],
  leafreturn:[1.252,-3.77,1.569,135,9,71,'Book returns'],
  leafouter:[8.281,4.46,2.21,55,-11,91,'Row of shops']
};
export function leaf(w,batches,start){
  const fit=lease(w);
  if(!fit)return start;
  const {f}=fit;
  const S={biome:'city',type:'printshop',offset:door,wall:warm,accent:teal,variant:0,flip:1,frontEdge:-.791,H};
  Object.assign(f,{type:S.type,title:'Leaf · Books and printing',layout:'Used books, reading table and letterpress',
    keys:['leafdoor','leafinside','leafreading'],looks:[],volume:{w:9.473,d:15,back:-15,center:-7.5,H}});
  register(f,'city',f.title,S);adapt(w,fit);
  f.route=[[door,4.16],[door,.45],[door,-1.983],[door,-4.268],[door,-5.955],[door,-7.588]];
  f.alternate=[...f.route,[door,-9.814],[1.66,-10.61]];
  f.freightEntry='leafdelivery';
  f.freightRoute=[[door,-15.676],[door,-14.201],[door,-12.29]];
  const [cx,cz]=f.at(0,-7.57),clip=roomEnvelope(frame(cx,f.y,cz,f.a),9.83,17.43,H),prior=w.cameraRadius;
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  const K=kit(f,273,S),E=kit(f,274,{...S,H:-1,frontEdge:-Infinity}),U=kit(f,275,{...S,H:-1,frontEdge:-Infinity});
  const outside={...S,H:-1,frontEdge:-Infinity},N=kit(f,276,outside),T=kit(f,277,outside);
  streetEdge(N);backLane(T);
  shell(w,f,K);bookFront(E);upperPorches(U);leafFloors(K);
  const structure={groups:new Map(K.groups)};
  K.groups.clear();
  bookCases(K);readingRoom(K);proofStudio(K);
  f.mark('book returns',-1.81,-3.23,.93);f.mark('reading table',-1.08,-7.82,.748);
  f.mark('proof press',-.55,-12.08,1.03);f.mark('receiving',door,-14.91);
  for(const [u,v,h,r,c,p] of [[-.71,-2.305,2.421,5.43,[1,.781,.529],2.79],[2.809,-5.013,2.689,4.73,[1,.876,.671],2.33],
    [-1.021,-7.851,2.217,5.24,[1,.813,.599],2.81],[.043,-12.285,2.761,6.481,[1,.942,.811],3.21]])K.point(u,h,v,r,c,p);
  f.lights=new Float32Array(K.lamps);
  for(const [key,[u,v,y,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+y,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',indoor:v<-.79&&v>-14.91};
    w.walkSpots.push(shot);
    f.looks.push({key,id:key==='leafsorting'?'receiving':key,label});
  }
  delete f.mark;
  w.places.push([f.title,...f.at(...f.route[0]),'leafdoor']);w.interiors.push(f);
  function submit(kit,u,v,h,r,hiddenFrom){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of kit.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,z,y:f.y+h,r,tenant:true,hiddenFrom});
      batches.push(rows);start+=rows.length;
    }
  }
  submit(N,11.775,.37,6.71,9.89);submit(T,0,-15.19,1.41,5.06);
  submit(structure,0,-7.873,1.552,9.23);
  submit(K,0,-7.873,1.552,9.23,contentsVisibility(f));
  submit(E,0,.53,2.061,5.913);submit(U,1.1,-.04,11.38,9.47);
  return start;
}
