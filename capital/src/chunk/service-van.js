// A parked trades van for flat, vacant bays in front of the repair shop.
// This is a one-off solid vehicle, independent of the traffic simulation.
import {lay} from '../meshes.js';
import {steel,metal,stone,shade,linen} from './room-kit.js';

const {sin,cos,abs,min,max,PI}=Math;
const white=[.583,.571,.525], rubber=[.021,.022,.024], trim=[.062,.066,.069],
  glass=[.035,.075,.095], enamel=[.025,.136,.155], red=[.448,.028,.017],
  lamp=[.789,.816,.766], amber=[.785,.249,.018], alloy=shade(steel,1.53);

function empty(world,f,u,v,y){
  const A=world.data;
  for(const d of world.draws){
    if(d.mover||d.mesh.startsWith('drone'))continue;
    for(let i=d.first*12;i<12*(d.first+d.count);i+=12){
      if(A[i+1]>y+2.56||A[i+1]+A[i+5]<y+.06||abs(A[i]-f.x)>60||abs(A[i+2]-f.z)>60)continue;
      const [x,z]=f.local(A[i],A[i+2]),a=A[i+3]-f.a,c=abs(cos(a)),s=abs(sin(a));
      const w=A[i+4]/2,b=A[i+6]/2;
      if(abs(u-x)<1.46+c*w+s*b&&abs(v-z)<2.85+c*b+s*w)return false;
    }
  }
  return true;
}

export function serviceVan(world,f,S,put){
  if(!f||S.at(...f.at(0,6))?.type!=='tar')return;
  const v=10.024;
  // Use only an outboard bay entirely supported by asphalt, more than four
  // metres from the front path. Reject occupied bays on regenerated maps.
  for(const u of [6.30,-6.30,9.02,-9.02]){
    const road=(x,z)=>S.at(...f.at(u+x,v+z));
    const heights=[];
    for(const x of [-1.21,0,1.21])for(const z of [-2.47,0,2.47]){
      const p=road(x,z);
      if(p?.type==='tar')heights.push(p.y);
    }
    if(heights.length!==9||max(...heights)-min(...heights)>.075)continue;
    const y=road(0,0).y;
    if(!empty(world,f,u,v,y))continue;
    const [x,z]=f.at(u,v);
    build((mesh,color,solid)=>put(mesh,x,y,z,f.a,2.34,2.45,5.05,color,
      color===rubber?linen:color===glass?stone:metal,262,solid), (x,z)=>road(x,z).y-y);
    break;
  }
}

