// Alterations flat, across the service lane. Dress the existing switchback
// at the first window and the next residential door. The two landings
// have different uses, so the sash below never becomes a false entrance.
// References for the external steel stairs, retrofitted sashes and pipes
// https://www.gvm.com.tw/article/105175
// https://member.nothingisgarbage.com/shop.php?id=134
import {terraceGarden} from './arcade-planting.js';
import {stone,wood,metal,linen,brass,china,glow,ink,mist,steel,paper,porcelain,bronze,rust,honey,walnut,shade} from './room-kit.js';

const {PI,cos,sin,abs}=Math;
const teal=[.081,.217,.22], faded=[.392,.203,.089], indigo=[.063,.082,.145], amber=[1,.61,.231];

// residential-court and wanhua already emitted these parts into the pending
// interior batches. Measure their actual origins, orientation and height.
// Reject another seed's empty lot, shifted wall or reversed stair.
function anchors(w,f,batches){
  let lower,upper,door,window,sash,grille,gate,basket;
  for(let j=0;j<batches.length;j++){
    const a=batches[j],batch=w.draws[w.draws.length-batches.length+j];
    if(batch?.mesh!=='box')continue;
    for(let i=0;i<a.length;i+=12){
      const width=a[i+4],height=a[i+5];
      if(!(width===1.536&&height===.146||width===1.054&&height===2.254||
        width===1.031&&height===1.455||abs(width-2.498)<.003&&height===1.669||
        width===1.963&&height===1.616||width===1.135&&height===2.254||width===1.163&&height===.177))continue;
      const [x,z]=f.local(a[i],a[i+2]),y=a[i+1]-f.y,angle=a[i+3]-f.a+PI;
      if(abs(sin(angle))>.018||cos(angle)<0)continue;
      const mark={x,y,z,angle};
      if(abs(x-8.385)<.021&&abs(z-9.679)<.025&&width===1.963&&abs(y-.657)<.009)grille=mark;
      if(abs(x-10.532)<.021&&abs(z-9.679)<.025&&width===1.135&&abs(y+.023)<.009)gate=mark;
      if(abs(x-8.298)<.021&&abs(z-9.061)<.025&&width===1.163&&abs(y-.563)<.009)basket=mark;
      if(abs(x+5.14)<.052&&abs(z-8.43)<.039&&width===1.536){
        if(abs(y-3.417)<.012)lower=mark;
        if(abs(y-6.917)<.012)upper=mark;
      }
      if(abs(x+5.221)<.035&&abs(z-9.61)<.035){
        if(width===1.054&&abs(y-7.061)<.011)door=mark;
        if(width===1.031&&abs(y-4.342)<.011)window=mark;
      }
      if(width>2&&abs(x+2.021)<.032&&abs(z-9.63)<.035&&abs(y-4.022)<.011)sash=mark;
    }
  }
  return {lower,upper,door,window,sash,grille,gate,basket};
}

// x runs along the wall in the same direction as the tailor's counter.
// p projects *out* of the facing wall, towards the operator.
function fixture(K,{x,y,z,angle}){
  const c=cos(angle),s=sin(angle);
  let i=0;
  const emit=(mesh,u,v,p,l,h,d,col,m=metal,a=0,seed=(++i*.618034)%1)=>
    K.emit(mesh,x+c*u-s*p,y+v,z-c*p-s*u,l,h,d,col,m,angle+a,seed,62);
  const b=(...a)=>emit('box',...a);
  const pot=(u,v,p,size,col)=>{
    emit('inPot',u,v,p,size,size*.87,size,col,china);
    emit('cyl',u,v+size*.867,p,size*.84,.01,size*.84,ink);
    emit('inCourtLeaf',u,v+size*.613,p,size*1.92,size*2.41,size*1.82,[.115,.291,.078],8192|15,.71);
  };
  return {emit,b,pot};
}

function shoeBench(K,deck,top){
  // Return rail is 716 mm off centre. Keep the full width of both flights
  // and the central turn open. Low shoe rack against the parapet only.
  const {b,emit,pot}=fixture(K,deck);
  const x=.502,p=.381;
  for(const s of [-1,1])for(const t of [-1,1])
    b(x+s*.133,.146,p+t*.29,.029,.472,.034,teal);
  for(const y of [.216,.401,.589])b(x,y,p,.294,.032,.626,y>.58?honey:walnut,wood);
  for(let i=0;i<3;i++){
    const v=i===2?.433:.248,u=p+(i===0?-.148:.134);
    for(const s of [-1,1]){
      const z=u+s*.052;
      b(x,v,z,.245,.024,.088,porcelain,linen);
      b(x-.016,v+.021,z,.194,.043,.084,[indigo,rust,faded][i],linen);
      b(x-.074,v+.053,z,.078,.031,.082,[teal,rust,faded][i],linen);
    }
  }
  if(top)pot(x,.621,p+.148,.185,rust);
  else{
    // Stacking plastic stool against the end of the shoe bench.
    for(const q of [-1,1])for(const t of [-1,1])
      b(x+q*.115,.146,p+.502+t*.111,.047,.252,.052,rust);
    emit('inStool',x,.39,p+.502,.314,.055,.314,rust,china);
  }
}

