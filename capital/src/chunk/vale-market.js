// Freshway, Oregon neighbourhood store. The covered apron, dark formed
// metal fascia, bent-arm lamps and cedar portal frames draw on photos of
// the Slabtown Marketplace conversion in Portland, not a measured survey.
// https://www.gbdarchitects.com/portfolio-item/block-296/
// https://capstone-partners.com/images/_largeHigh/Slabtown_5_web.jpg
// https://lms.thegbi.org/wp-content/uploads/2022/06/4_GGP_NC13-Training-Manual-1.pdf#page=16
import {lay,MESH} from '../meshes.js';
import {bar,letters} from './channel-letters.js';
import {tube,box} from './under-base.js';
import {wood,stone,brass,metal,linen,steel,ink,walnut,paper,shade} from './room-kit.js';
const {sin,cos,PI}=Math;
const fir=[.029,.143,.083],celery=[.451,.681,.186],cedar=[.433,.212,.078],
  oat=[.876,.792,.583],rust=[.671,.102,.038],marine=[.064,.103,.108],
  zinc=[.242,.282,.257],greige=[.414,.386,.327],lit=[1,.79,.443];

function fittings(){
  if(MESH.valeFRESHWAY)return;
  for(const name of ['FRESHWAY','PICKUP','MARKET','CARTS','PRODUCE','DAIRY','FARM','STAFF','PAY'])letters(name);
  const frame=[],shadeArm=[];
  bar(frame,.013,0,.846,.793,.157,-.079,.158);
  lay('valeGusset',frame);
  tube(shadeArm,[[0,0,0],[0,.192,.021],[0,.357,.236],[0,.407,.49],
    [0,.335,.719],[0,.182,.81],[0,.067,.81]],.027,6);
  lay('valeSignLamp',shadeArm);

  // Tapered wire baskets nest below the handle of the preceding cart.
  // Wire, casters and the lower tray form one reusable street object.
  const steelwork=[];
  for(const s of [-1,1]){
    const x=s*.239;
    tube(steelwork,[[x,.101,.276],[x,.161,.371],[x,.891,.459],[x,.968,.517]],.017,5);
    tube(steelwork,[[x,.171,.348],[s*.194,.173,-.375],[s*.194,.096,-.379]],.017,5);
    tube(steelwork,[[x,.18,.309],[s*.184,.455,-.317]],.012,4);
    for(const z of [-.38,.29]){
      const X=z<0?s*.194:x;
      box(steelwork,X-.018,.062,z-.019,X+.018,.181,z+.019);
      tube(steelwork,Array.from({length:11},(_,k)=>[X,.061+.041*cos(k*PI/5),z+.041*sin(k*PI/5)]),.02,4,true);
    }
    for(let i=0;i<=7;i++){
      const t=i/7,u=s*(.175+.046*t),v=-.41+.78*t;
      tube(steelwork,[[u,.491-.033*t,v],[u*1.18,.813+.057*t,v]],.007,3);
    }
  }
  for(let j=0;j<=4;j++){
    const k=j/4,u=.175+.034*k,v=.221+.038*k,y=.491+.322*k;
    tube(steelwork,[[-u,y,-.41],[u,y,-.41],[v,y-.033+.09*k,.37],
      [-v,y-.033+.09*k,.37],[-u,y,-.41]],j===4?.013:.006,4,true);
  }
  for(const z of [-.32,.132,.278])box(steelwork,-.21,.159,z-.024,.21,.176,z+.024);
  lay('valeTrolley',steelwork);
}

