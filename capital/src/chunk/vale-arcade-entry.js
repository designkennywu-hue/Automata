// Alder Court, entrance to the retained two-storey suburban arcade.
// References: the stone gateway and glazed crown at Washington Square,
// Tigard, and the garden seating at Bridgeport Village in the Tualatin valley.
// https://www.macerich.com/leasing/washington-square
// https://assets.macerichepicenter.com/FileManager/Property/LongTermLeasing/WashingtonSquare/WashingtonSquare_1920x800.jpg
// https://centercal.com/portfolio/bridgeport-village
import {lay,MESH} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {wood,metal,brass,stone,tile,linen,bronze,steel,shade} from './room-kit.js';
import {streetGrid} from './arcade-leases.js';
import {glazing} from './vale-glass.js';
const {hypot,cos,sin,PI}=Math;
const pearl=[.727,.669,.513],basalt=[.157,.175,.172],cream=[.894,.802,.584],
  zinc=[.081,.142,.154],patina=[.037,.218,.206],court=[.052,.094,.102],
  brick=[.447,.089,.069],fir=[.103,.263,.094],orange=[.61,.235,.086],
  cedar=[.452,.207,.071],chestnut=[.249,.096,.027],gold=[.711,.453,.153],
  sage=[.246,.378,.088],lit=[.993,.793,.509];

// Draw the wordmark as a single set of extruded ribbon strokes, in metres.
// Mitres follow the stroke normals and the two bowls are tangent arcs.
function lettering(){
  if(MESH.alderCourtName)return;
  const F=[];
  function stroke(u,path,r=.063,d=.091,closed=false){
    const n=path.length;
    const normals=path.map(([x,y],i)=>{
      const [X,Y]=path[(i+1)%n],l=hypot(X-x,Y-y);
      return [(Y-y)/l,(x-X)/l];
    });
    const p=path.map(([x,y],i)=>{
      const a=normals[(i+n-1)%n],b=normals[i],start=!closed&&!i,end=!closed&&i===n-1;
      const dir=start?b:end?a:[a[0]+b[0],a[1]+b[1]];
      const m=start||end?r:r/(1+a[0]*b[0]+a[1]*b[1]);
      const point=(s,t)=>[u+x+s*dir[0]*m,y+s*dir[1]*m,t];
      return [point(-1,0),point(1,0),point(1,d),point(-1,d)];
    });
    for(let j=0;j<n-1+Number(closed);j++){
      const [x,y]=normals[j],a=p[j],b=p[(j+1)%n];
      quad(F,[a[3],a[2],b[2],b[3]],[0,0,1]);
      quad(F,[a[0],a[1],b[1],b[0]],[0,0,-1]);
      for(const k of [-1,1]){
        const i=k===1?1:0;
        quad(F,[a[i],b[i],b[3-i],a[3-i]],[x*k,y*k,0]);
      }
    }
    if(!closed){
      const a=normals[0],b=normals[n-2];
      quad(F,p[0], [a[1],-a[0],0]);
      quad(F,p[n-1],[-b[1],b[0],0]);
    }
  }
  const arc=(x,y,w,h,start,run,n)=>Array.from({length:n+1},(_,i)=>{
    const a=start+run*i/n;return [x+w*cos(a),y+h*sin(a)];
  });
  // A L D E R
  stroke(-4.014,[[0,.021],[.321,.884],[.647,.021]],.053);
  stroke(-4.014,[[.089,.282],[.566,.282]],.037,.084);
  stroke(-3.148,[[0,.951],[0,.063],[.426,.063]]);
  stroke(-2.483,[[0,.065],[0,.889],...arc(.183,.477,.384,.412,PI/2,-PI,10)],.062,.09,true);
  stroke(-1.681,[[.467,.89],[0,.89],[0,.063],[.467,.063]]);
  stroke(-1.681,[[.014,.499],[.4,.499]],.046,.086);
  stroke(-.958,[[0,.003],[0,.889],...arc(.247,.663,.251,.226,PI/2,-PI,8),[0,.437]]);
  stroke(-.958,[[.2,.449],[.555,.017]],.059,.084);
  // C O U R T
  stroke(.032,arc(.34,.473,.336,.419,.711,2*PI-1.422,14));
  stroke(.853,arc(.335,.476,.334,.416,0,2*PI,16).slice(0,-1),.064,.091,true);
  stroke(1.774,[[0,.956],...arc(.266,.329,.266,.266,PI,PI,8),[.532,.956]]);
  stroke(2.611,[[0,.003],[0,.889],...arc(.247,.663,.251,.226,PI/2,-PI,8),[0,.437]]);
  stroke(2.611,[[.2,.449],[.555,.017]],.059,.084);
  stroke(3.269,[[0,.891],[.653,.891]]);
  stroke(3.269,[[.325,.904],[.325,0]],.062,.087);
  lay('alderCourtName',F);
}

