// Alfama rental. All dimensions fit this particular 6.60 × 9.08 m shell.
// Fala's 60 m² Príncipe Real flat for the connected day room, green
// cabinets and open shelves; Graça for the lioz worktops and timber.
// https://www.archdaily.com/598744/principe-real-apartment-fala-atelier
// https://www.designboom.com/architecture/fala-atelier-principe-real-apartment-04-21-2015/
// https://spacelovers.pt/en/projects-works/apartment-renovations/graca/
// Tile bench and cobalt washes after the Penha SCO workshop photographs.
// https://feverup.com/en/lisbon/venue/penha-sco-arte-cooperativa
import {MESH,lay} from '../meshes.js';
import {skin,tube,quad,box} from './under-base.js';
import {azulPanel} from './azul-paint.js';
import {metal,wood,linen,brass,china,tile,plaster,stone,ink,paper,steel,bronze,walnut,
  honey,porcelain,mist,shade} from './room-kit.js';

const U=3.44,{PI,sin,cos}=Math,R=PI/2;
const shell=[.847,.777,.652],biscuit=[.667,.554,.414],lioz=[.684,.579,.51],jade=[.022,.184,.144],
  lake=[.043,.237,.291],celadon=[.251,.484,.433],pool=[.292,.515,.657],night=[.027,.056,.113],
  azur=[.021,.073,.253],iris=[.081,.189,.445],umber=[.293,.117,.055],fig=[.254,.029,.071],
  coral=[.742,.127,.059],rose=[.632,.213,.191],saffron=[.861,.47,.069],ochre=[.653,.297,.057],
  maple=[.516,.277,.127],pewter=[.411,.445,.412],iron=[.022,.028,.031],lemon=[.871,.609,.099];

