// From capital/: node chunk/audit/wall-layout.mjs [--replay]
// Flat layout only. --replay reads the previous measured footprints without
// regenerating the current world. No model, page or source changes.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {WEST,EAST,CROSS,STATION,RING,AV,ST,DOME,GATE,MASSES} from '../../src/chunk/wall-size.js';
const outFile='research/wall-layout',replay=process.argv.includes('--replay');
const {abs,hypot,round,min,max}=Math;
const n=(x,k=2)=>Number(x.toFixed(k));
const pts=p=>p.map(q=>q.map(t=>n(t,3)));
const delta=([x,y],[u,v])=>hypot(x-u,y-v);
const len=p=>p.slice(1).reduce((s,q,i)=>s+delta(q,p[i]),0);
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const ring=p=>p.map((q,i)=>[q,p[(i+1)%p.length]]);
const area=p=>abs(ring(p).reduce((s,[[x,y],[a,b]])=>s+x*b-a*y,0)/2);
const bounds=p=>[min(...p.map(q=>q[0])),min(...p.map(q=>q[1])),max(...p.map(q=>q[0])),max(...p.map(q=>q[1]))];
const desc=v=>{
  v=[...v].sort((a,b)=>a-b);
  const q=t=>{const i=t*(v.length-1),a=Math.floor(i);return n(v[a]+(v[a+1]-v[a]||0)*(i-a))};
  return {count:v.length,min:q(0),p25:q(.25),median:q(.5),p75:q(.75),max:q(1)};
};
const spread=polys=>{
  const pairs=polys.map(p=>ring(p).map(([[x,y],[a,b]])=>{
    const h=hypot(a-x,b-y),u=(a-x)/h,v=(b-y)/h;
    const [l,t,r,d]=bounds(p.map(([X,Y])=>[X*u+Y*v,-X*v+Y*u]));
    return [max(r-l,d-t),min(r-l,d-t)];
  }).sort((a,b)=>a[0]*a[1]-b[0]*b[1])[0]);
  return {length:desc(pairs.map(q=>q[0])),depth:desc(pairs.map(q=>q[1]))};
};
assert.equal(STATION.u,184);assert.equal(RING.v,-1250);
const extent=[-430,-1900,430,-440],gross=860*1460;
const [left,top,right,bottom]=extent;
const keepChannel=rect(-7.6,-1900,7.6,-656);
const feet=[rect(-415,-1295,-255,-1205),rect(255,-1295,415,-1205)];
const fore=[rect(-330,-643,330,-440)];
const road=(p,width,name='street')=>({p,width,name});
const sliver=(a,b,w)=>{
  const [x,y]=a,[u,v]=b,l=hypot(u-x,v-y),dx=(v-y)*w/(2*l),dy=(x-u)*w/(2*l);
  return [[x+dx,y+dy],[u+dx,v+dy],[u-dx,v-dy],[x-dx,y-dy]];
};
const strips=({p,width})=>p.slice(1).map((q,i)=>sliver(p[i],q,width));
// 1 m raster with sample centres at half-metres. All unions count a shared
// junction only once. Vertically separate highway and rail use their own map.
function mask(polys){
  const data=new Uint8Array(gross);
  for(const p of polys){
    const [,a,,b]=bounds(p);
    for(let y=max(top,Math.floor(a));y<min(bottom,b);y++){
      const cuts=[];
      for(const [[x1,y1],[x2,y2]] of ring(p))
        if((y1>y+.5)!==(y2>y+.5))cuts.push(x1+(y+.5-y1)*(x2-x1)/(y2-y1));
      cuts.sort((a,b)=>a-b);
      for(let i=0;i+1<cuts.length;i+=2){
        const first=max(left,Math.ceil(cuts[i]-.5)),last=min(right,Math.ceil(cuts[i+1]-.5));
        if(last>first)data.fill(1,(y-top)*860+first-left,(y-top)*860+last-left);
      }
    }
  }
  return data;
}
const size=m=>m.reduce((s,x)=>s+x,0);
const lengthCycle=([x,y,l,w])=>rect(x-l/2,y-w/2,x+l/2,y+w/2);
function planStats(q){
  const roads=mask(q.roads.flatMap(strips));
  const open=mask(q.open.map(g=>g.p));
  const raised=mask(q.raised.flatMap(strips));
  const plots=mask(q.plots.map(lengthCycle));
  let o=0,conflicts=0;
  for(let i=0;i<gross;i++)if(open[i]&&!roads[i])o++;
  for(let i=0;i<gross;i++)if(plots[i]&&(open[i]||roads[i]))conflicts++;
  const b=q.plots.filter(p=>p[5]!=='works'&&abs(p[0])>=24&&p[1]<=-648);
  const pct=x=>n(x*100/gross);
  const result={roadM2:size(roads),roadPct:pct(size(roads)),openM2:o,openPct:pct(o),upperProjectionPct:pct(size(raised)),
    blocks:spread(q.blocks),junctionM:desc(q.spacings),widths:[...new Set(q.roads.map(t=>t.width))].sort((a,b)=>a-b)};
  if(b.length)Object.assign(result,{mainPlots:b.length,works:q.plots.filter(p=>p[5]==='works').length,shortSide:desc(b.map(p=>min(p[2],p[3]))),height:[0,125,245].map((a,i)=>desc(b.filter(p=>abs(p[0])>=a&&abs(p[0])<[125,245,430][i]).map(p=>p[4]))),plotRoadOrOpenConflictM2:conflicts});
  return result;
}
// Current survey. Multiple material passes share a single oriented envelope.
async function asIs(){
  if(replay)return JSON.parse(readFileSync(outFile+'.json')).plans[0].plots;
  const {load}=await import('./load.mjs');
  const {world:w}=await load('wall',8);
  const D=w.data,seen=new Map();
  for(const d of w.draws){
    if(!/^wlow/.test(d.mesh)||d.mover||d.tenant)continue;
    const kind=d.mesh.slice(4).replace(/\d.*|^ball.*/g,m=>m.startsWith('ball')?'balls':'');
    if(kind==='far')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const x=D[i],z=D[i+2]-6360,T=round(D[i+3]/(Math.PI/2));
      if(x<left||x>right||z<top||z>bottom||D[i+1]>10.4)continue;
      const b=D[i+4],l=D[i+6],id=x+'/'+z;
      seen.set(id,[n(x),n(z),n(T%2?l:b),n(T%2?b:l),n(D[i+5]),kind.startsWith('works')?'works':kind]);
    }
  }
  assert(seen.size>200);
  return [...seen.values()];
}
const range=(a,b,step,f)=>Array.from({length:1+Math.round((b-a)/step)},(_,i)=>f(a+i*step));
const elevated=[
  road(range(-1900,-440,5,y=>[WEST.u(y),y]),25.2,'express'),
  road(range(-1900,-440,5,y=>[EAST.u(y),y]),10.4,'rail'),
  road([[0,-1900],[0,-470]],10.4,'rail'),
  road(range(-430,430,5,x=>[x,CROSS.v(x)]),12.4,'canyon'),
  ...[-1,1].map(e=>road(range(-1182,-1004,2,y=>{const t=min(1,(-1004-y)/62);return [-184+e*(8.4+8.5*t*t*(3-2*t)),y]}),7.8,'slip'))
];
const returnTurn=e=>[[59*e,-648],[59*e,-575.4],[324*e,-575.4],[324*e,-550.6],[59*e,-550.6],[59*e,-508.6],[5*e,-508.6],[5*e,-440]];
const supply=[road([...returnTurn(-1).reverse(),...returnTurn(1)],7.4,'supply')];
const original={name:'Garrison · current',roads:[...supply],plots:await asIs(),blocks:[],open:[],raised:elevated,spacings:[]};
const oldY=[-1890,-1710,-1572,-1444,-1314,-1186,-1026,-898,-770,-648],oldX=[24,128,240,336,416];
for(const s of [-1,1]){
  for(const v of oldY)original.roads.push(road([[s*24,v],[s*412,v]],9));
  for(let i=0;i<4;i++)for(let j=1;j<oldY.length;j++){
    const x=oldX[i],u=oldX[i+1],y=oldY[j-1],v=oldY[j];
    if(y===-1314&&x===336)continue;
    original.roads.push(road([[s*x,y],[s*x,v]],9));
    original.spacings.push(v-y);
    original.blocks.push(rect(s*(x+5),y+5,s*(u-5),v-5));
  }
}