// Piers line up with the existing third street post. Covers stop on the
// front faces of the hall grid, without extending through shop windows.
function portal(K,f){
  const {b,lit:lamp,emit,roll}=K,posts=streetGrid(f.volume.w),x=posts[2];
  const joints=[],covers=[],rails=[];
  for(const s of [-1,1]){
    const u=x*s;
    b(u,-.333,3.98,1.044,10.096,.847,pearl,stone,0,roll(),640);
    b(u,-.383,4.022,1.148,1.107,.946,basalt,stone);
    b(u,.724,4.037,1.179,.091,.96,zinc,metal);
    b(u,.815,4.038,1.159,.044,.912,gold,brass);
    b(u,9.69,4.091,1.147,.107,1.037,bronze,brass);
    b(u,9.798,4.049,1.193,.083,1.177,basalt,stone);
    for(let j=0;j<10;j++){
      const h=.929+j*.876;
      box(joints,u-.524,h,4.402,u+.524,h+.022,4.416);
      box(joints,u-.531,h,3.615,u-.519,h+.022,4.409);
      box(joints,u+.519,h,3.615,u+.531,h+.022,4.409);
    }
    // A tall opal lantern is read from the street through two bronze fins.
    b(u,1.292,4.454,.316,1.442,.136,court,metal);
    for(const d of [-1,1])b(u+d*.127,1.343,4.57,.033,1.338,.143,gold,brass);
    lamp(u,1.401,4.526,.22,1.184,.073,lit,1.96);
    for(const h of [1.344,1.661,2.304,2.583])b(u,h,4.591,.247,.039,.064,bronze,brass);

    // The glazed nursery fills the east bay up to the front jamb.
    // On this side only the upper gallery needs the full corner return.
    const e=f.host.L/2;
    const returnY=s===1?f.volume.alder.height+.312:-.334;
    if(s<0)b(-e-.052,returnY,2.176,.133,3.376-returnY,2.951,basalt,stone);
    else b((e+.052)*s,returnY,2.176,.133,8.901-returnY,2.951,basalt,stone);
    if(s===1)b(e+.052,-.334,3.466,.133,returnY+.334,.363,basalt,stone);
    b(s*(e-.072),-.332,3.717,.478,9.314,.247,pearl,stone);
    b(s*6.988,8.671,3.819,3.776,1.105,.456,zinc,metal);
    b(s*6.988,8.571,3.85,3.792,.103,.512,cedar,wood);
    for(const p of posts){
      if(p===x)continue;
      const thick=p===posts[0]?.144:.071;
      box(covers,s*p-thick/2,p===posts[0]?3.086:.332,3.527,s*p+thick/2,8.623,3.635);
      if(p!==posts[0])box(rails,s*p-.013,.349,3.631,s*p+.013,8.611,3.651);
    }
    for(const y of [3.227,7.233]){
      box(covers,s===1?0:-8.615,y-.137,3.556,s===1?8.615:0,y+.096,3.67);
      box(rails,s===1?0:-8.615,y+.015,3.666,s===1?8.615:0,y+.052,3.711);
    }
    // The door leaves are stacked against the fixed bays. Clear width 3.8m.
    for(const p of [2.019,3.17]){
      b(s*p,0,3.766,.075,2.908,.093,zinc,metal);
      b(s*p,2.851,3.833,.09,.089,.097,steel,metal);
    }
    for(const h of [.347,1.038,2.831])b(s*2.597,h,3.767,1.091,h<.4?.141:.062,.088,zinc,metal);
    b(s*2.011,.883,3.874,.052,.623,.057,bronze,brass);
    for(const h of [.933,1.411])b(s*2.012,h,3.827,.042,.046,.091,bronze,brass);
    b(s*5.973,.071,3.639,1.64,.17,.15,basalt,stone);
    b(s*6.84,-.263,3.608,3.614,.635,.116,basalt,stone);
    b(s*6.861,.372,3.641,3.646,.054,.214,pearl,stone);
  }
  // Sign tray stops below the spring of the existing barrel roof.
  b(0,7.483,4.009,8.173,2.204,.833,pearl,stone,0,.37,640);
  b(0,7.683,4.459,8.237,1.766,.106,court,metal,0,.44,640);
  for(const h of [7.607,9.464])b(0,h,4.479,8.277,.069,.171,bronze,brass);
  b(0,9.688,4.074,8.25,.081,.938,basalt,stone,0,.347,640);
  emit('alderCourtName',0,8.084,4.504,.926,1,1,cream,brass,0,.3,640);
  lamp(0,7.553,4.492,7.816,.027,.039,lit,1.92);
  for(const [name,F,c,m] of [['Joints',joints,basalt,stone],['Post',covers,zinc,metal],['Line',rails,bronze,brass]]){
    if(!MESH['alder'+name])lay('alder'+name,F);
    emit('alder'+name,0,0,0,1,1,1,c,m,0,.46,190);
  }
}

