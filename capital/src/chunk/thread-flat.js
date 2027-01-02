// Thread Lane, above the tailor. Palette, timber lining, pendant scale and
// the sparse cut branch refer to NestSpace's Duet apartment in Taipei.
// https://design-anthology.com/story/urban-shelter
// Dimensions and equipment are for this fictional live/work flat.
import {wood,linen,metal,brass,china,stone,glow,ink,paper,porcelain,steel,mist,walnut,
        honey,blue,green,bronze,lamp,rust,shade} from './room-kit.js';
import {lay,MESH} from '../meshes.js';
import {tube,quad} from './under-base.js';
const {PI,cos,sin}=Math;
const petrol=[.047,.153,.173], ochre=[.695,.317,.056], leaf=[.124,.248,.086],
      aqua=[.149,.7,.676], umber=[.245,.107,.051];
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

// Geometry with a common origin at the two-handed controller. Only the
// hand-sized pieces are batched. The desk, chair and cabinets keep solids.
function profiles(){
  if(MESH.threadLeads)return;
  const leads=[],trim=[],pot=[];
  for(const q of [-1,1]){
    tube(leads,[[q*.43,.039,.117],[q*.42,.024,.19],[q*.35,.009,.228],
      [q*.24,.009,.24],[q*.118,.02,.208],[q*.036,.036,.26]],.0045,6);
    const x=q*.43;
    // Folding gaiters around the gimbals, progressively smaller ribs.
    tube(leads,curve(8,t=>[x,.051+t*.052,-.035]),t=>.059-.038*t+.006*cos(8*PI*t),14);
    tube(trim,[[x,.093,-.035],[x,.129,-.035],[x,.144,-.025]],.014,10);
    const h=q*.091-.64;
    tube(trim,[[h,.166,.331],[h,.251,.331],[h,.267,.331]],.006,8);
  }
  // Resting headset hanging on a stand, braided lead into the audio hub.
  tube(leads,curve(22,t=>[-.64-.092*cos(t*PI),.239+.103*sin(t*PI),.331]),.013,10);
  tube(leads,[[-.72,.157,.327],[-.757,.118,.306],[-.773,.035,.268],[-.74,.009,.217],
    [-.628,.008,.192],[-.581,.019,.183],[-.58,.045,.166]],.004,6);
  // Brass chair frames with rounded returns.
  for(const q of [-1,1]){
    const x=q*.305-.045;
    tube(trim,[[x-q*.128,-.353,-.548],[x-q*.039,-.353,-.548],[x,-.337,-.548],
      [x,-.29,-.548],[x,-.15,-.548],[x,-.12,-.525],[x,-.116,-.4]],.014,10);
  }
  lay('threadLeads',leads); lay('threadRail',trim);
  // Loop handle and rising spout of the family teapot.
  tube(pot,curve(16,t=>[-.054-.063*sin(t*PI),.081+.047*cos(t*PI),0]),.009,8);
  tube(pot,[[.058,.058,0],[.089,.075,0],[.108,.117,0],[.123,.137,0],[.14,.143,0]],
    t=>.025-.014*t,12);
  lay('threadPour',pot);

  // Woven key pattern. Cut each cell into paired arcs sharing every edge,
  // no stacked decal layers. A different repeat at the two ends.
  const yarn=[[],[],[],[]], order=[1,2,0,3,1,0,1,2,3,0,2,1,2,1,3,0,1,2,0,1,0,2,0,3];
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){
    const k=i+j*8, a=order[k], b=(a+1+(i+j)%3)%4;
    const pos=(u,v)=>[(i+((i+j)%2?1-u:u))/8-.5,0,(j+(i%3?1-v:v))/3-.5];
    const p=(t,r)=>pos(r*cos(t*PI/2),r*sin(t*PI/2));
    const edge=t=>p(t,1/Math.max(cos(t*PI/2),sin(t*PI/2)));
    for(let h=0;h<8;h++){
      const t=h/8,s=(h+1)/8;
      quad(yarn[a],[p(t,0),p(t,.872),p(s,.872),p(s,0)],[0,1,0]);
      quad(yarn[b],[p(t,.872),edge(t),edge(s),p(s,.872)],[0,1,0]);
    }
  }
  yarn.forEach((F,i)=>lay('threadWeave'+i,F));
}

