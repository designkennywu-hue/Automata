// Public units share the parcel solver, entry plane and collision geometry.
// +v faces the street. Heights are from the finished floor. The cross aisle
// just inside the doors remains independent of the shelf or conveyor pitch.
import {kit,stone,wood,metal,linen,brass,tile,ink,mist,steel,paper,bronze} from './room-kit.js';
import {register} from './property.js';
import {stockHall} from './trade-stock.js';
import {lay,MESH} from '../meshes.js';

const {PI,round,max,ceil,hypot}=Math;
const green=[.039,.159,.099], gold=[.825,.429,.054], red=[.35,.084,.043],
      navy=[.034,.101,.153], sand=[.484,.45,.377], chalk=[.64,.637,.567];
const palette={
  warehouse:[green,25,8.4],market:[green,25,4.85],
  depot:[navy,18,6.1],bakery:[red,1,5.1]
};

// A bolted open web joist. Two continuous chords with a triangular lattice.
// One mesh and one draw per group of identical roof sections.
function truss(){
  if(MESH.inTruss)return;
  const F=[];
  function member(x,y,u,v,t){
    const r=hypot(v-y,u-x),a=(y-v)*t/r,b=(u-x)*t/r;
    const ends=[[x-a,y-b],[u-a,v-b],[u+a,v+b],[x+a,y+b]];
    const at=(i,k)=>[ends[i][0]/10,ends[i][1],k*.5];
    const p=ends.map((_,i)=>at(i,1)),q=ends.map((_,i)=>at(i,-1));
    const face=(P,n)=>F.push({P,N:Array(4).fill(n)});
    face(p,[0,0,1]);face([...q].reverse(),[0,0,-1]);
    for(let j=0;j<4;j++){
      const k=(j+1)%4,dx=(ends[k][0]-ends[j][0])/10,dy=ends[k][1]-ends[j][1],l=hypot(dx,dy);
      face([q[j],q[k],p[k],p[j]],[dy/l,-dx/l,0]);
    }
  }
  for(const y of [.055,.945])member(-5,y,5,y,.055);
  for(let i=0;i<10;i++)member(i-5,i%2?.92:.08,i-4,i%2?.08:.92,.032);
  lay('inTruss',F);
}

