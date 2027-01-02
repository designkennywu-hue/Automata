// Dispatch rear elevation, looking south. The standoff brackets, bank
// of utility meters and cast shoe are based on installation photographs.
// https://ab-froid71.fr/fr/page/froid-commercial
// https://www.coastelectricnola.com/electrical-repairs
// https://www.drainagecentral.co.uk/25-Inch-65mm-Round-Cast-Iron-Downpipe-Shoe-Eared
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {metal,linen} from './room-kit.js';

const {sin,cos,PI}=Math;
const petrol=[.061,.133,.142],soot=[.021,.031,.035],zinc=[.291,.347,.348],
  mid=[.145,.198,.212],ivory=[.683,.661,.55],ochre=[.859,.366,.02],
  shade=[.007,.013,.019],rust=[.452,.068,.021],brass=[.418,.21,.062];

function shapes(){
  if(MESH.crwDrain)return;
  const F=[],fan=[],guard=[],slats=[],line=[],rigid=[],elbow=[],dial=[];
  // A cast socket turns out above the trench. Thick lip and dark bore.
  const shoe=[[0,0,0],[0,.029,-.036],[0,.068,-.064],[0,.107,-.072],[0,.152,-.072]];
  tube(F,shoe,.062,12);
  tube(F,[[0,-.009,.011],[0,.014,-.016]],.071,12);
  const ring=(r,a)=>[r*cos(a),-.009+r*sin(a)*.76,.011+r*sin(a)*.65];
  for(let j=0;j<12;j++){
    const a=j*PI/6,b=(j+1)*PI/6;
    quad(F,[ring(.071,a),ring(.071,b),ring(.051,b),ring(.051,a)],[0,-.65,.76]);
  }
  // The grille has a bent lip on each blade and a real line of sight
  // between blades at head height.
  for(let j=0;j<9;j++){
    const y=j/9;
    for(const q of [-1,1]){
      quad(slats,[[-.5,y,.46],[.5,y,.46],[.5,y+.081,-.47],[-.5,y+.081,-.47]],
        [0,q,q]);
      quad(slats,[[-.5,y,.46],[.5,y,.46],[.5,y+.024,.49],[-.5,y+.024,.49]],[0,0,q]);
    }
  }
  // Curved fan vanes behind a shallow concentric wire guard.
  const p=(r,a,z)=>[r*cos(a),.5+r*sin(a),z];
  for(let j=0;j<24;j++){
    const a=j*PI/12,b=(j+1)*PI/12;
    quad(dial,[p(.5,a,-.5),p(.5,b,-.5),p(.5,b,.5),p(.5,a,.5)],[cos(a),sin(a),0]);
    const c=[0,.5,.5];
    quad(dial,[p(.5,a,.5),p(.5,b,.5),c,c],[0,0,1]);
  }
  lay('crwDial',dial);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    quad(fan,[p(.034,a,0),p(.379,a-.25,-.04),p(.438,a+.237,.03),p(.213,a+.482,.06)],[0,0,1]);
    quad(fan,[p(.034,a,0),p(.213,a+.482,.06),p(.083,a+.755,.041),p(.048,a+.532,.03)],[0,0,1]);
    tube(guard,[p(.088,a,.311),p(.435,a,.271),p(.491,a,-.261)],.008,4);
  }
  for(const r of [.126,.23,.334,.438]){
    const z=.324-.096*r;
    const path=Array.from({length:21},(_,i)=>p(r,PI*i*.1,z));
    tube(guard,path,r>.41?.012:.0064,4,true);
  }
  // Three fixed wiring looms. All run to compression fittings – none
  // cross the downpipe or emerge from the top of the roof.
  for(const x of [-.808,-.382]){
    tube(line,[[x,1.288,.167],[x,.843,.167],[x+.015,.783,.167],
      [x+.067,.739,.167],[x+.133,.728,.167],[x+.148,.728,.167]],.022,7);
  }
  tube(line,[[-.454,.706,.149],[-.454,.119,.149],[-.461,.073,.147],[-.503,.005,.147]],.039,9);
  tube(line,[[.283,1.845,.139],[.283,2.451,.139],[.301,2.531,.139],[.364,2.584,.139],
    [.461,2.601,.139],[1.137,2.601,.139]],.031,7);
  // Colour-coded refrigerant pair. The return is jacketed down to
  // the union behind the service cover.
  tube(rigid,[[2.689,2.197,.328],[2.981,2.197,.328],[3.062,2.177,.328],
    [3.129,2.114,.328],[3.145,2.017,.328],[3.145,1.133,.328],
    [3.145,1.064,.303],[3.145,1.012,.235],[3.145,1.012,.032]],.034,8);
  tube(elbow,[[2.686,2.357,.303],[3.145,2.357,.303],[3.231,2.333,.303],
    [3.297,2.277,.303],[3.317,2.174,.303],[3.317,1.138,.303],
    [3.317,1.073,.264],[3.317,1.012,.213],[3.317,1.012,.033]],.017,7);
  const brace=[];
  tube(brace,[[0,.061,-.47],[0,1,.47]],.041,6);
  lay('crwBrace',brace);
  lay('crwDrain',F);lay('crwLouvre',slats);lay('crwImpeller',fan);lay('crwGuard',guard);
  lay('crwRaceway',line);lay('crwReturn',rigid);lay('crwCoolant',elbow);
}

