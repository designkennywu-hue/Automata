// River Court 334. Sheltered walk and cycle parking on the void deck side,
// a planted drain and a low, open approach to the park bridge.
// LTA Walk2Ride https://www.lta.gov.sg/content/ltagov/en/getting_around/active_mobility/walking_cycling_infrastructure/walking.html
// PUB https://www.pub.gov.sg/Public/Places-of-Interest/Our-Reservoirs-and-Waterways/Chestnut-Drive-Outlet-Drain
import {lay} from '../meshes.js';
import {tube,box} from './under-base.js';
const {sin,cos,hypot}=Math;
const pale=[.685,.667,.583],sand=[.542,.482,.376],ash=[.287,.321,.318],
  iron=[.064,.096,.097],jade=[.042,.187,.154],teal=[.122,.36,.342],
  copper=[.559,.248,.074],oak=[.345,.192,.086],lit=[.953,.811,.563];

// Keep real mitres at each turn. The 3.2 m walk runs from the 64 mm
// deck to the 50 mm grade of the adjoining sidewalk at world x = -273.
// Place the mesh origin at this joint to avoid rounding a narrow crack.
function footway(P,f){
  const x=-273,z=7780,centre=[f.at(.92,-6.93),f.at(.92,-34),[-253,z],[x,z]];
  const axes=centre.slice(1).map(([X,Z],i)=>{
    const dx=X-centre[i][0],dz=Z-centre[i][1],l=hypot(dx,dz);
    return [-dz/l,dx/l];
  });
  const paving=[],band=[];
  const quad=(faces,P,N)=>faces.push({P,N:Array(4).fill(N)});
  let row;
  centre.forEach(([X,Z],i)=>{
    const a=axes[i-1]??axes[0],b=axes[i]??a;
    const k=1/(1+a[0]*b[0]+a[1]*b[1]);
    const vertex=(s,h)=>[X-x+s*k*(a[0]+b[0]),h,Z-z+s*k*(a[1]+b[1])];
    const next=[-1.6,-1.426,1.426,1.6].map(s=>vertex(s,i?0:.014));
    next.unshift(vertex(-1.6,-.16));next.push(vertex(1.6,-.16));
    if(row)for(let j=0;j<5;j++){
      const side=j===0?-1:j===4?1:0;
      quad(j===2?paving:band,[row[j],row[j+1],next[j+1],next[j]],
        side?[a[0]*side,0,a[1]*side]:[0,1,0]);
    }
    row=next;
  });
  const [u,v]=f.local(x,z);
  for(const [name,faces,c] of [['courtPaving',paving,sand],['courtBand',band,ash]]){
    lay(name,faces);P(u,.05,v,1,1,1,'paving',c,0,-f.a,name);
  }
}

// Share the wheel and low step-through frame across both spaces. The nearer
// bike has a carrier box. The other is parked front-wheel in against a hoop.
function cycles(b){
  const trim=[],paint=[];
  for(const x of [-.527,.527]){
    const rim=i=>[x+.298*cos(i*Math.PI/8),.323+.298*sin(i*Math.PI/8),0];
    tube(trim,Array.from({length:17},(_,i)=>rim(i)),.025,5,true);
    for(let i=0;i<8;i+=2)tube(trim,[rim(i),rim(i+8)],.006,3);
  }
  const rear=[-.527,.323,0],seat=[-.19,.665,0],crank=[-.091,.28,0],stem=[.361,.713,0];
  tube(paint,[rear,seat,crank,rear],.022,5,true);
  tube(paint,[seat,[.081,.463,0],stem],.019,5);
  tube(paint,[crank,[.041,.292,0],stem],.036,5);
  tube(paint,[[.527,.323,0],stem,[.307,.927,0]],.024,5);
  tube(trim,[seat,[-.254,.852,0]],.018,4);
  tube(trim,[[.21,.931,-.27],[.307,.927,0],[.21,.931,.27]],.018,5);
  box(trim,-.376,.835,-.072,-.145,.899,.072);
  for(const v of [-.094,.094]){
    tube(trim,[rear,[-.62,.699,v]],.012,4);
    box(trim,-.188,.269,v-.029,.017,.301,v+.029);
  }
  box(trim,-.797,.686,-.122,-.298,.712,.122);
  lay('courtCycleTyres',trim);lay('courtCycleFrame',paint);
  for(const [x,v,a,col] of [[5.11,-14.017,Math.PI,copper],[4.86,-9.643,0,teal]]){
    b(x,.061,v,1,1,1,'plain',iron,180,a,'courtCycleTyres');
    b(x,.061,v,1,1,1,'plain',col,180,a,'courtCycleFrame');
    if(a){
      b(x+.559,.773,v,.416,.233,.344,'ribs',copper,180);
      b(x+.559,1.006,v,.43,.037,.361,'plain',iron,180);
      b(x+.559,.891,v-.176,.311,.043,.012,'plain',pale,180);
    }
  }
}