function consoleFit({o,b,c,l}){
  const X=-4.567,Z=1.151;
  o('threadLeads',X,.774,Z,1,1,1,ink,metal);
  o('threadRail',X,.774,Z,1,1,1,bronze,brass);
  for(const q of [-1,1]){
    const x=X+q*.43;
    o('inSeat',x,.774,Z,.361,.042,.315,ink,metal);
    b(x,.814,Z,.333,.014,.289,steel);
    c(x,.828,1.116,.159,.009,ink);
    c(x,.837,1.116,.147,.006,bronze,brass);
    for(const dx of [-.122,.122]){
      b(x+dx,.828,1.123,.032,.005,.159,ink);
      b(x+dx,.833,1.114+q*dx*.389,.048,.019,.026,porcelain);
    }
    if(q<0){
      // Stick with thumb hat and a front trigger.
      o('inSeat',x,.907,1.131,.064,.132,.071,ink,metal);
      o('inSeat',x+.013,1.017,1.123,.093,.05,.079,blue,metal);
      c(x+.033,1.065,1.115,.031,.011,rust);
      b(x,.975,1.174,.027,.038,.015,ochre);
    }else{
      b(x,.909,1.131,.052,.059,.03,ink);
      o('inSeat',x,.952,1.127,.148,.062,.069,ink,metal);
      b(x,1.013,1.127,.096,.004,.02,ochre);
    }
    for(let j=-3;j<4;j++){
      const u=x+j*.042;
      b(u,.828,1.258,.034,.014,.042,j===3?rust:ink);
      b(u,.842,1.258,.022,.003,.012,j===q?ochre:aqua);
    }
  }
  b(-4.567,.774,.972,.441,.019,.054,umber,linen);
  // Lens and recording lamp on the screen clip, two paper reminders.
  b(X,1.457,1.529,.131,.045,.066,ink);
  o('disc',X,1.46,1.487,.038,.038,.017,steel,metal);
  o('disc',X,1.465,1.481,.028,.028,.008,blue,china);
  l(X-.045,1.477,1.493,.009,.006,.007,aqua);
  for(let j=0;j<2;j++){
    const x=X-.378+j*.092;
    b(x,.908,1.494,.081,.071,.005,j?paper:ochre,linen);
    for(let k=0;k<3;k++)b(x-.009,.949-.009*k,1.49,.04+.01*sin(k*3+j),.003,.003,walnut,linen);
  }
  // Headset and post, placed to the side of the monitor.
  const h=X-.64;
  c(h,.774,1.533,.206,.016,ink);
  c(h,.79,1.553,.022,.309,bronze,brass);
  b(h,1.086,1.509,.039,.021,.114,bronze,brass);
  for(const q of [-1,1]){
    o('inOpaline',h+q*.081,.862,1.482,.055,.135,.112,ink,linen);
    o('inOpaline',h+q*.105,.877,1.482,.032,.106,.089,rust,metal);
  }
  // Vented under-desk relay with paired, removable field packs.
  b(-5.32,.051,1.311,.36,.532,.524,ink);
  b(-5.32,.08,1.044,.336,.43,.021,steel);
  for(let j=0;j<2;j++){
    const x=-5.403+.165*j;
    b(x,.195,1.023,.149,.297,.034,blue);
    b(x,.414,1,.118,.033,.028,bronze,brass);
    for(let k=0;k<8;k++)b(x,.228+k*.019,1.005,.107,.007,.005,ink);
    l(x,.141,1.031,.086,.012,.01,j?lamp:aqua);
  }
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    o('inOpaline',-4.612+.274*cos(a),.002,.529+.274*sin(a),.067,.081,.067,ink,metal);
  }
  for(const q of [-1,1]){
    o('inSeat',-4.612+.305*q,.648,.58,.071,.046,.321,walnut,wood);
    o('inSeat',-4.612+.256*q,.565,.303,.095,.393,.14,shade(rust,.82),linen,-q*.36);
  }
}

