// Shared shoe bench and an original relief print of the stepped high street.
// Everything stands behind the two front doors' turning area.
import {MESH,lay} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {china,linen,brass,bronze,walnut,honey,paper,shade} from './room-kit.js';

const {PI,cos,sin}=Math;
const sage=[.156,.282,.238],bone=[.84,.756,.618],sky=[.254,.484,.538],
  sun=[.885,.452,.085],clay=[.536,.135,.062],river=[.037,.103,.136];
const paints={Hills:sage,Sun:sun,Roofs:river,Brick:clay,Wash:bone};
function forms(){
  if(MESH.inCrownSoles)return;
  // Print normal +X, paper runs down the negative Z axis. One face set
  // per ink. Scaled to the plate so the silhouette survives across the hall.
  const layers=Object.fromEntries(Object.keys(paints).map(k=>[k,[]]));
  const face=(name,x,...points)=>quad(layers[name],points.map(([a,b])=>[x,b,-a]),[1,0,0]);
  const rect=(c,x,u,v,w,h)=>face(c,x,[u,v],[u+w,v],[u+w,v+h],[u,v+h]);
  for(let j=0;j<20;j++){
    const x=j/20-.5,y=t=>.371+.16*sin(8*t+1.9)+.06*sin(16*t);
    face('Hills',.003,[x,0],[x+.05,0],[x+.05,y(x+.05)],[x,y(x)]);
  }
  for(let i=0;i<28;i++){
    const p=(j,r)=>[.232+r*.102*cos(j*PI/14),.548+r*.185*sin(j*PI/14)];
    face('Sun',.004,p(i,.007),p(i,1),p(i+1,1),p(i+1,.007));
  }
  // The viaduct rises behind the houses. Keep the spaces under the arches
  // open so the lower hills remain visible along the entire span.
  for(let i=0;i<6;i++){
    const x=-.5+(i+.5)/6;
    for(let j=0;j<14;j++){
      const a=k=>x+.071*cos(k*PI/14),y=k=>.118+.162*sin(k*PI/14);
      face('Roofs',.005,[a(j),y(j)],[a(j),.324],[a(j+1),.324],[a(j+1),y(j+1)]);
    }
    for(const q of [-1,1])rect('Roofs',.005,x+q*.07717-.00616,.015,.01232,.309);
  }
  rect('Wash',.006,-.5,.322,1,.013);
  for(let i=0;i<6;i++){
    const x=-.493+i*.094,h=.46-.049*i;
    rect(i%2?'Wash':'Brick',.008,x,.001,.094,h);
    rect('Roofs',.01,x,h-.011,.094,.038);
    rect('Roofs',.011,x+.009,h+.019,.018,.077);
    rect('Brick',.012,x+.007,h+.091,.022,.013);
    for(let j=0;j<2;j++)for(let q=0;q<2;q++){
      const u=x+.012+j*.039,y=h-.088-.098*q;
      if(y<.018)continue;
      rect('Roofs',.013,u,y,.027,.056);
      rect(i%2?'Sun':'Wash',.014,u+.003,y+.026,.021,.025);
      rect('Wash',.015,u-.005,y-.005,.036,.007);
    }
  }
  for(let j=0;j<6;j++)rect('Wash',.009,.116+.04*(j%3),.026+j*.019,.187+.093*sin(j),.006);
  for(const [name,F] of Object.entries(layers))lay('inCrownSky'+name,F);

  const sole=[],uppers=[],laces=[],leaves=[];
  for(const [F,profile] of [[sole,[[0,.924],[.007,1],[.021,.991]]],
    [uppers,[[.019,.958],[.042,.946],[.067,.796],[.081,.635],[.096,.541]]]]){
    const line=profile.map(([y])=>[0,y,-Math.max(y-.045,0)*1.086]);
    skin(F,profile.map(([y,r],i)=>Array.from({length:20},(_,j)=>{
      const a=j*PI/10;
      return [.053*r*cos(a)*(1+.118*sin(a)),y,line[i][2]+.136*r*sin(a)];
    })),line);
  }
  for(let j=0;j<4;j++)tube(laces,[[-.026,.076-.006*j,-.015+.018*j],[0,.089-.006*j,-.012+.018*j],
    [.026,.074-.006*j,-.01+.018*j]],.003,5);
  lay('inCrownSoles',sole);lay('inCrownUppers',uppers);lay('inCrownLaces',laces);

  // Spoon-shaped leaves with a cupped centre vein. Upper surface and
  // underside share the same folded contour.
  for(let i=0;i<18;i++){
    const a=i*2.401,r=.105+.048*sin(i*7.138),h=.132+.142*(i/18);
    const p=(j,q)=>{
      const t=j/9,d=(.003+.041*sin(t*PI))*q;
      return [r*t*cos(a)-d*sin(a),h*(1.48*t-.56*t*t)+.016*Math.abs(q)*sin(PI*t),
        r*t*sin(a)+d*cos(a)];
    };
    for(let j=0;j<9;j++)for(const q of [-1,1])for(const s of [-1,1])
      quad(leaves,[p(j,0),p(j+1,0),p(j+1,q),p(j,q)],[0,s,0]);
  }
  lay('inCrownWindowLeaves',leaves);
}

