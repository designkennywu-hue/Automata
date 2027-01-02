// An original red enamel board and a 1:8 paint sample using the same
// brush paths. Reference for the plain red field and dense pale lettering
// https://www.timeout.com/hong-kong/restaurants/ladies-street-sik-faan
import {MESH,lay} from '../meshes.js';
import {quad,box} from './under-base.js';
import {shade,stone,tile,metal,brass,china,linen,glow,ink,paper,walnut,bronze,steel} from './room-kit.js';
const {cos,sin,PI,hypot}=Math,oxblood=[.272,.014,.019],scarlet=[.646,.048,.029],
  rice=[.937,.811,.538],gilt=[.868,.481,.131],green=[.025,.138,.133],cream=[1,.854,.619];

// Character grid in the sign painter’s working direction, top to bottom.
// The short diagonal strokes taper. The broad ones carry a blunt heel.
const copy=[
  [ // 餐
    [34,5,32,23],[32,11,52,9],[22,20,10,35],[21,25,47,22,33,37,9,46],[20,32,31,37],
    [57,13,86,10,78,25,62,36,53,39],[60,20,76,31,96,38],
    [49,35,32,49,6,61],[49,37,69,50,95,57],[49,48,53,55],
    [32,57,32,94,48,89],[32,57,69,56,68,73,33,74],[35,66,66,65],
    [49,75,68,86,90,93],[78,75,64,83]
  ],
  [ // 具
    [27,10,26,72],[26,11,74,8,72,70],[29,26,72,24],
    [26,41,72,39],[27,55,71,54],[7,73,94,70],[38,77,29,86,10,95],[61,78,86,93]
  ],
  [ // 回
    [12,11,15,95],[12,13,88,10,85,94],[15,85,85,83],
    [33,34,34,68],[33,35,66,33,65,67],[35,61,65,60]
  ],
  [ // 收
    [16,22,14,71,37,61],[36,6,36,95],[64,7,56,32,44,47],
    [57,28,94,25],[82,29,77,50,67,69,57,81,42,92],[52,43,59,59,73,77,95,90]
  ]
];

function brushes(){
  if(MESH.inkReturnCopy)return;
  const strokes=[],gold=[],logo=[],field=[],normal=[0,0,1];
  let coat=0;
  function stroke(F,x,y,u,v,w,d=0,taper=.7){
    const a=(v-y)*w/hypot(u-x,v-y),b=(x-u)*w/hypot(u-x,v-y);
    const pt=(t,s)=>[x+t*(u-x)+s*a,y+t*(v-y)+s*b,d];
    quad(F,[pt(-.025,.82),pt(.954,taper),pt(1.016,-taper*.85),pt(.033,-1.08)],normal);
  }
  function path(F,w,p){
    for(let j=2;j<p.length;j+=2)stroke(F,...p.slice(j-2,j+2),w,.00015*++coat);
  }
  for(let i=0;i<copy.length;i++){
    const start=-1.091+i*.717;
    for(const p of copy[i])path(strokes,i===0?.023:i===2?.034:.031,
      p.map((d,j)=>j%2?.949-d*.00763:start+d*.00678));
  }
  // Blue-green enamel medallion with a rice bowl in reserve.
  const circle=t=>[-1.494+.348*cos(t),.571+.348*sin(t)];
  for(let j=0;j<40;j++){
    const a=circle(PI*j/20),b=circle(PI*(j+1)/20);
    quad(field,[[...a,0],[...b,0],[-1.494,.571,0],[-1.494,.571,0]],normal);
    stroke(gold,...a,...b,.016);
  }
  path(logo,.021,[-1.738,.586,-1.237,.583]);
  path(logo,.021,[-1.586,.346,-1.391,.346]);
  for(let j=0;j<13;j++){
    const h=.158*j/13,y=.549-h,r=.219*Math.sqrt(1-(h/.185)**2);
    stroke(logo,-1.49-r,y,-1.49+r,y,.011,.002+.0009*j,1);
  }
  for(const u of [-1.602,-1.495,-1.388])
    path(logo,.016,[u,.628,u-.026,.705,u+.013,.776,u+.003,.827]);
  for(const y of [.093,1.026])box(gold,-1.898,y,-.012,1.898,y+.016,.004);
  for(const x of [-1.911,1.895])box(gold,x,.091,-.012,x+.016,1.045,.004);
  for(const [mesh,F] of Object.entries({Copy:strokes,Frame:gold,Bowl:logo,Field:field}))lay('inkReturn'+mesh,F);
}

