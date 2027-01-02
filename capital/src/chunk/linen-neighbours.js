import {serviceWindows} from './service-windows.js';
// The residential outlook is part of the same street. Survey both actual
// neighbours, including their different rotations. All relief stays on the
// wall that supports it. None of these screens stands in for another room.
import {frame} from './room-sites.js';
import {kit,stone,metal,linen,ink,paper,mist,steel,shade} from './room-kit.js';

const silver=[.443,.455,.409],ochre=[.387,.182,.067],leaf=[.054,.175,.103],teal=[.083,.165,.163];
const ceramic=stone|192;
function rearWall(K,width,H){
  const {b,emit}=K,red=[.261,.088,.059],roof=[[.237,.101,.071],[.136,.246,.227],[.317,.292,.267]];
  const pitch=width/4,base=4.49,rise=(H-base)/10;
  b(0,.025,.134,width-.085,H-.059,.289,red,ceramic,0,.368,390);
  b(0,.028,.291,width-.096,.694,.092,steel,stone);
  for(let k=0;k<4;k++){
    const x=pitch*(k-1.5),left=x-.481*pitch;
    // Join the vertical condensate run to a low channel. All wall fixings
    // project less than a metre, leaving the lane clear for linen deliveries.
    b(left,.062,.419,.105,H-.214,.102,shade(silver,.879),metal);
    b(left,.041,.519,.157,.219,.297,ink,metal);
    b(left,.025,.766,.749,.035,.35,steel,metal);
    for(let j=0;j<6;j++)b(left-.303+j*.12,.059,.766,.068,.006,.305,ink,metal);
    if(k===1||k===3){
      b(x,.047,.328,3.372,3.154,.131,ink,metal);
      for(let j=0;j<22;j++)b(x,.123+j*.135,.432,3.211,.125,.078,shade(teal,1.064-.014*j),metal);
      b(x,3.219,.586,3.651,.142,.788,silver,metal);
    }else{
      b(x,1.273,.34,3.743,1.233,.133,ink,metal);
      for(let j=0;j<7;j++)b(x,1.345+j*.164,.436,3.663,.096,.133,steel,metal);
      b(x,.794,.413,3.734,.139,.34,shade(red,.811),ceramic);
    }
    for(let i=0;i<10;i++){
      const y=base+i*rise,old=(i+3*k)%4, enamel=shade(roof[(i+2*k)%3],.858+.157*(i%3));
      const w=pitch-.677,trim=[silver,steel,mist,teal][old];
      b(left,y+.394,.413,.178,.044,.189,steel,metal);
      b(x,y-.185,.32,pitch-.027,.142,.39,shade(red,1.163),ceramic);
      b(x,y+.686,.298,w,2.133,.108,ink,metal);
      b(x,y+.732,.353,w-.071,2.032,.044,old===1?[.224,.296,.281]:[.094,.144,.156],metal);
      b(x,y+.632,.492,w+.113,.119,.596,shade(silver,.827),stone);
      for(let j=1;j<5;j++)b(x+(j/5-.5)*w,y+.716,.405,.061,2.076,.068,trim,metal);
      b(x,y+2.284,.416,w,.05,.077,trim,metal);
      if(old!==2){
        b(x,y+2.877,.625,w+.156,.076,.762,enamel,metal);
        b(x,y+2.8,.994,w+.151,.126,.049,shade(enamel,.702),metal);
        for(const s of [-1,1])b(x+s*(w/2-.058),y+.727,.882,.042,2.189,.059,steel,metal);
        for(const a of [.776,1.39,1.703])b(x,y+a,.894,w,.037,.042,trim,metal);
      }
      if(i>4)continue;
      if(old===1||old===3){
        for(let j=1;j<23;j++)b(x+w*(j/23-.5),y+.781,.888,.019,2.057,.019,trim,metal);
        b(x-.847,y+.817,.488,.828,1.431,.05,old===1?paper:ochre,linen);
      }else if(!old){
        b(x,y+2.397,.708,w,.035,.042,steel,metal);
        for(let s=0;s<5;s++){
          const a=x-1.803+s*.584,len=.819+.18*((s+i)%3),col=[leaf,paper,ochre,teal,silver][s];
          b(a,y+2.391-len,.721,.49,len,.052,col,linen);
          b(a,y+2.435-len,.722,.488,.028,.054,shade(col,.727),linen);
          for(const r of [-1,1])b(a+.174*r,y+2.351,.742,.027,.091,.047,steel,metal);
        }
      }else{
        b(x-1.331,y+.728,.613,1.073,.686,.437,mist,metal);
        emit('disc',x-1.461,y+.782,.848,.548,.548,.043,ink,metal,0,.5,100);
        for(let j=-4;j<5;j++)b(x-1.461,y+1.037+j*.058,.873,2*Math.sqrt(.078-.003364*j*j),.021,.023,silver,metal);
        b(x-2.126,y+.847,.519,.539,.067,.073,silver,metal);
      }
    }
  }
}
function shopAbove(K){
  const {b}=K;
  // Street side. Dress the two existing ribbon inserts, keeping the
  // overhanging canopy, sign, weatherboard and wire heights unchanged.
  for(const q of [-1,1]){
    const x=q*2.722;
    b(x,.731,.713,3.749,1.628,.053,q>0?[.126,.192,.183]:[.081,.082,.062],metal);
    for(let j=0;j<=5;j++)b(x+(j/5-.5)*3.742,.748,.764,.039,1.589,.063,steel,metal);
    b(x,1.905,.793,3.745,.054,.068,silver,metal);
    b(x,.647,.737,3.852,.128,.315,silver,stone);
    b(x,2.482,.617,4.074,.08,1.249,q<0?teal:shade(ochre,.651),metal);
    if(q<0){
      for(let j=0;j<9;j++)b(x,.792+.132*j,.829,3.647,.09,.061,j===1?silver:[.32,.323,.243],metal);
    }else{
      for(let j=0;j<5;j++){
        const p=x-1.527+.734*j;
        b(p,.741,.887,.56,.198,.252,j%2?ochre:steel,ceramic);
        K.emit('inEntryFern',p,.903,.876,.672,.388+(j%2)*.277,.419,leaf,linen,j*.162,.387,89);
      }
    }
  }
}