export function landing(K){
  forms();
  const {b,emit,cyl}=K,mid=-7.691;
  // Painted low dado, brass hanging hooks, walnut moulding and mat.
  b(.189,.184,mid,.024,.599,2.671,sage);
  b(.203,.784,mid,.057,.037,2.67,walnut);
  for(let i=0;i<5;i++)b(.204,.239,mid+(i-2)*.527,.014,.495,.472,shade(sage,1.26));
  b(.198,1.038,mid,.043,1.124,1.891,walnut);
  b(.221,1.064,mid,.008,1.071,1.834,bone,linen);
  b(.227,1.176,mid,.006,.871,1.621,sky,linen);
  for(const [name,c] of Object.entries(paints))emit('inCrownSky'+name,.23,1.184,mid,1,1,1.584,c,linen);
  for(const q of [-1,1]){
    b(.199,2.159,mid+q*.614,.007,.269,.006,bronze,brass);
    b(.209,2.391,mid+q*.614,.032,.042,.023,bronze,brass);
  }
  b(.191,2.424,mid,.034,.047,2.764,bone);
  b(.212,2.419,mid,.019,.021,2.786,honey);

  const x=2.732,z=-8.868;
  b(x,.107,z-.159,1.232,.394,.019,shade(walnut,.62));
  for(const q of [-1,1]){
    b(x+q*.604,.089,z,.029,.402,.335,honey);
    for(const s of [-1,1])b(x+q*.564,.004,z+s*.127,.049,.112,.053,walnut);
  }
  for(const y of [.091,.296])b(x,y,z,1.179,.024,.333,honey);
  b(x,.49,z,1.271,.036,.36,honey);
  b(x+.114,.116,z,.027,.373,.312,walnut);
  // Fluted tilt front on the right, two tiers open on the left.
  b(x+.358,.124,z+.152,.454,.351,.021,sage);
  for(let j=0;j<17;j++)b(x+.152+.0257*j,.138,z+.167,.015,.319,.016,shade(sage,1.23));
  b(x+.357,.397,z+.185,.142,.021,.032,bronze,brass);
  for(let i=0;i<6;i++){
    const pair=Math.floor(i/2),u=x-.485+.312*(pair%2)+.126*(i%2);
    const y=i<4?.116:.321,v=z+.009*sin(i),a=.079*cos(4*i);
    for(const [name,c,m] of [['Soles',paper,linen],['Uppers',[river,clay,sage][pair],linen],['Laces',bone,linen]])
      emit('inCrown'+name,u,y,v,1,1,1,c,m,a);
  }
  // Fluted earthenware jardinière and today's post.
  const px=2.993;
  cyl(px,.526,z,.216,.031,river,china);
  emit('inPot',px,.548,z,.186,.185,.186,clay,china);
  cyl(px,.717,z,.192,.024,bone,china);
  cyl(px,.741,z,.169,.004,walnut);
  emit('inCrownWindowLeaves',px,.739,z,1,1,1,[.061,.233,.078],8192+15);
  for(let j=0;j<4;j++)b(2.332+j*.008,.526+.004*j,z,.228,.004,.123,j===2?sky:paper,linen,-.061+j*.05);
  b(2.306,.542,z+.016,.083,.002,.033,shade(sky,1.107),linen,.089);
  b(2.446,.542,z-.033,.026,.002,.025,clay,linen,.089);
}
