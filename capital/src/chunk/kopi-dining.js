// Loop-back chairs, marble rounds and the green tea service take cues
// from Katong. The breakfast is based on the charcoal toast, half-boiled
// eggs, yellow-rimmed dish and handled kopi glasses at Heap Seng Leong.
// https://cnalifestyle.channelnewsasia.com/8days/reopened-chin-mee-chin-confectionery-charcoal-toasted-kaya-buns-nostalgia-still-rule-503631
// https://eatbook.sg/heap-seng-leong/
// https://www.theinfatuation.com/singapore/reviews/yy-kafei-dian
// Dimensions are estimates for this arcade, in metres. The two types of
// tables share a 752 mm working height. The centre and rear aisles are clear.
import {MESH,lay} from '../meshes.js';
import {quad,skin} from './under-base.js';
import {brass,wood,linen,metal,china,bronze,ink,steel,paper,honey,walnut,shade} from './room-kit.js';

const {cos,sin,PI}=Math,T=.752,x0=-2.827,z0=1.76,tea=[.217,.084,.021],
  burnt=[.107,.028,.009],black=[.025,.028,.021],kopi=[.042,.011,.004],
  jade=[.069,.242,.176],forest=[.022,.107,.08],mist=[.274,.448,.357],alum=[.537,.551,.512],
  ivory=[.836,.793,.679],marble=[.654,.633,.571],terra=[.582,.054,.016],caramel=[.693,.312,.074],
  sky=[.079,.218,.281],gold=[.958,.578,.05],cream=[.904,.732,.43],plum=[.39,.065,.059];

// Carry the local frame through the back hoop and handles. Switching
// basis near an upright would twist the rings at the shoulder of a chair.
function tube(F,L,r,n,closed=false){
  const unit=a=>a.map(v=>v/Math.hypot(...a));
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const last=L.length-1;
  let e;
  const path=L.map((p,i)=>{
    const q=L[i?i-1:closed?last-1:0],t=L[i<last?i+1:closed?1:last];
    const u=unit(t.map((v,j)=>v-q[j]));
    if(!e)e=Math.abs(u[0])>.87?[0,1,0]:[1,0,0];
    const d=unit(cross(u,e));
    e=unit(cross(d,u));
    const radius=typeof r==='function'?r(i/last):r;
    return Array.from({length:n},(_,k)=>{
      const a=2*PI*k/n;
      return p.map((v,j)=>v+radius*(cos(a)*e[j]+sin(a)*d[j]));
    });
  });
  if(closed)path[last]=path[0];
  skin(F,path,L);
}

