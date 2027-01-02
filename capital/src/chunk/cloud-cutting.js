import {MESH,lay} from '../meshes.js';
// Entrance details for Cloud Towers. Photo studies for the contrasting
// hazard kerbs and the segregation of equipment from the through lanes:
// Hong Kong Transport Department, Tate's Cairn and rail-side access at SMRT.
// https://www.td.gov.hk/filemanager/en/content_5011/tate_cairn_s_tunnel.jpg
// https://static1.straitstimes.com.sg/s3fs-public/articles/2017/11/02/lwxmrt011117_0.jpg
// All dimensions are modelled for the inherited viaduct and wing walls.
// Chainage s increases into the hill. The first 120 mm of each bench above
// rail/road datum and the 270 mm thick coping are cast by cloud-portals.
const alloy=[.36,.399,.387],lead=[.116,.142,.136],grate=[.027,.034,.032],
      mortar=[.486,.466,.413],cream=[.754,.727,.593],mustard=[.897,.54,.064],
      green=[.063,.221,.174],orange=[.609,.119,.046],warm=[1,.844,.65];
const close=215;

// The flared wall plane is offset by distance perpendicular to the wall,
// not by a freehand adjustment to U. Keep columns clear of the pour stops.
export function cutting(box,wing,e,h,turn,roof,rail,fascia,dir){
  const at=(s,offset,y,w,H,length,color,mat='plain',near=close)=>
    box(wing(s,offset),y,s,w,H,length,mat,color,near,turn);
  const line=(u,y,s,w,H,length,color,mat='plain',near=close)=>
    box(e*(h+u),y,s,w,H,length,mat,color,near);
  const trim=rail?green:mustard,top=j=>roof*(.94-j*.291);
  for(let j=0;j<3;j++){
    const s=-18-(j+.5)*9.65,H=top(j);
    // Two pours per bay, with a plinth, a dry joint and a row of
    // recessed bearing plates, set above the runoff stains.
    at(s,-.805,.115,.205,.661,9.73,lead,'raw',800);
    at(s,-.869,.744,.26,.117,9.58,mortar,'raw',800);
    at(s,-.764,.823,.047,H-1.497,.085,lead);
    const rows=H>6.35?2:1;
    for(let k=0;k<rows;k++){
      const y=1.02+(H-2.03)*(k+.5)/rows;
      for(const t of [-3.26,-1.06,1.06,3.26]){
        at(s+t,-.794,y-.211,.134,.422,.41,mortar,'raw');
        at(s+t,-.896,y-.093,.121,.186,.18,lead);
      }
    }
    at(s,-.793,1.02,.111,.092,9.62,fascia,'plain',800);
    // The coping carries a continuous top rail and intermediate kick rail
    // fixed to five sockets. Uprights at the exposed step return down to
    // the lower rail. Ten-centimetre toe stops close the paving edge.
    for(const t of [-4.547,-2.27,0,2.27,4.547])
      at(s+t,-.395,H+.208,.082,1.174,.09,lead,'plain',800);
    at(s,-.395,H+1.35,.11,.083,9.86,alloy,'plain',800);
    at(s,-.395,H+.784,.092,.066,9.71,lead);
    if(j<2){
      const next=top(j+1);
      at(s-4.825,-.384,next+1.352,.114,H-next+.073,.383,alloy,'plain',800);
    }
    // The last buttress conceals a rain leader. The pipe foot terminates
    // in a small grate tied to the slotted trench along the access path.
    if(j<2){
      const t=s-4.51;
      at(t,-1.001,.173,.192,H-.43,.178,lead,'plain',800);
      for(const y of [.761,H-.732])at(t,-1.015,y,.294,.143,.272,alloy);
      at(t,-1.01,.108,.63,.133,.711,grate,'ribs');
      at(t,-1.119,.277,.385,.252,.3,alloy);
      at(t,-1.311,.241,.083,.183,.21,grate);
      // Short collector in the floor. The grate under the elbow overlaps
      // the main channel in plan, with the steel crossbars set lower.
      const width=Math.abs(wing(t,-1.247))-h-1.58;
      line(1.58+width/2,.102,t,width,.039,.288,lead,'ribs');
    }
  }

  // Keep the original full-height edge barrier on the viaduct side and
  // open at least 1.2 m between this handrail and the trench cover.
  const from=-45.89,to=-18.84,centre=(from+to)/2;
  line(.205,.11,centre,.204,.224,to-from,lead,'raw',800);
  line(.354,.108,centre,.106,.035,to-from-.08,trim,'plain',800);
  line(1.515,.113,centre,.063,.031,to-from-.112,alloy);
  line(1.868,.115,centre,.054,.03,to-from-.097,alloy);
  for(let i=0;i<11;i++){
    const s=from+.086+(to-from-.172)*i/10;
    line(.207,.297,s,.074,1.046,.071,lead,'plain',800);
    if(!(i%2))line(.208,1.177,s-.023,.146,.139,.128,trim);
    if(i>0&&i<10)line(1.693,.137,s,.287,.035,.061,alloy);
  }
  line(.219,.833,centre,.094,.066,to-from-.051,lead);
  line(.207,1.31,centre,.093,.089,to-from+.02,rail?green:alloy,'plain',800);
  // Exposed nose of the abutment. The warning paint is on the fixed face,
  // never on the sloping carriageway or in the rolling stock envelope.
  line(5.872,.239,-46.405,11.464,.642,.048,grate,'plain',800);
  for(let j=0;j<8;j++)line(.854+1.42*j,.251,-46.438,.692,.612,.035,mustard,'plain',800);
  line(5.846,1.011,-46.24,11.653,.106,.419,mortar,'raw',800);
  for(const u of [.268,2.567,4.87,7.167,9.467,11.31])
    line(u,1.109,-46.237,.085,.37,.091,lead);
  line(5.823,1.439,-46.237,11.279,.082,.082,alloy);

  // One weatherproof relay room and one inspection stair ladder per mouth.
  // Both stay behind the drainage channel, leaving the route passable.
  if(e===dir){
    const s=-32.46;
    at(s,-1.472,.091,1.643,.208,3.55,mortar,'raw',800);
    at(s,-1.467,.284,1.301,2.296,3.194,fascia,'ribs',800);
    at(s,-1.517,2.532,1.673,.184,3.593,alloy,'raw',800);
    for(const t of [-.696,.704]){
      at(s+t,-2.127,.457,.059,1.889,1.361,alloy,'plain',800);
      at(s+t,-2.164,.598,.042,.473,1.103,lead,'ribs');
      at(s+t,-2.163,1.941,.035,.229,.625,cream);
      at(s+t-.487,-2.208,1.232,.11,.304,.058,lead);
    }
    at(s,-2.262,2.434,.126,.124,1.726,warm,'glow');
    at(s-2.373,-1.061,.927,.632,1.236,.792,orange,'plain',800);
    at(s-2.373,-1.386,1.189,.069,.69,.589,grate);
    at(s-2.373,-1.433,1.299,.073,.196,.368,cream);
    at(s-2.373,-.93,.069,.113,.938,.117,alloy);
    for(const t of [-2.9,3.08]){
      at(s+t,-2.668,.091,.201,.994,.218,trim,'plain',800);
      at(s+t,-2.673,.747,.219,.166,.235,grate);
    }
  }else{
    const s=-42.039,H=top(2);
    for(const t of [-.335,.335]){
      at(s+t,-1.219,.117,.085,H+1.258,.089,trim,'plain',800);
      for(const y of [.561,H-.201])at(s+t,-.989,y,.553,.115,.137,alloy);
    }
    const n=Math.ceil((H+.175)/.313);
    for(let j=0;j<n;j++)at(s,-1.221,.301+j*(H+.149)/n,.058,.052,.739,alloy);
  }
}