// Independent zoning interpretation from HK Planning Department R/S/TY/29.
// H-1 1086 × 1536 render, 800 m bar between x = 348 and 738. H-2 used
// for the two southern cross-sections. Pixel anchors are given for checking.
const hk=([x,y])=>[left+(x-325)*800/390,top+(y-484)*800/390];
const reference={name:'Tsing Yi · H-1',roads:[],plots:[],blocks:[],open:[],raised:[],spacings:[],zones:[]};
const zone=(type,p)=>reference.zones.push({type,p:p.map(hk)});
const rx=(w,p,upper=false)=>reference[upper?'raised':'roads'].push(road(p.map(hk),w));
const head=[[385,464],[376,531],[370,585],[373,619],[387,664],[426,758],[439,769]];
const main=[[548,454],[505,540],[487,571],[459,644],[449,682],[439,735],[439,769],[443,892],[440,918],[429,942],[416,959],[395,979],[343,1013],[308,1033]];
const port=[[594,435],[567,548],[568,642],[565,689],[591,753],[622,844],[634,912],[668,1008],[687,1077]];
const ko=[[634,912],[433,1094]],spur=[[343,1013],[407,1088],[433,1094],[532,1098],[687,1086],[767,1144]];
rx(28,main.slice(0,7));rx(22,main.slice(6));rx(32,port);
rx(26,ko);rx(22,spur);rx(13,[[532,1098],[537,1181]]);
rx(20,[[415,470],[411,511],[433,536],[478,555],[487,571]]);
rx(36,[[290,607],[377,739],[443,827],[503,884],[609,964],[805,1123]],true);
rx(14,[[489,875],[514,918],[524,999],[541,1032],[578,1049],[622,1044],[650,1018],[654,963],[639,935],[540,886],[460,830]],true);
zone('slope',[[289,448],[385,448],...head,[443,892],[440,918],[429,942],[416,959],[395,979],[343,1013],[298,1033]]);
zone('terminal',[...port,[767,1144],[799,410]]);
zone('depot',[[300,1039],[343,1013],[407,1088],[433,1094],[472,1100],[478,1193],[302,1204]]);
zone('water',[[288,1207],[538,1188],[555,1188],[556,1115],[665,1108],[670,1181],[767,1176],[790,1270],[288,1270]]);
zone('civic',[[350,1009],[427,954],[478,1032],[426,1078],[408,1083]]);
zone('yard',[[436,1097],[631,922],[685,1080]]);
zone('yard',[[450,716],[516,719],[509,785],[446,772]]);
zone('open',[[453,687],[546,692],[565,709],[577,734],[489,734],[489,722],[450,715]]);
zone('stack',[[453,878],[471,878],[486,884],[479,965],[461,983],[430,949],[446,929]]);
reference.open=reference.zones.filter(z=>z.type==='open');
// Four near-complete zones bounded by roads and port frontage in H-1.
// Measure developable extents, leaving real road envelopes outside.
reference.blocks=[
 [[410,484],[398,524],[379,578],[381,614],[407,676],[435,724],[449,658],[476,583],[478,563],[429,541],[417,531]],
 [[454,686],[472,632],[506,552],[548,466],[572,459],[577,480],[560,557],[561,660],[546,692]],
 [[449,716],[490,723],[490,734],[578,734],[597,780],[618,849],[621,891],[610,924],[480,1029],[429,951],[444,926],[448,897]],
 [[450,1097],[620,935],[639,932],[651,954],[674,1059],[669,1080]]
].map(p=>p.map(hk));
// Selected junction intervals (road / grade arm or branch) only.
reference.samples=[main.slice(2,13),ko,spur.slice(2,4),spur.slice(3,5),port.slice(3,7),port.slice(6)];
reference.spacings=reference.samples.map(p=>len(p.map(hk)));
reference.fronts=[[[450,716],[490,723]],[[550,1114],[665,1108]],[[475,1104],[526,1102]],[[515,734],[578,734]]].map(p=>n(len(p.map(hk))));

