import {lay,MESH} from '../meshes.js';

// The Maple Basin survey is measured from the north street of City block 23.
// West and north are beside the lower walk. The eastern bank rises to the
// lookout above the lake. The city's existing ground plane stays continuous.
const X=550,Z=6816;
const {sin,cos,PI,hypot,ceil,min,max}=Math;
const world=([x,z])=>[x+X,z+Z];
const local=([x,z])=>[x-X,z-Z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const len=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
const left=(a,b)=>[(a[1]-b[1])/len(a,b),(b[0]-a[0])/len(a,b)];
const offset=([x,z],v,d)=>[x+v[0]*d,z+v[1]*d];
const red=[.356,.041,.026],ash=[.294,.337,.353],pearl=[.60,.625,.598];
const coal=[.042,.054,.058],slate=[.16,.177,.18],teak=[.212,.125,.074];

function quad(faces,P){
  const [a,b,c]=P,u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const length=hypot(...n);
  faces.push({P,N:Array(4).fill(n.map(q=>q/length))});
}

function bridge({y,flip,site,put},walk){
  // Fillets keep long straight spans where the frames stand. Both sides of
  // the deck and every rail interpolate the same sections, even in the turn.
  const p=[[17.75,140],[27,140],[44,140]];
  function turn(b,c){
    const a=p.at(-1);
    for(let i=1;i<=12;i++){
      const t=i/12;
      p.push(mix(mix(a,b,t),mix(b,c,t),t));
    }
  }
  turn([55,140],[49,131]);
  p.push([39,116]);
  turn([34,108.5],[42,104.25]);
  p.push([56,96.8125],[66,91.5]);
  site.route(p.map(world),4.4);
  walk.push([p,4.4]);
  const section=p.map((q,i)=>{
    const a=left(p[max(0,i-1)],p[max(1,i)]),b=left(p[min(i,p.length-2)],p[min(p.length-1,i+1)]);
    const f=1+a[0]*b[0]+a[1]*b[1];
    return {q,n:[(a[0]+b[0])/f,(a[1]+b[1])/f],h:i&&i<p.length-1 ? .51:.065};
  });
  const parts={
    Deck:['wood',teak,245], Board:['wood',[.17,.109,.08],245],
    Girder:['metal',slate,620], Rail:['metal',red,620], Grey:['metal',ash,420],
    Fin:['metal',red,145], Silver:['metal',ash,145], Arch:['metal',pearl,620],
    Soffit:['glow',[1,.744,.421],245],
  };
  const batches={};
  // Normalise to the actual bounds. One local mesh per material and range
  // avoids thousands of individual placements for the pickets and boards.
  function face(key,...corners){
    if(!MESH['maple'+key])quad(batches[key]??=[],corners.map(([x,h,z])=>[(x-48)/76,h/6,(z-112)/66]));
  }
  function member(key,A,B,sidesOnly=false){
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(key,A[i],B[i],B[j],A[j]);
    }
    if(!sidesOnly){
      face(key,...A);
      face(key,...B.slice().reverse());
    }
  }
  let station=0,pier=11;
  for(let i=1;i<section.length;i++){
    const a=section[i-1],b=section[i],d=len(a.q,b.q),end=i===section.length-1;
    function pt(t,u,v=0){
      const [x,z]=mix(offset(a.q,a.n,u),offset(b.q,b.n,u),t);
      return [x,a.h+t*(b.h-a.h)+v,z];
    }
    const pad=[pt(0,-2.2),pt(0,2.2),pt(1,2.2),pt(1,-2.2)];
    flip('parkSlate',...pad.map(([x,h,z])=>[x+X,y+h,z+Z]));
    const count=ceil(d/.225);
    for(let k=0;k<count;k++){
      const s=(k+.026)/count,t=(k+.974)/count;
      face(k%5?'Deck':'Board',pt(s,-2.19,.018),pt(s,2.19,.018),pt(t,2.19,.018),pt(t,-2.19,.018));
    }
    for(const side of [-1,1]){
      function rail(key,centre,w,v,h){
        const u=centre*side;
        const rect=t=>[pt(t,u-w/2,v),pt(t,u+w/2,v),pt(t,u+w/2,v+h),pt(t,u-w/2,v+h)];
        member(key,rect(0),rect(1),i!==1&&!end);
      }
      const grey=i===1||i>=section.length-2;
      rail('Girder',2.106,.184,-.254,.26);
      rail('Girder',1.32,.32,-.377,.31);
      rail(grey?'Grey':'Rail',2.09,.095,.025,.088);
      rail(grey?'Grey':'Rail',2.09,.13,1.102,.063);
      // Canted blades disappear separately from the continuous handrails.
      const n=ceil(len(offset(a.q,a.n,side*2.09),offset(b.q,b.n,side*2.09))/.175);
      for(let j=0;j<n;j++){
        const mid=(j+.5)/n,half=(j%10 ? .104:.19)/n;
        const fin=(u,v)=>[pt(mid-half,u-.024,v),pt(mid+half,u-.024,v),
          pt(mid+half,u+.024,v),pt(mid-half,u+.024,v)];
        member(grey?'Silver':'Fin',fin(side*2.075,.104),fin(side*2.105,1.112),true);
      }
    }
    while(pier<station+d){
      for(const side of [-1,1]){
        const [x,h,z]=pt((pier-station)/d,1.32*side);
        put('cyl',X+x,y-.064,Z+z,.66,h-.18,.66,'stone',[.31,.30,.28],{seed:.51,near:420});
      }
      pier+=8;
    }
    station+=d;
  }
  // A silver arcade at the water's west entrance. Successive portals lean
  // into the turn. The distant tips rise above the rail from across the bay.
  for(let j=0;j<7;j++){
    const x=27+j*2.32,h=4.75+.76*sin(.53*j),rake=.74+j*.084;
    for(const s of [-1,1]){
      const ring=(u,v,w,h)=>[[u-w,.51+h,140+s*v-.069],[u+w,.51+h,140+s*v-.069],
        [u+w,.51+h,140+s*v+.069],[u-w,.51+h,140+s*v+.069]];
      member('Arch',ring(x,2.185,.118,-.17),ring(x+rake,1.23,.078,h),false);
    }
    const cap=dz=>[[x+rake-.08,.51+h-.085,140+dz],[x+rake-.08,.51+h+.063,140+dz],
      [x+rake+.08,.51+h+.063,140+dz],[x+rake+.08,.51+h-.085,140+dz]];
    member('Arch',cap(-1.307),cap(1.307));
    const light=.51+h-.094;
    face('Soffit',[x+rake-.05,light,139.11],[x+rake+.05,light,139.11],
      [x+rake+.05,light,140.89],[x+rake-.05,light,140.89]);
  }
  for(const [key,[material,color,near]] of Object.entries(parts)){
    const id='maple'+key;
    if(!MESH[id])lay(id,batches[key]);
    put(id,X+48,y,Z+112,76,6,66,material,color,{seed:.47,near});
  }
}

