// Danish nursery trolley. 1350 × 565 × 1900 mm overall (Container Centralen),
// four 1.8 m slotted corner stakes (Castlefield). Shelf pitch, wheel and
// liner fits are estimates for this carrier. Reference views of the dolly,
// galvanized rims, and mixed loading from Orlandelli and AllPlant.
// https://container-centralen.com/cc-container/
// https://castlefieldproducts.com/danish-trolley12.html
// https://www.orlandelli.it/fr-fr/chariot-dc-danois.aspx
// https://www.allplant.nl/en/service/pluggen-and-trays-overzicht/
import {MESH,lay} from '../meshes.js';
import {quad,box} from './under-base.js';
import {metal,wood,linen,stone,brass,ink,paper,bronze,steel} from './room-kit.js';
import {fernTray,fernBadge} from './fern-tray.js';
const {sin,cos,PI}=Math;

function cartMeshes(){
  if(MESH.fhStake)return;
  // The four channel faces have actual negative space at every hook.
  // Index from the first shelf notch and omit the steel bridges at a distance.
  const channel=[],web=[],plates=[],base=[],lips=[],receivers=[],shadows=[];
  for(const s of [-1,1]){
    box(channel,s*.019-.002,0,-.019,s*.019+.002,1.8,.017);
    box(channel,s*.013-.008,0,.017,s*.013+.008,1.8,.02);
  }
  box(channel,-.017,0,-.019,.017,1.8,-.016);
  for(let j=0;j<=30;j++){
    const y=.092+j*.0555,lo=j?y+.015:0,hi=j<30?y+.0405:1.8;
    quad(web,[[-.005,lo,.02],[.005,lo,.02],[.005,hi,.02],[-.005,hi,.02]],[0,0,1]);
    quad(web,[[-.005,lo,.016],[.005,lo,.016],[.005,hi,.016],[-.005,hi,.016]],[0,0,-1]);
  }
  quad(shadows,[[-.011,.11,-.014],[.011,.11,-.014],[.011,1.8,-.014],[-.011,1.8,-.014]],[0,0,1]);
  lay('fhStake',channel);lay('fhStakeWeb',web);lay('fhStakeLining',shadows);
  // All shelves take the same removable phenolic board. Side rails sit
  // just proud of the deck, and short hook tabs engage every eighth slot.
  // Two openings in the ply take fingertips when lifting a loose deck.
  box(plates,-.549,-.017,-.245,.549,0,.245);
  for(const s of [-1,1]){
    const x=s*.589;
    box(plates,x-.04,-.017,-.245,x+.04,0,-.052);
    box(plates,x-.04,-.017,.052,x+.04,0,.245);
    for(const k of [-1,1])box(plates,x+.029*k-.011,-.017,-.052,x+.029*k+.011,0,.052);
    box(lips,-.621,-.036,s*.25-.007,.621,.008,s*.25+.007);
    box(lips,s*.634-.007,-.035,-.242,s*.634+.007,.007,.242);
    box(base,-.632,.147,s*.176-.025,.632,.188,s*.176+.025);
    box(base,s*.549-.051,.145,-.232,s*.549+.051,.191,.232);
    for(const k of [-1,1]){
      const x=s*.65,z=k*.256;
      box(receivers,x-.025,.1,z-.0265,x+.025,.221,z+.0265);
      box(lips,s*.627-.018,-.024,z-.01,s*.627+.018,-.008,z+.01);
      box(lips,x-.004,-.027,k*.272-.007,x+.004,-.007,k*.272+.007);
    }
  }
  lay('fhDeck',plates);lay('fhGalv',lips);lay('fhUnderframe',base);lay('fhCorner',receivers);

  // Nylon wheel on a polyurethane tread. Axis +z. Offset forks allow
  // the leading pair to swivel below the kingpin. Keep the tread at y=0.
  function wheel(name,section,n=16){
    const Q=[];
    const p=([r,z],a)=>[r*sin(a),.0625+r*cos(a),z];
    for(let j=0;j<n;j++){
      const a=2*PI*j/n,b=2*PI*(j+1)/n;
      for(let i=1;i<section.length;i++){
        const A=section[i-1],B=section[i],R=B[1]-A[1],D=A[0]-B[0];
        quad(Q,[p(A,a),p(B,a),p(B,b),p(A,b)],[R*sin((a+b)/2),R*cos((a+b)/2),D]);
      }
    }
    lay(name,Q);
    if(n===16){
      wheel(name+'~',section,8);
      MESH[name].radialError=.0625*(1-cos(PI/8));
    }
  }
  wheel('fhTread',[[.048,-.017],[.059,-.017],[.0625,-.013],[.0625,.013],[.059,.017],[.048,.017]]);
  wheel('fhHub',[[.004,-.019],[.021,-.019],[.031,-.013],[.051,-.013],[.051,.013],[.031,.013],[.021,.019],[.004,.019]]);
  const forks=[];
  for(const s of [-1,1]){
    const outline=[[-.02,.062],[-.008,.046],[.012,.046],[.067,.118],[.023,.131],[-.016,.088]];
    for(let j=0;j<outline.length;j++){
      const k=(j+1)%outline.length,u=outline[j],v=outline[k],p=(A,t)=>[A[0],A[1],s*t];
      quad(forks,[p(u,.022),p(v,.022),p(v,.028),p(u,.028)],[v[1]-u[1],u[0]-v[0],0]);
      for(const t of [.022,.028]){
        const centre=[.012,.081,s*t];
        quad(forks,[p(u,t),p(v,t),centre,centre],[0,0,t>.025?s:-s]);
      }
    }
  }
  box(forks,.021,.117,-.025,.068,.13,.025);
  box(forks,.012,.135,-.037,.077,.145,.037);
  lay('fhFork',forks);
  // A stepped thin-wall liner. The empty variant needs the inside too.
  function liners(n,suffix){
    const pots=[],inside=[],plug=[];
    const ring=(r,y,i)=>[r*sin(i*2*PI/n),y,r*cos(i*2*PI/n)];
    for(let j=0;j<n;j++){
      const a=(j+.5)*2*PI/n;
      const skin=(Q,r,y,R,Y,s=1)=>quad(Q,[ring(r,y,j),ring(R,Y,j),ring(R,Y,j+1),ring(r,y,j+1)],
        [sin(a)*s,.25,cos(a)*s]);
      // Retain the rolled lip at both resolutions. The coarse profile
      // uses alternate ring samples, including around the inner wall.
      skin(pots,.065,0,.084,.12);skin(pots,.088,.119,.088,.135);
      skin(pots,.081,.135,.082,.121,-1);
      skin(inside,.06,.012,.081,.121,-1);
      quad(pots,[ring(.088,.135,j),ring(.081,.135,j),ring(.081,.135,j+1),ring(.088,.135,j+1)],[0,1,0]);
      const disk=(F,r,h,q)=>{
        const centre=[0,h,0];
        quad(F,[ring(r,h,j),ring(r,h,j+1),centre,centre],[0,q,0]);
      };
      disk(plug,.085,.122,1);disk(pots,.065,.001,-1);disk(inside,.061,.012,1);
    }
    lay('fhLiner'+suffix,pots);lay('fhInside'+suffix,inside);lay('fhBlackMix'+suffix,plug);
  }
  liners(16,'');liners(8,'~');
  for(const name of ['fhLiner','fhInside','fhBlackMix'])MESH[name].radialError=.0097;
  // Broad aroid leaves, folded about the central vein and turned down
  // at the tips. Pair the brighter new leaves with older outer leaves.
  const mature=[],newGrowth=[],outer=[],young=[];
  for(let i=0;i<6;i++){
    const a=i*2.3999,s=sin(a),c=cos(a),Q=i<4?mature:newGrowth;
    const tip=.118+.015*sin(5*i),lift=.147+.037*cos(i*.97);
    const p=(distance,h,side=0)=>[s*distance+c*side,h,c*distance-s*side];
    for(const k of [-1,1]){
      const mid=p(.068,lift),root=p(.035,lift*.745);
      const edge=[root,p(.027,lift*.752,.021*k),p(.062,lift-.018,.037*k),p(.095,lift*.894,.023*k),p(tip,lift*.68)];
      const T=i<4?outer:young;
      quad(T,[root,edge[2],edge[4],mid],[0,1,0]);
      quad(T,[mid,edge[4],edge[2],root],[0,-1,0]);
      for(let j=0;j<4;j++){
        const A=edge[j],B=edge[j+1];
        quad(Q,[A,B,mid,mid],[0,1,0]);quad(Q,[B,A,mid,mid],[0,-1,0]);
      }
    }
    const A=p(0,-.005,-.002),B=p(0,-.005,.002),C=p(.042,lift*.79,.002),D=p(.042,lift*.79,-.002);
    // Retain a bowed stem nearby and a straight chord at distance.
    const L=p(.017,lift*.405,-.0023),R=p(.017,lift*.405,.0023);
    for(const [T,U,V,S,H] of [[mature,A,B,R,L],[mature,L,R,C,D],[outer,A,B,C,D]]){
      quad(T,[U,V,S,H],[s,0,c]);quad(T,[H,S,V,U],[-s,0,-c]);
    }
  }
  lay('fhAlocasia',mature);lay('fhShoot',newGrowth);
  lay('fhAlocasia~',outer);lay('fhShoot~',young);
  MESH.fhAlocasia.radialError=MESH.fhShoot.radialError=.027;
}

