// Tower corner unit. Joinery and textiles share a few instanced profiles.
// All heights are relative to the apartment floor.
import {wood,linen,tile,metal,stone,china,brass,paper,porcelain,ink,steel,blue,mist,rust,honey,bronze,green,walnut,lamp,shade,glow as opal} from './room-kit.js';
import {MESH,lay} from '../meshes.js';
const {PI,sin,cos,hypot}=Math;
const plum=[.334,.132,.161],oak=[.514,.293,.137],lagoon=[.053,.17,.174];
export function profiles(){
  if(MESH.inTwill)return;
  // A continuous fold down the end of the chaise. The second mesh is a
  // narrow woven band. Both share boundary samples, avoiding decal overlap.
  const plain=[],band=[],rows=[[0,.933],[.18,.96],[.34,.936],[.59,.95],[.74,.957],[.846,.948],[.91,.921],[.956,.831],[.974,.693],[.982,.402],[.981,.139],[.992,.034]];
  const point=(i,j)=>{
    const [v,y]=rows[j],u=i/48,fold=.59*sin(31*u+.74*v)+.41*cos(16*u-2*v);
    const d=j>7?1:0;
    return [u-.5,(y+(.026+.015*d)*fold+.014*cos(u*18+v*24)),v-.5+.016*d*fold];
  };
  for(let i=0;i<48;i++)for(let j=0;j<rows.length-1;j++){
    const P=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
    const norm=([x,y,z],p,q)=>{
      const a=p[0]-x,b=p[1]-y,c=p[2]-z,d=q[0]-x,e=q[1]-y,f=q[2]-z;
      const n=[b*f-c*e,c*d-a*f,a*e-b*d],l=hypot(...n);
      return n.map(t=>t/l);
    };
    const N=P.map((v,k)=>norm(v,P[(k+1)%4],P[(k+3)%4]));
    const mesh=(i%16===1||i%16>=12||j===9)?band:plain;
    mesh.push({P,N},{P:P.slice().reverse(),N:N.slice().reverse().map(n=>n.map(v=>-v))});
  }
  lay('inTwill',plain); lay('inStripe',band);
  // A continuous rolled lip and a genuine inner wall, including the bottom
  // below water level. The open top is visible from the bathroom threshold.
  const tub=[],rings=[[.002,0],[.35,0],[.414,.076],[.482,.694],[.499,.927],[.493,.98],[.479,1],[.454,.974],[.437,.685],[.379,.233],[.35,.173],[.002,.173]];
  for(let j=1;j<rings.length;j++)for(let i=0;i<56;i++){
    const p=rings[j-1],q=rings[j],dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy);
    const at=([r,y],a)=>[r*sin(a),y,r*cos(a)],n=a=>[dy*sin(a)/l,-dx/l,dy*cos(a)/l];
    const a=2*PI*i/56,b=2*PI*(i+1)/56;
    tub.push({P:[at(p,a),at(p,b),at(q,b),at(q,a)],N:[n(a),n(b),n(b),n(a)]});
  }
  lay('inSoak',tub);
  // Semicircular return for the island and stone top, flat side at -Z.
  const end=[];
  for(let i=0;i<36;i++){
    const a=PI*(i/36-.5),b=a+PI/36,at=(t,y)=>[.5*sin(t),y,cos(t)-.5];
    const normal=t=>[sin(t),0,.5*cos(t)];
    end.push({P:[at(a,0),at(b,0),at(b,1),at(a,1)],N:[normal(a),normal(b),normal(b),normal(a)]});
    for(const y of [0,1]){
      const center=[0,y,-.5],P=[center,at(y?a:b,y),at(y?b:a,y),center];
      P[3]=P[2];end.push({P,N:Array(4).fill([0,y*2-1,0])});
    }
  }
  lay('inBullnose',end);
  // Individual textile panels share edge positions and smooth normals. The
  // folded runner adds loft to the same skin so it cannot fight the duvet.
  // Drape and palette reference, Ellie Watson's Gold Coast home
  // https://bedthreads.com/blogs/journal/ellie-watson-home-tour-interview
  const quilt=[[],[],[]],pts=[],normals=[];
  const sample=(i,j)=>{
    const u=Math.min(i,28)/28,v=Math.min(1,Math.max(-1,(j-20)/15));
    const side=Math.max(0,Math.abs(j-20)-15)/5,foot=Math.max(0,i-28)/6;
    const ang=side*1.5,fold=foot*1.5;
    const a=sin(17*u+3*v),w=cos(18*v-3*u)+.43*sin(34*v+4*u);
    const rise=(i>=16&&i<=26?.036:i===2?.038:0);
    const x=-.707+1.367*u+.126*sin(fold)+.019*w+.03*side*a;
    const z=v*(.891+.141*sin(ang)+.018*a+.021*foot*w);
    const y=.707+rise+.013*w+.014*a+.006*cos(48*u+2*v)
      -.349*(1-cos(fold))-.318*(1-cos(ang))+.172*side*foot;
    return [x,y,z];
  };
  for(let i=0;i<=34;i++){
    pts[i]=[];normals[i]=[];
    for(let j=0;j<=40;j++){
      pts[i][j]=sample(i,j);
      const diff=(p,q)=>p.map((k,n)=>k-q[n]);
      const [a,b,c]=diff(sample(i,Math.min(j+1,40)),sample(i,Math.max(j-1,0)));
      const [d,e,f]=diff(sample(Math.min(i+1,34),j),sample(Math.max(i-1,0),j));
      const n=[b*f-c*e,c*d-a*f,a*e-b*d],l=hypot(...n);
      normals[i][j]=n.map(k=>k/l);
    }
  }
  for(let i=0;i<34;i++)for(let j=0;j<40;j++){
    const corners=q=>[q[i][j],q[i][j+1],q[i+1][j+1],q[i+1][j]];
    const dye=(i===17||i===24)?2:(i>=16&&i<26)?1:0;
    quilt[dye].push({P:corners(pts),N:corners(normals)});
  }
  quilt.forEach((faces,i)=>lay('inDuvet'+i,faces));
  const globe=[];
  for(let i=0;i<20;i++)for(let j=0;j<12;j++){
    const at=(a,b)=>[sin(a*PI/10)*sin(b*PI/12),-cos(b*PI/12),cos(a*PI/10)*sin(b*PI/12)];
    const N=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
    const P=N.map(([x,y,z])=>[x*.5,.5+y*.5,z*.5]);
    if(!j){P[1]=P[2];N[1]=N[2]}else if(j===11)P[3]=P[2];
    globe.push({P,N});
  }
  lay('inOpaline',globe);
}
export function joinery({K,Y,block:b,object:o,glow:g,H}){
  profiles();
  const c=(x,y,z,...args)=>K.cyl(x,Y+y,z,...args);
  // Narrow shadow lines between doors, recessed toe kicks, two appliance
  // columns, task lighting and honed stone upstand behind the induction hob.
  b(-5.351,.006,1.798,.662,.139,5.012,ink,metal);
  b(-5.321,.127,1.798,.766,.786,5.013,walnut);
  b(-5.291,.914,1.798,.929,.058,5.019,paper,stone);
  b(-5.681,.962,1.801,.089,.798,5.032,[.64,.535,.392],stone);
  b(-5.476,1.715,.855,.483,1.202,3.139,walnut);
  b(-5.649,1.715,3.052,.121,1.202,1.256,honey,wood,0,.401);
  b(-5.413,2.907,1.801,.648,H-2.903,5.034,paper,stone);
  for(let i=0;i<8;i++){
    const z=-.401+i*.628;
    if(i===0||i===7){
      b(-5.204,.102,z,.759,2.814,.619,oak);
      if(!i){
        for(const y of [.488,1.136]){
          b(-4.809,y,z,.043,.635,.601,ink,metal);
          b(-4.781,y+.07,z,.024,.409,.513,blue,metal);
          b(-4.744,y+.497,z,.064,.027,.492,steel,metal);
          for(const q of [-1,1])o('disc',-4.775,y+.537,z+q*.211,.048,.048,.038,mist,metal,PI/2);
          g(-4.779,y+.548,z,.012,.029,.09,lamp,1.12);
        }
      }else{
        b(-4.799,.793,z+.238,.056,.852,.034,bronze,brass);
        b(-4.816,.688,z,.024,.013,.614,walnut);
      }
      continue;
    }
    for(let j=0;j<3;j++){
      const y=.139+j*.26;
      b(-4.916,y,z,.074,.241,.614,shade(oak,.966+.043*K.roll()));
      b(-4.861,y+.186,z,.046,.014,.199,bronze,brass);
    }
    if(i===5||i===6){
      const y=i===5?1.715:2.252;
      b(-5.392,y,3.052,.438,.05,1.255,shade(oak,.98+.045*K.roll()));
      b(-5.168,y+.009,3.052,.014,.027,1.249,bronze,brass);
      continue;
    }
    b(-5.21,1.717,z,.066,1.199,.616,shade(oak,.98+.045*K.roll()));
    b(-5.165,1.758,z+(i%2?.263:-.263),.036,.285,.024,bronze,brass);
  }
  g(-5.249,1.683,1.799,.065,.031,3.711,lamp,2.04);
  b(-5.265,.974,1.552,.575,.024,.861,ink,metal);
  for(const q of [-1,1])for(const r of [-1,1])
    o('inHoop',-5.272+q*.131,.998,1.55+r*.194,.207,.003,.207,steel,metal);
  o('inCask',-5.397,1.002,1.358,.215,.173,.215,lagoon,china);
  c(-5.397,1.173,1.358,.23,.015,steel);c(-5.397,1.187,1.358,.054,.023,ink);
  b(-5.177,1.146,1.358,.244,.038,.042,walnut);
  for(let i=0;i<3;i++)K.bottle(-5.481,Y+.973,2.081+i*.148,[blue,green,walnut][i],.69+.084*i);
  b(-5.314,.973,.396,.483,.036,.461,honey);
  o('inBread',-5.331,1.012,.42,.277,.108,.172,[.62,.317,.115],linen,.27);
  // The sink is a hole in the top with four returns, a drain and the lower
  // cabinet ending below it. The seating end curls around the last stool.
  const x=-3.213,left=x-.6345,right=x+.6345,end=3.025;
  b(x,.004,1.314,.927,.119,3.311,ink,metal);
  b(x,.116,1.316,1.009,.593,3.418,plum);
  b(x,.705,1.951,1.009,.215,2.148,plum);
  for(const dx of [-1,1])b(x+dx*.493,.704,1.316,.026,.215,3.418,plum);
  o('inBullnose',x,.116,end+.251,1.009,.804,.502,plum);
  for(let j=0;j<42;j++)b(x+.516,.117,-.35+j*.08,.034,.801,.036,shade(plum,1.321));
  for(let j=-19;j<=19;j++){
    const a=j*PI/40;
    b(x+.513*sin(a),.116,end+.512*cos(a),.023,.801,.032,shade(plum,1.321),wood,a);
  }
  function slab(x0,x1,z0,z1){b((x0+x1)/2,.918,(z0+z1)/2,x1-x0,.069,z1-z0,paper,stone)}
  slab(left,right,-.508,.121);slab(left,-3.602,.121,.811);slab(-3.081,right,.121,.811);slab(left,right,.811,end);
  o('inBullnose',x,.918,end+.31725,1.269,.069,.6345,paper,stone);
  b(-3.341,.745,.466,.544,.035,.704,steel,metal);
  for(const q of [-1,1]){
    b(-3.341+q*.255,.776,.466,.018,.209,.694,steel,metal);
    b(-3.341,.775,.466+q*.341,.518,.209,.015,steel,metal);
  }
  c(-3.352,.78,.462,.088,.004,ink);
  c(-3.695,.987,.457,.044,.351,bronze,brass);
  b(-3.537,1.307,.457,.353,.041,.048,bronze,brass);
  c(-3.383,1.237,.457,.052,.096,bronze,brass);
  b(-3.713,1.078,.567,.031,.031,.251,bronze,brass);
  c(-3.598,.988,.982,.071,.137,green,china);
  b(-3.559,1.124,.982,.121,.026,.032,steel,metal);
  o('inDish',x,.988,2.644,.447,.128,.447,lagoon,china);
  for(let k=0;k<7;k++){
    const r=k===6?0:.107,t=k*PI/3;
    o('inFruit',x+r*sin(t),k===6?1.133:1.047,2.644+r*cos(t),.113,.098,.108,k%3?[.856,.442,.037]:green,china);
  }
  for(let j=0;j<3;j++){
    const z=.467+1.092*j;
    c(-2.105,0,z,.373,.06,ink);c(-2.105,.044,z,.054,.587,bronze,brass);
    o('inHoop',-2.105,.223,z,.361,.023,.361,bronze,brass);
    o('inSeat',-2.105,.613,z,.441,.116,.464,oak,linen);
    o('inSeat',-1.901,.706,z,.079,.283,.429,plum,linen);
    // Opal drops and the open shelf use the same language of soft returns
    // as the island. https://www.zephyrandstone.com.au/blog/modern-home-designs-with-curves-and-arches
    const px=-3.172-(j-1)*.298,py=[2.077,2.374,2.115][j];
    c(px,py+.433,z,.012,H-py-.469,ink);
    c(px,H-.051,z,.158,.05,bronze,brass);
    c(px,H-.068,z,.096,.017,ink);
    c(px,py+.37,z,.112,.056,bronze,brass);
    c(px,py+.419,z,.065,.044,bronze,brass);
    o('inOpaline',px,py,z,.419,.386,.419,[1,.787,.531],opal,0,1.845,148);
    // Small breakfast cups on the shelf, finished with a dark glaze rim.
    const v=2.565+j*.208,dye=[mist,lagoon,rust][j];
    o('inCup',-5.318,1.765,v,.128,.119,.128,dye,china);
    b(-5.316,1.803,v+.068,.028,.052,.049,dye,china);
    o('inHoop',-5.318,1.875,v,.127,.009,.127,walnut,china);
    o('inDish',-5.365,2.302+.049*j,2.715,.332,.071,.332,j===1?mist:paper,china);
    o('inDish',-5.343,1.765+.055*j,3.384,.279,.079,.279,j===2?lagoon:paper,china);
  }
  morning(o,g);
}
// Scale detail has independent finish seeds so additions here leave the
// operator's furnishings and the living-room rug pattern untouched.
function morning(o,g){
  const e=(mesh,x,y,z,w,h,d,col,mat=wood,a=0)=>o(mesh,x,y,z,w,h,d,col,mat,a,.477,62);
  const b=(...args)=>e('box',...args);
  // Hand-glazed splashback, narrow canopy and grease filter above the pan.
  for(let i=0;i<10;i++)for(let j=0;j<3;j++){
    const colour=shade([.214,.341,.283],.937+.124*sin(19*i+3*j));
    b(-5.63,.975+.232*j,.889+i*.146,.023,.227,.141,colour,tile);
  }
  b(-5.355,1.606,1.55,.591,.073,1.273,steel,metal);
  for(let i=0;i<6;i++)b(-5.422,1.599,1.55+(i-2.5)*.161,.291,.009,.123,ink,metal);
  g(-5.124,1.595,1.55,.026,.013,1.075,lamp,1.916);
  // The countertop espresso machine faces +X into the working aisle.
  const v=3.126;
  b(-5.295,.974,v,.454,.052,.353,steel,metal);
  b(-5.439,1.024,v,.162,.328,.344,lagoon,metal);
  b(-5.301,1.238,v,.411,.147,.349,lagoon,metal);
  b(-5.085,1.251,v,.033,.109,.329,steel,metal);
  for(const dz of [-.111,.111])e('disc',-5.058,1.282,v+dz,.052,.052,.036,ink,metal,PI/2);
  e('disc',-5.064,1.265,v,.079,.079,.021,paper,china,PI/2);
  b(-5.048,1.277,v,.009,.027,.005,ink,metal);
  e('cyl',-5.191,1.193,v,.091,.047,.091,bronze,brass);
  b(-5.084,1.201,v,.187,.023,.024,walnut,wood,-.247);
  e('cyl',-5.184,1.059,v+.127,.012,.18,.012,steel,metal);
  for(let i=-3;i<=3;i++)b(-5.209,1.026,v+.041*i,.211,.004,.011,ink,metal);
  e('inCup',-5.195,1.031,v,.09,.089,.09,paper,china);
  b(-5.193,1.065,v-.055,.019,.037,.034,paper,china);
  e('inCask',-5.308,.974,2.723,.18,.239,.18,honey,wood);
  e('cyl',-5.308,1.211,2.723,.184,.025,.184,walnut,wood);
  e('inJar',-5.374,2.302,3.269,.303,.421,.303,lagoon,china);
  e('inCask',-5.308,2.302,3.504,.153,.243,.153,rust,china);
  b(-5.36,2.852,3.052,.398,.056,1.249,oak);
  g(-5.24,2.841,3.052,.026,.013,1.186,lamp,1.102);
  // Place setting at the middle stool. Keep the prep strip on the sink side.
  b(-2.902,.988,1.574,.421,.006,.573,[.247,.308,.198],linen);
  for(const s of [-1,1])b(-2.902,.994,1.574+s*.242,.419,.002,.017,paper,linen);
  e('inDish',-2.87,.995,1.592,.291,.048,.291,porcelain,china);
  e('inBread',-2.868,1.019,1.59,.188,.068,.114,honey,linen,-.472);
  e('inCup',-3.119,.989,1.869,.113,.116,.113,rust,china);
  e('cyl',-3.119,1.082,1.869,.094,.005,.094,walnut,china);
  b(-3.058,1.029,1.869,.041,.047,.023,rust,china);
  b(-2.876,.995,1.39,.153,.008,.015,bronze,brass);
  e('inDish',-2.978,.995,1.39,.055,.018,.038,bronze,brass);
}
export function privateRooms({K,Y,block:b,object:o,glow:g,H}){
  const c=(x,y,z,...args)=>K.cyl(x,Y+y,z,...args);
  // Recessed wardrobe behind the headboard is accessed from the foot-side
  // return. The upholstered headboard faces the foot of the bed (+X).
  b(-5.656,.015,-3.337,.109,1.265,2.697,walnut);
  for(let i=0;i<8;i++)o('inSeat',-5.557,.268,-4.495+i*.325,.134,.987,.311,lagoon,linen);
  b(-4.411,.014,-3.345,1.974,.272,1.873,walnut);
  o('inSeat',-4.387,.246,-3.345,2.175,.241,1.948,mist,linen);
  o('inPillow',-4.387,.466,-3.345,2.165,.154,1.929,paper,linen);
  for(const q of [-1,1]){
    o('inPillow',-5.125,.601,-3.345+q*.481,.462,.203,.832,porcelain,linen,-.09*q);
    o('inPillow',-4.891,.638,-3.345+q*.489,.353,.24,.54,q===1?plum:lagoon,linen,.034*q);
  }
  [paper,plum,[.813,.437,.22]].forEach((dye,i)=>o('inDuvet'+i,-3.97,0,-3.346,1,1,1,dye,linen));
  for(let i=-1;i<=1;i+=2){
    const z=-3.345+1.323*i;
    b(-5.299,.264,z,.548,.303,.505,honey);
    b(-5.021,.35,z,.033,.159,.452,walnut);
    b(-4.981,.412,z,.067,.019,.137,bronze,brass);
    b(-5.654,1.508,z,.166,.103,.167,bronze,brass);
    b(-5.451,1.537,z,.354,.04,.04,bronze,brass);
    o('inShade',-5.275,1.406,z,.302,.158,.302,plum,metal);
    g(-5.275,1.389,z,.172,.043,.168,lamp,1.837);
    if(i===1)K.mug(-5.158,Y+.567,z,mist);
    else for(let j=0;j<3;j++)b(-5.269,.568+j*.031,z,.264,.03,.183,j===1?rust:green,linen,.12*j);
  }
  // Tall bookcase at the end of the wardrobe, grouped paperbacks and a
  // shallow shelf for the parcel return and keys just inside the entry.
  for(const x of [-2.139,-.975])b(x,.031,-5.401,.058,2.758,.562,walnut);
  for(let i=0;i<7;i++){
    const y=.075+i*.442;
    b(-1.563,y,-5.38,1.133,.046,.508,honey);
    if(i<6&&i!==3)K.books(-2.027,Y+y+.046,-5.263,6+(i%3)*2);
    else if(i===3)o('inJar',-1.624,y+.046,-5.264,.259,.377,.267,lagoon,china);
  }
  b(1.644,.81,-4.802,.275,.149,1.093,walnut);
  o('inDish',1.646,.96,-4.521,.232,.054,.239,mist,china);
  for(let j=0;j<4;j++)b(1.687,1.342,-4.947+j*.151,.153,.046,.026,bronze,brass);
  K.plant(-1.974,Y,-2.468,.825,plum);
  b(-2.483,.01,-3.358,1.395,.022,2.081,[.553,.386,.245],linen);
  // Raised walnut veneer leaves with recessed seams behind the existing
  // vertical brass pulls. A high picture rail leaves the bedside aisle free.
  for(let j=0;j<5;j++){
    const x=-5.173+.612*j;
    b(x,.118,-5.065,.591,2.321,.028,shade(honey,.683+.028*cos(j)),wood,0,.18+j*.107);
    b(x,2.462,-5.066,.591,.379,.027,oak,wood,0,.326);
  }
  b(-3.95,2.429,-5.025,3.041,.026,.078,walnut,wood,0,.67);
  b(-3.976,1.291,-1.777,1.495,.047,.154,oak,wood,0,.185);
  b(-3.976,1.336,-1.846,1.493,.028,.021,bronze,brass,0,.287);
  for(const [x,w,h,col] of [[-4.386,.511,.694,plum],[-3.864,.428,.516,lagoon]]){
    b(x,1.338,-1.729,w,h,.046,bronze,brass,0,.51);
    b(x,1.362,-1.755,w-.051,h-.049,.015,paper,linen,0,.51);
    b(x,1.403,-1.767,w-.139,h-.161,.013,col,linen,0,.76);
    o('disc',x-.041,1.462,-1.779,w*.426,w*.426,.012,oak,linen,0,.72);
    for(let j=0;j<3;j++)b(x+.052+j*.032,1.447,-1.79,.014,h*.492,.008,mist,linen,0,.46);
  }
  o('inJar',-3.463,1.338,-1.778,.121,.205,.121,mist,china,0,.51);
  for(const sign of [-1,1]){
    for(const [d,w,col] of [[.84,.08,plum],[.918,.019,lagoon],[.756,.018,walnut]]){
      b(-2.483,.032,-3.358+d*sign,1.391,.003,w,col,linen,0,.256);
    }
  }
  // Privacy screen is a sliding pocket between the sleeping space and
  // inner entry. The present fixed-open state leaves a clear passage.
  b(-.509,.012,-2.447,.102,2.826,1.421,walnut);
  for(let i=0;i<11;i++)b(-.44,.061,-3.065+i*.122,.055,2.718,.044,oak);
  b(-.513,2.81,-3.704,.182,.142,4.058,walnut);
  // Stone threshold and tiled wet wall. No horizontal vanity surface
  // extends into the bath or circulation. Privacy louvres face the city.
  b(3.818,.001,-3.756,3.729,.027,3.96,[.354,.338,.271],stone);
  b(3.795,.029,-5.683,3.661,H-.036,.111,lagoon,tile);
  b(3.832,2.675,-5.516,3.723,.139,.331,walnut);
  g(3.798,2.639,-5.401,3.507,.032,.072,lamp,1.786);
  for(let j=0;j<18;j++)b(5.605,.122,-5.51+j*.209,.171,2.341,.072,oak,wood,.573);
  b(5.581,.078,-3.732,.219,.079,3.786,walnut);
  b(5.581,2.459,-3.732,.219,.079,3.786,walnut);
  o('inSoak',3.826,.029,-4.863,1.958,.666,1.023,porcelain,china);
  c(4.991,.031,-4.966,.071,.941,bronze,brass);
  b(4.791,.926,-4.961,.449,.043,.055,bronze,brass);
  c(4.586,.823,-4.964,.053,.108,bronze,brass);
  b(4.994,.824,-4.833,.027,.022,.274,bronze,brass);
  c(4.108,.143,-4.864,.092,.009,steel);
  b(2.361,.273,-3.009,.693,.561,1.943,walnut);
  for(const q of [-1,1]){
    b(2.714,.319,-3.009+q*.462,.033,.419,.902,oak);
    b(2.749,.652,-3.009+q*.462,.052,.018,.162,bronze,brass);
    b(2.098,1.241,-3.009+q*.822,.067,1.072,.051,bronze,brass);
    g(2.127,1.259,-3.009+q*.822,.028,1.028,.042,lamp,1.919);
  }
  b(2.392,.835,-3.009,.769,.061,2.015,paper,stone);
  o('inDish',2.484,.897,-3.039,.512,.164,.525,paper,china);
  o('disc',2.064,1.181,-3.005,1.25,1.25,.106,bronze,brass,PI/2);
  o('disc',2.123,1.214,-3.005,1.182,1.182,.027,mist,metal,PI/2);
  b(2.255,1.148,-3.022,.411,.045,.042,bronze,brass);
  c(2.444,1.087,-3.022,.051,.091,bronze,brass);
  K.bottle(2.381,Y+.896,-3.669,green,.596);
  for(let i=0;i<3;i++)o('inSeat',2.414,.897+i*.063,-2.379,.334,.066,.316,i===1?lagoon:paper,linen);
  b(3.596,.03,-3.108,1.173,.016,1.532,paper,linen);
  b(3.091,1.267,-1.864,1.012,.039,.07,bronze,brass);
  for(const q of [-1,1])b(3.091+q*.495,1.267,-1.812,.034,.039,.164,bronze,brass);
  for(const q of [-1,1])o('inSeat',3.091+q*.238,.709,-1.921,.423,.63,.063,q===1?plum:lagoon,linen);
}
export function skylineTrim({K,Y,H,block:b,object:o,glow:g}){
  // The spandrel wraps the actual cut in the shaft. No projected sill
  // crosses the opening of the externally accessible delivery tray.
  for(const sign of [-1,1]){
    const y=sign===1?H-.269:-.21;
    b(0,y,6.139,12.49,.419,.398,blue,metal);
    b(6.145,y,.039,.41,.419,12.15,blue,metal);
    b(0,y+.277,6.354,12.493,.049,.056,bronze,brass);
    b(6.369,y+.277,.115,.055,.049,12.276,bronze,brass);
    for(let i=-7;i<=7;i++){
      b(i*.788,y+.017,6.345,.043,.249,.062,steel,metal);
      b(6.358,y+.017,i*.788,.057,.249,.044,steel,metal);
    }
  }
  for(const x of [-5.855,5.855]){
    b(x,0,6.087,.175,H,.394,blue,metal);
    b(x,0,6.28,.067,H,.031,bronze,brass);
  }
  b(0,H-.215,4.931,11.715,.215,.248,walnut);
  g(0,H-.232,4.861,11.637,.017,.044,lamp,1.652);
  b(5.323,H-.199,-.46,.802,.201,10.573,paper,stone);
  for(let j=0;j<8;j++){
    const z=-4.961+j*1.262;
    K.cyl(5.318,Y+H-.25,z,.139,.055,bronze,brass);
    o('cyl',5.318,H-.261,z,.115,.015,.115,lamp,7,0,2.487);
  }
  // Nested counter relief, the charging handset and two palettes of keys.
  b(5.155,1.036,.742,.976,.503,.015,[.061,.424,.485],71,PI/2,64,68);
  b(4.985,.79,.741,.194,.021,.539,ink,metal);
  for(let i=0;i<5;i++)for(let j=0;j<13;j++){
    if(i===4&&j>2&&j<10)continue;
    b(5.059-i*.037,.813,.513+j*.038,.028,.011,.031,(i+j)%8===0?steel:mist,metal);
  }
  b(4.911,.813,.741,.028,.014,.302,mist,metal);
  b(5.208,.79,.04,.213,.018,.405,ink,metal);
  o('inSeat',5.216,.808,.058,.167,.034,.317,lagoon,metal);
  g(5.227,.841,.111,.009,.008,.126,[.116,.791,.321],1.599);
}

