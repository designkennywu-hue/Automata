// Neighbourhood counters in existing open bays. Coordinates are measured
// from the trading wall (u), finished floor (h) and facade (v). Mirroring
// the counter leaves the last 2.2 m open all the way to the staff door.
import {lay,MESH} from '../meshes.js';
const walnut=[.19,.087,.034],offwhite=[.74,.675,.54],ink=[.028,.033,.039],
  brass=[.51,.315,.074],green=[.025,.125,.066],blue=[.04,.081,.15],steel=[.23,.25,.24],
  honey=[.51,.231,.06],orange=[.74,.144,.018],red=[.43,.046,.015];
const shade=(c,s)=>c.map(k=>k*s);

// Small printed prices are one surface per card, without another atlas.
// Front is -Z, so the first digit is on the positive local X side.
function prices(){
  if(MESH.price3000)return;
  for(const digit of [3,5]){
    const faces=[];
    function stroke(x,y,w,h){
      const X=x-w*.5,U=x+w*.5,Y=y-h*.5,V=y+h*.5;
      faces.push({P:[[X,Y,0],[X,V,0],[U,V,0],[U,Y,0]],N:Array(4).fill([0,0,-1])});
    }
    for(let i=0;i<4;i++){
      const x=.342-.225*i;
      for(const h of [.14,.86])stroke(x,h,.174,.092);
      if(!i)stroke(x,.5,.174,.092);
      if(i||digit===5)stroke(x+.075,.68,.039,.34);
      if(i||digit===3)stroke(x-.075,.68,.039,.34);
      stroke(x-.075,.32,.039,.34);
      if(i)stroke(x+.075,.32,.039,.34);
    }
    lay('price'+digit+'000',faces);
  }
}

// Keep the original trading mix elsewhere, including all broad landmark bays.
// Only the per-address random stream decides who moves into this shop.
export function smallMerchant(plan,L,depth,roll){
  if(L<6.05||L>10.55||depth<4.22)return null;
  if(plan==='produce')return roll()<.42?'freshway':'cornerProduce';
  if(plan==='bakery'&&roll()<.55)return 'willow';
  if(plan==='drill'&&roll()<.27)return 'dispatch';
  return null;
}

