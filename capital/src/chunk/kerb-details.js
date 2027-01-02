// Small castings fitted to the actual street triangles. Local +Z points
// into the carriageway. All heights and clearances are in metres.
import {MESH,VERT,INDEX,lay} from '../meshes.js';
import {metal,shade} from './room-kit.js';
const {abs,sin,cos,atan2,hypot,round,PI}=Math;
const up=[0,1,0],iron=[.087,.094,.096],gap=[.014,.013,.012];
const road=t=>t==='waymain'||t==='waylane';
const joint=[.165,.153,.136];

function fittings(){
  if(MESH.kerbCap)return;
  let faces=[];
  const quad=(a,b,c,d,n=up)=>faces.push({P:[a,b,c,d],N:[n,n,n,n]});
  const finish=name=>{lay(name,faces);faces=[];};
  const rect=(x,z,w,d,h)=>{
    const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2;
    quad([l,h,t],[r,h,t],[r,h,b],[l,h,b]);
  };
  // A single row of dressed kerbstones, the joints cut through the
  // chamfer and down the exposed face. The old curb shows in each joint.
  for(let j=0;j<6;j++){
    const l=(j-3)/6+.0013,r=(j-2)/6-.0013;
    const section=(z,y,Z,Y,n)=>quad([l,y,z],[r,y,z],[r,Y,Z],[l,Y,Z],n);
    section(.005,-.147,.005,-.006,[0,0,1]);
    section(.005,-.006,-.011,.011,[0,.71,.71]);
    section(-.011,.011,-.211,.011,up);
    section(-.211,.011,-.218,-.001,[0,.68,-.73]);
  }
  finish('kerbCap');
  rect(0,-.225,1,.014,.005);
  finish('kerbJoint');

  // A dark drain bed with split transverse slots. It meets the existing
  // vertical inlet while leaving room for the casting's front sill.
  rect(0,0,.822,.394,.005);
  finish('drainSeat');
  for(const s of [-1,1]){
    rect(s*.381,0,.044,.361,.011);
    rect(0,s*.164,.721,.033,.011);
  }
  rect(0,0,.72,.028,.011);
  for(let j=-6;j<=6;j++)for(const s of [-1,1]){
    rect(.055*j,.081*s,.019,.134,.011);
  }
  finish('drainGrid');

  // Manhole with perimeter ring, removable centre and two lifting eyes.
  const point=(j,r,y)=>[r*sin(j*PI/12),y,r*cos(j*PI/12)];
  const disk=(r,y)=>{const p=[0,y,0];for(let j=0;j<24;j++)quad(point(j,r,y),point(j+1,r,y),p,p);};
  disk(.404,.005);
  for(const s of [-1,1])rect(.259*s,0,.041,.094,.013);
  finish('coverSeat');
  for(let j=0;j<24;j++)quad(point(j,.389,.009),point(j+1,.389,.009),point(j+1,.351,.009),point(j,.351,.009));
  disk(.334,.009);
  finish('coverIron');
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    if(i*i+j*j>11)continue;
    const x=i*.073,z=j*.073;
    quad([x,.011,z+.029],[x+.018,.014,z],[x,.011,z-.029],[x-.018,.014,z],[.15,.97,.13]);
  }
  finish('coverTread');

  // Two rows of dotted warning tiles, then a short ribbed lead-in.
  // Studs are culled separately once subpixel, preserving the tile colour.
  for(let i=0;i<12;i++)for(let j=0;j<2;j++)rect((i-5.5)*.3,-.411-.3*j,.293,.293,.008);
  for(let i=0;i<2;i++)for(let j=0;j<6;j++)rect((i-.5)*.3,-1.011-.3*j,.293,.293,.008);
  finish('crossingTiles');
  for(let i=0;i<48;i++)for(let j=0;j<8;j++){
    const x=(i-23.5)*.075,z=-.2985-j*.075,p=[x,.015,z];
    const rim=k=>[x+.021*sin(k*PI/3),.007,z+.021*cos(k*PI/3)];
    for(let k=0;k<6;k++){
      const a=(k+.5)*PI/3;
      quad(rim(k),rim(k+1),p,p,[.44*sin(a),.9,.44*cos(a)]);
    }
  }
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const x=(i-3.5)*.075,z=-1.011-.3*j;
    rect(x,z,.031,.246,.015);
    for(const s of [-1,1]){
      const a=x+s*.0155,b=x+s*.022;
      quad([a,.015,z+s*.123],[b,.007,z+s*.123],[b,.007,z-s*.123],[a,.015,z-s*.123],[s*.68,.73,0]);
    }
  }
  finish('crossingRelief');
}

