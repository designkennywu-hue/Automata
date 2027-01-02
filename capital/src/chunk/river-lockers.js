// Seoul's Mapo-gu parcel lockers inspired the varied door sizes, central
// touchscreen and simple pictograms. This staffed riverside version adds a
// separate landing bay and a parcel route around the end of the counter.
// https://www.khan.co.kr/article/202110261119001
// https://www.welfarehello.com/community/hometownNews/75799d92-ee37-4c0d-901d-8fe951ab42dd
// Original letterforms, carrier and station. Sizes in metres are estimates.
import {lay,MESH} from '../meshes.js';
import {bar,letters} from './channel-letters.js';
import {metal,wood,stone,linen,china,steel,glow,shade} from './room-kit.js';
const g=.045,A=Math.PI/2,X=-8.115,navy=[.023,.063,.101],dusk=[.051,.119,.158],black=[.021,.026,.027],
  orange=[.779,.148,.043],jade=[.022,.334,.27],mint=[.079,.839,.656],ivory=[.818,.773,.649],
  tin=[.459,.502,.49],salt=[.715,.736,.698],ash=[.526,.325,.133],kraft=[.491,.293,.134],tape=[.67,.505,.268];
function forms(){
  if(MESH.inHangangPost)return;
  for(const n of ['PARCEL','PICKUP','AIR'])letters(n);
  // 택배 on an enamel lintel. Two strokes never share an exposed front face.
  const F=[];
  let i=0;
  function stroke(x,y,u,h){
    bar(F,x-.5,y,u-.5,h,.051,-.49,.789+(i++%5)*.049);
  }
  function ae(x,y,h){
    stroke(x,y,x,h);stroke(x+.106,y,x+.106,h);stroke(x,(y+h)/2,x+.106,(y+h)/2);
  }
  for(const y of [.885,.697,.509])stroke(.026,y,.201,y);
  stroke(.056,.509,.056,.885);ae(.274,.406,.951);
  stroke(.074,.321,.382,.321);stroke(.364,.321,.364,.038);
  for(const x of [.578,.744])stroke(x,.174,x,.876);
  for(const y of [.193,.536])stroke(.578,y,.744,y);
  ae(.841,.074,.952);
  lay('inHangangPost',F);
}
// The local counter runs left to right along u. Positive d is customer side.
function fixtures(K){
  function emit(name,u,y,d,w,h,l,c,m=metal,a=0,seed,range){
    K.emit(name,X+d,y,-u,w,h,l,c,m,A+a,seed,range);
  }
  const b=(...args)=>emit('box',...args),lit=(u,y,d,w,h,l,c,p=1.62)=>b(u,y,d,w,h,l,c,glow,0,p,148);
  const cyl=(u,y,d,w,h,c,m=metal)=>emit('cyl',u,y,d,w,h,w,c,m);
  const sign=(name,u,y,d,w,h)=>emit(name,u,y,d,w,h,.021,ivory,glow,0,1.418,148);
  function parcel(u,y,d,c=kraft,s=1){
    b(u,y,d,.454*s,.289*s,.331*s,c,linen);
    b(u,y+.289*s,d,.086*s,.005,.334*s,tape,linen);
    b(u,y+.17*s,d+.1655*s+.0025,.086*s,.119*s,.005,tape,linen);
    b(u-.088*s,y+.047*s,d+.169*s,.171*s,.107*s,.006,ivory,linen);
    for(let i=0;i<6;i++)b(u+(-.151+i*.023)*s,y+.063*s,d+.173*s,(.007+.004*(i%3))*s,.043*s,.005,black,metal);
    b(u+.142*s,y+.207*s,d+.168*s,.082*s,.042*s,.006,orange,linen);
  }
  return {emit,b,cyl,lit,sign,parcel};
}
function kiosk({b,cyl,lit,sign,emit,parcel}){
  // A galvanized shell wraps the staff area. Return slot on the left,
  // self-service cabinets on the right, window to the central aisle.
  b(0,g,-1.358,4.932,.059,3.599,navy,stone);
  b(0,.104,-3.059,4.912,2.768,.142,dusk);
  b(2.387,.104,-1.264,.139,2.768,3.447,dusk);
  b(-2.387,.104,-.477,.139,2.768,1.873,dusk);
  b(-2.387,.104,-2.862,.139,2.768,.247,dusk);
  b(-2.387,2.372,-2.077,.139,.50,1.322,dusk);
  // Steel entry jambs and a roof membrane with turned fascia.
  for(const d of [-1.431,-2.724])b(-2.386,.106,d,.164,2.278,.053,navy);
  b(0,2.872,-1.159,5.076,.179,4.121,navy);
  b(0,3.051,-1.159,5.114,.041,4.151,tin);
  b(0,2.298,.369,4.634,.574,.157,ivory);
  for(const s of [-1,1]){
    b(s*2.106,.104,.357,.421,2.19,.205,ivory);
    for(let i=-2;i<=2;i++)b(s*2.106+i*.067,.123,.472,.034,2.149,.029,ash,wood);
    b(s*1.869,1.022,.337,.046,1.276,.147,navy);
  }
  b(0,2.283,.482,4.06,.068,.166,steel);
  for(let i=0;i<4;i++)b(0,2.183+.024*i,.427,3.676,.02,.043,tin);
  b(0,2.413,.453,3.07,.418,.046,orange);
  sign('inHangangPost',-.931,2.462,.488,.683,.317);
  sign('valePARCEL',.459,2.516,.488,1.543,.214);
  lit(0,2.831,.729,4.46,.041,.075,[1,.738,.456],2.417);
  lit(0,2.834,-1.611,2.351,.038,.215,ivory,2.076);
  // Sorting pigeonholes at eye height behind the agent and lower reserve.
  b(0,.104,-2.706,4.496,.746,.516,navy);
  for(let j=0;j<4;j++){
    const y=.85+.446*j;
    b(0,y,-2.684,4.53,.046,.608,ash,wood);
    for(let i=-3;i<=3;i++){
      const u=i*.626;
      if(j<3){
        b(u-.302,y+.046,-2.723,.021,.4,.461,steel);
        if((i+2*j)%4!==0)parcel(u,y+.046,-2.649,j%2?kraft:ash,.79+.149*Math.sin(i+2*j));
        else for(let n=0;n<3;n++)b(u,y+.046+n*.074,-2.579,.441,.074,.31,n===2?orange:salt,linen,.04*n);
      }
      b(u,y+.004,-2.374,.171,.035,.013,ivory,linen);
    }
  }
  b(2.185,.896,-2.723,.021,1.292,.461,steel);
  // Counter, label printer, client-side scale and staff monitor.
  b(0,.104,.243,3.776,.819,.571,navy);
  b(0,.923,.246,3.823,.079,.771,ash,wood);
  b(0,.146,.545,3.687,.715,.043,jade);
  for(let i=0;i<21;i++)b(-1.74+i*.174,.158,.562,.036,.692,.02,shade(jade,.48),metal);
  b(.317,1.002,.218,.769,.096,.568,tin);
  b(.317,1.098,.218,.749,.031,.514,steel);
  b(.317,1.021,.505,.352,.056,.016,navy);
  lit(.318,1.037,.514,.113,.016,.006,mint);
  parcel(.293,1.129,.243,kraft,1.07);
  b(-1.127,1.002,.207,.383,.035,.229,steel);
  b(-1.127,1.037,.126,.074,.249,.042,black);
  b(-1.127,1.173,.146,.548,.326,.046,black);
  b(-1.127,1.237,.172,.281,.175,.022,steel);
  for(let j=0;j<7;j++)b(-1.224+j*.033,1.267,.187,.013,.096,.008,black);
  b(-.553,1.002,.422,.308,.036,.249,navy);
  b(-.553,1.038,.422,.277,.009,.21,dusk,china);
  b(-.553,1.047,.481,.183,.005,.029,mint,china);
  b(1.338,1.002,.143,.419,.251,.324,navy);
  b(1.338,1.253,.143,.425,.025,.328,salt);
  b(1.338,1.154,.307,.255,.037,.012,black);
  b(1.338,1.166,.386,.188,.007,.159,ivory,linen);
  for(let j=0;j<6;j++)b(1.285+j*.023,1.173,.402,.008,.004,.064,black);
  // Swivel stool, coils of tape and collection envelopes.
  cyl(-.724,.104,-.881,.463,.029,steel);
  cyl(-.724,.133,-.881,.068,.403,black);
  emit('inStool',-.724,.536,-.881,.402,.088,.402,orange,linen);
  for(let i=0;i<3;i++)emit('inHoop',.959,1.002+.039*i,.322,.123,.039,.123,tape,linen);
  for(let j=0;j<4;j++)b(-1.562,1.002+.018*j,.399,.283,.018,.178,j%2?ivory:ash,linen,.065*j);
}
function lockers({b,lit,sign}){
  const C=5.084;
  b(C,g,.004,4.948,.116,.672,steel);
  b(C,.161,-.006,4.974,2.211,.788,navy);
  b(C,2.372,.115,5.019,.072,1.076,tin);
  b(C,2.036,.397,4.895,.313,.047,orange);
  sign('valePICKUP',C,2.103,.432,1.032,.169);
  lit(C,2.354,.593,4.724,.019,.06,ivory);
  for(let i=-4;i<=4;i++){
    const u=C+i*.543;
    if(!i)continue;
    const levels=Math.abs(i)%2?[.203,.779,1.183,1.432,1.697,2.008]:[.203,.671,1.06,1.455,2.008];
    for(let j=1;j<levels.length;j++){
      const y=levels[j-1],h=levels[j]-y-.01;
      b(u,y,.408,.534,h,.052,(i+j)%7?ivory:shade(salt,.762));
      b(u+.181,y+h*.5,.438,.081,.033,.013,steel);
      b(u-.206,y+h-.054,.436,.073,.024,.007,j%2?shade(jade,.48):orange);
      if(i===-1&&j===3)lit(u+.181,y+h*.5+.008,.447,.061,.014,.006,mint,2.37);
    }
  }
  b(C,.204,.412,.526,1.803,.078,jade);
  b(C,1.14,.461,.449,.565,.05,black);
  b(C,1.174,.49,.405,.491,.016,dusk,china);
  for(let i=0;i<4;i++){
    const x=C-.097+i%2*.196,y=1.218+Math.floor(i/2)*.207;
    b(x,y,.503,.171,.182,.011,i===1?orange:jade,china);
    b(x,y+.046,.511,.081,.071,.009,ivory,china);
    b(x,y+.061,.517,.056,.04,.007,dusk,china);
  }
  b(C,.831,.482,.342,.158,.123,navy);
  b(C,.889,.546,.21,.048,.016,black);
  lit(C,.918,.555,.168,.006,.005,mint);
  for(let i=0;i<5;i++)b(C,.303+.061*i,.452,.341,.023,.013,navy);
}
function courier({b,emit,lit,cyl,parcel,sign}){
  const u=-4.511;
  b(u,g,-.314,1.976,.092,1.708,navy);
  b(u,.137,-.314,1.832,.548,1.617,steel);
  b(u,.685,-.314,1.999,.046,1.736,jade);
  cyl(u,.731,-.314,1.277,.016,black);
  emit('inHoop',u,.747,-.314,1.148,.008,1.148,ivory,metal);
  for(const s of [-1,1]){
    b(u+.179*s,.747,-.314,.052,.009,.357,ivory);
    b(u+.863*s,.731,-.308,.068,.08,1.551,navy);
    for(let i=-2;i<=2;i++)lit(u+.863*s,.811,-.308+.319*i,.046,.01,.169,mint);
    b(u+.619*s,.213,.505,.423,.392,.018,navy);
    for(let j=0;j<8;j++)b(u+.619*s,.249+.042*j,.517,.298,.013,.009,steel);
  }
  b(u,.747,-.314,.304,.009,.052,ivory);
  b(u,.167,.504,.622,.471,.038,orange);
  sign('valeAIR',u,.312,.536,.392,.178);
  // Trolley with caster forks, open rail and paper waybill.
  const q=-6.441,p=2.129;
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=q+s*.479,d=p+t*.292;
    emit('disc',x,g,d,.148,.148,.064,black,metal);
    emit('disc',x,g+.041,d,.066,.066,.083,tin,metal);
    b(x,g+.116,d,.054,.086,.053,steel);
    cyl(x,.247,d,.031,.358,tin);
  }
  b(q,.23,p,1.164,.054,.774,dusk);
  for(const s of [-1,1]){
    cyl(q-.534,.284,p+s*.298,.038,.911,steel);
    b(q,.584,p+s*.292,1.082,.033,.035,steel);
  }
  b(q-.534,1.17,p,.051,.046,.679,black);
  b(q-.534,.672,p,.042,.035,.624,tin);
  b(q-.534,.553,p,.022,.203,.237,orange,linen);
  parcel(q-.246,.284,p,ash,1.142);
  parcel(q+.287,.284,p,kraft,.912);
  parcel(q-.261,.619,p,ivory,.94);
}
export function riverLockers(K,f){
  forms();
  const kit=fixtures(K);
  kiosk(kit);lockers(kit);courier(kit);
  f.mark?.('dispatch scale',X+.218,-.317,1.129);
  f.mark?.('locker pickup',X+.49,-5.084,1.382);
  f.mark?.('courier pad',X-.314,4.511,.747);
  f.mark?.('parcel trolley',X+2.129,6.441,.284);
}
