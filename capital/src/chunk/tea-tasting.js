// Front counter and buyer's room. Both use the same tasting set with
// different glazes. The draining boards, pot, cups and lids meet at the
// table level, which also supplies the height of the work marker.
import {lay,MESH} from '../meshes.js';
import {wood,parquet,brass,stone,tile,metal,linen,china,bronze,lamp,ink,porcelain,
  steel,blue,walnut,honey,rust,mist,paper,shade} from './room-kit.js';
const {PI,sin,cos,hypot}=Math;
const pine=[.045,.127,.108],glaze=[.322,.518,.396], tea=[.267,.063,.016],
  red=[.338,.043,.019], oolong=[.219,.069,.022], coal=[.033,.03,.022],
  ash=[.527,.318,.129], clove=[.116,.049,.019], putty=[.742,.644,.478], moss=[.148,.206,.064];

function chinaForms(){
  if(MESH.inTeaPot)return;
  // Parametric swept tube. Side normals are continuous around each ring.
  // The spout narrows as it rises and folds in on itself at the mouth.
  function turn(name,profile,radial,axis){
    const faces=[];
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j],dx=b[0]-a[0],dy=b[1]-a[1],length=hypot(dx,dy);
      const coord=(p,t)=>axis(p[0]*sin(t),p[1],p[0]*cos(t));
      const norm=t=>axis(dy*sin(t)/length,-dx/length,dy*cos(t)/length,true);
      for(let i=0;i<radial;i++){
        const r=2*PI*i/radial,h=2*PI*(i+1)/radial;
        faces.push({P:[coord(a,r),coord(a,h),coord(b,h),coord(b,r)],N:[norm(r),norm(h),norm(h),norm(r)]});
      }
    }
    lay(name,faces);
  }
  const upright=(x,y,z)=>[x,y,z];
  turn('inTeaPot',[[.002,0],[.233,0],[.246,.071],[.388,.123],[.476,.233],[.5,.39],[.465,.505],
    [.34,.664],[.298,.687],[.291,.74],[.336,.766],[.303,.79],[.232,.846],[.101,.869],
    [.059,.889],[.081,.944],[.066,.987],[.001,1]],18,upright);
  turn('inTeaNose',[[.437,0],[.419,.131],[.271,.39],[.179,.61],[.127,.86],[.166,1],[.121,1],
    [.088,.87],[.147,.609]],12,(x,y,z,n)=>{
      if(!n)return [x,y*.631+.14,z+y];
      const v=(y-z)/.631,L=hypot(x,v,z);
      return [x/L,v/L,z/L];
    });
  const ring=[],edge=(t,q)=>[.103*sin(q),.5+(.49+.096*cos(q))*cos(t),.38+(.498+.096*cos(q))*sin(t)];
  const n=(t,q)=>[sin(q),cos(q)*cos(t),cos(q)*sin(t)];
  for(let i=0;i<12;i++)for(let j=0;j<7;j++){
    const a=i*PI/12,b=(i+1)*PI/12,u=j*PI*2/7,v=(j+1)*PI*2/7;
    ring.push({P:[edge(a,u),edge(a,v),edge(b,v),edge(b,u)],N:[n(a,u),n(a,v),n(b,v),n(b,u)]});
  }
  lay('inTeaEar',ring);
  turn('inTeaCaddy',[[.005,0],[.473,0],[.5,.027],[.5,.739],[.477,.749],[.477,.763],
    [.499,.777],[.498,.972],[.47,1],[.003,1]],10,upright);
}

