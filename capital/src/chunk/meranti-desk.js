// Reception joinery and waiting furniture for Meranti. The low window
// bench and lit plinth follow Assure, the returns use the radiused oak
// language of Regis, and the dispensing niches reference CityGP in Bedok.
// https://www.clinicgeek.com/place/assure-family-clinic-bukit-merah
// https://www.tatlerasia.com/lifestyle/wellbeing/regis-medical-clinics-designed-as-patient-centric-sanctuaries
// https://wherecrowded.sg/at/place/citygp-family-clinic-bedok
// The furniture dimensions are estimates for this tenancy, in metres.
// The desk, screens and numbered signs are static environment geometry.
import {lay,MESH} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {brass,wood,metal,stone,china,linen,glow,ink,paper,bronze,shade} from './room-kit.js';

const {PI,cos,sin}=Math,oak=[.559,.334,.151],amber=[.374,.166,.056],lime=[.398,.594,.387],
  apricot=[.882,.364,.164],jade=[.034,.21,.142],forest=[.015,.094,.074],pine=[.023,.131,.097],
  moss=[.212,.436,.332],chalk=[.804,.764,.654],ivory=[.88,.84,.724],shadow=[.097,.107,.092],
  gold=[.7,.446,.166],clay=[.617,.175,.076],blue=[.052,.213,.286],light=[1,.727,.415];

// End-wall print. Draw the palm ribs, low ridges and bird silhouettes as
// separate cut shapes in front of the backing paper, in a shallow oak box.
function canopyPrint(){
  const F=[],finish=id=>{lay('inMeranti'+id,F);F.length=0;};
  const q=(...points)=>quad(F,points.map(([x,y])=>[x,y,0]),[0,0,1]);
  for(const k of [0,1]){
    const ridge=x=>.368-.163*k+.069*sin(8.47*x+2*k)+.032*cos(23.47*x+1.1*k);
    for(let j=0;j<42;j++){
      const x=j/42-.5,X=x+1/42;
      q([x,0],[X,0],[X,ridge(X)],[x,ridge(x)]);
    }
    finish('Ridge'+k);
  }
  // A continuous stem with opposing, slightly hooked pinnae.
  for(const [j,x,y,u,v,n] of [[0,-.39,.008,-.178,.893,9],[1,.456,.008,.353,.736,8],
    [2,-.152,.005,.021,.485,6],[3,.293,.01,.192,.359,6]]){
    const sign=x<0?1:-1;
    const pt=(t,w=0)=>[x+(u-x)*t-sign*.036*sin(PI*t)+w,y+(v-y)*t];
    for(let i=0;i<14;i++){
      const p=i/14,r=(i+1)/14;
      q(pt(p,-.003),pt(r,-.003),pt(r,.003),pt(p,.003));
    }
    for(let k=0;k<n;k++){
      const t=.172+k*.775/n,[a,b]=pt(t),d=.42+.55*sin(PI*t);
      for(const s of [-1,1]){
        const l=(s===sign?.122:.085)*d*(j>1?.65:1);
        const leaf=(r,k)=>[a+l*r*s,b+.126*r+.029*sin(PI*r)+k*.032*sin(PI*r)];
        for(let m=0;m<6;m++)q(leaf(m/6,1),leaf((m+1)/6,1),leaf((m+1)/6,-1),leaf(m/6,-1));
      }
    }
    if(j===1||j===3)finish(j===1?'Palms':'Ferns');
  }
  for(const [u,v,r] of [[.169,.749,.039],[.242,.806,.023],[.093,.792,.02]]){
    for(const s of [-1,1])q([u,v],[u+s*.43*r,v+r],[u+s*r,v+.86*r],[u+s*.47*r,v+.57*r]);
  }
  finish('Birds');
}

