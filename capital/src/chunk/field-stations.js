// District equipment shares the shop axes, but sits on the surveyed grade
// beyond the doors. Coordinates returned to the operator refer to the clear
// centre of the working pad, not the electrical pedestal or locker carcass.
import {frame} from './room-sites.js';
import {surfaceArt,level} from './forecourts.js';
import {shade,metal,stone,brass,wood,steel,glow} from './room-kit.js';
const {sin,cos,abs,hypot,min,max,PI}=Math;
const black=[.018,.023,.024], carbon=[.055,.064,.069], white=[.648,.691,.682];
const blue=[.028,.169,.211], gold=[.661,.31,.055], enamel=[.073,.312,.252];
const led=[.173,.804,.613], readout=[.104,.413,.485], ochre=[.37,.228,.086];
// Base paint, cabinet stripe, roof and side weather protection.
const furnishing={
  city:[steel,gold,'visor'],town:[[.284,.27,.225],enamel,'timber'],
  suburb:[white,blue,'visor'],towers:[[.17,.192,.213],white,'glazed'],
  square:[[.174,.169,.146],ochre,'civic'],oldtown:[[.225,.119,.067],ochre,'timber'],
  future:[white,enamel,'glazed'],wall:[[.157,.18,.145],gold,'armored'],
  coast:[[.476,.497,.478],blue,'marine'],under:[carbon,[.469,.058,.079],'visor'],
  monument:[[.23,.272,.274],ochre,'civic']
};
const small=['scout','crawl','prowl'], cargo=[...small,'rover','car','dash'];
const compact={width:2.44,depth:2.84,machines:small};
const longBay={width:3.23,depth:5.68,machines:cargo};
const blocked=new Set(['waylane','waymain','junction','local','avenue','through','drive','walk']);
const post=1.01;

// Only include upright geometry in the immediate area. Street ground is
// handled by the surface sampler, including any raised pedestal under turf.
function clearance(world,f,bins,name){
  const boxes=[];
  function inspect(A,i,mesh){
    if(abs(A[i]-f.x)>45||abs(A[i+2]-f.z)>45||A[i+1]>f.y+2.9||
      A[i+1]+A[i+5]<f.y-1.03||A[i+5]<.055||A[i+7]&4096)return;
    if(mesh==='box'&&(A[i+7]&15)===3&&A[i+5]<.39)return;
    if(mesh==='box'&&A[i+1]+A[i+5]<(f.groundY??level[name])+.034)return;
    // Combined plaza meshes span entire blocks. Their enclosing boxes are
    // mostly empty space, unlike the individual furniture and street posts.
    if(mesh!=='box'&&max(A[i+4],A[i+6])>48)return;
    const [x,z]=f.local(A[i],A[i+2]),a=A[i+3]-f.a,c=abs(cos(a)),s=abs(sin(a));
    const tree=mesh==='leaf'||mesh==='pine';
    const w=tree?.067*A[i+4]:mesh.startsWith('lfdock')?1.78:A[i+4]/2;
    const l=tree?.067*A[i+6]:mesh.startsWith('lfdock')?.85:A[i+6]/2;
    const dx=c*w+s*l+.12,dz=c*l+s*w+.12;
    boxes.push([x-dx,x+dx,z-dz,z+dz]);
  }
  for(const d of world.draws){
    if(d.mover||d.mesh.startsWith('drone')||d.mesh.startsWith('land'))continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12)inspect(world.data,i,d.mesh);
  }
  for(const {mesh,rows} of bins.values()){
    if(mesh!=='box'&&!mesh.startsWith('serviceVan')&&!mesh.startsWith('lfdock'))continue;
    for(let i=0;i<rows.length;i+=12)inspect(rows,i,mesh);
  }
  for(const station of world.infrastructure){
    const [u,v]=f.local(station.x,station.z),w=station.width*.5+.2,d=station.depth*.5;
    boxes.push([u-w,u+w,v-d-post,v+d+1.31]);
  }
  return (x,z,w,d)=>!boxes.some(([a,b,c,e])=>x+w>a&&x-w<b&&z+d>c&&z<e);
}