function sign(K,x,y,z,a,s,lit){
  brushes();
  function item(mesh,u,h,v,w,H,d,c,m,phase=.42){
    K.emit(mesh,x+s*(u*cos(a)+v*sin(a)),y+h*s,z+s*(v*cos(a)-u*sin(a)),w*s,H*s,d*s,c,m,a,phase,lit?190:48);
  }
  item('box',0,0,0,3.984,1.131,.182,lit?green:walnut,lit?metal:linen);
  item('box',0,.042,.098,3.902,1.057,.035,lit?oxblood:scarlet,china);
  for(const [mesh,v,c] of [['Field',.12,green],['Frame',.128,gilt],['Bowl',.127,cream],['Copy',.126,rice]]){
    const bright=lit&&(mesh==='Bowl'||mesh==='Copy');
    item('inkReturn'+mesh,0,0,v,1,1,1,c,bright?glow:mesh==='Frame'?brass:china,bright?1.263:.471);
  }
  for(const u of [-1.848,1.848])for(const h of [.143,.989])
    item('disc',u,h,.127,.047,.047,.017,bronze,brass);
}
export function signProof(f,K){
  const x=2.594,z=3.544,y=.809;
  const a=PI+.551,s=.125;
  sign(K,x,y+.034,z,a,s,false);
  for(const t of [-.177,.177]){
    const u=x+t*cos(a),v=z-t*sin(a);
    K.b(u,y,v,.04,.034,.16,walnut,undefined,a);
    K.b(u+.022*sin(a),y+.021,v+.022*cos(a),.029,.041,.014,bronze,brass,a);
  }
  f.mark('return sign proof',x,z,y+.104);
}
export function returnSign(n,K,f){
  const {b,cyl,lit}=K;
  // The return sign looks over the standing seam roof. Two angle-iron
  // feet transfer the load to the canopy beams below.
  for(const x of [.526,3.602]){
    b(x,3.083,1.193,.216,.061,.932,steel,metal);
    b(x,3.106,1.406,.084,1.221,.091,ink,metal);
    for(const z of [.843,1.531])cyl(x,3.141,z,.067,.029,bronze,brass);
    for(const h of [3.36,4.198])b(x,h,1.493,.16,.104,.21,steel,metal);
  }
  sign(K,1.785,3.211,1.653,0,1,true);
  b(1.785,4.338,1.669,4.089,.061,.366,green,metal);
  b(1.785,4.337,1.853,4.101,.042,.024,bronze,brass);
  lit(1.785,3.17,1.664,3.784,.044,.085,[1,.493,.162],1.384);
  n.property.fixtures.push({role:'collection sign',x:f.x+1.785,y:f.y+3.785,z:f.z+1.779});
}

