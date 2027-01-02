// Overhead handling and repair fixtures. Static industrial scenery.
import {lay,MESH} from '../meshes.js';
import {tube,box} from './under-base.js';
import {ink,steel,shade,metal,wood,linen,mist,paper,brass} from './room-kit.js';

const amber=[.964,.462,.026],blue=[.035,.118,.189],orange=[.836,.107,.032],
  cable=[.032,.047,.052],nickel=[.477,.521,.515],warm=[.468,.258,.122];
function shapes(){
  if(MESH.inRescueHook)return;
  const H=[],P=[],F=[],tails=[];
  // Curve into the courier lifting eye. Hole axis is local Z.
  tube(H,[[0,.995,-.012],[0,.647,-.012],[0,.463,-.115],[0,.31,-.124],
    [0,.195,-.101],[0,.128,-.045],[0,.118,.022],[0,.166,.083],[0,.312,.114],[0,.427,.08]],
    t=>.04-.017*t*t,10);
  lay('inRescueHook',H);
  for(let j=0;j<4;j++){
    const v=-.48+j*.262;
    tube(P,[[0,.992,v],[.21,.763,v+.031],[.22,.225,v+.047],
      [.164,.067,v+.105],[.051,.052,v+.164],[0,.277,v+.203],[0,.979,v+.225]],.021,7);
  }
  lay('inRescueFestoon',P);
  for(let j=0;j<4;j++){
    const t=-.38+j*.237;
    box(F,t,0,-.5,t+.065,1,.5);
  }
  lay('inRescueFins',F);
  for(let j=0;j<3;j++){
    const y=.608-.035*j,x=-.392+j*.267;
    tube(tails,[[x,.967,0],[x-.091,y,.307],[x-.028,.142,.326],[x+.097,.073,.251],
      [x+.163,.327,.223],[x+.142,.834,-.014]],.024,7);
  }
  lay('inRescueLeads',tails);
}
function bridge(K,f){
  const {b,cyl,emit,lit}=K;
  const u=-6.63,v=-.57;
  for(const x of [-9.182,1.032]){
    for(const z of [-7.962,-5.748,-1.332,3.076]){
      b(x,0,z,.178,4.687,.186,[.144,.192,.21],metal);
      b(x,.004,z,.281,.32,.294,ink,metal);
      b(x,4.397,z,.363,.173,.312,steel,metal);
      for(const y of [.381,.665])b(x,y,z,.19,.122,.195,amber,metal);
    }
    b(x,4.548,-2.395,.211,.295,11.578,blue,metal);
    for(const y of [4.534,4.817])b(x,y,-2.391,.362,.046,11.603,steel,metal);
    b(x,4.862,v,.381,.296,1.257,amber,metal);
    for(const side of [-1,1]){
      const z=v+side*.458;
      b(x,4.872,z,.409,.197,.284,ink,metal);
      b(x,4.908,z,.436,.114,.186,nickel,metal);
    }
  }
  b(-4.07,4.917,v,10.351,.488,.206,amber,metal);
  for(const y of [4.887,5.382])b(-4.062,y,v,10.328,.048,.326,orange,metal);
  for(const x of [-4.07,-2.998,-1.926,-.854,.218]){
    b(x,4.917,v,.05,.465,.287,orange,metal);
    b(x,5.435,v,.129,.182,.186,blue,metal);
  }
  for(const s of [-1,1]){
    b(u,4.647,v+.209*s,.84,.477,.127,blue,metal);
    b(u,4.715,v+.28*s,.506,.311,.032,amber,metal);
    for(const x of [u-.309,u+.309])b(x,4.857,v+.286*s,.078,.081,.053,nickel,metal);
    cyl(u+.119*s,3.01,v-.022,.023,1.59,cable);
  }
  b(u,4.523,v,.641,.221,.523,ink,metal);
  b(u-.553,4.553,v,.618,.32,.365,orange,metal);
  emit('inRescueFins',u-.693,4.62,v,.418,.246,.409,ink,metal);
  emit('inRescueFestoon',.782,4.259,-4.48,.66,.986,6.973,cable,metal);
  b(.766,5.215,-4.438,.102,.085,7.203,ink,metal);
  b(u,2.832,v,.349,.279,.165,amber,metal);
  for(const s of [-1,1]){
    b(u,2.853,v+s*.094,.227,.224,.035,ink,metal);
    b(u,2.913,v+s*.117,.112,.112,.027,nickel,metal);
  }
  emit('inRescueHook',u,2.293,v,1,.6,1,nickel,metal);
  // Socket box and the hanging pendant on a protected stanchion.
  b(.896,1.032,-1.298,.189,.52,.229,amber,metal);
  b(.787,1.087,-1.298,.044,.406,.203,ink,metal);
  for(let i=0;i<3;i++)lit(.752,1.133+.121*i,-1.298,.031,.065,.073,i===2?orange:mist,1.18);
  cyl(.88,1.529,-1.337,.044,3.124,ink);
  f.mark('lifting hook',u,v,2.367);
  f.mark('hoist pendant',.765,-1.298,1.29);
}

