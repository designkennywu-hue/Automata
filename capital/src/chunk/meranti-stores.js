// Deliveries turn left into the receiving aisle, with a direct sight line
// to the separate staff door. Keep the aisle centred on the wall opening.
import {MESH,lay} from '../meshes.js';
import {quad} from './under-base.js';
import {metal,steel,paper,linen,stone,shade,ink,bronze,brass} from './room-kit.js';
import {ivory,jade,bottle,celadon,clay,slate,light} from './fern-materials.js';
const buff=[.47,.287,.132],tape=[.692,.451,.214],sea=[.129,.354,.414],apricot=[.795,.304,.132];

function stores({b,roll,lit}){
  // Standard long-span rack with three bays, slotted posts and
  // individually labelled picking bins. Bulk cartons sit on the lower deck.
  for(let i=0;i<4;i++){
    const x=1.988+1.188*i;
    for(const z of [-6.11,-5.617]){
      b(x,0,z,.107,.036,.101,steel,metal);
      b(x,.034,z,.047,2.228,.054,bottle,metal);
    }
    for(let j=0;j<18;j++)b(x,.123+j*.117,-5.587,.013,.042,.011,ink,metal);
  }
  b(3.768,2.248,-5.864,3.689,.114,.627,jade,metal);
  b(3.768,2.264,-5.544,3.597,.019,.023,bronze,brass);
  for(let i=0;i<3;i++){
    const x=2.582+i*1.188;
    lit(x,2.228,-5.614,1.054,.025,.067,light,1.736);
    for(let j=0;j<5;j++){
      const y=.091+j*.428;
      b(x,y,-5.863,1.148,.038,.544,steel,metal);
      b(x,y-.018,-5.583,1.143,.074,.038,celadon,metal);
      b(x-.352,y-.007,-5.558,.201,.038,.017,ivory,linen);
      b(x-.474,y-.007,-5.558,.034,.038,.017,i===0?clay:i===1?jade:sea,metal);
      const n=j===0?2:j===4?4:3;
      for(let k=0;k<n;k++){
        const u=x+1.081*((k+.5)/n-.5),w=1.081/n-.026,h=y+.038;
        if(j===0||i===1&&j===2){
          const a=.203+roll()*.144;
          b(u,h,-5.848,w,a,.423,shade(buff,.74+roll()*.57),linen);
          b(u,h+a-.002,-5.848,.064,.005,.419,tape,linen);
          b(u,h+a-.081,-5.635,.064,.081,.007,tape,linen);
          b(u+.064,h+.045,-5.633,.146,.083,.011,ivory,linen);
          for(let l=0;l<6;l++)b(u+.02+.014*l,h+.066,-5.626,l%2?.009:.005,.041,.005,ink,metal);
        }else if(j===4||i===0&&j===2){
          const count=1+Math.floor(roll()*3);
          for(let a=0;a<count;a++){
            const e=h+a*.099;
            b(u,e,-5.823,w,.097,.383,paper,linen);
            b(u,e+.009,-5.627,w-.012,.072,.014,ivory,metal);
            b(u-.065,e+.013,-5.618,.054,.061,.008,a%2?clay:sea,metal);
            b(u+.041,e+.044,-5.618,.122,.014,.007,slate,metal);
          }
        }else{
          if(j===3&&i===2&&k===0)continue;
          const colour=[jade,sea,celadon,apricot][(i+j)%4];
          b(u,h,-5.853,w,.207,.44,shade(colour,.854),metal);
          b(u,h+.201,-5.85,w+.006,.046,.454,colour,metal);
          b(u,h+.243,-5.851,w-.038,.014,.389,shade(colour,.64),metal);
          b(u,h+.131,-5.63,.169,.042,.016,slate,metal);
          b(u,h+.041,-5.624,.149,.064,.023,ivory,linen);
        }
      }
    }
  }
}

