// Civilian Rescue 4. The freestanding drying island and catch shelves follow
// Plas Gwynant, the open kit bays and boot line Exmouth's lifeboat station.
// https://www.sandwellresidentials.co.uk/our-centres/plas-gwynant-outdoor-education-centre/
// https://rnli.org/magazine/magazine-featured-list/2014/december/home-and-dry-sustainable-station-heating
// Diagonal entry zip, wrist seals & reinforced lower half from a swiftwater suit
// https://www.diverightinscuba.com/swiftwater-drysuit-19216.html
// Sizes are estimates in metres. Front faces +v, the west rack faces +x.
import {lay,MESH} from '../meshes.js';
import {tube,skin,quad,box} from './under-base.js';
import {wood,metal,linen,steel,shade,honey,walnut,ink,mist,paper} from './room-kit.js';

const {PI,cos,sin}=Math,west=PI/2,east=-west,
  soot=[.012,.016,.019],charcoal=[.031,.044,.049],graphite=[.073,.091,.093],
  slate=[.038,.09,.101],juniper=[.044,.174,.156],frost=[.689,.749,.68],
  nickel=[.363,.425,.427],navy=[.028,.067,.105],oxide=[.569,.036,.015],
  flame=[.931,.157,.014],sun=[.987,.488,.025],tape=[.813,.874,.713];