// A fan of turf steps on the inside of the bend. The ends taper into both
// paths and the back rolls down towards the street. Each lip is a seat.
function terraces({flip,y,kit,put}){
  const n=26,stone=[];
  const point=(j,r,h=0)=>{
    const t=.11+1.31*j/n;
    return [X+105-r*cos(t),y+h*min(1,j/5,(n-j)/5),Z+87+r*sin(t)];
  };
  const localStone=([x,h,z])=>[(x-X-87)/36,(h-y)/2.3,(z-Z-105)/36];
  for(let j=0;j<n;j++){
    for(let k=0;k<6;k++){
      const r=32-k*2,h=(k+1)*.353;
      const a=point(j,r,h),b=point(j+1,r,h);
      flip('grass',a,b,point(j+1,r-2,h),point(j,r-2,h));
      // Continuous stone nosing. Follow the slope at both ends so that the
      // riser has no exposed corners where it meets the descending turf.
      if(!MESH.mapleSeats){
        const edge=(i,rise,dr=.145)=>{
          const p=point(i,r+dr,rise);
          p[1]+=rise===h ? .019:-.035;
          return localStone(p);
        };
        const A=edge(j,h),B=edge(j+1,h),C=edge(j+1,h,-.145),D=edge(j,h,-.145);
        quad(stone,[edge(j,h-.353),edge(j+1,h-.353),B,A]);
        quad(stone,[A,B,C,D]);
        quad(stone,[D,C,edge(j+1,h-.03,-.145),edge(j,h-.03,-.145)]);
      }
      if(j>=5&&j<n-5&&k%2===0){
        const angle=-Math.atan2(b[2]-a[2],b[0]-a[0]),l=hypot(a[0]-b[0],a[2]-b[2]);
        const seat=kit.frame((a[0]+b[0])/2,y,(a[2]+b[2])/2,angle);
        seat(0,h+.019,0,l-.022,.055,.451,'wood',teak,235);
      }
    }
    flip('grass',point(j,20,2.118),point(j+1,20,2.118),point(j+1,12,-.035),point(j,12,-.035));
  }
  if(!MESH.mapleSeats)lay('mapleSeats',stone);
  put('mapleSeats',X+87,y,Z+105,36,2.3,36,'stone',[.357,.331,.284],{near:620,seed:.53});
}

