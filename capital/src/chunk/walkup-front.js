// Stacked entry balconies for two flats per floor. All dimensions are
// local metres. Keep the occupied part entirely within the front 17 cm of
// the existing slab. The overhead wires and the landing route are fixed.
import {lay,MESH} from '../meshes.js';
import {stone,metal,brass,linen,china,ink,bronze,paper,mist,rust,shade} from './room-kit.js';

const tiled=stone|192;
const chalk=[.612,.596,.525],aqua=[.136,.276,.242],iron=[.054,.111,.109];
const dusk=[.092,.137,.148],cream=[.443,.376,.271],zinc=[.311,.356,.339];
const {round,sin,cos,PI}=Math;

function parts(){
  if(MESH.inEntryGlass)return;
  const blocks=[],ferns=[];
  function face(out,a,b,c,d){
    const [x,y,z]=b.map((u,i)=>u-a[i]),[j,k,l]=d.map((u,i)=>u-a[i]);
    const n=[y*l-z*k,z*j-x*l,x*k-y*j],len=Math.hypot(...n);
    if(len>1e-8)out.push({P:[a,b,c,d],N:Array(4).fill(n.map(t=>t/len))});
  }
  // The bedding layer conceals the sides of each block. Rounded bevels
  // catch a line of daylight on both the street and private entrance side.
  for(const q of [-1,1]){
    const corners=(a,z)=>[[-a,.5-a,z],[a,.5-a,z],[a,.5+a,z],[-a,.5+a,z]];
    const inner=corners(.428,.498*q),edge=corners(.498,.283*q);
    if(q<0){inner.reverse();edge.reverse();}
    face(blocks,...inner);
    for(let j=0;j<4;j++){
      const i=(j+1)%4;
      face(blocks,edge[j],edge[i],inner[i],inner[j]);
    }
  }
  lay('inEntryGlass',blocks);
  // Arching and trailing fronds around a shallow wall trough. These
  // leaves share one two-sided mesh, even on planters of different sizes.
  for(let i=0;i<17;i++){
    const a=i*2.398,t=i/17,x=.465*cos(a),z=.445*sin(a);
    const mid=[x*.637,.627+.156*cos(PI*t*5),z*.687];
    const root=[0,.285,0],tip=[x,i%4?.713+.272*sin(a):.009,z];
    for(const q of [-1,1]){
      const side=[mid[0]+.084*q*sin(a),mid[1]-.108,mid[2]-.071*q*cos(a)];
      face(ferns,root,mid,tip,side);face(ferns,side,tip,mid,root);
    }
  }
  lay('inEntryFern',ferns);
}

// Work from the stair reveal outward. Every component is mirrored with
// its own half of the building. The common stair remains visible from below.
function bay(K,q,base,lane,w){
  const b=(x,y,z,L,h,d,col,m=metal)=>K.b(q*(lane+x),base+y,z,L,h,d,col,m);
  const part=(name,x,y,z,L,h,d,c,m,r)=>K.emit(name,q*(lane+x),base+y,z,L,h,d,c,m,0,undefined,r);
  const lit=(x,y,z,L,h,d,col,p)=>K.lit(q*(lane+x),base+y,z,L,h,d,col,p);
  return {b,part,lit,w};
}

function glassEntry({w,b,part,lit}){
  // A half-height sill preserves an outlook from the stair. Beyond it a
  // full-height privacy screen shelters the flat's inner door.
  const n=round(w/.207),half=round(n*.51),a=w/n,d=.211,h=.151;
  const low=5,high=14,z=3.501,joint=.009;
  b(w*.5,.003,z,w,.151,.153,chalk,tiled);
  b(w*.5,h,z,w,low*d,.071,mist,stone);
  b((w+a*half)*.5,h+low*d,z,w-a*half,(high-low)*d,.071,mist,stone);
  for(let i=0;i<n;i++)for(let j=0;j<(i<half?low:high);j++){
    const u=(i+.5)*a,finish=shade([.447,.63,.628],.893+.083*sin(i*1.794+j*.947)+.069*j/high);
    part('inEntryGlass',u,h+j*d+.5*joint,z,a-joint,d-joint,.114,finish,china,118);
  }
  const end=a*half;
  b(end*.5,h+low*d,z,end,.045,.114,[.484,.524,.491],metal);
  b(end,h+low*d,z,.039,(high-low)*d,.106,ink);
  b((end+w)*.5,h+high*d,z,w-end,.062,.132,ink);
  b((end+w)*.5,3.231,z,w-end,.083,.12,chalk,tiled);
  for(let j=1;j<=3;j++)b(end+j*(w-end)/4,3.108,z,.026,.143,.053,zinc);
  lit(.206,.099,3.421,.296,.027,.01,[.871,.544,.244],1.221);
}

function railing({w,b},colour,slats){
  const h=slats?.392:.158;
  b(w*.5,0,3.506,w,h,.151,slats?cream:chalk,tiled);
  b(w*.5,h,3.499,w,.059,.124,colour);
  b(w*.5,1.104,3.499,w,.059,.103,colour);
  const n=round(w/.132);
  for(let j=1;j<n;j++){
    const post=j%5===0;
    b(w*j/n,h+.056,3.502,post?.047:.021,1.055-h,post?.047:.03,colour);
  }
  if(!slats)b(w*.5,.827,3.516,w,.025,.039,colour);
}

