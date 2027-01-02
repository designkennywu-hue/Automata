// Singapore precedents for the galleries, drying courts and open ground floor
// https://docomomo-singapore.squarespace.com/happenings/hdb-public-housing-1960-1980-the-first-two-decades
// https://www.shiyastudio.com/motion-pictures/corridors-of-diversity
// https://www.hdb.gov.sg/sitecore/content/hdbinfoweb/home/buying-a-flat/bto-sbf-and-open-booking-of-flats/finding-a-new-flat/design-features
// SkyVille @ Dawson, planted corner rooms and sheltered social decks
// https://woha.net/project/skyville-dawson/    https://www.archnet.org/sites/21036
// Toa Payoh, half-landings and external utility risers
// https://veryrealandrew.com/site-visits/2019/9/20
// Dimensions fit the game parcels. The 3.30 m pitch matches the residential
// windows of the existing plaster and brick materials.
const palettes=[
  [[.703,.679,.591],[.169,.333,.321],[.545,.327,.125]],
  [[.691,.585,.512],[.438,.184,.114],[.701,.515,.272]],
  [[.614,.659,.682],[.126,.237,.339],[.443,.625,.627]],
  [[.696,.657,.537],[.372,.412,.246],[.213,.318,.227]],
  [[.71,.678,.653],[.313,.199,.211],[.603,.288,.18]],
  [[.659,.658,.629],[.275,.304,.332],[.648,.441,.173]],
];
const reveal=[.061,.076,.081],glass=[.099,.164,.191],alloy=[.285,.317,.31],
  concrete=[.37,.383,.368],teak=[.346,.162,.057],offWhite=[.729,.725,.665];
const tint=(rgb,k)=>rgb.map(c=>k*c);
const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
// Use the same block number on the lobby plate and the larger painted
// marker facing the adjoining court. The end sign has a reversed Z axis.
function number(address,draw){
  const id=String(address);
  for(let j=0;j<id.length;j++){
    for(const code of segments[Number(id[j])]){
      const hor='adg'.includes(code),u=hor?0:'bc'.includes(code)?.055:-.055;
      const y=({a:.11,b:.055,c:-.055,d:-.11,e:-.055,f:.055,g:0})[code];
      draw((j-(id.length-1)/2)*.184+u,y-(hor?.009:.044),hor?.131:.019,hor?.018:.088);
    }
  }
}

// Mix each decision independently. Sequential block numbers should not
// produce runs of identical rooflines or tie the paint to the plan.
function sample(key,channel){
  let v=key+Math.imul(channel,0x9e3779b9);
  v=Math.imul(v^(v>>>16),0x7feb352d);
  v=Math.imul(v^(v>>>15),0x846ca68b);
  return ((v^(v>>>16))>>>0)/4294967296;
}

