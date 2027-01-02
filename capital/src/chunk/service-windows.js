// Equipment on the reverse side of a residential block. Use the existing
// building module so the railings never drift across two separate windows.
import {kit,stone,metal,mist,paper,ink,steel,shade} from './room-kit.js';
import {frame} from './room-sites.js';
const {abs,cos,sin,hypot,min,max,round,floor,sqrt}=Math;
const oxide=[.256,.103,.062], green=[.041,.154,.136],putty=[.396,.357,.271];
const colours=[mist,putty,oxide,steel,green];

function airUnit(K,x,y,drain,aged){
  const {b,emit}=K;
  const coat=aged?putty:paper;
  for(const side of [-1,1]){
    b(x+.349*side,y-.066,.237,.054,.067,.509,steel,metal);
    b(x+.349*side,y-.281,.024,.054,.298,.073,steel,metal);
  }
  b(x,y,.234,.886,.571,.402,coat,metal);
  emit('disc',x-.079,y+.052,.456,.461,.461,.05,ink,metal,0,.526,89);
  for(let j=-5;j<=5;j++){
    const z=.041*j;
    b(x-.079,y+.279+z,.486,2*sqrt(.0529-z*z),.014,.017,shade(coat,.834),metal,0,.625,57);
  }
  b(x+.286,y+.374,.446,.209,.079,.021,aged?oxide:green,metal);
  b((x+drain)*.5,y+.025,.084,abs(drain-x),.046,.051,steel,metal);
}

function cage(K,x,y,w,h,out,paint,kind){
  const {b,emit}=K;
  const a=y+.114,z=out+.168;
  b(x,a,z*.5,w,.064,z,shade(paint,.752),metal);
  for(const q of [-1,1]){
    b(x+q*(w*.5-.028),a,z,.052,h-.18,.043,paint,metal);
    for(const t of [.126,h-.233])b(x+q*(w*.5-.028),a+t,z*.5,.036,.036,z,paint,metal);
  }
  for(const dh of [.123,.769,1.083,h-.243])b(x,a+dh,z,w-.063,.035,.041,paint,metal);
  if(kind===0||kind===2){
    const bars=max(6,round(w/.168));
    for(let j=1;j<bars;j++)b(x+w*(j/bars-.5),a+.021,z-.021,.021,h-.244,.023,paint,metal,0,.359,68);
  }
  if(kind===1||kind===2){
    const n=floor((w-.35)/.537);
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*.537;
      b(u,a+.071,z-.184,.439,.18,.214,i%2?oxide:steel,stone);
      emit('inEntryFern',u,a+.221,z-.173,.658,.38+.392*K.roll(),.343,[.053,.144,.061],stone,K.roll()*.76,.581,78);
    }
  }
  const raincoat=K.pick([green,putty,mist,steel,oxide]);
  b(x,y+h-.053,z*.5,w+.158,.051,z+.142,raincoat,metal);
  b(x,y+h-.137,z+.061,w+.16,.084,.035,shade(raincoat,.746),metal);
}