function structure(K){
  const {b,emit,lit:light,roll}=K;
  const timber=(x,y,v,w,h,d,c=cedar)=>b(x,y,v,w,h,d,c,wood,0,roll(),640);
  // Keep the host hip and the old continuous eaves behind a shallow
  // rain screen. The two lower roofs clear both the awning and locker.
  b(0,4.112,4.407,28.942,1.148,.123,marine,metal);
  b(0,5.26,4.359,29.024,.068,.262,zinc,metal);
  timber(0,4.031,4.27,28.927,.081,.336);
  for(let i=-10;i<=10;i++){
    const x=i*1.396;
    if(Math.abs(x)>5.12)b(x,4.121,4.478,.041,1.133,.029,ink,metal,0,roll(),148);
  }
  b(.081,3.711,4.544,10.31,1.98,.304,fir,metal);
  b(.081,5.691,4.559,10.423,.062,.384,marine,metal);
  b(.081,3.654,4.538,10.397,.057,.413,cedar,wood);
  emit('valeFRESHWAY',.84,4.176,4.695,8.172,1.101,.108,oat,metal,0,.23,640);
  // A pear in relief, built from overlapping curved fruit forms.
  emit('inFruit',-3.974,4.118,4.763,1.119,.873,.246,rust,brass,0,.21,640);
  emit('inFruit',-3.989,4.579,4.733,.719,.682,.238,rust,brass,0,.26,640);
  emit('inBlade',-3.761,5.024,4.767,.397,.443,.67,celery,8207,PI/2,.46,640);
  for(const x of [-3.842,-1.213,1.416,4.045]){
    emit('valeSignLamp',x,5.439,4.693,1,1,1,marine,metal,0,.183,148);
    emit('inShade',x,5.303,5.503,.474,.214,.474,zinc,metal,0,.2,148);
    light(x,5.287,5.503,.406,.034,.406,lit,2.14);
  }
  // Central double glulam portal and a lower run over the service bays.
  for(const [x,y,w,front] of [[.06,3.51,8.679,5.817],[8.858,3.203,9.106,5.397],[-11.21,3.203,4.314,5.036]]){
    const depth=front-3.604;
    b(x,y,(front+3.604)/2,w,.148,depth,marine,metal);
    timber(x,y-.181,front-.187,w,.181,.182);
    b(x,y-.079,front,w+.031,.251,.114,zinc,metal);
    for(let j=0;j<Math.round(w/1.37);j++){
      const u=x+(j+.5)*w/Math.round(w/1.37)-w*.5;
      timber(u,y-.14,(front+3.604)/2-.133,.109,.14,depth-.318);
      light(u+.21,y-.048,front-.553,.322,.05,.164,lit,2.9);
    }
  }
  for(const [x,v,cap] of [[-12.832,4.783,3.022],[-9.392,4.783,3.022],[-3.964,5.357,3.329],
    [4.138,5.357,3.329],[7.218,5.155,3.022],[12.847,5.155,3.022]]){
    const foot=-.098-.0224*x;
    timber(x,foot,v,.203,cap-foot,.236);
    if(cap>3.1)timber(x,cap,4.721,.203,.181,1.561);
    b(x,foot-.24,v,.344,.504,.366,zinc,stone,0,roll(),148);
    b(x,foot+.238,v,.276,.179,.301,marine,metal,0,roll(),148);
    for(let j=0;j<2;j++)b(x,foot+.27+j*.091,v+.155,.054,.043,.026,steel,metal);
    const turn=x===-9.392||x>0?PI:0;
    emit('valeGusset',x,cap-.767,v,.931,1,.919,cedar,wood,turn,roll(),640);
    b(x,cap-.734,v+.136,.247,.314,.049,marine,metal);
    for(const d of [-.07,.07])b(x+d,cap-.607,v+.165,.033,.048,.02,steel,metal);
  }
  // Replace the tiny shop plaque at eye level with a visible transom.
  b(.003,2.671,3.681,2.847,.564,.053,marine,metal);
  emit('valeMARKET',.003,2.759,3.707,2.391,.364,.037,oat,metal,0,.3,148);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)b(s*2.813,2.702+i*.112,3.681,2.236,.055,.044,cedar);
    timber(s*4.175,.038,3.686,.093,2.512,.101);
    b(s*2.936,-.268,3.762,1.448,.438,.401,zinc,stone);
  }
}