function endWall({b,emit}){
  const angle=-PI/2,z=1.492,mural=(id,x,k,m=linen)=>
    emit('inMeranti'+id,x,1.471,z,2.244,1.254,.003,k,m,angle);
  b(5.779,1.334,z,.054,1.528,2.516,amber);
  b(5.748,1.363,z,.032,1.47,2.457,chalk,linen);
  b(5.728,1.471,z,.014,1.254,2.244,[.837,.7,.51],linen);
  for(const s of [-1,1]){
    b(5.726,1.351,z+s*1.239,.063,1.494,.035,oak);
    b(5.726,2.084+s*.732,z,.063,.029,2.442,oak);
  }
  emit('disc',5.713,1.962,z+.187,.487,.487,.007,apricot,linen,angle);
  mural('Ridge0',5.705,lime);
  mural('Ridge1',5.699,moss);
  mural('Palms',5.693,jade);
  mural('Ferns',5.687,forest);
  mural('Birds',5.683,forest);
}

function prototypes(){
  if(MESH.inMerantiTop)return;
  canopyPrint();
  let F=[];
  const finish=n=>{lay('inMeranti'+n,F);F=[];};
  // The return of the stone cap and its recessed plinth follow concentric
  // rounded corners. Soft bevels only at the upper and lower edges.
  function radius(name,rx,rz,vertical=false,n=5){
    const path=(y,k)=>{
      const ring=[];
      for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
        const a=(j+i/n)*PI/2,u=(j<2?1:-1)*(.5-rx)+(1-k)*rx*sin(a),
          v=(j===0||j===3?1:-1)*(.5-rz)+(1-k)*rz*cos(a);
        ring.push(vertical?[u,v+.5,y-.5]:[u,y,v]);
      }
      return ring;
    };
    const rows=[[0,.066],[.063,.008],[.155,0],[.845,0],[.937,.008],[1,.066]];
    const G=rows.map(r=>path(...r)),C=rows.map(([y])=>vertical?[0,.5,y-.5]:[0,y,0]);
    skin(F,G,C);
    for(const i of [0,5]){
      const p=G[i],o=C[i],s=i===0?-1:1;
      for(let j=0;j<p.length;j++)quad(F,[p[j],p[(j+1)%p.length],o,o],vertical?[0,0,s]:[0,s,0]);
    }
    finish(name);
  }
  radius('Top',.078,.364);
  radius('Shelf',.046,.343);
  radius('Tablet',.101,.066,true,4);
  radius('Placard',.194,.311,true);
  radius('Bench',.085,.362);
  radius('Case',.103,.183,false,3);
  // A single moulded cushion curves through the lumbar radius. The
  // outward shoulders follow the walnut shell without a square seam.
  const path=[[.348,-.196,.265],[.349,.187,.277],[.369,.246,.276],
    [.416,.273,.281],[.853,.319,.287],[.91,.313,.283],[.938,.283,.267],
    [.939,.227,.26],[.913,.187,.27],[.872,.171,.278],[.585,.143,.278],
    [.526,.131,.278],[.484,.091,.279],[.469,.035,.279],[.466,-.208,.28],
    [.457,-.245,.276],[.43,-.268,.269],[.39,-.265,.27],[.362,-.244,.264]];
  for(let j=0;j<path.length;j++){
    const a=path[j],d=path[(j+1)%path.length];
    const point=([y,v,w],i)=>{
      const f=i/4,r=f*f,u=r*r*r;
      return [w*f,y+(y>.8?-.034*u:.014*r),v-(y>.5?.048*r:-.018*u)];
    };
    for(let i=-4;i<4;i++)quad(F,[point(a,i),point(a,i+1),point(d,i+1),point(d,i)],[0,a[1]-d[1],d[0]-a[0]]);
  }
  for(const s of [-1,1]){
    const edge=([y,v,w])=>[s*w,y+(y>.8?-.034:.014),v-(y>.5?.048:-.018)];
    const p=[.264*s,.434,.214];
    for(let j=0;j<path.length;j++)quad(F,[edge(path[j]),edge(path[(j+1)%path.length]),p,p],[s,0,0]);
  }
  finish('Cushion');
  tube(F,[[0,.314,-.173],[0,.536,-.173],[0,.564,-.158],[0,.578,-.121],
    [0,.578,.114],[0,.564,.153],[0,.526,.167],[0,.312,.167]],.014,8);
  finish('Arm');
  // Two bead paths bend over the same inlay, with a clear difference in
  // height where the wires cross. All coordinates are relative to the tray.
  tube(F,[[-.136,0,.046],[-.136,.114,.046],[-.123,.156,.045],[-.081,.176,.04],
    [.068,.176,.009],[.118,.162,.001],[.141,.127,0],[.141,0,0]],.0047,8);
  finish('Maze');
  tube(F,[[.062,0,.103],[.062,.07,.103],[.047,.103,.083],
    [-.012,.103,-.094],[-.025,.084,-.115],[-.025,0,-.115]],.0051,8);
  finish('Wicket');

  // House mark, a pair of meranti leaves. Occurs on the desk and kiosk.
  for(const s of [-1,1]){
    const point=(i,e)=>{
      const t=i/14,k=sin(t*PI),h=s===1?.86:.6;
      return [s*(.02+.45*t+e*.119*k),.16+h*t-e*.115*k,0];
    };
    for(let i=0;i<14;i++)for(const e of [-1,1])
      quad(F,[point(i,e),point(i+1,e),point(i+1,e*.074),point(i,e*.074)],[0,0,1]);
  }
  quad(F,[[-.019,.03,0],[.019,.03,0],[.015,.228,0],[-.015,.228,0]],[0,0,1]);
  finish('Sprout');

  // Two familiar rounded digits on each pendant, built in local UV space.
  for(const n of [1,2]){
    const p=(a,k)=>[-.251+.191*k*sin(a),.5+.482*k*cos(a),0];
    for(let j=0;j<24;j++){
      const a=j*PI/12,b=(j+1)*PI/12;
      const ring=(t,k)=>{const d=p(t,k);d[0]+=.037*Math.sign(sin(t))*sin(t)**2;return d;};
      quad(F,[ring(a,1),ring(b,1),ring(b,.627),ring(a,.627)],[0,0,1]);
    }
    const q=(...v)=>quad(F,v.map(([u,y])=>[u,y,0]),[0,0,1]);
    if(n===1){
      q([.094,.707],[.231,.966],[.32,.966],[.246,.798]);
      q([.231,.966],[.351,.966],[.351,.044],[.231,.044]);
      q([.11,.039],[.449,.039],[.449,.157],[.11,.157]);
    }else{
      const sweep=(i,k)=>[.258+.207*k*cos(i*PI/14),.687+.298*k*sin(i*PI/14)];
      for(let j=-3;j<14;j++)q(sweep(j,1),sweep(j+1,1),sweep(j+1,.51),sweep(j,.51));
      q(sweep(-3,.51),sweep(-3,1),[.14,.052],[.051,.182]);
      q([.051,.037],[.475,.037],[.475,.19],[.051,.19]);
    }
    finish('Number'+n);
  }
}