export function crewService(K){
  shapes();
  const part=(mesh,x,y,z,w,h,d,c,range=160,m=metal)=>
    K.emit(mesh,x,y,z,w,h,d,c,m,0,.278,range);
  const b=(...args)=>part('box',...args);
  const round=(x,y,z,d,h,c)=>part('cyl',x,y,z,d,h,d,c);
  const dial=(x,y,z,d,t,c)=>part('crwDial',x,y-d*.5,z,d,d,t,c);
  // Existing wall meets a staggered apron with an open, 0.5 m wide
  // trench between slab edges. Short bolted grating under the shoe.
  const x=-1.832;
  b(x,0,.555,.588,.039,1.095,soot);
  for(const q of [-1,1]){
    b(x+q*.259,.036,.557,.054,.023,1.104,mid);
    b(x+q*.219,.038,.555,.041,.012,1.098,zinc,73);
  }
  for(let i=0;i<19;i++)b(x,.035,.04+i*.057,.411,.021,.018,mid,73);
  b(x,.055,1.081,.547,.008,.034,ochre,73);
  // Downpipe sits on saddle straps. The upper hopper intercepts the
  // shallow collector under the existing roof line.
  b(0,3.975,.074,8.061,.145,.135,petrol);
  b(0,4.098,.105,8.078,.047,.196,zinc);
  for(const u of [-3.858,-2.457,-1.948,-.086,1.359,2.821,3.862])
    b(u,3.948,.085,.069,.178,.166,mid);
  b(x,3.78,.132,.316,.297,.239,mid);
  b(x,4.046,.145,.397,.067,.281,zinc);
  b(x,3.725,.138,.219,.063,.214,soot);
  round(x,.306,.134,.123,3.441,mid);
  round(x,.275,.134,.142,.042,mid);
  part('crwDrain',x,.161,.206,1,1,1,mid);
  b(x,.135,.14,.114,.091,.084,soot,73);
  for(const y of [.319,1.127,2.312,3.547]){
    round(x,y,.134,.167,.069,petrol);
    b(x,y+.003,.071,.267,.061,.132,petrol);
    for(const q of [-1,1])b(x+q*.109,y+.017,.141,.026,.033,.027,zinc,73);
  }
  // Opposite end of the dispatch room, a low transfer grille and a
  // slightly oversailing rain hood with turned-down flashings.
  b(-3.064,.823,.037,1.354,.746,.068,petrol);
  b(-3.064,.877,.081,1.248,.629,.027,shade);
  part('crwLouvre',-3.064,.891,.139,1.233,.634,.112,mid);
  b(-3.064,1.568,.143,1.407,.044,.274,zinc);
  b(-3.064,1.514,.267,1.394,.077,.035,petrol);
  for(const q of [-1,1])b(-3.064+q*.644,.837,.101,.056,.721,.195,mid);
  // Metering rack. A screened lower trough catches the pair of conduit
  // returns. Only the breakers and visible readouts are modelled.
  part('crwRaceway',0,0,0,1,1,1,zinc);
  b(-.331,.637,.133,1.231,.18,.254,petrol);
  b(-.331,.655,.263,1.192,.136,.032,mid);
  b(-.463,0,.146,.165,.173,.157,soot);
  for(const y of [1.29,1.755])b(-.213,y,.043,1.862,.075,.071,mid);
  for(const u of [-.808,-.382]){
    b(u,1.225,.162,.393,.647,.194,zinc);
    b(u,1.269,.246,.358,.562,.072,mid);
    b(u,1.859,.18,.41,.033,.273,zinc);
    dial(u,1.579,.302,.275,.058,soot);
    dial(u,1.579,.349,.235,.047,zinc);
    dial(u,1.579,.377,.191,.015,ivory);
    b(u,1.561,.386,.137,.047,.012,soot,73);
    for(let j=-2;j<=2;j++)b(u+j*.022,1.571,.394,.013,.021,.011,zinc,73);
    b(u,1.321,.287,.196,.053,.021,ivory,73,linen);
    b(u+.068,1.32,.302,.034,.05,.013,rust,73);
    round(u,1.178,.167,.077,.069,petrol);
  }
  b(.265,1.07,.172,.667,.827,.252,soot);
  b(.26,1.091,.299,.634,.779,.053,petrol);
  b(.264,1.882,.216,.713,.056,.408,mid);
  b(.263,1.34,.329,.166,.254,.039,ochre);
  dial(.263,1.467,.367,.127,.051,rust);
  b(.263,1.413,.398,.031,.104,.033,soot,73);
  for(const y of [1.162,1.756])b(.556,y,.346,.048,.074,.055,zinc,73);
  b(.274,.804,.129,.096,.299,.104,mid);
  b(.281,2.083,.081,.153,.093,.157,petrol);
  // Paired shelf brackets and rubber isolators carry the condenser
  // clear of the apron. Louvered service bay beside the fan guard.
  for(const u of [1.265,2.488]){
    b(u,1.293,.046,.095,1.101,.086,mid);
    b(u,1.875,.438,.12,.088,.831,mid);
    part('crwBrace',u,1.328,.409,.076,.564,.693,zinc);
    for(const z of [.259,.697])b(u,1.953,z,.154,.074,.121,soot);
    for(const y of [1.313,2.298])b(u,y,.094,.045,.046,.036,zinc,73);
  }
  b(1.869,2.023,.477,1.768,1.134,.617,ivory);
  b(1.853,2.048,.779,1.697,1.065,.062,mid);
  b(1.869,3.142,.479,1.831,.064,.726,petrol);
  b(1.869,3.183,.479,1.843,.027,.732,zinc);
  const u=1.568,h=2.579;
  dial(u,h,.827,1.02,.068,ivory);
  dial(u,h,.862,.95,.037,shade);
  part('crwImpeller',u,h-.485,.901,.97,.97,.239,zinc,116);
  part('crwGuard',u,h-.488,.907,.976,.976,.281,petrol,103);
  dial(u,h,.937,.202,.136,petrol);
  dial(u,h,1.006,.112,.014,ivory);
  b(2.4,2.079,.814,.541,1.003,.051,ivory);
  b(2.4,2.35,.838,.43,.621,.054,soot);
  part('crwLouvre',2.4,2.36,.897,.43,.604,.086,zinc);
  b(2.357,2.181,.841,.303,.06,.023,petrol,73);
  b(2.568,2.178,.843,.052,.067,.023,ochre,73);
  part('crwReturn',0,0,0,1,1,1,soot);
  part('crwCoolant',0,0,0,1,1,1,brass);
  for(const y of [1.239,1.828]){
    b(3.224,y,.153,.328,.069,.302,mid);
    b(3.224,y+.01,.348,.293,.052,.055,zinc,73);
  }
  b(3.23,.902,.057,.472,.24,.099,petrol);
  for(const u of [3.145,3.317])dial(u,1.012,.106,.123,.043,zinc);
}
