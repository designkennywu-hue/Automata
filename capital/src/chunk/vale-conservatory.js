// Two concessions share a street-side room in Alder Court. The blush enamel
// roaster counter, tumbling vines and three-colour tile are based on Guilder
// Fremont. Pistils' Mississippi solarium informed the nursery wall, stacks of
// clay pots, suspended plants and unpacked potting table.
// https://guildercoffee.com/pages/locations
// https://lansinggardendesign.com/blog/2018/2/5/pistils-nursery
// https://pistilsnursery.com/pages/pistils-mississippi
// Shop and fixture dimensions fit the generated shell and are design estimates.
import {lay,MESH} from '../meshes.js';
import {tube,quad,box} from './under-base.js';
import {wood,metal,tile,stone,brass,linen,china,ink,steel,honey,paper,
  walnut,bronze,green,lamp,porcelain} from './room-kit.js';

const {PI,cos,sin}=Math;
const fir=[.021,.117,.078],clay=[.557,.177,.076],biscuit=[.64,.422,.294],
  rose=[.794,.238,.131],grout=[.587,.529,.455],pink=[.813,.148,.189],
  leaf=[.132,.331,.119],olive=[.311,.402,.073],mint=[.116,.299,.211],
  ochre=[.854,.436,.032],pine=[.42,.233,.109],botanical=8192+15;

// Diamond tile inlay. Keep the grout open between lozenges, with one
// shared profile per colour. The pattern is restricted to the bar front.
function forms(){
  if(MESH.alderSteam)return;
  const facets=[[],[],[]];
  for(let j=0;j<5;j++){
    // Across the flats each module is 166 mm plus a 5 mm joint.
    const r=.096,d=.171,y=.225+j*d*Math.sqrt(3)/2;
    for(let i=0;i<15;i++){
      const x=(i-7)*d+(j%2?d:-d)/4;
      const side=a=>[x+r*cos(a),y+r*sin(a),0];
      for(let k=0;k<3;k++){
        const a=PI*(2*k/3-.5);
        quad(facets[k],[[x,y,0],side(a),side(a+PI/3),side(a+2*PI/3)],[0,0,-1]);
      }
    }
  }
  facets.forEach((q,i)=>lay('alderTile'+i,q));

  // Roll the enamel back of the machine over the warming tray.
  const housing=[],line=[[.192,.024],[-.155,.024],[-.219,.061],[-.25,.133],[-.25,.261],
    [-.228,.318],[-.177,.354],[-.096,.37],[.176,.37],[.238,.32],[.239,.218],[.175,.179],[.06,.18],[.06,.074],[.192,.074]];
  const point=([z,y],q)=>[q*.4,y,z];
  for(let i=0;i<line.length;i++){
    const a=line[i],b=line[(i+1)%line.length];
    quad(housing,[point(a,-1),point(a,1),point(b,1),point(b,-1)],[0,b[0]-a[0],a[1]-b[1]]);
  }
  // The gap under the group heads stays open on the staff side. Close
  // each curved end in strips to avoid bridging the recessed drip tray.
  for(const q of [-1,1]){
    const edge=line.map(p=>point(p,q));
    for(const strip of [[0,1,2,13],[0,13,14,14],[2,3,12,13],[3,4,5,12],
                        [5,6,7,12],[7,8,9,12],[9,10,11,12]]){
      quad(housing,strip.map(i=>edge[i]),[q,0,0]);
    }
  }
  lay('alderEnamel',housing);
  const taps=[];
  for(const q of [-1,1]){
    const x=.185*q;
    tube(taps,[[x,.279,.145],[x,.157,.145],[x,.119,.115]],.033,7);
    tube(taps,[[x,.154,.171],[x,.173,.303]],.018,7);
    box(taps,x-.049,.172,.098,x+.049,.241,.182);
  }
  tube(taps,[[.358,.267,.199],[.432,.242,.245],[.446,.202,.267],[.446,.087,.286]],.012,7);
  lay('alderSteam',taps);
  const t=[];
  tube(t,[[0,0,0],[0,.273,0],[0,.327,.045],[0,.327,.157],[0,.287,.197],[0,.232,.197]],.013,9);
  lay('alderSpout',t);
}