function prototypes(){
  if(MESH.azFolds)return;
  // Economise on rails, swatches and small upholstery without changing
  // the broad seats' profile or the table's smooth silhouette.
  const peg=[],trim=[];
  for(let i=0;i<10;i++){
    const p=(j,y)=>[.5*cos(j*PI/5),y,.5*sin(j*PI/5)];
    quad(peg,[p(i,0),p(i,1),p(i+1,1),p(i+1,0)],p(i,0));
    for(const y of [0,1]){
      const r=p(i+1,y);
      quad(peg,[[0,y,0],p(i,y),r,r],[0,2*y-1,0]);
    }
  }
  lay('azPeg',peg);
  const shape=x=>Math.sign(x)*Math.abs(x)**.492;
  const courses=[.002,.022,.112,.466,.867,.969,.997];
  const rings=courses.map(y=>Array.from({length:16},(_,i)=>{
    const r=.5*(1-(2*y-1)**4)**.25;
    return [shape(sin(i*PI/8))*r,y,shape(cos(i*PI/8))*r];
  }));
  skin(trim,rings,courses.map(y=>[0,y,0]));
  for(const i of [0,6])for(let j=0;j<16;j++){
    const y=courses[i],r=rings[i],x=r[(j+1)%16];
    quad(trim,[[0,y,0],r[j],x,x],[0,i?1:-1,0]);
  }
  lay('azSoft',trim);
  function turned(name,rows,n=12){
    const F=[],L=rows.map(([h,r,d=r,x=0,z=0])=>Array.from({length:n},(_,i)=>{
      const a=i*PI*2/n;
      return [x+r*sin(a),h,z+d*cos(a)];
    }));
    skin(F,L,rows.map(([h,r,d,x=0,z=0])=>[x,h,z]));
    lay('az'+name,F);
  }
  turned('Bowl',[[.004,.004],[0,.208],[.067,.252],[.427,.397],[.91,.498],[1,.486],[.98,.455],[.508,.348],[.19,.193],[.17,.002]],18);
  turned('Jar',[[.006,.001],[0,.318],[.078,.376],[.47,.495],[.756,.371],[.859,.193],[.973,.19],
    [1,.216],[.999,.13],[.722,.119],[.721,.002]]);
  turned('Knob',[[0,.22],[.135,.28],[.202,.23],[.613,.314,.276,.033,-.02],
    [.779,.444,.472,.028,.004],[.953,.475,.478],[1,.337],[1,.002]]);
  turned('Grip',Array.from({length:10},(_,i)=>[i/9,.49-.023*i-.09*(i%2)]));
  turned('Basin',[[0,.002],[0,.31],[.031,.327],[.688,.478],[.956,.501],[1,.488],
    [.998,.461],[.92,.445],[.369,.289],[.211,.165],[.199,.004]],20);
  turned('Loo',[[.01,.002],[0,.304],[.86,.381,.372,0,-.075],[.91,.471],[.991,.503],
    [1,.397],[.952,.371],[.62,.185],[.59,.003]],18);
  turned('Ring',[[0,.47],[.25,.497],[.884,.493],[1,.449],[.98,.392],[.69,.361],[.064,.367],[0,.47]],18);
  turned('Globe',Array.from({length:10},(_,j)=>[.5-.5*cos(j*PI/9),.001+.497*sin(j*PI/9)]),14);
  const tap=[],bent=[];
  // One-piece tap with swept neck and the wire desk-lamp stem.
  tube(tap,[[0,0,-.416],[0,.762,-.416],[0,.953,-.232],[0,.953,.235],[0,.793,.39],[0,.704,.39]],.048,10);
  tube(bent,[[0,0,0],[0,.258,0],[0,.38,.22],[0,.74,.61],[0,.823,.734],[0,.853,.911]],.019,9);
  lay('azHomeTap',tap);lay('azBend',bent);

  // Turned-back pleats. Hem follows each fold, on both faces.
  const cloth=[],hem=[];
  for(let i=0;i<30;i++)for(const [a,b,F] of [[0,.021,cloth],[.021,.034,hem],[.034,.954,cloth],[.954,1,hem]]){
    const p=(k,y)=>[(k/30-.5)*(1-.182*y),y,.38*sin(k*1.08+.319*y)+.081*cos(k*.461-.954*y)];
    const P=[p(i,a),p(i+1,a),p(i+1,b),p(i,b)];
    quad(F,P,[0,0,1]);quad(F,P,[0,0,-1]);
  }
  lay('azFolds',cloth);lay('azHem',hem);

  // Glaze artwork. Four pointed iris leaves, smaller warm buds, and a
  // split cobalt rim. The same measured cartoon works upright or flat.
  for(const flat of [false,true]){
    const bud=[],leaf=[];
    for(let j=0;j<4;j++){
      const vertex=(a,r,y)=>flat?[r*sin(a),y,-r*cos(a)]:[r*sin(a),.5+r*cos(a),y];
      const q=(F,p)=>quad(F,p.map(([t,r])=>vertex(j*R+t,r,.5)),flat?[0,1,0]:[0,0,1]);
      q(leaf,[[0,.052],[-.377,.229],[0,.46],[.377,.229]]);
      q(bud,[[0,.049],[.349,.057],[R,.049],[R,0]]);
      q(bud,[[.785,.128],[.525,.346],[.785,.47],[1.044,.346]]);
      for(const a of [.283,1.288])q(leaf,[[a-.101,.314],[a-.048,.43],[a+.083,.46],[a+.039,.358]]);
      q(leaf,[[.785,.511],[.515,.529],[.785,.648],[1.057,.529]]);
      q(leaf,[[.785,.477],[.368,.484],[.39,.502],[.785,.5]]);
    }
    lay(flat?'azBloom':'azWall',leaf);lay(flat?'azSepal':'azBud',bud);
  }

  // Merge the staggered key bed and tiny reed detail into two meshes.
  const keys=[],slats=[];
  for(let r=0;r<5;r++)for(let j=0;j<13;j++){
    if(r===0&&j>=4&&j<8)continue;
    const x=-.155+j*.024+.003*(r%3),z=-.049+r*.024;
    box(keys,x,0,z,x+(r===0&&j===3?.115:.021),.007+.001*r,z+.021);
  }
  for(let i=0;i<15;i++)box(slats,-.49+i*.067,0,-.46,-.446+i*.067,1,.46);
  lay('azKeys',keys);lay('azReeds',slats);

  // A linen counterpane rolled over each edge of the mattress.
  const duvet=[],stripe=[];
  for(let i=0;i<14;i++)for(let j=0;j<14;j++){
    const end=j===0||j===13||i===13;
    const point=(u,v)=>{
      const w=(u===14?1.032:u/13),k=v===0?-1.061:v===14?1.061:(v-7)/6;
      const h=.904+.045*sin(k*21+u*.464)+.028*sin(w*19.47+k*3.83);
      return [w-.5,(u===14||v===0||v===14)?.019+.081*cos(u*.51+v*.414):h,k*.5];
    };
    const P=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
    const F=i===1||i===10||i===11?stripe:duvet;
    quad(F,P,end?[i===13?1:0,.042,j===13?1:j===0?-1:0]:[0,1,0]);
  }
  lay('azDuvet',duvet);lay('azStripe',stripe);

  // Broad asymmetric wool shapes. One woven colour per mesh allows
  // motifs to overlap without rendering separate strips per pile.
  const rug=[[],[],[],[],[]];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const k=i*4+j,col=(i*2+j+(i>1?1:0))%5;
    const p=(a,r)=>[(i-1.5)*.215+r*.139*cos(a),col*.185,(j-1.5)*.224+r*.14*sin(a)];
    const curve=a=>p(a,.943+.132*cos(2*a+k)+.071*sin(3*a-k*.823));
    for(let n=0;n<14;n++){
      const tip=curve(n*PI/7);
      quad(rug[col],[p(0,0),curve((n+1)*PI/7),tip,tip],[0,1,0]);
    }
  }
  rug.forEach((F,i)=>lay('azWool'+i,F));
}

