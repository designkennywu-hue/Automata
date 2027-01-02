// The insulation section follows the Cam GoBox EPP180 (GN 1/1, ~.54 ×
// .34 clear). The return skids, clasp rails and dispatch sigil are local.
// https://shop-backend.cambro.com/media/wysiwyg/pdf/ENG_Insulated_Transport_Guide.pdf#page=6
// https://chefstoys.com/products/cambro-epp180xltsw-cam-gobox-insulated-food-carrier-black-40108
// https://www.ggmgastro.com/de-de-eur/6-stueck-edelstahl-deckel-gn-1-2-gdh12-6
import {lay,MESH} from '../meshes.js';
import {quad,box} from './under-base.js';
import {metal,stone,china,linen} from './room-kit.js';

const {sin,cos,PI}=Math;
const amber=[1,.461,.019],carbon=[.012,.017,.023],rubber=[.019,.027,.036],
  bead=[.054,.069,.081],nickel=[.462,.513,.528],brushed=[.282,.353,.387];

function dispatch(){
  if(MESH.crwShield)return;
  const plate=[],ink=[];
  // Chamfered diamond. The die has clipped points for handling, a rolled
  // rim and a raised parcel travelling to the right.
  const points=[[-.5,-.072],[-.072,-.5],[.072,-.5],[.5,-.072],[.5,.072],
    [.072,.5],[-.072,.5],[-.5,.072]];
  const at=([u,v],s,z)=>[u*s,.5+v*s,z];
  function rim(F,p,s,z,t,Z,skip=-1){
    for(let i=0;i<p.length;i++){
      if(i===skip)continue;
      const a=p[i],b=p[(i+1)%p.length];
      quad(F,[at(a,s,z),at(b,s,z),at(b,t,Z),at(a,t,Z)],
        [b[1]-a[1],a[0]-b[0],0]);
    }
  }
  rim(plate,points,1,0,1,.019);
  rim(plate,points,1,.019,.958,.026);
  for(const [s,z,sign] of [[1,0,-1],[.958,.026,1]]){
    const p=points.map(v=>at(v,s,z));
    for(let i=1;i<=5;i+=2)quad(plate,[p[0],p[i],p[i+1],p[i+2]],[0,0,sign]);
  }
  function glyph(points,skip){
    const p=points.map(([x,y])=>[x-.032,y]);
    const P=p.map(q=>at(q,1,.04));
    quad(ink,P,[0,0,1]);
    rim(ink,p,1,.025,1,.04,skip);
  }
  // Three facets of a parcel separated by narrow die-cut gutters.
  glyph([[-.283,.107],[-.107,.009],[.061,.107],[-.107,.209]]);
  glyph([[-.28,.067],[-.28,-.104],[-.126,-.194],[-.126,-.021]]);
  glyph([[-.087,-.194],[.061,-.104],[.061,.067],[-.087,-.021]]);
  for(const x of [.109,.247]){
    glyph([[x,.129],[x+.079,0],[x+.185,0],[x+.101,.129]],1);
    glyph([[x,-.129],[x+.101,-.129],[x+.185,0],[x+.079,0]],2);
  }
  lay('crwShield',plate);lay('crwExpress',ink);
}

// Square emblem. Centre on (x,y), back at z, relief .04w toward +z.
export function crewMark(K,x,y,z,w,a=0){
  dispatch();
  const range=w<.2?36:171;
  K.emit('crwShield',x,y-w*.5,z,w,w,w,amber,china,a,.413,range);
  K.emit('crwExpress',x,y-w*.5,z,w,w,w,carbon,metal,a,.268,range);
}