function service(K){
  const {b,emit,lit:light,roll}=K;
  // Insulated call-and-collect hatch with a split shutter, rubber stops,
  // a return shelf and packed bags. The public apron continues past it.
  const x=-11.116;
  b(x,.014,3.682,4.304,1.02,.15,fir,metal);
  b(x,1.712,3.682,4.304,1.448,.15,fir,metal);
  for(const s of [-1,1]){
    b(x+s*1.652,1.034,3.682,1,.678,.15,fir,metal);
    b(x+s*1.187,1.034,3.595,.076,.678,.478,ink,metal);
  }
  b(x,1.712,3.79,2.56,.655,.114,ink,metal);
  for(const d of [-1,1]){
    b(x+d*1.202,.932,3.913,.089,1.384,.195,steel,metal);
    b(x+d*1.537,.451,3.877,.112,.466,.201,marine,metal);
  }
  for(let i=0;i<6;i++)b(x,1.763+i*.081,3.87,2.326,.073,.069,zinc,metal);
  b(x,1.712,3.879,2.323,.049,.103,steel,metal);
  b(x,.925,4.014,2.899,.105,.671,greige,stone);
  b(x,1.028,4.027,2.93,.039,.698,steel,metal);
  for(let i=0;i<3;i++){
    const u=x-.802+i*.417;
    b(u,1.067,4.076,.34,.374,.234,paper,linen);
    b(u,1.336,4.077,.351,.036,.244,cedar,linen);
    b(u,1.129,4.196,.175,.106,.018,fir,linen);
    b(u,1.194,4.208,.102,.019,.011,oat,linen);
    b(u,1.427,4.09,.342,.039,.108,walnut,linen);
    for(const d of [-1,1])b(u+d*.076,1.466,4.077,.024,.102,.022,cedar);
    b(u,1.568,4.077,.176,.021,.022,cedar);
  }
  b(x+.716,1.097,3.908,.377,.507,.126,zinc,metal);
  b(x+.716,1.244,3.984,.314,.301,.043,marine,metal);
  light(x+.716,1.381,4.011,.176,.037,.012,celery,1.62);
  // Hang the collection sign from the leading beam. A wall-mounted
  // sign loses its end letters behind the two braces at the crossing.
  for(const d of [-1,1]){
    b(x+d*.813,2.88,4.915,.059,.213,.081,steel,metal);
    b(x+d*.813,2.825,5.018,.06,.07,.281,steel,metal);
  }
  b(x,2.393,5.16,2.694,.493,.126,marine,metal);
  b(x,2.351,5.165,2.731,.042,.146,cedar,wood);
  emit('valePICKUP',x,2.471,5.225,2.17,.332,.046,oat,metal,0,.27,148);
  for(const d of [-1,1]){
    b(x+d*1.682,.18,3.762,.37,2.771,.154,cedar);
    for(let j=0;j<3;j++)b(x+d*1.682+(j-1)*.117,.18,3.841,.016,2.771,.025,walnut);
  }
  // Continuous stone curb under service boards out to each outside pier.
  for(const s of [-1,1]){
    b(s*13.116,-.439,3.676,.436,4.516,.207,cedar);
    b(s*13.116,-.45,3.712,.467,1.035,.256,greige,stone);
    b(s*13.395,-.39,2.85,.125,4.465,1.554,marine,metal);
    b(s*14.455,4.036,3.206,.11,.104,2.252,cedar);
    b(s*14.455,4.117,3.214,.11,1.143,2.248,marine,metal);
    b(s*13.465,-.407,2.585,.132,4.545,.176,steel,metal);
    b(s*13.91,4.041,2.585,.965,.12,.176,steel,metal);
  }
  for(const [u,w] of [[-8.71,8.286],[8.72,8.337]]){
    b(u,3.353,3.647,w,.773,.086,zinc,metal);
    b(u,3.946,3.701,w,.081,.122,cedar);
  }
  // Slatted refrigeration return above the end staff door.
  b(11.691,-.399,3.722,2.241,3.492,.198,zinc,stone);
  b(11.778,-.38,3.838,1.407,2.451,.172,marine,metal);
  b(11.778,-.378,3.942,1.212,2.328,.093,fir,metal);
  b(11.778,-.344,4.007,1.167,.328,.051,steel,metal);
  b(11.303,.51,4.063,.042,.372,.119,steel,metal);
  b(11.747,1.092,3.993,.69,.616,.028,marine,metal);
  for(let i=0;i<6;i++)b(11.747,1.124+i*.097,4.014,.639,.048,.06,steel,metal);
  b(11.738,2.28,3.879,1.474,.436,.106,ink,metal);
  for(let i=0;i<5;i++)b(11.738,2.327+i*.079,3.941,1.433,.037,.083,steel,metal);
  b(11.773,-.453,4.057,1.511,.152,.118,steel,metal,0,roll(),148);
}
function carts(K){
  const {b,emit,roll,lit:light}=K;
  // Existing parcel lockers occupy u4.72–6.84. Shelving for wipes and
  // both nest lanes end before v5.4 so the public path stays open.
  b(7.411,-.381,3.654,6.407,3.42,.092,marine,metal);
  for(let i=0;i<35;i++){
    const x=4.346+i*.18;
    b(x,-.371,3.728,.157,3.398,.061,shade(cedar,.739+.437*roll()),wood,0,roll(),148);
  }
  b(8.942,-.391,3.782,3.113,.997,.105,greige,stone);
  b(8.946,1.916,3.812,2.681,.624,.128,fir,metal);
  emit('valeCARTS',8.946,2.047,3.875,1.899,.349,.063,oat,metal,0,.24,148);
  for(const x of [7.633,8.921,10.208]){
    const y=-.085-.0224*x;
    for(const v of [3.935,5.183]){
      b(x,y-.074,v,.087,.831,.086,steel,metal);
      b(x,y-.066,v,.161,.121,.147,zinc,metal);
    }
    for(const h of [.328,.734])b(x,y+h,4.559,.083,.081,1.334,zinc,metal);
    b(x,y+.308,5.238,.103,.509,.063,fir,metal);
    b(x,y+.61,5.279,.108,.066,.026,celery,metal);
  }
  for(const [x,n] of [[8.152,2],[9.469,1]]){
    for(let j=0;j<n;j++){
      const z=4.244+j*.257,y=-.136-.0224*x+.0081*z;
      emit('valeTrolley',x,y,z,1,1,1,steel,metal,0,roll(),62);
      b(x,y+.943,z+.523,.558,.069,.062,j===1?rust:fir,metal);
      b(x,y+.969,z+.559,.174,.027,.017,oat,metal);
    }
  }
  b(10.206,.511,5.137,.364,.501,.294,marine,metal);
  b(10.206,.787,5.3,.296,.165,.049,oat,metal);
  b(10.206,.666,5.314,.224,.066,.067,ink,metal);
  b(10.228,.582,5.346,.102,.104,.015,paper,linen);
  light(10.093,.64,5.349,.027,.029,.011,celery,1.32);
}