function landing(K,deck,window){
  shoeBench(K,deck,false);
  const {b,pot}=fixture(K,window);
  // A wood-lined service window at the otherwise blank half-turn.
  b(-.231,.061,.069,.421,1.308,.015,[.573,.291,.111],glow,0,.82);
  for(const u of [-.487,.487])b(u,.029,.092,.051,1.395,.094,faded,wood);
  for(const y of [.025,1.391])b(0,y,.089,.958,.044,.098,faded,wood);
  for(let j=0;j<5;j++)b(.065+j*.086,.093,.086,.052,.964,.032,
    shade(paper,.72+j*.035),linen,j%2?.48:-.48);
  b(0,.231,.136,.953,.029,.029,walnut,wood);
  b(0,1.142,.127,.963,.039,.042,honey,wood);
  b(0,.026,.174,1.167,.033,.302,honey,wood);
  pot(-.332,.059,.203,.207,teal);
  pot(.293,.059,.201,.16,rust);
  // Electrical spur from the stack-side pier. The light clips to its rail.
  b(.587,-.773,.107,.032,3.531,.032,mist);
  b(.587,.252,.102,.12,.172,.093,steel);
  b(.314,1.629,.084,.568,.028,.034,mist);
  b(0,1.574,.112,.507,.088,.164,teal);
  b(0,1.523,.143,.405,.052,.097,amber,glow,0,1.41);
  for(const y of [-.366,.792,1.523,2.414])b(.586,y,.068,.071,.028,.133,steel);
}

function entrance(K,door,deck){
  shoeBench(K,deck,true);
  const {b}=fixture(K,door);
  // Keep the grille, handle and lock visible. A backlit privacy panel sits
  // behind the bars, with two short rails in a timber-faced kick panel.
  for(const q of [-1,1]){
    // Glass inserts with a gasket on each side of the old security bars.
    for(const [u,w] of [[.0743,.122],[.2229,.122],[.357,.093]])
      b(u*q,.944,.114,w,1.067,.006,[.937,.519,.181],glow,0,.76);
  }
  b(0,.198,.116,.808,.561,.027,walnut,wood);
  for(const q of [-1,1]){
    b(q*.497,.009,.118,.051,2.214,.138,faded,wood);
    b(q*.448,.199,.122,.024,1.937,.053,bronze,brass);
    b(0,.468+q*.19,.134,.671,.025,.018,honey,wood);
  }
  b(0,2.238,.116,1.146,.331,.149,teal);
  for(let j=-2;j<=2;j++)b(j*.212,2.281,.193,.181,.234,.018,amber,glow,0,.88);
  b(.57,1.043,.081,.123,.217,.124,honey,wood);
  b(.57,1.145,.146,.052,.052,.024,porcelain,china);
  b(0,.002,.462,.826,.023,.464,[.262,.092,.044],linen);
}

