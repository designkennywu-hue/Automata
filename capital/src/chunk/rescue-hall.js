// The high timber shed and a lower, heated return room share one concrete
// threshold. All elevations relative to the finished floor. +v is the apron.
import {MESH,lay} from '../meshes.js';
import {box,tube} from './under-base.js';
import {letters,bar} from './channel-letters.js';
import {glazing} from './vale-glass.js';
import {wood,stone,metal,tile,ink,steel,honey} from './room-kit.js';
const {PI}=Math,lead=[.046,.069,.093],zinc=[.219,.276,.296],chalk=[.707,.768,.723],
  vermilion=[.781,.088,.027],birch=[.604,.36,.175],sun=[1,.622,.042],ash=[.337,.409,.401];
function sections(){
  if(MESH.inRescueLap)return;
  letters('RESCUE');letters('KIT');
  const ribs=[],sign=[],ramp=[],grate=[],flare=[],brace=[];
  for(let i=0;i<9;i++)box(ribs,(i+.39)/9-.5,0,-.5,(i+.61)/9-.5,1,.5);
  lay('inRescueLap',ribs);
  // No font texture. The runway numbers also read in the unlit survey.
  for(const seq of [[-.42,.184,-.42,.807,-.348,.899,-.168,.899,-.097,.807,-.097,.184,-.168,.097,-.348,.097,-.42,.184],
      [.313,.902,.049,.341,.464,.341],[.354,.92,.354,.041]]){
    for(let j=2;j<seq.length;j+=2){
      const [x,y,X,Y]=seq.slice(j-2,j+2),k=.031/Math.hypot(X-x,Y-y);
      bar(sign,x+k*(x-X),y+k*(y-Y),X+k*(X-x),Y+k*(Y-y),.103,0,.83+.014*j);
    }
  }
  lay('inRescue04',sign);
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const h=j*.24;
    bar(flare,s*.45,h+.1,s*.027,h+.404,.142,0,.88+s*.072);
  }
  lay('inRescueChevron',flare);
  // The incline is a closed solid and is also the actual contact surface.
  box(ramp,-.5,0,-.5,.5,1,.5);
  for(const q of ramp){
    for(const p of q.P)if(p[1]===1)p[1]=.64-.72*p[2];
    if(q.N[0][1]>.5)q.N=q.N.map(()=>[0,.99883,.04844]);
  }
  lay('inRescueRamp',ramp);
  // Shallow return lips to the lower of the two deck grades.
  const lip=[];
  box(lip,-.5,0,-.5,.5,1,.5);
  for(const q of lip){
    for(const p of q.P)if(p[1]===1)p[1]=.649-.702*p[2];
    if(q.N[0][1]>.5)q.N=q.N.map(()=>[0,.996,.089]);
  }
  lay('inRescueLip',lip);
  for(let j=0;j<21;j++)box(grate,(j+.18)/21-.5,0,-.5,(j+.63)/21-.5,1,.5);
  lay('inRescueGrate',grate);
  tube(brace,[[0,.048,-.48],[0,.94,.49]],.044,7);
  tube(brace,[[0,.56,0],[0,.948,-.242]],.023,6);
  lay('inRescueBrace',brace);
}

