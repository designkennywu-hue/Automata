// Three pedestrian districts in the fixed City plan. Local axes follow
// the podium fronts. All dimensions are metres. The event square borrows
// the crossing geometry and paired shade trees of Xiangti Avenue in Taipei.
import {area,cut,edges,holds,round} from '../fabric.js';

const {sin,cos,abs,atan2,hypot,min,max,PI}=Math;
const tau=2*PI;
const charcoal=[.036,.045,.046],bronze=[.29,.155,.062],stone=[.48,.46,.423],
  ivory=[.76,.715,.57],cedar=[.276,.125,.056],crimson=[.57,.016,.018],lamp=[1,.72,.39];
const length=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const frame=(x,z,a)=>{
  const ca=cos(a),sa=sin(a);
  return {
    at:([u,v])=>[x+ca*u+sa*v,z-sa*u+ca*v],
    local:([X,Z])=>[(X-x)*ca-(Z-z)*sa,(X-x)*sa+(Z-z)*ca]
  };
};
const along=(a,b)=>-atan2(b[1]-a[1],b[0]-a[0]);
function boxPoly(x,z,w,d,a=0){
  const {at}=frame(x,z,a);
  return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(at);
}
const surfaces={parkStone:.022,parkSand:.027,parkSlate:.032,parkBrick:.037,parkBed:.042};

