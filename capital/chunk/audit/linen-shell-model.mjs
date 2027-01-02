// T-061 opening only. Copied by linen-shell.mjs into the private test build.
import {glazing} from '../../src/chunk/vale-glass.js';
import {plaster,wood,metal} from '../../src/chunk/room-kit.js';

export function linenShell(world,settings){
 const {anchors,poses,trial}=settings;
 const {abs,cos,sin,PI}=Math,D=world.data;
 const found={};
 // Browser vehicle meshes can be inserted between the box and trim pools.
 // Match complete transforms, including the wall and trim materials.
 for(const d of world.draws){
  const keys=Object.keys(anchors).filter(k=>anchors[k].name===d.mesh);
  if(!keys.length)continue;
  for(let i=d.first;i<d.first+d.count;i++){
   const k=i*12;
   if(abs(D[k]-264.686)>8||abs(D[k+2]-6890.55)>10)continue;
   for(const key of keys)if(anchors[key].data.every((n,j)=>abs(n-D[k+j])<.0005)){
    if(key in found)throw Error('Duplicate Linen anchor '+key);
    found[key]=i;
   }
  }
 }
 for(const k in anchors)if(!(k in found))throw Error('Missing Linen anchor '+k);
 for(const id of ['tlSeat','tlStand'])for(const period of ['day','night']){
  const original=world.shotsExtra['deskB-'+id.slice(2).toLowerCase()+'-'+period];
  for(const k in original)if(poses[id+'-'+period][k]!==original[k])throw Error('Changed original desk '+k);
 }
 Object.assign(world.shotsExtra,poses);
 const q=found.shell*12,X=D[q],Z=D[q+2],A=D[q+3]+PI,C=cos(A),S=sin(A),U=D[q+4],H=D[q+1]+24.5;
 const at=(u,v)=>[X+C*(u-U/2)+S*(v-7.5),Z+C*(v-7.5)-S*(u-U/2)];
 const uv=i=>{const x=D[i*12]-X,z=D[i*12+2]-Z;return [x*C-z*S+U/2,x*S+z*C+7.5]};
 const site=world.linenTrial={found,trial,start:world.copies,rows:[]};
 if(!trial)return;
 const f=found.frame*12;
 D[q+5]=24.5;
 D[f+1]+=1.394;D[12*found.fold+1]+=1.394;
 const V=uv(found.frame)[1],a=V-.405*D[f+4],b=V+.405*D[f+4],sill=D[f+1]-H+.066*D[f+5],head=D[f+1]-H+.936*D[f+5];
 site.opening={a,b,sill,head,U,H};
 const shell=Array.from(D.slice(q+8,q+11)),cream=shell.map(v=>.94*v);
 const oak=Array.from(D.slice(f+8,f+11)),ash=oak.map((v,j)=>.70*v+[.126,.082,.039][j]);
 const oldGlass=[.037,.046,.056],shadow=[.067,.04,.017],rows=[];
 // A single tightly bounded draw of exact-size shell pieces.
 function part(id,u0,u1,y0,y1,v0,v1,color=cream,m=plaster){
  if(!(u1>u0&&y1>y0&&v1>v0))throw Error('Linen dimensions '+id);
  const [x,z]=at((u0+u1)/2,(v0+v1)/2);
  rows.push(x,H+y0,z,A,u1-u0,y1-y0,v1-v0,m,...color,.307);
  site.rows.push([id,u0,u1,y0,y1,v0,v1]);
 }
 // The projecting street panel already seats in 20 mm of the front wall.
 const j=found.panel*12,[p,v]=uv(found.panel),r=D[j+4]/2;
 part('front west',0,p-r,0,3.5,14.8,15);
 part('front east',p+r,U,0,3.5,14.8,15);
 part('front behind existing panel',p-r,p+r,0,2.5,14.8,v-D[j+6]/2);
 part('front lintel',p-r,p+r,2.5,3.5,14.8,15);
 // Preserve the dark returns behind the seven other fixed frames. Their
 // bottom 839 mm also need backing because shortening the host removes
 // the old-town shader's entire last row, including below floor level.
 function band(id,lo,hi,centres){
  const put=(key,t,T,y,Y,l,L,color,m)=>{
   if(id==='N')part(key,t,T,y,Y,l,L,color,m);
   else if(id==='W')part(key,l,L,y,Y,t,T,color,m);
   else part(key,U-L,U-l,y,Y,t,T,color,m);
  };
  const top=head-1.394;
  put(id+' head',lo,hi,top,3.5,0,.2);
  let edge=lo;
  for(const centre of centres){
   const x=centre-.405*D[f+4],X=centre+.405*D[f+4];
   put(id+' pier',edge,x,0,top,0,.2);
   put(id+' backing',x,X,0,top,0,.2);
   const rail=D[f+4]*.012;
   put(id+' pane A',x,centre-rail,sill-1.394,top,-.014,0,oldGlass,metal);
   put(id+' pane B',centre+rail,X,sill-1.394,top,-.014,0,oldGlass,metal);
   edge=X;
  }
  put(id+' end',edge,hi,0,top,0,.2);
 }
 band('N',0,U,[uv(found.n0)[0],uv(found.n1)[0]]);
 band('W',.2,14.8,[uv(found.w0)[1],uv(found.w1)[1],uv(found.w2)[1]]);
 const t=.048;
 band('E1',.2,a-t,[uv(found.e0)[1]]);
 band('E2',b+t,14.8,[uv(found.e1)[1]]);
 // Timber liners return to the back of evWood. Nothing narrows the
 // measured clear rectangle through either face of the 200 mm wall.
 part('sill backing',U-.2,U,0,sill-.055,a-t,b+t);
 part('head backing',U-.2,U,head+.048,3.5,a-t,b+t);
 part('oak sill',U-.241,U-.026,sill-.055,sill,a-t,b+t,ash,wood);
 part('oak head',U-.21,U-.026,head,head+.048,a-t,b+t,oak,wood);
 part('left jamb',U-.2,U-.026,sill,head,a-t,a,ash,wood);
 part('right jamb',U-.2,U-.026,sill,head,b,b+t,ash,wood);
 for(const [id,x,X] of [['left',a-.095,a],['right',b,b+.095]]){
  part(id+' inner casing',U-.216,U-.2,sill,head,x,X,oak,wood);
  part(id+' bead',U-.225,U-.216,sill,head,x+.007,X-.007,ash,wood);
 }
 part('top casing',U-.225,U-.21,head,head+.048,a-.095,b+.095,ash,wood);
 part('lower lip',U-.249,U-.241,sill-.039,sill-.008,a-t,b+t,oak,wood);
 part('lower reveal',U-.226,U-.2,sill-.078,sill-.055,a-.078,b+.078,shadow,wood);
 // Use the native transparent surface and matching contact barriers.
 // Isolate the two panes so the culling centre of other glass never moves.
 const local={plan:world.plan},glass=glazing(local,{at,a:A,y:H}),post=.012*D[f+4];
 for(const [lo,hi] of [[a,V-post],[V+post,b]])glass.side(U+.015,lo,hi,sill,head,1);
 glass.finish(V);
 const [gx,gz]=at(U,V);
 (world.shopPanes??=[]).push({...local.atrialGlass,x:gx,y:H+(sill+head)/2,z:gz});
 const next=new Float32Array(D.length+rows.length);
 next.set(D);next.set(rows,D.length);world.data=next;world.copies=next.length/12;
 world.draws.push({mesh:'box',first:site.start,count:rows.length/12,x:X,y:H+1.75,z:Z,r:9.5,near:4200});
}