function flowerBox({b,part},u,w,colour,count){
  b(u,.721,3.506,w,.219,.166,colour);
  b(u,.916,3.506,w+.027,.041,.174,shade(colour,1.32));
  for(let i=0;i<count;i++){
    const x=u+w*((i+.5)/count-.5);
    part('inEntryFern',x,.747,3.503,.509+.053*sin(i),.593+.176*sin(i*1.982),.177,
      i%2?[.126,.259,.076]:[.058,.19,.116],8192|15,102);
  }
}

function grille(B,paint,full){
  const {w,b}=B;
  // Tall bars are contained in the outside track. The intermediate
  // transom, sliding sashes and the fixed bottom rail use the inner one.
  b(w*.5,.001,3.503,w,.409,.162,paint===iron?cream:chalk,tiled);
  for(const y of [.397,1.148,2.531,3.195])b(w*.5,y,3.495,w,.062,.122,paint);
  const n=round(w/.148);
  for(let j=1;j<n;j++){
    const u=w*j/n;
    b(u,.438,3.548,.018,full?2.797:.728,.023,paint);
    if(!full)b(u,2.564,3.548,.023,.662,.027,zinc);
  }
  for(let i=1;i<4;i++)b(w*i/4,.433,3.471,.048,2.798,.063,zinc);
  const L=w*.25-.036;
  if(!full)for(let j=0;j<2;j++){
    const u=.875*w-j*.056;
    b(u,1.216,3.453+.048*j,L,1.294,.032,j?[.132,.231,.248]:dusk,metal);
    b(u-L*.391,1.541,3.523,.035,.206,.042,chalk);
  }
  for(let j=0;j<3;j++)b(w*.5,.513+.119*j,3.544,w,.022,.028,zinc);
}

function screen({w,b},left,colour){
  // A cluster of fixed blades at one end admits daylight across the bay.
  const L=w*.39,x=left?L*.5:w-.5*L;
  b(x,3.085,3.509,L+.023,.211,.148,colour,tiled);
  const n=round(L/.143);
  for(let i=0;i<n;i++){
    const u=x+((i+.5)/n-.5)*L;
    b(u,1.149,3.508,.063,1.949,.129,colour);
    b(u,1.151,3.575,.075,1.941,.017,shade(colour,.634));
  }
}

function shades({w,b}){
  // Two independently lowered exterior blinds in front of the guard.
  for(let j=0;j<2;j++){
    const x=w*(.25+.5*j),h=j?1.752:.544;
    b(x,3.117,3.503,w*.494,.122,.141,zinc);
    b(x,3.117-h,3.505,w*.482,h,.034,j?cream:paper,linen);
    const n=round(h/.102);
    for(let i=1;i<n;i++)b(x,3.117-h*i/n,3.513,w*.484,.012,.048,shade(cream,.66));
    b(x,3.084-h,3.506,w*.494,.052,.065,ink);
    for(const q of [-1,1])b(x+q*w*.146,3.117-h,3.534,.018,h,.022,ashCord);
  }
}

const ashCord=[.179,.187,.156];

export function walkupFront(f,K){
  parts();
  const stair=1.73,post=.131,edge=f.half-.189,w=edge-stair-post;
  // No element extends behind v=3.41 or past the slab edge at v=3.60.
  for(let floor=1;floor<=4;floor++){
    const y=3.5*floor;
    const {b,lit}=K;
    b(0,y,3.504,stair*2,.425,.164,shade(cream,.943),tiled);
    b(0,y+.414,3.504,stair*2,.074,.145,zinc,metal);
    b(0,y+1.074,3.498,stair*2,.072,.122,iron,metal);
    for(let j=-11;j<=11;j++)b(.144*j,y+.479,3.495,j%4?.021:.039,.617,.046,iron,metal);
    // The upper beam and roof soffit remain continuous across the centre.
    b(0,y+3.067,3.515,stair*2,.243,.145,chalk,tiled);
    b(0,y+3.034,3.506,stair*2,.055,.152,iron,metal);
    lit(0,y+3.006,3.49,.88,.032,.082,[.882,.731,.467],1.609);
    for(const q of [-1,1]){
      b(q*(stair+post*.5),y,3.508,post,3.316,.162,cream,tiled);
      b(q*(edge+.082),y,3.508,.164,3.317,.16,cream,tiled);
      b(q*(stair+.027),y+.392,3.443,.049,2.639,.044,ink,metal);
      b(q*(edge+.1),y+.042,3.586,.056,2.995,.024,zinc,metal);
      const B=bay(K,q,y,stair+post,w);
      const hand=f.refit%2?-q:q;
      if(floor===1&&hand===1)glassEntry(B);
      else if((floor===2&&hand===-1)||(floor===4&&hand===1)){
        grille(B,floor===2?iron:zinc,true);
        if(floor===2)flowerBox(B,.664*w,.543*w,aqua,4);
      }else if(floor===2&&hand===1)grille(B,zinc,false);
      else{
        railing(B,floor===3?iron:zinc,floor===3);
        if(floor===1){
          screen(B,false,aqua);
          flowerBox(B,w*.324,w*.565,rust,4);
        }else if(floor===3&&hand===1){
          flowerBox(B,w*.233,w*.317,iron,2);
          flowerBox(B,w*.729,w*.511,cream,4);
        }else if(floor===4)shades(B);
        else screen(B,true,shade(cream,1.21));
      }
    }
    b(-1.798,y+1.597,3.584,.117,.239,.024,bronze,brass);
    for(let i=0;i<=floor;i++)b(-1.798,y+1.628+i*.034,3.597,.066,.015,.006,paper,china);
  }
}
