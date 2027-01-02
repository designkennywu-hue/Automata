// Wanhua rear elevations. All offsets are from the surveyed back wall,
// positive toward the lane. Keep utility frames within the boundary of
// their own tenement even where two party walls almost touch.
import {stone,metal,linen,ink,steel,mist,paper,rust,green,shade} from './room-kit.js';
import {MESH,lay} from '../meshes.js';
const {sin,cos,PI,abs,max,round}=Math;
const tile=stone|192,silver=[.416,.462,.442],ash=[.164,.179,.173],celadon=[.152,.29,.254];
const milk=[.562,.564,.492],putty=[.397,.369,.313];
const glass=[[.044,.07,.083],[.09,.141,.152],[.192,.231,.215],[.127,.149,.138]];

// Low-cost perforated face of a condenser. The radial intake and vanes
// have separate normal directions. One mesh for all units in the street.
function parts(){
  if(MESH.inIntake)return;
  const fan=[],leaf=[];
  function plane(rows,a,b,c,d){
    const [x,y,z]=b.map((q,i)=>q-a[i]),[u,v,w]=d.map((q,i)=>q-a[i]);
    const n=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...n);
    if(len>1e-8)rows.push({P:[a,b,c,d],N:Array(4).fill(n.map(t=>t/len))});
  }
  const at=(a,r,z)=>[r*cos(a),.5+r*sin(a),z];
  for(let i=0;i<22;i++){
    const a=i*PI/11,t=(i+1)*PI/11;
    plane(fan,at(a,.001,0),at(a,.498,0),at(t,.498,0),at(t,.001,0));
    plane(fan,at(a,.498,0),at(a,.498,-.489),at(t,.498,-.489),at(t,.498,0));
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    plane(fan,at(a,.084,.014),at(a+.156,.369,.476),at(a+.352,.442,.489),at(a+.468,.159,.041));
  }
  lay('inIntake',fan);
  // A few folded leaves with a drooping silhouette are enough to break
  // up the lines of a grille, without dense potted plant meshes on every sill.
  for(let i=0;i<17;i++){
    const a=i*2.399,b=i*.433;
    const x=.461*cos(a),z=.466*sin(a),h=.627+.206*cos(b);
    const root=[0,.177,0],mid=[x*.66,h,z*.664],tip=[x,i%3?h+.111:.021,z];
    for(const q of [-1,1]){
      const edge=[mid[0]+q*.083*sin(a),h-.102,mid[2]-q*.079*cos(a)];
      plane(leaf,root,mid,tip,edge);plane(leaf,edge,tip,mid,root);
    }
  }
  lay('inCourtLeaf',leaf);
}

function basket({b,emit},x,y,z,w,col){
  b(x,y,z,w,.177,.246,col,metal);
  b(x,y+.155,z,w+.038,.039,.284,shade(col,1.27),metal);
  const n=round(w/.358);
  for(let j=0;j<n;j++){
    const u=x+((j+.5)/n-.5)*w,h=.321+.183*Math.sin(j*1.432+x*1.739);
    emit('inCourtLeaf',u,y+.052,z+.063,.476,.311+abs(h),.386,
      j%2?[.091,.241,.063]:[.122,.301,.122],8192|15,0,.794,98);
  }
}

// Each balcony has a shallow sill and four-track sash. Security frames
// vary between a flat retrofit and a projecting cage with end returns.
function lights(K,x,y,w,h,cage,kind,shallow=false){
  const {b,roll}=K,trim=kind===1?milk:kind===2?celadon:silver;
  const dark=kind===2?shade(green,.584):ash;
  b(x,y,.139,w,h,.086,dark,metal);
  b(x,y+.061,.185,w-.109,h-.125,.027,glass[Math.floor(roll()*4)],metal);
  const n=max(2,round(w/.725));
  for(let i=1;i<n;i++)b(x+w*(i/n-.5),y+.03,.218,.043,h-.061,.043,trim,metal);
  b(x,y+h*.778,.213,w,.044,.063,trim,metal);
  b(x,y-.063,.207,w+.152,.092,.286,putty,stone);
  b(x,y+h,.178,w+.187,.104,.274,trim,tile);
  if(kind===1||roll()>.77){
    const width=w/n-.058;
    b(x-.5*w+.5*w/n,y+.061,.204,width,h*.711,.019,kind===1?paper:shade(putty,.716),linen);
  }
  if(!cage)return;
  const z=shallow?.383:kind===2?.531:.649;
  b(x,y-.097,z/2+.088,w+.175,.074,z-.092,trim,metal);
  b(x,y+h+.045,z/2+.102,w+.263,.079,z+.071,kind===2?celadon:silver,metal);
  for(const q of [-1,1]){
    const u=x+q*(w*.5+.051);
    b(u,y-.052,z,.044,h+.125,.05,dark,metal);
    if(!shallow){
      for(const t of [.117,h*.511,h-.039])b(u,y+t,z*.5+.062,.027,.029,z-.083,trim,metal);
    }
  }
  const bars=round(w/.151);
  for(let i=1;i<bars;i++)b(x+(i/bars-.5)*w,y-.031,z,.019,h+.074,.026,trim,metal);
  for(const t of kind===2?[.166,.434,h-.217]:[.233,h*.662])
    b(x,y+t,z+.014,w+.143,.028,.034,dark,metal);
}

