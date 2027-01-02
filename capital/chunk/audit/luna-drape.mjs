// T-042. A partial curtain with folded hems and a lamp in the visible half.
// At noon the entire relief fits inside the original opaque day pane. The
// aperture, centre mullion, moon, concrete and every other bay stay fixed.
import assert from 'node:assert/strict';

export function fitDrape(spec){
 const pane=spec.roomHours.luna.index;
 const original=spec.data.slice(pane*12,pane*12+12);
 const [X,Y,Z,a,w,h,d]=original;
 assert.deepEqual([w,h,d,...original.slice(7)],[2.91,1.82,.136,7,1,.769,.525,.1851]);
 const s=Math.sin(a),c=Math.cos(a);
 const palette={
   ink:[.010,.013,.016],shade:[.053,.040,.033],
   silk:[.14,.079,.046],edge:[.246,.159,.089],light:[.64,.39,.18]
 };
 const start=spec.draws.length,layers=new Map(Object.keys(palette).map(k=>[k,[]]));
 const push=(key,P)=>{
   const [A,B,C]=P,U=B.map((v,i)=>v-A[i]),V=C.map((v,i)=>v-A[i]);
   const n=[U[1]*V[2]-V[1]*U[2],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];
   assert(n[2]>1e-7);
   const N=n.map(v=>v/Math.hypot(...n));
   for(const [x,y,v] of P)assert(Math.abs(x)<w/2&&y>0&&y<h&&v>.001&&v<.039);
   layers.get(key).push({P,N:P.map(()=>N)});
 };
 const box=(k,x,y,W,H,z)=>push(k,[[x,y,z],[x+W,y,z],[x+W,y+H,z],[x,y+H,z]]);
 // The print, chest and pendant occupy the open left leaf. Keep the
 // suspension isolated against a quiet field at long viewing distances.
 box('shade',-1.448,.009,2.896,.39,.007);
 box('ink',-1.448,.363,2.896,.046,.010);
 box('shade',-.724,.69,.619,.624,.007);
 box('edge',-.692,.725,.556,.552,.010);
 box('silk',-.652,.766,.476,.474,.012);
 push('shade',[[-.652,.77,.014],[-.18,.77,.014],[-.18,1.004,.014],[-.652,.867,.014]]);
 box('edge',-.427,.955,.103,.103,.016);
 box('ink',-1.085,1.267,.023,.544,.011);
 push('silk',[[-1.33,1.17,.015],[-.812,1.17,.015],[-.919,1.34,.015],[-1.235,1.34,.015]]);
 box('light',-1.331,1.135,.519,.044,.018);
 box('edge',-1.127,1.088,.108,.043,.017);
 for(const [j,H] of [.212,.245,.185,.266].entries())
  box(j%2?'ink':'silk',-.49+j*.078,.409,.07,H,.012);
 box('ink',-1.179,.419,.365,.068,.013);
 box('edge',-1.114,.491,.274,.044,.014);
 // Each pleat has a recessed valley, return, lit lip and a broad face.
 // Vary the pitch and tilt of the folds but share all vertical boundaries.
 const folds=[-.118,.042,.19,.395,.553,.755,.928,1.076,1.25,1.447];
 const curve=(x,v)=>[x+.027*Math.sin((x+.118)*2.1)*Math.sin((1.447-x)*1.5),.066+v*.6,v];
 const top=(x,v)=>[x,1.804,v];
 for(let j=0;j<folds.length-1;j++){
   const left=folds[j],width=folds[j+1]-left;
   const points=[[0,.020],[.16,.016],[.34,.032],[.49,.037],[1,.020]];
   for(let i=0;i<4;i++){
     const [u,z]=points[i],[r,t]=points[i+1],l=left+u*width,b=left+r*width;
     const A=curve(l,z),B=curve(b,t),C=top(b,t),D=top(l,z);
     const band=(a,b,f)=>a.map((v,k)=>v+f*(b[k]-v));
     const E=band(A,D,.026),F=band(B,C,.026);
     push(['shade','silk','edge','silk'][i],[E,F,C,D]);
     push(i===2?'silk':'shade',[A,B,F,E]);
   }
 }
 box('ink',-1.449,1.735,2.898,.073,.038);
 const night=[];
 for(const [key,faces] of layers){
   const first=spec.draws.length,mesh='cwLunaFold_'+key;
   assert(!spec.rails[mesh]);spec.rails[mesh]=faces;
   const row=[X,Y,Z,a,1,1,1,8208,...palette[key],-14];
   spec.draws.push({mesh,first,count:1,x:X,y:Y+h/2,z:Z,r:2.1});spec.data.push(...row);
   row[0]+=s*.068;row[2]+=c*.068;
   night.push(...row);
 }
 const late=[...original.slice(0,7),8208,.189,.108,.055,-14];
 spec.roomHours.drape={start,night,late};
 return {start,pane,draws:layers.size,triangles:[...layers.values()].reduce((a,b)=>a+b.length*2,0),
         folds:folds.length-1,share:(folds.at(-1)-folds[0])/w,late};
}

export function dusk(w,settings){
 const {first,night,luna,drape}=settings;
 const where=i=>w.draws[i].first;
 const writes=[[where(first),night],[where(luna.index),drape.late],[where(drape.start),drape.night]].map(([at,a])=>{
   if(at+a.length/12>w.copies)throw Error('Partial window buffer');
   return [at,w.data.slice(at*12,at*12+a.length),new Float32Array(a)];
 });
 let active=false;
 w.lightWindows=(engine,hour)=>{
   if((hour==='night')===active)return;
   active=hour==='night';
   for(const [at,day,evening] of writes)engine.moveMany(at,active?evening:day);
 };
}
