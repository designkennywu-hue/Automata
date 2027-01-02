// Sori. An original small park gallery at the corner of the crossing to
// Folio. The pond faces west (+v). The delivery entrance faces south (+u).
// Photo SeMA in Chang-dong informed the changing depth of the outer louvres.
// https://sema.seoul.go.kr/kr/visit/photosema
// https://project.seoul.go.kr/view/viewDetailStory.do?jrnlItvwSeq=64
import {glazing} from './vale-glass.js';
import {lay,MESH} from '../meshes.js';
import {bar,letters} from './channel-letters.js';
import {quad,box,tube} from './under-base.js';
import {stone,metal,wood,brass,plaster,tile,ink,porcelain,walnut,steel,bronze,shade} from './room-kit.js';
const {PI,sin,cos,sqrt}=Math;
const pearl=[.68,.659,.594],coal=[.028,.033,.041],zinc=[.111,.127,.136],slate=[.172,.203,.224],cobalt=[.019,.107,.549],ash=[.415,.39,.342],ice=[.837,.865,.873];
function branding(){
  letters('SORI');
  if(MESH.inSoriName)return;
  // 소리 사진미술관. Individual channel letters sit forward of the fins.
  const type={
    소:[[.46,.94,.44,.78,.09,.46],[.441,.785,.862,.45],[.453,.49,.453,.127],[.03,.127,.902,.127]],
    리:[[.04,.858,.495,.858,.495,.528,.053,.528,.053,.185,.56,.185],[.786,.97,.786,.023]],
    사:[[.306,.872,.285,.573,.033,.179],[.289,.583,.56,.192],[.717,.962,.717,.031],[.717,.555,.933,.555]],
    진:[[.02,.888,.573,.888],[.292,.885,.277,.708,.019,.476],[.286,.717,.565,.483],[.772,.966,.772,.354],[.164,.345,.164,.061,.833,.061]],
    미:[[.055,.872,.521,.872,.521,.176,.055,.176,.055,.872],[.787,.962,.787,.027]],
    술:[[.455,.971,.431,.861,.092,.707],[.44,.862,.853,.706],[.018,.584,.925,.584],[.456,.584,.456,.457],[.153,.445,.769,.445,.769,.249,.154,.249,.154,.057,.788,.057]],
    관:[[.024,.882,.494,.882,.477,.541],[.22,.687,.22,.417],[.024,.415,.601,.415],[.714,.953,.714,.301],[.714,.609,.929,.609],[.147,.293,.147,.062,.786,.062]]
  };
  const F=[];
  for(const [i,g] of [...'소리사진미술관'].entries()){
    const x=i*1.089+(i<2?0:.3);
    for(const seq of type[g])for(let k=2;k<seq.length;k+=2){
      const a=seq[k-2],y=seq[k-1],b=seq[k],h=seq[k+1],q=.037/Math.hypot(b-a,h-y);
      bar(F,x+a-q*(b-a),y-q*(h-y),x+b+q*(b-a),h+q*(h-y),.088,.004*(F.length%5),.071);
    }
  }
  lay('inSoriName',F);
  // Iris fold emblem. Six blades rotate around a clear aperture.
  const A=[],pt=(t,r)=>[sin(t)*r,cos(t)*r,0];
  for(let i=0;i<6;i++){
    const a=PI*i/3;
    quad(A,[pt(a,.482),pt(a+.996,.482),pt(a+.34,.208),pt(a-.654,.208)],[0,0,1]);
  }
  lay('inSoriIris',A);
}
// Rounded fins draw a deep, sheltered curve over the entry. They are open
// underneath. The dark structural band remains when the narrow caps cull.
function screens(){
  if(MESH.inSoriFins)return;
  const F=[],rim=[],ribs=[];
  // An airfoil section returns around both corners of the canopy.
  const curve=(t,h)=>{
    const x=9.624*t;
    const z=4.522+.592*h+.674*sin(PI*(.495*t+.51))+.301*cos(PI*(h-.41*t));
    const y=2.79+.506*cos((t-.05)*PI*1.19)+.312*t;
    return [x,y+(5.793-y)*h,z];
  };
  for(let j=0;j<=24;j++){
    const level=j/24,cap=[0,1,0];
    const point=(i,off,v)=>{
      const [x,y,z]=curve(i/16-1,level);
      return [x,y+off,z+v];
    };
    for(let i=0;i<32;i++){
      const edge=(B,h,H,z,Z,N)=>quad(B,[point(i,h,z),point(i+1,h,z),point(i+1,H,Z),point(i,H,Z)],N);
      edge(F,-.019,.019,0,0,[0,0,1]);
      edge(F,.019,.006,0,-.237,cap);
      edge(F,-.019,-.023,0,-.237,[0,-1,0]);
      edge(rim,.019,.026,.001,.001,[0,0,1]);
    }
    for(const i of [0,32]){
      const p=point(i,-.016,0);
      quad(F,[p,point(i,.023,0),point(i,.023,-.245),point(i,-.016,-.245)],[i===0?-1:1,0,0]);
    }
  }
  // Corner returns connect the wavy louvres to the two solid end cheeks.
  for(const t of [-1,1])for(let i=0;i<=24;i++){
    const [x,y,z]=curve(t,i/24);
    if(z>4.38){
      box(F,x-.046,y-.022,4.279,x+.046,y+.019,z-.064);
    }
  }
  for(let k=0;k<=16;k++){
    const u=k/8-1,L=[];
    for(let j=0;j<=12;j++){
      const [x,y,z]=curve(u,j/12);L.push([x,y,z-.203]);
    }
    tube(ribs,L,.046,5);
    for(const p of [L[2],L[10]])tube(ribs,[[p[0],p[1],3.97],p],.051,5);
  }
  lay('inSoriFins',F);lay('inSoriEdge',rim);lay('inSoriSpines',ribs);
}
export function shell(w,f,K,E){
  const {b,cyl,lit}=K,g=glazing(w,f);
  const wall=(x,X,y,Y,v,d,color=pearl,m=plaster)=>b((x+X)/2,y,v,X-x,Y-y,d,color,m);
  const side=(x,v,V,y,Y,W,color=pearl,m=plaster)=>b(x,y,(v+V)/2,W,Y-y,V-v,color,m);
  branding();screens();
  // Concrete podium above the grassy crown, with expansion joints in
  // the terrazzo. The continuous lower slab stays solid between tiles.
  b(0,-1.105,-.758,19.206,1.105,9.681,slate,stone);
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
    const c=i>10?(j>4?[.562,.493,.371]:[.383,.424,.429]):[.295,.296,.274];
    b(-8.999+1.2*i,.0003,-4.987+j*1.207,1.193,.0067,1.2,shade(c,.974+.014*((i*13+j*7)%5)),stone);
  }
  // Gallery register along the back wall, dark wainscot, shadow gap.
  wall(-9.6,9.6,0,4.81,-5.516,.198);
  side(-9.514,-5.416,4.129,0,4.81,.164);
  wall(-9.423,3.22,.009,.637,-5.404,.019,coal,metal);
  side(-9.419,-5.394,4.033,.009,.637,.017,coal,metal);
  wall(-9.427,3.22,.643,.672,-5.41,.012,zinc,metal);
  // Public side. Clear entrance 2.14 m, sliding panels stacked either side.
  const u=.94,A=u-1.07,B=u+1.07;
  wall(-9.439,9.598,3.241,4.81,4.046,.168,coal,metal);
  for(const [l,r,n] of [[-9.43,A,6],[B,9.428,5]]){
    wall(l,r,0,.322,4.013,.184,zinc,stone);
    g.end(l,r,.322,3.241,3.241,4.035,1);
    for(let i=0;i<=n;i++)b(l+(r-l)*i/n,.308,4.031,.068,2.941,.149,coal,metal);
    for(const y of [.322,2.7,3.208])wall(l,r,y,y+.043,4.03,.142,zinc,metal);
    for(const y of [1.076,1.136])wall(l,r,y,y+.014,4.077,.009,shade(ice,.77),metal);
  }
  g.end(A,B,2.657,3.241,3.241,4.039,1);
  b(u,2.596,4.013,2.397,.083,.326,steel,metal);
  for(const s of [-1,1]){
    b(u+s*1.098,0,4.081,.092,2.633,.192,ink,metal);
    b(u+s*1.168,.821,4.219,.036,.86,.058,bronze,brass);
    b(u+s*1.47,.476,4.154,.825,.061,.057,steel,metal);
    b(u+s*1.47,2.532,4.154,.825,.06,.058,steel,metal);
  }
  // South service door looks toward the bindery. Narrow intake glazing
  // and high glass on the reading side leave display shelving in shade.
  for(const [z,Z] of [[-5.416,-3.676],[-1.604,4.101]])side(9.514,z,Z,0,4.81,.168);
  side(9.514,-3.676,-1.604,2.638,4.81,.168);
  for(const v of [-3.687,-1.593]){
    b(9.543,0,v,.217,2.653,.086,zinc,metal);
    b(9.692,.917,v,.087,.497,.111,bronze,brass);
  }
  b(10.394,2.778,-2.64,1.792,.149,3.219,zinc,metal);
  lit(10.754,2.746,-2.64,.093,.027,1.871,ice,2.2);
  // Cross members carry the back edge of the projecting blade sign.
  for(const y of [.59,1.841])b(9.756,y,.981,.439,.061,.107,coal,metal);
  // The two rooms share an insulated wall. Hold the glass above the books.
  wall(3.394,9.429,0,2.471,.469,.176);
  wall(3.394,9.429,3.112,3.353,.469,.176);
  g.end(3.393,9.413,2.471,3.112,3.112,.478,1);
  for(let j=0;j<=5;j++)b(3.42+j*1.194,2.46,.469,.043,.657,.143,zinc,metal);
  for(const [z,Z] of [[-5.4,-2.324],[-.238,.559]])side(3.315,z,Z,0,3.35,.162);
  side(3.315,-2.324,-.238,2.549,3.35,.162);
  for(const v of [-2.336,-.226])b(3.311,.008,v,.193,2.541,.071,cobalt,metal);
  side(3.315,-5.4,3.994,3.35,4.807,.162,ink,metal);
  b(6.415,3.345,-.704,6.062,.128,9.389,porcelain,plaster);
  // Exposed gallery ceiling. Service plenum above the smaller rooms.
  b(0,4.81,-.749,19.246,.238,9.734,coal,metal);
  g.finish(0);
  const ext=E.b;
  // The front elevation is a ventilated screen. Use a dark reveal behind
  // the glass line and skip the dense parts outside the viewing street.
  for(const [mesh,c,d] of [['Fins',zinc,193],['Edge',steel,76],['Spines',ink,134]])
    E.emit('inSori'+mesh,0,0,0,1,1,1,c,metal,0,.622,d);
  // Rain screen panels return around the concrete sides. Set blade ends
  // back from the freight opening and split the runs only below its head.
  for(const s of [-1,1]){
    const x=s*9.641;
    for(let i=0;i<31;i++){
      const h=.42+i*.178;
      for(const [v,V] of s>0&&h<2.91?[[-5.629,-4.28],[-.977,4.362]]:[[-5.629,4.362]]){
        ext(x,h,(v+V)/2,.143,.064,V-v,shade(zinc,i%3===1?.741:.911),metal,0,.114,213);
      }
    }
    for(const z of [-5.501,-4.443,.316,2.405,4.031])ext(x,0,z,.093,5.757,.061,coal,metal);
    ext(s*9.561,5.028,-.727,.132,.786,9.736,coal,metal);
    ext(s*9.562,5.81,-.728,.184,.047,9.758,slate,metal);
  }
  for(const z of [-5.555,4.051]){
    ext(0,5.015,z,19.16,.739,.123,zinc,metal);
    ext(0,5.748,z,19.215,.064,.201,steel,metal);
  }
  for(let i=0;i<14;i++)ext(-8.905+i*1.369,5.049,-.326,.042,.037,8.898,steel,metal);
  for(const x of [4.42,6.692]){
    ext(x,5.05,-3.197,1.63,.177,2.006,ink,metal);
    ext(x,5.218,-3.197,1.493,.716,1.824,slate,metal);
    E.cyl(x,5.935,-3.197,1.232,.056,ink);
    for(let i=-5;i<=5;i++)ext(x+.102*i,5.991,-3.197,.022,.018,sqrt(1.46-(.2*i)**2),steel,metal);
    for(let i=0;i<7;i++)ext(x,5.294+i*.084,-2.261,1.299,.043,.056,coal,metal);
  }
  for(let i=0;i<23;i++)ext(-9.128+i*.827,.08,-5.638,.016,4.619,.041,steel,metal);
  for(const x of [-8.879,7.616])E.cyl(x,-.396,-5.738,.134,5.584,zinc);
  // Signs are carried on fixing rails to avoid slicing the louvres.
  for(const x of [-2.725,.761,3.212])ext(x,4.251,5.166,.097,.131,2.287,coal,metal);
  ext(.326,4.074,6.272,6.81,.872,.161,coal,metal);
  E.emit('inSoriIris',-2.477,4.509,6.364,.75,.75,1,[.276,.466,.909],metal,0,.36,188);
  E.emit('inSoriName',-1.909,4.241,6.365,.489,.512,.507,ice,plaster,0,.82,188);
  E.emit('valeSORI',2.734,4.313,6.391,1.38,.343,.035,ice,plaster,0,.49,188);
  for(const x of [-8.951,-4.383,3.176,8.922]){
    E.cyl(x,0,4.593,.134,3.523,steel);
    ext(x,3.498,4.34,.174,.182,.753,ink,metal);
  }
}