function receiving({b,lit,cyl}){
  // Weigh station with a separate label feed and a boxed consignment.
  const x=2.216;
  b(2.144,.001,-3.197,.538,.133,3.272,slate,metal);
  b(2.144,.121,-3.197,.661,.719,3.338,jade,metal);
  b(2.168,.832,-3.197,.744,.076,3.392,ivory,stone);
  b(1.835,.904,-3.197,.061,.196,3.363,celadon,metal);
  for(let i=0;i<5;i++){
    const z=-4.517+i*.66;
    for(let j=0;j<3;j++){
      b(2.482,.147+j*.224,z,.038,.216,.643,i<2?celadon:ivory,metal);
      b(2.521,.291+j*.224,z,.049,.024,.24,steel,metal);
    }
  }
  for(let j=0;j<2;j++){
    const z=-4.027+j*1.629;
    b(1.989,1.825,z,.369,.721,1.618,slate,metal);
    for(const s of [-1,1]){
      b(2.177,1.829,z+s*.404,.039,.709,.797,celadon,metal);
      b(2.212,1.872,z+s*.102,.037,.031,.143,bronze,brass);
    }
    lit(2.091,1.792,z,.042,.039,1.487,light,1.863);
  }
  b(x,.908,-3.542,.526,.084,.692,bottle,metal);
  b(x,.992,-3.542,.508,.043,.661,steel,metal);
  b(x,1.035,-3.485,.39,.273,.426,buff,linen);
  b(x,1.306,-3.485,.391,.007,.058,tape,linen);
  b(2.411,1.169,-3.485,.008,.138,.058,tape,linen);
  b(2.412,1.115,-3.388,.011,.127,.099,ivory,linen);
  cyl(1.93,.908,-3.904,.041,.528,steel);
  b(1.966,1.348,-3.892,.139,.202,.401,bottle,metal);
  lit(2.038,1.391,-3.963,.011,.098,.198,[.287,.826,.668],1.162);
  for(let j=0;j<3;j++)b(2.042,1.397+j*.033,-3.765,.015,.02,.079,j?steel:apricot,metal);
  // Thermal printer and winding label stock on a spindle.
  b(2.109,.908,-2.624,.383,.214,.379,slate,metal);
  for(const s of [-1,1])b(2.025,1.105,-2.624+s*.161,.168,.133,.038,jade,metal);
  b(2.305,.987,-2.624,.026,.051,.256,ink,metal);
  b(2.392,.998,-2.624,.19,.008,.202,ivory,linen);
  for(let j=0;j<9;j++)b(2.443,1.004,-2.684+j*.015,.057,.005,j%2?.004:.01,ink,metal);
  b(2.28,.912,-2.624,.022,.085,.33,celadon,metal);
  b(2.218,.908,-1.948,.406,.043,.316,sea,metal,.103);
  b(2.217,.951,-1.949,.372,.009,.291,paper,linen,.103);
  b(2.056,.959,-1.93,.048,.011,.17,bronze,metal,.103);
}

// The label roll and the four cart casters share a turned profile.
function trolley({b,cyl,emit}){
  if(!MESH.inMerantiRoll){
    const F=[],axis=[-.5,-.5,-.464,.464,.5,.5],radii=[.044,.455,.5,.5,.455,.044];
    for(let j=0;j<5;j++){
      const p=(j,t)=>[radii[j]*Math.cos(t),.5+radii[j]*Math.sin(t),axis[j]];
      for(let k=0;k<18;k++){
        const t=k*Math.PI/9,e=t+Math.PI/9;
        quad(F,[p(j,t),p(j+1,t),p(j+1,e),p(j,e)],[Math.cos(t),Math.sin(t),j-2]);
      }
    }
    lay('inMerantiRoll',F);
  }
  emit('inMerantiRoll',2.025,1.096,-2.624,.171,.171,.267,ivory,linen);
  b(2.025,1.173,-2.624,.017,.017,.361,ink,metal);
  const x=5.343,z=-2.419;
  for(const s of [-1,1]){
    for(const q of [-1,1]){
      const u=x+.247*s,v=z+.388*q;
      cyl(u,.101,v,.028,1.031,steel);
      emit('inMerantiRoll',u,0,v,.13,.13,.051,ink,metal,Math.PI/2);
      emit('inMerantiRoll',u,.023,v,.084,.084,.062,steel,metal,Math.PI/2);
    }
    b(x,1.112,z+.388*s,.529,.036,.045,bottle,metal);
  }
  for(let i=0;i<3;i++){
    const y=.182+i*.347;
    b(x,y,z,.536,.042,.816,steel,metal);
    for(const s of [-1,1]){
      b(x+.249*s,y+.039,z,.026,.065,.776,jade,metal);
      b(x,y+.039,z+.386*s,.501,.069,.029,jade,metal);
    }
    if(i===2){
      b(x,y+.042,z,.362,.091,.595,paper,linen);
      b(x,y+.132,z,.376,.031,.608,sea,metal);
      b(x,y+.163,z,.096,.007,.606,ivory,linen);
    }else for(const q of [-1,1]){
      b(x,y+.042,z+.181*q,.39,.204,.342,i===0?celadon:clay,metal);
      b(x-.196,y+.143,z+.181*q,.023,.039,.134,slate,metal);
    }
  }
}
export function supplies(K,f){
  stores(K);receiving(K);trolley(K);
  f.mark('receiving bench',2.25,-3.542,1.038);
  f.mark('supply racks',3.77,-5.57,1.056);
  f.mark('return trolley',5.343,-2.419,.947);
  f.mark('supply lockers',6.323,-1.976,1.137);
}
