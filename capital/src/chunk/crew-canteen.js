// Day shift canteen. A 24 ft clear-span modular hut with six 6 ft bays.
// Local v points toward the apron. See chunk/audit/crew-canteen.md.
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,wood,metal,stone,tile,linen,brass,china,shade,steel,bronze,ink,
        paper,porcelain,walnut,mist,honey,lamp} from './room-kit.js';
import {stand} from './crew-stand.js';
const {PI,sin,cos,sqrt}=Math;
const bay=1.8288,r=2*bay,depth=6*bay,front=3.6,back=front-depth,mid=(front+back)/2,
      spring=.376, zinc=[.272,.312,.287],jet=[.082,.122,.115],celadon=[.315,.433,.366],
      cream=[.663,.609,.467],seal=[.071,.046,.038],regal=[.026,.139,.134],
      ochre=[.867,.411,.037],auburn=[.431,.076,.031],board=[.037,.053,.047];

// Full arched inner liner, separate weather skin, folded sheet ridges,
// rolled steel ribs, and shaped infill over the end doors and windows.
// The hull is continuous at all distances. Narrow folds stop at 65 m.
function shapes(){
  if(MESH.inMessShell)return;
  const count=36;
  const pt=(a,s,v)=>[.5*cos(a)*s,sin(a)*s,v];
  function ring(key,profile){
    const F=[];
    for(let i=0;i<count;i++){
      const a=i*PI/count,b=(i+1)*PI/count;
      for(let t=1;t<profile.length;t++){
        const [p,z]=profile[t-1],[q,w]=profile[t];
        const n=[cos((a+b)/2)*(z-w),sin((a+b)/2)*(z-w),q-p];
        quad(F,[pt(a,p,z),pt(b,p,z),pt(b,q,w),pt(a,q,w)],n);
      }
    }
    lay(key,F);
  }
  ring('inMessShell',[[.97,.5],[1,.5],[1,-.5],[.97,-.5],[.97,.5]]);
  ring('inMessRib',[[.954,.5],[1,.5],[1,-.5],[.954,-.5],[.954,.5]]);
  ring('inMessFold',[[.993,.5],[1,.14],[1,-.14],[.993,-.5]]);
  // Fit the infill to the shell. Leave three actual openings rather
  // than painting a door and two windows on the face of a solid mesh.
  const F=[];
  for(let i=0;i<64;i++){
    const a=i/32-1,b=(i+1)/32-1,d=Math.abs((a+b)/2);
    const low=d<.3125?2.47:d>=.375&&d<.71875?2.323:spring;
    const P=(x,s,base=false)=>[x*.5,((base?low-spring:r*.986*sqrt(1-x*x))/r),s];
    for(const s of [-.5,.5]){
      const A=P(a,s,true),B=P(b,s,true),C=P(b,s),D=P(a,s);
      // An end wedge has three distinct corners. Share the last point
      // so lay emits one triangle even on the reversed end of the hut.
      const corners=a===-1?[A,B,C,C]:b===1?[A,B,D,D]:[A,B,C,D];
      quad(F,corners,[0,0,s]);
    }
    if(low>spring)quad(F,[P(a,-.5,true),P(b,-.5,true),P(b,.5,true),P(a,.5,true)],[0,-1,0]);
  }
  lay('inMessHeader',F);
  const handle=[];
  tube(handle,[[0,.025,-.421],[0,.054,.211],[0,.138,.416],[0,.563,.443],[0,.761,.4],[0,.928,.148],[0,.952,-.335]],.058,7);
  lay('inUrnHandle',handle);
}

