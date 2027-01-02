// A built-in nook under the kitchen sash, informed by Portland's Sellwood
// bungalow (c-changedesign.com/sellwood-bungalow-kitchen) and the planted
// Arts & Crafts porches of Roseway. Only use a shallow, surveyed back wall.
import {lay,MESH} from '../meshes.js';
import {kit,linen,brass,metal,stone,china,paper,ink,honey,steel,walnut,
  bronze,porcelain,shade,lamp,wood} from './room-kit.js';
const {sin,cos}=Math;
const fir=[.057,.179,.121],glass=[.165,.389,.316],cream=[.759,.707,.561],
  butter=[.776,.465,.089],
  coral=[.563,.129,.074],lavender=[.569,.239,.257],soil=[.067,.032,.014],pewter=[.363,.438,.391],
  foliage=[.112,.268,.043],bean=[.207,.405,.105],denim=[.092,.187,.264];
export function gardenFit(f,S){
  return S.biome==='suburb'&&S.type==='home'&&f.host&&f.extra>=3.59&&f.host.B-7.2-f.extra<.48;
}
const sill=.871,head=2.636,center=-.884,width=2.197;
function aperture(b,F,z,depth,base,high,span,mat,c,seed,far){
  const band=(u,y,w,h)=>b(u*F,y,z,w,h,depth,c,mat,0,seed,far);
  band(0,base,span,sill-base);
  band(0,head,span,high-head);
  for(const q of [-1,1]){
    const u=center+q*width*.5;
    band((u+q*span*.5)*.5,sill,span*.5-q*u,head-sill);
  }
}
export function gardenBacking(f,S,K){
  const {B,L,y,color,mat,seed}=f.host;
  aperture(K.b,S.flip,-(B+f.extra)/2,B-7.2-f.extra,y-f.y,3.55,L,mat,color,seed,4200);
}
function flowers(K,x,y,z,r,n,bloom){
  // Unify the herb beds and porch boxes. Use small irregular whorls of
  // tubular flowers with only one fruiting stem per cluster.
  const {emit,roll,cyl}=K;
  for(let j=0;j<n;j++){
    const a=j*2.399+roll()*.28,R=r*(.328+.224*roll()),d=r*(.644+.776*roll());
    const u=x+sin(a)*R,v=z+cos(a)*R;
    emit(j%3?'inBlade':'inFrond',u,y-d*.069,v,.431*d,.783*d,d,
      shade(j%2?foliage:bean,.713+.414*roll()),8207,a,roll(),84);
    if(j%3)continue;
    const h=d*.613+r*.191;
    cyl(u,y,v,.009,h,fir);
    const s=h*(.316+.183*roll());
    emit('inFloret',u,y+h-.016,v,s,s*.631,s,shade(bloom,.821+.25*roll()),linen,a,roll(),55);
  }
}
// Low-poly radial florets keep a bed of several dozen blooms cheaper
// than instancing a separate lathed sphere for each of the five petals.
export function floret(){
  if(MESH.inFloret)return;
  const faces=[];
  for(let j=0;j<10;j++){
    const p=(k,h,R)=>[R*sin(k*.62831853),h,R*cos(k*.62831853)];
    const P=k=>p(k,k%2?.66:.95,k%2?.298:.49);
    const a=P(j),b=P(j+1),c=[0,.321,0],d=[0,0,0],m=j+.5;
    faces.push({P:[a,b,c,c],N:Array(4).fill(p(m,.746,-.666))},
      {P:[b,a,d,d],N:Array(4).fill(p(m,-.433,.901))});
  }
  lay('inFloret',faces);
}
// Some plans retain the original side porch. Only link a matching slab
// at the right height, clear of the main ramp and garden fence.
function sideLanding(world,f,F){
  const D=world.data;
  for(const batch of world.draws){
    if(batch.tenant||batch.mover||batch.mesh!=='box')continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      if(Math.abs(D[i+6]-2.4)>.003||Math.abs(D[i+5]-.22)>.003||
        Math.abs(Math.cos(D[i+3]-f.a))>.001)continue;
      const [u,v]=f.local(D[i],D[i+2]),top=D[i+1]+D[i+5]-f.y;
      if(Math.abs(u*F-f.host.L/2-1.1)<.03&&Math.abs(top+.07)<.016&&
        Math.abs(v-3.6+f.host.B/2)<.03)return [u*F,v-D[i+4]/2,top];
    }
  }
}
function terrace(f,K,z,world,F){
  // The ground falls away behind the house. Raise the herb beds on legs
  // with an open plinth, attached to the existing kitchen below sill level.
  const {b,emit,roll}=K;
  const back=3.6-f.host.B;
  b(-.694,-.153,back-1.14,4.034,.143,2.277,walnut);
  for(let j=0;j<15;j++)b(-.694,-.023,back-.075-j*.151,4.066,.037,.145,shade(honey,.614+.071*(j%3)));
  const ends=[-2.621,-1.409,-.021,1.237];
  for(const x of ends){
    b(x,-1.219,back-2.17,.147,2.897,.137,shade(walnut,.79));
    b(x,-1.221,back-.217,.156,1.076,.146,shade(walnut,.775));
    b(x,-.266,back-1.143,.142,.132,2.284,honey);
    b(x,1.663,back-2.17,.191,.071,.18,cream);
  }
  for(let j=0;j<3;j++){
    const x=(ends[j]+ends[j+1])*.5,w=ends[j+1]-ends[j]-.173,v=back-2.072;
    for(const e of [-1,1])b(x+e*(w*.5-.059),.011,v,.093,.524,.336,walnut);
    b(x,.482,v,w,.357,.479,shade(honey,.841+.103*j));
    b(x,.843,v,w-.063,.018,.396,soil,stone);
    for(const q of [-1,1])b(x,.782,v+.234*q,w+.019,.069,.051,walnut);
    for(let i=0;i<3;i++)flowers(K,x+(i-1)*.333,.857,v,.371+.094*roll(),7,[lavender,butter,porcelain][j]);
  }
  for(let j=0;j<4;j++)b(-2.625,.215+j*.279,back-1.143,.078,.084,2.12,honey);
  b(-2.625,.018,back-.277,.13,1.127,.13,walnut);
  // The opposite guard returns around the side stair onto garden grade.
  // Existing lawn top is offset above the surveyed garden subgrade.
  const landing=back-1.11;
  const grade=(x,v)=>world.plan.ground.at(...f.at(x*F,v))?.y-f.y+.148;
  const bottom=grade(2.906,landing),drop=Number.isFinite(bottom)?Math.max(.28,-bottom):.776;
  const n=Math.max(2,Math.ceil(drop/.188)),run=1.441/n;
  for(let i=0;i<n;i++){
    const x=1.343+run*(i+.5),y=.014-drop*i/n;
    b(x,y-.164,landing,run-.008,.108,1.44,walnut);
    b(x,y-.062,landing,run-.007,.062,1.473,honey);
    for(const s of [-1,1]){
      const v=landing+.66*s;
      b(x,y-.247,v,.055,1.108,.058,fir);
      b(x,y+.845,v,run+.006,.063,.092,honey);
      if(i<n-1)b(x+run/2,y+.844-drop/n,v,.051,drop/n+.021,.054,fir);
      b(x,y-.279,v,run-.001,.195,.108,walnut);
    }
  }
  for(const x of [1.4,2.678])for(const v of [landing-.661,landing+.661])
    b(x,-drop-.36,v,.106,drop+.372-(x>2?drop*(n-1)/n:0),.127,walnut);
  const side=sideLanding(world,f,F),panels=side?4:3,pitch=side?(side[0]-.617-2.806)/panels:.559;
  for(let j=0;j<panels;j++){
    const x=2.806+(j+.5)*pitch,v=landing,y=grade(x,v);
    if(Number.isFinite(y))b(x,y-.134,v,pitch-.026,.178,1.243,shade(steel,1.5+.12*j),stone);
  }
  if(side){
    const [x,v,top]=side,W=1.223;
    const base=grade(x,v-1.194)+.044,steps=Math.ceil((top-base)/.176);
    if(Number.isFinite(base)&&steps>1&&steps<7){
      const start=v-.316*(steps-1),length=start-landing-.652;
      const count=Math.max(1,Math.round(length/.52));
      b(x,base-.187,landing,W,.178,1.224,steel,stone);
      for(let j=0;j<count;j++)b(x,base-.18,landing+.633+(j+.5)*length/count,W,.18,length/count-.022,shade(steel,1.5+.046*j),stone);
      for(let j=1;j<steps;j++){
        const y=base+j*(top-base)/steps,t=start+.316*(j-.5);
        b(x,base-.121,t,W,y-base+.075,.309,walnut);
        b(x,y-.046,t,W+.046,.046,.312,honey);
      }
    }
  }
  // A barred espalier continues across the exposed return next to the
  // deck, well behind the handrail and along the blank foundation.
  const screen=back-.162;
  for(const x of [1.586,2.683,3.822])b(x,-1.142,screen,.079,3.72,.096,fir);
  for(let j=0;j<7;j++)b(2.736,.292+j*.343,screen-.063,2.568,.052,.064,honey);
  for(let j=0;j<6;j++){
    const x=1.736+j*.366;
    b(x,-1.087,screen-.16,.021,2.959+.312*sin(j),.026,fir);
    for(let q=0;q<6;q++)emit('inFrond',x+.073*cos(q*2.3),-.25+q*.34+.247*sin(j),screen-.189,
      .262,.441,.353,shade(foliage,.647+roll()*.481),8207,q*1.979+j,roll(),94);
  }
  // Grow a climber up a timber fan at the west edge of the view, leaving
  // the centre of the window open to the real yard and its neighbours.
  for(let j=0;j<5;j++)b(-2.678+j*.267,.313,back-2.382,.062,2.161,.063,honey);
  for(let j=0;j<7;j++)b(-2.14,.851+j*.254,back-2.421,1.219,.04,.046,honey);
  for(let j=0;j<16;j++){
    const x=-2.567+j*.061,v=back-2.302;
    emit('inFrond',x,1.17+.55*(1+sin(j*.24)),v,.28,.419,.479,
      shade(foliage,.7+.52*roll()),8207,j*2.4,roll(),73);
  }
  // Shallow projecting window box, reachable from the sash.
  b(center,.522,z-.682,2.246,.234,.349,fir);
  b(center,.756,z-.682,2.146,.014,.276,soil,stone);
  b(center,.721,z-.857,2.277,.05,.041,honey);
  for(const x of [-1.754,-.964,-.169])b(x,.211,z-.626,.078,.315,.352,steel,metal);
  for(let i=0;i<6;i++)flowers(K,-1.766+i*.349,.767,z-.697,.272,5,[porcelain,butter,coral][i%3]);
}
function nook(f,K,z){
  const {b,cyl,emit,lit}=K;
  // Three-part weighted sash with a continuous head light. The casement
  // reaches both faces of the original host and its interior lining.
  const mid=z-(f.host.B-7.2-f.extra)*.5;
  b(center,.82,z+.069,2.41,.084,.526,cream);
  for(const q of [-1,1]){
    const x=center+q*1.117;
    b(x,.828,mid,.112,1.862,.417,cream);
    b(x,.843,z+.163,.151,1.876,.066,paper);
    b(x,.831,z+.201,.022,1.887,.041,honey);
  }
  b(center,2.601,mid,2.358,.109,.379,cream);
  b(center,2.609,z+.175,2.501,.155,.098,paper);
  b(center,2.736,z+.189,2.58,.056,.143,honey);
  for(const q of [-1,1]){
    b(center+q*.54,.9,mid,.052,1.702,.123,cream);
    b(center+q*.813,1.295,mid+.046,.032,.422,.075,bronze,brass);
  }
  b(center,2.194,mid,2.16,.068,.142,paper);
  for(const x of [-.8,-.276,0,.276,.8])b(center+x,2.252,mid,.021,.355,.069,honey);
  for(const q of [-1,1])for(let i=0;i<5;i++){
    const x=center+q*(1.007+.036*i);
    b(x,1.117+.008*(i%2),z+.237+.016*(i%3),.046,1.47,.071,shade(butter,.804-.051*i),linen);
    b(x,1.419,z+.292,.046,.041,.025,coral,linen);
  }
  const bench=z+.482;
  b(center,.017,bench,2.003,.338,.514,fir);
  b(center,.347,bench,2.051,.056,.561,honey);
  for(const q of [-1,1]){
    const x=center+q*.492;
    b(x,.062,bench+.255,.898,.227,.032,glass);
    b(x,.199,bench+.284,.127,.031,.039,bronze,brass);
    emit('inSeat',x,.396,bench,.982,.082,.54,cream,linen);
    emit('inPillow',x+q*.148,.458,bench-.155,.39,.392,.159,q<0?coral:denim,linen,-q*.11);
    emit('inPillow',x-q*.147,.454,bench-.151,.328,.271,.137,q<0?butter:glass,linen,-q*.061);
  }
  // A round pedestal tucks under the settee. Keep the outer edge short
  // of the existing through route at the kitchen door.
  const X=-.888,Z=z+1.001;
  cyl(X,0,Z,.439,.068,fir);cyl(X,.065,Z,.091,.62,bronze,brass);
  cyl(X,.677,Z,.386,.038,fir);cyl(X,.713,Z,.901,.049,honey,wood);
  cyl(X,.749,Z,.867,.021,shade(honey,1.287),wood);
  for(const q of [-1,1]){
    const u=X+q*.206,v=Z-.109;
    b(u,.77,v,.326,.005,.233,shade(cream,.848),linen,q*.15);
    emit('inDish',u,.774,v,.198,.027,.198,cream,china);
    emit('inFruit',u,.788,v,.128,.067,.109,q<0?butter:coral,linen);
    K.mug(u+q*.064,.77,Z+.119,q<0?coral:denim);
  }
  emit('inPot',X,.772,Z+.102,.177,.165,.177,glass,china);
  flowers(K,X,.919,Z+.109,.132,6,butter);
  cyl(X,2.173,Z,.016,1.18,bronze);
  emit('inShade',X,2.078,Z,.384,.194,.384,fir,metal);
  emit('inStool',X,2.024,Z,.195,.126,.195,lamp,7,0,2.022);
  // House the existing numbered drone cells in proper joinery. Each bank
  // keeps its front-release handle and service indicator.
  const cx=1.412,v=z+.398;
  b(cx,1.981,v,2.207,.073,.782,honey);
  b(cx,.002,v,2.153,.025,.677,walnut);
  for(const q of [-1,1])b(cx+q*1.063,.012,v,.07,1.979,.754,walnut);
  for(let j=0;j<4;j++){
    const u=.633+j*.519;
    for(let i=0;i<4;i++){
      const y=.123+i*.451,tag=[butter,glass,denim,coral][j];
      b(u-.134,y+.292,v+.352,.143,.068,.012,cream,linen);
      b(u-.173,y+.297,v+.362,.043,.058,.011,tag,linen);
      b(u-.104,y+.324,v+.363,.065,.014,.014,ink,metal);
    }
  }
  for(let i=0;i<2;i++){
    const u=.693+.487*i;
    b(u,2.054,v,.447,.281,.539,i?denim:glass,linen);
    b(u,2.313,v,.469,.047,.557,i?fir:cream);
    b(u,2.151,v+.278,.124,.052,.026,bronze,brass);
  }
  for(let j=0;j<3;j++)b(1.731,2.054+j*.055,v,.419,.053,.383,[coral,cream,honey][j],linen,(j-1)*.049);
  emit('inPot',2.207,2.054,v,.284,.258,.294,coral,china);
  flowers(K,2.207,2.308,v,.296,10,butter);
  lit(cx,1.958,v+.384,2.043,.021,.021,lamp,1.28);
}
function porch(f,K){
  const {b,cyl,emit}=K;
  // A removable cushion with self-piping and a pair of rubber overboots
  // on a draining mat below. Keep all additions clear of the hatch approach.
  emit('inSeat',2.541,.447,4.084,.944,.068,.343,denim,linen);
  emit('inPillow',2.327,.511,3.956,.316,.279,.117,butter,linen,.08);
  emit('inPillow',2.871,.512,3.975,.376,.221,.111,lavender,linen,-.104);
  b(2.781,.001,4.502,.724,.015,.382,ink,linen);
  for(const q of [-1,1]){
    const x=2.791+q*.093,z=4.49+q*.022;
    emit('inSeat',x,.015,z,.142,.036,.286,ink,metal,-.054*q);
    emit('inSeat',x,.043,z,.129,.107,.267,butter,metal,-.054*q);
    cyl(x,.123,z-.064,.119,.217,butter);
    cyl(x,.34,z-.064,.127,.019,fir);
    cyl(x,.357,z-.064,.102,.006,ink);
  }
  // Galvanised watering can on the edge of the seat. A short brass rose
  // and the matching planter labels repeat the back-window herbs.
  const X=3.183,Z=4.147;
  cyl(X,.447,Z,.179,.173,glass);
  cyl(X,.611,Z,.19,.026,pewter);
  cyl(X,.636,Z,.162,.009,ink);
  b(X,.737,Z,.163,.024,.026,bronze,brass);
  for(const s of [-1,1])b(X+s*.078,.626,Z,.018,.117,.027,bronze,brass);
  b(X+.143,.522,Z,.139,.041,.051,glass,metal);
  cyl(X+.21,.522,Z,.046,.123,glass);
  cyl(X+.21,.638,Z,.075,.035,bronze,brass);
  // Fixed box just above the garden soil. Two posts tie it into the porch
  // rim, inside the existing garden edge and away from the ramp and pad.
  const x=2.919,z=5.151;
  for(const u of [2.018,3.822])b(u,-.641,z,.148,.792,.37,walnut);
  b(x,-.112,z,2.162,.313,.439,shade(fir,1.21));
  b(x,.201,z,2.114,.027,.376,soil,stone);
  for(const q of [-1,1])b(x,.177,z+q*.22,2.249,.071,.058,honey);
  for(let j=0;j<7;j++)flowers(K,2.042+j*.289,.226,z,.279+.045*(j%2),7,[cream,lavender,coral,butter][j%4]);
}
export function gardenWindow(f,S,parent,world){
  const K=kit(f,193,S),F=S.flip,z=-3.52-f.extra;
  // Retain the one variation sample used by the old solid back lining.
  parent.roll();
  aperture(K.b,1,z,.16,0,S.H,6,stone,S.wall);
  // These pieces use the same unmirrored frame as the kitchen. Reflect
  // only the newly emitted rows, preserving every other home's seed.
  floret();nook(f,K,z);terrace(f,K,z,world,F);porch(f,K);
  for(const [key,part] of K.groups){
    const rows=part.rows;
    if(F===-1)for(let i=0;i<rows.length;i+=12){
      const [u,v]=f.local(rows[i],rows[i+2]),[x,Z]=f.at(-u,v);
      rows[i]=x;rows[i+2]=Z;rows[i+3]=2*f.a-rows[i+3];
    }
    if(parent.groups.has(key))parent.groups.get(key).rows.push(...rows);
    else parent.groups.set(key,part);
  }
  f.special={...f.special,gardenroom:[.319*F,-4.233,1.521,14*F,7,67],bootbench:[.242*F,6.776,1.423,-42*F,11,66]};
}
