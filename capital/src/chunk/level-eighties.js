// A shared floor above the financial court. The car stays at the landing.
// Pasir Ris 8, type C and D plans, for the offset private lobby.
// Hallmark Residences, Singapore, for separate service access.
// Meyer House, Light Collab, for the timber returns and concealed lighting.
import {letters} from './channel-letters.js';
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {frame} from './room-sites.js';
import {roomEnvelope} from '../room-camera.js';
import {kit,metal,brass,wood,stone,linen,plaster,china,shade,blue,
  mist,honey,walnut,bronze,ink,paper,porcelain,steel,lamp} from './room-kit.js';
import {glazing} from './vale-glass.js';
import {passenger} from './level-car.js';
import {parcels} from './level-parcels.js';
import {levelVisibility} from './level-visibility.js';
import {garden} from './level-garden.js';

const {PI,cos,sin}=Math,H=3.32,jade=[.036,.149,.128],apricot=[.825,.327,.082],
  sand=[.624,.558,.459],plum=[.213,.049,.076],sage=[.215,.301,.243],
  salt=[.76,.72,.624],fir=[.258,.127,.057],slate=stone|128,mosaic=stone|192;
const style={type:'lounge',variant:1,biome:'towers',H,frontEdge:10,accent:jade};
export function levelEighty(w,batches,start){
  if(!w.skyBay?.landing||w.level80)return start;
  const home=w.interiors.find(f=>f.type==='home'),{site,Y}=w.skyBay;
  const F=frame(site.x,home.y+Y,site.z,site.a);
  const [liftX,liftZ]=F.local(...home.at(13.242,7.592));
  const hub=-16.381;
  const sub=(u,v,turn=0)=>{
    const [x,z]=F.at(u,v),f=frame(x,F.y,z,F.a+turn);
    f.mark=(role,a,b,h=0)=>{
      const [x,z]=f.at(a,b);
      home.property.fixtures.push({role,x,y:F.y+h,z});
    };
    return f;
  };
  const car=sub(liftX,liftZ,-PI/2),bank=sub(hub,-16.86);
  const all=sub(0,0);
  let i=180;
  function build(f,fn,u,v,r){
    const K=kit(f,i++,style),[x,z]=f.at(u,v);
    fn(K,f);
    // Fixtures in the deep part of the floor receive no direct sun.
    // Bring the shade and ceiling washes up separately from the exterior.
    // Leave the sky light at the perimeter at its original intensity.
    for(let j=0;j<K.lamps.length;j+=12){
      if(fn===garden&&K.lamps[j+4]<K.lamps[j+6])continue;
      const gain=fn===garden?2.16:fn===screen?2.21:fn===utility?1.36:1.74;
      for(let k=4;k<=6;k++)K.lamps[j+k]*=gain;
    }
    if(K.lamps.length)w.lampZones.push({x,y:F.y+1.65,z,lights:new Float32Array(K.lamps)});
    for(const {mesh,near,rows} of K.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:F.y+1.65,z,r,tenant:true});
      batches.push(rows);
      start+=rows.length;
    }
  }
  build(all,K=>slab(K,liftX,liftZ),-16,-21,27.6);
  build(car,passenger,0,-1.27,3.4);
  build(all,K=>lobby(K,liftX,liftZ),-35,-30,7.8);
  for(let j=0;j<3;j++)build(all,K=>gallery(K,j),-29.5+9.8*j,-22.36,6.2);
  build(all,garden,.44,-21.75,7.5);
  build(all,screen,2.42,-11.83,7.6);
  build(bank,parcels,0,.45,4.16);
  build(all,service,-14,-14.56,11.9);
  build(all,utility,-6.1,-9,5.9);
  const glass=glazing(w,F);
  glass.side(5.909,-26,-17.5,.212,3.181,1);
  glass.finish(-21.75);
  const prior=w.cameraRadius,clip=roomEnvelope(sub(-16,-21),44,30,H);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);

  const labels={
    lift:'Level 80',portal:'Lift jamb',inlay:'Cab inlay',keys:'Hall call',arrival:'East lobby',wait:'Waiting bench',
    gallery:'Residents gallery',doors:'Flat A',tapestry:'Glazed hills',bench:'Quiet seat',walk:'Garden approach',
    garden:'Reading garden',canopy:'Canopy tables',library:'Reading nook',read:'Bookshelves',glass:'Corner window',
    return:'Private corridor',screen:'Foyer screen',door:'East apartment',latch:'Door hardware',desk:'Operator desk',
    service:'Service corridor',freight:'Freight lift',parcels:'Locker bank',scan:'Parcel scanner',labels:'Print desk',
    cart:'Cleaning cart',wash:'Linen room',fold:'Packing bench',side:'Service entrance'
  };
  levelVisibility(w,F);
  function eye(id,f,u,v,h,yaw,pitch,fov){
    const [x,z]=f.at(u,v),key='lv'+id;
    const shot={x,y:f.y+h,z,dist:0,yaw:f.a*180/PI+yaw,pitch,fov,mood:'day',indoor:true};
    w.shotsExtra[key]=shot;
    w.walkSpots.push(shot);
    home.looks.push({id:key,key,label:labels[id]});
  }
  eye('lift',car,0,-1.901,1.65,186,3,74);
  eye('portal',car,0,3.166,1.65,0,4,68);
  eye('inlay',car,.296,-.41,1.523,8,1,64);
  eye('keys',car,-1.87,2.82,1.527,-31,-2,66);
  eye('arrival',all,-35.62,-34.84,1.65,-153,5,72);
  eye('wait',all,-33.77,-25.99,1.51,75,4,67);
  eye('gallery',all,-33.04,-22.36,1.65,-90,3,69);
  eye('doors',all,-27.423,-21.208,1.56,26,4,68);
  eye('tapestry',all,-24.66,-23.577,1.498,207,3,67);
  eye('bench',all,-9.77,-21.39,1.48,49,11,69);
  eye('walk',all,-9.85,-22.06,1.61,-85,3,69);
  eye('garden',all,-4.238,-22.22,1.51,-66,5,71);
  eye('canopy',all,1.229,-21.79,1.345,-19,4,69);
  eye('library',all,-2.06,-22.352,1.394,-149,10,69);
  eye('read',all,-2.09,-19.23,1.65,106,11,71);
  eye('glass',all,2.91,-18.093,1.502,11,3,74);
  eye('return',all,3.15,-16.42,1.61,165,3,73);
  eye('screen',all,3.95,-11.548,1.551,145,5,69);
  eye('door',all,.263,-9.544,1.65,180,3,62);
  eye('latch',all,-.715,-8.167,1.351,204,6,58);
  eye('desk',all,4.102,1.862,1.65,-68,24,57);
  eye('service',all,-22.614,-14.41,1.65,-88,4,72);
  eye('freight',all,-21.78,-13.92,1.633,99,6,69);
  eye('parcels',bank,0,4.06,1.66,0,5,68);
  eye('scan',bank,-1.43,1.905,1.45,5,5,53);
  eye('labels',bank,1.221,2.055,1.498,8,14,58);
  eye('cart',bank,2.276,2.34,1.38,-16,17,58);
  eye('wash',all,-5.44,-11.75,1.622,133,8,69);
  eye('fold',all,-6.84,-8.204,1.45,-121,14,67);
  eye('side',all,-4.845,-8.627,1.65,-97,4,69);
  const aisle=[[liftX+1.901,liftZ],[liftX-.73,liftZ],[-34.71,liftZ],[-35.15,liftZ+.54],
    [-35.15,-23.57],[-34.95,-22.76],[-34.03,-22.36],[-3.56,-22.36]];
  const turn=[[1.81,-22.36],[2.65,-22.09],[2.95,-21.32],[2.95,-10.197],
    [2.683,-9.346],[1.76,-8.7],[.667,-8.36],[.263,-7.86]];
  const flat=[[.263,-6.52],[.263,-5.603],...home.upperRoute.map(([x,z])=>F.local(...home.at(x,z)))];
  const freight=[[-22.614,-14.41],[-7.38,-14.41],[-6.139,-14.071],[-5.84,-13.17],
    [-5.84,-9.61],[-5.441,-8.613],[-4.7,-8.31],[-.613,-8.31],[.16,-8.064],[.263,-7.503]];
  w.level80={site:F,tours:[
    ['Level 80 lift to window desk','lvlift','lvdesk',[...aisle,...turn,...flat]],
    ['Reading room to lift','lvread','lvlift',[[-2.09,-19.23],[-3.56,-19.23],...aisle.slice().reverse()]],
    ['Service lift to apartment','lvservice','entryhall',[...freight,...flat.slice(0,3)]]
  ]};
  return start;
}

