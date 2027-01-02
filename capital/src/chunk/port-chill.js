// Santorini, Vourvoulos. The blue caps, gable milk packs, perforated back,
// metal deck and loosely staggered stacks motivated the left bay.
// https://www.elepod.gr/customerDocs/images/pictures/45637/7-large.jpg
// Lykos Market, Mykonos and Chatziperos, Poros. Shelf rails, dairy, cheeses.
// https://www.elepod.gr/business/55940-trophima-eide-kabas-draphaki-mykonos
// https://www.visitporos.com/trofima/hatziperos-super-market-poros.html
// Four shelves over the base, wire fences, 5000 K canopy and manual blind.
// https://ajbaker.com.au/wp-content/uploads/Bonnet-Neve-Rock-PRODUCE-REMOTE-2022-1.pdf
// Cabinet dimensions, ticket values and all packaging graphics are original.
import {MESH,lay} from '../meshes.js';
import {quad} from './under-base.js';
import {metal,china,linen,glow,ink,steel,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const shell=[.71,.751,.728],white=[.865,.855,.759],steelBlue=[.295,.378,.405],
  marine=[.018,.071,.185],sky=[.05,.326,.632],leaf=[.06,.309,.148],
  sunset=[.743,.098,.032],lemon=[.943,.607,.092],orange=[.904,.286,.019],
  chalk=[.83,.738,.481],cherry=[.342,.027,.057],teal=[.02,.354,.351],peach=[.84,.442,.309],
  grape=[.14,.046,.176],dark=[.012,.024,.033],ice=[.693,.864,1];
const shelves=[[.412,.758,1.054,1.354,1.658],[.412,.766,1.101,1.393,1.666]];
function cards(place){
  for(const [side,bay] of shelves.entries())for(const [row,h] of bay.entries()){
    const u=side?.749:-.749,y=h-.044-(row?0:.024),v=row?.299:.464;
    place(u-.455,y,v,(row*3+side)%12,row===1);
    place(u+.294,y,v,(row*3+side+2)%12,row===3);
  }
}
function forms(){
  if(MESH.inPortChillJar)return;
  let F=[];
  function store(key){lay('inPortChill'+key,F);F=[];}
  function panel(x,y,z,w,h){
    quad(F,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],[0,0,1]);
  }
  // Short solid profiles omit lower caps where the pack sits on the shelf.
  function turn(name,P,n=10){
    const R=([d,y],i)=>[.5*d*sin(2*PI*i/n),y,.5*d*cos(2*PI*i/n)];
    for(let j=1;j<P.length;j++)for(let i=0;i<n;i++){
      const a=P[j-1],b=P[j],t=(2*i+1)*PI/n;
      quad(F,[R(a,i),R(a,i+1),R(b,i+1),R(b,i)],
        [sin(t)*(b[1]-a[1]),a[0]-b[0],cos(t)*(b[1]-a[1])]);
    }
    store(name);
  }
  turn('Jar',[[.938,0],[1,.044],[1,.686],[.936,.765],[.428,.888],[.428,1]]);
  turn('Sleeve',[[1,0],[1,1]]);
  turn('Lid',[[1,0],[1,.789],[.888,1],[.015,1]]);
  turn('Tub',[[.784,0],[.971,.926],[1,1]]);
  // Folded milk-carton shoulders and pinched side seam.
  for(const q of [-1,1]){
    const a=q*.5;
    quad(F,[[-.5,0,a],[.5,0,a],[.5,.82,.049*q],[-.5,.82,.049*q]],[0,.3,q]);
    quad(F,[[a,0,-.5],[a,0,.5],[a,.82,.049],[a,.82,-.049]],[q,0,0]);
  }
  store('Gable');
  // A lighthouse, horizon lines, sun and two headlands on a flat print.
  panel(-.475,.018,.001,.95,.067);
  panel(-.475,.14,.001,.694,.035);
  panel(-.475,.221,.001,.319,.032);
  quad(F,[[-.167,.279,0],[-.022,.837,0],[.119,.837,0],[.25,.279,0]],[0,0,1]);
  panel(-.048,.866,.002,.186,.091);
  panel(-.141,.776,.003,.357,.064);
  panel(.31,.574,.004,.099,.116);
  store('Island');
  // Front-only strokes on the printed tickets and powder-coated fascia.
  function line(x,y,a,b,t,d){
    const m=t*.5/Math.hypot(a-x,b-y),c=(b-y)*m,s=(x-a)*m;
    quad(F,[[x+c,y+s,d],[a+c,b+s,d],[a-c,b-s,d],[x-c,y-s,d]],[0,0,1]);
  }
  const A=[[0,0,.36,1,.72,0],[.148,.365,.567,.365]];
  const O=[[0,.17,0,.83,.16,1,.54,1,.7,.83,.7,.17,.54,0,.16,0,0,.17]];
  const strokes={'Γ':[[0,0,0,1,.68,1]],'Α':A,'Λ':[A[0]],'Χ':[[0,0,.681,1],[0,1,.681,0]],
    'Υ':[[0,1,.342,.495,.684,1],[.342,.495,.342,0]],'Μ':[[0,0,0,1,.365,.511,.73,1,.73,0]],'Ο':O,'Ι':[[.054,1,.054,0]]};
  for(const [j,s] of ['ΓΑΛΑ','ΧΥΜΟΙ'].entries()){
    let k=0;
    for(const [i,ch] of [...s].entries())for(const points of strokes[ch])for(let n=2;n<points.length;n+=2){
      const x=.975*i-1.814;
      line(x+points[n-2],points[n-1],x+points[n],points[n+1],.123,.001*(k++%5));
    }
    store(j?'Juice':'Milk');
  }
  // All shelf ticket ink is a single near-only batch for both bays.
  const segments=[[0,1,.55,1],[.55,1,.55,.5],[.55,.5,.55,0],[.55,0,0,0],[0,0,0,.5],[0,.5,0,1],[0,.5,.55,.5]];
  const numbers=['012345','12','01643','01236','1256','02356','023456','012','0123456','012356'];
  const prices=['145','198','210','179','220','099','295','347','125','189','290','162'];
  const tickets=[];
  cards((x,y,z,j)=>{
    for(let i=0;i<3;i++){
      const x=-.414+.196*i+(i?.044:0);
      for(const a of numbers[+prices[j][i]]){
        const [u,y,U,Y]=segments[a];
        line(x+u*.234,.193+y*.566,x+U*.234,.193+Y*.566,.026,.007*a);
      }
    }
    panel(-.249,.122,.021,.025,.137);
    for(let i=0;i<6;i++)panel(.235+i*.035,.264,.003,i%3?.012:.019,.452);
    for(const face of F){
      face.P=face.P.map(([u,h,v])=>[x+u*.108,y+h*.038,z+.004+v*.004]);
      tickets.push(face);
    }
    F=[];
  });
  lay('inPortChillTags',tickets);
  // Perforations, not a dark solid interior, behind the open display.
  for(let i=0;i<17;i++)for(let j=0;j<10;j++)
    panel(-.477+.059*i,.055+.098*j,0,.018,.023);
  store('Slots');
}

