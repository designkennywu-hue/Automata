// Lock watch. The low sweep, paired lock schematic and chart, recessed keys,
// sprung chair and microphone follow reference photos of the workstations at
// https://www.vnf.fr/vnf/app/uploads/2024/10/Mise-en-service-de-la-teleconduite-sur-lOise-2-1.jpg
// https://www.ad.nl/gouda/renovatie-julianasluis-gaat-nog-wel-even-duren-zuid-holland-heeft-te-weinig-geld~a2ed654b6/
// https://careers.recruiteecdn.com/image/upload/q_auto%2Cf_auto%2Cw_1920%2Cc_limit/production/images/E-g/hmSSGlqyytZt.jpeg
// Local metres from the chair centreline. Facing +v, port is positive x.
// The instruments are static props. The relief chart uses our own waterway.
import {MESH,lay} from '../meshes.js';
import {quad,tube,box,skin} from './under-base.js';
import {mid,half,ISLES,LOCK} from './under-plan.js';
import {metal,linen,glow,wood} from './room-kit.js';

const {PI,sin,cos,abs,sign,pow,hypot}=Math, tau=2*PI;
const finishes={
  Hull:[[.047,.123,.13],metal],Iron:[[.013,.021,.023],metal],
  Steel:[[.296,.366,.377],metal],Seat:[[.096,.183,.199],linen],
  Rubber:[[.016,.022,.027],linen],Alloy:[[.332,.375,.379],metal],Key:[[.137,.219,.223],metal],
  Teak:[[.388,.167,.056],wood],Sheet:[[.827,.768,.594],linen],
  Ochre:[[.875,.272,.032],metal],Sea:[[.012,.11,.154],glow],
  Mint:[[.07,.846,.697],glow],Amber:[[1,.415,.029],glow],
  White:[[.563,.829,.847],glow],Red:[[.719,.021,.009],glow]
};
const rect=(F,x,y,z,w,h,d)=>box(F,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);
const loop=(n,p)=>Array.from({length:n+1},(_,i)=>p(i*tau/n));
// Printed matter has no hidden thickness. At grazing angles the slivers
// from fully extruded strokes would cover the page several times.
function ink(F,x,y,z,w,d){
  quad(F,[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],[0,1,0]);
}
function turning(F,x,z,rows,n=12){
  skin(F,rows.map(([y,r])=>loop(n,t=>[x+r*sin(t),y,z+r*cos(t)]).slice(1)),rows.map(([y])=>[x,y,z]));
}
function chair({Iron,Seat,Steel,Ochre,Hull}){
  // Sliding pedestal at the aft stop. The carriage runs another 0.33 m
  // forward, bringing the sticks within reach. Foot ring clears both rails.
  const z=1.25;
  for(const s of [-1,1]){
    rect(Iron,s*.157,0,z,.095,.016,.84);
    for(const t of [-1,1]){
      rect(Steel,s*.157+.029*t,.016,z,.023,.021,.833);
      rect(Hull,s*.157,.016,z+t*.408,.041,.022,.022);
    }
    rect(Hull,s*.157,.037,z,.098,.022,.46);
  }
  rect(Iron,0,.059,z,.386,.024,.406);
  turning(Iron,0,z,[[.083,.168],[.101,.168],[.122,.115],[.158,.09],[.305,.09],[.312,.062]],20);
  tube(Steel,[[.13,.378,z+.163],[.251,.328,z+.175],[.262,.324,z+.185]],.011,7);
  tube(Ochre,[[.261,.325,z+.182],[.307,.317,z+.193]],.024,9);
  turning(Steel,0,z,[[.31,.06],[.352,.06],[.353,.101],[.372,.122],[.392,.122]],16);
  tube(Steel,loop(26,t=>[.304*sin(t),.184,z+.304*cos(t)]),.015,8,true);
  for(const s of [-1,1]){
    for(const d of [-1,1])tube(Iron,[[s*.046,.139,z+d*.046],[s*.216,.184,z+d*.216]],.018,7);
    tube(Steel,[[0,.39,z],[s*.284,.402,z],[s*.315,.43,z],[s*.315,.665,z+.055]],.021,9);
    rect(Iron,s*.315,.647,z+.057,.094,.055,.346);
    rect(Seat,s*.315,.701,z+.057,.099,.028,.352);
    tube(Iron,[[s*.15,.382,z],[s*.158,.393,z-.264],[s*.16,.495,z-.282],[s*.15,.883,z-.32]],.029,10);
    rect(Steel,s*.091,.977,z-.285,.023,.14,.023);
  }
  // Superellipse sections give a rounded bolster without box corners.
  const soft=t=>sign(t)*pow(abs(t),.46);
  function pad(rows){
    const rings=rows.map(([y,w,d,v])=>loop(20,t=>[w*soft(sin(t)),y,z+v+d*soft(cos(t))]).slice(0,-1));
    skin(Seat,rings,rows.map(([y,,,v])=>[0,y,z+v]));
    tube(Ochre,[...rings[2],rings[2][0]],.0036,4,true);
  }
  pad([[.373,.002,.002,.018],[.379,.225,.223,.019],[.425,.267,.258,.022],[.481,.263,.251,.024],[.499,.198,.219,.028],[.501,.002,.002,.03]]);
  pad([[.451,.003,.002,-.207],[.499,.226,.079,-.187],[.614,.242,.085,-.187],[.827,.236,.063,-.236],[.969,.26,.074,-.255],[1.014,.217,.066,-.26],[1.018,.002,.002,-.26]]);
  pad([[1.088,.002,.002,-.27],[1.096,.141,.054,-.259],[1.156,.16,.076,-.259],[1.221,.145,.064,-.27],[1.237,.002,.002,-.27]]);
}
function furniture({Hull,Iron,Steel,Teak,Sheet,Ochre,Mint}){
  // Splayed toe space. The central desk edge bows toward the canal to
  // keep the controls within reach without closing the knee space.
  const front=x=>2.01+.108*Math.max(0,1-(x/1.34)**2);
  function edge(F,y,Y){
    const p=(x,h)=>[x,h,front(x)];
    for(let i=0;i<20;i++){
      const x=-2.48+.248*i,X=x+.248;
      quad(F,[p(x,y),p(X,y),p(X,Y),p(x,Y)],[0,0,-1]);
      const h=y===.64?y:Y;
      if(y===.64||Y===.752)quad(F,[p(x,h),p(X,h),[X,h,3.233],[x,h,3.233]],[0,h===y?-1:1,0]);
    }
    for(const x of [-2.48,2.48])quad(F,[p(x,y),p(x,Y),[x,Y,3.233],[x,y,3.233]],[x,0,0]);
    quad(F,[[-2.48,y,3.233],[2.48,y,3.233],[2.48,Y,3.233],[-2.48,Y,3.233]],[0,0,1]);
  }
  edge(Hull,.64,.688); edge(Iron,.688,.71); edge(Teak,.71,.752);
  rect(Hull,0,.014,3.021,4.75,.626,.287);
  rect(Iron,0,.752,3.161,4.88,.095,.131);
  rect(Steel,0,.846,3.166,4.916,.013,.144);
  for(const s of [-1,1]){
    rect(Iron,s*1.736,0,2.586,1.235,.086,.886);
    rect(Hull,s*1.736,.077,2.52,1.343,.563,.911);
    for(const x of [1.406,2.066]){
      for(let j=0;j<(x<1.5?3:1);j++){
        const h=x<1.5?.178:.534,y=.093+j*h;
        rect(Iron,s*x,y,2.061,.648,h-.006,.019);
        rect(Hull,s*x,y+.007,2.047,.629,h-.023,.015);
        rect(Steel,s*x,y+h-.067,2.033,.206,.024,.021);
        rect(Sheet,s*x+.216,y+h-.054,2.038,.114,.027,.005);
      }
    }
    for(let i=0;i<9;i++)rect(Iron,s*2.067,.158+.022*i,2.036,.454,.011,.008);
    rect(Ochre,s*2.067,.409,2.035,.41,.032,.009);
    rect(Mint,s*1.94,.475,2.035,.025,.02,.01);
  }
}

