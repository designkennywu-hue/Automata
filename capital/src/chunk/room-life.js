import {townBooks} from './town-books.js';
import { operator } from './operator.js';
import { flightOps, monumentExchange } from './civic-halls.js';
import { residence } from './residences.js';
import { craftRoom } from './craft-rooms.js';
import { secondary, espresso, dispatch, radioBooth } from './room-variants.js';
import { hall } from './room-tables.js';
import { wood,linen,brass,stone,metal,china,ink,bronze,paper,porcelain,
  rust,blue,green,steel,walnut,honey,mist,lamp,shade } from './room-kit.js';

// Local designs for two adjoining rooms. Work surfaces face the aisle.
// Everything including the contents of a shelf is a real depth-tested object.
export function furnish(f,S,K){
  const {type:t,id,accent:A,wall:W,partition:v,H,flip:F}=S;
  const {b,cyl,emit,lit,plaque,pendant,counter,bench,stool,plant,table,print,
    mug,bottle,books,screen,pick,roll}=K;
  const left=-F*2.51, right=F*2.48;
  const vault=['wine','pottery'].includes(t);
  const store=['supply','parcel','repair'].includes(t);
  const food=['bakery','noodles','wine','cafe'].includes(t);
  const glowColor=t==='noodles'?[1,.068,.183]:lamp;
  const jar=(x,y,z,s,c)=>emit('inJar',x,y,z,s,s*1.22,s,c,china);
  function box(x,y,z,w,d,h,c) {
    b(x,y,z,w,h,d,c,wood);
    for(const q of [-1,1])b(x+q*w*.36,y+.012,z,.042,h+.018,d+.029,shade(c,.56),metal);
    b(x,y+h*.43,z+d*.5+.005,w*.36,h*.28,.012,paper,linen);
  }
  function bread(x,y,z){
    emit('inBread',x,y,z,.27,.137,.18,honey,wood);
    for(let j=-1;j<=1;j++)b(x+j*.049,y+.126,z,.016,.012,.087,paper,linen,.29);
  }
  function jars(x,y,z,w) {
    for(let i=0;i<5;i++)jar(x+(i-2)*w*.19,y,z,.16+.16*roll(),pick([A,green,rust,paper,mist]));
  }
  function crates(x,z){
    for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
      box(x+(i-1+j*.5)*.68,j*.423,z,.632,.598,.398,pick([honey,A,steel,walnut]));
    }
  }
  function stack(x,z,w,rows,goods) {
    const pitch=goods==='plants'?.66:goods==='stock'?.57:.465;
    const h=.095+rows*pitch;
    b(x,.025,z-.211,w-.173,h,.064,shade(W,.24),wood);
    for(const q of [-1,1])b(x+q*(w*.5-.047),0,z,.081,h+.07,.47,walnut);
    for(let j=0;j<=rows;j++) {
      const y=.082+j*pitch;
      b(x,y,z+.032,w-.172,.056,.418,honey);
      if(j===rows)break;
      const u=x-w/2+.122;
      if(goods==='books'||goods==='files'){
        const gap=roll()*.44;
        books(u,y+.056,z+.084,Math.floor((w-.23-gap)/(goods==='files'?.092:.089)),goods==='files');
      }else if(goods==='wine'){
        for(let i=0;i<(w-.4)/.179;i++)if(roll()>.11)bottle(u+.064+i*.179,y+.058,z+.034,pick([green,ink,walnut]),.9+.185*roll());
      }else if(goods==='bread'){
        for(let i=0;i<(w-.47)/.37;i++)bread(u+.14+i*.37,y+.057,z+.05);
      }else if(goods==='pots')jars(x,y+.056,z,w);
      else if(goods==='plants'){
        for(let i=0;i<4;i++)plant(x+(i-1.5)*w*.235,y+.056,z+.03,.23+roll()*.13,pick([green,mist,rust]));
      }else for(let i=0;i<4;i++)box(x+(i-1.5)*w*.22,y+.056,z+.025,w*.202,.368,.205+roll()*.25,pick([honey,A,mist,steel]));
    }
  }
  function sofa(x,z){
    bench(x,z,2.27,-1,A);
    for(const q of [-1,1])emit('inPillow',x+q*.72,.46,z-.032,.48,.39,.215,q===-1?rust:paper,linen,q*.29);
  }
  function board(x,y,z,w,h){
    b(x,y,z,w,h,.117,ink,metal);
    for(let k=0;k<6;k++){
      const v=y+.14+(h-.2)*k/6;
      lit(x-w*.39,v,z+.066,w*.081,.05,.018,k===4?rust:lamp,2);
      for(let j=0;j<4;j++)lit(x+(j*.16-.19)*w,v,z+.066,w*(.048+roll()*.071),.023,.018,[.618,.83,.95],1.7);
    }
  }
  function pilot(x,z){
    counter(x,z,2.14,.72,.856,ink,steel);
    for(let j=-1;j<=1;j++)screen(x+j*.654,.856,z,.59);
    stool(x,z+.723,.49,.455);
    b(x,.47,z+.916,.437,.41,.093,ink,linen);
    cyl(x-.71,.861,z-.24,.099,.243,steel);
  }
  function record(x,y,z,r) {
    emit('ring',x,y,z,r,r,.124,bronze,brass);
    b(x,y+r*.43,z,.22,.074,.12,paper,china);
    b(x,y+r*.5,z,.069,r*.368,.099,bronze,brass);
  }
  function turntable(x,z,y){
    b(x,y,z,.588,.108,.432,ink,metal);
    cyl(x-.053,y+.109,z,.387,.019,steel);
    cyl(x-.053,y+.132,z,.365,.015,ink);
    cyl(x-.053,y+.148,z,.115,.01,rust,linen);
    b(x+.189,y+.183,z,.036,.028,.315,bronze,brass,.284);
  }
  function deskLamp(x,y,z) {
    cyl(x,y,z,.196,.04,bronze,brass);
    cyl(x,y+.036,z,.024,.381,bronze,brass);
    emit('inShade',x,y+.31,z,.342,.178,.342,green,metal);
    lit(x,y+.298,z,.191,.026,.186,lamp,2.7);
  }
  function ledger(x,y,z){
    const a=(roll()-.5)*.35;
    b(x,y,z,.414,.027,.282,walnut,linen,a);
    for(const q of [-1,1]){
      const dx=q*.097*Math.cos(a),dz=-q*.097*Math.sin(a);
      b(x+dx,y+.027,z+dz,.189,.029,.251,paper,linen,a);
      for(let j=-3;j<=3;j++){
        b(x+dx+Math.sin(a)*j*.025,y+.056,z+dz+Math.cos(a)*j*.025,.098+roll()*.044,.002,.005,ink,linen,a);
      }
    }
  }
  function filing(x,z,n,m){
    const w=.46*n,h=.264*m;
    b(x,0,z,w+.1,h+.17,.55,walnut);
    b(x,h+.17,z,w+.15,.047,.62,honey);
    for(let row=0;row<m;row++)for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*.46,y=.105+.264*row;
      const front=z+.282+(roll()>.96?.11:0);
      b(u,y,front-.078,.451,.255,.211,shade(honey,.49+roll()*.37));
      b(u,y+.119,front+.033,.178,.088,.023,bronze,brass);
      b(u,y+.132,front+.046,.147,.061,.008,paper,linen);
      b(u,y+.045,front+.056,.124,.026,.044,bronze,brass);
    }
  }
  if(t==='book'&&S.biome==='town'&&!f.extra)return townBooks(f,S,K,{stack,ledger,deskLamp});
  if(t==='ops'&&S.biome==='wall')return flightOps(f,S,K);
  if(t==='bank'&&S.biome==='monument')return monumentExchange(f,S,K,{ledger,deskLamp});
  if(t==='home'){
    operator(f,S,K);
    residence(f,S,K);
    return;
  }
  // A narrower third bay occupies surveyed, clear depth in the host.
  if(f.extra){
    secondary(f,S,K,{box});
    const z=-3.6-f.extra+.465;
    const archive=['book','bank','radio'].includes(t);
    const goods=archive?'books':t==='garden'?'plants':t==='pottery'?'pots':t==='bakery'?'bread':'stock';
    stack(-1.482*F,z,2.272,goods==='plants'?3:goods==='stock'?4:5,goods);
    if(['radio','repair','parcel','bank'].includes(t)){
      pilot(1.413*F,z);board(1.48*F,1.622,z-.24,2.182,.976);
    }else if(t==='garden'||t==='book'||t==='lounge'){
      bench(1.429*F,z+.117,2.357);
      plant(2.235*F,0,z+1.079,.891);
      print(1.438*F,1.144,z-.276,1.778,1.064,green);
    }else{
      counter(1.497*F,z,2.127,.759,.932,steel,honey);
      if(t==='pottery')jars(1.446*F,.934,z,1.976);
      else for(let j=-2;j<=2;j++)box(1.492*F+j*.383,.933,z,.356,.377,.265,honey);
      b(1.52*F,1.73,z-.134,2.236,.059,.395,walnut);
      for(let j=-3;j<=3;j++)bottle(1.482*F+j*.263,1.791,z-.101);
    }
    pendant(-.128,2.466,z+.92,H,store?2:0);
    for(const q of [-1,1])b(q*2.814,.025,-3.6-f.extra/2,.086,.128,f.extra-.27,walnut);
  }
  if((S.biome==='oldtown'&&(t==='pottery'||t==='wine'))||(S.biome==='under'&&t==='noodles')){
    craftRoom(f,S,K);
    return;
  }
  if(hall(S,K,{stack,board,ledger,deskLamp,filing,record})){
    lit(0,H-.21,3.051,2.479,.048,.139,glowColor,2.22);
    return;
  }
  if(t==='cafe'&&S.biome==='suburb'){
    espresso(S,K,{board,stack});
  } else if(t==='cafe'){
    counter(right,.104,2.29,.881,.953,walnut,honey);
    screen(right+.526,.955,.127,.522);
    counter(right+.803*F,1.391,.675,1.612,.953,walnut,honey);
    for(let j=0;j<6;j++)mug(right+.808*F,.955,.853+j*.218);
    for(let i=0;i<2;i++){
      const z=.216+i*1.826;
      table(left,z,.714,.894);
      for(const q of [-1,1])stool(left+q*.834,z,.461,.448);
      pendant(left,2.242,z,H,0);
    }
    board(left,1.22,v+.152,2.071,1.117);
    stack(left,-3.11,2.383,4,'bread');
    counter(right,-2.827,2.347,.833,.911,steel);
    for(let i=-2;i<=2;i++)jar(right+i*.362,.914,-2.753,.269,porcelain);
  } else if(food) {
    // A seated bar runs away from the entrance. Leave a service aisle behind it.
    const bar=t==='noodles'||t==='wine'||t==='cafe';
    const count=t==='noodles'?4:3;
    if(bar){
      const x=-F*2.443;
      b(x,.04,1.292,.624,.993,3.354,walnut);
      b(x,1.033,1.292,.846,.089,3.531,t==='noodles'?rust:honey,wood);
      for(let j=0;j<28;j++)b(x+.317*F,.04,-.34+j*.12,.042,.942,.052,honey);
      for(let j=0;j<count;j++){
        const z=.087+j*2.473/(count-1);
        stool(x+.794*F,z,.746);
        if(t==='noodles'){
          emit('inCup',x,1.122,z,.278,.117,.278,paper,china);
          cyl(x,1.215,z,.237,.011,rust,china);
          for(const q of [-1,1])b(x+q*.023,1.249,z,.012,.013,.353,walnut,wood,.247);
        }else mug(x+.109,1.122,z);
        if(t==='wine')bottle(x-.185,1.124,z+.091);
        pendant(x,2.245,z,H,t==='noodles'?1:0);
      }
      b(-3.825*F,1.04,1.15,.33,.062,3.21,walnut);
      for(let j=0;j<12;j++)bottle(-3.801*F,1.11,-.31+j*.26);
      lit(-3.896*F,2.01,1.15,.042,.06,3.045,glowColor,2.9);
    }else{
      const x=-1.93*F;
      counter(x,1.093,3.314,.842,.778,A,walnut);
      counter(-3.233*F,.226,.743,.787,.823,walnut,honey);
      screen(-3.225*F,.825,.267,.459);
      for(let j=0;j<3;j++){
        const y=.781+j*.245;
        b(x,y,1.091,3.269,.031,.694,honey);
        for(let i=0;i<9;i++){
          const u=x+(i-4)*.338;
          if(j===2)emit('inBread',u,y+.032,1.101,.179,.155,.422,shade(honey,1.42),wood,.21);
          else bread(u,y+.032,1.152);
          if(i%3===1)b(u,y+.006,1.448,.163,.069,.02,paper,linen);
        }
      }
      for(let q of [-1,1]){
        b(x+q*1.612,.78,1.073,.046,.768,.724,bronze,brass);
        pendant(x+q*.961,2.248,1.075,H,0);
      }
      b(x,1.538,1.071,3.299,.05,.716,walnut);
      lit(x,1.512,1.38,3.117,.029,.055,lamp,2.94);
      counter(-2.481*F,-1.48,2.18,.732,.836,walnut,honey);
      for(let j=-2;j<=2;j++)bread(-2.481*F+j*.353,.837,-1.478);
    }
    if(t==='wine')print(left,1.225,v+.112,1.979,1.089,A);
    else if(t!=='bakery')board(left,1.225,v+.112,1.979,1.089);
    const seat=t==='bakery'?2.914*F:right;
    bench(seat,.179,t==='bakery'?1.676:2.081,-1,A);
    table(seat,1.16,.74,1.001);
    stool(seat,2.04,.487);
    plant(right+F*1.076,0,2.531,.921,rust);
    stack(left,-3.118,2.531,5,t==='bakery'||t==='cafe'?'bread':'wine');
    if(t==='wine'){
      for(let j=-1;j<=1;j++){
        const x=right+j*.83;
        emit('inCask',x,0,-2.69,.794,1.075,.794,walnut,wood);
        for(const [h,d] of [[.06,.714],[.264,.777],[.779,.781],[.977,.73]])
          cyl(x,h,-2.69,d,.041,ink);
        bottle(x,1.077,-2.69);
      }
      b(right,1.74,-3.232,2.414,.064,.36,honey);
      for(let i=0;i<9;i++)bottle(right-.943+i*.23,1.805,-3.214);
    }else if(t==='bakery'){
      b(right,0,-2.845,2.343,1.935,1.047,shade(W,.58),stone);
      for(let j=0;j<2;j++){
        const y=.316+j*.78;
        b(right,y,-2.311,2.126,.625,.138,ink,metal);
        lit(right,y+.086,-2.234,1.723,.288,.026,[1,.23,.041],3.9);
        b(right,y+.487,-2.173,1.428,.055,.072,steel,metal);
        for(let i=-2;i<=2;i++)bread(right+i*.31,y+.083,-2.172);
      }
      b(right,1.93,-2.832,2.43,.077,1.131,walnut);
      b(right,2,-3.034,.501,H-2,.567,ink,metal);
    }else{
      counter(right,-2.84,2.54,.835,.913,steel);
      for(let j=0;j<3;j++){
        const x=right+(j-1)*.524;
        cyl(x,.923,-2.779,.421,.287,steel);
        cyl(x,1.21,-2.779,.444,.037,ink);
        cyl(x,1.248,-2.779,.079,.048,walnut);
      }
      b(right,2.16,-2.91,2.279,.245,.929,steel,metal);
      b(right,2.405,-3.046,.989,H-2.405,.454,ink,metal);
      lit(right,2.144,-2.61,1.773,.028,.066,lamp,4);
    }
  } else if(t==='garden'||t==='pottery'){
    for(const x of [left,right]){
      const L=x===left;
      if(t==='garden'&&S.biome==='future'&&L){
        for(let i=0;i<3;i++){
          const z=-.249+1.132*i;
          cyl(x,0,z,.794,.389,steel);
          cyl(x,.389,z,.166,H-.389,walnut);
          for(let j=0;j<4;j++){
            const h=.395+j*.589;
            cyl(x,h,z,.944,.071,green);
            for(let q of [-1,1])plant(x+.277*q,h+.071,z,.319,mist);
          }
        }
      }else if(t==='pottery'&&S.biome==='oldtown'&&L){
        cyl(x,0,.714,1.719,1.857,rust,stone);
        emit('inKiln',x,1.849,.714,1.802,H-1.849,1.802,rust,stone);
        b(x,.394,1.517,1.029,1.112,.204,ink,metal);
        lit(x,.547,1.626,.829,.643,.028,[1,.284,.045],2.98);
        for(const q of [-1,1])b(x+q*.476,.421,1.658,.067,1.073,.064,bronze,brass);
      }else if(t==='pottery'&&S.biome==='suburb'&&L){
        for(let j=0;j<2;j++){
          const z=.173+j*1.499;
          counter(x,z,2.29,.764,.863,honey);
          jars(x,.867,z,2.029);
          pendant(x,2.331,z,H,0);
        }
      }else if(L||t==='garden') {
        stack(x,v+.378,2.32,t==='garden'?3:5,t==='garden'?'plants':'pots');
        counter(x,1.385,2.31,1.025,.745,walnut);
        for(let j=0;j<4;j++){
          const u=x-.821+j*.542,r=.352+roll()*.289;
          if(t==='garden')plant(u,.746,1.341,r,pick([mist,green,rust]));
          else jar(u,.746,1.34,r,pick([mist,blue,paper,rust]));
        }
        b(x,H-.506,1.346,2.096,.089,.31,steel,metal);
        lit(x,H-.524,1.39,1.938,.039,.197,[.724,1,.826],3);
        for(let q of [-1,1])cyl(x+q*.854,H-.42,1.346,.023,.42,ink);
      }else{
        cyl(x,0,.604,.462,.646,steel);
        cyl(x,.646,.604,.821,.065,walnut);
        jar(x,.71,.604,.46,rust);stool(x,1.373,.443);
      }
      plant(x+Math.sign(x)*.846,0,2.576,1.296,paper);
    }
    counter(right,-2.821,2.591,.833,.915,green);
    jars(right,.916,-2.777,2.371);
    if(t==='garden'){
      plant(left+.671,0,-2.484,1.434,rust);
      plant(left-.565,0,-2.249,1.577,mist);
    }else stack(left,-3.131,2.427,5,'pots');
  } else if(t==='radio'&&S.biome!=='city'){
    radioBooth(S,K,{pilot,record,turntable,board,stack});
  } else if(t==='radio'){
    pilot(left,.26);pilot(right,-2.775);
    board(left,1.302,v+.147,2.136,1.011);
    counter(right,1.219,2.173,.684,.936,walnut);
    for(const q of [-1,1]){
      turntable(right+q*.492,1.2,.937);
      b(right+q*.804,1.26,v+.254,.614,.93,.49,ink,metal);
      record(right+q*.804,1.374,v+.516,.437);
    }
    for(let j=0;j<21;j++)b(right-1.276+j*.126,1.18,v+.107,.068,1.33,.06,walnut);
    stack(left,-3.111,2.323,4,'files');
    for(let q of [-1,1])lit(q*2.051,H-.17,1.237,2.427,.045,.168,[.73,.835,1],3);
  } else if(t==='records'){
    filing(left,v+.356,5,8);
    filing(right,v+.356,5,5);
    filing(left,-3.097,5,7);
    b(right,.923,1.435,2.396,.106,1.115,walnut);
    for(let q of [-1,1])b(right+q*.913,0,1.435,.383,.925,.988,A);
    deskLamp(right+.941,1.029,1.23);
    for(let j=0;j<9;j++)b(right-.765,1.03+j*.041,1.48,.257,.039,.354,j%2?paper:honey,linen,roll()*.29);
    bench(left,1.639,2.079);
    pilot(right,-2.746);board(right,1.75,-3.32,2.153,.846);
    for(let x of [left,right])pendant(x,2.4,1.44,H,0);
  } else if(t==='archive'){
    filing(left,v+.412,5,7);
    stack(right,v+.381,2.391,5,'files');
    stack(left,-3.089,2.384,6,'files');
    filing(right,-3.038,5,8);
    b(right,.739,1.692,2.472,.085,1.042,walnut);
    for(const q of [-1,1]){
      b(right+q*1.023,0,1.692,.251,.745,.905,honey);
      if(q===F)ledger(right+q*.779,.824,1.941);
    }
    bench(left,2.408,2.298,1);
    for(const x of [left,right])pendant(x,2.466,1.256,H,1);
  } else if(t==='lounge'){
    const club=S.biome==='towers';
    const angle=F<0?Math.PI:0;
    emit('inBarCase',1.839*F,.031,1.183,1,.889,1,A,wood,angle);
    emit('inBarTop',1.839*F,.92,1.183,1,.091,1,honey,wood,angle);
    for(let j=-5;j<=5;j++){
      const a=j*.227,u=(3.172-1.333*Math.cos(a))*F,z=1.183+1.333*Math.sin(a);
      if(!(j%2))bottle(u,1.012,z);
      if(j%3===0)pendant(u,2.266,z,H,0);
    }
    if(club){sofa(left,.281);table(left,1.499,.429,1.052);}
    else{plant(left,0,1.154,1.562);bench(left,2.521,2.123,1);}
    board(left,1.211,v+.148,2.191,1.101);
    counter(left,-2.864,2.394,.78,.935,walnut); jars(left,.937,-2.833,2.066);
    stack(right,-3.113,2.46,5,'wine');
  } else if(t==='book'){
    stack(left,v+.359,2.517,5,'books');
    stack(left,-3.094,2.385,5,'books');
    if(S.biome==='city'||S.biome==='future'){
      stack(right,v+.389,2.432,6,'books');
      counter(left,1.749,2.276,.738,.923,A,honey);
      ledger(left,.924,1.699);deskLamp(left+.852,.924,1.627);
      if(S.biome==='future')for(const z of [.55,1.402,2.231])plant(right,0,z,.68+roll()*.45);
      else{bench(right,2.446,2.165,1);table(right,1.344,.551,.91);}
    }else{
      sofa(left,.314);table(left,1.482,.441,.881);
      if(S.biome==='suburb'){filing(right,v+.401,5,5);counter(right,1.692,2.391,.76,.815,honey);}
      else{sofa(right,.221);print(right,1.196,v+.114,1.936,1.077,blue);table(right,1.346,.49,1.043);}
    }
    plant(right+F*.886,0,2.576,1.228);
    for(const x of [left,right])pendant(x,2.391,1.204,H,2);
    pilot(right,-2.767);
  } else if(t==='parcel'){
    dispatch(S,K,{stack,box,crates,board});
  } else if(t==='repair'&&S.biome==='suburb'){
    counter(right,.28,2.152,.959,.922,steel);
    screen(right,.922,.275);
    for(let j=-1;j<=1;j++){
      const x=left+j*.677;
      cyl(x,0,1.766,.561,.724,steel);
      cyl(x,.724,1.766,.598,.061,ink);
      for(let i=0;i<3;i++)emit('inHoop',x,.787+i*.14,1.766,.55,.132,.55,ink,metal);
    }
    filing(left,v+.398,5,5);
    stack(right,-3.127,2.402,4,'stock');
    pilot(left,-2.693);
    for(let i=0;i<3;i++)pendant(left,2.423,.136+i*1.218,H,2);
  } else if(t==='supply'){
    for(let i=-1;i<=1;i++){
      const x=left+i*.758;
      emit('rigLoop',x,1.234,v+.205,.647,.647,.073,i===0?rust:blue,linen);
      for(let j=0;j<7;j++)emit('rigCoil',x,.004+j*.047,1.173,.617,.052,.617,i===1?mist:honey,linen);
    }
    counter(right,.127,2.437,.798,.931,blue);

    stack(right,-3.117,2.39,4,'stock');
    crates(left,-2.791); K.plaque(0,1.282,-3.298,1.898,16,A);
    f.mark('rope coils',left,1.173,.289);
  } else if(store){
    // Tool wall and repair counter.
    counter(left,.561,2.553,1.019,.9,walnut,steel);
    screen(left+.56,.903,.544);
    for(let j=0;j<5;j++)box(left-.845+j*.229,.902,.583,.2,.298,.187,steel);
    for(let j=0;j<11;j++){
      const x=left-1.146+j*.22;
      b(x,1.478,v+.18,.073,.42+.36*roll(),.066,steel,metal);
      b(x,1.343,v+.18,.097,.247,.092,A,metal);
    }
    crates(right,1.878);
    stack(right,v+.377,2.322,4,'stock');
    stack(left,-3.09,2.471,4,'stock');crates(right,-2.438);
    stool(left,1.592,.555); pendant(left,2.457,.561,H,0);
  }
  // Terminate the view down the aisle with a place-specific focal point.
  if(f.extra||t==='supply')return;
  if(t==='records'||t==='archive'){
    b(0,0,-3.337,2.065,2.648,.092,walnut);
    b(0,.723,-3.275,1.921,1.818,.052,A,linen);
    if(t==='archive')print(0,1.03,-3.195,1.61,1.034,honey,0,1);
    else board(0,1.14,-3.195,1.645,1.038);
    b(0,.703,-3.212,2.011,.063,.292,bronze,brass);
    lit(0,2.455,-3.151,1.89,.038,.061,lamp,2);
  }else if(t==='pottery'||t==='garden'||t==='wine'){
    print(0,1.09,-3.331,1.766,1.22,t==='garden'?green:A);
    b(0,.809,-3.237,1.876,.056,.324,walnut);
    if(t==='garden')for(let j=-1;j<=1;j++)plant(j*.535,.868,-3.212,.332,rust);
    else if(t==='wine')for(let j=-2;j<=2;j++)bottle(j*.292,.865,-3.223);
    else jars(0,.865,-3.21,1.58);
  }else if(t==='radio'||t==='repair'||t==='supply'||t==='parcel'){
    board(0,1.28,-3.331,1.92,.963);
    lit(0,2.449,-3.21,1.933,.041,.095,[.59,.84,1],3);
  }else{
    plaque(0,1.665,-3.359,1.983,t==='cafe'?20:t==='book'?10:t==='lounge'?22:id+20,A);
    if(t==='cafe'||t==='noodles'){
      // Lower the service shelf to keep the whole illuminated menu clear.
      b(0,1.319,-3.252,2.09,.059,.324,t==='cafe'?walnut:steel,t==='cafe'?wood:metal);
      for(const q of [-1,1])b(q*.862,1.152,-3.318,.037,.176,.181,bronze,brass);
      if(t==='cafe'){
        for(let j=0;j<5;j++){
          const x=-.876+j*.209,h=.153+.031*(j%2);
          b(x,1.379,-3.251,.161,h,.155,[green,rust,honey,blue,green][j],metal);
          b(x,1.378+h,-3.251,.173,.019,.169,bronze,brass);
          b(x,1.427,-3.167,.113,.053,.015,paper,linen);
        }
        for(let j=0;j<3;j++)mug(.309+.218*j,1.379,-3.249,j===0?green:porcelain);
      }else{
        for(const q of [-1,1]){
          for(let i=0;i<(q<0?2:3);i++)emit('inCup',q*.577,1.379+.051*i,-3.245,.281,.119,.279,i===1?blue:porcelain,china);
          cyl(q*.177,1.38,-3.245,.141,.156,rust,china);
          for(let j=-2;j<=2;j++)b(q*.177+j*.02,1.529,-3.245,.011,.093+.028*roll(),.012,honey);
        }
      }
    }else b(0,1.549,-3.303,2.09,.059,.25,bronze,brass);
    lit(0,2.362,-3.151,1.886,.034,.063,glowColor,3.25);
  }
  if(vault)pendant(.02,2.498,-2.324,H,1);
  // Daylight enters at the sill. The front beam hides the light fitting.
  lit(0,H-.21,3.051,2.479,.048,.139,glowColor,2.22);
}
