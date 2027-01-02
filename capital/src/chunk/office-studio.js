// The same office lease can contain a project studio or a private
// advisory practice. Floor-to-floor clearances and the service route come
// from the host. Keep books, samples and client files off the through aisle.
import {wood,brass,linen,metal,stone,china,ink,green,blue,paper,porcelain,
  honey,steel,walnut,mist,rust,lamp,bronze,shade} from './room-kit.js';
import {MESH,lay} from '../meshes.js';
import {spill} from './job-spill.js';

const {cos,sin,PI,max,min}=Math;
const felt=[.072,.165,.157],ochre=[.744,.297,.044],cork=[.441,.234,.091],navy=[.036,.072,.105];
export function stairRail(K,x,y,z,w,rise,run,dir){
  if(!MESH.inRailFlight){
    const F=[];
    // An inclined profile, translated along the flight. Coordinates
    // run from the first nosing (+Z) to the upper landing (-Z).
    const p=(x,y,z)=>[x,.982*(.5-z)+y,z];
    for(const q of [-1,1]){
      const X=q*.5,ht=q>0?.018:0;
      F.push({P:[p(X,0,-X),p(X,0,X),p(X,.018,X),p(X,.018,-X)].reverse(),N:Array(4).fill([q,0,0])});
      F.push({P:[p(-X,0,X),p(X,0,X),p(X,.018,X),p(-X,.018,X)],N:Array(4).fill([0,0,q])});
      F.push({P:[p(-X,ht,.5),p(X,ht,.5),p(X,ht,-.5),p(-X,ht,-.5)],N:Array(4).fill([0,q*.714,q*.701])});
    }
    lay('inRailFlight',F);
  }
  const h=rise/.982,n=Math.ceil(rise/.166);
  for(const q of [-1,1]){
    const X=x+q*(w*.5-.041);
    K.emit('inRailFlight',X,y+1.011+rise/(2*n),z+dir*run/2,.079,h,run,bronze,brass,dir<0?0:PI,0,148);
    K.emit('inRailFlight',X,y+.517+rise/(2*n),z+dir*run/2,.024,h,run,steel,metal,dir<0?0:PI,0,148);
  }
}
export function fitOffice(f,S,K,V,mezz,limit,stairX){
  const {w,d,H,back,center,daylight}=V;
  const {b,emit:o,cyl:c,roll,lit:g,mug,plant,books,point}=K;
  const finance=S.biome==='towers',side=w/2-.238,wide=w>=11;
  const job=finance&&[1,2,3].includes(S.jobSeed)?S.jobSeed:0;
  // Move just the public furniture. Keep every private chair and the pad
  // approach fixed. The seeded changes here consume the same lease rolls.
  const front=job?[[3.08,.84,-.66],[2.78,1.138,.59],[3.32,.49,1.12]][job-1]:null;
  const oak=finance?walnut:honey,cloth=finance?navy:felt,trim=finance?bronze:ink;
  const axis=w*.263,split=(limit-back),suite=back+min(2.428,split*.507);
  
  const chair=(x,y,z,a,C,manager=false)=>{
    // Back and arms turn about the swivel, rather than sliding a stool
    // away from the table while its back stays glued to the old position.
    const part=(shape,u,h,v,W,A,D,color,mat)=>{
      o(shape,x+cos(a)*u+sin(a)*v,y+h,z+cos(a)*v-sin(a)*u,W,A,D,color,mat,a);
    };
    c(x,y+.058,z,.058,.405,steel);
    for(let j=0;j<5;j++){
      const t=j*PI*.4+a;
      b(x+sin(t)*.121,y+.055,z+cos(t)*.121,.044,.037,.273,ink,metal,t);
      b(x+sin(t)*.239,y+.007,z+cos(t)*.239,.045,.055,.061,ink,metal,t);
    }
    part('inSeat',0,.407,0,.534,.094,.493,C,linen);
    part('inSeat',0,.499,.225,.527,manager?.618:.445,.103,C,linen);
    part('box',0,.347,.255,.082,.496,.042,ink,metal);
    for(const q of [-1,1]){
      part('box',q*.26,.451,.028,.025,.219,.039,steel,metal);
      part('box',q*.26,.656,.03,.057,.033,.292,ink,metal);
    }
  };
  const monitor=(x,y,z,W,panel)=>{
    const t=W*.51;
    b(x,y,z-.055,.248,.018,.172,steel,metal);
    b(x,y+.018,z-.048,.049,.374,.043,ink,metal);
    b(x,y+.153,z,W,t,.053,ink,metal);
    b(x,y+.167,z+.032,W-.023,t-.028,.013,finance?[.213,.331,.386]:[.145,.324,.376],71,0,panel,62);
    b(x+.234,y+.158,z+.03,.013,.007,.009,lamp,7,0,1.213,62);
    b(x,y+.001,z+.306,.432,.019,.162,ink,metal);
    for(let i=0;i<4;i++)b(x,y+.02,z+.25+i*.039,.401,.004,.022,steel,metal);
    o('inSeat',x+.304,y+.002,z+.289,.073,.037,.117,mist,metal);
  };
  const papers=(x,y,z,a,color)=>{
    b(x,y,z,.266,.019,.336,color,linen,a);
    b(x,y+.019,z,.237,.01,.316,paper,linen,a);
    for(let k=-1;k<=1;k++)b(x+sin(a)*k*.047,y+.029,z+cos(a)*k*.047,.178,.002,.015,steel,linen,a);
  };
  const layout=(x,y,z,scale)=>{
    // Massing study on a raised foam board, with a water edge, plinths,
    // a bridge and a cluster of independently terraced model towers.
    const place=(u,h,v,W,A,D,C,M=wood)=>b(x+u*scale,y+h*scale,z+v*scale,W*scale,A*scale,D*scale,C,M);
    place(0,0,0,1.294,.044,.745,walnut);
    place(0,.044,0,1.242,.024,.711,paper,stone);
    place(.132,.069,0,.098,.008,.701,blue,metal);
    place(.119,.095,-.042,.32,.018,.069,steel);
    for(let i=0;i<4;i++)for(const q of [-1,1]){
      const u=[-.49,-.231,-.022,.392][i],v=q*.18,h=[.067,.251,.114,.168][i]*(q===1?.68:1.24);
      place(u,.068,v,.173,.044,.217,mist,stone);
      place(u,.112,v,.136,h,.152,i===2?honey:porcelain,stone);
      place(u+.021,.112+h,v,.083,h*.34,.125,paper,stone);
    }
    for(let i=-2;i<=2;i++)c(x+(.562*scale),y+.065*scale,z+i*.119*scale,.068*scale,.063*scale,green,linen);
  };
  function consoleTable(u,y,z,W,D,tone,thickness=.074){
    b(u,y+.756-thickness,z,W,thickness,D,tone);
    b(u,y+.652,z,W-.08,.039,D-.072,ink,metal);
    for(const q of [-1,1]){
      b(u+q*(W*.5-.105),y,z,.086,.667,D-.139,trim,metal);
      b(u+q*(W*.5-.105),y+.012,z,.162,.037,D-.049,ink,metal);
    }
  }
  // Under the gallery the two table bays share the same clear approach.
  // One is always a client room, the other a project or records table.
  for(const q of [-1,1]){
    const l=w*.5-1.306,u=q*axis,z=suite;
    const W=min(2.691,w*.5-2.176),D=finance?1.181:1.019;
    b(q*(1.142+l*.5),0,limit-.146,l,finance?1.197:.448,.162,oak);
    for(let j=0;j<=4;j++)b(q*(1.147+l*j/4),.44,limit-.146,.055,mezz-.659,.123,ink,metal);
    b(q*(l*.5+1.142),2.638,limit-.146,l,mezz-2.861,.167,paper,stone);
    if(finance)for(let j=0;j<19;j++)
      b(q*(1.233+(l-.157)*j/18),1.197,limit-.143,.054,1.446,.113,honey,wood,.44*q);
    else b(q*(l*.5+1.142),2.216,limit-.146,l,.039,.099,trim,metal);
    b(u,.007,z,W+.806,.012,min(split-.814,3.418),q>0?cloth:shade(steel,.833),linen);
    consoleTable(u,.021,z,W,D,q===1?oak:finance?walnut:paper);
    b(u,.778,z,W*.453,.014,.126,steel,metal);
    b(u,.792,z,W*.408,.004,.057,ink,metal);
    for(const r of [-1,1])for(const s of [-1,1]){
      const a=r===1?0:PI, X=u+s*W*.237;
      const spin=a+.217*(roll()-.5),seat=s===r?cloth:shade(cloth,1.46);
      if(job&&q===1){
        // The packing crew faces the table ends, the party chairs fan
        // outward, and the two near the leak roll away from the wet edge.
        const seatMap=[
          [[-.79,-.93,.03],[.45,-.91,-.08],[-1,1.26,.46],[.65,1.01,-.18]],
          [[-.53,-.96,.07],[.77,-.93,.1],[-.99,1.19,-.49],[1.04,1.21,.61]],
          [[-.13,-.94,-.09],[1.01,-.92,.04],[.22,1.24,.83],[1.1,1.01,.35]]
        ];
        const [du,dv,turn]=seatMap[job-1][(r>0?2:0)+(s>0?1:0)];
        chair(u+du,.02,z+dv,a+turn,seat,true);
      }else chair(X,.02,z+r*(D*.5+.325+(s===q?.084:0)),spin,seat,finance);
      if(q===-1&&r===1&&s===1)papers(X,.778,z+r*.284,-.163,finance?navy:rust);
    }
    if(!finance&&q===-1)layout(u-.074,.799,z-.091,.799);
    else{
      c(u,.798,z,.126,.039,ink);
      for(let k=-1;k<=1;k++)c(u+.026*k,.838,z,.012,.006,steel);
      if(job&&q===1){
        papers(u+.814,.777,z+.28,.038,navy);
        mug(u+1.133,.777,z+.385);
        mug(u+1.064,.777,z-.312,mist);
      }else{
        papers(u+.274,.778,z+.281,.038,finance?navy:felt);
        mug(u-.344,.778,z+.263);
        mug(u+.533,.778,z-.23,finance?mist:blue);
      }
    }
    const cut=side-.035;
    // Project presentation or locked record display on the far end of
    // the table, with the cable duct aligned to the equipment credenza.
    b(q*cut,1.081,z,.089,1.19,2.046,ink,metal);
    b(q*(cut-.053),1.139,z,1.963,1.052,.037,q===1?[.192,.351,.432]:[.246,.385,.317],71,PI*.5,finance?(q===1?70:71):(q===1?68:69),148);
    b(q*(cut-.056),1.034,z,.107,.027,.651,steel,metal);
    b(q*(cut-.04),.498,z,.057,.63,.091,steel,metal);
    b(q*(cut-.179),.078,z,.36,.479,2.093,oak);
    for(let j=0;j<4;j++){
      b(q*(cut-.374),.106,z-.779+j*.516,.026,.426,.496,q>0?oak:honey);
      b(q*(cut-.393),.377,z-.779+j*.516,.028,.024,.099,trim,metal);
    }
    if(q===-1&&finance){
      for(let j=0;j<3;j++)b(u,.811+.066*j,z,.347,.065,.226,navy,linen,.091*j);
      f.mark('confidential folios',u,z,.997);
    }
    // Pin-up and sample trays in City. File storage and privacy in Towers.
    if(finance){
      for(let i=-1;i<=1;i++){
        const X=u+i*.755;
        b(X,.064,back+.496,.742,2.381,.529,walnut);
        b(X,.181,back+.771,.708,1.988,.049,shade(walnut,1.263));
        b(X+.236,.991,back+.811,.024,.407,.041,bronze,brass);
        b(X,2.031,back+.802,.28,.093,.033,steel,metal);
      }
    }else{
      b(u,.939,back+.286,2.264,1.378,.092,walnut);
      b(u,.984,back+.347,2.176,1.283,.057,q===1?mist:cork,linen);
      for(let i=0;i<5;i++){
        const X=u-.806+.403*i;
        b(X,1.563,back+.391,.364,.529,.022,paper,linen);
        for(let j=0;j<3;j++)b(X,1.613+j*.123,back+.409,.279-j*.058,.084,.017,[steel,blue,rust,green,honey][(i+j)%5],linen);
        c(X,2.033,back+.43,.028,.028,rust);
        b(X,1.141,back+.402,.343,.282,.042,[paper,honey,rust,blue,steel][i],i%2?linen:wood);
      }
      b(u,.837,back+.446,2.298,.044,.391,honey);
      for(let k=0;k<3;k++)b(u-.428+k*.413,.882,back+.467,.361,.033,.196,k===1?steel:green,linen,.136*k);
    }
    g(u,mezz-.39,z,W,.066,.147,lamp,2.541);
    f.mark('meeting table',u-q*(W*.5-.067),z,.778);
    f.mark('table cable tray',u-q*W*.182,z,.796);
    f.mark(q===1?'presentation wall':finance?'private filing':'model review',q===1?q*cut:u,q===1?z:finance?back+.772:z,q===1?1.419:.908);
    point(q*axis,mezz-.745,center+q*d*.213,8.7,[.882,.921,1],24.2);
    point(q*axis,H-.92,back+2.837,8.591,finance?lamp:paper,21.3);
  }
  // Reception sightline. Under the stair, leave the stair run free.
  // The front bench sits outside the flight footprint on the broad site.
  b(0,.017,back+.286,1.872,mezz-.343,.122,navy,metal);
  for(let i=-7;i<=7;i++)b(.118*i,.034,back+.38,.049,mezz-.431,.067,oak);
  K.plaque(0,1.363,back+.464,1.684,23,finance?steel:blue);
  g(0,2.482,back+.427,1.743,.038,.088,lamp,1.997);
  b(0,mezz-.282,limit+.053,w-.422,.273,.147,oak);
  g(0,mezz-.296,limit+.119,w-.526,.037,.049,lamp,2.057);
  // The upper workroom has a view over the hall. Place fixed cabinets on
  // the party wall. A clear landing and cross aisle serve both work bays.
  const upperZ=back+min(1.686,split*.362);
  for(const q of [-1,1]){
    const u=q*axis,W=min(2.463,w/2-1.811);
    b(u,mezz+.017,back+.429,W+.813,.861,.388,oak);
    for(let i=-2;i<=2;i++){
      const U=u+i*.483;
      b(U,mezz+.081,back+.638,.464,.733,.041,finance?navy:mist,metal);
      b(U,mezz+.687,back+.68,.138,.022,.049,trim,metal);
      if(!finance&&i===1)books(U-.142,mezz+.884,back+.416,4);
    }
    consoleTable(u,mezz,upperZ,W,.921,finance?walnut:honey);
    if((q<0&&!finance)||(q===1&&finance)){
      monitor(u+.224,mezz+.756,upperZ-.144,.767,finance?70:68);
      chair(u+.165,mezz,upperZ+.759,-.238,cloth,true);
      papers(u-.555,mezz+.759,upperZ+.12,.169,finance?steel:ochre);
      mug(u+.738,mezz+.756,upperZ+.093);
    }else if(finance){
      for(let k=-2;k<=2;k++){
        const X=u+.397*k;
        b(X,mezz+.756,upperZ,.357,.24,.523,k%2?steel:navy,linen);
        b(X,mezz+.992,upperZ,.376,.034,.537,steel,metal);
        b(X,mezz+.852,upperZ+.266,.14,.065,.019,paper,linen);
      }
      g(u,mezz+.896,back+.62,1.728,.031,.042,lamp,1.843);
    }else{
      layout(u,mezz+.756,upperZ,1.134);
      for(let i=0;i<4;i++)c(u+.924+.047*i,mezz+.758,upperZ-.217,.045,.251+i*.035,paper,linen);
    }
    const shelfX=q*(side-.165),cz=back+split*.521;
    if(q===1||finance){
      // The architectural samples and secured register backs are visible
      // above the gallery capping, even from the ground floor.
      const span=min(split-.784,4.01);
      b(shelfX,mezz+.025,cz,.24,1.758,span,oak);
      for(let j=0;j<4;j++)b(shelfX-q*.127,mezz+.084+j*.513,cz,.321,.036,span+.044,finance?walnut:steel);
      for(let j=0;j<7;j++)for(let k=0;k<3;k++){
        const Z=cz+(j-3)*(span-.452)/7;
        b(shelfX-q*.158,mezz+.127+k*.513,Z,.194,.358,span/8,finance?(j%2?cloth:steel):[rust,blue,paper,honey,steel,green][(j+3*k)%6],linen);
        b(shelfX-q*.262,mezz+.348+k*.513,Z,.026,.047,.148,finance?paper:mist,metal);
      }
      g(shelfX-q*.137,mezz+1.792,cz,.081,.047,span,lamp,2.162);
    }
    if(split>=4.713)plant(q*(side-.376),mezz,back+.884,.883,finance?navy:rust);
    if(daylight.rear){
      b(u,5.082,back+.24,W+.817,.113,.42,oak);
    }else{
      b(u,mezz+1.136,back+.322,W+.916,1.628,.141,cloth,linen);
      for(let j=-2;j<=2;j++)b(u+j*.452,mezz+1.514,back+.41,.422,1.219,.081,j%2?rust:mist,linen);
    }
    f.mark(q>0?'mezzanine review':finance?'records trays':'drafting bench',u,upperZ,mezz+.756);
  }
  // The front room has a visitor desk and two or three worktables.
  // Finance has privacy dividers, file caddies and a visitor chair. The
  // city practice keeps a low shared desk, plans and modelmaking tools.
  const n=finance?2:d>13?3:2;
  const dx=wide?2.908:2.338,span=wide?3.481:2.251,interval=(1.023-limit-1.197)/(n-1);
  for(let i=0;i<n;i++){
    const visitor=front&&i===0;
    const z=visitor?front[1]:1.023-i*interval,centre=visitor?front[0]:dx;
    const count=wide&&i>0?3:2;
    consoleTable(centre,.013,z,span,1.008,finance?walnut:mist);
    const stations=i===0?1:count;
    for(let j=0;j<stations;j++){
      const X=centre+(j-(stations-1)/2)*(span-.366)/count;
      const col=finance?navy:[rust,blue,green][(i+j)%3];
      monitor(X,.769,z-.131,i===0?.697:.741,finance?70:(i+j)%2?69:68);
      const chairZ=z+.831+.147*roll(),chairTurn=.42*(roll()-.5);
      if(visitor)chair(X+[-.574,-.41,.42][job-1],0,z+[1.01,.89,1.08][job-1],front[2],col,true);
      else chair(X,0,chairZ,chairTurn,col,finance);
      if(finance&&i>0)b(X+.503,.771,z,.038,.473,.88,shade(blue,1.327),linen);
      if(j%2===0&&i>0)mug(X-.37,.77,z+.294,j===1?mist:blue);
      if(i>0)f.mark('private desk',X,z,.769);
    }
    if(!i){
      const dx=centre;
      if(visitor)papers(dx+.595,.769,z-.191,.053,blue);
      else papers(dx-.672,.769,z,.186,finance?blue:rust);
      K.plaque(dx,.247,z+.562,span*.528,23,navy);
      b(dx,.061,z+.524,span-.096,.639,.052,oak);
      plant(dx+.774,.769,z+.178,.443,green);
      f.mark('visitor check-in',dx,z+.435,.769);
    }else{
      b(dx,.113,z-.379,span-.34,.38,.226,steel,metal);
      b(dx,.481,z-.362,span-.411,.042,.249,ink,metal);
      if(finance)for(const q of [-1,1])b(dx+q*span*.462,.02,z,.135,1.624,.969,navy,linen);
      if(!finance){
        const x=dx+span/2-.253;
        c(x,0,z-.597,.284,.628,walnut,wood);
        for(let t=0;t<6;t++){
          const a=t*PI/3;
          c(x+.072*sin(a),.628,z-.597+.072*cos(a),.069,.495+roll()*.451,paper,linen);
        }
      }
    }
    const k=finance?2.811:3.148;
    g(centre,k,z,span-.132,.063,.128,paper,3.352);
    for(const q of [-1,1])c(centre+q*(span*.5-.211),k+.058,z,.021,H-k-.092,ink);
    b(centre,k+.053,z,span-.111,.086,.168,oak);
  }
  // Separate recoverable paper from residual waste. The slot and the top
  // lip are backed by an inset dark well. No flared bins in the aisle.
  if(finance){
    // Concentric fixed time-zone dials for the reception wall.
    for(let j=-1;j<=1;j++){
      const Z=.746+j*1.219,u=side-.178;
      o('disc',u,1.872,Z,.791,.791,.125,navy,metal,PI*.5);
      o('ring',u-.077,1.871,Z,.798,.798,.051,bronze,brass,PI*.5);
      for(let k=0;k<12;k++){
        const a=k*PI/6;
        b(u-.102,2.261+.304*cos(a),Z+.304*sin(a),.019,.029,.023,paper,metal);
      }
      b(u-.102,2.264,Z,.031,.253,.02,mist,metal);
      for(let i=0;i<12;i++){
        const a=(j+2)*2.094;
        b(u-.109,2.261+i*.016*cos(a),Z+i*.016*sin(a),.032,.021,.019,bronze,brass);
      }
    }
  }
  const bx=job?[5.08,4.926,5.081][job-1]:wide?side-.487:side-.373;
  const bz=job?[1.953,2.327,1.747][job-1]:wide?2.198:1.486;
  for(const q of [-1,1]){
    const z=bz+.233*q;
    b(bx,.017,z,.462,.689,.43,q>0?felt:steel,metal);
    b(bx,.706,z,.474,.054,.442,ink,metal);
    b(bx,.761,z,.483,.045,.449,mist,metal);
    b(bx,.807,z,.289,.009,q>0?.061:.21,ink,metal);
    b(bx-.235,.404,z,.026,.069,.136,paper,linen);
    f.mark(q>0?'paper collection':'waste bin',bx,z,.813);
  }
  if(wide){
    K.bench(-2.172,1.983,1.913,1,finance?navy:rust);
    K.table(-2.168,.827,.426,.734);
    b(-2.127,.003,.916,2.253,.011,2.978,[.328,.225,.144],linen);
    plant(-1.818,0,limit+1.231,1.416,paper);
    K.pendant(-2.155,2.533,.883,H,1);
    if(finance){
      for(let t=0;t<16;t++)b(-3.312,.021,2.31-t*.22,.079,3.604,.046,oak,wood,.273);
      b(-3.31,3.594,.649,.091,.081,3.52,oak);
    }
  }else{
    b(-1.856,.021,2.561,.712,.707,.823,walnut);
    plant(-1.856,.728,2.561,.925,green);
    // Short maquette plinth on the street side of the stair landing.
    if(limit+(f.flights[0]?.run||0)<.622){
      b(-3.066,.011,2.46,1.433,.854,1.038,oak);
      layout(-3.066,.866,2.463,.923);
    }
  }
  // Acoustic timber clouds above the secure desks. The studio uses a
  // colour-graded pin wall, suspended linear lighting and an exposed duct.
  if(finance){
    const edge=side-.083;
    // Steel shelves sit below the exposed upper windows on the east.
    for(let i=0;i<18;i++){
      const z=limit+.204+(3.012-limit)*i/18;
      b(edge,1.382,z,.098,2.191,.092,i%3?walnut:honey);
    }
    b(edge,3.62,center,.135,.069,d-.482,bronze,brass);
    g(edge-.029,3.594,center,.091,.023,d-.59,lamp,1.885);
    for(let i=0;i<21;i++){
      const x=(i-10)*.433;
      b(x,H-.542,(limit+3.447)/2,.117,.303,3.371-limit,i%3===0?walnut:honey);
    }
  }else{
    const colors=[porcelain,ochre,rust,[.571,.144,.062],mist,blue];
    for(let i=0;i<9;i++){
      const z=limit+.519+i*(2.779-limit)/8;
      for(let j=0;j<3;j++)b(side-.053,2.438+j*1.024,z,.119,.995,(2.779-limit)/8-.031,colors[(i+j*2)%6],linen);
    }
    // A continuous material sample rail, including the end return.
    b(side-.086,1.949,(limit+3.12)/2,.183,.079,3.12-limit,walnut);
    for(let k=0;k<15;k++)b(side-.115,2.029,limit+.565+k*(2.432-limit)/14,.144,.328,.244,colors[k%6],k%2?linen:wood);
    b(-side+.31,H-.792,center,.461,.423,d-.587,steel,metal);
    for(let j=0;j<6;j++)b(-side+.31,H-.814,back+1.022+j*(d-2.101)*.2,.493,.468,.049,ink,metal);
  }
  for(let j=0;j<5;j++){
    const z=back+1.393+(d-2.822)*j/4;
    b(0,H-.227,z,w-.314,.162,.241,finance?walnut:steel,finance?wood:metal);
    g(0,H-.56,z,w-1.306,.044,.069,[.911,.973,1],2.88);
    for(const q of [-1,1])c(q*(w/2-.796),H-.538,z,.019,.332,ink);
  }
  S.plan.inside=finance?[-.766,2.611,1.494,-20,-12,77]:[-.491,2.618,1.539,-12,-7,75];
  S.plan.rear=finance?[.058,limit+.621,1.583,45,10,77]:[.029,suite+.603,1.481,78,11,69];
  f.special={
    mezzanine:[-.921,limit-.217,mezz+1.902,219,34,67],
    boardroom:[-.083,suite+.532,1.477,-77,10,72],
    reception:[.006,2.423,1.498,-52,8,72],
    [finance?'vaultdesk':'studio']:[.033,back+3.008,mezz+1.584,finance?65:-65,16,71]
  };
  f.propertyNote=finance?'Client reception · private records · boardroom':'Design studio · model gallery · review tables';
  if(job)closingShift(f,job,K,{axis,suite,dx,span,bx,bz,limit,front});
}