function findPad(world,name,f,S,bins,side,long,terrain){
  const vacant=clearance(world,f,bins,name);
  const survey=(x,z)=>S?S.at(x,z):{type:name,y:f.groundY??level[name]};
  const bays=long?[longBay,compact]:[compact];
  for(const bay of bays){
    const {width,depth}=bay;
    // Reserve the approach for a full machine length beyond the paint.
    // A long vehicle must be able to line up before its first wheel arrives.
    const approach=depth>4?5.08:1.42;
    const reserve=post+depth+approach;
    const sections=Math.ceil(reserve/.31);
    const offsets=name==='oldtown'?[3.79,4.47,5.78]:name==='under'?[8.87,3.79,4.47,10.68]:[5.78,7.28,8.87,4.47,10.68,3.79];
    // At Terraces stop, the cellar's left edge is a live tram track.
    // Keep the pad outside its swept path. The first clear section of the
    // arcade side is just past the last support of the colonnade.
    const cellar=name==='oldtown'&&f.type==='wine';
    if(cellar&&side<0)continue;
    const starts=cellar?[12.58,13.36,14.07]:name==='wall'||name==='monument'?[6.66,7.84]:[4.79,6.62,8.43];
    for(const sideOffset of offsets)for(const base of starts){
      const u=side*sideOffset;
      if(abs(u)-width/2<2.28)continue;
      if(!vacant(u,base-.06,width/2+.13,reserve+.06))continue;
      const [x,z]=f.at(u,base+post+depth/2);
      const site=frame(x,0,z,f.a),ground=(a,b)=>survey(...site.at(a,b));
      let lo=Infinity,hi=-Infinity,ok=true;
      for(let i=0;i<=4&&ok;i++)for(let j=0;j<=sections;j++){
        const p=ground((i/4-.5)*width,-depth/2-post+reserve*j/sections);
        if(!p||!Number.isFinite(p.y)||blocked.has(p.type)||abs(p.y-f.y)>.98){
          ok=false;break;
        }
        lo=min(lo,p.y);hi=max(hi,p.y);
      }
      const center=ground(0,0),wall=ground(0,-depth*.5-.51);
      if(!ok||hi-lo>.275||!wall||!center)continue;
      // Reject abrupt grade changes, but retain continuous hillside slopes.
      for(let i=-1;i<=1&&ok;i++){
        let old;
        for(let j=0;j<=sections;j++){
          const h=ground(i*width*.46,-depth*.5-post+reserve*j/sections)?.y;
          if(!Number.isFinite(h)||old!==undefined&&abs(old-h)>.066){ok=false;break;}
          old=h;
        }
      }
      if(ok&&terrain){
        // Town covers an excavated hillside. Interrogate the precomputed
        // collision surface for walls and steps hidden by a lawn triangle.
        for(let i=0;i<=8&&ok;i++)for(let j=0;j<=sections;j++){
          const u=(i/8-.5)*width,v=-depth*.5-post+reserve*j/sections;
          const [X,Z]=site.at(u,v),g=ground(u,v)?.y,h=terrain.floor(X,Z,g+.1);
          if(!Number.isFinite(g)||abs(h-g)>.044||terrain.solid(X,Z,h+.064,h+2.16)){ok=false;break;}
        }
      }
      if(ok)return {...bay,frame:site,ground,y:center.y,foot:wall.y};
    }
  }
}

// A recessed induction coil, guide cheeks, electrical symbol and individual
// service covers. Locker pads have a parcel outline and loading apron.
function pad(P,role,accent,id,put){
  const {width:w,depth:d,frame:f,ground}=P;
  const {patch,rect,finish}=surfaceArt(f,'dockPad'+id,(x,z)=>ground(x,z)?.y??null,put);
  const base=[.178,.184,.181],tile=[.147,.153,.149],stripe=[.591,.593,.516];
  const wide=d>4;
  const n=wide?8:5;
  const length=(d+post)/n;
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const z=d*.5-(i+.5)*length;
    rect(s*w*.25,z,w*.5-.009,length-.008,.025,i%3===0?tile:base);
  }
  for(const s of [-1,1]){
    rect(s*(w*.5-.076),-.067,.064,d-.187,.032,stripe);
    for(let i=0;i<4;i++)rect(s*(w*.5-.159),d*.5-.22-.21*i,.092,.114,.034,accent);
    const t=s*(w*.5-.231);
    rect(t,-d*.5+.195,.197,.48,.034,carbon,metal);
    for(let i=0;i<5;i++)rect(t,-d*.5+.04+i*.081,.157,.032,.037,steel,metal);
    rect(s*(w*.5-.218),d*.5-.069,.396,.055,.032,stripe);
  }
  if(role==='charge'){
    const r=wide?.903:.777;
    const at=(a,k)=>[k*r*sin(a),k*r*cos(a)];
    for(let i=0;i<32;i++){
      const a=i*PI/16,b=a+PI/16;
      patch([[0,0],at(a,1.02),at(b,1.02)],.035,carbon,metal);
      patch([at(a,.847),at(a,.919),at(b,.919),at(b,.847)],.039,i%8?accent:black,metal);
      if(i%4===0)rect(...at(a,.973),.036,.036,.039,steel,metal);
    }
    patch([[-.27,.058],[.213,.497],[.031,.059],[.013,-.046]],.043,stripe);
    patch([[.271,-.062],[.052,.071],[-.012,.045],[-.21,-.479]],.043,stripe);
    if(wide)for(const side of [-1,1])for(let i=0;i<3;i++)
      rect(side*.929,-.23+1.46*i,.176,.744,.034,tile);
  }else{
    rect(0,-.56,1.673,1.067,.033,carbon);
    for(let k=-8;k<=8;k++)rect(k*.09,-.56,.036,.934,.036,black);
    for(const s of [-1,1]){
      rect(s*.336,.562,.039,.51,.033,stripe);
      rect(0,.562+s*.237,.676,.038,.033,stripe);
    }
    rect(0,.702,.106,.212,.033,accent);
  }
  finish();
}

