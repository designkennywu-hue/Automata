// City 1W1 and 1W2. u runs into the shop, v along its frontage, in metres.
// Juanzong's thin, wraparound shelves stop at the shared opening. The front
// table and small freestanding till leave the centre and cross-aisle free.
import {wood,linen,metal,china,jacket,plaster,ink,paper,porcelain,rust} from './room-kit.js';
const maple=[.788,.595,.358],ash=[.685,.477,.254],zinc=[.54,.568,.558];
const jackets=[paper,[.488,.636,.516],[.791,.639,.419],porcelain,[.196,.244,.283],
  [.749,.433,.423],[.569,.685,.689],[.853,.821,.737],[.298,.406,.184],rust];

// Two suspended reflector housings and a compact return sign replace
// the generic brass task lamp, billboard and full-length service bar.
export function exhibition({part,box,strip,W,back,bay,books,id,v,work,ceiling=3.851}){
  const depth=back+.649,side=books?1:-1,run=depth-1.52,u=depth*.5-.016;
  const rail=Math.min(3.148,ceiling-.397);
  for(const q of [-1,1]){
    const p=q*.923;
    for(const t of [-1,1])box(u+t*run*.382,rail+.068,p,.013,ceiling-rail-.066,.013,zinc,metal);
    box(u,rail,p,run,.081,.191,books?zinc:porcelain,metal);
    strip(u,rail-.022,p,run-.041,.022,.155,[1,.966,.891]);
    if(books){
      for(const t of [-1,1])box(u,rail-.054,p+t*.092,run,.059,.009,zinc,metal);
      // Cross blades are visible from the entrance below the diffuser.
      const n=Math.ceil(run/.163);
      for(let j=0;j<n;j++)box(u+run*((j+.5)/n-.5),rail-.05,p,.008,.029,.174,zinc,metal);
    }
  }
  // A freestanding till faces arriving customers. The staff side is
  // stepped down and recessed behind a folded zinc or plywood front.
  const x=back-(books?1.204:1.515),p=side*Math.max(1.17,W/2-.872),width=1.45,c=books?zinc:maple,m=books?metal:wood;
  box(x,0,p,.671,.066,width-.093,ink);
  box(x,.066,p,.724,.742,width,c,m);
  box(x-.347,.808,p,.03,.246,width,c,m);
  box(x-.231,1.054,p,.263,.024,width+.004,c,m);
  box(x+.071,.808,p,.202,.022,.326,ink,metal);
  box(x+.129,.83,p,.055,.282,.259,ink,metal);
  strip(x+.099,1.081,p,.008,.012,.192,[.756,.861,.786]);
  // Fit a small identity panel in the remaining wall, outside the shelving.
  const mark=books?.692:.896;
  const wall=side*(W/2+.082);
  box(x,1.626,wall,mark+.072,.431,.032,porcelain,plaster);
  part('box',x,1.728,wall-side*.022,mark,mark/4,.019,books?[.117,.173,.076]:ink,
    71,side>0?Math.PI:0,32+id,190);
  if(!books){
    for(const q of [-1,1]){
      const n=Math.floor((bay-.084)/.151),pitch=(bay-.084)/n;
      for(let i=0;i<n;i++){
        part('inBisque',-.024,.016,q*v+(i-(n-1)/2)*pitch,.086,work-.082,pitch-.002,
          i%3?porcelain:[.688,.706,.693],china);
      }
    }
  }
}