// Local +Z faces the street. P takes a base height and centred X,Z.
// Zero range is reserved for the nine or ten main volumes seen at skyline scale.
export function estate(P,w,d,levels,variant,address=variant%999+1,shop=false){
  const r=n=>sample(variant,n);
  const [lime,paint,trim]=palettes[Math.floor(r(1)*palettes.length)];
  const wall=tint(lime,.921+.123*r(2));
  const side=r(3)<.5?-1:1,plan=Math.floor(3*r(4));
  const X=w*.5-.36,D=d*.5,front=D-2.45,rear=1.64-D;
  const core=4.1+1.35*r(5),cx=side*w*(.025+.109*r(6)),door=front-.495;
  const deck=3.48,pitch=3.3,flats=levels-1,top=deck+flats*pitch;
  // Through-gallery, stepped pair, or a deeper end block alongside an
  // access gallery. Give the longer wing the stair and service landings.
  const stepped=plan===1,drop=stepped?1+Math.floor(r(7)*Math.min(3,levels-3)):0;
  const long=-side,depth=1.46+.323*r(8),reach=front+depth;
  const longSpan=X+Math.abs(cx)-core/2,inner=cx+long*core/2;
  const head=.92+r(9)*.573,wet=r(10)<.6;
  // Take the outer structural bay out of the long wing. Either stop the
  // apartments here, or carry the final storeys on the two return piers.
  const bayCount=(span,s)=>Math.max(1,Math.round(span/(5.83+1.79*r(19+s))));
  const shared=flats>=4&&longSpan>11.2&&bayCount(longSpan,long)>1&&(r(93)<.54||r(97)>.92);
  const bridge=shared&&!stepped&&r(91)<.43;
  const cut=shared?longSpan/bayCount(longSpan,long):0;
  const terrace=!shared?flats:bridge?Math.min(flats-3,Math.floor(flats*(.34+.19*r(92)))):
    flats-1-Math.floor(r(92)*Math.min(5,flats-2));
  const sill=deck+terrace*pitch,returnAt=X-cut;
  const across=j=>shared&&j>terrace&&(!bridge||j<terrace+2);
  const floor=.064,edge=D-.07;
  P(0,0,(edge-D+.142)*.5,w-.22,floor,d-.212,'paving',concrete);
  P(cx,floor,(rear-.153+door)/2,core,top+.078-floor,door-rear+.153,'raw',tint(wall,.83));
  // Access spine projects in front of the balustrade above the recess.
  const nose=front+1.938+.183*r(11);
  P(cx,deck-.267,(nose+door-.105)/2,core-.084,top+head-deck+.267,nose-door+.105,'ribs',paint);
  // A glazed return reveals the half-landings. The main lift is blind.
  const lightX=cx+side*core*(r(94)>.58?-.18:.195);
  const lightW=core*(r(95)>.5?.476:.362);
  P(lightX,deck,nose+.033,lightW,top-deck,.105,'plain',glass,900);
  P(lightX-side*lightW*.372,deck,nose+.101,.092,top-deck,.074,'plain',alloy,440);
  for(let j=0;j<flats;j++){
    const y=deck+j*pitch+1.379;
    P(lightX,y,nose+.099,lightW+.11,.426,.104,'raw',r(95)>.5?offWhite:trim,440);
  }
  P(cx,top+head,nose-2.12,core+.183,.19,4.481,'raw',offWhite,900);
  // A tank or a screened plant room sits directly over the wet riser.
  const tankH=wet?1.655:1.016,tankW=wet?2.345:core-.9;
  P(cx,top+head+.19,nose-2.085,tankW,tankH,2.361,wet?'plain':'ribs',wet?alloy:concrete,440,0,wet?'octa':'box');
  P(cx,top+head+.19+tankH,nose-2.085,tankW+.132,.102,2.486,'plain',reveal,440,0,wet?'octa':'box');

  for(const s of [-1,1]){
    const start=cx+s*core/2,span=X-s*start,mid=start+s*span/2;
    const high=s===long,open=high||plan===0,n=flats-(high?0:drop);
    const face=open?front:front+1.031+.428*r(13);
    const back=rear+(high?0:.187+.282*r(14));
    const porch=face-(open?1.93:2.82)-.521*r(15+s);
    const crown=deck+n*pitch;
    // The plinth is set back. A real covered walk remains between it and
    // the outside colonnade, with no raised sill at the lobby threshold.
    // The occupied end bay has its own enclosing walls and two sets of doors.
    const tenancy=shop&&s>0;
    if(!tenancy)P(mid,floor,(back+.157+porch)/2,span-.334,deck-floor,porch-back-.157,'raw',tint(paint,.693));
    if(high&&shared){
      // Keep the wall origin on the floor grid so that the window rows
      // and actual communal deck entrance agree through both setbacks.
      P(mid,deck,(face+back)/2,span,sill-deck,face-back,'plaster',wall);
      P(mid-s*cut/2,sill,(face+back)/2,span-cut,crown-sill,face-back,'plaster',wall);
      if(bridge){
        const base=sill+2*pitch;
        P(s*(X-cut/2),base,(face+back)/2,cut,crown-base,face-back,'plaster',tint(wall,.913));
      }
    }else P(mid,deck,(face+back)/2,span,n*pitch,face-back,high||r(17)<.64?'plaster':'brick',high?wall:tint(wall,.853));
    const eave=open?reach+.243:face+.643;
    const setback=high&&shared&&!bridge?cut:0;
    P(mid-s*setback/2,crown,(back-.309+eave)*.5,span+.257-setback,.273,eave-back+.309,
      'raw',offWhite,high&&bridge?900:0);
    // Deep outer cheeks close the galleries at the ends. Internal piers
    // are narrower to keep the accessible width along the covered way.
    const bays=bayCount(span,s);
    for(let j=1;j<=bays;j++){
      const end=j===bays,x=start+s*(j*span/bays-.217);
      const tip=open?reach+(end?.171:.137):face+.466;
      // A blade across the entire walkway isolated each apartment from
      // the core. On open decks carry the intermediate bays on columns
      // at the outer edge. Keep solid end walls and closed-wing returns.
      const root=end||!open?face-.34:reach-.207;
      P(x,floor,(root+tip)/2,end?.419:.297,(end&&setback?sill:crown)-floor,tip-root,'raw',end?paint:wall,900);
    }
    // Support the head of the shared entrance on the two inside piers.
    P(start-s*.23,floor,(door+nose)*.5,.323,deck-.267-floor,nose-door,'tile',paint,440);
    if(!open){
      // Recessed ground-floor strip under the projecting end apartments.
      P(mid,deck-.216,face-.311,span-.052,.216,1.338,'raw',trim,900);
    }
    // The second side of the through-gallery houses a post wall.
    // Serangoon North, Block 554. Keep the cabinet outside the stair route.
    if(!high){
      const at=start+s*Math.min(3.65,span*.51);
      P(at,.693,porch+.092,2.24,1.18,.205,'plain',reveal,440);
      P(at,.728,porch+.198,2.168,1.108,.048,'plain',alloy,440);
      for(let j=0;j<4;j++)P(at,.867+j*.263,porch+.227,2.162,.054,.027,'plain',reveal,180);
      for(let j=-2;j<=2;j++)P(at+j*.357,.741,porch+.223,.021,1.077,.03,'plain',concrete,180);
      P(at,.44,porch+.081,2.32,.162,.261,'tile',paint,180);
    }
    if(!tenancy&&span>10.5){
      const at=start+s*(span-2.42);
      P(at,floor,porch+.032,2.631,2.672,.13,'plain',reveal,440);
      for(const q of [-1,1])P(at+.611*q,floor+.14,porch+.123,1.161,2.394,.097,'plain',glass,440);
      P(at,2.737,porch+.34,2.702,.134,.783,'plain',trim,440);
    }
    if(open){
      const at=start+s*(span-.989);
      P(at,floor,reach-.025,.127,(setback?sill:crown)-.071,.139,'plain',alloy,440);
      // Planted balcony rails alternate with the drying courts.
      for(let j=plan%2;j<n;j+=4){
        const limit=high&&across(j)?cut:0;
        const x=mid-s*limit/2+s*(r(31+j)-.5)*(span-limit)*.38,y=deck+j*pitch+1.036;
        P(x,y-.132,reach-.144,1.418,.274,.32,'tile',trim,180);
        P(x,y+.142,reach-.133,1.267,.172,.315,'plain',[.085,.183,.061],180);
      }
    }
    if(high){
      // The end carries a wet stack, its drain and a ground-level meter
      // cupboard. Keep the exterior face beneath the roof drip edge.
      const vent=back+1.28+r(94)*(face-back-2.73),stack=setback?sill:crown;
      P(s*(X+.06),deck,vent,.15,stack-deck,2.342,'ribs',paint,900);
      P(s*(X+.171),deck,vent-.974,.126,stack-deck,.113,'plain',alloy,440);
      for(let j=0;j<(setback?terrace:flats);j++){
        if(bridge&&j>=terrace&&j<terrace+2)continue;
        P(s*(X+.152),deck+j*pitch+1.68,vent+.153,.073,.673,1.448,'plain',reveal,440);
      }
      P(s*(X-.076),floor,vent,.413,deck-floor,1.863,'raw',concrete,440);
      P(s*(X+.135),floor+.163,vent,.075,2.372,1.593,'ribs',alloy,180);
      P(s*(X+.192),floor+.473,vent-.014,.059,1.71,.046,'plain',reveal,180);
      P(s*(X+.181),1.75,vent+.433,.063,.226,.344,'plain',trim,180);
      P(s*(X+.167),floor,vent-.975,.12,deck-floor,.125,'plain',alloy,440);
      if(shared){
        const signZ=face-vent>vent-back?(face+vent+1.173)/2:(back+vent-1.173)/2;
        const signY=deck+Math.min(2.57,terrace-.5)*pitch;
        const scale=Math.min(5.82,(Math.max(face-vent,vent-back)-1.478)/.558);
        P(s*(X+.019),signY-.168*scale,signZ,.067,.336*scale,.554*scale,'tile',paint,180);
        number(address,(u,y,width,h)=>P(s*(X+.061),signY+y*scale,signZ-s*u*scale,
          .021,h*scale,width*scale,'plain',offWhite,180));
      }
      // Sit facing the lane beside the lift. A solid tiled bench base
      // keeps the timber clear of the wash-down floor.
      const seat=start+s*Math.min(3.834,span*.504);
      P(seat,floor+.343,porch+.349,2.117,.093,.497,'plain',teak,180);
      P(seat,floor,porch+.274,1.927,.343,.474,'tile',concrete,180);
      P(seat,1.267,porch+.038,1.538,.749,.118,'plain',reveal,180);
      for(const s of [-1,1])P(seat+s*.329,1.349,porch+.104,.591,.548,.024,'plain',s===1?trim:offWhite,180);
    }
  }

  // Cantilevered corridor and shared double or triple height drying courts.
  // Side walls shelter the laundry from wind and bear down to grade.
  const wide=plan===0,gallery=wide?2*X:longSpan+.154;
  const center=wide?0:inner+long*(longSpan-.154)/2;
  const rearSpan=longSpan-cut;
  const bay=Math.min(rearSpan-.811,3.087+2.476*r(21));
  const service=inner+long*(.439+bay/2+(rearSpan-bay-.873)*r(22));
  const spacing=flats<=5?2:3;
  for(const s of [-1,1])P(service+s*(bay/2-.09),floor,rear-.673,.18,top-floor,1.636,'raw',paint,440);
  for(let j=0;j<flats;j++){
    const y=deck+j*pitch;
    const shorten=across(j)?cut:0,axis=center-long*shorten/2;
    P(axis,y-.186,front+depth/2,gallery-.045-shorten,.186,depth+.158,'raw',wall,900);
    P(axis,y,reach-.049,gallery-.06-shorten,1.036,.158,'raw',(j+1)%4===0&&plan===1?trim:offWhite,900);
    if(j%spacing)continue;
    P(service,y-.173,rear-.693,bay-.105,.173,1.573,'raw',concrete,440);
    P(service,y,rear-1.379,bay-.157,.948,.143,'tile',tint(wall,.736),440);
  }

  if(shared){
    // A full-depth outdoor room opens directly off the gallery. The
    // rear and end guards also form the planter wall and bench back.
    const room=(u,b,z,width,h,d,m,c,range=440,shape='box')=>
      P(long*(returnAt+u),sill+b,z,width,h,d,m,c,range,0,shape);
    const deep=front-rear,half=cut/2,z=(front+rear)/2;
    room(half,-.148,z,cut+.172,.18,deep+.105,'raw',tint(wall,.83),900);
    room(half,0,rear,cut,.996,.177,'tile',trim,900);
    // Keep the skyline parapet solid on an exposed roof. The protected
    // gallery gets a lower kerb and rails to open the view from the seats.
    const railLength=reach-rear;
    room(cut-.081,0,(reach+rear)/2,.17,bridge?.382:1.039,railLength,'raw',offWhite,900);
    if(bridge){
      const count=Math.ceil(railLength/2.46);
      for(let j=0;j<=count;j++)
        room(cut-.076,.382,rear+.035+j*(railLength-.07)/count,.071,.684,.064,'plain',alloy,440);
      for(const b of [.62,.837,1.065])
        room(cut-.063,b,(reach+rear)/2,.089,.063,railLength,'plain',b>1?teak:alloy,440);
    }
    room(.147,0,z,.308,2.66,2.23,'ribs',paint);
    room(.316,0,z,.073,2.42,1.833,'plain',glass);
    room(.361,.052,z,.044,2.35,.058,'plain',alloy,180);
    room(.381,.906,z+.122,.079,.536,.039,'plain',offWhite,180);
    room(cut-.581,0,rear+1.644,.923,.724,3.009,'tile',paint);
    room(cut-.582,.724,rear+1.661,.818,.548,2.793,'plain',[.137,.237,.087]);
    room(cut-1.184,0,rear+.963,.154,1.689,.159,'plain',teak);
    room(cut-1.184,1.686,rear+.963,1.963,1.342,2.067,'plain',[.061,.176,.098],440,'octa');
    room(cut-1.409,2.901,rear+1.2,1.431,.876,1.521,'plain',[.128,.251,.084],180,'octa');
    // Tile pedestal, octagonal stone table, seats on both sides.
    room(half+.12,0,z+.174,.484,.675,.476,'tile',concrete,180);
    room(half+.12,.675,z+.174,1.237,.096,1.197,'plain',offWhite,180,'octa');
    for(const e of [-1,1]){
      room(half+.12,0,z+.174+e*.976,1.46,.364,.381,'tile',paint,180);
      room(half+.12,.364,z+.174+e*.976,1.619,.094,.462,'plain',teak,180);
    }
    if(bridge){
      room(cut-.233,0,rear+.168,.466,2*pitch,.497,'raw',paint,900);
      room(half,2*pitch-.339,z,cut,.339,deep+.183,'raw',wall,900);
      room(half,2*pitch-.412,z,.183,.077,1.581,'glow',[.964,.817,.562],180);
    }else{
      // Narrow weather hood over the seats. Leave the tree open to sky.
      const posts=cut-.698;
      for(const e of [-1,1])room(posts,0,z+e*1.57,.181,2.914,.187,'plain',alloy);
      room(half-.105,2.914,z,cut-.172,.229,3.902,'ribs',trim);
    }
  }
  // Modest signs of occupation vary by apartment and by side of the stack.
  const wash=deck+pitch*spacing*Math.floor(r(23)*Math.ceil(flats/spacing))+.951;
  for(let j=0;j<2;j++)
    P(service+(.52-j*.61)*side,wash-.483-.07*j,rear-1.495,.512,.516+.07*j,.106,'plain',j?trim:offWhite,180);

  lobby(P,{cx,floor,door,nose,deck,front,core,paint,trim,address});
  return {entry:[cx,floor,door+.2],height:top+head+.292+tankH};
}