export function threadFlat(f,K,T) {
  profiles();
  // Keep the shop and shared stair random streams independent of dressing.
  let i=0;
  const o=(mesh,x,y,z,w,h,d,c,m=metal,a=0,s=(++i*.618034)%1)=>
    K.emit(mesh,x,T+y,z,w,h,d,c,m,a,s,Math.max(w,h,d)<.38?35:62);
  const b=(...args)=>o('box',...args),c=(x,y,z,d,h,col,m)=>o('cyl',x,y,z,d,h,d,col,m);
  const l=(x,y,z,w,h,d,col=lamp)=>o('box',x,y,z,w,h,d,col,glow,0,1.34);
  const api={o,b,c,l};
  consoleFit(api); galley(api); sitting(api); tea(api); services(api);
  Object.assign(f.special??={},{
    threadhelm:[-4.612,.384,T+1.725,-177,31,62],
    threadtea:[.389,.833,T+1.391,61,17,63],
    threadgalley:[2.365,-.229,T+1.656,42,13,64]
  });
}

// Four separate counter pieces wrap the dropped sink liner. Keep the
// joined top plane clean rather than laying a dark rectangle on stone.
function galley({o,b,c,l}){
  const jade=[.115,.258,.231];
  b(1.207,.868,-2.786,.332,.066,.722,paper,stone);
  for(const [z,d] of [[-3.06,.174],[-2.48,.11]])b(.694,.868,z,.694,.066,d,paper,stone);
  for(const x of [.35,1.038])b(x,.777,-2.754,.012,.164,.439,steel);
  for(const z of [-2.968,-2.54])b(.694,.777,z,.677,.164,.012,steel);
  c(.676,1.23,-2.829,.042,.044,steel);
  b(.71,1.034,-3.03,.067,.023,.029,steel);
  b(.741,1.048,-3.03,.019,.077,.02,steel);
  // Enamel return, drying rail and shallow, sliding hood. Placement and
  // detailing from a second Taiwanese renovation, a galley in Taichung
  // https://decomyplace.com/n.php?id=10255
  b(-.34,.747,-2.807,1.36,.12,.532,jade,wood);
  b(1.193,.747,-2.807,.286,.12,.532,jade,wood);
  b(.178,.934,-3.159,2.36,.702,.04,shade(jade,.78),china);
  for(let j=0;j<2;j++)for(let i=0;i<12;i++)
    b(-.903+i*.196,.94+j*.348,-3.133,.191,.341,.017,shade(jade,1+.058*sin(i*14+j*11)),china);
  b(-.426,1.539,-2.909,1.061,.075,.525,steel);
  b(-.426,1.554,-2.639,1.047,.035,.026,ink);
  for(let i=0;i<4;i++)b(-.148+i*.051,1.568,-2.623,.021,.01,.007,mist);
  l(-.42,1.53,-2.709,.883,.012,.038);
  for(let i=0;i<4;i++){
    const x=-.72+i*.582;
    b(x,1.686,-2.65,.391,.017,.026,bronze,brass);
    b(x,.749,-2.494,.578,.119,.099,shade(blue,.6),wood);
  }
  b(.722,1.415,-3.054,1.098,.021,.022,bronze,brass);
  for(const x of [.231,1.204])b(x,1.409,-3.094,.028,.031,.096,bronze,brass);
  // Hand towel wrapped over the brass rail, below the pipes.
  o('inSeat',1.054,1.103,-3.036,.211,.343,.057,porcelain,linen);
  for(const h of [1.127,1.151])b(1.054,h,-3.005,.192,.01,.006,petrol,linen);
  for(const x of [.275,.383]){
    c(x,.934,-3.024,.083,.188,x>.3?green:paper,china);
    c(x,1.121,-3.024,.048,.063,walnut,wood);
    c(x,.969,-3.024,.085,.066,x>.3?paper:rust,linen);
  }
  c(1.186,.934,-2.794,.162,.194,mist,china);
  for(let k=0;k<5;k++){
    const a=2*PI*k/5;
    c(1.186+.048*cos(a),1.086,-2.794+.048*sin(a),.014,k?.175:.246,k%2?walnut:honey,wood);
  }
  // Enameled soup pot with stepped lid, timber grips and control strip.
  c(-.59,.959,-2.791,.252,.161,rust,china);
  c(-.59,1.118,-2.791,.264,.014,steel);
  o('inShade',-.59,1.132,-2.791,.249,.043,.249,rust,china);
  c(-.59,1.169,-2.791,.048,.039,walnut,wood);
  for(const q of [-1,1])b(-.59+q*.15,1.061,-2.791,.058,.035,.079,walnut,wood);
  for(let j=0;j<4;j++)b(-.309+j*.058,.952,-2.602,.037,.003,.014,j===1?rust:mist);
  // A recessed row of fluted doors and an end panel stiffen the cabinet.
  b(1.362,.018,-2.777,.025,.843,.67,jade,wood);
  for(let j=0;j<4;j++)for(let i=0;i<11;i++)
    b(-.963+j*.582+i*.049,.199,-2.402,.016,.451,.009,shade(jade,.74),wood);
}

