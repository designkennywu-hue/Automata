// A public water point in the tram retaining wall, opposite Casa das Varandas.
// Dimensions are modelling choices. The curving lip, dressed stone and painted
// ceramic frieze take their cues from Lisbon's Chafariz da Junqueira.
import {CX,CZ,LEVEL,height} from './flat.js';
import {SITE} from './ring-hill.js';
import {W,S,B,Ceramic} from './ring-look.js';

const wall=CX+SITE.u0-.19, z=CZ+SITE.z-49.48, half=1.84, edge=2.44;
const surface=(u,v)=>height(wall-v,z+u);
const top=surface(-half,edge)+.163;
const tread=.336, count=4, last=half+(count-1)*tread;


// The ivy on this section is trained up above the arch. Keep the original
// random sequence, including the size, palette and per-instance seed.
export function trainIvy(by){
  for(const key in by)if(key.startsWith('ringivy@')){
    const a=by[key];
    for(let i=0;i<a.length;i+=12){
      if(Math.abs(a[i]-wall)>.04||Math.abs(a[i+2]-z)>half+.68*a[i+4])continue;
      const oldTop=a[i+1]+a[i+5], base=top+4.66;
      if(a[i+1]<base){a[i+1]=base;a[i+5]=Math.max(.15,oldTop-base);}
    }
  }
}

// Follow the same vertices, cross sections and chord heights as the road.
// The hill profile alone can leave several centimetres of daylight at the kerb.
function footway(bake,road){
  const lo=-31,hi=30;
  const points=[];
  road.L.forEach(([x,t],i)=>{
    if(Math.abs(t-z)>48||Math.abs(x-wall)>13)return;
    const [a,b]=road.n[i],offset=Math.sign(a)*road.half;
    const X=x+offset*a,Z=t+offset*b;
    points.push([X,height(X,Z)+.13,Z]);
  });
  points.sort((a,b)=>a[2]-b[2]);
  const outline=u=>{
    const i=points.findIndex(q=>q[2]>=z+u);
    if(i<1)throw Error('Mill Road kerb no longer reaches the fountain');
    const a=points[i-1],b=points[i],f=(z+u-a[2])/(b[2]-a[2]);
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,z+u];
  };
  const cuts=[lo,-6.73,-4.62,-half,last,5.35,7.42,hi,...points.map(p=>p[2]-z).filter(t=>t>lo&&t<hi)].sort((a,b)=>a-b);
  // Widen into a small forecourt at each end of the landing. The rest
  // of the path follows the kerb, leaving a planted strip against the wall.
  const inside=(u,k)=>{
    const s=Math.min(1,Math.max(0,(-4.62-u)/2.11,(u-5.35)/2.07));
    return [wall-.012+(k[0]+1.49-wall+.012)*s,k[1],k[2]];
  };
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i];
    const A=outline(a),C=outline(b),wide=b<=-half||a>=last;
    const U=wide?inside(a,A):[wall-edge,A[1],A[2]];
    const V=wide?inside(b,C):[wall-edge,C[1],C[2]];
    bake('sett',S.cobble,[U,V,C,A],[0,1,0]);
    const line=(P,d)=>[P[0]-d,P[1]+.006,P[2]];
    bake('sett',S.slate,[line(U,.097),line(V,.097),line(V,.172),line(U,.172)],[0,1,0]);
    if(wide)bake('wall',W.gold,[U,V,[V[0],V[1]-.36,V[2]],[U[0],U[1]-.36,U[2]]],[1,0,0]);
    for(const [P,Q,s] of [[U,A,-1],[V,C,1]]){
      if(s<0?a!==lo:b!==hi)continue;
      bake('wall',W.gold,[P,Q,[Q[0],Q[1]-.37,Q[2]],[P[0],P[1]-.37,P[2]]],[0,0,s]);
    }
  }
  // A black and cream lozenge run is visible from the apartment above.
  for(let i=-7;i<=8;i++){
    const u=i*.63;
    for(const [r,id,y] of [[.207,S.slate,.007],[.098,S.stud,.013]]){
      const diamond=[[u-r,0],[u,r],[u+r,0],[u,-r]].map(([t,d])=>{
        const [x,h,Z]=outline(t);return [x+.39+d,h+y,Z];
      });
      bake('sett',id,diamond,[0,1,0]);
    }
  }
  return u=>outline(u)[1];
}

