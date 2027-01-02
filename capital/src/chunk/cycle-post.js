// Across the lane the post yard shares the service alley with Paper &
// Ink. Return the rainwater down the low side, keep the two unsheltered
// slot heights tied to the actual falling pavement, and take parcels
// through a wider pair of doors round the corner.
import {frame} from './room-sites.js';
import {kit,metal,wood,brass,stone,china,ink,paper,lamp,steel,bronze,shade} from './room-kit.js';
import {letters} from './channel-letters.js';

const claret=[.403,.041,.023],cream=[.727,.649,.476],lead=[.084,.096,.104],
  mortar=[.336,.314,.254],pane=[.039,.083,.1];

function depot(w,f,width,length,H){
  const K=kit(f,758,{frontEdge:-99,H:-1}),{b,emit,cyl,lit}=K;
  const ground=(u,v)=>w.ground(...f.at(u,v))+.165-f.y;
  const side=width/2;
  function label(word,u,h,v,wide,tall,a=0){
    letters(word);emit('vale'+word,u,h,v,wide,tall,.024,paper,metal,a,.744,82);
  }
  // Fluted cast iron gutter, riveted rainheads and swan necks at the
  // eaves. Keep the low plinth deep enough at the bottom of the slope.
  b(0,H-.114,-length*.5,width+.171,.256,length+.209,lead,metal);
  b(0,H-.196,.074,width+.264,.146,.218,lead,metal);
  b(0,H-.327,.048,width,.119,.142,cream,stone);
  b(0,-.843,.017,width,.92,.059,mortar,stone);
  for(const s of [-1,1]){
    const u=s*(side-.285);
    cyl(u,ground(u,.14)-.04,.215,.119,H-.489-ground(u,.14),lead);
    b(u,H-.58,.153,.249,.407,.251,lead,metal);
    for(const h of [.413,1.763,3.15,H-.571])cyl(u,h,.217,.17,.063,steel);
    for(let i=0;i<8;i++)b(s*(side-.226),.077+i*.595,.039,i%2?.389:.567,.569,.143,cream,stone);
  }
  // The letter hatch is a shallow iron casting. The collection card is
  // set into the backplate below the sprung flap.
  const u=side-2.146,v=.123,g=ground(u,v);
  b(u,g+.428,v,1.142,1.416,.227,claret,metal);
  b(u,g+.469,.241,1.039,1.301,.077,shade(claret,.72),metal);
  b(u,g+1.811,v,1.257,.082,.32,claret,metal);
  b(u,g+1.234,.299,.683,.119,.044,ink,metal);
  b(u,g+1.338,.329,.755,.039,.123,bronze,brass);
  b(u,g+.664,.285,.476,.389,.049,paper,china);
  for(let i=0;i<4;i++)b(u,g+.719+i*.074,.316,.371,.018,.014,lead,metal);
  label('POST',u,g+1.45,.282,.802,.216);
  b(u,g+2.03,.125,2.823,.124,.608,lead,metal);
  lit(u,g+1.996,.339,.819,.039,.082,lamp,1.389);
  b(u,2.664,.109,3.354,.769,.186,claret,metal);
  for(const h of [2.701,3.342])b(u,h,.209,3.181,.038,.023,cream,wood);
  label('POST',u,2.791,.215,2.127,.482);
  // Staggered clerestories over the sorting benches. Each one admits
  // daylight above head height, away from the mail slots.
  for(let i=0;i<4;i++){
    const x=side-5.98-i*3.787,h=2.275;
    b(x,h,.028,2.827,1.506,.077,pane,china);
    for(let j=-3;j<=3;j++)b(x+j*.469,h,.085,.053,1.52,.071,cream,wood);
    for(let j=0;j<3;j++)b(x,h+.727*j,.09,2.87,.068,.08,cream,wood);
    b(x,h-.155,.137,3.099,.159,.309,mortar,stone);
    b(x,h+1.522,.091,3.025,.117,.266,cream,stone);
  }
  const gate=-length*.423;
  // In this frame +u points downhill towards the main lane.
  const end=(v,h,t,d,k,s,c,m=wood)=>b(side+t,h,v,s,k,d,c,m);
  const base=ground(side+.2,gate);
  end(gate,base-.22,.038,4.305,3.624,.097,lead,metal);
  for(let j=0;j<14;j++){
    const v=gate+(j-6.5)*.28;
    end(v,base-.17,.106,.265,3.369,.093,shade(claret,.72+.054*(j%4)));
  }
  for(const s of [-1,1]){
    for(const h of [.298,1.938,3.031])end(gate+s*.988,base+h,.174,1.9,.117,.096,lead,metal);
    end(gate+s*.134,base+1.017,.195,.061,.388,.12,bronze,brass);
    end(gate+s*2.153,base-.208,.084,.206,3.873,.239,cream,stone);
    end(gate+s*3.692,base+1.331,.056,1.873,1.647,.149,pane,china);
    for(let i=-2;i<=2;i++)end(gate+s*3.692+i*.448,base+1.313,.159,.054,1.696,.083,cream);
    for(let i=0;i<3;i++)end(gate+s*3.692,base+1.309+.818*i,.148,1.865,.064,.127,cream);
    end(gate+s*3.692,base+1.189,.148,2.115,.136,.367,cream,stone);
  }
  end(gate,base+3.253,.124,4.146,.707,.201,claret,metal);
  label('PARCELS',side+.226,base+3.389,gate,3.684,.431,Math.PI/2);
  end(gate,base+3.949,.337,4.987,.124,.98,lead,metal);
  lit(side+.544,base+3.911,gate,.121,.042,2.126,lamp,1.717);
  return K;
}
export function postYard(w,batches,start,shop){
  const D=w.data;
  for(const d of w.draws){
    if(d.mesh!=='box'||d.tenant)continue;
    for(let i=12*d.first;i<12*(d.first+d.count);i+=12){
      if(Math.hypot(D[i]-72.992,D[i+2]-6769.831,D[i+3]-.36059,
        D[i+4]-20.381,D[i+5]-5.395,D[i+6]-11.876)>.012)continue;
      const [x,z]=frame(D[i],D[i+1],D[i+2],D[i+3]).at(0,-D[i+6]/2);
      const f=frame(x,D[i+1],z,D[i+3]+Math.PI);
      const K=depot(w,f,D[i+4],D[i+6],D[i+5]);
      shop.special.cyclestamp=[-2.025,7.702,.852,128,-3,66];
      for(const {mesh,near,rows} of K.groups.values()){
        w.draws.push({mesh,near,x:D[i],y:f.y+2.386,z:D[i+2],r:13.29,count:rows.length/12,first:start/12,tenant:true});
        batches.push(rows);start+=rows.length;
      }
      return start;
    }
  }
  return start;
}