function pavilion({site,kit,y}){
  // Dark water-facing glazing recessed under a pale floating roof. The
  // ellipse is wider than the visitor room, leaving a sheltered colonnade.
  const x=X+99,z=Z+43,angle=-.47,f=kit.frame(x,y,z,angle);
  site.panel(x,z,36,21,angle,'parkStone',.044);
  f(0,.044,0,29,.112,15,'stone',slate,450,'cyl');
  f(0,.15,0,23.4,3.91,10.65,'office',[.054,.13,.148],575,'cyl');
  f(0,3.99,0,30.4,.22,17.2,'wood',teak,580,'cyl');
  f(0,4.21,0,30.6,.331,17.4,'metal',pearl,610,'cyl');
  f(0,4.541,0,28.8,.035,15.9,'metal',slate,420,'cyl');
  f(-1.8,4.56,0,17.6,.465,6.6,'office',[.078,.19,.207],425,'cyl');
  f(-1.8,5.025,0,17.9,.106,6.9,'metal',ash,440,'cyl');
  for(let i=0;i<56;i++){
    const t=i*2*PI/56,a=Math.atan2(5.37*sin(t),11.76*cos(t));
    f(11.72*sin(t),.153,5.37*cos(t),.099,3.873,.149,'metal',coal,237,'box',.47,a);
    if(i>4&&i<52)f(12*sin(t),.15,5.55*cos(t),.128,3.814,.361,'wood',teak,243,'box',.47,a+.25);
    if(i%7===3)f(13.8*sin(t),.1,7*cos(t),.276,4,.276,'metal',ash,415,'cyl');
  }
  f(0,.143,5.318,3.64,3.418,.335,'metal',coal,248);
  f(0,.18,5.514,3.21,2.723,.048,'office',[.12,.24,.25],238);
  f(0,2.959,5.513,3.29,.48,.075,'shopSign',[.021,.11,.098],145,'box',59);
  f(0,.15,5.57,.078,2.81,.053,'metal',coal,145);
  for(const s of [-1,1])f(s*.177,1.047,5.577,.054,.78,.076,'brass',[.448,.31,.115],74);
  for(const side of [-1,1]){
    const p=world([99+side*14.5*cos(angle)+7.76*sin(angle),43-side*14.5*sin(angle)+7.76*cos(angle)]);
    kit.bed(p[0],y+.045,p[1],angle,4.73,1.25);
  }
}

