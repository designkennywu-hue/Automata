// Quay shop threshold. The price board is visible from the door, while
// the landing crates stay on the receiving side facing the market.
import {MESH,lay} from '../meshes.js';
import {bar} from './channel-letters.js';
import {quad} from './under-base.js';
import {china,stone,metal,wood,linen,tile,brass,bronze,walnut,ink,paper,porcelain,honey,steel,shade} from './room-kit.js';
const {sin,cos,PI}=Math;
const chalk=[.826,.812,.713],deep=[.027,.107,.221],blue=[.037,.244,.392],shell=[.815,.566,.267],teal=[.061,.253,.228],clay=[.509,.136,.068];
function board(){
  if(MESH.almyFish)return;
  const F=[],pen=[],wheel=[],basket=[];
  // Three line drawings on the slate. Outlines vary from a long slender
  // sardine to a rounder bream. The bottom catch is a curled octopus.
  function stroke(x,y,X,Y,w=.006,c=F){
    bar(c,x,y,X,Y,w,.006+.00005*(c.length%13),.002);
  }
  for(let k=0;k<2;k++){
    const y=.237-k*.219;
    for(const side of [-1,1]){
      let last;
      for(let j=0;j<=12;j++){
        const x=-.339+j*.356/12,h=y+side*(.018+(.031+k*.019)*sin(j*PI/12))+.01*sin(j*PI/6);
        if(last)stroke(...last,x,h);
        last=[x,h];
      }
      stroke(.014,y+.018*side,.089,y+.052*side);
      stroke(.089,y+.052*side,.065,y);
      stroke(-.188,y+.051*side,-.102,y+.088*side,.005,pen);
      stroke(-.102,y+.088*side,-.132,y+.045*side,.005,pen);
    }
    stroke(-.281,y+.037,-.274,y-.032);
    stroke(-.312,y+.01,-.311,y+.02,.016,pen);
    stroke(-.224,y+.019,-.019,y-.009,.005,pen);
    for(let m=0;m<3;m++)stroke(-.084+m*.021,y+.016,-.102+m*.021,y-.021,.004);
  }
  for(let i=0;i<14;i++){
    const a=i*PI/7,b=a+PI/7;
    stroke(-.123+.066*cos(a),-.176+.068*sin(a),-.123+.066*cos(b),-.176+.068*sin(b));
  }
  for(const s of [-1,1])for(let j=0;j<4;j++){
    let p;
    for(let i=0;i<=9;i++){
      const t=i/9,x=-.123+s*(.013+.031*t+j*.047*t+.019*sin(t*4.97+j)),y=-.211-t*(.139-j*.033)+.029*sin(t*6.283+j);
      if(i)stroke(...p,x,y,.005,pen);
      p=[x,y];
    }
  }
  // Hand-drawn daily chalk numbers in whole credits, decorative only.
  const strokes=['abcedf','bc','abged','abgcd','fgbc','afgcd','afegcd','abc','abcdefg','abcfg'];
  const segments={a:[0,2,1,2],b:[1,2,1,1],c:[1,1,1,0],d:[1,0,0,0],e:[0,0,0,1],f:[0,1,0,2],g:[0,1,1,1]};
  for(const [j,n] of ['12','18','14'].entries()){
    for(let i=0;i<2;i++)for(const key of strokes[+n[i]]){
      const [u,v,U,V]=segments[key],x=.163+.089*i,y=.186-j*.223;
      stroke(x+u*.054,y+v*.054,x+U*.054,y+V*.054,.009);
    }
    stroke(-.321,.136-j*.224,.304,.136-j*.224,.004,pen);
  }
  lay('almyFish',F);lay('almyGold',pen);
  // Trolley wheels are mounted across the shaft. Each tub uses a single
  // perforated side mesh repeated in two colours.
  for(let i=0;i<12;i++){
    const a=i*PI/6,A=a+PI/6;
    const p=(a,z)=>[cos(a)*.067,sin(a)*.067,z];
    quad(wheel,[p(a,-.021),p(a,.021),p(A,.021),p(A,-.021)],[cos(a),sin(a),0]);
    for(const z of [-.021,.021]){
      const t=p(A,z);
      wheel.push({P:[[0,0,z],z>0?p(a,z):t,z>0?t:p(a,z),z>0?t:p(a,z)],N:Array(4).fill([0,0,Math.sign(z)])});
    }
  }
  lay('almyWheel',wheel);
  for(const s of [-1,1]){
    for(const h of [.027,.089,.153,.21]){
      bar(basket,-.38,h,.38,h,.016,.244*s-.009,.018);
    }
    for(let j=0;j<=13;j++)bar(basket,-.371+j*.057,.024,-.371+j*.057,.205,.018,.245*s-.011,.021);
  }
  lay('almyTub',basket);
}
export function pierService(K,f){
  board();
  const {b,emit,cyl,lit}=K;
  // The slate is on the inside face of the post, out of the cart bay.
  const x=-2.022,z=3.495;
  for(const u of [x-.262,x+.262])b(u,0,z-.096,.047,1.63,.066,walnut);
  b(x,.629,z,.759,.971,.069,[.025,.049,.051],stone);
  for(const s of [-1,1]){
    b(x+s*.394,.591,z,.055,1.053,.102,honey);
    b(x,1.096+s*.489,z,.757,.061,.108,honey);
    b(x+s*.399,.682,z+.053,.026,.026,.019,bronze,brass);
  }
  for(const [name,c] of [['Fish',chalk],['Gold',shell]])
    emit('almy'+name,x,1.086,z+.037,1,1,1,c,linen,0,.325,52);
  f.mark('catch board',x,z+.046,1.075);
  // At the other end of the frontage, a low trolley carries vented totes.
  const X=6.989,v=4.277;
  for(const s of [-1,1])for(const k of [-1,1]){
    emit('almyWheel',X+s*.317,-.016,v+.192*k,1,1,1,ink,metal,0,.337,65);
    b(X+s*.317,-.039,v+.155*k,.053,.124,.045,steel,metal);
  }
  b(X,.063,v,.906,.062,.596,steel,metal);
  for(let j=0;j<3;j++){
    const y=.124+j*.234,c=[deep,blue,teal][j];
    b(X,y,v,.77,.027,.509,c,metal);
    emit('almyTub',X,y,v,1,1,1,c,metal,0,.641,74);
    for(const s of [-1,1]){
      b(X+.371*s,y+.01,v,.025,.201,.487,c,metal);
      b(X,y+.206,v+s*.249,.793,.029,.037,shade(c,1.186),metal);
      b(X+.376*s,y+.206,v,.039,.029,.485,shade(c,1.186),metal);
    }
    b(X-.095,y+.062,v+.264,.22,.113,.012,paper,linen);
    for(let m=0;m<5;m++)b(X-.16+.023*m,y+.079,v+.272,.012,.062,.011,ink,metal);
  }
  for(const s of [-1,1])b(X+.435,.079,v+s*.194,.033,.788,.035,steel,metal);
  b(X+.435,.848,v,.044,.043,.451,clay,metal);
  f.mark('delivery crates',X,v,.832);
  // Recessed dish rail and a cobalt frieze below the pass.
  for(let j=0;j<16;j++){
    const q=-2.922+j*.149;
    b(2.287,.174,q,.021,.501,.144,shade(deep,1+.14*(j%3)),wood);
    b(2.282,.688,q,.018,.152,.146,j%2?chalk:teal,china);
    b(2.271,.731,q,.014,.067,.061,j%2?clay:paper,china);
  }
  for(const y of [.142,.841])b(2.273,y,-1.797,.061,.041,2.395,honey);
  b(2.255,1.153,-.074,.086,.728,.693,deep);
  b(2.205,1.201,-.074,.022,.622,.615,chalk,stone);
  // A mounted glazed ceramic plate, face toward the dining area.
  for(let j=0;j<24;j++){
    const t=PI*j/12;
    b(2.186,1.507+sin(t)*.246,-.071+.247*cos(t),.029,.042,.038,teal,china);
    b(2.169,1.513+sin(t)*.159,-.071+.159*cos(t),.028,.034,.031,j%2?clay:deep,china);
  }
  for(const v of [-.106,-.037])b(2.169,1.454,v,.045,.127,.05,deep,china);
}