function shapes(){
  if(MESH.inKopiLoop)return;
  let F=[];
  const finish=n=>{lay('inKopi'+n,F);F=[];};
  const lathe=(id,P,n=14)=>{
    const at=([r,h],i)=>[r*sin(2*PI*i/n),h,r*cos(2*PI*i/n)];
    for(let i=0;i<n;i++)for(let j=1;j<P.length;j++){
      const [r,h]=P[j-1],[R,H]=P[j],a=(i+.5)*PI*2/n;
      quad(F,[at(P[j-1],i),at(P[j-1],i+1),at(P[j],i+1),at(P[j],i)],
        [(H-h)*sin(a),r-R,(H-h)*cos(a)]);
    }
    finish(id);
  };

  // Bent timber continues up from the rear legs, through a teardrop
  // hoop, then over the rim. The inside rail turns back under the seat.
  const loop=(w,h,n)=>Array.from({length:n+1},(_,i)=>{
    const a=i*PI/n;
    return [-w*cos(a),.749+h*sin(a),.182+.068*sin(a)];
  });
  const outer=s=>[[.159*s,.002,.17],[.135*s,.399,.128],[.154*s,.536,.146]];
  tube(F,[...outer(-1),...loop(.177,.171,14),...outer(1).reverse()],t=>.017+.004*sin(t*PI),8);
  tube(F,[[0,.422,.147],[-.064,.56,.169],...loop(.105,.105,10),[.064,.56,.169],[0,.422,.147]],.012,7);
  for(const s of [-1,1])tube(F,[[s*.166,.002,-.173],[s*.147,.203,-.149],[s*.125,.42,-.119]],.018,7);
  const hoop=Array.from({length:17},(_,i)=>[.207*sin(i*PI/8),.202,.207*cos(i*PI/8)]);
  tube(F,hoop,.012,6,true);
  // Trim the splayed feet to a common contact plane.
  for(const {P} of F)for(const vertex of P)if(vertex[1]<.009)vertex[1]=0;
  finish('Loop');
  lathe('Seat',[[.001,.377],[.193,.377],[.21,.387],[.212,.412],[.204,.422],[.001,.422]],18);
  lathe('Pad',[[.001,0],[.442,0],[.498,.269],[.5,.662],[.472,.902],[.388,1],[.001,1]],16);

  // One narrow turned column and three flared cast-iron feet. The
  // column tucks into the dark bead directly below the stone.
  lathe('Stem',[[.001,.054],[.101,.054],[.103,.083],[.078,.101],[.081,.132],
    [.058,.165],[.05,.187],[.046,.438],[.059,.456],[.055,.478],[.044,.499],
    [.043,.617],[.079,.654],[.152,.676],[.155,.701],[.001,.701]],18);
  for(let j=0;j<3;j++){
    const a=j*PI*2/3,pt=(r,h)=>[cos(a)*r,h,sin(a)*r];
    tube(F,[pt(.045,.111),pt(.121,.079),pt(.269,.064),pt(.307,.047),
      pt(.319,.028),pt(.319,0)],t=>.028-.009*t,8);
  }
  finish('Legs');
  lathe('Round',[[.001,0],[.482,0],[.496,.09],[.5,.307],[.5,.793],[.496,.947],[.49,1],[.001,1]],36);
  // Rounded rectangular tops with a smaller radius on the short ends.
  const levels=[[0,.91],[.135,.998],[.86,1],[1,.89]],rings=levels.map(([y,k])=>{
    const row=[];
    for(let j=0;j<4;j++)for(let i=0;i<=4;i++){
      const a=(j+i/4)*PI/2;
      row.push([(j<2?.419:-.419)+.081*sin(a)*k,y,(j===0||j===3?.449:-.449)+.051*cos(a)*k]);
    }
    return row;
  });
  skin(F,rings,levels.map(([y])=>[0,y,0]));
  for(const j of [0,3])for(let i=0;i<20;i++){
    const p=rings[j],o=[0,p[i][1],0];
    quad(F,[p[i],p[(i+1)%20],o,o],[0,j===0?-1:1,0]);
  }
  finish('Rect');

  // Low-rimmed saucer and coloured rolled lip. The nearly flat centre
  // supports a porcelain cup, toast or egg whites at y=.34 of the dish.
  lathe('Saucer',[[.001,.01],[.193,.01],[.203,.19],[.338,.23],[.483,.714],
    [.5,.908],[.492,.988],[.463,.92],[.328,.34],[.001,.34]],32);
  lathe('Rim',[[.486,.715],[.506,.895],[.5,1],[.463,1],[.429,.783]],32);
  tube(F,[[.034,.067,0],[.062,.076,0],[.075,.066,0],[.075,.046,0],[.063,.031,0],[.027,.021,0]],.006,8);
  lathe('Cup',[[.001,0],[.024,0],[.025,.011],[.039,.029],[.045,.074],[.045,.089],
    [.042,.091],[.039,.087],[.036,.036],[.002,.025]],30);
  lathe('Band',[[.044,.061],[.0458,.073],[.046,.079]],30);
  // Paired enamel leaves, printed just beneath the jade band.
  for(let j=0;j<9;j++){
    if(j===2)continue;
    const a=j*PI*2/9;
    const p=(u,h)=>{
      const r=.0406+.006*(h-.029)/.045;
      return [r*sin(a+u),h,r*cos(a+u)];
    };
    for(const s of [-1,1])quad(F,[p(0,.035),p(s*.051,.046),p(s*.223,.056),p(s*.181,.043)],
      [sin(a),0,cos(a)]);
  }
  finish('Leaves');
  // Heavy handled kopi tumbler, with faceted flutes down to its thick sole.
  tube(F,[[.033,.098,0],[.061,.102,0],[.072,.089,0],[.07,.046,0],[.059,.033,0],[.033,.036,0]],.007,7);
  lathe('Glass',[[.001,0],[.034,0],[.038,.013],[.041,.101],[.044,.12],
    [.043,.127],[.039,.127],[.038,.113],[.001,.112]],12);
  lathe('Flutes',[[.039,.012],[.043,.018],[.042,.022],[.047,.045],[.045,.106],[.043,.108]],10);

  // A slightly cupped teaspoon with a bent and flattened stem.
  const bowl=[[.001,.002],[.012,.004],[.017,.009],[.016,.01],[.002,.003]];
  for(let j=0;j<5;j++)for(let i=0;i<12;i++){
    const p=(k,l)=>[bowl[k][0]*sin(l*PI/6),bowl[k][1],.043+1.53*bowl[k][0]*cos(l*PI/6)];
    quad(F,[p(j,i),p(j,i+1),p((j+1)%5,i+1),p((j+1)%5,i)],[0,j<2?-1:1,0]);
  }
  tube(F,[[0,.008,.02],[0,.014,-.005],[0,.023,-.034],[0,.024,-.093]],t=>.0028+.0014*t,6);
  finish('Spoon');
  lathe('Head',[[.001,0],[.399,.21],[.5,.58],[.359,.91],[.001,1]],7);

  // Lobed whites, two separate yolks and broken drops of soy sauce.
  for(let i=0;i<32;i++){
    const p=(j,r,h)=>{
      const a=2*PI*j/32,k=.45+.027*sin(a*3)+.021*sin(7*a);
      return [r*k*sin(a),h,r*k*cos(a)];
    };
    const o=[0,1,0];
    quad(F,[p(i,1,0),p(i+1,1,0),p(i+1,.878,.804),p(i,.878,.804)],[0,1,0]);
    quad(F,[p(i,.878,.804),p(i+1,.878,.804),o,o],[0,1,0]);
  }
  finish('Whites');
  const yolk=[[.001,0],[.483,.016],[.495,.094],[.5,.22],[.484,.43],[.441,.625],
    [.368,.792],[.263,.927],[.146,.985],[.001,1]];
  skin(F,yolk.map(([r,y])=>Array.from({length:24},(_,i)=>[r*sin(i*PI/12),y,r*cos(i*PI/12)])),
    yolk.map(([,h])=>[0,h,0]));
  finish('Yolk');
  // A narrow trail left by a pour and three stray drops.
  const pour=(t,w)=>[-(.053+w)*sin(t),0,(.053+w)*cos(t)];
  for(let i=0;i<12;i++){
    const t=.77+.068*i,u=.003+.0024*sin(i*.762);
    quad(F,[pour(t,-u),pour(t,u),pour(t+.068,u),pour(t+.068,-u)],[0,1,0]);
  }
  for(const [x,z,r] of [[-.035,.051,.0032],[-.052,-.009,.0031],[-.025,.058,.0021]]){
    for(let j=0;j<5;j++){
      const p=i=>[x+r*cos(i*PI/5),0,z+r*sin(i*PI/5)];
      quad(F,[p(j),p(j+1),p(9-j),p(10-j)],[0,1,0]);
    }
  }
  finish('Soy');
  // Small-radii sandwich quarter with uneven crust edges. Skin and crumb
  // are distinct, and the grain flecks remain attached as it turns.
  const crust=[[-.49,-.416],[-.44,-.49],[-.152,-.481],[.223,-.494],[.465,-.456],
    [.499,-.326],[.493,.412],[.423,.481],[.111,.495],[-.206,.471],[-.441,.493],[-.5,.347]];
  for(let i=0;i<crust.length;i++){
    const p=(j,k,y)=>[crust[j][0]*k,y,crust[j][1]*k];
    const j=(i+1)%crust.length;
    const O=[0,1,0],B=[0,0,0];
    quad(F,[p(i,1,.125),p(i,1,.879),p(j,1,.879),p(j,1,.125)],p(i,1,0));
    quad(F,[p(i,1,.879),p(i,.91,1),p(j,.91,1),p(j,1,.879)],[0,1,0]);
    quad(F,[p(i,.91,1),p(j,.91,1),O,O],[0,1,0]);
    quad(F,[p(i,.97,0),p(i,1,.125),p(j,1,.125),p(j,.97,0)],[0,-1,0]);
    quad(F,[p(i,.97,0),p(j,.97,0),B,B],[0,-1,0]);
  }
  finish('Bread');
  for(let i=0;i<69;i++){
    const u=.371*sin(i*7.431),v=.377*cos(i*9.08),r=.012+.009*(i%4);
    quad(F,[[u-r,0,v],[u-r*.383,0,v+r],[u+r,0,v+.013],[u+r*.77,0,v-r*.31]],[0,1,0]);
  }
  finish('Char');
  // A folded pair of glasses resting on the paper.
  for(const side of [-1,1]){
    const arc=Array.from({length:15},(_,i)=>{
      const a=i*PI*2/14;
      return [.035*side+.029*cos(a),.012-.006*sin(a),.034+.021*sin(a)];
    });
    tube(F,arc,.0018,6,true);
    tube(F,[[side*.064,.012,.034],[side*.064,.007,.006],[side*.053,.004,-.026],
      [-side*.03,.004,-.026+side*.011]],.0019,5);
  }
  tube(F,[[-.009,.011,.041],[0,.009,.044],[.009,.011,.041]],.0018,5);
  finish('Specs');
}

