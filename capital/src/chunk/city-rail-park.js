// City, east of the lake. Fit the walks to the viaduct and terminate
// them against the actual kerbs. The tower entrances stay at their old level.
import {area,edges,cut,holds,nearEdge} from '../fabric.js';
import {lay,MESH} from '../meshes.js';
import {parkFrame} from './city-park-kit.js';

const {cos,sin,PI,hypot,atan2,abs,max,min}=Math;
const ink=[.025,.041,.044],red=[.55,.041,.019],brass=[.365,.188,.053],
      cedar=[.256,.111,.041],jade=[.018,.125,.11],cream=[.58,.51,.379];
const crossings=[6768.46,6740.60,6712.83,6657.68];
const offset=(p,v,d)=>[p[0]+v[0]*d,p[1]+v[1]*d];
const distance=([x,z],[a,b])=>hypot(x-a,z-b);
function normal(p,q){
  const l=distance(p,q);
  return [(p[1]-q[1])/l,(q[0]-p[0])/l];
}
export function railPark({c,y,towers,drape,places,kit,H}){
  const plan=c.railPark={gates:[],paths:[],stalls:[],bays:[],grade:y};
  const lot=edges(c.lot);
  const gate=(i,t)=>{
    const {a,b}=lot[i],j=i%2;
    const f=(t-a[1-j])/(b[1-j]-a[1-j]);
    const p=a.map((x,k)=>x+(b[k]-x)*f);
    plan.gates.push(p);
    return p;
  };
  const alignment=H.rail.xz.filter(p=>p[1]>6600&&p[1]<6830).sort((a,b)=>a[1]-b[1]);
  function axis(z,d=0){
    const k=alignment.findIndex(p=>p[1]>=z),[x0,z0]=alignment[k-1],[x1,z1]=alignment[k];
    return [x0+(x1-x0)*(z-z0)/(z1-z0)+d,z];
  }
  function surface(material,p,dy){
    for(const e of lot){
      p=cut(p,...e.a,...e.in);
      if(p.length<3)return;
    }
    if(abs(area(p))>.001)drape(material,area(p)>0?p:p.reverse(),()=>y,dy,28);
  }
  // Continuous mitres on curves prevent little wedges of turf poking through.
  function strip(points,width,material='parkStone',dy=.025,shift=0){
    let last;
    for(let i=0;i<points.length;i++){
      const p=points[i],a=normal(points[max(0,i-1)],points[max(i,1)]),
            b=normal(points[min(i,points.length-2)],points[min(i+1,points.length-1)]);
      const scale=1/(1+a[0]*b[0]+a[1]*b[1]);
      const m=[(a[0]+b[0])*scale,(a[1]+b[1])*scale];
      const line=[offset(p,m,shift-width/2),offset(p,m,shift+width/2)];
      if(last)surface(material,[last[0],line[0],line[1],last[1]],dy);
      last=line;
    }
  }
  function walk(points,width,material='parkStone',dy=.025){
    plan.paths.push({points,width});
    strip(points,width,material,dy);
    if(width>=5)for(const side of [-1,1])strip(points,.21,'parkSlate',dy+.002,side*(width/2-.28));
  }

  // A continuous stone plinth under all bays, including the exposed ends.
  strip(Array.from({length:17},(_,i)=>axis(6640+i*10)),8.5,'parkSlate',.018);
  // Parallel market streets. Four gaps in the shop row miss the concrete piers.
  for(const side of [-1,1]){
    const d=side===1?9.9:-8.55;
    const row=[gate(3,axis(6640,d)[0]),...Array.from({length:15},(_,i)=>axis(6650+i*10,d)),gate(1,axis(6798,d)[0])];
    walk(row,side===1?12.5:9.7,side===1?'parkStone':'parkBrick',.022);
  }
  const passage=crossings.map(z=>{
    const [x]=axis(z),slope=(axis(z+2)[0]-axis(z-2)[0])*.25;
    const q=[x+10,z-slope*10],p=gate(2,z+4);
    walk([p,[x-9,z+slope*9],q],6,'parkStone',.034);
    // Paired bands mark the crossings from the end of either arcade.
    const at=t=>[x+t,z-slope*t];
    for(const v of [-2.13,2.13]){
      strip([at(-13.2),at(15.7)],.57,'parkBrick',.041,v);
      strip([at(-13.2),at(15.7)],.07,'parkSlate',.044,v*.80);
    }
    return q;
  });
  // One straight cross-town line, with short links into all three forecourts.
  const plaza=[453,6694],landing=[402,6703.5];
  walk([passage[2],landing,plaza,gate(0,6693)],7.4,'parkStone',.029);
  walk([gate(3,440),[444,6662],[447,6687],plaza],4.7);
  walk([[475,6680],[475,6716]],5.6,'parkStone',.032);
  walk([passage[3],[376,6650],[386,6650]],5.3,'parkStone',.028);
  walk([axis(6689,10),[385,6681],[390,6680]],4);
  // A fan of lawn, a low stepped crescent for sitting and a shaded return.
  const arc=(r,start,end,n)=>Array.from({length:n+1},(_,i)=>{
    const t=start+(end-start)*i/n;
    return [402+cos(t)*r,6741+sin(t)*r*.88];
  });
  const loop=arc(31,PI*1.35,PI*2.67,32);
  walk([landing,...loop,[379,6766],passage[0]],4.65,'parkSand',.027);
  walk([passage[1],[374,6737.4],...arc(31,PI*1.15,PI*1.35,6)],3.9);
  walk([[432,6734],[438,6733]],4.1);
  walk([[403,6768],[412,6776],gate(1,414)],5.4,'parkStone',.033);
  walk([[412,6776],[430,6780],[452,6774]],3.9);
  const crescent=arc(25.5,1.05,2.3,20);
  strip(crescent,4.85,'parkStone',.031);
  for(let j=0;j<3;j++){
    const row=arc(24.1+j*1.17,1.05,2.3,21);
    for(let i=0;i<row.length-1;i++){
      const [x,z]=row[i],[a,b]=row[i+1],L=distance(row[i],row[i+1]);
      const f=kit.frame((x+a)/2,y+.03,(z+b)/2,-atan2(b-z,a-x));
      const h=.19*(j+1);
      f(0,-.035,0,L+.08,h,1.20,'stone',[.272,.26,.232],285);
      f(0,h-.036,0,L+.048,.053,1.18,'stone',cream,232);
      if(j===2&&i%7!==0)for(let u=0;u<4;u++)f(0,h+.012,(u-1.5)*.126,L-.009,.055,.113,'wood',cedar,120);
    }
  }
  // Open bronze ribbon on the lawn. Two interlaced, inclined hoops.
  const plinth=kit.frame(403,y,6721,.33);
  plinth(0,-.035,0,4.8,.28,4.8,'stone',ink,350,'cyl');
  // A single smooth tube mesh is shared by both rings and all shadow passes.
  if(!MESH.parkHoop){
    const faces=[];
    const vertex=(i,j)=>{
      const t=i*PI/30,b=j*PI/5,r=.465+.035*cos(b);
      return [[cos(t)*r,.5+sin(t)*r,sin(b)*.035],[cos(t)*cos(b),sin(t)*cos(b),sin(b)]];
    };
    for(let i=0;i<60;i++)for(let j=0;j<10;j++){
      const f=[vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1)];
      faces.push({P:f.map(v=>v[0]),N:f.map(v=>v[1])});
    }
    lay('parkHoop',faces);
  }
  plinth(-.5,.218,-.42,3.84,4.65,3.86,'metal',red,375,'parkHoop',.41,-.36);
  plinth(.55,.218,.46,3.9,3.54,3.9,'metal',brass,375,'parkHoop',.52,.38);
  // Shaded tables, garden lighting and stone planters keep the shopfronts open.
  const tree=(x,z,h=9)=>kit.tree(x,y,z,h,h*.86);
  for(const z of [6669,6679,6698,6723,6731,6749,6758,6778,6787]){
    const [x]=axis(z,15.62),a=atan2(2,axis(z-1)[0]-axis(z+1)[0]);
    kit.bed(x,y+.022,z,a,5.6,1.88);
    kit.tree(x,y+.38,z,11.95+1.5*cos(z),11.83);
    kit.bench(x-1.48,y+.022,z+.26,a+PI);
    kit.lamp(x+.54,y+.022,z+3.5,a);
    if(z!==6723&&z!==6731){
      const [q]=axis(z,-14);
      tree(q,z,8.8);
      kit.bench(q+1.35,y+.023,z-.26,a);
    }
  }
  // Planting and seat walls bracket the cylindrical tower entrance.
  for(const [x,z] of [[400,6700],[429,6692.8]]){
    kit.bed(x,y+.07,z,.24,8,2.3);
    kit.tree(x,y+.444,z,11.3,10);
    kit.bench(x+.37,y+.07,z+1.56,.24,3.24);
  }
  // Follow the back of the steps with a thin canopy and flared lamps.
  for(const [i,[x,z]] of arc(35.25,1.02,2.06,5).entries()){
    if(i===2||i===3)continue; // leave the mouth of the south path open
    tree(x,z,11.5+sin(i));
    kit.lamp(x-1.92,y,z-.25);
  }
  // Outside dining stays along the fronts, with a clear through lane on the right.
  for(const z of [6667,6685,6694,6704,6722,6750,6759,6778]){
    const [x]=axis(z,6.52),f=kit.frame(x,y+.022,z,atan2(2,axis(z-1)[0]-axis(z+1)[0]));
    f(0,-.03,0,.45,.108,.45,'metal',ink,104,'cyl');
    f(0,.06,0,.091,.679,.091,'metal',ink,101,'cyl');
    f(0,.687,0,.916,.07,.916,'wood',cedar,130,'cyl');
    for(const u of [-.88,.88]){
      f(u,-.03,0,.269,.463,.269,'metal',jade,95,'cyl');
      f(u,.398,0,.417,.061,.417,'wood',cedar,106,'cyl');
    }
  }
  for(const [x,z,a] of [[381,6792,3],[462,6699,3.15],[366,6716,-1.76],[358,6649,3.12]]){
    kit.sign(x,y,z,a);
  }
  for(const [x,z,a,l] of [[383,6712.8,.20,9],[417,6706,.22,15],[464,6687,.02,11],[490,6687,.02,13],[459,6704,.1,17],[492,6700,.14,13],[382,6785,.13,11],[432,6786,.1,12]]){
    kit.bed(x,y,z,a,l,2.1);
    for(const t of [-.32,.32])kit.tree(x+t*l*cos(a),y+.37,z-t*l*sin(a),11,10.2);
    kit.bench(x-1.45*sin(a),y,z-1.45*cos(a),a+PI);
  }
  for(const [x,z] of [[414,6712],[428,6721],[428,6749],[392,6721],[380,6757]])kit.lamp(x,y,z);
  // Irregular, deeper groups at block edges. Keep the common completely open.
  const clear=(x,z)=>plan.paths.every(({points,width})=>points.slice(1).every(([u,v],i)=>{
    const [a,b]=points[i],dx=u-a,dz=v-b;
    const t=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    return hypot(x-a-t*dx,z-b-t*dz)>width/2+1.28;
  }));
  // A staggered second row of broad crowns shades the approaches.
  for(const [x,z] of [[371,6661],[381,6669],[372,6684],[366,6698],[376,6701],
    [384,6700],[390,6699],[424,6715],[441,6702],[455,6688],[497,6699],
    [429,6756],[423,6764],[389,6771],[403,6784],[460,6779],[481,6771],
    [353,6760],[348,6748],[342,6730],[337,6698],[333,6674]]){
    if(clear(x,z)&&c.furniture.trees.every(([a,b])=>hypot(x-a,z-b)>5.5))tree(x,z,12.7);
  }
  for(let i=0;i<530;i++){
    const x=319+((i*.754877666)%1)*188,z=6606+((i*.569840296)%1)*195;
    if(!holds(c.lot,x,z)||nearEdge(c.lot,x,z)<2.4||abs(x-axis(z)[0])<14.5||
       (x-402)**2+((z-6741)/.88)**2<34**2||!clear(x,z))continue;
    if(towers.some(([u,v,a,w,d])=>abs((x-u)*cos(a)-(z-v)*sin(a))<w/2+2.4&&abs((x-u)*sin(a)+(z-v)*cos(a))<d/2+2.4))continue;
    if(c.furniture.trees.some(([u,v])=>hypot(u-x,v-z)<6.6))continue;
    tree(x,z,7.9+sin(i*27)*2.1);
  }
  places.push(['Crescent lawn',402,6741]);
}