// All wall runs use opposing clear faces. The ceiling fills the transfer
// band left by the taller apartment. No second floor below the car sill.
function slab({b},x,z){
  const fill=(a,c,p,q,col=sand,mat=plaster,y=0,t=H)=>
    b((a+c)/2,y,(p+q)/2,c-a,t-y,q-p,col,mat,0,.314,640);
  fill(-38,5.84,-36,-6,[.45,.387,.304],stone,-.203,0);
  fill(-38,5.84,-36,-6,salt,plaster,H,4.078);
  fill(-38,-37.8,-36,-6);
  fill(-37.8,x,-36,-35.65);
  fill(x,-4.96,-36,z-2.026);
  fill(x+2.93,-4.96,z-2.026,z+2.026);
  fill(x,-4.96,z+2.026,-24.34);
  fill(x,x+2.93,z-2.026,z+2.026,ink,metal,3.28,H);
  fill(-4.96,5.84,-36,-26);
  fill(-37.8,-4.96,-20.38,-16.86);
  fill(-37.8,-25,-16.86,-6);
  fill(-3.5,-.96,-16.86,-12.26);
  fill(-25,-6.91,-12.26,-12.067);
  fill(-4.77,-.96,-12.26,-12.067);
  fill(-6.91,-4.77,-12.26,-12.067,sage,metal,2.61);
  fill(-25,-10.61,-12.067,-6);
  fill(-2.04,-1.81,-12.067,-9.27);
  fill(-2.04,-1.81,-7.35,-6);
  fill(-2.04,-1.81,-9.27,-7.35,walnut,wood,2.45);
  fill(-1.81,.97,-12.067,-10.61);
  fill(-4.96,1.15,-17.5,-16.86);
  fill(-.96,1.15,-16.86,-12.067);
  fill(.97,1.15,-12.067,-10.61);
  fill(4.83,5.84,-17.5,-10.61);
  fill(-10.61,5.84,-6,-5.966,salt,plaster,2.53);
  // A shallow return ties glazing to the original curtain wall.
  for(const [y,h] of [[0,.248],[3.11,.21]])b(5.865,y,-21.75,.22,h,8.5,jade,metal);
  for(let i=0;i<=6;i++){
    const v=-26+i*8.5/6;
    b(5.857,.248,v,.19,2.862,.067,ink,metal);
    b(5.765,.251,v,.021,2.851,.049,bronze,brass);
  }
  b(5.804,.246,-21.75,.29,.052,8.484,sage,stone);
  for(let j=0;j<4;j++)b(5.657,2.694+j*.116,-21.75,.296,.043,8.439,fir);
}

