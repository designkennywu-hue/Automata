// Site 10. Only the rooms behind the accepted trades. Coordinates local
// to the original work markers. Positive v goes from pavement to arcade.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {json,repo,frame} from './school-court-base.mjs';
import {jobs,route,out,block} from './listen-doors.mjs';
import {area,intersect} from './campus-west-mesh.mjs';
const {abs,hypot,sin,cos,min,max}=Math;
const study=json(join(out,'survey.json')),reg=json(join(repo,'research/campus-register.json'));
const native=new Map([...study.rows,...study.outside].map(t=>[t.i,t]));
const old=i=>{assert(native.has(i),'Missing native row '+i);return native.get(i)};
const rear={2028:[[-648.19492772,5938.21882013],[-647.83551962,5960.74845139]],
 2025:[[-648.28201102,5960.71822922],[-647.94543825,5983.24729525]]};
const warm=[.256,.128,.065],trim=[.058,.082,.082],plaster=[.462,.379,.242],tile=[.121,.208,.18],red=[.44,.107,.048];
const samples=(i,j)=>Array.from({length:j-i+1},(_,k)=>k+i);
function plane(f,p){
 const [[u,v],[U,V]]=p.map(t=>f.local(...t));
 return q=>v+(q-u)*(V-v)/(U-u);
}
export function prepareWest(){
 const proof=json(join(out,'thresholds.json'));
 assert(proof.obstruction.prior&&proof.routes[2028].arcade.offset<.35);
 const edits=new Map(),added=[],details=[],materials={},panels=[],volumes=[],flats=[];
 function change(i,part){
   assert(!edits.has(i),'Repeated native row '+i);
   assert(part.length===12&&part.every(Number.isFinite)&&min(...part.slice(4,7))>0);
   edits.set(i,{...old(i),next:part});
 }
 function patch(i,values){
   const r=old(i).r.slice();
   for(const [k,val] of Object.entries(values))r[k]=val;
   change(i,r);
 }
 const add=(f,u,v,y,b,h,d,mat,rgb,tag)=>{
   const [x,z]=f.at(u,v);
   assert(min(b,h,d)>.0001,tag);
   const data=[x,y,z,f.a,b,h,d,mat,...rgb,.32];
   assert(data.every(Number.isFinite));
   added.push(data);details.push(tag);
 };
 const wedge=(name,p,low,high,mat,color)=>{
   if(area(p)<0)p=p.slice().reverse();
   assert(area(p)>.0001&&low<high,name);
   volumes.push({name:'listen_shop_'+name,p,low,high,mat,color});
 };
 for(const t of jobs){
   const id=t.plot,record=id===2025,plan=block.buildings[t.host].p;
   const {f,shop,width:earlyWidth}=route(t);
   const width=record?1.96:earlyWidth;
   const a=record?33916:33926,slab=old(a+4).r,span=slab[6];
   const [c,v0]=f.local(slab[0],slab[2]),left=c-slab[4]/2,right=c+slab[4]/2;
   const front=plane(f,[plan[0],plan[3]]),boundary=plane(f,rear[id]);
   const west=front(0),face=record?-5.065:left;
   assert(abs(v0-span/2)<.001&&abs(west+(record?1.6619:.6733))<.001);
   assert(abs(front(6)-west)<.0002);
   // The stock slab, sign and shelves stop inside the skew end wall.
   // Preserve the side of the aisle nearest the service door.
   const U=u=>record&&u< -1?-1+(u+1)*(face+1)/(left+1):u;
   const outside=boundary(0);
   const back=min(boundary(face),boundary(right))-.058;
   const depth=back/span,mid=(face+right)/2,across=right-face;
   assert(depth>.53&&depth<.84);
   const box=(l,r,z,Z,y,Y,mat,rgb,name)=>add(f,(l+r)/2,(z+Z)/2,y,r-l,Y-y,Z-z,mat,rgb,id+' '+name);
   const reposition=(i,L,R,Z,End)=>{
     const [x,z]=f.at((L+R)/2,(Z+End)/2);
     patch(i,{0:x,2:z,4:R-L,6:End-Z});
   };
   const move=(i,shift=0)=>{
     const p=old(i).r,[u,v]=f.local(p[0],p[2]);
     assert(abs(p[3]-f.a)<.00001,'Rotation '+i);
     reposition(i,U(u-p[4]/2),U(u+p[4]/2),(v-p[6]/2)*depth+shift,(v+p[6]/2)*depth+shift);
   };
   // Both kitchen and stock canopies plus primary sign, wall piers and the
   // floor-to-ceiling returns. Keep both staff door name plates readable.
   for(const i of samples(a,a+6))move(i);
   const sign=a+7,[su]=f.local(old(sign).r[0],old(sign).r[2]);
   const sc=U(su),sw=old(sign).r[4]/2;
   reposition(sign,sc-sw,sc+sw,west-.088,west-.018);
   box(sc-sw-.045,sc+sw+.045,west-.018,west+.069,12.913,13.474,0,trim,'blade back');
   panels.push(sign);
   const all=record?[...samples(195470,195498),...samples(197132,197192),208347,208348]:
     [...samples(33935,33941),...samples(195500,195536),...samples(203694,203697),...samples(203756,203758)];
   for(const i of all)move(i);
   if(record)panels.push(195494);
   // Split the rear screen either side of the new staff aperture. A narrow
   // solid return behind the display keeps people out of the tapered void.
   const x0=-width/2,x1=width/2;
   const wall=old(t.wall).r;
   const low=face+.18,high=right-.18,w=wall[6]*depth;
   const end=back-.009;
   for(const [l,r] of [[low,x0],[x1,high]])box(l,r,end-w,end,10.23,13.32,wall[7],wall.slice(8,11),'rear panel');
   box(x0,x1,end-w,end,12.58,13.32,wall[7],wall.slice(8,11),'staff transom');
   for(const s of [-1,1]){
     const edge=s*width/2;
     box(edge-.035,edge+.035,end-w-.06,end,10.23,12.6,0,trim,'staff jamb');
   }
   const leaf=old(t.leaf).r,side=t.plotEntry*(width/2+.04);
   reposition(t.leaf,side-.045,side+.045,end-w-.072-leaf[4],end-w-.072);
   // Shallow porch, open in front of the existing marker. Keep the original
   // lane clear and support the sign without closing the west approach.
   box(face,right,west,0,13.31,13.48,65,plaster,'porch soffit');
   for(const l of [face,right-.17])box(l,l+.17,west,0,10.21,13.31,65,plaster,'return');
   box(face,right,west,0,10.137,10.23,0,[.245,.23,.19],'sill');
   for(const l of [face+.18,right-.28])box(l,l+.1,west-.049,west,10.23,13.31,0,trim,'dress');
   // Fill the parts beside the operating job, including the sloped ends.
   const [w0,w1]=[plan[0],plan[3]], [b0,b1]=rear[id];
   const segment=(n,l,r,p)=>{
     if(r-l<.001)return;
     wedge(id+'_'+n,p,10.21,13.48,9,record?warm:tile);
     if(r-l<1.6)return;
     // Street datum, inset service boards and a water drip over each.
     const count=max(1,Math.round((r-l)/2.64)),pitch=(r-l)/count;
     for(let j=0;j<count;j++){
       const m=l+(j+.5)*pitch,half=.352*pitch;
       box(m-half,m+half,west-.065,west,10.68,12.74,0,trim,'street frame');
       box(m-half+.075,m+half-.075,west-.084,west-.065,10.79,12.65,7,[.104,.154,.158],'street glass');
       box(m-half-.05,m+half+.05,west-.205,west,12.745,12.835,0,record?red:plaster,'drip');
       if(j%2===0)box(m-.032,m+.032,west-.125,west-.084,10.79,12.65,0,trim,'centre rail');
     }
   };
   segment('south',f.local(...w1)[0],face,[w1,b1,f.at(face,boundary(face)),f.at(face,west)]);
   segment('north',right,f.local(...w0)[0],[f.at(right,west),f.at(right,boundary(right)),b0,w0]);
   // The existing home and music shop have street projections. Bring the
   // back of each projection to the revised plaster wall without changing
   // the occupied floor levels. Limit projection at the overhead cable.
   for(const i of record?[22704,22705,22706,33925]:[22709,22710,22711,22712,22713,22714,33942,33943]){
     const r=old(i).r,[u]=f.local(r[0],r[2]);
     const d=min(r[6],(i===22712||i===22714||i===22706)?.42:.315);
     const m=U(u),b=min(r[4],2*(m-face-.025),2*(right-m-.025));
     assert(b>.15,i);
     reposition(i,m-b/2,m+b/2,west-d,west);
     if(!record)flats.push(i);
   }
   // Require real volume clear from pavement to the other end of the
   // job. Include decorative mesh bounds in addition to physical props.
   const members=[...samples(a,a+7),...all,t.leaf];let close=Infinity;
   for(const k of members){
     const r=edits.get(k).next,[u,v]=f.local(r[0],r[2]);
     const l=u-r[4]/2,h=u+r[4]/2;
     assert(l>=face-.001&&h<=right+.001&&v+r[6]/2<=back+.001&&v-r[6]/2>=west-.09,'Outside job '+k);
     if(r[1]+r[5]>10.31&&r[1]<12.25)close=min(close,max(l,-h));
   }
   assert(close>=.70,'Operating strip obstructed '+id);
   const floor=[[face,0],[right,0],[right,back],[face,back]].map(p=>f.at(...p));
   const spill=abs(area(floor))-abs(area(intersect(floor,plan)));
   assert(spill<.001,'Bay out of bounds '+id+' '+spill);
   materials[id]={face,right,west,back,depth,span,door:width,rearPlane:outside,fittings:all.length,close,spill};
 }
 for(const [s,i] of [[50,33923],[150,195494],[51,33933]]){
   const [x,z,,,,,slot]=reg.source.frontages[s],t=edits.get(i);
   assert(t.r[7]===71&&t.r[11]===slot&&t.next[11]===slot&&hypot(t.r[0]-x,t.r[2]-z)<.003);
 }
 return {edits:[...edits.values()],added,details,materials,panels,volumes,flats};
}