function fittings(K,f){
  const o=(mesh,x,y,z,w,h,d,C,m=wood,a=0,r)=>K.emit(mesh,x,U+y,z,w,h,d,C,m,a,.439,r);
  const b=(...args)=>o('box',...args);
  const cylinder=(x,y,z,d,h,c,m=metal,r=65)=>o(d<.155?'azPeg':'cyl',x,y,z,d,h,d,c,m,0,r);
  const soft=(x,y,z,w,h,d,...rest)=>o(Math.max(w,h,d)<.72?'azSoft':'inSeat',x,y,z,w,h,d,...rest);
  const vessel=(n,x,y,z,d,h,c)=>o('az'+n,x,y,z,d,h,d,c,china,0,44);
  function mark(name,x,z,y){f.mark(name,x,z,U+y);}
  function drape(x,z,y,w,h,C,edge){
    o('azFolds',x,y,z,w,h,.118,C,linen);
    o('azHem',x,y,z,w,h,.118,edge,linen);
  }
  function tap(x,y,z,a=0,h=.325){
    o('azHomeTap',x,y,z,.229,h,.237,pewter,metal,a);
    const X=x-.099*sin(a),Z=z-.099*cos(a);
    cylinder(X,y,Z,.051,.109,steel);
    b(X,y+.105,Z,.106,.021,.036,bronze,brass,a);
  }
  function wallTile(x,y,z,w,a=0,C=azur,T=saffron){
    b(x,y,z,w,.999*w,.018,shell,china,a);
    for(const [mesh,c] of [['azWall',C],['azBud',T]])
      o(mesh,x+.009*sin(a),y,z+.009*cos(a),w,w,.003,c,china,a,55);
  }
  function globe(x,y,z,d){
    cylinder(x,y+d*.94,z,.014,2.978-y-d*.94,iron);
    cylinder(x,2.961,z,.149,.039,bronze,brass);
    cylinder(x,y+d*.954,z,d*.279,.077,bronze,brass);
    o('azGlobe',x,y,z,d,d,d,[.978,.765,.514],china);
  }
  return {o,b,cylinder,soft,vessel,mark,drape,tap,wallTile,globe};
}

function partitions(K,{b,drape,cylinder}){
  const z=-1.149;
  // Both door leaves run on the bedroom/bath side, stowed against the
  // wall. The core extends to the rear pier between the two windows.
  b(3.611,0,-2.874,.112,2.999,3.33,shell,plaster);
  for(const [x,X] of [[1.321,2.372],[3.418,5.953],[7.082,7.917]]){
    b((x+X)/2,0,z,X-x,2.999,.12,shell,plaster);
    b((x+X)/2,.002,z+.066,X-x-.009,.134,.025,biscuit);
    b((x+X)/2,.003,z-.066,X-x-.009,.13,.025,biscuit);
  }
  for(const [x,X] of [[2.372,3.418],[5.953,7.082]]){
    const d=X-x;
    b(x+d/2,2.316,z,d,.683,.12,shell,plaster);
    for(const u of [x,X])b(u,0,z,.076,2.321,.164,shade(jade,.8));
    b(x+d/2,2.294,z,d+.151,.092,.178,jade);
    b(x+.043,2.35,z-.12,2*d+.091,.083,.066,walnut);
    b(x-d/2+.047,.021,z-.12,d-.012,2.31,.059,jade);
    for(const H of [.147,1.129]){
      b(x-d/2+.047,H,z-.152,d-.111,H<1?.872:1.065,.017,shade(jade,1.32));
      b(x-d/2+.047,H+.047,z-.164,d-.212,H<1?.785:.97,.014,jade);
    }
    b(x-.032,.89,z-.175,.035,.22,.048,bronze,brass);
  }
  // Painted cornice on each long wall and pair of rear doors.
  for(const x of [1.347,7.892])b(x,2.842,0,.052,.144,9.069,shell,plaster);
  for(const Z of [z+.095,z-.094])b(4.621,2.844,Z,6.538,.138,.074,shell,plaster);
  for(const u of [2.63,4.7,6.78]){
    b(u,2.742,4.388,2.014,.03,.03,bronze,brass);
    for(const x of [u-.848,u+.848]){
      drape(x,4.399,u===4.7?.804:.097,.321,u===4.7?1.951:2.658,shell,ochre);
      for(const q of [-1,1])b(x+q*.09,2.736,4.391,.029,.065,.027,bronze,brass);
    }
  }
  b(5.782,2.746,-4.412,4.043,.026,.024,bronze,brass);
  for(const x of [3.974,5.595,5.88,7.567])drape(x,-4.401,.167,.248,2.59,biscuit,rose);
}