// Street doors are steel or painted aluminium. A second locking panel,
// number tablet, weather seal and intercom sit on the same fixed jamb.
function door({b,lit},x,y,w,c,ground){
  b(x,y,.149,w,2.254,.101,ink,metal);
  b(x,y+.04,.211,w-.117,2.159,.049,c,metal);
  b(x,y+.927,.243,w-.232,1.106,.032,glass[1],metal);
  b(x,y+.182,.241,w-.235,.599,.038,shade(c,.713),metal);
  b(x-.241,y+.779,.278,.041,.294,.068,silver,metal);
  for(let j=-2;j<=2;j++)b(x+j*(w-.311)/5,y+.943,.274,.019,1.087,.029,silver,metal);
  for(const y0 of [1.144,1.751])b(x,y+y0,.275,w-.227,.026,.028,silver,metal);
  b(x+.234,y+1.897,.291,.189,.082,.024,green,metal);
  if(!ground)return;
  b(x+w*.5+.106,y+1.088,.156,.161,.282,.149,steel,metal);
  lit(x+w*.5+.106,y+1.238,.235,.096,.065,.016,[.112,.526,.554],1.161);
  b(x,y+2.284,.438,w+.343,.086,.741,c,metal);
  lit(x,y+2.253,.491,w*.611,.034,.074,[.956,.792,.525],1.224);
}

function plinth(K,{w,u,clear}){
  const {b,lit}=K,old=u<0,q=old?-1:1;
  const m=old?celadon:ash,s=w*.416,d=-q*w*.202;
  // High-level translucent transom over a metal rolling shutter. A second
  // narrow door serves the upper flats separately from the ground business.
  b(d,.024,.148,s,2.612,.1,ink,metal);
  for(let j=0;j<15;j++)b(d,.069+j*.143,.203,s-.123,.134,.062,
    j===2||j===14?shade(m,1.267):m,metal);
  for(let j=0;j<4;j++)b(d+(j-1.5)*s*.238,2.214,.217,s*.226,.368,.049,glass[j],metal);
  if(clear(.858)){
    b(d,2.633,.416,s+.31,.111,.808,shade(m,.803),metal);
    for(let j=-1;j<=1;j++)b(d+j*s*.378,2.581,.424,.041,.058,.713,steel,metal);
    lit(d,2.58,.783,1.115,.034,.032,milk,1.224);
  }
  const x=q*w*.123;
  door(K,x,.082,1.275,old?steel:celadon,true);
  lights(K,q*w*.331,1.014,w*.182,1.301,true,old?0:2);
  // Water and power enclosures below the cage.
  const count=old?3:2;
  for(let j=0;j<count;j++){
    const a=q*w*.336+(j-(count-1)*.5)*.347;
    b(a,.235,.218,.321,.5,.263,silver,metal);
    b(a,.499,.365,.187,.122,.048,ink,metal);
    b(a,.534,.393,.116,.061,.018,mist,metal);
    b(a,.043,.214,.046,.217,.058,steel,metal);
  }
  if(u>10)basket(K,q*w*.335,.943,.76,1.427,celadon);
}

