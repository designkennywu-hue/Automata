import {CAVE,caveAt,caveGround} from './land.js';
import {caveMains} from './cave-roads.js';
import {shopId,shops} from './canal-signs.js';
const steel=[.066,.098,.12],copper=[.33,.127,.043],lime=[.43,.4,.36];
const aqua=[.086,.68,1],amber=[1,.44,.12],rose=[1,.08,.31],jade=[.08,.76,.49];
const colours=[aqua,amber,rose,jade],families=[shops.repair,shops.kitchen,shops.tea,shops.retail,shops.grocer];
const tau=Math.PI*2;

// Store each main segment only beside the blocks that see it. Distance to
// the actual carriageway selects a facade, including oblique corner shops.
export function tradingFronts({frame,light}){
  const grid=new Map(),size=64,cell=x=>Math.floor(x/size);
  for(const {name,p,half,kind} of caveMains){
    if(kind!=='drive')continue;
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[u,v]=p[i],dx=u-x,dz=v-z,len=dx*dx+dz*dz;
      if(len<1e-6)continue;
      const edge={x,z,dx,dz,len,half,name};
      for(let m=cell(Math.min(x,u)-55);m<=cell(Math.max(x,u)+55);m++)
        for(let n=cell(Math.min(z,v)-55);n<=cell(Math.max(z,v)+55);n++){
          const key=m*1024+n;
          if(!grid.has(key))grid.set(key,[]);
          grid.get(key).push(edge);
        }
    }
  }
  return (x,z,a,w,d,y,k,seed)=>{
    const edges=grid.get(cell(x)*1024+cell(z));
    if(!edges||k<3)return;
    let dist=1e6,street,dx,dz;
    for(const e of edges){
      const t=Math.min(1,Math.max(0,((x-e.x)*e.dx+(z-e.z)*e.dz)/e.len));
      const u=e.x+t*e.dx-x,v=e.z+t*e.dz-z,l=Math.hypot(u,v)-e.half;
      if(l<dist){dist=l;street=e.name;dx=u;dz=v}
    }
    const across=dx*Math.cos(a)-dz*Math.sin(a),along=dx*Math.sin(a)+dz*Math.cos(a);
    const side=Math.abs(across)>Math.abs(along), span=side?d:w, back=side?w:d;
    if(span<4||dist>back*.5+12)return;
    const angle=a+(side?-Math.sign(across)*Math.PI/2:along>0?Math.PI:0);
    const f=frame(x,z,angle), offset=-back*.5;
    const dense=street==='Neon Mile'||street==='Pawnshop Road', port=street==='Basin Street';
    // The mouth is quiet. Warm repair windows give way to taller, cooler stacks.
    const activity=Math.min(1,Math.max(0,(2880-z)/580));
    const frontage=(seed>>>3)%7;
    const decks=dense?1+Math.floor(activity*Math.min(2+frontage%3,(k-2)/3)):1;
    const service=frontage===0 || (activity<.45 && seed%3!==0);
    const box=(u,h,t,W,H,D,m,c,v=.46)=>f('box',u,y+h,offset+t,W,H,D,m,c,{seed:v,deep:true});
    const width=Math.min(13,span-.5),group=families[seed%5];
    const c=dense&&activity>.24?colours[seed%4]:port?aqua:amber;
    box(0,3.75,-.42,width,.34,1.6,'ribs',steel);
    box(0,3.44,-.91,width-.25,.14,.22,'glow',c,1.8);
    if(service){
      // Repair bays have a deep lintel, shutter and exposed pipework.
      box(0,.08,-.12,width*.78,3.28,.32,'ribs',steel);
      box(-width*.39,.10,-.52,.27,Math.min(12,k*2),.31,'plain',copper);
      box(width*.3,4.1,-.32,width*.23,.72,.68,'shopSign',amber,shopId(shops.repair[0]));
      return;
    }
    box(0,4.1,-.16,width*.83,1.18,.44,'shopSign',c,shopId(group[seed%group.length]));
    if(frontage===2||frontage===4){
      box(0,1.12,-.23,width*.83,1.9,.47,'office',[.24,.36,.43]);
      for(const i of [-1,0,1])box(i*width*.4,.04,-.56,.21,3.3,.21,'ribs',copper);
      box(0,1,-.61,width*.86,.19,1.09,'stone',lime);
    }
    for(let j=0;j<decks;j++){
      const row=families[(seed+j*3)%5],colour=j?colours[(seed+j)%4]:c;
      const u=(j%2===0?1:-1)*(width*.5-.58),h=6.3+j*7.1;
      const H=Math.min(3.1+((seed+3*j)%8)*.48,k*3-h-.4);
      if(H<2.4)continue;
      if((seed+2*j)%4===0){
        const W=Math.min(10,width*.87);
        box(0,h,-.48,W,2.1,.98,'shopSign',colour,shopId(row[(seed+j)%row.length]));
        box(0,h+2.1,-.65,W+.4,.2,1.52,'ribs',steel);
        continue;
      }
      for(const t of [.35,H-.35])box(u,h+t,-1,.33,.21,2.8,'plain',copper);
      box(u,h,-2.08,.44,H,1.42,'shopSign',colour,shopId(row[(seed+j)%row.length]));
      box(u,h,-2.82,.18,H,.08,'glow',colour,2.8);
      if(j>0){
        box(0,h-.63,-.43,width,.4,1.7,'ribs',steel);
        box(0,h+.47,-1.28,width,.08,.11,'glow',colour,1.3);
        for(let t=-1;t<=1;t++)box(t*(width*.5-.3),h-.23,-1.23,.09,.7,.09,'plain',lime);
      }
    }
    if(seed%5===0){
      const [X,Z]=f.at(0,offset-1.5);
      light(X,y+5,Z,14,c,34,{soft:8});
    }
  };
}

