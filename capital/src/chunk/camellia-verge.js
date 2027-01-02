// The two leases share a rain line, while each repairs its own paving.
// Street shadows and the depth of the bays, Taipei Travel p.87
// https://www.travel.taipei/file/671/#page=87
// Joining successive property thresholds, New Construction Office
// https://nco.gov.taipei/news_content.aspx?n=9b1841f5c8eeda23&s=480e39dded0db771&sms=87415a8b9ce81b16
// Tile rhythms after MOI 騎樓無障礙化研究 p.110. Dimensions below
// fit this fictional row and do not represent building regulations.
import {lay,MESH} from '../meshes.js';
import {box,quad} from './under-base.js';
import {brass,stone,metal,china,tile,plaster,ink,steel,bronze,shade} from './room-kit.js';

const enamel=[.022,.145,.122], moss=[.157,.285,.230], eggshell=[.715,.667,.519],
  clay=[.394,.106,.056], indigo=[.052,.104,.17], zinc=[.379,.402,.368],
  sand=[.472,.432,.328], putty=[.331,.314,.237], granite=[.155,.161,.137];
const edge=5.572,joint=-5.31;

function fittings(){
  if(MESH.camSlot)return;
  const slot=[],braid=[],dots=[],face=[],flute=[];
  const floor=(arr,pts,h)=>quad(arr,pts.map(([x,z])=>[x,h,z]),[0,1,0]);
  for(let i=0;i<14;i++){
    const c=(i+.5)/14-.5;
    box(slot,c-.015,.18,-.47,c+.015,.98,.47);
  }
  for(let i=0;i<8;i++){
    const x=i/8-.4375;
    floor(braid,[[x-.06,0],[x,-.464],[x+.06,0],[x,.464]],1);
    for(const z of [-.211,.211])floor(dots,[[x-.054,z],[x-.035,z],[x-.035,z+.098],[x-.054,z+.098]],1);
  }
  // Three glazed tiles across each face of the pier, dark mortar below.
  for(const side of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<8;j++){
    const a=i/3-.49,b=a+.312,c=j/8+.004,d=c+.117;
    quad(face,[[a,c,.5*side],[a,d,.5*side],[b,d,.5*side],[b,c,.5*side]],[0,0,side]);
    quad(face,[[.5*side,c,a],[.5*side,d,a],[.5*side,d,b],[.5*side,c,b]],[side,0,0]);
  }
  for(let i=0;i<12;i++){
    const x=i/12-.5;
    box(flute,x+.011,0,-.49,x+.053,1,.49);
  }
  lay('camSlot',slot);lay('camBraid',braid);lay('camDots',dots);
  lay('camPier',face);lay('camFlute',flute);
}

function paving(K,x,X,c,accent){
  const {b,emit}=K,m=(x+X)/2,w=X-x;
  // The existing brass drain at Camellia ends at v=3.624. Start
  // replacement panels beyond that grate, clear of the shop thresholds.
  const slab=(a,r,z,Z,y,col,mat=stone)=>b((a+r)/2,-.082,(z+Z)/2,r-a,y+.082,Z-z,col,mat);
  const u=x<joint;
  slab(x,X,3.632,3.786,.016,accent);
  slab(x,X,3.786,5.115,.018,c,tile);
  slab(x,X,5.115,5.157,.015,granite);
  slab(x,X,5.157,5.338,.012,u?eggshell:indigo,china);
  slab(x,X,5.338,5.791,.009,putty);
  slab(x,X,5.791,5.933,-.004,ink,metal);
  for(const z of [5.798,5.926])b(m,-.006,z,w,.017,.014,zinc,metal);
  // Separate narrow bands and expansion joints are worn flush at gates.
  for(let j=0;j<2;j++)b(m,.018,3.829+.067*j,w,.004,.017,accent,stone);
  const n=Math.round(w/1.202);
  for(let i=0;i<n;i++){
    const p=x+(i+.5)*w/n;
    emit('camBraid',p,.012,5.248,w/n,.006,.17,u?enamel:eggshell,china,0,.56,62);
    emit('camDots',p,.012,5.248,w/n,.009,.17,u?clay:moss,china,0,.54,62);
    emit('camSlot',p,-.007,5.863,w/n-.014,.018,.129,steel,metal,0,.67,62);
    if(i)b(p-w/n/2,.018,4.511,.009,.003,1.197,granite,stone);
  }
  // Extend the older entry tiles to the shutters, stopping either side
  // of the street receiver and threshold mat.
  if(u)for(const [a,r] of [[x,-11.479],[-9.003,X]])slab(a,r,2.777,3.63,.032,c,tile);
}

