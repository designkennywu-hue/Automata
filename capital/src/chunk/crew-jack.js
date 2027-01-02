// Receiving bay. Lowered 560 mm spread with 150 × 55 × 1150 mm forks,
// wheel and axle sizes after the EP F4. Pallet envelope and board count
// after EPAL 1. The tiller, load pattern and fittings are our own.
// https://dealers.ep-equipment.com/wp-content/uploads/2024/02/F4-EN-Brochure-4.pdf#page=3
// https://www.epal-pallets.org/eu-en/load-carriers/epal-euro-pallet
// Film, edge boards and vertical straps after https://mw.co.th/p/corner-board-50-4-1000
import {MESH,lay} from '../meshes.js';
import {quad,tube,box,skin} from './under-base.js';
import {wood,china,linen,metal,steel,mist,ink,shade} from './room-kit.js';
import {crewMark} from './crew-carrier.js';
const {PI,sin,cos}=Math;

function shapes(){
  if(MESH.crewFork)return;
  const fork=[],cowl=[],tiller=[],head=[],loop=[],wire=[],arrow=[],film=[],corners=[];
  // Tapered toes and an open wheel window in each formed channel.
  for(const s of [-1,1]){
    const x=s*.205;
    box(fork,x-.075,.033,-.394,x+.075,.088,.456);
    for(const q of [-1,1])box(fork,x+.056*q-.019,.034,.456,x+.056*q+.019,.087,.656);
    const sections=[[.656,.075,.033,.088],[.72,.074,.038,.084],[.756,.048,.047,.071]];
    for(let j=1;j<sections.length;j++){
      const p=(i,s,k)=>[x+sections[i][1]*s,sections[i][k],sections[i][0]];
      const a=j-1;
      for(const q of [-1,1]){
        quad(fork,[p(a,q,2),p(a,q,3),p(j,q,3),p(j,q,2)],[q,0,0]);
        const k=q>0?3:2;
        quad(fork,[p(a,-1,k),p(a,1,k),p(j,1,k),p(j,-1,k)],[0,q,0]);
      }
      if(j===sections.length-1)quad(fork,[p(j,-1,2),p(j,1,2),p(j,1,3),p(j,-1,3)],[0,0,1]);
    }
  }
  lay('crewFork',fork);
  // Pressed steel covers, with wider shoulders above the drive tyre.
  // A section is y, half-width, back, front and corner radius.
  function cover(F,levels){
    const rings=levels.map(([y,r,b,f,k])=>[[-r+k,b],[r-k,b],[r,b+k],[r,f-k],[r-k,f],
      [-r+k,f],[-r,f-k],[-r,b+k]].map(([x,z])=>[x,y,z]));
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let n=1;n<rings.length;n++){
        const A=rings[n-1],B=rings[n];
        quad(F,[A[i],A[j],B[j],B[i]],[A[j][2]-A[i][2],0,A[i][0]-A[j][0]]);
      }
      for(const s of [-1,1]){
        const P=rings[s<0?0:rings.length-1],c=[0,P[0][1],(P[0][2]+P[5][2])*.5];
        quad(F,[P[i],P[j],c,c],[0,s,0]);
      }
    }
  }
  cover(cowl,[[.055,.123,-.794,-.531,.043],[.174,.126,-.79,-.524,.044],
    [.208,.114,-.769,-.527,.037],[.223,.088,-.748,-.531,.023]]);
  cover(cowl,[[.028,.295,-.568,-.394,.018],[.188,.295,-.588,-.394,.021],
    [.522,.248,-.581,-.4,.036],[.559,.231,-.564,-.419,.021]]);
  cover(tiller,[[.759,.036,-.764,-.699,.009],[.837,.048,-.781,-.713,.014],
    [.891,.092,-.791,-.723,.017],[.922,.077,-.789,-.726,.015]]);
  cover(head,[[1.111,.074,-.809,-.728,.017],[1.145,.096,-.823,-.721,.02],
    [1.181,.087,-.817,-.732,.017],[1.201,.058,-.801,-.737,.008]]);
  tube(loop,[[0,.293,-.68],[0,.397,-.686],[0,.758,-.732],[0,.803,-.74]],.028,12);
  // Hold the sweep axis through tight bends so the grip stays round.
  function sweep(F,path,axis,n){
    const L=path.map(p=>p.slice(0,3)),i=(axis+1)%3,j=(axis+2)%3;
    skin(F,L.map((p,k)=>{
      const A=L[k-1]||p,B=L[k+1]||p,t=Math.atan2(B[j]-A[j],B[i]-A[i]),r=path[k][3];
      return Array.from({length:n},(_,h)=>{
        const v=h*2*PI/n,q=p.slice();
        q[axis]+=r*cos(v);q[i]-=r*sin(v)*sin(t);q[j]+=r*sin(v)*cos(t);
        return q;
      });
    }),L);
  }
  for(const q of [-1,1]){
    sweep(loop,[[.061*q,.886,-.751,.013],[.121*q,.94,-.759,.014],[.15*q,.99,-.765,.014],
      [.157*q,1.003,-.767,.018],[.163*q,1.081,-.774,.019],[.156*q,1.123,-.779,.017],
      [.143*q,1.143,-.78,.016],[.118*q,1.151,-.781,.016],[.078*q,1.154,-.78,.014]],2,9);
  }
  sweep(wire,[[0,.81,-.754],[.028,.738,-.755],[.035,.424,-.719],[.055,.358,-.724],
    [.061,.334,-.696],[.068,.331,-.66],[.077,.36,-.631],[.087,.379,-.588]].map(p=>[...p,.0053]),0,7);
  for(const [name,F] of [['JackCover',cowl],['JackNeck',tiller],['JackGrip',loop],['JackHead',head],['JackCord',wire]])
    lay('crew'+name,F);

  // Small stamped handling directions used on both the long sides and ends.
  for(const x of [-.019,.019]){
    box(arrow,x-.004,0,-.001,x+.004,.031,.001);
    const top=[x,.046,.0014];
    quad(arrow,[[x-.014,.028,.0014],[x+.014,.028,.0014],top,top],[0,0,1]);
  }
  box(arrow,-.035,-.009,-.001,.035,-.004,.001);
  lay('crewUp',arrow);

  // Film glints follow the wrapped corners and overlap in a shallow
  // helix. A separate gloss finish on the packs lets the print show
  // through without depth-sorting dozens of translucent layers.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const xc=.39*sx,zc=.24+.585*sz;
    box(corners,xc-.003,.15,zc-.029*sz-.033,xc+.003,1.314,zc-.029*sz+.033);
    box(corners,xc-.033*sx-.035,.153,zc-.003,xc-.033*sx+.035,1.317,zc+.003);
    for(let j=0;j<19;j++){
      const y=.178+j*.059+.011*sin(7*j+sx),h=j%5?.0035:.009;
      const length=.064+.249*(.5+.5*sin(j*4.32+sx+sz));
      const edge=(u,t)=>[sx*(.395-u),y+t+u*.096*sz,.24+.591*sz];
      const side=(v,t)=>[sx*.395,y+t-v*.096*sx,.24+(.591-v)*sz];
      quad(film,[edge(0,0),edge(length,0),edge(length,h*.28),edge(0,h)],[0,0,sz]);
      quad(film,[side(0,0),side(length,0),side(length,h*.28),side(0,h)],[sx,0,0]);
    }
  }
  // Clear folds pulled over the top slip sheet.
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const z=.24+s*(.46+.021*i);
    quad(film,[[-.381,1.33,z],[.38,1.33,z-.037],[.38,1.33,z-.034],[-.381,1.33,z+.004]],[0,1,0]);
  }
  lay('crewFilm',film);lay('crewAngles',corners);
}

