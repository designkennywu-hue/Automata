// The surveyed tower above the mail court. Scene units are metres. The
// floor grid is measured from the cut in the existing south-east corner.
// References for vertical neighbourhoods and planting in the outer frame:
// https://woha.net/project/skyville-dawson/
// https://www.capitaland.com/sg/en/lease/commercial-space-listing/capitaspring.html
import {kit,wood,metal,stone,brass,china,linen,ink,bronze,paper,green,blue,
        mist,walnut,honey,steel,shade,porcelain} from './room-kit.js';
import {floret} from './garden-home.js';
import {frame} from './room-sites.js';
import {lay,MESH} from '../meshes.js';
const jade=[.053,.223,.187],ochre=[.592,.218,.062],slate=[.161,.179,.172],
  plum=[.331,.072,.052],cream=[.716,.631,.492],coal=[.043,.071,.082];
const {PI,sin,cos,hypot}=Math;

// A single convex floor plate with softened front corners. The same
// contour controls the drip edge, guard and handrail. The straight back
// bears on the existing podium frame rather than tapering to a point.
function arc(t){
  const a=t*PI/2;
  return [sin(a),cos(a)];
}
function plate(){
  if(MESH.inSkyPlate)return;
  const faces=[],up=[0,1,0],down=[0,-1,0];
  const front=x=>[x*.5,.5-.34*(1-Math.sqrt(1-x*x))];
  const loop=[[-.5,-.5]];
  for(let i=0;i<=28;i++)loop.push(front(sin((i/28-.5)*PI)));
  loop.push([.5,-.5]);
  for(let i=0;i<loop.length;i++){
    const [x,z]=loop[i],[u,v]=loop[(i+1)%loop.length];
    const length=hypot(x-u,z-v),n=[(z-v)/length,0,(u-x)/length];
    const a=[x,0,z],b=[u,0,v],c=[u,1,v],d=[x,1,z];
    faces.push({P:[a,b,c,d],N:Array(4).fill(n)});
    faces.push({P:[[0,1,0],d,c,c],N:Array(4).fill(up)});
    faces.push({P:[[0,0,0],b,a,a],N:Array(4).fill(down)});
  }
  lay('inSkyPlate',faces);
}

function rail({b},width,depth){
  const edge=(width-.194)*.5,D=depth-.4;
  const path=[[-edge,0],[-edge,depth*.66]];
  for(let i=1;i<=24;i++){
    const [x,z]=arc(i/12-1);
    path.push([edge*x,.66*depth+.34*D*z]);
  }
  path.push([edge,0]);
  for(let i=1;i<path.length;i++){
    const [a,c]=path[i-1],[x,z]=path[i],turn=Math.atan2(c-z,x-a),w=hypot(x-a,z-c);
    const bar=(y,h,d,col,m)=>b((x+a)/2,y,(z+c)/2,w+.014,h,d,col,m,turn,.22,130);
    bar(.064,.087,.115,steel,metal);bar(1.141,.063,.083,bronze,brass);
    bar(.886,.032,.047,ink,metal);
    const n=Math.max(1,Math.ceil(w/.182));
    for(let j=0;j<n;j++)b(a+(x-a)*j/n,.136,c+(z-c)*j/n,j?.022:.051,1.017,
      j?.023:.057,ink,metal,turn,.32,j?46:130);
  }
}

// Grow foliage from a soil line. Fine trailing leaves end at a shorter
// visibility range than the palms and shrubs seen from the street.
function planting(K,x,y,z,length,kind){
  const {b,emit,roll}=K;
  b(x,y,z,length,.623,.732,kind?cream:slate,stone);
  b(x,y+.584,z,length+.08,.091,.787,jade,china);
  b(x,y+.676,z,length-.064,.012,.623,walnut,stone);
  const n=Math.floor(length/.38);
  for(let i=0;i<n;i++){
    const u=x+length*((i+.5)/n-.5),v=z+.22*(roll()-.5),s=.49+roll()*.336;
    const tint=shade(i%3?[.092,.259,.074]:[.276,.426,.114],.654+.68*roll());
    for(let k=0;k<8;k++){
      const a=i*.567+k*2.4,b=.13+.25*roll();
      emit(k%3?'inBlade':'inFrond',u+sin(a)*b*s,y+.624+k*.033,v+cos(a)*b*s,
        s*.302,s*(.37+roll()*.31),s*(.66+roll()*.477),tint,8207,a,roll(),75);
    }
    if(i%3===1)for(let j=0;j<8;j++){
      const t=j*.784+i;
      emit('inBlade',u+.114*cos(t),y+.591-j*.128,z+.452+.095*sin(t),
        .239,.28,.37,shade(tint,1.06-j*.036),8207,t,roll(),48);
    }
    if(kind&&i%2===0)emit('inFloret',u,y+1.075,v,.233,.133,.227,i%4?ochre:plum,linen,i,.33,48);
  }
}

