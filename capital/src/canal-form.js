// The street edge is edge zero. Cut convex volumes in that coordinate system,
// retaining the oblique party lines even when the upper floors pull back.
import {area,cut,edges,inset,middle,nearEdge} from './fabric.js';
import {occupy} from './canal-tenants.js';
import {shops,shopId} from './canal-signs.js';

const viable=p=>p.length>=3 && area(p)>8;
const axis=(p,e,d,sign=1)=>cut(p,e.a[0]+d*e.in[0],e.a[1]+d*e.in[1],sign*e.in[0],sign*e.in[1]);
const projected=(p,e)=>Math.max(...p.map(([x,z])=>(x-e.a[0])*e.in[0]+(z-e.a[1])*e.in[1]));
const publicEdge=(p,e)=>edges(p).reduce((best,q)=>{
  const score=q.l+1000*(q.in[0]*e.in[0]+q.in[1]*e.in[1]);
  return score>best.score?{...q,score}:best;
},{score:-Infinity});
const hues=[[.51,.39,.30],[.38,.385,.36],[.56,.49,.39],[.32,.38,.37],[.41,.315,.28]];
const glass=[[.095,.17,.22],[.17,.235,.24],[.11,.13,.18]];
const zinc=[.125,.145,.15], trim=[.48,.47,.41], rust=[.41,.13,.07];
const inks=[[.75,.21,.055],[.055,.32,.335],[.14,.225,.39],[.65,.12,.08],[.68,.45,.12]];

export function massing(parcel,floors,blocked){
  const {ring,use,store,age,part,id,streetMask}=parcel;
  const front=edges(ring)[0], seed=(Math.imul(id+29,2246822519)>>>8);
  const kind=use===3?'office':use===1?'market':use===2||store?'shop':part===3?'setback':'walkup';
  const office=kind==='office', trade=kind==='shop'||kind==='market';
  const setback=trade?.62:part===3?1.45:.85;
  let lot;
  for(const extra of [0,.55,1.35,2.6]){
    const shell=inset(ring,e=>extra+(e.a===ring[0]?setback:e.a===ring[parcel.service]?.66:.24));
    if(!viable(shell))break;
    if(!blocked(shell)){lot=shell;break;}
  }
  if(!lot)return;
  const entry=publicEdge(lot,front),depth=projected(lot,entry);
  if(use===5)return {ring:lot,kind:'yard',roof:'open',storeys:0,tiers:[],entry,seed,front:parcel.front};
  if(entry.l<2.1||depth<3.5||entry.score<990)return;
  const storeys=Math.max(2,floors), pitch=office?3.85:3.25, base=office?5.2:trade?4.1:3.25;
  const tiers=[], tier=(p,b,h,role)=>tiers.push({p,b,h,role});
  const liveWork=part===2&&!office&&!trade&&entry.l>5.4&&depth>5.1&&age!==0;
  const recess=Math.min(depth*.28,liveWork?1.46:office?2.7:kind==='market'?1.95:trade?1.42:.58);
  const foot=axis(lot,entry,recess);
  if(!viable(foot)||publicEdge(foot,entry).l<1.6)return;
  tier(foot,0,base);
  const rise=pitch*(storeys-1), top=base+rise;
  const roof=office?['chiller','gantry'][seed%2]:age===1?'addition':
    ['tank','garden','stair','aerial','vent'][seed%5];
  const tower=(part===0||office)&&storeys>=6&&entry.l>8;
  const court=!tower&&entry.l>15&&depth>13&&storeys>3;
  const crown=tower?inset(lot,Math.min(2.35,entry.l*.16)):axis(lot,entry,part===3?1.6:.78);
  if(court){
    // Two wings face an open sun court above a full-width trading floor.
    const edge={a:entry.a,in:entry.t}, waist=entry.l*(.43+.05*(seed%3));
    const wings=[axis(lot,edge,waist-1.8,-1),axis(lot,edge,waist+1.8)];
    if(wings.every(viable)){
      for(let i=0;i<2;i++)tier(wings[i],base,rise-(i===seed%2?pitch:0));
      const bridge=axis(axis(lot,entry,depth*.64),entry,depth*.64+2.1,-1);
      const link=axis(axis(bridge,edge,waist-1.8),edge,waist+1.8,-1);
      if(link.length>=3&&area(link)>4)tier(link,base+pitch,pitch*.9);
    }
  }
  if(tiers.length===1){
    if(viable(crown)&&(tower||storeys>=5&&(part===3||age===2))){
      const split=tower?pitch*2:rise-pitch*2;
      tier(lot,base,split,'podium');
      // The short transfer storey has a rear lift core, with an open
      // gallery on the street side. The front columns carry the slab.
      const lead=publicEdge(crown,entry), deep=projected(crown,lead);
      const gallery=Math.min(4.8,deep*.42), shaft=axis(crown,lead,gallery);
      if(tower&&storeys>=8&&viable(shaft)&&lead.l>5&&gallery>=1.6){
        tier(shaft,base+split,pitch,'lift');
        tier(crown,base+split+pitch,rise-split-pitch,'tower');
      }else tier(crown,base+split,rise-split,'upper');
    }else tier(lot,base,rise,'row');
  }
  // Narrow corner plots may have a splayed return. Keep the entire arcade
  // inside the common span of its drip edge and the recessed wall.
  const back=publicEdge(foot,entry);
  const offset=(back.m[0]-entry.m[0])*entry.t[0]+(back.m[1]-entry.m[1])*entry.t[1];
  const lo=Math.max(-entry.l/2,offset-back.l/2),hi=Math.min(entry.l/2,offset+back.l/2);
  if(hi-lo<1.6)return;
  // Mark a recessed loggia on lived-in rows. Keep it off the party
  // walls. Cutting the shell first puts the railing inside the parcel.
  const living=tiers[1], loggia=part!==0&&!office&&living.role&&depth>6&&hi-lo>4;
  if(loggia){
    const inner=axis(living.p,entry,1.08);
    if(viable(inner))living.p=inner,living.balcony=true;
  }
  const arcade={...entry,l:hi-lo,m:entry.m.map((v,i)=>v+(hi+lo)*.5*entry.t[i])};
  let splay=0;
  for(const e of edges(ring)){
    const cross=Math.abs(e.in[0]*entry.t[0]+e.in[1]*entry.t[1]);
    const normal=e.in[0]*entry.in[0]+e.in[1]*entry.in[1];
    if(cross>.001&&normal>0){
      const margin=(arcade.m[0]-e.a[0])*e.in[0]+(arcade.m[1]-e.a[1])*e.in[1]-cross*arcade.l/2;
      splay=Math.max(splay,(normal-margin/.54)/cross);
    }
  }
  return {ring:lot,kind,roof,storeys,tiers,splay,liveWork,part,entry:arcade,front:parcel.front,age,seed,base,top,pitch,recess,corner:!!(streetMask&~1),trade,office};
}