function ware(K,x,y,z,c,a){
  const {emit}=K,d=.143;
  emit('inTeaPot',x,y,z,d,.112,d,c,china,a);
  emit('inTeaNose',x-.044*sin(a),y+.013,z-.044*cos(a),.09,.091,.086,c,china,a+PI);
  emit('inTeaEar',x+.019*sin(a),y+.023,z+.019*cos(a),.118,.067,.088,c,china,a);
}
function set(K,x,y,z,c,a){
  const {b,cyl,emit}=K;
  b(x,y,z,.539,.044,.807,clove);
  b(x,y+.039,z,.471,.012,.751,coal,metal);
  for(let j=-8;j<=8;j++)b(x,y+.051,z+j*.042,.468,.009,.034,honey);
  for(const s of [-1,1])b(x+s*.251,y+.042,z,.034,.033,.802,ash);
  ware(K,x-.054,y+.06,z+.142,c,a);
  for(const q of [-1,1])for(const s of [-1,1]){
    const u=x+q*.106,v=z-.195+s*.076;
    emit('inDish',u,y+.06,v,.114,.014,.114,c,china);
    emit('inCup',u,y+.065,v,.081,.056,.081,porcelain,china);
    if(q===s)cyl(u,y+.105,v,.073,.003,tea,china);
  }
  emit('inCup',x+.138,y+.06,z+.254,.122,.106,.122,glaze,china);
  for(let i=-2;i<=2;i++)cyl(x+.138+i*.012,y+.115,z+.254,.009,.103+.006*i,walnut,wood);
}
function caddy(K,x,y,z,s,c,a=PI/2){
  const {emit,b}=K;
  const w=s*.591;
  // Put a flat facet behind the paper rather than resting it on the
  // seam of a ten-sided canister. Stamp the ink proud of that paper.
  const front=.5*w*cos(PI/10),X=sin(a),Z=cos(a);
  emit('inTeaCaddy',x,y,z,w,s,w,c,metal,a+PI/10);
  b(x+(front+.002)*X,y+.137*s,z+(front+.002)*Z,w*.299,s*.481,.005,putty,linen,a);
  b(x+(front+.006)*X,y+.231*s,z+(front+.006)*Z,w*.193,s*.084,.004,red,linen,a);
}
function shop(f,K){
  const {b,lit,cyl,emit,pendant,print}=K;
  // Shelving above an under-lit glass counter. Its two rows are set
  // back from the through path so a tray can pass in either direction.
  b(-2.325,0,.409,.082,3.397,5.815,clove);
  b(-2.129,.05,.429,.443,2.603,5.786,walnut);
  for(let i=0;i<5;i++){
    const z=2.667-i*1.138;
    b(-1.903,.147,z,.046,2.411,1.09,putty,linen);
    b(-1.793,1.35,z+.52,.39,1.372,.036,clove);
    for(let level=0;level<3;level++){
      const y=1.351+level*.38;
      b(-1.757,y,z,.374,.049,1.064,walnut);
      b(-1.563,y+.01,z,.019,.021,1.067,bronze,brass);
      if((level+i)%4===2){
        ware(K,-1.731,y+.049,z-.251,i%2?red:glaze,-.292);
        for(let j=0;j<3;j++)emit('inCup',-1.75,y+.049,z+.019+j*.151,.117,.093,.117,porcelain,china);
      }else if(level===1&&i%2){
        for(let j=0;j<4;j++){
          b(-1.733,y+.049,z-.345+j*.232,.212,.302,.211,pine,linen);
          b(-1.622,y+.106,z-.345+j*.232,.021,.188,.084,ivoryPaper,linen);
        }
      }else{
        for(let j=0;j<4;j++){
          const c=[pine,red,moss,ink,ash][(i*3+level)%5];
          caddy(K,-1.734,y+.049,z-.38+j*.247,.299+(j%2)*.016,c);
        }
      }
    }
    lit(-1.727,2.477,z,.201,.023,.923,lamp,1.896);
    b(-1.719,2.493,z,.434,.191,1.099,clove);
    b(-1.545,2.723,z,.031,.357,1.026,putty,linen);
    b(-1.553,2.861,z,.049,.056,.656,bronze,brass);
  }
  b(-1.889,.034,.42,.811,.831,5.796,clove);
  for(let j=0;j<8;j++){
    const v=-2.066+j*.703;
    b(-1.463,.208,v,.052,.532,.657,pine);
    b(-1.425,.562,v,.037,.044,.138,bronze,brass);
    b(-1.437,.291,v,.018,.154,.522,walnut);
  }
  b(-1.903,.865,.424,.849,.075,5.784,putty,stone);
  b(-1.463,.88,.422,.049,.034,5.769,bronze,brass);
  // Front samples and the brass scales are two distinct work surfaces.
  set(K,-1.744,.94,1.567,red,.161);
  for(let i=0;i<3;i++){
    const v=.042+i*.294;
    b(-1.723,.94,v,.38,.066,.251,ash);
    b(-1.717,1.006,v,.332,.009,.216,[moss,tea,coal][i],linen);
    b(-1.559,1.016,v,.092,.012,.109,porcelain,china);
  }
  b(-1.752,.943,-1.327,.443,.116,.581,pine,metal);
  cyl(-1.746,1.058,-1.367,.287,.081,bronze,brass);
  emit('inDish',-1.749,1.126,-1.365,.381,.117,.381,bronze,brass);
  lit(-1.527,.967,-1.36,.015,.051,.149,[.302,.914,.695],1.77);
  b(-1.761,.932,-1.798,.32,.015,.23,red,linen);
  b(-1.743,.954,-1.791,.293,.051,.201,paper,linen);
  f.mark('Return tasting cups',-1.744,1.567,1.016);
  f.mark('Counter scale',-1.746,-1.365,1.214);
  // Narrow wall with a horizontal brass base rail and recessed prints.
  b(.386,.048,.429,.089,1.043,4.902,pine);
  for(const y of [.128,1.029])b(.329,y,.427,.046,.061,4.897,bronze,brass);
  for(const z of [2.281,.62,-1.135])print(.354,1.267,z,1.28,1.012,jadeInk,-PI/2,z<0?0:z<1?1:2);
  b(.427,2.555,.44,.256,.194,4.998,walnut);
  for(let j=0;j<7;j++)b(-.944,3.519,3.066-j*.849,2.82,.255,.136,clove);
  for(const z of [-1.301,1.553])pendant(-.942,2.485,z,3.733,0);
  // A recessed floor runner and bronze line stop before the sill.
  b(-.665,.003,.399,1.528,.011,5.685,glaze,stone|192);
  for(const s of [-1,1])b(-.665+s*.735,.014,.398,.031,.005,5.626,bronze,brass);
}
const jadeInk=[.058,.127,.096],ivoryPaper=[.724,.646,.458];