function envelope(w,K,E,f){
  const G=glazing(w,f),{b,emit,lit}=K;
  // Joineries and panes use the same endpoints. The glass is a light
  // transmitting surface and a solid plane. Frames conceal all cut edges.
  function window(x,a,z,Z,y,Y,n,sign){
    const side=x===a,len=side?Z-z:a-x,X=(x+a)/2,v=(z+Z)/2;
    if(side)G.side(x,z,Z,y,Y,sign);
    else G.end(x,a,y,Y,Y,z,sign);
    for(const h of [y,Y])b(X,h-.041,v,side ? .258:len+.035,.082,side?len+.035:.258,lead,metal);
    for(let i=0;i<=n;i++)b(x+(a-x)*i/n,y,z+(Z-z)*i/n,side ? .137:.061,Y-y,side?.061:.137,lead,metal);
    b(X,y-.067,v,side ? .329:len+.018,.034,side?len+.018:.329,zinc,metal);
  }
  const wall=(x,a,z,y,Y,c=lead,m=metal)=>b((x+a)/2,y,z,a-x,Y-y,.207,c,m);
  const flank=(x,z,Z,y,Y,c=lead,m=metal)=>b(x,y,(Z+z)/2,.201,Y-y,Z-z,c,m);
  b(0,-.217,-2.385,19.675,.19,12.13,zinc,stone);
  b(-4.12,-.027,-2.386,11.404,.027,12.097,ash,stone);
  b(5.705,-.027,-2.386,8.246,.027,12.097,[.151,.21,.22],tile|128);
  // Two runs of silvered cladding. Exterior ribs are grouped by cassette.
  function seam(x,z,width,h,y,c,angle=0,finish=metal){
    E.emit('inRescueLap',x,y,z,width,h,.049,c,finish,angle,.51,154);
  }
  const side=-9.694,rear=-8.294;
  flank(side,-8.19,3.36,0,1.456,chalk);
  flank(side,-8.19,-7.61,1.456,4.86);
  flank(side,2.65,3.36,1.456,4.86);
  flank(side,-8.19,3.36,4.86,6.52,birch,wood);
  window(side,side,-7.61,2.65,1.456,4.86,8,-1);
  for(let j=0;j<6;j++){
    const z=-7.238+1.921*j;
    for(const [y,h] of [[.025,1.36],[4.94,1.51]])seam(-9.81,z,1.914,h,y,zinc,-PI/2);
    b(-9.799,4.911,z,.015,1.587,1.921,lead,metal);
  }
  b(-9.855,.122,-2.41,.134,.296,11.807,lead,metal);
  wall(-9.8,1.684,rear,0,2.412,chalk);
  for(const [x,a] of [[-9.8,-8.942],[.693,1.684]])wall(x,a,rear,2.412,5.126,birch,wood);
  window(-8.942,.693,rear,rear,2.412,5.126,8,-1);
  wall(-9.8,1.684,rear,5.126,6.52,birch,wood);
  for(let i=0;i<6;i++){
    const x=-8.852+1.911*i;
    seam(x,-8.414,1.904,2.352,.023,zinc);
    seam(x,-8.418,1.904,1.277,5.212,zinc);
  }
  // Three-sided glazing and a dry return route behind the locker wall.
  for(const [x,a] of [[1.684,3.87],[7.28,9.8]])wall(x,a,rear,0,3.46,birch,wood);
  wall(3.87,7.28,rear,0,1.12,birch,wood);wall(3.87,7.28,rear,3.02,3.46,birch,wood);
  window(3.87,7.28,rear,rear,1.12,3.02,3,-1);
  for(const [a,Z] of [[-8.19,-5.9],[1.32,3.36]])flank(9.69,a,Z,0,3.46,birch,wood);
  flank(9.69,-5.9,1.32,0,1.18,birch,wood);flank(9.69,-5.9,1.32,3.07,3.46,birch,wood);
  window(9.69,9.69,-5.9,1.32,1.18,3.07,6,1);
  for(let i=0;i<8;i++){
    const z=-7.467+1.445*i;
    seam(9.811,z,1.443,1.117,.013,honey,PI/2,wood);
    b(9.797,.021,z,.146,.26,1.444,zinc,metal);
  }
  flank(1.58,-8.19,-5.074,0,3.51,honey,wood);
  flank(1.58,-2.326,3.36,0,3.51,honey,wood);
  flank(1.58,-5.074,-2.326,2.69,3.51,honey,wood);
  flank(1.58,-8.19,3.36,3.51,4.152,birch,wood);
  flank(1.58,-8.19,3.36,5.765,6.52,birch,wood);
  for(const [z,Z] of [[-8.19,-7.874],[3.041,3.36]])flank(1.58,z,Z,4.152,5.765);
  window(1.58,1.58,-7.874,3.041,4.152,5.765,9,1);
  for(const v of [-5.076,-2.324])b(1.582,0,v,.306,2.761,.118,lead,metal);
  b(1.581,2.664,-3.7,.323,.143,2.904,lead,metal);
  lit(1.401,2.697,-3.7,.046,.055,1.76,[1,.809,.548],2.6);
  emit('valeKIT',1.465,2.962,-3.7,1.20,.427,.05,chalk,metal,-PI/2);
  // Clear span glulam beams bear on perimeter posts. Four service runs
  // cross the beams just under the bottom chord, leaving a gap for the crane.
  for(let j=0;j<=10;j++){
    const z=-7.928+j*1.102;
    b(-4.068,5.891,z,11.12,.629,.159,birch,wood);
    for(const x of [-9.48,1.357]){
      b(x,5.859,z,.272,.367,.211,zinc,metal);
      for(const s of [-1,1])b(x+.154*(x<0?1:-1),5.964+s*.071,z,.049,.039,.052,steel,metal);
    }
  }
  for(const x of [-8.409,-5.546,-2.684,.178]){
    b(x,5.812,-2.39,.113,.09,11.611,zinc,metal);
    for(let j=0;j<4;j++)lit(x,5.778,-6.621+j*2.825,.082,.041,2.763,[.938,.962,1],2.12);
  }
  b(-4.077,6.513,-2.368,11.61,.207,12.346,[.364,.216,.109],wood);
  E.b(-4.075,6.718,-2.368,11.779,.095,12.502,zinc,metal);
  E.emit('inRescueLap',-4.076,6.811,-2.368,11.755,.053,12.49,lead,metal);
  b(5.734,3.459,-2.372,8.15,.187,12.223,[.426,.218,.092],wood);
  E.b(5.748,3.643,-2.406,8.271,.119,12.319,zinc,metal);
  E.emit('inRescueLap',5.76,3.761,-2.395,8.229,.042,12.272,lead,metal);
  for(const x of [3.645,7.373]){
    b(x,3.359,-2.41,.107,.103,11.592,lead,metal);
    for(const z of [-6.616,-3.687,-.73,2.181])lit(x,3.324,z,.073,.04,2.507,[1,.838,.609],2.51);
  }
  // Exterior door track and stowed, overlapping glazed leaves at right.
  const front=3.46;
  for(const [x,a] of [[-9.8,-9.228],[.714,1.684]])wall(x,a,front,0,4.611);
  wall(-9.8,1.684,front,4.611,6.514);
  for(let j=0;j<6;j++)seam(-8.84+1.91*j,3.58,1.901,1.523,4.941,zinc);
  E.b(-4.055,4.515,3.689,11.509,.398,.468,vermilion,metal);
  E.b(-4.06,4.463,3.728,11.478,.061,.343,ink,metal);
  E.b(-4.057,4.891,3.741,11.621,.068,.471,zinc,metal);
  E.emit('valeRESCUE',-4.493,5.224,3.607,5.664,1.021,.122,chalk,metal,0,0,282);
  E.emit('inRescue04',-.598,5.235,3.61,1.249,1.093,.114,sun,metal,0,0,281);
  E.emit('inRescueChevron',-8.29,5.226,3.621,1.043,1.13,.132,vermilion,metal,0,0,281);
  for(let j=0;j<6;j++){
    const x=1.338-j*.24,z=3.067+j*.148;
    G.end(x-1.44,x,.321,4.344,4.344,z,1);
    for(const u of [x-1.44,x])b(u,.053,z,.073,4.411,.108,lead,metal);
    for(const y of [.073,1.128,3.27,4.321])b(x-.72,y,z,1.41,y<1?.267:.108,.088,zinc,metal);
    b(x-.72,1.154,z+.052,1.371,.052,.019,sun,metal);
    for(const u of [x-.114,x-1.326])b(u,4.4,z,.099,.182,.126,steel,metal);
  }
  for(const x of [-9.192,.733]){
    b(x,.016,3.831,.208,1.24,.207,vermilion,metal);
    b(x,1.256,3.831,.221,.075,.224,ink,metal);
    for(const h of [.742,1.014])b(x,h,3.831,.218,.135,.22,chalk,metal);
    b(x,2.981,3.593,.249,.526,.195,ink,metal);
    for(let j=0;j<2;j++)lit(x,3.045+.231*j,3.693,.149,.15,.049,j?sun:[.062,.95,.565],j?.224:2.016);
  }
  // The side room has its own public entrance under a braced timber hood.
  for(const [x,a] of [[1.684,1.87],[9.37,9.8]])wall(x,a,front,0,3.46,honey,wood);
  for(const [x,a] of [[1.87,4.1],[6.57,9.37]]){
    wall(x,a,front,0,.94,honey,wood);wall(x,a,front,3.06,3.46,honey,wood);
    window(x,a,front,front,.94,3.06,2,1);
    seam((x+a)/2,3.581,a-x,.811,.025,birch,0,wood);
    E.b((x+a)/2,.024,3.607,a-x,.097,.036,[.264,.212,.144],wood);
  }
  wall(4.1,6.57,front,2.643,3.46,honey,wood);
  for(const x of [4.097,6.569])b(x,0,front,.143,2.744,.293,lead,metal);
  b(5.33,2.615,front,2.588,.137,.309,lead,metal);
  b(5.341,2.74,3.573,2.573,.583,.048,zinc,metal);
  E.emit('valeKIT',5.343,2.785,3.603,1.51,.472,.055,chalk,metal);
  // The kit room has a sliding pair parked outside the two sidelights.
  // The leaves close across the mat without crossing the lockers.
  E.b(5.334,2.574,3.761,5.211,.134,.193,zinc,metal);
  E.b(5.334,2.546,3.775,5.128,.036,.127,ink,metal);
  for(const s of [-1,1]){
    const x=5.334+s*1.851;
    G.end(x-.614,x+.614,.099,2.528,2.528,3.77,1);
    for(const d of [-1,1])E.b(x+d*.613,.033,3.77,.063,2.525,.094,lead,metal);
    for(const y of [.027,2.431])E.b(x,y,3.77,1.192,.111,.086,lead,metal);
    for(const y of [1.211,1.269])E.b(x,y,3.772,1.161,.024,.031,y>1.24?chalk:sun,metal);
    E.b(x-s*.46,.894,3.894,.045,.602,.052,lead,metal);
    for(const y of [.953,1.399])E.b(x-s*.46,y,3.844,.042,.046,.113,steel,metal);
  }
  b(5.325,.001,2.746,2.212,.01,1.374,lead,metal);
  emit('inRescueGrate',5.325,.01,2.746,2.145,.006,1.288,[.103,.122,.122],metal);
  for(const x of [1.901,4.124,6.545,9.344])E.emit('inRescueBrace',x,2.291,4.268,1.29,1.156,1.566,lead,metal);
  E.b(5.734,3.382,4.281,8.238,.173,1.886,birch,wood);
  E.b(5.726,3.555,4.321,8.316,.076,1.911,lead,metal);
  E.b(5.723,3.366,5.25,8.29,.213,.096,zinc,metal);
  E.lit(5.307,3.316,4.578,1.961,.075,.102,[1,.853,.671],2.34);
  // Keep unrelated roofs independently culled even if another site later
  // adds glazing in this world.
  const previous=w.atrialGlass;
  delete w.atrialGlass;
  G.finish(-2.4);
  if(previous){(w.shopPanes??=[]).push(w.atrialGlass);w.atrialGlass=previous;}
}

