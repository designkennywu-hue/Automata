// Singapore Heritage Board. Cloth strainer, high-spouted pot and steel trough.
// https://www.roots.gov.sg/ich-landing/ich/hawker-culture
// https://www.zaobao.com.sg/news/fukan/others/story20180729-878956
// Brass variant and rim detail. https://www.zaobao.com.sg/news/fukan/others/story20190728-976147
// Counter proportions after the Chinatown Complex stall photographs.
// https://iwandered.net/chinatown-complex-food-centre-best-food-eat/
// Breakfast tray reference. https://eatbook.sg/heap-seng-leong/
// Chin Mee Chin trays and warm split buns with slabs of butter.
// https://biblioasia.nlb.gov.sg/vol-5/issue-4/jan-2010/chin-mee-chin-coffee-cake/
// https://eatbook.sg/chin-mee-chin/
// Model dimensions are estimates. All artwork and trade dress are original.
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {wood,brass,metal,stone,china,linen,ink,bronze,steel,paper,shade} from './room-kit.js';

const {sin,cos,PI,hypot}=Math,ivory=[.852,.782,.594],milk=[.856,.848,.729],
  chrome=[.483,.522,.507],nickel=[.273,.302,.281],copper=[.647,.283,.067],
  gilt=[.784,.485,.147],claret=[.24,.026,.021],oxide=[.433,.091,.041],
  teak=[.239,.084,.029],oak=[.421,.206,.065],jade=[.029,.179,.139],
  moss=[.105,.292,.214],black=[.029,.035,.032],coffee=[.072,.026,.013],
  kaya=[.43,.418,.103],crust=[.517,.187,.032],bread=[.878,.563,.198];
const forms=new Map();
const circle=(n,fn)=>Array.from({length:n},(_,j)=>fn(2*PI*j/n,j));
function cap(F,row,n){
  for(let j=2;j<row.length;j++)quad(F,[row[0],row[j-1],row[j],row[j]],n);
}
function revolve(F,P,n=16,x=0,z=0,closed=true){
  const rings=P.map(([r,h])=>circle(n,t=>[x+r*sin(t),h,z+r*cos(t)]));
  for(let j=1;j<P.length;j++)for(let i=0;i<n;i++){
    const A=rings[j-1],B=rings[j],k=(i+1)%n,t=(i+.5)*2*PI/n,
      d=P[j][1]-P[j-1][1];
    quad(F,[A[i],A[k],B[k],B[i]],[d*sin(t),P[j-1][0]-P[j][0],d*cos(t)]);
  }
  if(!closed)return;
  cap(F,rings[0],[0,-1,0]);cap(F,rings[P.length-1],[0,1,0]);
}
// Model the spout, hoop and body in one coordinate system. Each finish gets
// its own normalised box, with the correct offset even when the pot turns.
function store(name,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((q,i)=>Math.max(.001,q-lo[i])),o=lo.map((q,i)=>i===1?q:(q+hi[i])*.5);
  for(const face of F){
    const refs=new Map();
    face.P=face.P.map(p=>{
      if(!refs.has(p))refs.set(p,p.map((q,i)=>(q-o[i])/d[i]));
      return refs.get(p);
    });
    face.N=face.N.map(n=>{
      const v=n.map((q,i)=>q*d[i]),l=hypot(...v)||1;
      return v.map(q=>q/l);
    });
  }
  lay('inNanyang'+name,F);
  forms.set(name,{o,d});
}
function piece(K,name,x,y,z,c,m,a=0,s=1){
  const {o,d}=forms.get(name);
  K.emit('inNanyang'+name,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    z+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>s*q),c,m,a,.51,62);
}

