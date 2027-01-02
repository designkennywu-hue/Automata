// A two-height dispatch hall on the rear slab. Metres, +v toward Crew Mess.
// Photographic references and the deck survey are in chunk/audit/crew-yard.md.
import {lay,MESH} from '../meshes.js';
import {tube,box} from './under-base.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,wood,metal,linen,stone,ink,steel,mist,shade,honey,paper} from './room-kit.js';
import {crewCarrier,crewMark} from './crew-carrier.js';
import {crewService} from './crew-service.js';
import {crewJack} from './crew-jack.js';

const {PI}=Math;
const slate=[.042,.084,.102],jade=[.036,.179,.165],ice=[.607,.68,.636],
  amber=[.972,.406,.026],milk=[.9,.814,.619],rubber=[.012,.019,.023],
  zinc=[.317,.353,.362],enamel=[.096,.246,.189];
const deck=-.114,front=3.45,back=-3.75,half=6.6;
function shapes(){
  if(MESH.inYardBrace)return;
  // Triangular webs between fascia and jamb. One model for all six stations.
  const A=[],B=[],C=[],D=[];
  tube(A,[[0,.041,-.485],[0,.93,.425],[0,.93,-.49]],.033,6);
  tube(A,[[0,.95,-.175],[0,.58,.066],[0,.95,.22]],.021,6);
  lay('inYardBrace',A);
  // Group the small passive sections so a rib is never streamed on its own.
  for(let j=0;j<10;j++)box(B,-.46+j*.1,0,-.5,-.43+j*.1,1,.5);
  lay('inYardRibs',B);
  for(let j=0;j<11;j++)box(C,-.5,.019+j*.09,-.5,.5,.047+j*.09,.5);
  lay('inYardGrille',C);
  for(let i=0;i<12;i++){
    const x=-.49+i*.089;
    box(D,x,0,-.5,x+.011,1,.5);
  }
  for(let i=0;i<8;i++)box(D,-.5,.032+i*.13,-.4,.5,.044+i*.13,.4);
  lay('inYardWire',D);
}

