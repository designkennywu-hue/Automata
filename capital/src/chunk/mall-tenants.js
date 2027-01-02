// Shop depth is measured from the gallery face. u increases into a shop,
// v runs along its frontage. No fixtures enter the stair or balustrade lanes.
import {galleryProfiles} from './west-fixtures.js';
import {bookshop,exhibition} from './west-books.js';
import {ceramics} from './west-ceramics.js';
import {lay,MESH} from '../meshes.js';
import {wood,metal,brass,linen,stone,tile,china,ink,green,blue,paper,porcelain,
  honey,steel,walnut,mist,rust,lamp,bronze,shade} from './room-kit.js';
const {PI,sin,cos,min,max,hypot}=Math;
const cream=[.778,.591,.362], saffron=[.727,.354,.041], rose=[.576,.109,.094],
  teal=[.028,.282,.247], plum=[.189,.035,.071], olive=[.189,.28,.055], pine=[.042,.142,.089];
const signs=[[10,16],[13,2],[1,21],[15,14],[5,0],[9,29,4]];

const shopVariant=(level,side,index)=>(2*level+(side>0?0:1)+index*2+Math.floor(index/4))%3;
export function fascia(design,level,side,index){
  const names=signs[design];
  return names[shopVariant(level,side,index)%names.length];
}

// The concourse sees hundreds of vessels at once. Use reduced profiles
// for merchandise. Reserve the full ceramic profiles for single large pieces.
function stockMeshes(){
  if(MESH.inBowl)return;
  function wheel(name,line,n=12){
    const faces=[];
    for(let j=1;j<line.length;j++){
      const [r,y]=line[j-1],[R,Y]=line[j],dx=R-r,dy=Y-y,d=hypot(dx,dy);
      const point=(t,a,b)=>[a*sin(t),b,a*cos(t)],normal=t=>[dy*sin(t)/d,-dx/d,dy*cos(t)/d];
      for(let k=0;k<n;k++){
        const a=2*PI*k/n,b=2*PI*(k+1)/n;
        faces.push({P:[point(a,r,y),point(b,r,y),point(b,R,Y),point(a,R,Y)],
          N:[normal(a),normal(b),normal(b),normal(a)]});
      }
    }
    lay(name,faces);
  }
  wheel('inBowl',[[.297,0],[.42,.307],[.5,1],[.44,1],[.31,.237],[.002,.237]]);
  wheel('inFlask',[[.248,0],[.446,.209],[.499,.469],[.202,.759],[.209,1],[.159,1],[.113,.772],[.002,.714]]);
  wheel('inBun',[[.383,0],[.496,.278],[.437,.721],[.284,.961],[.002,1]],10);
  // Five bound volumes share one instance, with real gaps and varied
  // fore edges. The back wall and shelf conceal the lower cut faces.
  const books=[];
  function page(a,b,c,d,n){books.push({P:[a,b,c,d],N:Array(4).fill(n)});}
  for(let i=0;i<5;i++){
    const L=-.493+i*.2,R=L+.184,h=[.93,.82,1,.869,.894][i],x=.473-.019*(i%2);
    for(const q of [-1,1]){
      const u=q*x,v=q===1?R:L,t=q===1?L:R;
      page([u,0,v],[u,0,t],[u,h,t],[u,h,v],[q,0,0]);
      page([-u,0,v],[u,0,v],[u,h,v],[-u,h,v],[0,0,q]);
    }
    page([-x,h,R],[x,h,R],[x,h,L],[-x,h,L],[0,1,0]);
  }
  lay('inBindings',books);
  // Short runs can share a six-panel canvas profile. The scallop has
  // separate edge normals so its silhouette works from the gallery above.
  const canvas=[];
  function fabric(a,b,c,d,n){
    canvas.push({P:[a,b,c,d],N:Array(4).fill(n)},
      {P:[d,c,b,a],N:Array(4).fill(n.map(p=>-p))});
  }
  const point=(x,t)=>[x,.26+.74*cos(t),sin(t)-.5];
  const hem=x=>[x,.167*(1-cos(x*PI)),.5];
  for(let i=0;i<6;i++){
    const a=i*PI/12,b=(i+1)*PI/12,t=(a+b)/2;
    fabric(point(-.5,a),point(.5,a),point(.5,b),point(-.5,b),[0,-cos(t),-sin(t)]);
    const u=i/6-.5,v=(i+1)/6-.5;
    fabric(point(u,PI/2),point(v,PI/2),hem(v),hem(u),[0,0,-1]);
  }
  lay('inCanopyStripe',canvas);
  const leaves=[];
  for(let j=0;j<11;j++){
    const t=j*2.398,l=.328+(j%3)*.081,w=.117,s=sin(t),c=cos(t);
    const root=[0,0,0],tip=[l*s,.924-.141*(j%4),l*c];
    const a=[l*.417*s+w*c,.492,w*-s+l*.417*c],b=[l*.417*s-w*c,.492,w*s+l*.417*c];
    // Two-sided cut leaves avoid a full indoor specimen at every shelf.
    const n=[.584*s,.812,.584*c];
    leaves.push({P:[root,a,tip,b],N:Array(4).fill(n)},{P:[b,tip,a,root],N:Array(4).fill(n.map(k=>-k))});
  }
  lay('inBunch',leaves);
}