function roof(K){
  const {emit,b,cyl}=K;
  shapes();
  emit('inMessShell',0,spring,mid,2*r,r,depth,zinc,metal|192,0,.42,729);
  // Sixty-six shallow corrugations are grouped in the same draw.
  for(let j=0;j<66;j++)
    emit('inMessFold',0,spring,front-depth*(j+.5)/66,2*r+.042,r+.021,.099,
      shade(zinc,.918+.086*cos(.7*j)),metal,0,.22,65);
  for(let i=0;i<=6;i++){
    const z=front-i*bay;
    emit('inMessRib',0,spring,z,2*r+.079,r+.0395,.163,jet,metal,0,.24,384);
    emit('inMessRib',0,spring,z,2*r-.17,r-.085,.093,regal,metal,0,.39,211);
    for(const s of [-1,1]){
      b(s*(r-.107),-.081,z,.326,.529,.232,jet,metal);
      b(s*(r-.107),.325,z,.403,.068,.244,steel,metal);
    }
  }
  for(let i=1;i<12;i++){
    const a=PI*i/12;
    b(3.389*cos(a),spring+3.389*sin(a)-.043,mid,.088,.092,depth-.209,jet,metal);
  }
  // Hood discharge sits over the hot side, a second cowl over washing.
  for(const [u,v] of [[2.07,-2.853],[-1.68,-6.652]]){
    const y=spring+sqrt(r*r-u*u);
    cyl(u,2.184,v,.297,y-1.327,steel);
    cyl(u,y+.167,v,.385,.073,jet);
    cyl(u,y+.675,v,.344,.042,jet);
    cyl(u,y+.811,v,.513,.084,zinc);
    cyl(u,y+.89,v,.582,.082,steel);
  }
}

function ends(K){
  const {b,emit,lit}=K;
  for(const [v,s] of [[front,1],[back,-1]]){
    emit('inMessHeader',0,spring,v,2*r,r,.196,cream,stone,0,.085,480);
    for(const sign of [-1,1]){
      // Openable metal casement, cast sill, slatted end boards.
      const u=sign*2.00025;
      b(sign*2.387,-.044,v,2.475,.424,.22,jet,stone);
      b(u,.369,v,1.2573,.57,.204,regal,wood);
      b(u,.864,v+s*.024,1.486,.091,.397,honey,wood);
      for(const a of [-1,0,1])
        b(u+.631*a,.936,v,a?.087:.046,1.391,.237,jet,metal);
      for(const y of [.951,1.839,2.285])b(u,y,v,1.277,.061,.25,jet,metal);
      for(const a of [-1,1]){
        b(u+a*.317,.98,v+s*.081,.026,1.286,.042,steel,metal);
        b(u+a*.317,1.018,v+s*.149,.092,.038,.063,bronze,brass);
      }
      for(let j=0;j<6;j++){
        const x=2.731+.134*j,h=sqrt((r*.973)**2-x*x);
        b(sign*x,spring,v+s*.102,.116,h,.056,shade(celadon,1.088-.063*(j%3)),wood);
      }
      b(sign*1.119,.002,v,.129,2.546,.316,regal,metal);
      b(sign*1.128,.011,v,.199,.274,.364,zinc,metal);
      for(const y of [.459,1.991])b(sign*1.124,y,v+.167,.161,.137,.036,bronze,brass);
    }
    b(0,2.416,v,2.396,.144,.328,jet,metal);
    // Rain baffle above the header.
    b(0,3.179,v+s*.081,1.056,.424,.132,ink,metal);
    for(let i=0;i<5;i++)b(0,3.211+.077*i,v+s*.163,1.114,.034,.121,steel,metal);
  }
  // Rear hatch faces the service side, independent of the counter aisle.
  b(0,0,back,2.221,1.021,.193,regal,wood);
  b(0,1.015,back,2.396,.063,.672,honey,wood);
  b(0,2.013,back,2.22,.43,.151,jet,metal);
  for(let i=0;i<6;i++)b(0,2.041+i*.062,back-.103,2.122,.031,.07,steel,metal);
  for(const s of [-1,1])b(1.037*s,1.045,back,.081,1.356,.173,mist,metal);
  b(0,2.018,back-.153,2.25,.075,.128,ochre,metal);
  lit(0,2.309,back+.107,1.749,.051,.088,lamp,2.44);
  // Freight is checked in here, clear of the tray queue and public ramp.
  b(0,1.021,back-.481,2.118,.056,.296,steel,metal);
  b(0,1.001,back-.632,2.157,.061,.029,ochre,metal);
  for(const s of [-1,1]){
    b(s*.801,.637,back-.138,.052,.431,.088,jet,metal);
    b(s*.801,.973,back-.371,.063,.052,.491,jet,metal);
    for(let j=0;j<4;j++)b(s*.801,.676+j*.077,back-.214-j*.088,.04,.095,.103,steel,metal);
  }
  // Dispatch crate and manifest. A clear central opening is retained.
  b(1.578,-.164,back-.439,.691,.882,.578,zinc,metal);
  b(1.578,.711,back-.439,.727,.073,.603,jet,metal);
  for(let j=0;j<2;j++){
    const y=.784+j*.31;
    b(1.578,y,back-.439,.62,.302,.486,honey,wood);
    for(const u of [1.383,1.773])b(u,y,back-.439,.028,.31,.507,regal,metal);
    b(1.578,y+.056,back-.692,.247,.162,.016,paper,linen);
    for(let k=0;k<3;k++)b(1.56,y+.092+k*.042,back-.704,.151-.026*k,.011,.008,ink,metal);
  }
  // A shallow wind baffle flanks each side of the entrance.
  for(const s of [-1,1]){
    const x=s*1.227;
    b(x,.012,4.154,.102,2.509,1.12,regal,metal);
    for(let i=0;i<6;i++)b(x,.019,3.671+.194*i,.153,2.501,.121,jet,metal);
    for(const y of [.129,1.472,1.679,1.903])b(x,y,4.691,.187,.063,.063,ochre,metal);
    b(x,-.177,4.626,.29,.283,.332,steel,stone);
    b(s*1.912,2.473,front+.146,.271,.118,.176,jet,metal);
    lit(s*1.912,2.446,front+.254,.205,.091,.102,lamp,2.4);
  }
  b(0,2.492,4.177,2.922,.154,1.384,zinc,metal);
  b(0,2.487,4.878,2.953,.167,.058,ochre,metal);
  for(const s of [-1,1])b(s*1.077,2.623,4.686,.077,.507,.089,bronze,brass);
  b(0,2.666,4.799,2.408,.548,.154,regal,metal);
  K.plaque(0,2.679,4.886,1.951,22,paper);
  lit(0,2.441,4.4,.938,.052,.133,lamp,2.76);
}

