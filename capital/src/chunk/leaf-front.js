// Glazed sliding screens and a small double-sided projecting blade. The
// aisle, mobile stock and timber lighting rails draw on the Shida branch
// https://note.com/ykarch/n/nf90519e58cc3
// https://www.mobile01.com/topicdetail.php?f=189&t=484388
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {brass,wood,metal,stone,tile,linen,shade,paper,walnut,ink,honey,steel,bronze,porcelain,rust,blue,green} from './room-kit.js';
const {PI,hypot}=Math,teal=[.036,.117,.117],salt=[.797,.756,.627],gold=[.916,.619,.212],
  cedar=[.245,.099,.044],brown=[.086,.042,.025],celadon=[.276,.468,.396],ochre=[.701,.352,.049];
function type(){
  if(MESH.inLeafName)return;
  // 二手書 drawn along the business axis, LEAF and a small shelf ticket.
  const glyphs=[
    [[1.85,2.48,8.16,2.48],[.56,7.69,9.44,7.69]],
    [[1.4,1.78,5.52,1.39,8.65,.63],[1.15,3.81,8.83,3.81],[.51,6.24,9.49,6.24],[5.13,1.35,5.13,8.78,4.71,9.32,3.24,9.02]],
    [[5,.05,5,5.87],[1.96,1.03,8.03,1.03,8.03,3.52,2.12,3.52],[.47,2.29,9.53,2.29],
    [1.79,4.61,8.21,4.61],[.46,5.76,9.54,5.76],[2.1,9.69,2.1,6.78,7.9,6.78,7.9,9.69],[2.19,8,7.85,8],[2.13,9.34,7.87,9.34]]
  ];
  function stroke(F,strokes,u,v,s,r){
    for(const line of strokes)for(let i=0;i<line.length-2;i+=2){
      const [x,y,X,Y]=line.slice(i,i+4),l=hypot(X-x,Y-y),a=r*(X-x)/l,b=r*(Y-y)/l;
      quad(F,[[x-b-a*.66,y+a-b*.66],[x+b-a*.66,y-a-b*.66],[X+b+a*.66,Y-a+b*.66],[X-b+a*.66,Y+a+b*.66]]
        .map(([p,q])=>[u+p*s,v+(10-q)*s,0]),[0,0,1]);
    }
  }
  const blade=[],name=[],tag=[];
  for(let i=0;i<3;i++){
    stroke(blade,glyphs[i],-.5,1.25*(2-i),.1,.36);
    stroke(name,glyphs[i],.463+i*1.244,0,.1,.362);
  }
  const L=[[0,0,0,10,6,10]],E=[[6,0,0,0,0,10,6,10],[0,4.89,4.52,4.89]],
    A=[[0,10,3,0,6,10],[1.15,6.83,4.91,6.83]],F=[[6,0,0,0,0,10],[0,4.89,4.59,4.89]];
  for(const [i,c] of [L,E,A,F].entries())stroke(name,c,-4.388+1.038*i,0,.1,.471);
  stroke(tag,[[6,0,0,0,0,4.42,4.65,4.42,6,5.4,6,8.85,4.71,10,.08,10]],-.726,0,.1,.629);
  stroke(tag,[[1.83,0,4.17,0,6,1.62,6,8.38,4.17,10,1.83,10,0,8.38,0,1.62,1.83,0]],.122,0,.1,.629);
  lay('inLeafName',name);lay('inLeafBlade',blade);lay('inLeafTag',tag);
}
export function bookFront(K){
  const {b,emit,lit}=K;type();
  emit('inLeafName',.949,2.803,.888,.346,.332,.016,salt,metal,0,.374,148);
  for(const y of [2.741,3.166])b(0,y,.893,9.094,.024,.023,bronze,brass);
  for(const side of [-1,1]){
    b(.91+side*1.974,2.937,.887,.703,.019,.034,gold,brass);
    for(let j=0;j<3;j++)b(.91+side*(1.614+j*.06),2.908,.897,.024,.076,.026,salt,metal);
  }
  // The side of the salmon-coloured upper bay is a clear mounting strip
  // between the overhead line and the recess serving the laundry.
  const x=1.65;
  for(const y of [3.51,5.597]){
    b(x,y,-.137,.084,.093,2.103,steel,metal);
    b(x,y-.083,-1.156,.264,.314,.099,teal,metal);
  }
  b(x,3.344,1.284,.166,2.586,.826,ochre,metal);
  for(const s of [-1,1]){
    b(x+s*.087,3.407,1.284,.025,2.457,.763,teal,metal);
    emit('inLeafBlade',x+s*.108,3.572,1.284,.589,.607,.027,paper,metal,s*PI/2,.8,148);
    b(x,3.333,1.284+s*.41,.191,2.617,.041,bronze,brass);
  }
  for(const u of [-3.759,-2.226,-.693,.84,2.373,3.906]){
    b(u,2.652,.066,.236,.054,.226,steel,metal);
    lit(u,2.625,.066,.175,.033,.168,[1,.766,.418],3.18);
  }
  // Bargain bin on casters on the sheltered side of the entry.
  for(const x of [3.645,4.206])for(const v of [-.395,.081]){
    emit('disc',x,.006,v,.112,.112,.052,ink,metal,PI/2);
    b(x,.078,v,.057,.749,.057,steel,metal);
  }
  for(const y of [.137,.702]){
    b(3.928,y,-.159,.729,.048,.658,cedar,wood);
    for(const s of [-1,1]){
      b(3.928,y+.044,-.159+s*.316,.722,.094,.036,honey,wood);
      b(3.928+s*.341,y+.044,-.159,.041,.092,.593,honey,wood);
    }
    for(let j=0;j<10;j++)for(let k=0;k<2;k++){
      const h=.184+K.roll()*.11,u=3.652+.061*j,v=-.297+k*.27;
      b(u,y+.048,v,.056,h,.222,K.pick([paper,teal,rust,blue,celadon,ochre]),linen);
      b(u,y+h+.049,v,.044,.009,.195,paper,linen);
    }
  }
  b(3.93,.70,.207,.27,.148,.014,gold,linen);
  emit('inLeafTag',3.93,.734,.221,.086,.084,.011,brown,linen);
  K.plant(-3.986,.001,-.299,.694,teal);
}
export function upperPorches({b,plant}){
  const glass=[.045,.079,.091],ivory=[.684,.651,.529],aluminium=[.361,.397,.391];
  const x=3.389;
  for(let j=0;j<5;j++){
    const y=5.01+3.2*j,paint=[teal,aluminium,ivory,celadon,steel][j],span=j===4?1.34:2.126;
    b(x,y,-1.152,2.271,span,.087,glass,metal);
    for(let t=0;t<4;t++){
      const u=x+(t-1.5)*.512;
      b(u,y+.101,-1.091,.486,span-.212,.046,shade(glass,1.14+.72*((j+t)%2)),metal);
      b(u-.244,y,-1.033,.042,span,.115,aluminium,metal);
      if((j+t)%3===1)for(let h=0;h<6;h++)
        b(u-.181+.074*h,y+.099,-1.054,.068,span-.178,.053,shade(ivory,.56+.218*(h%2)),linen);
    }
    for(const h of [.012,span-.074])b(x,y+h,-1.03,2.179,.058,.101,paint,metal);
    for(const h of [.021,.958])b(x,y+h,.614,2.335,.062,.087,paint,metal);
    for(const s of [-1,1])b(x+s*1.148,y,.605,.051,1.032,.077,paint,metal);
    if(j===2||j===4){
      // The enclosed porch receives shallow-lapped sheets and an upper grille.
      for(let t=0;t<10;t++)b(x+(t-4.5)*.224,y+.074,.616,.217,.876,.05,shade(paint,.761+.144*(t%2)),metal);
    }else{
      const high=j===1;
      for(let t=0;t<17;t++)b(x+(t-8)*.128,y+.071,.609,.024,high?2.396:.874,.038,paint,metal);
      if(high){
        for(const h of [1.777,2.442])b(x,y+h,.613,2.336,.05,.058,paint,metal);
        b(x,y+2.493,.61,2.334,.051,.689,teal,metal);
        for(let t=0;t<7;t++)b(x-.891+.291*t,y+.948,.647,.043,.774,.03,paint,metal);
      }
    }
    if(j===0||j===3){
      b(3.871,y,-.706,.61,.89,.558,porcelain,metal);
      b(3.871,y+.838,-.693,.633,.078,.682,teal,metal);
      b(x,y+2.049,-.06,2.326,.038,.036,steel,metal);
      for(const [k,c] of (j===0?[rust,ivory,blue]:[celadon,blue]).entries()){
        const u=2.733+.61*k;
        b(u,y+1.243+.147*k,-.062,.443,.846-.147*k,.044,c,linen);
        b(u,y+1.39+.147*k,-.035,.447,.029,.019,celadon,linen);
        for(const s of [-1,1])b(u+s*.155,y+2.018,-.046,.027,.098,.072,honey,wood);
      }
    }
    if(j!==4)plant(2.63,y,.233,.491+.105*(j%3),[cedar,teal,brown,ink][j]);
  }
  // Clay tile returns below the sills and a continuous rain leader.
  for(let j=0;j<3;j++){
    const y=7.106+j*3.3;
    b(-1.875,y-.294,-1.15,2.448,.178,.129,celadon,tile);
    b(-1.875,y+2.191,-1.062,2.494,.079,.382,steel,metal);
    for(const s of [-1,1]){
      b(-1.875+s*1.101,y-.027,-1.129,.116,2.21,.127,ivory,stone);
      // Recessed opaque backing in the previously flush masonry openings.
      b(-1.875+s*.454,y+.059,-1.193,.902,1.711,.023,glass,metal);
    }
    b(-1.874,y+.039,-1.094,.034,2.066,.052,aluminium,metal);
  }
  for(const [u,d] of [[.417,.124],[.603,.07]]){
    b(u,3.245,-1.125,d,15.974,d,aluminium,metal);
    for(let j=0;j<10;j++)b(u,3.701+1.555*j,-1.118,d+.061,.062,d+.034,steel,metal);
  }
}
// Upright volumes use one body each. Shelf bands, grouped editions and
// narrow call-number stickers share the short-range instance batches.
export function bookCases(K){
  const {b,lit,roll,pick,plant,pendant}=K;
  const cloths=[salt,teal,ochre,green,rust,bronze,blue,ink,celadon,paper,porcelain,[.294,.079,.107],[.069,.139,.207]];
  function run(x,v,sign,n,y,span){
    // On side walls x is the face line, with fore-edges toward the wall.
    const face=(a,h,q,w,H,d,c,m=wood)=>b(x+q*sign,h,v+a*sign,d,H,w,c,m);
    const width=n*span;
    face(0,y,-.302,width,2.549,.043,brown);
    face(0,y,-.147,width,.258,.316,walnut);
    face(0,y+2.51,-.133,width+.036,.094,.371,cedar);
    for(let i=0;i<=n;i++)face(-width/2+i*span,y+.24,-.131,.036,2.279,.341,cedar);
    for(let j=0;j<7;j++){
      const base=y+.247+.323*j;
      face(0,base,-.125,width,.026,.332,cedar);
      if(j===6)continue;
      for(let r=0;r<n;r++){
        const t=-width/2+r*span;
        let u=t+.026;
        // Some stacks are laid flat and some are near-matched sets.
        if(roll()<.24){
          const size=4+Math.floor(roll()*3);
          for(let a=0;a<size;a++){
            const pos=u+.119+.019*roll(),q=.034*roll();
            face(pos,base+.027+.041*a,-.122+q,.229,.039,.21,pick(cloths),linen);
            face(pos,base+.034+.041*a,-.015+q,.203,.021,.009,paper,linen);
          }
          u+=.266;
        }
        while(u<t+span-.078){
          const w=.029+roll()*.041,lim=Math.min(1+Math.floor(roll()*5),Math.floor((t+span-.023-u)/(w+.004)));
          if(!lim)break;
          const h=.196+.082*roll(),c=pick(cloths);
          for(let k=0;k<lim;k++){
            const mid=u+w*.5,front=-.009+roll()*.041;
            face(mid,base+.026,front-.119,w,h,.238,shade(c,.79+roll()*.24),linen);
            if(lim>2||roll()>.47)
              face(mid,base+.037+h*(lim>2?.193:.691),front+.004,w*.655,lim>2?.026:.011,.009,c===salt||c===porcelain?teal:paper,linen);
            u+=w+.004;
          }
        }
      }
    }
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*span;
      face(u,y+2.255,-.153,.581,.193,.043,teal,metal);
      face(u,y+2.317,-.127,.269,.033,.014,salt,linen);
      for(const s of [-1,1])face(u+s*.205,y+2.301,-.126,.046,.077,.011,bronze,brass);
    }
  }
  run(-4.167,-7.743,1,4,.008,1.037);
  run(4.116,-6.064,-1,5,.008,1.173);
  // The existing 42 blocks of stock become boxed editions with smaller
  // individual spines. Keep the four structural shelves and cash desk.
  for(let j=0;j<4;j++)for(let r=0;r<4;r++){
    const x=-3.717+r*1.25,y=.467+j*.435;
    let u=x+.038;
    for(let n=0;n<15;n++){
      const width=.046+roll()*.038,h=.189+roll()*.135,z=-4.739+roll()*.018;
      b(u+width/2,y,z,width,h,.062,pick(cloths),linen);
      if(n%4!==1)b(u+width/2,y+h*.73,z+.034,width*.69,.021,.011,n%3===1?gold:salt,linen);
      u+=width+.006;
    }
    if(j!==0)continue;
    const pos=x+.5;
    b(pos,.159,-4.723,.99,.203,.04,brown,wood);
    b(pos,.242,-4.688,.213,.026,.041,bronze,brass);
  }
  // Leaflets, a receipt roll and reserve tickets at the counter.
  for(const x of [-2.126,-1.693,-1.42]){
    b(x,.249,-2.879,.026,.527,.034,brown,wood);
    b(x,.534,-2.837,.097,.094,.047,bronze,brass);
  }
  for(let j=0;j<6;j++)b(-1.536+.008*j,.925+.029*j,-3.18,.251,.028,.188,pick(cloths),linen,.014*j);
  K.mug(-2.193,.925,-3.096,celadon);
  for(const x of [-3.334,-1.57,.212]){
    pendant(x,2.192,-1.809,3.082,0);
    b(x,0,-1.183,1.383,.611,.558,cedar,wood);
    b(x,.607,-1.183,1.433,.061,.609,brown,wood);
    b(x,.127,-.892,1.214,.381,.033,teal,metal);
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*.341,c=[teal,rust,green,blue][(j+Math.floor((x+4)*2))%4];
      const y=.67;
      b(u,y,-1.311,.279,.372,.044,c,linen);
      b(u,y+.026,-1.285,.217,.199,.009,pick([paper,ochre,celadon]),linen);
      b(u,y+.248,-1.285,.197,.024,.008,paper,linen);
      b(u,y+.302,-1.285,.124,.017,.008,gold,linen);
      for(let i=0;i<3+j;i++)b(u+.012*roll(),y+.031*i,-1.088,.247,.029,.269,i%2===1?paper:c,linen);
    }
  }
  plant(-3.89,.002,-4.344,.728,ochre);
  plant(1.068,.008,-9.614,.98,teal);
  plant(3.894,.008,-9.621,1.125,cedar);
  // Timber ceiling grid. A linear run of track spots points customers to
  // the printing room where the pendant lights give way to task lighting.
  for(let j=0;j<17;j++)b(-4.211+.526*j,2.929,-2.971,.054,.162,4.139,walnut,wood);
  for(const x of [1.244,3.396]){
    b(x,2.826,-7.733,.082,.074,4.48,ink,metal);
    for(let j=0;j<4;j++){
      const v=-6.145-1.054*j;
      b(x,2.795,v,.133,.31,.123,ink,metal);
      lit(x,2.762,v,.106,.041,.098,[1,.827,.561],2.1);
    }
  }
  for(const u of [-3.834,-3.157,-2.468]){
    // Impression records beside the type cases.
    b(-4.464,1.249,u-8.252,.111,1.196,.629,cedar,wood);
    b(-4.396,1.302,u-8.252,.041,1.075,.537,porcelain,linen);
    for(let j=0;j<7;j++)b(-4.367,1.431+.094*j,u-8.252,.023,.027,.197+.227*roll(),teal,linen);
    b(-4.362,2.158,u-8.252,.031,.101,.233,rust,linen);
  }
}