// A broad chamfered timber soffit shelters the ramp. Its suspension rods
// pin back to the gateway piers, not to the glass of the upper shops.
function awning(K){
  const {b,lit:lamp,emit}=K,ceiling=[],frame=[],rod=[],trim=[];
  const outline=[[-4.074,3.694],[4.074,3.694],[4.074,5.176],[3.052,6.334],[-3.052,6.334],[-4.074,5.176]];
  for(let j=0;j<outline.length;j++){
    const [x,z]=outline[j],[u,v]=outline[(j+1)%outline.length];
    const pt=(a,h,b)=>[a,h,b];
    const run=(F,l,H)=>quad(F,[pt(x,l,z),pt(u,l,v),pt(u,H,v),pt(x,H,z)],[v-z,0,x-u]);
    run(frame,3.337,3.542);run(trim,3.273,3.337);run(frame,3.123,3.273);
    if(j<3)continue;
    const [X,Z]=outline[j-1],[x0,z0]=outline[0];
    for(const s of [-1,1]){
      const h=s>0?3.542:3.123,a=pt(x,h,z);
      quad(s>0?frame:ceiling,[pt(x0,h,z0),pt(X,h,Z),a,a],[0,s,0]);
    }
  }
  // First triangle of the six sided soffit.
  const corner=(i,h)=>[outline[i][0],h,outline[i][1]];
  for(const h of [3.123,3.542]){
    const a=corner(2,h);
    quad(h>3.4?frame:ceiling,[corner(0,h),corner(1,h),a,a],[0,h>3.4?1:-1,0]);
  }
  for(let j=-17;j<=17;j++){
    const x=j*.23,v=6.192-Math.max(0,Math.abs(x)-3.037)*1.14;
    box(ceiling,x-.059,3.058,3.859,x+.059,3.126,v);
  }
  for(const s of [-1,1]){
    b(3.93*s,3.128,3.822,.301,.426,.406,court,metal);
    b(4.261*s,5.913,4.49,.232,.246,.223,bronze,brass);
    const start=[4.26*s,5.988,4.513],end=[2.86*s,3.556,6.026];
    tube(rod,[start,end],.04,8);
    tube(trim,[start,start.map((x,j)=>x*.86+end[j]*.14)],.073,8);
    box(frame,2.86*s-.127,3.534,5.869,2.86*s+.127,3.636,6.176);
    b(s*2.762,2.922,3.798,1.51,.109,.319,cedar,wood);
    b(s*3.478,0,3.762,.143,2.923,.165,cedar,wood);
    for(const h of [1.103,1.356,1.619])
      b(s*3.481,h,3.856,.129,.043,.034,gold,brass);
    for(let j=0;j<3;j++){
      const x=s*(.69+.906*j);
      b(x,3.01,4.966,.275,.057,.349,zinc,metal);
      lamp(x,2.993,4.966,.204,.026,.242,lit,2.74);
    }
  }
  b(0,2.917,3.769,4.098,.202,.283,court,metal);
  b(0,2.922,3.927,.331,.094,.109,steel,metal);
  lamp(0,2.947,3.986,.129,.034,.013,[.155,.873,.627],1.84);
  lamp(0,3.05,6.249,5.954,.073,.042,lit,2.066);
  for(const [name,F,c,m,r] of [['Slats',ceiling,cedar,wood,190],['Apron',frame,court,metal,640],
    ['Hangers',rod,zinc,metal,190],['Band',trim,gold,brass,190]]){
    if(!MESH['alder'+name])lay('alder'+name,F);
    emit('alder'+name,0,0,0,1,1,1,c,m,0,.68,r);
  }
}
function garden(K){
  const {b,emit,roll}=K;
  // The charging cradle and its rear access are already at u=5.78.
  // Keep the seat on the opposite side and both pavement turns open.
  for(const [x,v,w,h] of [[-6.907,4.176,3.006,.403],[7.768,4.269,1.356,.622]]){
    b(x,-.315,v,w,h+.265,.753,basalt,stone);
    b(x,h-.059,v,w+.047,.065,.813,pearl,stone);
    b(x,h+.004,v,w-.116,.024,.682,chestnut,stone);
    const n=Math.floor(w/.207);
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*(w-.323)/n;
      for(let k=0;k<3;k++){
        const a=2.395*(j*4+k),r=.676+.534*roll();
        emit('inBlade',u+.057*cos(a),h+.023,v+.109*sin(a),.165*r,.398*r,.368*r,
          k===0?fir:sage,8207,a,roll(),62);
      }
      if(j%3===0){
        const stem=.331+.123*roll();
        b(u,h+.023,v,.013,stem,.013,fir,wood);
        emit('inFloret',u,h+stem,v,.193,.149,.179,j%2?orange:cream,linen,j,roll(),62);
      }
    }
  }
  for(const x of [-7.971,-6.077]){
    b(x,-.287,4.891,.164,.527,.416,zinc,metal);
    b(x,.229,4.883,.197,.056,.504,steel,metal);
  }
  for(let j=0;j<4;j++)b(-7.021,.285,4.692+j*.131,2.47,.082,.116,shade(cedar,.918+.074*j),wood);
  // Two hanging banners use a pierced leaf motif derived from alder
  // foliage. Copper stems stand proud of the coloured canvas.
  const leaves=[];
  for(let j=0;j<4;j++){
    const s=j%2===1?1:-1,c=.151+j*.308;
    const tip=[s*.299,c+.39,0],mid=[s*.232,c+.124,0],base=[0,c,0],top=[s*.094,c+.268,0];
    quad(leaves,[base,mid,tip,top],[0,0,1]);
  }
  box(leaves,-.013,.066,-.009,.013,1.509,.007);
  if(!MESH.alderLeaves)lay('alderLeaves',leaves);
  for(const s of [-1,1]){
    const u=s*7.957;
    b(u,4.392,3.882,.952,3.496,.058,s<0?brick:patina,linen,0,.618,640);
    for(const h of [4.325,7.886]){
      b(u+s*.052,h,3.874,1.189,.067,.087,bronze,brass);
      b(s*8.58,h,3.716,.076,.067,.393,steel,metal);
    }
    emit('alderLeaves',u,5.068,3.925,1.126,1.429,1,cream,brass,0,.43,190);
  }
}