// The cottage looks diagonally across the driveway at the service gable.
// Wrap the fascia around the original hip. Both visible lower faces sit
// on the actual 26.67 x 8.57 m host, clear of its separate wall inserts.
function receiving(f,K){
  const {b,emit,roll}=K;
  const side=-f.host.L/2,back=3.6-f.host.B,turn=-PI/2;
  const end=(u,y,t,w,h,d,c,m=metal,r=148)=>
    b(side-t,y,u,w,h,d,c,m,turn,roll(),r);
  const rear=(x,y,t,w,h,d,c,m=metal,r=148)=>
    b(x,y,back-t,w,h,d,c,m,0,roll(),r);
  end(-1.762,4.116,1.119,7.685,1.142,.112,marine,metal,640);
  end(-1.764,4.034,1.055,7.686,.082,.213,cedar,wood,640);
  rear(0,4.108,.711,28.978,1.151,.142,marine,metal,640);
  rear(0,4.031,.682,28.969,.077,.168,cedar,wood,640);
  for(const v of [-4.883,-3.441,-1.999,-.557,.885])
    end(v,4.124,1.187,.037,1.122,.027,ink);

  // A high-contrast bay number faces the driveway. The produce mark
  // and wordmark on the adjacent wall read through the cottage glazing.
  end(-3.391,.022,.079,3.238,4.159,.166,fir,metal,640);
  end(-3.391,.006,.142,3.238,.472,.284,zinc,stone);
  for(const v of [-4.467,-3.676,-2.699])end(v,1.282,.19,.238,1.588,.064,oat,metal,640);
  for(const y of [1.282,2.624])end(-4.071,y,.19,.554,.246,.064,oat,metal,640);
  end(-2.955,2.562,.19,.274,.308,.064,oat,metal,640);
  end(-2.708,1.282,.196,.943,.239,.062,oat,metal,640);
  end(-3.393,3.204,.184,2.372,.097,.052,celery);
  rear(-7.513,.013,.085,11.832,4.169,.183,fir,metal,640);
  emit('inFruit',-11.821,.874,back-.219,2.288,1.791,.273,rust,brass,PI,.21,640);
  emit('inFruit',-11.821,1.864,back-.219,1.496,1.404,.265,rust,brass,PI,.26,640);
  emit('inBlade',-12.172,2.978,back-.219,.814,.844,1.219,celery,8207,1.5*PI,.46,640);
  emit('valeFRESHWAY',-6.079,1.699,back-.179,8.299,1.137,.092,oat,metal,PI,.23,640);
  rear(-5.422,-.129,.138,15.84,.628,.277,zinc,stone);

  // The last two panels hang below the hood. The remainder lie flat
  // on twin tracks above the inspection bench, clear of the strip drain.
  const u=.157;
  end(u,2.853,.067,3.716,.908,.136,marine,metal,640);
  for(let j=0;j<2;j++)end(u,2.827+j*.328,.149,3.142,.313,.057,greige,metal);
  for(let j=0;j<6;j++)end(u,3.086,-.404-j*.431,3.136,.061,.415,shade(greige,j%2?.941:1));
  for(const s of [-1,1]){
    end(u+s*1.569,3.018,-1.542,.056,.117,2.826,steel);
    end(u+s*1.58,.021,.073,.057,2.829,.159,marine);
    for(const x of [.501,2.787])end(u+s*1.569,3.135,-x,.054,.225,.053,steel);
  }
  for(const k of [-1,1]){
    end(u+1.719*k,.092,.174,.22,3.581,.242,cedar,wood,640);
    end(u+1.721*k,.147,.338,.194,.548,.143,ink);
    end(u+1.721*k,.593,.418,.166,.054,.022,celery);
    end(u+1.718*k,3.226,.529,.107,.337,.856,marine);
    end(u+1.717*k,3.37,.713,.126,.214,.979,zinc);
    K.lit(side-.896,3.49,u+k*.902,.225,.043,.438,lit,2.613);
  }
  end(u,2.782,.149,3.163,.045,.082,ink);
  end(u,3.528,.705,4.044,.131,1.414,fir,metal,640);
  end(u,3.465,1.405,4.124,.278,.117,fir,metal,640);
  end(u,3.487,1.472,4.039,.051,.028,cedar,wood,640);
  // Service grilles and a stepped plinth on the sloping asphalt.
  for(const x of [.494,4.966,9.433]){
    rear(x,-.551,.092,4.412,.845,.192,zinc,stone);
    rear(x,2.251,.048,2.737,.847,.108,ink);
    for(let j=0;j<5;j++)rear(x,2.304+.16*j,.136,2.628,.088,.089,zinc);
  }
}

export function marketFront(w,f,K){
  fittings();structure(K);service(K);carts(K);receiving(f,K);
  for(const [key,label,u,v,h,angle,pitch,fov] of [
    ['grocer','Freshway frontage',-6.15,17.15,1.63,-22,-6,73],
    ['marketfront','Market crossing',0,16.7,1.59,0,-6,74],
    ['cartbay','Cart return',7.89,8.74,1.22,-33,0,67]
  ]){
    const [x,z]=f.at(u,v),yaw=f.a*180/PI+angle;
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,yaw,pitch,fov,dist:0,mood:'day'};
    w.walkSpots.push(shot);f.looks.push({id:key,key,label});
  }
  for(const [role,u,v,h] of [['grocery pickup',-11.114,4.302,1.067],['cart return',8.151,5.025,.695]]){
    const [x,z]=f.at(u,v);
    f.property.fixtures.push({role,x,z,y:f.y+h});
  }
}
