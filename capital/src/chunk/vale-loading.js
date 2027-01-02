// The service lane rises behind the lot. Recess the delivery ramp into
// that grade while keeping a flat landing behind the roll cage.
import {wood,metal,brass,stone,bronze,steel,honey,ink,green,paper,porcelain,lamp} from './room-kit.js';
const fir=[.044,.122,.087],grit=[.288,.256,.214],sand=[.527,.467,.354];
const cut=1.108,clear=2.95;
export function rearWall(f,K,V){
  const {back:z,H,alder:{door:x}}=V,{L,y}=f.host;
  for(const [a,b] of [[-L/2,x-cut],[x+cut,-2.68],[2.68,L/2]])
    K.b((a+b)/2,y-f.y,z-.113,b-a,H+f.y-y,.654,paper,stone,0,.317,1600);
  // Set the back of the two glazed shafts into the service wall.
  K.b(0,y-f.y,z-.513,5.36,H+f.y-y,.146,grit,stone,0,.317,1600);
  for(const q of [-1,1])K.b(q*2.737,y-f.y,z-.47,.114,H+f.y-y,.228,grit,stone);
  K.b(x,clear,z-.113,2*cut,H-clear,.654,paper,stone);
  K.b(x,y-f.y,z-.22,2*cut,f.y-y,.44,grit,stone);
}
export function loadingBay(f,K,V){
  const {b,lit,emit,cyl}=K,{back:z,alder:{door:x}}=V;
  // Flat threshold, then a slope towards the higher parking apron.
  const y=.844,run=5.602,start=z-1.021,end=start-run,h=y/.946;
  b(x,-.236,z-.731,2.422,.236,.582,grit,stone);
  emit('inRamp',x,y-h,(start+end)/2,2.454,h,run,sand,stone);
  b(x,y-.178,end-.548,2.54,.178,1.107,grit,stone);
  b(x,.002,z-.133,2.081,.014,.201,steel,metal);
  for(const s of [-1,1]){
    const a=x+s*1.223,d=x+s*1.067;
    b(a,-.582,z-3.569,.166,1.506,6.451,grit,stone);
    b(a,.924,z-3.562,.183,.052,6.465,steel,metal);
    for(let j=0;j<6;j++)b(a,.971,z-1.033-j*1.124,.056,.809,.061,fir,metal);
    for(const Y of [1.37,1.77])b(a,Y,z-3.834,.061,.049,5.764,fir,metal);
    b(d,0,z-.112,.091,clear,.712,fir,metal);
    b(d,.364,z-.487,.103,1.254,.091,honey,metal);
    for(let j=0;j<4;j++)b(d,.385+j*.34,z-.539,.099,.126,.022,ink,metal);
    b(x+s*1.447,.687,z-.661,.187,3.335,.219,green,metal);
    b(x+s*1.447,.511,z-.672,.294,.686,.318,grit,stone);
    cyl(x+s*1.652,.427,end-.237,.164,1.306,honey,metal);
    for(const H of [1.367,1.57])cyl(x+s*1.652,H,end-.237,.17,.089,porcelain,metal);
  }
  // Hood, roller box, channel guides and exposed shutter slats.
  b(x,3.241,z-.66,2.511,.486,.495,steel,metal);
  for(let i=0;i<5;i++)b(x,2.623+.119*i,z-.377,2.089,.114,.061,steel,metal);
  b(x,2.584,z-.371,2.113,.076,.092,fir,metal);
  b(x,3.917,z-1.69,3.558,.149,2.873,green,metal);
  b(x,3.811,z-3.085,3.571,.119,.113,bronze,brass);
  for(const q of [-1,1]){
    const a=x+q*1.432;
    b(a,3.661,z-1.692,.101,.269,2.796,honey,wood);
    lit(x+q*.657,3.891,z-1.911,.059,.043,1.721,lamp,2.1);
  }
  b(x+1.418,1.366,z-.79,.287,.528,.165,ink,metal);
  lit(x+1.418,1.67,z-.884,.191,.063,.025,[.391,.872,.671],1.338);
  f.mark('dispatch doors',x+1.418,z-.872,1.604);
  f.mark('delivery ramp',x,end-.242,y);
  f.serviceRoutes.delivery=[[x-.229,end-.69,y],[x-.229,end,y],[x-.229,start,0],
    [x-.229,z+.434,0],[x-.229,z+2.06,0],[x+.076,z+4.24,0],[0,z+4.24,0]];
  f.special.aldergoods=[x-.022,end-1.468,2.279,179,4,69];
  f.special.alderworks=[6.718,z-13.748,3.016,153,-11,73];
  returns(f,K,z);
}