function hall(K){
  const {b,emit,lit,cyl}=K;
  // The higher west bay has a continuous daylight slot above the dock hood.
  b(0,-.159,-.15,13.29,.145,7.26,zinc,stone);
  b(0,-.014,-.15,13.278,.014,7.245,enamel,stone);
  b(0,0,back,13.2,4.42,.174,ice,metal);
  for(let i=-5;i<=5;i++){
    const x=1.17*i;
    b(x,.07,back+.092,.026,4.323,.033,mist,metal);
    emit('inYardRibs',x,0,back-.096,1.17,4.42,.056,zinc,metal,0,0,164);
  }
  b(0,.123,back+.107,13.11,.19,.049,zinc,metal);
  for(const s of [-1,1]){
    const x=s*6.519;
    b(x,0,-.15,.162,1.51,7.016,ice,metal);
    b(x,2.927,-.15,.162,1.49,7.016,ice,metal);
    // Clear bays have an actual view onto the aircraft and the transfer rail.
    for(const y of [1.49,2.886])b(x,y,-.15,.222,.093,7.04,slate,metal);
    for(let i=-3;i<=3;i++)b(x,1.562,-.15+i*1.14,.135,1.34,.06,slate,metal);
    for(let j=0;j<3;j++)for(const y of [.02,2.982])
      emit('inYardRibs',s*6.613,y,-2.48+j*2.33,2.33,1.418,.047,mist,metal,PI/2,0,136);
    b(6.621*s,.134,-.15,.085,.317,7.06,jade,metal);
    b(s*6.391,.153,-.15,.114,.154,6.994,zinc,metal);
  }
  for(const [x,w] of [[-5.563,2.074],[.471,3.886],[5.995,1.21]]){
    b(x,0,front,w,3.609,.18,jade,metal);
    emit('inYardRibs',x,.161,front+.103,w,3.35,.063,slate,metal,0,0,154);
  }
  b(0,3.613,front,13.199,.803,.188,slate,metal);
  b(0,3.936,front+.115,13.274,.117,.128,amber,metal);
  for(const x of [-6.55,-4.506,-1.5,2.45,5.397,6.55]){
    b(x,0,front+.15,.15,3.774,.186,slate,metal);
    b(x,.073,front+.181,.191,.21,.218,zinc,metal);
    emit('inYardBrace',x,2.73,4.85,.98,.97,2.433,zinc,metal,0,0,180);
  }
  for(const x of [-3,3.9]){
    const outbound=x<0;
    // Dock cushions wrap just the uprights. The clean aisle remains open.
    for(const s of [-1,1]){
      const u=x+s*1.439;
      b(u,0,3.681,.26,3.056,.298,rubber,metal);
      for(const y of [.39,.572,2.421])b(u,y,3.839,.192,.079,.021,amber,metal);
      b(u,0,3.281,.119,2.982,.149,zinc,metal);
      const post=u+.2*s;
      b(post,deck,4.346,.326,.082,.326,slate,metal);
      cyl(post,deck+.073,4.346,.169,1.047,amber);
      for(let j=0;j<2;j++)cyl(post,.499+j*.263,4.346,.183,.106,rubber);
    }
    b(x,2.972,3.486,3.075,.641,.29,zinc,metal);
    b(x,2.913,3.715,3.163,.267,.246,rubber,metal);
    b(x,3.232,3.689,2.793,.32,.112,slate,metal);
    // One amber stripe for dispatch, two white for receipt.
    for(let i=0;i<(outbound?1:2);i++)b(x+(outbound?0:i*.24-.12),3.258,3.757,.138,.235,.038,outbound?amber:milk,metal);
    b(x,2.879,3.246,2.83,.176,.27,steel,metal);
    b(x,2.83,3.239,2.90,.068,.309,amber,metal);
    for(let j=0;j<9;j++)b(x,3.018,2.983-.297*j,2.775,.073,.283,mist,metal);
    for(const s of [-1,1])b(x+s*1.356,2.982,1.76,.101,.078,3.019,slate,metal);
    emit('inRamp',x,-.122,4.139,2.506,.122,1.32,zinc,metal);
    for(const s of [-1,1]){
      b(x+1.172*s,.001,1.481,.078,.008,3.885,amber,metal);
      b(x+1.179*s,deck-.006,5.497,.086,.014,1.361,amber,metal);
    }
    for(let j=0;j<3;j++)b(x+.495*(j-1),deck-.003,6.136,.289,.013,.099,ice,metal);
    lit(x,3.537,5.687,1.976,.065,.119,[.823,.969,1],2.16);
  }
  b(0,3.717,4.996,13.802,.15,2.784,zinc,metal);
  b(0,3.546,6.337,13.856,.344,.148,jade,metal);
  b(0,3.573,6.422,13.87,.066,.027,milk,metal);
  for(let j=0;j<23;j++)b(.6*(j-11),3.853,4.975,.038,.056,2.726,mist,metal);
  for(const x of [-3,3.9])b(x,3.601,5.687,2.253,.113,.23,slate,metal);
  crewMark(K,.43,2.366,3.603,1.42);
}