// A relief on the blank parking-side wall, with wide stone joints
// continuing the entrance coursing. All stonework stays on the wall,
// no extra column on the walking route around the corner.
function endWall(K,f){
  const {b,emit}=K,x=-f.host.L*.5;
  const footing=f.host.y-f.y;
  b(x-.05,footing,-.393,.124,.884-footing,8.092,basalt,stone);
  b(x-.09,.884,-.393,.208,.125,8.134,pearl,stone);
  b(x-.056,8.218,-.393,.132,.594,8.092,zinc,metal);
  b(x-.082,8.085,-.393,.177,.138,8.092,cedar,wood);
  for(const v of [-4.313,.676]){
    b(x-.086,1.009,v,.198,2.39,.228,pearl,stone);
    for(const y of [1.161,3.232])b(x-.116,y,v,.193,.103,.255,bronze,brass);
  }
  const v=2.048;
  b(x-.134,1.236,v,.066,1.953,1.98,court,metal);
  for(const y of [1.124,3.177])b(x-.139,y,v,.109,.115,2.143,gold,brass);
  emit('alderLeaves',x-.184,1.429,v,1.815,1.461,2,bronze,brass,-PI/2,.62,190);
  // Mechanical intake in the opaque service bay. Dark throat and a
  // forward rim leave depth between the pressed aluminium louvers.
  b(x-.052,1.655,-1.797,.111,1.211,3.773,zinc,metal);
  for(const h of [1.603,2.847])b(x-.084,h,-1.797,.191,.091,3.921,bronze,brass);
  for(let i=0;i<7;i++)b(x-.124,1.737+i*.163,-1.797,.109,.052,3.619,steel,metal,0,.73,148);
}