function drawingBoard(K,{o,b,cylinder,soft,vessel,mark,wallTile}){
  // Workshop trestles and beech top. One uninterrupted sightline through
  // the middle window is left between the monitor and the pigment board.
  for(const x of [3.488,5.901]){
    for(const z of [3.751,4.33])b(x,.001,z,.086,.686,.085,jade);
    b(x,.084,4.044,.07,.083,.608,jade);
    b(x,.676,4.044,.133,.052,.677,walnut);
  }
  b(4.7,.616,4.295,2.402,.118,.061,walnut);
  b(4.7,.712,4.044,2.686,.053,.756,maple);
  b(4.7,.716,3.664,2.672,.012,.008,bronze,brass);
  b(5.695,.476,4.043,.515,.226,.603,honey);
  for(let j=0;j<2;j++){
    b(5.694,.488+.106*j,3.728,.489,.096,.058,jade);
    b(5.694,.528+.106*j,3.689,.128,.016,.031,bronze,brass);
  }
  // The pivot stays fixed to the desk. In display coordinates the face
  // is +z. The preview is a small original tile alignment study.
  const A=PI+.547,at=(u,v)=>[5.309+u*cos(A)+v*sin(A),4.105-u*sin(A)+v*cos(A)];
  function panel(u,h,v,w,d,t,C,m=metal){
    const [x,z]=at(u,v);
    b(x,h,z,w,d,t,C,m,A,44);
  }
  panel(0,.765,-.028,.284,.024,.203,steel);
  panel(0,.782,-.049,.049,.423,.062,iron);
  panel(0,.934,0,.806,.46,.049,iron);
  panel(0,.959,.027,.769,.414,.011,[.023,.092,.108],metal);
  panel(0,.974,.035,.758,.027,.007,steel);
  panel(0,1.333,.035,.756,.031,.008,lake);
  panel(-.242,1.346,.04,.189,.009,.004,[.672,.904,.911],china);
  panel(.303,1.346,.04,.083,.009,.004,[.396,.724,.52],china);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const [x,z]=at(.063+(i-1)*.15,.036);
    wallTile(x,1.012+j*.154,z,.146,A,i===2&&j===0?pool:azur,i===2&&j===0?rose:ochre);
  }
  for(let j=0;j<6;j++){
    panel(-.324,1.026+j*.048,.034,.061,.032,.006,[pool,iris,shell,celadon,saffron,coral][j],china);
    panel(-.232,1.034+j*.048,.034,.04+.058*(.5+.5*sin(j)),.011,.006,mist,china);
  }
  panel(.335,.946,.026,.021,.006,.009,[.24,.94,.58],china);
  // Compact physical controls and blue cloth palm rest.
  b(4.756,.765,3.912,.893,.006,.425,lake,linen);
  b(4.709,.771,3.876,.351,.023,.143,iron,metal);
  o('azKeys',4.71,.794,3.882,1,1,1,porcelain,metal,0,23);
  soft(4.706,.774,3.758,.338,.027,.065,celadon,linen);
  for(const [x,z,q] of [[4.411,3.855,1],[5.023,3.866,-1]]){
    b(x,.771,z,.157,.032,.203,night,metal);
    cylinder(x,.803,z,.105,.012,steel);
    o('azGrip',x,.815,z,.097,.052,.097,iron,metal);
    o('azKnob',x,.857,z,.063,.089,.083,iron,metal,q*.398);
    cylinder(x,.944,z,.021,.006,q>0?saffron:coral,china);
    for(let m=0;m<3;m++)cylinder(x+.034*(m-1),.803,z+.071,.021,.012,m===0?coral:pool);
  }
  // A wet brush at rest across a notched bar. Glaze and slip bowls sit
  // separately from the keys, in a cork-lined removable tray.
  b(3.876,.765,4.02,.792,.019,.619,umber);
  b(3.876,.784,4.02,.781,.005,.609,biscuit,linen);
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const x=3.873+.148*j,z=3.863+.148*k,w=.145;
    b(x,.789,z,w,.011,w,shell,china);
    o('azBloom',x,.801,z,w,.002,w,j===1&&k===1?mist:azur,china);
    if(j!==1||!k)o('azSepal',x,.801,z,w,.002,w,j?jade:saffron,china);
  }
  for(let i=0;i<5;i++){
    const x=3.696+i*.114;
    vessel('Bowl',x,.789,4.218,.097,.053,[shell,pool,paper,porcelain,porcelain][i]);
    cylinder(x,.824,4.218,.075,.004,[azur,saffron,lake,coral,celadon][i],china);
  }
  for(let j=0;j<4;j++)b(3.649,.79+.013*j,3.893,.143,.012,.143,j===3?shell:biscuit,china,.033*sin(j));
  for(let j=0;j<2;j++){
    b(3.907,.789,4.122+j*.031,.309,.012,.009,j?jade:walnut);
    b(4.072,.79,4.122+j*.031,.045,.013,.012,bronze,brass);
    b(4.1,.792,4.122+j*.031,.027,.007,.008,j?saffron:azur,china);
  }
  for(const x of [3.656,4.183]){
    vessel('Jar',x,.791,4.045,.081,.128,x>4?azur:rose);
    for(let k=0;k<4;k++){
      const u=x+.006*sin(k*1.72),v=4.045+.006*cos(k*1.72),h=.977+k*.028;
      cylinder(u,.899,v,.007,h-.899,k%2?honey:fig,wood,21);
      cylinder(u,h,v,.009,.037,bronze,brass,21);
      cylinder(u,h+.037,v,.011,.024,k%3?umber:azur,linen,21);
    }
  }
  // Brass goose-neck task lamp and book of paper transfers.
  cylinder(3.411,.765,4.264,.14,.027,jade);
  o('azBend',3.411,.78,4.264,.398,.651,.414,bronze,brass,2.212);
  o('inShade',3.713,1.196,4.042,.253,.168,.253,jade,metal);
  cylinder(3.713,1.181,4.042,.241,.015,bronze,brass);
  cylinder(3.713,1.174,4.042,.192,.011,[.979,.748,.454],china);
  for(const [k,C] of [fig,night,paper].entries()){
    b(5.778,.766+k*.039,3.955,.331,.039,.248,C,linen,-.084+k*.087);
    b(5.778,.771+k*.039,3.953,.319,.026,.253,biscuit,linen,-.084+k*.087);
  }
  b(5.788,.884,3.951,.182,.006,.138,coral,linen,.091);
  K.mug(5.743,U+.765,4.271,celadon);
  // Bentwood chair. Keep its lumbar rail behind the camera near plane.
  const X=4.68;
  for(const q of [-1,1])for(const r of [-1,1]){
    const x=X+.199*q,z=3.266+.197*r;
    cylinder(x,0,z,.036,r<0?.901:.433,walnut,wood);
    cylinder(x,.011,z,.039,.053,bronze,brass);
  }
  soft(X,.394,3.27,.527,.057,.517,walnut);
  soft(X,.438,3.282,.495,.075,.488,rose,linen);
  soft(X,.681,3.038,.529,.257,.069,walnut);
  o('azReeds',X,.702,2.998,.428,.19,.017,maple);
  soft(X,.721,3.089,.468,.185,.073,coral,linen);
  mark('tile operator chair',X,3.262,.507);
  mark('tile console',5.297,4.11,1.122);
  mark('glaze samples',3.961,3.89,.801);
}