function build(emit,grade){
  const groups=new Map();
  const pt=([x,y,z])=>[x/2.34,y/2.45,z/5.05];
  function quad(col,a,b,c,d){
    if(!groups.has(col))groups.set(col,[]);
    const P=[pt(a),pt(b),pt(c),pt(d)];
    const X=P[1][0]-P[0][0],Y=P[1][1]-P[0][1],Z=P[1][2]-P[0][2];
    const U=P[2][0]-P[0][0],V=P[2][1]-P[0][1],W=P[2][2]-P[0][2];
    const n=[Y*W-Z*V,Z*U-X*W,X*V-Y*U];
    const L=Math.hypot(...n)||1,N=n.map(v=>v/L);
    groups.get(col).push({P,N:[N,N,N,N]});
  }
  const section=(x,z,y,w,d,r)=>[
    [-w+r,d],[w-r,d],[w,d-r],[w,-d+r],[w-r,-d],[-w+r,-d],[-w,-d+r],[-w,d-r]
  ].map(([i,j])=>[x+i,y,z+j]);
  function join(col,a,b){
    for(let i=0;i<a.length;i++){
      const k=(i+1)%a.length;
      quad(col,a[i],a[k],b[k],b[i]);
    }
  }
  function box(col,x,y,z,w,h,d){
    const p=(q,r,s)=>[x+q*w*.5,y+r*h*.5,z+s*d*.5];
    for(const s of [1,-1]){
      quad(col,p(-s,-1,s),p(s,-1,s),p(s,1,s),p(-s,1,s));
      quad(col,p(s,-1,s),p(s,-1,-s),p(s,1,-s),p(s,1,s));
      quad(col,p(-s,s,-1),p(-s,s,1),p(s,s,1),p(s,s,-1));
    }
  }
  // Shallow chamfer along the wheel sill, then a pressed-in waistline,
  // sloped windscreen and rolled top edge of the cargo body.
  const shape=[
    [.318,.84,2.25,-2.24],[.412,.916,2.322,-2.285],[.949,.916,2.322,-2.285],
    [1.067,.916,2.233,-2.285],[1.121,.916,1.783,-2.285],
    [1.883,.916,1.119,-2.285],[2.006,.879,.987,-2.257],[2.071,.804,.917,-2.205]
  ];
  let last;
  for(const [y,w,a,b] of shape){
    const ring=section(0,(a+b)*.5,y,w,(a-b)*.5,.115);
    if(last)join(white,last,ring);
    last=ring;
  }
  for(let i=1;i<last.length-1;i+=2)quad(white,last[0],last[i],last[i+1],last[i+2]);
  box(trim,0,.329,0,1.68,.072,4.462);
  quad(glass,[-.785,1.156,1.763],[.785,1.156,1.763],[.761,1.841,1.166],[-.761,1.841,1.166]);
  box(trim,0,.429,2.329,1.789,.201,.157);
  box(trim,0,.417,-2.287,1.82,.18,.135);
  box(rubber,0,.776,2.333,.854,.269,.037);
  for(let k=0;k<4;k++)box(steel,0,.68+k*.063,2.356,.791,.015,.02);
  box(amber,0,.483,2.414,.41,.11,.012);
  box(trim,0,1.19,-2.29,.017,1.541,.013);
  for(const s of [-1,1]){
    const window=[[.932,1.141,.359],[.932,1.841,.359],[.932,1.841,1.049],[.932,1.141,1.688]].map(([x,y,z])=>[x*s,y,z]);
    quad(glass,...(s>0?window:window.reverse()));
    box(white,s*.938,1.36,1.397,.019,.448,.036);
    box(steel,s*.963,1.247,1.476,.171,.058,.058);
    box(trim,s*1.071,1.29,1.467,.148,.204,.133);
    box(lamp,s*.607,.842,2.334,.321,.151,.039);
    box(amber,s*.786,.842,2.334,.043,.157,.039);
    box(red,s*.718,.861,-2.302,.129,.498,.046);
    box(lamp,s*.718,.881,-2.329,.129,.097,.021);
    box(enamel,s*.922,.838,-.213,.017,.217,3.868);
    box(amber,s*.923,.959,-.213,.014,.023,3.868);
    for(const z of [-1.73,.276]){
      box(trim,s*.932,1.178,z,.014,1.467,.015);
      box(trim,s*.951,1.033,z+.131,.042,.052,.185);
    }
    // Ladder rails, cross bars, mount feet and ratchet straps.
    for(const z of [-1.69,.647]){
      box(trim,s*.675,2.118,z,.126,.113,.162);
      if(s>0)box(steel,0,2.179,z,1.655,.063,.081);
    }
    box(alloy,s*.253,2.253,-.453,.054,.085,3.69);
    for(const z of [-1.69,.647])box(amber,s*.284,2.247,z,.031,.184,.064);
    for(const z of [-1.491,1.47]){
      const h=.34+grade(.87*s,z);
      const ring=(x,r)=>Array.from({length:24},(_,i)=>[x*s,h+sin(i*PI/12)*r,z+cos(i*PI/12)*r]);
      let prev=ring(.752,.035);
      for(const [x,r,col] of [[.752,.306,rubber],[.793,.344,rubber],[.97,.344,rubber],[1.009,.311,rubber],[1.013,.197,rubber],[1.022,.181,alloy],[1.026,.111,trim],[1.037,.07,alloy],[1.037,.004,steel]]){
        const next=ring(x,r);
        if(s>0)join(col,next,prev);else join(col,prev,next);
        prev=next;
      }
      box(steel,s*1.037,h,z,.014,.04,.04);
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        box(steel,s*1.034,h+.101*sin(a),z+.101*cos(a),.021,.021,.021);
      }
    }
  }
  for(let i=0;i<12;i++)box(steel,0,2.246,-2.17+.31*i,.481,.034,.05);
  for(const z of [-1.69,.647])box(amber,0,2.315,z,.584,.024,.064);
  let n=0;
  for(const [color,faces] of groups){
    const mesh='serviceVan'+n++;
    lay(mesh,faces);
    emit(mesh,color,color===white||color===rubber);
  }
}