function envelope(f,K,H,C,id){
  const {b,emit,cyl,lit,plaque,roll}=K;
  const {format,w,d}=f, x=w/2, front=3.6, rear=front-d, mid=front-d*.5;
  const bulk=format==='warehouse', market=format==='market', oven=format==='bakery', dock=format==='depot';
  const base=oven?[.289,.118,.071]:dock?[.238,.261,.25]:[.318,.295,.261];
  const lining=oven?wood:metal;
  const shell=(u,y,v,W,h,D,c,m=stone)=>b(u,y,v,W,h,D,c,m,0,roll(),1500);
  // Sill, durable skirting and the rear receiving wall.
  shell(0,-.126,mid,w,.126,d,oven?[.264,.21,.152]:mist,oven?tile:stone);
  shell(0,0,rear+.13,w,H,.26,base,oven?73:65);
  shell(0,.07,rear+.28,w-.5,.22,.06,ink,metal);
  shell(0,H,mid,w+.28,.36,d+.28,chalk);
  for(const s of [-1,1]){
    shell(s*(x-.14),0,mid,.28,H,d,base,oven?73:dock?129:65);
    b(s*(x-.29),0,mid,.05,.42,d-.34,steel,metal);
    shell(s*(x-.02),H+.28,mid,.25,.54,d,base);
    shell(s*(x-.02),H+.82,mid,.33,.068,d+.21,steel,metal);
  }
  // The steel frame follows the actual span. Keep all columns out of the
  // through aisle. The integrated light strips run below the bottom chords.
  const count=ceil(d/5.8), spans=ceil(w/13), clear=bulk?1.08:dock?.74:.42;
  const pitch=w/spans;
  for(let j=0;j<=count;j++){
    const v=rear+.34+j*(d-.68)/count;
    for(let k=0;k<spans;k++) {
      const u=-x+(k+.5)*pitch;
      if(oven)b(u,H-clear,v,pitch,clear,.22,[.21,.09,.042],wood);
      else emit('inTruss',u,H-clear,v,pitch,clear,.145,dock?gold:steel,metal,0,.14,220);
      if(j<count){
        const z=v+(d-.68)/count*.5;
        b(u,H-clear-.09,z,.157,.084,(d-.68)/count+.21,ink,metal);
        lit(u,H-clear-.104,z,.13,.025,(d-.68)/count-.37,oven?[1,.69,.38]:[.96,.98,1],2.2);
      }
    }
    for(const s of [-1,1]){
      b(s*(x-.33),0,v,.2,H,.32,steel,metal);
      if(j>0&&j<count)b(s*(x+.056),.08,v,.17,H+.18,.31,base,65);
    }
  }
  // Overhead services turn down only at the end walls.
  for(const s of [-1,1]){
    const a=s*(x*.37);
    b(a,H-.43,mid,.49,.34,d-.37,steel,metal);
    for(let j=1;j<d-1;j+=2.7)b(a,H-.454,rear+j,.53,.39,.055,ink,metal);
    b(a,H-.72,rear+.46,.49,.63,.53,steel,metal);
  }
  const apron=bulk?4.05:oven?3.02:dock?3.87:3.45;
  const door=bulk?2.7:dock?2.35:1.85;
  const bays=max(2,round((x-door)/4.5)), step=(x-door)/bays;
  const zone=(s,j)=>s*(door+(j+.5)*step);
  const shutter=(u,v,W)=>{
    b(u,0,v,W,apron,.22,[.156,.181,.185],metal);
    for(let y=.22;y<apron-.18;y+=.232)b(u,y,v+.119,W-.12,.022,.039,ink,metal,0,.1,105);
    for(let j=-1;j<=1;j++){
      b(u+j*.81,1.36,v+.12,.72,.49,.07,ink,metal);
      b(u+j*.81,1.40,v+.163,.64,.41,.026,[.087,.138,.157],brass);
    }
    for(const s of [-1,1])b(u+s*(W/2-.33),0,v+.23,.16,1.05,.22,gold,metal);
  };
  for(const s of [-1,1]){
    for(let j=0;j<bays;j++){
      const u=zone(s,j), pillar=s*(door+(j+1)*step-.14);
      const loading=dock&&(s>0||j>0)||bulk&&s>0&&j===bays-1;
      if(!loading)shell(u,0,front-.12,step,.39,.28,base);
      shell(pillar,0,front-.035,.31,apron,.52,base,oven?73:65);
      if(loading){
        shutter(u,front-.17,step-.28);
      } else if(bulk&&j>=2){
        shell(u,.38,front-.22,step-.12,apron-.28,.28,sand,65);
      } else {
        // Open display bays with a transom and rails. No opaque fake window
        // covers interior merchandise or the view from the checkout.
        b(u,apron-.66,front-.09,step-.23,.58,.105,[.083,.13,.137],brass);
        for(const v of [.44,apron-.735])b(u,v,front-.03,step-.13,.079,.14,ink,metal);
        for(const q of [-1,0,1])b(u+q*step*.238,.385,front-.04,.062,apron-.38,.117,ink,metal);
        if(oven){
          emit('inArch',u,2.33,front+.148,step-.16,1.33,.28,sand,stone);
          for(const q of [-1,1])b(u+q*(step*.45),0,front+.15,.24,2.4,.29,sand,stone);
          emit('inAwning',u,2.14,front+.72,step-.55,.64,1.47,j%2?red:[.452,.168,.075],linen,0,.26,280);
        }
      }
    }
    // Door runners, folded leaves, tactile threshold and crash protection.
    b(s*door,0,front,.17,apron,.37,ink,metal);
    b(s*(door-.22),0,front+.16,.077,apron-.38,.09,steel,metal);
    b(s*(door-.22),.91,front+.22,.124,.51,.07,bronze,brass);
    for(const v of [4.24,6.59]){
      const u=s*(door+.47);
      cyl(u,0,v,.22,.12,ink);
      cyl(u,.11,v,.13,.81,oven?bronze:gold);
      cyl(u,.71,v,.136,.075,paper);
      cyl(u,.92,v,.145,.05,ink);
    }
  }
  shell(0,apron-.36,front,door*2,.42,.41,ink,metal);
  b(0,.006,front,door*2,.013,.14,steel,metal);
  shell(0,apron,front-.07,w,H-apron,.34,oven?base:chalk,oven?73:dock?129:stone);
  shell(0,apron,front+.19,w,.19,.28,C,metal);
  shell(0,apron+.19,front+.23,w,.071,.24,gold,metal);
  const visor=oven?6.3:dock?w-.24:market?w-.38:22;
  const out=dock?3.85:bulk?3.79:2.35;
  shell(0,apron-.26,front+out*.5,visor,.26,out+.27,C,metal);
  b(0,apron-.31,front+out*.51,visor-.14,.05,out-.14,oven?bronze:steel,lining);
  for(let i=0,n=ceil(visor/3.2);i<n;i++){
    const u=visor*((i+.5)/n-.5);
    b(u,apron-.37,front+.49*out,.104,.084,out-.16,ink,metal);
    lit(u,apron-.38,front+.49*out,.094,.016,out-.27,[1,.893,.684],2.4);
  }
  const badge=oven?4.6:bulk?6.8:4.9;
  shell(0,apron-.17,front+out+.14,badge+.22,badge*.25+.19,.24,C,metal);
  plaque(0,apron-.08,front+out+.289,badge,id,C);
  if(bulk){
    // The warehouse has a masonry base, a ventilated parking stack and an
    // offset lift tower. The stripe returns on both long side elevations.
    const n=3;
    for(let j=0;j<n;j++){
      const h=H+.36+j*3.23;
      shell(0,h+2.86,mid,w,.37,d,chalk);
      for(const s of [-1,1]){
        shell(0,h,mid+s*(d/2-.1),w,1.21,.24,chalk);
        shell(s*(x-.12),h,mid,.24,1.21,d,chalk);
        for(let k=0,N=ceil(w/6.5);k<=N;k++){
          shell((w-.52)*(k/N-.5),h,mid+s*(d/2-.38),.48,2.87,.51,steel,65);
        }
        for(let k=1;k<5;k++)shell(s*(x-.4),h,mid+(k/5-.5)*d,.45,2.87,.45,steel,65);
        b(0,h+1.3,mid+s*(d/2-.1),w,.07,.15,steel,metal);
      }
      shell(0,h,mid,w*.88,2.86,3.2,ink,129);
    }
    const top=H+.36+3.23*n;
    const u=-x+7.05;
    shell(u,H+.36,front-2.4,12.74,top-H+4.82,6.05,chalk);
    shell(u,apron+.47,front+.27,12.7,H-apron+.44,.69,chalk);
    for(const s of [-1,1]){
      shell(s*x,H-1.16,mid,.27,.88,d,C,metal);
      shell(s*x,H-1.27,mid,.29,.128,d,gold,metal);
      shell(0,H-1.16,mid+s*(d/2+.12),w,.88,.28,C,metal);
      shell(0,H-1.27,mid+s*(d/2+.12),w,.12,.29,gold,metal);
      b(u+5.86*s,H+.39,front+.676,.33,top-H+4.48,.31,sand,metal);
      b(u+s*2.96,top-4.4,front+.661,3.2,4.8,.18,[.058,.094,.096],brass);
      for(const r of [-1,0,1]){
        b(u+s*2.96+r*1.58,top-4.42,front+.784,.079,4.88,.097,ink,metal);
        b(u+s*2.96,top-2.06+r*2.4,front+.79,3.27,.086,.11,ink,metal);
      }
      b(u+s*2.96,top-4.56,front+.79,3.41,.155,.47,sand,stone);
    }
    // Break the lift core into precast panels with recessed intake grilles.
    for(let j=0;j<4;j++)b(u,H+1.1+j*3.14,front+.634,11.62,.051,.059,steel,metal);
    for(let j=0;j<8;j++)b(u,H+1.34+j*.183,front+.661,5.12,.084,.21,ink,metal);
    b(u,top+1.1,front+.72,11.59,2.884,.24,C,metal,0,.3,1080);
    b(u,top+1.155,front+.871,11.2,2.8,.073,C,71,0,id+32,1080);
    shell(u,top+5.17,front-2.39,13.17,.25,6.53,C,metal);
    for(let i=0;i<6;i++){
      b(x-3.62-i*.57,apron+.29,front+.18,.21,H-apron-1.69,.45,sand,metal);
    }
  }else if(market){
    // Recess the workrooms upstairs and screen only the sunward return.
    const h=w>33?7.5:4.1;
    shell(-w*.074,H+.36,mid-.84,w*.82,h,d-3.16,[.221,.249,.23],66);
    shell(-w*.074,H+.36+h,mid-.84,w*.84,.35,d-2.64,sand);
    shell(w*.32,H+.36,mid+.93,w*.15,h+2.1,d-4.39,[.294,.255,.195],129);
    for(let i=0;i<11;i++)b(-w*.465+i*.42,H+.36,front-2.27,.126,h,.69,bronze,metal);
    for(let j=0;j<(h>6?2:1);j++){
      const y=H+.31+3.7*j;
      b(-w*.074,y,front-1.94,w*.82,.21,1.33,steel,metal);
      const n=round(w*.52/2.52),step=w*.52/n;
      for(let k=0;k<n;k++){
        const u=-w*.291+(k+.5)*step;
        b(u,y+.87,front-2.38,step-.22,2.18,.17,ink,metal);
        b(u,y+.965,front-2.281,step-.36,1.99,.057,
          (j+k)%3?[.073,.129,.147]:[.14,.173,.171],brass);
        b(u,y+.91,front-2.224,.056,2.1,.083,steel,metal);
        b(u,y+3.07,front-2.25,step-.108,.084,.61,sand,stone);
      }
    }
    for(let i=0;i<7;i++){
      const u=(i-3)*w*.119;
      b(u,H+.36,front-1.11,w*.112,.44,.82,base,stone);
      b(u,H+.76,front-1.12,w*.11,.47,.684,[.074,.105,.039],15);
    }
  } else if(oven){
    shell(0,H+.36,mid,w*.66,3.47,d-.67,base,73);
    shell(0,H+3.65,mid,w*.68,.32,d-.4,sand);
    for(let i=-2;i<=2;i++){
      b(i*w*.123,H+1.05,front-.31,2.32,1.95,.184,ink,metal);
      for(const s of [-1,1])b(i*w*.123+s*.555,H+1.15,front-.207,1.02,1.74,.046,[.127,.164,.168],brass);
      b(i*w*.123,H+.95,front-.28,2.56,.13,.48,sand,stone);
    }
    emit('gable',0,H+3.95,mid,w*.695,1.92,d-.29,[.137,.077,.054],5,0,.4,1150);
    for(const j of [-1,1]){
      const u=j*w*.396;
      b(u,H+.36,rear+2.45,1.31,5.9,1.32,base,73);
      b(u,H+6.19,rear+2.45,1.53,.24,1.51,sand,stone);
      cyl(u,H+6.42,rear+2.45,.79,.96,steel);
    }
  } else {
    const N=round(w/8.5);
    for(let j=0;j<N;j++){
      const u=(j+.5-N/2)*w/N;
      emit('inSaw',u,H+.34,mid,w/N,2.65,d-.22,steel,metal,0,.23,1500);
      b(u-w/(2*N),H+.94,mid,.101,1.76,d-.78,navy,brass);
    }
    for(let j=0;j<4;j++){
      const u=x-3.2-j*3.31;
      b(u,0,5.379,.133,.014,3.8,gold,metal);
      b(u-1.51,0,6.88,1.84,.045,.23,ink,metal);
    }
  }
  // Service roof equipment is set down on flat sections only.
  if(bulk||market){
    const y=bulk?H+10.05:H+.71+(w>33?7.5:4.1);
    for(let i=0;i<3;i++){
      const u=i*3.15-3.15;
      b(u,y,mid-3,2.43,1.04,2.05,steel,129);
      cyl(u,y+1.04,mid-3,1.43,.06,ink);
      for(let j=-3;j<=3;j++)b(u+j*.17,y+1.11,mid-3,.038,.044,1.41,steel,metal);
    }
  }
  // A flush exterior pad travels to the actual street edge.
  shell(0,-.132,5.91,w,.129,4.66,[.311,.308,.286],3);
  for(const s of [-1,1]) {
    if(dock || (bulk && s>0))continue;
    for(const v of [4.73,7.16]){
      const u=s*(x-1.36);
      b(u,0,v,1.48,.38,1.32,base,stone);
      b(u,.38,v,1.36,.029,1.19,[.055,.04,.025],wood);
      for(let i=0;i<4;i++)emit('inFrond',u,.39,v,.64,.68+.23*roll(),1.02,[.089,.122,.052],15+8192,i*PI/2,roll(),130);
    }
  }
}