function vessels(){
  const pot=[],band=[],socket=[],cloth=[],bail=[],cup=[],rim=[],dish=[],tin=[],tray=[],tap=[];
  revolve(pot,[[.105,0],[.112,.012],[.11,.038],[.077,.308],[.081,.338],
    [.079,.343],[.073,.343],[.071,.314],[.098,.049]],20);
  const run=[[.093,.047,0],[.136,.064,0],[.244,.189,0],[.333,.298,0],[.364,.304,0],[.378,.3,0]];
  tube(pot,run,t=>.026-.016*t,10);
  tube(socket,[[.369,.303,0],[.378,.3,0]],.011,10);
  cap(socket,circle(10,t=>[.379+.0025*cos(t),.3+.0086*cos(t),.009*sin(t)]),[1,-.29,0]);
  tube(band,[[-.083,.264,0],[-.128,.301,0],[-.159,.297,0],[-.167,.279,0],
    [-.166,.147,0],[-.149,.119,0],[-.093,.111,0]],.009,7);
  // Separate spun collar and swept spout. The rim remains open.
  const ring=(F,r,h,w)=>{
    const line=circle(20,t=>[r*sin(t),h,r*cos(t)]);
    tube(F,[...line,line[0]],w,5,true);
  };
  ring(band,.111,.02,.0042);ring(band,.079,.338,.004);
  store('Pot',pot);store('Hoop',band);store('Lip',socket);
  // The sock is suspended from its wire holder over a second receiver.
  revolve(cloth,[[.037,.096],[.061,.201],[.075,.336],[.087,.354],
    [.089,.379],[.081,.379],[.069,.334],[.045,.251]],14);
  ring(bail,.091,.361,.005);
  tube(bail,[[-.076,.362,.043],[-.112,.362,.011],[-.28,.362,.011],
    [-.299,.362,0],[-.282,.362,-.011],[-.112,.362,-.011],[-.076,.362,-.043]],.004,6);
  store('Sock',cloth);store('Bail',bail);
  revolve(cup,[[.027,0],[.032,.006],[.043,.042],[.044,.076],[.038,.076],[.035,.037],[.024,.015]],14);
  tube(cup,[[.04,.059,0],[.056,.066,0],[.067,.06,0],[.067,.045,0],[.058,.031,0],[.037,.019,0]],.006,6);
  revolve(rim,[[.0443,.059],[.0445,.067],[.043,.067],[.043,.059]],14,0,0,false);
  revolve(dish,[[.042,0],[.051,.003],[.071,.018],[.07,.022],[.048,.009]],14);
  revolve(tin,[[.044,0],[.047,.006],[.046,.093],[.048,.102],[.045,.105]],12);
  store('Cup',cup);store('Stripe',rim);store('Dish',dish);store('Tin',tin);
  tube(tap,[[0,.148,0],[0,.148,.07],[0,.137,.089],[0,.106,.089]],.016,9);
  tube(tap,[[0,.148,.061],[0,.201,.061],[0,.215,.102]],.007,7);
  store('Tap',tap);
  // Soft whites and two half-boiled yolks in a single saucer. The little
  // stirrer has a bent shank so it settles across the saucer edge.
  const eggs=[],yolk=[],spoon=[];
  const edge=(t,h,r)=>{
    const q=r*(1+.053*sin(t*7)+.022*cos(t*5));
    return [q*.065*sin(t),h,q*.049*cos(t)];
  };
  const top=circle(24,t=>edge(t,.007,.981));
  const bottom=circle(24,t=>edge(t,0,1));
  for(let i=0;i<24;i++){
    const j=(i+1)%24,p=[0,.009,0];
    quad(eggs,[top[i],top[j],p,p],[0,1,0]);
    quad(eggs,[bottom[i],bottom[j],top[j],top[i]],top[i]);
  }
  for(const i of [-1,1])revolve(yolk,[[.021,.007],[.02,.013],[.013,.021],[.007,.023]],12,.028*i,-.009*i);
  store('Eggs',eggs);store('Yolks',yolk);
  tube(spoon,[[0,.02,0],[0,.021,.037],[0,.033,.065],[0,.036,.076],[0,.033,.112]],t=>.0026+.0019*t,6);
  const ell=(t,r,h)=>[.012*r*sin(t),h,.019*r*cos(t)];
  for(let i=0;i<12;i++){
    const a=i*PI/6,A=a+PI/6;
    for(const s of [-1,1]){
      const p=[0,.014+.0009*s,0];
      quad(spoon,[ell(a,1,.021),ell(A,1,.021),p,p],[0,s,0]);
    }
  }
  store('Spoon',spoon);
  const bun=[],tart=[],tongs=[];
  revolve(bun,[[.041,0],[.059,.008],[.067,.019],[.066,.032],[.058,.038]],16);
  const flutes=(r,h)=>circle(24,(a,i)=>{
    const q=i%2?r:r*.889;
    return [q*sin(a),h,q*cos(a)];
  });
  const pastry=[flutes(.038,0),flutes(.05,.028),flutes(.044,.034)];
  for(let j=1;j<3;j++)for(let i=0;i<24;i++){
    const k=(i+1)%24,A=pastry[j-1],B=pastry[j];
    quad(tart,[A[i],A[k],B[k],B[i]],[A[i][0],.012,A[i][2]]);
  }
  // A centre fan follows the concave flutes without cutting across a notch.
  for(const i of [0,2]){
    const ring=pastry[i],o=[0,ring[0][1],0];
    for(let j=0;j<24;j++)quad(tart,[ring[j],ring[(j+1)%24],o,o],[0,i-1,0]);
  }
  // Sheet-metal U spring with paired slotted grips.
  for(const s of [-1,1]){
    const path=[[.114,0],[.107,.007],[.088,.011],[-.062,.043],[-.091,.033],[-.113,.021]];
    for(let j=1;j<path.length;j++){
      const edge=(k,h)=>[s*path[k][1],h,path[k][0]];
      const pts=[edge(j-1,0),edge(j-1,.014),edge(j,.014),edge(j,0)];
      for(const q of [-1,1])quad(tongs,pts,[q,0,0]);
    }
    for(let j=0;j<3;j++)tube(tongs,[[s*.043,.005*j+.003,-.062],[s*.035,.005*j+.003,-.092],[s*.022,.005*j+.003,-.113]],.0019,5);
  }
  store('Bun',bun);store('Tart',tart);store('Tongs',tongs);
  // A softly radiused loaf, split horizontally into the two crusts and crumb.
  const rounded=(y,r,w,d)=>circle(16,(_,i)=>{
    const q=Math.floor(i/4),a=q*PI/2+(i%4)*PI/6;
    return [(q<2?w-r:r-w)+r*sin(a),y,(q===0||q===3?d-r:r-d)+r*cos(a)];
  });
  const L=[rounded(0,.009,.054,.054),rounded(.022,.012,.056,.055),rounded(.026,.009,.049,.048)];
  for(let j=1;j<L.length;j++)for(let i=0;i<16;i++){
    const A=L[j-1],B=L[j],k=(i+1)%16;
    quad(tray,[A[i],A[k],B[k],B[i]],[A[i][0],j===2?.1:0,A[i][2]]);
  }
  cap(tray,L[0],[0,-1,0]);cap(tray,L[2],[0,1,0]);store('Toast',tray);
}