// Source branches, leaf fans and stems share one normalized tree scaffold.
// The fruit hangs from the actual twig ends, including when the planter
// changes size. The leaves share a single mesh for each flush of growth.
function citrus(K,u,v,h,angle){
  const bark=[],leaves=[[],[]],tips=[];
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const unit=v=>{const s=hypot(...v);return v.map(x=>x/s)};
  const add=(p,d,r)=>p.map((v,i)=>v+r*d[i]);
  const turn=(a,dr,dy)=>[cos(a)*dr,dy,sin(a)*dr];
  function limb(A,B,r,s,n=5){
    const tangent=unit(B.map((v,i)=>v-A[i]));
    const left=unit(cross(tangent,[.917,0,.37])),right=cross(tangent,left);
    const normal=t=>left.map((v,i)=>v*cos(t)+right[i]*sin(t));
    for(let i=0;i<n;i++){
      const a=normal(i*2*PI/n),b=normal((i+1)*2*PI/n);
      bark.push({P:[add(A,a,r),add(A,b,r),add(B,b,s),add(B,a,s)],N:[a,b,b,a]});
    }
  }
  function fan(p,a,index){
    for(let j=0;j<13;j++){
      const t=a+2.4*j,w=.018+.009*cos(j*4.43+index),d=.076+.039*sin(index+3.61*j);
      const tip=add(p,turn(t,d,.049+.078*sin(j*4.68+index)),1);
      const mid=add(p,turn(t,.48*d,.051+.034*sin(j*4.68+index)),1);
      const l=add(mid,turn(t+PI/2,w,-.011),1),r=add(mid,turn(t-PI/2,w,-.011),1);
      const n=unit(turn(t,.32,1));
      const P=[p,l,tip,r];
      leaves[(index+j)%3?0:1].push({P,N:Array(4).fill(n)},
        {P:[...P].reverse(),N:Array(4).fill(n.map(x=>-x))});
    }
  }
  const trunk=[[0,0,0],[-.014,.205,.017],[.025,.384,.026],[.016,.592,-.01],[.057,.822,.026]];
  for(let k=1;k<trunk.length;k++)limb(trunk[k-1],trunk[k],.031-.005*k,.027-.005*k,8);
  for(let j=0;j<12;j++){
    const a=j*2.399,root=trunk[1+Math.floor(j/4)],width=.226-.008*j;
    const p=add(root,turn(a,.081,.132),1),q=add(p,turn(a,width*.55,.094),1);
    limb(root,p,.016,.011);limb(p,q,.012,.006);
    fan(q,a,j);
    for(const sign of [-1,1]){
      const end=add(q,turn(a+sign*.731,width*.566,.043+.042*cos(j+sign)),1);
      limb(q,end,.006,.0027,4);fan(end,a+sign,j+9);
      const tip=add(end,[0,-.042,0],1);
      limb(end,tip,.0021,.0012,3);
      tips.push(tip);
    }
  }
  if(!MESH.inOrchard){
    lay('inOrchard',bark);lay('inCanopy',leaves[0]);lay('inSpring',leaves[1]);
  }
  for(const [mesh,c,m] of [['inOrchard',walnut,wood],['inCanopy',[.062,.181,.042],8207],
    ['inSpring',[.169,.327,.053],8207]]){
    K.emit(mesh,u,.737,v,h,h,h,c,m,angle,.341,212);
  }
  for(const [x,y,z] of tips){
    const r=.095+.039*K.roll();
    K.emit('inFruit',u+h*(x*cos(angle)+z*sin(angle)),.737+h*y-r*.874,v+h*(z*cos(angle)-x*sin(angle)),
      r,r,r,shade([.84,.223,.027],.774+K.roll()*.353),china,angle,.201,49);
  }
}

function tree(K,u,v,h,fruit){
  const {cyl,emit}=K;
  cyl(u,.009,v,1.417,.66,cream,stone);
  cyl(u,.625,v,1.488,.094,bronze,brass);
  cyl(u,.717,v,1.343,.02,walnut,stone);
  if(fruit)citrus(K,u,v,h,.441);
  else emit('leaf',u,.738,v,h*.823,h,h*.815,[.057,.205,.095],6,u,.381,248);
}