function station(K,f){
  const {b,emit,cyl,lit}=K,x=3.681,v=1.159;
  const shape=(id,X,y,z,w,h,d,C,m=wood)=>emit('inMeranti'+id,X,y,z,w,h,d,C,m);
  // 810 mm signing surface, raised collection ledge, protected 750 mm
  // work surface on the staff side. A recessed bronze kickplate continues
  // around the accessible end. Front fins are tangent to the same arc.
  shape('Top',x,0,v,3.74,.118,.646,bronze,brass);
  emit('inMerantiTop',x,.116,v,3.77,.031,.668,light,glow,0,1.49);
  shape('Top',x,.147,v,3.887,.611,.752,amber);
  shape('Top',x,.756,v,4.046,.056,.876,chalk,stone);
  const w=3.887-.156*3.887,d=.752*(1-.728);
  for(let j=0;j<62;j++)b(x+w*((j+.5)/62-.5),.162,v+.383,w/62-.016,.576,.039,shade(oak,.91+.041*(j%4)),wood);
  for(const s of [-1,1]){
    const u=x+s*w*.5;
    for(let j=0;j<9;j++){
      const a=s*(j+.5)*PI/18;
      b(u+sin(a)*.31,.162,v+d*.5+cos(a)*.281,.037,.576,.039,oak,wood,a);
    }
    for(let j=0;j<4;j++)b(x+s*1.945,.162,v+.079-.053*j,.04,.576,.036,oak,wood);
  }
  // Lockable drawers face staff, away from the patient. Raised shelf
  // leaves a clear handover surface between the two terminals.
  for(const u of [2.526,3.68,4.834]){
    for(let i=0;i<3;i++){
      b(u,.166+i*.19,v-.387,1.133,.18,.04,i===0?pine:jade,metal);
      b(u,.299+i*.19,v-.417,.347,.018,.024,bronze,brass);
    }
  }
  shape('Shelf',4.394,.812,1.391,2.504,.187,.253,forest,metal);
  shape('Shelf',4.394,.999,1.394,2.557,.037,.334,ivory,stone);
  lit(4.394,.98,1.525,2.247,.013,.019,light,1.61);
  for(let j=0;j<2;j++){
    const u=2.426+j*2.058;
    // White stems, broad green lozenges and an inlaid brass perimeter.
    for(const s of [-1,1]){
      cyl(u+s*.153,2.378,1.276,.018,.912,bronze,brass);
      cyl(u+s*.153,3.222,1.276,.066,.067,amber,wood);
    }
    shape('Placard',u,2.018,1.276,.579,.371,.091,gold,brass);
    shape('Placard',u,2.031,1.319,.552,.345,.026,forest,metal);
    shape('Number'+(j+1),u,2.102,1.337,.299,.197,.005,ivory,metal);
    // Staff display, docking stem and USB reader, with keyboard.
    shape('Case',u+.134,.812,.986,.247,.019,.167,shadow,metal);
    b(u+.134,.831,.986,.043,.29,.039,tin,metal);
    shape('Tablet',u+.134,.978,1.018,.484,.286,.057,ink,metal);
    b(u+.134,.998,.985,.45,.248,.014,forest,metal);
    for(let k=0;k<4;k++){
      b(u+.079,1.036+.035*k,.975,.242-.039*(k%2),.013,.009,moss,metal);
      b(u+.278,1.035+.035*k,.973,.062,.015,.008,k===3?apricot:lime,metal);
    }
    b(u+.134,1.093,1.05,.187,.042,.011,shadow,metal);
    b(u+.134,1.106,1.058,.071,.013,.009,tin,metal);
    b(u+.133,.812,.808,.397,.023,.122,shadow,metal);
    for(let k=0;k<4;k++)for(let t=0;t<11;t++){
      if(k===0&&t>2&&t<8)continue;
      const space=k===0&&t===2;
      b(u-.039+t*.034+(space?.085:0),.835,.765+k*.027,space?.194:.028,.008,.022,ink,metal);
    }
    const h=j?1.036:.812,reader=u-.237;
    shape('Case',reader,h,1.373,.166,.032,.204,ink,metal);
    shape('Case',reader,h+.032,1.363,.149,.024,.17,steel,metal);
    b(reader,h+.056,1.328,.108,.005,.058,forest,metal);
    for(let k=0;k<3;k++)for(let t=0;t<3;t++)
      b(reader-.037+k*.037,h+.056,1.385+.021*t,.027,.006,.016,t===2&&k===2?jade:chalk,metal);
    b(reader,h+.014,1.478,.101,.006,.009,tin,metal);
  }
  // Subtle lit wood surround, small intake scanner and collection tray.
  shape('Placard',3.58,.24,1.572,.632,.411,.067,forest,metal);
  shape('Sprout',3.58,.298,1.612,.295,.274,.014,lime,metal);
  shape('Case',5.184,1.036,1.39,.473,.027,.256,jade,metal);
  for(const s of [-1,1]){
    b(5.184+s*.227,1.063,1.39,.012,.053,.207,jade,metal);
    b(5.184,1.063,1.39+s*.109,.466,.053,.011,jade,metal);
  }
  b(5.204,1.065,1.388,.199,.034,.129,paper,linen,.11);
  b(5.204,1.099,1.388,.052,.002,.124,clay,linen,.11);
  shape('Case',2.873,.812,1.377,.242,.127,.182,white,metal);
  b(2.873,.88,1.473,.168,.022,.015,ink,metal);
  b(2.873,.881,1.509,.138,.004,.078,ivory,linen);
  b(2.883,.885,1.512,.064,.002,.017,steel,linen);
  f.mark('registration reader',2.189,1.373,.872);
  f.mark('dispensing tray',5.184,1.393,1.068);
}

