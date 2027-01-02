// T-059. Housing block 1677. Five ranges share the original lamp apertures,
// the shelter posts and the gate and shed faces. All heights are above y=10.
function light({box,inset},i,trim){
  const a=i<400?.044:.038,b=i<400?.052:.027;
  const {l,r,p,q,y,t}=inset(i,a,b);
  for(const x of [l,r-a])box('lamp cheek',x,x+a,p,q,y,t,trim);
  for(const z of [p,q-b])box('lamp clasp',l+a,r-a,z,z+b,y,t,'steel');
}

function water({box,read},i,j){
  const hood=read(i+8),pier=read(i+(j===1?3:1));
  const {l,p,q,y}=hood,c=pier.v;
  // Turned zinc gutter below the eave and a drop tube to a shoe on the pad.
  const end=p+.068,far=q-.068;
  box('gutter sole',l-.108,l,end,far,y+.024,y+.056,'steel');
  box('folded drip',l-.108,l-.083,end,far,y+.056,y+.158,'blue');
  for(const v of [end,far-.027])box('stop end',l-.083,l,v,v+.027,y+.056,y+.158,'steel');
  for(const v of [p+.42,p+1.64,q-.43]){
    box('gutter strap',l-.117,l-.108,v,v+.045,y+.024,y+.162,'brass');
    box('underclip',l-.117,l,v,v+.045,y+.004,y+.024,'brass');
  }
  const a=l-.085,b=l-.009;
  box('downpipe',a,b,c-.038,c+.038,.602,y+.024,'blue');
  box('rain shoe',a-.009,pier.l-.018,c-.082,c+.082,.51,.602,'ink');
  for(const h of [.79,2.07,y-.38]){
    box('pipe strap',b,pier.l,c-.044,c+.044,h,h+.048,'steel');
    box('pipe clip',a-.015,a,c-.052,c+.052,h,h+.048,'brass');
  }
  // Pads and posts are already structural. Knees occupy only the top
  // corners away from the path, keeping the long side open for pickup.
  for(const [b,k] of [[read(i+1),1],[read(i+3),-1]]){
    const z=k===1?b.q:b.p-.40;
    box('post head',b.l,b.r,z,z+.4,y-.114,y,'jade');
    const s=k===1?z:z+.215;
    box('corbel',b.l+.024,b.r-.024,s,s+.185,y-.244,y-.114,'jade');
    box('peg',b.l+.008,b.r-.008,s+.066,s+.116,y-.272,y-.244,'brass');
    box('raised boot',b.l-.018,b.l,b.p,b.q,.51,.729,'ink');
    box('stud',b.l-.033,b.l-.018,b.v-.028,b.v+.028,.604,.66,'brass');
  }
}

function plants({box,read},i,j){
  const base=read(i+14),top=read(i+15);
  box('stained foot',base.l-.021,base.l,base.p+.017,base.q-.017,base.y,.313,'wet');
  box('table nosing',top.l-.023,top.l,top.p+.044,top.q-.044,top.y+.025,top.y+.057,'ink');
  const labels=[['chalk','rice','lemon'],['vermilion','chalk','paper'],['lemon','rice','vermilion']];
  for(let k=0;k<3;k++){
    const pot=read(i+16+2*k),z=pot.v;
    // The dark saucer edge catches drips beneath the existing pots.
    box('soil lip',pot.l-.031,pot.l,pot.p,pot.q,pot.y,pot.y+.048,'soil');
    box('variety card',pot.l-.012,pot.l,z-.128,z+.128,pot.y+.11,pot.y+.244,labels[j][k]);
    box('ink line',pot.l-.018,pot.l-.012,z-.097,z+.046+.019*k,pot.y+.189,pot.y+.211,'ink');
  }
  const z=top.p+[.55,1.515,2.19][j];
  box('spilled loam',base.l-.13,base.l-.021,z-.174,z+.118,.2,.216,'soil');
  box('drip',base.l-.015,base.l,z-.057,z+.07,.313,.435+.07*j,'wet');
  if(j===0){
    // The first table stacks free folded newsprint for carrying a cutting.
    for(let k=0;k<3;k++){
      const x=top.l+.018+.019*k;
      box('newspaper',x,x+.232,z-.146+k*.008,z+.197,top.t+k*.029,top.t+(k+1)*.029,k===1?'chalk':'paper');
    }
    box('twine',top.l+.151,top.l+.179,z-.122,z+.197,top.t+.087,top.t+.097,'red');
  }
  if(j===2){
    // Last table is the return point. A return slot faces the street.
    const x=base.l;
    box('pot return board',x-.03,x,z-.364,z+.353,.654,.858,'blue');
    box('clay cup',x-.045,x-.03,z-.113,z+.103,.689,.777,'rice');
    box('cup lip',x-.045,x-.03,z-.153,z+.143,.777,.823,'rice');
  }
}