function salon(K,{o,b,cylinder,soft,vessel,mark,globe}){
  // A low coral sofa, three seats within a single walnut plinth. Separate
  // faces and loose bolster cushions catch light from the lane.
  for(const x of [7.043,7.71])for(const z of [.105,2.261])
    cylinder(x,.001,z,.071,.223,walnut,wood);
  b(7.389,.178,1.184,.848,.084,2.292,walnut);
  soft(7.374,.245,1.184,.898,.164,2.356,shade(coral,.718),linen);
  for(let j=0;j<3;j++){
    const z=.501+j*.682;
    soft(7.268,.326,z,.794,.182,.691,shade(coral,.958+.066*cos(j)),linen);
    soft(7.671,.363,z,.303,.666,.713,coral,linen,-.018+.023*sin(j));
    for(const v of [-.084,.084])o('disc',7.519,.766,z+v,.024,.024,.012,shade(coral,.544),linen,-R,33);
  }
  for(const z of [.051,2.312])soft(7.367,.298,z,.918,.414,.224,shade(coral,.904),linen);
  for(const [z,h,C,a] of [[.443,.512,azur,.242],[.781,.381,saffron,-.093],[1.925,.476,celadon,-.248]]){
    soft(7.365,.47,z,.228,h,.48,C,linen,a);
    for(const t of [-.064,.064])o('disc',7.25-t*sin(a),.471+h*.45,z+t*cos(a),.054,.054,.015,paper,linen,-R+a,28);
  }
  // Low walnut book stand beside the sofa; the high shelf holds a
  // sample frame from the studio, still in its veneer presentation box.
  b(7.63,0,3.489,.415,.097,1.612,walnut);
  for(const h of [.086,.428,.783])b(7.634,h,3.489,.497,.045,1.703,maple);
  for(const z of [2.657,3.562,4.304])b(7.635,.108,z,.491,.687,.041,honey);
  for(let i=0;i<13;i++){
    const z=2.768+.059*i;
    b(7.563,.473,z,.262,.247+.042*cos(i),.054,[jade,ochre,rose,night,shell][i%5],linen);
    b(7.429,.529,z,.008,.036,.04,paper,linen,0,27);
  }
  for(let i=0;i<4;i++)b(7.628,.131+.054*i,3.696,.35,.054,.366,[night,iris,saffron,rose][i],linen,.072*i);
  for(const z of [3.781,4.096]){
    b(7.615,.474,z,.412,.227,.29,biscuit,linen);
    b(7.406,.59,z,.019,.048,.114,walnut);
  }
  K.plant(7.557,U+.828,3.778,.48,jade);
  K.print(7.856,U+1.202,.668,.847,1.072,coral,-R,0);
  K.print(7.856,U+1.12,1.697,.836,.851,jade,-R,1);
  K.print(7.856,U+1.45,2.55,.542,1.129,ochre,-R,2);
  // Hand-tufted rug and a kidney-shaped pair of nesting tea tables.
  b(6.319,.001,1.334,2.471,.011,2.826,shell,linen);
  for(const [i,C] of [rose,ochre,night,celadon,coral].entries())
    o('azWool'+i,6.322,.013,1.329,2.389,.008,2.711,C,linen);
  for(const [x,z,H,d,C] of [[6.063,.913,.369,.89,fig],[6.219,1.548,.446,.83,maple]]){
    cylinder(x,.018,z,d*.363,H-.044,walnut,wood);
    cylinder(x,H-.071,z,d*.471,.036,bronze,brass);
    cylinder(x,H-.05,z,d,.05,C,wood);
  }
  for(let i=0;i<2;i++){
    b(6.092,.369+i*.037,.777,.314,.038,.234,i?pool:jade,linen,-.049+i*.227);
    b(6.093,.376+i*.037,.776,.32,.022,.226,paper,linen,-.049+i*.227);
  }
  b(6.078,.446,.768,.131,.006,.091,coral,linen,.178);
  K.mug(6.258,U+.369,1.006,shell);
  vessel('Jar',6.128,.446,1.571,.223,.221,iris);
  for(let i=0;i<7;i++){
    const a=i*2.39,r=i===0?0:.025,x=6.128+r*sin(a),z=1.571+r*cos(a);
    const H=.793+.069*cos(i*1.89);
    cylinder(x,.63,z,.008,H-.63,jade,metal,26);
    o('inBlade',x+.06*sin(a),H-.116,z+.06*cos(a),.079,.128,.174,shade(jade,1.38),linen,a,34);
    o('azGlobe',x+.016*sin(a),H-.027,z+.016*cos(a),.083,.081,.089,[rose,coral,saffron,paper][i%4],linen,0,29);
  }
  globe(6.118,1.978,1.132,.518);
  globe(6.481,2.207,1.614,.346);
  mark('living tea table',6.219,1.548,.446);
  mark('coral sofa',7.25,1.18,.507);
}