export function crewJack(K,x,y,z,a=0){
  shapes();
  const c=cos(a),s=sin(a),burnt=[.67,.105,.023],coal=[.012,.016,.018],
    rubber=[.027,.028,.024],graphite=[.066,.09,.091],orange=[.911,.391,.034],
    tape=[.342,.175,.071],fibre=[.534,.328,.156],strap=[.017,.092,.104],opal=[.741,.739,.652];
  const o=(mesh,u,H,v,w,h,d,C,m=metal,t=0,near=48)=>K.emit(mesh,x+c*u+s*v,y+H,z+c*v-s*u,
    w,h,d,C,m,a+t,.296,near);
  const b=(...args)=>o('box',...args);
  const mark=(u,H,v,w,t)=>crewMark(K,x+c*u+s*v,y+H,z+c*v-s*u,w,a+t);
  const part=(name,C,m=metal,near=67)=>o('crew'+name,0,0,0,1,1,1,C,m,0,near);
  // Cylindrical axles run across the forks, with the bottom tangent on the floor.
  const wheel=(u,H,v,D,w,C,near=55)=>o('disc',u,H-D*.5,v,D,D,w,C,metal,PI/2,near);
  part('Fork',graphite);part('JackCover',ink);
  wheel(0,.105,-.624,.21,.07,rubber);
  for(const q of [-1,1]){
    for(const v of [.51,.602]){
      wheel(q*.205,.04,v,.08,.06,[.471,.192,.066]);
      wheel(q*.205,.04,v,.022,.154,steel,19);
    }
    b(q*.142,.036,-.474,.265,.07,.18,graphite);
    b(.274*q,.089,-.481,.033,.103,.126,steel);
    b(.29*q,.154,-.484,.006,.019,.099,orange);
    b(.168*q,.093,-.594,.118,.225,.048,graphite);
    b(.164*q,.114,-.622,.102,.014,.01,steel);
  }
  // Pump, removable traction battery and key isolator face the operator.
  b(0,.211,-.625,.219,.122,.179,steel);
  for(const q of [-1,1]){
    b(.139*q,.314,-.589,.139,.167,.066,burnt);
    b(.139*q,.481,-.589,.129,.029,.061,coal);
    b(.139*q,.51,-.586,.062,.014,.021,steel);
    for(let k=0;k<4;k++)b(.139*q,.332+.017*k,-.626,.084,.008,.011,coal);
    b(.225*q,.213,-.576,.029,.198,.044,steel);
  }
  b(0,.558,-.481,.367,.018,.127,steel);
  o('cyl',0,.576,-.489,.066,.028,.066,coal);
  o('cyl',0,.604,-.489,.087,.027,.087,[.784,.021,.009]);
  b(.123,.575,-.497,.092,.013,.067,coal);
  for(let i=0;i<4;i++)b(.098+.017*i,.588,-.497,.01,.002,.032,i<3?[.195,.671,.395]:ink,china);
  for(const q of [-1,1]){
    b(q*.058,.274,-.682,.031,.094,.097,graphite);
    b(q*.034,.399,-.688,.021,.032,.025,coal);
  }
  wheel(0,.337,-.688,.061,.159,steel);
  wheel(0,.337,-.688,.031,.167,ink,27);
  part('JackCord',coal,metal,29);
  part('JackGrip',rubber);
  part('JackNeck',burnt);
  part('JackHead',graphite);
  b(0,1.127,-.82,.091,.059,.016,coal);
  b(0,1.133,-.829,.078,.048,.022,[.694,.029,.011]);
  for(const q of [-1,1]){
    b(q*.055,1.185,-.774,.042,.02,.049,rubber);
    b(q*.055,1.205,-.779,.026,.006,.017,q>0?orange:mist);
  }
  b(0,.911,-.766,.036,.019,.041,coal);
  b(0,.93,-.764,.029,.006,.028,orange);
  // Three runners, nine blocks, three bearers and five deck boards.
  // At rest there is 12 mm of daylight above the lowered fork and
  // 20 mm beside it. Tandem rollers sit between the runners.
  for(const i of [-1,0,1]){
    const u=i*.35,w=i?.1:.145,v=.24+i*.5275;
    b(u,0,.24,w,.022,1.2,shade(fibre,.662),wood,0,72);
    for(const j of [-1,0,1])b(u,.022,.24+j*.5275,w,.078,.145,shade(fibre,.75+.062*j),wood);
    b(0,.1,v,.8,.022,.145,shade(fibre,.875),wood,0,72);
  }
  for(const [j,u] of [-.3275,-.164,0,.164,.3275].entries())
    b(u,.122,.24,j%2?.1:.145,.022,1.2,shade(fibre,.92+.133*cos(j)),wood,0,72);
  // Four interlocked layers. Alternate single cases with long cartons,
  // shift tape lines and put an upright marker on the accessible faces.
  part('Angles',fibre,linen);
  part('Film',[.664,.584,.434],china,25);
  for(let layer=0;layer<4;layer++){
    const H=.144+.292*layer;
    const n=layer%2+2,W=.772/n,L=1.162/3;
    for(let j=0;j<n;j++)for(let k=0;k<3;k++){
      const u=W*(j-(n-1)/2),v=.24+L*(k-1);
      const C=shade(fibre,.76+.094*sin(layer*3+j*.641+k*2.331));
      b(u,H,v,W-.004,.29,L-.004,C,china,0,72);
      if(k!==1){
        const sign=k===0?-1:1,V=.24+.582*sign;
        b(u,H+.214,V,.052,.074,.004,tape,china);
        if(layer===3&&j===1){
          b(u,H+.032,V+sign*.004,.184,.17,.014,strap,linen);
          mark(u,H+.117,V+sign*.0114,.145,sign>0?0:PI);
        }else if((layer+j)%2===0)o('crewUp',u-.059,H+.109,V+sign*.003,1,1,1,ink,linen,sign>0?0:PI,29);
      }
      if(j===0||j===n-1){
        const q=j===0?-1:1;
        b(q*.386,H+.226,v,.004,.062,.048,tape,china);
        if((k+layer)%2===0)o('crewUp',q*.39,H+.105,v-.049,1,1,1,ink,linen,q*PI/2,29);
      }
    }
  }
  b(0,1.31,.24,.788,.019,1.173,[.571,.41,.235],china,0,72);
  for(const q of [-1,1]){
    // Straps return through the underside of the deck between the
    // transverse bearers. A pressed metal seal closes each loop.
    const V=.24+.274*q;
    for(const k of [-1,1])b(.396*k,.117,V,.005,1.215,.019,strap);
    b(0,1.329,V,.794,.006,.02,strap);
    b(0,.116,V,.794,.006,.02,strap);
    b(.396*q,.907,V,.008,.053,.024,steel);
    // Adhesive packing slips and batch codes on opposite sides.
    b(.389*q,.747,.24,.006,.216,.258,opal,linen);
    b(.393*q,.912,.24,.004,.036,.25,strap,linen);
    mark(.3924*q,.866,.317,.074,q*PI/2);
    for(let j=0;j<16;j++)b(.395*q,.771,.143+.011*j,.004,j%2?.038:.047,j%5?.005:.008,ink,linen,0,26);
    for(let j=0;j<3;j++)b(.395*q,.836+j*.023,.195+.009*j,.003,.008,.069+.015*j,steel,linen,0,29);
  }
}