// A layered ceramic frieze. The same ridge changes colour and relief
// through each profile. The crest and face are continuous along each run.
function hills({emit,b},u,v,w,h,angle=0){
  const c=cos(angle),s=sin(angle);
  b(u,.56,v,w,h,.122,jade,stone,angle);
  const layer=(name,y,depth,col)=>{
    if(!MESH[name]){
      const F=[];
      const p=(i,top,z)=>{
        const t=i/56,x=t*6.283;
        const height=.693-depth*2+.092*sin(2*x+y)+.071*cos(3*x-y*2)+.108*sin(x+y*2)+.023*sin(6*x+.4);
        return [t-.5,top?Math.max(.05,height):0,z];
      };
      for(let i=0;i<56;i++){
        quad(F,[p(i,0,1),p(i+1,0,1),p(i+1,1,1),p(i,1,1)],[0,0,1]);
        quad(F,[p(i,1,0),p(i,1,1),p(i+1,1,1),p(i+1,1,0)],[0,1,0]);
      }
      for(const i of [0,56])quad(F,[p(i,0,0),p(i,1,0),p(i,1,1),p(i,0,1)],[i?1:-1,0,0]);
      lay(name,F);
    }
    emit(name,u+depth*s,.59,v+depth*c,w-.061,h-.048,.034,col,china,angle);
  };
  emit('disc',u+.233*w*c+.071*s,.56+.61*h,v-.233*w*s+.071*c,.294*h,.294*h,.01,apricot,china,angle);
  for(let j=0;j<4;j++)layer('inHill'+j,j*.754,.064+.031*j,[sage,[.054,.264,.22],blue,[.027,.084,.071]][j]);
  for(const y of [.55,h+.555])b(u+.062*s,y,v+.062*c,w+.039,.038,.245,bronze,brass,angle);
}

function nameplate(K,word,u,y,v,w,h,angle=0,col=paper){
  letters(word);
  K.emit('vale'+word,u,y,v,w,h,.013,col,brass,angle,.425,86);
}