// A continuous floor carries both routes. The 1.86 m serving aisle stays
// free when the crew benches are in use. Edge bands follow frame positions.
function slab(K){
  const {b,emit}=K;
  b(0,-.304,mid,7.42,.272,depth+.231,steel,stone);
  b(0,-.032,mid,7.312,.032,depth+.054,jet,tile|64);
  b(0,.001,mid,1.96,.009,depth-.118,[.342,.287,.194],tile|128);
  for(const q of [-1,1]){
    b(q*1.011,.001,mid,.062,.009,depth-.118,ochre,metal);
    b(q*(r-.016),-.072,mid,.211,.448,depth+.143,jet,metal);
    b(q*(r+.074),.241,mid,.069,.132,depth+.171,steel,metal);
    for(let j=0;j<6;j++){
      const z=front-(j+.5)*bay;
      b(q*2.297,0,z,2.485,.011,bay-.011,shade(celadon,j%2?.64:.764),tile|192);
      b(q*3.55,.174,z,.242,.304,bay-.316,regal,wood);
    }
  }
  // Paint follows the turn off the apron. Break at the trolley crossing.
  for(const v of [5.231,4.066])for(let j=0;j<9;j++)
    b(-4.571-j*.736,-.167,v,.481,.007,.082,cream,metal);
  for(let j=0;j<16;j++)b(-8.393,-.167,3.411-j*.733,.092,.007,.419,ochre,metal);
  emit('inRamp',0,-.179,4.532,2.145,.188,1.842,zinc,metal);
  for(const q of [-1,1]){
    b(1.085*q,-.178,5.995,.063,.017,2.552,ochre,metal);
    b(1.083*q,-.183,5.316,.211,.113,.206,jet,metal);
    for(let j=0;j<3;j++)b(q*(1.326+j*.621),-.178,5.391,.361,.017,.086,cream,metal);
  }
}