// The two service walls follow the upper leases. Their window boxes
// use the retained opaque store backs as the inside of the reveal.
// Lined planters and leaders follow Portland's stormwater section SW-231.
// https://www.portland.gov/ppd/infrastructure/managing-rain-your-property/planters
function elevations(world,f,K){
  const V=f.volume,A=V.alder,glass=glazing(world,f),e=f.host.L/2;
  const {emit,b,lit:light,roll}=K;
  const pipes=[],cap=[],fin=[];
  // Small turned pots use eight facets. They are seen behind the glass.
  if(!MESH.alderStoneware){
    const pot=[];
    tube(pot,[[0,0,0],[0,.121,0],[0,.601,0],[0,.857,0],[0,1,0],[0,.986,0],[0,.824,0]],
      t=>[.252,.294,.498,.264,.286,.229,.21][Math.round(t*6)],8);
    lay('alderStoneware',pot);
  }
  for(const side of [-1,1]){
    const X=d=>side*(e+d),east=side>0;
    const start=east?A.rear-.345:A.upper.rear-.381,stop=V.back+.568;
    const span=(start-stop)/5,top=east?.608:-4.462;
    const wall=(d,y,v,w,h,l,c,m,r=190)=>b(X(d),y,v,w,h,l,c,m,0,roll(),r);
    const strip=(F,d,y,v,w,h,l)=>{
      const x=X(d);
      box(F,x-w/2,y,v-l/2,x+w/2,y+h,v+l/2);
    };
    // Roof edge and high gutter reach back to the service corner.
    const centre=(top+stop)/2,length=top-stop;
    wall(.073,8.214,centre,.161,.593,length,zinc,metal,640);
    wall(.109,8.078,centre,.241,.14,length,cedar,wood,640);
    wall(.23,9.486,centre,.235,.214,length,basalt,metal,640);
    wall(.323,9.657,centre,.093,.076,length+.058,bronze,brass);
    wall(.069,-.275,(start+stop)/2,.15,1.146,start-stop,basalt,stone,640);
    wall(.093,.871,(start+stop)/2,.214,.116,start-stop,pearl,stone);
    // The projecting café roof has a separate set of smaller high lights.
    const bay=(v,w,split,h)=>{
      const h0=6.251-h/2;
      wall(.044,h0,v,.098,h,w,[.044,.073,.094],metal,640);
      for(const q of [-1,1]){
        wall(.198,h0,v+q*w/2,.404,h,.108,bronze,brass);
        wall(.231,6.189+q*h*.5,v,.479,.124,w+.214,pearl,stone,640);
      }
      glass.side(X(.249),v-w/2,v+w/2,h0,h0+h,side);
      for(let j=1;j<split;j++)strip(fin,.272,h0,v-w/2+j*w/split,.127,h,.061);
      strip(fin,.286,h0+h*.719,v,.12,.065,w);
      strip(cap,.452,h0+h,v,.154,.132,w+.271);
      // Slightly drawn shades stop at a different height in each bay.
      const drop=.327+roll()*.779;
      wall(.113,h0+h-drop,v,.023,drop,w-.14,shade(cream,.476+roll()*.37),linen);
    };
    if(east){
      bay(-2.356,5.405,5,2.506);
      wall(.096,4.002,-2.549,.226,.271,6.2,pearl,stone);
    }
    for(let j=0;j<=5;j++){
      const v=start-span*j,p=j%3===0?.394:.233;
      wall(.154,-.239,v,.324,9.13,p,pearl,stone,640);
      wall(.197,.263,v,.413,.761,p+.118,basalt,stone);
      wall(.199,8.021,v,.404,.168,p+.082,bronze,brass);
      if(j===5)continue;
      const mid=v-span/2,caseBay=east?j===0||j===2:j<2;
      const gardenBay=east?j===1||j===4:j===2||j===4;
      if((j===3&&east)||(j===2&&!east)){
        // Cedar screen over service duct, with deep shadow behind.
        wall(.058,4.422,mid,.121,3.415,span-.492,court,metal);
        for(let k=-5;k<=5;k++)strip(cap,.233,4.392,mid+k*.323,.309,3.474,.108);
      }else bay(mid,span-(j%2?1.489:.902),j%2?2:3,j%2?1.846:2.704);
      if(caseBay){
        const w=span-.812,v0=mid-w/2,v1=mid+w/2;
        // A separate display accessible to its tenant, above the grade
        // line. The public walkway stays outside the pane.
        wall(.046,.994,mid,.097,2.238,w,east?court:patina,metal);
        wall(.286,.612,mid,.581,.471,w+.084,basalt,stone);
        for(const z of [v0,v1])wall(.294,1.05,z,.606,2.194,.087,cedar,wood);
        for(const h of [1.07,3.173])wall(.324,h,mid,.659,.101,w+.227,pearl,stone);
        for(const z of [v0,mid,v1])strip(fin,.597,1.151,z,.088,2.022,.055);
        glass.side(X(.571),v0,v1,1.156,3.196,side);
        light(X(.464),3.11,mid,.093,.071,w-.299,lit,2.27);
        // The awning ends on solid brick beyond each jamb.
        wall(.69,3.281,mid,1.386,.168,w+.356,zinc,metal,640);
        wall(1.372,3.228,mid,.095,.174,w+.388,gold,brass);
        for(const z of [v0,v1]){
          tube(pipes,[[X(.041),4.269,z],[X(1.238),3.423,z]],.031,5);
          strip(cap,.072,4.19,z,.156,.172,.152);
        }
        for(let i=0;i<4;i++){
          const z=mid+(i-1.5)*w*.232,h=.154+roll()*.603;
          wall(.318,1.171,z,.394,h,w*.202,shade(cream,.527+roll()*.401),stone,148);
          const t=1.171+h;
          if(!east&&j===0){
            // Jacketed books facing the street in the bookseller’s window.
            const c=[brick,zinc,orange,patina][i],H=.41+roll()*.163;
            wall(.332,t,z,.118,H,.407,c,linen,62);
            wall(.398,t+.246,z,.019,.117,.34,cream,linen,62);
            strip(fin,.398,t+.09,z,.018,.018,.22);
          }else if(east&&j===2){
            // Cut-stem arrangements in the bay belonging to the florist.
            const d=.272+.035*i,H=.359+i*.034;
            emit('alderStoneware',X(.31),t,z,d,H,d,i%2?patina:cream,brass,i,roll(),62);
            for(const side of [-1,0,1]){
              const head=t+H+.221+roll()*.274;
              const v=z+side*.058;
              wall(.31,t+H-.073,v,.015,head+.105-(t+H),.015,fir,wood,62);
              emit('inFloret',X(.31),head,v,.202,.199,.193,[orange,brick,cream][(i+1+side)%3],linen,i,roll(),62);
            }
          }else{
            const r=.289+.106*roll(),H=r*(.994+roll()*.79);
            emit('alderStoneware',X(.297),t,z,r,H,r,[brick,cream,orange,patina][(i+j)%4],brass,i,roll(),62);
            if(east)emit('inArcRosette',X(.303),t+H-.035,z,.364,.34+roll()*.284,.624,fir,8207,i,roll(),62);
          }
        }
      }else if(gardenBay){
        const w=span-.691,p=mid+.467*w,soil=(east?.341:.211)-mid*.024;
        // Real roof-to-planter leader. Hopper, restrained pipe, kicker
        // and a small stone splash apron at the inlet.
        wall(.262,9.125,p,.349,.388,.353,zinc,metal);
        tube(pipes,[[X(.254),9.193,p],[X(.254),soil+.496,p],[X(.517),soil+.257,p]],.084,8);
        for(const h of [1.36,4.078,7.988])strip(fin,.132,h,p,.359,.075,.207);
        wall(.46,-.127,mid,.917,soil+.127,w,basalt,stone);
        wall(.464,soil,mid,.892,.023,w-.091,chestnut,stone);
        wall(.909,soil,mid,.097,.124,w,pearl,stone);
        for(const q of [-1,1])wall(.418,soil,mid+q*(w/2-.037),.892,.126,.075,pearl,stone);
        wall(.542,soil+.02,p-.147,.427,.073,.386,steel,stone);
        for(let i=1;i<=8;i++){
          const z=p-.184-i*(w-.402)/8,d=.49+.234*roll();
          emit('inArcRosette',X(.474+.123*sin(i*2)),soil,z,d,d*(.759+roll()),d,
            [sage,fir,[.174,.301,.19]][i%3],8207,i,roll(),148);
        }
        // Trellis set behind planting with a clear service strip for the leader.
        for(let k=-2;k<=2;k++)strip(cap,.129,soil+.113,mid+k*.591,.12,3.347,.069);
        for(let k=0;k<4;k++)strip(fin,.19,1.203+k*.697,mid,.106,.056,2.784);
        emit('alderLeaves',X(.256),1.334,mid,1.673,1.347,1,gold,brass,side*PI/2,.44,190);
      }else{
        wall(.131,1.53,mid,.289,2.024,span-.74,court,metal);
        for(let i=0;i<8;i++)strip(fin,.297,1.581+i*.241,mid,.192,.052,span-.892);
      }
    }
  }
  for(const [name,F,color,m] of [['Drain',pipes,bronze,brass],['Rib',cap,cedar,wood],['Fin',fin,zinc,metal]]){
    if(!MESH['alder'+name])lay('alder'+name,F);
    emit('alder'+name,0,0,0,1,1,1,color,m,0,.48,190);
  }
  glass.finish(V.center);
}

