// Taipei pastry bench. Hand-carved moulds and hand-stamped trays:
// https://www.mirrormedia.mg/story/20170919food001
// https://food.ltn.com.tw/article/2979
// 銓球 three-deck six-pan envelope, 98 × 143 × 168 cm, with 40 × 60 cm pans.
// https://www.xn--jvru77b6gb98typ2bn5h.tw/product_d.php?id=220&lang=tw&tb=1
// Geared mixer and guard after 小林機械廠's 20-litre machine.
// https://www.tibs.org.tw/visitorProductDetail.asp?no=205296
import {lay,MESH} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {metal,wood,linen,china,tile,glow,steel,ink,bronze,walnut,paper,porcelain,shade} from './room-kit.js';

const {sin,cos,PI}=Math, tin=[.437,.463,.442], seam=[.084,.112,.112],jade=[.372,.608,.499],
  jadeDark=[.061,.182,.138], seal=[.741,.038,.015],oak=[.402,.184,.056],cake=[.758,.352,.063],
  rice=[.882,.706,.419],ivory=[.781,.756,.633],amber=[.914,.312,.022];

function yueEquipment(){
  if(MESH.yueDie)return;
  const samples=(n,fn)=>Array.from({length:n},(_,j)=>fn(2*PI*j/n,j));
  // Closed profiles in the table plane or facing the aisle. The lobes of the
  // stamp and the negative in its block share a twelve-flute radial cut.
  function form(name,P,n,face=false,flute=0,power=1){
    const F=[],sp=a=>Math.sign(a)*Math.abs(a)**power;
    const centre=y=>face?[-y,0,0]:[0,y,0];
    const grid=P.map(([r,y])=>samples(n,(a,i)=>{
      const k=r*(i%2?1-flute:1),x=k*sp(sin(a)),z=k*sp(cos(a));
      return face?[-y,x,z]:[x,y,z];
    }));
    skin(F,grid,P.map(p=>centre(p[1])));
    for(const j of [0,P.length-1])for(let i=1;i<n-1;i++){
      const row=grid[j],p=row[i+1],s=j?1:-1;
      quad(F,[row[0],row[i],p,p],face?[-s,0,0]:[0,s,0]);
    }
    lay('yue'+name,F);
  }
  form('Die',[[.425,0],[.5,.11],[.484,.846],[.436,1]],24,false,.094);
  form('Disc',[[.48,0],[.5,.75],[.441,1]],12,true);
  form('Tin',[[.475,0],[.5,.873],[.457,1]],10);
  form('Cast',[[.398,0],[.5,.17],[.486,.753],[.414,1]],12,false,0,.41);
  form('Puff',[[.327,0],[.5,.344],[.373,.831],[.186,1]],8);
  // Open 20 l bowl. The inside wall returns under the rolled rim.
  const bowl=[],P=[[.04,0],[.117,.039],[.171,.104],[.19,.181],[.19,.299],[.201,.304],[.198,.315],[.184,.312],[.181,.179],[.166,.109],[.113,.046],[.04,.008]];
  const at=([r,y],i)=>[r*sin(i*PI/9),y,r*cos(i*PI/9)];
  for(let i=0;i<18;i++)for(let j=1;j<P.length;j++){
    const a=P[j-1],b=P[j],d=b[1]-a[1],t=(i+.5)*PI/9;
    quad(bowl,[at(a,i),at(a,i+1),at(b,i+1),at(b,i)],[d*sin(t),a[0]-b[0],d*cos(t)]);
  }
  for(const j of [0,P.length-1])for(let i=1;i<17;i++){
    const p=at(P[j],i+1);
    quad(bowl,[at(P[j],0),at(P[j],i),p,p],[0,j?1:-1,0]);
  }
  lay('yueBowl',bowl);
  const cage=[],alpha=i=>i*PI/10;
  for(const h of [.337,.389,.444]){
    const r=.196-(h-.337)*.43;
    tube(cage,Array.from({length:21},(_,i)=>[r*sin(alpha(i)),h,r*cos(alpha(i))]),.0042,5,true);
  }
  for(let i=0;i<10;i++){
    const t=alpha(2*i);
    tube(cage,[[.191*sin(t),.318,.191*cos(t)],[.126*sin(t),.467,.126*cos(t)]],.0044,5);
  }
  tube(cage,[[0,.482,0],[.014,.243,0],[-.055,.15,0],[-.048,.074,0],[.033,.05,0],[.086,.091,0]],.014,7);
  for(const s of [-1,1]){
    tube(cage,[[.061,.198,.18*s],[.061,.198,.238*s],[-.059,.198,.238*s],[-.059,.198,.18*s]],.012,6);
  }
  lay('yueCage',cage);
  // Shared seal face. Narrow valleys leave bare dough between petals.
  const blossom=[];
  for(let i=0;i<8;i++){
    const p=(a,r)=>[r*sin(a),0,r*cos(a)],t=i*PI/4;
    quad(blossom,[p(t,.102),p(t+.311,.318),p(t,.476),p(t-.311,.318)],[0,1,0]);
  }
  lay('yueSeal',blossom);
  // An actual negative in the plum-wood die catches the hard raking light.
  const die=[];
  for(let i=0;i<24;i++){
    const p=(j,k)=>{
      const a=j*PI/12,s=sin(a),c=cos(a),[r,h]=[[.085,0],[.085,.041],[.079,.047],[.055,.047],[.051,.026]][k];
      const t=k<3?r/Math.max(Math.abs(s),Math.abs(c)):r*(1-.094*(j%2));
      return [s*t,h,c*t];
    };
    const a=(i+.5)*PI/12;
    for(let k=0;k<4;k++){
      const s=k===3?-1:1;
      quad(die,[p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1)],[s*sin(a),k>0?1:0,s*cos(a)]);
    }
    for(const k of [0,4]){
      const m=[0,k?.026:0,0];
      quad(die,[p(i,k),p(i+1,k),m,m],[0,k?1:-1,0]);
    }
  }
  lay('yueNegative',die);
  // Marks and hand are cut into one plane in front of the porcelain dial.
  for(const s of [-1,1]){
    const dial=[];
    const segment=(a,r,R,w)=>{
      const p=(k,j)=>[0,k*cos(a)+w*j*sin(a),k*sin(a)-w*j*cos(a)];
      quad(dial,[p(r,-1),p(R,-1),p(R,1),p(r,1)],[-1,0,0]);
    };
    for(let i=-5;i<=5;i++)segment(i*.421,.35,.47,.016);
    segment(s>0?.954:-.314,-.115,.331,.031);
    lay(s<0?'yueLow':'yueHigh',dial);
  }
  const tap=[],handle=[],trap=[],lead=[];
  tube(tap,[[0,0,0],[0,.272,0],[0,.335,.029],[0,.375,.094],[0,.376,.211],[0,.34,.277],[0,.269,.296]],.016,8);
  lay('yueTap',tap);
  tube(handle,[[0,0,-.382],[-.071,0,-.382],[-.09,0,-.353],[-.09,0,.353],[-.071,0,.382],[0,0,.382]],.018,8);
  lay('yueRail',handle);
  tube(trap,[[0,.596,0],[0,.356,0],[0,.305,-.025],[0,.286,-.061],[0,.294,-.098],[0,.32,-.127],[0,.417,-.127],[0,.458,-.164],[0,.464,-.196],[0,.464,-.471]],.028,10);
  lay('yueTrap',trap);
  tube(lead,[[0,0,0],[-.071,-.021,0],[-.099,-.132,.031],[-.087,-.221,.106],[-.046,-.239,.197],[-.074,-.134,.223],[-.096,-.063,.226]],.008,6);
  lay('yueLead',lead);
  // A folding oven cloth hangs over the return of the preparation table.
  const fold=[],bands=[];
  const line=[[0,0],[.049,.003],[.099,.012],[.104,.021],[.107,.032],[.11,.134],[.107,.146],[.102,.238]];
  for(let j=0;j<10;j++)for(let i=0;i<line.length-1;i++){
    const h=(k,q,offset)=>[line[q][0]+.008*cos(k*2.14)*Math.min(1,q*.21)+offset,.007-line[q][1]-.009*sin(k*1.74)*Math.min(1,q*.23),-.09+.018*k];
    const Q=(n)=>[h(j,i,n),h(j+1,i,n),h(j+1,i+1,n),h(j,i+1,n)];
    quad(fold,Q(0),[1,1,0]);quad(fold,Q(0),[-1,-1,0]);
    if(i===5)quad(bands,Q(.0018),[1,0,0]);
  }
  lay('yueTowel',fold);lay('yueBand',bands);
  // Inclined hood with a wide lower capture rim and a narrower duct collar.
  const hood=[],a=[[1.49,2.221,-11.262],[2.819,2.221,-11.262],[2.819,2.221,-9.458],[1.49,2.221,-9.458]],
    b=[[2.135,2.627,-10.781],[2.819,2.627,-10.781],[2.819,2.627,-9.939],[2.135,2.627,-9.939]];
  for(let j=0;j<4;j++){
    const i=(j+1)%4;quad(hood,[a[j],a[i],b[i],b[j]],[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]][j]);
  }
  quad(hood,a,[0,-1,0]);quad(hood,b,[0,1,0]);lay('yueHood',hood);
}
export function yueWorkshop(K,f){
  yueEquipment();
  const {b,emit}=K;
  const geo=(id,x,y,z,w,h,d,c,m=metal,a=0,r=62)=>emit('yue'+id,x,y,z,w,h,d,c,m,a,undefined,r);
  const stem=(x,y,z,d,h,c,m=metal)=>geo('Tin',x,y,z,d,h,d,c,m);
  const disc=(x,y,z,d,l,c,m=metal)=>geo('Disc',x,y,z,l,d,d,c,m);
  const pad=(x,y,z,w,h,d,c,m=metal)=>geo('Cast',x,y,z,w,h,d,c,m);
  const dial=(x,y,z,d,hot)=>{
    disc(x,y,z,d,.026,seam);disc(x-.026,y,z,d*.894,.009,porcelain,china);
    geo(hot?'High':'Low',x-.038,y,z,1,d*.828,d*.828,ink);
    disc(x-.04,y,z,d*.139,.007,seal);
  };
  function pan(x,y,z,l=.6,w=.4,c=tin){
    b(x,y,z,l,.011,w,c,metal);
    for(const s of [-1,1]){
      b(x+s*(l/2-.006),y+.011,z,.012,.026,w,steel,metal);
      b(x,y+.011,z+s*(w/2-.006),l-.024,.026,.012,steel,metal);
    }
  }
  const stamped=(x,y,z,d,c,mark)=>{
    geo('Die',x,y,z,d,.033,d,c,china);
    if(mark)geo('Seal',x,y+.034,z,d*.753,1,d*.753,mark,china);
  };
  const legs=(x,z,w,d,t)=>{
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+i*(w/2-.058),v=z+j*(d/2-.058);
      b(u,.027,v,.051,t-.027,.051,tin,metal);
      stem(u,0,v,.069,.031,seam);
    }
    b(x,.168,z,w-.038,.037,d-.038,steel,metal);
  };

  // A solid beech board beside a lipped sheet of pastry, scale and stamp.
  const X=.111,V=-8.197;
  legs(X,V,.918,2.351,.846);
  b(X,.811,V,.91,.046,2.351,steel,metal);
  b(X,.857,V,.985,.043,2.398,tin,metal);
  for(const [v,c] of [[-7.446,jade],[-8.081,ivory],[-8.764,jade]]){
    pad(.122,.205,v,.62,.366,.526,c,china);pad(.122,.568,v,.635,.033,.543,ivory);
    b(-.189,.382,v,.008,.094,.189,paper,linen);
    for(const i of [-1,1])b(-.195,.421+i*.014,v,.006,.009,i<0?.084:.125,jadeDark,linen);
  }
  pan(-.044,.9,-7.417,.4,.6);
  b(-.044,.911,-7.417,.366,.004,.565,paper,linen);
  for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
    if(i===1&&j>2)continue;
    stamped(-.044+i*.112,.915,-7.191-j*.113,.099,shade(rice,.916+.081*cos(i+j)),j<3?seal:null);
  }
  // The die on the board is the negative of the fluted pastry, not a duplicate pastry.
  b(.047,.9,-8.199,.729,.046,.845,oak);
  for(const i of [-1,1])b(.047,.943,-8.199+i*.375,.724,.005,.009,walnut);
  const block=(x,y,v,a)=>{
    const u=t=>x+t*sin(a),z=t=>v+t*cos(a);
    geo('Negative',x,y,v,1,1,1,walnut,wood,a);
    b(u(.159),y+.007,z(.159),.059,.033,.154,oak,wood,a);
    geo('Seal',x,y+.027,v,.069,1,.069,oak,wood,a);
    stem(u(.211),y+.04,z(.211),.023,.003,ink);
  };
  block(-.154,.946,-8.219,.164);block(.365,.9,-7.554,-.328);
  // Red printing pad and short stamp with waist, handle and food-safe cloth.
  stem(.032,.946,-7.948,.157,.024,porcelain,china);stem(.032,.97,-7.948,.13,.006,seal,china);
  stem(.037,.946,-8.179,.083,.006,seal,china);stem(.037,.952,-8.179,.087,.034,oak,wood);
  stem(.037,.986,-8.179,.041,.092,walnut,wood);stem(.037,1.078,-8.179,.066,.033,oak,wood);
  for(let i=0;i<5;i++){
    const x=.172+(i%2)*.104,v=-7.931-Math.floor(i/2)*.139;
    geo('Puff',x,.946,v,.091,.062,.089,i===3?oak:rice,china,.161*i);
  }
  for(let i=0;i<24;i++){
    const d=.005+.008*(1+cos(i*.816));
    geo('Tin',-.25+.38*((i*.31873)%1),.946,-8.562+.168*((i*.79)%1),d*.8,.002,d*.527,paper,linen,i*.719);
  }
  b(-.152,.9,-8.831,.331,.015,.214,ivory,linen,.054);
  b(-.138,.915,-8.836,.305,.021,.195,paper,linen,-.041);
  for(let j=0;j<2;j++)b(-.25+.017*j,.936,-8.831,.009,.004,.177,seal,linen,-.041);
  pad(.287,.9,-9.035,.399,.107,.395,jade);stem(.287,1.007,-9.035,.209,.123,steel);
  dial(.169,1.036,-9.035,.17,false);
  pad(.287,1.13,-9.035,.326,.031,.33,tin);
  geo('Puff',.284,1.161,-9.012,.167,.116,.141,walnut,china);
  geo('Towel',.506,.9,-8.936,1,1,1,ivory,linen);
  geo('Band',.506,.9,-8.936,1,1,1,seal,linen);
  f.mark('pastry moulds',-.154,-8.219,.993);

  // Dedicated runs on the right: mixer, oven, roll-out cooling and wash.
  // Exposed tile backing stops below the high rear glazing.
  b(2.858,.132,-10.331,.058,1.667,8.578,jade,tile);
  b(2.852,1.799,-10.331,.07,.039,8.597,jadeDark,tile);

  const mz=-7.207,mx=2.206;
  legs(2.397,mz,.81,1.744,.429);
  b(2.397,.429,mz,.836,.041,1.806,steel,metal);
  for(const s of [-1,1]){
    b(2.374,.506,mz+s*.224,.655,.069,.081,jade,metal);
    for(const x of [2.093,2.645])b(x,.47,mz+s*.224,.079,.046,.088,seam,metal);
    b(2.417,.807,mz+s*.198,.423,.065,.044,steel,metal);
    disc(2.218,.838,mz+s*.213,.085,.031,steel);
  }
  b(2.589,.526,mz,.212,.081,.49,jade,metal);
  pad(2.612,.526,mz,.227,.862,.351,jade);
  b(2.822,1.028,mz-.226,.034,.219,.153,ivory,china);
  disc(2.805,1.096,mz-.226,.064,.035,ink);
  geo('Lead',2.771,1.096,mz-.226,1,1,1,ink);
  for(const h of [1.287,1.318,1.349])b(2.484,h,mz+.201,.082,.01,.019,seam,metal);
  pad(2.394,1.201,mz,.713,.273,.429,jade);
  pad(2.39,1.351,mz,.706,.037,.437,jadeDark);
  disc(2.064,1.304,mz,.154,.041,steel);disc(2.024,1.304,mz,.102,.013,ivory);disc(2.012,1.304,mz,.033,.01,jadeDark);
  b(2.394,1.286,mz+.218,.198,.091,.019,steel,metal);
  for(const j of [-1,0,1])b(2.393+.048*j,1.314,mz+.231,.032,.033,.014,[seal,jadeDark,ink][j+1],metal);
  stem(mx,1.121,mz,.251,.108,seam);
  geo('Bowl',mx,.66,mz,1,1,1,tin);geo('Cage',mx,.66,mz,1,1,1,steel);
  geo('Puff',mx,.756,mz,.28,.105,.261,rice,linen);
  for(const i of [0,1]){
    const v=-7.761-i*.19;
    stem(2.281,.47,v,.148,.226,ivory,china);stem(2.281,.696,v,.156,.018,seal);
    stem(2.281,.543,v,.151,.081,i?jade:oak,linen);
  }
  pad(2.402,.205,mz-.429,.6,.118,.568,paper);
  pad(2.402,.205,mz+.381,.601,.127,.637,jade);
  for(const h of [1.826,2.204]){
    b(2.646,h,mz,.421,.035,1.723,tin,metal);
    for(const s of [-1,1]){
      b(2.659,h-.049,mz+.721*s,.434,.049,.039,steel,metal);
      b(2.845,h-.164,mz+.721*s,h>2?.084:.066,.16,.041,steel,metal);
    }
  }
  for(let j=0;j<4;j++){
    const v=-6.614-.342*j;
    pad(2.621,2.239,v,.313,.246,.303,j%2?paper:jade,china);pad(2.621,2.485,v,.319,.026,.313,ivory,metal);
    b(2.466,2.317,v,.012,.079,.122,ivory,linen);b(2.457,2.347,v,.009,.017,.069,seal,linen);
    stem(2.601,1.861,v,.173,.212,j%2?walnut:oak,china);stem(2.601,2.073,v,.175,.016,seal);
  }
  f.mark('planetary mixer',mx,mz,.975);

  // Three distinct decks, dark inspection ports, separate upper and lower
  // heat dials, side ventilation slots and a hood carrying into the ceiling.
  const ov=-10.36;
  for(const v of [ov-.622,ov+.622])for(const x of [1.998,2.723]){
    stem(x,.033,v,.072,.117,steel);stem(x,0,v,.112,.038,ink);
  }
  b(2.352,.15,ov,.946,1.478,1.428,tin,metal);
  b(2.337,1.628,ov,.976,.052,1.43,steel,metal);
  b(1.876,.221,ov+.561,.048,1.336,.24,seam,metal);
  for(let j=0;j<3;j++){
    const h=.188+.474*j,v=ov-.137;
    b(1.867,h,v,.046,.454,1.132,steel,metal);
    b(1.835,h+.037,v,.026,.376,1.097,tin,metal);
    b(1.816,h+.107,v,.018,.19,.853,seam,metal);
    b(1.804,h+.119,v,.011,.164,.818,j===1?[.238,.071,.018]:ink,metal);
    for(const s of [-1,1])b(1.801,h+.039,v+.417*s,.047,.034,.167,ink,metal);
    if(j===1){
      b(1.795,h+.144,v,.009,.015,.78,bronze,metal);
      for(let k=0;k<7;k++){
        const t=v-.324+k*.108;
        geo('Puff',1.798,h+.159,t,.017,.062,.094,cake,china);
      }
      emit('box',1.79,h+.254,v,.006,.009,.77,[.735,.182,.022],glow,0,1.15,62);
    }
    geo('Rail',1.827,h+.353,v,1,1,1,tin);
    for(const s of [-1,1])b(1.809,h+.327,v+.381*s,.047,.057,.071,ink,metal);
    const u=ov+.559;
    dial(1.851,h+.149,u,.115,j===1);
    dial(1.851,h+.297,u,.115,j!==0);
    b(1.835,h+.38,u-.046,.03,.033,.041,j===0?ink:seal,metal);
    b(1.835,h+.38,u+.046,.03,.033,.041,jade,metal);
    for(let i=0;i<7;i++)b(2.126+i*.074,h+.183,ov+.718,.045,.132,.015,seam,metal);
  }
  geo('Hood',0,0,0,1,1,1,tin,metal,0,148);
  b(2.156,2.079,ov,1.369,.142,1.849,steel,metal);
  b(2.135,2.05,ov,1.278,.029,1.768,seam,metal);
  for(let j=0;j<12;j++)b(2.091,2.028,ov-.773+j*.14,1.077,.022,.075,tin,metal);
  b(2.455,2.627,ov,.622,.461,.743,steel,metal);
  for(const h of [2.643,2.983])b(2.455,h,ov,.647,.038,.774,tin,metal);
  for(const v of [ov+.703,ov+.768])b(1.463,2.138,v,.021,.038,.042,v>ov+.722?seal:jade,metal);
  // Dust plugs, insulated mitts and a fold-down service shelf between the
  // oven and the mixer. The bracket joins the heatproof tile backing.
  b(2.812,1.078,-8.763,.031,.677,.796,steel,metal);
  b(2.758,1.381,-8.781,.084,.047,.708,ink,metal);
  for(const [v,c] of [[-8.62,seal],[-8.929,jadeDark]]){
    disc(2.723,1.395,v,.039,.061,tin);
    b(2.679,1.309,v,.023,.094,.019,c,linen);
    pad(2.69,1.069,v,.073,.255,.146,c,linen);
    pad(2.692,1.116,v+.085,.056,.096,.063,c,linen);
    b(2.65,1.277,v,.014,.03,.14,ivory,linen);
  }
  b(2.567,.787,-8.772,.514,.045,.82,tin,metal);
  for(const s of [-1,1])b(2.589,.722,-8.772+s*.298,.485,.065,.037,steel,metal);
  pan(2.556,.832,-8.773,.4,.6);
  f.mark('three-deck oven',1.732,ov,1.022);

  // Sheet-pan rack, 400 x 600 trays, loading from the oven side aisle.
  const rx=2.321,rz=-11.949;
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=rx+i*.284,v=rz+j*.237;
    disc(x+.024,.061,v,.122,.048,seam);disc(x-.022,.061,v,.056,.013,tin);
    b(x,.094,v,.053,.09,.05,steel,metal);
    b(x,.184,v,.031,1.565,.031,tin,metal);
  }
  for(const h of [.153,1.747])b(rx,h,rz,.647,.034,.535,steel,metal);
  for(let k=0;k<12;k++){
    const h=.247+k*.124;
    for(const s of [-1,1])b(rx,h,rz+s*.196,.608,.019,.061,tin,metal);
    if(![1,2,6,8,9,10].includes(k))continue;
    pan(rx,h+.019,rz);
    if(k>=8)for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
      const x=rx+i*.109,v=rz+j*.109,c=shade(cake,.84+.135*cos(i+4*j+k));
      geo('Puff',x,h+.03,v,.099,.054,.098,c,china);
    }
  }
  for(let i=0;i<3;i++)pan(rx,1.781+i*.041,rz,.593,.391);
  b(1.992,1.674,rz,.017,.1,.193,jadeDark,metal);
  b(1.977,1.689,rz,.021,.071,.153,paper,linen);
  for(const s of [-1,1])b(1.962,1.718,rz+.039*s,.012,.037,.031,s>0?jadeDark:seal,metal);
  for(const s of [-1,1])b(2.005,1.693,rz+.073*s,.028,.066,.017,steel,metal);
  f.mark('cooling rack',rx-.306,rz,1.406);

  // The dish station under the rear window, with two pressed bowls,
  // roll-edged drainboard, overhead air drying and a local drain.
  const sx=1.078,sz=-14.341;
  legs(sx,sz,2.591,.755,.807);
  for(const z of [sz-.342,sz+.342])b(sx,.807,z,2.641,.068,.133,tin,metal);
  for(const [x,w] of [[-.188,.109],[.5795,.088],[1.84575,1.1055]])b(x,.807,sz,w,.068,.551,tin,metal);
  b(sx,.875,-14.745,2.639,.238,.146,steel,metal);
  for(const x of [.201,.958]){
    // Twin 638 × 520 mm clear bowls with waste traps, side valves and strainers.
    b(x,.578,sz,.666,.03,.551,steel,metal);
    for(const s of [-1,1]){
      b(x+s*.325,.608,sz,.017,.267,.551,tin,metal);
      b(x,.608,sz+s*.267,.633,.267,.017,steel,metal);
      b(x+s*.336,.875,sz,.038,.014,.589,porcelain,metal);
      b(x,.875,sz+s*.279,.634,.014,.031,porcelain,metal);
      stem(x+s*.108,.875,-14.619,.041,.154,tin);
      stem(x+s*.108,1.029,-14.619,.074,.023,s>0?seal:jadeDark);
      stem(x+s*.24,.205,sz-.391,.032,.372,steel);
    }
    stem(x,.608,sz,.106,.006,seam);
    for(let j=0;j<5;j++)b(x-.032+.016*j,.614,sz,.008,.004,.069,tin,metal);
    geo('Trap',x,0,sz,1,1,1,steel);
    stem(x,.518,sz,.075,.06,seam);stem(x,.359,sz,.064,.034,ivory);
    b(x,.395,-14.807,.135,.137,.022,steel,metal);
    geo('Tap',x,.875,-14.644,1,1,1,tin);
  }
  for(let i=0;i<14;i++)b(1.387+i*.066,.875,sz,.021,.012,.613,steel,metal);
  for(let j=0;j<3;j++)pan(1.786,.887+j*.039,sz,.508,.331,j===1?tin:steel);
  b(sx,1.608,-14.682,2.583,.039,.216,steel,metal);
  for(let i=0;i<7;i++)b(sx,1.608,-14.532+i*.041,2.572,.023,.013,tin,metal);
  for(const s of [-1,1]){
    b(sx+s*1.191,1.58,-14.495,.04,.036,.513,steel,metal);
    b(sx+s*1.191,1.411,-14.781,.057,.245,.074,steel,metal);
  }
  for(let i=0;i<3;i++){
    const x=1.72+i*.166;
    stem(x,1.647,-14.652,.098,.154,i===0?jade:ivory,china);
    stem(x,1.801,-14.652,.061,.048,i===0?ivory:jadeDark);
  }
  // Slotted sheet rest, washed tools, drip tubs and labelled detergent.
  pad(1.664,.205,-14.302,.564,.414,.491,ivory,china);
  pad(1.664,.619,-14.302,.571,.053,.505,steel,metal);
  b(1.664,.359,-14.057,.236,.11,.019,jadeDark,linen);
  b(1.664,.422,-14.044,.143,.014,.009,ivory,linen);
  for(const x of [2.061,2.196]){
    stem(x,.205,-14.186,.118,.296,jade,china);stem(x,.501,-14.186,.059,.071,ivory,china);
    stem(x,.572,-14.186,.061,.034,seal,metal);stem(x,.278,-14.186,.123,.119,paper,linen);
  }
  for(let i=0;i<4;i++){
    const x=.068+i*.127;
    b(x,1.635,-14.506,.014,.197,.372,tin,metal);
    b(x,1.822,-14.506,.024,.011,.379,steel,metal);
    b(x+.048,1.638,-14.514,.018,.145,.019,seam,metal);
  }
  for(const x of [.839,1.083]){
    stem(x,1.405,-14.327,.039,.203,walnut,wood);
    pad(x,1.284,-14.327,.108,.126,.034,jade,china);
    b(x,1.58,-14.359,.02,.033,.072,steel,metal);
  }
  // Flat working trays stand upright to dry out of the through aisle.
  for(let i=0;i<3;i++){
    const x=2.421+i*.116;
    b(x,.101,-13.295,.026,.575,.389,tin,metal);
    b(x-.028,.651,-13.295,.03,.025,.389,steel,metal);
    for(const s of [-1,1])b(x-.028,.103,-13.295+s*.181,.03,.547,.026,steel,metal);
  }
  b(2.588,.055,-13.295,.457,.046,.493,steel,metal);
  for(const s of [-1,1]){
    b(2.588,0,-13.295+s*.171,.405,.055,.059,seam,metal);
    b(2.588,.101,-13.295+s*.22,.454,.167,.029,jadeDark,metal);
  }
  for(let i=0;i<4;i++)b(2.376+i*.111,.101,-13.295,.018,.232,.409,steel,metal);
  b(.713,.002,-13.639,1.857,.008,.13,seam,metal);
  for(let i=0;i<34;i++)b(-.179+i*.054,.01,-13.639,.029,.006,.122,tin,metal);
  f.mark('wash station',.608,-14.231,.915);
}