function buyers(f,K,Y){
  const {b,emit,cyl,plant,print,books,pendant}=K;
  // Front and rear casements have deliberately different uses. There is
  // elbow room for comparing samples at the rear. The front stays free
  // to reach the stair and look down at the receiving lane.
  b(-2.337,Y,1.571,.066,4.383,8.043,putty,stone);
  for(const v of [-2.296,-.129,1.99,4.109,5.52]){
    b(-2.239,Y,v,.141,4.345,.111,clove);
    b(-.91,Y+4.191,v,2.788,.297,.134,walnut);
  }
  b(-2.243,Y,1.537,.119,.846,7.957,pine,wood);
  b(-2.16,Y+.818,1.629,.112,.064,8.012,ash);
  print(-2.179,Y+1.131,.806,1.584,1.133,red,PI/2,2);
  print(-2.179,Y+1.131,-1.27,1.546,1.133,pine,PI/2,0);
  const x=-.967,v=-.312;
  b(x,Y+.728,v,1.022,.081,2.174,walnut);
  b(x,Y+.803,v,.945,.017,2.106,ash);
  for(const s of [-1,1])for(const q of [-1,1]){
    const u=x+s*.384;
    b(u,Y,v+q*.927,.101,.762,.109,clove);
    b(u,Y+.148,v+q*.927,.117,.066,.124,bronze,brass);
    // Dining chairs, with a broad top rail and a centered backsplat.
    const a=x+s*.827,z=v+q*.546;
    emit('inSeat',a,Y+.394,z,.47,.097,.518,q===s?pine:red,linen);
    b(a+s*.213,Y+.769,z,.061,.081,.532,clove);
    b(a+s*.211,Y+.418,z,.043,.357,.135,walnut);
    for(const j of [-1,1])for(const k of [-1,1])
      b(a+j*.18,Y,z+k*.202,.048,j===s?.794:.398,.049,clove);
  }
  set(K,x,Y+.82,v+.322,glaze,-.307);
  for(let i=0;i<3;i++){
    const u=x+(i-1)*.243,z=v-.462;
    emit('inDish',u,Y+.821,z,.207,.031,.207,porcelain,china);
    cyl(u,Y+.834,z,.159,.014,[tea,moss,clove][i],linen);
    caddy(K,u,Y+.82,z-.277,.215,[pine,red,honey][i],0);
  }
  f.mark('Buyer’s sample tray',x,v+.322,Y+.88);
  b(-1.968,Y,3.188,.477,.806,1.696,clove);
  b(-1.969,Y+.795,3.188,.525,.05,1.733,honey);
  for(let j=0;j<3;j++)for(let q=0;q<3;q++){
    b(-1.713,Y+.114+j*.217,2.655+q*.531,.04,.187,.497,walnut);
    b(-1.689,Y+.212+j*.217,2.655+q*.531,.043,.039,.129,bronze,brass);
  }
  plant(-1.963,Y+.841,2.68,.485,glaze);
  for(let j=0;j<5;j++){
    const z=3.206+j*.146;
    b(-1.938,Y+.845,z,.277,.273+j*.011,.107,[pine,walnut,red,putty,blue][j],linen);
    b(-1.798,Y+.967,z,.013,.052,.09,paper,linen);
  }
  // Continuous lighting down from the joists, and a high sash at the court.
  pendant(-1.009,Y+2.138,-.201,Y+4.471,1);
  pendant(-.619,Y+2.658,3.586,Y+4.462,0);
  for(let i=0;i<5;i++)b(-1.877+i*.533,Y+4.431,1.581,.082,.116,8.054,clove);
  b(-.909,Y+.001,v,2.476,.013,3.57,[.246,.073,.042],linen);
  for(const s of [-1,1])b(-.909+s*1.181,Y+.014,v,.051,.006,3.525,ash,linen);
  for(const q of [-1,1])b(-.908,Y+.015,v+q*1.681,2.38,.007,.051,ash,linen);
}
export function teaTasting(f,K,Y){
  chinaForms();shop(f,K);buyers(f,K,Y);
}