export function stockTenant(K,face,z,y,span,q,design,colour,level,depth,biome,index,anchor,ceiling,pair=false){
  stockMeshes();
  const market=biome==='suburb',tower=biome==='towers',deep=depth>3.15;
  const W=span-.412,entry=min(W*.48,1.891),bay=(W-entry)/2,display=(W+entry)*.25;
  const variant=shopVariant(level,q,index);
  const mirrors=(index+level)%2?1:-1,flip=mirrors*q,angle=-q*PI/2;
  const frame=tower?ink:market?honey:variant===1?bronze:walnut;
  const joint=tower?metal:frame===bronze?brass:wood;
  const accent=[blue,plum,saffron,teal,pine,rose][design],brand=variant===1?colour:accent;
  const stock=[cream,blue,rose,teal,porcelain,olive,saffron,plum];
  const glaze=i=>stock[(i+variant+design+index+stock.length)%stock.length];
  const part=(mesh,u,h,v,L,H,D,c,m=wood,a=0,r,near=62)=>
    K.emit(mesh,q*(face+u),y+h,z+v,L,H,D,c,m,a,r,near);
  const box=(...args)=>part('box',...args);
  const fixed=(u,h,v,L,H,D,c,m=wood)=>K.b(q*(face+u),y+h,z+v,L,H,D,c,m);
  const strip=(u,h,v,L,H,D,c=lamp)=>box(u,h,v,L,H,D,c,7,0,2.23);
  const cyl=(u,h,v,r,H,c,m=metal)=>part('cyl',u,h,v,r,H,r,c,m);
  const bowl=(u,h,v,d,H,c)=>part('inBowl',u,h,v,d,H,d,c,china);
  const jug=(u,h,v,d,H,c)=>part('inFlask',u,h,v,d,H,d,c,china);
  const bloom=(u,h,v,d,H,c)=>part('inBunch',u,h,v,d,H,d,c,8192+15);
  const loaf=(u,h,v,d)=>part('inBun',u,h,v,d,.106,d*.696,honey,wood,.19*q);
  const plaque=(u,h,v,w,id,c)=>part('box',u,h,v,w,w/4,.044,c,71,angle,32+id,190);
  const glazeLight=tower?[.451,.806,1]:lamp;
  // Separate joinery traditions at the three addresses: the garden
  // market has a short canvas valance, the exchange uses a lightbox,
  // and brass-lined city shopfronts have recessed transoms or arches.
  for(const a of [-1,1]){
    if(pair&&a===(index===2?-1:1))continue;
    fixed(0,0,a*(span*.5-(anchor?.0945:.093)),.454,3.451,.187,frame,joint);
    box(-.239,.067,a*(span*.5-.179),.036,3.303,.049,bronze,brass);
  }
  if(pair){
    // The bookseller and ceramicist share one counter, with the two
    // fascia plates kept over their respective points of sale.
    if(index===2){
      const mid=-span*.5;
      fixed(.054,2.713,mid,.422,.756,2*span-.202,pine,metal);
      fixed(-.107,2.576,mid,.372,.134,2*span-.13,walnut);
      fixed(-.171,3.418,mid,.173,.066,2*span-.186,bronze,brass);
      for(const sign of [-1,1]){
        const p=mid+sign*(span-.224);
        box(-.127,.116,p,.302,2.478,.138,pine);
        box(-.283,.167,p,.036,2.344,.042,bronze,brass);
        for(let j=0;j<5;j++)box(-.206,2.753,mid+sign*(.21+j*.169),.084,.603,.077,honey);
      }
      // Continuous oak worktop, including the joint between the stalls.
      fixed(.186,.02,mid,.542,.813,.496,pine);
      fixed(.182,.835,mid,.672,.076,.477,cream,stone);
      for(let j=0;j<3;j++){
        cyl(.151,1.948+j*.124,mid,.291-j*.038,.107,porcelain,china);
        cyl(.151,2.031+j*.124,mid,.309-j*.038,.029,bronze,brass);
      }
      cyl(.151,2.296,mid,.023,.31,bronze,brass);
      cyl(.151,1.926,mid,.242,.021,lamp,7);
    }
  }else if(market){
    fixed(.032,2.708,0,.423,.658,span-.171,frame,joint);
    if(design===2||design===4||design===1){
      for(let j=-2;j<=2;j++)part('inCanopyStripe',-.014,2.258,j*W/5,W/5,.458,.702,j%2?cream:brand,linen,angle);
    }else{
      for(const a of [-1,1])box(.041,2.316,a*(W/2-.146),.348,.419,.139,walnut);
      box(-.147,2.593,0,.291,.124,W,walnut);
    }
  }else if(tower){
    fixed(.062,2.58,0,.444,.797,span-.15,shade(brand,.562),metal);
    for(const a of [-1,1])strip(-.183,.064,a*(W*.5-.054),.03,2.961,.037,glazeLight);
    strip(-.186,3.201,0,.051,.033,W,glazeLight);
  }else{
    fixed(.067,2.684,0,.483,.711,span-.134,brand,metal);
    if(design===0||design===3||variant===1){
      part('inArch',.061,2.138,0,W,.573,.248,frame,joint,angle,undefined,148);
    }else for(const a of [-1,1]){
      box(-.047,2.371,a*display,.182,.144,bay,bronze,brass);
      box(.031,.016,a*(entry*.5+.052),.112,2.666,.058,frame,joint);
    }
  }
  const id=fascia(design,level,q,index),logoW=tower?1.84:market?1.614:1.721;
  box(-.234,2.746,0,.164,.521,logoW+.174,tower?steel:bronze,brass);
  plaque(-.341,3.009-logoW/8,0,logoW,id,variant===1?ink:brand);
  strip(-.127,market?2.563:2.628,0,.05,.048,W,glazeLight);

  // Open shop fronts have two independent windows. Shallow concessions
  // have a continuous working counter and a clear staff lane behind it.
  const low=design===3||design===4,work=deep?(low?.417:.731):.911;
  if(deep){
    for(const a of [-1,1]){
      const v=a*display;
      const cast=anchor&&design===3;
      fixed(cast?.372:.33,.016,v,cast?.708:.792,work-.079,bay-.084,anchor?(cast?porcelain:cream):shade(brand,.668),cast?china:wood);
      box(.334,work-.066,v,.831,.066,bay-.047,anchor?(cast?porcelain:cream):market?honey:mist,anchor?(cast?china:wood):market?wood:stone);
    }
  }else{
    const L=min(.594,depth-.913);
    // The hinged gate opposite the register clears the back-of-counter
    // service aisle. Its lift top stays free of merchandise.
    const gate=.824,gateV=-flip*.436;
    for(const a of [-1,1]){
      const edge=gateV+a*gate*.5,outer=a*(W/2-.028);
      const len=Math.abs(edge-outer),v=(edge+outer)/2;
      fixed(.195,.017,v,L,.818,len,shade(brand,.749),tower?metal:wood);
      fixed(.181,.835,v,L+.092,.076,len,tower?steel:cream,tower?metal:stone);
      box(.148-L*.5,.114,v,.039,.044,len,bronze,brass);
      if(market)for(const t of [-1,1])box(.175-L*.5,.126,v+t*.326*len,.061,.687,.062,walnut);
    }
    box(.263-L*.5,.097,gateV,.081,.716,gate-.039,brand,joint);
    box(.181,.835,gateV,L+.061,.076,gate-.043,frame,joint);
    for(const h of [.193,.664])box(.195-L*.5,h,gateV-flip*.383,.054,.103,.071,bronze,brass);
    box(.186-L*.5,.667,gateV+flip*.301,.058,.064,.118,bronze,brass);
  }
  function rack(u,v,h,w,count,bookcase=false){
    box(u+.126,h,v,.093,.398*count+.071,w,shade(brand,.491));
    for(let j=0;j<count;j++){
      const top=h+.398*j+.047;
      box(u,top-.048,v,.377,.048,w,honey);
      const N=min(3,Math.floor(w/.239));
      for(let k=0;k<N;k++){
        const t=v+(k-(N-1)*.5)*(w-.093)/N;
        if(bookcase){
          const H=.24+K.roll()*.102;
          part('inBindings',u-.049,top,t,.182,H,(w-.099)/N-.012,glaze(j+k),linen);
        }else if(design===2){
          if((j+k)%4===1)box(u-.049,top,t,.199,.252,.161,cream,linen);
          else loaf(u-.049,top,t,.18+K.roll()*.076);
        }
        else if(design===3)jug(u-.033,top,t,.168,.199+.123*K.roll(),glaze(j+k));
        else if(design===4){
          bowl(u-.055,top,t,.177,.137,glaze(j+k));
          bloom(u-.055,top+.092,t,.249,.26,j%2?pine:olive);
        }else{
          box(u-.021,top,t,.189,.243,.177,glaze(j+k),design===5?metal:linen);
          if(!level||k===1)box(u-.123,top+.08,t,.016,.08,.123,paper,linen);
        }
      }
    }
  }
  function register(u,h,v){
    box(u,h,v,.279,.069,.331,ink,metal);
    box(u+.063,h+.052,v,.079,.237,.293,steel,metal);
    strip(u+.019,h+.103,v,.017,.128,.232,[.082,.421,.46]);
  }
  function pendant(u,v,base,d,col){
    // The cord terminates in the 3.35 m head rail or the soffit.
    box(u,base+.139,v,.018,3.312-base,.018,ink,metal);
    part('cone',u,base+.047,v,d,.277,d,col,metal);
    cyl(u,base,v,d*.676,.062,lamp,7);
  }
  function breadcase(u,v,h,w,levels){
    for(let i=0;i<levels;i++){
      const t=h+i*.271;
      box(u,t,v,.382,.032,w,walnut);
      for(let k=-1;k<=1;k++)loaf(u,t+.032,v+k*w*.286,min(.281,w*.268));
      box(u-.188,t+.035,v,.027,.046,w,bronze,brass);
    }
    // Narrow edge rails leave all of the merchandise visible.
    const lift=levels*.271;
    for(const a of [-1,1])box(u-.174,h,v+a*(w/2-.024),.024,lift,.026,steel,metal);
    box(u,h+lift,v,.421,.031,w,steel,metal);
    strip(u-.132,h+lift-.031,v,.037,.03,w-.056);
  }
  function coffee(u,v,h){
    // Portafilters, boiler group and twin steam wands.
    box(u,h,v,.389,.095,.819,ink,metal);
    box(u+.127,h+.079,v,.148,.424,.759,ink,metal);
    box(u,h+.356,v,.405,.226,.844,ink,metal);
    box(u-.205,h+.391,v,.027,.129,.739,bronze,brass);
    for(const a of [-1,1]){
      const t=v+a*.195;
      cyl(u-.083,h+.278,t,.112,.091,steel);
      box(u-.107,h+.314,t+a*.079,.036,.031,.182,walnut);
      box(u-.132,h+.127,v+a*.359,.024,.256,.024,steel,metal);
      bowl(u-.079,h+.095,t,.134,.11,porcelain);
    }
  }
  function heated(u,v,h,w){
    box(u,h,v,.489,.127,w,steel,metal);
    for(const a of [-1,1]){
      const t=v+a*.236*w;
      cyl(u,h+.127,t,.291,.172,steel);
      cyl(u,h+.298,t,.31,.033,ink);
      cyl(u,h+.331,t,.067,.053,walnut);
      strip(u-.249,h+.062,t,.016,.025,.066,rose);
    }
    box(u,1.993,v,.736,.372,w+.149,steel,metal);
    box(u+.145,2.353,v,.373,.851,w*.427,ink,metal);
    strip(u-.286,1.956,v,.047,.039,w);
    for(let i=-2;i<=2;i++)box(u-.376,2.067,v+i*w*.163,.033,.172,w*.123,ink,metal);
  }
  function flowers(u,v,h,d,cut){
    bowl(u,h,v,d*.699,d*.59,cut?cream:rust);
    bloom(u,h+d*.453,v,d,d*(cut?.791:1.196),cut?olive:pine);
    if(cut)bloom(u,h+d*.743,v,d*.736,d*.537,variant===1?saffron:rose);
  }
  const frontU=deep?.376:.245,v=flip*display,t=-v;
  if(deep&&(design===1||design===4))box(.297,3.297,0,.321,.065,W,frame,joint);
  // The two linked bays have custom windows set out with the back wall.
  if(!anchor)windowDisplay();
  function windowDisplay(){
    if(design===0){
      // A tall spine rack and new releases displayed face out.
      rack(frontU,v,work,bay-.083,deep?4:3,true);
      for(let j=0;j<3;j++){
        const x=frontU-.137+.137*j,h=work+.161*j;
        box(x,h,t,.146,.056,bay-.091,honey);
        for(let i=-1;i<=1;i++){
          const pos=t+i*.279;
          box(x,h+.056,pos,.077,.318,.227,glaze(i+j+1),linen);
          box(x-.044,h+.267,pos,.014,.024,.181,paper,linen);
        }
      }
      if(level)strip(frontU-.195,work+(deep?1.598:1.197),v,.047,.038,bay-.14);
    }else if(design===1){
      coffee(frontU,v,work);
      for(const a of [-1,1]){
        const p=t+a*.186;
        for(let j=0;j<2;j++)bowl(frontU,work+.037*j,p,.226,.042,porcelain);
        bowl(frontU,work+.077,p,.149,.123,brand);
      }
      pendant(frontU,t,1.847,.396,bronze);
    }else if(design===2){
      breadcase(frontU,v,work,bay-.084,2);
      breadcase(frontU,t,work,bay-.126,level?1:2);
    }else if(design===3){
      for(const a of [-1,1]){
        const p=a*v,h=work+(a===1?.241:.057);
        box(frontU,work,p,.449,h-work,.474,walnut);
        jug(frontU,h,p,.419,.571,glaze(a+1));
        if(a===-1&&level){
          cyl(frontU,h+.561,p,.044,.192,bronze,brass);
          part('cone',frontU,h+.71,p,.585,.394,.585,cream,linen);
          cyl(frontU,h+.698,p,.482,.039,lamp,7);
        }else for(let j=0;j<2;j++)bowl(frontU,h+.539+j*.054,p,.313,.11,paper);
      }
    }else if(design===4){
      for(const a of [-1,1]){
        flowers(frontU,a*v,work,.641,a===-1);
        if(level||a>0){
          const h=1.856+.154*a;
          box(frontU,h+.131,a*v,.023,3.274-h,.021,bronze,brass);
          flowers(frontU,a*v,h,.452,true);
        }
      }
    }else{
      heated(frontU,v,work,bay-.154);
      for(let j=-1;j<=1;j++){
        const pos=t+j*.267;
        bowl(frontU,work,pos,.228,.131,porcelain);
        cyl(frontU,work+.108,pos,.203,.018,rust,china);
        for(const a of [-1,1])box(frontU,work+.138,pos+a*.021,.284,.012,.013,honey,wood,-.33);
      }
    }
  }
  if(!deep){
    register(.212,work,flip*.412);
    const u=depth-.467;
    if(tower){
      box(u+.195,.272,0,.072,2.148,W-.09,shade(brand,.436),metal);
      strip(u+.144,2.287,0,.029,.03,W-.193,glazeLight);
    }
    if(depth>1.692)rack(u,0,1.226,1.477,2,design===0);
    return;
  }

  // A true walk-in store. The assigned marker and unobstructed centreline
  // stay in the original bay. Service and waiting zones flank that axis.
  const back=depth-.649,side=W*.5-.555,L=min(2.737,depth-2.38);
  const desk=side*flip;
  if(anchor){
    // Preserve the original tenant's random stream budget for the rest
    // of the mall (front / back / side stock). The new exhibition has
    // its own seed so changing a cover cannot move another bay's stock.
    galleryProfiles();
    // 13 more rolls for the generic lining, counter, terminal, two
    // suspension rods and six sign fittings now replaced together.
    const books=design===0,draws=13+(books?50+58+13:8+58+4);
    let seed=0;
    for(let i=0;i<draws;i++)seed=K.roll();
    const local=(mesh,u,h,p,l,H,d,c,m=wood,a=0,r,near)=>{
      seed=(seed+.61803398875)%1;
      part(mesh,u,h,p,l,H,d,c,m,a,r??seed,near);
    };
    const item=(...args)=>local('box',...args);
    const fit={part:local,box:item,strip,back,desk,W,work,frontU,v,bay,books,id,ceiling};
    exhibition(fit);
    if(books)bookshop(fit);
    else ceramics({...fit,bowl:(u,h,p,d,H,c)=>local('inBowl',u,h,p,d,H,d,c,china)});
    return;
  }

  const mid=(depth+.148)/2;
  fixed(back+.219,.023,0,.193,2.651,W-.018,shade(colour,.546));
  box(mid,.031,desk,L,.845,.855,frame,joint);
  box(mid,.862,desk,L+.09,.079,.924,cream,stone);
  register(mid-L*.313,.942,desk);
  strip(mid,3.193,0,L+.457,.063,.179);
  for(const a of [-1,1])box(mid+L*.421*a,3.254,0,.024,.624,.022,ink,metal);
  // A second, inward-facing sign makes deep stores legible on approach.
  // Use the return wall, where the fascia can't be seen from the queue.
  const wall=flip*(W/2+.063),turn=flip>0?PI:0,tag=min(L,1.957);
  box(mid,1.457,wall,tag+.116,1.063,.113,frame,joint);
  box(mid,1.501,wall-flip*.064,tag,.973,.033,ink,metal);
  part('box',mid,1.934,wall-flip*.098,tag-.043,(tag-.043)*.25,.027,brand,71,turn,
    32+id,190);
  strip(mid,2.496,wall-flip*.112,tag+.029,.038,.113);
  for(const a of [-1,1]){
    box(mid+a*tag*.244,1.682,wall-flip*.094,tag*.361,.041,.027,cream,linen);
    box(mid+a*tag*.244,1.801,wall-flip*.094,tag*.259,.029,.027,bronze,brass);
  }

  if(design===2){
    // Proofing shelves flank a vented deck oven. The boutique camera
    // looks toward the oven and past the packed display and till.
    box(back-.108,.083,0,.699,1.825,1.598,steel,metal);
    for(let i=0;i<3;i++){
      const t=.419+i*.457;
      box(back-.483,t,0,.059,.389,1.429,ink,metal);
      strip(back-.522,t+.052,0,.026,.193,1.212,[.849,.13,.028]);
      box(back-.548,t+.312,0,.079,.037,1.066,steel,metal);
    }
    box(back-.077,1.999,0,.928,.337,1.897,steel,metal);
    box(back+.002,2.336,0,.569,1.487,.764,mist,metal);
    for(const a of [-1,1])rack(back-.121,side*a,.484,.938,level?3:4);
    if(L>1.6)breadcase(mid+.337,desk,.942,.714,2);
    if(!level&&L>2.27){
      // Rolling cooling rack on the opposite wall. The low trays can be
      // pulled toward the centre; the bagging bench sits behind them.
      const u=mid+.511,p=-desk;
      for(const a of [-1,1])for(const k of [-1,1]){
        const dx=u+a*.667,dv=p+k*.342;
        cyl(dx,.01,dv,.124,.124,ink);
        box(dx,.132,dv,.046,1.209,.046,steel,metal);
      }
      for(let i=0;i<4;i++){
        const h=.156+.297*i;
        box(u,h,p,1.362,.041,.704,steel,metal);
        for(const a of [-1,1]){
          part('inBread',u+a*.302,h+.041,p,.224,.147,.54,i%2?cream:honey,wood,a*.103);
        }
      }
      const prep=u-1.231;
      box(prep,0,p,.889,.817,.821,walnut);
      box(prep,.817,p,.937,.067,.867,honey);
      for(let i=0;i<3;i++){
        const x=prep+.228*(i-1),h=.304+i*.041;
        box(x,.884,p,.191,h,.211,cream,linen);
        box(x,.87+h,p,.219,.036,.063,honey);
        box(x,.996,p+flip*.111,.162,.059,.017,brand,linen);
      }
      box(mid,1.699,-wall,2.123,.104,.141,ink,metal);
      for(let j=0;j<3;j++){
        const x=mid+.543*(j-1),h=1.328+.139*(j%2);
        box(x,h,-wall+flip*.107,.057,.975,.041,honey);
        part('disc',x,h+.483,-wall+flip*.127,.394,.51,.047,honey,wood);
        box(x,1.726,-wall+flip*.149,.119,.048,.151,bronze,brass);
      }
    }
  }else{
    rack(back,-.793,.442,1.381,level?3:4,design===0);
    rack(back,.793,.442,1.381,level?3:4,design===0);
    strip(back-.151,2.111,0,.039,.044,3.034);
    if(design===1||design===5){
      if(L>1.63){
        if(design===1)coffee(mid+.334,desk,.942);
        else for(let j=0;j<3;j++)bowl(mid+.346,.942+.045*j,desk,.274,.131,porcelain);
      }
      for(const a of [-1,1]){
        const u=mid+a*L*.289;
        box(u,.063,-desk,.069,.699,.07,bronze,brass);
        cyl(u,.731,-desk,.752,.066,honey,wood);
        bowl(u,.797,-desk,.143,.161,porcelain);
        box(u,.027,-desk+flip*.531,.341,.434,.292,brand,linen);
      }
    }else{
      box(mid,.024,-desk,L,.403,.698,shade(brand,.701));
      for(let j=0;j<3;j++){
        const u=mid+L*(j-1)*.297;
        if(design===4)flowers(u,-desk,.427,.446+.126*j,j===1);
        else if(design===3)jug(u,.427,-desk,.261,.428+.159*j,glaze(j));
        else for(let k=0;k<4;k++)box(u,.428+.047*k,-desk,.242,.044,.321,glaze(k+j),linen,k*.036);
      }
    }
  }
}