// Communal benches have steel shoes tied together in pairs. The crew log
// sits open by the aisle. Only the middle table is laid for two.
function dining(f,K){
  const {b,cyl,emit,mug,roll}=K;
  const x=-2.061;
  for(let j=0;j<3;j++){
    const z=1.962-j*2.371;
    const top=j===1?honey:[.399,.213,.117];
    for(const s of [-1,1]){
      const u=x+.603*s;
      b(u,.011,z,.095,.081,1.676,jet,metal);
      b(u,.079,z,.074,.621,.082,steel,metal);
      b(u,.659,z,.098,.069,.675,jet,metal);
      for(const q of [-1,1])b(u,.064,z+.736*q,.069,.346,.071,steel,metal);
      const v=z+s*.731;
      b(x,.382,v,1.531,.058,.344,walnut,wood);
      emit('inSeat',x,.434,v,1.564,.057,.353,s===1&&j===1?auburn:regal,linen);
      b(x,.399,v+s*.156,1.561,.042,.049,seal,metal);
      b(x+.715*s,.052,z,.05,.031,.544,ochre,metal);
    }
    b(x,.633,z,1.342,.088,.571,walnut,wood);
    b(x,.711,z,1.641,.056,.776,top,wood);
    b(x,.765,z,1.626,.012,.757,cream,stone);
    // Trays, shallow enamel bowls, bread rolls and flatware.
    for(const q of [-1,1]){
      if(j===0&&q>0 || j===2&&q>0)continue;
      const u=x+.375*q,v=z+.141*q;
      b(u,.777,v,.518,.024,.363,jet,metal);
      b(u,.799,v,.484,.007,.335,steel,metal);
      emit('inDish',u-.019,.806,v,.234,.057,.234,porcelain,china);
      cyl(u-.019,.823,v,.184,.016,j===1?auburn:[.647,.371,.123],china);
      b(u-.181,.806,v,.018,.013,.219,mist,metal);
      emit('inBread',u+.154,.806,v,.109,.077,.144,honey,linen,.39);
      mug(u,.777,z-.199*q,q>0?regal:paper);
    }
    if(j===2){
      const u=x+.384;
      b(u,.777,z,.454,.027,.292,auburn,linen);
      for(const s of [-1,1]){
        b(u+s*.106,.803,z,.204,.012,.271,paper,linen);
        b(u+s*.106,.815,z+.089,.173,.002,.019,regal,linen);
        for(let i=0;i<7;i++)b(u+s*.106,.815,z+.042-i*.023,.133+.014*cos(i),.002,.005,ink,linen);
      }
      b(u,.81,z,.006,.007,.273,seal,linen);
      b(u,.777,z-.191,.174,.011,.012,bronze,brass,-.18);
      mug(u+.184,.777,z+.251,regal);
    }
    cyl(x,.777,z,.087,.156,mist);
    for(let i=0;i<4;i++)b(x-.028+.018*i,.898,z+.019*cos(i),.009,.063+.077*roll(),.017,paper,metal);
    f.mark('trestle '+(j+1),x,z,.778);
  }
  // Shift rota. Posting clips and coloured magnets sit on the room side.
  b(-3.16,1.017,.221,.082,1.054,2.861,walnut,wood);
  b(-3.11,1.077,.221,.024,.948,2.767,board,metal);
  for(let j=0;j<5;j++){
    const v=-.858+j*.538,y=1.231+.061*Math.cos(5*j);
    b(-3.092,y,v,.014,.594,.421,j===1?ochre:cream,linen);
    b(-3.08,y+.482,v,.012,.066,.309,regal,linen);
    b(-3.07,y+.562,v,.027,.069,.079,auburn,metal);
    for(let i=0;i<6;i++)b(-3.079,y+.094+i*.056,v,.011,.018,.222+.1*roll(),ink,linen);
  }
  // Low wainscot and a long boot rail follow the curve below elbow depth.
  for(const q of [-1,1]){
    b(3.343*q,.364,mid,.136,1.218,depth-.263,regal,wood);
    b(3.287*q,1.572,mid,.17,.079,depth-.247,honey,wood);
    for(let j=0;j<18;j++){
      const v=front-.3048-j*.6096;
      b(3.263*q,.399,v,.044,1.162,.044,jet,metal);
    }
  }
}
function beverage(f,K,x,z,j){
  const {b,emit,cyl,mug}=K,c=j?regal:steel;
  for(const d of [-1,1])b(x+d*.181,.957,z,.052,.155,.31,ink,metal);
  cyl(x,1.07,z,.469,.057,ink,metal);
  cyl(x,1.123,z,.451,.511,c);
  for(const y of [1.158,1.556])cyl(x,y,z,.464,.039,mist);
  cyl(x,1.625,z,.477,.043,steel);
  emit('inStool',x,1.662,z,.469,.063,.469,mist,metal);
  cyl(x,1.714,z,.075,.051,ink);
  for(const s of [-1,1])
    emit('inUrnHandle',x,1.31,z+s*.23,.159,.213,.148,seal,metal,s<0?PI:0);
  b(x-.225,1.327,z,.026,.135,.19,cream,linen);
  for(let i=0;i<3;i++)b(x-.241,1.355+i*.036,z,.011,.013,.103-.018*i,ink,metal);
  b(x-.245,1.203,z,.193,.044,.052,steel,metal);
  cyl(x-.321,1.142,z,.037,.101,ink);
  cyl(x-.317,1.235,z,.035,.102,steel);
  b(x-.317,1.325,z,.046,.035,.163,j?auburn:jet,metal);
  b(x-.334,.959,z,.166,.02,.334,ink,metal);
  mug(x-.334,.979,z,paper);
  f.mark(j?'coffee urn':'tea urn',x-.321,z,1.203);
}
function counter(f,K){
  const {b,cyl,emit,mug,lit,roll}=K;
  // Continuous serving table, facing the main aisle. The open end allows
  // staff to reach warming cabinets from either side of the return.
  b(1.754,.011,-2.176,.693,.118,8.127,ink,metal);
  b(1.754,.118,-2.176,.829,.756,8.221,celadon,wood);
  b(1.749,.853,-2.176,.922,.104,8.294,cream,stone);
  b(1.283,.851,-2.176,.046,.097,8.296,honey,wood);
  for(let i=0;i<18;i++){
    const z=1.698-.453*i;
    b(1.321,.179,z,.049,.592,.42,i%4?regal:shade(regal,.85),wood);
    b(1.181,.704,z,.371,.041,.035,jet,metal);
  }
  for(const x of [1.061,1.199])b(x,.73,-2.135,.027,.033,8.156,mist,metal);
  for(let i=0;i<5;i++){
    b(1.658,.957+i*.034,1.475,.587,.027,.646,i===4?ochre:jet,metal);
    b(1.358,.972+i*.034,1.464,.038,.026,.653,zinc,metal);
  }
  f.mark('tray rail',1.196,1.565,.761);
  // Covered pass. Sneeze guard supported by a continuous line of uprights.
  for(let i=0;i<5;i++){
    const v=.97-i*1.23;
    b(1.374,.956,v,.048,1.013,.053,zinc,metal);
    b(2.147,.956,v,.058,1.013,.053,zinc,metal);
  }
  b(1.737,1.938,-1.491,1.035,.079,5.007,regal,metal);
  b(1.254,1.833,-1.491,.101,.169,5.012,celadon,metal);
  lit(1.703,1.915,-1.482,.112,.028,4.834,[.956,.843,.665],1.662);
  for(let i=0;i<4;i++){
    const v=.356-i*1.23;
    b(1.782,.962,v,.621,.113,1.128,steel,metal);
    b(1.777,1.059,v,.662,.033,1.164,mist,metal);
    for(let j=0;j<2;j++){
      const z=v+(j-.5)*.559;
      b(1.774,1.087,z,.592,.021,.514,jet,metal);
      for(let n=0;n<6;n++){
        const x=1.594+.187*(n%3),u=z-.126+.241*Math.floor(n/3);
        emit(i===0?'inBread':'inFruit',x,1.099,u,.142,.093+roll()*.046,.185,
          [honey,[.365,.077,.031],[.184,.317,.078],[.609,.401,.149]][i],linen,roll()*.36);
      }
    }
    b(1.329,1.112,v,.024,.134,.378,cream,linen);
    for(let n=0;n<3;n++)b(1.312,1.134+n*.028,v,.011,.011,.275-.027*n,ink,metal);
  }
  f.mark('breakfast service',1.338,-.882,1.108);
  beverage(f,K,1.729,-5.27,0);beverage(f,K,1.729,-4.511,1);
  b(1.947,2.006,-2.853,.754,.108,1.384,steel,metal);
  b(2.031,2.102,-2.853,.55,.119,.691,zinc,metal);
  // The order rail and cup shelf face into the room at serving height.
  for(let j=0;j<5;j++){
    const v=1.196-j*1.719;
    b(3.177,1.23,v,.347,.063,1.574,walnut,wood);
    for(let i=0;i<5;i++)mug(3.158,1.296,v-.591+.297*i,i%3?paper:regal);
    b(2.992,1.661,v,.064,.746,1.429,board,metal);
    for(let i=0;i<6;i++){
      b(2.956,1.738+.102*i,v-.127,.011,.027,.59+.254*roll(),i?paper:ochre,linen);
      b(2.954,1.738+.102*i,v+.496,.012,.029,.158,cream,linen);
    }
    // Small brackets connect the menu rail to the arch liner.
    for(const s of [-1,1])b(3.099,1.593,v+s*.612,.237,.144,.05,steel,metal);
  }
}