export function chilled(K,f,x,z){
  forms();
  const put=(id,u,y,v,w,h,d,c,m=metal,a=0,seed=.64,r=57)=>
    K.emit(id,x+u,y,z+v,w,h,d,c,m,a,seed,r);
  const b=(...args)=>put('box',...args);
  const shape=(key,...args)=>put('inPortChill'+key,...args);
  const lit=(u,y,v,w,h,d,p)=>b(u,y,v,w,h,d,ice,glow,0,p,86);
  const plate=(u,y,v,w,h,d,c)=>b(u,y,v,w,h,d,c,metal,0,.72,105);
  // Drain pan behind the commercial compressor plinth; kick protection
  // protrudes beyond the vent banks and the service access cover.
  plate(0,.015,-.063,3.052,.338,.726,steelBlue);
  plate(0,.318,-.005,3.107,.088,.878,shell);
  plate(0,.338,-.349,3.101,1.799,.219,steelBlue);
  plate(0,.4,-.236,3.026,1.698,.025,shell);
  b(0,.049,.321,3.08,.268,.058,dark);
  for(const q of [-1,1]){
    const u=q*.87;
    b(u,.063,.352,1.264,.233,.009,ink);
    for(let i=0;i<9;i++)b(u,.069+i*.025,.369,1.255,.012,.027,steelBlue);
    for(const a of [-1,0,1])b(u+a*.602,.062,.384,.017,.236,.012,steel);
    plate(q*1.535,.032,-.018,.066,2.255,.879,shell);
    plate(q*1.533,.407,.428,.048,1.666,.029,marine);
    lit(q*1.497,.461,.324,.012,1.537,.023,1.23);
    b(q*1.497,.46,.347,.014,1.543,.019,shell);
  }
  b(0,.057,.37,.419,.248,.033,steelBlue);
  b(0,.148,.392,.228,.09,.023,dark);
  for(let j=0;j<3;j++)lit(-.064+j*.024,.168,.404,.014,.037,.005,1.29);
  for(let j=0;j<2;j++)b(.056+j*.028,.173,.406,.019,.02,.011,j?sunset:teal);
  plate(0,.298,.423,3.11,.086,.064,marine);
  b(0,.337,.457,3.104,.012,.009,sky);
  for(let j=0;j<6;j++)b(0,.406,.322+j*.019,3.004,.008,.01,steel);
  // Recessed canopy, air return, and two roll-down night covers. Leave
  // the centre open with no transparent or invisible collision panel.
  plate(0,2.081,-.002,3.095,.201,.918,shell);
  plate(0,2.103,.453,3.084,.161,.022,marine);
  plate(0,2.263,.452,3.115,.021,.017,sky);
  for(let i=0;i<7;i++)b(0,2.07,.182+i*.021,2.985,.014,.012,steel);
  for(let j=0;j<3;j++){
    const u=(j-1)*1.482;
    b(u,.412,-.197,.028,1.664,.062,steelBlue);
    for(let k=0;k<20;k++)b(u,.447+k*.079,-.163,.011,.041,.009,ink);
  }
  cards((u,y,v,number,promo)=>b(u,y,v,.108,.038,.007,promo?lemon:white,linen));
  shape('Tags',0,0,0,1,1,1,ink,linen,0,.37,21);
  for(const side of [0,1]){
    const u=side?.749:-.749,d=side?.096:.023;
    shape(side?'Juice':'Milk',u,2.138,.465,.089,.089,.01,white,linen,0,.41,84);
    b(u,2.021-d,.382,1.449,.061+d,.018,shade(shell,.91),linen);
    b(u,2.017-d,.388,1.461,.021,.036,steel);
    b(u,1.986-d,.409,.173,.038,.019,marine);
    lit(u,2.052,.124,1.392,.029,.048,1.86);
    for(let j=0;j<2;j++)shape('Slots',u,.422+.816*j,-.221,1.44,.818,.002,steelBlue,metal,0,.33,26);
    for(const [row,y] of shelves[side].entries()){
      plate(u,y-.028,.031,1.486,.028,.492,shell);
      b(u,y-.054,.281,1.478,.058,.03,side?teal:marine);
      if(row){
        lit(u,y-.034,.196,1.369,.009,.024,1.29);
        for(const q of [-1,1])b(u+q*.693,y-.063,.006,.024,.036,.412,steelBlue);
      }
      b(u,y+.034,.263,1.457,.006,.006,steel);
      for(const q of [-1,0,1])b(u+.697*q,y,.267,.005,.042,.006,steel);
    }
  }

  // Put grouped flavours beside one another. Vary stock depth and leave
  // visible sell-through gaps. Use a private seed so nearby tenants and
  // loose objects never change when a shelf is restocked.
  let seed=586;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const print=(u,y,v,w,h,c)=>shape('Island',u,y,v,w,h,.002,c,linen,0,rand(),29);
  function carton(u,y,v,w,h,c,body=white,front=true){
    b(u,y,v,w,h*.835,w,body,linen,0,rand());
    shape('Gable',u,y+h*.834,v,w,h*.166,w,c,linen);
    b(u,y+h*.968,v,w,h*.045,w*.11,c,linen);
    if(!front)return;
    b(u,y+h*.675,v,w+.0017,h*.149,w+.002,c,linen);
    b(u,y+h*.045,v,w+.002,h*.065,w+.003,c,linen);
    print(u,y+h*.146,v+w*.5+.001,w*.84,h*.436,c);
    for(const s of [-1,1])b(u+s*w*.229,y+h*.738,v+w*.5+.002,w*.338,h*.025,.002,white,linen);
  }
  function bottle(u,y,v,w,h,c,label,logo){
    shape('Jar',u,y,v,w,h*.923,w,c,china);
    shape('Lid',u,y+h*.906,v,w*.49,h*.094,w*.49,label,metal);
    shape('Sleeve',u,y+h*.162,v,w*1.013,h*.396,w*1.013,label,linen);
    print(u,y+h*.206,v+w*.51,w*.53,h*.289,logo);
  }
  function tub(u,y,v,w,h,c,label){
    shape('Tub',u,y,v,w,h*.927,w,c,china);
    shape('Lid',u,y+h*.91,v,w*1.067,h*.09,w*1.067,label,linen);
    print(u,y+h*.198,v+w*.49,w*.553,h*.577,label);
  }
  function pack(u,y,v,w,h,d,base,c,front=true){
    b(u,y,v,w,h,d,base,linen,0,rand());
    b(u,y+h*.062,v,w*.494,h,d+.003,c,linen);
    if(front)print(u,y+h*.169,v+d*.5+.003,w*.386,h*.72,white);
  }
  const [L,R]=shelves;
  for(let i=0;i<8;i++){
    const u=-1.394+i*.106,c=i<4?marine:leaf;
    carton(u,L[0],.184-rand()*.021,.093,.274,c);
    if(i<5)carton(u,L[0],.044,.093,.274,c,white,false);
  }
  for(let i=0;i<5;i++)
    bottle(-.527+i*.104,L[0],.164-.035*rand(),.087,.236,i>2?chalk:white,i>2?cherry:sky,white);
  // Strained yoghurt with foil lids and a missing stack beside the rail.
  for(let i=0;i<10;i++){
    const u=-1.396+.144*i,v=.168-rand()*.031,c=i<4?sky:i<7?cherry:leaf;
    if(i!==5)tub(u,L[1],v,.122,.099,white,c);
    if([0,1,2,7,9].includes(i))tub(u+.003,L[1]+.099,v,.12,.099,white,c);
    if(i===4||i===5||i===7)tub(u,L[1],-.003,.122,.103,white,c);
  }
  for(let i=0;i<7;i++){
    const u=-1.371+i*.204,h=i<3?.084:.127,c=i<3?marine:teal;
    const v=.141-rand()*.023;
    for(let j=0;j<(i<2?2:1);j++){
      b(u,L[2]+h*j,v,.181,h-.012,.153,white,china);
      b(u,L[2]+h*j+h-.012,v,.19,.012,.16,c,china);
      b(u,L[2]+h*j+.013,v+.078,.128,h-.039,.006,c,linen);
      print(u,L[2]+h*j+.018,v+.082,.067,h-.05,white);
    }
    if(i>3)pack(u,L[2],-.036,.182,.119,.14,shell,c,false);
  }
  for(let i=0;i<6;i++){
    const u=-1.366+i*.238,c=i<2?sunset:i<4?lemon:teal;
    for(let j=0;j<(i===2?1:2);j++){
      const y=L[3]+j*.095;
      shape('Lid',u,y,.12,.193,.095,.193,chalk,linen);
      shape('Sleeve',u,y+.018,.12,.196,.043,.196,c,linen);
      print(u,y+.019,.22,.066,.039,white);
    }
  }
  for(let i=0;i<8;i++){
    const u=-1.377+i*.18,c=i<3?orange:i<6?marine:leaf;
    for(let j=0;j<[2,1,2,3,2,1,1,2][i];j++)
      pack(u+.008*rand(),L[4]+j*.077,.122-.033*rand(),.154,.072,.126,chalk,c);
  }

  // Drinks bay. Larger pulp and citrus at the foot, paper cartons under
  // the lamp, then kefir and sparkling water, mixed cans and small nectars.
  for(let i=0;i<11;i++){
    if(i===7)continue;
    const u=.104+.127*i,c=i<4?orange:i<8?lemon:cherry;
    bottle(u,R[0],.166-.051*rand(),.103,.278,c,white,c);
    if(i===3||i===8)bottle(u,R[0],-.033,.103,.278,c,white,c);
  }
  for(let i=0;i<12;i++){
    const c=i<4?teal:i<8?sunset:grape;
    carton(.102+.113*i,R[1],.181-.036*rand(),.094,.235,c,i<4?white:i<8?lemon:peach);
  }
  for(let i=0;i<13;i++){
    const c=i<5?marine:i<8?sky:teal;
    bottle(.113+.105*i,R[2],.184-.073*rand(),.081,.194,i<5?white:steelBlue,c,white);
  }
  for(let i=0;i<16;i++){
    const u=.101+i*.086,c=i<5?leaf:i<9?sky:i<14?cherry:orange;
    const v=(i===4||i===8?.076:.181)-.039*rand(),h=i<9?.144:.163;
    shape('Sleeve',u,R[3],v,.071,h,.071,c,metal);
    shape('Lid',u,R[3]+h-.003,v,.068,.009,.068,shell,metal);
    print(u,R[3]+.026,v+.036,.042,h*.584,white);
  }
  for(let i=0;i<9;i++){
    const u=.108+.154*i,c=i<4?sunset:i<7?leaf:teal;
    carton(u,R[4],.147-.031*rand(),.113,.197,c,i<4?chalk:white);
    if(i<3)carton(u,R[4],-.005,.113,.197,c,chalk,false);
  }
  for(const [role,u,v,y] of [['milk cartons',-1.182,.18,L[0]],['strained yoghurt',-.392,.15,L[1]],
    ['cheese counter',-1.15,.16,L[2]],['chilled drinks',.637,.18,R[2]]])f.mark(role,x+u,z+v,y);
}
