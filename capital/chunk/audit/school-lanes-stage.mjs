// B23 · keep the actual B22 site, portals and all thirty heights.
// One layer over the private copy. All offsets in metres, +y vertical.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {snapshot} from './junction-block-base.mjs';
import {repo,ready,json,read,save,views} from './school-court-base.mjs';
import {study,lanes} from './school-steps-stage.mjs';
export const home='/tmp/astra-b23/lanes',file=join(home,'paths.json'),before='/tmp/astra-b22/steps/rise-w2otlY';
function streetLayer(w,lots){
 const D=w.data,changed={},parts=[],lamp=[],groups=new Map(),roofs=[];
 const {abs,hypot,cos,sin,PI}=Math, pi=PI/2;
 const rgb=h=>h.match(/../g).map(c=>(parseInt(c,16)/255)**2);
 const steel='274852',glaze='418e87',copper='c95830',terra='cf4c28',linen='fff1cc',ochre='ffa434',ivory='efdfc1';
 const warm=[1,.64,.32],cool=[.64,.85,1],white=[1,.86,.66];
 const at=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
 const paint=(i,mat,col,seed)=>{
   const k=i*12;
   if(!changed[i])changed[i]=Array.from(D.subarray(k,k+12));
   D[k+7]=mat;D.set(rgb(col),k+8);D[k+11]=seed;
 };
 const put=(label,x,y,z,a,b,h,d,col,mat=8265,seed=.54,mesh='box',solid=false)=>{
   if(![x,y,z,a,b,h,d,seed].every(Number.isFinite)||Math.min(b,h,d)<=0)throw Error(label);
   const group=(x<133?'green':x<177?'collector':z<7650?'hall':'market')+'-'+mesh;
   if(!groups.has(group))groups.set(group,[]);
   const part={label,r:[x,y,z,a,b,h,d,mat,...rgb(col),seed],solid};
   groups.get(group).push(part);parts.push(part);
   if(solid)w.solids.push([mesh,x,y,z,a,b,h,d,'plain']);
 };
 const light=(name,x,y,z,dx,dy,dz,p,hue=warm,reach=14,soft=6,cut=-.24)=>{
   const n=hypot(dx,dy,dz);
   lamp.push({name,r:[x,y,z,reach,...hue.map(c=>p*c),soft,dx/n,dy/n,dz/n,cut]});
 };
 const heads=[],caps=[],poles=[];
 for(const d of w.draws){
   if(d.mover||!['box','gable','frust'].includes(d.mesh))continue;
   for(let i=d.first;i<d.first+d.count;i++){
     const k=i*12,x=D[k],z=D[k+2];
     if(x<70||x>310||z<7550||z>7783)continue;
     const [,y,,a,b,h,t,m]=D.subarray(k,k+8);
     if(y>20)caps.push({i,x,z,y,a,b,h,t,mesh:d.mesh});
     if(d.mesh!=='box')continue;
     if(abs(y-15.33)<.001&&abs(b-.30)<.001&&m===7)heads.push({x,y,z,a,i});
     if(abs(y-10.13)<.001&&abs(b-.28)<.001&&abs(h-9)<.001)poles.push({x,y,z,a,i});
   }
 }
 // Use the frozen finish-look decoder. 8265 is painted steel, 8325 is
 // limestone and the original 21 keeps the procedural sloping clay tiles.
 // Existing clay folds, zinc hips and flat solar roofs stay on their own
 // hosts. Add a ridge or a horizontal flashing, never an extra storey.
 for(const [id,x,z,a,width,depth,base,top] of lots){
   const nearby=caps.filter(r=>hypot(x-r.x,z-r.z)<.35&&r.y>=top-.01&&r.b>width*.85);
   const cap=nearby.sort((a,b)=>b.y-a.y)[0];
   const A=cap?.a??a,X=cap?.x??x,Z=cap?.z??z,B=cap?.b??width,T=cap?.t??depth,H=cap?cap.y+cap.h:top;
   const fold=cap?.mesh==='gable',hip=cap?.mesh==='frust';
   const tone=fold?(x<140||z>7680?terra:copper):hip?'379488':z<7650?'efcd92':'48978e';
   if(cap)paint(cap.i,fold?21:hip?8281:8265,tone,.48);
   if(fold){
     put('fired ridge',X,H-.085,Z,A,B,.16,.22,'f8ab6a');
   }else if(hip){
     put('hip crown',X,H-.03,Z,A,B*.596,.11,T*.596,linen);
   }else{
     if(!cap)put('flat deck',X,H,Z,A,B,.08,T,tone);
     for(const side of [-1,1]){
       const [u,v]=at(X,Z,A,0,side*(T*.5-.10));
       put('parapet',u,H+(cap?0:.08),v,A,B,.35,.19,ivory);
     }
   }
   roofs.push({id,top,cap:cap?.i??null,profile:fold?'fold':hip?'hip':'flat',tone});
 }
 // Light limestone bands break at the junctions. Leave the dark kerb
 // strips and the gallery's tiled floor uncovered. 18 mm above asphalt.
 function pave(label,x,z,a,n,b,colour){
   const bay=(u,y,v,w,h,d,c,mat=8325)=>{
     const [X,Z]=at(x,z,a,u,v);put(label,X,y,Z,a,w,h,d,c,mat);
   };
   for(let t=0;t<n;t+=4){
     const e=Math.min(n-t,4);
     bay(t+e/2,10.159,0,e-.03,.019,b,colour);
   }
   for(const side of [-1,1]){
     bay(n/2,10.16,side*(b/2+.085),n,.022,.13,ivory);
     for(let u=1;u<n-1;u+=5)bay(u,10.178,side*(b/2-.15),.62,.005,.12,label==='collector'?glaze:copper);
   }
 }
 pave('collector',169.4425,7566,-pi,124.3,4.64,'c5ba9d');
 pave('collector',169.4425,7694,-pi,83.7,4.64,'c5ba9d');
 pave('market',173.2,7692.38,.04567,129.8,2.78,'e1b483');
 pave('green',108.5,7656,1.47727,90,1.45,'c9c19a');
 pave('gallery',226,7588.46,-.00325,72,1.25,'debc91');
 // Lanterns under the actual City light heads. A down-and-out wash
 // reaches the opposite footway. Other streets keep their original heads.
 for(const {x,y,z,a,i} of heads){
   const main=abs(x-169.4425)<4,market=x>175&&abs(z-7692.3+(x-175)*.0457)<4;
   const gallery=x>221&&abs(z-7588.7)<1.55,green=z<7646&&abs(x-111.3+(z-7638)*.0938)<2.3;
   if(!(main||green||market||gallery))continue;
   const hue=green?white:gallery&&x>242?cool:main&&x<169?white:warm;
   light('lamp '+i,x,y-.08,z,-sin(a)*.30,-1,-cos(a)*.30,main?113:84,hue,main?16:13,6);
   paint(i,7,hue===cool?'dbefff':hue===white?'fff0cf':'ffcf8e',1.88);
 }
 // On market days the five south masts carry a high, open-sided shade.
 // Slots between bays admit sun. Steel outriggers make the clear span
 // without taking away a single pavement, door, pole or vehicle start.
 const market=poles.filter(t=>t.x>175&&abs(t.z-7692.3+(t.x-175)*.0457)<4).sort((a,b)=>a.x-b.x);
 if(market.length!==5)throw Error('market mast survey '+market.length);
 const start=market[0],end=market.at(-1),length=hypot(end.x-start.x,end.z-start.z),A=start.a;
 const beam=(kind,u,y,v,b,h,d,c,m=8265,seed=.52,mesh='box',solid=false)=>{
   const [x,z]=at(start.x,start.z,A,u,v);
   put(kind,x,y,z,A,b,h,d,c,m,seed,mesh,solid);
 };
 for(const {x,z} of market){
   const u=hypot(x-start.x,z-start.z);
   beam('mast',u,19.13,0,.26,2.1,.26,steel,8265,.5,'box',true);
   beam('cantilever',u,20.46,-2.96,.34,.54,6.25,steel,8265,.5,'box',true);
   beam('joint',u,19.2,-.3,.36,1.26,.94,copper);
 }
 for(const v of [-5.77,-2.95,-.15]){
   beam('purlin',length/2,21,v,length+.8,.27,.20,steel,8265,.5,'box',true);
   beam('market strip',length/2,21.13,v-.11,length+.8,.115,.035,'ffcf78',7,1.56);
 }
 for(let j=1;j<market.length;j++){
   const l=market[j-1],r=market[j],span=hypot(r.x-l.x,r.z-l.z),n=Math.ceil(span/6),b=span/n;
   for(let k=0;k<n;k++){
     const u=hypot(l.x-start.x,l.z-start.z)+(k+.5)*b;
     const cloth=k===0||k===n-1?'df5928':linen;
     // The gable mesh has no bottom. Seat the fabric on a lined deck.
     beam('market soffit',u,21.255,-2.96,b-.33,.065,6.34,cloth,8195);
     beam('market pitch',u,21.27,-2.96,b-.33,1.67,6.34,cloth,8211,.48,'gable',true);
     for(const side of [-1,1])beam('market hem',u,20.98,-2.96+3.12*side,b-.33,.35,.10,cloth,8195);
   }
 }
 // The collector has an open clerestory of blue-green cloth over its
 // west footway. Reuse the row of 23 m pole centres, with two extra bays
 // on the long span at the park. Hanging lanterns point to the espresso bar.
 const row=poles.filter(t=>abs(t.x-165.6425)<.01).sort((a,b)=>a.z-b.z);
 if(row.length!==9)throw Error('collector mast survey '+row.length);
 for(const {x,z} of row){
   put('mast',x,19.13,z,0,.24,2.76,.24,steel,8265,.55,'box',true);
   put('collector arm',x+2.16,21.31,z,0,4.6,.37,.3,steel,8265,.55,'box',true);
   put('collector cap',x,21.89,z,0,.35,.57,.35,'ffac4b',7,1.1);
 }
 for(let j=1;j<row.length;j++){
   const {x,z}=row[j-1],h=row[j].z-z;
   const count=h>26?5:3;
   for(const dx of [.14,4.29]){
     put('collector rail',x+dx,21.68,z+h/2,0,.14,.16,h,steel);
     put('collector glow',x+dx,21.63,z+h/2,0,.09,.05,h,'ffe3a2',7,1.46);
   }
   for(let k=0;k<count;k++){
     const C=z+h*(k+.5)/count;
     put('collector shade',x+2.2,21.84,C,0,4.37,.13,6.6,k===1?'f1d28b':'258e8e',8195,.48,'box',true);
     put('collector valance',x+4.34,21.26,C,0,.12,.63,6.6,k===1?linen:glaze,8195);
   }
 }
 // Hung cross-street directory faces the tram approach. Fix ties into
 // opposite masonry cheeks, 0.45 m below the utility cables. The cup
 // marks the left turn at the espresso bay beyond the parked van.
 const left=161.37,right=175.10,Z=7713.7;
 put('directory spar',(left+right)/2,17.37,Z,0,right-left,.22,.19,steel,8265,.4,'box',true);
 for(const x of [left+.12,right-.12])put('shoe',x,17.05,Z,0,.19,.77,.46,copper);
 put('directory',169.4,15.38,Z,0,6.43,2,.22,'a93119',8265,.44,'box',true);
 const glyphs=['111/100/100/100/111','010/101/111/101/101','111/100/110/100/100','111/100/110/100/111'];
 for(const [j,font] of glyphs.entries())for(const [r,s] of font.split('/').entries())
   for(let i=0;i<3;i++)if(s[i]==='1')
    put('cafe letter',168.62+j*1.127+i*.26,16.74-r*.26,Z+.14,0,.261,.263,.064,'ffeac2',7,1.62);
 for(const side of [-1,1]){
   put('sign trim',169.4,16.33+side*.91,Z+.14,0,6.32,.064,.05,'ff982f',7,1.75);
   for(let k=0;k<3;k++)put('arrow',166.72+k*.23,16.28+side*.23*k,Z+.15,0,.24,.24,.05,linen,7,2);
 }
 put('arrow',167.46,16.28,Z+.15,0,1.32,.24,.05,linen,7,2);
 for(const x of [163.7,164.95,173.63]){
   put('drop',x,16.72,Z,0,.057,.66,.057,steel);
   put('paper lamp',x,15.65,Z,0,.6,1.07,.6,'ffb558',7,1.45,'cyl');
   for(const y of [15.60,16.70])put('lamp cap',x,y,Z,0,.49,.076,.49,steel,8265,.5,'cyl');
 }
 light('cafe crossbar',169.4,15.31,Z,0,-1,.23,85,warm,13,6);
 // Pull the stair toward the record shop. A row of amber glass blocks
 // occupies only the blank plinth of the higher east wing.
 const [wx,wz,wa]=[123.81038,7630.08057,1.47727];
 for(let j=0;j<3;j++){
   const u=.10+j*1.05,y=10.93+j*.37;
   const [x,z]=at(wx,wz,wa,u,-7.246);
   put('landing frame',x,y,z,wa,1,.96,.087,steel);
   for(let l=0;l<2;l++){
     const [X,V]=at(wx,wz,wa,u+.225*(2*l-1),-7.305);
     put('landing glass',X,y+.09,V,wa,.393,.76,.031,'ffdb93',7,.27+j*.18);
   }
   if(j===1)light('green landing',x-.19,y+.37,z,-1,-.45,0,19,warm,8,5);
 }
 // A blade sign faces the approach, rather than facing the far wall.
 // The cup hangs from the espresso fascia and the LP from the vinyl shop.
 function blade(name,x,z,a,reach,disc){
   const pin=(u,y,v,b,h,d,c,m=8265,seed=.5,solid=false)=>{
     const [X,Z]=at(x,z,a,u,v);
     put(name,X,y,Z,a,b,h,d,c,m,seed,'box',solid);
   };
   const u=reach-.85;
   pin(reach/2,16.28,0,reach,.16,.16,steel,8265,.5,true);
   pin(.08,15.49,0,.28,1.05,.31,steel);
   pin(u,13.55,0,1.7,2.73,.19,disc?'047771':'bc3a1e',8265,.6,true);
   pin(u,13.52,0,1.43,.18,.25,disc?linen:ochre,7,1.76);
   for(const side of [-1,1]){
     pin(u+side*.81,13.55,0,.06,2.73,.25,disc?'82ffde':'ffb942',7,1.2);
     if(disc){
       for(let j=-8;j<=8;j++){
         const w=.075*Math.sqrt(81-j*j);
         pin(u,14.87+j*.071,side*.112,2*w,.074,.035,'162637');
         if(Math.abs(j)<=3)pin(u,14.87+j*.071,side*.14,.13*Math.sqrt(12-j*j),.074,.027,'ffe990',7,1.25);
       }
       pin(u,15.74,side*.11,1.09,.08,.05,linen,7,1);
     }else{
       pin(u-.16,14.43,side*.11,.97,.68,.075,linen,7,1.18);
       pin(u+.47,14.6,side*.11,.31,.42,.06,linen,7,1.18);
       pin(u+.47,14.68,side*.153,.15,.24,.034,'ad421c');
       pin(u,14.22,side*.11,1.31,.09,.06,ochre,7,1.57);
       for(const i of [-1,0,1])pin(u-.13+.24*i,15.33,side*.11,.084,.32+(i===0?.18:0),.06,linen,7,1.02);
     }
   }
   const [X,Z]=at(x,z,a,u,0);
   light(name,X,13.4,Z,.12,-1,0,46,disc?[.6,1,.78]:warm,10,5);
 }
 blade('espresso',163.02,7685.66,0,3.72,false);
 blade('records',111.96,7595.34,-.09352,3.78,true);
 // The tiled foyer. Two flush strips in the red overhang plus a second
 // light inside, to pick up the noticeboard and the entrance turn.
 for(const x of [231.42,234.48]){
   put('foyer strip',x,12.846,7591.1,-.00325,2.53,.08,.18,'ffedc8',7,1.84);
   light('hall floor '+x,x,12.77,7591.1,0,-1,.57,47,white,9,5);
 }
 put('board strip',233.75,13.22,7594.57,-.00325,4.22,.11,.14,'ffe4aa',7,1.34);
 light('boards',233.75,13.13,7594.57,0,-.65,1,53,warm,7,8);
 // Recessed shop strips, not windows on the whole length of a facade.
 for(const [id,c,p] of [[263704,'ffe3a1',48],[263501,'b6ffde',39],[263854,'ffe3b5',26],[263860,'ffd494',37]]){
   const [x,y,z,a,width]=D.slice(12*id,12*id+5);
   if(abs(y-12.93)>.01)throw Error('Shop canopy '+id);
   const [X,Z]=at(x,z,a,0,-.46);
   put('shop strip',X,12.875,Z,a,width-.44,.05,.14,c,7,1.28);
   light('shop '+id,X,12.79,Z,-sin(a)*.53,-1,-cos(a)*.53,p,id===263501?[.62,1,.83]:warm,8,6);
 }
 for(const [id,c] of [[264687,'f8bd77'],[264688,'ffdfa1'],[263504,'accfc1'],[264456,'f5ca91']]){
   const [x,y,z,a,b,h,d]=D.slice(12*id,12*id+7);
   if(abs(y-10.38)>.01||abs(d-.20)>.01)throw Error('Stair bay '+id);
   const [X,Z]=at(x,z,a,b*.26,-d*.5-.044);
   put('stair case',X,y+.42,Z,a,b*.31,2.04,.074,steel);
   for(const s of [-1,1]){
     const [u,v]=at(X,Z,a,s*b*.07,-.048);
     put('stair light',u,y+.52,v,a,.127*b,1.81,.025,c,7,s===1?.66:.37);
   }
   const [u,v]=at(X,Z,a,0,-.11);
   light('stair '+id,u,y+1.92,v,-sin(a),-.65,-cos(a),18,white,6,6,.11);
 }
 const first=D.length/12,data=new Float32Array(D.length+parts.length*12);
 data.set(D);let k=first;
 for(const [key,list] of groups){
   const mesh=key.split('-')[1],start=k,lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
   for(const t of list){
     data.set(t.r,k*12);t.id=k++;
     const [x,y,z,a,b,h,d]=t.r,r=hypot(b,d)*.5;
     [x,y+h*.5,z].forEach((c,i)=>{const q=i===1?h/2:r;lo[i]=Math.min(lo[i],c-q);hi[i]=Math.max(hi[i],c+q)});
   }
   const [x,y,z]=lo.map((c,i)=>(c+hi[i])*.5);
   w.draws.push({mesh,first:start,count:list.length,x,y,z,r:.1+hypot(...lo.map((c,i)=>hi[i]-c))*.5});
 }
 w.data=data;w.copies=k;
 // Keep only a local bank active. No shader or engine changes. Use the
 // actual window dimmer so day and night can reuse the same private page.
 const off=w.lights.byteLength,bank=new Float32Array(16*12),initial=new Float32Array(w.lights.length+bank.length);
 initial.set(w.lights);w.lights=initial;
 const air=w.air,update=w.lamps;
 let gain=0,last='',active=[];
 w.air=(s,...args)=>{air?.(s,...args);gain=Math.max(0,Math.min(1,(s.windows-.1)/.84))};
 w.lamps=(eye,write)=>{
   update?.(eye,write);
   const [x,y,z]=eye,near=gain>0&&x>38&&x<380&&z>7480&&z<7870&&y<80;
   const gap=({r})=>Math.hypot(x-r[0],y-r[1],z-r[2]);
   const list=near?lamp.filter(t=>gap(t)<68).sort((a,b)=>gap(a)-gap(b)).slice(0,16):[];
   const key=list.length?list.map(t=>t.name).join(',')+' '+gain:'';
   if(last===key)return;
   last=key;bank.fill(0);active.length=0;
   list.forEach((t,j)=>{
     bank.set(t.r,12*j);active.push(t.name);
     for(let k=4;k<=6;k++)bank[12*j+k]*=gain;
   });
   write(off,bank);
 };
 w.schoolLanes={first,parts,changed,roofs,lamp,active,off};
}
export function stage(){
 ready();assert(existsSync(join(repo,'research/school-lanes.png')));
 const source=join(before,'capital'),{lots}=json(study);
 assert(lots.length===30&&json(join(before,'walks.json')).errors.length===0);
 mkdirSync(home,{recursive:true});
 const folder=mkdtempSync(join(home,'arcade-')),root=snapshot(folder,source),pages=join(folder,'pages');
 mkdirSync(pages);
 const entry=join(root,'src/chunk/interiors.js'),script=read(entry),needle="  if(name==='city')threadDusk(world);";
 assert.equal(script.split(needle).length,2);
 const schedule=lots.map(t=>[t.id,...t.extension]);
 const add="  if(name==='city')streetLayer(world,"+JSON.stringify(schedule)+");\n";
 writeFileSync(entry,streetLayer.toString()+'\n'+script.replace(needle,add+needle));
 ready();
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 save(file,{root,folder,source,before,pages,views:{...views,...lanes}});
 console.log(folder);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage();