function hanging(K,x,y,z,height,d,colour,i){
  const {emit,b}=K;
  for(const q of [-1,1])b(x+q*.427*d,y+d*.37,z,.011,height-y-.37*d,.012,bronze,brass);
  emit('inPot',x,y,z,d,.62*d,d,colour,china);
  emit('inArcRosette',x,y+.49*d,z,d*1.64,d*1.093,d*1.64,i%2?olive:leaf,botanical,i);
  for(let k=0;k<4;k++){
    const a=i*2.412+k*PI/2,l=d*(.58+.48*((i*5+k)%4));
    emit('inArcVine',x+.449*d*sin(a),y+.577*d-l,z+.449*d*cos(a),d*1.34,l,d*1.34,[leaf,mint,fir,olive][k],botanical,a,.644,62);
  }
}

function nurseryPot(K,x,y,z,d,i,flower=false){
  const {emit,b}=K;
  const h=d*.784,t=y+h-.036;
  emit('inPot',x,y,z,d,h,d,[clay,paper,green,biscuit][i%4],china);
  emit('cyl',x,t,z,d*.846,.017,d*.846,walnut,stone);
  const w=d*(i%2?1.056:1.62),a=i*2.422;
  emit('inArcRosette',x,t+.01,z,w,d*(1.024+(i%3)*.213),w,[leaf,olive,mint][i%3],botanical,a);
  if(!flower)return;
  for(const q of [-1,0,1]){
    const u=x+sin(a+q)*.23*d,v=z+cos(a+q)*.23*d,l=d*(1.262+.236*q);
    b(u,t,v,.014,l,.014,fir,metal);
    emit('inArcBloom',u,t+l-.006,v,d*.482,d*.351,d*.482,[pink,ochre,paper][i%3],linen,a+q);
  }
}

export function conservatory(f,K,V){
  const {left,right,front,rear,height}=V,gate=-1.092;
  forms();frontage(K,V,gate);coffee(f,K,V);fernery(f,K,V,gate);
  // Warm white track lights mounted in two timber tracks. Keep the slats
  // and all fixtures off the gallery floor above.
  for(const u of [left+.487,right-.478]){
    K.b(u,height-.098,(front+rear)*.5,.123,.096,front-rear-.096,honey);
    for(let i=0;i<5;i++){
      const v=rear+.817+i*(front-rear-1.634)/4;
      K.cyl(u,height-.254,v,.156,.156,ink);
      K.lit(u,height-.268,v,.105,.018,.106,lamp,2.269);
    }
  }
  Object.assign(f.special,{
    coppercup:[left+2.052,gate-.173,1.488,171,10,73],
    stemtable:[left+2.635,gate+.244,1.469,12,8,76],
    glasshouse:[left-3.1,gate-.155,1.662,-90,-4,86]
  });
  const access=[[left-.994,gate],[left+.791,gate],[left+2.155,gate]];
  (f.serviceRoutes??={}).coffee=[...access,[left+2.155,-.104]];
  f.serviceRoutes.florist=[...access,[left+2.245,-2.152],[left+2.245,rear+1.748]];
}

// The entry is recessed slightly inside the gallery. Keep both concessions
// visible through the shopfront while leaving the middle entirely open.
function frontage(K,{left:x,front,rear,height},gate){
  const {b,lit}=K;
  const midpoint=(front+rear)/2,run=front-rear;
  b(x+.129,2.606,midpoint,.19,height-2.606,run-.005,fir);
  b(x+.121,2.579,midpoint,.212,.041,run-.012,bronze,brass);
  b(x+.084,height-.11,midpoint,.202,.101,run-.013,honey);
  for(const q of [-1,1]){
    const end=q<0?rear+.079:front-.079,neck=gate+q*1.241;
    const v=(neck+end)*.5,width=Math.abs(end-neck);
    for(const z of [neck,end]){
      b(x+.121,0,z,.218,2.607,.149,fir);
      b(x+.017,.125,z,.056,2.377,.081,honey);
      b(x+.128,0,z,.245,.236,.171,bronze,brass);
      b(x+.125,2.437,z,.254,.101,.177,bronze,brass);
    }
    b(x+.129,.019,v,.153,.382,width-.117,fir);
    b(x+.127,.401,v,.258,.08,width-.106,pine);
    b(x+.124,2.177,v,.125,.064,width-.118,bronze,brass);
    for(let j=1;j<6;j++)b(x+.121,2.241,neck+(end-neck)*j/6,.091,.338,.034,pine);
    b(x+.028,2.692,v,.046,.691,width-.203,q<0?fir:clay);
    b(x-.009,2.794,v,1.832,.458,.036,[.128,.371,.196],71,-PI/2,q<0?37:45,190);
    lit(x+.385,2.649,v,.047,.036,width-.211,lamp,2.36);
  }
  // A centred, illuminated brass lozenge marks the common passage.
  b(x+.016,2.844,gate,.042,.26,.274,bronze,brass);
  lit(x-.011,2.883,gate,.023,.184,.184,lamp,1.73);
  for(const q of [-1,1])b(x+.023,2.954,gate+q*.703,.027,.029,.823,bronze,brass);
}

