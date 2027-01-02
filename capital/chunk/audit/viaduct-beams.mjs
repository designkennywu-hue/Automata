// Direct contribution of the six B29 point/spot lights to sampled
// surfaces in the B1 eye. No colour grading, weather or temporal light.
import {json,save} from './idle-city-base.mjs';
import assert from 'node:assert/strict';
const dir='/tmp/astra-b38/island',source=json(dir+'/source.json');
const {scan,lamps}=source;
const round=n=>+n.toFixed(4);
function beam(l,[i,j,id,key,x,y,z,nx,ny,nz]){
 const a=x-l[0],b=y-l[1],c=z-l[2],d2=a*a+b*b+c*c;
 if(!d2||d2>=l[3]**2)return 0;
 const d=Math.sqrt(d2),face=-(nx*a+ny*b+nz*c)/d;
 if(face<=0)return 0;
 const m=(a*l[8]+b*l[9]+c*l[10])/d;
 const t=Math.max(0,Math.min(1,(m-l[11])/Math.min(.35,1-l[11])));
 return (.2126*l[4]+.7152*l[5]+.0722*l[6])*t*t*(3-2*t)*face*(1-d2/l[3]**2)**2/(d2+l[7]);
}
function labels(row){
 const [i,j,id,k,x,y,z,nx,ny,nz]=row;
 if(k==='steel'||k==='deck')return ny<-.62?(y<22?'low ceiling':'high ceiling'):'deck edge';
 if(k==='junction')return z<6828?'island apron':'junction';
 if(k==='stall')return 'stall';
 if(id===13476)return 'island pier';
 if(id===13499||id===13500||id===13501)return 'next piers';
 return 'other';
}
function survey(lights){
 const groups={},counts=[];
 for(const r of scan){
  const k=labels(r),group=groups[k]??=[];
  let total=0;
  lights.forEach(({l},i)=>{
   const z=beam(l,r);total+=z;
   const records=counts[i]??={};
   if(z>.01){const rec=records[k]??={n:0,peak:0};rec.n++;rec.peak=round(Math.max(rec.peak,z))}
  });
  group.push(total);
 }
 const summary={};
 for(const [k,arr] of Object.entries(groups)){
  arr.sort((x,y)=>x-y);
  const pct=n=>round(arr[Math.floor((arr.length-1)*n)]);
  summary[k]={n:arr.length,above:arr.filter(x=>x>.1).length,p50:pct(.5),p90:pct(.9),p99:pct(.99),peak:pct(1)};
 }
 return {lamps:lights.map(({name,l},i)=>({name,from:l.slice(0,3).map(round),aim:l.slice(8,11).map(round),reach:l[3],power:l.slice(4,7).map(round),pad:l[7],cut:round(l[11]),hits:counts[i]})),summary};
}
function spot(name,from,to,radius,col,power,soft,cut){
 const v=to.map((p,i)=>p-from[i]),d=Math.hypot(...v);
 assert(d<radius,name);
 return {name,from,to,radius,col,power,soft,cut,l:[...from,radius,...col.map(x=>x*power),soft,...v.map(x=>x/d),cut]};
}
const warm=[1,.645,.32],cool=[.51,.76,1],white=[1,.79,.52];
const task=spot('counter',[60.18,12.96,6807.55],[61.4,11.29,6806.6],6,white,34,2,-.52);
const floor=spot('apron',[61.4,17.48,6830.4],[57.3,10.07,6815.2],43,warm,1600,345,.04);
const soffit=spot('soffit',[58.1,13.46,6808.91],[53.6,18,6830.5],46,cool,4400,330,.35);
const returnLight=spot('upper return',[57.58,13.46,6807.1],[49.3,24,6794.2],52,white,2020,720,-.12);
const east=spot('east pier',[90,17.37,6835.4],[105.2,13.45,6836.6],41,cool,1860,220,-.05);
const press=spot('Press',[109.2,13.29,6901.28],[108.2,10.2,6900.91],10,warm,55,5,-.46);
const five=[task,floor,soffit,east,press],six=[...five,returnLight];
const report={page:source.page,rows:scan.length,before:survey(lamps),five:survey(five),six:survey(six)};
for(const light of report.before.lamps)console.log(light.name,JSON.stringify(light.hits));
for(const k of ['low ceiling','high ceiling','island apron','junction','island pier','next piers']){
 console.log(k,...['before','five','six'].map(t=>{const {n,above,p90,p99}=report[t].summary[k];return [above+'/'+n,p90,p99].join(' ')}));
}
save(dir+'/beams.json',report);
save(dir+'/fixtures.json',six.map(({l,...s})=>s));
