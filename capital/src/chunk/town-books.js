// The stepped window and hanging shade references are Marylebone and
// Alfriston. Dimensions follow this shop's sill, partition and bay widths.
// https://theshopkeepers.com/guides/london-bookshops/
// https://www.muchadobooks.com/bookshop
// https://www.muchadobooks.com/2020/2020/4/3/opening-the-cabin
import {wood,linen,brass,metal,china,stone,jacket,shade,
  honey,walnut,paper,green,ink,rust,blue,bronze,porcelain,lamp} from './room-kit.js';

const gilt=[.829,.507,.187],mint=[.407,.595,.422],cochineal=[.532,.072,.042],
  flax=[.642,.482,.303],tweed=[.276,.112,.05],sea=[.037,.249,.28];
const covers=[rust,green,gilt,blue,porcelain,sea,cochineal,mint,tweed];
const illustrations=['inBough','inDivide','inEstuary','inAmphora','inShoal'];
const {PI,cos,sin}=Math;

// A run of three-dimensional hardbacks. Only the forward editions have
// illustrated plates. Page blocks and foil rules are culled before covers.
export function faceOut(K,x,y,z,w,h,k,turn=0){
  const {emit}=K,c=covers[k%covers.length],p=k%9;
  const foil=p===2||p===4||p===7?blue:paper;
  const leaf=(mesh,u,v,delta,L,H,D,col,m,range)=>{
    emit(mesh,x+u*cos(turn)+delta*sin(turn),y+v,z+delta*cos(turn)-u*sin(turn),
      L,H,D,col,m,turn,.143+k*.017,range);
  };
  leaf('box',0,0,0,w,h,.044,c,linen,62);
  leaf('box',.005,.006,0,w-.007,h-.012,.034,paper,linen,34);
  leaf(illustrations[k%5],0,h*.148,.023,w*.832,h*.472,.003,foil,linen,34);
  leaf('box',0,h*.81,.024,w*.746,.013,.002,foil,brass,34);
  leaf('box',0,h*.733,.024,w*.431,.006,.002,foil,linen,34);
}

export function volumes(K,x,y,z,k,count,width=.221){
  for(let j=0;j<count;j++){
    const a=.083*sin(2.24*k+1.99*j);
    K.emit('box',x,y+j*.038,z,width,.037,width*1.263,covers[(j+k)%9],jacket,a,.387+j*.094,62);
  }
}

function windows(f,S,K){
  const {b,emit,lit}=K,sill=.585+.095*S.variant;
  for(const q of [-1,1]){
    const w=4.2-1.29-q*S.offset-.484,x=q*(3.958-.5*w);
    // The shelves climb towards the room, behind the sash and awning.
    b(x,.002,2.994,w,sill-.089,.481,walnut);
    for(let i=0;i<3;i++){
      const y=sill-.044+i*.351,z=3.162-.154*i;
      b(x,y-.03,z,w,.074,.155,honey);
      b(x,y+.017,z+.067,w,.067,.022,green);
      if(i)b(x,y-.314,z-.071,w-.03,.288,.035,walnut);
      const n=Math.floor(w/.246);
      for(let j=0;j<n;j++){
        const u=x+w*((j+.5)/n-.5),k=(q>0?19:0)+j+4*i+(j%3)*i*3;
        const h=.251+.018*((i+j*5)%4);
        faceOut(K,u,y+.044,z,.193+.012*(k%3),h,k);
        if((k+i)%4===1)b(u,y+.023,z+.081,.105,.044,.008,paper,linen);
      }
    }
    for(const s of [-1,1])b(x+s*(w/2-.024),sill-.09,2.979,.046,.856,.458,walnut);
    b(x,sill+.053,2.745,w-.072,.689,.04,green);
    for(let i=0;i<2;i++){
      const u=x+(i-.5)*w*.465;
      b(u,2.38,3.117,.019,1.154,.021,ink,metal);
      emit('inShade',u,2.184,3.117,.329,.214,.329,green,metal);
      lit(u,2.18,3.117,.165,.014,.159,lamp,2.88);
    }
    f.mark(q===1?'illustrated editions':'field guides',x,2.794,sill+.598);
  }
}