export function courtGarden(P,frame){
  footway(P,frame);
  const b=(x,y,z,w,h,d,m,c,r=440,a=0,mesh='box')=>P(x,y,z,w,h,d,m,c,r,a,mesh);
  // The walkway has one supporting line, set opposite the bicycle
  // entrance. Edge gutters discharge through the two end stanchions.
  const lo=-26.26,hi=-6.87,len=hi-lo,v=(lo+hi)/2;
  b(.92,2.953,v,3.87,.134,len,'ribs',pale,900);
  for(const x of [-1.024,2.864]){
    b(x,2.887,v,.091,.214,len,'plain',jade,900);
    b(x,3.002,v,.104,.032,len+.013,'plain',teal);
  }
  b(-.429,2.648,v,.167,.146,len,'plain',iron);
  for(let i=0;i<5;i++){
    const z=-7.703-i*4.425;
    b(-.427,0,z,.167,2.648,.204,'plain',jade,900);
    b(-.427,0,z,.226,.463,.28,'tile',teal);
    b(.887,2.794,z,3.698,.159,.107,'plain',jade,440);
    if(i<4){
      b(.844,2.887,z-2.212,.209,.066,1.349,'plain',iron,180);
      b(.844,2.87,z-2.212,.169,.017,1.293,'glow',lit,180);
    }
    if(i===0||i===4){
      b(-.939,.164,z,.096,2.745,.096,'plain',teal,180);
      b(-1.107,.134,z,.415,.099,.094,'plain',teal,180);
      b(-1.351,.024,z,.49,.068,.653,'ribs',iron,180);
    }
  }

  // Cycle bay opens sideways onto the path, with a 1.6 m manoeuvring
  // space ahead of the front wheels. Three inverted U stands on shoes.
  b(4.532,-.062,-11.82,4.024,.123,7.066,'paving',ash,0);
  b(4.672,2.821,-11.82,3.588,.116,7.123,'ribs',teal,900);
  b(6.355,2.629,-11.82,.154,.192,7.123,'plain',jade);
  for(const z of [-8.638,-14.977]){
    b(6.355,.061,z,.147,2.568,.176,'plain',jade);
    b(4.59,2.692,z,3.373,.129,.153,'plain',iron);
  }
  for(const z of [-9.852,-11.82,-13.788]){
    for(const x of [4.61,5.464]){
      b(x,.061,z,.152,.033,.169,'plain',iron,180);
      b(x,.094,z,.064,.763,.064,'plain',ash,180);
      b(x,.662,z,.072,.094,.072,'plain',copper,180);
    }
    b(5.037,.857,z,.918,.063,.064,'plain',ash,180);
    b(5.037,.337,z,.79,.041,.045,'plain',ash,180);
    b(4.842,.063,z+.922,2.79,.007,.073,'plain',pale,180);
  }
  cycles(b);
  // Three shallow filter beds interrupted by small check dams. The
  // lower planting faces the apartment so the desk retains its view.
  for(const [j,z] of [-10.052,-16.52,-22.988].entries()){
    b(-2.334,-.079,z,2.033,.142,6.336,'raw',[.14,.11,.061]);
    b(-.994,-.028,z,.611,.067,6.403,'ribs',ash,440);
    b(-1.247,.039,z,.086,.008,6.403,'plain',iron,180);
    b(-3.419,-.031,z,.137,.185,6.448,'raw',ash);
    b(-2.348,-.029,z-3.211,2.003,.165,.102,'raw',ash);
    for(let i=0;i<10;i++){
      const x=-2.369+.478*cos(i*3.23+j),v=z-2.79+i*.621;
      b(x,.037,v,1.38,.46+.4*cos(i+2*j)**2,1.234,'leaf',i%3?
        [.113,.209,.047]:[.201,.272,.054],180,i+j,'cloudReeds');
      if(i%4===1)b(-2.238-.56*sin(i),-.13,v,.748,.356,.549,'rock',ash,180,i,'frust');
    }
  }
  // Shaded seat at the change of bearing, well clear of the inside turn.
  b(3.729,-.079,-33.224,2.53,.135,4.138,'paving',ash,0);
  for(const z of [-34.041,-32.427]){
    b(4.149,.056,z,.498,.399,.144,'raw',pale);
    b(4.352,.455,z,.064,.497,.079,'plain',iron,180);
  }
  for(const x of [3.961,4.124,4.287])b(x,.455,-33.234,.149,.061,2.18,'plain',oak,180);
  b(4.291,.671,-33.234,.061,.211,2.181,'plain',oak,180);

  // The centre of the green remains open from the desk through the
  // original riverside tree line. Alternate shade along the diagonal.
  for(const [i,[x,z,h]] of [[9.64,-14.53,7.8],[5.24,-23.69,6.91],[8.29,-34.38,10.3],
    [-16.22,-19.32,8.81],[-22.46,-40.11,9.7],[-16.74,-50.86,8.6],[-26.49,-64.63,11.7],
    [-30.71,-72.84,7.71],[-29.34,-89.21,9.69],[-43.78,-92.71,11.45],[-54.61,-105.95,8.75]].entries())
    b(x,-.116,z,h*(.824+.08*sin(i)),h,h*.855,'leaf',
      i%2?[.052,.164,.068]:[.087,.207,.054],1550,i*2.31,'leaf');
  for(const [u,v] of [[3.76,-30.55],[-2.119,-44.965],[-23.82,-65.77],[-44.28,-99.095],frame.local(-268,7782.42)]){
    b(u,0,v,.132,3.417,.132,'plain',iron);
    b(u,3.417,v,.329,.188,.328,'glow',lit);
    b(u,3.605,v,.483,.065,.471,'plain',teal);
  }
}
