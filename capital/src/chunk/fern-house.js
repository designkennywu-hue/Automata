// The Fern House is the bottom bay of an occupied tower. The lantern
// collects street light under the tower slab, with diffusers and side
// vents running back to the propagation room, not a hole in upstairs.
import {MESH,lay} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {fernTray,fernBadge} from './fern-tray.js';
import {wood,stone,metal,china,linen,brass,ink,steel,bronze,porcelain,
  rust,honey,paper,mist,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const leaf=8192+15, ivory=[.713,.745,.641], celadon=[.338,.506,.423],
  bottle=[.018,.099,.071], teal=[.043,.203,.181], brasswork=[.458,.306,.113],
  enamel=[.084,.255,.233], earth=[.074,.038,.023], sun=[1,.905,.737], water=[.08,.341,.395];
const fronds=[[.142,.319,.055],[.035,.207,.087],[.221,.423,.052],[.071,.285,.045]];
const blooms=[[.855,.357,.044],[.694,.061,.118],[.763,.610,.551]];

function profiles(){
  if(MESH.inPalmRib)return;
  const F=[],save=name=>{lay(name,F);F.length=0;};
  // Closed cast sections. The same form runs along the full conservatory
  // and across the shop's shallow bay windows in the other direction.
  function rib(name,steps,point,side=false){
    const point3=(i,j,s)=>{
      const [x,y]=point(i/steps,j);
      return side?[s*.5,y,x]:[x,y,s*.5];
    };
    const normal=(x,y,z)=>side?[z,y,x]:[x,y,z];
    for(let i=0;i<steps;i++){
      const [x,y]=point(i/steps,0),[X,Y]=point((i+1)/steps,0);
      for(const s of [-1,1]){
        const j=s>0?0:1;
        quad(F,[point3(i,j,-1),point3(i,j,1),point3(i+1,j,1),point3(i+1,j,-1)],
          normal(s*(y-Y),s*(X-x),0));
        quad(F,[point3(i,0,s),point3(i,1,s),point3(i+1,1,s),point3(i+1,0,s)],normal(0,0,s));
      }
      if(i===0||i===steps-1){
        const k=i?steps:0,sg=i?1:-1;
        quad(F,[point3(k,0,-1),point3(k,0,1),point3(k,1,1),point3(k,1,-1)],normal((X-x)*sg,(Y-y)*sg,0));
      }
    }
    save(name);
  }
  rib('inPalmRib',16,(t,j)=>[-(.5-j*.013)*cos(PI*t),(.995-j*.097)*sin(PI*t)]);
  rib('inPalmBay',10,(t,j)=>[-.5+(.985-j*.066)*sin(t*PI/2),(.998-j*.043)*cos(t*PI/2)],true);
  // Seven spokes fitted between the head of the door and the arch, behind
  // the enamel nameplate. Slender rails develop the projecting canopy.
  for(let j=-3;j<=3;j++){
    const a=j*.379;
    tube(F,[[.225*sin(a),.398*cos(a),0],[.495*sin(a),.989*cos(a),0]],.007,5);
  }
  save('inFernFanlight');
  // Brass wire trained across the fixed panes. Clip the two sets of
  // diagonals at the rails, avoiding a screen across the pickup hatch.
  for(const s of [-1,1])for(let j=-5;j<=5;j++){
    const t=j/6,lo=Math.max(-.5,t-.5),hi=Math.min(.5,t+.5);
    tube(F,[[lo,.5+s*(lo-t),s*.003],[hi,.5+s*(hi-t),s*.003]],.0036,4);
  }
  save('inFernNet');
  // One curved pinnate frond. Offset alternate leaflets along the rachis.
  // Each sheet has an underside visible from the low working cameras.
  function fold(p,n){
    quad(F,p,n);
    quad(F,[p[3],p[2],p[1],p[0]],n.map(a=>-a));
  }
  const at=(t,x=0)=>[x,t*(3.64-3.33*t),t-.5];
  for(let j=0;j<12;j++){
    const t=j/12,h=(j+1)/12;
    fold([at(t,-.019),at(t,.019),at(h,.019),at(h,-.019)],[0,1,0]);
    if(!j||j===11)continue;
    for(const q of [-1,1]){
      const u=t+(q>0?.025:0),a=sin((u+.045)*PI),w=q*(.133+.326*a);
      const pin=(t,k)=>[w*k,u*(3.64-3.33*u)+(3.64-6.66*u)*t-.122*a*k,u+t-.5];
      fold([pin(0,-.009),pin(.036,.61),pin(.103,1),pin(.077,.298)],[0,1,0]);
    }
  }
  save('inFernPinnae');
  // A pendant epiphyte. Leaves turn alternately towards the aisle as
  // the vine falls clear of the basket lip.
  const point=t=>[.083*sin(t*8),1-t,.065*cos(t*6)];
  const stem=Array.from({length:11},(_,j)=>point(j/10));
  skin(F,stem.map(([x,y,z])=>Array.from({length:5},(_,i)=>{
    const a=i*PI*.4;
    return [x+.012*sin(a),y,z+.012*cos(a)];
  })),stem);
  for(let j=0;j<10;j++){
    const t=j*.084,u=point(t),q=j%2?-1:1;
    const tip=(x,y,z)=>[u[0]+x*q,u[1]-y,u[2]+z];
    for(const k of [-1,1])fold([u,tip(.178,-.012,k*.139),tip(.352,.132,k*.042),
      tip(.157,.058,0)],[0,1,0]);
  }
  save('inFernVine');
  // Louvered ventilator with a short throw. Tilted blades leave a real
  // line of sight to the cowl beneath them.
  for(let j=0;j<5;j++){
    const a=(j+.17)*.2,b=a+.119;
    fold([[-.5,a,.48],[.5,a,.48],[.5,b,-.42],[-.5,b,-.42]],[0,1,0]);
  }
  save('inFernLouvre');
  // Irrigation hose in the x-y plane. Fixed axial section avoids twists
  // at vertical tangents. The wall cradle holds three turns.
  const hose=Array.from({length:25},(_,j)=>j*PI/12);
  skin(F,hose.map(t=>Array.from({length:6},(_,j)=>{
    const a=j*PI/3,r=.479+.02*cos(a);
    return [r*cos(t),.5+r*sin(t),.02*sin(a)];
  })),hose.map(t=>[.479*cos(t),.5+.479*sin(t),0]));
  save('inFernHose');
}

function foliage(K){
  const {emit,roll,cyl}=K;
  function fern(u,y,v,s,n=6){
    const a=roll()*PI*2;
    for(let j=0;j<n;j++){
      const r=a+j*2.4,l=s*(.62+.412*roll()),h=s*(.601+.54*roll());
      emit('inFernPinnae',u+sin(r)*.5*l,y,v+cos(r)*.5*l,.485*l,h,l,
        shade(fronds[j%4],.59+roll()*.57),leaf,r,roll(),103);
    }
  }
  function sprout(x,y,z,s,flower=false){
    for(let j=0;j<4;j++){
      const a=j*2.4+z*4+roll()*.5,l=s*(.48+.38*roll());
      emit('inBlade',x+sin(a)*l*.5,y,z+cos(a)*l*.5,l*.37,s*(.61+.5*roll()),l,
        fronds[(j+2)%4],leaf,a,roll(),95);
    }
    if(flower){
      cyl(x,y,z,.012,s*1.37,bottle,metal);
      const colour=blooms[Math.floor(roll()*3)];
      for(let j=0;j<4;j++){
        const r=j*PI/2+.38;
        emit('inBlade',x+sin(r)*s*.091,y+s*1.36,z+cos(r)*s*.091,s*.141,
          s*(.096+.074*roll()),s*.184,colour,leaf,r,roll(),95);
      }
    }
  }
  function pot(x,y,z,d,c){
    emit('inPot',x,y,z,d,d*.771,d,c,china,0,roll(),128);
    cyl(x,y+d*.703,z,d*.809,.026,earth,stone);
    return y+d*.703+.026;
  }
  return {fern,sprout,pot};
}

// A central projecting porch, two cold frames, a continuous high-level
// vent and a gutter feeding the downpipes at the outer piers.
function porch(f,S,K,beds){
  const {emit,b,lit,plaque}=K,{offset:o}=S,{fern,sprout}=beds;
  const sill=-f.ramp.rise, head=2.528, front=4.825;
  const trim=[.602,.654,.53];
  b(0,3.226,3.523,8.38,.209,.168,bottle,metal);
  b(0,3.435,3.713,8.472,.078,.559,teal,metal);
  b(0,3.51,3.759,8.492,.057,.546,brasswork,brass);
  for(const q of [-1,1]){
    const x=o+1.458*q, outer=q*4.096, width=Math.abs(outer-x), m=(outer+x)/2;
    // The stepped plinth is a cold frame, with soil visible inside.
    b(m,sill-.086,3.817,width,.406-sill,.898,bottle,stone);
    b(m,.31,3.812,width+.06,.066,.968,ivory,stone);
    if(q<0)b(m,.377,3.822,width-.09,.079,.801,earth,stone);
    else b(m,.377,3.829,width-.09,.218,.797,bottle,metal);
    b(m,.36,4.231,width,.194,.091,teal,metal);
    b(m,.521,4.244,width+.025,.046,.118,brasswork,brass);
    for(let j=0;j<5;j++){
      const X=x+q*width*(j+.5)/5;
      // Move the five east specimens to the high trough. Keep the same
      // growth sequence for every planting inside the propagation room.
      if((j+q)%3===0)fern(X,q<0?.451:1.918,q<0?3.85:4.398,q<0?.533:.41,6);
      else sprout(X,q<0?.452:1.918,q<0?3.843:4.411,
        (q<0?.363:.219)+(q<0?.142:.062)*((j+(q+1)*.5)%3),true);
      b(X,.108,4.276,width*.178,.13,.023,enamel,metal);
    }
    for(let i=0;i<=4;i++){
      const X=x+q*width*i/4,w=i===0||i===4?.095:.047;
      if(q<0||i===0||i===4)b(X,.325,4.206,w,1.481,.081,ivory,metal);
      else if(i!==2)b(X,.655,4.206,w,1.151,.081,ivory,metal);
      emit('inPalmBay',X,1.781,3.877,w,1.59,.719,ivory,metal,0,.47,385);
    }
    for(const t of [0,.27,.56,.779]){
      const a=t*PI/2;
      b(m,1.751+1.552*sin(a),3.541+.678*cos(a),width+.086,.045,.074,trim,metal);
    }
    b(m,1.927,4.113,width-.108,.485,.067,teal,metal);
    emit('inFernLouvre',m,1.953,4.199,width-.206,.413,.111,ivory,metal,0,.51,181);
    b(m,1.907,4.245,width,.037,.118,brasswork,brass);
    b(m,2.392,4.164,width,.036,.146,brasswork,brass);
    // Seal the return where a wing meets the original jamb.
    b(outer,0,3.8,.166,1.771,.801,teal,metal);
    b(outer,1.76,3.461,.198,1.579,.22,ivory,metal);
    b(outer+q*.054,sill,4.286,.088,2.118-sill,.091,bottle,metal);
    for(const y of [.461,1.296,1.855])b(outer+q*.054,y,4.29,.14,.048,.133,brasswork,brass);
    // Paired cast jambs support the lantern and receive the sliding leaves.
    b(x,sill-.079,4.092,.182,head-sill+.08,1.518,teal,metal);
    for(const z of [3.452,4.783]){
      b(x,sill-.038,z,.212,head-sill+.051,.203,ivory,metal);
      b(x,sill-.065,z,.268,.577-sill,.247,bottle,stone);
      b(x,.489,z,.275,.046,.269,brasswork,brass);
      b(x,2.375,z,.298,.146,.281,brasswork,brass);
    }
    b(x,2.502,4.145,.212,.108,1.569,bottle,metal);
    b(o+q*1.304,.039,4.161,.078,2.429,.715,bottle,metal);
    b(o+q*1.246,.976,4.437,.052,.49,.063,brasswork,brass);
    b(x,.766,4.892,.078,1.257,.022,bottle,metal,0,.516);
    lit(x,.784,4.921,.054,1.202,.04,[.978,.808,.463],2.34);
    // Paired sleeve collars and an overdoor lamp, clear of the ramp.
    for(const y of [.708,2.019])b(x,y,4.889,.225,.062,.092,brasswork,brass);
    b(o+q*1.107,head-.081,4.522,.586,.039,.102,brasswork,brass);
  }
  // The arched vestibule is open beneath the fanlight. Its slender ribs
  // sit below the neighbour's first planting ledge at 3.68 metres.
  for(const z of [3.54,4.143,front])emit('inPalmRib',o,head,z,3.098,1.046,.135,ivory,metal,0,.12,385);
  for(let i=-3;i<=3;i++){
    const a=i*PI/8;
    b(o+1.527*sin(a),head+1.019*cos(a)-.032,4.163,.043,.053,1.352,teal,metal);
  }
  b(o,head-.066,front,3.127,.091,.203,ivory,metal);
  emit('inFernFanlight',o,head,front,3.051,1.002,.886,ivory,metal,0,.27,245);
  b(o,head+.045,front+.047,2.36,.493,.074,bottle,metal);
  plaque(o+.197,head+.063,front+.102,1.836,S.id,teal);
  for(const y of [head+.049,head+.526])b(o,y,front+.096,2.378,.026,.035,brasswork,brass);
  for(const x of [o-1.027,o+1.027])lit(x,head-.092,4.533,.373,.023,.063,sun,2.64);
}

// A raised diffuser runs from the fanlight to the rear bulkhead. Side
// grilles ventilate its plenum, independently of the misting booms.
function lantern(S,K){
  const {b,lit,emit}=K,{H}=S;
  const high=H-.072;
  b(0,high+.014,0,2.177,.042,6.813,teal,metal);
  for(const q of [-1,1]){
    b(q*1.023,2.947,0,.057,.362,6.829,bottle,metal);
    b(q*.967,2.945,0,.143,.061,6.822,ivory,metal);
    b(q*3.874,1.85,0,.213,.162,6.784,bottle,metal);
    b(q*3.898,1.989,0,.167,.034,6.802,brasswork,brass);
    b(q*2.842,2.679,0,.069,.069,6.834,ivory,metal);
    b(q*.358,high-.056,0,.038,.078,6.816,ivory,metal);
  }
  const end=3.302, pitch=end*2/5;
  for(let i=0;i<=5;i++){
    const z=-end+pitch*i;
    emit('inPalmRib',0,1.927,z,7.812,1.161,.089,ivory,metal,0,.68,385);
    b(0,high-.067,z,2.078,.083,.066,celadon,metal);
    for(const q of [-1,1]){
      b(q*3.831,0,z,.096,1.905,.114,teal,metal);
      b(q*3.842,.017,z,.137,.245,.151,bottle,metal);
      if(i===5)continue;
      emit('inFernLouvre',q*.957,3.004,z+pitch/2,pitch-.074,.267,.096,
        ivory,metal,-q*PI/2,.31,181);
    }
    if(i===5)continue;
    lit(0,high,z+pitch/2,1.98,.022,pitch-.039,[.723,.92,1],.918);
  }
}

function grate(K,x,z,d){
  const {b}=K;
  b(x,.002,z,.165,.007,d,ink,metal);
  for(const q of [-1,1])b(x+.078*q,.009,z,.015,.007,d+.008,steel,metal);
  const n=Math.ceil(d/.076);
  for(let i=0;i<n;i++)b(x,.009,z+d*((i+.5)/n-.5),.14,.007,.019,mist,metal);
}

function table(K,x,z,w,d,h,c){
  const {b}=K;
  for(const q of [-1,1]){
    for(const s of [-1,1])b(x+q*(w/2-.062),0,z+s*(d/2-.057),.059,h-.02,.059,steel,metal);
    b(x+q*(w/2-.062),.138,z,.045,.064,d-.062,teal,metal);
    b(x,h-.125,z+q*(d/2-.057),w,.096,.052,steel,metal);
  }
  b(x,h-.062,z,w,.062,d,c,metal);
}

function cuttings(f,K,beds){
  const {b,lit,cyl,roll}=K;
  const x=-2.335,z=1.009,h=.858;
  table(K,x,z,1.562,2.827,h,shade(steel,.76));
  grate(K,-1.332,z,2.871);
  for(const q of [-1,1]){
    const v=z+q*1.352;
    b(x,h,v,1.508,.059,.049,ivory,metal);
    b(x+q*.756,h,z,.046,.028,2.824,teal,metal);
    b(x,.166,z+q*.62,1.469,.042,1.194,steel,metal);
    // Rooting trays have a separate lip, lightweight medium and tags.
    for(const j of [-1,1]){
      const X=x+j*.355,Z=z+q*.628,tint=q===1?earth:paper;
      b(X,h,Z,.665,.093,1.181,ink,metal);
      b(X,h+.093,Z,.614,.013,1.126,tint,stone);
      for(let i=0;i<4;i++){
        const v=Z+(i-1.5)*.279;
        if(q===1&&j<0&&i===1)continue;
        for(let k=0;k<2;k++){
          const u=X+(k-.5)*.282;
          beds.sprout(u,h+.106,v,.082+roll()*.069+(q>0?.091:0),k>0&&j>0&&q>0&&i%2);
        }
      }
      const u=X+.24;
      b(u,h+.097,Z+.458,.016,.147,.016,ivory,metal);
      b(u,h+.237,Z+.458,.115,.087,.014,q>0?paper:celadon,linen);
      b(u,h+.291,Z+.467,.096,.019,.007,q>0?rust:bottle,linen);
      // Slotted dark trays stacked on the lower rails.
      for(let i=0;i<(q===1?3:1);i++)b(X,.208+i*.084,Z,.578,.076,1.022,bottle,metal);
    }
  }
  // Twin booms connect to a single water header, with brass nozzles
  // over each bench section and return drops at the lower gutter.
  for(const v of [-.31,2.318]){
    cyl(x-.684,h,v,.039,1.147,teal);
    b(x,1.949,v,1.409,.046,.038,teal,metal);
    for(const q of [-1,1])b(x+q*.586,1.919,v,.109,.103,.078,brasswork,brass);
  }
  for(const q of [-1,1]){
    const u=x+q*.352;
    b(u,1.955,z,.031,.031,2.64,ivory,metal);
    for(const v of [.023,.671,1.374,2.014]){
      cyl(u,1.873,v,.04,.085,steel);
      cyl(u,1.842,v,.064,.035,bronze,brass);
      cyl(u,1.825,v,.024,.025,ink);
    }
    // Ceiling suspension reaches the actual depth of the curved frame.
    const X=x+q*.564;
    b(X,2.343,.81,.129,.071,3.043,bottle,metal);
    lit(X,2.33,.81,.096,.021,2.998,sun,2.68);
    for(const v of [-.6604,1.9812])cyl(X,2.402,v,.021,1.927+1.129*Math.sqrt(1-(X/3.894)**2)-2.402,steel);
  }
  cyl(-1.661,.038,.02,.091,.791,teal);
  b(-1.501,.042,.02,.32,.071,.091,teal,metal);
  cyl(-1.337,.003,.02,.079,.092,steel);
  b(x-.684,1.949,-.704,.039,.048,.861,ivory,metal);
  cyl(x-.684,.407,-1.12,.044,1.55,ivory);
  f.mark('mist boom',-1.681,1.98,1.96);
  f.mark('cuttings',-1.719,.393,h+.136);
  f.mark('irrigation return',-1.332,.021,.06);
}

// An epiphyte display grows up the east trellis. The lower stand doubles
// as a wrapping and collection counter, clear of the propagation trays.
function gallery(f,K,{fern,pot,sprout}){
  const {b,cyl,emit,lit,roll}=K;
  const x=2.673,z=.914;
  b(3.944,.218,.298,.074,1.567,5.886,enamel,stone);
  for(let i=0;i<9;i++){
    const v=.792+i*.245-.977;
    b(3.796,.211,v,.043,1.629,.065,honey,wood);
  }
  for(const y of [.41,.876,1.342,1.77])b(3.761,y,.794,.047,.046,2.345,teal,metal);
  b(3.63,.231,.864,.385,.288,2.651,bottle,stone);
  b(3.631,.498,.864,.414,.079,2.732,celadon,metal);
  for(let i=0;i<4;i++)sprout(3.598,.575,.019+i*.563,.561,i===0||i===2);
  cyl(x,0,z,1.106,.134,bottle);
  cyl(x,.128,z,.84,.278,celadon,china);
  cyl(x,.406,z,.147,1.86,brasswork,brass);
  for(let i=0;i<3;i++){
    const r=1.198-i*.176,y=.399+i*.743;
    cyl(x,y,z,r,.087,teal);
    cyl(x,y+.068,z,r-.066,.032,brasswork,brass);
    const u=x+r*.206,v=z+r*.112;
    fern(u,pot(u,y+.1,v,.307,i===1?rust:porcelain),v,.398+i*.034,5);
    const X=x-r*.217,V=z-r*.071;
    sprout(X,pot(X,y+.101,V,.271,celadon),V,.35,i!==1);
  }
  // Stagger the baskets and let the tendrils trail below their rims.
  for(const [u,v,h,r] of [[2.531,-.312,1.704,.386],[3.312,1.479,1.609,.416],[-3.43,2.631,1.493,.41]]){
    const base=pot(u,h,v,r,rust);
    sprout(u,base,v,.277);
    for(const s of [-1,1]){
      const X=u+s*.118;
      cyl(X,base-.011,v,.014,3.35-base,brasswork,brass);
      emit('inFernVine',X,base-.655,v+r*.46,.43,.68,.41,fronds[s>0?1:3],leaf,roll()*.75,roll(),103);
    }
  }
  table(K,2.706,2.671,1.924,.717,.905,teal);
  b(2.706,.067,2.671,1.781,.745,.562,shade(honey,.72),wood);
  for(let j=0;j<11;j++)b(1.878+j*.166,.137,2.963,.109,.628,.042,honey,wood);
  for(const s of [-1,1])b(2.704,.683+s*.071,2.982,1.691,.034,.043,brasswork,brass);
  b(2.304,.907,2.713,.805,.017,.533,steel,metal);
  b(2.203,.928,2.714,.449,.058,.368,paper,linen);
  for(let j=0;j<2;j++)b(2.201+j*.118,.987,2.714,.022,.008,.375,teal,linen);
  b(3.036,.905,2.579,.336,.269,.128,ink,metal);
  lit(3.036,1.013,2.647,.261,.112,.009,[.106,.781,.687],1.41);
  f.mark('plant collection',1.899,2.791,.936);
}

// A continuous low irrigation ring on the wet wall. Pressure controls
// face the aisle. The water line passes through to the filter room.
function header(f,K,{fern,pot}){
  const {b,cyl,lit,emit}=K;
  b(-3.94,.206,.042,.081,1.584,6.464,teal,stone);
  for(const y of [.437,.673,1.478])b(-3.864,y,.07,.083,.053,6.583,celadon,metal);
  b(-3.384,.422,-1.109,.978,.051,.054,celadon,metal);
  b(-2.273,.426,-2.694,.068,.059,1.464,teal,metal);
  b(-3.084,.426,-1.974,1.644,.059,.068,teal,metal);
  b(-3.82,.426,-1.97,.077,.066,1.981,teal,metal);
  // A hose end, valve and saddle on the wall above the drain rail.
  b(-3.684,1.525,.718,.439,.12,.232,bottle,metal);
  for(let i=0;i<3;i++)emit('inFernHose',-3.704+i*.046,.816,.718,
    .811,.847,.814,i%2?bottle:enamel,metal,PI/2,.09,95);
  cyl(-3.609,.507,1.104,.038,.731,bottle);
  cyl(-3.609,.453,1.104,.082,.136,bronze,brass);
  b(-3.746,.483,1.104,.277,.064,.069,teal,metal);
  b(-3.581,.615,1.104,.084,.184,.059,rust,metal);
  // Planted channel on the same wet wall as the header and hose.
  b(-3.651,1.729,.412,.322,.152,2.854,bottle,metal);
  b(-3.649,1.879,.412,.311,.018,2.813,earth,stone);
  for(let i=0;i<4;i++){
    const z=-.618+i*.667;
    fern(-3.634,1.896,z,.304+.061*(i%3),5);
    if(i%2===0)emit('inFernVine',-3.492,1.309,z,.413,.588,.413,
      fronds[i],leaf,PI/2,.131,103);
  }
  for(const u of [-3.519,-3.043,-2.577]){
    const y=u===-3.043?1.618:1.163;
    cyl(u,.416,-1.966,.039,y-.415,brasswork,brass);
    cyl(u,y-.296,-1.966,.143,.141,bottle);
    b(u,y-.246,-1.969,.099,.047,.263,rust,metal);
    b(u,y-.263,-1.816,.197,.064,.064,rust,metal);
    emit('disc',u,y-.022,-1.966,.251,.251,.091,ink,metal);
    emit('disc',u,y+.003,-1.915,.211,.211,.012,porcelain,china);
    b(u,y+.086,-1.904,.013,.092,.012,ink,metal);
  }
  b(-2.836,.001,-2.267,1.948,.407,.746,bottle,metal);
  b(-2.836,.408,-2.301,1.997,.089,.711,teal,metal);
  b(-2.836,.496,-2.519,1.954,1.587,.128,celadon,metal);
  b(-2.836,2.083,-2.316,2.044,.141,.556,bottle,metal);
  lit(-2.836,2.062,-2.108,1.898,.022,.078,sun,2.8);
  b(-2.147,.917,-2.421,.476,.811,.153,steel,metal);
  b(-2.147,1.279,-2.335,.392,.355,.031,ink,metal);
  for(let j=0;j<3;j++){
    lit(-2.279+j*.129,1.325,-2.316,.049,.081+j*.047,.015,[.149,.838,.698],1.28);
    cyl(-2.291+j*.14,.816,-2.396,.03,.178,brasswork,brass);
  }
  fern(-1.786,pot(-1.786,0,-3.006,.542,ivory),-3.006,.498,8);
  f.mark('irrigation manifold',-2.161,-1.819,1.218);
}

function repot(f,K,{fern,pot,sprout}){
  const {b,emit,lit,cyl}=K;
  const v=-2.665,h=.897;
  table(K,2.625,v,2.579,1.18,h,steel);
  b(2.645,.129,-3.278,2.657,1.906,.127,celadon,stone);
  for(const q of [-1,1]){
    b(2.66+q*1.172,1.13,-3.141,.047,1.483,.067,bottle,metal);
    b(2.674,2.042+q*.354,-3.05,2.514,.05,.39,honey,wood);
    for(let i=0;i<5;i++){
      const u=1.711+i*.485;
      if(i===2&&q<0)continue;
      const y=2.092+q*.354;
      if(i===4&&q===-1)sprout(u,pot(u,y,-3.047,.274,ivory),-3.047,.29,true);
      else{
        const n=1+(i+2*(q>0))%4;
        for(let j=0;j<n;j++)cyl(u,y+j*.089,-3.074,.209+j*.013,.085,(i+j)%2?rust:ivory,china);
        cyl(u,y+n*.089-.005,-3.074,.181,.009,earth,stone);
      }
    }
  }
  lit(2.623,1.668,-2.984,2.346,.026,.055,sun,2.65);
  // Raised stainless wash trough with a deep dark well and hose tap.
  const X=1.925;
  b(X,h,v,.941,.104,.765,steel,metal);
  b(X,h+.104,v,.792,.008,.625,shade(ink,1.216),metal);
  for(const q of [-1,1]){
    b(X+q*.438,h+.104,v,.073,.06,.769,mist,metal);
    b(X,h+.104,v+.35*q,.803,.06,.067,mist,metal);
  }
  cyl(X,h+.112,-3.016,.051,.391,teal);
  b(X,1.367,-2.855,.061,.056,.386,teal,metal);
  cyl(X,1.293,-2.685,.06,.093,steel);
  cyl(X,.005,v,.079,h-.034,teal);
  grate(K,X,-1.916,.337);
  // Potting screen and hand scoop over a deep soil-filled tray.
  b(3.128,h,v,1.232,.14,.734,bottle,metal);
  b(3.128,h+.138,v,1.134,.009,.636,earth,stone);
  const root=pot(3.4,h+.148,v+.133,.372,rust);
  fern(3.4,root,v+.133,.361,5);
  sprout(3.4,root,v+.133,.457,true);
  emit('inDish',2.852,h+.148,v,.243,.086,.236,mist,metal);
  b(2.966,h+.187,v+.131,.078,.052,.349,honey,wood,.725);
  for(let i=0;i<3;i++){
    const a=Math.sin(i)*.086;
    b(3.149,.003+i*.18,v,.971,.181,.572,i===1?celadon:paper,linen,a);
    b(3.149+sin(a)*.292,.044+i*.18,v+cos(a)*.292,.313,.094,.017,bottle,linen,a);
  }
  // Pegs and wall-mounted soil bins leave the trolley lane unobstructed.
  b(3.826,1.548,-1.313,.221,.111,1.045,brasswork,brass);
  for(const q of [-1,1]){
    const z=-1.311+q*.233;
    b(3.684,1.583,z,.186,.029,.03,brasswork,brass);
    b(3.628,1.254,z,.054,.376,.065,honey,wood);
    b(3.628,1.131,z,.051,.151,q>0?.126:.169,steel,metal);
    if(q<0)b(3.597,1.125,z,.044,.121,.15,shade(honey,.62),linen);
    b(3.811,.785,z,.219,.177,.424,bottle,metal);
    b(3.811,.956,z,.232,.048,.45,q<0?mist:brasswork,metal);
    b(3.811,1.003,z,.196,.009,.376,q<0?earth:ink,stone);
    b(3.695,.833,z,.018,.099,.242,ivory,linen);
  }
  f.mark('pot wash',X,-2.302,1.062);
  f.mark('potting tray',3.021,-2.32,1.042);
}

function cistern(f,K,{sprout}){
  const {cyl,emit,b,lit}=K,d=f.extra,end=-3.6-d+.182,v=end+1.067;
  const x=-1.931;
  // Leave one metre clear inside the annex door on shorter frontages.
  if(d<3.72)return;
  cyl(x,0,v,1.475,.191,bottle);
  cyl(x,.189,v,1.398,1.909,teal);
  for(const y of [.199,.412,1.712,2.016])cyl(x,y,v,1.438,.089,mist);
  cyl(x,2.105,v,1.259,.118,celadon);
  cyl(x,2.223,v,.633,.079,steel);
  cyl(x,2.302,v,.146,.522,bottle);
  b(x-.395,2.741,v,.924,.127,.129,teal,metal);
  cyl(x-.794,.035,v,.124,2.768,teal);
  cyl(x-.794,0,v,.185,.12,steel);
  b(x,.714,v+.697,.521,.78,.071,shade(ink,1.71),metal);
  b(x,.782,v+.737,.44,.604,.024,paper,linen);
  b(x,.861,v+.758,.318,.311,.028,water,metal);
  for(const q of [-1,1]){
    const u=x+q*.477;
    cyl(u,.489,v+.561,.037,1.119,ivory);
    for(let i=0;i<5;i++)b(u,.651+i*.19,v+.584,.085,.026,.03,bottle,metal);
  }
  // Inline filters with a bypass and removable cups.
  const p=v+1.064, length=-3.425-v;
  b(-2.272,.426,v+length*.5,.068,.059,length,teal,metal);
  for(let i=0;i<3;i++){
    const u=-2.477+.322*i;
    cyl(u,.573,p,.181,.491,i===0?celadon:i===1?water:ivory,china);
    cyl(u,1.051,p,.228,.096,bottle);
    cyl(u,.549,p,.166,.049,brasswork,brass);
  }
  b(-2.196,1.063,p,1.042,.069,.072,teal,metal);
  cyl(-2.621,.422,p,.058,.681,teal);
  b(-2.457,.426,p,.388,.061,.069,teal,metal);
  b(-1.725,1.063,p-.223,.067,.069,.429,teal,metal);
  // Skid, pump and expansion vessel below the supply shutoff. The pipe
  // enters the low header through the annex partition at u = -2.27 m.
  const z=p+.626;
  b(-2.183,.005,z,.994,.111,.727,steel,metal);
  cyl(-2.062,.116,z,.337,.163,bottle);
  emit('inCask',-2.062,.267,z,.453,.644,.453,[.03,.173,.341],metal);
  cyl(-2.062,.564,z,.462,.058,mist);
  cyl(-2.062,.908,z,.072,.154,brasswork,brass);
  b(-2.062,1.033,p+.304,.047,.043,.653,teal,metal);
  b(-2.476,.116,z,.249,.249,.467,bottle,metal);
  b(-2.477,.363,z,.086,.098,.084,steel,metal);
  b(-2.375,.417,z,.246,.068,.068,teal,metal);
  b(-2.712,1.186,z,.185,.791,.629,ivory,metal);
  b(-2.612,1.549,z,.041,.307,.492,ink,metal);
  for(let j=0;j<3;j++){
    b(-2.599,1.303,z-.158+j*.158,.069,.081,.067,j===2?rust:enamel,metal);
    lit(-2.586,1.605+j*.068,z+.053,.014,.023,.267-j*.047,[.419,.88,.766],1.48);
  }
  // Soil and planting materials, empty carriers and stock cards.
  const c=1.961;
  for(const q of [-1,1])for(const s of [-1,1])
    b(c+q*.623,.016,v+.623+s*1.341,.061,2.304,.066,bottle,metal);
  for(let j=0;j<4;j++){
    const h=.164+j*.676;
    b(c,h,v+.623,1.304,.068,2.754,mist,metal);
    for(let i=0;i<3;i++){
      if(j===3&&i===1)continue;
      const z=v-.203+i*.844;
      if(j<2){
        for(let k=0;k<2;k++){
          const u=c+(k-.5)*.514;
          b(u,h+.069,z,.468,.341,.723,i!==1?paper:honey,linen);
          b(u-.238,h+.123,z,.028,.149,.379,teal,linen);
          b(u,h+.411,z,.382,.044,.591,i!==1?paper:honey,linen);
        }
      }else{
        b(c,h+.069,z,1.087,.161,.701,teal,metal);
        b(c,h+.224,z,.997,.014,.644,earth,stone);
        if(j===2)for(let k=0;k<3;k++)sprout(c+(k-1)*.303,h+.238,z,.22);
        for(let q of [-1,1])b(c+q*.522,h+.231,z,.038,.047,.703,ivory,metal);
      }
    }
  }
  b(.1,1.071,end+.037,1.172,.977,.085,honey,wood);
  b(.1,1.11,end+.092,1.079,.903,.037,bottle,metal);
  for(let j=0;j<4;j++){
    const z=end+.118+j*.002;
    b(-.111+(j%2)*.447,1.181+Math.floor(j/2)*.394,z,.349,.33,.023,j>1?paper:celadon,linen);
    for(let i=0;i<4;i++)b(-.142+(j%2)*.447,1.247+Math.floor(j/2)*.394+i*.054,z+.017,
      .207-.022*(i%3),.013,.021,teal,metal);
  }
  for(const z of [v,v+1.566]){
    b(0,3.029,z,4.254,.075,.115,steel,metal);
    lit(0,3.003,z,3.896,.029,.088,sun,2.61);
    for(const q of [-1,1])cyl(q*1.78,3.088,z,.026,.274,steel);
  }
  f.mark('filter cups',-1.708,p,1.11);
  f.mark('irrigation reservoir',x,v+.77,1.061);
  f.mark('soil and stock',1.413,v+.605,.469);
  f.special.cistern=[.632,-5.064,1.262,69,6,49];
}

// Layered stock and hanging baskets reference the storefront of The
// Nursery and the overhead growing racks on Bah Soon Pah Road, Singapore.
// https://www.propertyguru.com.sg/property-guides/indoor-plant-nursery-singapore-46117
// https://www.zaobao.com.sg/realtime/singapore/story20220107-1230664
function collection(f,S,K,beds){
  const {b,lit,emit}=K,{offset:o}=S,{fern,pot,sprout}=beds;
  const x=2.85+(o-.1325)*.5,left=(o-5.554)*.5;
  const width=2.638-o,ochre=[.96,.564,.041],deep=[.013,.061,.047];
  const badge=(u,y,z,w)=>fernBadge(K,u,y,z+.002,w);
  badge(o-.932,2.813,4.909,.382);
  // Three stepped ceramic shade fins per pier. The same grouping
  // either side of the arch identifies a collection window from the lane.
  function fins(u,y,z,h){
    b(u,y,z,.315,h,.075,bottle,metal);
    for(let i=-1;i<=1;i++){
      const v=z+.075+(1-Math.abs(i))*.034,a=y+.029+.06*Math.abs(i);
      b(u+i*.094,a,v,.048,h-2*(a-y),2*(v-z)-.024,ivory,china);
      b(u+i*.094,a,v+.031,.055,.054,2*(v-z)-.053,brasswork,brass);
    }
    for(let i=0;i<2;i++)b(u,y+i*(h-.028),z+.027,.337,.028,.134,brasswork,brass);
  }
  // Train climbing stems and trailing cuttings on a wire grille, with
  // daylit openings in the middle so the rooting bench remains visible.
  for(const s of [-1,1]){
    const u=left+s*(2.638+o)*.327;
    b(u,1.598,4.189,.522,.174,.361,bottle,metal);
    b(u,1.743,4.203,.541,.047,.363,brasswork,brass);
    b(u,1.784,4.209,.489,.008,.296,earth,stone);
    fern(u,1.792,4.212,.297,5);
    for(let i=-1;i<=1;i++){
      const h=.498+.185*((i+s+3)%3);
      emit('inFernVine',u+.136*i,1.789-h,4.383,.372,h,.296,
        fronds[(i+s+5)%4],leaf,.24*i,.523,103);
    }
    const U=left+s*(2.638+o)*.403;
    fins(U,.569,4.278,1.037);
    b(U,.461,4.285,.328,.118,.129,teal,metal);
  }
  emit('inFernNet',left,.553,4.117,2.385+o,1.2,1,brasswork,brass,0,.349,106);
  for(const h of [.602,1.163,1.725])b(left,h,4.113,2.42+o,.027,.028,teal,metal);
  b(left,.527,4.428,1.711,.061,.374,bottle,metal);
  b(left,.526,4.609,1.733,.077,.033,brasswork,brass);
  for(const s of [-1,1]){
    b(left+s*.671,.275,4.398,.057,.256,.25,teal,metal);
    b(left+s*.671,.241,4.292,.132,.246,.078,bottle,metal);
  }
  for(let i=0;i<5;i++){
    const u=left+.33*(i-2),r=.247+.028*((i+1)%3),v=4.433+.014*(i%2);
    const y=pot(u,.588,v,r,[rust,ivory,celadon][i%3]);
    if(i===1||i===4)fern(u,y,v,.311+.026*i,6);
    else sprout(u,y,v,i===0?.429:.334,true);
    b(u+.061,.602,4.604,.014,.088,.013,brasswork,brass);
    b(u+.061,.683,4.609,.097,.057,.011,paper,linen);
    b(u+.061,.721,4.618,.082,.014,.009,i===0?ochre:teal,linen);
  }
  b(left,1.622,4.31,1.176,.241,.11,bottle,metal);
  badge(left,1.742,4.365,.22);
  for(const s of [-1,1])for(const h of [1.706,1.755])
    b(left+s*.342,h,4.372,.307,.012,.016,brasswork,brass);
  // High trough and canopy shade the service end without lowering the
  // opening. A downturned strip light illuminates the mouth of the bay.
  b(x,1.758,4.461,width-.282,.045,.739,teal,metal);
  b(x,1.803,4.527,width-.304,.095,.618,deep,metal);
  b(x,1.898,4.526,width-.345,.02,.594,earth,stone);
  b(x,1.863,4.832,width-.288,.056,.039,brasswork,brass);
  b(x,1.733,4.81,width-.236,.09,.075,bottle,metal);
  lit(x,1.726,4.686,1.22,.023,.041,sun,1.882);
  for(const s of [-1,1]){
    const u=x+s*.776;
    for(let i=0;i<3;i++){
      const h=.281+.078*i+.041*s;
      emit('inFernVine',u+s*(.012+.108*i),1.918-h,4.831,.326,h,.388,
        fronds[(i+s+2)%4],leaf,.231*s*(i-1),.536,106);
    }
    fins(u,.659,4.449,1.104);
    b(u,.66,4.311,.219,1.096,.256,teal,metal);
    b(x+s*.606,.66,4.396,.029,1.097,.384,brasswork,brass);
    b(x+s*.846,.213,4.436,.117,.427,.364,bottle,metal);
  }
  // A wide cast ledge sits in the east cold frame. Its lowest channel
  // continues back into the wrapping bench. The operator can also
  // reach the tray directly from the foot of the street ramp.
  b(x,.377,4.458,1.68,.214,.387,teal,metal);
  b(x,.594,4.023,1.779,.052,1.566,brasswork,brass);
  b(x,.646,4.032,1.751,.009,1.562,steel,metal);
  b(x,.009,4.423,1.585,.49,.349,bottle,metal);
  b(x,-f.ramp.rise-.012,4.422,1.469,f.ramp.rise+.021,.263,teal,metal);
  b(x,.364,4.674,1.632,.232,.176,enamel,metal);
  b(x,.371,4.775,1.662,.031,.043,brasswork,brass);
  b(x,.302,4.788,.331,.341,.05,deep,metal);
  badge(x,.466,4.813,.278);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)
      b(x+s*(.326+.094*i),.432,4.773,.048,.112-.022*i,.044,ivory,china);
    b(x+s*.631,.403,4.763,.166,.164,.059,deep,metal);
    lit(x+s*.631,.464,4.797,.103,.037,.016,s<0?[.112,.929,.583]:ochre,1.609);
    b(x+s*.367,.655,4.017,.022,.021,1.523,brasswork,brass);
    b(x+s*.419,.661,4.644,.063,.016,.213,teal,metal);
    for(let i=0;i<3;i++)b(x+s*.418,.677,4.575+i*.065,.044,.009,.019,ochre,metal);
    b(x+s*.283,.655,3.932,.017,.011,1.006,mist,metal);
  }
  // The shallow return catches the tray on the lower level. Packers
  // on the other side lower the cuttings by hand from the worktop.
  b(x,.569,3.1315,1.238,.086,.239,bottle,metal);
  b(x,.655,3.046,1.049,.146,.041,teal,metal);
  for(const s of [-1,1])b(x+s*.488,.655,3.159,.037,.084,.216,brasswork,brass);
  for(let i=0;i<12;i++)b(x,.655,3.148+i*.103,.519,.012,.041,shade(ink,1.321),metal);
  b(x+.469,.655,4.237,.166,.49,.188,bottle,metal);
  b(x+.469,1.127,4.297,.228,.217,.173,teal,metal);
  b(x+.469,1.153,4.386,.199,.17,.029,ink,metal);
  lit(x+.469,1.238,4.403,.133,.048,.015,[.166,.948,.684],1.362);
  for(let i=0;i<3;i++)
    b(x+.421+.045*i,1.187,4.408,.021,.022,.016,ivory,china);
  b(x-.494,.659,3.671,.091,.114,.791,teal,metal);
  for(let i=0;i<5;i++)b(x-.497,.775,3.412+i*.117,.066,.129,.021,
    i%2?paper:ochre,linen,.081*(i-2));
  fernTray(K,x,.655,4.592);
  f.mark('nursery handoff',x,4.592,.655);
  Object.assign(f.special,{ferncollect:[2.46,6.595,1.286,-10,8,68],
    ferngrille:[-2.43,6.024,1.284,11,4,64],fernlabel:[3.413,5.769,1.21,23,17,55]});
}

export function fernHouse(f,S,K){
  profiles();
  const plantings=foliage(K);
  f.special={...f.special,fernery:[-2.85,9.27,1.484,-24,-4,53],
    mistline:[-.62,2.721,1.51,44,11,68],repot:[.105,-.818,1.76,-57,11,64]};
  porch(f,S,K,plantings);
  lantern(S,K);
  cuttings(f,K,plantings);
  gallery(f,K,plantings);
  header(f,K,plantings);
  repot(f,K,plantings);
  if(f.extra)cistern(f,K,plantings);
  collection(f,S,K,plantings);
}
