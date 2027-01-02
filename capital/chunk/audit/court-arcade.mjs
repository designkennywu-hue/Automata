// The inside of the bend. Replace only the massing between the north
// colonnade and the approved stair court. Dimensions in local metres.
export function courtArcade(boxes,palette){
  const owners=[1685,1686,1698,1699];
  for(let i=boxes.length-1;i>=0;i--){
    const b=boxes[i];
    if(b.v0>=38&&b.v1<=64&&owners.includes(b.id))boxes.splice(i,1);
  }
  const block=id=>(u0,u1,v0,v1,y,h,finish)=>{
    if(!(u0<u1&&v0<v1&&38<=v0&&v1<=64&&y<h&&palette[finish]))throw Error('Arcade '+[id,u0,u1,v0,v1,y,h,finish]);
    boxes.push({id,u0,u1,v0,v1,y,h,finish});
  };
  // Each side is dimensioned from the outer wall, positive toward the room.
  function side(b,u,dir){
    return (a,c,d,e,...r)=>dir>0?b(u+d,u+e,a,c,...r):b(u-e,u-d,a,c,...r);
  }
  function screen(f,a,b,y,h,n,trim='kIron'){
    f(a,b,0,.22,y,y+.075,trim);
    f(a,b,0,.22,h-.12,h,trim);
    const pitch=(b-a-.062)/n;
    for(let i=0;i<=n;i++){
      const p=a+pitch*i;
      f(p,p+.062,.042,.145,y+.075,h-.12,i%3===0?trim:'kTin');
    }
    f(a,b,.145,.19,h-.52,h-.47,trim);
  }
  // Open plate racks. The narrow timber rails carry the proofs at the
  // front edge of each shelf. Leave empty cells beside the larger sheets.
  function rack(f,a,c,d,y,rows,slots){
    const top=y+rows*.48+.05;
    for(const x of [a,c-.06])f(x,x+.06,d,d+.42,y,top,'kOak');
    const width=(c-a-.12)/slots;
    for(let i=0;i<=rows;i++){
      const z=y+i*.48;
      f(a+.06,c-.06,d,d+.42,z,z+.05,'kOak');
      if(i===rows)continue;
      for(let j=0;j<slots;j++){
        if((j+3*i)%7===3)continue;
        const x=a+.08+j*width;
        f(x,x+width-.054,d+.075,d+.34,z+.05,z+.21+.055*((j+i)%4),
          ['kPaper','kRed','kWarm','kJade','kOchre'][(j+i*2)%5]);
      }
    }
  }
  // A deep arcade with a copy counter on the return. The counter is
  // recessed so a delivery bot can turn behind the isolated corner post.
  const w=block(1685);
  w(-11.1,-4,44.6,52.6,0,15.4,'plaster');
  w(-11.1,-5.9,52.6,56.8,0,7.4,'kWarm');
  w(-4,-3.41,44.6,49.88,0,4.15,'kRust');
  w(-4,1.7,51.25,51.45,0,4.15,'kRed');
  w(-4,-2.72,49.88,51.25,0,4.15,'brick');
  w(.67,1.7,49.88,51.25,0,4.15,'brick');
  w(-2.72,.67,49.88,51.25,3.07,4.15,'kClay');
  // Pull the counter out under the arcade. The right end leaves a
  // 1.01 m staff entrance. Clear floor to the back bench is 1.06 m.
  w(-2.72,-.45,49.28,49.49,0,.86,'kOak');
  w(-2.72,-.45,49.04,49.63,.86,.94,'kRice');
  // The back of the copy desk is a guillotine and a rack for upright
  // artwork. Keep the counter itself clear except for one outgoing stack.
  w(-2.55,.49,50.82,51.25,0,.93,'kOak');
  w(-2.55,.49,50.69,51.25,.93,1.01,'kWarm');
  for(let j=0;j<8;j++){
    const x=-2.42+j*.145;
    w(x,x+.117,50.84,51.21,1.01,1.94+(j%3)*.17,['kPaper','kWarm','kJade'][j%3]);
  }
  w(-2.51,-1.23,50.78,50.84,1.01,1.44,'kRust');
  w(-1.11,.36,50.73,51.22,1.01,1.21,'kIron');
  for(const x of [-1.09,.22])w(x,x+.12,50.79,51.16,1.21,1.84,'kTea');
  w(-1.09,.34,50.79,51.16,1.84,2.04,'kTea');
  w(-.97,.22,50.81,50.92,1.58,1.84,'kTin');
  w(-.87,.11,50.48,51.03,1.21,1.26,'kPaper');
  for(let i=0;i<4;i++)w(-2.46+i*.022,-1.81+i*.022,49.11,49.53,.94+i*.055,.995+i*.055,i===3?'kRed':'kPaper');
  for(const x of [-2.72,.56])w(x,x+.11,49.88,50.05,0,3.07,'kIron');
  w(-2.61,.56,49.88,50.05,2.65,2.78,'kIron');
  const west=side(w,-2.72,-1);
  west(44.6,49.88,0,.69,0,.31,'kRust');
  west(44.6,49.88,0,.69,3.35,4.15,'kRust');
  for(const a of [44.6,47.4,49.6])west(a,a+.28,0,.69,.31,3.35,'kRust');
  screen(west,44.88,47.4,.31,3.35,4,'kOak');
  rack(west,44.88,47.4,.27,.31,5,5);
  west(47.68,49.6,.38,.69,.31,3.35,'kTea');
  west(47.68,49.6,.09,.38,.31,.36,'kIron');
  for(const v of [47.73,48.54,49.49])west(v,v+.05,.18,.38,.36,2.67,'kTin');
  west(48.66,48.72,.28,.38,1.13,1.64,'kOchre');
  west(47.68,49.6,.05,.38,2.67,3.35,'kInk');
  w(-.30,.18,44.6,45.08,0,4.15,'kClay');
  w(-2.72,-.30,44.6,45.08,3.78,4.15,'kOak');
  w(-.3,.18,45.08,49.88,3.78,4.15,'kOak');
  for(let i=0;i<5;i++)w(-2.72,-.3,45.26+i*.92,45.38+i*.92,3.94,4.15,'kOak');
  w(-4,.18,44.6,49.88,4.15,4.42,'slate');
  w(-4,1.7,49.88,51.45,4.15,7.4,'slate');
  w(-4,.18,44.6,49.88,7.16,7.4,'kTin');
  w(-4,-3.44,44.6,49.88,4.42,7.16,'kTea');
  w(-3.44,.18,44.6,44.82,4.42,5.12,'kTea');
  w(-3.44,.18,44.6,44.82,6.8,7.16,'kTea');
  const north=(b,v)=>(a,c,d,e,...r)=>b(a,c,v+d,v+e,...r);
  screen(north(w,44.6),-3.44,.18,5.12,6.8,5,'kOak');
  const loft=side(w,.18,-1);
  loft(44.82,49.88,0,.24,4.42,5.12,'kTea');
  loft(44.82,49.88,0,.24,6.8,7.16,'kTea');
  screen(loft,44.82,49.88,5.12,6.8,8);
  // An open-sided roof terrace cuts back from the loft below it.
  for(const z of [7.4,10.86]){
    w(-4,-3.12,45.3,51.38,z,z+.19,'kWarm');
    for(const v of [45.3,47.81,48.48,51.29])w(-3.22,-3.12,v,v+.09,z+.19,z+1.24,'kIron');
    w(-3.22,-3.12,45.3,51.38,z+1.24,z+1.3,'kIron');
    screen(side(w,-3.78,-1),45.47,50.54,z+.64,z+2.61,5);
  }
  const attic=block(1699);
  attic(-11.1,-5.11,46.2,52.6,15.4,18.6,'brick');
  attic(-5.11,-4,46.2,52.6,15.4,15.68,'kRice');
  // A two-level return cage with sliding gates serves the small house.
  const storage=side(attic,-4,-1);
  storage(57.2,64,1.57,1.87,0,7.4,'brick');
  for(const y of [0,3.7]){
    storage(57.2,64,0,1.57,y+3.44,y+3.7,'kRust');
    for(const a of [57.2,60.14,63.73])storage(a,a+.27,0,1.57,y,y+3.44,'kClay');
    if(y===0){
      screen(storage,57.47,60.14,y,y+3.44,6);
      rack(storage,57.47,60.14,1.15,y,5,3);
      storage(60.41,63.73,.67,.97,y,y+3.44,'kTea');
      for(let i=0;i<7;i++)storage(60.41,63.73,.61,.67,y+.26+i*.46,y+.31+i*.46,'kTin');
    }else{
      // A separate landing above the lower gate takes tall empty crates.
      storage(57.47,60.14,.12,.61,y,y+.76,'kClay');
      screen(storage,57.47,60.14,y+.76,y+3.44,3,'kOak');
      storage(60.41,63.73,.47,.78,y+2.34,y+3.44,'kTea');
      rack(storage,60.41,61.81,1.15,y,4,2);
      for(const a of [60.43,61.97,63.58])storage(a,a+.08,.05,.14,y,y+1.05,'kIron');
      for(const h of [.51,1.06])storage(60.41,63.73,.14,.19,y+h-.055,y+h,'kIron');
    }
  }
  // Long cassette roof and alternating open bays lead to the dispatch
  // window. The south return remains amber at the precise B5 sight plane.
  const e=block(1686),line=side(e,7.3,1);
  line(46.6,56.8,1.86,2.1,0,8.1,'slate');
  line(46.6,56.8,0,1.86,3.76,4.04,'kRice');
  line(46.6,56.8,0,1.86,7.8,8.1,'kIron');
  const joints=[46.6,49.46,53.76,56.55];
  for(const v of joints){
    line(v,v+.25,0,1.86,0,3.76,'kIron');
    line(v,v+.25,.22,1.86,4.04,7.8,'kTea');
  }
  for(let i=0;i<joints.length-1;i++){
    const a=joints[i]+.25,b=joints[i+1];
    line(a,b,.22,1.86,4.04,4.7,'kTea');
    line(a,b,.22,1.86,7.04,7.8,'kTea');
    screen(side(e,7.52,1),a,b,4.7,7.04,i===1?6:3,'kRice');
    line(a,b,.18,1.86,3.08,3.76,'kJade');
    line(a,b,.44,.61,0,.84,'kOak');
    line(a,b,.17,.72,.84,.93,'kRice');
    for(const y of [3.21,3.43,3.65])line(a,b,.04,.18,y,y+.07,'kTin');
    if(i===1)rack(line,a,b,1.44,0,6,10);
    else screen(line,a,b,.93,3.08,3,'kIron');
  }
  line(46.6,46.85,0,.22,4.04,7.8,'kTea');
  const desk=north(e,56.8);
  desk(4,9.4,2.98,3.3,0,8.1,'kOchre');
  for(const [a,b] of [[4,4.39],[6.98,7.21],[9.08,9.4]])desk(a,b,0,2.98,0,4.96,'sun');
  for(const [a,b] of [[4.39,6.98],[7.21,9.08]]){
    desk(a,b,0,2.98,3.09,4.96,'sun');
    desk(a,b,.36,.60,0,.9,'kOak');
    desk(a,b,.08,.69,.9,.98,'kOchre');
    desk(a,b,0,.14,2.71,3.09,'kRed');
    // Parcel doors are sized by row. Each recess has its own latch.
    const count=a<5?4:3,width=(b-a)/count,levels=[0,.72,1.49,2.12,2.55,3.09];
    desk(a,b,2.73,2.98,0,3.09,'kInk');
    for(let j=0;j<count;j++)for(let row=0;row<5;row++){
      const x=a+width*j,z=levels[row],top=levels[row+1];
      desk(x+.012,x+width-.012,2.64,2.73,z+.015,top-.015,(j+row)%4?'kRice':'kOchre');
      desk(x+.076,x+.157,2.602,2.64,top-.177,top-.117,'kIron');
    }
    if(a<5){
      desk(a+.21,a+.86,.12,.58,.98,1.39,'kWarm');
      desk(a+.49,a+.55,.12,.58,1.39,1.405,'kPaper');
      desk(a+.49,a+.55,.105,.12,.98,1.39,'kPaper');
    }
    for(const u of [a,b-.067])desk(u,u+.067,.14,.27,.98,3.09,'kIron');
  }
  desk(4,9.4,0,2.98,4.96,5.2,'kRust');
  desk(4.56,9.4,.64,2.98,5.2,5.91,'linen');
  desk(4.56,9.4,.64,2.98,7.65,8.1,'linen');
  screen(north(e,57.44),4.56,9.4,5.91,7.65,7,'kRed');
  desk(4.56,9.4,2.75,2.98,5.91,7.65,'kOak');
  desk(4.56,4.78,.86,2.75,5.91,7.65,'linen');
  for(let i=0;i<9;i++)desk(4.09+i*.58,4.14+i*.58,.04,.11,5.2,6.14,'kRed');
  desk(4.09,8.78,.04,.11,6.14,6.21,'kRed');
  // Air intake at the tea-house return. Recess all the metalwork into
  // the original 2.4 m thickness to preserve the court-side support.
  const tea=block(1698),vent=side(tea,4,1);
  tea(4.42,16.6,61.6,64,0,8.1,'clay');
  tea(6,15,61.7,64,8.1,11.4,'clay');
  vent(61.6,64,0,.42,0,1.12,'kClay');
  vent(61.6,64,0,.42,2.98,8.1,'kClay');
  for(const a of [61.6,63.81])vent(a,a+.19,0,.42,1.12,2.98,'kRust');
  for(let i=0;i<12;i++)vent(61.79,63.81,.069,.42,1.18+i*.15,1.25+i*.15,'kIron');
}