// Handrail stands on the front edge of the inspection roof. Poured base
// extends to s=-18.27 m. Leave both existing plenum service doors clear.
export function roofGuard(box,outer,roof,rail){
  const y=roof+2.115,N=Math.ceil((outer-.16)*2/2.44);
  for(let j=0;j<=N;j++){
    const u=(outer-.24)*(j*2/N-1);
    box(u,y-.045,-17.65,.096,1.146,.097,'plain',lead,800);
  }
  box(0,y+1.046,-17.647,2*outer-.31,.091,.116,'plain',rail?green:alloy,800);
  box(0,y+.478,-17.647,2*outer-.327,.071,.099,'plain',lead,close);
  for(const e of [-1,1]){
    const u=e*(outer-.24);
    for(let j=1;j<=6;j++)
      box(u,y-.159,-17.65+j*2.534,.093,1.258,.11,'plain',lead,800);
    box(u,y+1.057,-10.026,.118,.094,15.309,'plain',rail?green:alloy,800);
    box(u,y+.489,-10.01,.105,.062,15.265,'plain',lead,close);
  }
}

// Battered embankment with a berm halfway down the slope. The two cheeks
// flare both sideways and towards the valley floor. Their narrowest section
// is inset into the wing wall above the full-width bridge seat.
function batter(){
  if(MESH.cloudBatter)return;
  const faces=[];
  const quad=(a,b,c,d)=>{
    const x=b.map((q,i)=>q-a[i]),y=d.map((q,i)=>q-a[i]);
    const n=x.map((_,i)=>x[(i+1)%3]*y[(i+2)%3]-x[(i+2)%3]*y[(i+1)%3]);
    const r=Math.hypot(...n);
    faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(v=>v/r))});
  };
  let prev;
  for(const [y,z,w] of [[0,-.5,.5],[.473,-.147,.355],[.473,-.069,.341],
      [.791,.183,.253],[1,.342,.246]]){
    const p=[[-w,y,z],[w,y,z],[w,y,.5],[-w,y,.5]];
    if(prev){
      for(let j=0;j<4;j++){
        // There is no rear bevel across the horizontal bench.
        if(j===2&&prev[0][1]===y)continue;
        const k=(j+1)%4;
        quad(prev[k],prev[j],p[j],p[k]);
      }
    }
    prev=p;
  }
  quad(...prev.slice().reverse());
  lay('cloudBatter',faces);
}

export function abutment(box,h,soffit){
  batter();
  const seat=soffit+.136;
  box(0,-15.69,-45.77,h*2+3.46,15.69+seat,2.88,'raw',lead);
  box(0,seat-.68,-46.56,h*2+4.11,.745,2.13,'raw',mortar,1700);
  for(const sign of [-1,1]){
    const u=sign*(h+5.96);
    box(u,-14.38,-53.21,23.37,13.64,18.58,'rock',[.235,.219,.178],undefined,0,'cloudBatter');
    box(u,-1.152,-46.64,11.75,1.13,1.23,'raw',lead);
    box(u,-.364,-46.73,11.826,.383,1.318,'raw',mortar,1700);
    // Buttress and horizontal drainage seam visible from the valley.
    box(sign*(h+.52),-15.87,-47.08,1.19,15.15,1.701,'ribs',lead,1700);
    box(u,-.856,-47.264,11.409,.089,.148,'plain',grate,800);
    for(const off of [-3.775,.016,3.803])
      box(u+off,-1.096,-47.197,.413,.841,.471,'raw',alloy,800);
  }
}
