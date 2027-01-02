// Trieste's light court, stone borders and clerestory. The scale,
// service entrance, bay spacing and structure here are original.
// https://www.urbanphotoawards.com/events/urban-unveils-the-city-and-its-secrets-post-office-building/
// https://divisare.com/projects/374537-otto-wagner-mariano-de-angelis-osterreichische-postsparkasse
import {lay,MESH} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {letters,bar} from './channel-letters.js';
import {glazing} from './vale-glass.js';
import {brass,wood,stone,parquet,metal,plaster,porcelain,paper,shade,ink,walnut,honey,bronze,steel,lamp} from './room-kit.js';
const ivory=[.754,.672,.523],cream=[.621,.537,.412],marble=[.389,.372,.332],
  forest=[.049,.117,.093],slate=[.074,.087,.078],red=[.517,.051,.019],copper=[.116,.216,.165],
  gild=[.774,.523,.219],opal=[.874,.841,.718],nut=[.211,.092,.042],umber=[.088,.039,.017];
const {PI,cos,sin}=Math,dirs=[-1,1],bays=[-7.8,-3.9,0,3.9,7.8];
function meshes(){
  if(MESH.inPostArc)return;
  for(const word of ['CENTRAL','POST','PARCELS','MAIL'])letters(word);
  const wall=[],frame=[],fan=[],joint=[],rim=[],dial=[],grid=[],desk=[],vent=[];
  // Build the arch as a solid with a reveal and three independent
  // trim depths. Taper the voussoirs around the same springing line.
  const pt=(a,r,z)=>[r*cos(a),r*sin(a),z];
  function section(F,A,B,R,S,front,back){
    for(const [z,t] of [[front,1],[back,-1]])
      quad(F,[pt(A,R,z),pt(A,S,z),pt(B,S,z),pt(B,R,z)],[0,0,t]);
    for(const [r,k] of [[R,-1],[S,1]])quad(F,
      [pt(A,r,back),pt(A,r,front),pt(B,r,front),pt(B,r,back)],[k*cos((A+B)/2),k*sin((A+B)/2),0]);
  }
  for(let i=0;i<32;i++){
    const a=i*PI/32,b=(i+1)*PI/32;
    const up=(t,z)=>[1.55*cos(t),2.005,z];
    for(const [z,k] of [[.223,1],[-.223,-1]])
      quad(wall,[pt(a,1.55,z),pt(b,1.55,z),up(b,z),up(a,z)],[0,0,k]);
    quad(wall,[pt(a,1.55,.223),pt(b,1.55,.223),pt(b,1.55,-.223),pt(a,1.55,-.223)],[-cos(a),-sin(a+.041),0]);
    section(frame,a,b,1.527,1.596,.312,-.258);
    section(frame,a,b,1.772,1.811,.322,.207);
    section(fan,a,b,.496,.545,.03,-.03);
    section(rim,2*a,2*b,.476,.5,.036,-.079);
    section(dial,2*a,2*b,.0001,.476,.017,-.05);
  }
  for(let i=0;i<15;i++){
    const a=i*PI/15+.003,b=(i+1)*PI/15-.003,y=i===7?.351:.284;
    section(joint,a,b,1.586,1.782,y,.209);
    for(const [u,s] of [[a,1],[b,-1]])quad(joint,
      [pt(u,1.586,.211),pt(u,1.586,y),pt(u,1.782,y),pt(u,1.782,.211)],[s*sin(u),-s*cos(u),0]);
  }
  for(let i=1;i<8;i++){
    const a=PI*i/8;
    bar(fan,cos(a)*.53,sin(a)*.53,cos(a)*1.535,sin(a)*1.535,.043,-.027,.067);
  }
  for(let i=0;i<60;i++){
    const a=i*PI/30,r=i%5?.419:.361;
    bar(rim,cos(a)*r,sin(a)*r,cos(a)*.448,sin(a)*.448,i%5?.009:.027,.018,.009);
  }
  for(let i=-5;i<=5;i++)box(grid,i*.31-.016,0,-.019,i*.31+.016,.839,.019);
  for(let j=0;j<7;j++)box(vent,-.5,.03+j*.138,-.447,.5,.07+j*.138,.491);
  // Model the writing accessories in the same sloping plane as the pad.
  const pen=[],envelopes=[],shortStack=[];
  box(desk,-.5755,0,-.3165,.5755,.036,.3165);
  for(const [stack,n] of [[envelopes,5],[shortStack,2]])for(let j=0;j<n;j++){
    const x=-.086+.004*j,z=-.03-.003*j;
    box(stack,x-.1175,.036+j*.005,z-.07,x+.1175,.041+j*.005,z+.07);
  }
  tube(pen,[[.171,.044,-.133],[.228,.044,.041],[.231,.044,.05]],i=>i===2?.001:.008);
  for(const [name,parts] of [['Slope',desk],['Mail',envelopes],['Pair',shortStack],['Pen',pen]]){
    const faces=[];
    for(const {P,N} of parts)quad(faces,P.map(([x,y,z])=>[x,y+(z+.3165)*.05508/.633,z]),N[0]);
    lay('inPost'+name,faces);
  }
  for(const [name,F] of Object.entries({Arc:wall,Rim:frame,Radial:fan,Stone:joint,Clock:rim,Dial:dial,Grille:grid,Vent:vent}))
    lay('inPost'+name,F);
}
function facade(K,E,G){
  const {b,emit}=E;
  // A single 3.9 m rhythm runs through the entrance, portico and floor.
  for(let i=0;i<=5;i++){
    const x=(i-2.5)*3.9;
    b(x,0,7.224,.8,5.516,.446,ivory,stone);
    b(x,0,7.496,.731,.694,.209,slate,stone);
    b(x,.697,7.523,.649,2.555,.124,cream,stone);
    for(const d of dirs)b(x+d*.256,.827,7.592,.034,2.298,.03,ivory,stone);
    for(const [y,w,h,v] of [[.138,.866,.071,.356],[.65,.827,.082,.309],[3.197,.772,.13,.241],[3.339,.923,.144,.363]])
      b(x,y,7.478,w,h,v,y===.65?bronze:cream,y===.65?brass:stone);
    // Detached portico piers, all aisle and door centre lines clear.
    b(x,-.104,9.674,.766,.392,.79,slate,stone);
    b(x,.292,9.674,.658,.189,.687,cream,stone);
    b(x,.483,9.674,.505,2.966,.502,ivory,stone);
    b(x,.587,9.946,.292,2.692,.056,cream,stone);
    b(x,.651,9.981,.055,2.562,.017,bronze,brass);
    b(x,3.384,9.674,.629,.139,.646,cream,stone);
    b(x,3.526,9.674,.773,.186,.814,forest,metal);
    b(x,3.715,8.677,.243,.131,2.541,forest,metal);
  }
  for(const x of bays){
    const parcel=x===7.8,door=x===0||parcel;
    for(const [mesh,col,mat] of [['Arc',ivory,stone],['Rim',cream,stone],['Stone',[.694,.594,.466],stone]])
      emit('inPost'+mesh,x,3.51,7.224,1,1,1,col,mat,0,.21,480);
    b(x,3.437,7.145,3.123,.102,.233,forest,metal);
    b(x,3.536,7.216,3.105,.029,.167,gild,brass);
    emit('inPostRadial',x,3.512,7.146,1,1,1,forest,metal,0,.3,170);
    G.end(x-1.55,x+1.55,door?2.865:.376,5.071,5.071,7.132,1);
    for(const d of dirs){
      b(x+d*1.51,0,7.153,.089,3.486,.144,forest,metal);
      if(door){
        G.end(x+d*1.34-.124,x+d*1.34+.124,.136,2.859,2.859,7.135,1);
        b(x+d*1.182,0,7.163,.082,2.87,.176,forest,metal);
        // Leaves parked against the inner reveals.
        b(x+d*1.298,0,6.462,.091,.548,1.107,forest,metal);
        G.side(x+d*1.298,5.909,7.019,.504,2.746,d);
        for(const v of [5.909,7.019])b(x+d*1.298,.504,v,.089,2.245,.085,forest,metal);
        b(x+d*1.298,2.737,6.462,.091,.105,1.188,forest,metal);
        b(x+d*1.207,.836,6.057,.059,.694,.043,gild,brass);
      }
    }
    if(!door){
      b(x,.003,7.154,3.101,.402,.31,slate,stone);
      b(x,.394,7.154,3.139,.081,.509,cream,stone);
      for(let i=-2;i<=2;i++)b(x+i*.528,.468,7.141,.046,2.97,.081,forest,metal);
      b(x,2.648,7.144,3.098,.061,.119,forest,metal);
      emit('inPostGrille',x,.469,7.427,1,1,1,bronze,brass);
      b(x,1.301,7.427,3.126,.062,.096,bronze,brass);
    }else{
      b(x,2.834,7.227,3.095,.572,.249,forest,metal);
      b(x,2.887,7.363,3.055,.032,.033,bronze,brass);
      emit(parcel?'valePARCELS':'valePOST',x,2.978,7.355,parcel?1.974:1.292,.324,.045,opal,metal,0,.42,218);
    }
    E.lit(x,3.767,8.598,1.473,.079,.1,[1,.77,.491],2.01);
  }
  b(0,3.846,8.791,20.413,.147,2.897,forest,metal);
  b(0,3.993,8.784,20.53,.054,3.006,copper,metal);
  b(0,3.746,10.224,20.54,.243,.157,forest,metal);
  b(0,3.804,10.311,20.549,.046,.032,gild,brass);
  b(0,5.518,7.263,20.226,.335,.634,cream,stone);
  b(0,5.854,7.365,20.43,.168,.908,ivory,stone);
  b(0,6.029,7.392,20.574,.152,.979,slate,stone);
  b(0,4.114,10.011,8.913,1.103,.163,forest,metal);
  for(const s of dirs){
    b(4.47*s,4.078,10.023,.125,1.168,.225,bronze,brass);
    b(4.331*s,4.01,9.872,.121,.74,.157,forest,metal);
  }
  for(const y of [4.117,5.152])b(0,y,10.105,8.962,.061,.049,bronze,brass);
  emit('valeCENTRAL',-1.471,4.344,10.103,4.721,.619,.107,ivory,metal,0,.42,311);
  emit('valePOST',2.516,4.344,10.103,2.744,.619,.107,gild,brass,0,.42,311);
}
function lantern(w,K,E,f,G){
  // Clear ridge light above the public side only. The sorting cases are
  // sheltered under an opaque roof. Glazing never becomes a solid shadow.
  const {b,emit}=E;
  const span=5.303,mid=-1.95,left=mid-span,right=mid+span,rear=-.224,front=5.281,
        low=6.265,high=7.607,depth=front-rear,z=(rear+front)/2;
  function slab(x0,x1,z0,z1){
    b((x1+x0)/2,5.85,(z0+z1)/2,x1-x0,.317,z1-z0,cream,stone);
    b((x1+x0)/2,6.167,(z0+z1)/2,x1-x0,.053,z1-z0,[.191,.222,.19],metal);
  }
  slab(-10.136,10.136,-7.373,rear);
  slab(-10.136,10.136,front,7.022);
  slab(-10.136,left,rear,front);
  slab(right,10.136,rear,front);
  for(const [l,r,h,H] of [[left,mid,low,high],[mid,right,high,low]]){
    G.roof(l,h,r,H,rear,front);
    for(const v of [front,rear])G.end(l,r,6.128,h,H,v,v===front?1:-1);
  }
  const truss=[],diags=[],panels=[];
  for(let i=0;i<=12;i++){
    const t=(i-6)/6,h=high-Math.abs(t)*(high-low),x=t*span;
    box(panels,x-.028,h-.062,rear-.033,x+.028,h+.053,front+.033);
    if(i%2===0){
      for(const v of [front,rear])box(panels,x-.046,6.171,v-.046,x+.046,h,v+.046);
    }
    if(i<12){
      const X=x+span/6,H=high-Math.abs((i-5)/6)*(high-low);
      bar(truss,x,h-.018,X,H-.018,.117,-.062,.124);
      if(i!==0&&i!==11)bar(diags,x,5.822,X,H-.046,.048,-.023,.046);
      if(i>0)box(truss,x-.034,5.791,-.031,x+.034,h-.041,.035);
    }
  }
  box(truss,-span-.28,5.694,-.069,span+.28,5.827,.069);
  lay('inPostTruss',truss);lay('inPostWeave',diags);lay('inPostGlazing',panels);
  emit('inPostGlazing',mid,0,0,1,1,1,forest,metal,0,.42,290);
  for(let i=0;i<5;i++){
    const v=rear+depth*i/4;
    emit('inPostTruss',mid,0,v,1,1,1,forest,metal,0,.33,254);
    emit('inPostWeave',mid,0,v,1,1,1,bronze,brass,0,.47,185);
  }
  b(mid,high+.047,z,.199,.094,depth+.231,copper,metal);
  for(const x of [left,right])b(x,low-.1,z,.27,.16,depth+.26,forest,metal);
  for(const s of dirs){
    b(s*10.019,6.216,0,.279,.246,14.77,cream,stone);
    b(s*10.019,6.462,0,.306,.063,14.816,copper,metal);
  }
  b(0,6.217,-7.24,19.819,.215,.271,cream,stone);
  for(const u of [-6.944,6.721]){
    b(u,6.22,-4.672,2.764,.213,1.94,forest,metal);
    b(u,6.433,-4.672,2.467,.896,1.68,marble,metal);
    b(u,7.326,-4.672,2.563,.122,1.756,copper,metal);
    emit('inPostVent',u,6.496,-3.804,2.301,.789,.118,steel,metal,0,.38,221);
    for(let i=0;i<3;i++)b(u+1.505+.148*i,6.23,-3.184,.093,.103,3.134,bronze,metal);
  }
  // This court is west-facing. Map the exact two inclined panes into
  // the rain pass, independently of the display cases and side windows.
  w.shelterLight=source=>{
    const point='fn rainExposure(p:vec3f)->f32{';
    if(source.split(point).length!==2)throw Error('Post roof exposure hook');
    return source.replace(point,point+`
    let roofPost=abs(p.xz-vec2f(${f.x-z},${f.z+mid}));
    if(roofPost.x<=${depth/2} && roofPost.y<=${span} &&
        p.y<${high+f.y}-roofPost.y*${(high-low)/span}){return 0.;}`);
  };
}
function floor(K,E,f){
  // The inlaid strips sit on one continuous base. Entries and the
  // service turn are flush. The public writing slope faces the windows.
  K.b(0,-.103,0,20.302,.103,14.924,[.202,.203,.17],stone);
  for(let i=-2;i<=2;i++){
    const x=i*3.9;
    for(let j=-2;j<=2;j++){
      const z=j*2.76;
      K.b(x,.0004,z,3.785,.003,2.678,((i-j)&1)?[.248,.225,.189]:[.259,.243,.201],stone,0,.629);
      for(const d of dirs){
        K.b(x+1.825*d,.0037,z,.046,.002,2.565,cream,stone);
        K.b(x,.0037,z+d*1.26,3.594,.002,.046,cream,stone);
      }
    }
    K.b(x-1.95,.001,0,.103,.006,13.824,ivory,stone);
    for(let j=-2;j<=3;j++){
      const z=-1.38+j*2.76;
      K.b(x,.001,z,3.811,.006,.074,ivory,stone);
      K.b(x-1.95,.0072,z,.198,.004,.198,bronze,brass,PI/4);
    }
  }
  for(const x of [0,7.8]){
    K.b(x,.009,6.421,2.137,.012,1.058,ink,metal);
    for(let j=-5;j<=5;j++)K.b(x,.021,6.421+j*.088,2.116,.005,.029,steel,metal);
    E.emit('inRamp',x,-.101,8.448,2.688,.103,1.984,marble,stone);
    E.b(x,-.101,9.671,2.724,.009,.471,slate,metal);
    for(const s of dirs)E.b(x+s*1.184,-.088,10.345,.09,.008,.76,bronze,brass);
  }
}
function publicRoom(K,f){
  const {b,emit,cyl}=K;
  // Key-operated brass box wall and a low collection letter slot.
  b(-9.329,0,2.566,.453,2.436,5.853,nut,wood);
  for(const h of [.306,2.273])b(-9.321,h,2.563,.566,.123,5.982,honey,wood);
  const plates=[],keys=[],faces=[],locks=[];
  for(let j=0;j<6;j++)for(let i=0;i<10;i++){
    const z=(i-4.5)*.267,y=.45+j*.299;
    box(faces,0,y,z-.126,.034,y+.286,z+.126);
    box(plates,.033,y+.14,z-.081,.049,y+.216,z+.081);
    box(plates,.035,y+.055,z-.041,.079,y+.098,z+.041);
    box(locks,.079,y+.064,z-.008,.086,y+.093,z+.008);
    for(let k=0;k<3;k++)box(locks,.055,y+.169,z-.046+.032*k,.057,y+.186,z-.037+.032*k);
    box(keys,.049,y+.159,z-.063,.055,y+.195,z+.063);
  }
  lay('inPostKeyholes',locks);lay('inPostFaces',faces);lay('inPostTags',plates);lay('inPostName',keys);
  for(const z of [1.164,3.984]){
    emit('inPostFaces',-9.107,0,z,1,1,1,bronze,brass,0,.38,105);
    emit('inPostTags',-9.107,0,z,1,1,1,gild,brass,0,.41,44);
    emit('inPostKeyholes',-9.107,0,z,1,1,1,ink,metal,0,.72,36);
    emit('inPostName',-9.107,0,z,1,1,1,paper,wood,0,.62,36);
  }
  for(const [z,word] of [[1.164,'POST'],[3.984,'MAIL']]){
    b(-9.272,2.418,z,.466,.39,2.59,forest,metal);
    emit('vale'+word,-9.031,2.492,z,1.13,.216,.044,gild,brass,Math.PI/2,.61,93);
  }
  // Floor-standing slim writing table below the window. Paper, envelopes,
  // a pen and lamp remain visible from the incoming queue.
  const u=-4.66,v=5.332;
  for(const x of [u-1.299,u+1.299]){
    b(x,.01,v,.289,.85,.613,nut,wood);
    b(x,0,v,.367,.103,.708,slate,metal);
  }
  b(u,.15,v,.273+2.37,.122,.086,honey,wood);
  b(u,.855,v,3.304,.103,.863,walnut,wood);
  b(u,.96,v+.369,3.301,.252,.083,nut,wood);
  b(u,.96,v-.393,3.298,.04,.041,gild,brass);
  for(const d of dirs){
    const x=u+d*.784;
    emit('inPostSlope',x,.96,v-.033,1,1,1,forest,wood);
    b(x+.367,.96,v+.289,.081,.308,.078,bronze,brass);
    b(x+.367,1.24,v+.187,.071,.049,.235,gild,brass);
    b(x+.367,1.292,v+.082,.522,.078,.166,forest,metal);
    K.lit(x+.367,1.275,v+.078,.485,.018,.149,lamp,1.5);
    emit(d===1?'inPostPair':'inPostMail',x,.96,v-.033,1,1,1,paper,wood,0,.46,42);
    emit('inPostPen',x,.96,v-.033,1,1,1,ink,metal,0,.39,33);
    f.mark('writing slope',x,v,1.055);
  }
  // A collection pillar with raised enamel cap, aperture and timetable.
  const X=2.611,Z=5.563;
  cyl(X,.008,Z,.804,.117,slate,metal);
  cyl(X,.125,Z,.666,1.173,red,metal);
  for(const y of [.197,.904,1.204,1.296])cyl(X,y,Z,.722,.04,y>.92?bronze:shade(red,.7),metal);
  cyl(X,1.337,Z,.791,.083,red,metal);cyl(X,1.421,Z,.622,.078,red,metal);
  b(X,1.018,Z-.336,.426,.122,.065,ink,metal);b(X,1.144,Z-.358,.472,.039,.172,gild,brass);
  b(X,.483,Z-.33,.288,.352,.05,bronze,brass);b(X,.512,Z-.357,.249,.293,.012,paper,wood);
  for(let j=0;j<4;j++)b(X,.543+j*.071,Z-.366,.183,.012,.006,ink,metal);
  f.mark('letter collection',X,Z-.343,1.072);
}
function lighting(K,E){
  const {b,emit}=K;
  // Dark ceiling beams have an amber datum line facing the public hall.
  for(const x of [-9.418,-7.49,3.59,9.452])b(x,5.523,0,.227,.334,14.099,nut,wood);
  for(const z of [-6.784,-3.311,-.392,5.493,6.805]){
    b(0,5.469,z,19.226,.371,.225,cream,stone);
    b(0,5.427,z,19.215,.057,.267,bronze,brass);
  }
  for(const x of [-7.49,3.59]){
    b(x,.01,-.396,.294,5.502,.294,forest,metal);
    b(x,.009,-.396,.442,.512,.425,slate,stone);
    b(x,.48,-.396,.483,.088,.467,bronze,brass);
    b(x,5.111,-.396,.514,.299,.507,ivory,stone);
    b(x,5.33,-.396,.684,.103,.69,forest,metal);
  }
  for(const x of [-6.99,1.909,5.965])for(const z of [-3.31,5.484]){
    b(x,3.823,z,.039,1.679,.039,bronze,brass);
    K.cyl(x,3.697,z,.257,.187,bronze,brass);
    K.cyl(x,3.626,z,.66,.088,forest,metal);
    emit('cyl',x,3.326,z,.514,.306,.514,[1,.843,.594],7,0,1.72,135);
    K.cyl(x,3.297,z,.449,.047,bronze,brass);
  }
  // A suspended bronze clock marks the centre of the four windows.
  const x=-1.95;
  for(const d of dirs)b(x+.426*d,4.481,-.352,.031,1.104,.036,bronze,brass);
  emit('inPostDial',x,4.031,-.35,1.57,1.57,1,opal,stone,0,.55,174);
  emit('inPostClock',x,4.031,-.35,1.57,1.57,1,slate,metal,0,.42,174);
  const hands=[];
  bar(hands,-.062,.032,.478,-.156,.037,0,.026);
  bar(hands,-.011,-.037,-.234,.287,.059,.028,.024);
  lay('inPostTime',hands);
  emit('inPostTime',x,4.031,-.307,1,1,1,ink,metal,0,.55,133);
  b(x,3.977,-.227,.091,.091,.054,gild,brass,PI/4);
}
export function postHall(w,K,E,f){
  meshes();
  const previous=w.atrialGlass;
  delete w.atrialGlass;
  const G=glazing(w,f);
  floor(K,E,f);facade(K,E,G);lantern(w,K,E,f,G);
  const {b}=K;
  b(0,0,-7.176,19.902,5.85,.352,ivory,plaster);
  for(const d of dirs){
    const x=d*9.775;
    // Continuous wall dado, high side lights over the service cases.
    b(x,0,0,.35,3.278,14.01,ivory,plaster);
    b(x,5.006,0,.35,.844,14.013,cream,stone);
    b(d*9.562,.019,0,.089,.176,13.99,forest,metal);
    b(d*9.574,3.241,0,.188,.092,13.994,nut,wood);
    for(let j=0;j<=4;j++){
      const z=j*3.429-6.858;
      b(x,3.211,z,.368,1.869,.251,forest,metal);
      if(j<4){
        G.side(x,z+.115,z+3.314,3.271,5.014,d);
        for(let i=1;i<=3;i++)b(x,3.274,z+i*.857,.097,1.751,.07,forest,metal);
        b(x,4.591,z+1.723,.118,.071,3.268,forest,metal);
      }
      E.b(d*9.982,.014,z,.174,5.825,.461,cream,stone);
    }
    for(const y of [.151,3.062,5.381])E.b(x+d*.164,y,-.11,.232,.164,14.429,cream,stone);
  }
  for(let j=0;j<5;j++){
    const x=-7.8+j*3.9;
    b(x,3.651,-6.946,3.413,1.218,.083,cream,stone);
    b(x,3.718,-6.9,3.221,1.036,.031,ivory,plaster);
    E.b(x,.125,-7.417,.347,5.745,.175,cream,stone);
  }
  G.finish(0);
  if(previous){(w.shopPanes??=[]).push(w.atrialGlass);w.atrialGlass=previous;}
  lighting(K,E);publicRoom(K,f);
}
export function postCourt(E,P,f){
  // The 22 m ministry road already has the western kerb approach at
  // the museum. Pair it with an eastern ramp, aligned to that entrance.
  const z=490.4;
  // The ministry paving originally stopped 1.5 metres short of the
  // crossing. Carry the kerb through to its existing slab without a step.
  P.b(-51.001,-.259,13.19,4.998,.159,8.083,marble,stone);
  P.emit('inRamp',-54.337,-.234,13.19,8.083,.134,1.671,marble,stone,-PI/2);
  for(const s of dirs)P.b(-51.064,-.099,13.196+s*3.589,4.741,.004,.069,cream,stone);
  for(const x of [0,7.8]){
    for(const d of dirs)E.b(x+1.143*d,-.099,12.172,.052,.004,3.414,bronze,brass);
  }
  // Paired stone posts frame the east entrance, with a warmer strip
  // below the cap so deliveries from the west can read the pavement.
  for(const x of [-2.84,2.84]){
    E.cyl(x,.841,14.4,.51,.081,forest,metal);
    E.cyl(x,.921,14.4,.451,.038,gild,brass);
  }
  for(const flank of [-1,1]){
    const x=flank*10.443;
    for(let i=0;i<7;i++)E.b(x,-.099,10.048+i*.628,1.194,.006,.512,cream,stone);
  }
  const {b}=P;
  P.emit('inRamp',-50,.024-.23,z-471.542,5.96,.103,.993,marble,stone);
  for(let i=0;i<13;i++){
    const east=451.862+i*1.509;
    b(-50,.028-.23,z-east,4.243,.006,.646,ivory,stone);
  }
  for(const d of dirs){
    b(-50+2.274*d,.027-.23,z-461,.078,.008,19.855,cream,stone);
    for(const east of [451.441,470.521])b(-50+2.944*d,.028-.23,z-east,.161,.012,1.728,ivory,stone);
    for(const east of [473.641,447.12]){
      const x=-50+3.424*d,v=z-east,h=east>460?-.1:-.178;
      P.cyl(x,h,v,.328,.182,slate,metal);
      P.cyl(x,h+.178,v,.164,1.017,forest,metal);
      P.cyl(x,h+1.191,v,.227,.064,bronze,brass);
      P.emit('cyl',x,h+1.255,v,.258,.13,.258,[1,.724,.396],7,0,1.838,144);
    }
  }
  for(const side of [-1,1]){
    const x=side*11.239;
    E.b(x,-.101,7.6,1.509,.623,4.514,cream,stone);
    E.b(x,.524,7.6,1.563,.093,4.582,ivory,stone);
    E.b(x,.617,7.6,1.173,.017,4.263,umber,wood);
    for(let i=0;i<4;i++){
      const v=6.045+i*1.047;
      E.emit('inPot',x,.633,v,.774,.647,.774,copper,metal);
      E.plant(x,1.045,v,.736);
    }
    // A freestanding timber seat faces the public door.
    for(const t of [-1,1]){
      E.b(x-side*.994,-.1,7.62+t*1.132,.532,.434,.123,slate,stone);
      E.b(x-side*.794,.275,7.62+t*1.132,.06,.573,.069,forest,metal);
    }
    for(let j=0;j<4;j++)E.b(x-side*(.811+j*.135),.333,7.62,.121,.061,2.774,honey,wood);
    for(let j=0;j<3;j++)E.b(x-side*.843,.496+j*.118,7.62,.051,.102,2.776,nut,wood);
  }
}

