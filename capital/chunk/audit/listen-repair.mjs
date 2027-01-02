// City 8. Repair only the approved B25 arcade in a private source snapshot.
import {join} from 'node:path';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {hold,src,read,json,digest,save,replaceOnce} from './idle-city-base.mjs';
import {streetLens} from './listen-stage.mjs';
export const home='/tmp/astra-b26/hall',paths=home+'/paths.json';
const input='/tmp/astra-b24/listen/market-hlaii4',before=input+'/capital';
const {sin,cos,abs,PI,atan2,hypot}=Math;
const rows=json(home+'/before.json').rows,at=i=>rows.find(r=>r.i===i).r;
const channel=v=>[(v>>16)&255,(v>>8)&255,v&255].map(c=>(c/255)**2.2);
const ink=0x20323d,sea=0x197879,sage=0x73948c,cream=0xffdb96,rust=0xba4f29,brass=0xd39b40;
const coat=-74.25,lit=-74.5;
function fixture(model,name){
 const list=[];
 function frame(r){
   const [x,,z,a]=r,c=cos(a),s=sin(a);
   const place=(u,v)=>[x+u*c-v*s,z-u*s-v*c];
   const box=(u,v,y,b,d,h,rgb,seed=coat)=>{
     assert([u,v,y,b,d,h,rgb].every(Number.isFinite)&&Math.min(b,d,h)>.001);
     const [X,Z]=place(u,v);
     list.push([X,y,Z,a,b,h,d,8208,...channel(rgb),seed]);
   };
   const light=(u,v,y)=>{
     const [X,Z]=place(u,v);
     model.lights.push(X,y,Z,5.9,15.6,8.4,3.35,1.2,0,-1,0,-.42);
   };
   return {box,light};
 }
 function end(){
   const first=model.data.length/12;
   const centre=[0,1,2].map(i=>list.reduce((s,r)=>s+r[i],0)/list.length);
   const [x,y,z]=centre,r=Math.max(...list.map(t=>hypot(t[0]-x,t[1]-y,t[2]-z)+hypot(...t.slice(4,7))));
   model.draws.push({mesh:'box',first,count:list.length,x,y,z,r,near:480});
   model.data.push(...list.flat());return {name,first,count:list.length,r};
 }
 return {frame,end};
}
function cabinets(m){
 const kit=fixture(m,'street cases');
 for(const [j,i] of [23030,23031,23032].entries()){
   const r=at(i).slice();r[0]-=.10*sin(r[3]);r[2]-=.10*cos(r[3]);
   const {box}=kit.frame(r),v=r[6]/2,y=r[1];
   assert(r[4]===.5&&abs(r[5]-1.05)<.001);
   // Leave the collision case intact. Model both accessible service ends.
   const color=[rust,0x46616a,0x98acaa][j];
   for(const sign of [-1,1]){
     const add=(u,depth,H,b,d,h,col)=>box(u,sign*(v+depth),y+H,b,d,h,col);
     add(0,.007,.114,.454,.014,.89,ink);
     add(0,.02,.136,.416,.012,.845,color);
     for(let k=0;k<6;k++)add(-.015,.032,.225+k*.035,.27,.012,.015,ink);
     add(-.042,.03,.762,.217,.008,.116,cream);
     for(let k=0;k<2+j;k++)add(-.117+k*.047,.036,.782,.019,.004,.064,ink);
     add(.14,.04,.536,.035,.028,.106,ink);
     for(const h of [.19,.815])add(-.206,.032,h,.027,.025,.082,brass);
   }
   for(const side of [-1,1]){
     box(side*.255,0,y+.146,.01,r[6]-.08,.82,color);
     for(let k=0;k<2;k++)box(side*.263,(k-.5)*r[6]*.48,y+.174,.006,r[6]*.435,.755,ink);
     for(const s of [-1,1]){
       const z=s*r[6]*.24;
       box(side*.269,z,y+.192,.006,r[6]*.42,.716,color);
       for(let k=0;k<5;k++)box(side*.276,z,y+.681+k*.036,.008,.409,.012,ink);
       box(side*.278,z,y+.419,.012,.153,.112,cream);
       for(let k=0;k<2+j;k++)box(side*.287,z-.05+k*.029,y+.442,.006,.014,.067,ink);
     }
   }
   box(0,0,y+.008,.524,r[6]+.034,.102,ink);
   box(0,0,y+1.05,.544,r[6]+.055,.047,0x607473);
 }
 return kit.end();
}
function ticket(m){
 // Existing North-facing ground window of house 22141. The left jamb,
 // sill, shade, metal transom and display share the old opening. The front
 // door to its east is beyond local u=2.7. Nothing crosses the street.
 const kit=fixture(m,'record exchange'),r=at(208670),{box,light}=kit.frame(r);
 assert(r[7]===66&&r[4]>3.9&&r[5]>1.38);
 const tile=0xffaf50;
 box(0,.134,10.914,3.94,.087,1.343,0x995023);
 for(let j=0;j<5;j++){
   const u=(j-2)*.772;
   box(u,.186,10.977,.744,.017,1.24,j===2?0xffdc8e:tile,lit);
   for(let k=0;k<3;k++){
     const y=11.025+k*.392;
     if(j===2&&k>0)continue;
     box(u,.305,y,.75,.239,.045,ink);
     for(let l=0;l<3;l++){
       box(u+(l-1)*.22,.301,y+.045,.195,.076,.208,[sea,cream,rust,brass,ink][(l+k*3+j*2)%5]);
       box(u+(l-1)*.22,.344,y+.113,.083,.010,.071,[cream,sea,ink][(k+l+j)%3]);
     }
   }
 }
 for(let j=0;j<=5;j++)box((j-2.5)*.772,.313,10.934,.039,.246,1.339,ink);
 box(0,.35,10.913,4.073,.542,.064,sea);
 box(0,.424,12.269,4.086,.634,.075,ink);
 for(let j=0;j<2;j++){
   box((j-.5)*3.74,.516,12.344,.074,.079,.606,sea);
   box((j-.5)*3.74,.269,12.847,.074,.549,.072,sea);
 }
 box(0,.656,12.88,4.262,1.178,.145,sea);
 box(0,1.162,13.025,4.23,.102,.676,ink);
 for(let j=0;j<3;j++){
   const u=1.39*(j-1);
   box(u,.816,12.834,1.302,.357,.046,cream,lit);
   light(u,.816,12.793);
 }
 for(let j=0;j<2;j++)box(0,1.226,13.035+j*.597,4.214,.026,.042,tile,lit);
 // A three-letter ticket sign and two strips of five perforations.
 const glyphs=['111010010010010','111010010010111','101101010101101'];
 for(let j=0;j<3;j++)for(let k=0;k<15;k++)if(glyphs[j][k]==='1'){
   box((1-j)*.415+(k%3-1)*.093,1.229,13.53-.096*Math.floor(k/3),.091,.032,.092,cream,lit);
 }
 for(const s of [-1,1]){
   box(1.35*s,1.228,13.304,.936,.03,.09,sea,lit);
   for(let j=0;j<5;j++)box((.976+.192*j)*s,1.228,13.439,.094,.03,.065,brass,lit);
 }
 return kit.end();
}
function material(f){
 // The B14 strip at layer 1 is paint. The joined City strip there is
 // brick. Use only the original paint equation on these eleven units.
 const end='    if(f==8393u && seed==-59.25 && gn.y< -.62){\n      let axis59=';
 return replaceOnce(f,end,`
    if(f==8208u && seed==-2. && o.w.x> -653.5 && o.w.x< -621.8 &&
       o.w.z>5908. && o.w.z<5986.7){
      col=I.c.rgb*(.976+.038*big+.014*mid);
      n=gn; rough=.374+.038*mid; metal=.06; em=vec3f(0.);
    }
    if(f==8208u && (seed==-74.25 || seed==-74.5)){
      n=gn; metal=.115; col=I.c.rgb*(.978+.033*mid+.017*fine);
      rough=.43+.039*mid; em=vec3f(0.);
      if(seed==-74.5){
        metal=0.; rough=.31;
        em=I.c.rgb*mix(2.34,.41,clamp(g.fwd.w,0.,1.));
      }
    }
`+end);
}
function recoat(w){
 for(const id of [23030,23031,23032]){
   const j=id*12;
   if(w.data[j+4]!==.5||Math.abs(w.data[j+5]-1.05)>.001)throw Error('West hardware '+id);
   const x=w.data[j],z=w.data[j+2],a=w.data[j+3];
   const body=w.solids.filter(q=>q[0]==='box'&&Math.abs(q[1]-x)<.001&&Math.abs(q[3]-z)<.001&&Math.abs(q[5]-.5)<.001);
   if(body.length>1)throw Error('Duplicate cabinet '+id);
   const X=x-.10*Math.sin(a),Z=z-.10*Math.cos(a);
   for(const q of body){q[1]=X;q[3]=Z}
   w.data[j]=X;w.data[j+2]=Z;
   for(const d of w.draws)if(id>=d.first&&id<d.first+d.count&&d.r>0)d.r+=.10;
   w.data[j+7]=8208;w.data[j+11]=-74.25;
 }
}
export function stage(build=false){
 hold();mkdirSync(home,{recursive:true});
 assert.equal(digest(src+'/src/fleet.js'),digest(before+'/src/fleet.js'));
 const folder=mkdtempSync(home+'/end-'),root=snapshot(folder,before),pages=join(folder,'pages');
 mkdirSync(pages);
 const path=n=>join(root,'src/chunk',n);
 const m=json(path('listen.json')),fit=json(input+'/fit.json');
 assert.equal(m.data.length/12,178);
 const affected=m.draws.filter(d=>m.data[d.first*12+11]===-2).map(d=>d.mesh);
 assert.equal(affected.length,11);
 const cases=cabinets(m),window=ticket(m);
 Object.assign(m.views,streetLens(-640.69,5907.92,-638.35,5940.5,1.835,4.73,65));
 const lens=(name,x,z,X,Z,y,Y,fov)=>{
   for(const mood of ['day','night'])m.views[name+'-'+mood]={x,y,z,dist:0,
     yaw:atan2(x-X,z-Z)*180/PI,pitch:atan2(y-Y,hypot(x-X,z-Z))*180/PI,fov,mood};
 };
 lens('listenTix',-635.9,5986.48,-635.28,5995,11.82,12.16,58);
 lens('listenMeter',-640.58,5906.66,-642.71,5909.52,11.73,10.78,54);
 save(path('listen.json'),m);
 const entry=path('interiors.js'),anchor='installArcade(world,listenData,stageLay);';
 writeFileSync(entry,recoat.toString()+'\n'+replaceOnce(read(entry),anchor,'{'+anchor+'recoat(world);}'));
 const finish=path('finish-look.js');writeFileSync(finish,material(read(finish)));
 const site={root,folder,pages,before:input,source:before,sourceFolder:input,affected,cases,window,build};
 save(folder+'/fit.json',{...fit,views:m.views,built:m.data.length/12});
 if(build){
   hold();execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 }
 save(paths,site);console.log(folder,cases,window);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage(process.argv.includes('--build'));