// Preserve the legacy draw sequence for neighbouring streets. The rail
// alignment determines the gaps rather than a stall index or a random draw.
export function marketFront(c,x,z,a,put,rnd){
  for(let k=0;k<3;k++)rnd();
  for(let k=0;k<2;k++){rnd();if(rnd()<.8)rnd();rnd();rnd();}
  const plan=c.railPark;
  if(crossings.some(t=>abs(z-t)<3)){plan.bays.push([x,z]);return;}
  const i=plan.stalls.length,ground=plan.grade+.022;
  plan.stalls.push([x,z,a]);
  const body=parkFrame(put,x,ground,z,a);
  body(0,-.033,0,8.31,4.30,6.11,'brick',[.142,.09,.064],545);
  body(0,4.24,0,8.45,.19,7.51,'metal',ink,401);
  for(const end of [-1,1]){
    if(!crossings.some(t=>abs(z-9.22*end-t)<2))continue;
    // The structural pier may emerge at a short end. Put two backlit
    // menus beside it, facing the pedestrian entering the underpass.
    const screen=parkFrame(put,x,ground,z,a+end*PI/2);
    for(const s of [-1,1]){
      const u=s*2.14;
      screen(u,.44,4.18,1.46,2.51,.16,'metal',ink,150);
      screen(u,.54,4.27,1.33,2.26,.04,'plain',s===1?jade:red,146);
      screen(u,2.23,4.309,1.29,.36,.041,'shopSign',ink,131,'box',s===1?41:61);
      screen(u,1.98,4.293,1.01,.028,.02,'glow',[1,.72,.38],86);
      for(let k=0;k<5;k++){
        screen(u-.15,1.71-k*.18,4.304,.57+.062*cos(k),.042,.025,'plain',cream,66);
        screen(u+.4,1.71-k*.18,4.304,.13,.042,.025,'plain',cream,66);
      }
    }
  }
  for(const side of [0,1]){
    const f=parkFrame(put,x,ground,z,a+side*PI),j=(i+side*3)%5;
    const colour=[jade,red,ink,[.42,.166,.032],[.068,.089,.116]][j];
    const brand=[45,61,41,53,32][j];
    // A deep serving reveal flanked by fired tile and narrow timber fins.
    f(0,.02,3.12,8.29,3.05,.17,'plain',ink,290);
    f(.76,1,3.23,4.84,1.63,.1,'glow',[1,.709,.412],267,'box',.33+(i%3)*.09);
    f(-2.52,.06,3.23,1.33,2.61,.1,'metal',[.065,.14,.142],252);
    f(-2.52,.11,3.3,1.34,.68,.085,'wood',cedar,119);
    f(-2.04,1.06,3.37,.052,.47,.043,'metal',brass,65);
    for(const s of [-1,1]){
      f(s*3.81,0,3.52,.68,3.66,.93,'stone',[.217,.21,.19],257);
      for(let k=0;k<4;k++)f(s*3.81+(k-1.5)*.14,.21,4,.091,2.72,.112,'wood',cedar,101);
      f(s*3.82,.01,3.54,.71,.214,.99,'stone',ink,126);
      f(s*3.11,2.35,4.53,.051,.76,.051,'metal',ink,87);
      f(s*3.11,2.29,4.53,.25,.406,.25,'glow',[1,.599,.202],117,'cyl',1.2);
      f(s*3.11,2.683,4.53,.26,.06,.26,'metal',ink,100,'cyl');
    }
    f(.78,.045,3.71,4.97,.911,.87,'wood',cedar,188);
    f(.78,.919,3.81,5.08,.109,1.14,'stone',cream,182);
    for(let k=0;k<5;k++)f(-1.68+k*1.22,1.022,3.31,.085,1.746,.091,'metal',ink,153);
    for(let k=0;k<4;k++){
      f(-.90+k*.46,1.03,3.8,.273,.28+.058*(k%2),.254,'metal',k%2?brass:cream,53,'cyl');
      f(-.90+k*.46,1.301+.058*(k%2),3.8,.28,.045,.26,'metal',ink,53,'cyl');
    }
    f(1.95,1.029,3.98,1.08,.48,.065,'shopSign',ink,77,'box',52);
    f(0,2.73,3.34,7.92,.4,.33,'wood',cedar,208);
    f(0,3.01,4.18,8.37,.145,2.19,'metal',ink,238);
    f(0,3.136,4.11,8.37,.09,2.1,'plain',colour,229);
    f(0,2.889,5.24,8.37,.252,.086,'plain',colour,209);
    if(j%2)for(let k=-7;k<=7;k++)f(k*.55,2.898,5.29,.222,.225,.028,'plain',cream,132);
    f(0,3.19,3.69,7.94,.885,.41,'plain',colour,236);
    f(0,3.204,3.92,3.63,.845,.095,'shopSign',colour,190,'box',brand);
    f(-3.87,3.47,4.39,.093,.088,1.72,'metal',ink,135);
    f(-3.87,2.88,5.82,1.34,.617,.127,'shopSign',colour,101,'box',brand,PI/2);
  }
}