function chair({emit},x,v,a,color,cushion){
  const component=(name,c,m=wood)=>emit('inKopi'+name,x,0,v,1,1,1,c,m,a,undefined,90);
  component('Loop',color);
  component('Seat',shade(color,1.27));
  emit('inKopiPad',x,.42,v,.386,.03,.386,cushion,linen,a,undefined,90);
}
function base({emit},x,v){
  emit('inKopiStem',x,0,v,1,1,1,black,metal);
  emit('inKopiLegs',x,0,v,1,1,1,black,metal);
}
function round(K,x,v,d,seats){
  base(K,x,v);
  K.emit('inKopiRound',x,.689,v,d-.031,.032,d-.031,tea,wood);
  K.emit('inKopiRound',x,.72,v,d,.032,d,marble,china|128);
  seats.forEach(([a,r,tilt],j)=>{
    const t=PI*a/180;
    chair(K,x+sin(t)*r,v+cos(t)*r,t+tilt,j%2?black:burnt,j===2?tea:jade);
  });
}
function booths(K){
  const {b,emit}=K;
  // Two fixed settees at the dark wall. The central slot between the
  // backs is the return for the copper edge. Leave the window head clear.
  for(const [i,v] of [-.432,1.773].entries()){
    b(4.824,0,v,.468,.146,1.833,black);
    b(4.785,.144,v,.604,.212,1.939,amber);
    b(5.041,.148,v,.158,.926,1.946,tea);
    b(4.537,.318,v,.128,.026,1.947,bronze,brass);
    for(const j of [-1,1]){
      const z=v+j*.452,a=-PI/2;
      emit('inSeat',4.748,.349,z,.883,.113,.519,j===1?jade:shade(jade,.923),linen,a);
      emit('inSeat',4.932,.463,z,.881,.567,.12,forest,linen,a);
      for(let t=0;t<6;t++)b(4.871,.498,z-.338+t*.135,.019,.498,.018,jade,linen);
      b(4.982,.35,v+j*.928,.291,.728,.073,walnut);
      b(4.779,.372,v+j*.923,.58,.044,.079,walnut);
      b(4.829,.416,v+j*.923,.35,.019,.075,bronze,brass);
      chair(K,3.288+.051*sin(j+i),v+j*.385, -PI/2+.124*j-.054*i,tea,i?forest:plum);
    }
    b(4.994,1.067,v,.261,.04,1.939,amber);
    base(K,3.996,v);
    emit('inKopiRect',3.996,.68,v,.806,.039,1.413,tea,wood);
    emit('inKopiRect',3.996,.714,v,.851,.038,1.46,marble,china|128);
  }
}
const amber=[.339,.15,.058];

