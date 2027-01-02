// Two upper addresses on one sloping plot. First-floor Lewes shop-flat
// reference for the side entrance, paired street sashes, partial blind
// and intimate scale. The plan follows the existing four-bay Town shell.
// https://www.rightmove.co.uk/properties/173106113
// https://media.rightmove.co.uk/property-brochure/a2372b911/173486657/a2372b91135e608a3337ccba9f7d6b95.pdf
import {glazing} from './vale-glass.js';
import {top} from './crown-stair.js';
import {wood,parquet,brass,stone,linen,plaster,tile,metal,ink,walnut,bronze,green,paper,china,shade} from './room-kit.js';
const corn=[.819,.734,.566],ivory=[.84,.791,.664],cocoa=[.196,.083,.033],willow=[.203,.337,.275],
  oak=[.394,.209,.101],mushroom=[.493,.434,.341],milk=[.78,.705,.571],night=[.049,.082,.14],
  pale=[.607,.637,.551],putty=[.557,.484,.329],tea=[.609,.318,.116],chalk=[.838,.809,.742];
const H=2.94;
function windows(w,f,K,A,host){
  const {b,cyl}=K,g=glazing(w,f),skin=Array.from(w.data.slice(host.i+8,host.i+11));
  const half=host.length/2;
  function row(centres,width,sill,h,side,edge,inside){
    const z=(edge+inside)/2,depth=Math.abs(edge-inside);
    let last=-half;
    function pier(l,r,y,Y){
      A.b((l+r)/2,y,z,r-l,Y-y,depth,skin,stone,0,.529,1260);
      b((l+r)/2,y,inside-.004*side,r-l,Y-y,.01,milk,plaster);
    }
    for(const x of centres){
      const l=x-width/2,r=x+width/2;
      pier(last,l,-.047,3.066);
      pier(l,r,-.047,sill);pier(l,r,sill+h,3.066);
      last=r;
      const pane=edge-.068*side;
      g.end(l,r,sill,sill+h,sill+h,pane,side);
      for(const s of [-1,1]){
        b(x+s*width*.482,sill,z,.069,h,.187,ivory);
        b(x+s*width*.519,sill-.064,inside-side*.042,.101,h+.174,.074,corn);
        b(x+s*width*.526,sill,inside-side*.086,.026,h+.087,.019,ivory);
        b(x+s*width*.1667,sill,pane+.031*side,.024,h,.087,ivory);
        b(x+s*width*.451,sill+.142,inside-side*.048,.016,h-.214,.021,bronze,brass);
      }
      for(let j=0;j<=4;j++){
        const thick=j===2?.068:j%2===0?.064:.025;
        b(x,sill+j*(h-.052)/4,pane+.012*side,width,thick,j%2?.074:.138,ivory);
      }
      b(x,sill+h+.035,inside-side*.036,width+.266,.119,.114,milk);
      b(x,sill+h+.141,inside-side*.057,width+.308,.031,.167,chalk);
      b(x,sill-.066,z-side*.117,width+.312,.064,depth+.218,ivory);
      b(x,sill-.141,inside-side*.031,width+.142,.079,.067,corn);
      b(x,sill-.175,inside-side*.048,width+.186,.029,.085,ivory);
      b(x,sill+h/2+.044,pane-side*.113,.126,.023,.067,bronze,brass);
      b(x-.021,sill+h/2+.061,pane-side*.143,.023,.056,.034,bronze,brass);
      b(x+.011,sill+h/2+.11,pane-side*.144,.089,.023,.034,bronze,brass);
      if(side<0){
        A.b(x,sill-.143,edge-.096,width+.325,.113,.298,putty,stone);
        A.b(x,sill+h+.032,edge-.061,width+.239,.133,.194,putty,stone);
      }
      // Uneven Roman folds rather than opaque rectangles in the plane of the glass.
      const count=x>3?2:x>0?10:x<-3?(side>0?5:9):3;
      const shadeZ=inside-side*.117,colour=x>0?willow:chalk;
      b(x,sill+h-.073*count,shadeZ,width+.129,.073*count+.041,.026,colour,linen);
      for(let i=0;i<count;i++){
        const y=sill+h-.068*(i+1)-.008;
        K.emit('inSeat',x,y,shadeZ-side*.019,width+.113,.083,.061,shade(colour,.91+i%2*.07),linen);
        b(x,y+.02,shadeZ-side*.049,width+.106,.008,.009,i%2?willow:putty,linen);
      }
      for(const s of [-1,1])cyl(x+width*.462+s*.014,sill+.89,shadeZ-side*.008,.006,h-.881,bronze,brass);
      cyl(x+width*.462,sill+.826,shadeZ-side*.009,.031,.066,cocoa,wood);
    }
    pier(last,half,-.047,3.066);
  }
  row([-4.21875,-1.40625,1.40625,4.21875],1.563,.548,2.18,1,0,-.253);
  row([-3.95,1.813,4.337],1.61,.82,1.914,-1,-host.depth,-9.126);
  g.finish(-4.35);
  for(const s of [-1,1]){
    const side=(5.63+half)/2;
    A.b(s*side,-.047,-4.6895,half-5.63,3.113,8.873,skin,stone,0,.332,1260);
    b(s*5.641,0,-4.688,.026,H,8.853,milk,plaster);
    b(s*5.608,0,-4.688,.044,.149,8.823,corn);
    b(s*5.609,.149,-4.688,.04,.025,8.822,ivory);
    b(s*5.58,H-.102,-4.688,.1,.106,8.836,milk);
    b(s*5.546,H-.037,-4.688,.096,.038,8.853,chalk);
    b(s*5.607,2.482,-4.688,.037,.043,8.814,ivory);
    b(0,.004,s>0?-.287:-9.095,11.241,.142,.044,ivory);
    b(0,H-.103,s>0?-.306:-9.073,11.262,.109,.093,corn);
  }
}
function joinery(K){
  const {b,cyl}=K;
  function along(x,v,V,d=.13,col=milk){
    b(x,0,(v+V)/2,d,H,V-v,col,plaster);
    for(const s of [-1,1]){
      b(x+s*(d/2+.011),0,(v+V)/2,.028,.148,V-v,ivory);
      b(x+s*(d/2+.021),.142,(v+V)/2,.017,.027,V-v,corn);
    }
  }
  function across(v,x,X,d=.12,col=milk){
    b((x+X)/2,0,v,X-x,H,d,col,plaster);
    for(const s of [-1,1])b((x+X)/2,.001,v+s*(d/2+.012),X-x,.152,.028,ivory);
  }
  function casing(x,v,V,frame,paint){
    b(x,2.139,(v+V)/2,.136,H-2.139,V-v,milk,plaster);
    for(const t of [-1,1]){
      b(x+t*.089,2.093,(v+V)/2,.059,.119,V-v+.195,paint);
      b(x+t*.117,2.216,(v+V)/2,.049,.036,V-v+.261,paint);
      for(const z of [v,V])b(x+t*.089,0,z,.067,2.097,.081,paint);
    }
    b(x,.001,(v+V)/2,.157,.009,V-v,frame,wood);
  }
  // The living room and bedroom face opposite sides of the house. A
  // short private passage keeps the washroom off the food preparation run.
  across(-6.04,-5.63,-2.51);
  along(-2.445,-9.12,-7.14);along(-2.445,-6.18,-5.981);
  casing(-2.445,-7.14,-6.18,oak,ivory);
  along(.096,-9.12,-6.214,.154);
  along(.096,-4.932,-.261,.154);
  casing(.096,-6.214,-4.932,tea,corn);
  // Panelled flat door parked along the landing return.
  b(.807,.019,-4.994,1.182,2.047,.061,willow);
  for(const s of [-1,1])for(const q of [-1,1])for(let j=0;j<3;j++){
    const y=[.164,.691,1.25][j],h=[.424,.472,.703][j];
    b(.807+q*.266,y,-4.994+s*.034,.461,h,.019,shade(willow,.69));
    b(.807+q*.266,y+.044,-4.994+s*.048,.377,h-.082,.013,shade(willow,1.07));
  }
  for(const s of [-1,1])b(1.333,1.051,-4.994+s*.081,.052,.147,.097,bronze,brass);
  across(-7.205,-1.27,.017,.11,pale);across(-7.205,-2.38,-2.28,.11,pale);
  b(-1.775,2.141,-7.205,1.01,H-2.141,.11,pale,plaster);
  for(const x of [-1.27,-2.28])b(x,0,-7.205,.064,2.152,.157,ivory);
  b(-1.775,2.088,-7.205,1.119,.091,.166,ivory);
  b(-.665,.016,-7.076,1.09,2.142,.062,pale);
  for(let i=0;i<8;i++)b(-1.118+.129*i,.047,-7.039,.007,2.053,.011,shade(pale,.6));
  b(-1.238,2.215,-7.072,2.263,.052,.072,ink,metal);
  b(-1.083,.936,-7.011,.027,.207,.032,bronze,brass);
  // The neighbour's bedsit spans the third bay. Give its closed door
  // a blue finish and a letter basket. Keep the landing clear for turning.
  along(3.449,-6.77,-.278,.154,pale);
  across(-4.671,.173,1.571,.148,pale);
  along(1.5,-6.805,-4.745,.142,pale);
  across(-6.86,1.429,3.525,.165,pale);
  b(2.436,.01,-6.973,1.026,2.106,.069,night);
  for(let i=0;i<2;i++)for(const d of [-1,1])
    b(2.436+d*.225,i?1.259:.141,-7.012,.365,.709,.028,shade(night,1.73));
  for(const x of [1.885,2.987])b(x,0,-6.956,.094,2.121,.173,ivory);
  b(2.436,2.092,-6.951,1.249,.146,.191,ivory);
  b(2.436,.967,-7.053,.427,.088,.052,bronze,brass);
  b(2.842,1.048,-7.071,.07,.127,.125,bronze,brass);
  for(const x of [2.348,2.452])b(x,1.621,-7.052,.023,.116,.042,corn,metal);
  b(.224,1.409,-4.768,.064,.242,.178,bronze,brass);
  b(.259,1.47,-4.768,.011,.121,.026,ivory);
  // A glimpse of a different tenancy through the third window.
  b(1.493,.021,-.667,2.031,.742,.534,night);
  b(1.493,.762,-.667,2.093,.047,.568,oak);
  K.plant(1.077,.81,-.639,.732,tea);
  K.books(1.436,.81,-.667,5);
  K.pendant(2.296,2.109,-1.716,H,0);
}
export function house(w,f,K,A,host){
  windows(w,f,K,A,host);
  const {b}=K;
  // Segment the floor at each side of the open stair. The middle slab
  // bears only on the top landing. The ceiling over the stair is continuous.
  const slab=(x,X,v,V,c=oak,m=parquet)=>b((x+X)/2,-.074,(v+V)/2,X-x,.074,V-v,c,m);
  slab(-5.646,-2.45,-9.133,-.238);
  slab(-2.45,.088,-7.205,-.238);
  slab(-2.45,.088,-9.133,-7.205,[.237,.384,.358],tile);
  slab(.088,3.525,-9.133,-.238,mushroom);
  slab(3.525,5.65,-9.133,top+.001,mushroom);
  slab(3.525,5.65,-1.337,-.238,mushroom);
  slab(5.233,5.65,top,-1.337,mushroom);
  b(0,H,-4.688,11.292,.129,8.932,chalk,plaster);
  joinery(K);
}
