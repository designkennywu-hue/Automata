// The Reading Room, press kiosk and café share the same flanking towers.
// Positions in the café frame. Front of podium at v=4, recessed upper
// storeys at v=2. A two metre ledge wraps around each inner corner.
import {readingTree} from './arcade-planting.js';
import {brass,metal,stone,wood,steel,walnut,honey,bronze,shade,ink,lamp} from './room-kit.js';

const ash=[.422,.381,.316],light=[.603,.558,.45],dark=[.113,.128,.127],
  pine=[.026,.081,.071],teal=[.071,.153,.147],rind=[.56,.259,.079];
function podium(K,s,side){
  // Each return stops short of its neighbour's corner moulding.
  const {b,lit,roll}=K, run=side?16.96:s<0?8.53:18.91,
    n=side?6:s<0?3:7,step=run/n;
  function course(u,y,v,w,h,t,c,m=stone,r=148){
    if(side)b(s*(8-v),y,3.989-u,t,h,w,c,m,0,roll(),r);
    else b(s*(7.972+u),y,4+v,w,h,t,c,m,0,roll(),r);
  }
  for(const [y,h,d,k,c] of [[-.074,.48,.124,.276,dark],[.404,.123,.159,.34,light],
    [3.804,.311,.12,.275,ash],[4.108,.084,.171,.362,light],
    [4.188,.483,.104,.233,ash],[4.667,.173,.209,.447,light]]){
    course(run/2,y,d,run,h,k,c,stone,522);
  }
  for(let i=0;i<n;i++){
    const u=(i+.5)*step,screen=side&&i%3===1;
    course(u,.542,.034,step-.134,3.24,.118,shade(ash,.797+.185*roll()));
    course(u,.778,.134,step-.522,2.392,.12,screen?pine:teal,metal);
    course(u,.731,.174,step-.321,.147,.214,light);
    course(u,3.129,.167,step-.337,.16,.203,light);
    course(u,2.633,.206,step-.49,.067,.084,bronze,brass);
    course(u,.843,.199,.105,2.303,.077,pine,metal);
    course(u,3.289,.153,.359,.438,.16,bronze,brass);
    if(screen)for(let j=-4;j<=4;j++)course(u+j*.21,.89,.267,.047,2.185,.121,walnut,wood,84);
    else for(const q of [-1,1])course(u+q*step*.299,.88,.201,.059,2.269,.061,pine,metal);
    if(!side&&i%2===0){
      b(s*(u+7.972),3.566,4.37,1.24,.094,.454,pine,metal);
      lit(s*(u+7.972),3.534,4.48,.986,.039,.131,lamp,1.824);
    }
  }
  for(let i=0;i<=n;i++){
    const u=i*step;
    if(side&&i===0)continue;
    course(u,.514,.118,.272,3.34,.282,light);
    course(u,3.478,.189,.419,.26,.277,ash);
    course(u,.437,.195,.434,.258,.323,ash);
  }
}

// The three central bays of the upper façade fold around the side of
// the court. Retain the two existing banner hangings and their sightlines.
function upper(K,s,side){
  const {b,roll}=K,step=side?3.222:2.958,n=side?4:5;
  const panel=(u,y,v,w,h,d,c,m,r)=>{
    if(side)b(s*(10-v),y,1.975-u,d,h,w,c,m,0,roll(),r);
    else b(s*(10.048+u),y,2+v,w,h,d,c,m,0,roll(),r);
  };
  for(let j=0;j<=n;j++){
    const u=j*step;
    if(!side||j)panel(u,4.916,.106,.283,52.949,.268,ash,stone,960);
    if(j===n)continue;
    for(let k=0;k<10;k++){
      const x=u+step/2,h=5.424+k*5.161;
      panel(x,h,.061,step-.722,3.737,.163,roll()<.22?dark:teal,metal,680);
      panel(x,h-.144,.142,step-.509,.166,.361,light,stone,428);
      panel(x,h,.163,.119,3.753,.092,steel,metal,237);
      panel(x,h+2.786,.192,step-.718,.113,.073,bronze,brass,191);
    }
  }
}
export function readingCourt(f,K){
  const {b,lit,cyl}=K;
  for(const q of [-1,1]){
    for(const side of [false,true]){
      podium(K,q,side);upper(K,q,side);
    }
    // Service side must stay clear at u=6.78 including its turn.
    const u=q*11.91;
    b(q*10.889,-.114,6.601,5.94,.156,4.194,ash,stone);
    b(u,-.039,5.23,3.221,.541,.898,dark,stone);
    b(u,.487,5.23,3.35,.082,.968,light,stone);
    b(u,.561,5.23,3.03,.035,.774,ink,stone);
    for(let j=-1;j<=1;j++)K.plant(u+.952*j,.594,5.219,1.094+(j+1)*.16,j?teal:rind);
    for(const s of [-1,1])b(u+s*.953,.038,6.07,.316,.407,.519,dark,stone);
    b(u,.426,6.087,2.695,.114,.682,light,stone);
    for(let k=-2;k<=2;k++)b(u,.533,6.112+.124*k,2.546,.041,.113,k?walnut:honey,wood);
    const lampU=q*8.47;
    cyl(lampU,.042,7.573,.356,.389,dark);
    cyl(lampU,.427,7.573,.108,3.211,pine);
    lit(lampU,3.018,7.573,.255,.535,.255,lamp,2.412);
    for(const y of [2.963,3.552])b(lampU,y,7.573,.406,.071,.406,bronze,brass);
  }
  // The blank backplane at x=386 m stays intact. Clad its central light
  // well with vertical brass ribs and a tall screened archive stack.
  for(let j=-3;j<=3;j++){
    const u=j*3.11;
    b(u,-.061,-18.27,.562,57.953,.577,ash,stone,0,K.roll(),752);
    b(u,4.71,-17.934,.175,51.267,.113,bronze,brass,0,K.roll(),340);
    if(j===3)continue;
    for(let k=0;k<8;k++){
      const y=5.171+k*6.535;
      b(u+1.555,y,-18.392,2.184,5.152,.255,j===-1||j===0?pine:teal,metal,0,K.roll(),612);
      b(u+1.555,y-.198,-18.228,2.566,.211,.422,light,stone,0,K.roll(),438);
      for(const h of [1.046,3.887])b(u+1.555,y+h,-18.216,2.207,.102,.167,dark,metal,0,K.roll(),180);
    }
  }
  // The visitor path is 2.816 m wide including flush joints. Wrap around
  // the outer shade trees, leaving the view across from the entrance open.
  for(let i=0;i<5;i++){
    const u=8.116+1.205*i;
    b(u+.6,-.113,10.532,1.2,.104,2.816,shade(light,.577+.132*(i%3)),stone);
  }
  b(11.119,-.114,8.917,6.078,.106,.412,dark,stone);
  b(11.119,-.114,12.101,6.072,.103,.321,dark,stone);
  b(.24,-.103,13.494,27.762,.084,2.438,ash,stone);
  for(const [u,h,w] of [[-12.017,6.21,5.07],[-3.19,5.182,4.604],[5.675,6.923,5.574],[12.552,5.711,4.361]]){
    b(u,-.026,13.477,2.367,.043,2.336,dark,stone);
    readingTree(f,K,u,13.477,2.196,h,w);
  }
}