const steel=[.197,.246,.235],white=[.638,.651,.569],tin=[.484,.522,.489];
function dispensary({b,emit,lit},f){
  const cols=[jade,clay,moss,blue,apricot];
  // Dispensary doors clear the stock-room opening from 3.205 to 4.715.
  // Lower pull-outs carry sealed orders. The lit middle niche holds the
  // small-format stock, with low-frequency supplies in overhead cupboards.
  for(const [k,u,w,n] of [[0,2.342,1.436,3],[1,5.25,.926,2]]){
    b(u,0,-.861,w-.074,.108,.391,forest,metal);
    b(u,.108,-.868,w,.736,.473,oak);
    b(u,.844,-.871,w+.033,.042,.494,chalk,stone);
    b(u,.886,-1.083,w,1.168,.061,amber);
    for(const s of [-1,1])b(u+s*(w/2-.019),.886,-.887,.038,1.168,.331,oak);
    b(u,2.054,-.887,w,.637,.397,amber);
    b(u,2.691,-.885,w+.021,.057,.414,oak);
    for(let j=0;j<n;j++){
      const x=u+(j+.5-n/2)*w/n;
      b(x,2.064,-.671,w/n-.009,.617,.042,jade,metal);
      b(x,2.083,-.643,.227,.022,.031,gold,brass);
      for(let i=0;i<3;i++){
        b(x,.118+i*.241,-.611,w/n-.01,.235,.047,chalk,metal);
        b(x,.295+i*.241,-.584,.183,.019,.025,steel,metal);
        b(x,.196+i*.241,-.584,.078,.031,.014,i===2?apricot:moss,linen);
      }
      b(x,.897,-.84,.406,.111,.335,shade(jade,.89+.16*j),metal);
      b(x,.886,-.856,.371,.047,.288,ink,metal);
      for(let i=0;i<4;i++){
        const h=1.025+.023*((i+2*k+j)%4),a=x-.143+i*.095;
        b(a,.972,-.843,.083,h-.972,.161,ivory,linen);
        b(a,h,-.842,.061,.004,.05,cols[(i+j+k)%5],linen);
      }
      b(x,.923,-.666,.169,.053,.018,ivory,linen);
    }
    for(let j=0;j<3;j++){
      const h=1.173+j*.294;
      b(u,h,-.907,w-.074,.023,.321,oak);
      b(u,h-.011,-.755,w-.082,.022,.033,amber);
      lit(u,h-.016,-.821,w-.131,.017,.054,light,1.42);
      const count=(n===3?11:7);
      for(let i=0;i<count;i++){
        if((i+j*3+2*k)%14===13)continue;
        const a=u+(i+.5-count/2)*(w-.098)/count,base=h+.023,r=Math.floor(i/3)+j+k;
        if(r===2||r===6){
          emit('cyl',a,base,-.856,.082,.143,.082,white,china);
          emit('cyl',a,base+.139,-.856,.076,.029,.076,forest,metal);
          b(a,base+.048,-.816,.061,.039,.017,apricot,linen);
        }else{
          const t=.136+.027*(r%4);
          b(a,base,-.851,.103,t,.135,ivory,linen);
          b(a,base+t*.61,-.78,.104,.028,.013,cols[r%5],linen);
          b(a,base+.034,-.777,.053,.01,.011,steel,linen);
        }
      }
    }
    lit(u,2.027,-.824,w-.119,.029,.068,light,1.98);
    b(u,2.002,-.699,w,.052,.045,oak);
  }
  f.mark('dispensing bins',2.342,-.823,.974);
}