export function maplePark(context){
  const {c,y,site,flip,places}=context;
  c.publicPark.name='Maple Basin';
  places.push(['Maple Basin',X+48,Z+111]);
  const walk=[],gate=(e,t)=>local(site.gate(e,t));
  const path=(anchors,width,mat='parkStone',dy=mat==='parkBrick' ? .022:.032,closed=false)=>{
    const points=site.curve(anchors,7,closed);
    walk.push([points,width]);
    site.path(points.map(world),width,mat,dy);
    return points;
  };

  // The re-entrant shoreline is star-shaped around the lower bend of the
  // walk. A fan keeps its two lobes as one uninterrupted water surface.
  const water=site.curve([[38,56],[55,52],[65,63],[63,88],[67,110],[86,126],[104,140],[111,157],
    [98,171],[72,169],[47,160],[29,150],[23,137],[29,113],[26,100],[30,87]],8,true);
  const wet=([x,z])=>[x+X,y+.034,z+Z];
  for(let i=1;i<water.length;i++){
    const q=wet(water[i]);
    flip('pond',wet([50,113]),wet(water[i-1]),q,q);
  }
  site.strip(water.map(world),1.06,'shore',.046,-.43);
  c.publicPark.water=[water.map(world)];

  const ring=path([[14,140],[13,112],[18,87],[24,55],[46,37],[71,46],[79,63],[82,83],
    [98,85],[110,100],[114,120],[122,142],[121,166],[103,184],[72,181],[37,170]],4.7,'parkStone',.036,true);
  for(const s of [-1,1])site.strip(ring.map(world),.26,'parkSlate',.045,s*2.2);
  path([gate(0,.36),[14,140]],6.6,'parkBrick');
  path([gate(0,.754),[24,55]],4.8);
  path([gate(1,.19),[23,16],[33,29],[46,37]],4.6);
  path([gate(1,.87),[112,15],[117,35],[115,55],[109,61],[99,62],[79,63]],6.6,'parkBrick');
  path([gate(2,.304),[119,66],[99,62]],5.8);
  path([gate(2,.549),[114,120]],5.8,'parkBrick');
  path([gate(2,.863),[118,189],[103,184]],3.8);
  path([gate(3,.29),[103,203],[103,184]],5.4);
  path([gate(3,.843),[26,200],[37,170]],4.3,'parkBrick');
  path([[26,200],[46,198],[68,201],[87,199],[103,184]],3.35,'parkSand',.027);
  path([[23,16],[45,18],[68,27],[87,26],[112,15]],3.5,'parkSand',.027);
  path([[82,83],[69,89.9],[69,98],[74,110],[87,120],[99,125],[114,120]],3.75,'parkSand',.039);
  site.pave([[87,58],[94,48],[111,57],[110,63],[96,65]].map(world),'parkStone',.04);
  path([[99,62],[95,56],[94,52]],4.5,'parkStone',.04);
  site.panel(X+14,Z+140,10,10,.21,'parkStone',.054);
  site.panel(X+74,Z+87.25,19,7.6,.488,'parkStone',.054);
  bridge(context,walk);
  terraces(context);
  pavilion(context);
  planting(context,walk,water,ring);
  site.view('mapleair','Maple Basin from above',X+66,y,Z+109,80,68,48,222);
  site.view('redbridge','Vermilion walk',X+51.7,y+2.44,Z+134,102,4,66);
  site.view('maplearch','Silver arcade',X+21,y+1.89,Z+140,-90,-3,57);
  site.view('maplestep','Lakeside terraces',X+99,y+4.15,Z+106,106,12,68);
}

// One inflorescence shared by both sides of the terraces. Five open cups
// face out of the hedge. The outer petals curl down towards the foliage.
function azalea(){
  if(MESH.mapleAzalea)return;
  const faces=[];
  for(let i=0;i<5;i++){
    const a=i*2.4,r=i ? .31:0,h=i ? .47+.16*sin(8*a):.72;
    const petal=(t,w,b)=>[r*sin(a)+w*sin(t),h+b-(i?w*cos(t-a)*.65:0),r*cos(a)+w*cos(t)];
    for(let j=0;j<5;j++){
      const t=a+j*2*PI/5;
      quad(faces,[petal(t,.007,0),petal(t-.67,.122,.102),petal(t,.164,.151),petal(t+.67,.122,.102)]);
    }
  }
  lay('mapleAzalea',faces);
}

