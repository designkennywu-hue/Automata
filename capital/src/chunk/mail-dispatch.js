// Service side of the residential letterbox pier. The street-facing mail slot
// and the board-game corner stay separate from the courier's collection lane.
// Singapore Centre for Liveable Cities, Urban Solutions 21, p.53. Pick locker
// photo, contrasting door sizes and the shared parking-deck setting.
// https://isomer-user-content.by.gov.sg/50/958052c7-cb58-433e-9441-73ed1a4d047c/07_essay_how-singapore-is-reinventing-itself-in-the-new-era-of-uban-logistics.pdf#page=8
// SingPost, Parcel Santa. 47 x 43 cm compartment with 9, 19 or 39 cm side.
// https://www.singpost.com/business/delivery-solutions/domestic-delivery/parcel-santa
import {metal,brass,stone,china,linen,steel,mist,blue,ink,bronze,paper,porcelain,shade} from './room-kit.js';

const jade=[.052,.208,.194],saffron=[.835,.449,.042],clay=[.57,.137,.034];
const mint=[.16,.967,.691],warm=[1,.797,.505];
const centre=.495,wall=16.794;
export function dispatch(w,f,K){
  const {b,lit}=K;
  // U and V are in the financial flat's ground frame. The 6 m support
  // pier is solid. Two regular banks flank a recessed service machine.
  const face=(u,y,d,...args)=>b(u,y,wall+d,...args);
  const led=(u,y,d,...args)=>lit(u,y,wall+d,...args);
  const base=stone|128;
  face(0,-.111,.031,5.969,1.112,.093,blue,stone|192);
  face(0,.993,.052,5.978,.049,.124,bronze,brass);
  face(0,3.113,.157,5.979,.285,.323,jade,metal);
  for(const x of [-2.868,2.876]){
    face(x,-.113,.09,.156,3.241,.19,steel,metal);
    for(const y of [.18,2.341])face(x,y,.125,.199,.078,.178,mist,metal);
  }
  // Locker feet sit behind a replaceable kick rail above the wash channel.
  face(.034,-.077,.264,5.271,.222,.476,steel,base);
  face(.034,.122,.302,5.362,.066,.557,ink,metal);
  face(.034,.178,.287,5.326,2.092,.507,shade(blue,.497),metal);
  face(.034,2.269,.29,5.381,.087,.593,bronze,brass);
  for(const u of [-2.597,2.664])face(u,.154,.309,.087,2.184,.548,jade,metal);

  // Mixed-height drawers with an ID plate and flush finger pull. Smaller
  // doors go up high. Full depth parcels enter through the lower leaves.
  const patterns=[[4,4,4,3,2,2,1],[4,4,4,4,2,2],[4,4,3,3,2,2,2]];
  for(const [j,x] of [-2.279,-1.776,-1.273,1.841,2.344].entries()){
    let y=.197;
    for(const [k,n] of patterns[j%3].entries()){
      const h=n*.101-.012,color=j<3?saffron:mist;
      face(x,y,.564,.491,h,.061,shade(color,1-.036*((2*j+k)%3)),metal);
      face(x-.16,y+h-.069,.601,.131,.053,.018,ink,metal);
      face(x-.175,y+h-.054,.612,.051,.019,.008,paper,linen);
      face(x+.139,y+.036,.598,.145,.021,.014,shade(ink,.82),metal);
      if(n>2)face(x+.139,y+.032,.608,.139,.012,.01,steel,metal);
      y+=n*.101;
    }
  }

  // Staff terminal, sealed code reader, receipt outlet and access grille.
  face(-.698,.193,.559,.587,2.012,.097,jade,metal);
  face(-.702,1.213,.628,.481,.535,.086,ink,metal);
  led(-.702,1.256,.676,.427,.452,.015,[.013,.092,.126],1.11);
  for(let i=0;i<3;i++)led(-.713,1.627-i*.061,.689,.324-.061*i,.024,.009,[.754,.89,.914],1.22);
  led(-.699,1.312,.689,.317,.091,.009,mint,1.12);
  face(-.702,.849,.622,.381,.293,.084,ink,metal);
  face(-.702,.924,.678,.265,.143,.048,blue,metal);
  led(-.702,.981,.704,.202,.013,.012,[1,.128,.046],1.44);
  face(-.702,1.073,.705,.333,.046,.194,steel,metal);
  face(-.702,.671,.627,.351,.057,.082,ink,metal);
  for(let j=0;j<6;j++)face(-.702,.274+j*.041,.611,.433,.022,.022,shade(ink,1.39),metal);
  // The raised hatch is modelled above the open well. Its side reveals hide
  // the rails. The protruding middle is clear of both flanking parking bays.
  for(const q of [-1,1]){
    const x=centre+q*.858;
    face(x,.192,.581,.179,2.026,.14,clay,metal);
    face(x,1.122,.672,.069,.715,.062,steel,metal);
    led(x,1.494,.711,.038,.291,.023,mint,1.618);
  }
  face(1.516,.199,.55,.116,2.019,.107,bronze,brass);
  face(centre,.202,.559,1.512,.629,.067,blue,metal);
  for(const q of [-1,1]){
    face(centre+q*.378,.244,.61,.733,.517,.082,shade(steel,.79),metal);
    face(centre+q*.163,.618,.657,.197,.047,.037,ink,metal);
  }
  face(centre,1.032,.549,1.523,.997,.051,ink,metal);
  for(let j=0;j<5;j++)face(centre,1.818+.081*j,.609,1.509,.073,.11,steel,metal);
  face(centre,1.771,.682,1.472,.055,.184,mist,metal);
  led(centre,1.741,.738,1.382,.033,.043,warm,2.28);

  // Sliding weigh cradle on twin runners. Contrasting cheeks guide a
  // descending gripper, with a clear central picking area 85 cm wide.
  for(const q of [-1,1]){
    face(centre+q*.536,.812,.892,.133,.156,.638,ink,metal);
    face(centre+q*.536,.844,1.106,.094,.079,.487,mist,metal);
  }
  face(centre,.957,.941,1.524,.085,.864,steel,metal);
  face(centre,1.039,.956,1.448,.036,.801,ink,metal);
  for(let j=0;j<13;j++)face(centre,1.069,.591+j*.061,1.278,.035,.049,mist,metal);
  for(const q of [-1,1]){
    face(centre+q*.683,1.074,.963,.074,.083,.788,saffron,metal);
    face(centre+q*.58,.976,1.377,.246,.046,.016,ink,metal);
    led(centre+q*.58,.986,1.389,.167,.023,.009,mint,1.831);
  }

  // Centre of the 36 x 32 x 26 cm carton is also the tour's pickup datum.
  const y=1.104,z=17.855;
  b(centre,y,z,.36,.26,.32,[.518,.311,.144],linen);
  b(centre,y+.259,z,.061,.006,.322,[.347,.182,.061],linen);
  b(centre,y+.148,z+.162,.061,.114,.007,[.347,.182,.061],linen);
  b(centre-.056,y+.034,z+.162,.182,.096,.008,porcelain,linen);
  for(let j=0;j<10;j++)b(centre-.133+j*.016,y+.061,z+.168,.005+(j%3)*.003,.049,.004,ink,linen);
  const [x,Z]=f.at(centre,z);
  f.property.fixtures.push({role:'dispatch shelf',x,z:Z,y:f.y+y});

  // Enamel block 04 repeats the vertical number over the public mail wall.
  // Inset steel letter tray and amber chevrons mark the staff side by night.
  face(.034,2.346,.104,5.333,.538,.169,jade,metal);
  for(const u of [-2.273,-1.991]){
    face(u+.092,2.433,.213,.043,.287,.053,paper,metal);
    face(u-.092,u< -2.1?2.433:2.556,.213,.043,u< -2.1?.287:.164,.053,paper,metal);
    if(u< -2.1){
      for(const h of [2.412,2.711])face(u,h,.213,.14,.036,.053,paper,metal);
    }else face(u,2.556,.213,.14,.041,.053,paper,metal);
  }
  for(const q of [-1,1])for(let i=0;i<3;i++){
    const x=centre+q*(.412+i*.202);
    face(x,2.534+i*.027,.201,.157,.082,.047,saffron,metal);
  }
  face(centre,2.444,.217,.388,.269,.064,paper,china);
  face(centre,2.569,.254,.071,.145,.017,clay,metal);
  face(.019,2.879,.538,5.973,.147,1.111,ink,metal);
  face(.019,2.977,1.035,5.984,.111,.129,jade,metal);
  led(.041,2.839,.936,5.356,.044,.066,warm,2.026);
  // A dry standing pad ends at the existing diagonal parking line. The
  // launch side stays clear from the tray lip to the next structural pier.
  b(.591,-.104,17.937,2.981,.056,2.281,steel,base);
  for(let i=0;i<5;i++)b(.591,-.051,17.061+i*.449,2.944,.015,.441,shade(mist,.671+i%2*.063),base);
  for(const q of [-1,1]){
    b(centre+q*.973,-.038,18.256,.071,.009,1.374,saffron,metal);
    b(centre+q*.806,-.038,18.914,.261,.009,.058,saffron,metal);
  }
  return [-.528,20.807,1.945,-18,10,61];
}