export function columnRole(x,z,w,lifts){
  if(lifts.some(([u,v])=>Math.hypot(x-u,z-v)<210))return 'lift';
  return w>=43&&z<2700?'homes':'utility';
}

export function outfitColumn(frame,x,z,w,role){
  const f=frame(x,z,0),floor=caveGround(x,z),H=caveAt(x,z).roof-floor;
  const lamp=role==='lift'?amber:role==='utility'?aqua:rose;
  const box=(u,h,v,W,Y,D,mat,col)=>f('box',u,floor+h,v,W,Y,D,mat,col,{seed:mat==='glow'?1.9:.54});
  // A transfer collar supports the gallery. Four tie rods terminate in
  // sockets embedded in the splayed roof capital.
  const reach=w*(role==='homes'?.68:.51),mid=Math.min(.59*H,102);
  for(const t of [mid,mid+6.4]){
    box(0,t,0,2*reach,1.7,2*reach,'ribs',steel);
    box(0,t+1.71,0,2*reach-.2,.23,2*reach-.2,'glow',lamp);
  }
  for(const s of [-1,1])for(const e of [-1,1]){
    const u=s*(reach-2),v=e*(reach-2), cap=caveAt(x+u,z+v);
    if(!cap)continue;
    box(u,mid,v,.94,cap.roof-floor-mid+2,.94,'plain',copper);
    box(u,cap.roof-floor-3,v,3.2,5.6,3.2,'ribs',steel);
  }
  for(const e of [-1,1]){
    if(role==='lift'){
      box(0,5,e*w*.39,8,H*.74,3.2,'ribs',steel);
      for(const s of [-1,1])box(3.5*s,5,e*(w*.39+1.67),.26,H*.74,.22,'glow',lamp);
      box(0,mid-12,e*(w*.39+2),6,9,3,'ribbon',copper);
    }else if(role==='utility'){
      for(const j of [-1,0,1]){
        const u=e*w*.39,v=j*3;
        f('cyl',u,floor+6,v,2,H*.72,2,'plain',j?steel:copper,{seed:.31});
        for(let k=12;k<H*.7;k+=14)box(u,k,v,2.4,.48,2.4,'ribs',lime);
      }
    }else{
      for(let j=-2;j<=2;j++){
        const u=(reach-5)*j/2;
        box(u,mid+1.94,e*(reach-5),reach*.44,4.46,9,'office',j%2?copper:lime);
        box(u,mid+3,e*(reach-.42),reach*.32,.8,.18,'glow',j%2?amber:lamp);
      }
    }
  }
}

