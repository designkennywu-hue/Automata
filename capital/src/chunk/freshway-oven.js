// East end of Freshway, Oregon. Open bake decks and peels after Tabor
// Bread, pastry service after Little T, timber display after New Seasons.
// Real photos, with an original plan and dimensions for this small store.
// https://www.pdxmonthly.com/eat-and-drink/2012/11/slide-show-inside-se-hawthornes-new-tabor-bread-november-2012
// https://www.pdxmonthly.com/businesses/little-t-american-baker
// https://www.bizjournals.com/portland/news/2024/03/27/new-seasons-grand-opening-milwaukie.html
import {MESH,lay} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {wood,metal,linen,china,tile,stone,brass,glow,steel,walnut,mist,ink,paper,shade} from './room-kit.js';
import {glazing} from './vale-glass.js';

const {sin,cos,PI}=Math, fir=[.026,.137,.082], oak=[.451,.223,.077], oat=[.855,.71,.48],
  brassEdge=[.59,.372,.131],red=[.39,.047,.019], enamel=[.711,.697,.554],
  dark=[.013,.021,.019], weld=[.147,.167,.158], cream=[.963,.765,.421],
  crust=[.536,.182,.035],rye=[.292,.084,.021],pear=[.609,.31,.051];
const samples=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j));
function shapes(){
  if(MESH.ovenLoaf)return;
  // A flattish sole and rising shoulders. The scoring follows the crust
  // along three diagonal cuts so it reads from both head and shelf height.
  for(const long of [false,true]){
    const F=[],slash=[],axes=[];
    const profile=(t,a,offset=0)=>{
      const r=.105+.891*Math.pow(Math.max(0,sin(PI*t)),long?.224:.418)+offset;
      const v=cos(a)*r,z=.49*sin(a)*r;
      if(long)return [v*.484+.09*sin(t*PI),t,z+.22-.46*t];
      return [t-.5,.24+v*(v<0?.24:.751),z];
    };
    const rings=samples(8,t=>{
      axes.push(long?[.09*sin(t*PI),t,.22-.46*t]:[t-.5,.24,0]);
      return samples(7,(_,j)=>profile(t,j*PI/4));
    });
    skin(F,rings,axes);
    for(const i of [0,8])for(let j=0;j<8;j++){
      const p=axes[i],r=rings[i],n=i===0?-1:1;
      quad(F,[r[j],r[(j+1)%8],p,p],long?[0,n,0]:[n,0,0]);
    }
    for(const t of long?[.25,.43,.61,.79]:[.281,.479,.684]){
      const seam=(v,s)=>{
        const u=t+.069*(v-.5)+s*(.007+.031*sin(v*PI));
        return profile(u,(long?.763:-.137)+v*1.415,.019);
      };
      for(let j=0;j<5;j++){
        const a=j/5,b=(j+1)/5;
        quad(slash,[seam(a,1),seam(b,1),seam(b,-1),seam(a,-1)],long?[0,0,1]:[0,1,1]);
      }
    }
    lay(long?'ovenFlute':'ovenLoaf',F);
    lay(long?'ovenCuts':'ovenScore',slash);
  }
  // Rolled and folded crescent with tapered tips, laminate ridges and
  // offset egg-washed bands. Local x is across the pastry tray.
  const dough=[],glaze=[],radii=[.07,.162,.29,.254,.371,.341,.448,.495,.45,.352,.382,.261,.31,.16,.062];
  const mids=[],rings=radii.map((r,i)=>{
    const t=i/7-1,mid=[.474*sin(1.307*t),r,.513*t*t-.188];
    mids.push(mid);
    return samples(7,(_,j)=>{
      const a=j*PI/4;
      return [mid[0]-.34*t*r*sin(a),mid[1]+r*cos(a),mid[2]+.55*r*sin(a)];
    });
  });
  skin(dough,rings,mids);
  for(const i of [3,5,9,11])for(let j=0;j<2;j++){
    const h=(t,k)=>rings[i][k].map((v,l)=>v+t*(rings[i+1][k][l]-v)+(l===1?.013:l===2?.01:0));
    quad(glaze,[h(.08,j),h(.08,j+1),h(.37,j+1),h(.37,j)],[0,1,1]);
  }
  lay('ovenCrescent',dough);lay('ovenLamination',glaze);
  // Fluted tart shells and a pinched rosette of berries.
  const tart=[],berry=[];
  for(const [G,n,R] of [[tart,18,[[.391,0],[.486,.84],[.432,.958],[.013,.931]]],
    [berry,6,[[.342,0],[.49,.32],[.424,.7],[.03,1]]]]){
    const rows=R.map(([r,y])=>samples(n-1,(_,i)=>{
      const a=i*2*PI/n,k=G===tart&&i%2?.91:1;
      return [cos(a)*r*k,y,sin(a)*r*k];
    }));
    skin(G,rows,R.map(([r,y])=>[0,y,0]));
  }
  lay('ovenTart',tart);lay('ovenBerry',berry);
  const spout=[],peel=[];
  tube(spout,[[0,0,0],[0,.204,0],[0,.247,.027],[0,.275,.074],[0,.275,.154],
    [0,.252,.208],[0,.213,.229],[0,.184,.229]],.015,7);
  lay('ovenSpout',spout);
  const row=[[0,.049],[.042,.153],[.306,.153],[.387,.073],[.422,.026],[.44,.019],[.932,.019],[.965,.022]];
  for(let j=0;j<row.length-1;j++){
    const [h,r]=row[j],[y,w]=row[j+1];
    for(const s of [-1,1]){
      quad(peel,[[-r,h,.016*s],[r,h,.016*s],[w,y,.016*s],[-w,y,.016*s]],[0,0,s]);
      quad(peel,[[s*r,h,-.016],[s*r,h,.016],[s*w,y,.016],[s*w,y,-.016]],[s,0,0]);
    }
  }
  lay('ovenPeel',peel);
  // Bent brass-front letters on the green exhaust valance.
  const sign=[];
  const paths=[
    [[0,0,0,1,.47,1,.653,.862,.653,.641,.484,.51,0,.51],[.46,.51,.688,.37,.688,.148,.514,0,0,0]],
    [[0,0,0,1,.466,1,.673,.839,.673,.66,.466,.477,0,.477],[.352,.477,.697,0]],
    [[.656,0,0,0,0,1,.656,1],[0,.512,.522,.512]],
    [[0,0,.341,1,.421,1,.772,0],[.132,.342,.635,.342]],
    [[0,0,0,1,.41,1,.693,.778,.693,.237,.446,0,0,0]]
  ];
  for(const [j,letter] of paths.entries())for(const p of letter){
    const L=[];
    for(let i=0;i<p.length;i+=2)L.push([p[i]+j*1.024-2.4,p[i+1],i*.0001]);
    tube(sign,L,.072,6);
  }
  lay('ovenBread',sign);
}