export function millFountain(T,H,road){
  const {bake}=T,kerb=footway(bake,road),rise=(top-kerb(last))/count;
  // u runs downhill; v points out into the street. All profiles share the
  // same datum, including the street-facing ends of the steps.
  // Keep the paired plant and flowers together when setting the verge back.
  for(const [key,a] of Object.entries(T.by))if(/^ring(bloom|bush)@/.test(key)){
    for(let i=0;i<a.length;i+=12){
      const u=a[i+2]-z;
      if(u< -30.9||u>29.9||a[i]>wall||a[i]<wall-3.71)continue;
      if(u> -6.73&&u<7.42)continue;
      a[i]=Math.max(a[i],wall-1.23);
    }
  }
  const G=H.plane([wall,z],[wall,z+1]), dy=top-LEVEL;
  const p=(u,y,v)=>[wall-v,top+y,z+u];
  const panel=(x,w,y,h,v,d,id,mat='wall')=>H.bar(G,x-w/2,x+w/2,y+dy,y+h+dy,v,v+d,id,mat);
  const face=(id,q,n=[-1,0,0],mat='beam')=>bake(mat,id,q.map(a=>p(...a)),n);
  const paving=(a,b,v,w,y,id)=>face(id,[[a,y,v],[b,y,v],[b,y,w],[a,y,w]],[0,1,0],'sett');
  const rect=(id,x,y,w,h,v)=>face(id,[[x-w/2,y,v],[x+w/2,y,v],[x+w/2,y+h,v],[x-w/2,y+h,v]]);
  const halfturn=Math.PI, sin=Math.sin,cos=Math.cos;
  // Paving with a recessed dark border and a short return stair. Close
  // the sides of the apron all the way down to the sloping terrain.
  for(let j=0;j<count;j++){
    const a=j?half+(j-1)*tread:-half,b=j?a+tread:half, y=-j*rise;
    paving(a,b,-.01,edge,y,j?S.kerb:S.flag);
    face(W.gold,[[a,-.94,edge],[b,-.94,edge],[b,y,edge],[a,y,edge]],[-1,0,0],'wall');
    const bottom=j+1===count?-.94:y-rise;
    face(W.lime,[[b,bottom,0],[b,bottom,edge],[b,y,edge],[b,y,0]],[0,0,1],'wall');
    if(j)paving(b-.079,b-.028,.015,edge-.018,y+.005,S.stud);
  }
  face(W.lime,[[-half,-.27,0],[-half,-.27,edge],[-half,0,edge],[-half,0,0]],[0,0,-1],'wall');
  for(const sign of [-1,1]){
    const u=sign*1.635;
    paving(u-.042,u+.042,.07,2.236,.005,S.slate);
  }
  paving(-1.677,1.677,2.236,2.32,.005,S.slate);
  paving(-.48,.48,1.29,1.48,.006,S.iron);
  for(let j=-9;j<=9;j++)paving(j*.049-.01,j*.049+.01,1.304,1.467,.012,S.rail);

  // Two shallow pilasters with plinths, a raised string course and a
  // segmented arch. Each stone has a real reveal and a projecting lip.
  const spring=2.22;
  panel(0,3.34,.003,2.332,-.036,.143,W.cream);
  for(const s of [-1,1]){
    const x=s*1.30;
    panel(x,.6,.004,.441,.08,.292,W.honey);
    panel(x,.66,.445,.096,.081,.338,W.carved);
    panel(x,.51,.541,1.49,.087,.222,W.carved);
    panel(x,.31,.623,1.332,.303,.036,W.carved);
    panel(x,.59,2.031,.081,.09,.266,W.honey);
    panel(x,.66,2.112,.111,.097,.324,W.carved);
    panel(x,.61,2.223,.198,.102,.229,W.cream);
    panel(x,.68,2.421,.087,.098,.29,W.carved);
  }
  // Blue field with hand-set star and lozenge motifs in ochre and ivory.
  rect(B.grey,0,.051,2.04,2.219,.119);
  const diamond=(x,y,w,h,id,d)=>face(id,[[x-w,y,d],[x,y+h,d],[x+w,y,d],[x,y-h,d]]);
  for(let i=-4;i<=4;i++)for(let j=0;j<10;j++){
    const x=.222*i,y=.164+.222*j, border=Math.abs(i)===4||j===9;
    rect(border?Ceramic.gold:Ceramic.blue,x,y-.108,.216,.216,.126);
    if(border){
      diamond(x,y,.086,.093,Ceramic.blue,.132);
      diamond(x,y,.042,.049,Ceramic.cream,.138);
    }else{
      const alt=(i+j)&1;
      diamond(x,y,.106,.106,alt?Ceramic.white:Ceramic.cream,.132);
      diamond(x,y,.046,.046,alt?Ceramic.teal:Ceramic.gold,.138);
    }
  }
  const arch=(r,a,d)=>[r*cos(a),spring+r*sin(a),d];
  for(let i=0;i<19;i++){
    const a=i*halfturn/19,b=(i+1)*halfturn/19,m=(a+b)/2;
    face(Ceramic.blue,[[0,spring,.145],arch(1.36,a,.145),arch(1.36,b,.145)]);
    const keystone=i===9;
    for(const [r,R,v,d,id] of [
      [.984,1.054,.126,.332,B.gold],
      [1.054,1.299,.116,keystone?.403:.29,i%2?B.white:B.cream],
      [1.299,1.358,-.012,.361,B.white]
    ]){
      face(id,[arch(r,a,d),arch(r,b,d),arch(R,b,d),arch(R,a,d)]);
      for(const [radius,s] of [[r,-1],[R,1]]){
        if((r===1.054&&!keystone)||(r===1.299&&s===-1&&keystone))continue;
        const start=radius===.984||radius===1.358?v:.29;
        if(start>=d)continue;
        face(id,[arch(radius,a,start),arch(radius,b,start),arch(radius,b,d),arch(radius,a,d)],[0,s*sin(m),s*cos(m)]);
      }
      if(keystone&&r===1.054)for(const t of [a,b])
        face(B.cream,[arch(r,t,.29),arch(R,t,.29),arch(R,t,d),arch(r,t,d)],[0,cos(t)*Math.sign(t-m),-sin(t)*Math.sign(t-m)]);
    }
    const t=a+.092*(b-a),u=b-.092*(b-a);
    face(i%2?Ceramic.cream:Ceramic.gold,[arch(.412,t,.156),arch(.83,m,.156),arch(.412,u,.156)]);
  }
  function ring(x,y,r,inner,v,id,N=24){
    const at=(a,R)=>[x+R*cos(a),y+R*sin(a),v];
    for(let j=0;j<N;j++){
      const a=j*2*halfturn/N,b=(j+1)*2*halfturn/N;
      face(id,inner?[at(a,r),at(b,r),at(b,inner),at(a,inner)]:[at(a,r),at(b,r),[x,y,v]]);
    }
  }
  ring(0,spring,.423,0,.167,Ceramic.white);
  ring(0,spring,.369,.341,.176,Ceramic.gold);
  // The mill wheel also marks the spout boss. Quartered sails turn in
  // the same plane as the arch. Their open centre contains a bronze pin.
  for(let i=0;i<4;i++){
    const a=i*halfturn/2+.307;
    const sail=(r,s)=>[r*cos(a)-s*sin(a),spring+r*sin(a)+s*cos(a),.185];
    face(Ceramic.blue,[sail(.049,-.017),sail(.207,-.091),sail(.313,.006),sail(.074,.064)]);
  }
  ring(0,spring,.061,0,.192,Ceramic.gold,12);
  panel(0,1.386,1.564,.199,.134,.043,W.carved);
  H.words(G,'MOINHO',0,dy+1.601,.128,Ceramic.blue,.184);

  // The low trough follows a half-ellipse, including the inside of
  // the rim. A dry basin keeps the strainer and worn stone bed visible.
  const curve=(a,r,y)=>[.927*cos(a)*r,y,.165+.92*sin(a)*r];
  const lip=[[.899,.007],[.941,.088],[.889,.159],[.914,.461],[.998,.514],
             [1,.585],[.961,.619],[.818,.619],[.798,.581],[.759,.175]];
  for(let i=0;i<36;i++){
    const a=i*halfturn/36,b=(i+1)*halfturn/36,m=(a+b)/2;
    for(let k=1;k<lip.length;k++){
      const [r,y]=lip[k-1],[R,Y]=lip[k],s=Y-y;
      face(k===9?W.liner:[1,3,7].includes(k)?W.carved:W.honey,
        [curve(a,r,y),curve(b,r,y),curve(b,R,Y),curve(a,R,Y)],[-s*sin(m),r-R,s*cos(m)],'wall');
    }
    face(S.rough,[[0,.175,.165],curve(a,.759,.175),curve(b,.759,.175)],[0,1,0],'sett');
  }
  panel(0,1.794,.009,.604,.104,.067,W.liner);
  paving(-.10,.10,.391,.579,.18,S.grate);
  for(let i=-2;i<=2;i++)paving(.036*i-.008,.036*i+.008,.398,.572,.185,S.rail);
  ring(0,1.149,.237,0,.152,B.cream);
  ring(0,1.149,.194,.165,.164,B.gold);
  ring(0,1.149,.114,0,.178,B.teal);
  for(let i=0;i<20;i++){
    const a=i*halfturn/10,b=(i+1)*halfturn/10;
    const pipe=(t,v,r)=>[r*cos(t),1.149+r*sin(t),v];
    for(const [v,V,r,R,id] of [[.174,.214,.093,.09,B.gold],[.214,.249,.09,.071,B.gold],[.249,.282,.071,.047,B.patina],[.282,.509,.047,.047,B.patina],[.509,.541,.047,.064,B.gold],[.541,.575,.064,.064,B.gold],[.575,.589,.064,.057,B.gold]]){
      face(id,[pipe(a,v,r),pipe(b,v,r),pipe(b,V,R),pipe(a,V,R)],[0,sin((a+b)/2),cos((a+b)/2)]);
      if(V===.589){
        face(id,[pipe(a,V,R),pipe(b,V,R),pipe(b,V,.041),pipe(a,V,.041)]);
        face(B.patina,[pipe(a,V,.041),pipe(b,V,.041),pipe(b,.57,.041),pipe(a,.57,.041)],[0,-sin((a+b)/2),-cos((a+b)/2)]);
      }
    }
  }
  ring(0,1.149,.041,0,.57,B.iron,20);
  // Short seat in the uphill cheek, turned across the fall of the road.
  for(const d of [.532,1.135])panel(-1.499,.291,.005,.353,d,.175,W.gold);
  panel(-1.499,.469,.358,.108,.448,.956,W.carved);
}

export function fountainViews(sight){
  return {
    millfont:sight([wall-4.95,z-.71],[wall,z],surface(-.71,4.95)-LEVEL+1.68,-3,55),
    millbasin:sight([wall-2.164,z+.647],[wall-.25,z-.155],top-LEVEL+1.727,27,62),
    millwalk:sight([wall-3.41,z+5.52],[wall-.78,z-.85],surface(5.52,3.41)-LEVEL+1.79,-7,65)
  };
}