function kitchen(K,{o,b,cylinder,soft,vessel,tap,globe,mark}){
  // Cooking and wash lines face the day room, back against the blind
  // party wall. Open shelves hold dishes. Refrigeration ends the run.
  b(1.619,.001,.121,.498,.102,2.291,iron);
  b(1.608,.101,.121,.568,.65,2.335,jade);
  for(let i=0;i<4;i++){
    const Z=-.751+i*.582;
    b(1.901,.101,Z,.06,.752,.575,jade);
    b(1.94,.127,Z,.027,.691,.521,shade(jade,.868));
    cylinder(1.972,.739,Z+(i%2?-.177:.177),.049,.037,bronze,brass);
    b(1.953,.745,Z+(i%2?-.177:.177),.041,.022,.029,bronze,brass);
  }
  // Real opening and drain. Four lioz lengths form the sink rim.
  b(1.652,.874,-.859,.633,.056,.3928,lioz,stone);
  b(1.652,.874,.57,.633,.056,1.4828,lioz,stone);
  for(const x of [1.408,1.894])b(x,.874,-.417,.147,.056,.491,lioz,stone);
  b(1.651,.752,-.417,.34,.026,.493,pewter,metal);
  for(const x of [1.495,1.806])b(x,.77,-.417,.028,.153,.492,pewter,metal);
  for(const z of [-.648,-.187])b(1.649,.77,z,.315,.151,.028,pewter,metal);
  cylinder(1.646,.779,-.442,.065,.006,steel);
  tap(1.501,.932,-.42,R);
  for(const z of [-.932,-.82])K.bottle(1.498,U+.93,z,z<-.9?jade:pool,.773);
  b(1.651,.931,.772,.506,.014,.785,iron,china);
  for(const z of [.571,.944]){
    cylinder(1.609,.946,z,.308,.012,steel);
    cylinder(1.609,.958,z,.27,.009,iron);
  }
  for(let i=0;i<4;i++)cylinder(1.847,.944,.481+i*.138,.048,.031,pewter);
  vessel('Bowl',1.622,.967,.58,.284,.149,coral);
  cylinder(1.62,1.111,.58,.262,.028,walnut,wood);
  cylinder(1.62,1.135,.58,.057,.047,bronze,brass);
  b(1.633,1.055,.389,.053,.047,.208,walnut);
  b(1.599,.926,.154,.34,.03,.321,maple);
  for(const [x,z,C] of [[1.53,.119,lemon],[1.61,.223,coral],[1.664,.1,ochre]])
    o('azGlobe',x,.956,z,.105,.108,.097,C,china);
  b(1.338,.931,.115,.03,.593,2.358,shell,tile);
  b(1.353,1.49,.114,.029,.039,2.357,azur,china);
  b(1.453,1.531,.09,.266,.044,2.304,porcelain);
  for(const y of [1.911,2.291])b(1.453,y,-.268,.266,.044,1.588,porcelain);
  for(let i=0;i<5;i++)vessel('Bowl',1.48,1.575+i*.033,-.719,.219,.08,i<3?iris:paper);
  for(let i=0;i<4;i++){
    K.mug(1.433,U+1.575,-.348+i*.156,[shell,iris,rose,jade][i]);
    vessel('Jar',1.459,1.955,-.802+i*.259,.172,.185+.058*sin(i*2.91),[saffron,jade,shell,iris][i]);
  }
  for(const z of [.198,.343,.47])K.bottle(1.441,U+1.955,z,shade(jade,.89+z*.273),.83);
  b(1.628,1.694,.798,.539,.083,.819,steel,metal);
  b(1.428,1.766,.832,.194,1.085,.401,steel,metal);
  b(1.873,1.683,.801,.024,.038,.711,bronze,brass);
  o('disc',1.353,2.349,-.258,.472,.472,.055,maple,wood,R);
  b(1.381,2.578,-.199,.022,.018,.128,iron);
  b(1.384,2.498,-.257,.022,.104,.016,iron);
  b(1.639,0,1.644,.572,.071,.545,iron);
  b(1.626,.068,1.644,.595,1.957,.598,shell,metal);
  for(const [y,h] of [[.081,.578],[.675,1.336]]){
    soft(1.961,y,1.645,.095,h,.605,pool,metal);
    b(2.014,y+h-.324,1.442,.047,.287,.041,bronze,brass);
  }
  for(let i=0;i<3;i++)b(2.014,1.184+i*.209,1.684+.074*sin(3*i+1),.018,.147,.107,[saffron,paper,coral][i],linen);
  // An oak café table and two chairs beside the cooking line.
  cylinder(3.889,0,.585,.571,.043,jade);
  cylinder(3.889,.041,.585,.128,.688,bronze,brass);
  cylinder(3.889,.708,.585,1.136,.061,maple,wood);
  for(const q of [-1,1]){
    const z=.585+.736*q;
    for(const r of [-1,1])for(const j of [-1,1])
      cylinder(3.889+.169*r,0,z+.166*j,.041,j===q?.847:.438,jade,wood);
    soft(3.889,.418,z,.438,.078,.449,biscuit,linen);
    soft(3.889,.633,z+.191*q,.455,.247,.059,jade);
    cylinder(3.889,.769,.585+.379*q,.293,.024,iris,china);
    cylinder(3.889,.792,.585+.379*q,.253,.006,shell,china);
    b(4.082,.77,.585+.365*q,.094,.011,.204,rose,linen);
  }
  K.mug(3.628,U+.769,.841,pool);
  vessel('Jar',3.983,.769,.561,.131,.253,jade);
  globe(3.892,1.704,.588,.346);
  K.print(4.572,U+1.045,-1.031,1.548,1.044,rose,0,2);
  mark('cooking sink',1.647,-.42,.811);
  mark('breakfast table',3.889,.584,.769);
}

