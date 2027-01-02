// City 8, Court Walk study only. Horizontal coordinates are u and v in the
// surveyed street frame. y and h are absolute floor and soffit levels in m.
export function courtKit(boxes,palette,{slopeUpper=false}={}) {
  Object.assign(palette,{
    kInk:[.084,.14,.155], kIron:[.155,.236,.252], kTin:[.44,.555,.55],
    kTea:[.155,.405,.37], kJade:[.31,.54,.48], kSage:[.56,.665,.594],
    kRice:[.856,.785,.638], kWarm:[.735,.645,.51], kOchre:[.97,.59,.155],
    kRust:[.643,.283,.145], kRed:[.76,.195,.087], kClay:[.52,.302,.203],
    kOak:[.619,.396,.22], kPaper:[.955,.854,.647], kTile:[.64,.603,.55]
  });
  // Leave the rest of the pier's original cap in place north of the court.
  // Never modify the individual objects, shared with the plain control.
  for(let i=boxes.length-1;i>=0;i--) {
    const b=boxes[i];
    if(b.id===1698&&b.v0<64&&b.v1>64)boxes[i]={...b,v1:64};
    else if(b.v0>=64&&b.v1<=100.5&&
      [1698,1797,1798,1813,'stair','bench','bay','mat'].includes(b.id))boxes.splice(i,1);
  }
  const block=id=>(u0,u1,v0,v1,y,h,finish)=>{
    if(!(u1>u0&&v1>v0&&h>y&&v0>=64&&v1<=100.5&&palette[finish]))
      throw Error('Bad Court Walk part '+JSON.stringify({id,u0,u1,v0,v1,y,h,finish}));
    boxes.push({id,u0,u1,v0,v1,y,h,finish});
  };
  // Panels, railings and setbacks can turn a corner. Use street stations
  // on the first axis, distance *into* the building on the second.
  const face=(b,side,at)=>(a,c,d,e,...rest)=>{
    if(side==='W')b(at+d,at+e,a,c,...rest);
    if(side==='E')b(at-e,at-d,a,c,...rest);
    if(side==='N')b(a,c,at+d,at+e,...rest);
    if(side==='S')b(a,c,at-e,at-d,...rest);
  };
  function rail(f,a,c,y,n,metal='kIron',high=1.04) {
    for(let i=0;i<=n;i++){
      const s=a+(c-a-.045)*i/n;
      f(s,s+.045,0,.045,y,y+high-.06,metal);
    }
    f(a,c,-.012,.057,y+high-.06,y+high,metal);
    for(let z of [.34,.64])f(a,c,.045,.069,y+z,y+z+.032,metal);
  }
  // Open transom with a projecting sill and a second frame set behind it.
  function sash(f,a,c,y,h,n,metal='kIron') {
    f(a,c,-.065,.18,y,y+.075,metal);
    f(a,c,0,.145,h-.08,h,metal);
    for(let i=0;i<=n;i++){
      const s=a+i*(c-a-.06)/n;
      f(s,s+.06,.055,.13,y+.075,h-.08,metal);
    }
    f(a,c,.13,.17,h-.51,h-.455,metal);
  }
  // Outside condenser on double shoes. The rear edge touches the wall.
  function compressor(f,a,y) {
    for(const t of [.1,.69])f(a+t,a+t+.069,.03,.46,y,y+.08,'kIron');
    f(a,a+.88,.07,.46,y+.08,y+.71,'kRice');
    f(a+.046,a+.613,.045,.07,y+.144,y+.643,'kInk');
    for(let i=0;i<5;i++)f(a+.051,a+.61,.025,.045,y+.186+i*.09,y+.216+i*.09,'kTin');
    f(a+.69,a+.81,.05,.07,y+.535,y+.591,'kTea');
  }
  // Freestanding counter with a recessed toe and a return at each end.
  function counter(f,a,c,d,y=0,top='kOak',body='kTea') {
    f(a+.055,c-.055,d+.07,d+.61,y,y+.12,'kIron');
    f(a,c,d+.03,d+.65,y+.12,y+.835,body);
    f(a-.042,c+.042,d,d+.7,y+.835,y+.91,top);
  }
  stairs();
  hoist();
  pier();
  shed();
  eastRow();

  function stairs(){
    const b=block(1797),step=block('stair'),front=face(b,'N',79.6);
    // Two connected landings and a clear route below the upper flight.
    b(-5.6,-3.05,79.6,84.1,3.34,3.6,'kWarm');
    b(-5.6,-5.38,79.6,87.04,0,3.34,'brick');
    b(-5.38,-3.05,83.86,84.1,0,3.34,'kTea');
    b(-5.38,-3.05,84.1,87.04,0,3.34,'brick');
    b(-5.6,4.2,84.1,87.04,3.34,3.6,'kWarm');
    b(-.33,4.2,84.1,87.04,0,3.34,'brick');
    // Bearing frame under the turning deck. The open louvres turn the
    // corner into the service stair rather than ending on a blank cheek.
    b(.67,4.2,84.1,87.04,5.14,5.4,'kWarm');
    b(.67,4.2,84.1,87.04,3.6,3.87,'kRust');
    b(.67,.98,84.1,87.04,3.87,5.14,'kRust');
    b(3.78,4.2,84.1,84.52,3.87,5.14,'kRust');
    b(3.78,4.2,86.73,87.04,3.87,5.14,'kRust');
    b(.98,3.78,86.73,87.04,3.87,5.14,'kInk');
    b(.98,3.78,84.46,84.55,3.87,5.14,'kIron');
    b(3.62,3.78,84.55,86.73,3.87,5.14,'kIron');
    for(let i=0;i<5;i++){
      const y=4.02+i*.218;
      b(.98,3.78,84.18,84.4,y,y+.083,'kSage');
      b(3.82,4.12,84.52,86.73,y,y+.083,'kSage');
    }
    for(const u of [1.13,2.28,3.54])b(u,u+.066,84.4,84.46,3.87,5.14,'kTin');
    for(const v of [84.68,86.48])b(3.78,3.82,v,v+.066,3.87,5.14,'kTin');
    b(-5.6,-2.84,87.04,90.34,0,3.6,'brick');
    // The motor room has an outside shutter under the last flight.
    b(.28,3.68,87.04,90.34,0,3.6,'brick');
    const side=face(b,'E',4.2);
    side(87.04,90.34,0,.52,2.64,3.6,'brick');
    side(87.04,87.41,0,.52,0,2.64,'brick');
    side(89.97,90.34,0,.52,0,2.64,'brick');
    side(87.41,89.97,.35,.52,0,2.64,'kIron');
    side(87.49,89.89,.31,.35,.07,2.43,'kTea');
    for(let i=0;i<8;i++)side(87.51,89.87,.27,.31,.2+.29*i,.23+.29*i,'kJade');
    side(87.41,89.97,0,.35,2.43,2.64,'kOchre');
    const run=7.25/24,edge=4.2-run*15;
    for(let i=0;i<24;i++){
      const l=4.2-run*(i+1),r=4.2-run*i,h=.15*(i+1);
      // Fill low steps, span the high ones. All tread tops stay in place.
      step(l,r,i<15?79.6:79.82,82.64,i<8?0:i<15?1.08:2.17,h-.067,i<15?'kClay':'brick');
      step(l,r,79.6,82.64,h-.067,h,'stair');
    }
    // A narrow plant enclosure admits air through the low side. Its end
    // plate and feed pipe are accessible from the court without a ladder.
    const r=4.2-8*run;
    front(edge,r,.32,3.04,0,1.08,'kInk');
    front(edge,r,0,.32,0,.16,'kClay');
    front(edge,r,0,.32,.96,1.08,'kClay');
    front(edge,edge+.14,0,.32,.16,.96,'kClay');
    front(r-.14,r,0,.32,.16,.96,'kClay');
    front(edge+.14,.42,.12,.32,.16,.96,'kTea');
    front(.42,.51,.05,.32,.16,.96,'kTin');
    front(.51,r-.14,.16,.32,.16,.96,'kIron');
    for(let i=0;i<5;i++)front(.51,r-.14,.07,.16,.245+.143*i,.303+.143*i,'kSage');
    front(-.126,.34,.09,.12,.24,.9,'kJade');
    front(-.075,.02,.055,.09,.483,.617,'kTin');
    // A warm cap follows the switchback. The rear edge is supported by
    // the cross wall and the end of the gallery.
    b(edge,4.2,82.64,84.1,0,2.17,'brick');
    for(let i=0;i<12;i++){
      const a=-3.05+.31*i,d=87.04+.275*i,p=.15*(i+1);
      step(a,a+.31,84.1,87.04,3.6,3.6+p,'stair');
      step(1.25,4.2,d,d+.275,3.6,5.4+p,'stair');
    }
    // Repair shop. The work surface and its slots are behind the reveal.
    front(-3.15,-2.93,0,.31,0,2.17,'kTea');
    front(-3.15,-3.05,0,.31,2.17,3.34,'kTea');
    front(-5.38,-3.15,.1,.25,2.29,3.34,'kJade');
    front(-5.38,-3.15,0,.1,2.24,2.48,'kRust');
    front(-5.38,-3.15,.025,.1,2.48,2.55,'kRice');
    front(-5.38,-3.15,.29,.43,2.03,2.29,'kTea');
    for(let i=0;i<4;i++){
      const t=-5.36+i*.52;
      front(t,t+.5,.32,.354,1.79,2.03,i===1?'kRice':'kTea');
    }
    counter(front,-5.18,-3.99,.41);
    front(-4.53,-4.14,.56,.86,.91,1.03,'kIron');
    front(-4.46,-4.2,.65,.75,1.03,1.25,'kTin');
    front(-5.38,-5.17,1.29,3.88,.41,2.49,'kOak');
    for(let i=0;i<3;i++){
      const y=.81+.56*i;
      front(-5.17,-3.49,3.81,4.26,y,y+.06,'kRice');
      for(let j=0;j<3;j++){
        const s=-5.09+j*.484;
        front(s,s+.424,3.86,4.19,y+.06,y+.27+.05*((i+j)%3),['kRed','kTin','kWarm'][(2*i+j)%3]);
      }
    }
    // Two strings of 50 mm posts. Each is one third of the way back on
    // a tread. The continuous rakes in court-trial run through these tops.
    for(const v of [79.68,82.54])for(const i of [0,3,6,9,12,15,18,21,23]){
      const u=4.2-(i+1/3)*run;
      b(u-.025,u+.025,v-.025,v+.025,.15*(i+1),1.10+.15*i,'kIron');
    }
    // Guard rails kept back from the first turn and the open flight mouths.
    rail(face(b,'W',-5.56),79.68,87.02,3.6,6);
    rail(face(b,'N',79.66),-5.47,-3.07,3.6,3);
    rail(face(b,'E',4.17),84.15,87,5.4,3);
    rail(face(b,'N',84.16),.72,4.06,5.4,4);
    for(let i=0;i<6;i++){
      const t=87.04+.55*i,h=5.4+.3*i;
      b(4.105,4.155,t+.345,t+.397,h+.3,h+1.22,'kIron');
      if(slopeUpper)continue;
      b(4.095,4.165,t,t+.55,h+1.22,h+1.284,'kIron');
      if(i<5)b(4.105,4.155,t+.499,t+.55,h+1.284,h+1.52,'kIron');
    }
    // Rainwater leader runs down the outer side of the turning landing.
    b(4.08,4.2,83.96,84.1,2.26,5.4,'kTin');
    b(3.99,4.2,83.89,84.1,2.17,2.26,'kIron');
  }

  function hoist(){
    const b=block('hoist'),f=face(b,'N',79.6);
    // Paired leaves are parked in their pockets. Keep 2 m clear under
    // the nosing. The guides carry a static, bottom-parked steel deck.
    f(-2.93,-.34,.024,.244,2,2.17,'kOchre');
    f(-2.93,-.332,.057,.22,2.17,2.32,'kIron');
    f(-2.93,-.95,.063,.22,2.32,2.61,'kTea');
    for(const u of [-2.91,-1.16])f(u,u+.18,.003,.063,2.32,2.61,'kTin');
    for(let i=0;i<3;i++)f(-2.72,-1.18,.025,.063,2.355+i*.08,2.391+i*.08,'kIron');
    f(-2.93,-2.65,.07,.29,0,2,'kIron');
    f(-.63,-.34,.07,.29,0,2,'kIron');
    for(const s of [-2.65,-.704])f(s,s+.074,.115,.224,0,2,'kOchre');
    for(const s of [-2.89,-.595])f(s,s+.2,.045,.07,.13,.31,'kOchre');
    f(-2.83,-2.715,.028,.07,1.01,1.28,'kTin');
    f(-2.81,-2.73,.01,.028,1.15,1.226,'kRed');
    b(-3.05,-2.87,79.91,84.1,0,2.17,'kSage');
    b(-.57,-.332,79.91,84.1,0,2.17,'kSage');
    b(-2.87,-.57,82.64,84.1,2,2.17,'kIron');
    // Expose the counterweight path through the head frame, above the
    // solid wall behind the stairs. A pair of guides returns into the head.
    b(-2.84,.28,87.04,87.25,2.3,5.38,'kTea');
    b(-2.84,-2.58,87.04,87.25,5.38,9.52,'kTea');
    b(.02,.28,87.04,87.25,5.38,9.52,'kTea');
    b(-2.58,.02,87.04,87.25,5.38,5.62,'kTin');
    b(-2.58,.02,87.04,87.25,9.18,9.52,'kIron');
    for(const u of [-2.43,-1.41,-.29]){
      b(u,u+.104,87.12,87.24,5.62,9.18,'kIron');
      b(u-.038,u+.142,87.068,87.12,5.62,9.18,'kTin');
      for(const y of [5.62,8.98])b(u-.062,u+.166,87.04,87.068,y,y+.2,'kRust');
    }
    for(const y of [5.81,7.25,8.63])b(-2.58,.02,87.24,87.25,y,y+.093,'kIron');
    for(const u of [-1.98,-1.79])b(u,u+.036,87.119,87.165,8.56,9.18,'kInk');
    b(-2.28,-1.45,87.068,87.193,7.56,8.56,'kOchre');
    for(const h of [7.62,7.77,7.92,8.07,8.22])b(-2.231,-1.492,87.04,87.068,h,h+.084,'kRust');
    b(-2.24,-1.49,87.04,87.068,8.39,8.54,'kInk');
    b(-2.84,-2.57,87.04,87.25,0,2.3,'kIron');
    b(-.55,.28,87.04,87.25,0,2.3,'kIron');
    b(-2.57,-.55,87.06,87.22,2.14,2.3,'kOchre');
    b(-2.84,.28,90.13,90.34,0,7.2,'kTea');
    // Wear rails at two load heights, a protected toe on either face,
    // and a chassis restraint in the rear of the parked cage.
    const back=face(b,'N',90.13);
    back(-2.43,-.4,-.112,0,.16,2.21,'kIron');
    back(-2.26,-.57,-.146,-.112,.26,2.11,'kTin');
    for(const u of [-2.22,-.755]){
      back(u,u+.136,-.253,-.146,.27,2.08,'kInk');
      back(u-.021,u+.157,-.286,-.253,.55,.88,'kRust');
    }
    for(const y of [.57,1.36])back(-2.004,-.843,-.202,-.146,y,y+.113,'kOchre');
    for(const u of [-1.866,-1.44,-1.014])back(u,u+.058,-.172,-.146,1.52,2.11,'kInk');
    for(const wall of [face(b,'E',-2.87),face(b,'W',-.57)]){
      for(const v of [80.04,81.78,83.79]){
        wall(v,v+.119,-.043,0,.046,1.85,'kTin');
        wall(v,v+.119,-.067,-.043,1.15,1.43,'kOchre');
      }
      for(const y of [.19,.89])wall(79.97,84,-.102,-.043,y,y+.095,'kIron');
    }
    b(-2.84,.28,87.25,90.13,0,.035,'kIron');
    b(-2.54,-.3,87.25,90.13,.035,.085,'kOchre');
    for(const s of [-2.84,.12]){
      b(s,s+.16,87.25,90.13,.035,9.52,'kJade');
      const p=s<0?s+.16:s-.12;
      b(p,p+.12,88.54,88.7,.035,9.3,'kIron');
    }
    b(-2.84,.28,87.04,90.34,9.52,9.73,'kOchre');
    b(-2.67,.1,88.17,89.04,9.3,9.52,'kIron');
    b(-2.54,-2.51,88.47,88.5,.085,9.3,'kTin');
    b(-.33,-.3,88.47,88.5,.085,9.3,'kTin');
    // Roof gate in its sill and head tracks, guarding the shaft.
    const g=face(b,'S',90.34);
    g(-2.84,-2.48,0,.21,7.2,9.52,'kIron');
    g(-.37,.28,0,.21,7.2,9.52,'kIron');
    g(-2.48,-.37,0,.21,9.34,9.52,'kOchre');
    for(const t of [-2.48,-1.425]){
      g(t,t+1.055,.04,.145,7.2,8.08,'kTea');
      g(t,t+1.055,.04,.145,8.08,8.17,'kOchre');
      g(t,t+1.055,.04,.145,9.22,9.34,'kTin');
      for(let j=0;j<6;j++)g(t+j*.175,t+j*.175+.037,.079,.121,8.17,9.22,'kTin');
    }
    g(-.24,-.06,-.056,0,8.17,8.48,'kRice');
    g(-.21,-.095,-.07,-.056,8.34,8.44,'kRed');
  }

  function pier(){
    const b=block(1698),f=face(b,'W',12.8);
    // Paired beams under the upper room bear on a single flared pier.
    b(6.07,6.96,67.92,68.81,0,.29,'kInk');
    b(6.14,6.89,67.99,68.74,.29,1.07,'kTea');
    b(6.2,6.83,68.05,68.68,1.07,7.02,'kTin');
    b(6.12,6.91,67.97,68.76,7.02,7.27,'kIron');
    b(5.91,7.12,67.76,68.97,7.27,7.58,'kTea');
    b(6.15,6.88,64,69.11,7.58,8.1,'kWarm');
    b(6.88,12.8,68.03,68.7,7.58,8.1,'kWarm');
    for(const u of [8.02,10.3])b(u,u+.19,64,68.03,7.81,8.1,'kClay');
    b(6.83,6.92,68.24,68.33,1.07,7.02,'kIron');
    for(const y of [1.18,2.48,5.9])b(6.92,6.944,68.22,68.35,y,y+.058,'kTin');
    // Corner tea stand. Loose stools under the receiving shelf and an
    // open counter that wraps toward the cross street.
    f(64,73.2,3.58,3.8,0,8.1,'kClay');
    f(64,64.94,0,3.58,0,3.87,'kTea');
    f(64.94,73.2,0,3.58,3.62,3.87,'kWarm');
    f(64,64.94,0,3.58,3.87,4.1,'kWarm');
    f(64.94,73.2,0,3.58,3.87,4.1,'kWarm');
    f(64.94,73.2,.17,.45,2.68,3.62,'kRust');
    for(const v of [68.76,72.9])f(v,v+.3,.17,.47,0,2.68,'kTea');
    f(72.9,73.2,.47,3.58,2.68,3.62,'kRust');
    f(72.9,73.2,2.92,3.58,0,2.68,'kTea');
    counter(f,65.24,68.5,.17);
    counter(f,70.37,72.74,.17,0,'kOak','kJade');
    counter(face(b,'S',73.2),13.81,15.45,.18);
    counter(f,65.07,71.96,2.88,0,'kTin','kIron');
    for(let i=0;i<5;i++){
      const v=69.65+i*.414;
      f(v,v+.27,3,3.34,.91,1.33-.034*i,i%2?'kRice':'kRed');
      f(v-.02,v+.29,2.99,3.35,1.33-.034*i,1.39-.034*i,'kIron');
    }
    for(const v of [65.59,66.55,67.51,71.31,72.27]){
      f(v,v+.1,-.4,-.3,0,.6,'kIron');
      f(v-.155,v+.255,-.555,-.145,.6,.69,'kOak');
    }
    f(64.94,73.59,-1.05,.17,3.03,3.18,'kRed');
    f(64.94,73.59,-1.05,-.94,2.88,3.03,'kRust');
    f(64.94,73.59,-1.05,-.94,2.85,2.88,'kPaper');
    f(73.2,74.05,.17,3.8,3.03,3.18,'kRed');
    f(73.94,74.05,.17,3.8,2.84,3.03,'kPaper');
    for(const v of [65.07,68.84,72.95])f(v,v+.112,-.9,.17,2.86,3.03,'kIron');
    // Laundry gallery over the cafe. A side bay with a blank cheek
    // separates the two shadowed runs of open sash.
    f(64,73.2,0,3.58,7.83,8.1,'kWarm');
    f(64,65.05,0,3.58,4.1,7.83,'clay');
    f(65.05,69.28,.89,1.1,4.1,5.03,'kSage');
    f(65.05,69.28,.89,1.1,7.25,7.83,'kSage');
    sash(face(b,'W',13.69),65.05,69.28,5.03,7.25,4);
    rail(face(b,'W',12.87),65.05,69.28,4.1,4);
    f(69.28,70.72,-.34,1.1,4.1,7.83,'clay');
    f(69.28,72.98,-.34,0,3.85,4.1,'kTin');
    f(70.72,72.98,-.34,0,4.1,5.13,'kRice');
    f(70.72,72.98,-.34,0,7.33,7.83,'kRice');
    sash(face(b,'W',12.46),70.72,72.98,5.13,7.33,2);
    f(72.98,73.2,0,3.58,4.1,5.13,'clay');
    f(72.98,73.2,0,3.58,7.33,7.83,'clay');
    sash(face(b,'S',73.2),12.8,16.38,5.13,7.33,3);
    compressor(face(b,'W',12),69.56,4.45);
    // Occupied projecting upper storey. Sill, cross wall and roof turn
    // through the corner, the balcony stepping out over the beam ends.
    b(5.75,15,64,69.73,8.1,8.36,'kWarm');
    b(6,14.98,64,69,11.14,11.4,'clay');
    b(5.58,6,64,69.48,11.14,11.29,'kTea');
    b(6,14.98,69,69.48,11.14,11.29,'kTea');
    b(14.74,14.98,64,69,8.36,11.14,'kClay');
    b(6,6.29,64,69,8.36,9.1,'clay');
    b(6,6.29,64,69,10.83,11.14,'clay');
    b(6,6.29,64,65.37,9.1,10.83,'clay');
    b(6,6.29,68.42,69,9.1,10.83,'clay');
    sash(face(b,'W',6),65.37,68.42,9.1,10.83,3,'kRice');
    b(6.29,9.11,68.71,69,8.36,9.1,'clay');
    b(6.29,9.11,68.71,69,10.83,11.14,'clay');
    sash(face(b,'S',69),6.29,9.11,9.1,10.83,3,'kRice');
    b(9.11,10.28,64,69,8.36,11.14,'kClay');
    b(10.28,14.74,68.02,68.23,10.53,11.14,'kTea');
    b(10.28,12.89,68.02,68.23,8.36,9.11,'kSage');
    sash(face(b,'S',68.23),10.28,12.89,9.11,10.53,2);
    rail(face(b,'S',69.66),9.11,14.93,8.36,6);
    rail(face(b,'E',14.93),69.02,69.56,8.36,1);
    counter(face(b,'W',6.7),64.47,67.2,0,8.36,'kOak','kTea');
    b(13.6,14.1,64.32,66.48,8.36,10.29,'kOak');
  }

  function shed(){
    const b=block(1813),f=face(b,'E',4.2),s=face(b,'S',100.5);
    // Repair hall. Leave the receiving doors on the lane and return the
    // upstairs window around the south corner under the high walk.
    f(90.34,100.5,7.76,8.05,0,7.2,'kTea');
    f(90.34,90.62,0,7.76,0,3.32,'kIron');
    f(90.34,90.62,0,7.76,3.6,6.9,'kTea');
    f(90.34,100.5,0,7.76,3.32,3.6,'kSage');
    f(90.34,100.5,0,7.76,6.9,7.2,'kWarm');
    f(90.62,100.21,0,.26,2.64,3.32,'kTea');
    for(const v of [90.62,94.66,97.5])f(v,v+.34,0,.81,0,2.64,'kTea');
    f(95,97.5,.46,.76,0,.91,'kJade');
    sash(face(b,'E',3.74),95,97.5,.91,2.64,3);
    for(const v of [90.96,97.84]){
      const t=v<94?94.66:100.21;
      f(v,t,.18,.44,2.36,2.64,'kInk');
      f(v,t,.19,.28,2.19,2.36,'kRed');
      f(v,t,.19,.28,2.13,2.19,'kRice');
    }
    southWorkshop(b,s);
    counter(f,91.12,96.4,6.56,0,'kOak','kRed');
    counter(f,95.32,97.32,1.84,0,'kRice','kTea');
    for(let i=0;i<3;i++){
      const v=91.25+i*1.43;
      f(v,v+1.24,6.7,7.09,.91,1.37,'kTin');
      f(v+.95,v+1.13,6.58,6.7,1.15,1.27,'kIron');
    }
    f(90.62,93.08,0,.24,3.6,6.9,'kTea');
    f(93.08,100.19,.84,1.07,3.6,4.48,'kSage');
    f(93.08,100.19,.84,1.07,6.36,6.9,'kSage');
    sash(face(b,'E',3.36),93.08,100.19,4.48,6.36,7);
    rail(face(b,'E',4.12),93.08,100.16,3.6,7);
    compressor(face(b,'E',4.66),91.12,4.52);
    // A raised lantern above the open roof workshop. The front
    // fascia keeps the landmark at its original height and station.
    const roof=block('bay');
    roof(-3.85,-3.64,91,98,7.2,10.83,'kRust');
    roof(-3.64,-2.48,97.69,98,7.2,10.83,'kRust');
    for(const v of [90.89,97.68]){
      const u=v>95?-.78:-2.82;
      roof(u,u+.23,v,v+.25,7.2,10.83,'kIron');
      roof(v>95?-2.48:-3.64,u,v+.11,v+.24,10.48,10.83,'kTea');
      if(v<95){
        roof(u+.23,-.21,v+.11,v+.24,10.48,10.83,'kTea');
        roof(u+.23,-1.8,v+.11,v+.24,10.26,10.48,'kIron');
      }
    }
    roof(-3.85,-.18,90.76,98.4,10.83,10.99,'kWarm');
    roof(-3.85,-.18,90.76,91.24,10.99,11.35,'kOchre');
    roof(-3.85,-.18,97.92,98.4,10.99,11.35,'kOchre');
    roof(-.54,-.18,91.24,97.92,10.99,11.35,'kOchre');
    roof(-3.85,-3.62,91.24,97.92,10.99,11.35,'kOchre');
    roof(-3.53,-1.34,91.7,97.34,10.99,11.49,'kTea');
    for(const v of [91.7,93.47,95.25,97.16])roof(-1.34,-1.24,v,v+.18,10.99,11.49,'kTin');
    roof(-3.69,-1.02,91.53,97.53,11.49,11.625,'kIron');
    // Fixed bench, tooling, spares drawers and a jaw vice at standing
    // elbow height. Keep the gate face and the 3.3 m landing pad clear.
    const bench=block('bench'),g=face(bench,'E',-2.25);
    g(92,96.3,0,1.35,7.99,8.06,'kOak');
    for(const v of [92.06,94.23,96.08])g(v,v+.12,.12,1.24,7.2,7.99,'kIron');
    g(92.18,93.36,.15,1.22,7.23,7.99,'kTea');
    for(let i=0;i<3;i++){
      const y=7.29+.218*i;
      g(92.24,93.3,.111,.15,y,y+.191,'kJade');
      g(92.61,92.93,.08,.111,y+.109,y+.143,'kRice');
    }
    g(95.28,95.82,.06,.56,8.06,8.14,'kIron');
    for(const d of [.08,.33]){
      g(95.35,95.75,d,d+.119,8.14,8.29,'kRed');
      g(95.31,95.79,d-.01,d+.129,8.29,8.35,'kTin');
    }
    g(95.49,95.57,-.077,.08,8.183,8.235,'kIron');
    g(95.512,95.548,-.113,-.077,8.12,8.296,'kTin');
    g(92.23,93.1,.34,.79,8.06,8.36,'kRed');
    g(92.21,93.12,.32,.81,8.36,8.44,'kRust');
    g(92.52,92.81,.294,.32,8.319,8.428,'kTin');
    for(const y of [8.81,9.45]){
      g(92.02,95.93,1.002,1.39,y,y+.063,'kRice');
      for(let i=0;i<5;i++){
        const v=92.11+i*.573;
        g(v,v+.55,1.045,1.35,y+.063,y+.32+(i%2)*.136,i===3?'kRust':'kTin');
      }
    }
    roof(-3.61,-3.52,98,98.09,7.2,10.83,'kTin');
    rail(face(b,'E',4.12),90.39,100.45,7.2,9);
    rail(face(b,'S',100.42),-3.75,1.01,7.2,5);
    rail(face(b,'W',-3.76),98.1,100.28,7.2,2);
    block('mat')(.1,3.4,92.65,95.95,7.2,7.21,'stair');
  }

  function southWorkshop(b,s){
    // Seen through the south gateway, the street ends in a tall recess.
    // Leave the apron and centre line open for arrivals. s runs inward
    // from station 100.5, immediately before the high walk.
    s(-3.56,-2.85,0,1.5,0,.45,'kIron');
    s(-3.56,-2.85,0,1.5,.45,3.32,'kRust');
    s(1.42,1.8,0,1.5,0,3.32,'kRust');
    s(3.43,4.2,0,.29,0,3.32,'kTea');
    s(1.8,3.43,0,.29,0,.88,'kTea');
    s(1.8,3.43,0,.29,2.44,3.32,'kTea');
    sash(face(b,'S',100.42),1.8,3.43,.88,2.44,2,'kRice');
    // Deep outer lintel and steel tracks for a raised roll-up door.
    s(-2.85,1.42,0,.26,2.72,3.19,'kRust');
    s(-2.85,1.42,0,.26,3.19,3.32,'kRice');
    s(-2.85,1.42,.02,.26,2.61,2.72,'kOchre');
    for(const u of [-2.85,1.23]){
      s(u,u+.19,.86,1.5,0,.51,'kIron');
      s(u,u+.19,.86,1.5,.51,2.65,'kOchre');
      s(u,u+.19,.72,.86,2.38,2.65,'kTin');
      s(u+.04,u+.15,.83,.86,.91,1.51,'kInk');
    }
    s(-2.85,1.42,.84,1.5,2.65,3.32,'kInk');
    for(let j=0;j<4;j++)s(-2.66,1.23,1.27,1.42,2.29+.09*j,2.374+.09*j,'kTin');
    s(-2.66,1.23,1.24,1.45,2.21,2.29,'kRed');
    s(1.27,1.38,.68,.86,1.66,1.92,'kRice');
    s(1.29,1.36,.643,.68,1.74,1.81,'kRed');
    // A small service crane rides an I-beam over the dismantling table.
    // The hanger, block and trolley stay off the central loading route.
    for(const d of [1.63,3.78,5.74])s(-2.38,-1.98,d,d+.19,2.98,3.32,'kIron');
    s(-2.38,-1.98,1.5,6.22,2.91,2.98,'kOchre');
    s(-2.22,-2.14,1.5,6.22,2.66,2.91,'kRust');
    s(-2.38,-1.98,1.5,6.22,2.59,2.66,'kOchre');
    s(-2.47,-1.89,1.67,2.31,2.31,2.59,'kRed');
    s(-2.36,-2,1.72,2.26,2.21,2.31,'kInk');
    for(const u of [-2.31,-2.09])s(u,u+.04,1.96,2.02,1.73,2.21,'kIron');
    s(-2.5,-1.86,1.84,2.14,1.62,1.73,'kOchre');
    s(-2.44,-1.92,1.76,2.22,1.21,1.62,'kTin');
    for(let j=0;j<4;j++)s(-2.47,-1.89,1.71,1.76,1.237+.091*j,1.278+.091*j,'kInk');
    s(-2.76,-1.84,1.59,2.49,.69,.78,'kOak');
    for(const u of [-2.72,-1.99])s(u,u+.11,1.7,2.38,0,.69,'kIron');
    s(-2.61,-1.99,1.7,2.38,.14,.48,'kRed');
    // Wide service chest opposite the crane. The entire drawer stack
    // and the clearance for a handle are inside the shop.
    s(.85,1.94,1.8,2.57,0,.12,'kInk');
    s(.78,2.01,1.73,2.64,.12,.95,'kRed');
    s(.75,2.04,1.69,2.68,.95,1.04,'kOak');
    for(let j=0;j<4;j++){
      const h=.17+.19*j;
      s(.84,1.95,1.69,1.73,h,h+.16,'kRust');
      s(.95,1.84,1.65,1.69,h+.086,h+.119,'kRice');
    }
    // Through the entrance the last thing seen across the floor is the
    // assembly bench. A lower cupboard and hanging tools pick out its scale.
    counter(s,-2.11,1.39,9.18,0,'kWarm','kInk');
    s(-1.84,-1.01,9.27,9.74,.91,1.21,'kRed');
    s(-1.87,-.98,9.25,9.76,1.21,1.28,'kRust');
    s(-.79,1.23,9.77,9.88,1.1,2.38,'kInk');
    s(-.71,1.15,9.66,9.77,2.16,2.26,'kTin');
    for(let i=0;i<5;i++){
      const x=-.58+.352*i,h=1.31+.11*i;
      s(x,x+.074,9.69,9.77,h,2.16,'kTin');
      s(x-.04,x+.114,9.63,9.77,h-.07,h,'kOak');
    }
    // A work gallery sits behind the street edge. The sealed cheek
    // carries a condenser above the desk at the far end of the bay.
    s(-3.56,-3.11,0,1.44,3.6,6.9,'kRust');
    s(-3.11,1.07,0,.37,6.44,6.9,'kRice');
    s(-3.11,1.07,0,.37,3.6,3.84,'kRice');
    s(-3.11,-.09,1.19,1.44,3.6,4.35,'kTea');
    s(-3.11,1.07,1.19,1.44,6.37,6.9,'kTea');
    sash(face(b,'S',99.31),-3.11,-.09,4.35,6.37,3,'kTin');
    s(-.09,1.07,1.19,1.44,5.89,6.37,'kTea');
    rail(face(b,'S',100.37),-3.11,1.07,3.84,5);
    for(const u of [-2.99,.81]){
      s(u,u+.135,.37,1.19,6.48,6.83,'kIron');
      s(u,u+.135,.37,.67,6.27,6.48,'kRust');
    }
    s(1.07,1.49,0,1.44,3.6,6.9,'kRust');
    s(1.49,3.04,.65,1.44,3.6,6.9,'kSage');
    s(3.04,4.2,0,.31,3.6,6.9,'kTea');
    s(3.04,3.13,.31,1.44,3.6,6.9,'kTea');
    compressor(face(b,'S',100.31),1.68,4.34);
    s(2.77,2.87,.55,.65,3.66,6.9,'kTin');
    s(2.64,2.99,.46,.65,3.6,3.66,'kIron');
    counter(s,-2.64,2.6,2.03,3.6,'kOak','kIron');
  }

  function eastRow(){
    // Narrow service wing: deep outer screen on the hot side, exposed
    // stair-end vents, then a wider loading room where the plot expands.
    const b=block(1798),f=face(b,'W',12.2);
    f(80.2,92.8,1.58,1.8,0,11.7,'kIron');
    f(80.2,81.39,0,1.58,0,11.7,'kTea');
    f(92.8,95.8,6.42,6.7,0,11.7,'kClay');
    f(92.8,93.03,1.58,6.42,0,11.7,'kTea');
    for(const y of [3.8,7.55,11.45]){
      f(81.39,92.8,0,1.58,y,y+.25,'kWarm');
      f(92.8,95.8,0,1.58,y,y+.25,'kWarm');
      f(93.03,95.8,1.58,6.42,y,y+.25,'kWarm');
    }
    f(81.39,92.8,.88,1.58,0,3.8,'kTea');
    f(81.39,92.8,0,.88,2.95,3.8,'kIron');
    for(const v of [81.39,85.91,87.94,92.42])f(v,v+.38,0,.88,0,2.95,'kTile');
    for(const v of [81.77,88.32]){
      f(v,v+4.1,.69,.88,.1,2.95,'kTin');
      for(let i=0;i<7;i++)f(v+.018,v+4.082,.651,.69,.16+i*.38,.19+i*.38,'kIron');
      f(v,v+4.1,.035,.69,2.71,2.928,'kRust');
    }
    f(86.29,87.94,.67,.88,0,2.95,'kRust');
    f(86.58,87.63,.61,.67,.19,2.32,'kInk');
    f(87.49,87.56,.54,.61,.93,1.24,'kTin');
    for(const y of [4.05,7.8]){
      const upper=y>6,a=upper?81.39:83.49,c=upper?89.38:92.8,h=upper?11.45:7.55;
      if(upper)f(c,92.8,0,1.58,y,h,'kTea');
      else f(81.39,a,0,1.58,y,h,'kTea');
      f(a,c,.42,.63,y,y+.86,upper?'kRice':'kJade');
      f(a,c,.42,.63,h-.56,h,upper?'kRice':'kJade');
      sash(face(b,'W',12.62),a,c,y+.86,h-.56,upper?6:7,upper?'kIron':'kRice');
      for(const v of [a+.21,c-.33])f(v,v+.12,.07,.355,y,h,'kSage');
      f(92.8,95.8,0,.33,y,y+1.03,'clay');
      f(92.8,95.8,0,.33,h-.67,h,'clay');
      sash(f,92.8,95.8,y+1.03,h-.67,upper?3:2,'kRice');
      counter(f,93.31,95.37,4.89,y);
    }
    f(92.8,95.8,0,.32,2.72,3.8,'clay');
    f(92.8,93.14,0,.32,0,2.72,'kClay');
    f(95.48,95.8,0,.32,0,2.72,'kClay');
    f(93.14,95.48,.09,.23,2.39,2.72,'kRust');
    counter(f,93.23,95.39,3.51);
    f(90.72,91.24,0,.37,11.7,12.44,'kTin');
    f(90.63,91.33,-.065,.45,12.44,12.56,'kIron');
    // Condenser racks are on blind panels beside the gallery.
    compressor(face(b,'W',11.74),81.95,4.74);
    compressor(face(b,'W',11.74),90.54,8.42);
  }
}
