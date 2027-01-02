// T-055. Pair private stages with the exact B17 City 8. No public page hook.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {pavement} from './lantern-kit-beds.mjs';
import {repo,base,world,local,theta,snapshot} from './junction-block-base.mjs';
export {repo,base,world,local,theta,snapshot};
export const control='/tmp/astra-b17/junction/after-B9d8Bb',out=process.env.LANTERN_REPAIR==='2'?'/tmp/astra-b20/lantern':process.env.LANTERN_REPAIR==='1'?'/tmp/astra-b19/relight':'/tmp/astra-b19/lantern';
export const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,o)=>writeFileSync(p,JSON.stringify(o)+'\n');
export function ready(){
 for(const review of ['B18','B19'])for(const state of ['ready','reviewing'])
   if(existsSync(join(repo,'../Plan/collab/'+review+'.'+state)))throw Error('Wait for '+review+' timing');
}
export const keys=['junction','junctionTurn','lanternLanding','cycleRepair','paperArcade'];
export const views=()=>{
 const all=json(control+'/model.json').views;
 function add(key,[u,v,y],[a,b,h],fov){
   const [x,z]=world([u,v]),[r,t]=world([a,b]);
   all[key]={x,y:y+10,z,dist:0,yaw:Math.atan2(x-r,z-t)*180/Math.PI,
     pitch:Math.atan2(y-h,Math.hypot(r-x,t-z))*180/Math.PI,fov};
 }
 add('lanternLanding',[16.35,-17.62,2.06],[22.5,-18.08,2.52],74);
 add('cycleRepair',[16.68,9.5,1.95],[21.64,13.4,2.07],69);
 add('paperArcade',[24.6,-4.79,1.91],[46,-4,2.78],70);
 for(const [key,t] of Object.entries(all))for(const mood of ['day','night'])all[key+'-'+mood]={...t,mood};
 return all;
};
export const swatches={
  ash:'b6afa1',cement:'d0c4b3',rice:'e7d7b4',chalk:'efdfc8',paper:'e7c690',
  terra:'b85d42',oxide:'8c4233',rust:'743c32',wine:'753c39',red:'c5311b',copper:'b66639',
  tea:'51877f',mint:'95b9ac',slate:'385965',blue:'5a8081',bone:'d9c6a4',ink:'25373d',
  coal:'263538',dark:'26302f',shade:'34404a',jade:'24675b',forest:'20504b',steel:'4e686b',
  glass:'547581',mirror:'789b9e',quiet:'6d796f',amber:'ed9645',screen:'936b4f',wall:'c3b397',
  oak:'a4754c',cedar:'78543d',brass:'d69949',cream:'e6cf9c',saffron:'de952c',
  apricot:'ffa054',milk:'ffd79b',opal:'ffe1ae',green:'6baf93',sea:'53aa99',gold:'f0b456'
};
const pigment=(k,l=1)=>{
 const code=swatches[k]??base.palette[k];assert(code,'Colour '+k);
 return code.match(/../g).map(x=>(parseInt(x,16)/255)**2*l);
};
const mat={paint:8265,metal:8201,wood:8192,brass:8196,glass:8203,wall:8393,tile:8194,rough:8197,light:7};
export function workshop(){
 const model=json(control+'/capital/src/chunk/junction63.json');
 const old=model.stats,bed=pavement(model,local);
 assert(old.roots.length===62&&old.retained.leaf===857);
 const shifted=new Map(),added=[],parts=[],lights=[],shapes=new Map();
 const house=sign=>{
   let use='unset';
   const zone=key=>use=key;
   const put=(tag,u,U,a,b,y,Y,tone,finish='wall',level=1,mesh='box',replace)=>{
     const v=sign<0?-b:a,V=sign<0?-a:b;
     assert(u+.0001<U&&a+.0001<b&&y+.0001<Y&&U<=69.465&&mat[finish],use+' '+tag+' '+[u,U,a,b,y,Y]);
     const footing=y===.38?bed(u,U,v,V):null;
     if(footing){
       assert(footing.fraction>.99999&&footing.fraction<1.00001,use+' '+tag+' '+JSON.stringify({u,U,v,V,footing}));
       if(footing.low<y-.0001)y=footing.low-.006;
     }
     const [x,z]=world([(u+U)/2,(v+V)/2]);
     // The existing vertex shader swells scaled instances according
     // to the tint seed. Keep the fractional term near zero on joinery.
     const light=finish==='light';
     const desired=light?level:((added.length*89+37)%353+1)/354;
     const f=.617*(U-u)+.291*(Y-y)+.473*(V-v);
     const seed=(Math.max(Math.ceil(f),Math.round(7.313*desired+f))+.0005-f)/7.313;
     const row=[x,10+y,z,-theta,U-u,Y-y,V-v,mat[finish]+(mesh==='box'?0:16),...pigment(tone,light?level/seed:level),seed];
     const info={id:use,tag,u,U,v,V,y,Y,tone,finish,mesh};
     if(footing)info.footing=footing;
     if(replace!==undefined){
       assert(!shifted.has(replace),'Double edit');
       model.data.splice(12*replace,12,...row);shifted.set(replace,info);info.i=replace;
     }else added.push({info,row});
     parts.push(info);
   };
   function source(id,n){
     const ref=base.boxes.filter(t=>t.id===id)[n];assert(ref,id+'#'+n);
     const [x,z]=world([(ref.u+ref.U)/2,(ref.v+ref.V)/2]);
     const rows=[];
     for(const d of model.draws)if(d.mesh==='box')for(let i=d.first;i<d.first+d.count;i++){
       const k=12*i,p=model.data;
       if(Math.hypot(p[k]-x,p[k+2]-z,p[k+1]-10-ref.y,p[k+4]+ref.u-ref.U,p[k+5]+ref.y-ref.Y,p[k+6]+ref.v-ref.V)<.001)rows.push(i);
     }
     assert.equal(rows.length,1,id+' source '+n);
     return rows[0];
   }
   const revise=(id,n,tag,u,U,q,Q,y,Y,t,f='wall',l=1)=>put(tag,u,U,q,Q,y,Y,t,f,l,'box',source(id,n));
   const lamp=(u,v,y,r,p,tone='milk')=>{
     const [x,z]=world([u,v*sign]);lights.push({id:use,u,v:v*sign,y,r,p,row:[x,10+y,z,r,...pigment(tone,p),.64,0,-1,0,-.28]});
   };
   const cyl=(tag,u,v,y,Y,r,t,f='paint',l)=>put(tag,u-r,u+r,v-r,v+r,y,Y,t,f,l,'cyl');
   // West modules run along the rim in v. Street modules run along u.
   // Positive depth always goes into the shop.
   const face=(west,base)=> (tag,x,X,d,D,y,Y,tone,finish,level)=>{
     const p=west?[base+d,base+D,x,X]:[x,X,base+d,base+D];
     put(tag,...p,y,Y,tone,finish,level);
   };
   function panel(name,tone,finish,level,draw){
     const key='ln_'+name,raw=[];
     assert(!shapes.has(key));
     const tri=(p,q,r)=>{
       const pts=[p,q,r].map(([u,v,y])=>{const [x,z]=world([u,v*sign]);return [x,y+10,z]});
       const [a,b,c]=pts;
       const [x,y,z]=b.map((n,j)=>n-a[j]),[h,k,l]=c.map((n,j)=>n-a[j]);
       const N=[y*l-k*z,h*z-x*l,x*k-y*h],len=Math.hypot(...N);assert(len>.0000001);
       const normal=N.map(t=>t/len);
       for(const vertex of pts)raw.push(...vertex,...normal);
     };
     draw((a,b,c,d)=>{const pts=sign===-1?[d,c,b,a]:[a,b,c,d];tri(...pts);tri(pts[0],pts[2],pts[3])});
     shapes.set(key,{raw,tone,finish,level});
   }
   return {sign,zone,put,face,cyl,lamp,panel,revise};
 };
 function finish(){
   const append=(mesh,rows,fit)=>{
     const first=model.data.length/12;
     const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
     fit((x,y,z)=>[x,y,z].forEach((n,i)=>{lo[i]=Math.min(lo[i],n);hi[i]=Math.max(hi[i],n)}));
     const [x,y,z]=lo.map((k,i)=>(k+hi[i])*.5);
     for(const [i,{info,row}] of rows.entries()){
       if(info)info.i=first+i;
       model.data.push(...row);
     }
     model.draws.push({first,mesh,count:rows.length,x,y,z,r:Math.hypot(...lo.map((n,i)=>hi[i]-n))/2+.02});
   };
   for(const mesh of ['box','cyl']){
     const rows=added.filter(d=>d.info.mesh===mesh);
     if(!rows.length)continue;
     append(mesh,rows,fit=>{
       for(const {row:[x,y,z,,w,h,d]} of rows){
         const r=Math.hypot(w,d)/2;fit(x-r,y,z-r);fit(x+r,y+h,z+r);
       }
     });
   }
   for(const [mesh,{raw,tone,finish,level}] of shapes){
     model.shapes[mesh]=raw;
     append(mesh,[{row:[0,0,0,0,1,1,1,mat[finish]+16,...pigment(tone),level]}],fit=>{
       for(let j=0;j<raw.length;j+=6)fit(raw[j],raw[j+1],raw[j+2]);
     });
   }
   model.views=views();
   // Keep the active-room budget. The secondary diffusers are emissive
   // only. The same eight work lights cover the counters and entries.
   const [x,z]=world([34,0]),indices=[0,1,3,6,8,10,11,16];
   lights.forEach((l,i)=>l.active=indices.includes(i));
   model.shopZone={x,y:10.38,z,lights:lights.filter(t=>t.active).flatMap(t=>t.row)};
   assert(model.data.every(Number.isFinite)&&model.shopZone.lights.every(Number.isFinite));
   return {model,parts,lights,shifted:[...shifted.keys()],summary:{replaced:shifted.size,add:added.length,custom:shapes.size,fixtures:lights.length,lamps:indices.length,parts:parts.length}};
 }
 return {house,finish};
}