function fasciaArt(){
  // Brush-built 咖啡, with a separate Latin nameplate. All strokes are
  // on the raised enamel surface. A printed cup balances the bread stamp.
  const face=[],steam=[],slice=[],latin=[];
  function line(F,x,y,d,paths,w){
    for(const p of paths)for(let j=2;j<p.length;j+=2){
      const a=p[j-2],b=p[j-1],u=p[j]-a,v=p[j+1]-b,h=hypot(u,v),s=w*u/h,t=w*v/h;
      const pt=(i,k)=>[x+(a+i*u+k*t+(2*i-1)*s*.56)*d,y+(10-b-i*v+k*s-(2*i-1)*t*.56)*d,0];
      quad(F,[pt(0,-1),pt(1,-1),pt(1,1),pt(0,1)],[0,0,1]);
    }
  }
  const mouth=[[.6,2,.6,8.3],[.63,2,2.12,2,2.12,7.65,.67,7.65]];
  line(face,-.62,0,.058,[...mouth,[3,2.88,5.79,2.88,5.42,8.41,5.02,9.1,4.06,9.07],
    [4.11,.54,4.08,3.75,3.65,6.94,2.57,9.39],[7.05,2.09,7.05,9.11],
    [7.05,2.09,9.47,2.09,9.47,9.11],[7.05,8.39,9.47,8.39]],.341);
  line(face,.027,0,.058,[...mouth,[5.26,.62,5.26,5.96,4.81,7.91,3.43,9.5],
    [6.99,.62,6.99,9.67],[3.02,2.32,5.17,2.32],[3.1,4.58,5.22,4.58],[2.85,7.02,4.99,6.51],
    [7.01,2.28,9.31,2.28],[7.01,4.55,9.26,4.55],[7.04,6.93,9.71,6.93]],.34);
  const paths=[
    [[0,0,0,10],[7,0,.2,6],[2.41,4.1,7.1,10]],
    [[1.61,0,5.39,0,7,1.78,7,8.22,5.39,10,1.61,10,0,8.22,0,1.78,1.61,0]],
    [[0,10,0,0,5.33,0,7,1.51,7,4.18,5.46,5.76,.12,5.76]],
    [[1,0,6,0],[3.5,0,3.5,10],[1,10,6,10]]
  ];
  for(let j=0;j<4;j++)line(latin,-.907+j*.48,0,.05,paths[j],.659);
  line(steam,-.325,0,.065,[[.8,4.13,7.59,4.13,7.32,6.65,6.43,7.86,2.21,7.86,1.34,6.69,.8,4.13],
    [7.57,4.85,9.12,4.85,9.54,5.37,9.19,6.52,7.36,6.64],[.21,9.05,8.33,9.05],
    [3.37,2.93,2.8,1.91,3.33,.63],[5.61,2.93,5.12,1.91,5.61,.63]],.283);
  line(slice,-.325,0,.065,[[1,6.23,4.82,4.49,9,6.23,4.82,8.18,1,6.23],
    [1,7.68,4.82,9.61,9,7.68],[1,4.25,4.82,2.41,9,4.21],[3.93,1.85,4.71,.53,6.15,1.59]],.268);
  store('Script',face);store('Name',latin);store('Steam',steam);store('Bread',slice);
}