// Rings run along +z at the right end of the case. Fillet centres stay
// fixed on the long straight runs. A drawn sheet can also end in a circle.
const arc=4,N=4*arc;
function rect(x,y,w,d,r){
  return Array.from({length:N},(_,i)=>{
    const j=Math.floor(i/arc),t=(j+(i%arc)/(arc-1))*PI*.5;
    return [x+(j===0||j===3?1:-1)*(w*.5-r)+r*cos(t),y,
      (j<2?1:-1)*(d*.5-r)+r*sin(t)];
  });
}
const round=(x,y,r)=>Array.from({length:N},(_,i)=>{
  const t=(i+.5)*PI*2/N;
  return [x+r*cos(t),y,r*sin(t)];
});
function strip(F,p,q,side=1,vertical=0){
  for(let i=0;i<N;i++){
    const k=(i+1)%N,a=p[i],b=p[k];
    quad(F,[a,b,q[k],q[i]],[(b[2]-a[2])*side,vertical,(a[0]-b[0])*side]);
  }
}
function cap(F,p,sign){
  for(let i=1;i<N-1;i+=2)quad(F,[p[0],p[i],p[i+1],p[i+2]],[0,sign,0]);
}

function carrier(){
  if(MESH.crwEpp)return;
  const hull=[],pads=[],clips=[],lid=[],band=[],ticket=[],code=[],well=[];
  // The stack lands on two shoes. Broad ribs protect the replaceable
  // paper docket and the pressed seals from contact with neighbouring bins.
  const base=rect(0,.012,.581,.374,.033),heel=rect(0,.029,.596,.387,.038),
    neck=rect(0,.198,.596,.387,.038),shoulder=rect(0,.217,.62,.401,.042),
    lip=rect(0,.267,.62,.401,.042),seat=rect(0,.274,.608,.39,.035);
  cap(hull,base,-1);
  strip(hull,base,heel);strip(hull,heel,neck);strip(hull,neck,shoulder);
  strip(hull,shoulder,lip);strip(hull,lip,seat);
  const opening=rect(0,.274,.549,.346,.019);
  strip(hull,seat,opening,0,1);
  const inside=rect(0,.265,.544,.341,.017),floor=rect(0,.043,.537,.333,.013);
  strip(well,opening,inside,-1);strip(well,inside,floor,-1);cap(well,floor,1);
  for(const q of [-1,1]){
    const x=.224*q;
    box(pads,x-.031,0,-.162,x+.031,.013,.162);
    // Glove-width amber hand grip on each short side. Recess beneath
    // the lip, with textured thumb stops and two projecting corner guards.
    const rail=(F,x,X,z,Z,y,Y)=>box(F,q<0?-X:x,y,z,q<0?-x:X,Y,Z);
    rail(pads,.295,.302,-.105,.105,.125,.209);
    rail(clips,.298,.309,-.096,.096,.186,.214);
    for(let j=-2;j<=2;j++)rail(pads,.308,.31,j*.032-.006,j*.032+.006,.19,.203);
    for(const s of [-1,1]){
      const z=s*.138;
      rail(pads,.293,.307,z-.017,z+.017,.036,.22);
      // Over-centre retainers at the waist. The amber keeper remains
      // on the tub when the cover is removed.
      const u=q*.207;
      const front=(F,y,Y,z,Z,w)=>box(F,u-w/2,y,s<0?-Z:z,u+w/2,Y,s<0?-z:Z);
      front(pads,.023,.212,.189,.198,.058);
      front(clips,.193,.271,.197,.204,.045);
      front(pads,.215,.25,.203,.205,.026);
      front(band,.276,.305,.199,.205,.047);
      front(band,.268,.283,.201,.203,.032);
    }
  }
  // Ticket in a rigid slide with a narrow contrasting route strip.
  box(pads,.087,.076,.191,.184,.16,.199);
  box(ticket,.092,.08,.198,.179,.156,.201);
  const print=(x,X,y,Y)=>quad(code,[[x,y,.202],[X,y,.202],[X,Y,.202],[x,Y,.202]],[0,0,1]);
  for(let i=0;i<10;i++){
    const x=.099+i*.0075;
    print(x,x+.002+(i%3)*.001,.091,.118);
  }
  print(.099,.157,.132,.141);
  box(clips,-.188,.106,.19,-.149,.159,.201);
  for(let j=0;j<3;j++)box(pads,-.138+j*.015,.107,.19,-.131+j*.015,.159,.199);
  // Closed case. The contact plate sits slightly below the skid tracks,
  // leaving a continuous line of shadow under the next stacked carrier.
  const skirt=rect(0,.274,.6,.385,.03),seam=rect(0,.281,.62,.404,.042),
    crown=rect(0,.303,.62,.404,.042),top=rect(0,.314,.603,.387,.034),
    inset=rect(0,.314,.507,.286,.022),field=rect(0,.307,.491,.271,.017);
  cap(lid,skirt,-1);
  strip(lid,skirt,seam);strip(lid,seam,crown);strip(lid,crown,top);
  strip(lid,top,inset,0,1);strip(lid,inset,field,-1);cap(lid,field,1);
  for(const q of [-1,1]){
    const x=.224*q;
    box(lid,x-.031,.306,-.162,x+.031,.32,.162);
    box(band,x-.006,.311,-.165,x+.006,.319,-.161);
    for(let i=0;i<3;i++){
      const u=q*(.078+.034*i);
      box(lid,u-.008,.304,-.108,u+.008,.311,.108);
    }
  }
  lay('crwEpp',hull);lay('crwSkids',pads);lay('crwKeeper',clips);
  lay('crwSeal',lid);lay('crwLatch',band);lay('crwDocket',ticket);
  lay('crwScan',code);lay('crwLiner',well);
}