// The two closed doors indicate which trip has ended. Freight gets a
// wider rubber-lined opening and a separate key switch above the rail.
function closed(K,x,z,s,freight=false){
  const {b,lit}=K;
  const a=freight?1.188:.824,f=freight?blue:jade,t=freight?2.682:2.41;
  const panel=(u,y,d,w,h,l,c,m=metal)=>b(x+d*s,y,z-u*s,l,h,w,c,m);
  panel(0,.007,.045,4.014,3.297,.109,f,stone);
  panel(0,.023,.109,2*a+.422,t+.108,.034,ink);
  for(const q of [-1,1]){
    panel(q*a/2,.028,.135,a-.018,t-.054,.038,freight?steel:mist);
    panel(q*(a+.128),.006,.15,.114,t+.106,.154,freight?ink:bronze,brass);
    panel(q*(a+.059),.018,.137,.026,t,.07,steel);
    if(freight)for(const y of [.202,.751,1.036])panel(q*a/2,y,.167,a-.082,.109,.034,ink);
    else for(const u of [1.202,1.765,1.952])panel(q*u,.027,.108,.018,3.149,.026,bronze,brass);
  }
  panel(0,t+.045,.162,a*2+.366,.109,.136,bronze,brass);
  panel(1.587,.878,.122,.221,.637,.094,ink);
  panel(1.587,1.021,.174,.156,.184,.023,bronze,brass);
  lit(x+.193*s,1.081,z-1.587*s,.023,.048,.068,lamp,2.215);
  panel(0,.004,.228,a*2+.058,.011,.19,steel);
  nameplate(K,freight?'FREIGHT':'LIFT',x+.117*s,t+.284,z,freight?1.14:.648,.179,s*PI/2);
}
function lobby(K,x,z){
  const {b,lit,plant,point,emit}=K;
  closed(K,x,-28.45,-1);
  // Plinth, slip-in timber panels and a flat felt seat between two pots.
  b(-37.737,.002,-29.04,.152,3.301,12.641,fir);
  hills(K,-37.594,-32.57,5.52,2.197,PI/2);
  for(let i=0;i<34;i++)b(-37.61,.072,-29.359+i*.154,.131,3.112,.061,shade(honey,.67+.2*sin(i*.6)));
  b(-37.262,.016,-27.088,.502,.346,3.076,ink,stone);
  b(-37.245,.344,-27.088,.594,.061,3.221,fir);
  for(let i=0;i<4;i++)emit('inSeat',-37.18,.404,-28.24+i*.765,.589,.098,.749,i>1?plum:sage,linen);
  for(const [v,size] of [[-24.941,1.385],[-29.256,1.11],[-34.954,1.592]])plant(-37.063,.004,v,size,jade);
  nameplate(K,'EAST',-37.53,1.164,-27.027,1.938,.452,PI/2);
  for(let j=0;j<6;j++)b(-37.337,3.129,-29.917+j*.124,.74,.127,.056,fir);
  // East is around the corner, past the call panel. The right
  // turn and letter K reappear at the far end of the gallery.
  b(-35.132,.253,-20.474,4.788,2.589,.221,walnut);
  b(-35.132,.323,-20.604,4.642,2.46,.073,jade,stone);
  nameplate(K,'80',-33.901,1.143,-20.651,1.413,.892,PI,salt);
  b(-34.827,.611,-20.655,.026,1.845,.025,bronze,brass);
  nameplate(K,'EAST',-35.989,1.886,-20.653,1.681,.417,PI,salt);
  nameplate(K,'K',-35.386,.816,-20.657,.492,.531,PI,apricot);
  b(-36.397,1.064,-20.665,1.09,.058,.039,salt,brass);
  for(let i=0;i<7;i++)for(const q of [-1,1])
    b(-35.84-i*.047,1.066+q*(.027+i*.042),-20.667,.049,.069,.028,salt,brass);
  lit(-35.182,2.876,-20.818,4.761,.027,.055,lamp,2.113);
  b(-35.182,2.896,-20.619,4.906,.108,.579,fir);
  // Offset soffits, a shallow trough and a reflected brass line set out
  // the corner. Continue the darker border at the floor.
  for(const q of [-1,1]){
    b(-35.13+q*1.936,3.158,-30.014,1.304,.173,11.207,salt,plaster);
    lit(-35.13+q*1.285,3.137,-30.014,.049,.025,10.903,[1,.776,.493],2.119);
    b(-35.13+q*1.302,0,-30.098,.022,.008,10.527,bronze,brass);
    b(-35.13+q*1.428,0,-30.098,.213,.006,10.527,jade,stone);
  }
  for(let i=0;i<8;i++){
    const v=-34.819+i*1.41;
    b(-35.13,3.241,v,2.497,.083,1.393,shade(sand,1+.041*(i%2)),plaster);
    if(i%2===0)lit(-35.133,3.231,v,1.277,.025,.054,lamp,1.94);
  }
  for(const [u,v,r] of [[x+1.37,z,3.1],[-35.09,z,5.81],[-35.86,-28.483,5.77],[-35.26,-23.342,6.22]])
    point(u,2.739,v,r,[1,.822,.627],1.572);
}

