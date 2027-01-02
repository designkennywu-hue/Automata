// Narrow, daylight-through flats. Keep a 1.7 m continuous route from
// balcony door to rear bedroom, with kitchens and bathrooms always stacked.
import {domestic,galley} from './domestic-kit.js';
import {wood,tile,stone,linen,china,brass,metal,bronze,porcelain,steel,paper,ink,walnut,mist,honey,blue,rust,lamp,shade} from './room-kit.js';
const {PI}=Math;
const teal=[.081,.194,.183], ash=[.448,.342,.225], maple=[.479,.265,.116], jade=[.259,.374,.243], berry=[.327,.061,.091];
const plans=[
  ['window study',maple,teal,ash],['two beds',walnut,rust,jade],
  ['dining',ash,blue,mist],['library',honey,jade,berry],
  ['day bed',walnut,berry,ash],['family table',maple,teal,paper],
  ['making room',ash,rust,mist],['roof study',walnut,blue,maple]
];
// Existing galley and decoration tools use local y=0. Translate both the
// fixtures and the service markers, so a tap on floor 5 cannot end up on 1.
function raised(f,K,y,q){
  const atHeight=fn=>(x,h,...a)=>fn(x,h+y,...a);
  const context={...K,
    emit:(mesh,x,h,...a)=>K.emit(mesh,x,h+y,...a),mug:atHeight(K.mug),
    bottle:atHeight(K.bottle),plant:atHeight(K.plant)};
  return domestic({mark:(role,x,z,h)=>f.mark(role,x,z,y+h)},{flip:q,H:3.32},context);
}