// Two paving bands turn the corner between the roofed dish return and
// the open-air tables. The apron and the wash grating rise together.
export function returnApron(K){
  courtBlade(K);
  const {b,cyl}=K;
  const slate=[.145,.151,.153],quarry=[.326,.26,.218],dark=[.07,.079,.082];
  b(-.12,-.064,1.347,8.206,.075,2.68,slate,stone);
  for(let i=0;i<10;i++){
    const u=-3.806+i*.82;
    b(u,.009,1.242,.813,.012,2.442,shade(quarry,.92+.033*(i*7%5)),tile|64);
    b(u,.01,2.574,.811,.017,.208,steel,stone);
  }
  for(let i=0;i<13;i++){
    const z=2.163-i*.962;
    b(4.369,-.018,z,.755,.037,.953,slate,stone);
    b(4.872,-.029,z,.219,.046,.95,steel,stone);
    if(i===3||i===7||i===10){
      b(4.368,.013,z,.504,.012,.736,dark,metal);
      for(const q of [-1,1])b(4.37+.247*q,.021,z,.029,.017,.761,steel,metal);
      for(let k=-5;k<=5;k++)b(4.365,.024,z+k*.064,.467,.011,.027,steel,metal);
    }
  }
  // A cast-in joint keeps the damp tiles off the foot of the party wall.
  b(.123,.018,.101,7.286,.125,.082,green,metal);
  for(const x of [-3.97,3.835]){
    b(x,.027,2.576,.096,.054,.134,bronze,brass);
    for(const h of [.059,.126])cyl(x,h,2.577,.081,.079,steel,metal);
    cyl(x,.131,2.577,.083,.028,gilt,brass);
  }
}

export function tableCourt(K){
  const {b}=K;
  const dark=[.126,.146,.149],pale=[.336,.327,.294],moss=[.147,.197,.178],brick=[.327,.174,.113];
  // Two narrow runs of reclaimed brick border a stone dining strip.
  // End bands turn across the path as it meets the asphalt.
  for(const q of [-1,1]){
    for(let j=0;j<15;j++){
      const x=q*3.785,z=(j-7)*1.249;
      b(x,-.057,z,.463,.072,1.242,j%3===0?moss:dark,stone);
      b(q*3.488,-.05,z,.126,.069,1.241,bronze,stone);
    }
  }
  const width=6.831/7;
  for(let i=-3;i<=3;i++){
    for(let j=-7;j<=7;j++){
      const x=i*width,z=j*1.249;
      const c=i===-3||i===3?brick:j%6===-1||j%6===5?moss:pale;
      b(x,-.062,z,width-.006,.078,1.243,shade(c,.749+.237*K.roll()),tile|128);
    }
  }
  for(const z of [-9.51,9.51])b(0,-.023,z,8.011,.038,.275,dark,stone);
}
// Both sides use the painter's original stencil. Keep the hanging frame
// clear of the condenser, the eaves light and the trolley's through lane.
function courtBlade(K){
  brushes();
  const {b,emit}=K,x=5.041,y=3.064,z=-2.276,s=1.048;
  b(4.259,2.928,z,.149,.622,.203,green,metal);
  for(const h of [3.034,3.411]){
    b(4.454,h,z,.398,.081,.091,bronze,brass);
    b(4.344,h-.036,z,.062,.162,.151,steel,metal);
  }
  b(x,y-.459,z,.921,.918,.152,green,metal);
  for(const q of [-1,1]){
    b(x,y-.422,z+q*.078,.854,.844,.026,scarlet,china);
    const a=q===1?0:PI;
    for(const [key,depth,c,m] of [['Field',.095,green,china],['Bowl',.101,cream,glow]]){
      emit('inkReturn'+key,x+q*1.494*s,y-.571*s,z+q*depth,s,s,s,c,m,a,1.321,136);
    }
    for(const h of [y-.435,y+.412])b(x,h,z+q*.094,.889,.023,.021,gilt,brass);
  }
  // The two shallow steel cupboards fit between existing wall ribs.
  // Removable slotted panels above a pair of bumper rails.
  for(const v of [-5.19,-6.25]){
    b(4.239,.525,v,.104,1.728,.941,green,metal);
    b(4.296,.57,v,.042,1.621,.872,steel,metal);
    b(4.325,1.523,v,.021,.571,.754,ink,metal);
    for(let i=0;i<8;i++)b(4.366,1.548+i*.069,v,.089,.026,.797,steel,metal);
    b(4.322,1.229,v+.321,.047,.186,.046,bronze,brass);
    b(4.326,.982,v,.028,.109,.655,oxblood,china);
    for(const q of [-1,1])b(4.397,.683,v+q*.292,.16,.387,.067,green,metal);
  }
  for(const h of [.705,1.014])b(4.481,h,-5.72,.067,.047,2.04,bronze,brass);
}
