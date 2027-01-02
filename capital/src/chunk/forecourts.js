// Paving and utility hardware share the local axes of the doorway. Project
// every corner onto the finished street, including Town's cross slopes.
import {lay,MESH} from '../meshes.js';
import {shade,metal,stone,brass,steel,wood} from './room-kit.js';
const {sin,cos,PI,abs,max,min}=Math;
export const level={oldtown:10.03,wall:330,under:34,coast:13.06,square:0,monument:10.17};
const concrete=[.32,.31,.279], iron=[.092,.101,.103], shadow=[.026,.029,.029];
const mark=[.54,.497,.37], amber=[.61,.31,.047], brassTrim=[.34,.215,.081];
const surface=[0,1,0], tau=PI*2;

// Each edge is an inward paving limit in local coordinates, nx*u+nz*v <= d.
// The 14 mm joint matches the stone seams and survives map quantisation.
function boundary(f,lots,S,rnd){
  const half=f.host.L*.5,planes=[],joint=.007;
  for(const g of lots){
    if(g===f||!g.host||abs(g.y-f.y)>.39||Math.hypot(f.x-g.x,f.z-g.z)>48)continue;
    if(S.at(...g.at(0,5.26))?.type!=='pad')continue;
    const [u,v]=f.local(g.x,g.z),c=cos(g.a-f.a),s=sin(g.a-f.a);
    if(c>.99999999&&abs(v)<2.64){
      // Collinear row. Split the gap between corners so that unequal
      // frontage widths still get the same length of shared footway.
      const gap=abs(u)-half-g.host.L*.5;
      if(gap>=0)planes.push([Math.sign(u),0,half+gap*.5-joint]);
    }else if(abs(s)>.15){
      // At a street corner, mitre the runs on the line equidistant from
      // the two facades. Require the two paving centre lines to cross
      // within the wing reach and outside both entrance aprons.
      const p=g.local(f.x,f.z)[1],mid=4.824;
      const x=abs((p-mid*(1-c))/s),z=abs((v-mid*(1-c))/s);
      if(p>8&&v>8&&x<23&&z<23)
        planes.push([-s,1-c,p-joint*Math.hypot(s,1-c)]);
    }
  }
  return planes.length?{planes,rnd}:null;
}

function cutTile(P,[nx,nz,d]){
  const gap=p=>p[0]*nx+p[2]*nz-d;
  const Q=[];
  for(let j=0;j<P.length;j++){
    const a=P[j],b=P[(j+1)%P.length],u=gap(a),v=gap(b);
    if(u<=0)Q.push(a);
    if(u*v<0){
      const t=u/(u-v);
      Q.push(a.map((x,k)=>x+(b[k]-x)*t));
    }
  }
  return Q;
}