export function towerPlazas({c,y,towers,put,drape,places,free,kit}){
  const id=c.k,angle=id===3?-.889:id===4?.916:0;
  const {at,local}=frame(c.m[0],c.m[1],angle);
  const lot=c.lot.map(local),sides=edges(lot);
  const pads=towers.map(([x,z,a,w,d])=>{
    const [u,v]=local([x,z]);
    return {u,v,w,d,...frame(u,v,a-angle)};
  });
  const district=c.towerPlaza={gates:[],paths:[],trees:[],fixtures:[],pads:towers};
  const clipped=q=>{
    for(const e of sides){
      q=cut(q,...e.a,...e.in);
      if(q.length<3)return [];
    }
    return q;
  };
  const surfacesHere=[];
  function pave(n,poly){
    const q=clipped(poly);
    if(q.length<3||area(q)<.001)return;
    drape(n,q.map(at),()=>y,surfaces[n],24);
    surfacesHere.push([q,surfaces[n]]);
  }
  const panel=(n,...args)=>pave(n,boxPoly(...args));
  const between=(n,p,q,w,extra=0)=>{
    const L=length(p,q);
    if(L>.01)panel(n,(p[0]+q[0])/2,(p[1]+q[1])/2,L+extra,w,along(p,q));
  };
  const padDistance=p=>min(...pads.map(({local,w,d})=>{
    const [a,b]=local(p);
    const u=abs(a)-w/2,v=abs(b)-d/2;
    return hypot(max(u,0),max(v,0))+min(0,max(u,v));
  }));
  function level(p){
    if(padDistance(p)<.001)return y+.07;
    let dy=0;
    for(const [q,h] of surfacesHere)if(h>dy&&holds(q,...p))dy=h;
    return y+dy;
  }
  // Meet the actual perimeter pavement. The extra half-width is clipped
  // against the parcel so angled thresholds never stick into the road.
  function gate(u,v,dx,dz){
    let distance=Infinity;
    for(const e of sides){
      const rate=dx*e.in[0]+dz*e.in[1];
      if(rate<-.00001)distance=min(distance,((e.a[0]-u)*e.in[0]+(e.a[1]-v)*e.in[1])/rate);
    }
    const p=[u+distance*dx,v+distance*dz];
    district.gates.push(at(p));return p;
  }
  function walk(points,width,material='parkStone',margin=0){
    district.paths.push({points:points.map(at),width});
    const span=width+2*margin;
    for(let i=1;i<points.length;i++)between(material,points[i-1],points[i],span,span*.2);
    for(const p of points.slice(1,-1))pave(material,round(...p,span*.5,16));
    if(margin>0)for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],g=along(p,q);
      for(const sign of [-1,1]){
        const b=sign*(width/2+.07),offset=([x,z])=>[x+sin(g)*b,z+cos(g)*b];
        between('parkSlate',offset(p),offset(q),.16);
      }
      // Flush transverse bands give a sense of distance at walking height.
      const bays=Math.round(length(p,q)/13);
      for(let j=1;j<bays;j++){
        const t=j/bays;
        panel('parkSlate',p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,.13,width,g);
      }
    }
  }
  function tie(i,point,width){
    // Bridge the lawn up to a projecting apron. The apron hides 35 cm.
    const pad=pads[i],[dx,dz]=pad.local(point);
    const p=pad.at([max(.35-pad.w/2,min(pad.w/2-.35,dx)),max(.35-pad.d/2,min(pad.d/2-.35,dz))]);
    if(length(p,point)>.3)walk([point,p],width);
  }
  let state=44793+id*127;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  function anchor(kind,p,w,d,a=0){
    const [x,z]=at(p);district.fixtures.push({kind,x,z,a:a+angle,w,d});
  }
  function view(name,p,target){
    const [x,z]=at(p),[tx,tz]=at(target);
    district.view={x,y:level(p)+1.64,z,tx,tz};
    district.name=name;
    places.push([name,x,z]);
  }
  // Keep planted edges outside the clear route. Local placement groups
  // use their own random stream and leave the district generator untouched.
  const roots=[];
  function tree(p,h,w){
    // On the compact gallery block a few tree grilles straddle the
    // 70 mm podium lip. Seat them above the paving, outside the building.
    const pad=padDistance(p);
    if(!holds(lot,...p)||pad<(id===11?-2.8:.95)||roots.some(q=>length(p,q)<4.45))return;
    const [x,z]=at(p);if(!free(x,z,1.05))return;
    const Y=level(p);
    if(pad<.95){
      put('box',x,y-.02,z,1.98,.114,1.98,'metal',charcoal,{rot:angle,near:245,seed:.4});
      put('box',x,y+.094,z,1.7,.01,1.7,'plain',[.081,.051,.028],{rot:angle,near:245,seed:.4});
    }else if(Y>y+.001){
      panel('parkSlate',...p,1.98,1.98);
      panel('parkBed',...p,1.70,1.70);
    }
    roots.push(p);district.trees.push([x,z,h,w]);
    kit.tree(x,pad<.95?y+.104:level(p),z,h,w);
  }
  function furnishing(kind,p,a=0,w=2.6,d=1.45){
    const {at:world}=frame(...p,a),[x,z]=at(p);
    const clear=kind==='bench'?.59:kind==='bed'?d:.48;
    if(!boxPoly(...p,w,clear,a).every(q=>holds(lot,...q))||!free(x,z,.6))return;
    if(kind==='bed'&&id!==11&&[-1,1].some(k=>padDistance(world([k*w/2,0]))<.4))return;
    anchor(kind,p,w,clear,a);
    kit[kind](x,level(p),z,angle+a,w,d);
  }
  const bench=(p,a,w=2.6)=>furnishing('bench',p,a,w);
  const bed=(p,a,w,d=1.45)=>furnishing('bed',p,a,w,d);
  const light=p=>furnishing('lamp',p,0,.25);
  const sign=(p,a)=>furnishing('sign',p,a,1);
  function group(p,a=0){
    const [x,z]=at(p),place=kit.frame(x,level(p),z,angle+a);
    return (u,v,b,w,h,d,mat,col,near=280,mesh='box',rot=0,seed=rand())=>
      place(u,b,v,w,h,d,mat,col,near,mesh,seed,rot);
  }
  // Two thin bronze returns, red enamel panels, a white stacked mark and
  // a light box. The pylon can be read from both ends of the avenue.
  function pylon(p,a,number){
    const m=group(p,a);
    anchor('pylon',p,1.4,.78,a);
    m(0,0,-.04,1.4,.32,.78,'stone',stone);
    m(0,0,.28,1.1,7.85,.42,'metal',charcoal,570);
    for(const s of [-1,1]){
      m(0,s*.222,.48,1.04,7.54,.044,'metal',crimson,570);
      m(s*.56,0,.32,.04,7.75,.49,'brass',bronze,260);
      const face=s*.249;
      for(let i=0;i<3;i++)m(0,face,7.16-i*.25,.66-.12*i,.09,.024,'plain',ivory,190);
      m(0,face,1.05,.78,1.18,.024,'plain',ivory,125);
      m(0,s*.272,1.95,.76,.19,.024,'shopSign',charcoal,140,'box',0,59);
      m(0,s*.272,1.18,.64,.69,.024,'plain',[.115,.225,.128],90);
      for(const i of [-1,1])m(i*.115,s*.293,1.24,.05,.56,.022,'plain',ivory,65);
      m(0,s*.293,1.6,.59,.044,.022,'plain',ivory,65);
      m(.118,s*.314,1.44,.093,.093,.022,'plain',crimson,65);
      m(0,face,4.41,.75,.036,.024,'plain',ivory,230);
      // Local district number on the underside of the route stripe.
      const segments=[[-.25,0,.075,.34],[.25,0,.075,.34],[-.25,-.42,.075,.34],[.25,-.42,.075,.34],[0,.21,.55,.07],[0,-.21,.55,.07],[0,-.63,.55,.07]];
      for(const i of number===1?[1,3]:number===2?[1,2,4,5,6]:[1,3,4,5,6]){
        const [u,b,w,h]=segments[i];m(s*u,face,3.79+b,w,h,.024,'plain',ivory,195);
      }
    }
    m(0,0,8.13,1.18,.06,.52,'metal',bronze,330);
  }
  // Clear-glazed shop fronts set behind a deep colonnade. The two bays
  // frame a sheltered through passage, with a planted parapet above.
  function arcade(p,a){
    const plan=frame(...p,a);
    const m=group(p,a);
    m(0,0,4.58,35.4,.54,10.3,'stone',stone,650);
    m(0,0,4.34,35,.24,10,'wood',cedar,540);
    m(0,4.92,4.53,35.3,.12,.24,'metal',charcoal,440);
    m(0,4.82,4.29,34.64,.046,.08,'glow',lamp,125);
    for(let j=0;j<7;j++){
      const u=(j-3)*5.6;
      if(!j||j===6||j===2||j===4)m(u,-4,0,.46,4.38,.46,'stone',stone,450);
      if(j===3)continue;
      m(u,4.22,-.03,.31,4.42,.31,'metal',charcoal,460);
      m(u,4.22,.01,.47,.62,.47,'stone',stone);
      m(u,4.22,3.96,.56,.4,.56,'metal',bronze,190);
    }
    for(let i=-20;i<=20;i++)m(i*.84,3.08,4.16,.075,.18,3.5,'metal',charcoal,155);
    for(const side of [-1,1]){
      const u=side*9.6;
      // Record only the solid frontage, leaving the central passage open.
      anchor('tea arcade',plan.at([u,-1.5]),13.9,5.84,a);
      // Keep the two inside bays open as a walk-up shop window.
      // Deep returns and the service counter read in silhouette at dusk.
      const label=side<0?45:33,ink=side<0?[.022,.088,.075]:[.27,.048,.023];
      const hatch=u-side*4.02;
      m(u,-2.34,-.035,13.9,4.43,4.13,'stone',charcoal,540);
      m(u+side*2.68,.39,-.035,8.54,4.43,1.33,'stone',charcoal,540);
      m(hatch,.39,3.04,5.36,1.36,1.33,'wood',cedar,540);
      m(hatch,-.24,.94,5.34,2.12,.14,'wood',cedar,240);
      m(hatch,.48,-.025,5.34,1.02,1.54,'ribs',ink,460);
      m(hatch,1.05,.995,5.44,.094,.91,'stone',stone,330);
      m(hatch,1.264,.87,5.26,.032,.025,'brass',bronze,165);
      m(hatch,-.135,2.06,2.28,.57,.072,'shopSign',charcoal,165,'box',0,side<0?52:53);
      m(hatch,1.09,2.91,5.32,.082,.17,'glow',lamp,165);
      for(const s of [-1,1]){
        m(hatch+s*1.89,.89,2.57,.025,.53,.025,'metal',charcoal,95);
        m(hatch+s*1.89,.89,2.43,.31,.15,.31,'brass',bronze,165,'octa');
        m(hatch+s*1.89,.89,2.405,.24,.04,.24,'glow',lamp,165,'octa');
        for(let j=0;j<3;j++){
          m(hatch+s*1.88,.02,1.22+j*.52,.95,.05,.37,'wood',ivory,95);
          m(hatch+s*1.88,.02,1.27+j*.52,.73,.28,.22,'metal',j%2?bronze:ink,95);
        }
      }
      // The counter has a payment screen and a stack of takeaway cups.
      m(hatch-side*.98,1.05,1.07,.14,.22,.15,'metal',charcoal,95);
      m(hatch-side*.98,1.05,1.29,.412,.26,.106,'metal',charcoal,95);
      for(let j=0;j<3;j++)m(hatch+side*(.86+j*.15),1,1.08,.115,.18+j*.06,.115,'china',ivory,95,'octa');
      for(let j=0;j<=2;j++){
        const b=u+side*j*2.68;
        m(b,1.1,.19,2.60,3,.12,'office',j===0?[.11,.17,.18]:[.17,.225,.24],350);
        m(b,1.2,.04,.064,3.24,.11,'metal',bronze,170);
        m(b-side*1.32,1.2,.04,.072,3.24,.11,'metal',bronze,170);
        if(j===0)for(const t of [-1,1])m(b+t*.18,1.29,.95,.035,.76,.06,'brass',bronze,95);
      }
      m(u,1.26,3.28,13.9,.74,.34,'wood',side<0?cedar:charcoal);
      m(u,1.48,3.34,13.7,.042,.15,'glow',lamp,225);
      m(u,1.49,3.42,2.18,.545,.095,'shopSign',ink,185,'box',0,label);
      m(u-side*5.55,3.34,2.45,.14,1.48,.54,'shopSign',ink,170,'box',0,label);
      m(u-side*5.55,3.34,3.93,.06,.42,.06,'brass',bronze,110);
      m(u,1.92,4.01,14,.12,2.04,'metal',bronze,260);
      for(const t of [-1,1])m(u+t*6.84,1.1,0,.25,4.25,.55,'ribs',stone);
      // Raised bands of planting on the roof, kept below tree height.
      const p0=plan.at([u,3.45]);
      const [x,z]=at(p0);kit.bed(x,level(p)+5.12,z,angle+a,13.7,2.1);
      for(const dx of [-4.2,0,4.2]){
        const [X,Z]=at(plan.at([u+dx,3.45]));
        kit.tree(X,level(p)+5.46,Z,3.1+rand()*.9,2.75);
      }
    }
  }
  function cafe(p,i){
    const m=group(p,0);
    anchor('cafe',p,3.8,3.8);
    m(0,0,-.02,.104,2.95,.104,'metal',charcoal,210);
    m(0,0,.68,1.28,.087,1.28,'wood',cedar,195,'octa');
    m(0,0,2.5,3.6,.64,3.6,'linen',i%3===0?[.32,.103,.046]:ivory,300,'spire',PI/8);
    m(0,0,3.08,.1,.16,.1,'brass',bronze,135,'octa');
    m(0,0,2.38,3.888,.124,3.888,'linen',i%3===0?[.23,.072,.033]:[.55,.52,.42],260,'octa',PI/8);
    for(let j=0;j<4;j++){
      const a=j*PI/2,x=sin(a),z=cos(a);
      for(const side of [-1,1])m(x+side*.19*z,z-side*.19*x,0,.041,.414,.39,'metal',charcoal,145,'box',a);
      m(x,z,.414,.51,.066,.5,'wood',cedar,145);
      m(x*1.22,z*1.22,.477,.5,.36,.057,'wood',cedar,145,'box',a);
    }
  }
  // A pair of cast loops on a stepped plinth, seen in silhouette from
  // the pedestrian corridor and almost edge-on from the quiet garden.
  function sculpture(p,a){
    const m=group(p,a);
    anchor('sculpture',p,7.3,5.1,a);
    m(0,0,-.03,7.3,.27,5.1,'stone',stone,430);
    m(0,0,.24,6.7,.24,4.47,'stone',charcoal,430);
    m(-.9,0,.48,4.79,5.48,.64,'metal',ivory,390,'ring',.64);
    m(1.1,.3,.48,3.42,3.93,.47,'brass',bronze,390,'ring',-.64);
  }
  function plantedLine(points,shift=0){
    for(let i=0;i<points.length;i++){
      const p=points[i],h=9.72+rand()*1.99+shift;
      tree(p,h,h*(.82+.13*rand()));
    }
  }
  // Group the outer planting around the trunk clusters. Leave the gaps
  // between them as continuous lawn and keep shrubs off paths and aprons.
  function grove(points){
    plantedLine(points,.32);
    for(const p of points)for(let i=0;i<6;i++){
      const a=rand()*tau,r=2+rand()*2.8;
      const q=[p[0]+cos(a)*r,p[1]+sin(a)*r];
      if(!holds(lot,...q)||padDistance(q)<2||level(q)>y)continue;
      const [x,z]=at(q);
      if(!free(x,z,1.05))continue;
      const w=1.48+rand()*1.13;
      put('parkBush',x,y-.04,z,w,.55+rand()*.37,w*.88,'leaf',i%3?[.036,.098,.041]:[.076,.139,.031],{rot:a,seed:rand(),near:145});
    }
  }
  function avenue(xs,v,offset,gaps=[]){
    for(const side of [-1,1]){
      const row=v+side*offset;
      plantedLine(xs.map(u=>[u,row]),.78);
      for(let i=0;i<xs.length-1;i++){
        if(xs[i+1]-xs[i]>13||gaps.some(([x,s])=>xs[i]<x&&xs[i+1]>x&&s===side))continue;
        const u=(xs[i]+xs[i+1])/2;
        if(i%4===1)light([u,row]);
        else if((i+(side>0?1:0))%3===0)bed([u,row],0,4.95,1.45);
        else bench([u,row],side<0?0:PI,3.1);
      }
    }
  }
  function patchwork(x,z,w,d){
    // Large square paving modules and dark inlay joints, with open space
    // in the middle for a stage, a street performance or a market.
    panel('parkStone',x,z,w,d);
    for(const side of [-1,1]){
      panel('parkSlate',x+side*(w/2-2),z,.25,d-4);
      panel('parkSlate',x,z+side*(d/2-2),w-4,.25);
    }
    const nx=Math.floor((w-4)/5),nz=Math.floor((d-4)/5);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x+(i-(nx-1)/2)*5,v=z+(j-(nz-1)/2)*5;
      const tint=rand();
      if(tint<.31)panel(tint<.055?'parkSlate':'parkSand',u,v,4.94,4.94);
      if((i+j)%3===0)panel('parkSlate',u-2.32,v-2.32,.3,.3);
    }
  }
  if(id===4){
    // A chain of four existing podiums frames the principal open square.
    // The clear centre of the avenue is 8 m, with flanking seating bays.
    const V=-26.7;
    walk([gate(0,V,-1,0),gate(0,V,1,0)],8,'parkStone',2.94);
    walk([gate(14,0,0,-1),[14,26]],7.4,'parkStone',2.3);
    walk([gate(0,26,-1,0),[57,26]],6.2,'parkStone',2.85);
    walk([[57,V],gate(57,0,0,1)],8,'parkStone',2.5);
    walk([[57,0],gate(57,0,1,0)],4);
    walk([gate(-87,0,0,-1),[-87,V],[-87,26]],4.8);
    walk([[57,56],[57,74],[39,92],[11,92],gate(11,92,0,1)],4.4,'parkSand');
    walk([[11,92],gate(11,92,-1,0)],4.4,'parkSand');
    for(const [i,p] of [[0,[64,V]],[1,[-41,V]],[2,[-28,V]],[3,[12,26]],[3,[11,92]],[0,[14,-62]],[1,[14,-62]],[2,[14,0]],[3,[57,58]]])tie(i,p,6.8);
    patchwork(54,-1,55,41);
    panel('parkStone',86,-1,23.3,43);
    panel('parkStone',22,-1,14,43);
    panel('parkStone',-99,-2,26,38);
    panel('parkSand',-86,-58,12,39);
    panel('parkSand',7,102,29,18);
    avenue([-108,-98,-78,-68,-58,-22,-12,-4,4,26,36,46,78,88,98],V,5.02);
    avenue([-72,-62,-52,-42,-32,-22,-12,-2,34,44],26,4.36);
    for(const u of [9,19])plantedLine([-84,-74,-50,-40].map(v=>[u,v]),1.1);
    for(const s of [-1,1]){
      const x=57+s*5.1;
      plantedLine([35,45,68].map(z=>[x,z]));
      bed([x,40],PI/2,5.7,1.65);
      bench([x,64],s>0?-PI/2:PI/2,3.7);
    }
    plantedLine([-15,-5,6,16].map(v=>[22.6,v]),1.85);
    plantedLine([-15,-5,6,16].map(v=>[73.6,v]),.3);
    for(const u of [22.6,73.6])for(const v of [-10,11]){
      bench([u,v],u<30?PI/2:-PI/2,3.7);
      light([u,v+2.85]);
    }
    arcade([91.9,0],-PI/2);
    for(const [i,v] of [-14,-8,8,14].entries())cafe([80.6,v],i);
    pylon([28,15],0,1);pylon([68,-16.8],PI*.77,2);
    sign([-113.5,V+5.35],PI/2);sign([19,-90],0);sign([62,55],PI);
    // A small outdoor gallery and quieter lawns mark the opposite ends.
    plantedLine([-15,-6,4,13].map(z=>[-109,z]),.9);
    plantedLine([-74,-64,-54,-44,-34].map(v=>[-81.3,v]));
    plantedLine([[-96,-65],[-101,-54],[-95,-47],[-105,-37],[-92,14],[-96,8],[-77,18],[-74,-9],[-74,1]]);
    sculpture([-98,-2],PI/2);
    bed([-99,13],0,9.2,2.1);bench([-99,11.4],PI);
    bed([-99,-16.1],0,9.2,2.1);bench([-99,-14.5],0);
    plantedLine([[71,45],[84,28],[79,41],[68,55],[57,86],[28,101],[-2,97],[0,108],[18,109],[2,121]]);
    // Leave the middle of the west lawn open, lacing its edges with
    // groves up to the south street and around the back of the mall.
    grove([[-79,37],[-70,40],[-64,49],[-67,43],[-53,59],[-43,66],[-38,72],[-36,82],[-32,75]]);
    grove([[110,-88],[118,-83],[111,-76],[110,-65],[108,-46],[107,-55],[105,-35]]);
    grove([[-24,101],[-14,104],[-9,113],[-3,121],[3,129],[21,106],[36,99],[78,53],[89,37],[72,34]]);
    plantedLine([[-35,38],[-42,42],[-36,51],[-35,60],[-56,35],[2,-42],[2,-53],[2,-78],[2,-87]]);
    bed([3,103],PI/2,8.4,1.9);bench([4.55,103],PI/2);
    light([16,97]);light([-82,18]);light([-91,-54]);light([52,74]);
    view('Xiangti Square',[-12,V],[52,V+5]);
  }else if(id===3){
    // A garden walk between the tower colonnades. The north approach
    // continues into a cross street and turns to the open, triangular lawn.
    const V=-11.7;
    walk([gate(0,V,-1,0),gate(0,V,1,0)],8.6,'parkStone',4.52);
    walk([gate(22,0,0,-1),[22,V]],6.4,'parkStone',3.3);
    walk([[55,V],[55,70],[43,82],gate(43,82,0,1)],5.8,'parkStone',3.5);
    walk([[-43,V],gate(-43,0,0,1)],4.4,'parkSand');
    walk([[55,53],gate(55,53,1,0)],4.4,'parkSand');
    walk([gate(0,65,-1,0),[17,65],[42,82],[63,82],gate(63,82,1,0)],4.7);
    walk([gate(-82,-47,0,-1),[-82,-47],[-68,V]],4.5,'parkSand');
    for(const [i,p] of [[0,[-28,V]],[1,[66,V]],[2,[6,V]],[2,[55,29]],[2,[-43,29]],[2,[7,65]],[0,[22,-53]],[1,[22,-53]],[0,[-82,-48]]])tie(i,p,7.8);
    patchwork(23,V,25,22);
    panel('parkStone',-77,-50,22,27);
    panel('parkStone',62,30,27,38);
    panel('parkStone',29,68,31,17);
    avenue([-63,-55,-47,-37,-17,-7,1,40,49,78,88],V,6.3,[[-43,1]]);
    plantedLine([-74,-64,-42,-32].flatMap(v=>[[17.1,v],[27.1,v]]));
    for(const side of [-1,1]){
      const x=55+side*5.2;
      plantedLine((side>0?[0,10,47,62]:[0,10,20,41,62]).map(v=>[x,v]));
      bed([x,5],PI/2,5.9);
      if(side<0)bench([x,15],PI/2);
    }
    plantedLine([[-65,1],[-54,9],[-63,15],[-57,26],[-50,34],[-36,51],[-26,56],[-17,60]]);
    plantedLine([[-96,-65],[-90,-53],[-85,-32],[-74,-70],[-67,-35],[-68,-29]]);
    plantedLine([[98,-72],[109,-65],[102,-56],[99,-40],[104,-30],[86,7],[75,3],[79,22],[79,38],[69,58],[61,74],[60,95],[52,102],[37,111],[32,100],[23,87],[9,73]]);
    grove([[-109,-78],[-100,-72],[-93,-76],[-101,-61],[109,-77],[116,-74],[112,-64],[106,-45],[103,-24]]);
    grove([[-15,73],[-7,80],[3,82],[11,90],[18,94],[26,98],[37,109],[51,122],[57,113],[57,103],[67,90],[66,67],[85,17]]);
    plantedLine([[17,-23],[27,-23],[35,-1.3],[11,-1.7],[43,63],[22,74],[59,90]]);
    for(const v of [-69,-37]){bed([17.1,v],PI/2,6.1);bench([27.1,v],-PI/2);}
    pylon([15.6,-3.8],PI,3);
    bed([22,-1.2],0,8.6,1.62);bench([22,-2.58],PI,3.8);
    sign([49.8,23],PI/2);sign([-77,-17.3],-PI/2);
    light([28,-59]);light([35,-4]);light([49,50]);light([-38,22]);
    bed([-72,-57],PI/2,6);bed([-71,-41],PI/2,5.2);bench([-73.4,-57],-PI/2);
    // The pavilion hugs one side of the lawn, preserving the diagonal view.
    arcade([68.55,30],-PI/2);
    for(const [i,v] of [17,23,36,42].entries())cafe([61,v],i);
    sculpture([32,65],0);bench([20,61],0,4);bed([20,59.7],0,8.8);
    view('Garden promenade',[55,6],[61,41]);
  }else{
    // The eight-tower block is much tighter. Three passages meet a low,
    // banded gallery with planted pockets at the crossings.
    const V=1.9;
    walk([gate(0,V,-1,0),gate(0,V,1,0)],6.5,'parkStone',3.8);
    for(const u of [-70,0,66]){
      walk([gate(u,0,0,-1),gate(u,0,0,1)],u===-70?4.5:6.5,'parkStone',2.5);
      patchwork(u,V,u===-70?15:19,17.8);
    }
    for(let i=0;i<pads.length;i++)tie(i,[pads[i].u,V],6.1);
    const xs=[-120,-111,-95,-86,-56,-46,-28,-18,16,25,44,53,78,87,111,120];
    avenue(xs,V,5.8);
    // A planted pause against the round podium, framing a second seat
    // bay at the next crosswalk without occupying the building entrance.
    bed([-40.3,-5.7],-.042,8.4,1.68);
    bench([-41,-4.1],0,3.2);
    pylon([-15.4,-3.9],PI/2,3);
    for(const s of [-1,1]){
      for(const u of [-70,0,66]){
        const x=u+s*(u===-70?3.8:5.65);
        plantedLine([-53,-45,-24,-16,18,26,49,57].map(v=>[x,v]),-.7);
      }
    }
    for(const [u,v] of [[-5,-55],[5,-20],[-5,21],[5,51],[60,-40],[72,15],[60,44],[-66,-21],[-74,46]])light([u,v]);
    pylon([-6.25,8.2],PI,1);pylon([6.25,-4.4],0,2);
    sign([-124,-3.8],PI/2);sign([60,66],PI);sign([-5.5,-59],0);
    view('Zelkova passage',[-54,V],[57,V]);
  }
  return district;
}
