import {plaster,china,ink,porcelain,rust} from './room-kit.js';

// City 1W2. The shared door occupies u=1.25–3.27 on the positive v wall.
// Maruhiro pairs broad, plain plywood blocks with tiny groups of tableware.
// The open ends face the visitor, showing the plate storage inside.
export function ceramics({part,box,bowl,strip,back,desk,W,work,frontU,v,bay}){
  const birch=[.764,.508,.248],edge=[.614,.367,.149],milk=[.824,.831,.782];
  const celadon=[.231,.441,.392],iron=[.022,.032,.047],red=[.649,.065,.023];
  function cup(u,h,p,c){
    part('inCup',u,h,p,.106,.116,.106,c,china);
  }
  function plates(u,h,p,d,c){
    // The upper plate seats on the flare inside the lower one.
    for(let i=0;i<3;i++)bowl(u,h+i*.021,p,d,.043,c);
  }

  // Two different window heights above the porcelain-faced bases.
  const width=bay-.13,x=frontU-.018;
  box(x,work,v,.669,.507,width,birch);
  for(const [j,c] of [porcelain,iron,rust].entries())
    cup(x-.074,work+.507,v+(j-1)*width*.309,c);
  box(x,work,-v,.675,.208,width,birch);
  plates(x-.097,work+.208,-v-.185,.267,porcelain);
  bowl(x+.076,work+.208,-v+.174,.221,.114,celadon);

  // A shallow, illuminated wall cabinet links the shopfront and till.
  // Return the plaster jambs and soffit around the plywood insert.
  const end=Math.min(3.675,back-2.054),length=end-1.164,axis=end-length/2;
  const wall=-W/2-.095;
  box(axis,0,wall+.034,length,.019,.052,ink);
  box(axis,.019,wall+.034,length,2.489,.052,edge);
  for(const a of [-1,1])
    box(axis+a*(length/2-.054),0,wall+.227,.108,2.584,.421,milk,plaster);
  box(axis,2.498,wall+.224,length-.216,.086,.415,milk,plaster);
  box(axis,0,wall+.193,length-.217,.425,.302,birch);
  for(const y of [.425,1.013,1.556,2.087]){
    box(axis,y,wall+.226,length-.218,.022,.324,birch);
    if(y>.43)strip(axis,y-.013,wall+.352,length-.282,.015,.03,[1,.846,.582]);
  }
  for(let j=0;j<3;j++){
    const y=[.447,1.035,1.578][j],set=[[iron,porcelain,rust],[red,iron,red],[porcelain,celadon,iron]][j];
    for(let i=-1;i<=1;i++){
      const u=axis+(length-.23)*(.236*i+.051*(j-1));
      if(j===0)plates(u,y,wall+.217,.232,set[i+1]);
      else if(j===1)cup(u,y,wall+.211,set[i+1]);
      else bowl(u,y,wall+.231,.213,.123,set[i+1]);
    }
  }

  // Stagger the front edges and leave a gap between the two islands.
  // Even in the shortest eligible lease, the last edge stops at 4.91 m.
  const near=-desk-.073,far=-desk+.177;
  box(3.824,0,near,.649,.61,.939,birch);
  bowl(3.804,.61,near-.248,.198,.087,rust);
  bowl(3.842,.61,near+.034,.175,.083,iron);
  bowl(3.79,.61,near+.287,.157,.076,porcelain);
  box(4.581,0,far,.658,.967,.812,birch);
  part('inJar',4.562,.967,far+.102,.187,.264,.187,iron,china);
  cup(4.442,.967,far-.171,porcelain);

  // Low white stock cupboards with finger pulls. A single open plywood
  // case sits between them, its 21 mm reveals cut through the veneer.
  const span=W-.18,center=1.84,w=(span-center)/2,p=(span+center)/4;
  box(back+.099,0,0,.054,2.687,W-.023,milk,plaster);
  for(const q of [-1,1]){
    box(back-.114,0,q*p,.337,.081,w-.064,ink);
    box(back-.126,.081,q*p,.396,.615,w-.016,milk,plaster);
    box(back-.138,.696,q*p,.42,.025,w-.012,milk,plaster);
    for(const a of [-1,1]){
      const t=q*p+a*w/4;
      box(back-.334,.092,t,.02,.594,w/2-.019,porcelain,plaster);
      box(back-.347,.663,t,.006,.023,.108,ink);
    }
  }
  box(back+.04,0,0,.042,.852,center,edge);
  for(const q of [-1,1])
    box(back-.204,0,q*(center/2-.0105),.446,.852,.021,birch);
  for(const h of [0,.432])box(back-.204,h,0,.446,.021,center-.042,birch);
  box(back-.181,.852,0,.493,.027,center,birch);
  plates(back-.234,.021,-.492,.269,porcelain);
  bowl(back-.223,.453,.26,.267,.066,celadon);
  bowl(back-.223,.453,.617,.195,.057,porcelain);
  for(const [j,c] of [iron,porcelain,red,celadon].entries())
    bowl(back-.158,.879,(j-1.5)*.336,.166,.089,c);

  // Shallow plaster reveal around one vermilion vessel, like the small
  // red work framed by white in Takumi Ota's view across the gallery.
  const rise=2.137;
  for(const q of [-1,1])
    box(back-.029,.879,q*center*.4745,.202,rise-.879,center*.051,milk,plaster);
  part('inLintel',back-.029,rise,0,center,.362,.202,milk,plaster,Math.PI/2);
  box(back+.053,1.362,0,.038,.749,.476,iron);
  box(back-.112,1.358,0,.295,.028,.482,edge);
  part('inJar',back-.114,1.386,0,.262,.493,.262,red,china);
}