function repeater(f,s){
  const {Hull,Iron,Steel,Sea,Amber,White,Mint,Red}=f;
  const x=s*.637,z=2.654,a=s*.333,C=cos(a),S=sin(a);
  const p=(u,y,d)=>[x+C*u+S*d,1.055+y,z+C*d-S*u];
  const face=(F,u,y,w,h,d)=>quad(F,[p(u-w/2,y-h/2,d),p(u+w/2,y-h/2,d),
    p(u+w/2,y+h/2,d),p(u-w/2,y+h/2,d)],[-S,0,-C]);
  const panel=(F,u,y,w,h,d,D)=>{
    face(F,u,y,w,h,d);
    quad(F,[p(u-w/2,y-h/2,D),p(u+w/2,y-h/2,D),p(u+w/2,y+h/2,D),p(u-w/2,y+h/2,D)],[S,0,C]);
    for(const q of [-1,1]){
      const U=u+q*w/2,Y=y+q*h/2;
      quad(F,[p(U,y-h/2,d),p(U,y+h/2,d),p(U,y+h/2,D),p(U,y-h/2,D)],[C*q,0,-S*q]);
      quad(F,[p(u-w/2,Y,d),p(u+w/2,Y,d),p(u+w/2,Y,D),p(u-w/2,Y,D)],[0,q,0]);
    }
  };
  panel(Iron,0,-.293,.365,.02,-.087,.201);
  panel(Steel,0,-.183,.081,.206,.088,.152);
  panel(Hull,0,0,.338,.226,.051,.121);
  panel(Iron,0,0,.672,.392,0,.057);
  panel(Sea,0,0,.624,.341,-.008,.001);
  for(let i=0;i<4;i++)face(i===0?Mint:Steel,.194+i*.029,-.183,.012,.006,-.004);
  tube(Iron,[p(.029,-.092,.103),p(.022,-.22,.081),p(.048,-.286,.189),p(.048,-.301,.267),
    [x+.056,.761,2.998],[x+.058,.781,3.103]],.007,7);
  // Draw the two screens as thin grouped strokes, without a separate
  // texture, material or submission for each icon or graduation.
  const line=(F,u,y,U,Y,w,d=-.013)=>{
    const r=w/(2*hypot(U-u,Y-y)),i=(Y-y)*r,j=(u-U)*r;
    quad(F,[p(u+i,y+j,d),p(U+i,Y+j,d),p(U-i,Y-j,d),p(u-i,y-j,d)],[-S,0,-C]);
  };
  const digit=(u,y,n,F=White)=>{
    const segments=[[-1,2,1,2],[1,2,1,0],[1,0,1,-2],[-1,-2,1,-2],[-1,-2,-1,0],[-1,0,-1,2],[-1,0,1,0]];
    for(const [i,[l,t,r,b]] of segments.entries())if([63,6,91,79,102,109,125,7,127,111][n]&(1<<i))
      line(F,u-l*.006,y+t*.006,u-r*.006,y+b*.006,.0031,-.016);
  };
  face(Mint,0,.14,.594,.002,-.01);
  for(let i=0;i<4;i++)face(i===2?Amber:White,.279-.044*i,.154,.037,.006,-.011);
  if(s>0){
    // Canal profile in plan. Its wider stage, pair of islands, lock at
    // the upstream end, and approaches use the coordinates of this map.
    const X=u=>.048-(u-21)*.000591,Y=v=>-.005+(v-620)*.000305;
    const pt=(v,t)=>p(X(mid(v)+t*half(v)),Y(v),-.012);
    for(let v=200;v<LOCK;v+=8){
      const V=Math.min(v+8,LOCK);
      quad(Mint,[pt(v,-1),pt(V,-1),pt(V,1),pt(v,1)],[-S,0,-C]);
    }
    for(const i of ISLES)face(Iron,X(i.u),Y(i.v),.012,.008,-.015);
    for(const v of [430,722,845,943]){
      const b=X(mid(v)),y=Y(v);
      line(White,b-.07,y-.009,b+.072,y+.007,.003,-.016);
    }
    for(const v of [345,514,803,985]){
      const x=X(mid(v)),y=Y(v);
      face(Iron,x,y,.008,.022,-.016);
      face(Amber,x,y+.006,.005,.007,-.018);
      line(Amber,x-.01,y,x-.094,y+.019,.002,-.017);
      face(White,x-.115,y+.019,.036,.005,-.018);
    }
    for(let i=0;i<7;i++){
      face(i===4?Amber:Mint,-.194,.094-i*.037,.012,.013,-.011);
      face(White,-.242,.096-i*.037,.057-i%3*.009,.006,-.011);
      face(Steel,-.226,.086-i*.037,.026,.003,-.011);
    }
    digit(.267,.099,0);digit(.246,.099,7); // Same lock number as the fascia.
    for(let j=0;j<19;j++)face(White,.276,-.139+j*.012,j%3===0?.028:.011,.002,-.011);
    face(Amber,.235,.043,.028,.009,-.012);
  }else{
    // Vessel, opposed gate leaves, signal boards and upstream and
    // downstream gauge scales. Warm digits correspond to the low side.
    face(Iron,0,.032,.37,.119,-.011);
    face(Mint,0,.035,.286,.073,-.014);
    for(const q of [-1,1]){
      const h=q>0?.184:.071;
      face(White,q*.247,-.01,.003,.229,-.011);
      face(q>0?Mint:Amber,q*.216,-.123+h/2,.031,h,-.014);
      for(let j=0;j<15;j++)face(White,q*.269,.099-j*.015,j%2===0?.031:.017,.003,-.013);
      for(const t of [-1,1]){
        line(White,q*.14,.035+t*.043,q*.117,.035+t*.002,.009,-.017);
        face(q*t>0?Amber:Red,q*.152,.035+t*.081,.013,.013,-.014);
      }
      digit(q*.119+.016,-.092,q>0?2:0,q>0?White:Amber);
      digit(q*.119,-.092,q>0?4:9,q>0?White:Amber);
      face(White,q*.11,-.128,.097,.004,-.014);
    }
    face(Hull,0,.035,.162,.046,-.017);
    face(White,.052,.035,.035,.034,-.02);
    for(let i=0;i<4;i++)face(Amber,.015-i*.025,.035,.019,.027,-.02);
    for(let i=0;i<3;i++)face(i===1?Mint:Steel,0,.015-i*.03-.085,.032,.011,-.015);
  }
}

