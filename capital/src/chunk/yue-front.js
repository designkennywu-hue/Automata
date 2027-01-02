// Detachable shop joinery under the existing street canopy. A short
// fabric valance over timber sashes after the Dihua street elevation
// https://payload.cargocollective.com/1/20/654563/12458952/prt_700x465_1533949703_2x.jpg
// Separate confectioner's sign and quarry-tiled sill after
// https://img.mintnews.tw/userfiles/sm/sm1280_images_A1/23265/2021020866449273.jpg
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {brass,wood,metal,stone,tile,china,linen,plaster,shade,paper,walnut,ink,honey,steel,bronze} from './room-kit.js';
const {PI,sin,cos,hypot}=Math,brown=[.078,.033,.015],oak=[.339,.163,.064],cream=[.799,.704,.546],
  plum=[.143,.026,.037],ivory=[.896,.79,.548],gold=[.817,.491,.157],red=[.538,.027,.04],iron=[.047,.042,.043];

function joinery(){
  if(MESH.yuePetals)return;
  // 月芳 and a restrained series of line capitals. The same die marks
  // the shop, the hanging cloth and the two faces of the blade sign.
  const glyphs=[
    [[1,9.43,2.1,7.98,2.48,5.9,2.48,.94,8.16,.94,8.16,9.12,6.37,8.98],[2.54,3.55,7.86,3.55],[2.54,6.09,7.86,6.09]],
    [[.57,1.83,9.46,1.83],[3.34,.53,3.34,2.93],[6.69,.53,6.69,2.93],[4.59,3.03,5.28,3.91],[.81,4.242,9.221,4.242],[4.32,4.21,3.98,6.33,3.18,7.95,1.44,9.48],[4.137,5.836,8.016,5.836,7.596,8.49,7.12,9.177,5.631,9.037]]
  ];
  const alphabet={
    Y:[[0,0,3,4.94,6,0],[3,4.94,3,10]], U:[[0,0,0,7.98,.72,9.32,2,10,4,10,5.28,9.32,6,7.98,6,0]],
    E:[[6,0,0,0,0,10,6,10],[0,4.76,4.91,4.76]], F:[[6,0,0,0,0,10],[0,4.76,4.91,4.76]],
    A:[[0,10,3,0,6,10],[1.11,6.37,4.89,6.37]],N:[[0,10,0,0,6,10,6,0]],
    G:[[6,2,5,.52,3.4,0,1.3,.46,0,2.37,0,7.74,1.3,9.54,3.4,10,5,9.47,6,8,6,5.64,3.36,5.64]]
  };
  function linework(F,paths,u,v,s,t){
    for(const p of paths)for(let j=0;j+3<p.length;j+=2){
      const [x,y,X,Y]=p.slice(j,j+4),d=hypot(X-x,Y-y),a=(X-x)*t/d,b=(Y-y)*t/d;
      const points=[[x+b-a*.59,y-a-b*.59],[x-b-a*.59,y+a-b*.59],[X-b+a*.59,Y+a+b*.59],[X+b+a*.59,Y-a+b*.59]];
      quad(F,points.map(([x,y])=>[u+x*s,v+(10-y)*s,0]),[0,0,1]);
    }
  }
  const F=[],blade=[],name=[];
  for(const [i,shape] of glyphs.entries()){
    linework(F,shape,-1.124+1.239*i,0,.1,.414);
    linework(blade,shape,-.5,1.318*(1-i),.1,.431);
  }
  for(const [j,letter] of [...'YUE FANG'].entries())if(letter!==' ')linework(name,alphabet[letter],-3.567+.934*j,0,.1,.459);
  lay('yueGlyphs',F);lay('yueVertical',blade);lay('yueRoman',name);
  // Eight lobes, an inner ring and a raised centre. Planar line mesh.
  const bloom=[];
  for(let j=0;j<64;j++){
    const t=j*PI/32,a=t+PI/32;
    const P=(q,r)=>[sin(q)*r,.5+cos(q)*r,0];
    const R=q=>.425+.056*cos(8*q);
    for(const r of [R,()=>.283,()=>.111])
      quad(bloom,[P(t,r(t)),P(t,r(t)-.037),P(a,r(a)-.037),P(a,r(a))],[0,0,1]);
  }
  lay('yuePetals',bloom);
  const cloth=[];
  for(let i=0;i<42;i++)for(let j=0;j<7;j++){
    const P=(s,t)=>{
      const u=s/42,v=t/7,fold=sin(PI*3*u)**2;
      return [u-.5,1-v-.073*fold*(1-v)**3+.017*sin(11*u+.61)*v,
        .044*sin(6*PI*u+.83*v)+.031*sin(12*PI*u-.91*v)+.039*v*v];
    };
    const corners=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];
    quad(cloth,corners,[0,0,1]);quad(cloth,corners,[0,0,-1]);
  }
  lay('yueValance',cloth);
  // The bentwood bench is compact enough to leave the parked scooters clear.
  const leg=[];
  for(const s of [-1,1])for(const v of [-1,1]){
    const x=s*.666;
    tube(leg,[[x+.099*s,0,.173*v],[x,.377,.12*v],[x,.426,.12*v]],.027,8);
  }
  tube(leg,[[-.71,.199,0],[.71,.199,0]],.021,8);
  for(const s of [-1,1])tube(leg,[[s*.718,.203,-.16],[s*.718,.203,.16]],.024,8);
  lay('yueFeet',leg);
}

