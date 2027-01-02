import {VERT,INDEX,MESH,lay} from '../../src/meshes.js';
// T-061. Private City 8 only. The first stage makes the room, the second
// adds its drying station, and the last lights the existing KONTOR lettering.
import {glazing} from '../../src/chunk/vale-glass.js';
import {wood,plaster,stone,metal,linen,brass,glow} from '../../src/chunk/room-kit.js';
const {min,max,abs,atan2,hypot,cos,sin,PI}=Math;
const black=[.018,.025,.027],gun=[.078,.104,.117],sea=[.059,.184,.168],oak=[.39,.188,.072],
 china=[.72,.738,.64],celadon=[.24,.427,.372],coal=[.089,.067,.052],warm=[1,.59,.30],
 ivory=[.81,.703,.49],red=[.537,.067,.033],green=[.12,.245,.137],ink=[.028,.043,.087],rust=[.34,.083,.043];
const assert=(b,label)=>{if(!b)throw Error('Linen night '+label)};
export function linenNight(w){
 const raw=new URLSearchParams(globalThis.location?.search||'').get('linen')??globalThis.process?.env?.LINEN_TEST??'bench+rail+sign';
 const selected=new Set(raw.split(/[+ ]/)),step=[...selected].join('+');
 for(const s of selected)assert(['old','off','bench','rail','sign'].includes(s),'unknown option '+s);
 const D=w.data,old=w.threadLane.street.practicals;
 const n=w.linenNight={step,oldLampCount:old.length/12,start:w.copies,tags:{},permitted:{},site:{},shots:[],routes:[],lamps:[],letters:[],paneCount:0};
 if(step==='old')return;
 // The left leaf is the positive-x half of this east-facing mesh.
 // Keep the right-hand vertices and borrow the native flat leaf profile.
 const i=w.linenTrial.found.fold,index=w.draws.findIndex(d=>d.first<=i&&i<d.first+d.count);
 const d=w.draws[index],name='lnFoldedLeft';
 assert(d?.mesh==='evFold','frame index');
 if(!MESH[name]){
  const shapes=[];
  for(const [which,side] of [['evFold',-1],['evShutter',1]]){
   const m=MESH[which];
   for(let j=m.first;j<m.first+m.count;j+=3){
    const p=INDEX[j]*6;
    if(VERT[p]*side<0)continue;
    const P=[],N=[];
    for(let k=j;k<j+3;k++){
     const l=6*INDEX[k],v=Array.from(VERT.slice(l,l+3)),n=Array.from(VERT.slice(l+3,l+6));
     assert(v[0]*side>0,'crossing shutter triangle');
     if(side>0){
      // 4 mm clear of plaster, 127 mm thick, fixed to the existing stile.
      const f=.136/D[i*12+6];
      v[2]=-.5+.022/D[i*12+6]+(v[2]+.5)*f;n[2]/=f;
      const len=hypot(...n);for(let l=0;l<3;l++)n[l]/=len;
     }
     P.push(v);N.push(n);
    }
    shapes.push({P:[...P,P[2]],N:[...N,N[2]]});
   }
  }
  lay(name,shapes);assert(MESH[name].count===MESH.evFold.count,'unaltered joinery topology');
 }
 const spans=[{...d,count:i-d.first},{...d,first:i,count:1,mesh:name},{...d,first:i+1,count:d.first+d.count-i-1}];
 w.draws.splice(index,1,...spans.filter(a=>a.count));
 n.fold={id:i,index,pieces:spans.filter(a=>a.count).length};
 if(step==='off')return;
 const batches=[],lights=[];
 function unit(x,y,z,a){
  const c=cos(a),s=sin(a);
  const pt=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v];
  const origin=z;
  const local=(X,Y,Z)=>[c*(X-x)-s*(Z-z),Y-y,s*(X-x)+c*(Z-z)];
  const route=(label,points)=>n.routes.push({label,points:points.map(p=>pt(...p))});
  const camera=(key,start,target,fov=58)=>{
   const [x,y,z]=pt(...start),[u,h,v]=pt(...target);
   const yaw=atan2(x-u,z-v)*180/PI,pitch=atan2(y-h,hypot(x-u,z-v))*180/PI;
   for(const mood of ['day','night']){
    const id='ln'+key+'-'+mood;n.shots.push(id);
    w.shotsExtra[id]={x,y,z,dist:0,yaw,pitch,fov,mood,indoor:false};
   }
  };
  const p=(label,u,h,v,r,col,k,soft=.45)=>{
   const pos=pt(u,h,v);
   lights.push(...pos,r,...col.map(v=>v*k),soft,0,-1,0,-.46);
   n.lamps.push({label,pos,r,col,k});
  };
  const localBatches=new Map();
  const put=(label,mesh,u,h,v,W,H,T,col,m=metal,angle=0,seed=.25)=>{
   assert([W,H,T].every(t=>Number.isFinite(t)&&t>0),'piece '+label);
   if(!localBatches.has(mesh)){
    const o={mesh,items:[],origin:[x,y,z],near:600};
    batches.push(o);localBatches.set(mesh,o);
   }
   const row=[...pt(u,h,v),a+angle,W,H,T,m+(mesh==='box'?0:16),...col,seed];
   localBatches.get(mesh).items.push({label,row});
  };
  const b=(key,u,h,v,W,H,T,col,m,angle,seed)=>put(key,'box',u,h,v,W,H,T,col,m,angle,seed);
  const span=(key,l,r,bottom,top,z,Z,col,m=plaster)=>b(key,(l+r)/2,bottom,(z+Z)/2,r-l,top-bottom,Z-z,col,m);
  const cyl=(key,u,h,v,d,H,col,m=metal)=>put(key,'cyl',u,h,v,d,H,d,col,m);
  function replace(id,label,l,r,bottom,top,z,Z,col,m=plaster){
   const k=id*12;
   const X=D[k],Y=D[k+1],A=D[k+3],V=D[k+2];
   assert(hypot(X-x,V-origin)<20&&abs(Y-y)<30&&abs(sin(A-a))<.001,'reused box '+id);
   const p=pt((l+r)/2,bottom,(z+Z)/2);
   n.tags[id]=label;n.permitted[id]=[0,1,2,3,4,5,6,7,8,9,10,11];
   D.set([...p,a,r-l,top-bottom,Z-z,m,...col,.25],k);
  }
  function pane(u,v,V,h,H){
   const holder={plan:w.plan},g=glazing(holder,{y,a,at:(u,v)=>{const [X,,Z]=pt(u,0,v);return[X,Z]}});
   g.side(u,v,V,h,H,-1);g.finish(v);
   const [X,Y,Z]=pt(u,(h+H)/2,(v+V)/2);
   (w.shopPanes??=[]).push({...holder.atrialGlass,x:X,y:Y,z:Z});n.paneCount++;
  }
  return {a,pt,local,route,camera,p,put,b,span,cyl,replace,pane};
 }
 const props=i=>D.slice(i*12,12*i+12),color=i=>Array.from(props(i).slice(8,11));
 const deck=props(105133),hut=props(105134),wall=props(14238);
 assert(abs(deck[0]-283.76883)<.001&&abs(deck[2]-6889.0625)<.001&&abs(deck[4]-7.21794)<.001,'roof anchor');
 const A=deck[3]+PI,U=deck[4],x=deck[0]-cos(A)*U/2-sin(A)*7.5,z=deck[2]+sin(A)*U/2-cos(A)*7.5;
 const site=unit(x,hut[1],z,A),[cx,,cz]=site.local(...hut);
 const l=cx-hut[4]/2,r=cx+hut[4]/2,v=cz-hut[6]/2,V=cz+hut[6]/2,H=hut[5];
 assert(abs(l-.2975)<.001&&abs(V-7.126)<.002&&abs(wall[5]-16)<.001,'shed anchor');
 n.site.shed={x,y:hut[1],z,A,l,r,v,V,H,U};

 function bench(){
  const {pt,route,camera,p,put,b,cyl,span,replace,pane}=site;
  // A 2.8 m service storey fits above the original fourth window row.
  // Keep the original commercial base and slab, cornice and gable.
  const floor=-3.16,soffit=-.36,a=5.32,B=6.62,t=2.35,T=3.84,xc=(a+B)/2;
  const top=wall[5]-2.8;
  assert(abs(top-13.2)<.0001&&abs(wall[1]+top-hut[1]-floor)<.0001,'landing');
  D[12*14238+5]=top;n.permitted[14238]=[5];n.tags[14238]='existing';
  const face=color(14238),cement=color(105133),paint=color(105134);
  span('service west',0,4.27,floor,soffit,0,15,face);
  span('service north',4.27,U,floor,soffit,0,1.2,face);
  span('service east',U-.17,U,floor,soffit,1.2,7,face);
  span('service south',4.27,U,floor,soffit,7,15,face);
  // Staff entrance at the boundary of the modelled service bay.
  span('staff door',4.27,4.31,floor,floor+2.14,4.66,5.77,sea,metal);
  b('staff handle',4.346,floor+.91,4.79,.072,.208,.031,ivory,metal);
  replace(105133,'deck west',0,a,soffit,0,0,15,cement,stone);
  span('deck east',B,U,soffit,0,0,15,cement,stone);
  span('deck north',a,B,soffit,0,0,t,cement,stone);
  span('deck south',a,B,soffit,0,T,15,cement,stone);
  span('anchor pier',xc-.48,xc+.48,floor,soffit,t-.12,t,face);
  for(const i of [-1,1]){
   const x=xc+i*.329;
   b('stile',x,floor,t+.232,.038,1.12-floor,.053,gun);
   for(const h of [floor+.25,-.46])b('ladder tie',x,h,t+.10,.042,.058,.21,gun);
   b('grab',x,.989,t+.231,.045,.114,.058,ivory);
   b('curb',xc+.651*i,0,(t+T)/2,.056,.108,T-t,gun);
   for(const z of [t+.02,T-.02])b('guard post',xc+.651*i,.108,z,.044,.914,.037,gun);
   for(const y of [.535,1.022])b('guard',xc+.651*i,y,(t+T)/2,.04,.037,T-t,gun);
  }
  for(let i=1;i<=12;i++)b('rung',xc,floor+i*(3.16/12)-.029,t+.238,.622,.029,.04,i>10?ivory:gun);
  // Upstanding hinged cover and its full-width hinge plate.
  b('hatch bracket',xc,0,t-.024,B-a,.075,.065,gun);
  b('hatch cover',xc,.075,t-.024,B-a,1.46,.058,sea);
  for(const h of [.155,1.28])b('rib',xc,h,t+.02,1.22,.048,.034,gun);
  b('open guard gate',a-.056,1.022,T-.602,.032,.038,1.25,sea);
  for(const h of [.57,.923])b('gate pin',a-.023,h,T-.015,.077,.126,.055,ivory);
  // Footwork stays inside the guard. The 7.2 m perimeter is independent
  // of the drying fixture and remains usable before that fixture exists.
  function rail(x,z,X,Z){
   const width=hypot(x-X,z-Z),angle=atan2(x-X,Z-z)+PI/2;
   const k=Math.max(1,Math.ceil(width/1.8));
   for(let i=0;i<=k;i++){
    const a=x+(X-x)*i/k,b0=z+(Z-z)*i/k;
    b('edge foot',a,0,b0,.079,.045,.079,gun);
    b('edge post',a,.045,b0,.035,.998,.035,gun);
   }
   for(const h of [.55,1.043])b('edge rail',(x+X)/2,h,(z+Z)/2,width+.035,.036,.034,gun,metal,angle);
  }
  rail(.107,V-.04,.107,14.86);rail(.208,14.948,U-.165,14.948);
  rail(U-.098,14.895,U-.098,.126);rail(U-.19,.1,.137,.1);
  rail(.11,.205,.11,v+.06);
  n.site.hatch={a,B,t,T,xc,floor};
  route('landing to ladder',[[4.76,floor,5.17],[xc,floor,5.17],[xc,floor,3.19]]);
  camera('Hatch',[6.243,3.15,6.985],[5.743,.634,3.829],61);
  camera('Service',[5.924,floor+1.557,6.054],[5.958,floor+1.404,2.735],61);
  b('landing fixture',5.866,soffit-.057,5.176,.171,.057,.842,warm,glow,0,1.23);
  p('landing',5.866,soffit-.109,5.176,2.44,warm,3.56);
  if(!selected.has('bench'))return;
  // Preserve existing shed and roof extents. A 1.25 m side opening slides
  // toward the rear, leaving a full step-free path from the roof hatch.
  const L=1.58,R=6.485,sill=.725,head=2.288,entry=4.56,exit=5.81;
  replace(105134,'gable return',l,r,0,H,v,v+.14,paint);
  span('gable return',l,r,0,H,V-.14,V,paint);
  span('east wall',r-.14,r,0,H,v+.14,entry,paint);
  span('east wall',r-.14,r,0,H,exit,V-.14,paint);
  span('door header',r-.14,r,2.204,H,entry,exit,paint);
  span('west pier',l,l+.14,0,H,v+.14,L,paint);
  span('west pier',l,l+.14,0,H,R,V-.14,paint);
  span('west parapet',l,l+.14,0,sill,L,R,paint);
  span('west beam',l,l+.14,head,H,L,R,paint);
  span('sill',l-.083,l+.19,sill,sill+.061,L,R,oak,wood);
  span('fascia',l-.059,l+.14,head-.086,head,L,R,sea,metal);
  span('ceiling',l+.14,r-.14,H-.065,H,v+.14,V-.14,ivory);
  for(const z of [L+.034,2.53,4.677,5.635,R-.034])b('window post',l+.049,sill+.061,z,.138,head-sill-.147,.068,sea);
  pane(l+.035,L+.068,R-.068,sill+.061,head-.086);
  for(const z of [entry+.027,exit-.027])b('door jamb',r-.074,0,z,.155,2.204,.054,sea);
  b('sliding track',r+.048,2.219,4.55,.113,.099,2.68,gun);
  b('pocket door',r+.051,.016,3.905,.053,2.203,1.264,sea);
  b('grip',r+.093,.892,4.41,.034,.348,.024,ivory);
  for(const z of [1.03,6.81])b('barge',l-.031,.012,z,.078,H-.012,.099,coal,wood);
  n.site.opening={L,R,sill:sill+.061,head:head-.086,entry:entry+.054,exit:exit-.054};
  route('roof to station',[[xc,0,4.26],[xc,0,5.185],[2.66,0,5.185],[2.66,0,3.78]]);

  // Treadle and lockstitch head stand between two steel end frames. Local
  // +x faces the operator. The spools and treadle remain in the opening.
  const table=1.33,z0=3.69,topY=.956;
  const B0=(u,y,t,dx,h,d,col,m=metal)=>b('lockstitch',table+u,y,z0+t,dx,h,d,col,m);
  for(const sign of [-1,1]){
   B0(0,0,sign*.963,.75,.061,.131,black);
   for(const x of [-.253,.253])B0(x,.061,sign*.963,.054,.781,.055,gun);
   B0(0,.842,sign*.963,.682,.048,.091,gun);
  }
  B0(-.248,.18,0,.065,.068,1.88,sea);B0(.028,.07,.187,.312,.075,.326,gun);
  B0(-.069,.143,.071,.026,.496,.022,gun);B0(-.074,.639,.105,.282,.251,.33,gun);
  B0(0,.890,0,.827,.066,2.349,oak,wood);
  B0(.017,topY,0,.297,.04,.845,black);
  B0(.044,.996,.239,.201,.32,.203,celadon);
  B0(.041,1.316,-.031,.212,.139,.76,china);
  B0(.039,1.104,-.32,.169,.212,.158,china);
  B0(-.07,1.329,-.021,.012,.039,.48,sea);
  B0(.039,1.003,-.341,.019,.101,.02,gun);
  B0(.033,.996,-.322,.075,.011,.037,black);
  for(const [d,z,w,col] of [[.22,.397,.094,black],[.179,.449,.022,oak],[.061,.467,.018,china]])
   put('wheel','disc',table+.041,1.367-d/2,z0+z,d,d,w,col,metal);
  B0(-.291,.956,.714,.029,.804,.029,gun);
  for(const h of [1.079,1.759])B0(-.291,h,.714,.028,.019,.414,gun);
  for(const s of [-1,1]){
   const Z=z0+.716+.133*s;
   cyl('thread',table-.291,1.098,Z,.164,.016,gun);
   put('thread','inThreadCone',table-.291,1.114,Z,.113,.223,.113,s>0?red:ivory,linen);
   cyl('thread',table-.291,1.336,Z,.008,.423,s>0?red:ivory,linen);
  }
  put('fabric','inPressCloth',table-.187,.476,z0-.46,.584,.51,.622,red,linen,-PI/2);
  // A narrow supported bolt rack, visible through the small north light.
  for(const z of [1.33,2.39])b('rack',1.53,0,z,.454,1.81,.048,sea);
  for(const y of [.807,1.297,1.81])b('rack',1.53,y,1.86,.454,.043,1.012,oak,wood);
  for(let j=0;j<4;j++){
   cyl('bolts',1.53,.850,1.486+j*.244,.182,.426,[red,china,ink,ivory][j],linen);
   cyl('bolts',1.53,1.276,1.486+j*.244,.067,.021,oak,wood);
  }
  for(let i=0;i<4;i++)put('fold','inFold',1.508,1.34+i*.089,1.838,.763,.089,.386,[ink,rust,china,green][i],linen,PI/2);
  // The press rail holds one pair of coats in side profile. Bolted fittings
  // and the glass sit entirely inside the shed's old masonry envelope.
  b('press mount',1.51,1.89,V-.201,.212,.183,.122,sea);
  b('press rail',1.51,1.957,6.029,.035,.033,(V-.262-6.029)*2,gun);
  for(const [z,col] of [[5.48,green],[5.981,rust]]){
   b('hook',1.51,1.789,z,.023,.168,.022,gun);
   for(const [m,c] of [['inBlazer',col],['inRevers',col.map(v=>v*1.25)],['inShirt',ivory]])
    put('work coats',m,1.51,.865,z,.606,.931,.303,c,linen,-PI/2);
  }
  for(const [z,len] of [[1.897,.727],[3.6,1.571],[5.81,.795]]){
   const x=.874;
   for(const s of [-1,1])b('stay',x,2.266,z+s*.341*len,.018,H-.065-2.266,.018,gun);
   b('lamp hood',x,2.182,z,.181,.084,len,sea);
   b('diffuser',x,2.165,z,.134,.017,len-.068,warm,glow,0,1.52);
   p('bench',x,2.094,z,2.846,warm,z===3.6?8.75:5.67,.53);
  }
  // Threshold and lower landing lamps are shielded from the flat.
  b('porch',r+.142,2.325,5.201,.284,.068,.574,gun);
  b('porch lens',r+.174,2.308,5.201,.154,.017,.412,warm,glow,0,1.44);
  p('porch',r+.235,2.265,5.2,2.92,warm,3.48);
  camera('Mend',[-3.48,1.78,4.02],[1.403,1.233,3.749],41);
  camera('Threshold',[3.803,1.513,6.057],[1.236,1.06,3.798],60);
 }
 if(selected.has('bench')||selected.has('rail'))bench();

 function drying(){
  const {route,camera,p,put,b,cyl}=site;
  const X=3.118,L=8.502,R=13.208,Z=(L+R)/2,h=1.716;
  n.site.rail={X,L,R,h};
  // Suspended cloth hangs on the original Thread Lane fold mesh. Three
  // short, bolted steel standards take the rail and low forward lamps.
  for(const [i,z] of [L,10.76,R].entries()){
   b('pedestal',X,0,z,.476,.098,.334,[.197,.199,.186],stone);
   b('socket',X,.098,z,.156,.165,.137,gun);
   b('standard',X,.263,z,.061,1.557,.057,sea);
   b('cap',X,1.82,z,.091,.055,.078,gun);
   for(const s of [-1,1])cyl('fixing',X+s*.156,.098,z,.046,.018,gun);
   const offset=i===0?.191:i===1?.006:-.201;
   b('lamp arm',X-.369,1.763,z,.701,.045,.037,sea);
   b('lamp heel',X-.693,1.637,z,.048,.126,.044,gun);
   b('lamp shade',X-.693,1.561,z+offset,.236,.076,.501,sea);
   b('opal',X-.69,1.541,z+offset,.163,.020,.432,warm,glow,0,1.753);
   p('rail',X-.69,1.481,z+offset,2.11,[1,.702,.445],2.41,.51);
  }
  b('line',X,h-.02,Z,.038,.038,R-L+.091,gun);
  for(const [i,[z,W,H,col]] of [
   [8.978,.653,.838,[.796,.675,.48]],[9.864,.884,1.082,sea],[10.473,.241,.566,rust],
   [11.284,.745,.962,red],[12.296,.966,1.173,[.672,.718,.683]]
  ].entries()){
   put('cloth','threadCotton',X,h-.012,z,W,H,.78,col,linen,-PI/2);
   for(const s of [-1,1])b('peg',X-.034,h-.041,z+s*W*.343,.054,.137,.027,i%2===0?oak:ivory,wood);
  }
  route('roof to rail',[[5.97,0,4.26],[5.97,0,8.15],[3.91,0,8.15],[3.91,0,13.17]]);
  camera('Dry',[.474,2.184,7.973],[3.012,1.008,10.607],60);
  camera('Route',[6.09,2.62,12.96],[4.731,1.11,7.316],59);
 }
 if(selected.has('rail'))drying();

 function letters(){
  const board=props(11257),host=props(11256),cap=props(145391),hut=props(145392);
  const F=unit(board[0],cap[1]+cap[5],board[2],board[3]);
  const {local,route,camera,b,span,replace}=F;
  const Y=cap[1]+cap[5],face=local(...host)[2]-host[6]/2,rear=board[6]/2;
  const [cx,,cz]=local(...hut),left=cx-hut[4]/2,right=cx+hut[4]/2,fore=cz-hut[6]/2,end=cz+hut[6]/2;
  assert(abs(board[0]-354.0694)<.001&&abs(face-.30)<.002&&abs(rear-.2)<.001&&abs(fore-6.95)<.002,'sign faces');
  const width=board[4],base=board[1]-Y;
  for(const d of w.draws)if(d.mesh==='box'&&!d.mover)for(let i=d.first;i<d.first+d.count;i++){
   const k=12*i;
   if(abs(D[k]-board[0])>1||abs(D[k+2]-board[2])>8||abs(D[k+1]-32.45)>1.2)continue;
   const [x,y,z]=local(...props(i));
   if(abs(x)>6.61||abs(z+.24)>.002||abs(D[k+5]-.381)>.002||abs(D[k+6]-.18)>.001)continue;
   assert((D[k+7]&15)===0&&abs(D[k+3]-F.a)<.001,'plain letter '+i);
   n.permitted[i]=[7,8,9,10,11];n.tags[i]='letter';n.letters.push(i);
   D.set([glow,.998,.773,.508,.811],k+7);
  }
  assert(n.letters.length===71,'expected 71 runs, found '+n.letters.length);
  // Real mounting rails bridge the old 100 mm gap to 11256.
  for(let i=0;i<4;i++)span('board ties',-width*.49,width*.49,base+.38+3.36*i,base+.53+3.36*i,rear,face,gun,metal);
  // Cut a sheltered service recess into the existing roof headhouse.
  const core=color(145392),door=-3.63,H=hut[5],back=fore+1.92;
  replace(145392,'headhouse',left,right,0,H,back,end,core);
  span('headhouse',left,door-.649,0,H,fore,back,core);
  span('headhouse',door+.649,right,0,H,fore,back,core);
  span('headhouse',door-.649,door+.649,2.254,H,fore,back,core);
  b('access panel',door,0,back-.029,1.154,2.157,.058,sea);
  b('pull',door+.442,.894,back-.097,.033,.341,.081,ivory);
  // Two carrier tracks on the original roof. The empty service cradle
  // parks below the lettering. No powered travel or access gameplay.
  const L=-5.842,R=-1.418,Z=-1.213,deck=30.074-Y;
  n.site.sign={face,rear,board:11257,anchors:[11256,145391],L,R,Z,deck,Y};
  for(const v of [.579,1.397]){
   b('carrier bed',0,0,v,14.67,.065,.162,gun);
   b('carrier',0,.065,v,14.67,.045,.077,black);
  }
  for(const x of [L,R]){
   for(const v of [.579,1.397]){
    b('carriage',x,.11,v,.372,.107,.219,sea);
    b('davit post',x,.217,v,.11,1.135,.117,gun);
   }
   b('davit',x,1.352,.081,.102,.142,2.899,gun);
   b('counterweight',x,.259,1.653,.356,.688,.391,gun);
   b('counterweight tie',x,.432,1.447,.131,.186,.126,gun);
   b('head',x,1.253,Z,.212,.106,.248,black);
   for(const d of [-.052,.052])b('line',x+d,deck+.56,Z,.016,1.253-deck-.56,.015,black);
   b('hoist',x,deck,Z,.172,.56,.392,sea);
   b('basket end',x,deck+.56,Z,.099,.498,.059,gun);
  }
  b('cradle',door,deck-.102,Z,R-L+.25,.102,1.108,gun);
  for(const d of [-1,1]){
   const z=Z+.492*d;
   for(const x of [L,door-1.228,door+1.228,R])b('cradle post',x,deck,z,.044,1.042,.039,gun);
   for(const h of [0,.55,1.042])b('guard',door,deck+h,z,R-L+.07,h===0?.087:.034,.035,gun);
   b('gate',door+d*.592,0,1.751,.055,1.087,.052,gun);
   b('mooring',door+d*.865,0,1.842,.188,.109,.237,black);
   b('anchor eye',door+d*.865,.109,1.842,.054,.133,.051,ivory);
  }
  b('boarding gate',door,1.042,1.751,1.153,.046,.042,gun);
  route('headhouse to gate',[[door,0,back-.64],[door,0,2.355]]);
  route('basket floor',[[L+.545,deck,Z],[R-.545,deck,Z]]);
  camera('Kontor',[1.71,-10.245,-18.67],[0,-11.53,-.22],44);
  camera('Davit',[-7.278,3.675,3.959],[-3.67,.723,.68],55);
  camera('Boarding',[-.339,3.071,4.261],[door,.995,4.738],65);
  camera('Cradle',[-7.646,deck+2.061,-4.695],[door,deck+.597,Z],50);
 }
 if(selected.has('sign'))letters();

 const data=new Float32Array(D.length+batches.reduce((s,d)=>s+d.items.length*12,0));
 data.set(D);let next=w.copies;
 for(const q of batches){
  const {mesh,near,items,origin:[x,y,z]}=q;
  w.draws.push({mesh,x,y,z,r:29,near,first:next,count:items.length});
  for(const {row,label} of items){data.set(row,next*12);n.tags[next++]=label;}
 }
 w.data=data;w.copies=next;
 w.threadLane.street.practicals=[...old,...lights];
}