function controls({Hull,Steel,Iron,Seat,Mint,Amber,Red,White,Ochre,Sea}){
  // Recessed mechanical keyboard. Keep the caps on their own deck,
  // away from the lever boots and the radio cradle.
  rect(Iron,0,.752,2.242,.415,.019,.153);
  for(let j=0;j<6;j++){
    const n=j===0?10:17,step=.0225;
    for(let i=0;i<n;i++){
      const shift=(j%3-1)*.003,wide=!j&&i===4;
      const x=shift+step*(i-8+(wide?3.5:!j&&i>4?7:0)),z=2.185+j*.022;
      rect(i===16?Ochre:!i||j===5||wide?Steel:Seat,x,.771,z,wide?.177:.019,.009,.018);
    }
  }
  rect(Hull,0,.752,2.576,.489,.074,.343);
  rect(Iron,0,.826,2.574,.461,.004,.312);
  for(const q of [-1,1]){
    // Stalk on a ribbed gaiter with a thumb switch and dual gate lamps.
    const x=q*.398,z=2.27;
    rect(Iron,x,.752,z,.18,.03,.174);
    turning(Seat,x,z,Array.from({length:9},(_,i)=>[.782+.009*i,.062-.004*i-(i%2)*.01]),12);
    turning(Steel,x,z,[[.853,.017],[.906,.017],[.909,.027]],12);
    turning(Iron,x,z,[[.908,.028],[.92,.034],[.947,.028],[.981,.036],[.99,.027],[.989,.002]],12);
    turning(q>0?Amber:Mint,x,z,[[.989,.018],[.997,.014],[.998,.001]],10);
    for(let i=0;i<5;i++){
      rect(Steel,x-q*.075,.782,z+.024*(i-2),.013,.004,.003);
      rect(White,q*(.156+.013*i),.83,2.646,.006,.004,.04-.004*i);
    }
    for(let j=0;j<3;j++){
      rect(j===0?Red:j===1?Amber:Mint,q*.187,.83,2.46+.05*j,.052,.014,.034);
      rect(Steel,q*.129,.83,2.46+.05*j,.033,.003,.006);
    }
    rect(Iron,q*.749,.752,2.225,.301,.027,.19);
    for(let j=0;j<3;j++)for(let i=0;i<6;i++)
      rect(j?i===4?Amber:j===2?Seat:Steel:i%3===0?Mint:Seat,q*(.643+i*.042),.779,2.177+j*.05,.035,.016,.04);
  }
  // Low central repeater below the seated sight line.
  turning(Steel,0,2.575,[[.83,.087],[.845,.087],[.85,.08],[.851,.002]],28);
  turning(Sea,0,2.575,[[.85,.076],[.853,.076],[.854,.001]],28);
  for(let i=-12;i<=12;i++){
    const a=i*PI/15,r=i%3===0?.052:.061;
    tube(i<-9||i>9?Red:White,[[sin(a)*r,.856,2.575+cos(a)*r],[sin(a)*.069,.856,2.575+cos(a)*.069]],.0014,4);
  }
  tube(Amber,[[-.012,.858,2.568],[.048,.858,2.603]],.003,5);
  // Low industrial gooseneck with an amber call band.
  turning(Iron,.231,2.356,[[.752,.034],[.776,.034],[.794,.014]],12);
  const arc=[];
  for(let i=0;i<=12;i++){
    const t=i/12;
    arc.push([.231-.072*t*t,.791+.27*t-.077*t*t,2.356-.298*t*t]);
  }
  tube(Iron,arc,.008,8);
  tube(Steel,[arc.at(-1),[.146,.989,2.011]],.014,10);
  tube(Amber,[[.154,.986,2.041],[.152,.987,2.034]],.015,9);
  rect(Iron,.146,.978,2.01,.021,.022,.019);
}
function radio({Hull,Steel,Iron,Seat,White,Mint,Amber,Ochre,Sea,Red}){
  const x=1.359;
  rect(Hull,x,.752,2.57,.571,.025,.276);
  rect(Hull,x,.777,2.575,.536,.204,.241);
  rect(Iron,x,.786,2.449,.517,.182,.024);
  rect(Sea,x-.031,.846,2.432,.202,.099,.019);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)
    rect(j===3?Ochre:Seat,x+.113+i*.032,.827+j*.032,2.429,.028,.027,.019);
  // Two large VHF channel numerals in a recessed window.
  for(const [dx,dy,w,h] of [[.019,0,.007,.054],[-.04,.025,.032,.006],[-.04,0,.032,.006],[-.04,-.025,.032,.006],
    [-.021,0,.006,.055],[-.059,-.013,.006,.029]])rect(Mint,x+dx,.896+dy-h/2,2.42,w,h,.006);
  for(let i=0;i<4;i++)rect(Amber,x+.05,.859+i*.018,2.42,.012,.012,.006);
  for(let i=0;i<6;i++)rect(Steel,x-.101+i*.03,.803,2.43,.024,.022,.021);
  for(const [dx,r,F] of [[-.191,.04,Steel],[.226,.025,Iron]]){
    for(const [a,R,out] of [[2.437,r+.008,Seat],[2.424,r,F],[2.4,r-.009,Iron]]){
      const ring=loop(18,t=>[x+dx+sin(t)*R,.89+cos(t)*R,a]);
      tube(out,ring,.0037,5,true);
      const front=ring.map(q=>[q[0],q[1],q[2]-.022]),o=[x+dx,.89,a-.022];
      for(let j=0;j<18;j++){
        const [u,v]=front[j];
        quad(out,[ring[j],ring[j+1],front[j+1],front[j]],[u-x-dx,v-.89,0]);
        quad(out,[front[j+1],front[j],o,o],[0,0,-1]);
      }
    }
    rect(White,x+dx-.008,.89,2.374,.003,.014,.009);
  }
  // Side cradle, palm microphone, lanyard and nine turns of coiled lead.
  rect(Hull,x+.312,.784,2.576,.108,.123,.168);
  rect(Iron,x+.322,.818,2.492,.091,.138,.07);
  for(let i=0;i<7;i++)rect(Steel,x+.322,.888+i*.008,2.455,.066,.003,.006);
  rect(Ochre,x+.37,.858,2.488,.011,.058,.021);
  const flex=[[x+.323,.825,2.478],[x+.316,.779,2.406]];
  for(let i=0;i<=72;i++)flex.push([x+.307-.243*i/72,.769+.01*cos(i*tau/8),2.342+.01*sin(i*tau/8)]);
  flex.push([x+.053,.785,2.387],[x+.052,.811,2.434]);
  tube(Iron,flex,.0041,4);
  // Pair of guarded selectors in the immediate foreground.
  for(const q of [-1,1]){
    const u=x+q*.099;
    rect(Seat,u,.752,2.183,.148,.048,.165);
    for(const v of [-1,1])rect(Steel,u+v*.054,.8,2.183,.009,.04,.141);
    rect(Iron,u,.8,2.183,.064,.011,.125);
    tube(Steel,[[u,.811,2.183],[u,.881,2.183+.046*q]],.009,8);
    tube(q>0?Red:Mint,[[u-.036,.879,2.183+.046*q],[u+.036,.879,2.183+.046*q]],.016,9);
  }
}