// Three propagation beds share a small recirculating line. Keep the
// door-side end free of upright supports and the resident aisle open.
function propagation({b,cyl,lit}){
  const x=.467;
  for(const y of [.261,.479])b(2.194,y,2.861,.043,.046,2.832,bronze,brass);
  for(let j=0;j<3;j++){
    const z=1.746+j*1.105;
    for(const y of [.261,.479])b(2.121,y,z,.165,.047,.058,steel,metal);
    // A small identification paddle at the end of every tray.
    b(-1.181,.042,z,.097,1.113,.079,ink,metal);
    b(-1.181,1.016,z+.045,.334,.233,.033,porcelain,china);
    b(-1.181,1.169,z+.066,.319,.057,.013,[plum,ochre,jade][j],metal);
    for(let k=0;k<=j;k++)b(-1.288+k*.096,1.067,z+.066,.055,.051,.013,steel,metal);
  }
  b(2.676,.024,2.051,.791,1.354,1.44,jade,metal);
  b(2.676,1.346,2.051,.835,.099,1.502,cream,china);
  b(2.678,.889,2.806,.592,.316,.11,ink,metal);
  lit(2.679,.978,2.87,.409,.092,.031,[.322,.794,.466],1.26);
  for(let i=0;i<5;i++)b(2.671,.185+i*.117,2.786,.636,.051,.043,blue,metal);
  for(const y of [.261,.479])b(2.273,y,1.522,.182,.046,.066,bronze,brass);
  for(const u of [-1.42,2.241]){
    cyl(u,.014,4.504,.071,2.524,steel);
    b(u,2.468,2.749,.102,.112,3.63,bronze,brass);
    b(u,2.351,1.337,.142,.419,.523,blue,metal);
    b(u,2.213,4.449,.163,.203,.192,bronze,brass);
  }
  // Slatted shade with a striped drop at the outer edge and short
  // spectra strips directly over the rows. Light strips stay emissive.
  for(let i=0;i<18;i++)b(.414,2.577,1.33+i*.187,3.812,.067,.121,
    i%3?honey:ochre,wood,0,.31,130);
  for(let j=0;j<3;j++){
    const z=1.746+j*1.105;
    b(.414,2.395,z,3.644,.089,.158,steel,metal);
    lit(.414,2.373,z,3.34,.025,.129,[1,.624,.437],1.58);
    for(const q of [-1,1])cyl(x+q*1.245,2.281,z,.052,.122,bronze,brass);
  }
  b(.415,2.326,4.481,3.814,.263,.164,plum,metal);
  for(let i=0;i<6;i++)b(-1.137+i*.621,2.334,4.574,.284,.243,.045,cream,linen);
}