function pans(){
  if(MESH.crwPan)return;
  const tray=[],edge=[],cup=[],tabs=[];
  // Two GN 1/2 pans (.265 × .325 each) fill the GN 1/1 envelope.
  // The lids have rolled lips and a bridge over a recessed finger pull.
  for(const q of [-1,1]){
    const x=q*.134;
    const skirt=rect(x,.043,.223,.286,.029),rim=rect(x,.24,.246,.309,.022),
      pan=rect(x,.243,.265,.325,.016),gasket=rect(x,.248,.265,.325,.016),
      bead=rect(x,.252,.259,.319,.014),shoulder=rect(x,.252,.235,.293,.021),
      dish=rect(x,.245,.222,.28,.024);
    strip(tray,skirt,rim);strip(tray,rim,pan);strip(cup,pan,gasket);
    strip(edge,gasket,bead);strip(edge,bead,shoulder,0,1);
    strip(tray,shoulder,dish,-1);
    const lip=round(x,.245,.067),high=round(x,.251,.06),low=round(x,.248,.055),
      bottom=round(x,.222,.048);
    strip(tray,dish,lip,0,1);strip(edge,lip,high);strip(edge,high,low,-1);
    strip(tray,low,bottom,-1);cap(cup,bottom,1);
    box(edge,x-.011,.245,-.059,x+.011,.257,.059);
    box(tray,x-.006,.256,-.046,x+.006,.258,.046);
    for(const s of [-1,1]){
      const z=s*.048;
      box(tray,x-.009,.23,z-.008,x+.009,.246,z+.008);
    }
    // Short individual tamper strips and one or two punched menu ticks.
    box(tabs,x-.089,.25,.143,x-.057,.255,.164);
    box(tabs,x-.088,.239,.162,x-.058,.253,.165);
    for(let i=0;i<(q<0?1:2);i++)
      box(cup,x-.084+i*.012,.254,.146,x-.078+i*.012,.257,.16);
  }
  lay('crwPan',tray);lay('crwLip',edge);lay('crwCup',cup);lay('crwTabs',tabs);
}

// Metres. Base centre anchor, 620 × 410 × 320 mm (274 mm uncovered).
export function crewCarrier(K,x,y,z,a=0,open=false){
  carrier();
  // All meshes share the same transform and deterministic grain.
  const part=(name,c,m=metal,range=54)=>K.emit(name,x,y,z,1,1,1,c,m,a,.327,range);
  part('crwEpp',bead,stone);part('crwSkids',rubber,stone);part('crwKeeper',amber);
  part('crwDocket',[.772,.762,.66],linen,29);part('crwScan',carbon,metal,13);
  crewMark(K,x+.1934*sin(a),y+.122,z+.1934*cos(a),.144,a);
  if(open){
    pans();
    part('crwLiner',rubber,stone);
    part('crwPan',brushed);part('crwLip',nickel);part('crwCup',[.093,.138,.172]);
    part('crwTabs',amber,metal,24);
  }else{
    part('crwSeal',[.09,.118,.131],stone);part('crwLatch',amber);
  }
}