export function cornerShop(f,unit,{y,start,flip,top,roll,arcade}){
  const {width:L,depth,merchant}=unit,mid=L*.5,x=u=>flip*(mid-u);
  const bake=merchant==='willow',cargo=merchant==='dispatch',local=merchant==='freshway';
  const market=!bake&&!cargo;
  const color=bake?walnut:cargo?blue:local?green:roll()<.5?[.047,.182,.159]:[.56,.105,.022];
  const trim=bake?brass:cargo?orange:local?[.74,.472,.072]:offwhite;
  const sign=bake?33:cargo?50:local?57:null;
  function put(mesh,u,h,v,w,H,d,mat,c,near=78,seed=roll(),turn=0){
    f(mesh,x(u),y+h,start+v,w,H,d,mat,c,{near,seed,turn});
  }
  const box=(...a)=>put('box',...a);
  const panel=(u,h,v,w,id)=>box(u,h,v,w,w/4,.047,'shopSign',color,220,id);
  const span=L-2.72,front=.38+span/2,back=depth-.27;
  const fascia=arcade?-.24:-1.46,cap=arcade?3.06:2.665;
  // Cover the landlord's header, under the next floor slab. Behind the
  // colonnade the shop gets a deeper blind with a brass edge rail.
  box(mid,cap,fascia,L-.53,.647,.138,'metal',color,270);
  box(mid,cap+.04,fascia-.081,L-.5,.051,.037,'metal',trim,270);
  if(sign)panel(mid,cap+.121,fascia-.109,2.02,sign);
  else{
    // A pair of tangerines and fresh leaves marks the independent fruit shop.
    for(const s of [-1,1]){
      put('inFruit',mid+s*.178,cap+.107,fascia-.134,.34,.351,.23,'china',s<0?orange:honey,136);
      put('inBlade',mid+s*.178,cap+.391,fascia-.139,.134,.183,.287,'linen',green,136,roll(),s*1.15);
      box(mid+s*1.24,cap+.305,fascia-.089,1.29,.049,.042,'brass',trim,136);
    }
  }
  if(!cargo){
    const count=bake?3:Math.ceil((L-.76)/.91),w=(L-.76)/count;
    const over=arcade?1.26:.81;
    for(let i=0;i<count;i++){
      put('inAwning',.38+(i+.5)*w,cap-.485,fascia-.033-over/2,w,.403,over,'linen',
        bake||local?color:i%3===1?offwhite:color,153,roll(),Math.PI);
    }
    for(const q of [.43,L-.43])box(q,cap-.37,fascia-over*.5,.041,.044,over,'metal',steel,126);
  }
  box(mid,.05,depth-.126,L-.41,2.54,.219,'ceramic',bake?[.46,.359,.248]:[.375,.39,.357],180);
  box(L-1.27,.05,back-.052,1.115,2.16,.125,'metal',color,165);
  box(L-1.27,1.19,back-.13,.703,.678,.052,'metal',ink);
  box(L-1.671,.889,back-.152,.039,.307,.075,'brass',trim);
  // Align the checkout and transom with one side of the approach.
  const till=L-2.987,tz=Math.max(depth*.54,2.65);
  box(till,.05,tz,1.038,.866,.695,'wood',color,168);
  box(till,.916,tz,1.132,.07,.812,'marble',offwhite,168);
  box(till,.986,tz,.43,.079,.345,'metal',ink);
  box(till,1.065,tz,.077,.168,.068,'metal',steel);
  box(till,1.192,tz,.352,.219,.048,'metal',ink);
  box(till,1.214,tz-.028,.309,.171,.019,'glow',[.22,.59,.63],55,.39);
  for(const u of [L-2.166,L-.464])box(u,.05,.011,.072,2.51,.132,'metal',color,147);
  box(L-1.315,2.46,.017,1.748,.087,.149,'metal',color,147);
  const lamps=Math.ceil(span/1.53);
  for(let i=0;i<lamps;i++){
    const u=.38+span*(i+.5)/lamps,z=cargo?1.4:.59;
    box(u,2.483,z,.036,top-2.627,.036,'metal',ink);
    if(cargo||local)box(u,2.395,z,.967,.096,.15,'metal',steel);
    else put('inShade',u,2.336,z,.34,.184,.34,'brass',brass);
    box(u,2.331,z,cargo||local?.916:.241,.067,.141,'glow',cargo||local?[.92,.976,1]:[1,.675,.347],114,2.21);
  }
  // Service counter for parcels. A bank of numbered-size lockers in the
  // rear stays separate from the scale and outgoing cardboard cartons.
  if(cargo){
    const n=Math.min(10,Math.ceil(span/.61)),w=span/n;
    box(front,.062,back-.314,span,2.425,.622,'metal',ink,158);
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){
      const u=.38+w*(i+.5),h=.158+j*.551;
      box(u,h,back-.636,w-.032,.525,.067,'metal',i===2?color:(i+j)%4?steel:offwhite);
      box(u+w*.336,h+.252,back-.686,.085,.097,.048,'metal',ink,41);
    }
    const w0=span-.98,u=.45+w0*.5;
    box(u,.05,1.147,w0,.817,.797,'ribs',color,151);
    box(u,.867,1.147,w0+.075,.095,.887,'metal',steel,128);
    box(u,.612,.742,w0,.066,.037,'metal',trim,130);
    box(.964,.962,1.14,.649,.052,.516,'metal',ink);
    for(let i=0;i<Math.min(4,Math.floor((w0-1.08)/.539));i++){
      const x=1.784+i*.538,h=.174+.29*roll();
      box(x,.962,1.144,.49,h,.44,'linen',[.424,.286,.156]);
      box(x,.962,1.144,.073,h+.009,.456,'linen',honey);
      box(x-.114,1.02,.919,.144,.091,.022,'linen',offwhite);
    }
  }else if(local){
    // A convenience shop rather than a second fruit stall. Separate bays
    // of a chilled cabinet have shared lighting and narrow door stiles.
    const bays=Math.min(5,Math.floor(span/1.03)),size=(span-.21)/bays;
    const stock=[offwhite,[.124,.257,.315],green,[.52,.395,.247],red];
    box(front,.05,back-.409,span,.329,.797,'ribs',steel,135);
    box(front,.379,back-.075,span,1.799,.142,'metal',ink,120);
    box(front,2.178,back-.409,span,.232,.797,'metal',color,136);
    box(front,2.192,back-.829,span-.11,.033,.042,'metal',trim,136);
    for(let j=0;j<4;j++){
      const h=.379+j*.438;
      box(front,h,back-.436,span-.09,.053,.626,'metal',steel,105);
      box(front,h,back-.754,span-.09,.033,.032,'glow',[.70,.85,.92],78,.58);
      for(let b=0;b<bays;b++){
        const u=front+size*(b+.5-bays/2),c=stock[(b+j)%stock.length];
        const height=.215+.104*roll(),count=Math.round(size/.247);
        for(let k=0;k<count;k++){
          const a=u+((k+.5)/count-.5)*(size-.135),w=(size-.152)/count-.018;
          if(k===count-1&&roll()<.22)continue;
          box(a,h+.053,back-.564,w,height,.212,'linen',shade(c,.81+.18*roll()),57);
          box(a,h+.09,back-.676,w*.81,height*.31,.018,'linen',c===offwhite?green:offwhite,27);
        }
      }
    }
    for(let b=0;b<=bays;b++){
      const u=front+size*(b-bays/2);
      box(u,.372,back-.473,.086,1.81,.754,'metal',ink,120);
      box(u,.409,back-.855,.035,1.733,.018,'glow',[.71,.82,.93],84,1.23);
      if(b)box(u-.081,.927,back-.883,.044,.61,.079,'metal',steel,72);
    }
    // Low self-service gondola with a kickboard, rails and sale cards.
    // Leave space to walk around the sides of the island.
    const n=Math.min(5,Math.floor((span-1.47)/.812)),w=n*.812,v=1.177;
    box(front,.05,v,w-.158,.157,.746,'ribs',ink,115);
    box(front,.207,v,w,.49,.882,'metal',green,115);
    box(front,.591,v-.447,w,.061,.024,'metal',trim,115);
    box(front,.697,v,w+.033,.072,.928,'metal',steel,115);
    prices();
    for(let i=0;i<n;i++){
      const u=front+(i+.5-n/2)*.812;
      for(const q of [-1,1]){
        box(u,.769,v+.404*q,.79,.136,.054,'wood',walnut);
        box(u+.379*q,.769,v,.041,.136,.794,'wood',walnut);
        const c=stock[(i+2+q)%stock.length],H=.152+roll()*.127;
        for(let k=-1;k<=1;k++){
          const a=u+k*.222,d=v+.181*q;
          box(a,.769,d,.202,H,.327,'linen',shade(c,.85+roll()*.14),46);
          box(a,.769+H,d,.084,.008,.264,'linen',c===offwhite?red:offwhite,28);
        }
      }
      box(u,.752,v-.446,.232,.137,.028,'linen',offwhite,52);
      put(i%2?'price3000':'price5000',u,.769,v-.463,.203,.096,.1,'linen',red,31);
    }
  }else{
    // Back counter and bakery wall. Bins at different front depths
    // leave a full working passage between the goods and the back counter.
    const w=span-.31;
    box(front,.05,back-.35,w,.786,.69,'wood',bake?walnut:color,123);
    box(front,.836,back-.35,w+.053,.064,.764,'marble',offwhite,126);
    if(bake){
      box(front,.9,back-.365,1.915,1.316,.722,'metal',steel,110);
      for(const h of [.992,1.576]){
        box(front,h,back-.741,1.72,.472,.073,'metal',ink);
        box(front,h+.083,back-.784,1.416,.228,.026,'glow',[1,.465,.12],62,.52);
        box(front,h+.331,back-.837,1.27,.049,.098,'brass',brass);
      }
      box(front,2.216,back-.407,2.17,.165,.82,'metal',steel);
      box(front,2.381,back-.377,.869,top-2.524,.636,'ribs',ink);
    }else{
      const n=Math.min(12,Math.floor(w/.34));
      box(front,.9,back-.077,w,1.409,.14,'metal',ink,102);
      for(const h of [.91,1.371,1.832]){
        box(front,h,back-.353,w,.046,.423,'metal',offwhite);
        for(let j=0;j<n;){
          const count=1+Math.floor(3*roll()),height=.166+.171*roll();
          const c=[walnut,offwhite,honey,green][Math.floor(roll()*4)];
          for(let t=0;t<count&&j<n;t++,j++){
            const u=front+w*((j+.5)/n-.5);
            if(t===0&&roll()<.23)continue;
            box(u,h+.046,back-.306,w/n-.03,height,.261,'linen',shade(c,.877+.1*roll()),53);
            box(u,h+.086,back-.444,.118,.084,.019,'linen',c===offwhite?red:offwhite,31);
          }
        }
      }
      box(front,2.282,back-.32,w,.051,.406,'glow',[.89,1,.917],81,1.09);
    }
    prices();
    const n=Math.min(6,Math.floor(span/.714)),pitch=Math.min(.846,span/n),width=pitch*n;
    const center=.434+width/2;
    const tier=bake?2:3,base=bake?.677:.188;
    box(center,.05,.834,width-.074,base-.05,tier*.44,'wood',bake?walnut:ink,135);
    for(let j=0;j<tier;j++){
      const v=.834+(j-(tier-1)*.5)*.44,h=base+j*.211;
      box(center,base,v,width,.075+j*.211,.435,'wood',walnut,96);
      for(let i=0;i<n;i++){
        const u=.434+(i+.5)*pitch,c=[red,honey,green,orange,[.128,.037,.109],offwhite][(i+j*2)%6];
        const edge=bake?walnut:[blue,green,ink][(i+j)%3];
        for(const s of [-1,1]){
          box(u,h+.075,v+s*.192,pitch-.015,.106,.037,'metal',edge,83);
          box(u+s*(pitch*.5-.027),h+.075,v,.031,.113,.352,'metal',edge,63);
        }
        // Layer citrus, apples and melons with some variation in market
        // stock. Each fruit is only submitted within the close range.
        const count=bake?3:4,rows=bake?1:2;
        for(let q=0;q<rows;q++)for(let k=0;k<count;k++){
          const a=u+((k+.5)/count-.5)*(pitch-.074),d=.136+.033*roll();
          if(bake){
            put('inBread',a,h+.074,v,.176,d*.76,.318,'linen',shade(honey,.68+.42*roll()),48,roll(),.1*(roll()-.5));
            for(const s of [-1,0,1])box(a,h+.063+d*.76,v+s*.063,.08,.01,.016,'linen',[.78,.526,.26],25);
          }else{
            put('inFruit',a,h+.075,v+(q-.5)*.163,d,.87*d,d,'china',shade(c,.72+.33*roll()),43);
          }
        }
        if(j===0||i%3===1){
          const tag=roll()>.5?'price3000':'price5000';
          box(u,h+.082,v-.222,.226,.135,.024,'linen',offwhite,52);
          put(tag,u,h+.099,v-.237,.203,.096,.1,'linen',red,31);
        }
      }
    }
    if(bake){
      for(const side of [-1,1])box(center+side*(width*.5-.026),.068,.833,.052,1.38,.904,'brass',brass,109);
      box(center,1.448,.833,width,.064,.929,'wood',walnut,107);
      box(center,1.402,.469,width-.092,.047,.063,'glow',[1,.661,.312],74,1.27);
    }else{
      // Spare delivery crates stacked beside the stall, with a hand hold
      // cut into the end slat. Stop before the service counter.
      for(let z=0;z<2;z++)for(let k=0;k<4-z;k++){
        const u=.586+.027*roll(),h=.05+k*.281,v=1.88+z*.536,c=[blue,green,red][(z+k)%3];
        box(u,h,v,.712,.236,.493,'ribs',c);
        box(u,h+.236,v,.734,.045,.517,'metal',shade(c,1.4));
        box(u+.359,h+.157,v,.018,.052,.174,'metal',ink,47);
      }
    }
  }

  function view(u,v,target,look,h,pitch,fov){
    const [x0,z]=f.at(x(u),start+v), [tx,tz]=f.at(x(target),start+look);
    return {x:x0,y:y+h,z,dist:0,yaw:Math.atan2(x0-tx,z-tz)*180/Math.PI,pitch,fov,mood:'day'};
  }
  unit.entrance=f.at(x(L-1.27),start-.6);
  unit.frontage=f.at(0,start);
  const [fx,fz]=f.at(1,start);
  unit.frontAngle=Math.atan2(unit.frontage[1]-fz,fx-unit.frontage[0]);
  // On two-span arcades a central pillar otherwise masks the sign and
  // display. Look diagonally through the nearer clear bay.
  const eye=arcade&&Math.round(L/5.2)===2?mid*.41:mid+.61;
  unit.streetShot=view(eye,arcade?-6.25:-4.64,mid,.24,1.64,-3,71);
  unit.shot=view(L-1.27,.67,front,local?depth*.42:market?1.31:1.68,1.65,13,69);
  const [lampX,lampZ]=f.at(x(front),start+1.21);
  unit.lamp=[lampX,y+2.22,lampZ];
}
