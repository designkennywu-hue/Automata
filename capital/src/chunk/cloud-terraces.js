// Punggol's stepped river frontage and open ground levels, and the grouped
// buildings either side of the Shing Mun footbridges. All dimensions here
// are design choices for the existing 12 m collector and its narrow sites.
// https://www.hdb.gov.sg/-/media/about-us/our-role/plan-and-design-towns/town-design-guides/Punggol-Town-Design-Guide.pdf#page=56
// https://mooool.com/en/punggol-waterway-terraces-by-g8a-architecture-urban-planning-aedas.html
// https://www.manking.com.hk/en/projects/roads_and_bridges/project_62/
import {lobby} from './cloud-estate.js';

const {abs,min,max,round,cos}=Math;
const stone=[.74,.705,.615],seal=[.082,.094,.085],jade=[.053,.16,.13],
  leaf=[.14,.263,.077],bronze=[.333,.214,.115],soil=[.135,.095,.064],glass=[.061,.129,.157],
  shade=[.105,.149,.152],pewter=[.291,.331,.315],gold=[.921,.68,.333];
const courts=[
  [[.62,.575,.43],[.098,.273,.235],[.746,.408,.155]],
  [[.69,.476,.362],[.317,.113,.083],[.848,.643,.375]],
  [[.618,.643,.629],[.127,.219,.278],[.505,.376,.204]]
];

// Reserve higher density for the bridge approaches and either side of the
// viaduct gap in the middle of the collector. Preserve secondary lanes and
// both occupied conversions. Evaluate only after allocating the actual lot.
export function terracePlan(spans,x,z,a,w,d,variant){
  if(z<7810||z>7965||w<33||d<13.2)return;
  const front=cos(a)>0;
  let delta=x-78,reach=167,palette=0,bias=2;
  for(const {a:[axis]} of spans){
    if(abs(x-axis)>=abs(delta))continue;
    delta=x-axis;
    reach=axis<-1000?101:153;
    palette=axis<0?(axis<-1000?2:1):2;
    bias=axis<-1000?-3:axis>0?0:-1;
  }
  if(abs(delta)>reach)return;
  const centre=1-abs(delta)/reach,variation=(variant>>>6)%3;
  const levels=round((front?6+4*centre:13+10*centre)+variation+bias*(front?.45:1));
  // Short wing at the side away from the approach, changing hands across it.
  const side=(delta<0?-1:1)*(front?1:-1);
  return {levels:max(6,levels),side,palette,front};
}