export function rescueHall(w,K,E,f){
  sections();envelope(w,K,E,f);
  // Painted caster pockets and broken aisle stripes, flush enough for a
  // low machine to pass. Keep the foot of the trolley handle outside.
  for(const s of [-1,1]){
    const x=-6.63+s*1.176;
    for(const d of [-1,1]){
      const z=-.57+d*1.306;
      K.b(x,.001,z-d*.323,.076,.005,.716,vermilion,metal);
      K.b(x-s*.271,.001,z,.464,.005,.064,vermilion,metal);
      K.b(x-s*.619,.001,z,.174,.005,.064,zinc,metal);
      K.b(x,.001,z-.769*d,.076,.005,.111,vermilion,metal);
    }
  }
  for(const x of [-4.325,-1.006]){
    K.b(x,.001,.487,.065,.005,6.334,vermilion,metal);
    for(let i=0;i<5;i++)K.b(x,.001,-3.106-.642*i,.061,.004,.391,vermilion,metal);
  }
  for(const x of [-8.512,-2.042]){
    K.b(x,.001,-6.865,1.31,.009,1.013,lead,metal);
    K.emit('inRescueGrate',x,.009,-6.865,1.291,.007,.964,zinc,metal);
  }
}

export function landing(E,f){
  // 175 mm fall over 3.6 m, bearing on the upper surface of the apron.
  const {b,emit,cyl,lit}=E;
  emit('inRescueRamp',1.206,-.244,5.462,17.225,.244,3.6,ash,stone);
  emit('inRescueRamp',-8.612,-.098,4.385,2.412,.098,1.446,ash,stone);
  b(-8.612,-.215,4.385,2.41,.118,1.444,steel,stone);
  b(-8.61,-.216,5.5,2.412,.145,.79,zinc,metal);
  // Terminate the shortened outer guide at the existing raised deck.
  emit('inRescueRamp',-9.33,-.091,4.385,.076,.098,1.446,vermilion,metal);
  for(const x of [-4.325,-1.006,3.816,6.798,9.38]){
    emit('inRescueRamp',x,-.237,5.461,.076,.244,3.6,x<0?vermilion:chalk,metal);
  }
  for(let j=0;j<16;j++){
    const x=-9.157+j*1.221;
    b(x,-.029,3.752,1.22,.033,.164,ink,metal);
    emit('inRescueGrate',x,.003,3.752,1.22,.009,.156,zinc,metal);
  }
  for(const x of [-4.327,-1.004,3.798,6.795]){
    for(let j=0;j<4;j++)b(x,-.179,7.629+.646*j,.082,.013,.434,x<0?vermilion:chalk,metal);
    b(x,-.162,9.847,.157,.023,.239,lead,metal);
    lit(x,-.141,9.847,.121,.032,.194,x<0?sun:[.442,.828,1],1.92);
  }
  // Plate across the transverse joint from the east side of Watch House.
  // A second bridge crosses the longitudinal gap in the catering lane.
  for(const [x,z,across] of [[-5.22,13.01,false],[16.767,9.38,true]]){
    const run=(u,v,y,L,D,h,c)=>b(x+(across?v:u),y,z+(across?u:v),across?D:L,h,across?L:D,c,metal);
    run(0,0,-.456,3.891,1.521,.296,zinc);
    emit('inRescueLip',x+(across?1.19:0),-.255,z+(across?0:1.19),3.879,.109,.868,zinc,metal,across?PI/2:0);
    emit('inRescueLip',x-(across?.913:0),-.193,z-(across?0:.913),3.877,.046,.322,zinc,metal,across?-PI/2:PI);
    for(let i=-2;i<=2;i++){
      const u=i*.778;
      run(u,0,-.16,.763,1.509,.016,steel);
      for(const s of [-1,1]){
        run(u,.663*s,-.144,.716,.056,.008,chalk);
        cyl(x+(across?.527*s:u+.241),-.144,z+(across?u+.241:.527*s),.072,.009,ink);
      }
    }
    for(const s of [-1,1]){
      run(1.881*s,0,-.143,.106,1.502,.013,sun);
      for(let j=-5;j<=5;j++)run(1.767*s,j*.135,-.144,.099,.066,.013,ink);
    }
  }
  for(let j=0;j<=14;j++){
    const x=7.924+.862*j;
    for(const s of [-1,1])b(x,-.192,9.38+s*1.431,.576,.026,.074,chalk,metal);
  }
  for(let i=0;i<6;i++)b(-5.22,-.179,7.706+i*.759,.083,.015,.391,sun,metal);
  f.mark('apron crossing',-5.22,13.01,-.144);
  f.mark('service crossing',16.767,9.38,-.144);
  // The existing beacon at the rear lift points straight through the
  // workshop glazing. A cutoff shield on the workshop side leaves the
  // other three faces and the lift approach visible. Keep clear of the
  // lamp post and the landing deck below.
  b(-3.5,2.994,-16.707,1.035,.792,.069,lead,metal,0,.74,322);
  b(-3.5,3.759,-16.832,1.109,.073,.463,zinc,metal,0,.31,322);
  for(const s of [-1,1]){
    b(-3.5+s*.501,3.017,-16.859,.071,.725,.339,zinc,metal,0,.58,322);
    b(-3.5+s*.344,2.879,-16.707,.072,.357,.159,steel,metal,0,.49,186);
  }
  for(const y of [3.237,3.414,3.591])b(-3.5,y,-16.652,.879,.041,.072,zinc,metal,0,.36,186);
  // Roof vents, upturned cappings and external rain leaders are also
  // legible when arriving by air from above the watch office.
  for(const [x,y,w] of [[-4.08,6.825,11.86],[5.756,3.775,8.323]]){
    for(const s of [-1,1])b(x+w*s/2,y-.18,-2.371,.123,.296,12.538,lead,metal);
    b(x,y-.143,-8.637,w,.207,.186,lead,metal);
    const pipe=x+w*.461;
    cyl(pipe,.09,-8.658,.166,y-.136,zinc);
    for(let j=.292;j<y-.35;j+=1.713){
      cyl(pipe,j,-8.658,.206,.077,lead);
      b(pipe,j,-8.52,.105,.067,.278,lead,metal);
    }
    b(pipe,0,-8.609,.321,.253,.378,ink,metal);
  }
  for(const x of [-8.125,-2.076,8.352]){
    const y=x>0?3.787:6.849;
    b(x,y,-6.63,1.383,.134,1.678,lead,metal);
    b(x,y+.134,-6.63,1.204,.625,1.529,zinc,metal);
    for(let j=0;j<6;j++)b(x,y+.18+j*.086,-5.85,1.037,.042,.07,lead,metal);
    cyl(x,y+.755,-6.63,.974,.087,ink);
    cyl(x,y+.837,-6.63,.226,.062,zinc);
    for(let i=0;i<7;i++)b(x,y+.849+i*.005,-6.63,.936,.016,.03,steel,metal,PI*i/7);
  }
  for(const x of [-9.957,1.847]){
    cyl(x,6.92,3.811,.133,.198,lead);
    emit('cyl',x,7.116,3.811,.124,.117,.124,vermilion,7,0,4,258);
  }
}