function joinery(K){
  const {b,lit}=K,x=-2,z=-4.493;
  b(x,0,z,6.973,.112,1.142,black,metal);
  b(x,.112,z,7.128,.747,1.217,teak);
  b(x,.859,z,7.193,.087,1.338,chrome,metal);
  b(x,.946,z,7.185,.018,1.329,nickel,metal);
  // Glazed running bond below the stainless spill lip, with two fine
  // stripes carried round both corner posts. Keep each cut tile in its bay.
  b(x,.113,-3.855,7.113,.721,.079,[.274,.322,.273],stone);
  for(let j=0;j<5;j++){
    const a=-5.524,r=1.525,w=(r-a)/26,delta=j%2*.5;
    for(let i=0;i<26+2*delta;i++){
      const L=Math.max(a,a+(i-delta)*w),R=Math.min(r,a+(i+1-delta)*w);
      const c=j===3?ivory:j===2?moss:jade;
      b((L+R)*.5,.125+j*.14,-3.808,R-L-.006,.134,.027,shade(c,.884+.184*((i*13+j*7)%9)/8),china);
    }
  }
  for(const h of [.119,.814,.856])b(x,h,-3.793,7.115,.023,.035,h===.856?chrome:bronze,brass);
  for(let i=0;i<12;i++){
    const u=x+(i-5.5)*.586;
    b(u,.14,-5.118,.573,.676,.04,i<5?teak:steel,metal);
    b(u,.705,-5.154,.229,.032,.042,chrome,metal);
    if(i===2||i===9)for(let j=0;j<9;j++)b(u,.24+j*.032,-5.143,.362,.012,.017,ink,metal);
  }
  for(const s of [-1,1]){
    const u=x+s*3.526;
    b(u,.964,-4.21,.134,2.022,.145,nickel,metal);
    b(u,.966,-4.169,.097,1.309,.081,bronze,brass);
    b(u,.98,-4.128,.052,1.183,.021,teak);
    b(u,2.21,-4.286,.164,.197,.985,teak);
    b(u,2.989,-4.194,.106,.726,.105,black,metal);
    b(u,3.715,-4.194,.171,.055,.172,steel,metal);
  }
  // A porcelain-enamel sign on a hardwood beam. Its customer face sits
  // just behind the polished edge of the pass, clear of the headers.
  b(x,2.212,-4.111,7.253,.896,.481,teak);
  b(x,2.253,-3.85,7.141,.812,.06,claret,metal);
  for(const y of [2.228,3.065])b(x,y,-3.849,7.223,.034,.125,gilt,brass);
  for(const y of [2.286,3.013])b(x,y,-3.816,7.023,.014,.011,copper,brass);
  for(const dx of [-3.492,-2.115,2.115,3.492])b(x+dx,2.304,-3.815,.019,.706,.018,gilt,brass);
  piece(K,'Script',-3.154,2.353,-3.802,ivory,china);
  piece(K,'Name',-1.089,2.403,-3.801,ivory,china);
  piece(K,'Bread',-4.809,2.329,-3.804,gilt,brass);
  piece(K,'Steam',.811,2.329,-3.804,gilt,brass);
  b(-2.191,2.437,-3.811,.016,.437,.021,bronze,brass);
  for(const u of [-4.369,-1.892,.449]){
    b(u,2.167,-4.248,1.872,.046,.182,ink,metal);
    lit(u,2.151,-4.248,1.809,.019,.126,[1,.809,.498],1.92);
  }
}
function vessel(K,x,z,a,s,c,sock=false){
  const put=(name,col,m)=>piece(K,name,x,1.018,z,col,m,a,s);
  put('Pot',c,c===gilt?brass:metal);put('Hoop',steel,metal);put('Lip',ink,metal);
  if(sock){put('Sock',shade(paper,.61),linen);put('Bail',bronze,brass);}
}
function cup(K,x,y,z,motif,a=0,full=false){
  piece(K,'Cup',x,y,z,milk,china,a);
  piece(K,'Stripe',x,y,z,motif,china,a);
  if(full)K.cyl(x,y+.067,z,.078,.003,coffee,china);
}
function jar(K,x,y,z,c,s=1){
  const {b,cyl}=K;
  piece(K,'Tin',x,y,z,c,china,0,s);
  cyl(x,y+.104*s,z,.101*s,.014*s,c===jade?gilt:jade,metal);
  b(x,y+.033*s,z+.045*s,.058*s,.039*s,.007*s,ivory,linen);
  b(x,y+.049*s,z+.051*s,.032*s,.006*s,.006*s,claret,linen);
}
function brewer(K){
  const {b,cyl}=K;
  // Removable slats over a dark spill trough. The tapered pouring pots
  // and strainer are all on the worker's side of the counter.
  b(-1.631,.964,-4.662,1.823,.024,.823,black,metal);
  for(let i=0;i<46;i++)b(-2.507+i*.039, .988,-4.662,.032,.03,.79,i%2?steel:nickel,metal);
  for(const v of [-5.066,-4.258])b(-1.631,.986,v,1.814,.046,.021,chrome,metal);
  vessel(K,-2.244,-4.626,-.529,1.116,gilt);
  vessel(K,-1.648,-4.601,.141,.946,chrome,true);
  vessel(K,-1.129,-4.757,-.868,.915,chrome);
  // Lidded water boiler, feed, heat band, handles and low draw-off cock.
  const x=-2.927,z=-4.57;
  cyl(x,.964,z,.553,.131,black);cyl(x,1.095,z,.514,.558,nickel);
  cyl(x,1.139,z,.519,.057,copper,brass);cyl(x,1.592,z,.527,.061,steel);
  cyl(x,1.653,z,.562,.039,chrome);cyl(x,1.692,z,.471,.019,steel);
  cyl(x,1.711,z,.075,.055,black);cyl(x,1.766,z,.118,.021,ink);
  for(const s of [-1,1]){
    b(x+s*.28,1.522,z,.074,.046,.157,ink,metal);
    b(x+s*.309,1.508,z,.045,.08,.203,teak);
  }
  piece(K,'Tap',x,1.013,z-.233,chrome,metal,PI);
  b(x,1.289,z+.255,.201,.186,.029,black,metal);
  b(x,1.305,z+.273,.179,.151,.013,jade,metal);
  piece(K,'Steam',x,1.313,z+.284,ivory,china,0,.222);
  for(let i=0;i<8;i++)b(x+.143,1.231+i*.039,z+.221,i%2?.021:.032,.006,.018,ivory,metal);
  // Numbered tins and takeaway spoons are set down in a removable tray.
  b(-2.256,.964,-4.064,.482,.028,.261,chrome,metal);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)
    jar(K,-2.429+i*.115,.992,-4.119+j*.111,[oxide,jade,copper,moss][(i+j)%4],.994);
  // A short run of warmed cups beside the filtered pot, two already filled.
  b(-1.404,.964,-4.049,.926,.017,.229,shade(steel,.78),metal);
  for(let i=0;i<5;i++){
    const u=-1.749+.166*i;
    const v=-4.049+.02*sin(i*3.75);
    piece(K,'Dish',u,.981,v,ivory,china);
    cup(K,u,.99,v,i===2?oxide:jade,-.82+.136*i,i<2);
  }
  // Three-level cup stand bolted to the pass.
  for(const s of [-1,1])for(const t of [-1,1])
    b(-.318+s*.307,.964,-4.647+t*.292,.028,.483,.026,chrome,metal);
  for(let j=0;j<3;j++){
    const h=.989+j*.183;
    b(-.318,h,-4.647,.637,.019,.613,steel,metal);
    b(-.318,h+.011,-4.338,.639,.013,.019,copper,brass);
    for(let i=0;i<4;i++)cup(K,-.539+i*.145,h+.019,-4.493,j===1?oxide:jade,.41*(i-1));
    for(let i=0;i<6;i++)piece(K,'Dish',-.461,h+.019+i*.016,-4.788,ivory,china);
    for(let i=0;i<4;i++)piece(K,'Dish',-.202,h+.019+i*.016,-4.788,j===1?oxide:moss,china);
  }
  for(let i=0;i<2;i++){
    const u=-.497+i*.179;
    cyl(u,.964,-4.104,.132,.123,jade,china);
    cyl(u,1.087,-4.104,.102,.003,ink);
    for(let j=0;j<8;j++)cyl(u+.037*cos(j*PI/4),1.087,-4.104+.037*sin(j*PI/4),.009,.083+.018*sin(j*2),i?chrome:teak,i?metal:wood);
  }
}
function toast(K,x,y,z,a=0,s=1){
  piece(K,'Toast',x,y,z,crust,wood,a,s);
  K.b(x,y+.026*s,z,.101*s,.012*s,.101*s,kaya,linen,a);
  piece(K,'Toast',x,y+.038*s,z,bread,wood,a,s);
  for(let i=0;i<3;i++){
    const u=(i-1)*.024*s;
    K.b(x+cos(a)*u,y+.064*s,z-sin(a)*u,.005*s,.002*s,.084*s,crust,wood,a);
  }
}
function foodCase(K){
  const {b,lit}=K,x=-4.2965,z=-4.433;
  // Three clear panes by the host glazing pass. Leave the kitchen side
  // open to restock the rack. Aluminium uprights carry each shelf.
  for(const u of [-5.245,-3.348])for(const v of [-4.81,-4.056])
    b(u,.964,v,.038,.673,.042,chrome,metal);
  for(const y of [.966,1.274,1.611]){
    b(x,y,z,1.945,.029,.805,steel,metal);
    b(x,y-.001,-4.017,1.953,.035,.036,chrome,metal);
    if(y>1)lit(x,y-.011,-4.148,1.752,.011,.046,[1,.767,.386],1.84);
  }
  // Split charcoal buns, toast and a partly emptied tart tray have different
  // rhythms. The upper tier holds small pastries and sealed jars.
  function tart(u,y,v,hue){
    piece(K,'Tart',u,y,v,hue,wood);
    K.cyl(u,y+.034,v,.071,.004,[.949,.523,.076],china);
  }
  for(const [k,u] of [-4.916,-4.295,-3.674].entries()){
    b(u,.995,z,.574,.019,.649,k===2?chrome:oak,k===2?metal:wood);
    b(u,1.303,z,.587,.014,.639,ivory,china);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const X=u+(j-.5)*.237,v=z+.213*(1-i);
      if(k===0){
        piece(K,'Bun',X,1.014,v,shade(crust,1+.17*j),wood,0,1.26);
        K.cyl(X,1.062,v,.141,.009,shade(kaya,.79),linen);
        b(X,1.071,v,.057,.021,.041,[.968,.744,.387],china,i*.32+j*.75);
      }else if(k===1){
        toast(K,X,1.014,v,.112*sin(i+j+u),1.412);
      }else if(j===0||i!==0)tart(X,1.014,v,i===1?oak:crust);
      const U=u+(i-1)*.171;
      if(k===0){
        tart(U,1.317,z+.19-j*.174,i===1?oak:crust);
      }else if(k===1||i<2){
        jar(K,U,1.317,z+.128-j*.246,k===1?shade(kaya,1.14):oxide,1.362);
      }
    }
    if(k===2){
      piece(K,'Tongs',u+.137,1.014,z+.198,chrome,metal,1.324);
      for(let j=0;j<8;j++)piece(K,'Dish',u+.189,1.317+j*.017,z+.081,j%3?ivory:jade,china);
    }
    b(u,1.222,-4.021,.216,.096,.018,teak);
    b(u,1.235,-4.009,.194,.068,.009,paper,linen);
    // One, two and three small punched lozenges match the baking trays.
    for(let j=0;j<=k;j++)b(u-.064+j*.029,1.259,-4.002,.018,.024,.007,claret,linen);
    b(u+.042,1.267,-4.002,.053,.008,.007,jade,linen);
  }
}
function pickup(K){
  const {b,cyl}=K;
  // Raised tray rail and breakfast set on the handover side.
  b(.537,.964,-4.171,.789,.022,.557,claret,metal);
  for(const t of [-1,1]){
    b(.537+t*.384,.986,-4.171,.021,.024,.559,claret,metal);
    b(.537,.986,-4.171+t*.269,.746,.024,.021,claret,metal);
  }
  piece(K,'Dish',.366,.986,-4.206,milk,china,0,2.168);
  toast(K,.303,1.007,-4.205,.092,.996);
  toast(K,.43,1.007,-4.208,-.068,.996);
  piece(K,'Dish',.718,.986,-4.067,ivory,china,0,1.138);
  cup(K,.718,.996,-4.067,jade,-.676,true);
  piece(K,'Dish',.714,.986,-4.299,milk,china,0,1.272);
  piece(K,'Eggs',.714,.9975,-4.299,ivory,china);
  piece(K,'Yolks',.714,.9975,-4.299,[.902,.333,.024],china);
  piece(K,'Spoon',.72,.986,-4.243,chrome,metal,1.884);
  for(let i=0;i<7;i++)cyl(.705+.038*cos(i*2),1.0056,-4.298+.02*sin(i*2),.007,.002,coffee,china);
  piece(K,'Tongs',.472,.986,-3.967,chrome,metal,PI*.5);
  b(.514,.964,-4.849,.739,.072,.396,teak);
  b(.462,1.036,-4.854,.531,.013,.341,oak);
  for(let j=0;j<3;j++)toast(K,.301+j*.159,1.049,-4.845,.014*j,.962);
  // Staff-facing keys, customer-facing display and an order ticket.
  b(1.224,.964,-4.48,.455,.132,.684,ink,metal);
  b(1.224,1.096,-4.667,.43,.021,.247,steel,metal);
  for(let j=0;j<4;j++)for(let i=0;i<7;i++)
    b(1.06+i*.055,1.117,-4.748+j*.053,.042,.012,.04,i===6?claret:ink,metal);
  b(1.224,1.096,-4.358,.082,.241,.081,steel,metal);
  b(1.224,1.304,-4.358,.395,.206,.064,ink,metal);
  b(1.224,1.323,-4.321,.345,.159,.018,jade,metal);
  piece(K,'Name',1.22,1.36,-4.308,ivory,china,0,.162);
  b(1.224,1.327,-4.392,.357,.164,.012,jade,metal);
  for(let i=0;i<4;i++)b(1.25,1.361+i*.027,-4.401,.241-i*.026,.011,.01,paper,metal);
  b(1.224,1.166,-4.311,.126,.087,.036,black,metal);
  b(1.224,1.191,-4.263,.097,.007,.065,paper,linen);
  b(1.224,1.104,-4.231,.096,.091,.006,paper,linen);
}

export function kopiCounter(K,f){
  if(!MESH.inNanyangPot){vessels();fasciaArt();}
  joinery(K);foodCase(K);brewer(K);pickup(K);
  f.mark('kopi station',-1.648,-4.601,1.39);
  f.mark('toast display',-4.296,-4.056,1.197);
  f.mark('breakfast tray',.537,-4.171,1.025);
  f.mark('till',1.224,-4.358,1.402);
}
