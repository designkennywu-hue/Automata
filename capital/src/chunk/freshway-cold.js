// Freshway receiving. References for the biparting rollers, seals,
// evaporator cabinet and sorted crates. All dimensions are modeled.
// https://www.korkmazpanel.com/cift-kanatli-surgulu-kapi
// https://www.sanghainsulateddoors.com/horizontal-sliding-doors
// https://agatearchitecture.com/spring-valley-dairy-inc
// https://southernrefrigeration.co.in/dairy-industries/
import {lay,MESH} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {metal,china,linen,glow,ink,steel,mist,shade} from './room-kit.js';

const {sin,cos,PI}=Math;
const milk=[.868,.867,.785], white=[.676,.731,.718],galv=[.322,.375,.36],
      gasket=[.011,.018,.02],fir=[.021,.156,.084], lake=[.019,.176,.291],
      rust=[.637,.072,.03], amber=[.901,.444,.047], celery=[.451,.681,.186];
function parts(){
  if(MESH.coldCrate)return;
  // Reusable crate with open handles, moulded ribs and vent gaps.
  const F=[];
  box(F,-.489,0,-.489,.489,.071,.489);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=.462*s,z=.462*t;
      box(F,x-.032,.071,z-.032,x+.032,.927,z+.032);
    }
    for(const [y,h,r] of [[.071,.22,.487],[.402,.21,.486],[.67,.077,.491],[.927,.073,.5]]){
      box(F,-r,y,s*r-.03*(1+s),r,y+h,s*r+.03*(1-s));
      box(F,s*r-.03*(1+s),y,-r+.06,s*r+.03*(1-s),y+h,r-.06);
    }
    for(const t of [-1,1]){
      const x=.275*t;
      box(F,x-.04,.212,s*.469-.028,x+.04,.927,s*.469+.028);
      box(F,s*.469-.028,.212,x-.04,s*.469+.028,.927,x+.04);
    }
  }
  lay('coldCrate',F);
  // Colour printed folded gable cartons. Creased triangular ends.
  const carton=[],print=[];
  box(carton,-.5,0,-.5,.5,.767,.5);
  for(const s of [-1,1]){
    quad(carton,[[-.5,.767,.5*s],[.5,.767,.5*s],[.5,.942,.026*s],[-.5,.942,.026*s]],[0,1,s]);
    const p=[s*.5,.944,0];
    quad(carton,[[s*.5,.767,-.5],[s*.5,.767,.5],p,p],[s,0,0]);
    for(const [y,h] of [[.095,.084],[.594,.167]]){
      quad(print,[[-.5,y,s*.511],[.5,y,s*.511],[.5,y+h,s*.511],[-.5,y+h,s*.511]],[0,0,s]);
      quad(print,[[s*.511,y,-.5],[s*.511,y,.5],[s*.511,y+h,.5],[s*.511,y+h,-.5]],[s,0,0]);
    }
  }
  box(print,-.5,.941,-.028,.5,1,.028);
  for(let j=0;j<7;j++){
    const p=(a,r)=>[r*sin(a),.36+.42*r*cos(a),.515];
    const a=2*j*PI/7,b=a+2*PI/7;
    quad(print,[p(a,.297),p(b,.297),p(b,.167),p(a,.167)],[0,0,1]);
  }
  lay('coldCarton',carton);lay('coldLabel',print);
  // Low-sided tapered yogurt pots and foil lids share the same silhouette.
  // The base is hidden against the carrier, so only the lid needs a cap.
  for(const [name,r] of [['coldPot',.403],['coldLid',.5]]){
    const G=[],p=(a,t,y)=>[cos(a)*t,y,sin(a)*t],mid=[0,1,0];
    for(let j=0;j<9;j++){
      const a=2*j*PI/9,b=2*(j+1)*PI/9;
      const A=p(a,.5,1),B=p(b,.5,1);
      quad(G,[p(a,r,0),A,B,p(b,r,0)],A);
      if(r===.5)quad(G,[A,B,mid,mid],[0,1,0]);
    }
    lay(name,G);
  }
  // Fan assembly in a single plane, recessed blades behind a wire guard.
  const fan=[],guard=[];
  const p=(a,r,z)=>[sin(a)*r,.5+cos(a)*r,z];
  for(let i=0;i<7;i++){
    const a=2*PI*i/7;
    quad(fan,[p(a,.083,0),p(a+.09,.413,.08),p(a+.62,.434,-.08),p(a+.74,.071,-.04)],[0,0,1]);
  }
  for(const r of [.142,.251,.362,.474]){
    const ring=Array.from({length:21},(_,i)=>p(i*PI/10,r,.16));
    tube(guard,ring,.008,4,true);
  }
  for(let i=0;i<4;i++){
    const a=i*PI/4;
    tube(guard,[p(a,-.488,.178),p(a,.488,.178)],.008,4);
  }
  lay('coldFan',fan);lay('coldGuard',guard);
  const flake=[];
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    const pt=(x,y)=>[x*cos(a)+y*sin(a),.5+y*cos(a)-x*sin(a),0];
    const arm=(x,y,u,v)=>{
      const k=.032/Math.hypot(u-x,v-y),b=(v-y)*k,d=(x-u)*k;
      quad(flake,[pt(x+b,y+d),pt(u+b,v+d),pt(u-b,v-d),pt(x-b,y-d)],[0,0,1]);
    };
    arm(0,.035,0,.48);
    for(const s of [-1,1])arm(s*.03,.26,s*.143,.364);
  }
  lay('coldFlake',flake);
}

