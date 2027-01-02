// Court Walk south gateway. Positions are in the same local frame and
// absolute storey heights as courtKit. Only station 100.50 onwards changes.
const first=5.85, run=.29, rise=.15, n=24;
const stepX=i=>first+(i+.5)*run, floor=(i,down)=>down?7.2-(i+1)*rise:(i+1)*rise;
const rails=[[125.81,true],[129.32,true],[129.68,false],[133.36,false]];
const grip=(i,d)=>floor(i,d)+1.035;
// The two slopes mirror each other. The builder sweeps 60 mm sections
// through these points, never a row of horizontal pieces above the treads.
export const bridgeRails=rails.map(([v,d])=>[stepX(0),grip(0,d),stepX(n-1),grip(n-1,d),v]);

export function courtBridge(boxes,palette){
  const ids=[1782,1783,1771,'awning','link','descent','landing'];
  for(let i=boxes.length-1;i>=0;i--){
    const b=boxes[i];
    if(b.v0>=100.5&&b.v1<=134&&ids.includes(b.id))boxes.splice(i,1);
  }
  // Flat block colours double as a key to the trades and structure.
  Object.assign(palette,{
    bInk:[.063,.109,.154],bSpool:[.081,.206,.334],bIndigo:[.082,.298,.463],
    bLint:[.88,.826,.686],bWeft:[.951,.63,.189],bCuff:[.72,.231,.102],
    bReed:[.628,.416,.214],bSea:[.169,.425,.409],bLight:[.582,.717,.692],
    bFrame:[.144,.231,.244],bIron:[.314,.427,.436],bWare:[.696,.634,.509],
    bTile:[.442,.269,.205],bUmber:[.336,.191,.12],bStone:[.569,.529,.45]
  });
  const part=id=>(u0,u1,v0,v1,y,h,finish)=>{
    if(!(u0<u1&&v0<v1&&v0>=100.5&&v1<=134&&y<h&&palette[finish]))
      throw Error('Gateway bounds '+JSON.stringify({id,u0,u1,v0,v1,y,h,finish}));
    boxes.push({id,u0,u1,v0,v1,y,h,finish});
  };
  const link=part('link'),west=part(1782),east=part(1783),gate=part(1771),stall=part('awning');
  const flight=part('descent'),landing=part('landing');
  // x is frontage, z is depth. Both ends of a row receive separate posts.
  const face=(b,side,t)=>(a,c,d,e,...rest)=>{
    if(side==='S')b(a,c,t-e,t-d,...rest);
    if(side==='N')b(a,c,t+d,t+e,...rest);
    if(side==='W')b(t+d,t+e,a,c,...rest);
    if(side==='E')b(t-e,t-d,a,c,...rest);
  };
  function guard(f,a,c,y,panels,tone='bSea'){
    const k=(c-a-.074)/panels;
    for(let i=0;i<=panels;i++){
      const u=a+k*i;
      f(u,u+.074,.015,.089,y,y+.998,'bFrame');
      if(i===panels)break;
      f(u+.074,u+k,.023,.08,y+.11,y+.245,tone);
      f(u+.074,u+k,.033,.07,y+.62,y+.665,'bIron');
    }
    f(a,c,0,.104,y+.998,y+1.068,'bFrame');
  }
  function opening(f,a,c,y,h,n,depth=.04){
    f(a,c,depth-.042,depth+.181,y,y+.082,'bLint');
    f(a,c,depth,depth+.11,h-.083,h,'bFrame');
    for(let i=0;i<=n;i++){
      const u=a+(c-a-.063)*i/n;
      f(u,u+.063,depth+.03,depth+.112,y+.082,h-.083,'bFrame');
    }
    f(a,c,depth+.112,depth+.145,h-.451,h-.41,'bIron');
  }
  // One length of fabric goes over the drying rod. The reverse tail is
  // shorter, and the double hem makes the hanging edge read from below.
  function fold(f,a,c,z,low,top,col){
    f(a,c,z,z+.052,low+.076,top,col);
    f(a,c,z-.012,z+.072,low,low+.076,'bLint');
    f(a,c,z+.145,z+.189,low+.28,top,col);
    f(a,c,z,z+.189,top,top+.052,col);
  }
  bridge();
  tankHouse();
  sewingHouse();
  gateway();
  washroom();
  upperFlats();
  dryingPorch();
  stair();

  function bridge(){
    link(1.05,4.2,100.5,109.5,6.73,7.2,'bReed');
    link(1.05,4,109.5,112.7,6.73,7.2,'bReed');
    link(4,7.4,119.78,121.55,6.73,7.2,'bReed');
    // Joists carry the corner back to the first house. The partly open
    // edge of the cross street preserves the sightline to the roll-up bay.
    for(const u of [1.135,3.721])link(u,u+.18,100.5,109.5,6.31,6.73,'bFrame');
    for(const v of [109.5,112.18]){
      link(1.05,4,v,v+.39,6.18,6.73,'bFrame');
      link(2.84,4,v+.05,v+.34,5.95,6.18,'bIron');
      link(3.54,4,v+.075,v+.315,5.61,5.95,'bIron');
    }
    const rail=(side,p,a,c,n)=>guard(face(link,side,p),a,c,7.2,n);
    rail('W',1.05,100.5,112.7,6);
    rail('E',4.2,100.5,109.5,5);
    rail('S',112.7,1.16,4.11,2);
    rail('W',4,112.7,121.55,5);
    rail('E',7.4,115.2,121.55,4);
    for(const u of [4.16,7.01])link(u,u+.224,119.78,121.55,6.48,6.73,'bFrame');
  }

  function tankHouse(){
    // A retired bathhouse now feeds the dye shop. The narrow front rooms
    // face the walk, with a recessed, vented service door at the south end.
    const w=west,f=face(w,'E',-4);
    w(-8.8,-4,109.5,118.64,0,.21,'bStone');
    w(-8.8,-7.86,109.5,118.64,.21,6.62,'bTile');
    for(const [a,c] of [[114.8,115.25],[118.29,118.64]])f(a,c,0,3.86,.21,6.62,'bTile');
    // The stair-room return is set back from the two tanks above it.
    const screenEnd=face(w,'N',109.5);
    screenEnd(-7.86,-4,.08,.35,.21,3.85,'bTile');
    screenEnd(-7.86,-4,.08,.35,5.75,6.62,'bTile');
    screenEnd(-7.86,-7.26,.08,.35,3.85,5.75,'bTile');
    screenEnd(-4.91,-4,.08,.35,3.85,5.75,'bTile');
    opening(screenEnd,-7.26,-4.91,3.85,5.75,3,.162);
    screenEnd(-7.44,-4.73,-.39,.08,5.91,6.04,'bSea');
    for(const x of [-7.29,-5.03])screenEnd(x,x+.105,-.204,.08,5.79,5.91,'bFrame');
    screenEnd(-4.52,-4.36,-.105,.08,.62,6.53,'bIron');
    screenEnd(-4.55,-4.33,-.136,0,.21,.62,'bFrame');
    screenEnd(-4.52,-4.36,-.105,.02,6.53,6.62,'bIron');
    screenEnd(-7.86,-4,0,.08,.21,.53,'bStone');
    for(const [a,c] of [[109.85,114.8],[115.25,118.29]]){
      f(a,c,0,3.86,3.16,3.43,'bStone');
      f(a,c,.1,.39,3.43,4.25,'bTile');
      f(a,c,.1,.39,5.94,6.62,'bTile');
      opening(f,a,c,4.25,5.94,c-a>4?5:3,.19);
    }
    f(109.85,114.8,.15,.42,.21,1.02,'bUmber');
    f(109.85,114.8,.15,.42,2.73,3.16,'bUmber');
    opening(f,109.85,114.8,1.02,2.73,4,.21);
    f(115.25,118.29,.9,1.12,.21,3.16,'bSea');
    for(let i=0;i<5;i++)f(115.54,118,.806,.9,1.44+.205*i,1.55+.205*i,'bIron');
    f(115.48,118.06,.06,.24,2.74,3.16,'bReed');
    w(-8.8,-4,109.5,118.64,6.62,6.9,'bWare');
    w(-8.8,-6.15,113.8,118.64,6.9,10.28,'bTile');
    w(-8.8,-6.01,113.69,118.64,10.28,10.6,'bStone');
    const screen=face(w,'N',113.8);
    screen(-8.47,-6.47,-.12,0,8.12,9.76,'bInk');
    for(let i=0;i<6;i++)screen(-8.47,-6.47,-.23,-.12,8.24+i*.25,8.32+i*.25,'bLight');
    // Two squat ribbed header tanks bear on skids. The service riser
    // and roof pipe end at the pump room, never at an isolated roof edge.
    for(const [u,h] of [[-8.53,9.49],[-6.5,9.12]]){
      for(const d of [.15,1.34])w(u+d,u+d+.23,109.85,112.94,6.9,7.26,'bFrame');
      w(u,u+1.72,109.98,112.76,7.26,h,'bSea');
      w(u-.044,u+1.764,109.94,112.8,h,h+.134,'bLight');
      for(const y of [7.48,h-.38]){
        w(u,u+1.72,109.91,109.98,y,y+.108,'bIron');
        w(u+1.72,u+1.79,109.98,112.76,y,y+.108,'bIron');
      }
      w(u+.6,u+.77,112.76,113.8,7.5,7.67,'bFrame');
    }
    w(-6.15,-5.93,114.23,114.45,6.9,9.34,'bIron');
    w(-6.15,-5.18,114.23,114.45,9.34,9.56,'bIron');
    w(-5.18,-4.96,114.23,114.45,6.9,9.56,'bIron');
    guard(face(w,'E',-4),109.61,118.52,6.9,4,'bIron');
    guard(face(w,'N',109.53),-8.7,-4.13,6.9,3,'bIron');
  }

  function sewingHouse(){
    const b=east,f=face(east,'W',4);
    // A small house under the dogleg, with a narrower rooftop mending bay.
    b(4,9,109.5,119.78,0,.19,'bStone');
    b(8.65,9,109.5,119.78,.19,6.82,'bWare');
    for(const [a,c] of [[109.5,112.84],[115.22,115.48],[119.4,119.78]])f(a,c,0,4.65,.19,6.82,'bSea');
    for(const [a,c] of [[112.84,115.22],[115.48,119.4]]){
      f(a,c,0,4.65,3.39,3.64,'bLight');
      f(a,c,.56,.84,3.64,4.45,'bWare');
      f(a,c,.56,.84,6.22,6.82,'bWare');
      opening(f,a,c,4.45,6.22,3,.66);
      guard(f,a,c,3.64,2);
    }
    f(112.84,115.22,1.25,1.44,.19,3.39,'bReed');
    f(112.84,115.22,0,.48,2.99,3.39,'bFrame');
    f(115.48,119.4,.18,.49,.19,1.14,'bSea');
    f(115.48,119.4,.18,.49,2.83,3.39,'bSea');
    opening(f,115.48,119.4,1.14,2.83,5,.23);
    // Keep B6's flush wearing strip on top of the pier through both turns.
    b(4,9,109.5,119.78,6.82,7.11,'bWare');
    b(4,7.4,109.5,119.78,7.11,7.2,'bReed');
    b(7.4,9,109.5,119.78,7.11,7.2,'bWare');
    b(8.72,9,109.5,115.2,7.2,10.13,'bSea');
    for(const v of [109.5,114.94])b(7.4,8.72,v,v+.26,7.2,10.13,'bSea');
    b(7.48,8.72,109.76,114.94,7.2,7.92,'bWare');
    b(7.28,8.72,109.76,114.94,7.92,8.055,'bReed');
    b(7.46,7.67,109.76,114.94,9.84,10.13,'bFrame');
    b(6.86,9,109.5,115.2,10.13,10.4,'bCuff');
    for(const z of [109.86,112.64,114.76])b(7.42,7.505,z,z+.085,8.055,9.84,'bFrame');
    for(const [v,h] of [[110.13,.49],[110.61,.31],[111.09,.62],[111.57,.35]]){
      b(7.74,8.12,v,v+.34,8.055,8.055+h,'bSpool');
      b(7.72,8.14,v-.02,v+.36,8.055+h,8.095+h,'bLint');
    }
    b(7.69,8.72,112.96,114.61,8.055,8.176,'bFrame');
    b(8.26,8.61,113.97,114.46,8.176,8.58,'bSea');
    b(7.86,8.61,113.38,114.46,8.58,8.73,'bSea');
    b(7.93,8.01,113.45,113.53,8.27,8.58,'bIron');
    guard(face(b,'N',109.51),4.24,7.33,7.2,2);
    guard(face(b,'E',8.92),115.3,119.67,7.2,2);
    guard(face(b,'S',119.75),7.47,8.76,7.2,1);
  }

  function gateway(){
    // The old east pier becomes a staggered lower receiving hall. Along
    // the west, just 220 mm fits between the street and the retained flat.
    const b=gate;
    const westWall=face(b,'E',-4);
    westWall(121.55,129.5,.135,.22,0,6.9,'bSea');
    for(const [a,c] of [[121.55,125.21],[128.05,129.5]])westWall(a,c,0,.135,0,6.9,'bSea');
    westWall(125.21,128.05,0,.135,0,.37,'bStone');
    westWall(125.21,128.05,0,.135,2.42,6.9,'bSea');
    // Flush access covers at the foot of the overhead service rail.
    // Nothing projects into the strip at pedestrian height.
    for(let i=0;i<3;i++){
      const a=125.235+i*.94;
      westWall(a,a+.90,.08,.135,.405,2.385,'bIron');
      westWall(a+.065,a+.827,.046,.08,1.67,2.27,'bFrame');
      for(let j=0;j<3;j++)westWall(a+.084,a+.805,.012,.046,1.73+j*.15,1.784+j*.15,'bLight');
      westWall(a+.686,a+.766,.014,.08,1.09,1.37,'bWeft');
    }
    for(const [a,c,h] of [[129.5,130.59,5.49],[130.59,132.65,3.75]]){
      westWall(a,c,0,.22,0,.46,'bStone');
      westWall(a,c,0,.22,.46,h-.175,'bSea');
      westWall(a,c,0,.22,h-.175,h,'bLint');
    }
    westWall(124.91,128.39,-.32,0,3.18,3.338,'bIron');
    for(const v of [125.12,127.98])westWall(v,v+.114,-.21,0,3.016,3.18,'bFrame');
    b(7.01,17.85,121.55,125.65,0,6.9,'bTile');
    for(const v of [121.55,125.18])b(4,7.01,v,v+.47,0,6.9,'bStone');
    b(4,7.01,122.02,125.18,3.19,6.9,'bSea');
    b(4.82,6.99,122.02,125.18,0,.12,'bFrame');
    b(5.37,7.01,122.02,125.18,.12,.92,'bWare');
    b(5.16,7.01,122.02,125.18,.92,1.04,'bReed');
    for(const y of [1.04,1.67,2.47]){
      b(6.21,7.01,122.02,125.18,y,y+.08,'bIron');
      for(const [v,w,col] of [[122.18,.76,'bSpool'],[123.16,.86,'bLight'],[124.11,.81,'bLint']])
        b(6.25,6.95,v,v+w,y+.08,y+.37,col);
    }
    // Visible load path below the crossing and a high shelter at the
    // stair foot, on a return pier clear of the eight metre street.
    b(4,5.85,125.65,127.91,0,6.9,'bTile');
    const south=face(b,'S',129.5);
    south(4,5.85,0,1.59,3.62,6.9,'bTile');
    for(const a of [4,5.58])south(a,a+.27,0,1.59,0,3.62,'bStone');
    south(4.27,5.58,.57,.77,0,3.62,'bSpool');
    south(4.27,5.58,.06,.57,2.48,2.66,'bFrame');
    south(4.27,5.58,.03,.57,0,.1,'bStone');
    for(const x of [4.27,5.46])south(x,x+.12,.36,.57,.1,2.48,'bFrame');
    south(5.21,5.31,.415,.57,.94,1.31,'bWeft');
    for(let i=0;i<5;i++)south(4.27,5.58,.16,.57,2.71+.174*i,2.811+.174*i,'bLight');
    south(4.02,5.85,-.97,0,3.63,3.82,'bReed');
    for(const x of [4.06,5.63]){
      south(x,x+.154,-.66,0,3.41,3.63,'bFrame');
      south(x,x+.154,-.29,0,3.14,3.41,'bFrame');
    }
    // Pipe from the dye-room service run to the locked chase.
    south(5.37,5.59,-.23,0,3.82,6.9,'bIron');
    for(const y of [4,5.24,6.47])south(5.32,5.64,-.29,-.23,y,y+.138,'bFrame');
    b(-4.22,17.85,121.55,125.65,6.9,7.2,'bWare');
    b(-4.22,5.85,125.65,129.5,6.9,7.2,'bWare');
    for(const v of [121.67,125.04,128.91]){
      b(-4,4,v,v+.42,6.4,6.9,'bFrame');
      b(-4,4,v-.04,v+.46,6.29,6.4,'bIron');
      for(const x of [-4,3.18])b(x,x+.82,v,v+.42,6.02,6.29,'bStone');
    }
    for(const v of [123.4,127.06]){
      b(-4,4,v,v+.32,6.81,6.9,'bIron');
      for(const x of [-3.1,-.94,1.22])b(x,x+1.88,v+.052,v+.268,6.74,6.81,'bLint');
    }
    b(-4,-3.77,121.55,129.5,4.26,6.02,'bSea');
    for(const v of [121.66,125.09,128.93]){
      b(-3.77,-3.35,v,v+.34,5.73,6.02,'bStone');
      b(-3.77,-3.64,v,v+.34,5.22,5.73,'bIron');
    }
    // A row of suspended samples points up to the drying porch.
    const row=face(b,'S',129.5);
    row(-4.16,.91,-.18,0,6.96,7.18,'bReed');
    for(const [x,l,col] of [[-3.99,5.81,'bIndigo'],[-3.22,5.38,'bSpool'],[-2.45,5.66,'bLight'],[-1.68,6.02,'bWeft']])
      fold(row,x,x+.64,-.225,l,6.908,col);
  }

  function washroom(){
    // Keep the middle of the floor open right through to the vat. Light
    // enters above a rinse trough on one side and a drying rack on the other.
    const b=gate;
    b(17.54,17.85,121.55,125.65,7.2,11.13,'bSea');
    for(const [a,c] of [[7.85,8.31],[11.85,12.19],[15.14,17.54]]){
      b(a,c,121.55,121.89,7.2,11.13,'bSea');
      b(a,c,125.29,125.65,7.2,11.13,'bSea');
    }
    for(const [a,c] of [[8.31,11.85],[12.19,15.14]])for(const [side,v] of [['N',121.55],['S',125.65]]){
      const w=face(b,side,v);
      w(a,c,.07,.34,7.2,8.39,'bWare');
      w(a,c,.07,.34,10.37,11.13,'bWare');
      opening(w,a,c,8.39,10.37,3,.166);
    }
    const f=face(b,'W',7.85);
    f(121.89,122.21,0,.46,7.2,11.13,'bSea');
    f(124.91,125.29,0,.46,7.2,11.13,'bSea');
    f(122.21,124.91,0,.4,10.02,11.13,'bSea');
    for(const v of [122.21,124.72])f(v,v+.19,.005,.263,7.2,10.02,'bReed');
    f(122.4,124.72,.005,.263,9.85,10.02,'bReed');
    f(121.55,125.65,-1.01,0,10.21,10.44,'bWeft');
    for(const v of [121.65,125.33])f(v,v+.185,-.71,0,9.881,10.21,'bFrame');
    // Rolled fabric and a hanging return viewed almost head-on from the
    // bridge. The narrow end face of the tower leaves sky above the entry.
    for(const [v,y,col] of [[121.57,8.53,'bSpool'],[121.89,8.84,'bIndigo'],[124.99,8.63,'bCuff'],[125.3,8.31,'bSpool']])
      fold(f,v,v+.276,-.211,y,9.768,col);
    for(const v of [121.57,124.99])f(v,v+.596,-.24,0,9.82,9.881,'bFrame');
    for(const u of [8.67,11.61,14.42])b(u,u+.25,121.99,122.53,7.2,7.86,'bFrame');
    b(8.5,14.85,121.93,122.61,7.86,7.97,'bIron');
    for(const z of [121.93,122.51])b(8.5,14.85,z,z+.1,7.97,8.21,'bLight');
    for(const x of [8.5,11.72,14.75])b(x,x+.1,122.03,122.51,7.97,8.21,'bLight');
    for(const x of [9.83,13.51]){
      b(x,x+.108,121.93,122.03,8.21,8.58,'bIron');
      b(x,x+.108,121.93,122.38,8.58,8.672,'bIron');
      b(x,x+.108,122.272,122.38,8.43,8.58,'bIron');
    }
    for(const x of [9,11.46,14.01])b(x,x+.116,124.83,125.27,7.2,9.88,'bReed');
    for(const y of [7.34,8.09,9.33]){
      for(const [u,U] of [[9.116,11.46],[11.576,14.01]]){
        b(u,U,124.8,125.27,y,y+.083,'bWare');
        b(u+.13,U-.21,124.82,125.21,y+.083,y+.261,y>9?'bLight':'bSpool');
      }
    }
    // A segmented basin under a horizontal drying rail, with the drip
    // edges ending above the open bath.
    b(15.63,17.21,122.09,125.03,7.2,7.94,'bSpool');
    for(const u of [15.59,17.11])b(u,u+.14,122.05,125.07,7.94,8.26,'bIron');
    for(const v of [122.05,124.93])b(15.73,17.11,v,v+.14,7.94,8.26,'bIron');
    b(15.73,17.11,122.19,124.93,7.94,8.08,'bInk');
    for(const v of [122.12,124.75])b(16.03,16.15,v,v+.132,10.09,11.13,'bFrame');
    b(16.041,16.124,121.89,125.29,9.99,10.09,'bIron');
    for(const [v,y,col] of [[122.41,8.68,'bIndigo'],[123.13,8.39,'bSpool'],[123.93,8.53,'bWeft']])
      fold(f,v,v+.63,8.136,y,10.09,col);
  }

  function upperFlats(){
    const b=gate;
    b(7.85,17.85,121.55,125.65,11.13,11.44,'bWare');
    // Four flats with a shifted sleeping bay. The fifth roof extension
    // backs away from the west parapet. Keep a full quiet end wall.
    for(let i=0;i<5;i++){
      const y=11.44+3.51*i,u=i===4?9.87:7.85;
      b(u,17.85,121.55,121.88,y,y+3.51,i<3?'bWare':'bStone');
      b(17.45,17.85,121.88,125.65,y,y+3.51,'bWare');
      b(u,17.45,121.88,125.65,y+3.26,y+3.51,'bStone');
      const west=face(b,'W',u),back=face(b,'S',125.65);
      west(121.88,125.65,.47,.72,y,y+.89,'bSea');
      west(121.88,125.65,.47,.72,y+2.71,y+3.26,'bSea');
      opening(west,121.88,125.65,y+.89,y+2.71,i===4?2:4,.53);
      guard(west,121.95,125.4,y,2,'bCuff');
      const x=i<2?13.71:12.06;
      back(u+.72,x,0,.3,y,y+3.26,i===4?'bTile':'bWare');
      back(x,17.45,.15,.41,y,y+.92,'bTile');
      back(x,17.45,.15,.41,y+2.67,y+3.26,'bTile');
      opening(back,x,17.45,y+.92,y+2.67,i<2?3:5,.21);
      if(i===2||i===0)west(121.72,125.44,-.52,0,y+3.26,y+3.45,'bWeft');
    }
    b(13.07,17.85,121.55,125.65,28.99,32.3,'bSea');
    b(9.87,13.07,121.55,121.78,28.99,29.75,'bStone');
    b(9.87,13.07,125.42,125.65,28.99,29.75,'bStone');
  }

  function dryingPorch(){
    const b=stall,f=face(b,'N',121.8);
    // The yellow edge stays at the approved 23 sight targets.
    b(-3.85,.88,121.8,129.2,10.28,10.64,'bWeft');
    b(-3.78,.81,121.9,129.14,10.64,10.73,'bFrame');
    for(const z of [122.01,125.24,128.63]){
      b(-3.66,-3.36,z,z+.26,7.2,9.96,'bFrame');
      b(-3.72,.67,z,z+.26,9.96,10.28,'bSea');
    }
    b(.14,.42,128.63,128.89,7.2,9.96,'bTile');
    b(-3.36,-3.18,122.27,128.63,7.2,8.03,'bSea');
    // Hung bands are wider on the near line, giving clear silhouettes
    // from the roof. Leave the east end open as a walk-in folding bay.
    for(const [at,lo,hi,col] of [[.63,-3.16,-2.44,'bSpool'],[.63,-2.36,-1.63,'bIndigo'],
                                [1.75,-2.98,-2.06,'bWeft'],[3.86,-3.12,-1.52,'bCuff']]){
      fold(f,lo,hi,at,col==='bSpool'?7.77:8.19,9.82,col);
    }
    for(const z of [.63,1.75,3.86]){
      f(-3.36,-1.38,z+.054,z+.144,9.74,9.82,'bIron');
      for(const u of [-3.35,-1.49])f(u,u+.105,z+.054,z+.144,9.82,10.28,'bIron');
    }
    for(const x of [-2.74,-.49])b(x,x+.19,127.56,128.22,7.2,8.024,'bFrame');
    b(-2.88,-.13,127.46,128.32,8.024,8.146,'bReed');
    for(let i=0;i<4;i++)b(-2.71,-1.79,127.51,128.24,8.146+.089*i,8.235+.089*i,i%2?'bLight':'bSpool');
    guard(face(stall,'N',121.57),-4.14,3.96,7.2,5);
    guard(face(stall,'S',129.47),-4.1,5.68,7.2,6,'bReed');
    guard(face(stall,'W',-4.15),121.77,129.28,7.2,4);
    guard(face(stall,'N',121.58),7.44,7.84,7.2,1);
  }
  function stair(){
    landing(12.81,17.85,125.65,133.55,0,3.6,'bTile');
    for(let i=0;i<n;i++)for(const d of [true,false]){
      flight(first+i*run,first+(i+1)*run,d?125.65:129.5,d?129.5:133.55,0,floor(i,d),d?'bStone':'bReed');
    }
    for(const [v,d] of rails)for(const i of [0,3,6,9,12,15,18,21,23]){
      const x=stepX(i);
      flight(x-.026,x+.026,v-.026,v+.026,floor(i,d),grip(i,d),'bFrame');
    }
    guard(face(landing,'S',133.5),12.88,17.6,3.6,3,'bReed');
    guard(face(landing,'E',17.79),125.74,133.44,3.6,4);
    // A low covered seat at the turnaround gives a last view back down
    // both flights. The screen has its own supports off the walking line.
    for(const z of [126.11,129.33,132.62]){
      landing(16.95,17.23,z,z+.25,3.6,6.68,'bFrame');
      landing(15.68,17.38,z,z+.25,6.68,6.86,'bIron');
    }
    landing(15.5,17.55,125.8,133.19,6.86,7.14,'bSea');
    for(const z of [126.7,128.58,130.24,132.05])
      landing(16.29,16.89,z,z+.2,3.6,3.975,'bTile');
    for(const z of [126.53,130.08])landing(16.22,16.96,z,z+2.37,3.975,4.09,'bReed');
  }
}