function bay(K,sash){
  const {b,pot,emit}=fixture(K,sash);
  // A sealed pair of meters at the party wall. Both feeds turn back to
  // the pier, tucked behind its waste stack and away from the stair.
  const x=-1.838;
  for(const y of [.242,.858])b(x,y,.091,.405,.064,.163,steel);
  b(x,.203,.201,.448,.752,.156,[.412,.478,.44]);
  b(x,.941,.203,.488,.051,.187,teal);
  for(const y of [.263,.609]){
    b(x,y,.289,.385,.299,.041,mist);
    b(x-.052,y+.071,.318,.182,.159,.021,ink);
    b(x-.057,y+.102,.335,.145,.091,.014,[.12,.192,.188]);
    b(x+.121,y+.093,.325,.026,.111,.043,walnut);
    b(x-.054,y+.242,.316,.121,.036,.014,paper,linen);
  }
  for(const q of [-1,1]){
    const u=x+q*.106;
    emit('cyl',u,-.516,.174,.042,.729,.042,steel);
    b(u,-.516,.114,.046,.045,.136,steel);
    b(u,.033,.128,.064,.046,.163,teal);
  }
  // Three bays set inside an existing 2.50 m projecting security frame.
  // Partly lowered matchstick shade and fabric folded behind one return.
  for(const q of [-1,0,1]){
    const x=q*.832;
    b(x,.063,.115,.765,1.495,.031,
      [[.183,.153,.097],[.337,.265,.147],[.755,.437,.212]][q+1],glow,0,.84);
    b(x,.063,.146,.754,1.185,.016,[.13,.181,.176],metal);
    b(x,1.289,.149,.041,.28,.062,teal);
  }
  for(const x of [-1.212,-.416,.416,1.212])b(x,.041,.16,.057,1.561,.07,teal);
  for(const y of [.034,1.282,1.574])b(0,y,.165,2.479,.046,.071,teal);
  for(let i=0;i<7;i++)b(.481+i*.107,.073,.181,.106,1.166,.043,
    shade([.795,.436,.154],i%2?.89:1.17),linen,i%2?.39:-.39);
  b(-.413,1.198,.206,1.641,.065,.096,honey,wood);
  for(let i=0;i<7;i++)b(-.832,1.123-i*.069,.195,.765,.06,.035,shade(faded,1.43-i*.03),wood);
  for(const x of [-1.091,-.578])b(x,.692,.219,.014,.533,.021,paper,linen);
  b(-.829,.684,.204,.787,.034,.062,walnut,wood);
  // Sill bears on the existing cage floor. Leave the central pane clear.
  b(.079,.029,.271,2.207,.036,.264,walnut,wood);
  pot(-.795,.065,.293,.211,rust);
  pot(-.534,.065,.288,.166,porcelain);
  pot(.892,.065,.289,.206,teal);
}

export function threadOpposite(w,f,K,T,batches=[]){
  const {lower,upper,door,window,sash,grille,gate,basket}=anchors(w,f,batches);
  if(grille&&gate&&basket){
    flowerStand(K,grille);
    (f.special??={}).threadtrade=[6.277,6.126,1.475,-142,3,63];
  }
  if(!lower||!upper||!door||!window)return;
  landing(K,lower,window);
  entrance(K,door,upper);
  if(sash)bay(K,sash);
  (f.special??={}).threadview=[-1.496,2.543,T+1.765,161,-5,55];
}

