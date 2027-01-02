// Original pressed-paper, brass and glazed-clay work. Stamps are indexed
// solely by their silhouette. A print uses the same vertices at any address,
// with width, depth, placement and glaze chosen by that household or tenant.
import {lay,MESH} from '../meshes.js';
const {PI,cos,sin}=Math;
const chalk=[.864,.751,.531],bone=[.689,.613,.458],umber=[.145,.058,.031],
  lacquer=[.443,.047,.017],ochre=[.689,.302,.064],gold=[.715,.436,.168],
  coal=[.019,.024,.034],navy=[.021,.067,.111],slate=[.106,.236,.257],
  moss=[.055,.171,.117],leaf=[.209,.351,.162],foam=[.347,.525,.453];

function stamps(){
  if(MESH.inMedal)return;
  // Backed by a solid mat, a stamp only needs a front skin. Cross sections
  // scale from narrow archive prints up to the two-metre dining panels.
  function stamp(name,draw){
    const faces=[];
    const face=(a,b,c,d=c)=>{
      const u=b.map((p,i)=>p-a[i]),v=c.map((p,i)=>p-a[i]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const l=Math.hypot(...n);
      if(l)faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(p=>p/l))});
    };
    // A closed outline described by its top and bottom along each station.
    const strip=stations=>{
      const pair=([x,lo,hi])=>[[x-.5,lo,0],[x-.5,hi,0]];
      let [a,b]=pair(stations[0]);
      for(const p of stations.slice(1)){
        const [c,d]=pair(p);
        if(a[1]===b[1])face(a,c,d);
        else if(c[1]===d[1])face(a,c,b);
        else face(a,c,d,b);
        a=c;b=d;
      }
    };
    draw(face,strip);
    lay(name,faces);
  }
  stamp('inMedal',face=>{
    const at=i=>[.5*cos(i*PI/12),.5+.5*sin(i*PI/12),-.48];
    for(let i=0;i<24;i++)face([0,.5,.5],at(i),at(i+1));
  });
  stamp('inEstuary',(_,strip)=>strip([[0,.196,.334],[.074,.208,.322],[.126,.212,.335],[.172,.239,.385],
    [.207,.328,.525],[.232,.469,.645],[.255,.52,.695],[.306,.568,.761],[.37,.6,.777],
    [.45,.558,.746],[.518,.45,.676],[.597,.276,.47],[.653,.23,.404],[.716,.214,.366],
    [.774,.235,.388],[.823,.315,.46],[.856,.455,.632],[.893,.555,.703],[.947,.598,.751],[1,.633,.764]]));
  stamp('inDivide',(_,strip)=>strip([[0,0,.258],[.136,0,.485],[.18,0,.422],
    [.312,0,.767],[.424,0,.585],[.516,0,.788],[.635,0,1],[.733,0,.711],
    [.824,0,.612],[.877,0,.664],[1,0,.458]]));
  stamp('inShoal',(_,strip)=>{
    strip([[0,.027,.966],[.094,.219,.735],[.229,.378,.61],[.351,.184,.707],
      [.509,.074,.875],[.667,.029,.906],[.795,.087,.87],[.913,.233,.713],[1,.463,.463]]);
    strip([[.321,.704,.704],[.494,.769,1],[.678,.869,.895]]);
    strip([[.472,.132,.15],[.711,.148,.421],[.831,.283,.283]]);
  });
  stamp('inAmphora',(_,strip)=>strip([[0,.497,.497],[.057,.241,.629],[.191,.076,.735],
    [.284,0,.796],[.343,0,1],[.657,0,1],[.716,0,.796],[.809,.076,.735],[.943,.241,.629],[1,.497,.497]]));
  stamp('inBough',(_,strip)=>{
    strip([[.033,0,.046],[.441,.427,.466],[.984,.937,1]]);
    for(let i=0;i<4;i++){
      const u=.126+i*.167,v=.123+i*.162;
      strip([[u-.124,v+.219,v+.219],[u-.04,v+.075,v+.202],[u+.053,v+.045,v+.045]]);
      strip([[u+.052,v+.052,v+.052],[u+.157,v-.014,v+.111],[u+.309,v+.087,v+.087]]);
    }
  });
  stamp('inRosette',face=>{
    // Pierced metal petals. The raised facets leave the enamel visible.
    for(let i=0;i<10;i++){
      const t=i*PI/5,at=(k,r,z)=>[r*cos(t+k),.5+r*sin(t+k),z];
      const a=at(0,.082,0),b=at(-.268,.25,-.45),c=at(0,.499,0),d=at(.268,.25,-.45);
      face(a,b,c);face(a,c,d);
    }
  });
}