function dish({emit},x,v,d,edge,h=.022,y=T){
  emit('inKopiSaucer',x,y,v,d,h,d,ivory,china,0,undefined,54);
  emit('inKopiRim',x,y,v,d,h,d,edge,china,0,undefined,54);
  return y+.34*h;
}
function cup(K,x,v,a,milk=false){
  const {emit,cyl}=K,h=dish(K,x,v,.163,jade,.019);
  emit('inKopiCup',x,h,v,1,1,1,ivory,china,a,undefined,49);
  emit('inKopiBand',x,h,v,1,1,1,jade,china,a,undefined,49);
  cyl(x,h+.071,v,.078,.009,milk?tea:kopi,china);
  emit('inKopiLeaves',x,h,v,1,1,1,jade,china,a,undefined,38);
}
function glass(K,x,v,a){
  const {emit,cyl}=K;
  emit('inKopiGlass',x,T,v,1,1,1,tin,china,a,undefined,50);
  emit('inKopiFlutes',x,T,v,1,1,1,tea,china,a,undefined,50);
  cyl(x,T+.112,v,.077,.007,shade(tea,.491),china);
  cyl(x+.016,T+.118,v-.011,.004,.086,alum,metal);
}
const tin=[.493,.522,.481],butter=[.976,.731,.325];
function toast(K,x,z,angle){
  const {emit,b}=K,h=dish(K,x,z,.276,sky,.024);
  // Two half-sandwiches. The filling has a thin green line of kaya,
  // pale butter extruding along one edge and a darker toast imprint.
  for(const s of [-1,1]){
    const a=angle+s*.046,u=x+s*.036*cos(angle),v=z-s*.036*sin(angle);
    const layer=(y,w,t,d,c)=>emit('inKopiBread',u,y,v,w,t,d,c,wood,a,undefined,48);
    layer(h,.069,.024,.143,caramel);
    layer(h+.003,.07,.018,.139,cream);
    layer(h+.024,.067,.005,.138,[.251,.259,.047]);
    layer(h+.029,.069,.008,.124,butter);
    layer(h+.036,.068,.024,.143,caramel);
    layer(h+.039,.069,.017,.144,cream);
    emit('inKopiChar',u,h+.0607,v,.067,.001,.141,s<0?tea:amber,wood,a,undefined,23);
    for(let j=0;j<3;j++){
      const d=(j-1)*.035;
      b(u+sin(a)*d,h+.0601,v+cos(a)*d,.057,.00055,.005,shade(amber,1.174),wood,a-.085);
    }
  }
  for(let i=0;i<6;i++)b(x+.078+.011*cos(i),h+.002,z+.012*i-.035,.004,.003,.006,caramel,wood,i);
}
function eggs(K,x,v){
  const {emit,b}=K,y=dish(K,x,v,.229,gold,.032);
  emit('inKopiWhites',x,y,v,.166,.009,.163,ivory,china);
  for(const s of [-1,1]){
    emit('inKopiYolk',x+s*.018,y+.007,v+s*.024,.057,.023,.055,[.996,.341,.012],china);
    emit('inKopiYolk',x+s*.018-.006,y+.028,v+s*.024+.002,.012,.003,.006,cream,china);
  }
  emit('inKopiSpoon',x+.085,y+.004,v-.022,1,1,1,alum,metal,-1.27,undefined,36);
  emit('inKopiSoy',x,y+.009,v,1,1,1,kopi,china,0,undefined,34);
  for(let i=0;i<19;i++){
    const u=x+.058*sin(i*1.346),z=v+.058*cos(i*1.346);
    b(u,y+.008,z,.002,.0016,.002,black,linen,i);
  }
}
function caddy({b,cyl},x,v,s=1){
  // Integral ring under each condiment bottle. Metal shaker with five
  // holes and an amber soy bottle with a short lip on its cap.
  b(x,T,v,.216,.014,.127,s===1?terra:forest,metal);
  for(const k of [-1,1]){
    b(x+k*.104,T+.014,v,.008,.028,.127,s===1?terra:forest,metal);
    b(x,T+.014,v+k*.059,.2,.028,.009,s===1?terra:forest,metal);
    const u=x+k*s*.044;
    cyl(u,T+.014,v,.082,.014,ink);
    cyl(u,T+.028,v,.069,k===1?.087:.116,k===1?ivory:burnt,china);
    if(k===1){
      cyl(u,T+.114,v,.071,.022,tin,metal);
      for(let i=0;i<5;i++)b(u+.018*cos(i*PI*.4),T+.136,v+.018*sin(i*PI*.4),.005,.001,.005,ink,metal);
    }else{
      cyl(u,T+.142,v,.042,.048,kopi,china);
      cyl(u,T+.183,v,.054,.028,terra,metal);
      b(u+.032,T+.196,v,.027,.012,.021,terra,metal);
      b(u,T+.052,v+.033,.038,.065,.006,paper,linen);
      b(u,T+.073,v+.038,.027,.024,.006,terra,linen);
    }
  }
}
function paperAndSpecs({b,emit},x,v){
  b(x,T,v,.383,.005,.275,paper,linen,-.079);
  b(x,T+.005,v,.378,.006,.281,ivory,linen,.021);
  b(x+.098,T+.011,v,.164,.002,.251,paper,linen);
  b(x-.092,T+.011,v-.096,.151,.002,.035,forest,linen);
  b(x+.104,T+.013,v+.053,.123,.003,.109,sky,linen);
  // A tiny shophouse in a halftone sky. Subheads and broken columns sit
  // either side of the fold. The glasses were set down on the bare stone.
  for(let i=0;i<3;i++){
    const u=x+.067+i*.038;
    b(u,T+.016,v+.065,.036,.001,.078,[caramel,ivory,apricot][i],linen);
    b(u,T+.017,v+.028,.037,.001,.011,terra,linen);
    for(const k of [-1,1])b(u+k*.008,T+.017,v+.056,.011,.001,.02,sky,linen);
    b(u,T+.017,v+.09,.021,.001,.023,ink,linen);
  }
  for(let j=0;j<8;j++){
    b(x-.15+.016*j,T+.013,v-.094,.011,.002,.019-.003*(j%3),paper,linen);
  }
  for(let j=0;j<18;j++){
    for(const k of [-1,1]){
      const trunc=j===6||j===17?.023:0;
      b(x-.094+k*.036-trunc*.5,T+.011,v-.063+.01*j,.061+.006*sin(j+k)-trunc,.002,.003,ink,linen);
    }
    if(j<9)b(x+.09,T+.013,v-.099+.01*j,.116-.017*(j%3),.002,.004,tea,linen);
  }
  emit('inKopiSpecs',x+.263,T,v+.067,1,1,1,black,metal,1.061,undefined,31);
}
const apricot=[.838,.306,.108];
function orderSlip({b},x,v){
  // Folded serviette and the breakfast ticket, turned toward the open side.
  const a=1.433,c=cos(a),s=sin(a);
  const face=(u,y,z,w,h,d,C)=>b(x+c*u+s*z,T+y,v+c*z-s*u,w,h,d,C,linen,a);
  face(0,0,0,.189,.004,.124,ivory);
  face(-.004,.004,.001,.173,.003,.117,paper);
  face(.025,.007,0,.094,.001,.138,ivory);
  face(.025,.008,-.054,.078,.001,.016,terra);
  face(.009,.008,-.021,.005,.001,.028,tea);
  for(const z of [-.034,-.021,-.008])face(.034,.008,z,.018,.001,.004,tea);
  face(.026,.008,-.021,.004,.0014,.022,tea);
  face(.042,.008,-.014,.004,.0014,.01,tea);
  for(let k=0;k<4;k++)face(.016,.008,.011+k*.012,.053-.008*(k%3),.001,.003,ink);
}
function sideboard(K){
  const {b,cyl,emit}=K,x=-5.341,v=1.926;
  // A slim side station facing into the room. Set back from the front
  // glazing, with returned saucers, napkin dispenser and spoons for reuse.
  b(x,0,v,.411,.118,1.623,black);
  b(x,.118,v,.513,.743,1.723,forest);
  b(x,.859,v,.552,.046,1.747,tea);
  b(x-.236,.905,v,.035,.195,1.705,jade);
  for(let i=0;i<3;i++){
    const z=v+(i-1)*.554;
    b(x+.261,.149,z,.036,.679,.534,jade);
    for(const s of [-1,1])b(x+.283,.196,z+s*.227,.019,.579,.033,forest);
    b(x+.294,.689,z,.032,.027,.186,bronze,brass);
    for(let j=0;j<5;j++)b(x+.286,.264+j*.047,z,.02,.027,.384,forest);
  }
  for(let i=0;i<3;i++){
    const z=v-.663+.138*i;
    cyl(x+.053,.905,z,.117,.155,i===2?tea:jade,china);
    cyl(x+.053,1.059,z,.103,.005,ink,metal);
    for(let j=0;j<9;j++){
      const a=j*2.483,u=x+.053+.037*cos(a),t=z+.037*sin(a),h=1.117+(j%3)*.012;
      b(u,1.038,t,.007,h-1.038,.009,i===2?amber:alum,i===2?wood:metal,a);
      if(i!==2)emit('inKopiHead',u,h-.018,t,.025,.046,.016,alum,metal,a,undefined,34);
    }
  }
  b(x+.039,.905,v+.017,.221,.218,.242,ivory,metal);
  b(x+.039,1.123,v+.017,.228,.018,.247,alum,metal);
  b(x+.039,1.141,v+.017,.048,.004,.191,ink,metal);
  for(let j=0;j<3;j++)b(x+.035+j*.006,1.145,v+.017,.004,.044+.014*j,.151,ivory,linen,.013*j);
  for(let i=0;i<2;i++){
    const z=v+.331+.286*i;
    for(let k=0;k<3+i;k++)dish(K,x+.069,z,.206,i?jade:sky,.022,.905+k*.014);
  }
}