function pavilion(K,index,width,depth){
  const {b,emit,cyl,lit,roll}=K;
  const station=index===1||index===3,half=width/2,side=index%2?1:-1;
  const line=index===4?plum:station?ochre:jade;
  const base=(y,w,h,d,c,m)=>emit('inSkyPlate',0,y,d/2-.04,w,h,d,c,m,0,.42,482);
  base(-.585,width-.322,.392,depth-.171,slate,stone);
  base(-.197,width,.174,depth,cream,stone);
  base(-.028,width-.066,.031,depth-.039,index===2?honey:mist,index===2?wood:stone);
  base(-.372,width-.157,.073,depth-.075,line,metal);
  rail(K,width,depth);
  // Back wall against the five structural fins. Two sliding glass door
  // leaves, a high level clerestory and ceramic lining of varying lengths.
  const col=station?steel:jade;
  const door=index===2?-4.504:side*2.21;
  b(0,.008,.449,width-.113,3.535,1.118,col,metal);
  for(let i=0;i<Math.floor(width/.404);i++){
    const u=-half+.322+i*.404;
    if(Math.abs(u-door)<1.581)continue;
    b(u,.193,1.031,.383,2.677,.111,shade(index===2?walnut:blue,.74+roll()*.516),index===2?wood:metal);
    b(u,2.896,1.027,.395,.39,.099,steel,china);
  }
  b(door,.023,1.078,2.846,2.854,.211,ink,metal);
  for(const s of [-1,1]){
    b(door+s*.63,.09,1.219,1.223,2.501,.11,steel,metal);
    b(door+s*.633,.69,1.283,1.113,1.785,.063,coal,china);
    b(door+s*.109,.893,1.363,.032,.721,.112,bronze,brass);
    b(door+s*1.427,.008,1.203,.134,2.815,.309,bronze,brass);
  }
  lit(door,2.764,1.222,2.201,.062,.186,[1,.708,.31],2.43);
  b(door+1.71,1.131,1.126,.268,.464,.162,ink,metal);
  lit(door+1.71,1.373,1.225,.154,.102,.021,[.172,.917,.715],1.466);
  // Hangers align with the building's external grid. Fascias carry over
  // the exposed rim of the sheltered path. Keep the trees in full sun.
  const w=station?width:width*(index===2?.614:.737),u=station?0:side*width*(index===2?.19:.127),d=station?depth-.64:index===2?4.088:3.377;
  for(const s of [-1,1]){
    const a=u+s*(w/2-.58);
    b(a,-.871,d*.434,.296,.376,d*.998,slate,metal);
    cyl(a,.01,d-.437,.224,3.54,steel,metal);
    cyl(a,.093,d-.437,.282,.193,bronze,brass);
    cyl(a,3.176,d-.437,.315,.232,bronze,brass);
  }
  emit('inSkyPlate',u,3.359,d/2,w,.237,d,cream,stone,0,.23,292);
  emit('inSkyPlate',u,3.574,d/2,w+.112,.135,d+.102,line,metal,0,.34,292);
  for(let j=0;j<12;j++)b(u,3.31,.112+j*d*.065,w-.266,.047,.114,honey,wood);
  lit(u,3.297,d*.771,w*.803,.033,.051,[1,.747,.481],1.627);
  if(station){
    // Fresh air riser and reserve packs at the narrower service balconies.
    const x=-1.784;
    b(x,.126,1.586,3.98,2.474,.977,slate,metal);
    for(let j=0;j<14;j++)b(x,.432+j*.143,2.092,3.716,.069,.131,steel,metal);
    for(let j=-2;j<=2;j++)b(x+j*.904,.275,2.183,.066,2.206,.111,ink,metal);
    for(let j=0;j<(index===1?2:4);j++){
      const U=-half+1.434+j*.785;
      b(U,.021,2.934,.719,.853,.669,index===1?blue:jade,metal);
      b(U,.821,2.934,.753,.135,.703,cream,metal);
      b(U,.551,3.292,.278,.146,.056,ink,metal);
      lit(U,.62,3.327,.196,.033,.024,[.311,.855,.788],1.136);
    }
    planting(K,half-1.542,.012,2.118,1.618,1);
  }else{
    tree(K,half-2.063,3.765,index===2?4.627:3.889,index===2);
    if(index===2){
      K.table(.774,3.389,.736,1.224);
      for(const t of [0,2.094,4.189])K.stool(.774+cos(t)*1.103,3.389+sin(t)*1.103,.481,.481);
    }else if(index===4){
      for(let j=0;j<3;j++)planting(K,.467,.009,1.746+1.105*j,3.168,j%2);
      propagation(K);
    }else{
      K.bench(.696,1.994,3.072,-1,ochre);
      K.table(.684,3.178,.558,1.031);
    }
    planting(K,-half+2.173,.012,3.718,2.669,1);
    if(index===2){
      // An open central edge overlooks the street. Low seats flank the
      // table rather than screening the view with a continuous bed.
      K.bench(-2.688,5.486,2.831,1,jade);
      planting(K,3.839,.01,depth-1.119,2.456,1);
      for(let i=0;i<13;i++){
        const x=-2.903+i*.487;
        b(x,3.823,2.733,.134,.129,4.45,walnut);
        if(i%3===0)b(x,.013,4.881,.076,3.87,.112,bronze,brass);
      }
      b(.037,3.69,4.856,6.213,.151,.178,honey);
      b(.037,3.69,1.183,6.213,.151,.178,honey);
    }else planting(K,-1,.01,depth-.796,width*.354,index===4);
    for(let j=0;j<6;j++)b(half-.881-j*.184,.01,1.221,.082,3.146,.236,shade(honey,.69+j*.061));
  }
}