export function freshwayCold(f,K){
  parts();
  const centre=-6.445;
  let n=0;
  const e=(mesh,x,y,z,w,h,d,c,m=metal,a=0,s=++n*.618034%1)=>
    K.emit(mesh,centre+x,y,z,w,h,d,c,m,a,s,Math.max(w,h,d)<.42?62:148);
  const b=(...a)=>e('box',...a);
  // The existing rear wall bounds the cold room. Left return rack faces
  // dry receiving. Floor and doorway stay flush for wheeled deliveries.
  b(.188,3.193,-3.134,3.632,.159,2.78,white);
  for(const s of [-1,1]){
    const X=s<0?-1.571:1.947;
    b(X,0,-3.134,.114,3.193,2.78,white);
    b(X-s*.066,.003,-3.144,.028,.179,2.74,galv);
    for(const z of [-2.635,-3.546])b(X-s*.059,.182,z,.006,3.009,.012,mist);
    const span=Math.abs(X)-1.017;
    b(s*(.96+span/2),0,-1.799,span,3.193,.11,white);
    b(s*.967,.002,-1.794,.05,2.504,.149,gasket);
    // Open leaves, rubber sweeps and replaceable steel kick plates.
    const x=s*1.45;
    b(x,.041,-1.614,.95,2.454,.123,white);
    b(x,.004,-1.62,.945,.046,.069,gasket);
    b(x,.057,-1.542,.937,.449,.024,galv);
    b(x,.514,-1.544,.942,.044,.022,amber);
    b(s*.964,.02,-1.61,.031,2.482,.145,gasket);
    for(const k of [-1,1]){
      const a=x+.292*k;
      b(a,2.39,-1.54,.105,.248,.04,steel);
      e('disc',a,2.565,-1.518,.122,.122,.06,gasket);
      e('disc',a,2.588,-1.482,.076,.076,.022,mist);
      e('disc',a,2.61,-1.46,.032,.032,.022,steel);
    }
    // Pressure release and double mounting bosses.
    b(s*1.142,.899,-1.533,.161,.402,.048,steel);
    for(const y of [.94,1.216])b(s*1.142,y,-1.459,.056,.049,.114,mist);
    b(s*1.142,.918,-1.387,.044,.373,.044,gasket);
    b(s*1.142,1.254,-1.387,.047,.044,.047,rust);
    b(x,1.785,-1.543,.397,.392,.023,lake);
    e('coldFlake',x,1.819,-1.528,.324,.324,.01,milk);
    // Gathered freezer strips sit behind both jambs on the inside rail.
    for(let j=0;j<6;j++){
      const u=s*(.905+j*.037),z=-1.965-.013*j;
      b(u,.033+j*.009,z,.139,2.409-j*.009,.01,shade([.17,.451,.499],.69+.114*j),china,s*(1.02+j*.054));
      b(u,2.43,z,.032,.081,.032,steel);
    }
  }
  b(0,2.502,-1.8,1.92,.691,.11,white);
  b(0,2.453,-1.8,1.916,.054,.157,gasket);
  b(0,2.48,-1.975,2.308,.058,.254,galv);
  b(0,2.501,-1.64,3.927,.215,.224,steel);
  b(0,2.513,-1.521,3.929,.046,.075,mist);
  b(0,2.718,-1.621,3.936,.057,.261,white);
  for(const s of [-1,1])b(s*1.917,2.544,-1.511,.072,.174,.084,gasket);
  // Display in Fahrenheit. Three and six share the same segment layout.
  b(0,2.804,-1.696,.488,.255,.121,steel);
  b(0,2.824,-1.628,.442,.216,.021,gasket);
  const led=(x,y,w,h)=>b(x,y,-1.613,w,h,.011,[.263,.948,.633],glow,0,1.8);
  for(const x of [-.13,-.011]){
    for(const y of [2.852,2.927,3.002])led(x,y,.081,.011);
    led(x+.041,2.865,.011,.06);
    led(x+(x<-.06?.041:-.041),2.94,.011,.06);
  }
  led(-.052,2.865,.011,.06);led(.081,2.984,.022,.022);
  led(.129,2.852,.012,.16);led(.169,3.002,.068,.011);led(.169,2.927,.068,.011);

  // Twin evaporator on hanging rods, coil enclosure, condensate
  // tray lip, insulated condensate line and cable conduit into rear wall.
  for(const s of [-1,1]){
    for(const z of [-4.303,-3.841])b(.758*s,3.046,z,.034,.147,.034,steel);
    b(s*.521,3.142,-2.758,.784,.051,.232,galv);
    b(s*.521,3.126,-2.758,.754,.017,.179,[.723,.89,1],glow,0,2.2);
  }
  b(0,2.463,-4.054,1.896,.602,.717,white);
  b(0,2.394,-4.061,1.867,.069,.667,galv);
  b(0,2.424,-3.713,1.908,.041,.077,mist);
  for(const s of [-1,1]){
    const x=s*.411;
    e('disc',x,2.505,-3.682,.528,.528,.039,gasket);
    e('coldFan',x,2.513,-3.646,.513,.513,.121,steel);
    e('disc',x,2.716,-3.635,.107,.107,.018,galv);
    e('coldGuard',x,2.499,-3.662,.54,.54,.291,mist);
    for(let j=0;j<6;j++)b(s*.824,2.551+j*.065,-3.692,.112,.023,.017,steel);
  }
  b(1.217,2.672,-4.259,.556,.074,.077,mist);
  b(1.487,2.667,-4.384,.073,.083,.278,mist);
  b(.792,2.289,-4.026,.064,.109,.067,white);
  b(.792,2.276,-4.275,.068,.069,.49,white);
  b(.792,2.271,-4.479,.1,.091,.076,galv);

  // Posts at each shelf end leave a 2.3 m central aisle. Keep leveling
  // feet and shelf clips out of the cart's turning radius.
  function rack(x,z,w,d,count){
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=x+s*(w*.5-.024),v=z+t*(d*.5-.024);
      b(u,0,v,.061,.046,.061,ink);
      b(u,.046,v,.032,.408*count-.059,.032,steel);
      b(u,.408*count-.015,v,.038,.033,.038,gasket);
    }
    for(let i=0;i<count;i++){
      const y=.17+i*.408;
      b(x,y-.035,z,w,.035,d,galv);
      b(x,y-.031,z+d*.5+.002,w-.082,.024,.009,mist);
    }
  }
  function tote(x,y,z,c,fill=true,a=0){
    e('coldCrate',x,y,z,.362,.284,.321,c,china,a);
    if(!fill)return;
    b(x,y+.139,z+.158,.123,.043,.01,milk,linen);
    b(x-.034,y+.142,z+.165,.031,.036,.006,c,linen);
    // Four square bottles per case. White shoulders with caps visible
    // just above the handles and through the observation slots.
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+.078*i,v=z+.069*j;
      b(u,y+.021,v,.142,.224,.129,milk,china);
      b(u,y+.245,v,.094,.038,.088,milk,china);
      b(u,y+.283,v,.059,.023,.057,c===fir?celery:c,china);
    }
  }
  function packs(x,y,z,count,c,a=0){
    for(let i=0;i<count;i++){
      const t=(i-(count-1)/2)*.103,u=x+cos(a)*t,v=z-sin(a)*t;
      const h=i===0&&c===rust?.214:.259;
      e('coldCarton',u,y,v,.094,h,.094,milk,linen,a);
      e('coldLabel',u,y,v,.094,h,.094,c,linen,a);
    }
  }
  rack(.123,-4.198,3.056,.522,5);
  for(const t of [-1,1])b(.118,0,-4.198+t*.222,.029,2.035,.028,steel);
  for(const [i,x,c] of [[0,-1.094,lake],[0,-.7,lake],[0,-.306,fir],[0,.507,fir],[0,.901,fir],[0,1.294,fir],
    [1,-1.098,rust],[1,-.699,rust],[1,.49,lake],[1,.899,lake],[3,1.28,fir],[4,-1.088,fir]]){
    tote(x,.17+i*.408,-4.176,c);
  }
  for(const [i,x,N,c] of [[2,-.953,6,lake],[2,-.345,4,lake],[2,.473,5,fir],[2,1.237,6,rust],
    [3,-.873,8,fir],[3,-.232,3,fir],[3,.547,7,lake],[4,.799,6,rust]]){
    const y=.17+i*.408;
    packs(x,y,-4.073,N,c);
    packs(x+.016,y,-4.212,N-1,c);
    b(x,y-.034,-3.925,.132,.028,.014,milk,linen);
    b(x-.038,y-.031,-3.914,.039,.021,.009,c,linen);
  }
  // Yogurt trays on the left, chilled deli boxes opposite. Individual
  // sleeves route stock toward the front with a free shelf for picking.
  rack(-1.257,-2.974,.443,1.573,4);
  rack(1.555,-2.981,.525,1.617,5);
  for(const i of [0,1,2,3]){
    const y=.17+i*.408;
    for(const z of i===2?[-3.376]:[-3.376,-2.602]){
      b(-1.237,y,z,.353,.087,.621,[.596,.484,.291],linen);
      for(let j=0;j<5;j++){
        const v=z-.236+j*.118;
        e('coldPot',-1.18,y+.087,v,.108,.127,.108,milk,china);
        e('coldLid',-1.18,y+.214,v,.114,.021,.114,i%2?fir:lake,china);
      }
    }
  }
  for(const i of [0,1,2,3,4]){
    const y=.17+i*.408;
    for(const z of i===4?[-3.364]:[-3.364,-2.609]){
      const h=i===3?.133:.254;
      for(let j=0;j<(i===3?2:1);j++){
        const v=y+j*(h+.002);
        b(1.555,v,z,.394,h,.638,i===1?fir:[.432,.274,.122],linen);
        b(1.555,v+h-.068,z,.41,.048,.65,i===1?celery:milk,linen);
        b(1.354,v+.024,z,.013,.072,.217,white,linen);
        b(1.345,v+.026,z-.079,.008,.067,.035,rust,linen);
      }
    }
  }
  // Stacks of empty returnables dock on a shallow skid on the dry side.
  b(-1.804,0,-3.277,.321,.09,1.496,steel);
  b(-1.804,.09,-3.277,.349,.045,1.523,mist);
  for(const [z,N,c] of [[-3.823,4,fir],[-3.441,3,fir],[-3.059,5,lake],[-2.677,2,lake]]){
    for(let i=0;i<N;i++)tote(-1.802,.135+i*.284,z,c,false,-PI/2);
  }
  f.mark('chilled holding',centre-.191,-4.025,1.137);
  Object.assign(f.special??={},{
    milkroom:[centre+.294,.157,1.51,6,3,75],
    milkstock:[centre-.022,-2.202,1.493,-6,5,86]
  });
}