function gallery(K,j){
  const {b,plant,lit,bench,point,print}=K;
  const u=-29.5+j*9.8,d=u+[.582,-1.02,1.907][j],f=[plum,jade,blue][j];
  // Each dwelling has an independent entrance, a lockset and a flush
  // service cabinet. Split the lining either side to form a recess.
  for(const [a,c] of [[u-4.9,d-1.062],[d+1.062,u+4.9]]){
    b((a+c)/2,.002,-24.185,c-a,3.316,.322,salt,plaster);
    b((a+c)/2,.018,-24.006,c-a,.156,.061,fir);
    b((a+c)/2,.179,-23.975,c-a,.012,.023,bronze,brass);
  }
  b(d,.007,-24.278,2.124,2.952,.133,shade(f,.65),stone);
  b(d,2.776,-24.118,2.128,.541,.459,fir);
  lit(d,2.751,-24.023,1.733,.032,.041,lamp,2.001);
  b(d-.146,.016,-24.18,1.328,2.558,.076,bronze,brass);
  b(d-.146,.029,-24.127,1.212,2.488,.067,j===1?walnut:fir);
  for(let k=0;k<9;k++)b(d-.697+k*.138,.057,-24.081,.127,2.432,.038,shade(j===1?fir:honey,.734+.09*sin(j*2+k*1.32)));
  b(d+.177,.887,-24.031,.107,.474,.096,ink,metal);
  b(d+.129,1.014,-23.965,.206,.037,.052,bronze,brass);
  b(d+.754,.223,-24.159,.432,2.418,.116,f,mosaic);
  nameplate(K,['A','D','H'][j],d+.749,1.572,-24.087,.265,.277);
  b(d+.743,1.156,-24.076,.14,.196,.068,ink,metal);
  lit(d+.743,1.233,-24.037,.069,.029,.012,[.164,.874,.679],1.68);
  b(d-.143,.002,-23.712,1.468,.012,.619,shade(f,1.424),linen);
  const t=u+(j===1?2.345:-2.468);
  if(j===2){
    bench(t,-23.554,3.113,-1,sage);
    print(t,1.083,-23.948,2.62,1.476,f,0,1);
  }else if(j===1){
    for(let k=0;k<3;k++)print(t-1.182+k*1.182,.748,-23.949,1.047,1.804,f,0,k);
  }else{
    for(let k=0;k<16;k++)b(t-.882+k*.119,.018,-23.932,.068,3.258,.183,fir);
    plant(t-.05,0,-23.451,1.414,jade);
  }
  b(u,.016,-20.444,9.779,.168,.144,walnut);
  b(u,2.927,-20.497,9.785,.38,.244,fir);
  lit(u,2.917,-20.635,9.726,.026,.044,[1,.736,.426],1.73);
  if(j===1){
    hills(K,u,-20.457,7.294,2.16,PI);
    bench(u+1.792,-20.931,2.776,1,plum);
  }else{
    for(let k=0;k<7;k++){
      const x=u+(k-3)*1.383;
      b(x,.189,-20.418,1.374,2.714,.094,shade(j?sage:sand,.892+.041*(k%3)),j?linen:stone);
      if(!j&&k%3===1)print(x,.781,-20.524,1.151,1.536,f,PI,(k+1)%3);
      if(j&&k>=2&&k<=4){
        // Low access doors for the pipe risers, quarter-turn service keys.
        b(x,.201,-20.476,1.272,2.493,.08,fir);
        for(const q of [-1,1]){
          b(x+q*.307,.237,-20.533,.604,2.412,.058,sage,metal);
          b(x+q*.055,1.112,-20.591,.029,.126,.073,bronze,brass);
          for(let t=0;t<5;t++)b(x+q*.307,.31+t*.049,-20.565,.494,.021,.019,ink,metal);
        }
      }
    }
    plant(u+3.329,0,-21.051,j===0?1.276:1.568,j===0?jade:plum);
  }
  b(u,.001,-22.36,9.799,.009,1.72,shade(jade,.733),linen);
  for(const q of [-1,1]){
    b(u,.01,-22.36+q*.794,9.798,.004,.034,sand,linen);
    b(u,3.137,-22.36+q*1.493,9.788,.19,.965,salt,plaster);
    lit(u,3.134,-22.36+q*1.024,9.728,.026,.037,[1,.808,.593],1.64);
    for(let k=0;k<2;k++){
      const x=u+q*(.23+k*.154);
      b(x,3.045,-22.36,.102,.179,3.714,fir);
      b(x,.193,-20.572,.101,2.861,.197,fir);
    }
  }
  for(let k=0;k<4;k++)point(u-3.71+2.47*k,2.81,-22.36+(k%2?.611:-.614),5.549,[1,.793,.573],1.129);
}

