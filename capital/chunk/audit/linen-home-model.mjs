// Private B23 stage. Input is the approved B22 page, after linenRooms.
// Coordinates are from the north-west corner. Heights relative to floor 8.
import {wood,metal,brass,linen,jacket,glow,china,plaster,tile,parquet} from '../../src/chunk/room-kit.js';
import {lay,MESH} from '../../src/meshes.js';
import {approach} from './linen-home-approach.mjs';
import {rooms} from './linen-home-rooms.mjs';
import {daybook} from './linen-home-life.mjs';
const {min,max,sin,cos,PI,abs,hypot}=Math;
export function linenHome(w){
 const f=w.linenEntry,t=w.linenTrial,r=w.linenRooms,n=w.linenNight;
 const {at,a,U,y,H}=f,base=y+H,D=w.data;
 if(!f||f.flights.length!==14||!r||n.step!=='bench+rail+sign')throw Error('8A base');
 const h=w.linenHome={start:w.copies,changed:{},added:[],lamps:[],aliases:{},renamed:{},shots:[],revisions:[]};
 const groups=new Map(),constant=[],power=w.threadLane.street.practicals;
 const patch=(i,offset,values)=>{
  if(!(i<h.start&&i>=0&&values.every(Number.isFinite)))throw Error('Unknown patch '+i);
  h.changed[i]??=Array.from(D.slice(i*12,i*12+12));D.set(values,i*12+offset);
 };
 const src=(k,ord=0)=>r.start+r.rows.map((row,i)=>[row[0],i]).filter(([s])=>k===s)[ord]?.[1];
 const finish=(id,m,c,seed)=>patch(id,7,[m,...(c||Array.from(D.slice(id*12+8,id*12+11))),seed??D[12*id+11]]);
 const tag=(i,m)=>{if((D[12*i+7]&8399)!==8197)throw Error('Expected aggregate '+i);h.aliases[i]=D[12*i+7];finish(i,m)};
 // All five city variants share the aggregate shader. Limit replacements
 // to the new stair, matching cast trim and all workroom rail pedestals.
 const cast=8397,vanilla=[.64,.62,.52];
 for(const [i,[key]] of f.records.entries())if(['tread','landing','street floor','threshold'].includes(key)){
  tag(f.start+i,cast);
  finish(f.start+i,cast,key==='tread'?[.464,.435,.371]:[.352,.343,.317],.346);
 }
 const s=n.site.shed,C=cos(s.A),S=sin(s.A);
 for(const [i,q] of Object.entries(n.tags))if(q==='pedestal')tag(+i,cast);
 for(const {mesh,first,count} of w.draws)if(['evCornice','evCorbel','evStone'].includes(mesh)){
  for(let i=first;i<first+count;i++){
   const k=i*12,x=D[k]-s.x,z=D[k+2]-s.z,u=C*x-S*z,v=S*x+C*z;
   if(u<-.70||u>s.U+.70||v<-.70||v>15.70||D[k+1]>30.0||D[k+1]<12.7)continue;
   tag(i,cast+16);
  }
 }
 if(Object.keys(h.aliases).length!==203)throw Error('Wrong cast edge count');
 for(const [i,[key]] of t.rows.entries())if(['sill backing','head backing'].includes(key))finish(t.start+i,plaster,vanilla,.316);
 // A palette shared between the stair, entry, kitchen and workbench.
 const palette={pale:[.68,.641,.532],azure:[.052,.169,.189],ink:[.025,.035,.043],
  night:[.019,.081,.089],cedar:[.321,.15,.063],peach:[.515,.294,.123],
  putty:[.456,.414,.351],sand:[.668,.539,.362],ivory:[.813,.767,.62],steel:[.384,.408,.403],
  gilt:[.525,.274,.078],amber:[1,.564,.266],sun:[1,.771,.548],tea:[.317,.406,.249],
  madder:[.548,.115,.033],indigo:[.048,.102,.175],sea:[.177,.337,.32]};
 const mats={wood,metal,brass,linen,jacket,glow,china,plaster,tile,parquet,cast};
 function emit(name,mesh,u,v,y,W,T,Y,c,m=wood,turn=0,seed=.436,id){
  const [X,Z]=at(u,v);
  const data=[X,base+y,Z,a+turn,W,Y,T,m+(mesh==='box'?0:16),...c,seed];
  if(!data.every(Number.isFinite)||min(W,T,Y)<=0||!MESH[mesh])throw Error(name+' '+mesh+' '+data);
  if(id!==undefined){
   if(mesh!=='box'||!Number.isFinite(id)||h.renamed[id])throw Error(name+' invalid reuse '+id);
   patch(id,0,data);h.renamed[id]=name;return;
  }
  const rec={name,mesh,u,v,y,W,T,Y,turn,m,seed};
  if(!groups.has(mesh))groups.set(mesh,[]);
  groups.get(mesh).push([data,rec]);
 }
 const b=(name,l,L,v,V,y,Y,c,m=wood,id,seed=.427)=>emit(name,'box',(l+L)/2,(v+V)/2,y,L-l,V-v,Y-y,c,m,0,seed,id);
 const cyl=(name,x,z,y,d,H,c,m=metal)=>emit(name,'cyl',x,z,y,d,d,H,c,m);
 function lamp(name,u,v,y,R,col,k,soft=.66,aim=[0,-1,0],cut=-.16,mode='day'){
  const [X,Z]=at(u,v),[A,B,T]=aim,l=hypot(...aim);
  const data=[X,base+y,Z,R,...col.map(v=>v*k),soft,(cos(a)*A+sin(a)*T)/l,B/l,(-sin(a)*A+cos(a)*T)/l,cut];
  const rec={name,mode,data};
  if(typeof mode==='number'){
   const lim=power.length-12*(10-mode);
   if(mode<5||mode>9||mode%1)throw Error('B22 practical');
   rec.before=power.splice(lim,12,...data);
  }else if(mode==='day')constant.push(...data);
  else throw Error(mode);
  h.lamps.push(rec);
 }
 const shot=(name,u,v,y,l,z,Y,fov)=>{
  const [X,Z]=at(u,v),[x0,z0]=at(l,z);
  for(const mood of ['day','night']){
   const id='ln'+name+'-'+mood;
   if(w.shotsExtra[id])throw Error(id);
   w.shotsExtra[id]={x:X,y:base+y,z:Z,dist:0,yaw:Math.atan2(X-x0,Z-z0)*180/PI,pitch:Math.atan2(y-Y,hypot(x0-X,z0-Z))*180/PI,fov,mood,indoor:true};
   h.shots.push(id);
  }
 };
 const K={w,h,f,t,r,n,base,U,E:U-.2,b,cyl,emit,lamp,shot,palette,mats,lay,MESH,src,finish,patch};
 approach(K);rooms(K);daybook(K);
 const lights=new Float32Array(w.lights.length+constant.length);lights.set(w.lights);lights.set(constant,w.lights.length);
 h.lightBase=w.lights.length;w.lights=lights;
 const data=new Float32Array(D.length+12*Array.from(groups.values()).reduce((sum,items)=>sum+items.length,0));data.set(D);
 for(const [mesh,group] of groups){
  const first=w.copies;
  let low=Infinity,high=-Infinity;
  for(const [row,rec] of group){
   rec.id=w.copies;h.added.push(rec);data.set(row,12*w.copies++);
   low=min(low,rec.y);high=max(high,rec.y+rec.Y);
  }
  w.draws.push({mesh,x:f.x,y:base+(low+high)/2,z:f.z,r:hypot(11.8,(high-low)/2),near:212,first,count:group.length});
 }
 w.data=data;
 w.shotsExtra.lnStreet={x:252.2181433346049,z:6900.546401675012,y:11.83,dist:0,yaw:94.45224014113815,pitch:0,fov:70,mood:'day'};
 h.shots.push('lnStreet');
}