export function flat(f,K,i,q,U){
  const h=3.5*i,slot=2*(i-1)+(q===1?0:1);
  // The study, twin room and reading room keep their navigational views.
  // The single households and the work table can exchange floor or aspect.
  const pool=[2,4,5,6],index=pool.indexOf(slot);
  const variant=index<0?slot:pool[(index+f.refit)%4];
  const [design]=plans[variant];
  const [,joinery,accent,secondary]=plans[(variant+f.refit*3)%plans.length];
  const study=variant===0||variant===7, twin=variant===1, full=study||variant===3||twin;
  U.plan=design;
  const b=(u,y,v,w,t,d,c,m=wood,a=0)=>K.b(q*u,h+y,v,w,t,d,c,m,q*a);
  const o=(mesh,u,y,v,w,t,d,c,m=linen,a=0,near=62)=>K.emit(mesh,q*u,h+y,v,w,t,d,c,m,q*a,undefined,near);
  const cloth=(u,y,v,w,t,d,c,a=0)=>full?o('inSeat',u,y,v,w,t,d,c,linen,a):b(u,y,v,w,t,d,c,linen,a);
  const glow=(u,y,v,w,t,d,p=1.832)=>K.lit(q*u,h+y,v,w,t,d,lamp,p);
  const art=(x,y,z,w,t,slot)=>K.print(q*x,h+y,z,w,t,accent,q*(x<3?PI/2:-PI/2),slot);
  const panel=(u,y,v,c,w,d)=>{
    b(u,y,v,w,.061,d,c);
    for(const x of [-1,1])for(const z of [-1,1])
      b(u+x*(w*.5-.057),.002,v+z*(d*.5-.074),.046,y,.046,walnut);
  };
  const doors=(u,y,v,height,depth,n,colour)=>{
    const span=depth/n;
    for(let k=0;k<n;k++){
      const z=v-depth/2+span*(k+.5);
      b(u,y,z,.036,height,span-.011,shade(colour,1-.057*(k%3)));
      b(u-.035,y+height*.447,z+span*(k%2?-.31:.31),.032,.146,.022,ink,metal);
    }
  };
  // The outer end of the open landing takes off-street footwear. Leave
  // the central rail, door track and the entire approach to the flat clear.
  if(study||variant===2||variant===4){
    b(4.833,.079,2.453,.424,.821,1.266,joinery);
    doors(4.609,.345,2.453,.541,1.229,2,joinery);
    b(4.82,.901,2.453,.476,.047,1.313,shade(joinery,1.209));
    b(4.601,.149,2.453,.035,.176,1.19,ink,metal);
    for(let j=0;j<4;j++)o('inSeat',4.576,.145,2.02+.148*j,.224,.086,.125,j<2?mist:rust,linen,.122);
    K.plant(q*4.824,h+.949,2.785,.659,variant===2?teal:rust);
    b(4.856,.949,2.185,.248,.059,.324,secondary,linen,.17);
    b(5.011,1.756,2.458,.076,.133,1.018,walnut);
    for(let j=0;j<4;j++)b(4.957,1.816,2.084+.246*j,.091,.052,.036,bronze,brass);
    b(4.926,1.183,2.126,.079,.651,.248,accent,linen);
  }else{
    b(4.952,1.011,2.434,.177,.698,.506,shade(mist,.731),metal);
    b(4.851,1.422,2.434,.034,.121,.289,ink,metal);
    for(const z of [2.243,2.629])b(4.973,.009,z,.047,3.304,.047,steel,metal);
  }
  // Fixed wet wall. The two most detailed cook lines share the main
  // apartment kit. Other households keep a lower-cost working silhouette.
  if(study){
    galley(raised(f,K,h,q),4.659,-5.404,-PI/2,accent,{rail:i===1,tileColour:secondary});
    o('inCask',4.672,.942,-6.292,.211,.194,.211,rust,china);
    o('cyl',4.672,1.135,-6.292,.151,.019,.151,steel,metal);
    b(4.674,1.156,-6.292,.048,.028,.038,walnut);
    b(4.672,1.036,-6.164,.043,.079,.12,ink,metal);
    b(4.672,1.068,-6.41,.047,.062,.077,rust,china);
    // Fold-down breakfast leaf opposite the hob, away from the bedroom door.
    b(2.128,.752,-4.396,.512,.046,.891,joinery);
    for(const z of [-4.711,-4.057])b(1.95,.447,z,.126,.309,.046,steel,metal);
    b(2.172,.798,-4.571,.286,.017,.253,secondary,linen);
    K.mug(q*2.163,h+.798,-4.268,porcelain);
  }
  else{
    b(4.747,.082,-5.508,.603,.785,2.167,joinery);
    b(4.721,.866,-5.508,.651,.058,2.193,paper,stone);
    doors(4.431,.118,-5.508,.711,2.138,4,accent);
    b(4.821,1.611,-5.508,.462,.785,2.147,joinery);
    doors(4.571,1.636,-5.508,.738,2.131,4,joinery);
    b(4.695,.924,-5.087,.427,.017,.547,steel,metal);
    b(4.69,.941,-5.087,.351,.009,.479,ink,metal);
    b(4.956,.924,-5.087,.042,.371,.042,steel,metal);
    b(4.854,1.271,-5.087,.246,.033,.042,steel,metal);
    b(4.681,.924,-6.064,.489,.019,.737,ink,metal);
    b(4.693,0,-4.074,.678,1.968,.669,mist,metal);
    b(4.339,.855,-4.074,.046,.024,.667,ink,metal);
    glow(4.616,1.584,-5.508,.046,.042,2.077);
    f.mark('kitchen sink',4.69*q,-5.087,h+.95);
  }
  glow(3.438,3.269,-5.298,.189,.039,1.33);
  b(.201,1.012,-5.082,.09,.038,.852,joinery);
  o('inDish',.499,.839,-5.104,.448,.129,.521,porcelain,china);
  b(.271,.842,-5.104,.031,.347,.032,steel,metal);
  b(.335,1.171,-5.104,.16,.029,.031,steel,metal);
  b(.826,.026,-6.663,.709,.022,.044,steel,metal);
  glow(.45,2.258,-5.139,.098,.036,.94);
  // Bedroom storage spans the bedhead. Different bed sizes, places for
  // clothes and surfaces for reading respond to the eight households.
  const beds=twin?[-8.236,-10.174]:[design==='day bed'?-9.807:-9.203];
  const width=twin?.976:variant===4?1.281:1.791;
  for(const v of beds){
    b(1.257,.022,v,2.123,.223,width+.082,joinery);
    cloth(1.251,.243,v,2.081,.212,width,paper);
    cloth(1.525,.451,v,1.505,.123,width+.064,secondary);
    cloth(1.903,.572,v,.419,.038,width+.079,accent);
    for(const d of twin?[0]:[-.23,.23])
      cloth(.504,.463,v+width*d,.444,.166,width*.409,porcelain,.054*d);
  }
  b(.144,.241,-9.233,.133,.863,3.612,joinery);
  if(full||twin){
    b(.232,1.718,-9.243,.332,.149,3.587,walnut);
    b(.275,1.779,-9.243,.394,.884,3.627,joinery);
    for(let j=0;j<6;j++)b(.498,1.793,-10.75+.604*j,.046,.858,.589,j%3?joinery:shade(joinery,1.169));
    b(.253,1.105,-9.229,.35,.046,3.591,joinery);
    glow(.391,1.695,-9.26,.043,.018,3.499);
    for(let j=0;j<7;j++){
      const z=(i%2?-9.916:-9.207)+j*.072;
      b(.273,1.154,z,.191,.167+.046*(j%3),.066,[accent,berry,paper,blue][j%4],linen);
    }
  }else art(.132,1.289,-9.116,1.343,.872,(i+2)%3);
  b(4.728,.014,-8.561,.643,2.464,2.373,joinery);
  doors(4.392,.129,-8.56,2.281,2.361,4,joinery);
  b(4.683,.721,-10.414,.718,.048,1.287,joinery);
  b(4.726,0,-10.874,.646,.721,.374,accent);
  if(!twin){
    b(.626,.013,-7.887,.724,.482,.629,joinery);
    b(.997,.219,-7.894,.036,.237,.609,accent);
    if(full){
      o('inJar',.653,.498,-7.892,.182,.279,.182,accent,china);
      o('inShade',.655,.759,-7.891,.353,.233,.353,paper);
      glow(.655,.747,-7.891,.171,.021,.171);
      K.plant(q*4.693,h+.771,-10.694,.611,secondary);
    }
  }
  const drapeWidth=variant===1||variant===5?1.193:.361;
  b(2.507,2.681,-11.008,3.989,.038,.055,steel,metal);
  for(const s of [-1,1]){
    const centre=2.507+s*(1.968-drapeWidth/2);
    if(full)o('inDrape',centre,s<0?.117:.173,-10.964,drapeWidth,s<0?2.572:2.516,.136,secondary);
    else b(centre,.858,-10.965,drapeWidth,1.842,.107,secondary,linen);
  }
  glow(2.903,3.263,-9.078,.62,.039,.624);
  // Living space. A work bench and lounge, dining for two, a book-lined
  // reading room or a fabric cutting table use the same clear centre path.
  b(3.435,.006,-1.562,2.72,.012,3.899,shade(secondary,.654),linen);
  for(const x of [2.171,4.698])b(x,.018,-1.562,.046,.003,3.823,accent,linen);
  if(study){
    panel(4.656,.737,.117,joinery,.746,1.936);
    b(4.78,.799,.114,.281,.032,.422,ink,metal);
    b(4.801,.829,.114,.051,.296,.076,steel,metal);
    b(4.844,1.011,.114,.071,.558,.923,ink,metal);
    K.b(q*4.798,h+1.037,.114,.889,.516,.018,[.051,.436,.594],71,q*PI/2,i===1?64:67,62);
    for(let j=0;j<4;j++)for(let l=0;l<12;l++)
      b(4.386+.033*j,.814,-.086+.035*l,.029,.009,.031,ink,metal);
    b(4.432,.799,.109,.153,.017,.474,steel,metal);
    K.mug(q*4.593,h+.801,.697,accent);
    cloth(4.111,.422,.274,.476,.105,.555,accent);
    cloth(3.924,.485,.274,.103,.427,.543,accent);
    b(4.112,.001,.274,.092,.425,.091,ink,metal);
    for(const a of [PI/4,-PI/4])b(4.11,.013,.274,.572,.048,.057,steel,metal,a);
    f.mark('window workstation',q*4.411,.111,h+.818);
    U.workstation=f.at(q*4.411,.111);
    b(4.908,1.955,.105,.286,.05,1.966,joinery);
    for(let j=0;j<7;j++)b(4.895,2.007,-.771+j*.08,.193,.27+.027*(j%3),.072,[paper,rust,blue][j%3],linen);
    glow(4.825,1.925,.104,.044,.024,1.798);
  }else if(variant===3||variant===6){
    b(4.885,.046,-1.512,.318,2.431,3.591,joinery);
    for(let k=0;k<5;k++){
      b(4.756,.247+k*.447,-1.513,.394,.046,3.564,joinery);
      for(let l=0;l<8;l++){
        const z=-2.997+l*.423,base=.295+k*.447;
        const pal=[accent,paper,secondary,blue,rust,ash,teal];
        if(variant===3){
          if((k*3+l)%7===2){
            for(let t=0;t<=k%3;t++)b(4.677,base+t*.044,z,.209,.043,.316,pal[t+2],linen,t*.109);
          }else for(let t=0;t<4+(k+l)%3;t++){
            const v=z-.164+t*.066,h=.184+.128*K.roll();
            b(4.673,base,v,.178+K.roll()*.049,h,.062,pal[(k*5+l*13+3*t)%7],linen);
            if(t%3===0)b(4.553,base+h*.71,v,.025,.019,.038,paper,linen);
          }
        }else for(let t=0;t<4;t++)
          b(4.655,base+t*.069,z,.268,.065,.366,pal[(k+l+t)%7],linen,.032*(t-2));
      }
    }
    panel(4.467,.734,.721,joinery,.975,1.052);
    K.mug(4.486*q,h+.799,.738);
  }else{
    panel(4.64,.738,.162,joinery,.788,1.569);
    for(const side of [-1,1]){
      cloth(4.199,.41,.149+side*.381,.396,.074,.427,accent);
      b(4.197,.001,.149+side*.381,.156,.41,.155,walnut);
      b(4.639,.799,.149+side*.381,.323,.039,.38,porcelain,china);
    }
    K.mug(q*4.481,h+.801,.091,teal);
  }
  if(variant!==3&&variant!==6){
    b(4.618,.059,-2.328,.768,.224,2.024,joinery);
    cloth(4.929,.269,-2.334,.189,.667,2.103,accent);
    for(const s of [-1,1]){
      cloth(4.567,.262,-2.338+s*.496,.714,.211,.972,accent);
      cloth(4.73,.474,-2.338+s*.68,.249,.416,.457,s===1?paper:secondary,.216*s);
    }
    art(4.993,1.261,-2.231,1.489,.948,(i+(q<0?1:0))%3);
  }
  b(2.051,.018,-2.421,.347,.451,1.87,joinery);
  if(full){
    K.plant(q*2.054,h+.469,-2.972,.572,accent);
    for(let j=0;j<4;j++)b(2.069,.469+j*.043,-2.058,.269,.041,.401,j%2?paper:accent,linen,.07*j);
  }else b(1.934,1.022,-2.442,.09,.849,1.435,ink,metal);
  b(2.023,.024,.619,.302,.941,1.247,joinery);
  for(let k=0;k<3;k++)b(2.187,.061+k*.286,.619,.036,.271,1.218,shade(joinery,1.146));
  b(4.932,2.662,-1.402,.237,.342,.977,porcelain,metal);
  b(4.805,2.713,-1.402,.027,.063,.866,steel,metal);
  if(full)K.pendant(q*4.036,h+2.385,-2.452,h+3.321,0);
  else glow(3.671,3.272,-1.795,1.11,.032,.327);
}