// Grade access is split from the two railways and the high road. Preserve
// the existing protected pier gaps on trunk crossings. A local lane that ends
// at a viaduct joins the parallel street on the inner side.
const common=original.plots.filter(t=>t[1]>-648&&abs(t[0])>338&&t[1]-t[3]/2>=-640);
const routeA=[[166,-1060],[109,-1060],[109,-898],[86,-770],[59,-648]];
const routeB=[[166,-1060],[128,-1060],[128,-898],[128,-770],[59,-648]];
const fixed=[
  ...feet,...fore,rect(-24,-1900,24,-650),rect(165,-1169,203,-1043),
  rect(-208,-1186,-160,-1004),rect(-430,-1046,430,-1010),
  ...elevated.slice(0,2).flatMap(t=>strips({...t,width:t.width+10}))
];
function layout(A){
  const q={name:A?'A · Station exchange':'B · Canal works',roads:[...supply],plots:[...common],blocks:[],open:[],raised:elevated,
    spacings:[],bridges:[],jobs:[],approach:A?routeA:routeB};
  const plant=(x0,y0,x1,y1,name)=>q.open.push({name,p:rect(x0,y0,x1,y1)});
  const add=(p,w,kind='street')=>q.roads.push(road(p,w,kind));
  // Crossing of the channel at +6.4 m. The existing low bank lanes pass
  // below. Keep the full bridge reservation clear of structures.
  for(const v of A?[-1106]:[-1572,-846]){
    const x=A?109:128;
    const p=[[-x,v],[-14,v],[14,v],[x,v]];
    q.bridges.push({p,width:A?10:12,rise:6.4,gradePct:n(640/(x-14))});
    add(p,A?10:12,'bridge');
    assert(min(...range(-1860,-664,52,z=>abs(z-v)))>=16);
  }
  // Arrival court and station lift mouths. Preserve the east and west slip.
  const hub=A?109:128;
  add([[hub,-1060],[166,-1060]],14);
  add([[hub,-1152],[166,-1152]],10);
  add([[163,-1060],[163,-1152]],6);
  plant(hub+(A?12:10),-1147,160,-1067,'Station square');
  plant(-158,-1163,-hub-(A?12:10),-1052,'Drivers’ court');
  if(A){
    plant(-402,-1180,-267,-1060,'Ring forum');
    plant(253,-1435,408,-1321,'Drill green');
    plant(36,-1566,88,-1456,'Filter beds');
    plant(35,-886,72,-786,'Ramp garden');
    plant(-81,-1699,-35,-1561,'Windbreak');
  }else{
    for(const s of [-1,1]){
      plant(s*37,-1510,s*115,-1329,'Reed terrace');
      plant(s*37,-1850,s*97,-1725,'Waterworks reserve');
      plant(s*36,-1000,s*106,-904,'Shift garden');
    }
    plant(253,-1174,407,-1055,'Market common');
    plant(-409,-1432,-302,-1328,'Castings yard');
  }
  const plots=[];
  for(const s of [-1,1]){
    let rimIndex;
    const bank=A?(s<0?[ -1890,-1710,-1444,-1314,-1186,-1026,-898,-770,-648 ]
                         :[-1890,-1710,-1572,-1444,-1314,-1186,-1026,-898,-648])
                :(s<0?[-1890,-1710,-1314,-1186,-1026,-770,-648]
                     :[-1890,-1710,-1314,-1186,-1026,-898,-770,-648]);
    // Quay, freight route, outer receiving street, rim. A different block
    // cut on each bank keeps the ring, tall quays and ramp node distinct.
    const u=(k,v)=>{
      if(k===0)return 26;
      if(k===1){
        if(v>=-770)return 59+((A?86:128)-59)*(-648-v)/122;
        if(v>=-898&&A)return 86+23*(-770-v)/128;
        if(v>=-1314)return hub;
        return A?(s<0?94:116):(v<-1710?105:128);
      }
      if(k===2){
        if(v>=-1026)return {'-1026':236,'-898':260,'-770':342,'-648':405}[v];
        if(v>=-1314)return 236;
        return A?(v>=-1572?237:219):v<-1710?311:272;
      }
      return 414;
    };
    const U=(k,v)=>s*u(k,v);
    const sides=[A?10:16,A?22:18,A?14:22,10];
    const wide=v=>v===-1026?9:v===-1186?10:v===-648?16:(A?(v===-1710?18:10):(v===-1710?22:10));

    for(const v of bank){
      // No at-grade cross street beneath the outer canyon piers.
      if(v===-1710){
        // Taper to the original pier opening under the low railway / road.
        const w=wide(v);
        add([[s*26,v],[s*153,v]],w);
        add([[s*153,v],[s*215,v]],10);
        add([[s*215,v],[s*414,v]],w);
      } else add([[s*26,v],[s*(v===-1026?236:414),v]],wide(v));
    }
    // The west rim road in B rejoins the receiving street east of the viaduct gap.
    if(!A&&s===-1)add([[-414,-898],[-260,-898]],10);
    for(let j=1;j<bank.length;j++){
      const lo=bank[j-1],hi=bank[j],mid=(lo+hi)/2;
      for(let k=0;k<4;k++){
        if(k===3&&(lo===-1314||lo>=-898))continue;
        const breaks=[lo,...[-898,-770].filter(v=>v>lo&&v<hi),hi];
        const trace=breaks.filter(v=>k!==3||v<=-898).map(v=>[U(k,v),v]);
        add(trace,sides[k]);
        if(k===3&&lo===-1026)q.spacings.push(q.spacings.splice(rimIndex,1)[0]+n(len(trace)));
        else if(!A&&s===-1&&k===2&&lo===-1026){
          q.spacings.push(n(delta(trace[0],trace[1])),n(delta(trace[1],trace[2])));
        }else{
          if(k===3&&hi===-1026)rimIndex=q.spacings.length;
          q.spacings.push(n(len(trace)));
        }
        if(k===3||k===2&&lo===-1314)continue;
        let p=[];
        for(const v of breaks){
          const x=U(k,v)+s*(sides[k]/2+1);
          const y=U(k+1,v)-s*(sides[k+1]/2+1);
          const t=v===lo?lo+wide(lo)/2+1:v===hi?hi-wide(hi)/2-1:v;
          if((y-x)*s<0)continue;
          p.push([[x,t],[y,t]]);
        }
        if(p.length<2)continue;
        p=[...p.map(t=>t[0]),...p.map(t=>t[1]).reverse()];
        const isOpen=q.open.some(g=>g.p.some(([x,z])=>abs(x)>=u(k,lo)&&abs(x)<=u(k+1,lo)&&Math.sign(x)===s&&z>=lo&&z<=hi));
        const district=mid<-1640?(s>0?'Power store':'Recovery'):mid<-1314?(s>0?'Crew housing':'Cold stores'):mid<-1026?(s>0?'Station':'Dispatch'):mid<-850?(s>0?'Parcel hall':'Machining'):'Ramp service';
        const h=A?[13,38,108]:[9,52,142];
        const jobs={district,h:h[k],k,side:s};
        // Service passages inside selected blocks stop short of both rail lines.
        if(k===0&&hi<=-770&&!isOpen&&hi-lo>122&&!q.bridges.some(t=>abs(t.p[0][1]-mid)<34)){
          const a=(u(k,lo)+u(k,hi))/2,b=(u(k+1,lo)+u(k+1,hi))/2;
          add([[s*a,mid],[s*b,mid]],6,'lane');
        }
        q.blocks.push(pts(p));q.jobs.push(jobs);
        plots.push({p,jobs});
      }
    }
  }
  // Sites inside the street blocks are found from free ground. An occupied
  // strip is measured as one envelope, never as a pile of near-identical props.
  const blocked=mask([...fixed,...q.roads.flatMap(t=>strips({...t,width:t.width+5})),...q.open.map(t=>t.p)]);

  let seed=A?134:307;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const free=(l,t,w,d)=>{
    for(let y=t;y<t+d;y++){
      const i=(y-top)*860+l-left;
      if(blocked.subarray(i,i+w).includes(1))return false;
    }
    return true;
  };
  const occupy=(l,t,w,d)=>{
    for(let y=t-3;y<t+d+3;y++){
      const i=(y-top)*860+l-left;
      blocked.fill(1,i-3,i+w+3);
    }
  };
  for(const {p,jobs:{district,h,k,side}} of plots){
    const [x0,y0,x1,y1]=bounds(p).map(round);
    const mix=k===0?'small':district==='Crew housing'||district==='Station'?'mixed':'depot';
    const types=mix==='depot'?(A?[[68,117],[48,75],[31,44],[21,25],[12,19]]:[[76,144],[61,102],[36,66],[24,33],[14,23]]):
      mix==='mixed'?[[54,41],[27,52],[24,25],[16,18]]:(A?[[27,33],[17,25],[15,14],[9,16]]:[[36,54],[27,36],[18,25],[12,20]]);
    for(const [w,d] of types){
      if(w>x1-x0||d>y1-y0)continue;
      const r=Math.ceil(2+rng()*2);
      for(let y=y0+round(rng()*4);y<=y1-d;y+=r){
        for(let x=x0+round(rng()*4);x<=x1-w;x+=r){
          if(!free(x,y,w,d))continue;
          const corners=rect(x,y,x+w,y+d);
          if(!corners.every(([a,b])=>{
            let hit=false;
            for(const [[X,Y],[U,V]] of ring(p))if((Y>b)!==(V>b)&&a<X+(U-X)*(b-Y)/(V-Y))hit=!hit;
            return hit;
          }))continue;
          const H=k===0?max(5,round(h*(.5+rng()*.75))):round(h*min(1,w/45)*(.62+rng()*.49));
          q.plots.push([x+w/2,y+d/2,w,d,H,district]);
          occupy(x,y,w,d);
        }
      }
    }
  }

  return q;
}