export function forecourt(f,index,name,S,put,rnd,lots=[]){
  const at=(u,v)=>S?S.at(...f.at(u,v)):{type:name,y:f.groundY??level[name]};
  const origin=at(0,5.26);
  if(!origin)return;
  const minV=3.61;
  const plaza=origin.type==='tar';
  const rustic=name==='town', garden=name==='suburb'&&!plaza;
  const civic=name==='square'||name==='monument', modern=name==='future'||name==='towers';
  if(name==='oldtown'){
    // Old Town's slatted passage is already paved. Bronze flush anchors
    // across the exposed board ends follow the shop rather than the compass.
    for(const q of [-1,1])for(let i=0;i<6;i++){
      const [x,z]=f.at(q*(2.45+i*.316),4.69);
      put('cyl',x,origin.y-.025,z,f.a,.088,.039,.088,iron,metal,78);
      put('cyl',x,origin.y+.012,z,f.a,.046,.005,.046,brassTrim,brass,78);
    }
    return;
  }
  const slab=rustic?[.276,.238,.188]:modern?[.21,.254,.264]:civic?[.43,.397,.337]:concrete;
  const stoneB=shade(slab,1.093), stoneC=shade(slab,.856);
  const bed=shade(slab,.44);
  const base=(u,v)=>{
    const p=at(u,v);
    if(!p||abs(p.y-f.y)>.99||abs(p.y-origin.y)>.89)return null;
    if(['waymain','waylane','through','local','avenue','junction'].includes(p.type))return null;
    return p.y;
  };
  const wings=origin.type==='pad'&&f.host;
  const limits=wings?boundary(f,lots,S,rnd):null;
  const {patch,rect,finish}=surfaceArt(f,'streetBed'+index,base,put,limits);
  const tile=()=>rnd()<.3?stoneC:rnd()<.37?stoneB:slab;
  function grate(x,z,width,length,n){
    rect(x,z,width,length,.013,shadow,metal);
    const pitch=length/n;
    for(let j=0;j<n;j++)rect(x,z+(j+.5)*pitch-length*.5,width-.025,pitch*.45,.016,iron,metal);
    for(const side of [-1,1])rect(x+side*(width*.5-.009),z,.017,length,.017,steel,metal);
  }
  // On the quays a salt-grey timber boardwalk wraps the return. Exposed
  // board ends have paired fasteners and breaks over the support beams.
  if(name==='coast'){
    if(index===1){
      // Marine supply faces the cargo yard. Wet cross-laid decking widens
      // on the starboard return for the net frame and the coiled hawser.
      const boards=[[.118,.088,.067],[.172,.122,.084],[.141,.112,.08],[.185,.144,.107]];
      for(let i=-29;i<18;i++){
        const z=minV+(i+.5)*.213;
        const right=i<13?7.51:i<16?6.32:5.73;
        const left=i<0?4.24:i<11?-4.75:-2.55;
        const n=Math.ceil((right-left)/3.43);
        for(let k=0;k<n;k++){
          const d=(right-left)/n,u=left+(k+.5)*d;
          rect(u,z,d-.016,.202,.01,boards[Math.floor(rnd()*4)],wood);
          for(const s of [-1,1])rect(u+s*(d*.5-.077),z,.022,.022,.013,iron,metal);
        }
      }
      // Both parts are native Coastal City meshes. The bollards and frame
      // are solid. Draped rope and net fibres are decorative.
      function kit(key,u,v,turn,parts){
        const [x,z]=f.at(u,v);
        for(const [role,color,mat,solid] of parts){
          const mesh='lfdock'+key+role;
          if(MESH[mesh])put(mesh,x,origin.y+.011,z,f.a+turn,1,1,1,color,mat,154,solid);
        }
      }
      const straw=[.42,.293,.157];
      kit('bollards',6.32,4.327,PI*.475,[['dark',iron,metal,true],['straw',straw,wood]]);
      kit('nets',5.66,.163,PI/2,[['wood',boards[3],wood,true],['straw',straw,wood],
        ['fruito',[.532,.164,.034],stone],['clothb',[.068,.136,.186],stone]]);
      for(let k=0;k<19;k++)rect(-2.85,4.27+.076*k,1.722,.065,.016,k%4?iron:shadow,metal);
      for(let k=0;k<19;k++)rect(7.34,-2.31+k*.437,.138,.326,.014,k%2?iron:mark);
      return finish();
    }
    const bleached=[[.231,.176,.12],[.265,.216,.151],[.296,.235,.157],[.201,.16,.121]];
    for(let i=0;i<49;i++){
      const u=(i-24)*.211;
      const front=abs(u)>4.3?7.45:abs(u)>3.74?6.92:6.51;
      const back=abs(u)>4.3?-3.8:minV;
      const count=Math.ceil((front-back)/3);
      const step=(front-back)/count;
      for(let k=0;k<count;k++){
        const z=back+step*k;
        rect(u,z+.5*step,.203,step-.011,.011,bleached[Math.floor(rnd()*4)],wood);
        for(const sign of [-1,1])for(const edge of [.075,step-.075])
          rect(u+sign*.056,z+edge,.021,.021,.014,iron,metal);
      }
    }
    for(const side of [-1,1]){
      grate(side*4.21,5.146,.144,2.57,26);
      for(const v of [5.93,6.22])rect(side*4.751,v,.791,.059,.014,mark);
    }
    return finish();
  }
  if(name==='under'){
    // Dark slip-resistant kitchen tiles, with a narrow washdown channel
    // leading around the serving side and a ribbed mat by the hatch.
    const wet=[[.058,.063,.062],[.049,.056,.054],[.075,.075,.069]];
    for(let i=0;i<27;i++){
      const u=-4.15+i*.349;
      for(let j=i>24?-17:0;j<(i>22?9:6);j++)
        rect(u,minV+(j+.5)*.349,.339,.34,.012,wet[Math.floor(rnd()*3)]);
    }
    grate(4.378,1.584,.171,8.79,103);
    for(let j=0;j<23;j++)
      rect(-2.36,4.196+j*.052,1.64,.034,.014,j%5?shadow:iron,metal);
    return finish();
  }
  if(name==='wall'){
    // Embossed flight-deck hatch with interrupted chevrons. Align the
    // painted perimeter to the maintenance bay instead of the central door.
    const zinc=[.135,.149,.155], lip=[.241,.256,.264];
    for(let side of [-1,1]){
      const x=side*3.8;
      rect(x,4.84,3.36,2.377,.008,iron,metal);
      rect(x,4.84,3.292,2.311,.011,zinc,metal);
      rect(x,6.192,3.363,.331,.009,shadow,metal);
      for(let j=0;j<8;j++){
        const l=x-1.63+.39*j;
        patch([[l,6.036],[l+.175,6.348],[l+.365,6.348],[l+.19,6.036]],.013,amber);
      }
      for(let j=0;j<6;j++)rect(x+side*1.84,3.836+j*.405,.121,.282,.01,amber);
      for(const s of [-1,1]){
        rect(x+s*1.396,4.84,.017,2.31,.014,shadow,metal);
        for(const t of [-1,1])rect(x+s*1.52,4.84+t, .074,.074,.015,lip,metal);
      }
    }
    // Alternating long axes distinguish stamped tread from painted dots.
    for(let i=-13;i<=13;i++)for(let j=-10;j<=10;j++){
      const x=3.8+i*.095,z=4.84+j*.099,k=(i+j)%2?1:-1;
      patch([[x-.031,z+k*.031],[x+.01*k,z+.01],[x+.031,z-k*.031],[x-.01*k,z-.01]],.015,lip,metal);
    }
    grate(-3.8,4.84,1.116,1.52,18);
    // The locker vehicle reverses out to the bridge over the expansion
    // trench, traverses it, then turns toward the centre apron. Paint on
    // the wear plate itself, above the fasteners and below a wheel tread.
    function cue(x,z,dx,dz,h){
      const p=(u,v)=>[x-u*dz-v*dx,z+u*dx-v*dz];
      patch([p(-.616,.147),p(-.616,.423),p(0,-.038),p(0,-.314)],h,amber);
      patch([p(0,-.314),p(0,-.038),p(.616,.423),p(.616,.147)],h,amber);
    }
    for(const z of [14.26,14.984])cue(-5.78,z,0,1,.037);
    for(const x of [-4.963,-4.221,-2.274,-1.532])cue(x,15.96,1,0,.037);
    for(const z of [15.224,14.5])cue(0,z,0,-1,.037);
    for(const z of [11.717,10.943,8.503,7.729])cue(0,z,0,-1,.013);
    for(const x of [-6.77,-5.054,-.868,.868])rect(x,14.928,.084,1.697,.038,mark);
    for(const z of [15.105,16.83])rect(-3.373,z,3.358,.084,.038,mark);
    return finish();
  }
  if(name==='square'){
    // Formal apron and plinth, then a narrower processional walk leading
    // to the mouth of the recess. A double band turns with both shoulders.
    const inset=[.177,.165,.143], sandstone=[.29,.278,.251];
    const dx=.87,dz=.806;
    for(let i=-7;i<=7;i++){
      const u=dx*i;
      const end=abs(i)>2?4:22;
      for(let j=abs(i)>4?-9:0;j<end;j++){
        const z=minV+dz*(j+.5),edge=abs(i)===2&&j>=4||abs(i)===7||j===3&&abs(i)>2;
        rect(u,z,dx-.014,dz-.013,.009,edge?sandstone:tile());
        if(edge){
          const line=abs(i)===7||j!==3;
          rect(u,z,line?.112:dx,line?dz:.112,.012,inset);
          if(j%2===1||!line)
            patch([[u-.146,z],[u,z+.146],[u+.146,z],[u,z-.146]],.015,brassTrim,brass);
        }
      }
    }
    // Connect the narrow central patterned walk to the perimeter arcade,
    // turning across the mouth of the recess into a band along the square.
    const width=index===2?[8.5,7.5]:[5.5,10.5];
    for(const q of [-1,1]){
      const extent=width[(q+1)/2]-.23;
      for(let i=4;i<22;i++){
        const w=i<16?extent:8.145;
        const n=Math.ceil((w-dx*2.5)/1.07),span=(w-dx*2.5)/n;
        for(let j=0;j<n;j++)
          rect(q*(dx*2.5+(j+.5)*span),minV+dz*(i+.5),span-.013,dz-.012,.008,j===n-1?sandstone:tile());
      }
      for(let j=0;j<3;j++){
        const [x,z]=f.at(q*3.769,10.368+j*4.561);
        const h=4.577+rnd()*1.071;
        put('leaf',x,.462,z,rnd()*tau,3.89,h,3.64,shade([.123,.225,.066],.81+.45*rnd()),15,435,true);
      }
    }
    for(let j=0;j<4;j++)for(let i=-19;i<=19;i++)
      rect(i*1.075,minV+dz*(22.5+j),1.059,dz-.014,.009,j%3===0?inset:tile());
    return finish();
  }
  if(name==='monument'){
    // The exchange opens onto the already jointed station plaza. Use the
    // concrete itself as the field of an inlaid, chamfered bronze border.
    const granite=[.099,.107,.109];
    for(const side of [-1,1]){
      for(let i=0;i<9;i++){
        const u=side*(1.98+.364*i);
        rect(u,6.052,.357,.241,.011,granite);
        rect(u,6.052,.36,.031,.015,brassTrim,brass);
        if(i%2===0)rect(u,6.052,.078,.078,.016,brassTrim,brass);
      }
      for(let i=0;i<13;i++){
        const v=5.58-i*.622;
        rect(side*5.431,v,.248,.615,.011,granite);
        rect(side*5.431,v,.033,.622,.015,brassTrim,brass);
      }
      const chamfer=[[5.1,6.17],[5.55,5.88],[5.308,5.88],[5.1,5.93]].map(([x,z])=>[x*side,z]);
      patch(side<0?chamfer.reverse():chamfer,.011,granite);
      grate(side*4.86,4.916,.248,1.69,24);
    }
    return finish();
  }
  // A clipped asphalt apron needs a visible pedestrian route to the door.
  // Bay paint stops short of the rain channel and flanks the clear aisle.
  if(plaza){
    const bay=2.72;
    for(const q of [-1,1]){
      for(let i=0;i<=3;i++){
        const u=q*(2.22+i*bay);
        if(at(u,12)?.type!=='tar'||at(u,7.7)?.type!=='tar')break;
        for(let j=0;j<6;j++)rect(u,7.86+.86*j,.091,.864,.007,mark);
        if(i===3)continue;
        rect(u+q*bay*.5,7.48,bay,.096,.009,mark);
        rect(u+q*bay*.5,12.54,.55,.077,.01,mark);
      }
      for(let i=0;i<16;i++){
        const u=q*(2.42+.49*i);
        rect(u,7.06,.48,.146,.011,i%4===2?concrete:amber);
      }
    }
    for(let i=0;i<11;i++)rect(0,7.59+i*.517,3.59,.264,.009,mark);
  }
  // On sloping lawns connect the steps to the existing yard or drive, with
  // an intentionally narrow border of edging stones. At larger public
  // entrances lay a transverse line of granite, brick or divided panels.
  const path=garden||rustic||origin.type==='grass'||origin.type==='lawn';
  if(path){
    const half=garden?.99:rustic?1.23:1.58;
    const length=rustic?.51:garden?.84:1.02;
    const count=garden?10:rustic?12:8;
    const cols=rustic?4:2;
    for(let i=0;i<count;i++){
      const z=minV+length*(i+.5);
      const p=at(0,z);
      if(!p||i>2&&origin.type!==p.type&&!['lawn','grass'].includes(p.type))break;
      for(let q=0;q<cols;q++){
        const dx=half*2/cols;
        rect(-half+dx*(q+.5),z,dx-.012,length-.014,.012,tile());
      }
      for(const s of [-1,1])rect(s*(half+.082),z,.148,length-.016,.013,bed);
    }
  }
  const width=plaza?10.48:garden?3.67:rustic?5.33:7;
  const step=rustic?.325:modern?1.04:.715;
  const rows=plaza?5:garden?2:rustic?8:4;
  const depth=plaza?.65:rustic?.282:.607;
  const end=minV+rows*depth;
  for(const side of [-1,1]){
    // Continue along a city wall as far as the existing walk. Return at
    // the building corner so a side passage meets the public pavement.
    let extent=width;
    if(wings){
      extent=f.host.L*.5;
      for(let i=0;i<20&&extent<21;i++){
        const p=at(side*(extent+step),(minV+end)*.5);
        if(p?.type!=='pad')break;
        extent+=step;
      }
      const x=f.host.L*.5;
      for(let i=0;i<3;i++){
        const u=side*(x+(i+.5)*step);
        for(let j=0;j<min(17,Math.floor(f.host.B/depth));j++){
          const v=minV-(j+.5)*depth;
          if(at(u,v)?.type!=='pad')break;
          rect(u,v,step-.014,depth-.011,.008,tile());
          if(i===2)rect(u+side*(step*.5+.06),v,.107,depth-.014,.011,bed);
        }
      }
    }
    const inset=path?(garden?1.158:rustic?1.4:1.75):0;
    for(let j=0;j<rows;j++){
      const z=minV+(j+.5)*depth;
      let x=inset;
      while(x<extent-.05){
        const dx=min(extent-x,x===inset&&rustic&&j%2?step*.5:step);
        rect(side*(x+dx*.5),z,dx-.014,depth-.013,.009,tile());
        x+=dx;
      }
    }
    // Slightly darker kerb caps separate the shop walk from the outer
    // pavement. Leave the doorway clear and break the line at drains.
    if(!plaza)for(let x=max(2.11,inset);x<extent-.16;x+=.73){
      const dx=min(.73,extent-x);
      rect(side*(x+dx*.5),end+.098,dx-.012,.182,.007,bed);
    }
  }
  // Wrap the book arcade right round the return. Project individual
  // stones onto the actual sloping court. Leave the approach unobstructed.
  if(rustic&&f.type==='book'&&f.host&&Math.abs(f.x-66.51)<.01&&Math.abs(f.z-6753.94)<.01){
    const corner=f.host.L*.5;
    const edge=corner+rows*depth;
    for(let i=0;i<rows;i++){
      const tone=j=>(j*13+i*31)%8<2?stoneC:(i+j)%3?slab:stoneB;
      const n=Math.ceil((edge-width)/step),pitch=(edge-width)/n;
      for(let j=0;j<n;j++)rect(width+(j+.5)*pitch,minV+(i+.5)*depth,pitch-.014,depth-.013,.009,tone(j));
      for(let j=0;j<22;j++)rect(corner+(i+.5)*depth,minV-(j+.5)*step,depth-.013,step-.014,.009,tone(j+2));
      rect(edge+.09,minV-(i+.5)*.887,.149,.877,.008,bed);
    }
    const u=width+(edge-width)*.5;
    rect(u,end+.098,edge-width-.012,.182,.007,bed);
    grate(corner-.123,end+.094,.527,.158,4);
  }
  // Channel with raised cross bars, access cover and fasteners in a
  // separate pass over the projected deck.
  const q=index%2?-1:1;
  const start=path?2.17:2.33;
  const z0=end+.11;
  if(!garden&&!plaza){
    const span=modern?2.56:1.91;
    const channels=modern?[-1,1]:[q];
    for(const side of channels){
      const n=3,step=span/n;
      for(let j=0;j<n;j++){
        const x=side*(start+(j+.5)*step);
        rect(x,z0,step-.01,.168,.009,shadow,metal);
        for(const s of [-1,1])rect(x,z0+s*.086,step-.009,.024,.013,iron,metal);
        for(let k=0;k<9;k++)rect(x+(k-4)*step/9,z0,.022,.16,.014,iron,metal);
      }
    }
  }
  const cx=-q*(garden?2.56:2.77+rnd()*1.16),cz=end-.586;
  const lid=garden?.219:.306;
  if(modern){
    rect(cx,cz,lid*2+.071,lid*1.68+.05,.016,shadow,metal);
    rect(cx,cz,lid*2,lid*1.68,.019,iron,metal);
    for(let i=-4;i<=4;i++)rect(cx+i*lid*.18,cz,.027,lid*1.33,.023,shadow,metal);
    for(const s of [-1,1])for(const t of [-1,1])
      rect(cx+s*lid*.88,cz+t*lid*.699,.034,.034,.024,brassTrim,brass);
  }else if(!garden||index%2===0){
    const point=(i,r)=>[cx+sin(i*tau/28)*r,cz+cos(i*tau/28)*r];
    for(let i=0;i<28;i++){
      patch([[cx,cz],point(i,lid*1.15),point(i+1,lid*1.15)],.015,shadow,metal);
      patch([[cx,cz],point(i,lid),point(i+1,lid)],.019,iron,metal);
      patch([point(i,lid*.65),point(i,lid*.703),point(i+1,lid*.703),point(i+1,lid*.65)],.022,
        shadow,metal);
      if(i%2===0)rect(...point(i,lid*.839),.025,.025,.023,shadow,metal);
    }
    for(const s of [-1,1])rect(cx+s*.39*lid,cz,.042,.078,.023,shadow,metal);
  }
  finish();
}

