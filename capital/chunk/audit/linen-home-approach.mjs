// Linen stair. A continuous oak handrail on a dark wall band, a wash
// over every landing and a backlit locator visible through the lobby.
const {PI,sin,cos,hypot}=Math;
function profile({MESH,lay}){
 if(MESH.lnRake)return;
 const F=[];
 function q(a,b,c,d){
  const l=b.map((u,i)=>u-a[i]),r=d.map((u,i)=>u-a[i]);
  const n=[l[1]*r[2]-l[2]*r[1],l[2]*r[0]-l[0]*r[2],l[0]*r[1]-l[1]*r[0]];
  F.push({P:[a,b,c,d],N:Array(4).fill(n.map(t=>t/hypot(...n)))});
 }
 const p=(x,y,z)=>[x,(1.75*(z+.5)+y*.061)/1.811,z];
 for(const [x,X,z,Z] of [[-.5,.5,.5,.5],[.5,.5,.5,-.5],[.5,-.5,-.5,-.5],[-.5,-.5,-.5,.5]])
  q(p(x,0,z),p(X,0,Z),p(X,1,Z),p(x,1,z));
 q(p(-.5,1,.5),p(.5,1,.5),p(.5,1,-.5),p(-.5,1,-.5));
 q(p(-.5,0,-.5),p(.5,0,-.5),p(.5,0,.5),p(-.5,0,.5));
 lay('lnRake',F);
}
export function approach(K){
 profile(K);
 const {b,cyl,emit,lamp,f,src,shot,finish}=K;
 const {metal,brass,wood,cast,plaster,glow,tile}=K.mats;
 const {peach,gilt,tea,pale,sand,steel,ivory,sun,amber,cedar,ink,azure,night}=K.palette;
 const a=f.start,D=K.w.data,wall=[.092,.193,.18];
 // Read from −v when facing the building front from inside. For the
 // return wall, read from +u. Print the lit strokes on a single plane.
 const bars={
  1:[2,5],2:[0,2,3,4,6],3:[0,2,3,5,6],4:[1,2,3,5],
  5:[0,1,3,5,6],6:[0,1,3,4,5,6],7:[0,2,5],8:[0,1,2,3,4,5,6],A:[0,1,2,3,4,5]
 };
 function stencil(k,text,X,Y,Z,s,side=false){
  const part=(l,r,bottom,top)=>{
   if(!side)b(k,X-r*s,X-l*s,Z-.013,Z,Y+bottom*s,Y+top*s,amber,glow,undefined,2.08);
   else b(k,X,X+.013,Z-r*s,Z-l*s,Y+bottom*s,Y+top*s,sun,glow,undefined,1.87);
  };
  [...text].forEach((ch,j)=>{
   const off=(j-(text.length-1)/2)*.805;
   for(const i of bars[ch]) {
    if(i%3===0)part(off-.255,off+.255,.918-i*.153,1-i*.153);
    else {
     const x=off+(i%3===1?-.255:.255),y=i<3?.55:.088;
     part(x-.044,x+.044,y,y+.36);
    }
   }
  });
 }
 K.stencil=stencil;
 let rail=0;
 for(const [i,[key,l,L,v,V,y]] of f.records.entries()){
  if(key==='wall rail'){
   const j=Math.floor(rail/11),k=rail%11,west=!(j%2),top=y-f.H-.78;
   const l0=west?.2:3.88,l1=west?.22:3.90;
   b('raking wainscot',l0,l1,v+.0011,V-.0011,top,top+.721,wall,plaster,a+i);
   if(k===1||k===5||k===9){
    const z=(v+V)*.5,X=west?.246:3.854;
    b('rail socket',X-.021,X+.021,z-.030,z+.030,top+.825,top+.87965,gilt,brass);
    b('rail foot',west?.20:3.834,west?.266:3.90,z-.036,z+.036,top+.791,top+.825,ink,metal);
   }
   rail++;
  }
  if(key==='tread'){
   // The slip strip lies on the vertical riser, under its leading edge.
   // Follow the actual packed centre and depth, including the B22 seam fix.
   const k=(f.start+i)*12,west=l<1;
   const [,Z]=f.local(D[k],D[k+2]),z=Z+(west?1:-1)*D[k+6]/2;
   const top=D[k+1]+D[k+5]-K.base;
   b('tread reveal',l+.109,L-.109,z-(west?0:.004),z+(west?.004:0),top-.049,top-.022,night,metal);
  }
  if(key==='spine')finish(a+i,plaster,[.476,.461,.391]);
 }
 if(rail!==154)throw Error('Unrecognised rail ledger');
 for(let j=0;j<14;j++){
  const h=1.75*j-f.H,west=!(j%2);
  emit('handrail','lnRake',west?.25:3.85,10.88,h+.976,.074,3.12,1.811,peach,wood,west?PI:0);
 }
 for(let j=0;j<=14;j++){
  const h=1.75*j-f.H,odd=!!(j%2),top=j===14;
  const x=odd?1.41:2.814,z=odd?8.384:13.31,ceiling=h+(top?3.5:3.26);
  b('landing light bed',x-.564,x+.564,z-.171,z+.171,ceiling-.079,ceiling,night,metal);
  b('opal landing lamp',x-.514,x+.514,z-.138,z+.138,ceiling-.107,ceiling-.079,sun,glow,undefined,2.368);
  lamp('landing '+j,x,z,ceiling-.239,5.18,sun,21,.75,[0,-1,odd?.207:-.207],-.37);
  if(odd){
   // A shallow cable tray hugs the leading edge of the landing. Its
   // recessed flood lights both the climb and the reverse flight.
   const B=ceiling;
   if(j===13){
    for(const x0 of [x-.416,x+.416])cyl('top suspension',x0,z,B,.021,3.5-B,ink);
    for(const x0 of [2.322,3.769])cyl('top suspension',x0,9.177,B,.021,3.5-B,ink);
   }
   b('landing beam',2.233,3.871,9.102,9.278,B-.072,B,night,metal);
   b('rake light',2.431,3.556,9.141,9.239,B-.086,B-.072,amber,glow,undefined,1.767);
   for(const x of [2.27,3.716])b('end stop',x,x+.112,9.125,9.254,B-.10,B-.072,cedar);
  }
  if(odd){
   // The cable race and clips under the slab feed the leading-edge light.
   b('lamp conduit',3.446,3.481,8.564,9.102,ceiling-.027,ceiling,steel,metal);
   b('wire return',1.974,3.481,8.531,8.564,ceiling-.027,ceiling,steel,metal);
   for(const v of [8.631,8.969])b('cable strap',3.432,3.495,v,v+.027,ceiling-.038,ceiling-.027,gilt,brass);
   // Numbered, enamelled landing arrow, relieved off the wall on a cleat.
   // Stand-offs remain behind the line of the handrail.
   const z=10.716,A=h+.772;
   b('route board',3.856,3.90,z-.474,z+.474,A+1.883,A+2.547,night,metal);
   b('board border',3.849,3.856,z-.438,z+.438,A+1.919,A+2.511,peach,wood);
   b('painted arrow field',3.842,3.849,z-.422,z+.422,A+1.935,A+2.495,azure,metal);
   b('arrow tail',3.838,3.842,z-.254,z+.123,A+2.175,A+2.255,ivory,plaster);
   for(let k=0;k<5;k++)b('arrow head',3.838,3.842,z+.123+.041*k,z+.164+.041*k,A+2.028+.036*k,A+2.402-.036*k,ivory,plaster);
  }
  if(j===0)continue;
  if(!odd){
   const X=2.89;
   b('stair lining',.20,3.90,14.773,14.80,h,h+(top?3.5:3.26),[.468,.425,.369],plaster);
   b('stair skirting',.20,3.90,14.740,14.773,h,h+.121,night,metal);
   b('upper stripe',.20,3.90,14.754,14.773,h+1.031,h+1.063,gilt,brass);
   b('landing dado',.20,3.90,14.754,14.773,h+.121,h+1.031,wall,plaster);
   b('level panel',X-.45,X+.45,14.73,14.773,h+1.245,h+2.194,night,metal);
   stencil('floor numeral',String(1+j/2),X,h+1.427,14.73,.58);
   for(let q=0;q<5;q++)b('vertical timber',.52+q*.188,.625+q*.188,14.712,14.773,h+1.063,ceiling,cedar,wood);
  }else{
   b('turn plinth',.20,3.90,7.04,7.069,h,h+.148,night,metal);
   b('turn lining',.20,3.90,7.04,7.063,h+.148,h+1.06,wall,plaster);
   b('turn trim',.20,3.90,7.04,7.07,h+1.06,h+1.094,peach,wood);
  }
 }
 // Top landing has its own wall, guiding band, guard infill and cup rail.
 b('lobby fins',.2,.241,12.555,14.738,0,3.5,azure,plaster);
 b('lobby wainscot',.241,.262,12.555,14.74,0,.875,night,wood);
 b('lobby belt',.241,.283,12.555,14.74,.875,.917,peach,wood);
 b('unit lightbox',.241,.292,13.032,14.484,1.085,2.303,night,metal);
 stencil('unit lantern','8A',.292,1.336,13.758,.704,true);
 for(const v of [13.069,14.444])b('lantern edge',.292,.304,v-.007,v+.007,1.136,2.243,gilt,brass);
 b('cap rail',.20,1.89,12.44,12.54,1.04,1.105,peach,wood);
 for(let i=0;i<7;i++)b('baluster',.31+i*.24,.36+i*.24,12.54,12.579,.079,1.04,cedar,wood);
 // Replace the bare lobby strip with a recessed opal strip and lift call.
 b('portal beam',4.102,6.43,12.398,14.36,3.408,3.5,ivory,plaster);
 b('portal housing',4.23,6.343,13.164,13.541,3.344,3.408,night,metal);
 b('portal lantern',4.324,6.249,13.205,13.508,3.318,3.344,sun,glow,src('ceiling strip',9),2.261);
 lamp('lobby fill',5.192,13.36,3.172,4.13,sun,17);
 lamp('lift night',5.126,13.374,3.137,3.92,amber,7,.63,[0,-1,0],-.16,9);
 b('lift join',5.261,5.279,12.398,12.407,.009,2.379,ink,metal);
 b('lift control',4.232,4.443,12.38,12.421,.853,1.396,ink,metal);
 emit('up button','disc',4.339,12.429,1.128,.074,.016,.074,amber,glow,0,1.04);
 b('unit pulls',4.986,5.033,14.286,14.38,.856,1.147,gilt,brass);
 b('door marker',5.16,5.91,14.364,14.38,1.291,1.908,night,metal);
 // Family name slips behind a glazed insert in a cast door surround.
 b('mail trim',5.19,5.881,14.349,14.364,1.32,1.875,peach);
 b('letterbox',5.219,5.852,14.325,14.349,1.358,1.844,night,metal);
 for(const y of [1.478,1.618,1.758])b('mail slat',5.262,5.814,14.313,14.325,y,y+.021,steel,metal);
 b('lock plate',4.959,5.062,14.338,14.38,1.169,1.283,ink,metal);
 emit('lock cylinder','disc',5.013,14.326,1.185,.071,.024,.071,gilt,brass,PI);
 b('hinge strip',4.944,4.955,14.358,14.38,.102,2.376,gilt,brass);
 // Raised hall threshold and satin edge, behind the approved 1.68 m opening.
 for(const [z,Z] of [[12.71,12.741],[14.457,14.49]]){
  b('bronze key',4.10,4.124,z,Z,.015,2.417,gilt,brass);
  for(const y of [.194,.639,1.069,1.594,2.045])b('trim fastener',4.124,4.132,z+.007,Z-.007,y,y+.019,steel,metal);
 }
 b('sill strip',4.063,4.1,12.76,14.44,0,.011,gilt,brass);
 b('landing stripe',3.862,3.90,12.785,14.411,0,.009,gilt,brass);
 // Front entrance. Above the kept lane route, clear of the retained sign.
 b('door canopy',.16,1.92,15,15.631,-21.717,-21.642,night,metal);
 b('door soffit',.206,1.866,15,15.579,-21.771,-21.717,cedar,wood);
 b('entrance light',.376,1.694,15.218,15.36,-21.804,-21.771,sun,glow,undefined,2.18);
 lamp('threshold',1.053,15.308,-21.916,3.756,sun,12);
 for(const l of [.205,1.773])b('entrance jamb',l,l+.052,l>1?14.98:15,15.053,-24.5,-21.771,night,metal);
 b('brass rail',.253,.294,14.38,14.43,-23.631,-23.066,gilt,brass);
 shot('Front',1.302,17.57,-22.765,1.071,14.946,-23.105,68);
}