export function kopiDining(K,f){
  shapes();
  // Empty aisle side of the breakfast table is the approach for service.
  round(K,x0,z0,1.066,[[3,.764,.05],[182,.734,-.135],[272,.763,-.066]]);
  round(K,-4.147,-.448,1.005,[[15,.742,-.181],[110,.711,.104],[197,.754,-.11],[287,.683,.071]]);
  booths(K);
  sideboard(K);
  toast(K,-2.788,1.877,1.498);
  eggs(K,-2.733,1.602);
  cup(K,-3.041,1.641,-1.04);
  caddy(K,-3.091,1.957);
  glass(K,-2.646,2.086,1.031);
  orderSlip(K,-2.531,1.857);
  f.mark('toast and eggs',-2.786,1.876,T+.061);
  // The next table was just vacated. A reader has left folded glasses
  // beside the paper and a teaspoon next to the cups.
  cup(K,-4.39,-.664,PI,true);
  cup(K,-4.349,-.257,.411);
  paperAndSpecs(K,-4.003,-.513);
  K.emit('inKopiSpoon',-4.209,T-.001,-.282,1,.46,1,alum,metal,-1.39,undefined,42);
  f.mark('morning paper',-4.003,-.513,T+.015);
  // One wall booth is already reset. The other holds a pair of orders
  // and two dockets, in the same order as the seats.
  caddy(K,4.228,-.992,-1);
  caddy(K,4.212,2.293,-1);
  cup(K,3.786,1.403,.389,true);
  glass(K,4.146,1.482,-1.159);
  toast(K,4.021,1.902,.022);
  for(const k of [-1,1]){
    const x=3.749+k*.059,z=2.177+.026*k;
    K.b(x,T,z,.091,.002,.174,ivory,linen,.091*k);
    K.b(x,T+.002,z-.057,.071,.001,.019,k===1?terra:forest,linen);
    for(let j=0;j<5;j++)K.b(x,T+.002,z-.031+j*.019,.033+.01*(j%3),.001,.006,ink,linen);
  }
  f.mark('booth orders',3.749,2.17,T+.003);
  f.mark('saucer return',-5.273,2.542,.905);
}