// Street-side flower stall. The Chifeng Street shopfront and the Da'an
// plant shop show tiers of small pots and stock crated beside a doorway.
// https://hk.trip.com/moments/detail/taipei-360-119480060/
// https://www.wowlavie.com/article/ae2000745
// https://www.tcma.gov.taipei/News_Content.aspx?n=87D9A03AE83CD6F3&s=1329E2E2C39DE4B9&sms=8C479FCEDE978491
// Design adaptation: the trade is entirely on the apron. Keep the real
// barred light and private entry visible. No route into a sealed shell.
function flowerStand(K,grille){
  const {b,emit,pot}=fixture(K,{...grille,y:grille.y-.737});
  const clay=[.521,.144,.066],fern=[.121,.236,.101],pink=[.888,.198,.344],yellow=[.961,.487,.065];
  const tile=stone|192;
  // The wet side of the tiled apron faces a narrow drainage grate.
  for(let j=0;j<3;j++)b(-1.087+.968*j,-.007,.787,.963,.068,1.482,shade(mist,.75+.038*j),tile);
  b(-.119,.006,1.614,2.914,.019,.17,ink);
  for(let i=0;i<27;i++)b(-1.518+i*.1076,.022,1.614,.046,.012,.162,steel);
  for(const p of [1.539,1.688])b(-.119,.019,p,2.925,.021,.021,mist);
  // Rolled canvas with a projecting scalloped valance, clipped to the
  // cheeks of the window. Keep the door's own shallow canopy separate.
  for(const x of [-1.449,1.218]){
    b(x,.062,.113,.085,2.588,.161,teal);
    b(x,2.414,.805,.054,.06,1.543,teal);
  }
  b(-.113,2.41,1.532,2.855,.076,.07,steel);
  for(let i=0;i<15;i++)emit('inAwning',-1.507+i*.199,2.304,.836,.199,.485,1.647,
    i%2?paper:[.478,.089,.067],linen,PI);
  for(const x of [-.866,.541]){
    b(x,2.372,.835,.566,.069,.139,teal);
    b(x,2.351,.835,.452,.032,.098,[1,.717,.441],glow,0,1.63);
    b(x,2.424,.813,.033,.041,1.421,steel);
  }
  // Small enamel daisy perpendicular to the wall for the viaduct approach.
  b(-1.529,2.137,.765,.071,.049,1.388,teal);
  for(const p of [.946,1.311])b(-1.529,1.954,p,.022,.202,.022,steel);
  emit('disc',-1.529,1.367,1.131,.636,.636,.086,teal,metal,PI/2);
  for(let i=0;i<8;i++){
    const t=PI*i/4;
    emit('disc',-1.529,1.624+.183*sin(t),1.131+.183*cos(t),.122,.122,.103,paper,metal,PI/2);
  }
  emit('disc',-1.529,1.589,1.131,.191,.191,.128,yellow,metal,PI/2);
  // Timber trays of nursery liners below the existing iron planter.
  for(const x of [-.871,1.036])for(const p of [.851,1.374])
    b(x,.061,p,.048,p<1?.492:.264,.045,teal);
  b(.083,.477,.886,2.025,.074,.33,honey,wood);
  b(.083,.302,1.307,2.025,.052,.342,honey,wood);
  b(.083,.551,.889,2.005,.131,.315,walnut,wood);
  b(.083,.676,.906,2.018,.024,.332,teal);
  // Reuse the folded leaves of the City arcade at nursery scale. Compress
  // only the tray, keeping the blossoms above the lip and vines outside.
  for(const x of [-.594,-.014,.565])
    b(x,.691,1.066,.026,.033,.156,teal);
  let i=0;
  const emitPlant=(mesh,x,y,z,w,h,d,c,m,a,t)=>emit(mesh,.083+x*.535,.692+y*.558,.905+z*.45,w*.55,h*.558,d*.45,c,m,a,t);
  terraceGarden({emit:emitPlant,b:(...a)=>emitPlant('box',...a),roll:()=>((++i*.618034)%1)},0,0,0);
  for(let j=0;j<7;j++){
    const x=-.771+.279*j;
    emit('cyl',x,.354,1.293,.223,.144,.223,j%3===1?teal:clay,china);
    emit('cyl',x,.49,1.293,.245,.026,.245,j%3===1?fern:faded,china);
    emit('inArcRosette',x,.503,1.294,.325,.214+.048*(j%3),.304,shade(fern,.744+(j%4)*.205),8192|15,j);
    if(j%2===0){
      const h=.219+.011*j;
      b(x,.507,1.293,.009,h,.009,fern);
      emit('inArcBloom',x,.507+h,1.293,.158,.146,.158,j===2?yellow:pink,linen,j);
      b(x,.433,1.416,.091,.062,.012,paper,linen);
      b(x,.463,1.424,.055,.009,.005,clay,linen);
    }
  }
  // A raised wrapping shelf and seed packet drawer outside the sash.
  for(const x of [-1.473,-1.039])for(const p of [.479,1.104])b(x,.061,p,.045,.806,.044,teal);
  b(-1.251,.851,.808,.554,.058,.776,honey,wood);
  b(-1.251,.312,.828,.519,.042,.698,walnut,wood);
  pot(-1.249,.354,.925,.196,clay);
  b(-1.259,.909,.732,.429,.149,.342,walnut,wood);
  b(-1.259,.949,.912,.207,.055,.021,paper,linen);
  for(const x of [-1.309,-1.215])b(x,.971,.924,.053,.013,.006,clay,linen);
  for(let j=0;j<4;j++){
    const x=-1.417+j*.105;
    b(x,1.034,.798,.093,.137,.019,[paper,pink,mist,yellow][j],linen);
    b(x,1.087,.811,.061,.048,.009,teal,linen);
  }
  emit('cyl',-1.377,.909,1.048,.163,.223,.163,fern,china);
  emit('cyl',-1.377,1.13,1.048,.179,.029,.179,bronze,brass);
  b(-1.377,1.159,1.048,.079,.004,.019,ink);
  // Folding paper wraps in a little brass cup beside the honesty tin.
  emit('cyl',-1.132,.909,1.026,.131,.118,.131,bronze,brass);
  for(let j=0;j<3;j++)emit('cyl',-1.174+j*.042,1.025,1.026,.039,.135+.054*j,.039,j===1?pink:paper,linen);
  pot(1.194,.061,.931,.285,paper);
  b(-.114,2.434,1.249,2.735,.029,.029,teal);
  for(const q of [-1,1]){
    const x=q<0?-.933:.889;
    for(const dx of [-.088,.088])b(x+dx,1.936,1.249,.011,.513,.012,ink);
    emit('inPot',x,1.808,1.249,.243,.181,.243,q<0?rust:teal,china);
    emit('inArcRosette',x,1.976,1.249,.437,.325,.437,fern,8192|15,x);
    emit('inArcVine',x,1.492,1.343,.49,.491,.413,fern,8192|15,x);
  }
}