export function kerbDetails(world,S,emit,drains){
  fittings();
  // Most of these features are a few metres apart at most. Batch sparse
  // castings over a block, reserving smaller cells for the raised dots.
  const put=(mesh,...args)=>emit(mesh,...args,mesh==='crossingRelief'?48:144);
  const crossings=[];
  // In the stripe mesh only zebra crossings have two endpoints with
  // an encoded distance > 1. The stop lines use a constant attribute.
  const m=world.draws.some(d=>d.mesh==='stripes')&&MESH.stripes;
  if(m)for(let i=m.first;i<m.first+m.count;i+=6){
    const ends=[0,1,2,5].map(j=>INDEX[i+j]*6).filter(v=>VERT[v+3]>1);
    if(ends.length!==2)continue;
    const [b,a]=ends,angle=atan2(VERT[a+2]-VERT[b+2],VERT[b]-VERT[a]);
    const x=(VERT[a]+VERT[b])/2-.5*sin(angle),z=(VERT[a+2]+VERT[b+2])/2-.5*cos(angle);
    const walk=S.at(x-.56*sin(angle),z-.56*cos(angle));
    if(walk?.type!=='walk')continue;
    crossings.push([x,z]);
    const Y=walk.y;
    const paved=(u,v)=>{
      const p=S.at(x+cos(angle)*u+sin(angle)*v,z-sin(angle)*u+cos(angle)*v);
      return p?.type==='walk'&&abs(p.y-Y)<.002;
    };
    if(![-1.8,1.8].every(u=>paved(u,-.26)&&paved(u,-.86))||
       ![-.31,.31].every(u=>paved(u,-2.67)))continue;
    put('crossingTiles',x,Y,z,angle,1,1,1,[.521,.315,.057],0,76,false,.4);
    put('crossingRelief',x,Y,z,angle,1,1,1,[.653,.424,.081],0,24,false,.4);
  }
  for(const [x,y,z,a] of drains){
    const X=x+.237*sin(a),Z=z+.237*cos(a);
    const p=S.at(X,Z);
    if(!road(p?.type)||abs(p.y-y)>.002)continue;
    put('drainSeat',X,y,Z,a,1,1,1,gap,metal,52,false,.41);
    put('drainGrid',X,y,Z,a,1,1,1,iron,metal,52,false,.41);
  }
  const covers=[];
  for(const i of S.edges){
    const a=INDEX[i]*6,b=INDEX[i+1]*6,k=INDEX[i+2]*6;
    const dx=VERT[b]-VERT[a],dz=VERT[b+2]-VERT[a+2],l=hypot(dx,dz);
    const x=(VERT[a]+VERT[b])/2,z=(VERT[a+2]+VERT[b+2])/2,c=dx/l,s=-dz/l,g=atan2(s,c);
    const walk=S.at(x-.14*s,z-.14*c),p=S.at(x+.21*s,z+.21*c);
    if(walk?.type!=='walk'||!road(p?.type)||abs(walk.y-p.y-.15)>.002||
       abs(walk.y-VERT[k+1])>.002||abs(VERT[a+1]-VERT[b+1])>.002)continue;
    // A local hash leaves all existing plant and road seeds unchanged.
    const seed=((Math.imul(round(x*31),73856093)^Math.imul(round(z*31),19349663))>>>0)/4294967296;
    put('kerbCap',x,walk.y,z,g,l,1,1,shade([.296,.281,.254],.83+.35*seed),0,72,false,seed);
    put('kerbJoint',x,walk.y,z,g,l,1,1,joint,0,43,false,seed);
    if(seed>.25||crossings.some(([X,Z])=>(x-X)**2+(z-Z)**2<8**2)||
       covers.some(([X,Z])=>(x-X)**2+(z-Z)**2<21**2))continue;
    const X=x+s*1.57,Z=z+c*1.57;
    if(![[-.41,-.41],[-.41,.41],[.41,-.41],[.41,.41]].every(([u,v])=>{
      const q=S.at(X+c*u+s*v,Z+c*v-s*u);
      return q?.type===p.type&&abs(q.y-p.y)<.002;
    }))continue;
    covers.push([x,z]);
    const cast=(mesh,col,near)=>put(mesh,X,p.y,Z,g+seed,1,1,1,col,metal,near,false,seed);
    cast('coverSeat',gap,55);
    cast('coverIron',shade(iron,.69+1.8*seed),55);
    cast('coverTread',[.166,.151,.127],26);
  }
}