// Through route in u,v,rise above datum. The line through the W2 centre
// represents vertical travel. Cargo stops at handover, only the bot goes on.
const lower=[[-220,-100,70],[-220,-43,70],[-262,-43,70],[-262,-30,70]];
const upper=[[-262,-30,320],[-262,-18,320],[-248,-18,320],[-248,-19.5,320],[-7,-19.5,320],[-7,-7.6,320],[54,-7.6,320],[54,-19.5,320],[350,-19.5,320],[350,-66,320]];
const bot=[[350,-87,320],[365,-87,320],[365,-93.96,320],[380,-93.96,320],[380,-85.96,320],[380,-82.22,320],[380,-80.83,320],[377.99,-80.27,320],[377.99,-76.246,320],[380,-75.881,320]];
const arm=e=>[[e*59,-648,.14],[e*59,-590,.14],[e*59,-575.4,.4],[e*66,-575.4,.64],[e*306,-575.4,36.14],[e*324,-575.4,36.12],[e*324,-550.6,36.12],[e*306,-550.6,36.14],[e*66,-550.6,70.14],[e*59,-550.6,70.12],[e*59,-508.6,70.12],[e*5,-508.6,70.12],[e*5,-440,70.12],[e*5,-100,70]];
function transfer(q){
  const depart=[[174.9,-1060,10.5],[168.4,-1060,10.5],[168.4,-1060,.14],...q.approach.map(p=>[...p,.14])];
  const out=[...depart,...arm(1).slice(1),...lower,...upper];
  const back=[...upper.toReversed(),...lower.toReversed(),...arm(-1).reverse(),...depart.toReversed()];
  const length=pts=>n(pts.slice(1).reduce((s,a,i)=>s+hypot(...a.map((v,k)=>v-pts[i][k])),0));
  return {out,back,botSpur:bot,stationToToe:length(depart),outM:length(out),backM:length(back),
    botExtraM:n(2*length([out.at(-1),...bot])),verticalM:520.72};
}
const plans=[original,reference,layout(true),layout(false)];
const piers=[...feet,rect(-11.2,-656.8,11.2,-653.2),...[-9.4,9.4].map(x=>rect(x-3.2,-644,x+3.2,-636)),rect(166.2,-1166,201.8,-1046),
  ...CROSS.piers.flatMap(x=>[-9.4,9.4].map(y=>rect(x-4,CROSS.v(x)+y-3.2,x+4,CROSS.v(x)+y+3.2))),
  ...range(-1860,-664,52,v=>[-9.4,9.4].map(x=>rect(x-3.2,v-4,x+3.2,v+4))).flat()];