// Meridian's public hall uses unmirrored lease coordinates. The two aisles
// end at opposite sides of the screen. All work stays on the public side.
function closingShift(f,seed,K,{axis,suite,dx,span,bx,bz,limit,front}){
  const {b,cyl,mug,emit}=K,items=[];
  const zones=[
    {id:'meeting',material:'walnut'},
    {id:'desk',material:'walnut'},
    {id:'pantry',material:'stone'},
    {id:'bins',material:'steel'},
    {id:'carpet',material:'carpet'},
    {id:'rug',material:'linen'},
    {id:'pantry-floor',material:'stone'},
    {id:'confidential',material:'felt',restricted:true}
  ];
  const stops=[
    {id:'meeting',u:.60,v:suite},{id:'desk',u:.12,v:1.02},
    {id:'pantry',u:-1.46,v:-1.25},{id:'bins',u:3.70,v:2.67}
  ];
  const story=[
    'The courier collected the last prospectuses. Recycle the public proofs and lift the coffee stain.',
    'The branch manager retired. Clear the sliced cake, ribbon scraps and used plates after the send-off.',
    'Rain leaked through the east windows during a client meeting. Collect damp towels and dry the carpet.'
  ][seed-1];
  f.cleanup={seed,story,zones,items,stops};
  f.special.jobOffice=[-.31,2.81,.95,-12,6,80];
  function tag(id,kind,zone,u,v,y,action,extra={}){
    items.push({id,kind,zone,u,v,y,action,...extra});
  }

  // A compact pantry backed by the stair screen. The top has a real opening,
  // with a stainless bowl below it and a tap projecting over the drain.
  const x=-2.901,z=-1.312;
  b(x,0,z,.496,.105,1.396,ink,metal);
  b(x,.105,z,.548,.544,1.474,walnut);
  for(let j=-1;j<=1;j++){
    const v=z+.493*j;
    b(x+.281,.121,v,.027,.722,.481,j?walnut:navy);
    b(x+.308,.715,v,.028,.028,.176,bronze,brass);
  }
  b(x,.649,z-.289,.546,.203,.893,walnut);
  b(x,.852,z-.244,.604,.054,1.032,porcelain,stone);
  b(x,.852,z+.724,.604,.054,.072,porcelain,stone);
  for(const q of [-1,1])b(x+.246*q,.852,z+.48,.112,.054,.416,porcelain,stone);
  b(x,.648,z+.48,.389,.017,.426,steel,metal);
  for(const q of [-1,1]){
    b(x+.195*q,.665,z+.48,.01,.187,.43,steel,metal);
    b(x,.665,z+.213*q+.48,.38,.187,.01,steel,metal);
  }
  cyl(x,.665,z+.48,.071,.003,ink);
  cyl(x-.243,.906,z+.48,.037,.311,steel);
  b(x-.135,1.192,z+.48,.237,.032,.032,steel,metal);
  cyl(x-.034,1.156,z+.48,.031,.036,steel);
  // Espresso grinder, drip tray, twin spouts and a stack of clean saucers.
  b(x-.066,.906,z-.524,.273,.372,.334,navy,metal);
  b(x+.127,.906,z-.524,.166,.039,.333,steel,metal);
  for(let i=-3;i<=3;i++)b(x+.126,.945,z-.524+i*.038,.136,.005,.014,ink,metal);
  b(x+.126,1.161,z-.524,.159,.122,.345,bronze,brass);
  for(const q of [-1,1])cyl(x+.137,1.118,z-.524+q*.052,.022,.043,steel);
  cyl(x-.071,1.278,z-.524,.182,.116,walnut,china);
  cyl(x-.071,1.394,z-.524,.193,.018,ink);
  for(let i=0;i<3;i++)cyl(x-.131,.906+i*.018,z-.111,.183,.018,paper,china);

  // A white lock on a red enamel panel faces down the aisle. Matching inlay
  // runs behind the three analyst chairs. Neither is a collision barrier.
  const screen=dx-span*.462,privateZ=limit+1.197,red=[.65,.031,.017];
  b(screen-.079,.678,privateZ,.022,.562,.553,red,metal);
  b(screen-.096,.758,privateZ,.013,.224,.286,paper,metal);
  for(const q of [-1,1])b(screen-.096,.982,privateZ+q*.095,.013,.126,.034,paper,metal);
  b(screen-.096,1.108,privateZ,.013,.033,.224,paper,metal);
  b(screen-.105,.825,privateZ,.007,.089,.042,red,metal);
  // The return faces the door so an arriving cleaner sees the stop symbol
  // before reaching the first screen.
  b(screen,1.053,privateZ+.503,.281,.281,.035,red,metal);
  b(screen,1.171,privateZ+.524,.204,.046,.008,paper,metal);
  b(dx,.004,-.696,span,.004,.062,red,linen);
  for(let j=0;j<3;j++){
    const u=dx+(j-1)*(span-.366)/3;
    tag('analyst-'+(j+1),'private desk','confidential',u,privateZ,.769,'avoid');
  }
  tag('folios','sealed records','confidential',-axis,suite,.811,'avoid');

  const [reception,depth]=front,top=.769,table=.777,edge=reception-span/2;
  const main=[.172,.184,.193],gold=[.976,.548,.019],coral=[.86,.074,.041];
  const lagoon=[.017,.373,.38],coffee=[.09,.035,.018],water=[.122,.177,.176];
  // The public hall is carpet tile right up to the pantry. Reserve the
  // meniscus for the actual stone and walnut worktops. Use the rug top at
  // 19 mm above the slab rather than burying a mark under the woven layer.
  function wet(id,kind,zone,u,v,y,w,d,tint,angle=0){
    const carpet=zone==='rug'||zone==='carpet',base=zone==='rug'?navy:main;
    // The deleted meeting-table spill was first in the leak event.
    // Keep later shapes stable in both the item and surface sequences.
    spill(K,u,y,v,w,d,tint,{carpet,base,seed:seed+items.length+(seed===3?1:0),angle});
    if(seed===3&&K.films)K.films.at(-1).phaseIndex=K.films.length;
    tag(id,kind,zone,u,v,y,'wipe');
  }
  function cup(id,zone,u,v,y,color){
    mug(u,y,v,color);
    tag(id,'cup',zone,u,v,y,'return',{destination:'pantry',fragile:true});
  }
  function handout(id,zone,u,v,y,a=0){
    const line=(q,h,w,d,c)=>b(u+sin(a)*q,y+h,v+cos(a)*q,w,.002,d,c,linen,a);
    b(u,y,v,.187,.004,.267,paper,linen,a);
    line(-.082,.004,.15,.04,lagoon);
    for(let i=0;i<4;i++)line(-.034+i*.028,.004,i===3?.075:.142,.007,steel);
    tag(id,'public handout',zone,u,v,y,'recycle',{destination:'bins'});
  }
  function napkin(id,zone,u,v,y,a=0,damp=false){
    const c=damp?mist:paper;
    emit('inSeat',u,y,v,.213,.021,.163,c,linen,a);
    emit('inSeat',u-.011,y+.021,v,.193,.019,.149,damp?shade(c,.68):c,linen,a+.11);
    tag(id,damp?'wet towel':'used napkin',zone,u,v,y,damp?'return':'discard',{destination:damp?'pantry':'bins'});
  }
  function carton(id,zone,u,v,y,open){
    const w=.485,d=.357,h=.288,kraft=[.58,.312,.126];
    b(u,y,v,w,.024,d,kraft,linen);
    for(const q of [-1,1]){
      b(u+q*(w-.022)/2,y+.024,v,.022,h-.024,d,kraft,linen);
      b(u,y+.024,v+q*(d-.022)/2,w-.044,h-.024,.022,kraft,linen);
      b(u,y+.079,v+q*(d+.002)/2,.212,.109,.002,paper,linen);
      b(u-.016,y+.106,v+q*(d+.006)/2,.136,.042,.002,lagoon,linen);
    }
    b(u-(w+.002)/2,y+.136,v,.002,.073,.179,lagoon,linen);
    if(open){
      for(let i=0;i<6;i++){
        const z=v+(i-2.5)*.05,t=.283+.032*((i*5)%4);
        b(u,y+.024,z,.389,t,.039,i%2?lagoon:shade(honey,1.5),linen);
        b(u,y+.024+t,z,.364,.011,.027,paper,linen);
      }
      for(const q of [-1,1])slope(K,u+q*w/2,y+h,v,.344,.152,.151,.009,kraft,q*PI/2);
    }else{
      b(u,y+h,v,w,.022,d,kraft,linen);
      b(u,y+h+.022,v,.057,.002,d,lagoon,linen);
    }
    tag(id,open?'public prospectuses':'empty mailing carton',zone,u,v,y,'recycle',{destination:'bins'});
  }
  function gift(u,v,y,w,color){
    b(u,y,v,w,w*.57,w*.87,color,linen);
    b(u,y+w*.57,v,w+.018,w*.11,w*.87+.018,color,linen);
    b(u,y+w*.68,v,w*.148,.006,w*.87+.018,gold,brass);
    b(u,y+w*.686,v,w+.018,.005,w*.137,gold,brass);
    for(const q of [-1,1]){
      b(u+w*q*.506,y,v,.004,w*.57,w*.137,gold,brass);
      b(u,y,v+w*q*.439,w*.148,w*.57,.004,gold,brass);
      emit('ring',u+q*w*.124,y+w*.686+.005,v,.248*w,.188*w,.056*w,gold,brass,.32);
    }
  }
  function plate(id,zone,u,v,y){
    emit('inDish',u,y,v,.209,.035,.209,paper,china);
    for(const [a,d] of [[-.034,-.019],[.019,.013],[-.01,.047],[.029,-.037]])
      b(u+a,y+.0095,v+d,.018,.011,.012,ochre,linen,.32);
    tag(id,'cake plate',zone,u,v,y,'return',{destination:'pantry',fragile:true});
  }
  function ribbons(u,v,y,a,count){
    for(let i=0;i<count;i++){
      const t=i*2.413,r=a*(.37+.61*((5*i)%11)/10);
      b(u+r*cos(t),y+.001,v+r*sin(t)*.65,.019,.003,.059,[coral,lagoon,gold,paper][i%4],linen,t);
    }
  }
  function bucket(id,zone,u,v,y,s){
    emit('inPot',u,y,v,.385*s,.326*s,.385*s,lagoon,china);
    cyl(u,y+.23*s,v,.288*s,.006,water,china);
    for(const q of [-1,1])b(u+q*.178*s,y+.268*s,v,.019*s,.179*s,.019*s,steel,metal);
    b(u,y+.447*s,v,.375*s,.021*s,.021*s,steel,metal);
    b(u,y+.443*s,v,.142*s,.032*s,.032*s,ink,metal);
    tag(id,'rain bucket',zone,u,v,y,'return',{destination:'pantry'});
  }

  // A thin stone plinth covers the splash zone between the counter
  // toe and the carpet. Its near edge ends short of the rug and pot.
  const hardX=x+.714;
  b(hardX,0,z,.789,.009,1.392,[.258,.26,.235],stone);
  if(seed===1){
    // Outgoing packs at check-in, public proofs scattered back from the
    // desk to the paper slot. No records leave the locked side.
    const u=edge+.298;
    carton('mail-base','desk',u,depth+.204,top,false);
    carton('mail-top','desk',u,depth+.204,top+.312,true);
    carton('spare','desk',u+.572,depth+.191,top,false);
    cup('late-cup','desk',u+.394,depth-.206,top,mist);
    handout('receipt','desk',u,depth-.193,top,.27);
    const pile=axis-.977;
    carton('public-mail','meeting',pile,suite-.266,table,true);
    carton('second-mail','meeting',axis-.361,suite+.283,table,false);
    carton('third-mail','meeting',axis-.361,suite+.283,table+.312,false);
    handout('report','meeting',pile,suite+.311,table,-.26);
    handout('proof','meeting',axis-.36,suite-.277,table,.27);
    cup('espresso','meeting',axis+.24,suite+.212,table,mist);
    wet('table-ring','coffee','meeting',axis+.219,suite-.259,table,.377,.281,coffee,-.38);
    wet('carafe','coffee','pantry-floor',hardX,z-.167,.009,.493,.577,coffee,-.17);
    wet('grounds','coffee','pantry',x+.106,z+.026,.906,.235,.253,coffee);
    wet('coffee','soaked coffee','carpet',.821,1.32,0,.782,.836,[.046,.031,.027],-.34);
    for(const [i,[a,t,r]] of [[.81,.808,.24],[1.135,1.052,-.24],[1.24,1.572,.51],
      [.94,1.775,-.28],[1.342,1.967,.44],[.628,1.961,-.62]].entries())
      handout('flyer-'+i,'carpet',a,t,0,r);
    handout('overflow','bins',bx,bz+.233,.816,.037);
  }else if(seed===2){
    // A leaving gift anchors the balloon strings. Cake layers stop at the
    // cut corner so the portion on the small plate has a visible source.
    gift(edge+.321,depth-.091,top,.41,lagoon);
    gift(edge+.752,depth+.232,top,.269,coral);
    balloons(K,edge+.321,depth-.091,top+.41*.686+.005);
    plate('dessert','desk',edge+.285,depth+.301,top);
    napkin('tissue','desk',edge+.822,depth-.184,top,.64);
    const u=axis-.832,t=suite;
    b(u,table,t,.672,.025,.807,porcelain,china);
    for(const [dx,dz,w,d] of [[0,-.116,.535,.396],[.104,.198,.327,.232]]){
      for(const [y,h,c] of [[.025,.072,honey],[.097,.037,paper],[.134,.068,honey],[.202,.038,paper]])
        b(u+dx,table+y,t+dz,w,h,d,c,linen);
    }
    for(const [a,d] of [[-.2,-.233],[.19,-.233],[.18,.203],[-.17,.007],[.018,-.195]]){
      cyl(u+a,table+.24,t+d,.066,.031,coral,china);
      cyl(u+a,table+.271,t+d,.025,.063,paper,linen);
    }
    tag('leaving-cake','sliced cake','meeting',u,t,table,'discard',{destination:'bins'});
    gift(axis+.291,suite-.271,table,.32,coral);
    gift(axis+.731,suite-.302,table,.241,lagoon);
    balloons(K,axis+.291,suite-.271,table+.32*.686+.005);
    plate('crumbs','meeting',axis-.271,suite+.276,table);
    napkin('paper','meeting',axis+.18,suite+.307,table,-.31);
    wet('tea','tea','meeting',axis-.239,suite-.269,table,.327,.29,[.27,.096,.027],.12);
    wet('soda','spilt punch','pantry-floor',hardX,z+.181,.009,.465,.542,[.279,.062,.038],.22);
    plate('pantry-plate','pantry',x+.102,z-.052,.906);
    wet('juice','soaked juice','carpet',.728,.878,0,.82,.783,[.079,.044,.031],.62);
    ribbons(.805,1.866,0,.426,23);ribbons(.846,.307,0,.313,13);
    ribbons(axis-.901,suite+.982,.019,.374,17);
    tag('cuttings','ribbon scraps','carpet',.805,1.866,0,'discard',{destination:'bins'});
    napkin('napkin','carpet',.702,1.769,0,-.31);
    napkin('leftovers','bins',bx,bz-.233,.816,.54);
  }else{
    // The meeting chairs are pulled back from the leaking side of the
    // glazing. Towels protect the electronics, two pails catch the drips.
    sign(K,1.126,.869,0,-.609);
    bucket('hall-pail','carpet',1.112,-.026,0,1.088);
    bucket('meeting-pail','meeting',axis-.971,suite-.238,table,.936);
    // The unused chairs are pushed to the dry end. Drape the
    // absorbent blue runner down the exposed end of the meeting table.
    const end=axis-2.691/2;
    b(end+.042,table,suite+.161,.084,.012,.393,lagoon,linen);
    b(end-.007,.241,suite+.161,.014,table+.012-.241,.393,lagoon,linen);
    for(const dz of [.039,.082])b(end-.015,.241+dz,suite+.161,.002,.018,.393,paper,linen);
    tag('runner','wet runner','meeting',end-.007,suite+.161,.241,'return',{destination:'pantry'});
    for(let i=0;i<3;i++){
      napkin('linen-'+i,'meeting',axis-.45+i*.025,suite-.328,table+.04*i,.17*i,true);
      napkin('rag-'+i,'desk',edge+.389,depth+.143,top+.04*i,-.15*i,true);
    }
    wet('splash','rainwater','desk',edge+.635,depth-.212,top,.608,.321,water,-.043);
    wet('soaked','wet carpet','carpet',.652,1.485,0,1.76,1.211,shade(main,.287),-.55);
    wet('drip','wet carpet','carpet',.291,.536,0,.816,.85,shade(main,.468),-.26);
    wet('wick','wet carpet','rug',axis-.951,suite+.913,.019,1.22,1.033,shade(navy,.235),.176);
    wet('mop','rainwater','pantry-floor',hardX,z+.064,.009,.623,.991,water,.06);
    wet('counter','rainwater','pantry',x+.089,z+.013,.906,.269,.294,water);
    napkin('soaked-cloth','rug',axis-.374,suite+1.315,.019,.26,true);
    napkin('discarded','bins',bx,bz-.233,.816,.24);
  }
}