function lantern(K){
  const {b,emit,cyl,lit}=K;
  // Insulated split roof with an east-facing strip light over the cold line.
  b(-3.156,4.412,-.153,7.55,.201,7.882,slate,metal);
  b(3.623,5.203,-.15,6.437,.186,7.933,jade,metal);
  for(const s of [-1,1]){
    b(3.514,4.411,-.15+s*3.606,6.157,.795,.18,zinc,metal);
    b(3.59,5.165,-.15+s*3.915,6.553,.259,.137,mist,metal);
  }
  b(6.513,4.408,-.149,.166,.809,7.021,zinc,metal);
  for(let j=0;j<=8;j++)b(.52,4.612,-3.676+j*.88,.113,.612,.07,slate,metal);
  for(let j=0;j<20;j++){
    const x=-6.736+j*.7;
    b(x,x<.39?4.602:5.386,-.155,.052,.061,x<.39?7.793:7.882,zinc,metal);
  }
  // Receiving has a higher joist line. Keep the clear space under the tracks.
  for(const [x,W,y] of [[-3.025,6.99,4.41],[3.54,6,5.202]]){
    for(let j=0;j<5;j++){
      const z=-3.551+j*1.69;
      b(x,y-.237,z,W,.246,.067,zinc,metal);
      b(x,y-.263,z,W+.008,.049,.217,slate,metal);
    }
    for(const z of [-1.878,1.49]){
      for(const s of [-1,1])cyl(x+s*.733,3.644,z,.023,y-3.631,steel);
      b(x,3.529,z,2.033,.139,.372,slate,metal);
      lit(x,3.486,z,1.942,.064,.263,[.919,1,.946],2.46);
      K.point(x,3.384,z,5.133,z<0?[1,.875,.68]:[.806,.936,1],2.73);
    }
  }
  for(const [x,y] of [[-6.736,4.357],[6.736,5.136]]){
    b(x,y,-.136,.211,.248,8.01,zinc,metal);
    cyl(x,deck,-3.491,.154,y-deck+.12,jade);
    for(let j=0;j<4;j++)cyl(x,.25+j*1.23,-3.491,.191,.067,steel);
  }
  // Roof package over the chilled lockers, access louvres and insulated lines.
  for(const x of [-5.472,-2.297])b(x,4.611,-2.1,.127,.231,2.03,slate,metal);
  b(-3.89,4.819,-2.09,3.75,1.076,1.583,mist,metal);
  for(const x of [-4.794,-3]){
    cyl(x,5.889,-2.09,1.275,.146,zinc);
    cyl(x,6.021,-2.09,1.151,.043,rubber);
    cyl(x,6.058,-2.09,.324,.081,steel);
    for(let j=0;j<7;j++){
      const dx=(j-3)*.14;
      b(x+dx,6.069,-2.09,.022,.022,Math.sqrt(1.36-4*dx*dx),mist,metal);
    }
    b(x,4.991,-1.293,1.64,.742,.071,slate,metal);
    emit('inYardGrille',x,4.982,-1.25,1.606,.724,.07,steel,metal);
  }
  for(const z of [-1.732,-2.044]){
    b(-1.552,5.013,z,1.099,.16,.151,steel,metal);
    cyl(-1.08,4.606,z,.186,.537,zinc);
  }
}

// Half-height insulated rack trolley. Quantities vary by stage in the circuit.
function trolley(K,x,y,z,n,colour){
  const {b,emit,cyl}=K;
  for(const s of [-1,1])for(const t of [-1,1]){
    cyl(x+s*.23,y,z+t*.325,.094,.124,rubber);
    b(x+s*.232,y+.091,z+t*.321,.074,.101,.083,steel,metal);
    b(x+s*.272,y+.183,z+t*.381,.043,1.241,.045,zinc,metal);
  }
  b(x,y+.145,z,.646,.081,.871,slate,metal);
  b(x,y+.209,z-.382,.502,1.167,.04,mist,metal);
  b(x,y+1.371,z,.602,.063,.828,colour,metal);
  for(const s of [-1,1]){
    b(x+s*.27,y+.253,z,.037,1.117,.721,steel,metal);
    emit('inYardGrille',x+s*.244,y+.236,z,.676,1.114,.034,mist,metal,PI/2,0,47);
  }
  for(let i=0;i<n;i++){
    const Y=y+.24+.10026*i;
    b(x,Y,z,.467,.036,.649,shade(mist,1.12-.041*i),metal);
    b(x,Y+.026,z+.31,.481,.048,.047,colour,metal);
  }
  b(x,y+1.429,z+.272,.332,.009,.139,paper,linen);
  for(let i=0;i<3;i++)b(x-.021*i,y+1.436,z+.232+.036*i,.218-.046*i,.005,.01,ink,linen);
}