// Continuous pressed metal extrusion at the return of each window ribbon.
// Model the inner face as well. It is visible from the delivery tray.
function corner(){
  if(MESH.inReturn)return;
  const F=[];
  const pt=(t,r,z)=>[Math.cos(t)*r-.5,.5+Math.sin(t)*r*.5,z];
  for(let i=0;i<28;i++){
    const a=PI*(i/28-.5),b=a+PI/28;
    for(const q of [-1,1]){
      const r=q>0?1:.869,s=q*.5;
      const A=q>0?a:b,B=q>0?b:a;
      const norm=t=>[q*cos(t),q*sin(t),0];
      F.push({P:[pt(A,r,-.5),pt(B,r,-.5),pt(B,r,.5),pt(A,r,.5)],N:[norm(A),norm(B),norm(B),norm(A)]});
      F.push({P:[pt(A,1,s),pt(B,1,s),pt(B,.869,s),pt(A,.869,s)],N:Array(4).fill([0,0,q])});
    }
  }
  lay('inReturn',F);
}
export function towerBays({K,Y,H,block:b,object:o,glow:g},clearance){
  corner();
  const step=3.82,returnX=-4.877;
  // Wrap the identical shaft above and below. Skip a row near its crown.
  for(const j of [-1,0,1]){
    if(j>0&&clearance<2*step+.32)continue;
    const y=j*step;
    if(j){
      // The other apartments retain the standard parallax glazing shader.
      b(.012,y+.211,6.074,11.978,3.286,.099,[.104,.149,.173],66,0,.431+j*.092,520);
      b(6.067,y+.211,.011,.099,3.286,11.983,[.091,.136,.155],66,0,.562-j*.146,520);
      for(let i=-4;i<=4;i++){
        b(i*1.463,y+.155,6.158,.072,3.41,.158,blue,metal,0,.264,370);
        b(6.153,y+.155,i*1.463,.151,3.41,.072,blue,metal,0,.275,370);
      }
      const edge=y+(j===1?H-.269:-.21);
      b(0,edge,6.146,12.483,.423,.414,blue,metal);
      b(6.141,edge,.041,.415,.423,12.137,blue,metal);
      b(0,edge+.28,6.358,12.459,.054,.083,bronze,brass);
      b(6.361,edge+.28,.091,.083,.054,12.175,bronze,brass);
    }
    o('inReturn',returnX-.537,y+.054,6.173,1.074,3.757,.405,blue,metal,PI,.522,370);
    o('inReturn',returnX-.535,y+.056,6.39,1.07,3.746,.039,bronze,brass,PI,.437,370);
    // The opposite face has the matching return at the end of the ribbon.
    o('inReturn',6.197,y+.054,returnX-.537,1.074,3.757,.381,blue,metal,PI*.5,.232,370);
    o('inReturn',6.403,y+.056,returnX-.535,1.07,3.746,.039,bronze,brass,PI*.5,.382,370);
  }
  // Hall storage lives above the floor and below shoulder height. The
  // bench can sit just off the turn, without narrowing the doorway.
  b(1.608,.074,-3.243,.367,.342,1.469,walnut);
  for(let i=0;i<19;i++)b(1.399,.091,-3.914+i*.074,.041,.303,.038,oak);
  o('inSeat',1.572,.418,-3.24,.427,.081,1.471,lagoon,linen);
  b(1.732,.508,-3.223,.079,2.124,1.393,oak);
  // An elongated mirror, with a separate slim brass perimeter.
  for(const [x,r,c,m] of [[1.653,.814,bronze,brass],[1.619,.763,mist,metal]]){
    b(x,1.294,-3.263,.041,.719,r,c,m);
    for(const y of [1.294,2.013])o('disc',x,y-r/2,-3.263,r,r,.04,c,m,PI/2);
  }
  b(1.599,2.617,-3.223,.347,.101,1.527,walnut);
  g(1.454,2.584,-3.223,.054,.03,1.418,lamp,1.984);
  for(const z of [-2.363,-4.121]){
    b(1.702,1.403,z,.113,.671,.073,bronze,brass);
    g(1.637,1.419,z,.042,.618,.056,lamp,1.765);
  }
  b(.593,.006,-3.524,.986,.017,2.599,plum,linen);
  for(const q of [-1,1])b(.594+.422*q,.025,-3.53,.026,.006,2.56,oak,linen);
  // High shelf above the bed and narrow picture light. The original wall
  // remains visible around a framed, rippled metal relief.
  b(-5.674,1.632,-3.359,.118,1.101,1.972,walnut);
  b(-5.605,1.677,-3.359,.042,1.012,1.881,paper,linen);
  for(let i=0;i<24;i++){
    const h=.38+.155*sin(i*.435)+.146*cos(i*.574),z=-4.172+i*.07;
    b(-5.558,2.201-h*.5+.09*sin(i*.24),z,.051+.033*sin(i*.56),h,.054,i%5?lagoon:bronze,i%5?metal:brass);
  }
  b(-5.537,2.838,-3.359,.24,.079,1.581,walnut);
  g(-5.443,2.817,-3.36,.043,.024,1.55,lamp,1.97);
  // Towel alcove and a small ceramic-and-oil tray above the tub.
  b(3.572,1.163,-5.469,2.634,.059,.331,oak);
  for(let i=0;i<3;i++)K.bottle(2.498+.141*i,Y+1.222,-5.443,[green,paper,blue][i],.588+i*.177);
  K.plant(4.607,Y+1.223,-5.46,.473,plum);
  for(let i=0;i<3;i++)o('inSeat',4.062,1.224+i*.081,-5.47,.465,.081,.281,i===1?mist:paper,linen);
}