function returns(f,K){
  const {b,cyl,mug,emit,lit}=K;
  // A return rail on the opposite wall, used trays on the right, clean
  // plates stacked against the backsplash below the extractor.
  K.counter(-2.161,-6.648,2.021,.788,.886,regal,steel);
  for(const sign of [-1,1]){
    const x=-2.163+sign*.461;
    b(x,.886,-6.651,.769,.102,.583,ink,metal);
    for(const s of [-1,1]){
      b(x+s*.37,.886,-6.65,.045,.146,.631,mist,metal);
      b(x,.886,-6.65+s*.297,.708,.146,.036,mist,metal);
    }
    cyl(x,.893,-7,.044,.541,mist);
    b(x,1.426,-6.863,.043,.045,.321,mist,metal);
    cyl(x,1.362,-6.71,.046,.102,steel);
  }
  b(-2.112,1.74,-7.142,1.842,.048,.334,honey,wood);
  for(let i=0;i<5;i++){
    const u=-2.833+i*.354;
    for(let n=0;n<4+i%3;n++)emit('inDish',u,1.79+.031*n,-7.11,.25,.051,.25,paper,china);
  }
  b(-1.975,2.168,-6.719,1.729,.177,.943,zinc,metal);
  for(let j=-2;j<=2;j++)b(-1.99,.012,-5.217+.344*j,1.33,.023,.04,ink,metal);
  b(-2.349,.098,-4.868,.956,.731,1.499,regal,metal);
  b(-2.349,.826,-4.868,1.14,.066,1.517,steel,metal);
  for(let i=0;i<2;i++){
    const z=-4.553-.674*i;
    b(-2.4,.894,z,.842,.039,.525,jet,metal);
    emit('inDish',-2.452,.934,z,.354,.059,.354,paper,china);
    for(let j=-1;j<=1;j++)emit('inFruit',-2.43+.082*j,.947,z+.067*j,.06,.04,.064,honey,linen);
    mug(-2.132,.933,z-.109,regal);
  }
  b(-2.368,1.176,-5.692,1.484,.322,.119,regal,metal);
  b(-2.775,.023,-5.697,.089,1.208,.083,jet,metal);
  K.plaque(-2.367,1.203,-5.616,1.022,21,paper);
  f.mark('tray return',-1.893,-4.755,.894);
  f.mark('wash trough',-1.698,-6.65,.978);
  f.mark('rear service hatch',0,back,1.084);
  // Dispatch shelves and covered provision box at the service hatch.
  for(let j=0;j<2;j++){
    const u=1.487+.649*j;
    b(u,.018,-6.863,.578,.908,.663,regal,metal);
    b(u,.904,-6.863,.595,.076,.678,zinc,metal);
    for(let k=0;k<2+j;k++){
      b(u,.977+.286*k,-6.853,.546,.266,.576,shade(honey,.697+.092*k),wood);
      b(u,1.221+.286*k,-6.853,.568,.041,.6,walnut,wood);
      b(u,1.054+.286*k,-6.561,.246,.104,.012,paper,linen);
    }
  }
  for(const z of [2.073,-.709,-3.51,-6.083]){
    for(const s of [-1,1])cyl(.61*s,2.668,z,.029,1.113,jet);
    b(0,2.62,z,1.786,.154,.286,regal,metal);
    lit(0,2.589,z,1.676,.044,.182,[1,.787,.509],2.78);
    for(const s of [-1,1])b(s*.764,2.556,z,.049,.157,.307,steel,metal);
  }
}