const structure=mask(piers);
for(const q of plans){
  q.metrics=planStats(q);
  if(q.approach){
    const m=mask(q.roads.flatMap(strips));
    q.metrics.fixedConflictM2=structure.reduce((s,t,i)=>s+m[i]*t,0);
    assert.equal(q.metrics.fixedConflictM2,0);
    assert.equal(q.metrics.plotRoadOrOpenConflictM2,0);
    const yards=mask(q.open.map(g=>g.p));
    q.metrics.yardRoadConflictM2=yards.reduce((s,t,i)=>s+t*m[i],0);
    assert.equal(q.metrics.yardRoadConflictM2,0);
    q.transfer=transfer(q);
    const groundTrip=[[...q.approach,...returnTurn(1).slice(1)],[...returnTurn(-1).reverse(),...q.approach.toReversed()]];
    // Compare each centreline segment to actual reserved road rectangles.
    // The ground link between toes must use the narrow opening at v -648.
    let samples=0;
    for(const ground of groundTrip)for(let i=1;i<ground.length;i++){
      const p=ground[i-1],q1=ground[i],steps=Math.ceil(delta(p,q1));
      for(let j=0;j<=steps;j++){
        const [x,y]=p.map((v,k)=>v+(q1[k]-v)*j/steps);
        assert(q.roads.some(t=>t.p.slice(1).some(([u,v],i)=>{
          const [x0,y0]=t.p[i],a=x-x0,b=y-y0,d=u-x0,e=v-y0,r=hypot(d,e),along=(a*d+b*e)/r;
          return along>=-1e-6&&along<=r+1e-6&&abs(a*e-b*d)/r<=t.width/2;
        })),q.name+' disconnected '+[x,y]);
        samples++;
      }
    }
    q.metrics.approachSamples=samples;
    const sites=q.plots.filter(p=>p[1]<-648).map(lengthCycle);
    assert.equal(size(mask(sites)),sites.reduce((s,p)=>s+area(p),0),'Overlapping site envelopes');
    console.log(q.name,q.metrics.approachSamples,q.transfer.outM,q.transfer.backM,q.transfer.botExtraM);
  }
  console.log(q.name,q.metrics.roadPct,q.metrics.openPct,q.metrics.mainPlots??'zoning study');
}
writeFileSync(outFile+'.json',JSON.stringify({extent,gross,plotFields:['u','v','width','depth','height','group'],routeFields:['u','v','rise'],plans},(k,v)=>typeof v==='number'?n(v,4):v)+'\n');