// Salvaged glazed tesserae on the public face of the serving cupboard.
// The cobalt backing stays visible when the three fine meshes drop away.
export function harbourTiles({emit,b}){
  const colours=[chalk,blue,shell];
  if(!MESH.almyShoal0){
    const bands=colours.map(()=>[]);
    for(let i=0;i<69;i++)for(let j=0;j<29;j++){
      const d=Math.min(i,68-i,j,28-j);
      let c=d===0?1:d===1&&i%4<2?2:-1;
      if(d>2){
        c=j<5+1.23*sin(.37*i)||j>23+1.32*sin(.29*i)?1:-1;
        for(const [u,v,s] of [[9,17,1],[24,10,1],[39,19,1],[45,9,1],[20,21,.6]]){
          const x=(i-u)/s,y=(j-v)/s-.071*x;
          if(x< -4||x>16)continue;
          if(x<0&&Math.abs(y)<1-.62*x&&Math.abs(y)>-.379*x)c=2;
          if(x>=0&&Math.abs(y)<.62+2.76*sin(x*PI/16))
            c=x>11.4&&x<13.6&&Math.abs(y)<.77?-1:y>1.7?1:0;
        }
      }
      if(c<0)continue;
      const y=.109+j*.037,z=.09+(i-34)*.037,a=.0174;
      quad(bands[c],[[0,y-a,z-a],[0,y+a,z-a],[0,y+a,z+a],[0,y-a,z+a]],[-1,0,0]);
    }
    bands.forEach((row,i)=>lay('almyShoal'+i,row));
  }
  b(-6.021,.079,.09,.027,1.101,2.585,deep,tile);
  b(-5.9,1.26,.09,.318,.042,2.782,blue,tile);
  for(let i=0;i<3;i++)emit('almyShoal'+i,-6.039,0,0,1,1,1,colours[i],china,0,.582,38);
}
