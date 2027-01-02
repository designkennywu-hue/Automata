// Housing plans share service dimensions, and leave the surveyed path through
// the offset door clear. The plans use an unmirrored frame with the street
// toward +z and the workstation in the near right corner.
import {domestic,galley,washroom,sky,copper,cream,lemon,pine,sage,oat,blush,rose} from './domestic-kit.js';
import {wood,linen,metal,china,stone,brass,tile,shade,mist,honey,bronze,steel,
  walnut,ink,green,blue,rust,lamp,porcelain,paper} from './room-kit.js';

const {PI,sin,cos}=Math;
function livingRoom(f,S,D){
  const {b,emit,cyl,lit,mug,plant,mark}=D.frame(),{globe,pottery,chair}=D;
  const name=S.biome, F=S.flip;
  // Furniture views use the same mirrored frame as the kitchen and its aisle.
  function kitchen(x,z,a,colour,opts,cam){
    galley(D,x,z,a,colour,opts);
    const [u,v,y,turn,pitch,angle]=cam;
    f.special={...f.special,galley:[u*F,v,y,turn*F,pitch,angle]};
  }
  function teapoy(x,z,c,y,r){
    emit('inPetal',x,.049,z,r,y-.05,r*.818,c,china,.473);
    mug(x+.054,y,z-.021);
  }
  function compact(c,t,rail=false,tall=true){
    b(-2.398,.004,-.505,2.619,2.583,.206,shade(t,.7),stone);
    const view=tall?[-1.647,1.135,1.568,35,14,81]:[-.697,1.271,1.528,48,16,81];
    kitchen(-2.414,-.034,0,c,{tileColour:t,rail,tall},view);
  }
  // A shallow garden lot has no space for a separate kitchen wing.
  if(name==='city'||(name==='suburb'&&!(f.extra>2.885))){
    // Bench storage lifts to take a courier case. A folding drop-leaf top
    // uses the space between cooking and the courier hatch.
    compact(name==='city'?blue:sage,oat,false,true);
    b(-2.256,.003,1.757,2.704,.017,1.939,rose,linen);
    for(let j=-4;j<5;j++)b(-2.284,.021,1.753+j*.179,2.521,.004,j%2?.032:.014,j%2?copper:cream,linen);
    b(-3.348,.032,1.611,.848,.352,1.937,walnut);
    for(let q of [-1,1]){
      emit('inSeat',-3.354,.326,1.611+q*.478,.855,.173,.951,sky,linen);
      emit('inSeat',-3.697,.441,1.611+q*.478,.198,.551,.976,blue,linen);
      emit('inPillow',-3.507,.49,1.59+q*.557,.184,.356,.431,q===1?lemon:blush,linen,.095*q);
      b(-2.907,.07,1.611+q*.478,.039,.225,.813,honey);
      b(-2.874,.22,1.611+q*.478,.033,.026,.189,ink,metal);
    }
    b(-2.225,.665,1.588,.855,.054,1.161,honey);
    b(-2.049,.038,1.588,.057,.631,.542,ink,metal);
    b(-2.239,.023,1.588,.602,.048,.561,ink,metal);
    b(-2.565,.717,1.588,.021,.006,1.134,bronze,brass);
    emit('inDish',-2.317,.721,1.449,.322,.086,.327,cream,china);
    emit('inBread',-2.328,.746,1.462,.218,.09,.164,honey);
    mug(-2.252,.72,1.929,green);
    chair(-1.409,1.566,-PI*.44,.558,rose);
    globe(-2.263,1.543,2.064,.328);
    plant(-3.275,0,2.912,.681,rust);
    S.plan.inside=[.077,2.641,1.51,49,10,79];
    mark('drop-leaf table',-2.228,1.588,.721);
  }else if(name==='town'){
    // A display ledge with studio seconds, scalloped ceramic shades,
    // artisan table and a lowered plaster soffit over the range.
    compact(pine,cream,true,false);
    b(-2.398,2.511,-.219,2.749,.527,.752,oat,stone);
    for(const q of [-1,1])b(-2.393+q*1.29,2.365,1.267,.109,.676,3.619,walnut);
    b(-2.395,2.565,-.022,2.764,.113,.192,walnut);
    b(-3.603,.018,1.629,.481,.789,2.141,pine);
    b(-3.588,.793,1.629,.562,.063,2.202,honey);
    for(let j=0;j<4;j++){
      const z=.934+j*.475;
      b(-3.354,.126,z,.048,.547,.431,shade(pine,1.351));
      b(-3.32,.578,z,.058,.043,.067,bronze,brass);
      pottery(-3.575,.858,z,.18+j*.033,j%2?porcelain:rust,j===2);
    }
    const x=-2.164,z=1.806;
    cyl(x,.01,z,.562,.068,honey,wood);
    emit('inColumn',x,.068,z,.248,.646,.248,walnut);
    cyl(x,.682,z,1.17,.066,honey,wood);
    emit('inHoop',x,.704,z,1.194,.022,1.194,bronze,brass);
    // Seating wraps the street side, leaving the whole sink run accessible.
    for(const [a,cloth,glaze] of [[1.791,green,pine],[-.211,rust,rose]]){
      const place=D.frame(x,z,a);
      chair(x+.878*sin(a),z+.878*cos(a),a+PI,.649,cloth);
      place.emit('inDish',0,.751,.337,.278,.055,.278,cream,china);
      place.emit('inDish',0,.789,.337,.226,.084,.226,glaze,china);
      place.mug(-.313,.751,.189,green);
      place.b(.198,.751,.352,.023,.009,.172,bronze,brass);
    }
    pottery(x-.079,.749,z,.155,blue,true);
    globe(x,z,1.833,.352);emit('inShade',x,1.942,z,.58,.292,.58,copper,china);
    S.plan.inside=[.241,2.601,1.46,51,11,78];
    mark('breakfast setting',x,z,.752);
  }else if(name==='future'){
    // The garden room turns the cook line along the party wall. Its
    // upholstered reading nook faces a low pond-shaped tea table.
    b(-3.763,.026,1.047,.082,2.527,2.712,pine,tile);
    kitchen(-3.351,1.047,PI/2,pine,{tileColour:sage,rail:true,tall:false},[-1.137,1.925,1.631,63,15,77]);
    b(-1.737,.049,-.216,2.319,.474,.475,walnut);
    b(-1.737,.522,-.216,2.351,.052,.502,bronze,brass);
    for(let j=0;j<5;j++){
      const u=-2.622+.447*j;
      b(u,.084,-.404,.046,2.945,.055,honey);
      plant(u,.581,-.161,j%2?.519:.791,j%2?porcelain:green);
    }
    emit('inPetal',-1.768,.009,1.462,2.519,.022,2.96,sage,linen,1.107);
    for(let j=0;j<4;j++)emit('inHoop',-1.773,.034,1.412,1.271+j*.166,.007,1.271+j*.166,cream,linen);
    chair(-1.498,.726,.511,.886,rose);
    chair(-1.941,2.503,2.838,.777,lemon);
    teapoy(-1.713,1.635,porcelain,.394,.947);
    teapoy(-1.265,1.792,copper,.279,.602);
    plant(-3.253,0,2.747,1.062,blue);
    for(let j=0;j<3;j++)globe(-1.793+.276*cos(j*2.09),1.385+.276*sin(j*2.09),1.909+j*.271,.271);
    S.plan.inside=[.17,2.646,1.433,44,11,82];
    mark('tea service',-1.713,1.635,.395);
  }else if(name==='suburb'){
    // The separate kitchen occupies the rear garden wing beside the
    // original tool lockers. The lounge can take a family-size chaise.
    const z=-3.613-f.extra/2;
    kitchen(-2.431,z,PI/2,sage,{tileColour:cream},[.339,z+.557,1.491,72,13,77]);
    if(f.special?.gardenroom){
      plant(2.4,0,-4.219,.739,blue);
      mark('breakfast nook',-.888,-2.519-f.extra,.77);
    }else plant(-1.04,0,z-f.extra/2+.551,1.072,blue);
    b(-1.991,.003,z,1.141,.019,2.514,blush,linen);
    for(let i=-4;i<=4;i++)b(-1.991,.023,z+i*.247,1.084,.006,.049,cream,linen);
    b(-2.134,.009,1.471,3.412,.018,2.954,oat,linen);
    for(let j=0;j<15;j++){
      const x=-3.523+j%5*.676,v=.589+Math.floor(j/5)*.873;
      emit('inPetal',x,.029,v,.614,.008,.699,[blush,green,cream,copper,sky,lemon][(j*5+j%3)%6],linen,j*.774);
    }
    for(let j=0;j<3;j++){
      const x=-3.218+j*.878;
      emit('inSeat',x,.092,.381,.896,.341,1.024,sky,linen);
      emit('inSeat',x,.337,.421,.904,.188,.915,shade(sky,1.296),linen);
      emit('inSeat',x,.357,-.016,.934,.664,.314,sky,linen);
      emit('inPillow',x-.126,.527,.179,.441,.386,.221,[lemon,cream,rose][j],linen,j*.311);
    }
    emit('inSeat',-3.202,.117,1.393,.934,.378,1.04,sky,linen);
    for(let j=-4;j<=4;j++)b(-3.197+j*.099,.499,1.414,.097,.017,.566,j%2?cream:copper,linen);
    teapoy(-2.023,1.552,lemon,.416,1.291);
    teapoy(-1.611,2.115,rose,.288,.982);
    pottery(-2.247,.417,1.666,.154,pine,true);
    plant(-3.387,0,2.481,1.094,pine);
    b(-2.598,1.17,-.408,1.907,1.202,.057,walnut);
    b(-2.598,1.211,-.36,1.811,1.119,.053,cream,linen);
    for(let j=0;j<6;j++)b(-3.303+j*.278,1.262,-.319,.242,.297+.582*Math.abs(cos(.897*j)),.041,[rose,copper,blush,lemon,green,sky][j],linen);
    globe(-2.327,1.546,2.111,.438);
    S.plan.inside=[.204,2.684,1.359,50,10,79];
    mark('family lounge',-1.772,1.547,.415);
  }else{
    // Equipment service flat. A shallow rail separates personal effects
    // from the washable workbench and inspection mat.
    compact(steel,blue,false,true);
    b(-2.376,.001,1.639,2.358,.027,1.851,shade(blue,.69),tile);
    for(let q of [-1,1])b(-2.376+q*1.092,.031,1.639,.041,.008,1.749,lemon,linen);
    for(let q of [-1,1]){
      b(-3.538,.001,1.599+q*.814,.047,2.426,.065,steel,metal);
      b(-3.214,.025,1.599+q*.814,.716,.039,.124,ink,metal);
    }
    b(-3.493,1.085,1.599,.082,1.186,1.556,blue,metal);
    for(let j=-3;j<=3;j++){
      const v=1.622+j*.212;
      b(-3.432,1.281,v,.046,.638,.129,steel,metal);
      b(-3.396,1.568,v,.042,.272,.094,j%2?lemon:mist,metal);
    }
    b(-3.223,.084,1.588,.643,.721,1.608,walnut);
    b(-3.207,.802,1.588,.724,.062,1.707,steel,metal);
    b(-3.183,2.223,1.589,.746,.081,1.618,ink,metal);
    lit(-2.963,2.189,1.589,.053,.047,1.522);
    for(let j=0;j<3;j++)bottleFrame(j);
    function bottleFrame(j){
      const z=1.119+j*.476;
      cyl(-3.191,.864,z,.209,.379,j%2?pine:lemon,metal);
      cyl(-3.191,1.226,z,.117,.067,ink,metal);
      b(-3.105,.993,z,.043,.149,.132,cream,linen);
    }
    chair(-1.655,1.361,-1.887,.758,copper);
    teapoy(-1.858,2.019,walnut,.449,.781);
    globe(-1.815,1.89,2.03,.264);
    S.plan.inside=[.22,2.603,1.496,49,11,79];
    mark('tool sanitising bench',-3.223,1.588,.864);
  }
}

