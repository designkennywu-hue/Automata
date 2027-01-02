// T-066. Private block study. Reuse the B21 wall and return records and
// frame meshes. Five new glazed openings, two blind bays over the flights.
import {wood,parquet,metal,plaster,tile,glow} from '../../src/chunk/room-kit.js';
import {glazing} from '../../src/chunk/vale-glass.js';
const {abs,min,max,sin,cos,PI,hypot,atan2}=Math;
const plain=8397; // Dry tinted concrete from the hall study.
export function linenRooms(w){
 const d=w.data,{at,local,x,y,z,U,H,a}=w.linenEntry,h=y+H,
  n=w.linenNight,t=w.linenTrial,o=t.opening;
 const report=w.linenRooms={changed:{},lamps:[],added:[],start:w.copies,rows:[],windows:[],shots:[],finish:[],faces:[]};
 const put=(i,vals,k=0)=>{
  if(i>=report.start)throw Error('Invalid retained record');
  report.changed[i]??=Array.from(d.slice(i*12,i*12+12));
  d.set(vals,i*12+k);
 };
 const chalk=[.64,.62,.52],cream=[.68,.622,.502],plum=[.21,.091,.082],pine=[.063,.164,.156],bay=[.112,.29,.255],
  clay=[.482,.165,.087],ash=[.432,.262,.142],oak=[.305,.162,.077],ink=[.059,.082,.09],tileC=[.29,.41,.40];
 const b=(name,l,r,v,V,j,J,color=chalk,mat=plaster)=>{
  if(!(l<r&&v<V&&j<J))throw Error(name+' dimensions');
  const [X,Z]=at((l+r)/2,(v+V)/2);
  report.rows.push([name,l,r,v,V,j,J]);
  report.added.push(X,h+j,Z,a,r-l,J-j,V-v,mat,...color,.317);
 };
 const locate=i=>local(d[12*i],d[12*i+2]),rows=t.rows;
 const glassHolder={plan:w.plan},glass=glazing(glassHolder,{y:h,a,at});
 const windows={N:['n0','n1'],W:['w0','w1','w2'],E1:['e0'],E2:['e1']};
 const next={w0:5.45,w1:8.38,e0:2.54};
 const moved={};
 for(const keys of Object.values(windows))for(const key of keys){
  const id=t.found[key],i=id*12,[u,v]=locate(id);
  const centre=next[key]??(key[0]==='n'?u:v),width=key==='w0'?1.98/.81:d[i+4];
  const [X,Z]=at(u,typeof next[key]==='number'?centre:v);
  put(id,[X,d[t.found.frame*12+1],Z,d[i+3],width]);
  moved[key]=centre-v;
  report.windows.push({id,key,centre,width});
 }
 // Two original timber shutters at the bedroom rear and the folding
 // leaf on the west stair. Match anchors by position in either fleet.
 let count=0;
 for(const D of w.draws)if(D.mesh==='evFold'||D.mesh==='evShutter')for(let i=D.first;i<D.first+D.count;i++){
  const [u,v]=locate(i),k=i*12;
  if(abs(d[k+1]-(h-0.957))>.002)continue;
  const west=abs(u+.322)<.01&&abs(v-7.50)<.005,
   rear=abs(v+.066)<.02&&(abs(u-3.238)<.008||abs(u-7.176)<.008);
  if(!west&&!rear)continue;
  const [X,Z]=at(u,v+(west?moved.w1:0));
  put(i,[X,d[k+1]+1.394,Z]);count++;
 }
 if(count!==3)throw Error('8A shutter count '+count);
 for(const [side,keys] of Object.entries(windows)){
  const queue=rows.map((r,i)=>[r[0],i]).filter(([name])=>name.startsWith(side+' ')).map(t=>t[1]);
  const span=(key,t0,t1,Y,J,back,front,paint=chalk,mat=plaster)=>{
   const p=side==='N'?[t0,t1,back,front]:side==='W'?[back,front,t0,t1]:[U-front,U-back,t0,t1];
   const [u,B,v,V]=p,[X,Z]=at((u+B)/2,(v+V)/2);
   if(!(u<B&&v<V&&Y<J))throw Error('Inverted opening '+key);
   const i=queue.shift();
   put(t.start+i,[X,h+Y,Z,a,B-u,J-Y,V-v,mat,...paint,.316]);
   rows[i]=[key,u,B,Y,J,v,V];
  };
  const l=side==='N'?0:side==='E2'?o.b+.048:.20;
  const r=side==='N'?U:side==='E1'?o.a-.048:14.80;
  span('head',l,r,o.head,3.5,0,.2);
  let edge=l;
  for(const key of keys){
   const {centre:c,width}=report.windows.find(t=>t.key===key);
   const L=c-.405*width,R=c+.405*width,post=.012*width;
   const blind=key==='w1'||key==='w2';
   span('pier',edge,L,0,o.head,0,.2);
   span('below',L,R,0,blind?o.head:o.sill-.045,0,.2);
   for(const [a,b] of [[L,c-post],[c+post,R]]){
    if(blind)span('recessed panel',a,b,o.sill,o.head,-.014,0,[.069,.092,.097],metal);
    else {
     // Split sill at its midpoint for the original two panel slots.
     span('sill',a===L?L:c,b===R?R:c,o.sill-.045,o.sill,0,.235,oak,wood);
     if(side==='N')glass.end(a,b,o.sill,o.head,o.head,-.015,-1);
     else if(side==='W')glass.side(-.015,a,b,o.sill,o.head,-1);
     else glass.side(U+.015,a,b,o.sill,o.head,1);
    }
   }
   edge=R;
  }
  span('end',edge,r,0,o.head,0,.2);
  if(queue.length)throw Error('Inconsistent bay ledger');
 }
 glass.finish(7.5);
 w.shopPanes.push({...glassHolder.atrialGlass,x,y:h+1.57,z});
 const street=w.threadLane.street,power=street.practicals;
 function point(label,X,Y,Z,P,col,k,r,axis,cut){
  const d=hypot(...axis),data=[X,Y,Z,P,...col.map(q=>q*k),r,...axis.map(e=>e/d),cut];
  power.push(...data);
  report.lamps.push({label,data});
 }
 // Replace speckled slab faces only. Both the workshop and accessible
 // roof are part of one continuous slab around the inspection hatch.
 for(const [key,label] of Object.entries(n.tags))if(label.startsWith('deck ')){
  put(+key,[plain,.284,.297,.301,.34],7);report.finish.push(+key);
 }
 if(report.finish.length!==4)throw Error('Workshop slab count');
 const shed=n.site.shed,c=cos(shed.A),s=sin(shed.A);
 for(const [v,p] of [[1.897,23],[3.60,32],[5.81,17]]){
  const X=shed.x+c*.939+s*v,Z=shed.z-s*.939+c*v;
  // An inward lobe from each existing ceiling diffuser reaches the
  // back wall 3.66 m away. Retain the original downward task light.
  point('mending wall',X,shed.y+2.112,Z,5.56,[1,.707,.466],p,.52,[3.66*c,-.92,-3.66*s],.81);
 }
 const channels=[];
 for(const i of n.letters){
  const k=i*12,[X,Y,Z,A,B,J,T,M]=d.slice(k,k+8);
  if(M!==glow||abs(J-.381)>.003)throw Error('KONTOR stroke');
  put(i,[plaster,.96,.931,.807,.316],7);
  const inset=.057,N=.023;
  const off=(T+N)/2;
  channels.push(X-sin(A)*off,Y+inset,Z-cos(A)*off,A,B-2*inset,J-2*inset,N,glow,1,.837,.624,1.658);
  report.faces.push(i);
 }
 // The plan's L-shaped apartment. Plain volumes, no set dressing.
 const E=U-.20;
 const partition=(key,u,B,v,V,col=chalk)=>b(key,u,B,v,V,0,3.50,col);
 partition('bedroom party wall',5.33,5.45,.20,3.92);
 partition('main return',.20,3.90,3.80,3.92);
 partition('second return',6.75,E,3.80,3.92,[.204,.306,.31]);
 partition('third return',3.90,4.02,3.92,5.08);
 partition('third return',3.90,4.02,6.36,6.84);
 partition('bath north',4.10,6.65,6.84,6.98,tileC);
 partition('bath return',6.51,6.65,6.98,7.26,tileC);
 partition('bath return',6.51,6.65,8.56,9.95,tileC);
 partition('reserved lift',4.10,6.65,9.95,12.18,wallGreen());
 function wallGreen(){return [.14,.252,.209]}
 b('lift doors',4.61,5.93,12.38,12.398,0,2.38,[.29,.34,.35],metal);
 // Sliding leaves against the outside face of a solid wall. Keep
 // 1.18 m minimum net openings free below the lintels.
 function slide(name,across,u,B,v,V,left,right,Y=2.36){
  const put=(l,r,d,D,t,T,col,mat)=>across?b(name,l,r,d,D,t,T,col,mat):b(name,d,D,l,r,t,T,col,mat);
  put(u,B,v,V,Y+.095,3.5,chalk,plaster);
  put(u,B,v,V,Y,Y+.095,pine,metal);
  for(const x0 of [u,B-.05])put(x0,x0+.05,v,V,0,Y,pine,metal);
  put(left,right,v-.057,v,.018,Y,oak,wood);
 }
 slide('main',true,3.90,5.33,3.80,3.92,2.53,3.90);
 slide('second',true,5.45,6.75,3.80,3.92,6.75,8.02);
 slide('third',false,5.08,6.36,3.90,4.02,3.93,5.08);
 slide('bath',false,7.26,8.56,6.51,6.65,8.56,9.87);
 function bed(name,x,z,bx,bz,col){
  b(name,x,x+bx,z,z+bz,0,.245,oak,wood);
  b(name,x,x+bx,z,z+bz,.245,.502,col);
 }
 bed('main bed',.53,.53,1.65,2.08,[.61,.615,.47]);
 bed('second bed',8.41,.53,1.14,2.02,[.282,.406,.477]);
 bed('guest bed',.55,4.28,1.10,2.0,[.644,.485,.326]);
 b('low chest',2.82,4.47,.50,1.04,0,.52,ash,wood);
 b('low chest',5.61,6.93,.49,1.03,0,.52,ash,wood);
 b('guest wardrobe',2.26,3.64,4.08,4.585,0,2.14,pine);
 b('hall storage',4.23,5.88,6.42,6.84,0,2.14,clay);
 b('shower tray',4.34,5.37,7.12,8.08,0,.055,tileC,tile);
 b('washer',4.34,5.09,9.14,9.80,0,.92,cream);
 b('basin',5.36,6.19,9.24,9.80,0,.86,ash,wood);
 b('toilet',5.79,6.36,7.01,7.375,0,.49,cream);
 b('sofa seat',7.01,9.53,4.28,5.16,0,.425,clay);
 b('sofa back',7.01,9.53,4.28,4.48,.425,.899,[.445,.154,.087]);
 for(const x0 of [7.01,9.39])b('arm',x0,x0+.14,4.48,5.16,.425,.662,clay);
 // End of the desk stays below the B21 lower image ray in both poses.
 function table(name,x,X,z,Z,h,t,c){
   for(const u of [x+.047,X-.127])for(const v of [z+.045,Z-.125])b(name,u,u+.08,v,v+.08,0,h-t,oak,wood);
   b(name,x,X,z,Z,h-t,h,c,wood);
 }
 table('desk',9.389,9.979,6.39,8.68,.727,.064,ash);
 b('desk chair',8.66,9.26,6.27,6.87,0,.451,pine);
 b('desk back',8.66,8.74,6.27,6.87,.451,.86,pine);
 b('cook',6.65,7.28,9.95,12.20,0,.846,oak,wood);
 b('counter',6.65,7.28,9.95,12.20,.846,.92,cream,plain);
 b('upper cupboards',6.65,7.06,9.95,12.20,1.62,2.39,pine);
 table('dining',8.78,9.84,10.14,11.84,.755,.067,ash);
 for(const v of [9.67,11.93])b('dining chair',9.10,9.63,v,v+.40,0,.46,clay);
 b('bench',9.88,E,12.68,14.68,0,.442,bay);
 b('shoes',6.65,7.72,14.47,14.80,0,1.09,oak,wood);
 // Practical strips fixed to the ceiling. Reserve lamp rows in the
 // same bank as B21 so the fixtures switch with the native sky.
 const warm=[1,.73,.494];
 for(const [u,v,len,power,radius] of [[2.76,2.17,1.57,15,4.65],[7.39,2.31,1.56,15,4.56],
 [2.15,5.47,1.08,11,4.22],[4.98,5.52,.78,15,4.11],[5.46,8.27,.93,12,3.89],
 [8.16,6.15,1.56,26,5.3],[8.36,8.79,1.48,24,5.08],[8.44,11.34,1.68,21,4.89],
 [8.42,13.70,1.36,13,4.51],[5.26,13.46,.88,10,3.74]]){
  b('ceiling strip',u-len/2,u+len/2,v-.092,v+.092,3.45,3.5,warm,glow);
  report.added[report.added.length-1]=1.15;
  const [X,Z]=at(u,v);
  point('ceiling',X,h+3.266,Z,radius,warm,power,.665,[0,-1,0],.03);
 }
 const data=new Float32Array(d.length+report.added.length+channels.length);
 data.set(d);data.set(report.added,d.length);data.set(channels,d.length+report.added.length);
 const [X,Z]=at(5.2,7.5);
 w.draws.push({mesh:'box',x:X,y:h+1.75,z:Z,r:10.28,near:4200,first:w.copies,count:report.added.length/12});
 const board=n.site.sign.board*12;
 w.draws.push({mesh:'box',x:d[board],y:32.48,z:d[board+2],r:7.84,near:4200,first:w.copies+report.added.length/12,count:channels.length/12});
 w.copies=data.length/12;w.data=data;
 function lens(name,u,E,v,U,Y,V,fov){
  const [x,z]=at(u,v),[X,Z]=at(U,V);
  for(const mood of ['day','night']){
   const id='ln'+name+'-'+mood;
   const p=w.shotsExtra[id]={x,y:h+E,z,dist:0,yaw:atan2(x-X,z-Z)*180/PI,pitch:atan2(E-Y,hypot(X-x,Z-z))*180/PI,fov,mood,indoor:true};
   report.shots.push(id);
  }
 }
 lens('Entry',7.46,1.56,13.89,8.29,1.21,10.63,73);
 lens('Kitchen',7.99,1.56,10.57,8.82,1.17,6.57,72);
 lens('Hall',7.45,1.59,6.55,4.34,1.26,4.97,75);
 lens('Stair',2.82,-3.05,7.92,2.818,-1.31,11.543,71);
 lens('Lobby',5.66,1.61,13.26,4.07,1.222,13.755,81);
 lens('BackRow',5.366,4.952,-9.56,5.206,1.117,0,55);
 lens('StairRow',-10.57,5.07,8.78,.225,1.21,8.02,59);
}