export function frontage(K,P){
  parts();
  const {b}=K,{w,ht,u,stairs,rise,ground,floors}=P;
  const renovated=u>10&&u<18,small=u>=18;
  const base=stairs?[.334,.364,.321]:renovated?[.566,.517,.411]:small?[.318,.366,.359]:[.413,.328,.251];
  const trim=stairs?celadon:renovated?shade(putty,1.149):shade(ash,1.273);
  b(0,.002,.051,w-.039,ht-.009,.123,base,tile,0,.401,240);
  if(ground)b(0,.003,.128,w-.076,.21,.086,ash,stone);
  for(const q of [-1,1])b(q*(w*.5-.201),.002,.106,.301,ht-.021,.175,shade(base,.848),stone);
  for(let j=0;j<floors;j++){
    const y=j*rise;
    b(0,y+rise-.187,.129,w-.059,.174,.198,trim,stone);
    if(stairs){
      // Switchback door and sashes are outside the descending stringer.
      const s=j%2?-1:1,run=w-3.53,landing=(run+1.375)*.5;
      door(K,-s*landing,y+.151,1.054,j%3?steel:shade(green,1.382),false);
      for(const k of [-1,1])lights(K,k*run*.224,y+.904,1.282,1.537,j%3===0,j%3,true);
      lights(K,s*landing,y+.932,1.031,1.455,false,0);
      if(j===0||j===2||j===5)basket(K,s*landing,y+.747,.384,.781,j?rust:green);
      continue;
    }
    if(ground&&!j&&!small){plinth(K,P);continue;}
    if(small){
      if(!j){
        door(K,-1.369,.067,1.135,celadon,true);
        lights(K,.778,.747,1.963,1.616,true,1);
        basket(K,.868,.653,.757,1.163,steel);
      }else{
        lights(K,-1.276,y+.843,1.575,1.568,j===2,0);
        lights(K,.821,y+.848,1.814,1.571,j===1,2);
      }
      continue;
    }
    // Continuous slab and paired bay rhythms; each flat develops its
    // own extension, plants and shutters over the shared structure.
    const count=renovated?3:4,pitch=(w-.989)/count;
    for(let i=0;i<count;i++){
      const a=(i-(count-1)*.5)*pitch;
      const cage=renovated?(j===1||i!==1&&j!==3):((i+2*j)%3!==2);
      const kind=renovated?(i+j)%2:(2+i*j)%3;
      const l=pitch*(renovated?(i===1?.576:.828):.766);
      const y0=y+(i===1&&renovated?1.024:.812);
      lights(K,a,y0,l,i===1&&renovated?1.394:1.669,cage,kind);
      if(cage&&((j*2+i)%5===1||i===0&&j===0)){
        const depth=kind===2?.624:.741;
        basket(K,a-.147,y0-.094,depth,l*.681,(j+i)%2?rust:green);
      }
      if(i<count-1)b(a+pitch*.5,y+.011,.138,.188,rise-.204,.118,trim,tile);
    }
  }
  b(0,ht-.122,.193,w-.076,.091,.382,steel,stone);
}

function condenser(K,x,y,style){
  const {b,emit}=K,col=style?silver:milk;
  for(const q of [-1,1]){
    b(x+.323*q,y-.119,.173,.049,.269,.055,ash,metal);
    b(x+.323*q,y-.043,.332,.056,.056,.487,ash,metal);
  }
  b(x,y,.364,.879,.558,.362,col,metal);
  b(x,y+.532,.36,.922,.049,.401,shade(col,1.146),metal);
  emit('inIntake',x-.114,y+.045,.561,.455,.455,.035,ink,metal,0,.81,89);
  for(let j=-3;j<=3;j++)b(x-.114,y+.259+j*.056,.584,.446,.01,.018,shade(col,.822),metal);
  b(x+.241,y+.031,.551,.016,.456,.018,ash,metal);
  b(x+.328,y+.421,.558,.137,.042,.029,style?green:rust,metal);
  b(x+.45,y+.149,.304,.078,.092,.206,steel,metal);
}

export function systems(K,P){
  const {b}=K,{ht,w,u,rise,stairs,ground,floors}=P;
  const x=-w*.5+.171;
  // Paired waste stack and smaller condensate run. Place the drops
  // against a structural pier rather than across a habitable window.
  for(const [pitch,d] of [[0,.116],[.115,.045]]){
    b(x+pitch,.001,.248,d,ht-.003,d,shade(silver,pitch===0?.879:.679),metal);
  }
  for(let j=0;j<floors;j++){
    b(x+.054,j*rise+.692,.209,.239,.051,.269,ash,metal);
    b(x,j*rise+1.029,.248,.144,.101,.144,mist,metal);
    const y=j*rise;
    if(stairs)continue;
    if(ground&&j===0)continue;
    const i=u>0?1:0;
    if(u>18&&j===2||u<0&&j===3)continue;
    const cx=w*(u>18?-.234:i?j%2?-.307:0:j%2?-.118:-.341);
    // Each compressor sits below its own light and returns to a stack.
    condenser(K,cx,y+.122,(j+i)%2);
    b((x+cx+.337)*.5,y+.292,.155,cx+.322-x,.038,.065,steel,metal);
  }
  if(!ground)return;
  // Rainwater drops through a shallow collector flush with the alley
  // floor. Its end runs along the wall, clear of the stair landing.
  b(x+.268,.006,.522,.947,.014,.362,ink,metal);
  for(let j=0;j<10;j++)b(x-.158+j*.094,.021,.522,.039,.009,.322,ash,metal);
  for(const q of [-1,1])b(x+.268,.018,.523+.173*q,.964,.014,.028,steel,metal);
  b(x,.171,.327,.125,.112,.203,steel,metal);
  b(x,.064,.383,.117,.199,.117,steel,metal);
  b(x,.088,.383,.153,.059,.153,mist,metal);
  for(let j=0;j<6;j++){
    const u=x+.283+j*.165,h=.109+.127*abs(sin(j*2.087+w));
    b(u,.029,.173,.123,h,.01,shade(ash,.611+j*.051),stone);
  }
}