export function yueFront(K,g){
  joinery();
  const {b,emit,cyl,lit,plant}=K;
  const art=(id,u,y,v,w,h,c,angle=0,range=94)=>emit('yue'+id,u,y,v,w,h,1,c,brass,angle,.424,range);
  // Walnut sash and divided fanlight. The open left door is an independent
  // passage. Pane bounds coincide with the transparent contact geometry.
  b(-2.636,0,-.92,.514,2.804,.14,cream,plaster);
  b(1.145,0,-.92,3.29,.619,.134,oak);
  for(const x of [-2.401,-.528,1.126,2.797]){
    b(x,0,-.918,.106,2.786,.147,brown);
    b(x,0,-.836,.074,2.65,.024,oak);
    b(x,.01,-.827,.094,.132,.041,bronze,brass);
  }
  for(const y of [2.121,2.606])b(.199,y,-.915,5.26,.09,.145,brown);
  b(1.14,.584,-.926,3.46,.06,.195,walnut);
  b(1.136,.611,-.82,3.437,.037,.117,honey);
  for(const [x,X] of [[-2.364,-.577],[-.485,1.086],[1.167,2.762]]){
    g.end(x,X,2.206,2.626,2.626,-.936,1);
    if(x<-1)continue;
    const u=(x+X)*.5;
    g.end(x,X,.633,2.142,2.142,-.936,1);
    for(let j=0;j<15;j++)b(x+.064+j*.103,.11,-.845,.077,.424,.027,shade(oak,.783+.062*(j%4)));
    for(const y of [.049,.529])b(u,y,-.835,X-x,.045,.043,honey);
  }
  // Valance hung on twelve loops. Draped edge and small gaps admit light.
  for(const s of [-1,1])b(.196+s*2.678,2.571,-.457,.045,.058,.795,iron,metal);
  b(.196,2.552,-.085,5.417,.05,.031,bronze,brass);
  for(let j=0;j<3;j++){
    const x=.195+(j-1)*1.772;
    emit('yueValance',x,2.132,-.071,1.752,.397,.46,shade(red,1-.039*j),linen,0,.5,115);
    for(let i=0;i<4;i++)b(x-.874+i*.5825,2.497,-.079,.042,.104,.043,red,linen);
    art(j===1?'Glyphs':'Petals',x,2.234,-.016,.183,.185,ivory);
  }
  for(const s of [-1,1]){
    const x=-2.687+s*.101;
    art('Vertical',x,4.581,.85,.894,.874,ivory,s*PI/2,145);
    art('Petals',x,3.974,.85,.466,.466,gold,s*PI/2,145);
    for(const v of [.28,1.42])b(x,3.812,v,.019,3.052,.017,gold,brass);
    for(const y of [3.818,6.833])b(x,y,.85,.018,.022,1.113,gold,brass);
  }
  for(const y of [3.692,6.938])b(-2.687,y,.839,.235,.056,1.359,brown,metal);
  // Mixed-language fascia and warm slit lights below the awning.
  for(const y of [2.786,3.168])b(0,y,.886,5.834,.012,.016,bronze,brass);
  art('Glyphs',-.745,2.839,.896,.301,.288,gold,0,168);
  art('Roman',.443,2.886,.897,.188,.175,cream,0,168);
  for(const s of [-1,1]){
    art('Petals',s*1.963,2.871,.901,.218,.218,gold);
    lit(s*1.465,2.684,.393,2.574,.017,.049,[1,.706,.381],1.85);
    b(s*2.817,-.011,-.185,.491,2.647,.494,cream,stone|192);
    b(s*2.817,-.018,-.172,.524,.317,.525,shade(brown,1.86),stone);
    b(s*2.817,.285,-.17,.537,.059,.55,oak,stone);
    for(let j=0;j<23;j++)b(s*2.817,.384+j*.096,.073,.479,.014,.022,shade(paper,.798),stone);
    b(s*2.817,2.525,-.174,.537,.154,.567,brown);
  }
  // Tiled apron. Grout joints stop at the granite nosing.
  b(0,.001,-.459,5.441,.005,.916,cream,stone);
  for(let j=0;j<3;j++)for(let i=0;i<18;i++){
    const x=(i-8.5)*.285;
    b(x,.005,-.151-.278*j,.279,.011,.272,shade([.446,.156,.091],.891+.042*((j*7+i)%5)),tile);
  }
  b(0,.002,-.023,5.227,.012,.047,bronze,brass);
  b(-1.453,.003,-.886,1.782,.019,.151,steel,stone);
  const bench=1.017;
  emit('yueFeet',bench,.016,-.536,1,1,1,walnut,wood,0,.319,63);
  for(const z of [-.411,-.544,-.677])b(bench,.442,z,1.782,.051,.129,honey);
  plant(2.277,.016,-.397,.814,cream);
  // Framed price card on the entry pier.
  b(-2.818,1.395,.091,.302,.452,.046,walnut);
  b(-2.818,1.419,.119,.266,.406,.019,cream,linen);
  b(-2.818,1.746,.135,.206,.037,.013,red,linen);
  for(let j=0;j<6;j++){
    b(-2.862,1.473+j*.043,.133,.107+(j%3)*.016,.01,.011,iron,linen);
    b(-2.739,1.474+j*.043,.133,.051,.011,.012,plum,linen);
  }
}