function bedroom(K,{o,b,soft,cylinder,mark,vessel}){
  // A fabric headboard, two reading lamps and a full double turned
  // across the view. Wardrobe doors slide without entering the footway.
  const z=-2.899;
  b(3.736,.039,z,.123,.947,1.748,walnut);
  for(let i=0;i<7;i++)
    soft(3.834,.117,z-.747+i*.249,.181,1.01,.263,shade(ochre,.956+.056*cos(i*.984)),linen);
  for(const x of [3.967,5.605])for(const q of [-1,1])cylinder(x,0,z+.691*q,.078,.232,walnut,wood);
  b(4.844,.182,z,2.024,.17,1.584,walnut);
  soft(4.863,.311,z,2.043,.231,1.579,shell,linen);
  soft(4.963,.49,z,1.902,.096,1.613,pool,linen);
  for(const q of [-1,1]){
    const Z=z+.366*q;
    soft(4.144,.553,Z,.484,.162,.698,shell,linen,-.058*q);
    soft(4.108,.668,Z,.362,.277,.663,shade(rose,1.169),linen,-.07*q);
    soft(4.293,.617,z+.256*q,.209,.255,.395,shade(jade,1.19),linen,-.073*q);
    const v=z+1.144*q;
    b(4.073,0,v,.318,.308,.379,walnut);
    b(4.073,.276,v,.426,.208,.477,honey);
    b(4.294,.308,v,.048,.143,.445,maple);
    b(4.332,.373,v,.037,.024,.091,bronze,brass);
    b(4.073,.484,v,.499,.026,.497,lioz,stone);
    vessel('Jar',4.011,.511,v,.194,.247,jade);
    cylinder(4.011,.744,v,.032,.096,bronze,brass);
    o('inShade',4.011,.812,v,.326,.215,.326,shell,linen);
    cylinder(4.011,.81,v,.328,.021,rose,linen);
    b(4.196,.511,v-.092*q,.18,.035,.243,q>0?fig:night,linen,.094*q);
  }
  o('azDuvet',5.12,.289,z,1.568,.408,1.623,azur,linen);
  o('azStripe',5.12,.289,z,1.568,.408,1.623,shade(iris,1.316),linen);
  soft(4.494,.599,z,.183,.128,1.596,pool,linen);
  b(5.686,.001,-2.806,2.01,.009,2.729,biscuit,linen);
  for(const q of [-1,1])b(6.457+q*.095,.011,-2.806,.041,.004,2.689,jade,linen);
  azulPanel(K,3.669,U+1.269,z,1.327,1.327,R);
  b(7.632,0,-2.532,.538,.084,2.039,walnut);
  b(7.638,.071,-2.521,.534,2.604,2.124,maple);
  for(let j=0;j<3;j++){
    const V=-3.225+j*.702;
    b(7.327,.107,V,.098,2.501,.691,j===1?biscuit:shell);
    o('azReeds',7.258,1.997,V,.598,.541,.044,shade(jade,1.241),wood,-R);
    b(7.246,.951,V+.231,.093,.208,.027,bronze,brass);
    for(const Z of [V-.287,V+.287])b(7.271,.181,Z,.025,1.682,.027,biscuit);
  }

  mark('blue bedroom',4.753,z,.681);
}