// Floor-anchored trolley. Local +z is the face carrying the dispatch card.
export function fernCart(K,x,y,z,a=0){
  cartMeshes();
  // Stable loads along the packing run. One full, one partly sold and
  // one consolidating tagged returns, without consuming the shop seed.
  const load=Math.abs(Math.round(z*7))%3;
  const c=cos(a),s=sin(a),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const zinc=[.394,.462,.465],slate=[.093,.135,.137],bottle=[.018,.104,.078],poly=[.382,.064,.027];
  const part=(mesh,u,h,v,w,H,d,C,m=metal,t=0,range=62)=>{
    const [X,Z]=at(u,v);
    K.emit(mesh,X,y+h,Z,w,H,d,C,m,a+t,.391,range);
  };
  const fit=(shape,u,h,v,C,m=metal,t=0,range=62)=>part('fh'+shape,u,h,v,1,1,1,C,m,t,range);
  const b=(...args)=>part('box',...args);
  const local=(u,h,v)=>{const [X,Z]=at(u,v);return [X,y+h,Z];};
  fit('Underframe',0,0,0,steel);fit('Corner',0,0,0,slate);
  for(const q of [-1,1])for(const k of [-1,1]){
    const u=.65*q,v=.256*k,t=k<0?PI:0;
    fit('Stake',u,.1,v,zinc,metal,t);
    fit('StakeWeb',u,.1,v,zinc,metal,t,31);
    fit('StakeLining',u,.1,v,ink,metal,t,31);
    const turn=k>0?(q>0?.34:-.22)+load*.117:0;
    const X=.549*q-.045*cos(turn),Z=.176*k+.045*sin(turn);
    fit('Tread',X,0,Z,poly,metal,turn);
    fit('Hub',X,0,Z,paper,metal,turn);
    fit('Fork',X,0,Z,zinc,metal,turn);
    part('disc',X,.05,Z,.025,.025,.067,steel,metal,turn,24);
    part('cyl',q*.549,.13,k*.176,.057,.008,.057,bronze,brass);
  }
  const pot=(u,h,v,i)=>{
    const angle=sin(i*2.9+load)*PI,scale=.896+.099*cos(i*1.89+load*3);
    fit('Liner',u,h,v,(i+load)%4?bottle:load===2?poly:slate);
    fit('BlackMix',u,h,v,[.065,.028,.013],stone,0,43);
    part('fhAlocasia',u,h+.123,v,.828,scale,.828,i%2?[.034,.183,.073]:[.028,.107,.044],8207,angle);
    part('fhShoot',u,h+.123,v,.828,scale,.828,i%2?[.123,.334,.034]:[.069,.264,.083],8207,angle);
  };
  for(let j=0;j<4;j++){
    const h=.208+j*.444;
    fit('Deck',0,h,0,[.209,.123,.065],wood);
    fit('Galv',0,h,0,zinc);
    if(j===0){
      const cols=5-load;
      for(let k=0;k<2*cols;k++)pot((k%cols-(cols-1)/2)*.25,h,k<cols?-.114:.114,k);
    }else if(j<3){
      // Two 680 mm trays cannot span a 1350 mm frame. Place one on each
      // tier with paired liners in the free bay at alternating ends.
      const side=(j===1?-1:1)*(load===1?-1:1);
      fernTray(K,...local(side*.253,h,.031*side),a);
      for(let k=0;k<4;k++){
        if((load===1&&k===3)||(load===2&&j===2&&k%2))continue;
        pot(-side*(.247+.244*(k%2)),h,k<2?-.114:.114,k+j*5);
      }
    }else{
      // The kit's two planted loads above have registered these same
      // carrier meshes. Reuse just the slotted shells for the empty returns.
      const bank=load===1?-1:1;
      for(let k=0;k<3-load;k++){
        const u=bank*(-.25+.006*k),H=h+.114*k;
        fit('Pan',u,H,0,[.018,.052,.044],metal,0,49);
        fit('Lip',u,H,0,[.05,.157,.127],metal,0,49);
        for(const q of [-1,1])fernBadge(K,...local(u,H+.055,.164*q),.09,a+(q<0?PI:0));
      }
      for(let i=0;i<4;i++){
        const u=bank*(.245+(i%2)*.249),v=i<2?-.113:.113,n=2+(5*i+1+load)%4;
        for(let k=0;k<n;k++)fit('Liner',u,h+.032*k,v,k%2?slate:bottle);
        fit('Inside',u,h+.032*(n-1),v,ink);
      }
    }
  }
  // Coated return slip, wire hooks over the shelf rail and printed lot code.
  const slip=load===1?-.775:load===2?-.356:0;
  b(.388+slip,1.313,.263,.383,.212,.009,bottle);
  b(.388+slip,1.321,.269,.368,.196,.004,paper,linen);
  fernBadge(K,...local(.301+slip,1.42,.272),.167,a);
  for(const u of [.224,.55]){
    b(u+slip,1.49,.268,.017,.059,.014,steel);
    b(u+slip,1.549,.256,.017,.007,.039,bronze,brass);
  }
  for(let i=0;i<15;i++)
    b(.414+slip+i*.009,1.345,.273,(i+load)%5<2?.006:.003,i%3?.067:.052,.003,ink,linen,0,23);
  for(let i=0;i<3;i++)b(.451+slip+.007*i,1.429+.021*i,.273,.081+.014*i,.006,.003,steel,linen,0,23);
}