export function neighbours(w,f,batches,start){
  const D=w.data;
  const walls=[];
  for(const d of w.draws){
    if(d.mesh!=='box'||d.tenant||d.mover)continue;
    for(let j=d.first*12;j<(d.first+d.count)*12;j+=12){
      const W=D[j+4],H=D[j+5],B=D[j+6];
      const back=Math.abs(W-20.88)<.003&&Math.abs(H-38.54)<.003&&Math.abs(B-10.26)<.003;
      const street=Math.abs(W-10.8894)<.003&&Math.abs(H-3.1)<.003&&Math.abs(B-15)<.003;
      if(!street&&!back)continue;
      const [u,v]=f.local(D[j],D[j+2]);
      if(Math.hypot(u-(back?5.889:.333),v-(back?-22.99:18.3))>.025)continue;
      const y=D[j+1],a=D[j+3]+(street?Math.PI:0);
      const [x,z]=frame(D[j],y,D[j+2],a).at(0,B/2);
      const site=frame(x,y,z,a);
      // Outside. These fixtures use the outdoor light and shadow system.
      const K=kit(site,75,{frontEdge:-2,H:0});
      if(back)rearWall(K,W,H); else shopAbove(K);
      walls.push({site,H,W,K});
    }
  }
  serviceWindows(w,f,walls);
  for(const {site,H,W,K} of walls)for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:site.x,y:site.y+H/2,z:site.z,r:Math.hypot(W,H)*.5+2,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