// Independent building shell. Heights and apertures use the 3.3 m apartment
// window module. From the air read the two shoulders, glazed return, service
// spine and roof gardens. Railings, screens and seating drop out much sooner.
export function terraces(P,w,d,variant,address,plan){
  const {levels,side,palette,front:bank}=plan;
  const [wall,trim,ochre]=courts[palette],D=d/2,X=w/2-.38;
  const deck=3.48,pitch=3.3,top=deck+pitch*(levels-1);
  const core=5.32,cx=side*(.051+variant%4*.011)*w;
  const front=D-2.66,back=2.46-D,door=front-.625,nose=D-.42,floor=.064;
  const yAt=n=>deck+(n-1)*pitch;
  P(0,0,.036,w-.22,floor,d-.212,'paving',pewter);
  P(cx,floor,(back+door)/2,core,top+1.87-floor,door-back,'raw',trim);
  P(cx,deck-.267,(door+nose)/2,core-.064,top-deck+2.101,nose-door,'ribs',trim);
  P(cx,deck,nose+.031,core-1.22,top-deck,.083,'plain',glass);
  P(cx,top+1.87,(back+nose)/2,core+.37,.242,nose-back+.44,'raw',stone);
  P(cx,top+2.112,front-1.72,core-1.01,1.763,4.51,'ribs',pewter,900);
  P(cx,top+3.875,front-1.72,core-.72,.125,4.73,'raw',seal,900);
  // The back of the escape stair carries the downpipes and landing lights.
  P(cx,deck,back-.73,core-.21,top-deck+1.83,1.52,'ribs',trim);
  P(cx+side*1.214,deck,back-1.513,1.679,top-deck,.093,'plain',glass);
  for(const s of [-1,1]){
    P(cx+s*(core/2-.29),floor,(door+nose)/2,.383,deck-.267-floor,nose-door,'tile',wall,440);
    P(cx+s*2.239,deck,nose+.093,.395,top-deck+.35,.232,'raw',stone,900);
    P(cx-side*(1.68+.195*s),deck+.039,back-1.57,.117,top-deck-.064,.168,'plain',pewter,440);
  }
  for(let j=1;j<levels;j++){
    P(cx,yAt(j)+1.376,nose+.116,core-1.02,.417,.12,'raw',ochre,440);
    P(cx+side*1.214,yAt(j)+1.376,back-1.57,1.71,.485,.116,'raw',wall,440);
  }
  lobby(P,{cx,floor,door,nose,deck,front,core,paint:trim,trim:ochre,address});

  function garden(x,width,y,hand,canopy){
    const reach=D-.287,lo=.222;
    P(x,y,0,width+.122,lo,reach*2+.103,'raw',stone);
    for(const s of [-1,1]){
      P(x,y+lo,s*(reach-.102),width,.848,.197,'raw',wall,900);
      P(x,y+1.07,s*(reach-.102),width+.008,.091,.205,'plain',bronze,440);
    }
    const outside=x+hand*(width/2-.112),seat=x+hand*(width/2-2.09);
    P(outside,y+lo,0,.225,.964,2*reach-.409,'tile',trim,900);
    P(x+hand*(width/2-1.036),y+lo,-.4,1.616,.571,2*reach-2.301,'tile',wall,900);
    P(x+hand*(width/2-1.047),y+.793,-.4,1.528,.047,2*reach-2.413,'plain',soil,440);
    P(x+hand*(width/2-1.022),y+.84,-.39,1.602,.781,2*reach-2.535,'plain',jade,900);
    P(seat,y+lo,1,.493,.358,2.983,'tile',wall,440);
    P(seat,y+.58,1,.651,.088,3.006,'plain',bronze,440);
    for(const j of [-1,1]){
      const u=x+hand*(width/2-1.178),v=j*(reach-2.63);
      P(u,y+.81,v,.137,1.98,.133,'plain',bronze,900);
      P(u,y+2.091,v,2.64,2.648,3.235,'leaf',j<0?leaf:jade,900,.72*j,'leaf');
    }
    // Screen room against the inner party wall, open to the garden.
    const inX=x-hand*(width/2-.093);
    P(inX,y+lo,0,.197,2.84,3.043,'plain',glass,900);
    P(inX+hand*.121,y+lo,.472,.078,2.784,.073,'plain',pewter,440);
    const line=x-hand*(width*.5-2.74);
    if(canopy){
      for(const v of [-1,1])P(line,y+lo,v*1.82,.176,2.939,.176,'plain',bronze,900);
      P(inX+hand*1.436,y+3.161,0,3.126,.18,4.073,'ribs',trim,900);
      P(inX+hand*1.327,y+3.082,0,.148,.079,2.148,'glow',gold,440);
    }
  }

  for(const hand of [-1,1]){
    const from=cx+hand*core/2,span=X-hand*from,mid=from+hand*span*.5;
    const low=hand===side,n=low?max(4,levels-(bank?2+variant%2:5+variant%3)):levels;
    const outer=min(7.9,span*.5),base=max(2,n-(bank?2:3+variant%2));
    const outerX=hand*(X-outer*.5),h=yAt(n),sill=yAt(base),porch=front-2.247;
    // A sheltered address and a clear 2.2 m path behind each colonnade.
    P(mid,floor,(back+porch)/2,span-.28,deck-floor,porch-back,'raw',shade);
    P(mid,floor+.374,porch+.067,span-1.203,2.094,.147,'plain',glass,440);
    P(mid,2.477,porch+.242,span-.973,.161,.773,'ribs',ochre,440);
    const bays=max(2,round(span/5.33));
    for(let b=1;b<=bays;b++){
      const x=from+hand*(b*span/bays-.252);
      P(x,floor,D-1.232,.448,deck-.208-floor,.55,'tile',wall,900);
      if(b<bays)P(x,floor+.372,porch+.149,.115,2.105,.144,'plain',bronze,440);
    }
    if(!low){
      const u=from+hand*3.14;
      P(u,.347,porch+.267,2.223,1.538,.274,'ribs',pewter,440);
      for(let b=0;b<4;b++)P(u,.671+b*.293,porch+.413,2.24,.041,.045,'plain',seal,180);
    }
    // Stagger the section in real floor increments. No terraces inside
    // solid boxes. A cut in the high stack admits sky at the service level.
    const upper=span-outer,axis=mid-hand*outer/2;
    const voidAt=!low&&levels>=15?round(levels*.42):0;
    const volume=(x,width,lo,hi)=>{
      P(x,yAt(lo),(front+back)/2,width,yAt(hi)-yAt(lo),front-back,'plaster',wall);
      const end=x+hand*(width/2-.165);
      P(end,yAt(lo)+.014,-.1,.377,yAt(hi)-yAt(lo)-.029,d-1.773,'raw',wall);
      // Wrap the drying bay around the exposed corner. Keep the pipes,
      // louvres and sill returns within the 380 mm side allowance.
      const face=end+hand*.1885,edge=bank?-1:1;
      const strip=(variant%3===0?-.105:.14)*edge*d,wide=d*(low?.293:.355);
      const line=strip-edge*(wide/2+.48),rise=yAt(hi)-yAt(lo);
      const endWall=(out,y,z,W,H,L,mat,col,cut=0)=>P(face+hand*out,y,z,W,H,L,mat,col,cut);
      endWall(.033,yAt(lo)+.031,strip,.089,rise-.056,wide,'ribs',trim);
      endWall(.084,yAt(lo)+.052,strip+edge*wide*.216,.05,rise-.11,wide*.466,'plain',glass,900);
      for(const v of [-1,1]){
        endWall(.103,yAt(lo)+.044,strip+v*(wide*.5-.106),.216,rise-.083,.222,'raw',stone,900);
        endWall(.078,yAt(lo)+.066,line+v*.137,.149,rise-.111,.132,'plain',v<0?pewter:trim,440);
      }
      for(let j=lo;j<hi;j++){
        const y=yAt(j);
        endWall(.152,y,strip,.317,.323,wide+.513,'raw',stone,900);
        if((j+variant)%3===0){
          endWall(.154,y+.323,strip-edge*wide*.241,.127,1.94,wide*.36,'ribs',ochre,440);
        }else{
          endWall(.169,y+.323,strip,.105,.651,wide-.394,'ribs',pewter,440);
        }
      }
      // Corner louvers differ between exposures. Leave most of the
      // horizontal light band open and stagger the blinds by floor.
      for(const sign of [-1,1]){
        const edge=sign>0?front:back;
        // Deep glazed bays sit within perimeter concrete frames. The river
        // side reads even across the valley where a window is subpixel.
        const river=sign===(bank?-1:1);
        const tip=edge+sign*(sign>0?2.011:1.942);
        P(x,yAt(lo),edge+.058*sign,width-.465,yAt(hi)-yAt(lo),.136,'plain',river?glass:shade,river?0:900);
        const spacing=max(1,round(width/5.571));
        for(let j=1;j<spacing;j++){
          const u=x+width*(j/spacing-.5);
          P(u,yAt(lo),edge+.134*sign,.119,yAt(hi)-yAt(lo),.181,'plain',pewter,440);
          P(u,yAt(lo),tip-sign*.123,.224,yAt(hi)-yAt(lo),.284,'raw',stone,900);
        }
        for(let j=lo;j<hi;j++){
          const y=yAt(j),band=j%4===0&&river;
          P(x,y-.208,(edge+tip)/2,width-.041,.208,abs(edge-tip)+.403,'raw',stone,900);
          P(x,y,tip,width-.065,.951,.139,'raw',band?ochre:stone,river&&j%2===0?0:900);
          P(x,y+.951,tip,width-.073,.084,.146,'plain',pewter,440);
          const slat=(variant+j*7+(j>>1)+hand*3+sign)%11;
          if(slat<5){
            const bay=width/spacing,shadeX=x+(slat%spacing+.5)*bay-width*.5;
            const length=slat<2?1.51:.945;
            P(shadeX,y+pitch-.208-length,tip-sign*.338,min(3.38,bay-.431),length,.082,
              'ribs',slat===1?ochre:slat===4?stone:pewter,440);
          }
        }
      }
    };
    if(voidAt){
      const y=yAt(voidAt);
      volume(mid,span,1,voidAt);
      garden(mid,span,y,hand,false);
      const inner=from+hand*span*.394;
      P(inner,y+.222,0,span*.211,2*pitch-.222,d-4.89,'ribs',trim);
      for(const v of [-1,1])P(hand*(X-.315),y+.222,v*(D-.672),.481,2*pitch-.222,.534,'raw',wall);
      P(mid,y+2*pitch-.379,0,span-.12,.379,d-.669,'raw',wall);
      volume(mid,span,voidAt+2,base);
    }else volume(mid,span,1,base);
    volume(axis,upper,base,n);
    garden(outerX,outer,sill,hand,true);
    if(low)garden(axis,upper,h,hand,true);
    else{
      P(axis,h,0,upper+.217,.288,d-.468,'raw',stone);
      P(axis,h+.288,0,upper-.448,.462,d-1.221,'ribs',trim,900);
      P(axis,h+.75,back+2.993,upper-.96,1.412,3.624,'ribs',pewter,900);
    }
  }
  return {entry:[cx,floor,door+.2],height:top+4};
}