export function tradeHalls(world,batches,start){
  if(!world.tradeLots?.length)return start;
  truss();
  for(const [i,f] of world.tradeLots.entries()){
    const {title,format,w,d,key}=f,[accent,id,H]=palette[format];
    const K=kit(f,330+i,{H,accent});
    f.volume={w,d,H,back:3.6-d,center:3.6-d*.5};
    register(f,'city',title,{offset:0});
    envelope(f,K,H,accent,id);
    stockHall(f,K,H,accent);
    const rear=3.6-d;
    f.property.note=({market:'Neighbourhood grocery',warehouse:'Wholesale club',depot:'Parcel sorting',bakery:'Bakery and coffee bar'})[format]+' · '+Math.round(w*d).toLocaleString('en-US')+' m²';
    const camera=(u,v,y,a,pitch,fov)=>{
      const [x,z]=f.at(u,v);
      return {x,z,y:f.y+y,dist:0,yaw:f.a*180/PI+a,pitch,fov,mood:'day',indoor:true};
    };
    f.route=[[0,7.96],[0,3.2],[0,.12],[0,rear+4.54],[0,rear+2.61]];
    f.keys=[key,key+'-in',key+'-back'];
    f.looks=[{id:'Frontage',key:key+'-front'}];
    const wide=format==='warehouse';
    // Street widths, trees and adjacent eaves differ at each of the six sites.
    const frontage=f.defaultLayout && ({
      wholesale:[.29*w,3.6+.65*w,1.71,24,-14,59],
      freight:[-.18*w,11.2,2.04,-36,-9,73],
      freight2:[.19*w,11.4,2.18,38,-8,70],
      freshway:[.20*w,12.34,3.15,35,-12,73],
      freshway2:[.08*w,3.6+w*.48,3.1,10,-9,62],
      bakehouse:[.02*w,3.6+w*.48,3.1,2,-7.5,63]
    })[key];
    const rooms=[camera(0,7.96,1.65,0,-5,68),camera(.43,2.38,1.62,wide?14:-19,wide?-3:3,72),
      format==='bakery'?camera(.24,rear+5.04,1.6,54,-3,70):camera(0,rear+2.61,1.65,68,5,73),
      camera(...(frontage||[.20*w,7.69,1.63,40,-13,70]))];
    [...f.keys,f.looks[0].key].forEach((k,j)=>{world.shotsExtra[k]=rooms[j];});
    const [x,z]=f.at(0,5.8);
    world.places.push([title,x,z,key]);
    world.walkSpots.push(...rooms);
    f.lights=new Float32Array(K.lamps);
    delete f.mark;
    world.interiors.push(f);
    for(const {mesh,near,rows} of K.groups.values()){
      world.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+H/2,z:f.z,
        r:hypot(w*.5+1,d,wide?25:14),tenant:true});
      batches.push(rows); start+=rows.length;
    }
  }
  return start;
}