export function lobby(P,{cx,floor,door,nose,deck,front,core,paint,trim,address}){
  // Recessed twin leaves, bronze pull, call panel and sheltered light.
  P(cx,floor,door+.059,2.261,2.612,.168,'plain',reveal,440);
  for(const s of [-1,1])P(cx+s*.51,floor+.073,door+.156,.988,2.365,.042,'plain',glass,180);
  // An illuminated floor directory and glazed leaves. The plate is
  // fixed to the wall above the doorway, rather than to the sliding sash.
  for(const k of [-1,1]){
    P(cx+.107*k,.923,door+.199,.041,.511,.064,'plain',offWhite,180);
    P(cx+.51*k,.284,door+.183,.939,.226,.025,'plain',alloy,180);
    P(cx+.51*k,1.39,door+.182,.932,.061,.033,'plain',concrete,180);
    P(cx+.51*k,2.195,door+.182,.926,.224,.022,'plain',tint(alloy,1.389),180);
  }
  P(cx,floor,door+.807,2.207,.009,1.184,'ribs',reveal,180);
  P(cx-1.421,.135,door+.083,.349,2.433,.197,'tile',paint,440);
  P(cx-1.421,1.039,door+.201,.302,.938,.076,'plain',reveal,180);
  for(let j=0;j<3;j++)P(cx-1.421,1.272+j*.235,door+.239,.241,.159,.027,'plain',j?alloy:trim,180);
  P(cx,2.698,door+.103,1.484,.348,.245,'plain',reveal,440);
  number(address,(u,y,width,h)=>P(cx+u,2.87+y,door+.231,width,h,.017,'glow',[.88,.822,.673],180));
  P(cx+1.371,1.002,door+.039,.231,.468,.087,'plain',reveal,180);
  P(cx+1.371,1.256,door+.084,.143,.109,.026,'glow',[.461,.832,.711],180);
  P(cx,deck-.326,front+.8,1.618,.066,.167,'glow',[.969,.76,.512],180);
  P(cx,2.769,nose-.084,core-.528,.453,.183,'raw',trim,440);
}