function pier(K,x,base,camellia,pipe=false){
  const {b,emit,cyl}=K,glaze=camellia?moss:sand;
  b(x,.008,edge,.378,.141,.374,granite,stone);
  b(x,.147,edge,.312,.697,.313,putty,stone);
  emit('camPier',x,.152,edge,.327,.691,.328,glaze,china,0,.489,62);
  b(x,.844,edge,.342,.061,.35,camellia?eggshell:indigo,stone);
  b(x,.904,edge,.302,base-.905,.311,camellia?eggshell:shade(eggshell,.921),plaster);
  b(x,base-.198,edge,.337,.132,.338,glaze,stone);
  b(x,base-.069,edge,.386,.069,.375,putty,stone);
  for(const q of [-1,1])b(x+.117*q,.941,edge+.157,.014,base-1.165,.008,glaze,china);
  if(pipe){
    const z=5.821;
    cyl(x,.034,z,.079,base+.213,steel);
    for(const y of [.164,.883,2.261]){
      cyl(x,y,z,.095,.061,zinc);
      b(x,y+.009,z-.071,.042,.04,.113,steel,metal);
    }
    cyl(x,.032,z,.098,.073,granite);
    b(x,base+.119,z,.137,.178,.147,steel,metal);
  }
}

function roof(K,x,X,piers,back,h,accent,home){
  const {b,emit,lit}=K,w=X-x,m=(x+X)/2,d=5.835-back;
  // Separate cover strips bridge the gap between the reclaimed awning
  // and the gallery. The existing telephone pole has its own flashed slot.
  const panel=(l,r,q,t)=>b((l+r)/2,h,(q+t)/2,r-l,.126,t-q,home?eggshell:zinc,metal);
  if(home){
    panel(x,-13.174,back,5.835);
    panel(-12.768,X,back,5.835);
    panel(-13.174,-12.768,back,4.192);
    panel(-13.174,-12.768,4.608,5.835);
    for(const s of [-1,1]){
      b(-12.971+s*.178,h+.011,4.4,.063,.201,.468,ink,metal);
      b(-12.971,h+.012,4.4+s*.181,.292,.2,.067,ink,metal);
    }
    b(m,h+.127,back+.013,w,.052,.099,enamel,metal);
    // Side returns to the narrower original sheet.
    for(const [l,r] of [[x,-13.776],[-6.156,X]])panel(l,r,2.604,back);
  }else{
    panel(x,X,back,5.835);
    b(m,h-.013,back,w,.189,.119,granite,metal);
  }
  // Steel edge gutter with recessed throat and separate outlet boxes.
  b(m,h-.259,edge,w,.26,.267,accent,metal);
  b(m,h-.193,edge+.145,w,.065,.034,home?bronze:eggshell,home?brass:china);
  b(m,h-.084,5.785,w+.027,.127,.223,steel,metal);
  b(m,h+.02,5.905,w,.127,.033,zinc,metal);
  b(m,h-.035,5.89,w,.027,.044,ink,metal);
  b(m,h+.126,5.759,w,.043,.037,zinc,metal);
  for(const [i,p] of piers.entries()){
    const last=i===piers.length-1;
    if(home||i>0) pier(K,p,h-.259,home,home?last:i===1);
    b(p,h-.133,back+d/2,.139,.134,d-.044,accent,metal);
    if(last)continue;
    const r=piers[i+1],span=r-p,mid=(r+p)/2;
    const v=home?4.363:4.574;
    if(home)emit('camFlute',mid,h-.032,4.991,span-.173,.032,.691,moss,metal,0,.451,62);
    for(const z of [v-.096,v+.097])b(mid,h-.053,z,span-.14,.053,.021,steel,metal);
    // One enamel tray and two independently frosted tubes per bay.
    b(mid,h-.116,v,1.396,.067,.249,accent,metal);
    for(const s of [-1,1]){
      b(mid+s*.663,h-.171,v,.044,.061,.192,eggshell,china);
      lit(mid,h-.154,v+s*.056,1.288,.038,.048,home?[1,.738,.421]:[.766,.871,.934],2.187);
    }
    for(let j=0;j<4;j++){
      const u=p+span*(j+.5)/4;
      if(home&&Math.abs(u+12.971)<.221)continue;
      b(u,h+.125,back+d*.49,.032,.034,d-.179,zinc,metal);
    }
  }
}