// One metric projection in the four main panels. Context and transfer
// diagrams below have independent scales.
const W=3630,H=2990,ink='#102939',muted='#4A626D',teal='#006B65',paper='#FCFBF7',red='#B73414',amber='#FFD374',blue='#126C94';
const out=[],add=p=>out.push(p);
add(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
const title=(x,y,t,px=25,c=ink,w=500,a='start',style='')=>add(`<text x="${x}" y="${y}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="${px}" font-weight="${w}" text-anchor="${a}" fill="${c}" ${style}>${String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`);
const joined=p=>p.map(([a,b])=>n(a)+','+n(b)).join(' ');
const poly=(p,fill,c='none',w=1,s='')=>add(`<polygon points="${joined(p)}" fill="${fill}" stroke="${c}" stroke-width="${w}" ${s}/>`);
const box=(x,y,w,h,...etc)=>poly(rect(x,y,x+w,y+h),...etc);
const line=(p,c,w,d='',s='')=>add(`<polyline points="${joined(p)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-dasharray="${d||'none'}" ${s}/>`);
const dot=(x,y,r,c,b='none',w=1)=>add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${w}"/>`);
const clip=(id,x,y,w,h)=>add(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`);
const tag=(x,y,name,fill=ink,sz=23,c=paper)=>{
  const w=name.length*sz*.54+23;
  box(x-w/2,y-sz*.72,w,sz*1.45,fill);
  title(x,y+sz*.35,name,sz,c,650,'middle');
};
const heightColors=['#AEC3C7','#7599A6','#39657F','#153A5C'];
const shade=h=>heightColors[h<15?0:h<40?1:h<96?2:3];
const space='#A8CDB2',base='#EDECE4',asphalt='#B2ABA1';
const side=(x,y,l)=>{box(x,y,l,8,ink);box(x+l/2,y+2,l/2-2,4,paper)};
box(0,0,W,H,paper);
title(58,61,'PLAN STUDY    /    GARRISON WALL    •    02',30,teal,700);
title(54,143,'How a valley supplies the airfield',79,ink,700);
title(W-60,77,'860 × 1,460 m    /    125.56 ha each',42,ink,700,'end');
title(W-60,133,'Same scale   •   North up   •   Heights above local ground',31,muted,500,'end');
const Y=270,X=i=>56+886*i;
const heads=['Valley floor','Tsing Yi South','Station exchange','Canal works'];
const keys=['01   /   CURRENT','02   /   HONG KONG','A   /   ONE BRIDGE','B   /   TWO BRIDGES'];
const fixedLanding=[[-150,-538,-52,-441],[52,-538,150,-441],[-52,-512,52,-441],[-330,-528,-164,-440],[164,-534,330,-440]];
function draw(q,i){
  const x=X(i),pt=([u,v])=>[x+430+u,Y+1900+v],loc=(a,b)=>pt(hk([a,b]));
  const fill=(p,...r)=>poly(p.map(pt),...r),trace=(p,...r)=>line(p.map(pt),...r);
  title(x,236,heads[i],45,ink,700);
  title(x+856,235,keys[i],23,teal,700,'end');
  clip('view'+i,x,Y,860,1460);
  box(x,Y,860,1460,base);
  if(i===1){
    const cols={slope:'#D6DFCA',terminal:'#C0CFDA',depot:'#C4B49D',water:'#C7E2E5',yard:'#E3D3B6',stack:'#1A4565',civic:'#D6B99E',open:space};
    for(const z of q.zones)fill(z.p,cols[z.type]);
    for(const p of q.blocks)fill(p,'none',muted,2,'stroke-dasharray="8 5"');
    for(const t of q.roads)trace(t.p,asphalt,t.width);
    for(const b of [[487,571],[565,689],[634,912],[433,1094],[687,1077]])dot(...loc(...b),13,base,asphalt,8);
    for(const t of q.raised){trace(t.p,paper,t.width+4);trace(t.p,'#6B7479',t.width);trace(t.p,paper,2,'10 7')}
    for(const [u,v,t] of [[441,582,'Yards'],[620,671,'Terminal 9'],[554,809,'Logistics'],[389,852,'Hillside'],[396,1026,'Treatment'],[553,1064,'Storage'],[404,1140,'Fuel depot'],[597,1154,'Harbour']])tag(...loc(u,v),t,ink,22);
    const [cx,cy]=loc(465,942);
    line([[cx,cy],[cx+90,cy+55],[cx+179,cy+55]],red,3.5);
    dot(cx,cy,8,amber,red,3);tag(cx+237,cy+55,'Interlink 154 m',red,22);
    tag(...loc(529,707),'Open reserve',teal,19);
    title(x+548,Y+1249,'Tsing Sheung Rd',21,ink,700,'middle',`transform="rotate(-3 ${x+548} ${Y+1249})"`);
  }else{
    for(const [j,p] of q.blocks.entries())fill(p,q.jobs&&q.jobs[j].k===2?'#DFE3DF':'#F6F3E9','#C2C8C4',1.1);
    for(const p of q.open)fill(p.p,space,'#58967A',1.4);
    for(const t of q.roads)trace(t.p,asphalt,t.width);
    for(const b of q.plots)fill(lengthCycle(b),b[5]==='works'?'#C4CBC7':shade(b[4]));
    fill(keepChannel,'#408597');
    for(const p of fixedLanding)fill(rect(...p),'#667D87');
    for(const s of [-1,1])for(const v of [-575.4,-550.6])trace([[s*59,v],[s*324,v]],'#7A898F',22.8);
    for(const p of feet)fill(p,'#283844');
    fill(rect(-255,-1295,255,-1205),'#6D797B','none',0,'opacity=".11"');
    for(const v of [-1295,-1205])trace([[-255,v],[255,v]],ink,2,'9 5');
    for(const t of q.raised){
      const r=t.name==='rail';
      trace(t.p,paper,t.width+3);trace(t.p,r?'#855732':'#596576',t.width);
      trace(t.p,r?'#EFD5AB':paper,r?2.4:2,r?'3 6':'11 9');
    }
    fill(rect(166,-1166,202,-1046),'#9E6134',paper,2);
    for(const p of CROSS.piers)dot(...pt([p,CROSS.v(p)]),4,ink);
    for(const t of q.bridges??[]){trace(t.p,paper,t.width+4);trace(t.p,teal,t.width)}
    for(const s of [-1,1]){
      const path=returnTurn(s);
      trace(path,paper,8);trace(path,s===1?red:blue,5,s===1?'':'8 4');
      dot(...pt(path.at(-1)),5,s===1?red:blue);
    }
    if(q.approach){
      trace(q.approach,paper,10);trace(q.approach,red,6);
      trace([[59,-648],[-59,-648]],blue,5,'8 4');
      dot(...pt([166,-1060]),8,amber,red,3);
    }
    tag(...pt([-335,-1250]),'Ring',ink,24);
    tag(...pt([305,-1106]),i===3?'Market':'Station',i===3?teal:ink,22);
    if(i===3)tag(...pt([100,-1112]),'Rail',ink,20);
    if(i===0)tag(...pt([-277,-966]),'Slips',ink,22);
    for(const [u,v,t] of (i===0?[[285,-1770,'Rim towers'],[-290,-1500,'Works'],[-100,-1335,'Channel']]:
      [[-294,-1800,'Recovery'],[288,-1812,'Power'],[-286,-1506,'Cold stores'],[318,-1506,'Quarters'],[-301,-1115,i===2?'Forum':'Dispatch'],[-225,-914,'Machining'],[260,-968,'Parcels'],[-173,-699,'Ramp crews']]))
      tag(...pt([u,v]),t,t==='Forum'?teal:ink,21);
    if(i===2)tag(...pt([330,-1377]),'Drill green',teal,21);
    if(i===3)tag(...pt([0,-1383]),'Reed terraces',teal,21);
    tag(...pt([-230,-487]),'Terrace +86',ink,22);
    tag(...pt([240,-487]),'Terrace +60',ink,22);
    tag(...pt([0,-479]),'Hangar',ink,17);
    if(i===0)tag(...pt([293,-1054]),'Road +52',ink,19);
  }
  box(x+12,Y+12,239,69,paper);
  side(x+30,Y+56,200);title(x+30,Y+45,'0',19,ink,700);title(x+232,Y+45,'200 m',20,ink,700,'end');
  dot(x+819,Y+48,30,paper);
  poly([[x+819,Y+25],[x+806,Y+64],[x+819,Y+55],[x+832,Y+64]],ink);
  add('</g>');
  box(x,Y,860,1460,'none','#C3C9CA',1.4);
}
plans.forEach(draw);

// Comparative panel measures. Keep zones and building envelopes distinct.
for(const [i,q] of plans.entries()){
  const x=X(i),m=q.metrics;
  const data=[
    ['Block L × D',round(m.blocks.length.median)+' × '+round(m.blocks.depth.median)+' m'],
    ['Junction spacing',round(m.junctionM.median)+' m'],
    ['Road  /  open reserve',n(m.roadPct,1)+'%   /   '+n(m.openPct,1)+'%'],
    [i===1?'Site frontage':'Plot short side',i===1?'83–236 m':n(m.shortSide.median,1)+' m'],
    [i===1?'Height reference':'Bank → middle → rim',i===1?'Interlink 154 m':m.height.map(h=>round(h.median)).join('  →  ')+' m']
  ];
  for(const [k,[name,v]] of data.entries()){
    const y=1777+41*k;
    title(x+4,y,name,27,muted);title(x+852,y,v,28,ink,650,'end');
    box(x,y+11,860,1,'#CFD6D5');
  }
}
const legend=[[heightColors[0],'Under 15 m'],[heightColors[1],'15–39 m'],[heightColors[2],'40–95 m'],[heightColors[3],'96 m +'],['#C4CBC7','Service yard'],[space,'Open reserve'],[asphalt,'Street'],['#596576','Upper road'],['#855732','Rail'],[teal,'Bridge'],[red,'Outbound'],[blue,'Return']];
let LX=58;
for(const [color,t] of legend){
  box(LX,1999,44,26,color);title(LX+60,2024,t,27,ink,550);
  LX+=142+t.length*18.9;
}
title(58,2081,'Medians in metres. The reference shows land-use zones and selected frontages. Valley plots are building envelopes. Upper routes overlap the ground.',28,muted,500);
box(58,2111,3513,2,'#A6B2B3');
title(58,2175,'What stays',40,ink,700);
const small=([x,y])=>[451+x*.222,2211+(y+1900)*.222];
const mini=(p,...args)=>poly(p.map(small),...args);
for(const t of MASSES)mini(rect(t.u0,t.v0,t.u1,t.v1),'#90AAB4');
mini(rect(...extent),'#DDECE4',teal,3);
mini(rect(-415,-1295,415,-1205),'#495D6B');
mini(rect(-900,-290,900,0),ink);
mini(rect(-74,-440,74,-230),'#596576');
mini(rect(-840,-172.4,840,-127.6),paper);
for(const s of [-1,1])line(returnTurn(s).map(small),s>0?red:blue,3);
for(const t of elevated)line(t.p.map(small),'#855732',2);
for(let i=1;i<AV.length;i++)for(let j=1;j<ST.length;j++){
  const X=AV[i-1],Y=ST[j-1];
  if(X>=DOME.u0&&X<DOME.u1&&Y>=DOME.v0&&Y<DOME.v1)continue;
  if(X>=GATE.u0&&X<GATE.u1&&Y===GATE.v0)continue;
  mini(rect(X+10,Y+10,AV[i]-10,ST[j]-10),'#BBC7CA');
}
mini(rect(GATE.u0,GATE.v0,GATE.u1,GATE.v1),ink);
dot(...small([DOME.u,DOME.v]),DOME.r*.222,teal);
for(const [p,word,x0,dy] of [[[0,-1250],'Ring',770,0],[[-335,-1510],'Rims',121,0],[[740,-200],'Wall',770,15],[[-596,670],'Dome',108,6],[[0,765],'Gate pyramid',761,35]]){
  const [u,v]=small(p);line([[u,v],[x0,v+dy]],paper,6);line([[u,v],[x0,v+dy]],ink,1.6);dot(u,v,4,ink);
  title(x0,v+dy-11,word,23,ink,650,'middle');
}
tag(...small([0,-1700]),'Plan area',teal,20);
side(63,2927,111);title(64,2918,'500 m',21,ink,650);
title(450,2961,'Wall 1,800 m   •   Front 57 cells',24,muted,550,'middle');
box(899,2153,1.5,781,'#B5C4C5');
title(960,2175,'A + B    /    West freight lift W2',40,ink,700);
title(2270,2174,'Plan at each level',24,muted,600,'end');
const baseX=980,step=1.82;
function level(y,i){
  const pt=([x,v])=>[baseX+(x+296)*step,y+(v+189)*step];
  const F=(x,y,a,b,...r)=>poly(rect(x,y,a,b).map(pt),...r);
  const L=(p,...r)=>line(p.map(pt),...r);
  F(-296,-189,405,2,'#E7EAE7');
  const point=(x,v)=>dot(...pt([x,v]),8,amber,red,3);
  if(i===0){
    F(-296,-189,405,-30,'#CDD9DA');
    F(-296,-108,350,-92,'#9AA9AD');
    for(const x of [-42,42])for(const [u,v] of [[-151,-109],[-91,-49]])F(x-3,u,x+3,v,ink);
    F(-232,-184,-208,-30,'#9AA9AD');
    F(-11,-189,11,-62,'#9AA9AD');
    const p=[[5,-189],[5,-100],...lower];
    L(p,red,7);
    L([[-5,-189],[-5,-105],[-225,-105],[-225,-48],[-267,-48],[-267,-30]],blue,4,'9 4');
    point(-262,-43);
    title(...pt([-280,-151]),'+70 m',30,ink,700);
    title(...pt([-192,-119]),'Armory',23,ink,600);
    title(...pt([21,-161]),'From hangar',23,ink,600);
    tag(...pt([144,-70]),'Keep work pits clear',ink,21);
    title(...pt([-245,-15]),'Lower queue',22,ink,600);
  }else{
    F(-296,-172,405,-128,'#9AA9AD');
    L([[-296,-150],[405,-150]],paper,3,'14 7');
    L([[-296,-104],[405,-104]],'#B18738',3,'17 7');
    F(-296,-18.6,405,-13.8,'#A2AFB0');
    for(const u of [24,385])F(u-17,-34.7,u+17,-13.3,'#819199');
    for(const u of [-30,296])F(u-11,-14.5,u+11,2,ink);
    L(upper,red,7);L(upper.map(([x,v])=>[x-2.5,v-3.4]),blue,4,'9 4');
    L([upper.at(-1),...bot],teal,5);
    point(-262,-18);point(350,-66);point(380,-76);
    title(...pt([-280,-156]),'+320 m',30,ink,700);
    title(...pt([35,-131]),'Runway',24,ink,600);
    title(...pt([190,-76]),'Dispatch',22,ink,600);
    L([[251,-79],[346,-79],[376,-76]],ink,1.5);
    title(...pt([-220,-48]),'Covered trench',23,ink,600);
    title(...pt([56,-49]),'Past hatch',22,ink,600);
  }
  F(-267,-34,-257,-26,amber,red,3);
}
level(2220,0);level(2591,1);
side(1974,2524,182);title(1974,2508,'100 m',23,ink,650);
title(963,2970,'Parallel lines show travel direction. Use the same controlled lane in reverse.',24,muted,500);
box(2305,2153,1.5,781,'#B5C4C5');
title(2366,2175,'Hand-off and return',40,ink,700);
const textRows=[
  ['01','Station    /    +10.5 → 0 m','Open the south lift house. Move cases to a short cart.','Separate the platform queue from the crew entrance.'],
  ['02','Switchbacks    /    0 → +36 → +70 m','Use the east ramp up, then the hangar’s centre lane.','Return down the west ramp and cross at the channel head.'],
  ['03','Armory    /    +70 → +320 m','Turn west at the main aisle. Use door 01 to reach W2.','Keep loads off the upper road and the opposite sill closed.'],
  ['04','Dispatch    /    +320 m','Cover the trench, pass the closed hatch and stop at the bay.','Only the bot reaches the desk. Reverse after the lane clears.']
];
for(let i=0;i<4;i++){
  const [id,t,u,v]=textRows[i],y=2254+i*183;
  title(2368,y,id,32,teal,700);title(2446,y,t,32,ink,700);
  title(2446,y+48,u,29,ink);title(2446,y+92,v,29,ink);
}
title(2366,2970,'Proposed paths only. Both lifts and all crossings need physical checks.',26,red,650);
add('</svg>');
execFileSync('rsvg-convert',['-f','png','-o',outFile+'.png'],{input:out.join('\n'),maxBuffer:4e6});


// Equal-scale details for side-by-side review. Never include a source map.
if(process.argv.includes('--pairs')){
  const {mkdirSync}=await import('node:fs');
  for(const [id,idx] of [['exchange',2],['canal',3]]){
    for(const [folder,i] of [['before',0],['after',idx]]){
      const dir='/tmp/astra-b9/wall/'+folder;
      mkdirSync(dir,{recursive:true});
      const start=`<svg xmlns="http://www.w3.org/2000/svg" width="860" height="820" viewBox="${X(i)} ${Y+490} 860 820">`;
      const frame=[start,...out.slice(1)].join('\n');
      execFileSync('rsvg-convert',['-f','png','-o',dir+'/'+id+'.png'],{input:frame});
    }
  }
}
