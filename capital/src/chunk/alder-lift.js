// The transparent landings, narrow door stiles and deep, double-height
// sightlines are based on photographs of two completed shopping arcades.
// https://lutz-aufzuege.de/aufzuege/ausstattungsmerkmale/glasaufzug/
// https://www.kone.cn/en/stories-and-references/references/jem.aspx
// An original pair with rolled bronze ends and Alder's dark green enamel.
// Left cabin parked at ground, right at the gallery. Closed glass barriers
// stay put. The nearby public stair is the actual connection between levels.
import {lay,MESH} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {wood,metal,stone,brass,linen,china,glow} from './room-kit.js';

const {sin,cos,PI}=Math;
const pine=[.032,.144,.121],ink=[.015,.025,.029],black=[.007,.012,.016],
  iron=[.083,.127,.132],brushed=[.453,.496,.451],opal=[.767,.803,.758],
  brassLeaf=[.712,.376,.124],aged=[.325,.173,.068],sienna=[.258,.082,.031],
  timber=[.386,.152,.049],pale=[.937,.794,.546],teal=[.288,.998,.761];

function make(){
  if(MESH.alderButton)return;
  // Fine plates, labels and embossing share a single disc mesh.
  const F=[];
  for(let i=0;i<16;i++){
    const a=i*PI/8,b=(i+1)*PI/8,p=(t,z)=>[.5*cos(t),.5+.5*sin(t),z];
    quad(F,[p(a,-.5),p(a,.5),p(b,.5),p(b,-.5)],[cos(a),sin(a),0]);
    for(const s of [-.5,.5]){
      const m=[0,.5,s];
      quad(F,[p(a,s),p(b,s),m,m],[0,0,s]);
    }
  }
  lay('alderButton',F);
  // Custom strokes, centred on the sign board. Scale in real metres.
  for(const [id,path] of [
    ['Ground',[[.288,.301],[.182,.43],[-.183,.43],[-.326,.289],[-.326,-.295],
      [-.178,-.43],[.186,-.43],[.314,-.307],[.314,-.046],[.018,-.046]]],
    ['First',[[-.211,.223],[.041,.43],[.041,-.43]]],
    ['Rise',[[-.405,-.123],[0,.225],[.405,-.123]]],
    ['Fall',[[-.405,.123],[0,-.225],[.405,.123]]]
  ]){
    const G=[];
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[x,y]=path[j],d=.058/Math.hypot(x-a,y-b),h=d*(x-a),k=d*(y-b);
      quad(G,[[a-k,b+h,0],[a+k,b-h,0],[x+k,y-h,0],[x-k,y+h,0]],[0,0,1]);
    }
    lay('alder'+id,G);
  }
  // Half-round ribbed return. The dark recess behind each fin is open
  // at the top and closed by the bronze shoe and capital on each deck.
  const drum=[],flutes=[];
  const point=(a,y,r=.186)=>[r*sin(a),y,r*cos(a)];
  for(let i=0;i<22;i++){
    const a=PI*(i/22-.5),b=a+PI/22;
    quad(drum,[point(a,0),point(a,1),point(b,1),point(b,0)],[sin(a),0,cos(a)]);
    if(i%2===1)tube(flutes,[point(a,0,.193),point(a,1,.193)],.008,5);
  }
  lay('alderDrum',drum);lay('alderFlutes',flutes);
  // Window markings are tiny leaf-shaped transfers on the landing leaves.
  const motif=[];
  for(let i=-4;i<=4;i++){
    const x=i*.065;
    quad(motif,[[x-.021,0,0],[x-.012,.024,0],[x+.021,.041,0],[x+.012,.013,0]],[0,0,1]);
  }
  lay('alderLeaves',motif);
  // The sun-and-leaf device from the atrium is carried on a smaller
  // brass inlay opposite the doors, at the height of a passenger's eye.
  const crest=[];
  for(const s of [-1,1]){
    const p=(x,y)=>[s*x,y,0];
    for(let j=0;j<3;j++){
      const x=.019+.038*j,y=.044*j;
      quad(crest,[p(x,y),p(x+.117,y+.016),p(x+.191,y+.09),p(x+.076,y+.076)],[0,0,1]);
    }
  }
  quad(crest,[[0,.066,0],[.038,.165,0],[0,.237,0],[-.038,.165,0]],[0,0,1]);
  lay('alderCrest',crest);
  const rails=[],pins=[];
  for(const s of [-1,1]){
    tube(rails,[[s*.892,.945,.775],[s*.892,.945,-.053],[s*.866,.945,-.114],
      [s*.786,.945,-.142],[0,.945,-.142]],.022,8);
    for(const t of [.083,.649])tube(pins,[[s*.892,.945,t],[s*.956,.942,t]],.012,6);
    tube(pins,[[s*.635,.944,-.142],[s*.635,.942,-.248]],.012,6);
  }
  lay('alderRail',rails);lay('alderStuds',pins);
  // A service weight slides on a separate pair of guides. Clamp plates
  // stand proud of the stack and catch light through the vacant shaft.
  const plates=[];
  for(let j=0;j<13;j++)box(plates,-.236,.073*j,0,.236,.073*j+.066,.105);
  lay('alderWeights',plates);
}

