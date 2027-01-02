// City seed 8. The seven programmes below fit the actual nine masses of
// Court Walk's first 38 m. Dimensions, ends and handedness come from the
// control. Nothing on the road, neighbouring roof or next turn is borrowed.
export function courtMouth(boxes,palette){
  Object.assign(palette,{
    mBlue:[.104,.215,.284], mInk:[.085,.144,.16], mTin:[.46,.566,.564],
    mCream:[.91,.826,.673], mPaper:[.975,.89,.702], mAsh:[.68,.648,.574],
    mSeal:[.61,.175,.116], mCarmine:[.705,.242,.119], mTerra:[.535,.306,.218],
    mWood:[.694,.446,.239], mWalnut:[.397,.211,.12], mCurry:[.92,.538,.146],
    mAlgae:[.12,.357,.328], mJade:[.243,.476,.442], mMint:[.575,.704,.632],
    mPale:[.8,.732,.602], mLilac:[.565,.491,.485]
  });
  const sites=boxes.filter(b=>b.v0>=0&&b.v1<=38&&[1709,1710,1720,1721].includes(b.id));
  if(sites.length!==9)throw Error('Expected the nine entrance and turn masses');
  for(const b of sites)boxes.splice(boxes.indexOf(b),1);
  const by=id=>sites.filter(b=>b.id===id);
  const side=b=>b.u0<0?'E':'W';
  // s runs along a facade, d into the building. y,h are levels above the
  // street. Reversing the front preserves the door and shelf recesses.
  function face(b,edge='N'){
    const W=b.u1-b.u0,D=b.v1-b.v0;
    const f=(s,S,d,D,y,h,finish)=>{
      const coords=edge==='N'?[b.u0+s,b.u0+S,b.v0+d,b.v0+D]:
        edge==='S'?[b.u0+s,b.u0+S,b.v1-D,b.v1-d]:
        edge==='E'?[b.u1-D,b.u1-d,b.v0+s,b.v0+S]:
        [b.u0+d,b.u0+D,b.v0+s,b.v0+S];
      const [u0,u1,v0,v1]=coords;
      if(!(s<S&&d<D&&y<h&&palette[finish]&&
       Math.min(u0-b.u0,b.u1-u1,v0-b.v0,b.v1-v1,y-b.y,b.h-h)>-1e-6))
        throw Error('Outside '+b.id+' '+edge+' '+[s,S,d,D,y,h,finish].join(' '));
      boxes.push({id:b.id,u0,u1,v0,v1,y,h,finish});
    };
    const street=edge==='E'||edge==='W';
    return Object.assign(f,{w:street?D:W,d:street?W:D});
  }
  function slab(f,y,h,c){f(0,f.w,0,f.d,y,h,c)}
  function posts(f,a,b,d,r,y,h,pitch,c){
    const n=Math.max(1,Math.ceil((b-a-r)/pitch));
    for(let i=0;i<=n;i++){
      const s=a+(b-a-r)*i/n;
      f(s,s+r,d,d+r,y,h,c);
    }
  }
  function rail(f,a,b,d,y,c,height=1.02){
    posts(f,a,b,d,.047,y,y+height-.056,1.06,c);
    f(a,b,d-.012,d+.062,y+height-.056,y+height,c);
    for(const z of [.305,.595])f(a,b,d+.047,d+.081,y+z,y+z+.028,c);
  }
  // The same rebated opening accepts sashes, food hatches and full-height
  // gallery screens. Screen spacing is determined by the trade and span.
  function opening(f,a,b,d,y,h,c,pitch=1.06,transom=.48){
    f(a,b,d-.052,d+.19,y,y+.068,c);
    f(a,b,d,d+.19,h-.077,h,c);
    posts(f,a,b,d+.056,.052,y+.068,h-.077,pitch,c);
    if(transom)f(a,b,d+.108,d+.152,h-transom-.048,h-transom,c);
  }
  function bench(f,a,b,d,y,h,c,base){
    f(a+.07,b-.07,d+.08,d+.56,y,y+.12,'mInk');
    f(a+.025,b-.025,d+.04,d+.61,y+.12,h-.072,base);
    f(a,b,d,d+.65,h-.072,h,c);
  }
  function stools(f,a,b,d,y,n,c='mWalnut'){
    for(let i=0;i<n;i++){
      const s=a+(b-a)*(i+.5)/n;
      f(s-.14,s+.14,d-.14,d+.14,y,y+.044,'mInk');
      f(s-.04,s+.04,d-.04,d+.04,y+.044,y+.437,'mTin');
      f(s-.185,s+.185,d-.185,d+.185,y+.437,y+.49,c);
    }
  }
  // End panels, rear lining and shelves all touch the same carcass.
  function stock(f,a,b,d,y,n,kind){
    const volumes=kind==='books',pitch=volumes?.385:.48;
    const h=y+.057+n*pitch;
    f(a,b,d+.3,d+.35,y,h,'mWalnut');
    for(const x of [a,b-.05])f(x,x+.05,d,d+.3,y,h,'mWood');
    for(let j=0;j<=n;j++){
      const t=y+j*pitch;
      f(a+.05,b-.05,d,d+.3,t,t+.057,'mWood');
      if(j===n)continue;
      const count=Math.ceil((b-a-.16)/(volumes?.213:.53)),w=(b-a-.16)/count;
      for(let k=0;k<count;k++){
        const s=a+.08+k*w,idx=(k*3+j*2+Math.floor(a*7))%7;
        const c=['mCream','mSeal','mJade','mPale','mBlue','mCurry','mAsh'][idx];
        if(idx!==4)f(s,s+w-.013,d+.038,d+.29,t+.057,t+pitch-.02-.026*(idx%4),c);
      }
    }
  }
  for(const b of by(1709))b.v0<7?bindery(b):walkup(b);
  for(const b of by(1710))b.v0<7?diner(b):kitchen(b);
  for(const b of by(1721))b.u0<0?boxOffice(b):musicHall(b);
  for(const b of by(1720))b.y>0?printLofts(b):exhibit(b);

  function bindery(b){
    const f=face(b),e=face(b,side(b)),W=f.w,D=f.d;
    // A narrow corner house. On the street, a bookstall turns the corner
    // beneath a hanging room. The stair has its own entrance in the wing.
    for(const y of [3.06,6.12,b.h])slab(f,y-.19,y,y===3.06?'mWalnut':'mPale');
    f(0,.27,0,D,0,2.87,'mTerra');
    f(.27,W,D-.24,D,0,2.87,'mTerra');
    f(W-.36,W,0,.36,0,2.87,'mWalnut');
    f(.27,W-.36,0,.29,2.37,2.87,'mTerra');
    f(W-.3,W,.36,D-.24,2.37,2.87,'mTerra');
    f(.27,W-.36,.29,.64,2.46,2.65,'mCurry');
    e(.64,D-.24,.3,.68,2.46,2.65,'mCurry');
    // The two awning supports frame the recessed entry. Bundles lie flat
    // at the wrapping bench. Upright book runs face both streets.
    f(2.48,2.69,.64,.85,0,2.87,'mWalnut');
    stock(f,.32,2.45,.7,0,5,'books');
    stock(e,1.86,3.65,.74,0,4,'books');
    bench(e,3.69,5.64,.74,0,.92,'mWood','mAlgae');
    for(let i=0;i<3;i++){
      const a=4.04+.43*i;
      e(a,a+.38,.82,1.24,.92,1.05+i*.063,i===1?'mCream':'mPale');
    }
    e(5.75,6.76,.68,.93,0,2.87,'mTerra');
    bench(f,.36,2.2,4.77,0,.92,'mWood','mWalnut');
    // Press table, twin guide rods and the clamp plate.
    f(.73,1.67,4.8,5.35,.92,1,'mInk');
    for(const s of [.78,1.55])f(s,s+.065,5,5.09,1,1.46,'mTin');
    f(.72,1.68,4.92,5.2,1.46,1.53,'mAlgae');
    f(1.14,1.24,4.98,5.14,1.25,1.46,'mTin');
    f(.95,1.43,4.86,5.23,1.18,1.25,'mInk');
    // The upper rooms open to the same independent stair landing. A
    // kitchen sill faces the turn. The sleeping floor has a tall fin screen.
    for(const [y,H] of [[3.06,5.93],[6.12,b.h-.19]]){
      f(0,.27,0,D,y,H,'mTerra');
      f(.27,1.91,D-.21,D,y,H,'mTerra');
      f(3.49,W,D-.21,D,y,H,'mTerra');
      f(1.91,3.49,D-.21,D,y+2.23,H,'mWalnut');
      f(W-.36,W,0,.36,y,H,'mTerra');
      f(W-.28,W,.36,1.97,y,H,'mTerra');
      f(W-.28,W,1.97,D-.21,y,y+.86,'mTerra');
      f(W-.28,W,1.97,D-.21,H-.48,H,'mTerra');
      opening(e,1.97,D-.21,.08,y+.86,H-.48,y>5?'mWalnut':'mCream',y>5?.82:1.45);
    }
    f(.27,W-.36,1.05,1.27,3.06,3.88,'mCream');
    f(.27,W-.36,1.05,1.27,5.46,5.93,'mTerra');
    opening(f,.27,W-.36,1.06,3.88,5.46,'mWalnut',1.34,.32);
    rail(f,.27,W-.36,.112,3.06,'mInk');
    f(.27,W-.36,.05,.31,5.71,5.93,'mTerra');
    bench(f,.58,2.05,1.59,3.06,3.91,'mWood','mJade');
    stools(f,.65,2,2.59,3.06,2);
    f(.27,W-.36,.55,.79,6.12,6.86,'mTerra');
    f(.27,W-.36,.55,.79,9.49,b.h-.19,'mTerra');
    opening(f,.27,W-.36,.58,6.86,9.49,'mCream',1.75);
    posts(f,.34,2.66,.13,.094,6.12,b.h-.19,.255,'mWood');
    f(2.66,W-.36,.13,.3,6.12,6.48,'mTerra');
    f(2.66,W-.36,.13,.3,9.68,b.h-.19,'mTerra');
    f(3.06,4.53,1.16,3.42,6.12,6.6,'mAsh');
    f(3.12,4.46,1.21,1.68,6.6,6.75,'mCream');
  }

  function walkup(b){
    const f=face(b,side(b)),W=f.w,D=f.d;
    const start=1.82,run=.291,count=18,end=start+run*count;
    // Two identical residential flights over a private side entry.
    // The gallery on the far side returns to the foot of the second run.
    f(0,W,D-.21,D,0,b.h,'mTerra');
    f(W-.2,W,0,D-.21,0,b.h,'mTerra');
    f(0,start,0,D-.21,0,2.86,'mWalnut');
    f(0,start,0,D-.21,2.86,3.06,'mAsh');
    f(0,start,0,D-.21,5.92,6.12,'mAsh');
    f(start,W-.2,1.79,D-.21,2.86,3.06,'mAsh');
    f(end,W-.2,0,1.79,2.86,3.06,'mAsh');
    f(start,end,.31,.37,0,6.12,'mTerra');
    f(start-.13,start,1.79,D-.21,6.12,b.h,'mTerra');
    for(const floor of [0,3.06]){
      for(let i=0;i<count;i++){
        const s=end-run*(i+1),h=floor+(i+1)*.17;
        f(s,s+run,.37,1.79,Math.max(floor,h-.174),h,'mAsh');
      }
    }
    // A ventilated screen, fixed to cheeks at both ends, protects the
    // open flights. Street access starts beyond the last cheek.
    for(const s of [0,start-.27,end-.24])f(s,s+.24,0,.31,s<start?3.06:0,s<start?5.92:6.12,'mTerra');
    for(const y of [.23,2.88,5.95])f(start,end-.24,.095,.31,y,y+.17,'mWalnut');
    posts(f,start,end-.24,.025,.07,.23,6.12,.32,'mWalnut');
    f(0,end,0,.33,6.12,6.8,'mTerra');
    f(end,W-.2,0,.19,3.06,3.99,'mTerra');
    f(end,W-.2,0,.19,5.78,6.12,'mTerra');
    opening(f,end,W-.2,.081,3.99,5.78,'mCream',1.15);
    f(end,W-.2,.06,D-.21,6.12,6.34,'mWalnut');
    posts(f,end+.03,W-.2,.056,.12,0,2.86,2.1,'mTerra');
    // Boxes sit off the walking line at the entrance.
    f(W-1.03,W-.2,.44,.82,0,2.86,'mAlgae');
    for(let k=0;k<4;k++){
      const y=.48+k*.4;
      f(W-.96,W-.27,.4,.44,y,y+.35,'mMint');
      f(W-.65,W-.32,.38,.4,y+.22,y+.26,'mInk');
    }
  }

  function diner(b){
    const f=face(b),w=face(b,side(b)),W=f.w,D=f.d;
    // Short end of the corner restaurant. The two exposed returns meet
    // at a single iron post. Its stool apron stays under the upper floor.
    slab(f,3.28,3.54,'mPale');
    slab(f,b.h-.2,b.h,'mPale');
    f(W-.23,W,0,D,0,3.28,'mBlue');
    f(0,.28,0,.28,0,3.28,'mBlue');
    f(.28,W-.23,0,.34,2.67,3.28,'mAlgae');
    f(0,.32,.34,D,2.67,3.28,'mAlgae');
    f(.28,W-.23,.05,.27,2.44,2.67,'mCream');
    f(.046,.26,.34,D-.19,2.44,2.67,'mCream');
    // Half curtains divide the counter end from the public entry.
    const n=Math.round(2.61/.5),width=2.61/n;
    for(let i=0;i<n;i++){
      const s=2.09+i*width;
      f(s,s+width-.026,.1,.162,2.02,2.44,i===1?'mCurry':'mBlue');
    }
    bench(f,2.04,4.76,1.28,0,.96,'mWood','mCarmine');
    bench(w,2.07,4.91,.94,0,.96,'mWood','mCarmine');
    stools(f,2.04,4.76,.71,0,4,'mBlue');
    stools(w,2.07,4.91,.5,0,4,'mBlue');
    f(2.06,4.75,2.74,3.52,0,.94,'mTin');
    f(2.24,4.68,2.88,3.43,.94,1.04,'mInk');
    for(const s of [2.48,3.19,3.9]){
      f(s,s+.47,2.96,3.39,1.04,1.27,'mTin');
      f(s-.025,s+.495,2.93,3.41,1.27,1.31,'mInk');
    }
    // Extraction canopy narrows to the riser along the rear wall.
    f(2.06,4.87,2.61,3.67,2.06,2.29,'mTin');
    f(2.06,4.87,2.61,2.74,2.01,2.06,'mInk');
    f(2.78,4.87,2.82,3.49,2.29,2.48,'mInk');
    f(4.18,4.87,2.82,D,2.48,3.28,'mTin');
    f(0,2.04,D-.19,D,0,2.67,'mBlue');
    f(3.62,4.87,D-.19,D,0,2.48,'mBlue');
    // Projecting dining room. The upper corner has a low window seat,
    // with broad open lights toward the bridge and the street.
    f(W-.23,W,0,D,3.54,b.h-.2,'mCream');
    f(0,W-.23,0,.27,3.54,4.44,'mCream');
    f(0,W-.23,0,.27,6.32,b.h-.2,'mCream');
    f(0,.53,0,.27,4.44,6.32,'mCream');
    f(3.76,W-.23,.18,.27,4.44,6.32,'mAlgae');
    posts(f,3.8,W-.26,.04,.14,4.44,6.32,.24,'mWood');
    f(.53,3.76,.07,.27,4.44,4.53,'mAlgae');
    f(.53,3.76,.07,.27,6.23,6.32,'mAlgae');
    opening(f,.53,3.76,.204,4.53,6.23,'mAlgae',1.18,.38);
    f(0,.25,.27,D,3.54,4.44,'mCream');
    f(0,.25,.27,D,6.32,b.h-.2,'mCream');
    opening(w,.27,D,.079,4.44,6.32,'mAlgae',1.36,.38);
    f(.36,3.86,.49,.93,3.54,4,'mCurry');
    f(.51,3.61,1.33,2.03,4.21,4.29,'mWood');
    for(const s of [1.12,2.91])f(s,s+.106,1.52,1.78,3.54,4.21,'mBlue');
    stools(f,.5,3.57,2.5,3.54,4,'mBlue');
  }

  function kitchen(b){
    const f=face(b,side(b)),D=f.d,W=f.w;
    // A long prep line has a receiving door on the cross lane, a tray
    // hatch to the walk and an exhaust chase against the party wall.
    const levels=[3.54,7.1,b.h];
    for(const y of levels)slab(f,y-.23,y,'mPale');
    f(0,W,D-.18,D,0,3.31,'mBlue');
    f(0,2.18,0,.26,0,3.31,'mBlue');
    f(2.18,6.21,.61,.84,0,.93,'mJade');
    f(2.18,6.21,.61,.84,2.33,3.31,'mBlue');
    f(2.18,6.21,.1,.84,.93,1,'mWood');
    f(2.18,6.21,.13,.84,2.19,2.33,'mCarmine');
    posts(f,2.18,6.21,.63,.063,1,2.19,1.44,'mAlgae');
    f(6.21,7.62,0,.84,0,3.31,'mBlue');
    f(7.62,W-.25,.79,1.09,2.64,3.31,'mBlue');
    f(7.62,8.12,.79,1.09,0,2.64,'mBlue');
    f(W-.25,W,0,D-.18,2.64,3.31,'mBlue');
    f(W-.25,W,0,1.09,0,2.64,'mBlue');
    f(W-.25,W,D-.65,D-.18,0,2.64,'mBlue');
    bench(f,.41,6.94,2.74,0,.92,'mTin','mAsh');
    f(0,.55,D-.69,D-.18,2.48,3.31,'mTin');
    stock(f,7.11,10.62,2.91,0,4,'trays');
    // Short, enclosed laundry bays alternate with a long dining gallery.
    // Keep the upper return visible over the low street corner.
    for(const [i,y] of [3.54,7.1].entries()){
      const h=levels[i+1]-.23,left=i?1.79:3.67,right=i?8.04:9.35;
      f(0,W,D-.18,D,y,h,'mPale');
      f(W-.25,W,0,D-.18,y,h,'mAlgae');
      f(0,left,0,.25,y,h,i?'mCream':'mAlgae');
      f(right,W-.25,0,.25,y,h,i?'mJade':'mCream');
      const d=i?.23:.98;
      f(left,right,d,d+.22,y,y+.89,'mPale');
      f(left,right,d,d+.22,h-.44,h,'mPale');
      opening(f,left,right,d,y+.89,h-.44,i?'mBlue':'mAlgae',i?1.21:1.64);
      if(i){
        f(0,.19,.25,D-.18,y,y+.91,'mCream');
        f(0,.19,.25,D-.18,h-.55,h,'mCream');
        opening(face(b),.25,D-.18,.055,y+.91,h-.55,'mAlgae',1.18);
        bench(f,2.61,5.63,1,y,y+.85,'mWood','mPale');
      }else{
        rail(f,left+.09,right-.09,.11,y,'mInk');
        // Washing hangs from a pole fixed to the balcony jambs.
        for(const end of [left,right-.09])f(end,end+.09,0,.928,y,h,'mAlgae');
        f(left+.09,right-.09,.43,.49,h-.64,h-.56,'mTin');
        for(let j=0;j<3;j++){
          const a=left+.28+.69*j;
          f(a,a+.62,.421,.51,h-1.5-.18*j,h-.64,['mCream','mSeal','mMint'][j]);
        }
      }
      f(.32,.55,D-.71,D-.18,y,h,'mTin');
    }
  }

  function boxOffice(b){
    const f=face(b,side(b)),W=f.w,D=f.d;
    // The opposing strip is too shallow for a shop floor. Use a ticket
    // window and a separate after-hours wall of collection lockers.
    slab(f,3.65,3.88,'mCarmine');
    slab(f,b.h-.25,b.h,'mBlue');
    f(0,W,D-.21,D,0,3.65,'mBlue');
    f(0,.36,0,D-.21,0,3.65,'mBlue');
    f(W-.36,W,0,D-.21,0,3.65,'mBlue');
    f(.36,W-.36,.19,.59,2.53,3.65,'mBlue');
    f(.36,3.44,.63,.98,0,.96,'mAlgae');
    f(.36,3.44,.1,1.04,.96,1.07,'mPale');
    f(.36,3.44,.63,.98,2.32,3.65,'mBlue');
    posts(f,.36,3.44,.83,.063,1.07,2.32,1.6,'mTin');
    f(.36,3.44,.03,.63,2.32,2.53,'mCurry');
    f(3.44,3.68,.46,.98,0,2.53,'mBlue');
    f(4.75,W-.36,.31,.98,0,2.53,'mBlue');
    const dx=(W-.36-4.75)/4;
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const s=4.75+i*dx,y=.19+j*.536;
      f(s+.023,s+dx-.023,.25,.31,y,y+.494,(i+j)%3?'mTin':'mCurry');
      f(s+.071,s+.21,.217,.25,y+.314,y+.36,'mInk');
    }
    f(0,W,D-.27,D,3.88,b.h-.25,'mBlue');
    f(0,.35,0,D-.27,3.88,b.h-.25,'mBlue');
    f(W-.35,W,0,D-.27,3.88,b.h-.25,'mBlue');
    f(.35,W-.35,.72,1,3.88,4.45,'mBlue');
    opening(f,.35,W-.35,.74,4.45,7.75,'mTin',2.3,.76);
    posts(f,.41,2.91,.12,.143,3.88,7.75,.44,'mCurry');
  }

  function musicHall(b){
    const f=face(b),g=face(b,side(b)),W=f.w,D=f.d;
    // A tall listening room under a shallow upper bridge, and a second
    // room over the instrument intake. Broad opening behind paired fins.
    slab(f,7.46,7.73,'mPale');
    slab(f,b.h-.24,b.h,'mPale');
    f(W-.32,W,0,D,0,7.46,'mTerra');
    f(0,W-.32,D-.25,D-.13,0,7.46,'mSeal');
    f(0,.28,D-.13,D,0,7.46,'mSeal');
    f(2.08,W-.32,D-.13,D,0,7.46,'mSeal');
    f(.28,2.08,D-.13,D,0,.72,'mBlue');
    f(.28,2.08,D-.13,D,3.27,7.46,'mSeal');
    f(.34,2.02,D-.13,D-.09,.84,3.16,'mPaper');
    for(let j=0;j<7;j++){
      const s=.47+j*.208;
      f(s,s+.154,D-.09,D-.025,1.36,2.04+.14*((j*3)%7),j===4?'mCurry':'mBlue');
    }
    f(0,.52,0,.57,0,7.46,'mSeal');
    f(5.92,6.49,0,.57,0,7.46,'mSeal');
    f(.52,5.92,0,.57,6.76,7.46,'mSeal');
    f(.52,5.92,1.4,1.7,6.55,7.46,'mWalnut');
    for(const s of [.67,1.04,1.41,5.01,5.38])f(s,s+.148,.29,.49,0,6.76,'mWood');
    f(6.49,W-.32,0,D-.25,3.61,3.87,'mTerra');
    f(6.49,W-.32,0,.46,2.8,3.61,'mTerra');
    f(6.49,W-.32,.26,.53,3.87,4.78,'mTerra');
    f(6.49,W-.32,.26,.53,6.83,7.46,'mTerra');
    opening(f,6.49,W-.32,.28,4.78,6.83,'mCream',1.15);
    rail(g,.68,D-.35,6.51,3.87,'mInk');
    f(0,.32,.57,D-.25,0,.71,'mTerra');
    f(0,.32,.57,D-.25,6.76,7.46,'mTerra');
    opening(g,.57,D-.25,.083,.71,6.76,'mWalnut',1.44,1.02);
    // An upright, keyboard and duet stool face the street.
    const a=2.2,Y=3.14;
    f(a,a+1.84,Y,Y+.49,0,1.36,'mWalnut');
    f(a-.04,a+1.88,Y-.056,Y+.53,1.36,1.42,'mInk');
    f(a,a+1.84,Y-.42,Y,.68,.77,'mWalnut');
    f(a+.07,a+1.77,Y-.4,Y,.77,.81,'mPaper');
    for(let i=0;i<15;i++)if(i%7!==2&&i%7!==6){
      const x=a+.159+i*.106;
      f(x,x+.047,Y-.22,Y,.81,.859,'mInk');
    }
    for(const x of [a+.06,a+1.69])f(x,x+.09,Y-.36,Y-.26,0,.68,'mWalnut');
    f(a+.32,a+1.52,Y-1.17,Y-.76,.43,.51,'mInk');
    for(const x of [a+.37,a+1.38])f(x,x+.08,Y-1.11,Y-.8,0,.43,'mWalnut');
    for(const y of [1.91,4.34])f(1.33,5.63,D-.47,D-.25,y,y+.28,'mWood');
    posts(f,1.47,5.51,D-.53,.14,2.19,4.34,.34,'mPale');
    // The setback practice floor is quiet between the tall bays.
    f(0,.37,0,D,7.73,b.h-.24,'mTerra');
    f(W-.37,W,0,D,7.73,b.h-.24,'mTerra');
    f(.37,W-.37,D-.24,D,7.73,b.h-.24,'mPale');
    f(.37,W-.37,1.52,1.79,7.73,8.51,'mPale');
    f(.37,W-.37,1.52,1.79,10.67,b.h-.24,'mPale');
    opening(f,.37,W-.37,1.55,8.51,10.67,'mWalnut',1.91);
    rail(f,.37,W-.37,.095,7.73,'mSeal');
    f(.37,2.77,.28,.55,7.73,b.h-.24,'mSeal');
  }

  function exhibit(b){
    const W=b.u1-b.u0,H=b.h;
    const thin=W<3, f=face(b,thin?'E':'W'),D=f.d,L=f.w;
    // The two opposed openings share a completely free 2.95 m delivery
    // run. The narrow end is a solid-backed display facing both ways.
    if(thin){
      const n=face(b);
      n(0,.19,0,.17,0,H,'mBlue');
      n(W-.19,W,0,.17,0,H,'mBlue');
      n(.19,W-.19,0,.17,0,.61,'mBlue');
      n(.19,W-.19,0,.17,3.46,H,'mBlue');
      n(.19,W-.19,.13,.17,.61,3.46,'mPaper');
      n(.33,W-.33,.08,.13,.8,3.27,'mSeal');
      n(.33,.72,.04,.08,1.24,3.27,'mCurry');
      n(.72,W-.33,.04,.08,1.66,2.41,'mBlue');
      n(.19,W-.19,0,.13,3.33,3.46,'mCurry');
      f(.17,L,.89,1.31,0,H,'mBlue');
      for(const g of [f,face(b,'W')]){
        const depth=g===f?.89:D-1.31;
        g(.17,.36,0,depth,0,H,'mBlue');
        g(L-.31,L,0,depth,0,H,'mBlue');
        g(.36,L-.31,.14,depth,0,.72,'mAlgae');
        g(.36,L-.31,.14,depth,3.21,H,'mAlgae');
        g(.36,L-.31,.04,.14,.66,.72,'mWood');
        g(.36,L-.31,.04,.14,3.21,3.29,'mWood');
        const n=g===f?2:3,span=(L-.67)/n;
        for(let i=0;i<n;i++){
          const a=.36+i*span;
          g(a+.16,a+span-.16,depth-.19,depth,1.01,2.93,'mWalnut');
          g(a+.24,a+span-.24,depth-.22,depth-.19,1.09,2.85,'mPaper');
          g(a+.39,a+span-.39,depth-.245,depth-.22,1.4+i*.12,2.61,['mSeal','mBlue','mJade'][i]);
          g(a+.42,a+span-.67,depth-.26,depth-.245,1.59+i*.12,2.11,['mCurry','mPale','mWood'][i]);
        }
      }
      return;
    }
    // The deep gallery accepts crates under a head track. A low mobile
    // worktable fits between the catalogue cabinet and the back display.
    f(0,.27,0,D,0,H,'mBlue');
    f(.27,L,D-.27,D,0,H,'mTerra');
    f(L-.28,L,0,1.72,0,H,'mBlue');
    f(L-.28,L,1.72,D-.27,3.28,H,'mTerra');
    f(L-.28,L,D-1.22,D-.27,0,3.28,'mTerra');
    f(.27,L-.28,.16,.61,3.22,H,'mBlue');
    f(.27,L-.28,.04,.6,2.98,3.22,'mCurry');
    f(3.93,4.31,.16,.61,0,2.98,'mBlue');
    bench(f,4.61,5.96,.64,0,1,'mWood','mAlgae');
    stock(f,.5,3.01,D-.62,0,5,'folio');
    bench(f,1.2,3.82,3.68,0,.86,'mPale','mWood');
    for(let i=0;i<3;i++){
      const a=1.29+.807*i;
      f(a,a+.73,3.71,4.23,.86,.92+.07*i,i===1?'mJade':'mCream');
    }
    for(const d of [1.16,4.04])f(.27,L-.28,d,d+.18,3.76,H,'mTin');
  }

  function printLofts(b){
    const f=face(b),e=face(b,'W'),W=f.w,D=f.d;
    // Solid downstand at the street end. Two beams below the mezzanine
    // span between the gallery walls over the receiving passage.
    slab(f,4,4.31,'mCurry');
    slab(f,7.39,7.62,'mPale');
    slab(f,10.65,10.88,'mTerra');
    slab(f,b.h-.29,b.h,'mPale');
    const levels=[[4.31,7.39],[7.62,10.65],[10.88,b.h-.29]];
    for(const [i,[y,h]] of levels.entries()){
      const end=i===2?1.4:.35;
      const jam=i===1?.76:1.38;
      f(W-.33,W,0,D,y,h,'mTerra');
      f(0,.3,0,jam,y,h,'mSeal');
      f(0,.3,D-1.21,D,y,h,'mSeal');
      f(0,.3,jam,D-1.21,y,y+.88,'mSeal');
      f(0,.3,jam,D-1.21,h-.52,h,'mSeal');
      opening(e,jam,D-1.21,.078,y+.88,h-.52,i===1?'mBlue':'mWood',i===1?.93:1.38);
      // The return meets the old concert room. Only its exposed end is
      // glazed. Fixed louvres shield the top floor's drafting bench.
      f(2.58,W-.33,0,.32,y,h,'mTerra');
      f(.3,2.58,0,.32,y,y+.78,'mSeal');
      f(.3,2.58,0,.32,h-.41,h,'mSeal');
      opening(f,.3,2.58,.094,y+.78,h-.41,'mCream',i===2?.52:1.2);
      f(.3,4.85,D-.29,D,y,y+.84,'mTerra');
      f(.3,4.85,D-.29,D,h-.47,h,'mTerra');
      opening(face(b,'S'),.3,4.85,.074,y+.84,h-.47,'mPale',i===0?1.22:1.79);
      f(4.85,5.51,D-end,D,y,h,'mSeal');
      f(5.51,W-.33,D-end-.23,D-end,y,y+.94,'mTerra');
      f(5.51,W-.33,D-end-.23,D-end,h-.51,h,'mTerra');
      opening(face(b,'S'),5.51,W-.33,end+.04,y+.94,h-.51,i?'mWood':'mTin',i===1?1.27:1.9);
      if(i===2){
        rail(face(b,'S'),5.51,W-.33,.12,y,'mBlue');
        posts(face(b,'S'),5.81,8.61,.33,.12,y,h,.365,'mWood');
      }
      bench(e,1.52,4.67,1.36,y,y+.842,'mWood','mInk');
    }
  }
}