function bindery(f,S,K){
  const {b,emit,cyl,counter,lit}=K;
  const x=2.469*S.flip,z=-2.953;
  counter(x,z,2.446,.787,.929,green,honey);
  // Orders wait in open bins above a cutting mat, kraft roll and spool.
  b(x,.938,-3.35,2.405,1.254,.052,tweed);
  for(let i=0;i<=5;i++)b(x+(i-2.5)*.476,1.327,-3.17,.035,.851,.351,walnut);
  for(let j=0;j<=3;j++){
    const y=1.326+j*.277;
    b(x,y,-3.161,2.414,.028,.385,j===3?walnut:honey);
    if(j===3)break;
    for(let i=0;i<5;i++){
      if((i+3*j)%7===1)continue;
      const u=x+(i-2)*.476,h=.081+.051*((i+j)%3);
      b(u,y+.029,-3.118,.376,h,.287,(i+j)%4?flax:paper,linen);
      b(u-.055,y+.028,-2.971,.032,h+.001,.298,paper,linen);
      b(u+.074,y+.046,-2.972,.141,.05,.011,ink,metal);
      b(u+.071,y+.055,-2.963,.117,.032,.009,porcelain,linen);
    }
  }
  lit(x,2.17,-3.122,1.985,.037,.077,lamp,2.4);
  b(x,.932,-2.826,.811,.014,.429,green,linen);
  b(x,.947,-2.85,.521,.025,.281,flax,linen,0,.71);
  for(const q of [-1,1])b(x+q*.181,.973,-2.849,.023,.005,.284,paper,linen);
  b(x,.976,-2.85,.516,.006,.016,paper,linen);
  emit('disc',x-.774,.939,-2.846,.163,.163,.464,flax,linen,PI/2);
  for(const q of [-1,1])b(x-.774+q*.254,.933,-2.846,.029,.108,.118,ink,metal);
  b(x-.774,1.002,-2.846,.605,.04,.04,bronze,brass);
  for(let j=0;j<3;j++){
    const u=x+.62+j*.17;
    cyl(u,.93,-2.955,.138,.184,j?paper:rust,linen);
    cyl(u,1.115,-2.955,.042,.026,honey,wood);
  }
  f.mark('collection pigeonholes',x,-2.957,1.513);
  f.mark('parcel wrapping',x,-2.745,.951);
}

// Floor-to-ceiling stock, freestanding counter and a single window seat.
// The shop keeps the same door width and straight route through the screen.
export function townBooks(f,S,K,{stack,ledger,deskLamp}){
  const {b,counter,pendant,print,bench,table,mug}=K,F=S.flip;
  const x=2.438*F,v=S.partition;
  stack(-x,v+.379,2.41,6,'books');
  stack(-x,-3.097,2.439,6,'books');
  print(x,1.076,v+.127,1.248,1.571,green,0,3);
  windows(f,S,K);
  bindery(f,S,K);
  counter(x,.738,2.259,.796,.932,[.279,.39,.337],honey);
  deskLamp(x+F*.837,.934,.683);
  ledger(x-F*.649,.934,.678);
  for(let i=0;i<3;i++){
    const u=x+F*(i-1)*.269;
    const n=i===1?4:2;
    volumes(K,u,.932,.751,i+2,n);
    faceOut(K,u,.933+n*.038,.723,.21,.292,4+i);
  }
  bench(-x,1.373,1.723,-1,green);
  table(-x,2.191,.418,.592);
  mug(-x+.095,.419,2.247);
  volumes(K,-x-.485,.457,1.434,3,2);
  for(const u of [x,-x])pendant(u,2.364,1.021,S.H,2);
  f.mark('bookseller counter',x,.956,.932);
  f.mark('reading seat',-x,1.497,.457);
  if(!f.extra){
    K.plaque(0,1.644,-3.36,1.849,10,green);
    b(0,1.535,-3.279,2.003,.058,.201,bronze,brass);
    K.lit(0,2.314,-3.19,1.869,.034,.072,lamp,2.7);
  }
  // Plant the sign into the outer jamb, beyond the striped awning.
  const u=4.29;
  if(f.host?.L>19.7&&f.host.L<23&&Math.abs(f.x-66.51)<.01&&Math.abs(f.z-6753.94)<.01){
    corner(f,K);
    f.paperCourt=true;
  }
  b(u,2.797,3.708,.323,.407,.329,ink,metal);
  b(u,3.055,4.83,.061,.058,2.237,ink,metal);
  for(const q of [-1,1])b(u,2.712,5.266+.394*q,.023,.357,.026,bronze,brass);
  b(u,2.211,5.266,.074,.637,1.054,walnut);
  for(const q of [-1,1]){
    K.emit('box',u+q*.045,2.421,5.266,.946,.237,.017,green,71,PI/2*q,42,148);
    b(u+q*.047,2.32,5.266,.026,.014,.711,bronze,brass);
  }
  f.special={...f.special,editions:[-.451,2.191,1.594,-F*56,14,59],
    wrapping:[.212*F,-1.534,1.459,-F*55,10,63],
    guides:[S.offset-1.535,5.241,1.453,26,6,54]};
}