export function assemble(form,Y,Q,flip,face) {
  const {kind,roof,tiers,entry,age,seed,base,recess,trade,office,corner}=form;
  const paint=office?glass[seed%glass.length]:hues[seed%hues.length], ink=inks[seed%inks.length];
  const align=e=>Q.frame(...e.m,Math.atan2(-e.t[1],e.t[0]));
  const f=align(entry), w=entry.l;
  function slab(p,h,material,emit=flip){
    const v=p.map(([x,z])=>[x,Y+h,z]);
    for(let j=2;j<v.length;j++)emit(material,v[0],v[j-1],v[j],v[j]);
  }
  if(kind==='yard'){
    const mid=middle(form.ring), r=Math.min(4,nearEdge(form.ring,...mid));
    const yard=Q.frame(...mid,Math.atan2(-entry.t[1],entry.t[0]));
    slab(form.ring,.035,'yardPaving');
    const planter=seed%3!==0;
    if(planter){
      yard('box',0,Y+.035,0,1.28*r,.44,r,'brick',rust);
      yard('box',0,Y+.475,0,1.14*r,.13,r*.84,'plain',zinc);
      Q.tree(mid[0],Y+.59,mid[1],Math.min(.85,r*.24));
    }else {
      yard('box',0,Y+.035,0,r*1.2,.12,r*1.1,'raw',trim);
      // A deep service court takes bike racks. Shorter ones get a covered bench.
      const racks=Math.max(2,Math.min(6,Math.floor(r*1.24)));
      if(seed%7>=4 && r>=2){
        for(let j=0;j<racks;j++)yard('box',r*((j+.5)/racks-.5),Y+.155,0,.13,1.05,r*.8,'ribs',ink);
      }else{
        for(const k of [-1,1])yard('box',k*.48*r,Y+.155,0,.13,2.65,.16,'plain',zinc);
        yard('box',0,Y+2.805,0,r*1.18,.18,r*.92,'ribs',ink);
        yard('box',0,Y+.155,0,r*.84,.4,r*.25,'stone',trim);
      }
    }
    for(const side of [-1,1])yard('box',0,Y+.035,side*r*.7,r*1.08,.43,.18*r,'stone',trim);
    return;
  }
  for(const [i,{p,b,h,role,balcony}] of tiers.entries()){
    const top=b+h, mat=i===0?(trade||office?'ribbon':'ribs'):office?age===2?'slots':'ribbon':age===0?'brick':'plaster';
    slab(p,top,i===0?'porchRoof':'houseRoof');
    if(i>0)slab(p,b,'porchRoof',face);
    if(role==='tower'){
      const edge=publicEdge(p,entry), front=align(edge);
      const span=edge.l-1.2, n=Math.ceil(span/5);
      for(let k=0;k<=n;k++)
        front('box',span*(k/n-.5),Y+b-form.pitch,.68,.57,form.pitch,.7,'ribs',trim);
      front('box',0,Y+b-.57,.54,edge.l,.58,1.08,'stone',trim);
      front('box',0,Y+b-form.pitch,.26,edge.l-.44,.87,.12,'plain',zinc);
    }
    if(balcony){
      const rows=Math.min(5,Math.round(h/form.pitch)), left=seed%2?1:-1;
      for(let k=0;k<rows;k++){
        if(Math.abs((form.landing?.h??-10)-(b+form.pitch*k))<.2)continue;
        const y=Y+b+form.pitch*k, length=(w-.55)*(age===1?.96:.68);
        const u=left*(w-.55-length)*.5;
        f('box',u,y,.61,length,.19,1.14,'stone',trim);
        f('box',u,y+.19,.10,length,.88,.12,'ribs',k%2?zinc:paint);
        for(const end of [-1,1])f('box',u+end*(length-.10)*.5,y+.19,.61,.1,.88,1.04,'plain',zinc);
        if((k+seed)%3===0){
          const n=2+seed%3;
          for(let j=0;j<n;j++){
            const dx=(j-(n-1)*.5)*.47;
            f('box',u+dx,y+1.07,.15,.43,.19,.30,'brick',rust);
            f('leaf',u+dx,y+1.24,.15,.52,.43+.13*((j+seed)%3),.48,'leaf',[.07,.21,.09]);
          }
        }
      }
    }
    for(const e of edges(p)){
      const side=align(e), visible=entry.in[0]*e.in[0]+entry.in[1]*e.in[1]>.98;
      side('box',0,Y+b,.105,e.l,h,.21,mat,i?paint:trade||office?glass[1]:zinc);
      if(i&&e.l>2.2&&(visible||corner))
        side('box',0,Y+top-.3,.14,e.l,.32,.39,'stone',age===1?zinc:trim);
    }
  }
  if(form.landing){
    const {x,h}=form.landing;
    const depth=tiers[1].balcony?1.09:.02;
    f('box',x,Y+h-.27,depth*.5,2.5,.27,depth+.1,'stone',trim);
    f('box',x,Y+h,depth-.06,1.96,2.58,.13,'plain',zinc);
    f('box',x,Y+h+.21,depth-.13,1.51,2.18,.06,'ribbon',glass[1]);
    f('box',x,Y+h+2.59,depth-.11,2.12,.08,.18,'glow',[.94,.58,.22],{seed:.87});
  }
  const count=Math.max(1,Math.floor((w-.2)/(kind==='market'?3.15:office?6.2:4.75))), bay=(w-.24)/count;
  for(let j=0;j<=count;j++){
    const x=(j-count*.5)*bay;
    f('box',x,Y,.33,.24,base,.42,office?'ribs':'stone',age===0?rust:trim);
    if(j===count)continue;
    const mid=x+bay*.5,door=Math.min(1.2,bay*.45);
    f('box',mid,Y,recess-.09,door,2.65,.18,'plain',zinc);
    if(trade||(form.liveWork&&j===seed%count)){
      const group=[shops.kitchen,shops.tea,shops.repair,shops.bakery,shops.grocer,shops.retail][(seed+j)%6];
      const name=shopId(group[(seed+j)%group.length]);
      f('box',mid,Y+base-.98,.31,bay-.2,.86,.28,'shopSign',ink,{seed:name});
      f('box',mid,Y+base-1.17,.69,bay-.16,.19,1.34,'ribs',ink);
      if((j===0||form.liveWork)&&w>3){
        const height=1.87+.58*(seed%5);
        f('box',x+.28,Y+base+.16,-.08,.24,height,.92,'shopSign',ink,{seed:name});
        for(const end of [.22,height-.22])f('box',x+.28,Y+base+end,.66,.09,.12,1.14,'plain',zinc);
      }
    }
  }
  occupy(form,Y,f,count);
  // The tallest wing carries the plant. Size it to the inscribed radius
  // at its centroid, never the wider podium below.
  const p=tiers.reduce((a,v)=>v.b+v.h>a.b+a.h?v:a).p, center=middle(p);
  const radius=Math.min(5,nearEdge(p,...center)), y=Y+form.top;
  if(radius<.6)return;
  const g=Q.frame(...center,Math.atan2(-entry.t[1],entry.t[0])), r=radius;
  // Parapets follow the irregular roof line. Keep the varying low
  // maintenance rail visible in silhouette from neighbouring rooms.
  for(const edge of edges(p)){
    if(edge.l<2)continue;
    const rail=align(edge);
    rail('box',0,y,.115,edge.l-.18,age===2?.89:.48,.23,'raw',zinc);
  }
  if(roof==='addition'||roof==='stair'){
    g('box',0,y,0,r*1.4,2.75,r,roof==='addition'?'ribbon':'ribs',age?paint:zinc);
    g('box',0,y+2.75,0,r*1.53,.21,r*1.16,'raw',zinc);
    g('box',-.29*r,y,-r*.5-.04,Math.min(.93,r*.63),2.12,.09,'plain',rust);
    if(r>1.8)g('box',r*.51,y+2.96,.24*r,.14,1.64,.14,'ribs',zinc);
  }else if(roof==='tank'){
    g('box',0,y,0,r,.45,r,'ribs',zinc);
    g('cyl~',0,y+.45,0,r,Math.min(r*1.5,2.85),r,'plain',trim);
  }else if(roof==='aerial'){
    g('box',0,y,0,.14,4,.14,'plain',zinc);
    for(let j=0;j<3;j++)g('box',0,y+3+j*.32,0,r*(1-j*.16),.07,.07,'plain',trim);
  }else{
    for(const side of [-1,1]){
      g('box',side*r*.39,y,0,.55*r,.74,r*1.2,'ribs',zinc);
      g('box',side*r*.39,y+.74,0,.53*r,.31,r*1.16,roof==='garden'?'leaf':'raw',roof==='garden'?[.085,.21,.1]:trim);
    }
    if(roof==='gantry'){
      for(const x of [-1,1])g('box',x*.7*r,y,0,.16,3.4,.18,'plain',rust);
      g('box',0,y+3.4,0,r*1.5,.29,.23,'plain',rust);
    }
  }
}