function bench(K,f){
  const {b,cyl,emit,lit,roll}=K;
  for(const [x,w] of [[-6.234,5.272],[-2.124,2.823]]){
    const z=-7.695;
    for(const s of [-1,1]){
      const a=x+s*(w/2-.143);
      for(const t of [-1,1]){
        b(a,.052,z+t*.337,.079,.835,.067,blue,metal);
        b(a,0,z+t*.337,.106,.079,.104,ink,metal);
      }
      b(a,.822,-8.087,.052,1.382,.061,blue,metal);
    }
    b(x,.165,z,w-.172,.066,.73,steel,metal);
    b(x,.809,z,w,.069,.841,blue,metal);
    b(x,.878,z,w+.013,.069,.856,warm,wood);
    b(x,.947,-8.121,w-.084,1.133,.081,steel,metal);
    for(const y of [1.287,1.697,2.019])b(x,y,-8.073,w-.122,.057,.091,ink,metal);
    b(x,2.11,-7.996,w,.073,.352,blue,metal);
    lit(x,2.058,-7.86,w-.162,.065,.074,[.922,.944,1],2.12);
    // Part bins on a lip, graduated hand tools and short coiled test leads.
    const count=Math.floor((w-1.289)/.385);
    for(let j=0;j<count;j++){
      const u=x-w/2+.313+j*.385;
      b(u,1.739,-7.977,.357,.217,.229,j%4?blue:orange,metal);
      b(u,1.745,-7.858,.346,.111,.047,nickel,metal);
      b(u,1.772,-7.825,.193,.046,.024,paper,linen);
      for(let k=0;k<2;k++)cyl(u-.073+k*.12,1.955,-7.974,.071,.072*roll()+.013,ink);
    }
    for(let i=0;i<6;i++){
      const u=x-w/2+.261+i*.169,h=.104+.017*i;
      cyl(u,1.633-h,-8.001,.046,h,nickel);
      cyl(u,1.472-h,-8.001,.078,.174,i===4?orange:blue);
      b(u,1.607,-8.037,.09,.051,.104,ink,metal);
    }
    emit('inRescueLeads',x+w/2-.558,1.166,-7.999,.891,.59,.623,cable,metal);
    for(const s of [-1,1]){
      const u=x+s*(w/2-.86);
      b(u,.229,z,1.182,.58,.637,blue,metal);
      for(let i=0;i<4;i++){
        b(u,.249+i*.135,z+.332,1.131,.123,.039,shade(blue,1.4),metal);
        b(u,.333+i*.135,z+.364,.521,.025,.034,nickel,metal);
      }
      if(w<3)break;
    }
  }
  b(-3.91,0,-7.678,.062,.8,.689,blue,metal);
  // Open test enclosure. Its lid is stowed upright, the loom is unplugged.
  b(-5.61,.947,-7.647,1.754,.016,.562,ink,linen);
  b(-5.712,.963,-7.632,.831,.086,.473,blue,metal);
  b(-5.729,1.049,-7.625,.756,.019,.419,[.024,.192,.092],metal);
  b(-5.708,1.014,-7.896,.832,.419,.039,blue,metal);
  for(let i=0;i<6;i++){
    const x=-6+i*.106;
    b(x,1.067,-7.624,.061,.035,.295,amber,brass);
    b(x,1.102,-7.665,.071,.049,.117,cable,metal);
    lit(x,1.127,-7.872,.063,.027,.019,i===4?orange:[.237,1,.634],1.6);
  }
  K.screen(-2.904,.947,-7.824,.973);
  for(let j=0;j<4;j++){
    const y=.947+.047*j;
    b(-1.717+.085*roll(),y,-7.678,.511,.046,.349,j%2?amber:cable,linen,.132*roll());
  }
  f.mark('inspection bench',-5.724,-7.629,1.1);
  f.mark('receiving terminal',-2.904,-7.821,1.316);
}
export function rescueLift(K,f){
  shapes();bridge(K,f);bench(K,f);
}
