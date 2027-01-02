// Crown Hill. The entrance and timber stair use the street floor as their
// datum. Reference for the painted spindles, newels and green runner
// https://lid.zoocdn.com/645/430/cd95a020a422a464fef184ac405bb8f8fed5ff58.jpg
import {lay,MESH} from '../meshes.js';
import {tube,box} from './under-base.js';
import {stone,metal,plaster,wood,linen,tile,brass,ink,bronze,steel,walnut,paper,shade,lamp} from './room-kit.js';
import {glazing} from './vale-glass.js';
export const height=3.266,flightX=4.37,foot=-1.917,run=4.957,top=foot-run;
const oak=[.287,.112,.044],leaf=[.027,.11,.069],tar=[.036,.059,.056],
  olive=[.138,.208,.112],ochre=[.689,.425,.128],wall=[.678,.639,.502],ivory=[.849,.787,.641],
  haze=[.352,.427,.397],green=[.023,.131,.097],brassLeaf=[.641,.382,.128];

function spiral(K){
  // One batched spindle profile, repeated twice per riser on either side.
  // The upper guard turns the corner of the stairwell at the end of the flight.
  if(!MESH.inCrownTurns){
    const pins=[],rails=[],newels=[],cones=[];
    const post=(F,x,y,v,h,points,n)=>{
      tube(F,points.map(([t])=>[x,y+h*t,v]),t=>points[Math.round(t*(points.length-1))][1],n);
    };
    const turned=[[0,.019],[.12,.019],[.136,.024],[.157,.014],[.24,.022],[.28,.024],[.42,.014],[.53,.011],[.58,.019],[.62,.015],[.686,.012],[.87,.014],[.93,.021],[1,.021]];
    const newel=[[0,.066],[.375,.066],[.401,.075],[.424,.048],[.507,.041],[.561,.059],[.626,.062],[.778,.04],[.79,.066],[.921,.066],[.936,.077],[.947,.04],[.962,.065],[.99,.052],[1,.002]];
    const n=21;
    for(const s of [-1,1]){
      const x=flightX+s*.755;
      for(let j=0;j<n*2;j++){
        if(!j)continue;
        const p=(j+.22)/(2*n),y=height*(Math.floor(j/2)+1)/n;
        post(pins,x,y,foot-p*run,.949+p*height-y,turned,7);
      }
      for(const t of [0,1])post(newels,x,t*height,foot-run*t,1.101,newel,12);
      for(const dy of [.918,.958])tube(rails,[[x,dy,foot],[x,dy+height,top]],.039,9);
      tube(rails,[[x,.031,foot+.011],[x,height+.031,top]],.063,8);
      tube(rails,[[x,-.039,foot],[x,height-.039,top]],.053,8);
      for(let i=0;i<9;i++){
        const a=flightX+s*(.68-.076*i);
        box(cones,a-.027,.012,foot+.088,a+.027,.016,foot+.135);
      }
    }
    // The deep window shelf above the hall gets a real guard. The
    // handrail returns to the wall at the open edge of the landing.
    for(const x of [3.62,5.176])post(newels,x,height,-1.264,1.101,newel,12);
    for(let j=1;j<=12;j++)post(pins,3.62+1.556*j/13,height,-1.264,.959,turned,7);
    for(const y of [.052,.935,.978])tube(rails,[[3.54,height+y,-1.264],[5.58,height+y,-1.264]],.041,9);
    tube(rails,[[5.125,height+.963,top],[5.58,height+.963,top]],.041,9);
    for(let j=1;j<=3;j++){
      post(pins,5.125+.116*j,height,top,.963,turned,7);
      post(pins,5.176+.106*j,height,-1.264,.963,turned,7);
    }
    for(const [id,F] of Object.entries({Turns:pins,Oak:rails,Newels:newels,Beads:cones}))lay('inCrown'+id,F);
  }
  for(const [id,c,m,r] of [['Turns',ivory,wood,55],['Oak',oak,wood,138],['Newels',oak,wood,96],['Beads',brassLeaf,brass,35]])
    K.emit('inCrown'+id,0,0,0,1,1,1,c,m,0,.712,r);
}
function stairs(K,f){
  const {b}=K,n=21,d=run/n,r=height/n;
  f.flights=[{x:flightX,y:0,z:foot,run,rise:height,dir:-1,n}];
  for(let j=0;j<n;j++){
    const y=(j+1)*r,z=foot-d*(j+.5);
    b(flightX,y-.242,z,1.638,.232,d+.0018,oak,wood);
    b(flightX,y-.182,z+.5*d-.006,1.618,.139,.024,wall,wood);
    b(flightX,y-.048,z+.5*d-.012,1.639,.041,.055,oak,wood);
    b(flightX,y-.01,z,1.041,.01,j===n-1?d-.006:d+.005,olive,linen);
    b(flightX,y-r-.008,z+.5*d+.017,1.041,r+.008,.021,olive,linen);
    for(const s of [-1,1]){
      b(flightX+s*.486,y,z,.018,.002,d-.004,ochre,linen);
      b(flightX+s*.486,y-r+.003,z+.5*d+.029,.018,r-.006,.003,ochre,linen);
    }
    // A closed spandrel hides the unoccupied under-stair store.
    b(flightX,.001,z,1.537,Math.max(.024,y-.121),d+.0005,haze,plaster);
  }
  spiral(K);
}
function door(K){
  const {b,cyl,lit}=K;
  // Original green front door opened inward against the party wall.
  b(1.604,.011,-.61,.085,2.078,1.224,green);
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const y=[.135,.713,1.28][j],h=[.446,.459,.722][j],z=-.61+s*.278;
    b(1.659,y,z,.04,h,.487,shade(green,.63));
    b(1.69,y+.041,z,.027,h-.083,.405,shade(green,1.34));
  }
  for(const sign of [-1,1]){
    b(2.25+sign*.657,-.005,-.113,.086,2.121,.258,green);
    b(2.25+sign*.691,-.003,-.273,.09,2.218,.081,wall);
  }
  b(2.25,2.132,-.111,1.381,.07,.239,green);
  b(1.723,.947,-.608,.042,.09,.417,bronze,brass);
  b(1.735,1.144,-1.102,.046,.177,.065,brassLeaf,brass);
  b(1.801,1.245,-1.041,.053,.035,.181,bronze,brass);
  b(2.25,-.037,-.106,1.319,.043,.278,bronze,brass);
  b(2.25,.001,-.657,1.022,.011,.601,[.224,.111,.041],linen);
  for(const x of [1.805,2.696])b(x,.012,-.657,.021,.002,.551,ink,linen);
  // Doorbell tags and separate keys for the two upper tenants.
  b(3.287,1.031,.059,.183,.367,.104,tar,metal);
  for(const y of [1.087,1.242]){
    b(3.287,y,.121,.119,.054,.022,wall,metal);
    lit(3.287,y-.033,.126,.069,.012,.017,lamp,1.208);
  }
  for(const s of [-1,1]){
    cyl(2.25+s*.853,.907,.359,.045,.12,bronze,brass);
    b(2.25+s*.853,.943,.359,.072,.062,.077,bronze,brass);
  }
}
function delivery(K,f){
  const {b,cyl,lit,emit}=K;
  // Glazed timber cubbies with two letter slots and a lit receiving shelf.
  for(let i=0;i<2;i++){
    const z=-3.127-i*.921;
    b(1.33,.194,z,.344,1.621,.881,oak);
    b(1.522,.266,z,.075,.536,.796,green);
    b(1.564,.625,z,.032,.04,.405,bronze,brass);
    b(1.584,.631,z,.016,.017,.345,ink,metal);
    b(1.532,1.434,z,.068,.331,.814,haze);
    b(1.584,1.538,z,.04,.125,.252,bronze,brass);
    for(let j=0;j<=i;j++)b(1.61,1.561,z+.037*(j-i*.5),.012,.076,.018,ivory,metal);
    b(1.542,.804,z,.42,.064,.865,oak);
    b(1.545,1.378,z,.398,.053,.859,oak);
    lit(1.698,1.365,z,.041,.014,.673,lamp,1.421);
    for(const s of [-1,1])b(1.543,.865,z+s*.412,.388,.504,.04,oak);
    for(let k=0;k<=i;k++){
      const y=.871+.169*k,v=z+.068*k,w=.528-.124*k;
      b(1.611,y,v,.296,.168,w,i?paper:[.49,.291,.139]);
      b(1.762,y,v,.009,.169,.041,ochre,linen);
      b(1.617,y+.169,v,.287,.004,.041,ochre,linen);
      b(1.762,y+.035,v-.118,.005,.087,.159,ivory,linen);
      for(let t=0;t<6;t++)b(1.766,y+.058,v-.168+.014*t,.004,.046,.005+.002*(t%3),ink,linen);
    }
  }
  b(1.677,.039,-4.895,.227,.403,.511,tar,metal);
  for(let j=-1;j<=1;j++){
    const z=-4.906+.139*j;
    cyl(1.667,.316,z,.036,.55,oak,wood);
    emit('inHoop',1.667,.852,z,.104,.039,.104,bronze,brass);
  }
  b(2.246,.022,-6.15,2.083,2.099,.164,green);
  for(let i=0;i<2;i++){
    const x=1.786+i*.977;
    b(x,.207,-6.055,.833,1.72,.064,shade(green,1.58));
    for(let k=0;k<9;k++)b(x,1.323+.054*k,-6.018,.691,.028,.038,tar,metal);
    b(x+(i?-.342:.342),.953,-5.97,.026,.227,.061,bronze,brass);
  }
  f.mark('Parcel drawer 1',1.613,-3.127,1.048);
  f.mark('Parcel drawer 2',1.613,-4.048,1.222);
}
export function stairHall(K,A,w,f,host){
  const {b}=K,C=Array.from(w.data.slice(host.i+8,host.i+11)),glass=glazing(w,f);
  const wallAt=(x,X,y,Y)=>A.b((x+X)/2,y,-.124,X-x,Y-y,.248,C,stone,0,.47,1220);
  const east=host.length/2;
  wallAt(1.155,1.607,-.559,3.219);wallAt(2.893,3.801,-.559,3.219);wallAt(4.939,east,-.559,3.219);
  wallAt(1.607,2.893,2.656,3.219);wallAt(3.801,4.939,-.559,.614);wallAt(3.801,4.939,2.622,3.219);
  glass.end(1.607,2.893,2.166,2.653,2.653,.044,1);
  glass.end(3.801,4.939,.615,2.621,2.621,.029,1);glass.finish(0);
  A.b((5.62+east)/2,-.558,-4.376,east-5.62,3.78,8.252,C,stone,0,.447,1270);
  b(3.407,-.559,-4.281,4.513,.559,8.486,[.355,.329,.282],tile);
  b(1.169,0,-4.363,.042,3.18,8.217,wall,plaster);
  b(5.599,0,-4.363,.047,3.18,8.217,haze,plaster);
  b(3.384,0,-8.466,4.389,3.223,.084,haze,plaster);
  b(2.309,0,-6.323,2.32,3.239,.16,haze,plaster);
  b(2.299,3.128,-4.371,2.29,.089,8.245,wall,plaster);
  b(4.52,3.128,-.795,2.149,.089,1.058,wall,plaster);
  for(const x of [1.226,5.541]){
    b(x,.001,-4.341,.072,.168,8.119,ivory);
    b(x,1.136,-4.341,.051,.048,8.12,oak);
  }
  door(K);delivery(K,f);stairs(K,f);
  for(const [x,z,y] of [[2.368,-1.073,3.117],[2.461,-4.376,3.117],[4.37,-3.984,6.201],[2.391,-7.918,6.201]]){
    K.pendant(x,y-.38,z,y,1);
    K.point(x,y-.519,z,4.04,[1,.788,.546],2.467);
  }
}