function sitting({o,c,b,l}){
  [paper,petrol,shade(rust,.82),ochre].forEach((col,i)=>
    o('threadWeave'+i,-2.423,.026,-.706,3.658,.01,1.381,col,linen));
  // Enamel shade with an opal diffuser on the reading stand.
  const x=-.97,z=-1.097;
  c(x,.026,z,.347,.037,walnut,wood);
  c(x,.061,z,.069,.447,bronze,brass);
  c(x,.474,z,.565,.051,honey,wood);
  c(x,.525,z,.557,.009,umber,wood);
  c(x,.534,z-.135,.179,.025,bronze,brass);
  c(x,.557,z-.135,.021,.45,bronze,brass);
  o('inOpaline',x,.815,z-.135,.253,.258,.253,lamp,glow,0,1.78);
  o('inShade',x,.951,z-.135,.388,.176,.388,ochre,linen);
  c(x,1.123,z-.135,.046,.034,bronze,brass);
  for(let j=0;j<2;j++){
    b(x,.535+j*.038,z+.087,.242,.037,.154,j?blue:rust,linen,-.173+j*.274);
    b(x,.54+j*.038,z+.087,.245,.025,.156,paper,linen,-.173+j*.274);
  }
  // Compressible lumbar cushion and paired bolster returns.
  o('inPillow',-2.514,.44,-1.169,.599,.269,.239,ochre,linen,-.154);
  for(let j=0;j<3;j++)o('inSeat',-3.122+.666*j,.517,-1.312,.65,.475,.158,
    shade(petrol,1.28+.13*j),linen);
  for(const q of [-1,1])for(const k of [-1,1])
    c(-2.455+.967*q,.022,-1.137+.302*k,.049,.058,bronze,brass);

  // A split unit above the print. Thin reveal, dark outlet, drain line.
  o('inSeat',-2.114,2.475,-1.537,1.126,.331,.271,porcelain,metal);
  b(-2.114,2.507,-1.401,.936,.077,.019,ink);
  b(-2.114,2.539,-1.39,.923,.02,.014,mist);
  l(-1.724,2.63,-1.396,.049,.015,.011,aqua);
  b(-1.369,2.576,-1.622,.456,.067,.072,paper);
  b(-1.177,2.598,-1.621,.066,.523,.072,paper);
  // Storage by the window, set well behind the bedroom opening.
  for(let j=0;j<3;j++){
    b(-6.463,.103,.039+j*.628,.044,.762,.605,honey,wood);
    b(-6.431,.737,.039+j*.628,.028,.031,.278,bronze,brass);
  }
  for(const y of [1.627,2.153]){
    b(-6.77,y,-.385,.317,.045,1.704,honey,wood);
    for(const z of [-1.066,.288])b(-6.89,y-.177,z,.069,.181,.039,bronze,brass);
  }
  for(let i=0;i<10;i++){
    const z=-1.133+i*.085,h=.226+.125*(.5+.5*cos(i*5.1));
    b(-6.765,1.672,z,.228,h,.077,[blue,rust,green,walnut,paper][i%5],linen);
    b(-6.649,1.686+h*.66,z,.009,.031,.058,bronze,brass);
  }
  for(const [z,d,h,col] of [[-.733,.244,.312,mist],[-.449,.212,.174,blue],[.178,.222,.292,ochre]])
    o('inJar',-6.737,2.198,z,d,h,d,col,china);
}