function checkIn({emit},f){
  // A free-standing check-in station on the waiting side of the door.
  // Screen and receipt slot both face someone entering from the arcade.
  const x=-1.863,v=1.579,a=.712,c=cos(a),s=sin(a);
  function part(id,u,y,z,w,h,d,color,m=metal,p){
    emit(id==='box'||id==='disc'?id:'inMeranti'+id,x+u*c+z*s,y,v+z*c-u*s,w,h,d,color,m,a,p);
  }
  part('Case',0,0,0,.563,.064,.422,forest);
  part('Case',0,.064,-.037,.301,1.143,.153,jade);
  part('Tablet',0,.784,.025,.491,.934,.147,oak,wood);
  part('Tablet',0,.813,.093,.439,.884,.051,ivory);
  part('Tablet',0,1.091,.126,.384,.555,.023,forest);
  part('Sprout',0,1.473,.143,.153,.136,.007,lime);
  for(let i=0;i<3;i++){
    const y=1.145+.106*i;
    part('box',0,y,.143,.322,.088,.008,i===2?apricot:moss);
    part('disc',-.11,y+.021,.151,.044,.044,.011,ivory);
    for(let j=0;j<2;j++)part('box',.011,y+.025+.023*j,.15,.117+j*.039,.008,.008,forest);
    part('box',.124,y+.026,.153,.016,.035,.008,ivory);
  }
  part('Case',0,.86,.158,.352,.043,.127,forest);
  part('box',0,.903,.174,.189,.007,.074,lime,glow,1.31);
  part('box',0,.992,.126,.242,.033,.019,ink);
  part('box',0,.992,.162,.139,.004,.082,chalk,linen);
  part('box',0,.995,.176,.071,.005,.032,jade,linen);
  part('box',0,1.604,.138,.084,.021,.007,shadow);
  part('disc',0,1.606,.147,.017,.017,.009,ink);
  for(let i=0;i<5;i++)part('box',0,.18+.026*i,.043,.158,.012,.018,forest);
  // Distinct identity, booking and ticket pictograms survive even when
  // the tiny interface strokes are no longer visible from across the room.
  part('disc',-.11,1.403,.159,.013,.014,.008,forest);
  part('box',-.11,1.392,.159,.024,.008,.007,forest);
  part('box',-.11,1.285,.159,.023,.021,.007,forest);
  part('box',-.11,1.288,.165,.018,.011,.006,ivory);
  part('box',-.11,1.18,.159,.029,.018,.007,forest);
  part('box',-.11,1.189,.165,.021,.005,.006,ivory);
  // Removable rear cover and vents over a single concealed service stem.
  part('Tablet',0,1.218,-.064,.384,.418,.044,amber,wood);
  part('Tablet',0,1.229,-.083,.358,.398,.022,forest);
  for(let j=-3;j<=3;j++)part('box',j*.034,1.48,-.098,.014,.078,.011,ink);
  for(const k of [-1,1])for(const j of [1.25,1.581])part('disc',k*.147,j,-.098,.016,.016,.009,tin);
  part('box',0,1.299,-.102,.156,.078,.017,chalk,linen);
  for(let j=0;j<9;j++)part('box',-.053+j*.013,1.317,-.113,j%3?.005:.008,.042,.007,shadow);
  f.mark('arrival kiosk',x+.15*s,v+.15*c,1.309);
}