// The rear screen follows the panel rhythm at the upper service floor.
// Reference details (design dimensions): Super Pedroka ventilated dock,
// Del Metro Building Envelope 39, Acme's Sunnyvale postal loading canopy.
function returns(f,K,z){
  const {b,lit,cyl,emit}=K,ash=[.221,.281,.262],slate=[.111,.139,.131];
  const louvres=(x,y,v,w,h,n,tone)=>{
    b(x,y,v,w,h,.137,slate,metal);
    const pitch=h/n;
    for(let j=0;j<n;j++)
      b(x,y+.018+j*pitch,v-.133,w+.042,pitch*.52,.179,tone,metal,0,.56,148);
    const m=Math.ceil(w/1.301);
    for(let j=0;j<=m;j++)b(x+w*(j/m-.5),y-.032,v-.189,.046,h+.083,.116,ash,metal);
    for(const u of [y-.034,y+h])b(x,u,v-.134,w+.083,.058,.287,steel,metal);
  };
  // Framed roof edges, rainwater goods and paired grilles to either side
  // of the lift core. A shallow parapet returns onto the wings.
  for(const q of [-1,1]){
    b(q*6.531,8.688,z-.744,4.868,1.13,.342,ash,metal);
    b(q*6.531,9.821,z-.744,4.912,.065,.386,steel,metal);
    louvres(q*6.388,4.637,z-.552,4.127,3.633,19,[.491,.494,.431]);
    b(q*8.597,.316,z-.563,.361,8.476,.227,sand,stone);
    for(const h of [1.667,4.175,6.669,8.46])b(q*8.226,h,z-.691,.252,.066,.309,steel,metal);
    cyl(q*8.226,.825,z-.786,.138,7.912,ash,metal);
    b(q*8.226,.666,z-.727,.291,.36,.394,grit,stone);
    b(q*8.226,8.568,z-.737,.337,.397,.319,ash,metal);
  }
  b(0,4.132,z-.514,16.928,.262,.213,grit,stone);
  b(0,4.391,z-.548,16.81,.076,.311,steel,metal);
  b(0,7.326,z-.53,8.307,.296,.215,ash,metal);
  for(const q of [-1,1]){
    const x=2.017*q;
    b(x,4.683,z-.514,3.845,2.442,.144,fir,metal);
    for(let j=-3;j<=3;j++)b(x+j*.542,4.716,z-.603,.491,2.377,.07,j%3?ash:steel,metal);
    for(const h of [4.684,7.121])b(x,h,z-.672,3.866,.066,.185,bronze,brass);
  }
  // Shallow plant intake and raised concrete equipment pads.
  b(5.741,.454,z-1.093,4.115,.559,1.541,grit,stone);
  louvres(5.734,1.019,z-1.498,3.798,2.762,17,ash);
  for(const q of [-1,1])b(5.734+q*1.881,1.011,z-1.044,.108,2.757,1.151,slate,metal);
  b(5.734,3.793,z-1.082,3.946,.095,1.277,steel,metal);
  // A lean-to sized for two linen cages and the adjacent carton rack.
  const x=-.177;
  b(x,.402,z-1.832,6.059,.466,2.911,sand,stone);
  b(x,.799,z-3.284,6.067,.076,.044,[.63,.174,.071],metal);
  b(x,3.608,z-1.971,6.287,.137,3.164,ash,metal);
  for(const q of [-1,1]){
    const u=x+q*2.841;
    b(u,.851,z-3.052,.096,2.809,.119,steel,metal);
    b(u,3.449,z-1.928,.138,.167,3.05,steel,metal);
    b(u,.798,z-3.476,.174,.912,.181,honey,metal);
    b(u,1.471,z-3.475,.18,.094,.189,porcelain,metal);
    lit(x+q*1.25,3.563,z-1.749,.687,.066,.129,lamp,1.971);
  }
  for(let j=0;j<3;j++){
    const u=x-1.844+1.347*j,v=z-1.647-j*.243;
    b(u,1.006,v,1.042,.081,.974,steel,metal);
    for(const q of [-1,1])for(const s of [-1,1]){
      emit('disc',u+q*.431,.868,v+s*.382,.164,.164,.087,ink,metal,Math.PI/2);
      b(u+q*.48,1.087,v+s*.45,.04,1.338,.041,steel,metal);
    }
    for(let k=0;k<7;k++)b(u,1.157+.208*k,v-.456,1,.027,.029,ash,metal);
    for(let k=0;k<5;k++)b(u+(k-2)*.177,1.094,v-.463,.021,1.313,.024,steel,metal);
    for(const q of [-1,1])for(let k=0;k<3;k++)b(u+q*.482,1.244+k*.571,v,.033,.041,.913,steel,metal);
    for(let k=0;k<j+1;k++){
      b(u,1.089+k*.352,v,.794,.338,.754,k===1?green:j===2?grit:honey,wood);
      b(u,1.191+k*.352,v-.381,.373,.127,.018,paper,metal);
    }
  }
  f.mark('return cages',x-.497,z-2.346,1.301);
}