// Harvested stems, closed buds and folded leaves sharing the same nodes.
function branch(o,x,y,z,scale){
  if(!MESH.threadStem)branchProfiles();
  for(const [id,col,m] of [['threadStem',walnut,wood],['threadLeaves',leaf,linen],['threadBuds',ochre,linen]])
    o(id,x,y,z,scale,scale,scale,col,m);
}
function branchProfiles(){
  const stems=[],leaves=[],buds=[];
  for(let j=0;j<4;j++){
    const a=2.4*j,r=.26-.043*j,h=.47+.207*sin(j*2),lean=.03*cos(7*j);
    const stem=t=>[r*t*cos(a)+lean*t*t,t*h+.014*sin(6*t),r*t*sin(a)+.018*sin(8*t)];
    tube(stems,curve(7,stem),t=>.0056-.004*t,5);
    for(let i=2;i<=7;i++){
      const p=stem(i/7),v=a+1.4*(i%2?1:-1),c=cos(v),s=sin(v);
      const node=(t,d)=>[p[0]+.096*t*c-d*s,p[1]+.074*t+.021*sin(t*PI)-Math.abs(d)*.54,p[2]+.096*t*s+d*c];
      const mid=node(.5,0),end=node(1,0);
      for(const q of [-1,1]){
        const vertices=[p,mid,end,node(.5,q*.027)];
        for(const up of [-1,1])quad(leaves,[vertices[0],vertices[1],vertices[3],vertices[3]],[0,up,0]);
        for(const up of [-1,1])quad(leaves,[vertices[1],vertices[2],vertices[3],vertices[3]],[0,up,0]);
      }
      if(i>=5&&j!==1)tube(buds,[p,node(.17,0),node(.32,0)],t=>.004+.009*sin(t*PI),6);
    }
  }
  lay('threadStem',stems);
  lay('threadLeaves',leaves);
  lay('threadBuds',buds);
}
function tea({o,b,c}){
  b(.87,.81,-.934,.513,.018,.438,walnut,wood);
  for(const q of [-1,1]){
    b(.87+q*.246,.828,-.934,.018,.012,.434,honey,wood);
    b(.87,.828,-.934+q*.208,.473,.012,.02,honey,wood);
  }
  o('threadPour',.879,.828,-.991,1,1,1,[.1,.235,.227],china);
  for(const x of [.72,1.024]){
    o('inCup',x,.828,-.819,.083,.061,.083,porcelain,china);
    c(x,.875,-.819,.066,.004,umber,china);
  }
  // Mandarins on the serving side, branch at the wall end.
  o('inDish',.857,.81,-.614,.235,.053,.154,shade(blue,1.39),china);
  for(let i=0;i<3;i++){
    const x=.79+.063*i,z=-.632+.034*(i%2),y=.834+.009*(i%2);
    o('inOpaline',x,y,z,.067,.062,.068,i===1?ochre:[.863,.194,.016],china);
    c(x,y+.06,z,.009,.007,leaf,wood);
  }
  o('inJar',.202,.81,-1.195,.193,.272,.189,shade(rust,.85),china);
  branch(o,.202,1.035,-1.195,.774);
  for(const q of [-1,1]){
    b(.995,.684,-.925+q*.322,1.563,.061,.047,walnut,wood);
    b(.995+.796*q,.613,-.925,.048,.13,.583,honey,wood);
  }
}