function cabinet(P,role,style,num,put){
  const [paint,accent,skin]=style;
  const locker=role==='locker';
  const cargo=P.depth>4;
  const tall=locker?1.99:cargo?1.867:1.369;
  const width=locker?2.008:cargo?1.035:.795;
  const shadeMetal=shade(paint,.704), lightMetal=shade(paint,1.12);
  const cabin=-P.depth*.5-.515;
  function part(mesh,x,y,z,w,h,d,color,mat=metal,solid=false,near=119,yaw=0){
    const [X,Z]=P.frame.at(x,cabin+z);
    put(mesh,X,P.foot+y,Z,P.frame.a+yaw,w,h,d,color,mat,near,solid);
  }
  const box=(...q)=>part('box',...q);
  const trim=skin==='timber'||skin==='civic'?ochre:shadeMetal;
  const canopy=skin==='visor'||skin==='timber'||skin==='marine';
  // Recessed toe, gusseted enclosure and a projecting weather lip. Only the
  // fixed case is solid; no miniature fastener can catch a runner or wheel.
  box(0,-.07,0,width-.106,.247,.658,carbon,metal,true,340);
  box(0,.158,0,width,tall-.158,.594,locker?black:paint,metal,true,340);
  box(0,tall-.036,.062,width+.12,.104,canopy?.916:.79,trim,metal,false,297);
  box(0,tall-.048,.453,width-.117,.022,.064,white,metal);
  for(const s of [-1,1]){
    box(s*(width*.5-.027),.194,.032,.06,tall-.227,.708,trim);
    box(s*(width*.5+.009),.261,.013,.014,tall-.452,.49,paint);
    box(s*(width*.5+.021),.395,.142,.014,.416,.166,accent);
    for(let j=0;j<5;j++)box(s*(width*.5+.026),tall-.469+j*.041,-.099,.014,.016,.2,carbon);
    if(skin==='timber'||skin==='marine'){
      for(let j=0;j<5;j++)box(s*(width*.5+.042),.204,-.198+j*.111,.044,tall-.27,.086,
        skin==='timber'?ochre:lightMetal,skin==='timber'?wood:metal);
    }
    if(skin==='armored'){
      box(s*(width*.5+.06),.059,.159,.119,tall-.21,.372,carbon);
      for(let i=0;i<4;i++)box(s*(width*.5+.06),.146+i*.165,.362,.122,.061,.027,gold);
    }
  }
  const screenX=locker?.439:0,eye=locker?1.143:tall*.674;
  if(locker){
    // Four drawer widths, with an oversize lower compartment and a low
    // return hatch. Pulls on opposing edges distinguish the hinged leaves.
    for(let j=0;j<4;j++){
      const x=-.713+j*.475,hand=j%2?1:-1;
      const rows=(num+j)%2?[.426,.25,.228,.19,.19,.19,.253]:[.32,.29,.238,.243,.274,.342];
      let y=.18;
      for(const [i,h] of rows.entries()){
        const skip=j===2&&y+h>.87&&y<1.516;
        if(!skip){
          box(x,y,.317,.462,h-.016,.053,i===0?shadeMetal:(i+j)%2?paint:lightMetal);
          box(x+hand*.191,y+.042,.349,.033,.056,.018,carbon);
          box(x-hand*.156,y+h-.068,.347,.082,.024,.009,i%3===0?accent:steel);
        }
        y+=h;
      }
    }
    box(.236,.838,.337,.463,.761,.082,carbon);
    box(.235,1.602,.381,.465,.131,.038,accent);
    box(.233,.326,.355,.44,.184,.064,accent);
    box(.23,.389,.391,.319,.034,.016,black);
  }else{
    box(0,.168,.307,width-.148,.143,.053,carbon);
    box(0,tall-.31,.304,width-.123,.196,.043,accent);
    box(0,.32,.304,width-.193,.213,.038,shadeMetal);
    for(let i=0;i<4;i++)box(0,.342+i*.043,.337,width-.257,.021,.034,carbon);
    for(const s of [-1,1]){
      box(s*.177,.122,.367,.181,.14,.109,black);
      box(s*.177,.166,.431,.123,.046,.034,ochre,brass);
    }
    // Stowed umbilical outside the machine bay.
    const X=width*.5+.126;
    part('ring',X,.428,.019,.639,.592,.632,black,metal,false,121,PI/2);
    box(X,.892,.157,.105,.205,.117,carbon);
    box(X,.993,.155,.115,.072,.133,accent);
  }
  const x=locker?screenX-.206:screenX;
  box(x,eye-.134,.383,.343,.31,.069,black);
  box(x,eye-.075,.422,.261,.181,.016,blue);
  for(let i=0;i<3;i++)box(x-.027,eye+.047-.039*i,.436,.174-i*.032,.013,.013,readout,glow);
  box(x,eye-.204,.422,.146,.029,.013,black);
  box(x,eye-.196,.436,.097,.009,.009,led,glow);
  box(0,tall-.069,.418,width*.76,.022,.019,led,glow);
}