// Slanted, closed strips share a single profile per thickness ratio. The
// same primitive serves a folded carton flap, a sign and taut ribbons.
function slope(K,u,y,v,w,h,d,t,col,angle=0,mat=linen){
  const key='inFold'+Math.round(t/d*100000);
  if(!MESH[key]){
    const p=[];
    for(let i=0;i<8;i++){
      const a=i&2?1:0;
      p.push([i&1?.5:-.5,a,a+(i&4?.5:-.5)*t/d]);
    }
    const faces=[[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2],[0,1,5,4]].map(ids=>{
      const P=ids.map(i=>p[i]),[a,b,c]=P;
      const l=b.map((q,j)=>q-a[j]),r=c.map((q,j)=>q-a[j]);
      const n=l.map((_,j)=>l[(j+1)%3]*r[(j+2)%3]-l[(j+2)%3]*r[(j+1)%3]);
      return {P,N:Array(4).fill(n.map(q=>q/Math.hypot(...n)))};
    });
    lay(key,faces);
  }
  K.emit(key,u,y,v,w,h,d,col,mat,angle);
}

function sign(K,x,z,y,a){
  const yellow=[.968,.534,.018],s=sin(a),c=cos(a),h=.824,d=.244;
  for(const q of [-1,1]){
    const strip=(depth,y0,Y,w,t,tone)=>{
      const off=q*(depth+d*(1-y0/h));
      slope(K,x+off*s,y+y0,z+off*c,w,Y-y0,d*(Y-y0)/h,t,tone,q>0?a+PI:a,metal);
    };
    strip(0,0,h,.423,.024,yellow);
    strip(.014,.098,.158,.354,.004,ink);
    strip(.014,.203,.266,.062,.004,ink);
    strip(.014,.307,.563,.062,.004,ink);
    strip(.014,.642,.708,.354,.004,ink);
  }
  K.b(x,y+h,z,.455,.042,.061,ink,metal,a);
  for(const q of [-1,1])K.b(x+q*.111*c,y+h+.042,z-q*.111*s,.048,.072,.045,yellow,metal,a);
  K.b(x,y+h+.114,z,.27,.038,.045,yellow,metal,a);
}