function shapes(){
  if(MESH.inReadyShell)return;
  const shell=[],seals=[],flash=[],zip=[],wire=[],boot=[],toe=[],helmet=[],brim=[],strap=[];
  // Centre, radii, height, fold. An empty shell flattens at the hem, the
  // shoulders flare around a hanger and the sleeves curl toward the hips.
  const loft=(out,p,n=12)=>{
    const G=p.map(([x,z,w,d,y,k=0])=>Array.from({length:n},(_,i)=>{
      const a=i*PI*2/n;
      return [x+w*sin(a)+.37*k*sin(a*5+2*y),
        y+k*(.65*cos(a*2+5*y)+.35*sin(a*3+y)),z+d*cos(a)+k*sin(5*a-y*3)];
    }));
    // Close neck and boot openings with a separate inward-facing skin.
    const cap=p.findIndex((v,i)=>i>0&&v[4]<p[i-1][4]);
    const C=p.map(([x,z,,,y])=>[x,y,z]);
    if(cap<0)skin(out,G,C);
    else {
      skin(out,G.slice(0,cap),C.slice(0,cap));
      const lining=[];
      skin(lining,G.slice(cap-1),C.slice(cap-1));
      for(const {P,N} of lining)out.push({P:P.reverse(),N:N.reverse().map(v=>v.map(k=>-k))});
    }
  };
  loft(shell,[[0,0,.155,.057,.964,.009],[.007,.004,.196,.081,.991,.015],[-.006,.003,.174,.069,1.017,.016],
    [-.016,.004,.19,.078,1.08,.014],[.001,0,.169,.073,1.119,.008],[.007,0,.182,.079,1.203,.014],
    [-.009,-.002,.174,.079,1.239,.009],[-.006,0,.199,.094,1.319,.01],[.002,.007,.185,.092,1.371,.014],
    [0,.006,.21,.107,1.481,.007],[0,0,.221,.093,1.537,.005],[0,0,.205,.071,1.577],[0,0,.103,.064,1.614],[0,0,.06,.05,1.633]],18);
  loft(seals,[[0,0,.086,.064,1.597],[0,0,.111,.078,1.615],[0,0,.107,.078,1.652],
    [0,0,.086,.058,1.673],[0,0,.065,.046,1.669],[0,0,.001,.001,1.621]],16);
  loft(seals,[[0,0,.117,.053,.837],[0,0,.183,.069,.899,.008],[0,0,.191,.079,.971,.008],
    [0,0,.181,.068,1.003,.008]],16);
  const folds=new Set();
  for(const s of [-1,1]){
    const arm=(out,p,n=10)=>{
      const start=out.length;
      loft(out,p.map(([x,z,w,d,y,k])=>{
      // Let the loose left cuff sit lower and fold into the jacket.
      const drop=s===-1&&p[0][4]>=.85?Math.max(0,1.48-y):0;
      return [(x-.093*drop)*s,z*s-.041*drop,w,d,y-.067*drop,k];
      }),n);
      if(s===1&&p[0][4]>.84)for(const face of out.slice(start))folds.add(face);
    };
    arm(shell,[[.247,.05,.048,.045,.968],[.25,.052,.065,.056,1.019,.009],[.247,.061,.057,.056,1.086,.011],
      [.262,.05,.063,.064,1.156,.012],[.267,.031,.077,.065,1.205,.014],[.259,.016,.064,.061,1.243,.009],
      [.25,0,.077,.084,1.262,.012],[.244,0,.065,.078,1.317,.009],[.25,-.001,.069,.079,1.387,.008],
      [.235,0,.083,.082,1.472,.008],[.219,0,.079,.079,1.521],[.202,0,.045,.059,1.573],[.179,0,.01,.02,1.582]]);
    arm(seals,[[.244,.04,.004,.004,.85],[.244,.04,.037,.031,.85],[.246,.045,.04,.032,.891],
      [.247,.048,.055,.049,.901],[.249,.051,.061,.055,.983],[.25,.05,.046,.044,1.009]]);
    arm(flash,[[.247,.047,.061,.054,.913],[.248,.049,.062,.058,.957]]);
    // Wrinkles sit above the integrated ankle seal. Detached rubber
    // overshoes go on the tray below rather than on the hanging legs.
    arm(seals,[[.102,.018,.002,.002,.16],[.102,.018,.044,.023,.174],[.114,.013,.048,.032,.232],
      [.117,.008,.063,.048,.263,.009],[.117,.007,.068,.059,.373],[.109,.019,.077,.067,.439,.011],
      [.112,.02,.065,.061,.481,.007],[.112,.012,.078,.065,.531,.009],[.122,.014,.074,.06,.554,.007],
      [.108,.008,.09,.069,.607,.012],[.1,.002,.077,.068,.643,.007],[.099,.006,.085,.069,.733,.008],
      [.091,.002,.088,.064,.807,.013],[.086,0,.095,.071,.934,.009],[.087,0,.07,.063,.978]]);
    arm(flash,[[.117,.008,.068,.056,.295],[.117,.008,.071,.061,.339]]);
    arm(zip,[[.111,.034,.067,.05,.445],[.114,.039,.07,.054,.46],[.111,.043,.077,.059,.535],[.107,.037,.071,.056,.589],[.105,.03,.069,.054,.605]]);
    arm(flash,[[.246,0,.081,.089,1.41],[.239,0,.086,.089,1.449]]);
    // Rear shoulder tape and two sewn bars on the storage pocket.
    const at=(x,y,z)=>[s*x,y,z];
    quad(flash,[at(.019,1.417,-.103),at(.143,1.418,-.08),at(.143,1.452,-.087),at(.019,1.456,-.106)],[0,0,-1]);
    box(zip,s*.102-.051,.689,.043,s*.102+.051,.823,.084);
    box(flash,s*.102-.038,.788,.085,s*.102+.038,.808,.088);
  }
  // A curved waterproof zip follows the rounded chest. The slider and
  // pull sit at the low end, where a hand can reach them in the next bay.
  const path=[[-.145,1.577,.06],[-.118,1.548,.093],[-.081,1.521,.108],[-.045,1.49,.122],
    [-.011,1.456,.124],[.026,1.418,.119],[.084,1.333,.105],[.122,1.256,.081],
    [.142,1.188,.078],[.148,1.089,.073]];
  const zEdge=([x,y,z],s)=>[x+.019*s,y+.012*s,z-.007*s*Math.sign(x)];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    quad(zip,[zEdge(a,-1),zEdge(b,-1),zEdge(b,1),zEdge(a,1)],[0,0,1]);
    for(const s of [-1,1]){
      const A=zEdge(a,s),B=zEdge(b,s);
      quad(zip,[A,B,[B[0],B[1],B[2]-.036],[A[0],A[1],A[2]-.036]],[s,0,0]);
    }
  }
  tube(wire,path.map(([x,y,z])=>[x,y,z+.004]),.004,5);
  box(wire,.135,1.071,.041,.163,1.119,.07);
  box(zip,.126,1.026,.068,.148,1.097,.083);
  box(zip,.082,1.433,.091,.154,1.491,.112);
  box(flash,.108,1.438,.113,.125,1.487,.117);
  box(flash,.091,1.454,.114,.142,1.472,.118);
  // Bent plate hangers in the open neck. End of the hook curls over a rail.
  const hanger=[];
  tube(hanger,[[0,1.735,0],[0,1.755,0],[0,1.779,.027],[0,1.803,.04],[0,1.828,.03],
    [0,1.839,0],[0,1.828,-.029],[0,1.806,-.039],[0,1.788,-.038]],.012,7);
  tube(hanger,[[-.24,1.538,0],[-.227,1.585,0],[-.018,1.729,0],[0,1.738,0],[.018,1.729,0],[.227,1.585,0],[.24,1.538,0]],.017,7);
  box(hanger,-.245,1.531,-.013,.245,1.559,.013);
  lay('inReadyHanger',hanger);
  // The second drying pose folds one loose sleeve across the front of
  // the shell, carrying its wrist tape, cuff and seam normals with it.
  function fold([x,y,z],angle,point){
    const a=cos(angle),b=sin(angle),X=x-(point ? .253 : 0),Y=y-(point ? 1.233 : 0);
    return [X*a-Y*b+(point ? .253 : 0),X*b+Y*a+(point ? 1.233 : 0),z];
  }
  for(const [id,F] of [['Shell',shell],['Seals',seals],['Tape',flash],['Zip',zip]]){
    lay('inReadyFold'+id,F.map(face=>{
      const {P,N}=face;
      if(!folds.has(face)){
        // An unevenly suspended shell twists below the thighs. Transform
        // the knee patches and both ankle bands with the same local frame.
        if(P.every(p=>p[1]>.676))return face;
        const twist=([x,y,z],t)=>{
          const a=cos(t),b=sin(t);
          return [a*x-b*z,y,b*x+a*z];
        };
        return {
          P:P.map(p=>{
            const t=Math.max(0,.676-p[1]);
            const [x,y,z]=twist(p,1.49*t);
            return [x+.19*t,y+.71*t*p[0],z];
          }),
          N:N.map((n,i)=>twist(n,1.49*Math.max(0,.676-P[i][1])))
        };
      }
      const amount=p=>Math.max(0,Math.min(1,(1.344-p[1])/.229));
      return {
        P:P.map(p=>{const t=amount(p),q=fold(p,-1.096*t,true);q[2]+=.158*t;return q;}),
        N:N.map((n,i)=>fold(n,-1.096*amount(P[i]),false))
      };
    }));
  }

  // Rubber pulls, asymmetric toe box, protective cap and separate lug sole.
  loft(boot,[[0,.046,.061,.135,.023],[0,.05,.071,.143,.053],[0,.055,.068,.135,.089],
    [0,.039,.064,.101,.115],[0,.001,.058,.073,.155],[0,0,.064,.074,.181],[0,0,.061,.069,.209],
    [0,0,.074,.081,.321],[0,0,.077,.083,.342],[0,0,.068,.074,.345],[0,0,.057,.064,.299],[0,0,.001,.002,.277]],12);
  loft(toe,[[0,.051,.001,.001,0],[0,.051,.073,.153,0],[0,.051,.075,.154,.038],
    [0,.051,.07,.15,.046]],12);
  loft(toe,[[0,.115,.052,.086,.039],[0,.119,.062,.08,.065],[0,.127,.049,.063,.096],[0,.104,.002,.003,.106]],10);
  for(const s of [-1,1])box(toe,s*.065-.009,.323,-.018,s*.065+.009,.373,.012);
  // Short-brimmed rescue helmet with a recessed shadow, transverse band,
  // raised brow and lamp mount. It can sit on a bench or face into a bay.
  loft(helmet,[[0,0,.132,.154,.015],[0,.009,.142,.176,.036],[0,.004,.137,.169,.069],
    [0,0,.131,.156,.106],[0,-.004,.119,.141,.149],[0,-.01,.095,.119,.178],
    [0,-.013,.062,.08,.199],[0,-.014,.0001,.0001,.211]],18);
  loft(brim,[[0,0,.001,.001,0],[0,0,.138,.167,.001],[0,.012,.149,.189,.02],[0,.01,.143,.181,.032]],16);
  loft(strap,[[0,.003,.139,.169,.076],[0,.003,.136,.165,.097]],16);
  box(brim,-.052,.051,.158,.052,.119,.186);
  box(strap,-.035,.068,.185,.035,.103,.19);
  for(const s of [-1,1]){
    box(brim,s*.131-.018,.019,-.037,s*.131+.018,.08,.053);
    // Fore-and-aft ventilation inserts follow the curve of the crown.
    for(let i=0;i<3;i++){
      const z=.037-.045*i,x=s*(.134-.006*i);
      quad(brim,[[x, .111,z],[x,.111,z+.017],[x-s*.012,.153,z+.016],[x-s*.012,.153,z]], [s,0,0]);
    }
  }
  // Gently rounded dry timber slat. Normalized to 1 x 1 x 1.
  const plank=[],grate=[];
  const edge=[[-.5,.186],[-.426,0],[.426,0],[.5,.186],[.5,.775],[.454,.931],[.341,1],[-.341,1],[-.454,.931],[-.5,.775]];
  skin(plank,[-.5,.5].map(z=>edge.map(([x,y])=>[x,y,z])),[[0,.5,-.5],[0,.5,.5]]);
  for(const z of [-.5,.5]){
    const end=edge.map(([x,y])=>[x,y,z]);
    for(let i=1;i<8;i+=2)quad(plank,[end[0],end[i],end[i+1],end[i+2]],[0,0,z]);
  }
  for(let i=0;i<=19;i++)box(grate,-.5,.004,i*.052-.5,.5,.481,i*.052-.49);
  for(let i=0;i<=5;i++)box(grate,i*.195-.496,.478,-.5,i*.195-.479,.997,.496);
  // The unbuckled helmet strap falls over the edge of a slatted bench.
  const chin=[];
  const fall=[[0,0,0],[.113,0,.04],[.194,.005,.137],[.225,.001,.154],[.235,-.032,.157],[.233,-.091,.123],
    [.241,-.122,.073],[.237,-.114,.022],[.235,-.031,-.018],[.23,.005,-.041],[.207,.008,-.048],[.105,0,-.038]];
  tube(chin,fall,.009,7);
  box(chin,.224,-.112,.029,.254,-.072,.068);
  for(const [id,faces] of Object.entries({Chin:chin,Shell:shell,Seals:seals,Tape:flash,Zip:zip,Hook:wire,
    Boot:boot,Toe:toe,Helm:helmet,Brim:brim,Beam:strap,Slat:plank,Grate:grate})){
    lay('inReady'+id,faces);
  }
}