// Insulated back worktop with drain board and inset sink. A low drawer
// run in front leaves room for the barista between the two worktops.
function coffee(f,K,{left,right,front,height}){
  const {b,emit,cyl,lit}=K;
  const x=left+1.596,z=front-1.931,back=front-.326;
  b(x,.009,z,2.714,.127,.668,walnut);
  b(x,.112,z,2.796,.825,.738,grout,tile);
  b(x,.924,z,2.864,.069,.797,paper,stone);
  for(let j=0;j<3;j++)emit('alderTile'+j,x,0,z-.376,1,.989,1,[paper,biscuit,clay][j],china,0,.137,62);
  for(const s of [-1,1])b(x+s*1.37,.121,z-.378,.046,.8,.039,bronze,brass);
  const bar=x+.056;
  b(bar,.009,back,2.841,.884,.589,fir);
  b(bar,.893,back,2.902,.061,.62,paper,stone);
  b(bar,.954,front-.045,2.89,1.564,.07,porcelain,tile);
  for(let i=0;i<5;i++){
    const u=bar+(i-2)*.552;
    b(u,.129,back-.318,.549,.7,.039,i===4?steel:green,i===4?metal:wood);
    b(u,.723,back-.351,.149,.028,.03,bronze,brass);
  }
  b(bar+.872,.954,back,.738,.009,.424,steel,metal);
  b(bar+.873,.963,back,.604,.006,.324,ink,metal);
  emit('alderSpout',bar+.883,.956,front-.134,1,1,1,steel,metal,PI,.394,62);
  for(let j=0;j<5;j++)b(bar+.202+j*.059,.954,back,.021,.014,.323,steel,metal);
  for(let i=0;i<3;i++)K.bottle(bar-1.128+i*.113,.954,back,[clay,green,honey][i]);
  const hx=bar-.556;
  for(const y of [1.487,2.023]){
    b(hx,y,front-.218,1.566,.055,.311,honey);
    lit(hx,y-.018,front-.322,1.355,.018,.044,lamp,1.91);
    for(let i=0;i<7;i++){
      const u=hx-.609+i*.191;
      if(y<2)emit('inCup',u,y+.055,front-.221,.144,.131,.144,i%3?porcelain:green,china);
      else{
        b(u,y+.055,front-.225,.166,.261,.129,[biscuit,clay,green][i%3],linen);
        b(u,y+.21,front-.292,.106,.058,.014,paper,linen);
        b(u,y+.316,front-.225,.163,.033,.046,bronze,metal);
      }
    }
  }
  b(bar,2.518,front-.193,2.916,.082,.375,honey);
  for(let i=0;i<6;i++){
    const u=bar-1.217+i*.477;
    nurseryPot(K,u,2.6,front-.233,.292,i+1);
    emit('inArcVine',u,2.347-.086*(i%3),front-.378,.39,.422+.086*(i%3),.377,i%2?olive:leaf,botanical,i*1.707);
  }
  // Rails at the rear of the menu carry small, individually slotted lines.
  b(bar+.806,1.411,front-.107,1.076,.963,.068,walnut);
  b(bar+.806,1.459,front-.151,.993,.875,.046,ink,metal);
  b(bar+.806,2.079,front-.182,.861,.215,.028,fir,71,PI,52,62);
  for(let j=0;j<5;j++){
    b(bar+.683,1.547+j*.119,front-.177,.352+.087*(j%3),.027,.012,paper,linen);
    b(bar+1.126,1.547+j*.119,front-.177,.126,.027,.012,paper,linen);
  }
  // Customer side of the two-group lever machine.
  const u=x-.209;
  b(u,.993,z,.822,.055,.514,ink,metal);
  emit('alderEnamel',u,1.027,z,1,1,1,rose,metal,0,.41,148);
  emit('alderSteam',u,1.027,z,1,1,1,steel,metal,0,.62,62);
  b(u,1.397,z,.813,.022,.363,steel,metal);
  b(u,1.149,z-.253,.228,.076,.017,bronze,brass);
  for(const side of [-1,1]){
    b(u+side*.319,1.081,z-.251,.102,.024,.009,steel,metal);
    for(let j=0;j<6;j++)b(u+side*.316,1.143+.022*j,z-.251,.087,.009,.01,ink,metal);
  }
  for(let i=0;i<5;i++){
    const a=u-.293+i*.148;
    emit('inCup',a,1.419,z-.033,.125,.115,.125,porcelain,china);
    if(i%2)emit('inCup',a,1.504,z-.033,.124,.114,.124,porcelain,china);
  }
  for(let j=0;j<2;j++){
    const a=x+.457+j*.236;
    b(a,.993,z,.204,.063,.366,steel,metal);
    b(a,1.039,z-.056,.197,.327,.207,j?clay:fir,metal);
    b(a,1.262,z+.081,.12,.065,.082,steel,metal);
    cyl(a,1.366,z-.045,.178,.187,walnut);
    cyl(a,1.551,z-.045,.203,.031,ink);
  }
  // Open bakery rack. Shallow rails leave both trays and buns visible.
  b(x-1.004,.993,z,.664,.065,.462,walnut);
  for(let i=0;i<2;i++)for(const k of [-1,1]){
    b(x-1.004+i*.607-.303,1.058,z+k*.214,.027,.514,.028,steel,metal);
    const v=z+k*.094;
    for(let j=-1;j<=1;j++)emit('inBun',x-1.004+.177*j,1.058+i*.241,v,.146,.099,.139,i?honey:biscuit,linen,j*.162);
  }
  for(let i=0;i<2;i++)b(x-1.004,1.277+i*.25,z,.651,.022,.444,i?bronze:steel,metal);
  b(x+.976,.993,z,.263,.139,.351,ink,metal);
  b(x+.979,1.132,z,.31,.182,.046,steel,metal);
  lit(x+.979,1.143,z-.025,.267,.143,.01,mint,1.79);
  K.mug(x+1.237,.993,z-.126);
  for(let i=0;i<3;i++)K.pendant(x-.994+.968*i,2.208+i*.084,z,height,2);

  // The last metre at the outer end of the bar stays open for staff.
  // Two low window stools face out to the garden.
  const window=right-.273;
  b(window,.882,-.13,.454,.081,1.768,honey);
  for(const k of [-1,1]){
    b(window,0,-.13+k*.781,.263,.882,.032,steel,metal);
    K.stool(right-.848,-.13+k*.402,.648,.377);
  }
  K.mug(window,.963,-.413,clay);
  nurseryPot(K,window,.963,.442,.243,2);
  f.mark('coffee handoff',x+1.215,z-.179,1.015);
  f.mark('espresso machine',u,z,1.347);
  f.mark('cup wash',bar+.872,back,.973);
}

