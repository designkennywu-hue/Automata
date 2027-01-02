// Primary glider hung over the public aisle. Scale and mounting points
// designed for this room. Timber truss, sewn translucent warm fabric and
// open seat study from the collection of the Technikmuseum in Berlin.
// https://www.rodbearden.com/Berlin2016/Technik%20Museum/DFS%20SG-38%20Schulgleiter.html
import {lay,MESH} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {wood,metal,linen,steel,bronze,honey,walnut,ink,stone} from './room-kit.js';
import {letters} from './channel-letters.js';

const red=[.45,.061,.021],canvas=[.866,.731,.464],edge=[.548,.349,.137],gun=[.067,.082,.081];
function sailplane(){
  if(MESH.inSailLinen)return;
  const cloth=[],ribs=[],spruce=[],pads=[],cables=[],harness=[],accent=[],brackets=[];
  // Nose points down local X. Vary the camber, spanwise rise, swept
  // trailing edge and edge thickness independently, including the tips.
  function wing(section,side,length,root,lead,chord,dihedral,camber,tip){
    const pos=(u,t,f)=>{
      const taper=1-.148*t-.198*Math.max(0,(t-.925)/.075);
      const y=root+t*dihedral+(f>0?1:-.245)*camber*taper*(.166+Math.sin(Math.PI*(1-(1-u)**1.57)));
      return [lead+.13*t+u*chord*taper,y,side*length*t];
    };
    const stations=tip?[0,.27,.58,.795,.93,1]:[0,.23,.45,.64,.812,.923,.96,1];
    const profile=[0,.028,.098,.23,.412,.641,.834,.955,1];
    for(let i=1;i<stations.length;i++){
      const t=stations[i-1],T=stations[i],F=t>=.923?accent:section;
      for(let j=1;j<profile.length;j++){
        const u=profile[j-1],U=profile[j];
        for(const d of [-1,1]){
          const a=pos(u,t,d),b=pos(U,t,d),c=pos(U,T,d),e=pos(u,T,d);
          quad(F,[a,b,c,e],[0,d,0]);
        }
        if(i===stations.length-1)quad(F,[pos(u,T,-1),pos(U,T,-1),pos(U,T,1),pos(u,T,1)],[0,0,side]);
      }
      for(const u of [0,1])quad(spruce,[pos(u,t,-1),pos(u,T,-1),pos(u,T,1),pos(u,t,1)],[u?1:-1,0,0]);
    }
    const n=tip?5:18;
    for(let j=1;j<=n;j++){
      const t=j/(n+1);
      for(const d of [-1,1])tube(ribs,profile.map(u=>pos(u,t,d)),tip?.005:.008,4);
    }
    if(!tip)tube(spruce,stations.slice(3).map(t=>pos(.796,t,-1)),.014,6);
  }
  for(const s of [-1,1]){
    wing(cloth,s,5.423,1.135,-.783,1.506,.414,.137,false);
    wing(cloth,s,1.337,.409,2.012,.811,.062,.062,true);
    // V braced trestle, sprung skid, control lines and turnbuckles.
    tube(spruce,[[-1.514,.096,.133*s],[-.594,.107,.265*s],[.614,.104,.254*s],[2.832,.366,.051*s]],.043,7);
    for(const [x,k] of [[-.622,-.412],[.521,.496]]){
      tube(spruce,[[k,.098,.249*s],[x,1.171,.198*s]],.032,7);
      tube(cables,[[k,.048,.231*s],[x,1.388,3.796*s]],.006,5);
      tube(cables,[[.005,1.989,.015*s],[x,1.537,3.799*s]],.005,5);
      tube(harness,[[x,1.434,3.095*s],[x,3.046,3.095*s]],.009,6);
      tube(brackets,[[x,1.442,3.095*s],[x,1.536,3.095*s]],.019,6);
    }
    for(let i=0;i<4;i++){
      const x=.625+.47*i,p=.531/(1+i*.3);
      tube(spruce,[[x,.104+.06*i,.255*s*.86**i],[x-.019,.94-.135*i,.121*s],
        [x+.47,.154+.061*i,.255*s*.86**(i+1)]],.018,6);
      tube(cables,[[x,.126+.052*i,.248*s*.86**i],[x+p,.798-.128*i,.121*s]],.005,5);
    }
    tube(spruce,[[.563,1.046,.145*s],[2.801,.396,.055*s]],.028,6);
    tube(harness,[[-1.063,.267,.202*s],[-.633,.257,.214*s],[-.471,.721,.173*s]],.023,7);
    tube(spruce,[[-1.421,.104,.13*s],[-.856,1.191,.01*s],[.004,1.989,.009*s],[.637,1.134,.085*s]],.028,7);
    tube(cables,[[-1.13,.093,.16*s],[2.46,.441,1.194*s]],.005,5);
    const p=[ [1.952,.45],[2.404,1.312],[2.802,1.255],[2.881,.406] ].map(([x,y])=>[x,y,s*.031]);
    quad(cloth,p,[0,0,s]);
    tube(spruce,[...p,p[0]],.021,7);
    quad(accent,[[2.584,.44,s*.034],[2.571,1.279,s*.034],[2.777,1.248,s*.034],[2.829,.434,s*.034]],[0,0,s]);
  }
  tube(spruce,[[-1.799,.252,0],[-1.608,.012,0],[-1.144,-.126,0],[.217,-.135,0],[.856,-.059,0]],.068,8);
  tube(brackets,[[-.361,-.113,0],[-.36,.089,0]],.059);
  tube(brackets,[[-1.507,.113,0],[-1.607,.21,0],[-1.71,.213,0]],.041);
  tube(brackets,[[-1.201,.146,0],[-1.061,.515,0]],.016);
  tube(pads,[[-1.066,.495,0],[-1.037,.56,0]],.029);
  box(spruce,-1.139,.13,-.237,-.541,.221,.237);
  box(pads,-1.111,.22,-.204,-.574,.283,.204);
  box(pads,-.608,.281,-.189,-.541,.729,.189);
  box(accent,-1.771,.082,-.159,-1.524,.22,.159);
  for(const [name,faces] of Object.entries({Linen:cloth,Rib:ribs,Timber:spruce,Seat:pads,Wire:cables,Slings:harness,Paint:accent,Fasteners:brackets}))
    lay('inSail'+name,faces);
}