// Read across an exhibition as a series. The two sides have complementary
// subjects. Front service walls and rear public rooms get different panels.
const series={
  office:['map','ridge','blocks'], police:['map','folio','ridge'],
  archive:['seal','map','folio'], records:['map','seal','folio'],
  bank:['seal','map','blocks'], reading:['bough','folio','ridge'],
  quick:['shoal','vessel','bough'], market:['shoal','bough','vessel'],
  bakery:['vessel','bough','ridge'], cafe:['bough','vessel','ridge'],
  noodles:['shoal','vessel','ridge'], wine:['vessel','ridge','bough'],
  tea:['vessel','bough','ridge'], inn:['vessel','ridge','bough','blocks','folio'], book:['bough','ridge','folio','map'], pottery:['vessel','blocks','seal'],
  lounge:['ridge','blocks','bough'], party:['ridge','bough','blocks'], garden:['bough']
};
export function artwork(emit,S,m,x,y,z,w,h,accent,angle,slot,seed){
  stamps();
  const {wood,linen,brass,china,stone}=m,{type,variant}=S;
  const list=series[type]||series.office;
  const n=slot??(type==='police'||Math.abs(x)<.01?0:x<0?1:2);
  // Preserve the seal at the centre of the register; narrow companion
  // panels show the signed page and a mosaic, never a squeezed street plan.
  const subject=slot==null&&w<h&&['archive','records'].includes(type)?
    n===0?'seal':n===1?'folio':'blocks':list[n%list.length];
  const shift=(n+variant)%3, r=seed-.5, a=cos(angle),b=sin(angle);
  // Standoff limited to 82 mm from the original frame centre. All small
  // stamps share one cull range, including the large silhouettes.
  function part(mesh,u,v,depth,L,H,D,col,finish,range=62){
    emit(mesh,x+a*u+b*depth,y+v,z-b*u+a*depth,L,H,D,col,finish,angle,seed,range);
  }
  const civic=['map','seal'].includes(subject);
  const dark=shift===0||civic, trim=civic?gold:shift===2?coal:umber;
  const bg=subject==='folio'?chalk:dark?[navy,coal,slate][shift]:shift===1?bone:chalk;
  const rim=Math.min(w,h)*.045,mat=subject==='shoal'?.032:subject==='map'?.042:.091;
  const W=w-2*(rim+h*mat*.625),H=h-2*(rim+h*mat*.659);
  part('box',0,0,0,w,h,.082,trim,civic?brass:wood,148);
  part('box',0,rim,.043,w-2*rim,h-2*rim,.019,dark?umber:bone,linen,148);
  part('box',0,(h-H)/2,.054,W,H,.008,bg,subject==='shoal'?china:linen,148);
  function mark(mesh,u,v,L,T,k,c,finish=linen){
    part(mesh,(u-.5)*W,(h-H)*.5+v*H,.061+.004*k,L*W,T*H,mesh==='box'?.003:.002,c,finish);
  }
  const bar=(...args)=>mark('box',...args);
  const dot=(u,v,d,k,c,f)=>mark('inMedal',u,v-d*.5,d*H/W,d,k,c,f);
  if(subject==='map'){
    // A continuous watercourse through blocks of varied frontage, with
    // brass bridges, two terminals and a border indexed by narrow piers.
    const street=shift===1?foam:bone;
    for(const u of [.052,.143,.253,.409,.468,.517,.632,.784,.957]){
      const high=u>.5;
      bar(u,high?.34:.019,.008,high?.636:.856,0,street,stone);
    }
    for(const [u,v,d] of [[.298,.12,.562],[.255,.227,.498],[.233,.348,.441],[.328,.458,.303],
      [.181,.732,.316],[.715,.873,.547],[.733,.673,.486],[.829,.541,.317],[.642,.481,.338]])
      bar(u,v,d,.013,1,street,stone);
    bar(.349,.349,.102,.106,2,leaf,china);
    bar(.706,.693,.126,.154,2,moss,china);
    mark('inEstuary',.5,.016,.998,.969,3,shift===1?slate:gold,brass);
    for(const [u,v] of [[.126,.274],[.406,.674],[.708,.289]]){
      bar(u,v-.14,.019,.286,4,chalk,stone);
      dot(u,v,.066,5,lacquer,china);
    }
  }else if(subject==='folio'){
    // Illuminated initial, rubric, ragged edge and a vermilion seal.
    bar(.5,.842,.589,.039,0,umber);
    bar(.183,.589,.149,.176,0,lacquer,china);
    for(let i=0;i<7;i++){
      const left=i>3?.296:.102;
      const L=.859-left+.041*sin(7*i+seed);
      bar(left+L/2,.262+i*.077,L,.018,0,i===4?lacquer:umber);
    }
    bar(.264,.138,.297,.021,0,umber);
    dot(.782,.145,.134,1,lacquer,china);
    dot(.782,.145,.058,2,gold,brass);
  }else if(subject==='blocks'){
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const t=i*3+j;
      bar(.188+i*.312,.047+j*.308,.296,.29,0,[ochre,foam,navy,accent,umber,leaf,bone,lacquer,slate][(t+shift)%9],china);
    }
    dot(.501,.497,Math.min(.391,W/H*.388),1,gold,brass);
  }else if(subject==='ridge'){
    dot(.221+shift*.215+r*.083,.714,Math.min(.319,W/H*.325),0,dark?gold:lacquer,brass);
    mark('inDivide',.5,.01,1,.682+r*.125,1,dark?foam:ochre);
    mark('inDivide',.5,.004,1,.414-r*.164,2,dark?slate:accent);
    bar(.5,.009,.988,.198,3,dark?navy:umber);
    for(let i=0;i<3;i++)bar(.254+.042*i,.069+.032*i,.287-i*.066,.011,4,gold,brass);
  }else if(subject==='bough'){
    const count=W>H*1.25?3:1;
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,d=.727+.122*cos(i*3+seed);
      mark('inBough',t,.082,.879/count,d,0,dark?foam:i%2?leaf:moss,linen);
      for(let j=0;j<3;j++)dot(t+(.041+j*.143)/count,.573+d*.095*j,.071,1,dark?gold:lacquer,china);
    }
    bar(.5,.063,.916,.018,2,dark?gold:umber,brass);
  }else if(subject==='vessel'){
    const count=W>H*1.3?3:1;
    bar(.5,.089,.924,.051,0,dark?gold:umber,stone);
    for(let j=0;j<count;j++){
      const u=(j+.5)/count,d=.528+.247*cos(j*2.681+seed*4);
      const face=dark?[foam,ochre,chalk]:[navy,lacquer,moss];
      mark('inAmphora',u,.137,.789/count,d,1,face[(j+shift)%3],china);
      bar(u,.138+d,.343/count,.047,2,gold,brass);
      bar(u,.13+.431*d,.709/count,.054,3,dark?navy:bone,china);
    }
  }else if(subject==='shoal'){
    for(let j=1;j<6;j++)bar(j/6,0,.006,1,0,dark?slate:bone,stone);
    for(let j=1;j<3;j++)bar(.5,j/3,1,.009,.5,dark?slate:bone,stone);
    for(const [u,v,L,t,col] of [[.31,.562,.477,.337,dark?gold:lacquer],[.646,.134,.519,.328,dark?foam:navy]]){
      mark('inShoal',u,v,L,t,1,col,china);
      dot(u+.331*L,v+.548*t,.054,2,chalk,china);
      dot(u+.333*L,v+.549*t,.025,3,coal,china);
      for(let j=0;j<3;j++)bar(u+L*(.148-.072*j),v+t*.262,.011,t*(.377+.043*j),2,dark?navy:gold,brass);
    }
  }else{
    const d=Math.min(.817,W/H*.749);
    dot(.5,.5,d,0,shift===1?lacquer:navy,china);
    mark('inRosette',.5,.5-d*.46,d*.92*H/W,d*.92,1,gold,brass);
    dot(.5,.5,d*.198,2,shift===1?chalk:lacquer,china);
    for(const q of [-1,1])for(const v of [.134,.866])dot(.5+.399*q,v,.046,3,gold,brass);
    if(W/H>1.291)for(const q of [-1,1])for(let j=0;j<3;j++){
      bar(.5+q*.363,.446+j*.054,.173-.056*Math.abs(1-j),.012,1,foam,china);
    }
  }
}