function packing(K,f){
  const {b,cyl,emit,lit}=K;
  // Cold bank sits immediately under its plant. The raised lower rail
  // keeps carts away from the doors and instrument pods.
  for(let i=0;i<3;i++){
    const x=-5.39+1.719*i;
    b(x,0,-3.117,1.676,2.687,.968,i===1?slate:ice,metal);
    b(x,2.343,-2.594,1.631,.319,.102,slate,metal);
    emit('inYardGrille',x-.236,2.366,-2.519,1.111,.292,.087,zinc,metal);
    b(x+.533,2.42,-2.522,.428,.176,.042,rubber,metal);
    lit(x+.47,2.471,-2.494,.161,.079,.031,[.18,1,.482],1.44);
    for(let j=0;j<2;j++){
      const u=x-.392+.789*j;
      b(u,.154,-2.588,.753,2.124,.084,steel,metal);
      b(u,.235,-2.531,.646,1.989,.038,ice,metal);
      b(u,.695,-2.503,.469,.608,.042,mist,metal);
      for(const y of [.871,1.33])b(u+.212,y,-2.448,.051,.038,.146,slate,metal);
      cyl(u+.212,.849,-2.389,.049,.53,slate);
      b(u,1.667,-2.5,.248,.179,.043,i===2?amber:jade,metal);
    }
    b(x,.049,-2.558,1.656,.142,.281,rubber,metal);
  }
  // One clear metre between trolley bumpers and the nearest locker grip.
  for(const x of [-6.343,-4.79])b(x,.001,-.719,.056,.006,1.337,milk,metal);
  for(const z of [-1.39,-.046])b(-5.564,.001,z,1.602,.008,.066,amber,metal);
  trolley(K,-5.21,0,-.853,6,jade);trolley(K,-5.92,0,-.642,9,amber);
  f.mark('chilled lockers',-3.65,-2.334,1.101);
  f.mark('packed trays',-5.21,-.853,1.14);
  // Back-wall bench, shelving and a label printer clear of the central turn.
  for(const [x,width,n] of [[-.44,1.28,2],[1.275,2.136,3],[3.411,2.136,3]]){
    b(x,0,-3.116,width-.16,.128,.901,ink,metal);
    b(x,.112,-3.105,width-.017,.736,.922,jade,metal);
    b(x,.841,-3.118,width-.004,.082,1.076,mist,metal);
    b(x,.913,-3.564,width-.033,.38,.071,zinc,metal);
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)*.5)*(width-.06)/n;
      b(u,.158,-2.624,(width-.112)/n,.643,.069,enamel,metal);
      b(u,.689,-2.581,.298,.041,.057,ice,metal);
    }
  }
  for(const x of [-.894,.812,3.445,4.291]){
    b(x,1.009,-3.513,.058,1.609,.072,slate,metal);
    b(x,1.708,-3.267,.054,.08,.526,steel,metal);
  }
  b(1.728,1.786,-3.279,5.174,.069,.524,ice,metal);
  lit(1.731,1.749,-3.083,4.975,.047,.054,[1,.788,.48],1.88);
  for(let j=1;j<7;j++){
    const x=-1.386+j*.794;
    b(x,1.855,-3.261,.643,.368,.421,j%3?mist:jade,metal);
    b(x,2.198,-3.261,.693,.056,.456,j%3?slate:amber,metal);
    b(x,1.973,-3.041,.244,.108,.037,paper,linen);
    b(x,1.999,-3.018,.151,.026,.013,steel,metal);
  }
  crewCarrier(K,1.077,.923,-2.92);
  crewCarrier(K,-.526,.923,-2.948,-.079,true);
  b(.381,.923,-3.115,.571,.292,.482,slate,metal);
  b(.381,1.206,-3.117,.535,.075,.464,ice,metal);
  b(.362,1.013,-2.863,.353,.084,.055,rubber,metal);
  b(.361,1.046,-2.756,.279,.014,.185,milk,linen);
  b(.361,.933,-2.663,.275,.119,.012,milk,linen);
  for(let j=0;j<12;j++)b(.263+.018*j,.964,-2.654,.004+(j%3)*.002,.052,.008,rubber,metal);
  for(let i=0;i<3;i++){
    const x=1.814+i*.51;
    for(let j=0;j<3+i;j++){
      b(x,.923+j*.047,-3.105,.449,.044,.565,mist,metal);
      b(x,.943+j*.047,-2.819,.46,.021,.037,steel,metal);
    }
  }
  b(3.914,.923,-3.08,.815,.226,.542,slate,metal);
  b(3.914,1.143,-3.08,.868,.049,.603,zinc,metal);
  for(const s of [-1,1])b(3.914+s*.275,.967,-2.792,.167,.109,.034,s===1?jade:amber,metal);
  f.mark('meal carrier',-.526,-2.948,1.182);
  f.mark('label printer',.361,-2.663,1.001);
  f.mark('check scale',3.914,-3.08,1.195);
}