// Pair facing rental rows only where two landings share a storey and
// the entire span is free. No links through arbitrary roofs or ramps.
export function galleries(forms,D,Y,Q){
  const links=[], bins=new Map(), used=new Set();
  const cell=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16);
  for(const [id,a] of forms){
    if(a.kind==='yard')continue;
    const [x,z]=a.entry.m,key=cell(x,z);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push([id,a]);
  }
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  for(const [id,a] of forms){
    if(used.has(id)||a.kind==='yard'||a.office||a.top<15||a.entry.l<3.4)continue;
    const e=a.entry,[x,z]=e.m,mid=cell(x-e.in[0]*6,z-e.in[1]*6);
    const candidates=[];
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const [other,b] of bins.get(mid+i*4096+j)||[]){
        if(id>=other||used.has(other)||a.base!==b.base||b.top<15)continue;
        const r=b.entry;
        if(dot(e.in,r.in)>-.998)continue;
        const delta=[r.m[0]-x,r.m[1]-z],gap=-dot(delta,e.in),shift=dot(delta,e.t);
        if(gap<4||gap>12.5||Math.abs(shift)>(e.l+r.l)/2-3.4)continue;
        const u=(Math.max(-e.l/2,shift-r.l/2)+Math.min(e.l/2,shift+r.l/2))/2;
        const hi=Math.min(...[a,b].map(v=>v.tiers[1].b+v.tiers[1].h));
        const floors=Math.floor((hi-a.base-3.15)/a.pitch);
        if(floors<2)continue;
        candidates.push({other,b,u,gap,height:a.base+a.pitch*(2+a.seed%(floors-1))});
      }
    for(const {other,b,u,gap,height} of candidates.sort((c,d)=>c.gap-d.gap)){
      const X=x+u*e.t[0]-gap*.5*e.in[0], Z=z+u*e.t[1]-gap*.5*e.in[1];
      const angle=Math.atan2(-e.t[1],e.t[0]), y=Y+height;
      if(D.bases.overlaps(X,Z,angle,2.7,gap)||D.corridors.elevated.overlaps(X,Z,angle,2.7,gap,0,y-6,y+8)
        ||D.inHole(X,Z,gap*.6)||links.some(l=>Math.hypot(l.x-X,l.z-Z)<15))continue;
      const f=Q.frame(X,Z,angle);
      f('box',0,y-.38,0,2.42,.38,gap+.24,'stone',trim);
      for(const k of [-1,1]){
        f('box',k*1.12,y,0,.13,1.08,gap+.15,'ribs',zinc);
        f('box',k*1.12,y+1.08,0,.16,.09,gap+.15,'plain',rust);
        f('box',k*.86,y-.58,0,.24,.2,gap+.15,'plain',zinc);
      }
      links.push({id,other,x:X,z:Z,y,gap,u});
      for(const [index,v] of [[id,a],[other,b]]){
        used.add(index);
        const edge=v.entry;
        v.landing={h:height,x:dot([X-edge.m[0],Z-edge.m[1]],edge.t)};
      }
      break;
    }
  }
  return links;
}