// Close gaps between the public ends of neighbouring entrance aprons.
// Work along the skew collector in plan. Leave side roads at their own
// grade and stop the kerb at every turning, including local cross streets.
export function riverWalk(block,side,plots,crossings,spans,put){
  const {f,angle,width,length}=block,half=width/2;
  const finish=.621,colour=[.424,.406,.361],kerb=[.57,.552,.49];
  const slab=(x,z,y,w,h,d,m,c,yaw=angle,near=900)=>
    put('box',x,y,z,w,h,d,m,c,{rot:yaw,seed:finish,near});
  const reserved=plots.map(p=>{
    const u=f.local(p.x,p.z)[0];
    return [u-p.width/2,u+p.width/2];
  });
  for(const cut of crossings){
    if((side<0?cut.b:cut.prev)!==block)continue;
    const {x,width:crossWidth,to}=cut;
    const u=(x-block.x)/cos(angle),gap=crossWidth/2+.067;
    reserved.push([u-gap,u+gap]);
    if(side>0)continue;
    const span=spans.find(s=>s.a[0]===x);
    if(!span)continue;
    // The existing bridge path ramps down over 5.315 m to the road.
    // Carry its width through to the pedestrian turn beside the collector.
    for(const hand of [-1,1]){
      const lo=span.b[1]+5.315,hi=to-Math.tan(angle)*hand*(crossWidth/2-1.301);
      if(hi-lo<=3)continue;
      const X=x+hand*(crossWidth/2-1.301),Z=(lo+hi)/2;
      slab(X,Z,10.036,1.742,.026,hi-lo,'paving',colour,0);
      slab(X-hand*.835,Z-1.08,10.04,.15,.056,hi-lo-2.16,'raw',kerb,0);
      slab(X+hand*.93,hi-.968,10.034,.648,.029,1.904,'paving',colour,0);
    }
    const centre=to-.932;
    for(let k=-3;k<=3;k++)
      slab(x+k*.953,centre-k*Math.tan(angle)*.953,10.045,.398,.013,1.694,'plain',stone,angle,440);
  }
  // A 2 mm step at the joints keeps both surfaces visible at street level.
  function join(left,right){
    if(right-left<.07)return;
    const u=(left+right)/2;
    const [x,z]=f.at(u,side*(half+.895)),[a,b]=f.at(u,side*(half+.095));
    slab(x,z,9.949,right-left+.024,.118,1.812,'paving',colour,angle,0);
    slab(a,b,10.047,right-left-.016,.039,.179,'raw',kerb);
  }
  reserved.sort((a,b)=>a[0]-b[0]);
  let edge=-length/2;
  for(const [left,right] of reserved){
    join(edge,left);
    edge=max(edge,right);
  }
  join(edge,length/2);
}