function waiting({b,emit,cyl},f){
  // Three linked seats under the front windows, plus one inward-facing
  // return. Nothing sits in the clear path from the entry to consultation.
  function bench(x,z,angle,n,pads){
    const c=cos(angle),s=sin(angle),w=n*.64+.044;
    function add(id,u,y,v,width,height,depth,color,m=wood){
      emit(id,x+c*u+s*v,y,z+c*v-s*u,width,height,depth,color,m,angle);
    }
    for(const q of [-1,1]){
      const a=q*(w/2-.121);
      add('box',a,.023,.017,.057,.278,.393,amber);
      add('box',a,.002,.017,.072,.046,.428,forest,metal);
    }
    add('inMerantiBench',0,.28,.012,w,.074,.548,oak);
    for(let i=0;i<n;i++)add('inMerantiCushion',(i+.5-n/2)*.64,0,0,1,1,1,pads[i],linen);
    for(let i=0;i<=n;i++){
      const a=(i-n/2)*.64;
      add('inMerantiArm',a,0,0,1,1,1,bronze,brass);
      add('inMerantiCase',a,.571,0,.063,.035,.363,oak);
    }
  }
  bench(-3.52,2.808,0,3,[jade,forest,jade]);
  bench(-5.325,1.427,-PI/2,1,[apricot]);
  // Low pebble table. Waiting families can leave a half-finished block
  // puzzle beside folded leaflets. All pieces rest on the unfinished board.
  const x=-3.746,v=1.444;
  cyl(x,0,v,.43,.047,bronze,brass);
  cyl(x,.047,v,.155,.32,amber,wood);
  emit('inMerantiCase',x,.366,v,.856,.049,.571,oak,wood);
  b(x-.144,.415,v,.404,.022,.336,forest,wood);
  b(x-.144,.437,v,.382,.009,.311,moss,wood);
  emit('inMerantiMaze',x-.144,.446,v,1,1,1,ochre,metal);
  emit('inMerantiWicket',x-.144,.446,v,1,1,1,forest,metal);
  for(const [a,y,z,color] of [[-.136,.057,.046,ivory],[-.136,.103,.046,blue],
    [-.048,.176,.033,clay],[.004,.176,.022,apricot],[.141,.029,0,ochre],
    [.062,.028,.103,blue],[.027,.103,.023,ivory],[.009,.103,-.031,clay]]){
    emit('inFruit',x-.144+a,.421+y,v+z,.049,.049,.049,color,wood);
  }
  for(let j=0;j<3;j++){
    const h=.415+.012*j,u=x+.223+j*.012;
    b(u,h,v,.18,.009,.253,paper,linen,.076*j);
    b(u,h+.009,v,.188,.003,.26,[blue,clay,ivory][j],linen,.076*j);
  }
  b(x+.234,.451,v-.06,.145,.003,.071,apricot,linen,.152);
  for(let j=0;j<3;j++)b(x+.257,.451,v+.011+j*.022,.125-.02*j,.003,.009,jade,linen,.152);
  // Low oak side stand and a potted tropical plant. Individually swept
  // blades stay inside the glazed return instead of piercing the glass.
  const p=-5.196,q=2.616;
  emit('inMerantiCase',p,0,q,.522,.478,.527,oak,wood);
  emit('inPot',p,.478,q,.395,.314,.395,forest,china);
  cyl(p,.779,q,.353,.017,ink,stone);
  for(let i=0;i<11;i++){
    const a=2.4*i,r=.33+.047*(i%3),h=.261+.062*((i*7)%5);
    const u=p+.052*sin(a),w=q+.052*cos(a);
    cyl(u,.787,w,.008,h,forest,metal);
    emit(i%3?'inBlade':'inFrond',u+sin(a)*r*.444,.717+h,w+cos(a)*r*.444,
      .171,.174,r,[moss,jade,forest,lime][i%4],wood|15,a);
  }
  f.mark('family bench',-3.52,2.706,.46);
  f.mark('activity table',x,v,.415);
}
const ochre=[.877,.523,.096];
export function reception(K,f){
  prototypes();
  station(K,f);
  dispensary(K,f);
  checkIn(K,f);
  waiting(K,f);
  endWall(K);
}