export function rainCourt(kit,X,Z,R,rim){
  const {frame,caveRoads,light}=kit, y=caveGround(X,Z), radius=R*.26;
  const strands=[];
  // Collectors face the real shaft wall. Leave a dry central walk and
  // reject every pad that intrudes into a reserved carriageway.
  for(let i=0;i<24&&strands.length<3;i++){
    const a=(i*7%24)*tau/24, x=X+Math.cos(a)*radius,z=Z+Math.sin(a)*radius;
    if(caveRoads.overlaps(x,z,0,8,8,1)||strands.some(([u,v])=>Math.hypot(u-x,v-z)<10))continue;
    const f=frame(x,z,0), h=rim-y;
    const b=(u,v,t,w,H,d,m,c)=>f('box',u,y+t,v,w,H,d,m,c,{seed:m==='glow'?2:.52});
    b(0,0,0,7,1.15,7,'stone',lime);
    b(0,0,1.15,6.65,.06,6.65,'water',[.02,.1,.13]);
    for(const e of [-1,1]){
      b(e*3.37,0,1.15,.25,.24,7,'ribs',copper);
      b(0,e*3.37,1.15,6.5,.24,.25,'ribs',copper);
      b(e*1.12,0,1.21,.15,h-1.21,.15,'plain',steel);
    }
    b(0,0,1.21,.38,h-1.21,.38,'glow',[.09,.37,.48]);
    for(let j=3;j<h-1;j+=6)b(0,0,j,2.5,.21,.53,'ribs',copper);
    const len=R*.62-radius+2;
    f('box',Math.cos(a)*len/2,rim-.58,Math.sin(a)*len/2,len,.72,2.8,'ribs',steel,{turn:-a,seed:.4});
    strands.push([x,z]);
  }
  light(X,y+18,Z,R*.68,[.75,.9,1],510,{soft:80});
  return strands;
}

// Select straight lengths along the harbour cut. The inner edge of each
// pontoon leaves the middle of the channel free for passing craft.
export function ferrySteps(kit,run,half){
  const {frame,caveRoads,sections,light}=kit;
  let chain=0, next=160;
  for(let i=1;i<run.length-1;i++){
    const [x,z]=run[i],a=run[i-1],b=run[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    chain+=Math.hypot(x-a[0],z-a[1]);
    if(chain<next||l<1||z>2890)continue;
    const side=sections.ferries.length%2?1:-1;
    const X=x+side*half*dz/l,Z=z-side*half*dx/l, angle=Math.atan2(-dz,dx);
    if(caveRoads.overlaps(X,Z,angle,26,3.2,.45)||caveRoads.overlaps(x,z,angle,32,half*2,1))continue;
    const f=frame(X,Z,angle), y=caveGround(X,Z);
    function part(u,h,v,w,H,d,c,m='stone'){
      f('box',u,y+h,v*side,w,H,d,m,c,{seed:m==='glow'?2:.49});
    }
    // The existing quay is 3.2 wide and stands 1.7 above floor.
    for(let j=0;j<5;j++){
      const top=1.7-.16*(j+1);
      part(4,0,1.85+.5*j,5.8,top,.512,lime);
      part(4,top-.055,2.08+.5*j,5.8,.055,.04,copper);
    }
    part(0,.43,7.28,21,.47,6.39,steel,'paving');
    for(let u=-10;u<=10;u+=2)part(u,.9,7.28,.09,.025,6.2,copper);
    for(const u of [-9,-2]){
      for(const v of [5,9.5])part(u,0,v,.56,4.7,.56,copper,'ribs');
      part(u,4.7,7.25,1,1.8,6,lime);
      part(u,5.45,7.25,1.1,.31,6.1,amber,'glow');
    }
    part(-5.5,4.7,7.25,7,.49,5.9,steel,'ribs');
    part(-5.5,4.4,7.25,6.2,.21,.32,amber,'glow');
    part(-5.5,.91,5.46,5,.57,.71,lime);
    part(-5.5,1.48,5.16,5,.76,.18,copper);
    // A moored harbour launch, with a clear gangway to the landing.
    part(2,.36,13.8,16,.62,5.2,steel,'hull');
    part(2,.98,13.8,15,.19,4.8,lime);
    part(-1,1.17,14,7,2.55,3.95,copper,'ribbon');
    part(-1,2.32,14,7.18,.64,4,amber,'glow');
    part(-1,3.72,14,7.6,.32,4.4,lime);
    part(4,.88,10.98,2,.16,1.12,lime,'paving');
    light(X,y+5,Z,18,amber,67,{soft:14});
    const coord=(u,h,v)=>{const [x,z]=f.at(u,v*side);return [x,y+h,z]};
    const path=[coord(4,1.7,.5),coord(4,1.7,1.5),coord(4,.9,4.1),coord(4,.9,9.8),coord(4,1.17,11.85),coord(4,1.17,13)];
    sections.ferries.push({path,chain});
    next=chain+200;
  }
}
