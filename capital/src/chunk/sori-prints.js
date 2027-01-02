// Framed gelatin silver prints, from actual views around the exchange.
// The long exhibition wall shares one mesh per ink, even across corners.
import {lay,MESH} from '../meshes.js';
import {negatives} from './sori-negatives.js';
import {quad,tube} from './under-base.js';
import {ink,stone,metal,porcelain,paper,wood,plaster,brass,shade,honey,steel,linen} from './room-kit.js';
const {sin,cos,PI}=Math;
const prints=[
 // x,y,z, rotation about the vertical, print width
 [-7.39,1.838,-5.338,0,2.78],[-4.215,1.625,-5.338,0,1.584],
 [-1.837,1.625,-5.338,0,1.584],[1.144,1.765,-5.338,0,2.137],
 [-9.351,1.61,.874,PI/2,1.986],[-9.351,1.61,-2.393,PI/2,1.986]
];
const inks=[[.015,.016,.017],[.089,.093,.094],[.236,.238,.229],[.478,.471,.428],[.851,.823,.74]];
function develop(){
  if(MESH.inSoriSilver0)return;
  const inkFaces=inks.map(()=>[]);
  for(const [i,[u,y,v,a,w]] of prints.entries()){
    const c=cos(a),s=sin(a),pitch=w/165;
    const pt=(x,j)=>[u+(x-82.5)*pitch*c+.006*s,y+(55-j)*pitch,v-(x-82.5)*pitch*s+.006*c];
    const tone=new Uint8Array(165*110);
    let o=0;
    for(const glyph of negatives[i]){
      const k=glyph.charCodeAt(0)-35,n=k%17+1;
      tone.fill(Math.floor(k/17),o,o+n);o+=n;
    }
    if(o!==tone.length)throw Error('Invalid Sori print '+i);
    // Greedily join adjacent areas of identical silver density. The paper
    // is continuous underneath, so skip a fifth draw for the brightest tone.
    for(let j=0;j<110;j++)for(let x=0;x<165;x++){
      const p=165*j+x,k=tone[p];if(k===4)continue;
      let X=x+1,J=j+1;
      while(X<165&&tone[165*j+X]===k)X++;
      rows:while(J<110){
        for(let h=x;h<X;h++)if(tone[J*165+h]!==k)break rows;
        J++;
      }
      for(let t=j;t<J;t++)tone.fill(4,165*t+x,165*t+X);
      quad(inkFaces[k],[pt(x,J),pt(X,J),pt(X,j),pt(x,j)],[s,0,c]);
    }
  }
  inkFaces.slice(0,4).forEach((f,i)=>lay('inSoriSilver'+i,f));
}
export function photographs(K,f){
  const {b,emit}=K;
  develop();
  for(let i=0;i<4;i++)emit('inSoriSilver'+i,0,0,0,1,1,1,inks[i],linen,0,.819,32);
  for(const [i,[x,y,z,a,w]] of prints.entries()){
    const c=cos(a),s=sin(a),h=2*w/3,W=w+.346,H=h+.383;
    const panel=(u,Y,v,l,t,d,k,m=metal)=>b(x+u*c+v*s,Y,z-u*s+v*c,l,t,d,k,m,a);
    panel(0,y-H/2,-.042,W,H,.069,ink);
    panel(0,y-H/2+.029,-.003,W-.058,H-.058,.006,inks[4],plaster);
    // Graphite perimeter, reveal inside the mat, wall label below the rail.
    for(const e of [-1,1]){
      panel((W-.026)*.5*e,y-H/2,.004,.025,H,.021,steel);
      panel(0,y-.013+e*(H-.026)*.5,.004,W-.055,.025,.021,steel);
    }
    const q=W/2-.139,Y=y-H*.5-.19;
    panel(q,Y,-.069,.273,.119,.012,paper,plaster);
    for(let j=0;j<4;j++)panel(q-.019-j*.011,Y+.087-j*.017,-.061,.184-j*.022,j?.005:.01,.004,ink);
    f.mark('photograph '+(i+1),x,z,y);
  }
}
// Track lighting and black suspended services above the exhibition room.
function lights(){
  if(MESH.inSoriHood)return;
  const F=[],lens=[];
  for(let i=0;i<13;i++){
    const p=(k,r,t)=>[r*cos(k*2*PI/13),.61*r*sin(k*2*PI/13)-.18-.79*t,-.61*t-.79*r*sin(k*2*PI/13)+.01];
    const a=p(i,.093,0),b=p(i+1,.093,0),d=p(i,.093,.247),e=p(i+1,.093,.247);
    quad(F,[a,b,e,d],[a[0],a[1]+.18,0]);
    quad(lens,[p(i,.081,.248),p(i+1,.081,.248),p(i+1,.003,.248),p(i,.003,.248)],[0,-.79,-.61]);
  }
  tube(F,[[-.104,-.226,-.014],[-.104,-.063,-.014],[.104,-.063,-.014],[.104,-.226,-.014]],.015,5);
  lay('inSoriHood',F);lay('inSoriBulb',lens);
}
export function services(K){
  const {b,emit,cyl,lit}=K;
  lights();
  const graphite=[.049,.056,.07],iron=[.121,.126,.124];
  for(const x of [-8.162,-5.024,-1.886,1.252]){
    b(x,4.555,-.753,.137,.252,9.411,iron,metal);
    for(const h of [4.533,4.797])b(x,h,-.753,.243,.026,9.407,graphite,metal);
  }
  for(const z of [-2.77,1.974]){
    b(-3.032,4.279,z,11.974,.191,.388,iron,metal);
    for(let j=0;j<11;j++)b(-8.32+j*1.032,4.267,z,.025,.214,.411,steel,metal);
  }
  for(const z of [-3.607,.856,3.245]){
    b(-3.072,3.859,z,11.708,.058,.061,graphite,metal);
    for(const x of [-8.336,-5.871,-2.888,.244,2.482])cyl(x,3.917,z,.021,.894,steel);
    for(let i=0;i<7;i++){
      const x=-8.32+1.689*i,a=z<0?.395*cos(i):i%3===0?PI:.234*sin(i);
      b(x,3.793,z,.183,.068,.087,ink,metal);
      emit('inSoriHood',x,3.802,z,1,1,1,graphite,metal,a,.515,72);
      emit('inSoriBulb',x,3.802,z,1,1,1,[1,.912,.803],7,a,2.55,72);
    }
  }
  for(const u of [4.44,6.323,8.21]){
    b(u,3.266,-2.477,.123,.074,4.381,steel,metal);
    lit(u,3.251,-2.477,.107,.013,4.348,[.912,.955,1],2.68);
  }
}