export function readyRoom(K,f){
  shapes();
  const {emit,b,roll,pick,lit}=K;
  const part=(name,x,y,z,w,h,d,c,m=metal,r=0,dist=148)=>
    emit('inReady'+name,x,y,z,w,h,d,c,m,r,name==='Hanger'?.47:roll(),dist);
  const suit=(x,z,r,y,c,s,folded=false)=>{
    const drying=x>5,w=drying?.935:1,d=drying?.75:1;
    const pieces=[['Seals',charcoal,linen],['Shell',c,linen],['Zip',soot,metal],['Tape',tape,metal],['Hook',nickel,metal]];
    for(const [id,col,m] of pieces){
      const fold=folded&&id!=='Hook';
      part(fold?'Fold'+id:id,x,y-1.8*s,z,w,s,d,col,m,r);
    }
    part('Hanger',x,y-1.8*s,z,w,s,1,drying?sun:nickel,metal,r);
  };
  const pair=(x,y,z,a=west,c=soot)=>{
    for(const s of [-1,1]){
      const u=x+.091*s*cos(a)+.021*s*sin(a),v=z-.091*s*sin(a)+.021*s*cos(a),q=a+.117*s;
      part('Boot',u,y,v,1,1,1,c,metal,q);
      part('Toe',u,y,v,1,1,1,c===soot?graphite:soot,metal,q);
    }
  };
  const helm=(x,y,z,c,a)=>{
    part('Helm',x,y,z,1,1,1,c,metal,a);
    part('Brim',x,y,z,1,1,1,soot,metal,a);
    part('Beam',x,y,z,1,1,1,tape,metal,a);
  };
  // The local frame keeps details facing the same way as the cabinet.
  function face(x,z,a){
    return (u,y,v,W,H,D,c,m=metal)=>b(x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),W,H,D,c,m,a);
  }
  function tag(B,n,u,y,v,s,c){
    const glyph=['abcefg','cf','acdeg','acdfg','bcdf','abdfg','abdefg'][n];
    for(const [i,x,h,w,d] of [['a',0,.9,.533,.133],['b',-.25,.519,.116,.403],['c',.25,.519,.116,.403],
      ['d',0,.444,.532,.127],['e',-.25,.084,.116,.394],['f',.25,.084,.116,.394],['g',0,0,.53,.112]]){
      if(glyph.includes(i))B(u+x*s,y+h*s,v+(i==='a'||i==='d'||i==='g'?.001:0),w*s,d*s,.004,c);
    }
  }
  function bench(x,z,d,r=0){
    const B=face(x,z,r);
    for(let j=-2;j<=2;j++){
      part('Slat',x+.09*j*cos(r),.412,z-.09*j*sin(r),.081,.041,d,shade(honey,.85+.27*roll()),wood,r);
    }
    for(const j of [-1,0,1]){
      const v=j*(d/2-.23);
      B(0,.352,v,.415,.06,.083,slate);
      B(0,.013,v,.406,.069,.079,slate);
      for(const s of [-1,1]){
        B(s*.169,.082,v,.058,.27,.061,juniper);
        B(s*.169,0,v,.076,.013,.093,soot);
        B(s*.135,.327,v,.051,.026,.092,steel);
      }
    }
    B(0,.143,0,.074,.068,d-.395,slate);
    for(const s of [-1,1])B(.164*s,.157,0,.032,.031,d-.199,steel);
  }
  function bag(x,y,z,w,h,d,c,r=0){
    const B=face(x,z,r);
    B(0,y,0,w,h,d,c,linen);
    B(0,y+h,0,w+.011,.028,d+.015,shade(c,1.34),linen);
    for(const s of [-1,1]){
      B(w*.315*s,y+.007,0,.033,h+.011,d+.02,soot,linen);
      B(w*.315*s,y+h*.33,d*.5+.015,.049,.07,.017,steel);
    }
    B(0,y+h*.276,d*.5+.003,w*.283,h*.392,.007,paper,linen);
    B(0,y+h*.387,d*.5+.008,w*.194,.021,.004,graphite);
  }

  // Western lockers. Each bay has a private shoe tray forward of the
  // hanging drip line and an accessible cubby for head protection.
  const L=.836,C=.27;
  b(2.103,0,C,.556,.091,5.021,slate,metal);
  b(2.128,.091,C,.654,.048,5.07,walnut);
  b(1.814,.139,C,.068,2.305,5.071,slate,metal);
  for(const y of [1.936,2.447])b(2.127,y,C,.665,.061,5.067,honey);
  b(2.033,1.817,C,.043,.041,L*6,steel,metal);
  // Wall channel and twin clip rails keep the helmet trays out of the wet side.
  b(1.88,2.3,C,.07,.046,L*6,steel,metal);
  for(let j=0;j<=6;j++){
    const z=C+(j-3)*L;
    for(const [y,h] of [[.139,1.797],[1.997,.45]]){
      b(2.129,y,z,.551,h,.038,shade(walnut,1.52));
      b(2.419,y+.001,z,.032,h-.002,.04,honey);
    }
    b(2.438,.279,z,.011,.249,.022,steel,metal);
    b(2.44,.346,z,.006,.038,.024,nickel,metal);
    b(2.44,.458,z,.006,.038,.024,nickel,metal);
  }
  for(let i=0;i<6;i++){
    const z=C+(2.5-i)*L,offset=[-.043,.013,0,-.021,.015,.034][i];
    const W=face(2.453,z,west);
    W(0,1.894,0,.787,.119,.029,juniper);
    W(0,1.91,.016,.197,.092,.011,ink);
    W(.205,1.928,.015,.162,.043,.009,i===2?sun:paper);
    for(const side of [-1,1])W(.368*side,1.937,.016,.013,.013,.008,nickel);
    W(.224,1.947,.022,.081,.009,.006,steel);
    tag(W,i+1,-.019,1.919,.024,.073,tape);
    for(let j=0;j<3;j++)W(-.313+.046*j,1.928,.016,.026,.042,.008,i%3===j?sun:slate);
    b(2.264,.139,z,.369,.019,.777,graphite,metal);
    for(const e of [-1,1])b(2.264,.158,z+e*.378,.366,.031,.017,steel,metal);
    // One operator's kit is out. The spare bay shows a vented back,
    // exposed hanging rail and a folded standby harness on the floor.
    b(1.858,.709,z,.021,.563,.481,ink,metal);
    for(let j=0;j<7;j++)b(1.872,.752+.072*j,z,.018,.026,.459,steel,metal);
    if(i===2){
      bag(2.235,.158,z,.514,.268,.359,oxide,west);
      bag(2.119,1.997,z,.61,.284,.462,navy,west);
      continue;
    }
    suit(2.033,z+offset,(i===4?east:west)+.25*(roll()-.5),1.84,[flame,sun,oxide,flame,oxide,flame][i],[.968,.937,1,.991,.955,.987][i],i===1||i===5);
    pair(2.243,.158,z+(i===1||i===5?.16:-.157),west,i===4?sun:soot);
    if(i!==4)helm(2.183,1.997,z-.097,[paper,sun,oxide,flame,sun,paper][i],west-.254+roll()*.532);
    if(i%2===1){
      b(2.135,1.997,z+.25,.23,.143,.212,navy,linen);
      b(2.144,2.14,z+.248,.243,.074,.205,shade(honey,1.24),linen);
      b(2.14,2.214,z+.25,.237,.086,.201,graphite,linen);
    }
  }
  f.mark('rescue kit lockers',2.417,C,1.192);
  bench(3.695,.219,3.744);
  helm(3.703,.453,-.971,sun,.844);
  part('Chin',3.695,.464,-.971,1,1,1,graphite,linen,0,62);
  pair(3.678,0,2.373,west+.186,graphite);
  f.mark('changing bench',3.695,.219,.453);

  // Free-standing stainless drying rack. Keep this thin enough to let
  // cross light through the mesh shelf. An empty gap breaks up the suits.
  const D=8.249,V=-.392;
  b(D,.096,V,.718,.031,3.337,juniper,metal);
  for(const s of [-1,1]){
    b(D+s*.346,.127,V,.027,.065,3.337,steel,metal);
    b(D,.127,V+s*1.652,.665,.063,.029,steel,metal);
    b(D,.022,V+s*1.578,.876,.074,.103,slate,metal);
    for(const q of [-1,1]){
      const x=D+q*.312,z=V+s*1.578;
      b(x,0,z,.144,.022,.161,soot,metal);
      b(x,.192,z,.051,2.167,.052,steel,metal);
      b(x,.091,z,.049,.105,.049,slate,metal);
      b(x,1.048,z,.054,.168,.057,sun,metal);
      b(x,2.12,z,.066,.115,.061,juniper,metal);
    }
    b(D,2.037,V+s*1.578,.601,.042,.048,nickel,metal);
    b(D,2.314,V+s*1.578,.606,.042,.037,steel,metal);
    b(D+s*.307,2.374,V,.069,.039,3.196,slate,metal);
  }
  b(D,2.039,V,.039,.037,3.182,nickel,metal);
  for(const j of [-1,0,1]){
    const z=V+j*1.077;
    part('Grate',D,.192,z,.646,.036,1.062,nickel);
    part('Grate',D,2.36,z,.626,.031,1.061,steel);
  }
  for(const [v,q,r,c,s] of [[-1.133,-.167,east+.24,sun,.958],[-.422,.063,east-.648,flame,.978],[1.103,.033,west+.582,oxide,.927]]){
    const z=V+v;
    // Sliding lateral carriages move the rail under each hook.
    b(D,1.986,z,.545,.053,.038,steel,metal);
    b(D+q,1.948,z,.04,.041,.19,graphite,metal);
    suit(D+q,z,r,1.968,c,s,c!==flame);
  }
  // Paired low sliding brackets left behind when the third trainee's
  // gear went out. The hanging gear is removable without overhead access.
  b(D,1.986,V+.338,.545,.053,.038,steel,metal);
  b(D+.078,1.948,V+.338,.04,.041,.19,graphite,metal);
  part('Hanger',D+.078,.168,V+.338,1,1,1,sun,metal,east+.121);
  for(const q of [-1,1]){
    for(const s of [-1,1]){
      b(D+q*.29,2.035,V+s*1.58,.081,.067,.076,juniper,metal);
      b(D+q*.289,2.055,V+s*1.62,.025,.023,.011,nickel,metal);
    }
  }
  f.mark('suit drying rack',D,V,1.123);
  f.mark('drip grate',D,V+.313,.205);

  // Radio check-in beside the front door. A task tag moves from the blank
  // dock to the matching bay, indexed with the same six locker numbers.
  const A=9.385,R=2.267,T=face(A,R,east);
  T(0,.106,0,1.599,2.332,.142,slate);
  T(0,0,0,1.519,.106,.24,charcoal);
  T(0,.131,.201,1.593,.717,.303,juniper);
  T(0,.848,.216,1.668,.058,.448,honey,wood);
  for(const s of [-1,1]){
    T(.385*s,.164,.361,.728,.655,.038,shade(juniper,1.26));
    T(.087*s,.613,.398,.035,.157,.047,nickel);
  }
  T(0,1.286,.082,1.518,.72,.03,paper,linen);
  T(0,2.036,.089,1.518,.34,.048,navy);
  T(.511,2.092,.119,.067,.228,.013,frost);
  T(.511,2.171,.121,.217,.067,.014,frost);
  T(-.582,2.058,.121,.013,.295,.014,sun);
  tag(T,4,-.354,2.076,.117,.245,sun);
  for(let j=0;j<4;j++)T(.003,2.093+j*.059,.116,.31-j*.04,.03,.008,j<3?steel:mist);
  for(let i=0;i<6;i++){
    const u=(i-2.5)*.239;
    T(u,.906,.228,.174,.064,.198,graphite);
    T(u,.97,.226,.115,.005,.101,soot);
    T(u,1.872,.106,.187,.116,.017,slate);
    tag(T,i+1,u-.011,1.892,.119,.071,frost);
    T(u,1.722,.109,.135,.111,.022,i===2?oxide:juniper);
    T(u,1.75,.123,.081,.01,.004,frost);
    if(i!==2)T(u,1.779,.123,.06,.013,.005,frost);
    T(u,1.482,.105,.182,.203,.015,shade(paper,1.24),linen);
    T(u,1.648,.121,.071,.05,.026,nickel);
    for(let k=0;k<4;k++)T(u-.013,1.522+k*.03,.116,.081+roll()*.049,.008,.006,slate);
    if(i===2)continue;
    T(u,.975,.224,.091,.185,.066,soot);
    T(u-.031,1.16,.226,.012,.197,.018,charcoal);
    T(u+.021,1.16,.229,.027,.021,.034,flame);
    T(u,1.076,.261,.071,.053,.011,navy);
    T(u,1.094,.27,.045,.019,.008,i===4?sun:frost);
    for(let k=0;k<3;k++)T(u,1.008+.017*k,.259,.058,.008,.007,steel);
    lit(A-.329,.925,R+u,.007,.014,.037,[.192,.944,.644],1.67);
  }
  f.mark('radio check-in',8.982,R,1.15);

  // Closed standby lockers beyond the cross aisle, a second bench below
  // the rear light and open overshoe storage on a removable drip shelf.
  b(2.828,0,-7.724,1.848,.129,.554,graphite,metal);
  b(2.828,.129,-7.74,1.949,2.087,.629,slate,metal);
  b(2.828,2.216,-7.739,1.974,.063,.699,honey);
  for(let i=0;i<4;i++){
    const x=2.108+.48*i;
    b(x,.162,-7.406,.458,2.023,.041,i%3===0?juniper:shade(juniper,1.246),metal);
    b(x,1.712,-7.382,.219,.095,.017,graphite,metal);
    b(x,1.735,-7.373,.158,.051,.006,frost,linen);
    b(x+.17,1.167,-7.364,.042,.19,.061,nickel,metal);
    b(x-.019,1.739,-7.368,.093,.014,.005,slate,metal);
    b(x+.17,1.109,-7.369,.036,.035,.055,soot,metal);
    for(const y of [.519,1.569])b(x-.219,y,-7.385,.032,.082,.051,nickel,metal);
    for(const y of [.231,1.868])for(let k=0;k<5;k++)b(x,y+k*.048,-7.378,.297,.024,.017,slate,metal);
  }
  f.mark('standby lockers',2.822,-7.37,1.193);
  bench(5.601,-7.532,2.986,west);
  bag(6.609,.453,-7.521,.545,.296,.317,juniper);
  f.mark('rear window seat',5.6,-7.532,.45);
  const E=8.422,H=-7.742;
  b(E,0,H,1.861,.102,.479,slate,metal);
  for(const s of [-1,1]){
    b(E+s*.893,.102,H,.067,1.616,.547,juniper,metal);
    b(E+s*.892,.618,H+.272,.064,.366,.021,sun,metal);
  }
  b(E,1.718,H,1.863,.077,.58,honey);
  for(const [j,y] of [.151,.649,1.147].entries()){
    b(E,y-.049,H,1.718,.022,.466,steel,metal);
    part('Grate',E,y-.027,H,.475,.027,1.701,nickel,metal,west);
    b(E,y-.046,H+.243,1.722,.049,.026,juniper,metal);
    for(let k=0;k<4;k++){
      if((k===2&&j===1)||(k===0&&j===2))continue;
      const x=E+(k-1.5)*.414;
      pair(x,y,H-.04,(roll()-.5)*.227,pick([graphite,soot,sun,soot]));
    }
  }
  f.mark('overshoe drainage',E,H+.236,1.19);
}