// Short sawn planks at the readers' feet, old patched flooring under the
// press and drain covers along the outer edge of the service passage.
export function leafFloors(K){
  const {b,roll,pick}=K;
  b(0,0,-7.692,9.071,.003,4.611,brown,wood);
  for(let i=0;i<39;i++){
    let v=-5.388;
    while(v> -9.999){
      let l=Math.min(v+10.001,(v===-5.388?.48:1.66)+roll()*1.148);
      if(v-l< -9.592)l=v+10.001;
      b((i-19)*.2325,.002,v-l/2,.2301,.006,l-.003,shade([.329,.194,.113],.857+roll()*.211),wood);
      v-=l;
    }
  }
  for(const v of [-5.392,-10.022])b(0,.004,v,9.041,.009,.044,bronze,brass);
  b(0,0,-12.428,9.069,.003,4.817,ink,metal);
  for(let i=0;i<10;i++)for(let j=0;j<6;j++){
    const c=i===5&&j>2?[.289,.261,.223]:[.385,.364,.315];
    b((i-4.5)*.906,.002,-10.44-.796*j,.901,.006,.791,shade(c,.871+.177*roll()),stone);
  }
  for(const x of [-2.321,-.285,.644,1.31,3.072]){
    b(x,.001,-3.129,.007,.005,4.752,steel,metal);
  }
  // Timber returns at the front partition. The paper label on the outer
  // glass marks the door where the public clear opening begins.
  for(const x of [1.481,3.447]){
    b(x,.008,-5.237,.109,2.57,.342,walnut,wood);
    b(x,2.455,-5.256,.368,.125,.363,cedar,wood);
  }
  for(const z of [-2.163,-3.268,-4.373]){
    for(let j=0;j<4;j++)b(-4.382,1.209+.116*j,z,.018,.064,.177+.207*roll(),pick([ochre,rust,blue]),linen);
    for(let j=0;j<3;j++)b(-4.383,1.71,z+(j-1)*.16,.017,.039,.107,salt,linen);
  }
  b(1.211,1.184,-.756,.336,.433,.007,salt,linen);
  b(1.211,1.51,-.747,.311,.075,.009,teal,metal);
  for(let i=0;i<6;i++)b(1.21,1.229+.044*i,-.744,i%3===0?.251:.187,.014,.012,i===0?rust:teal,linen);
  // A locked, louvred panel concealed behind the blade sign.
  b(3.372,3.28,-1.15,2.167,1.422,.139,teal,metal);
  for(let j=0;j<16;j++)b(3.372,3.346+.079*j,-1.056,2.083,.036,.092,steel,metal);
  for(const x of [2.338,3.333,4.392])b(x,3.326,-.984,.053,1.371,.079,steel,metal);
}