// Only consider walls visible from the upper homes across the service
// lane. Keep fittings high over the full length of the delivery route.
export function serviceWindows(w,f,walls){
  const D=w.data,fixtures=[],faces=[];
  for(const d of w.draws){
    if(d.mover||d.tenant||!(d.mesh==='box'||d.mesh.startsWith('ev')))continue;
    const end=(d.first+d.count)*12;
    for(let j=d.first*12;j<end;j+=12){
      if(abs(D[j]-f.x)>47||abs(D[j+2]-f.z)>47)continue;
      const [u,v]=f.local(D[j],D[j+2]),h=D[j+1]-f.y,W=D[j+4],H=D[j+5],B=D[j+6];
      if(v>-11.96||h>18||h+H<2.5||abs(u)>22)continue;
      const a=D[j+3],da=a-f.a,mat=D[j+7];
      fixtures.push({j,mesh:d.mesh,a,W,H,B,h});
      if(d.mesh!=='box'||W<5||W>19||H<6.4||B<6||cos(da)<.95||abs(u)>W/2+2.1)continue;
      const end=v+cos(da)*B/2;
      if(end< -25||end> -13.581||abs(h)>.024&&abs(h-3.3)>.024)continue;
      const residential=(mat&15)===9,upper=h>3.2;
      if(!residential||(!upper&&abs(H-8.7)>.02))continue;
      const [x,z]=frame(D[j],D[j+1],D[j+2],a).at(0,B/2);
      faces.push({site:frame(x,D[j+1],z,a),W,H,h,j,mat,dist:hypot(u,end+12)});
    }
  }
  for(const {site,W,H,h,j,mat} of faces.sort((a,b)=>a.dist-b.dist).slice(0,3)){
    const K=kit(site,51,{frontEdge:-1,H:0}),{b}=K;
    const obs=[];
    for(const o of fixtures){
      if(o.j===j)continue;
      const [x,z]=site.local(D[o.j],D[o.j+2]),c=abs(cos(o.a-site.a)),s=abs(sin(o.a-site.a));
      const X=.5*(o.W*c+o.B*s),Z=.5*(o.W*s+o.B*c);
      if(z+Z<.025||z-Z>.976||abs(x)>X+W*.5)continue;
      obs.push({...o,x,z,left:x-X,right:x+X,bottom:o.h-h,top:o.h-h+o.H,edge:z+Z});
    }
    const clear=(x,y,width,height)=>!obs.some(o=>o.left<x+width/2&&o.right>x-width/2&&o.bottom<y+height&&o.top>y);
    const side=K.roll()>.5?1:-1;
    const drain=side*(W*.5-.221),top=min(18.855-h,H-.122),base=3.022-h;
    const hasPipe=clear(drain,base,.152,top-base);
    if(hasPipe){
      b(drain,base,.077,.098,top-base,.104,steel,metal);
      for(let r=base+.753;r<top;r+=1.691)b(drain,r,.071,.157,.05,.161,mist,metal);
    }
    const pitch=2.625+((mat>>16)&7)*.1875,cols=max(1,floor((W-.5)/pitch));
    const first=h>3?0:1;
    for(let level=first;level<min(5,floor((H+.25)/3.3));level++){
      const y=level*3.3;
      for(let i=0;i<cols;i++){
        const x=(i+.5-cols*.5)*pitch;
        const trim=obs.find(o=>(o.mesh==='evWood'||o.mesh==='evStone')&&abs(o.x-x)<.228&&abs(o.bottom-y-.342)<.23);
        const wide=trim?trim.W:pitch*.738,low=trim?trim.bottom:y+.506,rise=trim?trim.H:2.272;
        const u=trim?trim.x:x;
        let depth=.316;
        if(!trim){
          if(!clear(u,low-.04,wide+.18,rise+.073))continue;
          b(u,low,.039,wide,rise,.104,ink,metal);
          b(u,low+.097,.102,wide-.163,rise-.192,.058,K.pick([[.126,.165,.163],[.088,.116,.121],[.194,.208,.189]]),metal);
          for(let a=1;a<4;a++)b(u+wide*(a/4-.5),low+.031,.146,.046,rise-.065,.052,steel,metal);
          b(u,low+rise-.438,.145,wide-.087,.051,.053,steel,metal);
        }else{
          const fittings=obs.filter(o=>o.left<u+wide*.5&&o.right>u-wide*.5&&o.bottom<low+rise&&o.top>low);
          depth=max(depth,...fittings.map(o=>o.edge+.052));
          if(depth>.792)continue;
        }
        const kind=floor(K.roll()*5);
        if(kind!==4)cage(K,u,low,wide,rise,depth,K.pick(colours),kind);
        const ac=drain-side*.633;
        if(hasPipe&&i===(side>0?cols-1:0)&&K.roll()>.36&&clear(ac,y+.827,.941,.945)
          &&abs(ac-u)>wide/2+.594)airUnit(K,ac,y+1.183,drain,K.roll()>.67);
      }
    }
    if(K.groups.size)walls.push({site,W,H,K});
  }
}