export function bookshop({part,box,strip,back,W,work,frontU,v,bay}){
  // The same local coordinate system serves both walls. Positive offset
  // is out from the backing. The narrow end frames carry the light arms.
  function wall(u,p,turn,width,key){
    const c=Math.cos(turn),s=Math.sin(turn),half=width/2;
    function put(mesh,d,y,t,l,h,w,col,mat=wood,seed){
      part(mesh,u-c*d-s*t,y,p-s*d+c*t,l,h,w,col,mat,turn,seed);
    }
    const panel=(...args)=>put('box',...args);
    const levels=[.067,.411,.755,1.178,1.571,1.964,2.357,2.747,3.137];
    panel(.018,.052,0,.036,2.322,width,maple);
    for(const t of [-half,0,half])panel(.183,.005,t,.346,3.157,.012,zinc,metal);
    for(const [j,y] of levels.entries()){
      const reach=j===2?.534:j<2?.353:j>5?.322:.216;
      panel(reach/2+.0025,y,0,reach-.005,.024,width-.013,maple);
      if(j>1&&j<6)panel(.204,y+.024,0,.019,.021,width-.014,ash);
    }
    for(const q of [-1,1]){
      const a=q*half/2;
      for(let j=0;j<2;j++){
        const n=Math.floor(half/.155),step=(half-.026)/n;
        for(let i=0;i<n;i++){
          const b=key+i*3+j*5+q+1;
          put('inBindings',.203,levels[j]+.024,a+(i-(n-1)/2)*step,.238,
            .251+.016*(b%5),step-.004,jackets[b%10],linen|128);
        }
      }
      const n=Math.max(3,Math.floor(half/.267)),step=(half-.033)/n;
      for(let j=2;j<6;j++)for(let i=0;i<n;i++){
        const b=key+17*j+i*7+q*4,t=a+(i-(n-1)/2)*step;
        const h=.246+.018*(b%6),w=step*(.749+.052*(b%5));
        put('inFolio',.105,levels[j]+.024,t,.09,h,w,jackets[b%10],jacket,(b*.381966)%1);
        // Flat copies lie on the deep ledge below the face-out display.
        if(j===2&&(b%4)!==1){
          panel(.37,.779,t,.285,.029,w,jackets[(b+1)%10],jacket,(b*.1767)%1);
          if(i%2===0)panel(.371,.808,t,.286,.03,w,jackets[b%10],jacket,(b*.381966)%1);
        }
      }
      panel(.339,2.406,a,.589,.011,.015,zinc,metal);
      panel(.634,2.377,a,.116,.058,.382,zinc,metal);
      panel(.635,2.369,a,.098,.009,.361,[1,.883,.712],7,2.51);
    }
  }
  const start=3.533,end=back-.534,wallV=-W/2-.099;
  const width=Math.min(2.559,W-1.579);
  wall(back+.121,wallV+width/2+.108,0,width,9);
  wall((start+end)/2,wallV,-Math.PI/2,end-start,58);

  // New releases on stepped racks, also visible from the public approach.
  for(const q of [-1,1]){
    const w=bay-.107;
    for(let j=0;j<3;j++){
      const x=frontU-.213+.211*j,h=work+.191*j;
      box(frontU+.106*j,h,q*v,.663-.212*j,.191,w,ash);
      box(x-.089,h+.191,q*v,.014,.026,w,maple);
      for(let i=-1;i<=1;i++){
        const b=j*3+i+1+(q+1)*5;
        part('inFolio',x,h+.191,q*v+i*w*.311,.09,.294+.013*(b%4),.247+.022*(b%3),
          jackets[b%10],jacket,0,(b*.461+.153)%1);
      }
    }
  }
  // A slim trestle by the side wall. Walk from one shop to the next
  // without crossing its legs or the reading seat behind it.
  const t=1.822,p=W/2-.737;
  box(t,.706,p,1.627,.033,.512,maple);
  for(const q of [-1,1]){
    const x=t+q*.589;
    for(const a of [-1,1])part('inSawLeg',x,0,p+a*.137,.216,.706,.049,ash,wood,a*Math.PI/2);
    box(x,.252,p,.046,.055,.317,ash);
  }
  for(let j=0;j<2;j++)for(let i=-2;i<=2;i++){
    const b=i+2+5*j;
    if(b===1)continue;
    for(let k=0;k<=b%3;k++)
      box(t+.299*i,.739+.029*k,p+(j-.5)*.235,.248,.029,.212,jackets[b],jacket,.041*(k-1),b*.096);
  }
  const seat=back-2.086-1.011,axis=1.011+seat/2;
  box(axis,0,W/2-.186,seat,.387,.546,ash);
  const n=Math.ceil(seat/1.15);
  for(let j=0;j<n;j++)
    box(1.011+seat*(j+.5)/n,.387,W/2-.186,seat/n-.009,.071,.551,[.546,.368,.226],linen);
  box(axis,.458,W/2+.018,seat,.368,.09,[.46,.301,.165],linen);
}