// The narrow private return wall has an intercom and a key/mail ledge.
function services({o,b,c,l}){
  b(3.321,1.17,.655,.064,.387,.226,walnut,wood);
  b(3.285,1.284,.655,.016,.244,.183,ink);
  b(3.273,1.326,.655,.011,.153,.153,petrol);
  for(let j=0;j<5;j++)b(3.287,1.197+j*.013,.669,.011,.005,.141,ink);
  l(3.272,1.249,.596,.014,.012,.026,aqua);
  b(3.245,.975,.411,.221,.038,1.064,honey,wood);
  for(const q of [-1,1])b(3.302,.864,.411+.422*q,.105,.113,.024,bronze,brass);
  for(let j=0;j<3;j++)
    b(3.235,1.013+j*.011,.24,.135,.011,.235,j===1?mist:paper,linen,.181-.151*j);
  o('inDish',3.25,1.013,.667,.165,.049,.185,rust,china);

  // Plinth and continuous header over the shared laundry stack. The wet
  // services stay on the back run to preserve access from the bedroom.
  b(-.526,.004,-5.426,.879,.069,.947,steel);
  b(-.241,1.906,-5.518,1.514,.046,.821,honey,wood);
  for(const [x,h,col] of [[-.691,.276,petrol],[-.492,.216,porcelain],[-.371,.327,mist]]){
    c(x,1.952,-5.351,.114,h,col,china);
    c(x,1.952+h,-5.351,.049,.051,bronze,brass);
    c(x,1.99,-5.351,.117,.096,paper,linen);
  }
  for(let i=0;i<3;i++)
    o('inSeat',.068,1.952+i*.076,-5.387,.438,.083,.424,i===1?mist:paper,linen,i*.039);
  for(const y of [.072,.967]){
    b(-.819,y+.785,-4.989,.135,.019,.021,ink);
    for(let j=0;j<4;j++)b(-.45+.043*j,y+.677,-5.014,.026,.015,.018,steel);
    b(-.291,y+.376,-4.982,.026,.122,.049,mist);
  }
  // Soap pump, toothbrush cup and compact shelf beside the mirror.
  b(1.657,1.071,-5.736,.91,.035,.222,honey,wood);
  for(const x of [1.376,1.93])b(x,1.031,-5.785,.036,.041,.161,bronze,brass);
  c(1.361,1.106,-5.705,.092,.126,petrol,china);
  for(const q of [-1,1]){
    c(1.361+.021*q,1.226,-5.705,.012,.089,q<0?rust:paper,china);
    b(1.361+.021*q,1.302,-5.702,.017,.038,.022,porcelain,china);
  }
  b(1.973,.94,-5.606,.065,.016,.019,bronze,brass);
  for(const y of [.307,.547])b(1.65,y,-5.139,.175,.017,.04,bronze,brass);
  b(3.217,1.476,-5.812,.276,.051,.118,steel);
  for(const x of [3.145,3.276]){
    c(x,1.527,-5.8,.078,x>3.2?.198:.156,x>3.2?petrol:ochre,china);
    c(x,x>3.2?1.724:1.682,-5.8,.042,.04,paper,china);
  }
  // Three tiled panels at the shower end.
  for(let i=0;i<3;i++)b(2.611+i*.294,.036,-5.844,.283,2.866,.034,shade(petrol,.97+i*.081),stone);
}