// Flush details only. Leave the alley clear for a loaded handcart.
export function backLane({b}){
  for(let j=0;j<11;j++){
    const x=-4.294+j*.854;
    b(x,-.038,-15.233,.847,.012,.318,steel,metal);
    if(j%4===0){
      b(x,-.026,-15.233,.772,.005,.265,ink,metal);
      for(let k=0;k<16;k++)b(x-.355+.047*k,-.021,-15.233,.022,.008,.258,steel,metal);
    }else b(x,-.026,-15.233,.772,.007,.177,[.195,.184,.152],stone);
  }
  const x=.467;
  b(-1.49,.091,-15.064,5.743,.219,.062,teal,metal);
  for(const y of [.394,2.336,2.513]){
    b(-1.59,y,-15.083,5.746,.057,.048,steel,metal);
    for(let j=0;j<5;j++)b(-4.06+1.234*j,y-.024,-15.115,.065,.107,.041,bronze,brass);
  }
  for(const u of [-3.314,-1.824,-.735]){
    b(u,1.268,-15.072,.847,.696,.114,teal,metal);
    for(let j=0;j<9;j++)b(u,1.317+j*.069,-15.133,.762,.037,.038,steel,metal);
    b(u,1.959,-15.099,.923,.063,.19,steel,metal);
  }
  b(x,.584,-15.09,.851,1.569,.121,teal,metal);
  b(x,.649,-15.16,.766,1.449,.052,paper,linen);
  b(x,1.962,-15.197,.674,.078,.029,rust,linen);
  for(let j=0;j<7;j++)b(x,.78+.072*j,-15.195,.491-.079*(j%3),.021,.021,ink,linen);
  b(x,1.326,-15.199,.536,.496,.029,celadon,linen);
  for(let j=0;j<10;j++)b(x-.198+.044*j,1.366,-15.219,.028,.15+.109*Math.sin(j*.97),.018,teal,metal);
}