function planting({y,kit,put,site,flip,c},walk,water,ring){
  azalea();
  let state=228701;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const cast=(mesh,[x,z],h,w,t,mat,color,near,rot=random()*PI*2)=>
    put(mesh,x+X,y+h,z+Z,w,t,w,mat,color,{near,rot,seed:random()});
  function nearPath([x,z],extra){
    for(const [p,w] of walk)for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],u=b[0]-a[0],v=b[1]-a[1],dx=x-a[0],dz=z-a[1];
      const t=min(1,max(0,(u*dx+v*dz)/(u*u+v*v)));
      if((dx-u*t)**2+(dz-v*t)**2<(w/2+extra)**2)return true;
    }
    return false;
  }
  function inWater([x,z]){
    let inside=false;
    for(let i=1;i<water.length;i++){
      const a=water[i-1],b=water[i];
      if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))inside=!inside;
    }
    return inside;
  }
  // Contour the banks independently of the sidewalk and path network.
  // The same profile grounds the vegetation. The western berm screens
  // the traffic from the low boardwalk and carries the tallest canopy.
  const banks=[[8,33,9,16,2.55],[47,8.4,20,6.4,1.9],[47,45,9,4,1.3],
    [8,80,7.4,20,3.1],[20,116,4.4,16,1.66],[6,119,3.35,12,1.2],[26,74,3,10,1.4],
    [13,174,8,21,3.15],[54,186,13,5.7,2.3],[68,210,23,6,1.78],[120,203,10,9,1.63],
    [130,150,4.3,19,1.81],[122,93,8.5,17,3.3],[125,36,3.7,14,1.42]];
  const mound=(r,h)=>h*(1-r*r)**2;
  function elevation([x,z]){
    let h=0;
    for(const [u,v,w,d,t] of banks){
      const r=hypot((x-u)/w,(z-v)/d);
      if(r<1)h=max(h,mound(r,t));
    }
    return h;
  }
  for(const [x,z,w,d,h] of banks){
    const pt=(j,k)=>{
      const a=j*PI/10,r=k/6;
      return [X+x+w*cos(a)*r,y+mound(r,h)-.033,Z+z+d*sin(a)*r];
    };
    for(let j=0;j<20;j++)for(let k=1;k<=6;k++){
      const end=pt(j+1,k-1);
      flip('grass',pt(j,k),pt(j+1,k),end,k===1?end:pt(j,k-1));
    }
  }

  // The seats sit just outside the clear path on short basalt landing pads.
  const pause=[];
  for(let i=2;i<ring.length-1;i+=4){
    const n=left(ring[i-1],ring[i+1]),p=offset(ring[i],n,-3.04);
    if(nearPath(p,.36)||elevation(p)>.02||inWater(p))continue;
    const [x,z]=world(p),a=Math.atan2(n[0],n[1]);
    if(i%8===2){
      site.panel(x,z,3.76,2.19,a,'parkSlate',.04);
      kit.bench(x,y+.04,z,a,2.76);
    }else kit.lamp(x,y,z);
    pause.push(p);
  }
  for(const [x,z,a] of [[9,144.7,PI],[72,58,-.76],[107,66,PI],[97,188,1.39]]){
    site.panel(X+x,Z+z,2.1,1.65,a,'parkStone',.036);
    kit.sign(X+x,y+.036,Z+z,a);
    pause.push([x,z]);
  }
  // A little refuge under the hairpin, fringed by emergent grass.
  const island=site.curve([[34,130],[37,127],[42,130],[43,133],[40,135],[35,134]],5,true);
  site.pave(island.map(world),'parkBed',.13);
  site.strip(island.map(world),.78,'shore',.14);
  kit.tree(X+38,y+.13,Z+131,6.5,5.4);
  for(const [outline,sign] of [[water,-1],[island,1]]){
    for(let i=1;i<outline.length;i++){
      const a=outline[i-1],b=outline[i],n=left(a,b);
      const q=offset(a,n,sign*.4);
      if(nearPath(q,1.68))continue;
      if(outline===water&&sin(a[0]*.195+a[1]*.07)<-.1)continue;
      if(MESH.lakeBankStone){
        const w=.58+random()*.88;
        cast('lakeBankStone',q,-.11,w,.21+w*.33,'stone',[.172,.161,.126],620);
      }
      for(let j=0;j<3;j++){
        const p=offset(mix(a,b,random()),n,sign*(.59+random()*1.13));
        const fern=random()>.56;
        cast(fern?'bankFern':'wildOats',p,outline===water?0:.13,1.2+random()*.62,.53+random()*.87,
          'leaf',fern?[.049,.143,.052]:[.134,.201,.045],145);
      }
    }
  }

  // Drifts of clipped evergreen and carmine flowers follow the two sides
  // of the grass seats, with an uninterrupted sightline down the centre.
  for(const t of [.082,1.462]){
    for(let i=0;i<20;i++){
      const r=14.5+i*.876,a=t+.018*sin(i*2.57);
      const p=[105-r*cos(a),87+r*sin(a)];
      if(nearPath(p,1))continue;
      cast('parkBush',p,-.072,1.77,.85+random()*.67,'leaf',
        i%4?[.034,.096,.028]:[.082,.165,.034],245);
      if(i%7>3)continue;
      for(let j=0;j<3;j++){
        const q=[p[0]+.57*random()-.285,p[1]+.57*random()-.285];
        cast('mapleAzalea',q,.62+random()*.21,.49,.33+random()*.4,'leaf',
          j?[.322,.017,.036]:[.476,.061,.093],145);
      }
    }
  }

  // Smaller pockets climb the sloping ends beside the timber seats.
  for(const t of [.308,1.222])for(let k=0;k<6;k++){
    const h=(k+1)*.353*.785;
    for(const dr of [-.39,.39]){
      const p=[105-(31-2*k+dr)*cos(t),87+(31-2*k+dr)*sin(t)];
      cast('parkBush',p,h-.21,1.61,1.06,'leaf',[.045,.113,.027],245);
      for(let i=0;i<3;i++)cast('mapleAzalea',[p[0]+.57*random()-.285,p[1]+.57*random()-.285],h+.323+random()*.135,
        .49,.48,'leaf',i===1?[.427,.049,.074]:[.22,.019,.036],145);
    }
  }
  const trunks=[];
  function tree(x,z,h,autumn=false){
    const p=[x,z];
    if(x<.032*z-.9||x>127+.032*z||z<3.5||z>215.5||inWater(p)||nearPath(p,1.78)||
       x>77&&x<120&&z>24&&z<60||x>65&&x<108&&z>87&&z<122||
       pause.some(q=>len(p,q)<3.1)||trunks.some(q=>len(p,q)<4.58))return;
    const ground=elevation(p),w=h*(.75+.192*random());
    if(autumn){
      cast('leaf',p,ground-.16,w,h,'leaf',random()<.5?[.228,.066,.019]:[.27,.123,.032],1550);
      c.furniture.trees.push([X+x,Z+z,h,w]);
    }else kit.tree(X+x,y+ground-.14,Z+z,h,w);
    trunks.push(p);
    if(random()<.5)return;
    for(let j=0;j<4;j++){
      const a=j*1.405,r=.67+random()*1.44,q=[x+cos(a)*r,z+sin(a)*r];
      if(nearPath(q,.83)||inWater(q))continue;
      cast('parkBush',q,elevation(q)-.17,1.45+random()*1.44,.73+random()*.85,'leaf',
        j===0&&autumn?[.154,.044,.026]:[.045,.119,.033],245);
    }
  }
  // Regular upper street trees, loose lower groves, and deliberate breaks
  // towards the skyline at the room and the southeast picnic lawn.
  for(let z=7;z<217;z+=7.2){
    tree(3+.032*z,z,10+random()*3,z<51);
    tree(125.5+.032*z,z,9+random()*4);
  }
  for(let x=7;x<126;x+=7.24){
    tree(x,6,8.77+random()*4);
    tree(x+4,212,9.24+random()*4,x>72);
  }
  for(const [x,z,w,d] of [...banks,[15,19,15,18],[32,70,19,15],[63,37,19,14],
    [14,110,14,26],[79,73,16,14],[100,73,15,11],[102,131,16,9],[109,174,15,11],
    [57,169,16,13],[25,165,23,21],[52,203,25,10],[75,53,8,8],[22,130,6,14],
    [111,159,7,18],[97,203,7,6],[36,192,8,11]]){
    for(let i=0;i<56;i++){
      const a=random()*PI*2,r=Math.sqrt(random());
      tree(x+cos(a)*r*w,z+sin(a)*r*d,7.04+random()*5.94,random()<.22);
    }
  }
}