function screen(K,f){
  const {b,emit,plant,print,point,lit}=K;
  // Narrow return from the garden to a private lobby. A screen in two
  // layers prevents a direct view of the apartment from the gallery.
  for(const q of [-1,1]){
    const x=2.99+q*1.772;
    b(x,.006,-14.071,.144,.159,6.811,jade,stone);
    b(x,3.036,-14.073,.232,.28,6.799,walnut);
    lit(x-q*.122,3.076,-14.071,.042,.028,6.572,[1,.779,.468],1.9);
    for(let i=0;i<5;i++){
      const v=-16.812+i*1.36;
      b(x+q*.033,.168,v,.089,2.858,1.351,shade(sand,.931+.094*sin(i)),plaster);
      if(q===-1&&i===1)print(x-q*.066,.861,v,1.067,1.596,plum,PI/2,2);
      if(q===1)for(let r=0;r<8;r++){
        const h=1.214+.76*sin(i*.847+r*.093);
        b(x-.08,1.58-h/2,v-.586+.162*r,.081,h,.058,shade(fir,.782+.16*sin(i+r*.186)));
      }
    }
  }
  b(2.98,0,-13.957,1.664,.009,6.767,jade,linen);
  for(const q of [-1,1])b(2.98+q*.739,.009,-13.957,.031,.003,6.764,salt,linen);
  b(5.458,0,-8.305,.759,3.319,4.606,fir);
  for(let k=0;k<28;k++)b(5.073,.055,-10.492+k*.161,.144,3.049,.076,shade(honey,.75+.11*cos(k*.51)),wood,.194);
  plant(4.277,.002,-9.793,1.465,sage);
  b(1.916,.004,-7.114,.186,3.305,2.19,walnut);
  for(let k=0;k<11;k++)b(2.077,.009,-6.155-k*.181,.167,3.26,.069,shade(honey,.74+.062*(k%4)),wood,.33);
  b(3.664,0,-6.35,2.75,3.304,.724,sage,linen);
  print(3.614,.94,-6.787,2.13,1.587,jade,PI,0);
  K.bench(3.608,-7.141,2.16,1,plum);
  // Screened service access passes the shoe recess and small parcel shelf.
  b(-.289,.021,-10.394,2.991,2.923,.449,walnut);
  for(let i=0;i<5;i++){
    const x=-1.487+i*.594;
    b(x,.124,-10.119,.586,1.074,.097,sage,wood);
    b(x,1.97,-10.134,.582,.936,.132,shade(honey,.735+.054*(i%3)));
    b(x+.233,2.046,-10.059,.017,.306,.041,bronze,brass);
    K.books(x-.191,1.21,-10.055,4);
  }
  b(-.29,1.161,-10.058,3.034,.048,.364,sand,stone);
  lit(-.299,1.941,-10.065,2.879,.03,.047,lamp,1.493);
  plant(-1.292,1.208,-9.989,.477,jade);
  b(.263,.002,-7.758,1.857,.009,3.046,plum,linen);
  for(const x of [-.561,1.087])b(x,.011,-7.758,.032,.004,3.041,apricot,linen);
  // 1.426 m rough opening. Hinge the leaf outside, clear of the key tray
  // and wardrobe. Return a handle on both faces and inlay the threshold.
  for(const [a,c] of [[-1.814,-.45],[.976,1.824]]){
    b((a+c)/2,.001,-6.049,c-a,3.305,.205,fir);
    for(let k=0;k<7;k++)b(a+(k+.5)*(c-a)/7,.029,-6.162,(c-a)/7-.01,3.218,.033,shade(honey,.641+.112*sin(k*1.42)));
  }
  for(const x of [-.415,.941])b(x,.002,-5.932,.084,2.452,.46,bronze,brass);
  b(.263,2.411,-5.932,1.265,.086,.46,bronze,brass);
  b(.263,2.499,-6.063,1.422,.812,.231,jade,stone);
  nameplate(K,'80K',.263,2.648,-6.193,.889,.296,PI);
  nameplate(K,'K',-.684,1.567,-6.201,.207,.211,PI);
  nameplate(K,'80K',1.188,1.445,-11.385,.822,.297,PI/2,jade);
  b(.263,.006,-5.932,1.267,.011,.491,steel,metal);
  for(let i=0;i<4;i++)b(.263,.017,-6.125+i*.118,1.26,.004,.022,bronze,brass);
  b(.886,.022,-6.763,.099,2.361,1.23,jade,wood);
  for(const q of [-1,1]){
    b(.886+q*.053,.093,-6.762,.032,2.191,1.113,fir);
    b(.886+q*.076,.921,-7.221,.029,.338,.101,ink,metal);
    b(.886+q*.124,1.052,-7.211,.092,.032,.031,bronze,brass);
    b(.886+q*.177,1.051,-7.136,.033,.034,.184,bronze,brass);
  }
  for(let j=0;j<3;j++)K.cyl(.941,.236+j*.868,-6.157,.038,.116,bronze,brass);
  b(-.686,1.045,-6.204,.153,.428,.072,ink,metal);
  lit(-.686,1.147,-6.247,.08,.027,.018,[.106,.791,.453],1.54);
  for(const [x,z] of [[3.095,-15.212],[3.235,-10.912],[3.71,-7.942],[.11,-7.876]]){
    emit('cyl',x,3.242,z,.176,.079,.176,bronze,brass);
    emit('cyl',x,3.229,z,.117,.017,.117,lamp,7,0,1.764);
    point(x,2.728,z,4.88,[1,.75,.527],1.526);
  }
  f.mark('screened apartment sill',.263,-5.932,.021);
  f.mark('apartment access reader',-.686,-6.247,1.159);
}
function service(K,f){
  const {b,lit,point}=K;
  closed(K,-25,-14.55,1,true);
  // Replaceable corner guards, resin cove, directional amber line.
  for(const [a,c,v,s] of [[-24.781,-19.976,-16.86,1],[-12.78,-3.5,-16.86,1],
    [-24.781,-6.91,-12.26,-1],[-4.77,-3.5,-12.26,-1]]){
    const x=(a+c)/2,w=c-a;
    b(x,.017,v+s*.013,w,.233,.055,ink,metal);
    b(x,.789,v+s*.025,w,.201,.075,jade,metal);
    b(x,.853,v+s*.072,w,.074,.041,steel,metal);
    const n=Math.ceil(w/1.224);
    for(let i=0;i<n;i++)b(a+(i+.5)*w/n,1.027,v+s*.012,w/n-.012,2.287,.039,salt,plaster);
  }
  b(-14.48,0,-14.436,20.316,.014,1.916,shade(steel,1.16),slate);
  for(const v of [-15.292,-13.574])b(-15.616,.014,v,17.978,.004,.056,apricot,china);
  for(let j=0;j<8;j++){
    const x=-23.35+j*2.558;
    b(x,3.078,-14.49,.268,.261,2.561,steel,metal);
    lit(x,3.065,-14.49,.154,.025,2.439,[.778,.879,1],1.813);
    if(j%2===0)point(x+.856,2.822,-14.691,6.133,[.812,.901,1],1.543);
    for(const v of [-16.267,-12.793])b(x,2.94,v,.059,.372,.583,steel,metal);
  }
  for(const v of [-16.212,-12.792]){
    b(-14.198,2.908,v,21.338,.11,.489,blue,metal);
    b(-14.198,2.899,v-.141,21.242,.032,.067,apricot,metal);
  }
  for(const x of [-6.947,-4.733])b(x,.028,-12.169,.114,2.602,.323,jade,metal);
  b(-5.84,2.627,-12.328,2.571,.457,.163,blue,metal);
  nameplate(K,'LINEN',-5.84,2.761,-12.424,.846,.169,PI);
  for(const y of [.164,.529,.987])b(-3.582,y,-14.563,.169,.144,4.531,ink,metal);
  nameplate(K,'EAST',-3.513,1.724,-14.517,1.571,.393,-PI/2,jade);
  f.mark('service lift landing',-24.41,-14.55,.012);
}
function utility(K,f){
  const {b,point,lit,emit,bottle}=K;
  // Full-height folded linen storage. The lighter returns have a closed
  // base for soiled stock, with the clean trolley side open to the room.
  for(let i=0;i<4;i++){
    const x=-9.68+1.071*i;
    b(x,.006,-6.331,1.067,2.65,.674,fir);
    b(x,.801,-6.661,.972,1.778,.083,shade(walnut,.611));
    for(let j=0;j<2;j++){
      b(x-.248+.5*j,.09,-6.701,.488,.656,.059,sage,metal);
      b(x-.04+.081*j,.472,-6.748,.021,.179,.043,bronze,brass);
    }
    for(let j=0;j<4;j++){
      const y=.778+j*.466;
      b(x,y,-6.747,.979,.047,.244,honey);
      for(let k=0;k<2;k++)for(let t=0;t<1+(i+j+2*k)%4;t++)
        emit('inSeat',x-.231+k*.463+.008*sin(i+t),y+.047+t*.086,-6.805,.422,.086,.356,
          [paper,mist,porcelain,plum][(i+k)%4],linen,.05*cos(t-i));
    }
  }
  // Recessed laundry trough with open basin, wall spout and a drying
  // rail. The toe recess and duckboard stay clear of the sorting lane.
  b(-10.519,.012,-9.419,.194,2.185,5.166,jade,mosaic);
  b(-10.035,.013,-8.176,.654,.413,1.216,steel,metal);
  b(-10.021,.419,-8.176,.838,.113,1.375,porcelain,china);
  for(const q of [-1,1]){
    b(-10.021+q*.387,.531,-8.176,.063,.262,1.372,porcelain,china);
    b(-10.021,.531,-8.176+q*.649,.711,.262,.074,porcelain,china);
  }
  K.cyl(-10.108,.53,-8.171,.099,.016,steel);
  b(-10.225,1.134,-8.178,.413,.045,.049,steel,metal);
  K.cyl(-10.027,1.021,-8.178,.051,.149,steel);
  for(const q of [-1,1]){
    b(-10.363,1.074,-8.178+q*.263,.128,.093,.083,q>0?apricot:blue,metal);
    b(-10.295,1.086,-8.178+q*.263,.033,.081,.199,steel,metal);
    b(-10.253,1.741,-8.178+q*.582,.383,.031,.043,steel,metal);
  }
  b(-10.087,1.726,-8.178,.045,.05,1.197,bronze,brass);
  for(let j=0;j<2;j++)b(-10.067,1.326+j*.078,-8.453+j*.493,.061,.463-j*.074,.362,j?apricot:paper,linen);
  b(-10.123,2.187,-9.418,.907,.103,5.244,fir);
  lit(-9.811,2.158,-9.413,.057,.031,5.134,[1,.803,.571],1.936);
  // Pair of separate front-loading machines with metal and dark gaskets.
  for(const z of [-10.816,-9.658]){
    b(-9.89,.039,z,1.131,1.406,1.132,porcelain,metal);
    for(const [x,r,c] of [[-9.302,.811,steel],[-9.257,.726,ink],[-9.222,.588,blue]])
      emit('disc',x,.354+( .811-r)/2,z,r,r,.072,c,metal,PI/2);
    b(-9.31,1.169,z,.058,.214,1.108,jade,metal);
    lit(-9.277,1.223,z+.276,.016,.105,.373,[.317,.726,.748],1.334);
    for(let i=0;i<3;i++)b(-9.263,1.231,z-.16-i*.129,.055,.071,.074,steel,metal);
  }
  b(-9.897,1.443,-10.233,1.263,.071,2.366,salt,stone);
  for(let k=0;k<4;k++)bottle(-9.876,1.516,-10.931+k*.176,k%2?sage:plum,1.135);
  b(-8.771,0,-8.326,1.114,.017,2.582,blue,slate);
  // Wall pass shelf at the controlled edge of the private foyer.
  b(-2.072,.942,-6.682,.49,.066,1.103,honey);
  b(-2.095,.975,-6.613,.36,.26,.32,[.49,.264,.102],wood);
  b(-2.086,1.236,-6.613,.061,.005,.323,apricot,linen);
  b(-2.081,1.515,-6.694,.067,.294,.213,ink,metal);
  lit(-2.129,1.677,-6.694,.034,.058,.096,apricot,2.16);
  f.mark('private parcel shelf',-2.229,-6.682,1.001);
  // Heat-sealed parcel and tape on a laminate sorting bench.
  b(-3.607,.006,-6.798,2.68,.87,.863,jade,wood);
  b(-3.607,.873,-6.797,2.786,.057,.993,sand,stone);
  for(const [x,y,z] of [[-4.57,.93,-6.851],[-4.551,1.19,-6.85],[-4.078,.93,-6.918]]){
    b(x,y,z,.36,.26,.32,[.49,.264,.102],wood);
    b(x,y+.26,z,.061,.003,.321,honey);
    b(x+.061,y+.126,z-.161,.164,.086,.006,paper,linen);
    for(let j=0;j<7;j++)b(x+.012+j*.011,y+.142,z-.166,j%3?.004:.008,.039,.006,ink,linen);
  }
  for(const x of [-3.438,-3.129])K.cyl(x,.932,-6.884,.172,.068,apricot,china);
  b(-3.596,1.989,-6.517,2.622,.102,.959,steel,metal);
  lit(-3.596,1.967,-6.864,2.468,.037,.102,[1,.851,.627],1.924);
  for(let j=0;j<5;j++)b(-3.35+j*.203,2.091,-6.681,.193,.302,.323,j%2?blue:sage,linen);
  for(const z of [-9.292,-7.328])b(-1.948,.008,z,.39,2.453,.104,steel,metal);
  b(-2.089,.044,-10.18,.082,2.368,1.793,jade,metal);
  b(-2.151,.862,-9.461,.062,.473,.053,bronze,brass);
  b(-2.113,2.461,-9.307,.154,.118,3.994,ink,metal);
  for(const [x,v] of [[-8.31,-10.657],[-8.91,-7.362],[-4.324,-10.59],[-3.837,-7.639]]){
    b(x,3.144,v,1.746,.178,.284,sage,metal);
    lit(x,3.127,v,1.668,.027,.209,[1,.826,.653],2.134);
    point(x,2.627,v,4.777,[1,.839,.681],1.229);
  }
  f.mark('linen washer',-9.21,-9.658,.769);
  f.mark('folding table',-3.607,-7.242,.93);
  f.mark('sliding service door',-1.936,-8.31,.016);
}