function calendar({box,read}){
  // Clamp the board to the unplumbed end post, facing into the lane.
  const post=read(285),x=post.l,v=post.v-.284;
  box('calendar back',x-.047,x,v-.392,v+.404,1.351,2.322,'blue');
  box('turning page',x-.059,x-.047,v-.334,v+.346,1.417,2.19,'paper');
  box('month band',x-.073,x-.059,v-.334,v+.346,2.048,2.19,'vermilion');
  for(const z of [v-.259,v+.259])box('calendar tab',x-.091,x-.073,z-.023,z+.023,2.086,2.15,'brass');
  for(let k=0;k<4;k++){
    const y=1.914-.135*k;
    box('sowing line',x-.067,x-.059,v-.277,v+.041+.065*k,y,y+.025,'blue');
    box('season square',x-.067,x-.059,v+.25,v+.303,y-.018,y+.036,k===1?'vermilion':'jade');
  }
}

function tools({box,read}){
  const a=read(310),x=a.l,v=a.v+.183;
  box('tool rail',x-.052,x,v-.251,v+.308,2.067,2.165,'pine');
  for(const [j,z] of [v-.112,v+.137].entries()){
    box('hook plate',x-.068,x-.052,z-.045,z+.045,2.075,2.152,'brass');
    box('tool handle',x-.119,x-.068,z-.036,z+.036,1.799,2.146,j?'lemon':'vermilion');
    box('shank',x-.107,x-.075,z-.019,z+.019,1.705,1.799,'ink');
    if(!j){
      box('trowel',x-.112,x-.071,z-.079,z+.079,1.514,1.705,'steel');
      box('blade tip',x-.112,x-.071,z-.047,z+.047,1.458,1.514,'steel');
    }else{
      box('fork shoulder',x-.112,x-.071,z-.081,z+.081,1.65,1.705,'steel');
      for(const d of [-.071,0,.071])
        box('tine',x-.107,x-.076,z+d-.01,z+d+.01,1.456,1.65,'steel');
    }
  }
}

function gate({box,read,inset}){
  light({box,inset},473,'ink');
  const sign=read(462),cap=read(461),head=read(460);
  // Leave post centres, through-road and sightline to the shed clear.
  for(const i of [439,441,450,452]){
    const b=read(i);
    for(const v of [b.v> -15?b.q:b.p-.032]){
      box('post foot',b.l,b.r,v,v+.032,b.y,b.y+.23,'ink');
      box('ferrule',b.l,b.r,v,v+.032,b.y+.23,b.y+.293,'brass');
    }
    const near=b.v> -15,d=near?b.q:b.p-.081;
    box('capital',b.l-.073,b.r+.073,d,d+.081,b.t-.175,b.t,'red');
    box('pin',b.u-.038,b.u+.038,near?d+.081:d-.03,near?d+.111:d,b.t-.132,b.t-.056,'brass');
  }
  for(const [i,j] of [[439,443],[450,454]]){
    const a=read(i),rail=read(j);
    // The block model leaves 10 and 20 mm slots at the ends of the low tie.
    const front=read(i+2);
    box('tenon',rail.l,rail.r,a.q,rail.p,rail.y,rail.t,'pine');
    box('tenon',rail.l,rail.r,rail.q,front.p,rail.y,rail.t,'pine');
  }
  for(const v of [cap.p-.04,cap.q])box('cap drip',cap.l,cap.r,v,v+.04,cap.y+.095,cap.t,'ink');
  for(const b of [read(442),read(453)]){
    box('lintel key',b.l-.108,b.r+.108,head.q,head.q+.109,head.y+.046,head.t-.04,'rice');
    box('key tenon',b.u-.155,b.u+.155,head.q+.109,head.q+.156,head.y+.102,head.t-.09,'ink');
  }
  for(const x of [sign.l,sign.r-.082])box('sign edge',x,x+.082,sign.q,sign.q+.035,sign.y,sign.t,'red');
  box('garden rule',sign.l+.082,sign.r-.082,sign.q,sign.q+.039,sign.y+.035,sign.y+.079,'red');
  // A metal seam and two short veins give each blade a centre line.
  for(const i of [469,471]){
    const b=read(i);
    box('leaf seam',b.l+.062,b.r-.062,b.q,b.q+.039,b.y+.352,b.y+.426,'brass');
    for(const x of [b.l+.31,b.r-.39])box('leaf vein',x,x+.064,b.q,b.q+.034,b.y+.426,b.t-.071,'brass');
  }
}