function sleeping(f,S,D){
  const {biome:n}=S,{b,emit,lit,plant,mark}=D.frame();
  const city=n==='city',tower=n==='towers',family=n==='suburb',town=n==='town';
  const h=city?.57:tower?.241:town?.362:family?.257:.103;
  const width=city?1.114:tower?1.058:family?1.791:1.508;
  const quilt=city?rose:town?copper:tower?blue:family?sky:sage;
  const x=town?-2.275:-2.511,z=tower?-2.752:city?-2.319:-2.084;
  const bed=D.frame(x,z,town?0:PI*.5);
  bed.b(0,.028,0,width+.122,h-.027,2.086,city?walnut:honey);
  bed.emit('inSeat',0,h,0,width,.232,2.067,paper,linen);
  bed.emit('inPillow',0,h+.212,.226,width+.058,.146,1.617,quilt,linen);
  bed.b(0,h+.356,-.527,width+.039,.031,.168,cream,linen);
  bed.b(0,.082,-1.056,width+.133,h+.56,.124,tower?blue:walnut);
  for(let q of width>1.4?[-1,1]:[0])
    bed.emit('inPillow',q*.349,h+.209,-.762,.699,.161,.431,cream,linen,.036*q);
  for(let i=0;i<6;i++)bed.b(0,h+.358,.52+.054*i,width+.039,.027,.051,i%2?cream:shade(quilt,.679),linen);
  mark('sleeping area',x,z,h+.381);
  if(city){
    // Raised boxed bed with front-facing drawers and a retractable curtain.
    for(const q of [-1,1]){
      b(-1.445,.071,z+q*.261,.082,.451,.501,honey);
      b(-1.391,.357,z+q*.261,.042,.039,.179,bronze,brass);
      b(-2.529,.062,z+q*.638,2.401,.486,.084,walnut);
      b(-2.529,2.193,z+q*.638,2.396,.178,.127,walnut);
      b(-1.398,.055,z+q*.638,.109,2.152,.112,walnut);
    }
    b(-2.529,2.312,z,2.389,.142,width+.24,honey);
    b(-1.352,2.203,z,.036,.046,width+.161,ink,metal);
    emit('inDrape',-1.35,.567,z-.421,.361,1.656,.131,blush,linen,PI*.5);
    lit(-2.538,2.156,z-.591,1.803,.045,.024);
    for(let j=0;j<5;j++)b(-3.111+j*.22,.058,-1.228,.204,.717,.456,j%2?walnut:honey);
    b(-2.677,.767,-1.223,1.222,.066,.487,walnut);
    D.pottery(-2.674,.839,-1.231,.153,pine,true);
    D.globe(-1.678,-1.291,1.832,.237);
  }else if(town){
    for(let q of [-1,1]){
      const u=x+q*1.098;
      b(u,.048,-2.859,.481,.523,.592,walnut);
      b(u,.579,-2.859,.523,.042,.648,honey);
      D.pottery(u,.625,-2.881,.239,q===1?rose:blue);
      D.globe(u,-2.87,1.783,.249);
    }
    emit('inArch',x,1.26,-3.208,2.379,1.326,.142,honey);
    for(let j=0;j<5;j++)b(x-.56+.279*j,1.323,-3.276,.222,.672-.104*Math.abs(j-2),.077,j%2?pine:rust,tile);
    b(-2.352,.012,-1.024,2.806,.023,.348,green,linen);
  }else if(family){
    b(-2.532,1.172,-3.291,2.655,1.248,.124,walnut);
    for(let i=-4;i<=4;i++){
      const y=.791+cos(.744*i)*.218;
      b(-2.544+i*.282,1.266,-3.201,.251,y,.077,[cream,blush,oat][Math.abs(i)%3],linen);
    }
    D.globe(-1.483,-2.81,1.796,.331);
    b(-1.125,.047,-2.822,.473,.462,.648,honey);
    D.pottery(-1.159,.519,-2.756,.23,green,true);
  }else if(tower){
    for(let j=0;j<4;j++){
      const u=-3.415+.538*j;
      b(u,1.481,-3.108,.516,1.001,.479,steel,metal);
      b(u,1.535,-2.854,.472,.873,.051,blue,metal);
      b(u,1.807,-2.803,.169,.027,.048,bronze,brass);
    }
    lit(-2.601,1.435,-2.964,2.092,.038,.077);
    b(-2.677,.031,-1.118,2.163,.632,.469,walnut);
    emit('inSeat',-2.688,.657,-1.121,2.136,.112,.487,blush,linen);
    for(let i=0;i<4;i++)emit('inPillow',-3.244,.743+i*.076,-1.121,.532,.079,.337,i%2?sky:cream,linen);
  }else{
    // Slatted platform and open lattice with trailing plants.
    for(let j=0;j<13;j++)b(-3.722+j*.196,.134,-3.182,.053,2.708,.079,honey);
    for(const q of [-1,1]){
      b(-2.448,1.616+q*.502,-3.122,2.652,.056,.199,walnut);
      plant(-2.543+q*.619,1.672+q*.502,-3.074,.483,q===1?pine:cream);
    }
    D.globe(-1.213,-2.289,1.882,.352);
    plant(-1.071,0,-2.808,.811,pine);
  }
  if(!f.extra){
    b(.017,1.194,-3.297,1.199,.959,.07,walnut);
    b(.017,1.231,-3.24,1.109,.874,.047,quilt,linen);
    emit('ring',.019,1.366,-3.179,.628,.628,.071,bronze,brass);
    b(.017,.811,-3.142,1.238,.052,.419,honey);
    D.pottery(.027,.868,-3.132,.19,blue);
    lit(.034,2.236,-3.164,1.162,.033,.063);
  }
  S.plan.rear=[S.plan.gate-.031,-1.941,1.359,84,9,66];
}