// At the viaduct the two collectors end separately. Return the footway
// around each head, and stop the riverside spur on level ground before
// it reaches the flood terrace. No piers or buildings move for this path.
export function endWalk(block,plots,put,terrain,clear){
  const {f,angle,width,length}=block;
  const hand=abs(block.a[0]-102)<.1?1:abs(block.b[0]-54)<.1?-1:0;
  if(!hand||block.z<7860||block.z>7950)return;
  const end=-hand*length/2,half=width/2,at=(x,z)=>f.at(end+x*hand,z);
  function piece(x,y,z,w,h,d,c,m='raw',near=900,mesh='box'){
    const [X,Z]=at(x,z);
    put(mesh,X,10+y,Z,w,h,d,m,c,{rot:angle,near,seed:.817});
  }
  const paving=[.452,.439,.393];
  const free=(x,z)=>{
    const [X,Z]=at(x,z);
    return abs(terrain(X,Z)-10)<.034&&clear(X,Z)>3.8&&
      !plots.some(p=>abs(p.x-X)<p.width/2+.54&&abs(p.z-Z)<p.depth/2+.54);
  };
  if(!free(-2.55,0))return;
  piece(-1.209,-.112,0,2.46,.178,width+3.668,paving,'paving',0);
  piece(-.086,.052,0,.162,.126,width-.742,stone);
  piece(-2.325,.033,.17,.206,.189,width+3.167,stone);
  for(let j=-2;j<=2;j++){
    piece(.24,.056,j*2.2,.217,.723,.221,pewter,'ribs',440);
    piece(.24,.779,j*2.2,.223,.1,.228,ochreCap,'plain',440);
    piece(.24,.879,j*2.2,.225,.049,.231,seal,'plain',440);
  }
  const u=2.08;
  let stop=half+1.8;
  for(let depth=half+2;depth<65;depth+=.5){
    if(!free(u-1.36,-depth)||!free(u+1.36,-depth))break;
    stop=depth;
  }
  const start=half+1.797;
  if(stop-start<10)return;
  // Reserve the landing before laying the last stretch of pavement.
  const fits=q=>[u-3.38,u,u+3.38].every(x=>free(x,-q)&&free(x,-q-4.2));
  while(stop>start+10&&!fits(stop))stop-=.5;
  if(!fits(stop))return;
  const lengthM=stop-start;
  piece(u,-.183,-(start+stop)/2,2.48,.247,lengthM,paving,'paving',0);
  for(const s of [-1,1])piece(u+s*1.184,.033,-(start+stop)/2,.13,.072,lengthM,stone);
  for(let q=start+4;q<stop-1;q+=4.6)
    piece(u,.053,-q,2.211,.018,.101,pewter,'ribs',440);
  // A seat and a low planter face the water. Check all four corners
  // because the channel bends away from the alignment on this bank.
  piece(u,-.195,-stop-2.079,6.642,.263,4.203,paving,'paving',0);
  for(const s of [-1,1]){
    const axis=u+s*2.303;
    piece(axis,.068,-stop-1.219,1.743,.356,.574,pewter);
    for(let j=0;j<4;j++)
      piece(axis,.424,-stop-1.444+.139*j,1.967,.084,.119,bronze,'plain',440);
    piece(axis,.068,-stop-3.513,1.832,.632,1.067,stone);
    piece(axis,.7,-stop-3.513,1.65,.42,.928,leaf,'plain',440);
  }
  piece(u,.068,-stop-4.053,6.587,.398,.183,pewter);
  piece(u,.466,-stop-4.053,6.614,.087,.205,bronze);
  return {at,lengthM,u,stop};
}
const ochreCap=[.887,.565,.188];