// The thin returns continue from the mail court to the glazed corner.
// Break horizontal bands at the structural fins instead of wrapping over
// the existing garden terraces or closing the occupied window.
function spandrels(K,lo,hi){
  const {b,roll}=K;
  for(let level=lo;level<hi;level++){
    const y=(level-lo)*3.82;
    for(let i=0;i<3;i++){
      const x=-22.921+i*8.997;
      b(x,y,7.301,8.552,.264,.264,level%4?blue:jade,metal,0,.18,228);
      b(x,y+.271,7.382,8.539,.053,.094,level%8?steel:bronze,metal,0,.29,104);
      if(roll()<.36&&level>1){
        const offset=x+(roll()-.5)*4.5;
        b(offset,y+1.184,7.257,1.93,.95,.069,slate,metal,0,.17,66);
        for(let k=0;k<5;k++)b(offset,y+1.229+k*.187,7.32,1.948,.073,.146,
          steel,metal,-.018,.21,54);
      }
    }
  }
}

function address(K){
  const {b,lit}=K;
  // A vertical enamel 80, corresponding to the floor grid above the transfer deck.
  b(-7.718,-18.632,6.224,2.821,28.776,.653,jade,metal);
  for(const q of [-1,1]){
    b(-7.718+q*1.37,-18.631,6.597,.114,28.771,.143,bronze,brass);
    b(-7.718+q*.893,-18.631,6.566,.044,16.272,.11,blue,metal);
  }
  b(-7.718,-1.337,6.593,2.273,6.637,.158,coal,metal);
  for(let i=0;i<2;i++){
    const y=i?2.143:-.75;
    for(const q of [-1,1])b(-7.718+q*.613,y,6.711,.152,2.437,.113,cream,china);
    for(const dy of i?[0,1.144,2.282]:[0,2.282])b(-7.718,y+dy,6.714,1.14,.155,.107,cream,china);
  }
  for(const y of [5.303,-1.413]){
    b(-7.718,y,6.682,2.416,.105,.638,steel,metal);
    lit(-7.718,y-.044,6.912,2.182,.041,.084,[1,.726,.367],1.68);
  }
  // Short upper spandrels stitch the clearstorey to the nearest closed floor.
  for(const j of [-4,-3,-2]){
    b(-.129,j*3.82,6.149,12.195,.283,.364,blue,metal);
    for(let k=0;k<7;k++)b(-5.886+k*1.913,j*3.82+.294,6.119,.121,3.478,.212,jade,metal);
  }
}

export function skyGardens(w,f,batches,start){
  if(!w.skyBay)return start;
  const {site,port,Y}=w.skyBay,top=f.y+Y;
  const [a,b]=f.local(site.x,site.z);
  // Other generated towers keep their existing apartment and reception.
  if(hypot(a+19.7067,b-39.9258,Y-329.4652)>.02)return start;
  const view=(key,u,v,height,yaw,pitch,fov)=>{
    const [x,z]=site.at(u,v);
    const eye=w.shotsExtra[key]={x,y:height,z,dist:0,yaw:site.a*180/PI+yaw,pitch,fov,mood:'day'};
    w.walkSpots.push(eye);
    f.looks.push({id:key,key});
  };
  view('skycargo',port,9.126,top+1.355,0,-6,62);
  view('prism',port,21.294,top+2.513,2,2,47);
  plate();floret();
  function append(u,v,y,r,index,make){
    const [x,z]=site.at(u,v),s=frame(x,y,z,site.a);
    const K=kit(s,115+index,{frontEdge:-2,H:-10,accent:jade});
    make(K);
    for(const {mesh,near,rows} of K.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  // Avoid the three existing projecting gardens and the upper crossbar.
  const sites=[[-17.65,72,17.32,6.48],[-14.013,58,12.514,5.46],
    [-11.781,39,18.638,6.97],[-9.423,30,13.465,5.212],[-8.661,12,15.83,6.623]];
  for(const [i,[x,n,width,depth]] of sites.entries()){
    const y=top-n*3.82;
    append(x,7.294,y,14,i,K=>pavilion(K,i,width,depth));
    const [X,Z]=site.at(x,10.342);
    f.property.fixtures.push({role:['fern balcony','intake deck','citrus garden','power deck','roof nursery'][i],x:X,y,z:Z});
  }
  for(let j=0;j<75;j+=10)append(0,0,top+(j-80)*3.82,52,j+10,
    K=>spandrels(K,j,Math.min(j+10,75)));
  append(0,0,top,26,100,address);
  view('vines',-14.712,20.17,top-72*3.82+3.721,14,8,67);
  view('orchard',-7.492,20.22,top-39*3.82+3.922,21,9,69);
  view('dusk',-12.967,18.738,top-12*3.82+2.77,-22,6,67);
  w.skyGardens=sites.length;
  return start;
}