export function sailDisplay(K,f){
  sailplane();
  const {b,cyl,emit}=K;
  const x=8.062,z=1.337;
  for(const [name,c,m,d] of [['Linen',canvas,linen,190],['Timber',honey,wood,190],['Paint',red,linen,150],
    ['Slings',gun,metal,118],['Wire',ink,metal,85],['Seat',walnut,linen,108],['Fasteners',steel,metal,69],['Rib',edge,linen,64]])
    emit('inSail'+name,x,2.481,z,1,1,1,c,m,0,.32,d);
  for(const s of [-1,1])b(x,5.487,z+s*3.095,2.881,.112,.088,gun,metal);
  // Sling bars reach the longitudinal roof stringers.
  for(const s of [-1,1]){
    const u=x+s*1.386;
    b(u,5.552,-.068,.077,.106,9.138,gun,metal);
    for(const v of [-4.54,-.78,2.98]){
      b(u,5.464,v,.081,.097,.089,gun,metal);
      b(u,5.385,v,.159,.115,.241,steel,metal);
    }
    const v=z+s*3.095;
    for(const a of [-1,1])b(x+a*1.386,5.492,v,.119,.131,.129,steel,metal);
  }
  f.mark('suspended glider',x,z,3.615);
  // Circular propeller stand, inlaid interpretation rail and brass endcaps.
  for(const [a,t] of [[7.716,-5.69],[10.959,-5.69]]){
    cyl(a,.016,t,.574,.096,gun,metal);cyl(a,.099,t,.136,1.095,steel,metal);
    b(a,.294,t,.387,.083,.226,bronze,metal);
    b(a,1.134,t,.44,.192,.476,gun,metal);
    b(a,1.318,t,.411,a<9?.035:.158,.419,walnut,linen);
  }
  const blade=[],stripe=[];
  for(const s of [-1,1]){
    const p=(t,d,r)=>[s*(t*2.711),s*(.108*t+(1-t*t)*.15*d),r*(.087-t*.063)+s*d*.106*(.8-t)];
    for(let i=0;i<12;i++){
      const a=i/12,h=(i+1)/12,F=i===10?stripe:blade;
      for(const q of [-1,1]){
        quad(F,[p(a,-1,q),p(a,1,q),p(h,1,q),p(h,-1,q)],[0,0,q]);
        quad(F,[p(a,q,-1),p(a,q,1),p(h,q,1),p(h,q,-1)],[0,s*q,0]);
      }
    }
  }
  if(!MESH.inSailBlade){lay('inSailBlade',blade);lay('inSailStripe',stripe);}
  for(const [n,c] of [['Blade',walnut],['Stripe',canvas]])emit('inSail'+n,9.337,1.493,-5.679,1,1,1,c,wood,0,.61,95);
  for(const [d,v,c] of [[.582,-5.682,walnut],[.454,-5.533,bronze],[.216,-5.467,gun]])
    emit('disc',9.337,1.493-d/2,v,d,d,d*.421,c,metal);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    emit('disc',9.337+Math.cos(a)*.181,1.477+Math.sin(a)*.181,-5.425,.032,.032,.047,steel,metal);
  }
  for(const a of [6.991,11.72])cyl(a,.013,-4.544,.059,.943,gun,metal);
  b(9.355,.952,-4.544,4.853,.064,.088,honey,wood);
  b(9.18,.425,-4.543,1.315,.538,.042,gun,metal);
  letters('ELICA');
  emit('valeELICA',9.18,.661,-4.518,.687,.149,.036,canvas,metal);
  for(let j=0;j<3;j++)b(9.114,.49+j*.043,-4.509,.869+j*.072,.012,.013,edge,metal);
  f.mark('propeller cradle',9.337,-5.679,1.493);
}