function intake(K,f){
  const {b,emit,cyl,roll}=K;
  // Pallet bay against the blind end of the cross aisle. Straps sit proud
  // of the fibreboard, with less stock beside the checking scale.
  for(let j=0;j<3;j++){
    const z=-3.19+j*1.735;
    for(const x of [5.415,6.28]){
      b(x,0,z,.088,3.35,.084,jade,metal);
      b(x,.032,z,.147,.331,.148,amber,metal);
      for(let k=0;k<8;k++)b(x-.047,.751+.296*k,z,.015,.065,.025,ink,metal);
    }
    if(j===2)break;
    for(let k=0;k<=3;k++){
      const y=.132+k*.933;
      b(5.871,y,z+.863,.901,.082,1.692,steel,metal);
      b(5.404,y-.045,z+.865,.073,.121,1.672,amber,metal);
      for(let i=0;i<2;i++){
        const v=z+.441+i*.803;
        const count=k===3?0:Math.floor(roll()*3)+1;
        for(let l=0;l<count;l++){
          const c=shade(honey,.739+roll()*.54),Y=y+.082+l*.241;
          b(5.829,Y,v,.737,.236,.703,c,wood);
          b(5.452,Y+.076,v+.141,.025,.128,.175,paper,linen);
          for(const s of [-1,1])b(5.828,Y+.002,v+.257*s,.764,.241,.026,slate,metal);
        }
      }
    }
  }
  // Side-on electric truck and a short dock scale. No mobile physics.
  crewJack(K,4.694,0,1.285,-.021);
  f.mark('pallet jack',4.694,1.285,.331);
  f.mark('dry goods',5.4,-.52,1.31);
  // Two-sided pack island and raised ticket rail leave both door axes free.
  for(let i=0;i<4;i++){
    const x=-.877+i*.823;
    b(x,.031,.92,.731,.11,1.106,rubber,metal);
    b(x,.129,.92,.799,.715,1.174,jade,metal);
    b(x,.233,1.519,.702,.544,.036,enamel,metal);
    b(x,.624,1.553,.341,.054,.064,zinc,metal);
  }
  b(.358,.821,.926,3.364,.104,1.403,mist,metal);
  b(.358,.846,1.634,3.378,.059,.038,slate,metal);
  for(const x of [-1.203,1.916])cyl(x,.921,.92,.038,.956,zinc);
  b(.357,1.853,.92,3.263,.066,.069,steel,metal);
  for(let j=0;j<9;j++){
    const x=-1.038+.244*j;
    if(j===3||j===7)continue;
    b(x,1.611,.924,.144,.255,.009,j<3?milk:ice,linen);
    b(x,1.799,.914,.096,.057,.038,j<3?amber:jade,metal);
    for(let k=0;k<4;k++)b(x+.006*k,1.649+.033*k,.916,.095-.008*k,.012,.008,steel,linen);
  }
  crewCarrier(K,-.776,.925,1.279,.073);
  crewCarrier(K,.016,.925,1.307,0,true);
  for(let i=0;i<2;i++){
    const x=.86+i*.509;
    b(x,.925,1.271,.442,.203,.472,jade,metal);
    b(x,1.107,1.271,.448,.031,.486,mist,metal);
    b(x,.981,1.506,.182,.067,.026,paper,linen);
  }
  f.mark('seal bench',-.776,1.279,1.23);
}