export function surfaceArt(f,prefix,base,put,limits=null){
  const groups=new Map();
  // Bake by material at this site for a handful of cullable draw calls,
  // keeping all the little joints, bolts and edges out of the walk map.
  function patch(points,dy,col,mat=stone,rectangular=false){
    let P=[];
    let lo=Infinity,hi=-Infinity;
    for(const [x,z] of points){
      const y=base(x,z);
      if(y==null)return;
      lo=min(lo,y);hi=max(hi,y);
      P.push([x,y+dy,z]);
    }
    if(hi-lo>.22)return;
    if(!groups.has(col))groups.set(col,{mat,faces:[]});
    // Clip only the rectangular paving runs, after sampling the uncut
    // corners and choosing the stone. Preserve colour order and RNG use
    // so shortening a pavement cannot re-seed planting or utility details.
    if(rectangular&&limits)for(const plane of limits.planes){
      P=cutTile(P,plane);
      if(P.length<3)return;
    }
    if(P.length<=4)return face(P,col);
    for(let j=2;j<P.length;j++)face([P[0],P[j-1],P[j]],col);
  }
  function face(P,col){
    if(P.length===3)P.push(P[2]);
    const a=P[0],b=P[1],c=P[2];
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
    const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const normal=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];
    const size=Math.hypot(...normal);
    if(limits&&size<1e-8)return;
    const n=size>1e-8?normal.map(x=>x/size):surface;
    groups.get(col).faces.push({P,N:[n,n,n,n]});
  }
  function rect(x,z,w,d,dy,col,mat){
    const a=w/2,b=d/2;
    patch([[x-a,z-b],[x-a,z+b],[x+a,z+b],[x+a,z-b]],dy,col,mat,true);
  }
  return {patch,rect,finish};
  function finish(){
    let number=0;
    for(const [color,{mat,faces}] of groups){
      // A wholly clipped colour would have drawn one seed in streetside.put.
      if(!faces.length){limits.rnd();number++;continue;}
      let dy=Infinity,top=-Infinity,U=Infinity,V=Infinity,right=-Infinity,front=-Infinity;
      for(const {P} of faces)for(const [u,y,v] of P){
        U=min(U,u);V=min(V,v);right=max(right,u);front=max(front,v);
        dy=min(dy,y);top=max(top,y);
      }
      const height=max(.02,top-dy),width=right-U,depth=front-V;
      const mx=U+.5*width,mz=V+.5*depth;
      // Center the mesh on its own AABB. Normalize coordinates and transform
      // normals covariantly for GEO's non-uniform instance scale.
      for(const face of faces){
        const n=face.N[0],L=Math.hypot(n[0]*width,n[1]*height,n[2]*depth);
        const E=[n[0]*width/L,n[1]*height/L,n[2]*depth/L];
        face.N=[E,E,E,E];
        const tri=face.P[2]===face.P[3];
        face.P=face.P.map(([x,y,z])=>[(x-mx)/width,(y-dy)/height,(z-mz)/depth]);
        if(tri)face.P[3]=face.P[2];
      }
      const mesh=prefix+'_'+number++;
      lay(mesh,faces);
      const [x,z]=f.at(mx,mz);
      put(mesh,x,dy,z,f.a,width,height,depth,color,mat,153);
    }
  }
}