export function alderLift(f,K,V,glass,{pitch,lobby,levels}){
  make();
  const {back,H}=V;
  // Depth is measured from the rear building line, positive into court.
  const b=(x,y,z,w,h,d,c,m=metal)=>K.emit('box',x,y,back+z,w,h,d,c,m,0,.348,148);
  const o=(mesh,x,y,z,w,h,d,c,m=metal,r=.642)=>
    K.emit('alder'+mesh,x,y,back+z,w,h,d,c,m,0,r,148);
  const disc=(x,y,z,r,d,c,m=metal,seed=.735)=>o('Button',x,y-r,z,r*2,r*2,d,c,m,seed);
  const mark=(symbol,x,y,z,h,c=pale,m=glow)=>o(symbol,x,y,z,h,h,1,c,m,1.757);
  const lamp=(x,y,z,w,h,d,c=pale)=>K.lit(x,y,back+z,w,h,d,c,1.59);
  const pane=(x,X,y,h,z)=>glass.end(x,X,y,y+h,y+h,back+z,1);
  const crown=H-.252,post=1.526;
  // The rising service apron is concealed inside a solid plinth beneath
  // the rear seat. All visible hoistway walls are in the surveyed rebate.
  b(0,.002,-.214,5.319,.55,.406,iron,stone);
  b(0,.539,-.428,5.304,crown-.539,.017,ink);
  b(0,.021,.319,.456,crown-.02,1.412,iron);
  b(0,.018,1.013,.754,crown-.018,.076,pine);
  b(0,crown,.363,5.818,.129,1.551,aged,brass);
  for(const s of [-1,1]){
    const x=s*post;
    b(s*.35,.044,1.064,.041,crown-.071,.056,brassLeaf,brass);
    b(s*.417,.009,.904,.107,crown-.019,.467,iron);
    b(s*.415,.024,1.144,.047,crown-.061,.021,aged,brass);
    b(s*2.615,.007,.312,.097,crown-.014,1.411,pine);
    b(s*2.703,.012,.627,.257,crown-.027,.678,iron);
    // Side rail behind the glazed shoulders. A ribbed shoe ties it to
    // each guide bracket, with a tell-tale lubricant reservoir.
    for(const q of [-1,1]){
      const u=x+q*1.022;
      b(u,.057,.375,.041,crown-.125,.087,brushed);
      b(u+q*.042,.048,.373,.038,crown-.096,.188,iron);
      for(let i=0;i<5;i++)b(u+q*.023,.553+i*1.766,.375,.084,.106,.231,aged,brass);
      b(x+q*.882,.033,-.31,.058,crown-.095,.083,iron);
    }
    const winch=s===1?0:pitch;
    const t=x+s*.364;
    if(s===1){
      b(x,.005,.452,1.96,.015,1.053,black);
      for(let k=0;k<7;k++)b(x,.019,.181+k*.105,1.912,.024,.041,iron);
    }
    // The guide plane sits behind the cabin back, even where the car
    // is parked on the other storey. Leave the timber panel unobstructed.
    b(t,winch+.791,-.402,.593,1.153,.021,black);
    o('Weights',t,winch+.893,-.391,1,1,.508,iron);
    for(const q of [-1,1]){
      b(t+q*.282,.553,-.348,.047,crown-.592,.034,brushed);
      b(t+q*.253,winch+.857,-.354,.037,1.01,.032,brassLeaf,brass);
      b(t+q*.082,winch+1.926,-.372,.02,crown-winch-1.926,.022,brushed);
      b(t,winch+1.287+q*.518,-.356,.614,.071,.072,aged,brass);
    }
    for(let i=0;i<3;i++){
      const y=(s===1?pitch:0)+2.593;
      b(x+(i-1)*.091,y,.131,.024,crown-y,.024,iron);
    }
    // Car floor and ceiling, pocket doors and rear bench. Translucency
    // is kept on the two outer entrance leaves, avoiding stacks of glass.
    const floor=s===1?pitch:0;
    b(x,floor+.003,.334,1.967,.025,1.278,brushed);
    b(x,floor+.028,.334,1.846,.009,1.213,[.231,.29,.291],stone);
    b(x,floor+.037,-.087,1.855,.501,.427,sienna,wood);
    b(x,floor+.534,-.094,1.874,.058,.447,[.209,.274,.203],linen);
    b(x,floor+.593,-.27,1.876,1.752,.076,timber,wood);
    for(let j=-6;j<=6;j++){
      b(x+j*.14,floor+.604,-.226,.122,1.709,.021,j%3?sienna:timber,wood);
    }
    disc(x,floor+1.601,-.204,.356,.019,brassLeaf,brass);
    disc(x,floor+1.601,-.19,.323,.013,pine);
    o('Crest',x,floor+1.522,-.18,1,1,1,pale,brass);
    b(x,floor+.037,.511,1.813,.004,.012,brassLeaf,brass);
    for(const q of [-1,1]){
      const u=x+q*.953;
      b(u,floor+.028,.38,.052,2.35,1.247,pine);
      b(x+q*.909,floor+.053,.39,.063,.226,1.181,brushed);
      b(x+q*.923,floor+.298,.38,.016,2.012,1.173,aged,brass);
      b(x+q*.971,floor+2.361,.379,.117,.149,.25,iron);
      b(x+q*.976,floor+.087,.379,.107,.124,.253,iron);
      lamp(x+q*.849,floor+.59,-.201,.041,1.684,.049);
      b(x+q*.807,floor+.074,.93,.204,2.252,.066,brushed);
      b(x+q*.758,floor+.099,.969,.029,2.175,.017,aged,brass);
    }
    o('Rail',x,floor,0,1,1,1,brushed);
    o('Studs',x,floor,0,1,1,1,aged,brass);
    b(x,floor+2.342,.341,1.979,.214,1.314,iron);
    b(x,floor+2.304,.327,1.893,.044,1.227,opal,china);
    for(const z of [-.109,.723])lamp(x,floor+2.287,z,1.62,.019,.074);
    b(x,floor+2.556,.135,.569,.141,.44,brushed);
    // The cars deliberately park on opposite levels so the fixed guide
    // shoes and the vacant shaft can be compared from each landing.
    for(let j=0;j<levels;j++){
      const y=j*pitch,active=j===(s===1?1:0),dir=j===0?'Rise':'Fall';
      const top=j===0?pitch-.253:crown;
      const height=top-y;
      const side=s*2.727;
      o('Drum',side,y+.051,.985,1,height-.106,1,aged,brass);
      o('Flutes',side,y+.057,.985,1,height-.12,1,brassLeaf,brass);
      for(const h of [y+.018,top-.076])b(side,h,.986,.408,.064,.427,pine);
      b(x,y+.003,1.101,2.048,.019,.247,brushed);
      for(const z of [1.073,1.121])b(x,y+.021,z,1.497,.004,.013,ink);
      for(const q of [-1,1]){
        const leaf=x+q*.36;
        pane(leaf-.358,leaf+.358,y+.035,2.282,1.041);
        b(leaf,y+.029,1.042,.717,.104,.059,brushed);
        b(leaf,y+2.255,1.042,.717,.074,.059,brushed);
        b(x+q*.018,y+.132,1.042,.034,2.125,.043,iron);
        o('Leaves',leaf,y+1.063,1.046,1,1,1,pale,china);
        b(x+q*.721,y+.027,1.069,.054,2.342,.081,brushed);
        b(x+q*.772,y+.023,1.075,.039,2.397,.294,aged,brass);
        b(x+q*.788,y+.036,1.219,.041,2.369,.022,brassLeaf,brass);
        pane(x+q*.918-.118,x+q*.918+.118,y+.107,2.296,1.158);
        b(x+q*.918,y+.024,1.155,.252,.148,.064,iron);
        b(x+q*.918,y+1.046,1.168,.244,.069,.017,brassLeaf,brass);
        b(x+q*1.04,y+.022,1.102,.071,2.393,.161,pine);
        if(active)lamp(x+q*.808,y+.208,1.191,.018,2.031,.026,teal);
      }
      b(x,y+2.327,1.094,1.506,.087,.245,brushed);
      b(x,y+2.415,1.021,2.151,.368,.286,pine);
      b(x,y+2.416,1.168,2.163,.025,.031,brassLeaf,brass);
      b(x,y+2.487,1.171,.754,.229,.033,black);
      mark(s===1?'First':'Ground',x-.121,y+2.596,1.192,.154,active?teal:pale);
      mark(s===1?'Fall':'Rise',x+.131,y+2.603,1.192,.153,active?teal:pale);
      if(active)lamp(x,y+2.342,1.218,1.466,.023,.02,teal);
      // Flush tactile discs and their raised direction glyphs.
      const call=s*.251;
      b(call,y+.951,1.072,.166,.349,.036,brassLeaf,brass);
      disc(call,y+1.123,1.097,.052,.022,black);
      disc(call,y+1.123,1.109,.038,.011,active?teal:opal,active?glow:china,1.458);
      mark(dir,call,y+1.123,1.133,.051,ink,metal);
      for(const q of [-1,1])disc(call,y+1.121+q*.148,1.093,.006,.01,aged,brass);
      // Through-glazed maintenance transom below the existing clock.
      pane(x-.998,x+.998,y+2.783,height-2.805,.996);
      b(x,y+2.774,1.109,2.158,.057,.18,aged,brass);
      b(x,top-.071,1.101,2.227,.071,.185,pine);
      for(const q of [-1,1])b(x+q*1.027,y+2.78,1.093,.072,height-2.798,.186,brushed);
    }
  }
  for(let j=0;j<levels;j++){
    const y=j*pitch;
    mark(j===0?'Ground':'First',0,y+1.763,1.055,.292,pale,china);
    for(const s of [-1,1])b(s*.145,y+1.446,1.054,.103,.014,.012,brassLeaf,brass);
  }
  // Keep the existing paired clock ahead of a dark, continuous backboard.
  b(0,pitch+2.677,1.013,1.386,1.378,.095,pine);
  f.special.alderlift=[-.284,lobby+3.761,1.621,-4,-1,62];
  f.special.aldercar=[1.069,lobby+2.45,pitch+1.49,-9,4,66];
}