export function fieldStations(world,name,lots,S,bins,put,terrain){
  const stations=world.infrastructure=[];
  if(!furnishing[name])return;
  // Garrison's concrete pours have open expansion trenches over the service
  // void. Bolt a flush wear plate across the approach to the operations hut.
  if(name==='wall'&&lots[0]){
    const f=lots[0],y=f.groundY??level.wall;
    const panel=(x,h,z,w,t,d,c,solid=false)=>{
      const [X,Z]=f.at(x,z);
      put('box',X,y+h,Z,f.a,w,t,d,c,metal,312,solid);
    };
    panel(0,-.251,15.96,18.542,.263,5.098,carbon,true);
    for(let j=-6;j<=6;j++){
      panel(j*1.408,.012,15.96,1.384,.017,4.979,shade(steel,j%2?.68:.76));
      for(const side of [-1,1]){
        panel(j*1.408,.029,15.96+side*2.227,1.376,.013,.083,j%2?gold:black);
        for(const r of [-1,1])panel(j*1.408+r*.567,.029,15.96+side*2.398,.053,.013,.053,carbon);
      }
    }
  }
  const active=new Set();
  function place(f,index,role,side){
    // Keep both fields public for tiny scenes, without forcing a locker
    // beside every single charger in the larger generated districts.
    const long=!['town','under','oldtown','square','monument'].includes(name)&&
      !['home','party','cafe'].includes(f.type)&&
      (role==='charge'||['city','towers','wall'].includes(name)||['parcel','supply','repair','mall'].includes(f.type));
    const P=findPad(world,name,f,S,bins,side,long,terrain);
    if(!P)return false;
    const order=stations.length;
    pad(P,role,furnishing[name][1],order,put);
    cabinet(P,role,furnishing[name],index,put);
    const {x,z,a:yaw}=P.frame;
    const label=role==='charge'?(P.depth>4?'Courier charge bay':'Drone charge pad'):'Parcel lockers';
    stations.push({id:name+'-'+index+'-'+role,role,label,x,y:P.y,z,yaw,site:index,
      width:P.width,depth:P.depth,radius:P.width*.423,machines:P.machines.slice()});
    active.add(role);
    return true;
  }
  for(const [i,f] of lots.entries()){
    const role=['parcel','grocery','building'].includes(f.type)?'locker':
      ['repair','radio','ops'].includes(f.type)?'charge':i%2?'locker':'charge';
    const side=i%2?-1:1;
    if(!place(f,i,role,side))place(f,i,role,-side);
  }
  for(const role of ['charge','locker'])if(!active.has(role)){
    for(const [i,f] of lots.entries())if(place(f,i,role,-1)||place(f,i,role,1))break;
  }
}
