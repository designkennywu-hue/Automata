// Museum shipping bay. Foam-lined travelling box, removable front,
// laminated restraint pads, registry tags, pictograms and dark outer finish.
// https://www.metmuseum.org/exhibitions/listings/2015/kongo/blog/posts/handle-with-care-mangaaka
// https://www.ica-artconservation.org/preservation
// https://www.groupe-bovis.com/poles-excellence/fine-art
// Dimensions and the detachable upper engine cowling are original designs.
import {lay,MESH} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {bar} from './channel-letters.js';
import {wood,metal,brass,china,linen,paper,bronze,ink,steel,walnut,honey,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const navy=[.029,.069,.082],teal=[.058,.173,.165],red=[.559,.041,.018],gold=[.658,.399,.137],
  foam=[.817,.789,.704],grey=[.279,.334,.309],lining=[.531,.338,.28],ply=[.546,.351,.174],
  rubber=[.027,.024,.022],silver=[.415,.456,.473];

function forms(){
  if(MESH.inCaseShell)return;
  let F=[];
  const finish=id=>{lay('inCase'+id,F);F=[];};
  // The partial annulus has a rolled inlet lip, a flat flange and
  // unpainted interior. Axial sections are [radius, depth].
  const point=([r,z],i)=>[r*cos(i*PI/36),r*sin(i*PI/36),z];
  function revolve(sections){
    for(let i=0;i<36;i++)for(let j=1;j<sections.length;j++){
      const a=sections[j-1],b=sections[j],t=(i+.5)*PI/36,dz=b[1]-a[1];
      quad(F,[point(a,i),point(a,i+1),point(b,i+1),point(b,i)],
        [dz*cos(t),dz*sin(t),a[0]-b[0]]);
    }
  }
  revolve([[.746,-.494],[.755,-.436],[.761,-.169],[.748,.164],[.716,.304]]);
  revolve([[.699,.365],[.675,.422],[.629,.467],[.563,.488],[.534,.479],[.511,.456]]);
  finish('Shell');
  revolve([[.716,.304],[.699,.365]]);
  finish('Belt');
  revolve([[.511,.456],[.512,.423],[.548,.391],[.588,.373],[.633,.303],
    [.683,.149],[.701,-.177],[.69,-.469],[.7,-.494],[.746,-.494]]);
  for(const d of [-1,1])box(F,d*.69-.072,-.016,-.488,d*.69+.072,.009,.36);
  for(const z of [-.394,-.07,.217]){
    const r=z>0?.648:.684;
    revolve([[r+.022,z-.016],[r-.047,z-.016],[r-.047,z+.013],[r+.026,z+.013]]);
  }
  finish('Inner');
  const ribs=[[.752,-.495],[.762,-.433],[.768,-.171],[.754,.164],[.723,.304],
    [.705,.365],[.681,.422],[.634,.464]];
  for(const i of [3,12,24,33])tube(F,ribs.map(p=>point(p,i)),.009,7);
  revolve([[.753,-.468],[.774,-.465],[.775,-.413],[.754,-.409]]);
  revolve([[.536,.476],[.524,.485],[.508,.476],[.502,.44],[.522,.426]]);
  finish('Pipe');
  // Eight-sided fasteners catch the light on the inward-facing flange.
  for(let i=0;i<21;i++){
    const a=(i+.5)*PI/21,x=.577*cos(a),y=.577*sin(a);
    const p=(j,z)=>[x+.009*sin(j*PI/4),y+.009*cos(j*PI/4),z];
    for(let j=0;j<8;j++){
      quad(F,[p(j,.486),p(j+1,.486),p(j+1,.496),p(j,.496)],
        [sin(j*PI/4),cos(j*PI/4),0]);
      quad(F,[p(j,.496),p(j+1,.496),[x,y,.496],[x,y,.496]],[0,0,1]);
    }
  }
  finish('Studs');
  // Raised stencil used on individual cases. Twin keep-upright arrows
  // and a breakable stem, readable in silhouette from the freight doors.
  for(const x of [-.114,-.037]){
    bar(F,x,-.056,x,.069,.013,-.003,.005);
    for(const d of [-1,1])bar(F,x,.07,x+d*.026,.035,.014,-.003,.006);
  }
  bar(F,-.144,-.067,-.01,-.067,.011,-.003,.005);
  for(const d of [-1,1]){
    bar(F,.084+.042*d,.071,.084+.026*d,.018,.012,-.003,.005);
    bar(F,.084+.026*d,.018,.084,0,.011,-.003,.006);
  }
  bar(F,.084,0,.084,-.064,.012,-.003,.005);
  bar(F,.048,-.066,.12,-.066,.011,-.003,.006);
  finish('Freight');
  tube(F,[[-.095,0,0],[-.089,-.052,.038],[-.065,-.076,.054],[.065,-.076,.054],[.089,-.052,.038],[.095,0,0]],.012,8);
  finish('Handle');
  tube(F,[[-.319,0,0],[-.319,.749,.137],[-.312,.792,.144],[-.275,.828,.151],[-.228,.84,.153],
    [.228,.84,.153],[.275,.828,.151],[.312,.792,.144],[.319,.749,.137],[.319,0,0]],.022,8);
  finish('Push');
}

export function mountCrate(K,f){
  forms();
  const {b,emit}=K;
  const prop=(id,x,y,z,c,m=metal,s=1,a=0,range=62)=>emit('inCase'+id,x,y,z,s,s,s,c,m,a,undefined,range);
  function pull(x,y,z){
    b(x,y-.089,z+.007,.254,.146,.023,steel,metal);
    b(x,y-.064,z+.018,.198,.102,.014,rubber,metal);
    b(x,y-.014,z+.033,.22,.028,.028,silver,metal);
    prop('Handle',x,y,z+.033,silver);
  }
  function label(x,y,z,c){
    b(x,y,z,.303,.204,.006,paper,linen);
    b(x,y+.157,z+.004,.244,.023,.005,c,linen);
    for(let i=0;i<3;i++)b(x-.037,y+.129-i*.023,z+.004,.096+.051*(i%2),.008,.004,ink,metal);
    for(let i=0;i<16;i++)b(x-.098+i*.009,y+.027,z+.004,.002+.004*K.roll(),.038,.004,ink,metal);
    b(x+.084,y+.061,z+.004,.056,.056,.005,c,linen);
  }
  function latch(x,y,z){
    b(x,y,z,.086,.175,.025,silver,metal);
    b(x,y+.112,z+.017,.074,.028,.021,ink,metal);
    b(x,y+.038,z+.016,.061,.079,.016,steel,metal);
    b(x,y+.051,z+.028,.039,.091,.013,bronze,brass);
  }
  function closed(x,y,z,w,h,d,c){
    const v=z+d/2;
    for(const i of [-1,1])b(x+i*(w/2-.137),y,z,.147,.113,d-.06,honey);
    b(x,y+.11,z,w,h-.17,d,c,metal);
    b(x,y+h-.06,z,w+.026,.06,d+.032,ply);
    for(const i of [-1,1]){
      b(x+i*(w/2-.04),y+.111,z,.091,h-.178,d+.055,honey);
      b(x+i*(w/2-.037),y+.131,v+.028,.083,.135,.021,steel,metal);
      latch(x+i*w*.307,y+h-.141,v+.013);
    }
    b(x,y+.109,v+.005,w-.179,.069,.037,honey);
    pull(x,y+h*.49,v);
    prop('Freight',x-.275,y+h*.671,v+.002,paper,china,.896);
    if(h>1)label(x+.123,y+h*.591,v+.004,red);
  }

  // Open transit case with the front panel removed to rail height.
  const X=-9.276,Z=-7.656;
  const beam=(u,y,v,w,h,d,c,m=wood)=>b(X+u,y,Z+v,w,h,d,c,m);
  for(const u of [-1.233,0,1.233])beam(u,0,0,.168,.126,1.435,honey);
  beam(0,.116,0,2.841,.104,1.52,ply);
  beam(0,.189,0,2.792,.173,1.464,navy,metal);
  beam(0,.361,-.009,2.621,.058,1.28,lining,linen);
  beam(0,.368,-.689,2.784,1.21,.089,navy,metal);
  beam(0,.41,-.631,2.608,1.104,.069,lining,linen);
  beam(0,.354,.692,2.766,.092,.068,ply);
  beam(0,1.535,-.693,2.799,.069,.123,honey);
  for(const d of [-1,1]){
    beam(d*1.348,.353,-.001,.092,1.222,1.344,navy,metal);
    beam(d*1.272,.408,-.008,.074,1.096,1.234,lining,linen);
    beam(d*1.349,1.529,-.004,.108,.065,1.381,ply);
    beam(d*1.343,.226,.676,.11,1.341,.083,ply);
    beam(d*1.343,.304,.717,.081,.179,.016,silver,metal);
    for(const y of [.599,1.221])latch(X+d*1.343,y,Z+.714);
    // Layered shock pads can be lifted out individually.
    beam(d*.709,.419,-.04,.312,.193,1.057,foam,linen);
    beam(d*.709,.602,-.04,.29,.028,1.078,grey,linen);
    for(const v of [-.437,.311]){
      beam(d*1.081,.417,v,.296,.539,.177,foam,linen);
      beam(d*.854,.441,v,.166,.326,.168,foam,linen);
      beam(d*1.077,.957,v,.312,.071,.185,lining,linen);
    }
    for(const u of [.276,.621])beam(d*u,.604,-.548,.157,.802-u*.399,.126,foam,linen);
    pull(X+d*.993,.309,Z+.732);
    prop('Freight',X+d*.542,.282,Z+.734,foam,china,.81);
    beam(d*.739,.229,.736,.028,.107,.016,gold,brass);
  }
  for(const [id,c,m] of [['Shell',red,china],['Belt',paper,china],['Inner',steel,metal],
    ['Pipe',silver,metal],['Studs',gold,brass]])prop(id,X,.645,Z,c,m,1,0,148);
  // Object number and packing checklist.
  beam(0,.268,.734,.484,.146,.015,bronze,brass);
  beam(0,.287,.742,.442,.109,.01,paper,linen);
  for(let i=0;i<3;i++)beam(-.04,.306+i*.026,.748,.175+(i%2)*.101,.007,.008,ink,metal);
  beam(.157,.309,.75,.053,.052,.006,red,linen);
  f.mark('engine cowl transit cradle',X,Z,1.024);

  closed(-11.678,0,-7.67,1.271,1.214,1.354,navy);
  closed(-11.668,1.214,-7.69,1.076,.721,1.147,teal);
  closed(-7.153,0,-7.663,.984,1.32,1.302,teal);
  closed(-11.789,0,-2.652,1.088,1.53,1.805,teal);
  closed(-11.839,0,-4.014,1.018,.906,.767,navy);

  // Low swivel-bed trolley with a tubular handle, rubber buffers,
  // fitted wheel yokes, straps and a removable archival case.
  const C=-10.422,D=-2.773;
  b(C,.159,D,.879,.076,1.429,steel,metal);
  b(C,.205,D,.903,.043,1.46,rubber,metal);
  b(C,.243,D,.865,.041,1.41,honey);
  for(const d of [-1,1]){
    for(const v of [-.529,.529]){
      const u=C+d*.326;
      emit('disc',u,0,D+v,.146,.146,.051,rubber,metal,PI/2);
      emit('disc',u,.029,D+v,.088,.088,.064,steel,metal,PI/2);
      for(const k of [-1,1])b(u+k*.041,.051,D+v,.014,.112,.058,silver,metal);
    }
    b(C+d*.319,.282,D+.609,.082,.091,.083,teal,metal);
  }
  prop('Push',C,.323,D+.605,teal);
  b(C,1.14,D+.758,.452,.046,.052,rubber,metal);
  closed(C,.284,D-.163,.724,.669,.772,navy);
  for(const v of [-.38,.081]){
    for(const d of [-1,1])b(C+d*.378,.219,D+v,.013,.751,.047,red,linen);
    b(C,.953,D+v,.766,.019,.044,red,linen);
    b(C-.121,.971,D+v,.094,.023,.063,silver,metal);
  }
  f.mark('padded transfer trolley',C,D,.72);

  // Sliding height comparator, detachable measuring shoe and spare pads.
  const M=-11.154,N=-5.67;
  b(M,0,N,1.638,.136,1.074,navy,metal);
  b(M,.132,N,1.711,.069,1.121,honey);
  b(M,.199,N,1.557,.033,.902,lining,linen);
  for(const d of [-1,1]){
    const u=M+d*.694;
    b(u,.218,N-.328,.112,1.847,.121,teal,metal);
    b(u,.371,N-.266,.069,1.571,.014,paper,linen);
    for(let j=0;j<37;j++)b(u-.009,.405+j*.041,N-.258,j%5?.023:.045,.006,.006,ink,metal);
    b(u,1.337,N-.318,.153,.158,.151,bronze,brass);
    b(u,2.054,N-.328,.132,.042,.166,gold,brass);
  }
  b(M,1.389,N-.328,1.343,.076,.078,silver,metal);
  b(M+.174,1.379,N-.328,.182,.109,.141,navy,metal);
  b(M+.174,.764,N-.314,.041,.641,.041,steel,metal);
  b(M+.174,.755,N-.192,.101,.046,.296,bronze,brass);
  b(M+.174,.717,N-.094,.139,.043,.128,rubber,metal);
  for(let i=0;i<4;i++)b(M-.234+i*.018,.232+i*.113,N+.096,.592,.113,.464,i%2?foam:grey,linen);
  label(M+.4,.012,N+.541,teal);
  f.mark('crate height comparator',M,N,1.292);
}
