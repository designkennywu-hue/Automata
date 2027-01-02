// Level zebra adapted from Singapore LTA SDRE 14/9, TMM4 rev D.
// https://www.lta.gov.sg/content/dam/ltagov/industry_innovations/industry_matters/development_construction_resources/Street_Work_Proposals/Standards_and_Specifications/SDRE/SDRE14-9_TMM_1-9_March_2025.pdf#page=5
// Dimensions across the carriageway and exact canopy lengths fit this plot.
import {metal,stone,tile,wood,glow,steel,ink,mist,paper} from './room-kit.js';
import {riverCart} from './river-press.js';
const sun=[.965,.537,.066],white=[.781,.763,.649],tank=[.064,.172,.176],
  marine=[.039,.261,.282],ash=[.272,.279,.267],leaf=[.116,.253,.084];
const centre=27.493;
function zebra(K){
  const {b,cyl,emit}=K;
  // Cover the original centre dashes for exactly one crossing. Paint sits
  // 5 mm above this repair and terminates short of the two walking edges.
  b(0,-.018,centre,4.086,.009,11.997,[.097,.103,.107],stone);
  for(let i=0;i<10;i++)b(0,-.009,centre-5.4+1.2*i,3,.005,.6,white,stone);
  for(const s of [-1,1]){
    const z=centre+s*6.688,x=s*2.053;
    // Bridge the 4 mm setback between the two generated slabs. Without a
    // solid lip a foot exactly on the joint briefly samples the terrain.
    b(0,-.024,centre+s*6,4.326,.033,.091,steel,metal);
    b(s*4.5,-.014,centre+s*2.85,.277,.011,4.552,white,stone);
    for(let i=0;i<3;i++)b(s*3.745,-.014,centre+s*(1.082+i*1.913),.203,.012,.094,sun,stone);
    for(let i=0;i<8;i++)b(s*(3.12+i*2.138),-.014,centre+s*5.192,2.251,.015+.002*(i%2),.103,white,stone,
      (i%2?1:-1)*.318);
    cyl(x,.005,z,.264,.188,ink);
    cyl(x,.193,z,.088,2.483,ink);
    for(let j=0;j<4;j++)cyl(x,.202+j*.545,z,.092,.26,white);
    cyl(x,2.676,z,.223,.09,steel);
    emit('inFruit',x,2.766,z,.341,.33,.341,[1,.443,.038],glow,0,1.74,190);
    cyl(x,3.09,z,.152,.041,ink);
    for(const q of [-.67,.67]){
      b(q,.005,z,1.12,.011,.6,[.731,.463,.134],tile);
      for(let i=0;i<9;i++)for(let j=-1;j<=1;j++)
        b(q+(i-4)*.12,.016,z+j*.166,.043,.005,.061,paper,stone);
    }
    for(const q of [-1,1])b(q*1.525,.005,z+s*.124,.075,.01,1.592,white,stone);
  }
  // Two contrasting sill bands guide the approach at the pavement joints.
  b(0,-.048,7.655,5.66,.056,.228,ash,stone);
  b(-11.365,-.052,38.793,3.594,.061,.279,ash,stone);
  for(const s of [-1,1]){
    const left=-11.365+1.451*s,right=-1.451*s;
    b((left+right)/2,.005,36.238+1.452*s,right-left,.009,.127,ash,tile);
    b(left-.063,.005,(37.469+.726*s),.126,.009,2.462-1.452*s,ash,tile);
    if(s===1)b(right+.063,.005,36.32,.126,.009,2.74,ash,tile);
  }
}
function shelter(K){
  const {b,cyl,lit,emit}=K;
  // An open-sided shaded link. Use the outside column grid and keep the
  // sightlines open between the existing trees and the curb signals.
  b(0,2.971,13.446,4.104,.131,12.75,marine,metal);
  for(const x of [-2.051,2.051])b(x,2.914,13.446,.113,.235,12.863,tank,metal);
  for(let i=0;i<9;i++)b(0,3.102,7.258+i*1.544,4.025,.038,.065,mist,metal);
  for(const z of [7.814,13.493,19.233]){
    b(0,2.737,z,3.941,.234,.159,tank,metal);
    lit(0,2.713,z,1.235,.024,.081,[.969,.892,.737],1.81);
    for(const s of [-1,1]){
      const x=1.887*s;
      b(x,.005,z,.345,.247,.378,ash,stone);
      b(x,.252,z,.148,2.485,.155,marine,metal);
      b(x,2.559,z,.221,.178,.258,steel,metal);
    }
  }
  for(const s of [-1,1]){
    const x=s*1.64;
    b(x,.005,13.352,.079,.008,12.95,ash,tile);
    b(s*2.208,.005,13.484,.145,2.919,.148,steel,metal);
    b(s*2.213,.005,13.486,.555,.029,.782,ink,metal);
    for(let j=0;j<9;j++)b(s*2.213,.034,13.143+.087*j,.524,.012,.022,steel,metal);
  }
  // Low planted edge with a break for access to the east side.
  for(const [X,Z,L] of [[-3.829,10.816,4.675],[-3.829,16.922,4.123],[3.793,10.816,4.675],[6.736,17.787,3.016]]){
    b(X,.005,Z,2.023,.366,L,ash,stone);
    b(X,.371,Z,1.777,.043,L-.218,[.104,.081,.042],stone);
    b(X,.371,Z-L/2+.077,1.787,.051,.129,paper,stone);
    for(const s of [-1,1])b(X+s*.952,.371,Z,.11,.051,L-.203,paper,stone);
    for(let i=0;i<8;i++){
      const z=Z+(L-.71)*(i/7-.5),x=X+Math.sin(i*1.72+Z)*.339;
      for(let j=0;j<5;j++){
        const a=2.4*j+z,h=.375+Math.sin(a+X)*.167;
        emit(j%2?'inFrond':'inBlade',x+.298*Math.sin(a),.401,z+.263*Math.cos(a),
          .266,h,.754,j<2?leaf:[.058,.164,.083],8207,a,.53,110);
      }
    }
    b(X+(X>0?1:-1)*1.056,.392,Z,.438,.093,L-.652,[.315,.173,.062],wood);
  }
}
function intake(f,K){
  const {b,cyl,lit}=K;
  // Put the cage stops off the 2.6 m clear route. From the road the
  // loading strip widens at the shutter for the ninety-degree transfer.
  b(12.832,-.116,8.097,5.212,.119,26.778,ash,stone);
  b(10.355,-.114,-.48,.943,.124,2.371,steel,metal);
  let start=-5.286;
  for(const end of [-.965,4.877,10.719,16.561,20.552]){
    b(15.562,-.088,(start+end)/2,.234,.231,end-start,mist,stone);
    start=end+.4;
  }
  b(12.925,-.088,-5.409,5.492,.231,.194,ash,stone);
  // Stop the approach marks at the actual holding box before the turn.
  for(const x of [11.375,14.217]){
    b(x,.003,11.265,.098,.009,18.59,sun,stone);
    for(let i=0;i<3;i++)b(x+(x<12?-1:1)*.395,.003,16.23+i*1.523,.663,.009,.112,sun,stone,.79);
  }
  b(12.832,.003,20.852,5.091,.017,.214,ink,metal);
  for(let j=0;j<33;j++)b(10.401+.152*j,.02,20.852,.064,.009,.206,mist,metal);
  for(let j=0;j<5;j++)b(14.711,.003,8.994+1.539*j,.712,.009,.087,white,stone);
  b(12.682,3.144,-.181,5.519,.148,8.542,marine,metal);
  b(15.329,2.963,-.181,.194,.181,8.539,tank,metal);
  for(const z of [-4.174,1.871,3.858]){
    b(15.266,.003,z,.167,2.96,.171,tank,metal);
    b(12.681,3.009,z,5.008,.135,.143,steel,metal);
    lit(12.463,2.983,z,1.71,.026,.079,[.97,.839,.575],2.13);
    for(let j=0;j<3;j++)b(15.266,.154+.302*j,z,.175,.133,.181,sun,metal);
  }
  for(const z of [-2.105,1.247,3.836]){
    cyl(10.58,.003,z,.165,.833,tank);
    cyl(10.58,.585,z,.171,.137,sun);
    cyl(10.58,.836,z,.172,.039,steel);
  }
  for(const z of [2.152,3.182])riverCart(K,10.821,z,Math.PI/2);
  riverCart(K,14.62,-2.935,-1.736);
  f.mark('Linen cage',10.821,2.152,.78);
  // Trunk over the five stacked dryers exhausts through the rear wall.
  b(-.808,2.49,-5.631,.747,.319,1.106,mist,metal);
  b(-.808,2.347,-5.944,1.087,.604,.193,ink,metal);
  for(let i=0;i<7;i++)b(-.808,2.373+.081*i,-6.059,1.025,.037,.063,steel,metal);
}
// Biofiltration strip at the low side of the working apron. The planted
// edge borrows from Rivervale Arc, PUB ABC Waters Design Guidelines §10.8.
// Geometry suggests collection and overflow only, without a flood model.
function rainBed(K){
  const {b,cyl,emit,roll}=K;
  const reeds=[.158,.251,.055],lime=[.216,.334,.111],green=[.042,.141,.071];
  for(const [i,z] of [-2.449,3.393,9.235,15.077].entries()){
    b(17.332,-.095,z,3.29,.064,5.752,[.147,.11,.076],stone);
    b(19.012,-.082,z,.131,.174,5.754,ash,stone);
    b(17.335,-.065,z+2.92,3.415,.135,.086,steel,stone);
    b(16.128,-.059,z,.661,.045,5.728,[.125,.146,.117],stone);
    for(let j=0;j<10;j++){
      const u=16.812+roll()*1.676,v=z-2.532+.553*j;
      for(let k=0;k<4;k++){
        const a=1.572*k+roll(),h=.276+roll()*.497;
        emit(k===0?'inFrond':'inBlade',u+.214*Math.sin(a),-.053,v+.218*Math.cos(a),
          .21,h,.659,[lime,reeds,green][(i+k)%3],8207,a,.79,110);
      }
    }
    // Water from the scuppers passes under a short steel grate.
    b(15.554,-.059,z+1.684,.296,.19,.388,ink,metal);
    for(let j=-2;j<=2;j++)b(15.552,-.052,z+1.684+j*.074,.312,.178,.03,steel,metal);
  }
  for(const [u,v,h] of [[19.985,16.327,8.45],[21.823,9.144,5.91],[20.486,1.567,9.67],
    [19.348,-7.38,6.114],[12.37,-10.84,7.95],[5.112,-12.525,5.73],[28.13,-4.6,11.1],
    [24.77,-14.29,8.44],[28.893,12.707,6.77],[33.133,2.493,7.675]]){
    emit('leaf',u,-.073,v,.769*h,h,.847*h,[.064,.187,.047],15,roll()*6.283,roll(),1550);
  }
  // Low boundary rail, interrupted at the outfall.
  for(let j=0;j<9;j++){
    const z=-5.479+j*2.909;
    cyl(19.12,-.069,z,.083,1.117,tank);
    if(j)for(const y of [.529,.947])b(19.12,y,z-1.4545,.085,.065,2.872,marine,metal);
  }
}
export function riverCrossing(f,K){
  zebra(K);shelter(K);intake(f,K);rainBed(K);
}