export function crewCanteen(w,batches,start){
  if(w.crewCanteen)return start;
  const f=frame(364,330.129,6280.9,PI);
  const S={biome:'wall',type:'canteen',frontEdge:front,H:r+spring,
    accent:regal,offset:0,variant:1,flip:1,wall:cream};
  Object.assign(f,{type:S.type,title:'Crew Mess · West apron',layout:'Dining hall and hot counter',
    keys:['messdoor','shiftmeal','teaurn'],looks:[],
    volume:{w:2*r,d:depth,center:mid,back,H:S.H},
    route:[[0,7.86],[0,3.48],[0,1.06],[0,-1.678],[0,-3.377],[.107,-4.757],[.107,-5.437]]});
  register(f,'wall',f.title,S);
  f.property.note='Crew canteen · meals, tea and tray return';
  f.property.footprint={width:2*r,depth,storeys:1};
  f.property.rearAccess=f.at(0,back);
  const K=kit(f,93,S);
  slab(K);roof(K);ends(K);dining(f,K);counter(f,K);returns(f,K);
  for(const v of [2.073,-.709,-3.51,-6.083])
    K.point(0,2.543,v,4.536,v<-5?[.834,.932,1]:[1,.752,.456],2.336);
  f.lights=new Float32Array(K.lamps);
  const views={
    messdoor:[0,7.86,1.65,0,-5,73],shiftmeal:[.02,3.079,1.65,-4,1,83],
    teaurn:[.107,-5.437,1.65,-82,9,82],breakfastline:[-1.193,-1.68,1.56,-57,7,78],
    trestles:[.125,-3.084,1.52,142,10,79],messapron:[-10.45,13.21,2.63,-36,-3,59],
    crewroof:[7.219,11.86,11.186,25,30,61],crewreturn:[.1,-4.628,1.556,27,10,80],
    messhatch:[-2.621,-10.83,1.708,-144,5,70]
  };
  const labels={breakfastline:'Serving line',trestles:'Bench tables',messapron:'Apron approach',
    crewroof:'Curved roof',crewreturn:'Tray return',messhatch:'Supply hatch'};
  for(const [key,[u,v,y,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const view=w.shotsExtra[key]={x,y:f.y+y,z,yaw:180+yaw,pitch,fov,dist:0,mood:'day',indoor:v<front&&v>back};
    w.walkSpots.push(view);
    if(labels[key])f.looks.push({id:key,key,label:labels[key]});
  }
  delete f.mark;
  w.crewCanteen=true;
  w.places.push([f.title,...f.at(0,6.64),'messdoor']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+2.07,z:f.z+.816,r:mesh==='box'?14.17:9.331,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return stand(w,batches,start,f);
}