// The far end of the service lane has an existing cantilevered balcony
// starting at 2.82 m. Stop below it and leave the upper windows intact.
export function serviceGate({b,lit},{w,ht}){
  const teal=[.067,.158,.139],rim=[.266,.292,.244];
  b(0,.001,.037,w-.069,ht-.002,.106,putty,tile);
  b(0,.006,.098,w-.094,.332,.097,rim,stone);
  const x=.681;
  b(x,.021,.124,3.484,2.418,.103,ink,metal);
  for(const q of [-1,1]){
    const u=x+q*.849;
    b(u,.044,.175,1.676,2.354,.083,teal,metal);
    for(let i=-3;i<=3;i++)b(u+.215*i,.087,.222,.073,1.417,.029,shade(teal,.709+.065*(3+i)),metal);
    b(u,1.638,.225,1.498,.656,.026,ink,metal);
    for(let i=0;i<6;i++)b(u,1.669+.099*i,.272,1.457,.072,.108,rim,metal);
    for(const y of [.208,1.524])b(u,y,.243,1.674,.068,.054,ash,metal);
    b(u-.748*q,.914,.281,.041,.277,.109,silver,metal);
  }
  b(x,2.423,.323,3.862,.136,.706,steel,metal);
  lit(x,2.386,.527,1.181,.038,.052,[.941,.747,.534],1.371);
  b(-1.963,.437,.194,1.028,1.199,.255,steel,metal);
  b(-1.964,.487,.337,.949,1.105,.062,silver,metal);
  for(let i=-2;i<=2;i++)b(-1.964,.971+i*.109,.381,.673,.056,.041,ash,metal);
  for(const u of [-2.261,-2.107,-1.957]){
    b(u,1.629,.192,.063,1.087,.071,steel,metal);
    b(u,.011,.191,.063,.473,.071,ash,metal);
  }
  b(-1.684,1.324,.374,.281,.147,.038,paper,linen);
}

// Survey the cap and roof volumes before setting either water tank. Both
// supports need a flat slab and a clear path past the projecting roof room.
export function rooftop(world,K,{site,w,base,h}){
  const D=world.data,{b,cyl}=K,caps=[];
  for(const d of world.draws){
    if(d.tenant||d.mover||d.mesh!=='box')continue;
    for(let i=d.first*12;i<12*(d.first+d.count);i+=12){
      const y=D[i+1]-base;
      if(y>h+4.18||y+D[i+5]<h-.022||abs(D[i]-site.x)>31||abs(D[i+2]-site.z)>31)continue;
      const [x,z]=site.local(D[i],D[i+2]),a=site.a-D[i+3],c=abs(cos(a)),s=abs(sin(a));
      caps.push({x,z,y,t:y+D[i+5],dx:(D[i+4]*c+D[i+6]*s)*.5,dz:(D[i+6]*c+D[i+4]*s)*.5});
    }
  }
  for(const q of [-1,1]){
    const x=q*w*.298,z=-1.289;
    const roof=caps.find(r=>abs(r.y-h)<.05&&abs(r.x-x)<r.dx-.705&&abs(r.z-z)<r.dz-.705);
    if(!roof||caps.some(r=>r.t>roof.t+.033&&abs(r.x-x)<r.dx+.752&&abs(r.z-z)<r.dz+.752))continue;
    const y=roof.t,H=q>0?1.336:1.634;
    for(const p of [-1,1]){
      b(x+.391*p,y,z,.091,.321,.967,ash,metal);
      b(x+.41*p,y+.312,z,.162,.058,1.052,steel,metal);
    }
    cyl(x,y+.367,z,1.154,H,silver);
    for(let j=0;j<5;j++)cyl(x,.376+y+j*(H-.054)/4,z,1.184,.044,steel);
    cyl(x,y+.36+H,z,1.089,.099,mist);
    cyl(x,y+.449+H,z,.51,.122,steel);
    b(x+.511,y+.429,z+.268,.092,.119,.122,ash,metal);
    b(x+.542,y+.098,z+.268,.068,.398,.064,steel,metal);
    b(x+.542,y+.047,z+.674,.067,.069,.911,steel,metal);
  }
}