function fernery(f,K,{left,right,rear,height},gate){
  const {b,cyl,emit}=K;
  const end=gate-1.337;
  // Two stepped tables of flowering stock face the arcade. Watered pots
  // drain into the copper liners between the four retaining lips.
  for(const q of [-1,1]){
    const x=left+(q<0?.416:1.015),z=end-1.182,h=q<0?.693:.416;
    for(const s of [-1,1]){
      b(x,0,z+s*.983,.412,h-.093,.068,honey);
      b(x+.262*s,h-.026,z,.037,.068,2.166,bronze,brass);
    }
    b(x,h-.094,z,.549,.074,2.167,pine);
    b(x,h-.02,z,.503,.02,2.14,bronze,brass);
    for(let i=0;i<5;i++){
      const v=z+(i-2)*.419;
      nurseryPot(K,x,h,v,.26+.038*((i+q+1)%3),q<0?i:i+3,i%3!==1);
      if(i%2===0){
        b(x-.209,h-.011,v,.014,.324,.015,walnut);
        b(x-.21,h+.285,v,.019,.091,.155,paper,linen);
      }
    }
  }
  // Potting and packing table with half-used wrapping paper, twine
  // reels, pressed botanical samples, cut stems and terracotta stock.
  const x=(left+right)/2,z=rear+.456;
  for(const q of [-1,1])for(const k of [-1,1])b(x+1.81*q,0,z+k*.284,.059,.851,.059,steel,metal);
  b(x,.833,z,3.892,.073,.699,pine);
  b(x,.146,z,3.871,.055,.667,walnut);
  for(let i=0;i<6;i++){
    const u=x-1.553+i*.619;
    b(u,.201,z,.491,.338,.51,i%2?green:biscuit,linen);
    b(u,.297,z+.261,.242,.099,.019,paper,linen);
  }
  for(let j=0;j<3;j++){
    const y=1.323+j*.449;
    b(x-.772,y,rear+.203,2.196,.054,.344,honey);
    for(const q of [-1,1])b(x-.772+q*.886,y-.193,rear+.075,.046,.194,.056,steel,metal);
    for(let i=0;i<7;i++){
      const u=x-1.696+.311*i;
      if((i+2*j)%7===1){nurseryPot(K,u,y+.054,rear+.218,.192,j+1);continue;}
      const top=(i+2*j)%3;
      for(let k=0;k<=top;k++){
        // Only the innermost pot exposes its rolled lip and interior.
        emit(k===top?'inPot':'inPot~',u,y+.054+k*.062,rear+.212,.231,.178,.231,
          j===2?porcelain:clay,china,0,K.roll(),62);
      }
    }
  }
  const table=x+.864;
  b(table,.906,z,.742,.011,.516,biscuit,linen,.128);
  for(let j=0;j<3;j++)b(table,.917+j*.004,z,.514,.006,.019,fir,wood,(j-1)*.231);
  for(let j=0;j<3;j++){
    emit('inArcBloom',table-.248,.938,z-.062+j*.061,.126,.103,.124,j?rose:pink,linen,.8*j);
    cyl(x+.031,.906,z-.194+.121*j,.094,.139,[biscuit,clay,olive][j],linen);
  }
  b(table,1.235,rear+.038,1.256,1.443,.069,green);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const u=table+(i-1)*.402,v=1.354+.427*j;
    b(u,v,rear+.083,.259,.319,.031,paper,linen);
    b(u,v+.294,rear+.111,.034,.029,.038,bronze,brass);
    emit('inArcRosette',u,v+.03,rear+.108,.208,.224,.086,[mint,leaf,olive][(i+j)%3],botanical,i);
  }
  nurseryPot(K,x+1.589,.906,z,.346,2,true);
  // Finished stems wait in water at the front of the packing table. Set
  // the vases forward of the first shelf so each bunch can clear its lip.
  for(let i=0;i<3;i++){
    const u=x-1.516+.42*i,v=z+.139,h=[.326,.247,.294][i];
    emit('inFlask',u,.906,v,.303,h,.304,[mint,biscuit,rose][i],china);
    emit('inArcRosette',u,.88+h,v,.359,.259,.352,fir,botanical,i);
    for(let j=0;j<4;j++){
      const a=2.4*j+i,X=u+.039*sin(a),Z=v+.039*cos(a),tip=1.203+h-.048*j;
      b(X,.88+h,Z,.009,tip-.88-h,.009,olive,wood);
      emit('inArcBloom',X,tip-.005,Z,.143,.172,.135,[pink,paper,ochre][i],linen,a);
    }
  }
  const bay=right-.416;
  for(const k of [-1,1])b(bay,.01,-2.953+k*1.012,.543,.617,.092,walnut);
  b(bay,.626,-2.953,.659,.067,2.359,pine);
  for(let i=0;i<4;i++)nurseryPot(K,bay,.693,-3.786+i*.559,.329+.056*(i%2),i+1,i===2);
  for(let i=0;i<3;i++)hanging(K,bay-.069,2.357-.225*(i%2),-3.681+.77*i,height,.349,[clay,green,paper][i],i);
  for(let i=0;i<3;i++)hanging(K,left+.501,2.063+.271*(i%2),-2.828-.731*i,height,.406,[paper,clay,green][i],i+2);
  K.pendant(table,2.14,z+.211,height,0);
  f.mark('flower wrapping',table,z,.934);
  f.mark('window cuttings',bay,-2.71,.95);
  f.mark('nursery tray',left+1.015,end-1.182,.423);
}
