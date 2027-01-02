// T-042. Test one court using only already supported grouped meshes.
// Local coordinates on each face are station, outward distance and height.
import assert from 'node:assert/strict';
import {kit} from './campus-arcade-forms.mjs';
import {area,rect,ext,intersect,apart} from './campus-west-mesh.mjs';
import {readFileSync} from 'node:fs';
const root='/tmp/astra-b15/walls',read=p=>JSON.parse(readFileSync(p));
const colours=[
 [.39,.39,.361],[.455,.432,.376],[.375,.405,.406],[.445,.405,.354],
 [.453,.457,.413],[.354,.393,.367],[.397,.352,.324]
];
const anglePoint=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)];
function visibleBases(spec){
 const all=[];
 for(const d of spec.draws){
  const [x,y,z,a,w,h,l]=spec.data.slice(12*d.first,12*d.first+7);
  const v=spec.volumes[d.mesh];if(!v&&d.mesh!=='box')continue;
  const p=v?v.p.map(([u,,w])=>[x+u,z+w]):rect(-w/2,w/2,-l/2,l/2).map(([u,v])=>anglePoint(x,z,a)(u,v));
  all.push({p,y:y-10,h:y-10+(v?Math.max(...v.p.map(q=>q[1])):h),lim:ext(p),tag:d.mesh+' '+d.first,d});
 }
 return all;
}
const hits=(a,b)=>Math.min(a.h,b.h)-Math.max(a.y,b.y)>.00001&&!apart(a.lim,b.lim)&&Math.abs(area(intersect(a.p,b.p)))>1e-5;
function skyline(K,t,style){
 const {w,d,h,x,z,y,angle,id}=t,at=anglePoint(x,z,angle);
 const roof=K.station('07 '+id+' roof',{at});
 const big=h>19,top=h+y;
 const a=big?.56:.35,b=big?.63:.31;
 const rw=w*a,rd=d*b;
 const l=-rw/2+(style%3-1)*w*.105,s=-rd/2+(style%2?1:-1)*d*.103;
 const H=top+(big?3.28:2.21),tone=['stone','brick','slate'][style%3];
 roof(l,l+rw,s,s+rd,top,H,tone,'stair head');
 roof(l-.12,l+rw+.12,s-.12,s+rd+.12,H,H+.136,'tin','coping');
 if(big){
  const c=l+.22*rw,e=s+.21*rd;
  roof(c,c+rw*.54,e,e+rd*.58,H+.136,H+2.14,'stone','intake');
  for(const v of [H+.56,H+.94,H+1.32,H+1.7])roof(c,c+rw*.54,e-.091,e,v,v+.16,'tin','louvre');
 }
 const v=s+rd,hatch=l+rw*.5;
 roof(hatch-.48,hatch+.48,v,v+.06,top,top+1.98,'tin','roof access');
 const j=l+rw-.44;
 roof(j-.15,j+.15,s+.25,s+.55,H+.136,H+.85,'slate','exhaust');
 roof(j-.2,j+.2,s+.20,s+.60,H+.85,H+1,'tin','cowl');
}
function windows(b,x,y,w,h,style,far=false){
 // The sash stands on the backing plate. All offsets are from the plaster.
 const a=x-w/2,c=x+w/2;
 b(a,c,0,.07,y,y+h,'ink','reveal');
 const wet=style%6===0,glass=wet?'stone':style%4===0?'tin':'slate';
 const trim=style%5===1?'oak':'tin';
 b(a+.044,c-.044,.07,.089,y+.052,y+h-.052,glass,'glass');
 if(!far){
  b(a-.064,c+.064,0,.205,y-.086,y,'stone','sill');
  b(a-.052,c+.052,0,.163,y+h,y+h+.07,trim,'drip');
  b(x-.025,x+.025,.089,.115,y+.052,y+h-.052,trim,'mullion');
  if(w>1)b(a+.044,c-.044,.115,.135,y+h*.68,y+h*.68+.042,'stone','transom');
  if(style%7===2&&h>=1.1){
   for(const t of [a+.05,c-.085])b(t,t+.035,.089,.135,y+.098,y+.64,trim,'stop');
   for(let i=0;i<4;i++)b(a+.05,c-.05,.135,.174,y+.14+.14*i,y+.195+.14*i,trim,'screen');
  }
 }
}
function condenser(b,x,y,style){
 b(x-.41,x+.41,0,.31,y,y+.514,style%2?'stone':'slate','condenser');
 b(x-.36,x+.13,.31,.328,y+.059,y+.455,'ink','grille');
 for(let j=0;j<5;j++)b(x-.343,x+.113,.328,.348,y+.095+j*.072,y+.115+j*.072,'tin','fin');
 for(const u of [x-.284,x+.253])b(u,u+.041,0,.342,y-.069,y,'tin','angle');
}
function gallery(b,x,y,w,style,far){
 const a=x-w*.5,c=x+w*.5;
 const hue=['tin','brick','stone','slate'][style%4];
 b(a,c,0,.804,y,y+.145,hue,'gallery floor');
 b(a,c,.735,.804,y+.145,y+.539,hue,'upstand');
 b(a,c,.735,.804,y+1.121,y+1.195,'tin','rail');
 for(const u of [a,c-.072])b(u,u+.072,0,.735,y+.145,y+1.195,'stone','return');
 const n=far?3:6;
 for(let j=0;j<=n;j++){
  const u=a+(w-.044)*j/n;
  b(u,u+.044,.751,.79,y+.539,y+1.121,'tin','picket');
 }
 windows(b,x,y+.251,Math.min(2.22,w-.42),1.965,style+1,far);
}
function plumbing(b,x,y,h,style){
 const metal=style%3?'tin':'brick';
 b(x-.053,x+.053,.032,.144,y,h,metal,'downpipe');
 for(let k=y+.17;k<h-.15;k+=2.85){
  b(x-.089,x+.089,0,.032,k,k+.104,'slate','clip');
  b(x-.063,x+.063,.144,.165,k,k+.104,'slate','clamp');
 }
}
function service(b,x,y,w,h,style){
 b(x-w/2,x+w/2,0,.014,y,y+h,'stone','repair');
 b(x-w*.27,x+w*.32,.014,.18,y+h*.37,y+h*.82,'tin','meter');
 for(let j=0;j<4;j++)b(x-w*.20,x+w*.10,.18,.205,y+h*.42+j*.065,y+h*.445+j*.065,'ink','meter slot');
 b(x-.03,x+.03,.014,.081,y,y+h*.37,'tin','riser');
}
function access(b,x,y,w,bay,style,far){
 // Alternating external access flights tied into half landings.
 const d=.622,step=bay/2/9,span=(w-.92)/9;
 for(let k=0;k<2;k++){
  const v=y+k*bay/2;
  const left=x-w/2,right=x+w/2-.46;
  const a=k?right:left;
  b(a,a+.46,0,2*d,v,v+.1,'tin','landing');
  for(let j=0;j<9;j++){
   const s=left+.46+(k?8-j:j)*span;
   const z=v+(j+1)*step;
   b(s,s+span,k*d,(k+1)*d,z-step,z+.085,style%2?'stone':'slate','step');
   b(s,s+.031,(k+1)*d-.039,(k+1)*d,z+.085,z+.89,'tin','baluster');
   b(s,s+span,(k+1)*d-.039,(k+1)*d,z+.89,z+.95,'tin','guard');
  }
 }
}
function frame(t,key){
 const {w,d,x,z,angle}=t,at=anglePoint(x,z,angle);
 switch(key){
  case 'W':return {l:d,at:(u,v)=>at(-w/2-v,u-d/2)};
  case 'E':return {l:d,at:(u,v)=>at(w/2+v,u-d/2)};
  case 'N':return {l:w,at:(u,v)=>at(u-w/2,-d/2-v)};
  case 'S':return {l:w,at:(u,v)=>at(u-w/2,d/2+v)};
 }
}
export function facades(spec,variant=0,visit){
 const targets=read(root+'/blocks.json');
 const K=kit(spec),records=[],omissions=[],coloursUsed=[];
 K.base.splice(0,K.base.length,...visibleBases(spec));
 const input=spec.draws.length;
 for(const t of targets){
  const {id,plot,h,w,d,y,x,z}=t,top=y+h;
  const current=spec.data.slice(id*12,id*12+7);
  assert.deepEqual(current,[x,10+y,z,t.angle,w,h,d]);
  const style=plot*17+id*3+variant*7,high=h>=18;
  // Include existing City boxes and all previously accepted facade parts
  // within the reach of this host. Never cut through an adjoining building.
  const radius=Math.hypot(w,d)/2+1.5;
  const lim=[[x-radius,x+radius],[z-radius,z+radius]];
  const neighbours=K.base.filter(p=>p.d.first!==id&&!apart(p.lim,lim));
  const before=K.blocks.length;
  const save=(name,f)=>{
   const mark=K.blocks.length;
   f();
   const group=K.blocks.slice(mark);
   for(const p of group){
    const hit=neighbours.find(b=>hits(p,b));
    if(hit){omissions.push([id,name,hit.tag]);K.blocks.length=mark;return false;}
   }
   neighbours.push(...group);return true;
  };
  if(id>=3550&&id<=3900){
   const col=colours[style%colours.length];
   spec.data.splice(12*id+8,3,...col);
   coloursUsed.push(id);
  }
  if(high||t.faces.includes('top')&&w>=5.5)save('roof',()=>skyline(K,t,style));
  for(const [index,side] of t.faces.filter(k=>k!=='top').entries()){
   const frame0=frame(t,side),L=frame0.l,B=K.station('07 '+id+' '+side,frame0);
   const seed=style+index*11,sidewall=side==='E'||side==='W',far=t.counts[side]<2150;
   if(h<4){
    if(!sidewall&&L>6){
     // The original short return over the shop is one storey. Keep the
     // long blank along the roof line, opening only the working end.
     for(const u of [L*.29,L*.56]){
      save('work sash',()=>windows(B,u,y+1.04,1.54,1.29,seed));
      if(u>L*.5)save('rack',()=>condenser(B,u,y+.362,seed));
     }
    }
    continue;
   }
   const n=Math.max(2,Math.round(h/3.43)),bay=h/n;
   const prime=index===0&&t.counts[side]>=2400;
   const start=y+Math.max(2.8,bay);

   const position=seed%2===0?.084:.916;
   const pipeAt=Math.min(L-.34,Math.max(.34,L*position));
   if(!far){
    save('rainwater',()=>plumbing(B,pipeAt,y+.21,top-.075,seed));
    if(prime||id===3672||id===3733){
     const nx=pipeAt<L*.5?pipeAt+.79:pipeAt-.79;
     save('service',()=>service(B,nx,y+.54,1.02,1.62,seed));
    }
   }
   const pitch=sidewall?3.81:3.43;
   const slots=Math.max(1,Math.floor((L-1.02)/pitch)),step=(L-1.02)/slots;
   const hasStair=high&&!sidewall&&L>12&&((plot+variant)%3===0||id===3711);
   const safeSlots=slots-(hasStair?1:0);
   for(let j=0;j<safeSlots;j++){
    let u=.51+(j+.5)*step;
    if(Math.abs(u-pipeAt)<1.09)u+=Math.sign(u-pipeAt)*.32;
    // One bank of wet-room and stair windows. Blank spans turn the corners.
    if(sidewall&&slots>=3&&(j+seed)%3===0)continue;
    const bath=sidewall||(j===0&&slots>=3&&style%3!==0);
    const occupied=!bath&&step>2.38;
    for(let i=1;i<n;i++){
     const z0=y+i*bay,level=z0+(bath?1.28:.77);
     const code=seed+3*j+i;
     if(bath&&i>1&&(i+j+seed)%5===0)continue;
     const hasPorch=occupied&&bay>2.65&&((j+seed)%3!==0||id===3857)&&i%6!==0;
     if(hasPorch&&save('balcony',()=>gallery(B,u,z0+.01,Math.min(step*.78,3.67),code,far)))continue;
     const width=bath?.75+.08*(j%3):Math.min(1.99,step*.57);
     const wh=bath?.91:Math.min(bay-1.06,1.61);
     if(!save('window',()=>windows(B,u,level,width,wh,code,far)))continue;
     if(!far&&bay>2.72&&(i+j+seed)%3!==0)
      save('unit',()=>condenser(B,u+(bath?.26:.34),level-.676,code));
    }
   }
   if(hasStair){
    const u=L-.51-step/2;
    for(let i=1;i+1<n;i++)save('stair',()=>access(B,u,y+i*bay,Math.min(step-.2,3.58),bay,seed,far));
   }
   if(!high&&id!==5152&&(prime||id===3672||id===3733)&&start>2.81){
    // A fall of patched render along the foot and a high ventilator.
    const u=L*(seed%2?.32:.68);
    save('patch',()=>{
     B(u-.97,u+.81,0,.011,y+.14,y+.565,'slate','plinth');
     B(u-.97,u-.13,0,.011,y+.565,y+.757,'stone','repair');
    });
    save('bath',()=>windows(B,u,y+1.795,1.28,.709,seed,false));
   }
  }
  const added=K.blocks.slice(before);
  records.push({id,plot,parts:added.length,tags:[...new Set(added.map(t=>t.tag.split(' ').at(-1)))],triangles:12*added.length});
 }
 // Proof over all adjoining lots, including the corner where a balcony
 // meets a neighbouring building. Check contacts in a spatial grid.
 const fixed=new Set(),adj=K.blocks.map(()=>new Set()),faults=[];
 const grid=new Map(),pitch=5;
 function cells(t){
  const keys=[];
  for(let i=Math.floor((t.lim[0][0]-.0001)/pitch);i<=Math.floor((t.lim[0][1]+.0001)/pitch);i++)
   for(let j=Math.floor((t.lim[1][0]-.0001)/pitch);j<=Math.floor((t.lim[1][1]+.0001)/pitch);j++)keys.push(i+','+j);
  return keys;
 }
 function insert(t,keys){for(const k of keys){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t);}}
 for(const t of K.base)insert(t,cells(t));
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 function side(t,u){
  const axes=[...t.p.slice(0,2).map((p,i)=>[t.p[i+1][0]-p[0],t.p[i+1][1]-p[1]]),
   ...u.p.map((p,i)=>[p[1]-u.p[(i+1)%u.p.length][1],u.p[(i+1)%u.p.length][0]-p[0]])];
  for(const a of axes){
   const x=t.p.map(v=>dot(a,v)),z=u.p.map(v=>dot(a,v));
   if(Math.min(Math.max(...x),Math.max(...z))-Math.max(Math.min(...x),Math.min(...z))<-.000001*Math.hypot(...a))return false;
  }
  return true;
 }
 for(const b of K.blocks){
  const keys=cells(b);
  for(const a of new Set(keys.flatMap(k=>grid.get(k)||[]))){
   if(a.y>b.h+.000001||b.y>a.h+.000001||a.lim.some(([l,r],i)=>l>b.lim[i][1]+.000001||r<b.lim[i][0]-.000001))continue;
   if(hits(a,b))faults.push([a.tag,b.tag,a.index,b.index]);
   if(!side(b,a))continue;
   if(a.index===undefined)fixed.add(b.index);
   else{adj[a.index].add(b.index);adj[b.index].add(a.index);}
  }
  insert(b,keys);
 }
 for(const i of fixed)for(const j of adj[i])fixed.add(j);
 const loose=K.blocks.filter(t=>!fixed.has(t.index)).map(t=>[t.tag,t.index]);
 visit?.(K.blocks);
 const groups=K.emit();
 return {records,variant,omissions,coloursUsed,faults,loose,groups,parts:K.blocks.length,extra:spec.draws.length-input};
}