function journal({Sheet,Iron,Seat,Ochre,Steel,Hull,Teak,White,Mint},coarse){
  const x=-1.34;
  rect(Seat,x,.752,2.265,.478,.019,.329);
  for(const s of [-1,1]){
    const X=x+s*.116;
    rect(Sheet,X,.771,2.268,.216,.021,.311);
    // A spread of ruled watch records and the blank slips below the
    // latest entry. Leave the next shift a clean set of rows.
    ink(Ochre,X,.793,2.389,.177,.008);
    for(let j=0;j<13;j++){
      const z=2.373-j*.019;
      ink(Seat,X,.793,z,.188,.0019);
      if(s>0||j<7)for(let i=0;i<3;i++){
        const w=.012+((j*11+i*3)%7)*.005;
        ink(Iron,X+.082-i*.061-w*.5,.793,z-.009,w,.003);
      }
    }
    for(let j=0;j<2;j++)ink(Seat,X-.028+j*.061,.794,2.259,.0013,.236);
    ink(Steel,X,.793,2.409,.094,.009);
  }
  for(let i=0;i<14;i++)tube(Steel,loop(9,t=>[x+.015*sin(t),.787+.018*cos(t),2.136+i*.02]),.00185,5,true);
  tube(Hull,[[x+.119,.799,2.152],[x-.005,.8,2.222]],.0052,8);
  tube(Ochre,[[x+.118,.799,2.153],[x+.132,.799,2.144]],t=>.0051-.004*t,8);
  // Equipment records in a weighted slotted rack at the window.
  rect(coarse.Iron,-1.559,.752,2.887,.827,.028,.33);
  for(const u of [-1.963,-1.414,-1.155])rect(coarse.Steel,u,.78,2.887,.016,.191,.326);
  let X=-1.948;
  for(let i=0;i<11;i++){
    if(i===8)X=-1.399;
    const y=.283+sin(i*9)*.037,w=i<8?.063:.072;
    rect([Hull,Teak,coarse.Seat,coarse.Iron,Teak][i%5],X+w/2,.78,2.876,w,y,.27);
    rect(Sheet,X+w/2,.78+y-.107,2.739,w-.016,.085,.006);
    for(let j=0;j<3;j++)rect(Seat,X+w/2,.78+y-.065+.011*j,2.735,w-.022-j*.007,.003,.003);
    rect(Iron,X+w/2,.827,2.74,.022,.022,.004);
    X+=w+.003;
  }
  // Rubber-lined steel service tray and removable paired signal lanterns.
  const u=2.077;
  rect(Hull,u,.752,2.703,.54,.034,.374);
  for(const q of [-1,1]){
    const v=u+.121*q;
    rect(coarse.Iron,v,.786,2.703,.196,.073,.302);
    turning(Hull,v,2.701,[[.859,.071],[.876,.077],[.887,.056],[1.01,.056],[1.036,.088]],14);
    turning(Hull,v,2.701,[[1.036,.068],[1.128,.068]],12);
    turning(q>0?Mint:White,v,2.701,[[1.036,.076],[1.128,.076]],16);
    turning(coarse.Iron,v,2.701,[[1.128,.088],[1.153,.088],[1.178,.061],[1.181,.001]],16);
    tube(Steel,[[v-.087,1.134,2.701],[v-.095,1.217,2.701],[v-.071,1.236,2.701],[v+.071,1.236,2.701],
      [v+.095,1.217,2.701],[v+.087,1.134,2.701]],.006,6);
  }
}
export function pilotConsole(k){
  // Group by finish. The work surface and chair stay in view after the
  // small dials and chart features fall out of range.
  const prefix='inLockPilot';
  if(!MESH[prefix+'Hull']){
    const sections=Object.fromEntries(Object.keys(finishes).map(id=>[id,[]]));
    chair(sections); furniture(sections);
    repeater(sections,-1); repeater(sections,1);
    // Desk instruments have their own close range. Leave the lantern
    // shells, cabinet and lock display supports at the longer range.
    const detail={...sections,Steel:sections.Alloy,Iron:sections.Rubber,Seat:sections.Key};
    controls(detail); radio(detail); journal(detail,sections);
    for(const [name,F] of Object.entries(sections))lay(prefix+name,F);
  }
  for(const [name,[colour,material]] of Object.entries(finishes)){
    const range=['Hull','Iron','Seat','Steel','Teak'].includes(name)?66:29;
    k.emit(prefix+name,-6.35,0,0,1,1,1,colour,material,0,material===glow?.887:.48,range);
  }
}