function rearWing(f,S,D){
  if(!f.extra)return;
  const {b,cyl,lit,emit,mark,bottle,plant}=D.frame();
  const back=-3.6-f.extra+.477,mid=-3.6-f.extra*.5;
  if(S.biome==='suburb'){
    lit(-1.784,2.619,mid,.138,.067,2.233,paper);
    b(-1.784,2.682,mid,.149,S.H-2.682,2.25,ink,metal);
    b(2.699,1.175,mid+.207,.094,1.119,1.64,honey);
    for(let j=0;j<5;j++)b(2.581,1.319,mid+.207+(j-2)*.284,.146,.771,.179,j%2?green:steel,metal);
    return;
  }
  const utility=S.biome==='towers';
  // Side by side machines at the laundry, one under the drafting table in
  // a rental. Counter and basket are accessible from the central aisle.
  for(let i=0;i<(utility?2:1);i++){
    const x=-2.087+i*.667;
    b(x,.014,back,.638,.861,.588,paper,metal);
    b(x,.127,back+.313,.59,.608,.046,steel,metal);
    emit('ring',x,.184,back+.372,.491,.493,.076,ink,metal);
    emit('inPillow',x,.218,back+.351,.412,.414,.039,blue,china);
    lit(x-.142,.752,back+.304,.191,.071,.03,blue,2.331);
    b(x+.184,.741,back+.305,.082,.086,.035,ink,metal);
    mark(i?'dryer':'washer',x,back+.336,.427);
  }
  b(-1.641,.882,back,1.91,.064,.71,honey);
  b(-.759,.004,back,.081,.884,.676,walnut);
  b(-1.638,1.619,back-.089,1.899,.06,.482,walnut);
  for(let j=0;j<6;j++)bottle(-2.392+j*.287,1.682,back-.086,j%2?green:rust,.761);
  lit(-1.656,1.574,back+.108,1.794,.049,.033);
  b(-.977,.947,back,.48,.229,.449,steel,metal);
  for(let j=0;j<4;j++)emit('inPillow',-.98,1.143+j*.065,back,.426,.078,.455,j%2?blush:cream,linen);
  if(utility){
    for(let j=0;j<3;j++){
      const x=.996+j*.628;
      b(x,.032,back,.604,2.031,.509,steel,metal);
      for(let k=0;k<3;k++){
        b(x,.112+k*.643,back+.265,.557,.598,.046,blue,metal);
        lit(x+.197,.553+k*.643,back+.29,.058,.026,.029,k===1?green:lamp);
      }
    }
    mark('supply lockers',1.615,back+.294,1.17);
    b(1.689,.144,mid+.341,.956,.282,.771,ink,metal);
    for(let j=0;j<3;j++)cyl(1.411+j*.273,.276,mid+.342,.233,.383,j%2?lemon:sky,china);
    for(let q of [-1,1])for(let r of [-1,1])cyl(1.692+q*.373,.012,mid+.346+r*.27,.117,.14,steel);
  }else{
    b(1.683,.767,back,1.873,.078,.784,honey);
    for(const q of [-1,1])b(1.681+q*.821,.024,back,.064,.751,.541,ink,metal);
    b(1.686,1.167,back-.271,1.858,.984,.084,blue,linen);
    for(let j=0;j<4;j++)b(1.09+j*.376,1.419,back-.218,.287,.382,.066,j%2?paper:blush,linen,.111*j);
    b(1.46,.851,back,.538,.042,.398,green,linen,.174);
    D.chair(1.476,back+.791,PI+.066,.584,blush);
    plant(2.304,.847,back,.813,green);
    mark('drafting desk',1.46,back,.895);
  }
  D.globe(.126,mid,2.314,.381);
}

export function residence(f,S,K){
  const D=domestic(f,S,K);
  livingRoom(f,S,D);
  sleeping(f,S,D);
  washroom(f,S,D,{city:sky,town:sage,towers:steel,suburb:blush,future:pine}[S.biome]||oat);
  rearWing(f,S,D);
  D.frame().lit(0,S.H-.211,3.051,2.479,.049,.139,lamp,2.194);
}