export function arcadeEntry(w,f,K){
  lettering();portal(K,f);awning(K);garden(K);endWall(K,f);
  elevations(w,f,K);
  windowWalk(w,f,K);
  for(const [key,label,u,v,y,yaw,pitch,fov] of [
    ['aldercourt','Alder Court',-4.611,20.944,1.671,-15,-12,68],
    ['hallwalk','Retail canopy',2.654,11.539,1.583,17,-18,79],
    ['alderbench','Garden seat',-8.588,6.786,1.287,-49,1,76],
    ['alderwalk','Alder windows',15,-3,1.86,38,-12,75],
    ['alderroof','Above the arcade',21.1,16.312,27.341,35,28,63]
  ]){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+y,z,yaw:yaw+f.a*180/PI,pitch,fov,dist:0,mood:'day'};
    w.walkSpots.push(shot);f.looks.push({id:key,key,label});
  }
  const [x,z]=f.at(-7.021,5.122);
  f.property.fixtures.push({role:'garden seat',x,z,y:f.y+.367});
}

// The car park falls toward the crossing. The paving follows that grade
// in the long direction and drops to meet the drive at both ends.
function windowWalk(world,f,K){
  const {b,emit,cyl,lit}=K;
  const level=(v,u=11.895)=>world.plan.ground.at(...f.at(u,v)).y-f.y+.174;
  const lo=-27.686,hi=3.556,step=.117,outer=13.507;
  // High edge of inRamp is local -z. Turn the whole section around
  // when the lower end of the path faces the receiving lane.
  function paving(x,X,a,A,rise,drop,c,mat=stone){
    const lane=x<0?-11.895:11.895;
    const y=level(a,lane)+rise,Y=level(A,lane)+drop,h=Math.abs(y-Y)/.946;
    emit('inRamp',(x+X)/2,Math.max(y,Y)-h,(a+A)/2,X-x,h,A-a,c,mat,y>Y?0:PI,.37,190);
  }
  const buff=[.426,.366,.284],terrace=[.564,.497,.402];
  const strips=[[10.374,10.802,basalt],[10.802,12.862,terrace],[12.862,13.272,buff],[13.272,outer,pearl]];
  for(const [a,u,c] of strips){
    const mat=c===terrace?tile|64:stone;
    paving(a,u,lo,hi,step,step,c,mat);
    paving(a,u,hi,hi+1.815,step,.007,c,mat);
    paving(a,u,lo-1.865,lo,.007,step,c,mat);
  }
  // On the west side keep the downpipe in the dark service strip and
  // bring the covered path down to the crossing and the receiving apron.
  // The drive has a crossfall too. Keep the inner lip above its high side.
  const west=[[-12.82,-12.591,pearl],[-12.591,-12.247,basalt],[-12.247,-9.527,terrace],[-9.527,-9.017,buff]];
  for(const [a,u,c] of west){
    const mat=c===terrace?tile|64:stone;
    for(const [v,z,y,h] of [[-8.971,-6.796,.036,.121],[-6.796,3.995,.121,.121],[3.995,6.11,.121,.036]]){
      paving(a,u,v,z,y,h,c,mat);
      // A thin wedge needs a haunch where its toe stands above the drive.
      const low=Math.min(level(v,-11.895)+y,level(z,-11.895)+h);
      b((a+u)/2,low-.231,(v+z)/2,u-a-.005,.230,z-v-.005,basalt,stone);
    }
  }
  for(const z of [-6.402,-1.437,3.584]){
    const x=-12.419,y=level(z,-11.895)+.121;
    b(x,y-.025,z,.288,.044,.43,zinc,metal);
    for(let j=-4;j<=4;j++)b(x,y-.005,z+j*.044,.253,.032,.017,steel,metal);
  }
  // The café stands proud of the remaining storefronts.
  paving(8.946,10.374,lo,-5.624,step,step,buff,tile|128);
  paving(8.946,10.374,lo-1.865,lo,.007,step,buff,tile|128);
  // Keep a clear path between the café window and street furniture.
  for(const z of [2.717,-5.447,-15.338,-23.261,-27.523]){
    const y=level(z)+step,x=13.061;
    cyl(x,y-.022,z,.184,.761,zinc);
    cyl(x,y+.713,z,.166,.127,cream,7);
    cyl(x,y+.838,z,.212,.043,bronze,brass);
    b(x,y+.858,z,.189,.047,.162,zinc,metal);
  }
  for(const [x,z] of [[9.914,-10.669],[9.927,-21.527]]){
    const y=level(z)+step;
    for(const q of [-1,1]){
      b(x,y-.044,z+q*.737,.432,.413,.103,zinc,metal);
      b(x-.187,y+.309,z+q*.737,.082,.532,.087,zinc,metal);
    }
    for(let i=-2;i<=2;i++)b(x+i*.101,y+.352,z,.088,.071,1.988,cedar,wood);
    for(let i=0;i<3;i++)b(x-.132,y+.517+i*.116,z,.052,.101,1.948,cedar,wood);
    lit(x+.154,y+.304,z,.039,.04,1.436,[1,.717,.45],1.58);
  }
}