// Plate only two crossings. The unsupported gaps between them stay visible.
function apron(K,f){
  const {b,cyl,emit}=K;
  const seam=8.03;
  for(const [x,w] of [[-3,3.8],[-10.6,3.46]]){
    b(x,-.166,seam,w,.095,1.049,slate,metal);
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*w/4;
      b(u,-.083,seam,w/4-.011,.026,1.036,zinc,metal);
      for(const s of [-1,1])for(const t of [-1,1])
        cyl(u+s*(w/8-.096),-.06,seam+t*.394,.053,.016,steel);
    }
    for(const s of [-1,1]){
      const u=x+(w*.5-.094)*s;
      b(u,-.058,seam,.178,.015,1.038,amber,metal);
      for(let k=-2;k<=2;k++)b(u,-.044,seam+k*.208,.164,.008,.092,slate,metal,-.26);
      b(x,-.129,seam+s*.535,w-.012,.061,.073,mist,metal);
    }
    for(const s of [-1,1]){
      b(x+s*1.178,-.103,9.724,.083,.017,2.224,milk,metal);
      b(x+s*1.178,-.12,6.847,.083,.018,1.267,amber,metal);
    }
  }
  // Curbside guide to the ground cart corral. Keep x371.6 clear for the
  // tug route to the crossing and the mess charger behind the kiosk.
  for(let j=0;j<13;j++){
    b(-11.98,-.122,6.901-j*.722,.094,.016,.397,amber,metal);
    b(-9.263,-.12,6.889-j*.722,.083,.016,.413,milk,metal);
  }
  for(const z of [5.253,3.592]){
    for(const s of [-1,1]){
      const x=-14.3+1.692*s;
      b(x,deck,z,.234,.056,.238,zinc,metal);
      cyl(x,deck+.031,z,.116,1.12,amber);
      cyl(x,.698,z,.131,.142,slate);
    }
  }
  for(const s of [-1,1]){
    const x=-14.3+s*1.692;
    emit('inYardWire',x,.118,4.41,1.562,.813,.033,zinc,metal,PI/2,0,65);
    b(x,.888,4.41,.095,.089,1.651,amber,metal);
  }
  for(const y of [.142,.928])b(-14.3,y,3.594,3.36,.073,.095,amber,metal);
  emit('inYardWire',-14.3,.202,3.594,3.223,.742,.036,steel,metal,0,0,78);
  for(let j=0;j<3;j++)trolley(K,-15.356+1.013*j,deck,4.248+.202*j,j,amber);
  f.mark('empty trolley park',-14.3,4.512,.981);
  // A fold-out wing beside the service shelf. The central 880 mm of
  // the hatch stays clear, including a 200 mm collision probe each side.
  b(-4.249,1.094,12.146,.374,.057,.39,steel,metal);
  b(-4.26,1.072,11.943,.356,.066,.022,amber,metal);
  for(const u of [-4.084,-4.355]){
    b(u,.821,12.439,.04,.291,.195,zinc,metal);
    b(u,1.049,12.217,.049,.047,.556,slate,metal);
    for(let i=0;i<5;i++)b(u,.846+.047*i,12.31-.069*i,.034,.068,.101,steel,metal);
  }
  crewCarrier(K,-4.042,1.152,12.16,PI);
  f.mark('meal drop',-4.042,12.16,1.42);
}