export function freshwayOven(f,K,w){
  shapes();
  let i=0;
  const e=(mesh,x,y,z,W,H,D,c,m=wood,a=0,seed=++i*.618034%1)=>
    K.emit(mesh,x,y,z,W,H,D,c,m,a,seed,Math.max(W,H,D)<.44?62:148);
  const b=(...a)=>e('box',...a),lit=(x,y,z,W,H,D,c,p)=>b(x,y,z,W,H,D,c,glow,0,p);
  function loaf(x,y,z,W,H,D,c,a=0){
    e('ovenLoaf',x,y,z,W,H,D,c,linen,a);
    e('ovenScore',x,y,z,W,H,D,shade(oat,.946),linen,a);
  }
  function card(x,y,z,c){
    b(x,y,z,.158,.068,.011,enamel,linen);
    b(x-.052,y+.008,z+.008,.031,.054,.007,c,linen);
    b(x+.015,y+.042,z+.009,.081,.01,.008,ink,linen);
    b(x+.007,y+.019,z+.009,.064,.008,.008,steel,linen);
  }
  // A continuous kick and a narrow brass apron on the market-facing
  // counter. Service is from behind, via the open west end of this run.
  const C=10.224,V=-1.439;
  for(const [x,W,h] of [[8.637,.988,.914],[C,2.177,.573],[12.232,1.811,.319]]){
    b(x,0,V,W-.078,.135,.591,dark,metal);
    b(x,.135,V,W-.036,h-.135,.646,fir);
    const n=Math.floor(W/.091);
    for(let j=0;j<n;j++){
      b(x+((j+.5)/n-.5)*(W-.065),.149,-1.1,.046,h-.174,.037,shade(oak,.77+.18*sin(j*3.4)));
    }
    b(x,h-.042,-1.082,W-.03,.027,.029,brassEdge,brass);
    b(x,h,V,W,.047,.734,x===C?steel:enamel,x===C?metal:stone);
  }
  // Paper sack, folded orders and an old balance with a customer dial.
  const till=8.457;
  b(till,.961,V,.375,.098,.335,fir,metal);
  b(till,1.059,V,.338,.049,.266,weld,metal);
  b(till,1.108,V,.43,.027,.364,mist,metal);
  e('disc',till,.976,-1.247,.187,.187,.057,dark,metal);
  e('disc',till,.989,-1.212,.161,.161,.018,enamel,metal);
  for(let j=-3;j<=3;j++)b(till+.057*sin(.502*j),1.068+.053*cos(.502*j),-1.2,.006,.01,.006,weld,metal);
  b(till+.02,1.064,-1.196,.044,.008,.006,red,metal);
  for(let i=0;i<2;i++){
    const x=8.874,y=.961+i*.123;
    b(x,y,-1.343,.298,.095,.302,oat,linen);
    b(x,y+.095,-1.343,.308,.028,.313,shade(oat,.814),linen);
    b(x-.015,y+.005,-1.185,.044,.109,.008,fir,linen);
  }
  b(8.853,.961,-1.637,.314,.287,.181,oak,linen);
  for(let j=0;j<8;j++)b(8.851,1.245,-1.706+.02*j,.264,.127+.051*cos(.63*j),.016,shade(oat,.809+.148*sin(j)),linen);

  // Two open service ledges behind real front, side and top panes.
  // The inner ledge is narrower to expose both rows to a standing eye.
  const L=9.162,R=11.286,F=-1.103,B=-1.772,base=.62,top=1.343;
  for(const x of [L,R]){
    for(const z of [F,B]){
      b(x,base+.002,z,.027,top-base-.004,.027,weld,metal);
      b(x,base,z,.048,.053,.047,brassEdge,brass);
      b(x,top-.059,z,.053,.059,.052,brassEdge,brass);
    }
    b(x,top,(F+B)/2,.036,.023,F-B+.03,weld,metal);
    b(x,.956,-1.507,.032,.025,.561,steel,metal);
  }
  for(const z of [F,B])b(C,top,z,R-L-.036,.026,.036,brassEdge,brass);
  if(w){
    const pane=glazing(w,f);
    pane.end(L,R,base,top,top,F,1);
    pane.side(L,B,F,base,top,-1);pane.side(R,B,F,base,top,1);
    pane.roof(L,top,R,top,B,F);pane.finish(V);
  }
  b(C,.976,-1.506,R-L-.022,.028,.493,weld,metal);
  for(const y of [.62,1.004]){
    const u=y<1?F+.011:F-.171;
    b(C,y+.001,u,2.072,.03,.021,brassEdge,brass);
    lit(C,y+.304,u-.045,1.99,.012,.029,cream,1.79);
    b(C,y+.316,u-.045,2.058,.022,.046,steel,metal);
  }
  // Even trays with deliberately unequal stock and a bare pair of tongs.
  // Lower row of butter crescents, upper row of glazed local-fruit tarts.
  for(const [j,x] of [9.554,10.228,10.9].entries()){
    for(const layer of [0,1]){
      const z=layer?-1.513:-1.44,y=layer?1.004:.62,d=layer?.407:.538;
      b(x,y,z,.626,.017,d,walnut);
      b(x,y+.017,z,.598,.004,d-.032,enamel,linen);
      for(const s of [-1,1])b(x+s*.306,y+.017,z,.013,.017,d,j===1?fir:oak);
      card(x-.158,y+.013,z+d*.5+.013,[fir,red,oak][j]);
    }
    for(let r=0;r<3;r++)for(let k=0;k<3;k++){
      if((j===2&&k===2)||(j===0&&r===2&&k===1))continue;
      const u=x+(k-1)*.188,z=-1.594+r*.159,y=.641,a=.047*sin(8*j+2*k+r);
      e('ovenCrescent',u,y,z,.181,.074,.142,shade(crust,1.09+.212*cos(j*7+k*3+r)),linen,a);
      e('ovenLamination',u,y,z,.181,.074,.142,cream,linen,a);
    }
    for(let r=0;r<2;r++)for(let k=0;k<4;k++){
      if((j===0&&k===3)||(j===1&&k===2&&r===1))continue;
      const u=x+(k-1.5)*.145,z=-1.594+r*.163;
      e('ovenTart',u,1.025,z,.131,.039,.131,crust,linen);
      e('ovenBerry',u,1.06,z,.112,.017,.112,cream,linen);
      for(let h=0;h<3;h++){
        const t=h*PI*2/3+.407*(j+k);
        e('ovenBerry',u+.026*cos(t),1.071,z+.026*sin(t),.04,.034,.042,
          [red,[.028,.032,.094],pear][j],china);
      }
    }
  }
  for(const s of [-1,1]){
    b(11.091+s*.019,.641,-1.428,.018,.014,.29,steel,metal,s*.12);
    b(11.091+s*.039,.643,-1.269,.025,.028,.044,dark,metal,s*.12);
  }

  // Four slatted bread shelves. The upper baskets are separate and raised
  // to cradle long French loaves. Every tray has a heel stop and ticket lip.
  const rack=12.235;
  for(const x of [11.392,13.074]){
    for(const z of [-1.716,-1.152])b(x,.366,z,.065,1.724,.065,walnut);
    b(x,1.889,V,.052,.088,.623,oak);
  }
  b(rack,.368,-1.754,1.735,1.519,.038,fir);
  for(let j=0;j<4;j++){
    const y=.397+.335*j;
    for(let k=0;k<5;k++)b(rack,y,-1.677+.118*k,1.726,.029,.098,shade(oak,.9+.14*sin(k*5+j)));
    for(const s of [-1,1])b(rack+s*.812,y-.03,V,.053,.031,.584,walnut);
    b(rack,y-.012,-1.109,1.712,.092,.041,oak);
    b(rack,y+.066,-1.081,1.702,.011,.022,brassEdge,brass);
    for(const s of [-1,1])card(rack+s*.424,y-.003,-1.078,s<0?fir:red);
    if(j===3)break;
    const count=j===0?4:5;
    for(let k=0;k<count;k++)for(let r=0;r<2;r++){
      if((r===1&&j===1&&k===2)||(r===1&&j===2&&k===0))continue;
      const x=rack+(k-(count-1)/2)*(1.51/count);
      loaf(x,y+.029,-1.57+.265*r,j===0?.349:.272,j===1?.165:.139,.219,
          shade(j===0?rye:j===1?pear:crust,.85+.164*sin(k+j*.8+r)),.137*sin(k*4+r));
    }
  }
  for(const s of [-1,1]){
    const x=rack+s*.404,y=1.431;
    for(const t of [-1,1]){
      b(x+t*.359,y,V,.033,.306,.456,oak);
      for(let j=0;j<4;j++)b(x,y+.002+j*.078,V+.236*t,.734,.061,.026,
        shade(oak,.958+.084*cos(j)));
    }
    for(let j=-2;j<=2;j++)for(let k=0;k<2;k++){
      if(k===1&&j===-1&&s<0)continue;
      const u=x+j*.123,z=-1.534+k*.18,h=.741+.088*cos(j*2+k+s);
      e('ovenFlute',u,y,z,.096,h,.147,shade(crust,1.153+.243*sin(j-k)),linen);
      e('ovenCuts',u,y,z,.096,h,.147,cream,linen);
    }
  }

  // Wash-up and dough bench to the left of a twin stone deck oven. The
  // basin has four rim rails instead of a solid counter through its centre.
  b(7.607,.912,-4.495,2.296,1.904,.064,[.356,.419,.34],tile|128);
  b(7.613,0,-4.113,2.229,.103,.642,weld,metal);
  b(7.613,.103,-4.11,2.242,.74,.651,steel,metal);
  for(const x of [6.826,7.369,7.911,8.453]){
    b(x,.123,-3.771,.519,.681,.038,mist,metal);
    b(x,.687,-3.729,.258,.027,.055,weld,metal);
  }
  b(6.84,.84,-4.117,.726,.018,.724,weld,metal);
  for(const s of [-1,1]){
    b(6.84+s*.306,.858,-4.117,.119,.07,.724,mist,metal);
    b(6.84,.858,-4.117+s*.278,.493,.07,.168,mist,metal);
  }
  e('ovenSpout',6.84,.928,-4.378,1,1,1,mist,metal);
  for(const s of [-1,1])b(6.84+s*.106,.928,-4.371,.056,.067,.056,steel,metal);
  b(6.608,1.273,-4.395,.173,.273,.14,enamel,china);
  b(6.608,1.252,-4.329,.107,.069,.062,weld,metal);
  b(7.977,.843,-4.104,1.537,.085,.75,enamel,stone);
  b(8.024,.928,-4.072,1.014,.044,.522,oak);
  b(8.024,.972,-4.072,.981,.004,.491,shade(cream,.856),linen);
  for(let j=0;j<3;j++){
    loaf(7.696+.296*j,.976,-3.978,.236,.094,.19,oat,.092*j);
  }
  // Steel bench scraper and the standing poolish jar.
  b(8.159,.976,-4.217,.333,.038,.055,oak);
  b(8.159,1.014,-4.241,.307,.111,.012,mist,metal);
  e('cyl',7.379,.928,-4.286,.212,.247,.212,paper,china);
  e('cyl',7.379,1.175,-4.286,.218,.042,.218,fir,metal);
  b(7.379,1.014,-4.182,.103,.069,.012,oat,linen);
  b(7.646,1.768,-4.415,2.074,.087,.109,walnut);
  for(const [j,x] of [7.314,7.766,8.267].entries()){
    const y=1.287+.082*sin(j);
    e('ovenPeel',x,y,-4.334,.918+j*.086,1.232,1,shade(oak,.886+.157*j));
    b(x,1.792,-4.34,.026,.047,.191,brassEdge,brass);
    b(x,1.823,-4.244,.036,.074,.031,brassEdge,brass);
  }

  // A dark revealed chamber behind each stainless door. Bread is placed
  // on actual stone soles. Side rails and pressure bars stop clear of the
  // work aisle at z -3.43. The shutters stay raised for loading.
  const X=9.92;
  b(X,0,-4.036,2.188,.151,.845,dark,metal);
  b(X,.151,-4.034,2.227,.587,.901,weld,metal);
  for(const s of [-1,1]){
    b(X+.542*s,.189,-3.563,1.034,.507,.046,steel,metal);
    for(let k=0;k<5;k++)b(X+.542*s,.295+.058*k,-3.532,.769,.026,.017,ink,metal);
  }
  b(X,.739,-4.377,2.224,1.412,.261,weld,metal);
  for(const [x,d] of [[8.866,.128],[10.878,.313]]){
    b(x,.738,-3.911,d,1.416,.734,steel,metal);
  }
  for(const y of [.745,1.425]){
    b(9.826,y,-3.892,1.817,.157,.724,steel,metal);
    b(9.826,y+.157,-3.917,1.807,.029,.653,[.418,.283,.165],stone);
    b(9.826,y+.449,-3.905,1.808,.221,.71,mist,metal);
    b(9.826,y+.186,-4.254,1.803,.263,.028,shade(rye,.477),stone);
    for(let j=0;j<5;j++){
      loaf(9.184+j*.316,y+.186,-3.804,.283,.134,.209,shade(crust,.926+.166*cos(j)),.107*sin(j));
    }
    lit(9.826,y+.429,-3.714,1.667,.022,.042,[1,.286,.051],2.45);
    for(const s of [-1,1]){
      b(9.826+s*.737,y+.513,-3.501,.051,.062,.111,weld,metal);
      b(9.826+s*.725,y+.084,-3.51,.152,.037,.044,dark,metal);
    }
    b(9.826,y+.521,-3.457,1.532,.049,.039,dark,metal);
    b(10.876,y+.024,-3.535,.254,.646,.042,ink,metal);
    b(10.876,y+.483,-3.503,.208,.137,.023,[.02,.054,.042],metal);
    for(let k=0;k<4;k++)lit(10.816+.04*k,y+.511,-3.488,.022,.067,.007,[.271,.762,.414],1.44);
    for(let j=0;j<2;j++){
      e('disc',10.875,y+.165+j*.164,-3.489,.116,.116,.076,weld,metal);
      b(10.876,y+.234+j*.164,-3.448,.012,.034,.012,oat,metal);
    }
  }
  // Extract overhang and brass wordmark, visible through the counter.
  b(X,2.096,-3.913,2.31,.118,1.112,steel,metal);
  b(X,2.214,-3.967,2.366,.584,.986,fir,metal);
  b(X,2.791,-3.959,2.404,.062,1.013,oak);
  b(X,2.853,-4.181,1.139,.171,.681,weld,metal);
  e('ovenBread',X,2.326,-3.435,.379,.352,.431,cream,brass);
  for(const s of [-1,1])b(X+s*.871,2.287,-3.464,.021,.417,.024,brassEdge,brass);
  for(let j=0;j<19;j++)b(X+(j-9)*.112,2.128,-3.353,.072,.066,.016,weld,metal);

  // Cooling rack on four casters. Remaining bottom slots are left empty.
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=11.586+s*.371,z=-4.082+t*.321;
    e('disc',x,0,z,.124,.124,.057,dark,metal);
    b(x,.065,z,.042,.133,.037,weld,metal);
    b(x,.198,z,.031,1.664,.031,mist,metal);
  }
  for(let i=0;i<9;i++){
    const y=.194+i*.197;
    for(const s of [-1,1])b(11.586+s*.341,y,-4.082,.046,.021,.675,steel,metal);
    if(i===1||i===2||i===6)continue;
    b(11.586,y+.021,-4.082,.683,.023,.63,mist,metal);
    if(i<3)continue;
    for(const s of [-1,1])loaf(11.586+.156*s,y+.044,-3.966,.261,.128,.25,i>5?crust:rye,.04*i);
  }
  // Dry packaging and folded kraft stacks beside the cooling rack.
  b(12.557,0,-4.081,1.011,.88,.732,fir);
  b(12.557,.88,-4.081,1.073,.045,.78,oak);
  for(let j=0;j<2;j++)for(let i=0;i<j+2;i++){
    const x=12.318+j*.471,y=.925+.15*i;
    b(x,y,-4.104,.41,.129,.397,oat,linen);
    b(x,y+.129,-4.104,.421,.021,.403,shade(oat,.846),linen);
    b(x-.047,y+.015,-3.903,.073,.112,.011,fir,linen);
  }
  f.mark('Freshway pastry case',C,-1.101,1.048);
  Object.assign(f.special??={},{loafcase:[9.576,1.45,1.505,-12,6,82]});
}