// A second shop window wraps round the corner of the long parcel. These
// bays fit the actual blind masonry return left by the 8.4 m shop opening.
function corner(f,K){
  const end=f.host.L*.5;
  const {b,emit,lit}=K;
  const pane=[.026,.056,.061],fascia=[.067,.127,.092];
  // Local x runs along the face, z points away from it.
  for(const side of [false,true]){
    const left=side?-3.17:4.386,right=side?3.545:end-.128;
    const mid=(left+right)*.5,L=right-left;
    const yaw=side?PI/2:0;
    function box(x,y,z,w,h,d,c,m=wood){
      const [u,v]=side?[end+z,-x]:[x,3.6+z];
      b(u,y,v,w,h,d,c,m,yaw);
    }
    box(mid,-.468,.071,L,.915,.172,[.336,.299,.233],stone);
    box(mid,2.729,.078,L,.463,.18,fascia);
    box(mid,3.189,.108,L+.063,.083,.242,walnut);
    box(mid,2.682,.126,L,.087,.301,honey);
    const bay=L/3;
    for(let j=0;j<=3;j++){
      const x=left+j*bay;
      box(x,.238,.091,.166,2.445,.22,walnut);
      box(x,.267,.209,.093,2.36,.027,green);
      box(x,2.549,.143,.223,.133,.237,honey);
      if(!j)continue;
      const u=x-bay*.5,w=bay-.181;
      box(u,.463,.047,w,2.176,.087,pane,metal);
      box(u,.423,.148,w,.087,.312,honey);
      for(let i=-1;i<=1;i++)box(u+i*w*.25,2.136,.119,.033,.524,.077,walnut);
      box(u,2.106,.126,w,.056,.089,walnut);
      if(side&&j===2){
        // The brass flap faces the alley. No route enters the masonry.
        box(u,.462,.112,w,1.61,.058,green);
        box(u,1.041,.156,w*.681,.243,.123,bronze,brass);
        box(u,1.087,.227,w*.589,.134,.033,ink,metal);
        box(u,1.226,.235,w*.696,.047,.155,honey,brass);
        emit('box',end+.157,1.495,-u,1.416,.354,.024,green,71,yaw,63,145);
        f.mark('night returns',end+.28,-u,1.148);
      }else if(j===1&&!side){
        box(u,.538,.129,w-.126,1.505,.053,flax);
        for(let i=-1;i<=1;i++){
          box(u+i*.477,.84,.166,.437,1.053,.023,i?paper:blue,linen);
          emit(i?'inDivide':'inEstuary',u+i*.477,1.108,3.783,.396,.414,.005,i?rust:mint,linen);
          for(let k=0;k<3;k++)box(u+i*.477,1.02-k*.047,.181,.292-k*.046,.016,.009,i?green:paper,linen);
        }
      }else{
        for(let i=0;i<3;i++){
          const y=.526+i*.48;
          box(u,y,.157,w-.06,.045,.153,honey);
          for(let t=-2;t<=2;t++){
            const a=u+t*.291;
            faceOut(K,side?end+.127:a,y+.045,side?-a:3.727,.213,.314,6*i+j*7+t*2+(side?3:0),yaw);
          }
        }
      }
      if(j%2!==0){
        const [a,z]=side?[end+.191,-u]:[u,3.791];
        lit(a,2.651,z,side?.058:1.149,.028,side?1.149:.058,lamp,1.68);
      }
    }
  }
  const x=end-.05;
  K.cyl(x,-.17,3.881,.103,3.693,ink,metal);
  for(const y of [.421,1.68,2.556,3.275])b(x,y,3.758,.134,.06,.275,bronze,brass);
}