export function crewYard(w,batches,start){
  if(w.crewYard)return start;
  shapes();
  const f=frame(361,330.055,6300.83,PI);
  const S={biome:'wall',type:'provisions',accent:jade,offset:-3,H:5.21,frontEdge:front,wall:ice,variant:1,flip:1};
  Object.assign(f,{type:S.type,title:'Provisions · Rear apron',layout:'Twin docks and tray packing',
    keys:['yarddoor','yardline','yardpack'],looks:[],
    volume:{w:2*half,d:front-back,center:-.15,back,H:S.H},
    route:[[-3,7.28],[-3,4.731],[-3,2.61],[-3,.114],[-2.501,-1.386],[-.596,-1.879],[-.596,-2.06]]});
  register(f,'wall',f.title,S);
  f.property.note='Catering supply depot · receive cartons, seal trays and return empty racks';
  f.property.footprint={width:2*half,depth:front-back,storeys:1};
  f.mark('intake door',3.9,front);
  f.freightEntry='yardintake';
  f.freightRoute=[[3.43,6.54],[3.43,3.361],[3.34,2.48],[3.251,.293],[3.61,-1.46]];
  const K=kit(f,94,S);
  hall(K);lantern(K);packing(K,f);intake(K,f);
  const outside={...S,frontEdge:-50};
  const ramp=kit(f,95,outside);
  apron(ramp,f);
  const annex=kit(frame(380,329.938,6285.6,0),96,outside);
  crewService(annex);
  f.lights=new Float32Array(K.lamps);
  const views={
    yarddoor:[-3,7.28,1.65,0,-3,79],yardline:[-3.206,2.465,1.61,-34,7,82],
    yardpack:[-.596,-2.06,1.65,0,26,72],yardcross:[-3,11.29,1.65,-14,-4,78,'Hatch approach'],
    yardintake:[3.43,6.54,1.65,0,1,67,'Receipt door'],yardroof:[-10,16,11,-31,30,58,'Split roof'],yardhangar:[-10.6,-2.6,2.1,180,-1,63,'Hangar sightline'],
    yardmark:[-1.42,6.763,1.505,-31,-14,62,'Transfer symbol'],
    yardjack:[3.109,-.527,1.184,-143,12,65,'Battery and tiller'],
    yardwheel:[5.697,1.532,.784,92,24,59,'Pallet runners'],
    yardhatch:[-3,11.29,1.554,180,9,82,'Hatch counter'],
    yardtruck:[3.278,3.049,1.373,-37,17,63,'Loaded pallet'],
    yardscale:[3.61,-1.46,1.546,-14,16,67,'Check scale'],
    yardrack:[3.424,-.533,1.46,-70,-2,79,'Dry stores'],
    yardcold:[-2.011,-.739,1.623,42,9,80,'Cold line'],
    yardtray:[-4.113,.807,1.298,42,14,65,'Rack trolleys'],
    yardlid:[-.25,-2.163,1.943,19,42,27,'Half pans'],
    yardseal:[.219,2.211,1.591,29,21,72,'Sealing bench'],
    yardexit:[-3.387,-1.65,1.659,-171,2,78,'Outbound aisle'],
    yardback:[-3,7.034,1.645,180,4,73,'Mess hatch'],
    yardcase:[-4.421,11.085,1.704,-159,20,42,'Hatch delivery'],
    yardreturn:[-11.719,7.294,1.614,42,13,74,'Return corral'],
    yardjoint:[-7.2,12.08,3.45,0,28,76,'Joint covers'],
    yardmeter:[-15.941,9.412,1.65,152,-3,72,'Dispatch services']
  };
  for(const [key,[u,v,y,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const view=w.shotsExtra[key]={x,y:f.y+y,z,yaw:180+yaw,pitch,fov,dist:0,mood:'day',
      indoor:Math.abs(u)<half&&v<front&&v>back};
    w.walkSpots.push(view);
    if(label)f.looks.push({id:key==='yardscale'?'receiving':key,key,label});
  }
  delete f.mark;
  w.places.push([f.title,...f.at(-3,6.715),'yarddoor']);
  w.crewYard=true;
  w.interiors.push(f);
  for(const [part,x,z,r] of [[K,361,6299.5,10.46],[ramp,370,6295.86,12.64],[annex,380,6286,5.24]])
    for(const {mesh,near,rows} of part.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+1.925,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  return start;
}