function bath(K,{o,b,cylinder,soft,vessel,mark,tap,drape,wallTile}){
  // Rear daylight, common water wall with the kitchen. The drain and
  // shower controls sit inside a raised threshold. No opaque glass slab.
  b(2.441,.001,-2.869,2.218,.019,3.297,lioz,tile);
  b(1.345,.021,-2.87,.048,1.35,3.294,shade(celadon,1.16),tile);
  b(3.532,.021,-2.87,.045,1.35,3.294,shade(celadon,1.16),tile);
  b(2.44,.021,-4.516,2.158,.832,.027,celadon,tile);
  for(const x of [1.368,3.519])b(x,1.371,-2.864,.073,.043,3.299,jade,china);
  b(2.449,.021,-4.021,2.159,.058,.961,shell,china);
  b(2.446,.079,-3.582,2.151,.036,.063,lioz,stone);
  b(2.451,.08,-4.343,.832,.012,.091,steel,metal);
  for(let i=0;i<12;i++)b(2.068+i*.069,.092,-4.343,.042,.004,.034,iron,metal,0,23);
  b(2.438,2.326,-3.552,2.224,.03,.03,bronze,brass);
  drape(1.824,-3.586,.17,.871,2.172,shell,lake);
  for(let j=0;j<7;j++)b(1.521+j*.109,2.302,-3.559,.024,.077,.067,bronze,brass);
  cylinder(3.405,.842,-4.031,.029,1.339,pewter);
  b(3.233,2.149,-4.031,.374,.032,.04,pewter,metal);
  cylinder(3.061,2.093,-4.031,.22,.069,steel);
  b(3.444,.981,-4.031,.153,.065,.329,pewter,metal);
  b(3.453,1.898,-4.03,.166,.024,.071,steel,metal);
  // A stepped oak vanity with a deck-mounted earthenware basin and a
  // round, flanged looking glass. Bottles stand on the dry end.
  b(1.616,.218,-2.419,.461,.513,1.136,walnut);
  b(1.619,.722,-2.419,.533,.058,1.214,lioz,stone);
  for(const z of [-2.691,-2.146]){
    b(1.859,.245,z,.039,.435,.518,jade);
    b(1.886,.612,z,.037,.029,.154,bronze,brass);
  }
  o('azBasin',1.677,.781,-2.432,.377,.154,.494,porcelain,china);
  cylinder(1.675,.81,-2.432,.04,.01,steel);
  tap(1.529,.781,-2.432,R,.356);
  K.bottle(1.589,U+.78,-2.837,iris,.672);
  vessel('Jar',1.697,.781,-1.984,.109,.149,rose);
  o('disc',1.382,1.088,-2.438,.919,.919,.071,bronze,brass,R);
  o('disc',1.422,1.12,-2.438,.854,.854,.038,shade(mist,1.36),metal,R);
  for(const z of [-2.966,-1.91]){
    b(1.409,1.629,z,.166,.057,.057,bronze,brass);
    o('azGlobe',1.495,1.564,z,.197,.194,.194,shell,china);
  }
  b(3.404,.116,-2.893,.201,.776,.522,shell,china);
  b(3.282,.733,-2.893,.057,.111,.181,pewter,metal);
  o('azLoo',3.118,.021,-2.893,.399,.373,.52,porcelain,china,-R);
  o('azRing',3.116,.392,-2.893,.422,.045,.529,porcelain,china,-R);
  b(3.396,1.498,-2.887,.307,.048,1.008,maple);
  for(let i=0;i<3;i++)soft(3.353,1.546+i*.063,-2.693,.221,.075,.317,i?paper:rose,linen);
  K.plant(3.367,U+1.546,-3.159,.217,iris);
  b(3.417,.94,-1.924,.04,.038,.601,bronze,brass);
  for(const z of [-2.183,-1.66])b(3.475,.945,z,.116,.033,.033,bronze,brass);
  soft(3.395,.453,-1.905,.098,.545,.329,saffron,linen);
  b(3.343,.527,-1.905,.015,.031,.317,shell,linen);
  for(let j=0;j<3;j++)wallTile(3.545,1.509,-2.121+.204*j,.2,-R,azur,ochre);
  mark('wash basin',1.68,-2.43,.883);
  mark('shower drain',2.44,-4.343,.09);
}

export function azulFlat(K,f){
  prototypes();
  const A=fittings(K,f);
  partitions(K,A);
  drawingBoard(K,A);
  salon(K,A);
  kitchen(K,A);
  bedroom(K,A);
  bath(K,A);
  return {
    path:[[1.32,3.05],[2.42,3.05],[4.68,2.54]],
    views:{
      azuldesk:[4.68,2.54,U+1.572,180,22,69,'Studio · lane window'],
      azulseat:[4.68,3.25,U+1.266,180,15,74,'Studio · seated'],
      azulblue:[4.12,3.105,U+1.192,160,19,62,'Studio · cobalt washes'],
      azulroom:[3.013,2.714,U+1.473,-63,8,74,'Living room · wool and terracotta'],
      azulbrew:[5.219,1.645,U+1.521,69,10,72,'Kitchen · morning light'],
      azulbed:[6.616,-1.796,U+1.491,68,10,74,'Bedroom · indigo linen'],
      azulbath:[2.773,-1.673,U+1.481,16,13,86,'Bathroom · lioz stone']
    }
  }
}