// Residents pin handbills to the short return wall between leases.
// The cabinet faces down the arcade and lives behind the walking line.
function residents({b,emit}){
  const wall=-5.279,at=3.119;
  // Local x runs toward the street, depth projects west from the wall.
  const panel=(x,y,v,w,h,d,c,m=metal)=>b(wall-v,y,at+x,d,h,w,c,m);
  panel(0,1.025,.032,.812,.949,.069,enamel);
  panel(0,1.052,.068,.752,.889,.018,[.32,.19,.09],stone);
  panel(0,1.975,.078,.847,.048,.204,zinc);
  panel(0,.983,.066,.819,.044,.158,steel);
  for(const s of [-1,1]){
    panel(.386*s,1.034,.089,.031,.933,.058,steel);
    panel(-.108,1.666+s*.199,.084,.024,.013,.01,bronze,brass);
  }
  for(let k=0;k<5;k++){
    const x=k<2?(k-.5)*.329:(k-3)*.224,y=k<2?1.422:1.108;
    const w=k<2?.299:.195,h=k<2?.446:.266;
    const color=k===0?clay:k===3?[.76,.559,.214]:eggshell;
    const dye=k===0?eggshell:k===2?clay:indigo;
    panel(x,y,.081,w,h,.006,color,china);
    panel(x,y+h-.056,.086,w*.8,.023,.004,dye);
    for(let i=0;i<(k<2?5:3);i++){
      const l=w*(.316+.085*((i+2*k)%5));
      panel(x-w*.397+l/2,y+h-.095-i*.039,.086,l,.009,.005,dye);
    }
    if(k<2)for(let j=-1;j<=1;j++){
      panel(x+j*.073,y+.044,.085,.057,.063,.006,k===1&&j===1?clay:bronze,brass);
    }
    panel(x,y+h-.019,.087,.016,.013,.008,steel);
  }
  // Glazed jardiniere in the return below the notice shelf.
  panel(0,.033,.177,.626,.066,.256,granite,stone);
  panel(0,.098,.193,.663,.248,.298,clay,china);
  panel(0,.347,.193,.695,.046,.317,[.572,.276,.142],china);
  panel(0,.391,.193,.643,.019,.279,ink,stone);
  for(let j=-1;j<=1;j++)
    emit('inEntryFern',wall-.182,.404,at+.182*j,.339,.289+.048*(1+j),.25,
      j===0?[.129,.233,.069]:[.05,.164,.071],stone,Math.PI*.5+j*.284,.618,62);

  // Repeat the receiver number on the street pier. Use the same stencil
  // as the cabinet so both marks agree at a distance.
  if(MESH.camellia01){
    const x=-8.615;
    b(x,1.53,edge+.176,.286,.191,.027,enamel,metal);
    b(x,1.523,edge+.196,.299,.018,.017,bronze,brass);
    emit('camellia01',x,1.55,edge+.195,.185,.151,.016,eggshell,china,0,.59,62);
  }
  // Access straps at the original utility post. Leave this post at its
  // surveyed position, weather-seal the gallery roof around the shaft.
  for(const y of [.475,.563,2.302])b(-12.971,y,4.4,.298,.031,.306,y<1?bronze:steel,metal);
  b(-12.971,1.28,4.564,.187,.321,.047,indigo,metal);
  for(let j=0;j<5;j++)b(-12.988+(j%2)*.01,1.313+j*.043,4.592,.105+.018*(j%2),.017,.009,eggshell,china);
}

export function camelliaVerge(w,f,K){
  if(!w.linenCourt||f.property?.id!==w.linenCourt)return;
  fittings();
  residents(K);
  paving(K,-14.304,joint,shade(sand,.805),enamel);
  paving(K,joint,5.293,[.466,.46,.421],indigo);
  roof(K,-14.304,joint,[-14.056,-8.615,-5.406],3.68,3.067,enamel,true);
  roof(K,joint,5.293,[-5.406,-1.789,1.873,5.091],3.633,3.322,indigo,false);
  // Stepped waterproof joint between the independent roof heights.
  K.b(joint,3.059,4.736,.064,.412,2.221,zinc,metal);
  K.b(joint-.063,3.197,4.736,.16,.026,2.231,steel,metal);
  K.b(joint+.056,3.453,4.736,.183,.032,2.219,steel,metal);
}