function balloons(K,x,z,y){
  const key='inFarewellBalloon';
  if(!MESH[key]){
    const faces=[],p=(a,t)=>[sin(a)*.5*sin(t)*(1-.24*cos(t)),(1-cos(t))/2,cos(a)*.5*sin(t)*(1-.24*cos(t))];
    const N=(a,t)=>[sin(a)*sin(t),-cos(t),cos(a)*sin(t)];
    for(let j=0;j<10;j++)for(let i=0;i<16;i++){
      const a=i*PI/8,b=(i+1)*PI/8,t=j*PI/10,k=(j+1)*PI/10;
      const P=[p(a,t),p(b,t),p(b,k),p(a,k)],normals=[N(a,t),N(b,t),N(b,k),N(a,k)];
      if(j===0)P[1]=P[2];
      if(j===9)P[2]=P[3];
      if(j===0)normals[1]=normals[2];
      faces.push({P,N:normals});
    }
    lay(key,faces);
  }
  for(const [du,dv,h,w,tone] of [[-.333,.029,.63,.36,[.82,.066,.036]],[.31,.041,.693,.382,[.026,.393,.432]],[.03,-.129,.977,.414,[.96,.548,.082]]]){
    slope(K,x,y,z,.007,h,Math.hypot(du,dv),.007,paper,Math.atan2(du,dv));
    K.emit(key,x+du,y+h,z+dv,w,w*1.206,w,tone,china);
  }
}
