// T-066. First piece on the B21 private copy. No room or roof edits.
import {wood,metal,plaster,stone,brass} from '../../src/chunk/room-kit.js';
const {sin,cos,abs,PI}=Math;
export function linenEntry(w){
 const d=w.data,q=w.linenTrial.found.shell,k=q*12;
 const [x,y,z,a,U,H,V,outer,r,g,b,seed]=d.slice(k,k+12),A=a+PI;
 if(abs(x-264.68646)>.001||abs(z-6890.54834)>.001||abs(U-10.41365)>.001||H!==24.5||V!==15)throw Error('Incorrect B21 shell');
 if(w.linenNight.step!=='bench+rail+sign')throw Error('Select the approved B21 view');
 const C=cos(A),S=sin(A);
 const at=(u,v)=>[x+C*(u-U/2)+S*(v-7.5),z-S*(u-U/2)+C*(v-7.5)];
 const local=(X,Z)=>[(X-x)*C-(Z-z)*S+U/2,(X-x)*S+(Z-z)*C+7.5];
 const pale=[.48,.50,.46],body=[r,g,b],wall=[.34,.395,.38],salt=[.31,.35,.345],pine=[.061,.15,.139],
 iron=[.077,.106,.122],amber=[.67,.394,.153],oak=[.316,.156,.083];
 // Aligned boxes use local planning coordinates. Preserve the old master
 // orientation on exposed ground floors. Keep the body below the dock.
 const rows=[],records=[],joins=[];
 // The local centre of a packed box differs from the plan by up to
 // 0.245 mm in z near world z = 6890. Solve from the top landing,
 // using the actual yaw and centre. Terminate over the lower landing
 // with the first riser seated on its surface.
 const projected=(u,v)=>{
  const [T,R]=at(u,v),B=Math.fround(A);
  return sin(B)*(Math.fround(T)-x)+cos(B)*(Math.fround(R)-z)+7.5;
 };
 const northLip=projected(2.05,8.18)+Math.fround(2.28)*.5,
       southLip=projected(2.05,13.62)-Math.fround(2.36)*.5;
 const piece=(key,u,B,v,T,h,L,col=pale,m=plaster,turn=A)=>{
  if(B<=u||T<=v||L<=h)throw Error(key+' dimensions');
  const [X,Z]=at((u+B)/2,(v+T)/2),vtx=[X,y+h,Z,turn,B-u,L-h,T-v,m,...col,turn===a?seed:.316];
  if(key==='east mass')d.set(vtx,k);
  else {rows.push(...vtx);records.push([key,u,B,v,T,h,L])}
 };
 const f=w.linenEntry={joins,q,x,y,z,a:A,U,H,at,local,records,start:w.copies,bay:[8.52,13.60],flights:[]};
 piece('east mass',4.10,U,0,14.80,0,H,body,outer,a);
 piece('rear mass',0,4.10,0,6.84,0,H,body,outer,a);
 piece('outer wall',0,.20,6.84,14.80,0,H,body,outer,a);
 piece('bearing wall',3.90,4.10,7.04,14.80,0,H,wall);
 piece('turn wall',.20,4.10,6.84,7.04,0,H+3.50,wall);
 // The sign-panel and street hardware are held at their old world
 // positions. Walls back onto the two projecting faces.
 piece('street cheek',0,.26,14.80,15,0,4,wall);
 piece('street wall',1.77,U,14.80,14.98,0,4,wall);
 piece('street lintel',.26,1.77,14.80,15,2.54,4,wall);
 piece('street west stile',.26,.31,14.80,15,0,2.54,pine,metal);
 piece('street east stile',1.72,1.77,14.80,15,0,2.54,pine,metal);
 piece('threshold',.31,1.72,14.8,15,-.04,.025,salt,stone);
 piece('street head',.31,1.72,14.80,15,2.46,2.54,pine,metal);
 piece('street open leaf',.20,.253,13.36,14.80,.037,2.46,pine,metal);
 piece('front cover',0,U,14.80,14.97959,4,H,body,outer,a);
 // Floor at street level. The final tread and landing share a plane.
 piece('street floor',.20,3.90,7.04,14.80,-.14,.025,salt,stone);
 piece('spine',1.89,2.21,9.32,12.44,.025,H+1.04,wall);
 for(let j=1;j<=14;j++){
  const north=j%2===1,Z=north?7.04:12.44,T=north?9.32:14.80,upper=1.75*j;
  piece('landing',.2,3.90,Z,T,upper-.24,upper,salt,stone);
  const L=north?.20:2.21,R=north?1.89:3.90;
  const rise=1.75/11,run=3.12/11;
  let previous=north?northLip:southLip;
  for(let i=11;i>=1;i--){
   const v=north?12.44-run*i:9.32+run*(i-1),top=upper-1.75+rise*i;
   piece('tread',L,R,v,v+run,i===1?Math.max(.025,upper-1.75):top-.242,top,pale,stone);
   const dir=north?1:-1;
   let actual=projected((L+R)*.5,v+run*.5);
   if(i===1&&(2*actual-previous-(north?southLip:northLip))*dir<0){
    // On the return flight one more Float32 interval seats the
    // bottom tread. Its projection over the landing stays below 1 mm.
    const delta=dir*2**(Math.floor(Math.log2(z))-23);
    rows[rows.length-10]=Math.fround(rows[rows.length-10])+delta;
    actual+=delta*cos(Math.fround(A));
   }
   const depth=Math.fround(2*abs(actual-previous)+.00000006);
   rows[rows.length-6]=depth;
   const joint=(previous-actual)*dir+depth/2;
   previous=actual+dir*depth/2;
   const seat=i===1?(previous-(north?southLip:northLip))*dir:0;
   if(joint<0||joint>1e-7||depth<.28||depth>.287||seat<0||seat>.001)throw Error('Tread packing '+[j,i,depth,joint,seat]);
   joins.push({j,i,depth,joint,seat});
   // Side-wall mounted guard occupies 90 mm, maintaining the two
   // 1.60 m clear runs. The central spine separates the flights.
   piece('wall rail',north?.2:3.81,north?.29:3.90,v,v+run,top+.78,top+1.015,iron,metal);
  }
  f.flights.push({j,u:north?1.09:3.01,from:north?12.44:9.32,to:north?9.32:12.44,rise,run,upper:y+upper});
 }
 // Guard the unused west side of the opening on the top landing.
 piece('guard',.20,1.89,12.44,12.54,H,H+1.04,pine,metal);
 piece('top wall',3.90,4.10,7.04,12.71,H,H+3.5,wall);
 piece('landing lip',3.90,4.10,14.49,14.80,H,H+3.5,wall);
 piece('landing head',3.90,4.10,12.71,14.49,H+2.54,H+3.5,wall);
 piece('landing stile',3.90,4.10,12.71,12.76,H,H+2.54,pine,metal);
 piece('landing stile',3.90,4.10,14.44,14.49,H,H+2.54,pine,metal);
 piece('landing rail',3.90,4.10,12.76,14.44,H+2.43,H+2.54,pine,metal);
 // Lobby roof and closed lift edge. No powered lift, interiors or jobs.
 piece('lobby backing',4.10,6.65,12.18,12.38,H,H+3.5,wall);
 piece('8A jamb',6.45,6.65,12.38,12.79,H,H+3.5,wall);
 piece('8A jamb',6.45,6.65,14.41,14.80,H,H+3.5,wall);
 piece('8A lintel',6.45,6.65,12.79,14.41,H+2.54,H+3.5,wall);
 piece('8A stile',6.45,6.65,12.79,12.84,H,H+2.54,oak,wood);
 piece('8A stile',6.45,6.65,14.36,14.41,H,H+2.54,oak,wood);
 piece('8A head',6.45,6.65,12.84,14.36,H+2.43,H+2.54,oak,wood);
 piece('8A open leaf',4.94,6.45,14.38,14.425,H+.02,H+2.43,oak,wood);
 // Four thin painted lines. Physical support remains the solid slab.
 for(const v of [13.075,14.101])piece('parking',7.32,9.72,v,v+.024,H,H+.006,amber,brass);
 for(const u of [7.32,9.696])piece('parking',u,u+.024,13.099,14.101,H,H+.006,amber,brass);
 const data=new Float32Array(d.length+rows.length);
 data.set(d);data.set(rows,d.length);w.data=data;w.copies=data.length/12;
 const [X,Z]=at(4.5,8);
 w.draws.push({mesh:'box',x:X,y:y+14,z:Z,first:f.start,count:rows.length/12,r:19,near:4200});
}