function shed({box,read,inset}){
  light({box,inset},408,'ink');
  const back=read(388),door=read(406),pane=read(407),barge=read(394);
  for(const [l,r] of [[back.l,door.l],[door.r,back.r]]){
    box('damp strip',l,r,back.q,back.q+.019,back.y,.501,'wet');
    box('lower sill',l,r,back.q,back.q+.042,.501,.584,'tile');
    box('wall joint',r-.38,r-.355,back.q,back.q+.012,.584,3.61,'oxide');
  }
  for(const x of [pane.l-.065,pane.r])box('window frame',x,x+.065,door.q,door.q+.13,pane.y,pane.t,'pine');
  box('shutter rail',pane.l-.065,pane.r+.065,door.q,door.q+.13,pane.t,pane.t+.089,'pine');
  box('service shelf',pane.l-.12,pane.r+.12,door.q,door.q+.319,pane.y-.102,pane.y,'pine');
  box('shutter track',door.l,door.r,door.q,door.q+.026,.294,.385,'ink');
  for(const i of [397,398,399]){
    const b=read(i);
    box('vent spine',b.u-.027,b.u+.027,b.q,b.q+.053,b.y,b.t,'blue');
    for(const y of [b.y+.304,b.y+.671])for(const [l,r] of [[b.l,b.u-.027],[b.u+.027,b.r]])
      box('vent blade',l,r,b.q,b.q+.124,y,y+.043,'blue');
  }
  box('front gutter',barge.l,barge.r,barge.q,barge.q+.152,barge.t-.138,barge.t-.084,'steel');
  box('gutter rim',barge.l,barge.r,barge.q+.113,barge.q+.152,barge.t-.084,barge.t+.036,'blue');
  for(const i of [389,390,391,392]){
    const b=read(i);
    box('column foot',b.l,b.r,b.q,b.q+.036,b.y,.465,'ink');
    box('beam seat',b.l-.179,b.r+.179,b.q,b.q+.106,b.t-.129,b.t,'pine');
    box('strap',b.l+.058,b.r-.058,barge.q+.152,barge.q+.18,barge.t-.138,barge.t+.036,'brass');
  }
  // Rainwater drops into the side trough, behind the through walk. The
  // service tap is on a separate riser immediately beside the trough.
  const b=read(392),x=b.u,v=barge.q+.052;
  box('rainwater pipe',x-.057,x+.057,v-.052,v+.052,.732,barge.t-.138,'blue');
  for(const y of [.912,2.486,3.713])box('rain clip',x-.083,x+.083,b.q,v-.052,y,y+.041,'steel');
  box('trough',x-.657,x+.175,v-.156,v+.15,b.y,.732,'oxide');
  box('water',x-.62,x-.112,v-.121,v+.113,.732,.747,'blue');
  box('tap riser',x-.486,x-.413,v-.306,v-.156,b.y,1.352,'steel');
  box('tap',x-.488,x-.411,v-.156,v+.053,1.26,1.336,'brass');
  box('outlet',x-.486,x-.413,v-.009,v+.053,1.187,1.26,'brass');
  box('red knob',x-.548,x-.351,v-.255,v-.201,1.352,1.401,'vermilion');
}

export function garden(group){
  for(const [j,i] of [282,309,336].entries())group(1677,['cuttings','tools','returns'][j],ctx=>{
    light(ctx,i+13,'ink');water(ctx,i,j);plants(ctx,i,j);
    if(j===0)calendar(ctx);
    if(j===1)tools(ctx);
  });
  group(1677,'garden gateway',gate);
  group(1677,'garden shed',shed);
}
