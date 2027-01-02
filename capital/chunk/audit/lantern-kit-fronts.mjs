// Matched orthographic frontages. No perspective, shade model, CGI or
// post-processing. All dimensions from the two local-coordinate studies.
import {base,json,out,swatches,local} from './lantern-kit-base.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
const {after}=json(join(out,'paths.json'));
const old=base.boxes.filter(t=>t.id==='B1'||t.id==='C1');
const now=json(join(after.folder,'architecture.json')).parts.filter(t=>t.id==='B1'||t.id==='C1');
const model=json(join(after.root,'src/chunk/junction63.json'));
const width=1500,height=1214,s=22,ground=571;
const x=v=>843+v*s,y=(h,b)=>b-(h-.38)*s;
const ink='#1f3d43',off='#fcfbf6',grey='#6f7976',guide='#c8cbc2',accent='#aa4d30';
const a=['<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">',
'<rect width="100%" height="100%" fill="'+off+'"/>',
'<g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="'+ink+'">'];
const n=x=>Math.round(x*100)/100;
const text=(X,Y,m,size=16,bold=400,fill=ink,anchor='start')=>a.push('<text x="'+n(X)+'" y="'+n(Y)+'" font-size="'+size+'" font-weight="'+bold+'" text-anchor="'+anchor+'" fill="'+fill+'">'+m+'</text>');
const line=(X,Y,X1,Y1,c=ink,w=1,dash='')=>a.push('<path d="M'+n(X)+' '+n(Y)+' L'+n(X1)+' '+n(Y1)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+(dash||'none')+'"/>');
const box=(u,v,U,V,c,stroke='none')=>a.push('<rect x="'+n(u)+'" y="'+n(v)+'" width="'+n(U-u)+'" height="'+n(V-v)+'" fill="'+c+'" stroke="'+stroke+'" stroke-width=".5"/>');
const head=(X,Y,t)=>text(X,Y,t,17,650);
text(95,47,'CITY    /    08        +        JUNCTION 63        /        T-055',16,600,accent);
text(95,92,'Lantern Street from the rim road',39,620);
text(1415,62,'West elevations   ·   same scale',19,500,ink,'end');
text(1415,89,'22 px per metre   ·   levels above the shop pavement',17,400,grey,'end');
line(95,112,1415,112,ink,1.5);
const band=[-34,-6,6,26];
function elevation(b,parts,afterKit){
 const first=afterKit?'B19    /    TWO WORKING CORNERS':'B17    /    APPROVED BLOCKS';
 const baseY=afterKit?639:153;
 head(95,baseY,first);
 const hMax=afterKit?21.41:16.78;
 const ticks=[.38,5.18,8.08,10.98,13.88,16.78];
 for(const h of ticks){
   const Y=y(h,b);
   line(82,Y,1415,Y,guide,.9,'3 6');
   text(72,Y+5,'+'+(h-.38).toFixed(1),14,500,grey,'end');
 }
 for(const v of band)line(x(v),y(hMax,b),x(v),b,guide,.85,'4 4');
 const projection=parts.map(p=>({...p,fill:'#'+(p.color?base.palette[p.color]:swatches[p.tone]??base.palette[p.tone])}));
 // Project actual spoke, hub and rim triangles in their world coordinates.
 if(afterKit)for(const key of ['ln_tyres','ln_hubs']){
   const data=model.shapes[key];
   for(let i=0;i<data.length;i+=18){
     const pts=[];
     for(let j=0;j<3;j++){
       const offset=i+6*j,[u,v]=local([data[offset],data[offset+2]]);
       pts.push({u,v,y:data[offset+1]-10});
     }
     projection.push({u:Math.min(...pts.map(q=>q.u)),pts,fill:key==='ln_tyres'?'#25373d':'#d69949'});
   }
 }
 for(const p of projection.sort((a,b)=>b.u-a.u)){
   if(p.pts){
     const coords=p.pts.map(q=>n(x(q.v))+','+n(y(q.y,b))).join(' ');
     a.push('<polygon points="'+coords+'" fill="'+p.fill+'"/>');continue;
   }
   const detail=p.V-p.v<.35||p.Y-p.y<.35;
   box(x(p.v),y(p.Y,b),x(p.V),Math.min(b,y(p.y,b)),p.fill,detail?'none':'#34434a55');
 }
 line(82,b,1415,b,ink,1.55);
 line(x(-3),b+2,x(3),b+2,'#737a77',4);
 const dims=[[-34,-6,'28 m    ·    lantern workshop and four levels of flats'],[-6,6,'12 m    ·    street and walks'],[6,26,'20 m    ·    cycle intake and three levels of flats']];
 for(const [l,r,title] of dims){
   line(x(l),b+6,x(l),b+31,grey,.8);
   line(x(r),b+6,x(r),b+31,grey,.8);
   text(x((l+r)/2),b+25,title,16,550,ink,'middle');
 }
}
elevation(ground,old,false);
elevation(1115,[...old.filter(t=>!t.enclosed&&t.y<.01),...now],true);
const labelled=(v,t,b=1115)=>{
 line(x(v),b+32,x(v),b+47,accent,1.55);
 text(x(v),b+66,t,15,580,accent,'middle');
};
for(const [v,t] of [[-24.9,'Stock room'],[-19.7,'Flats'],[-15.43,'Shop'],[-11.43,'Pickup'],[11.99,'Bench'],[15.56,'Intake'],[19.8,'Flats'],[23.7,'Store']])labelled(v,t);
text(1415,635,'Projected from the model. Adjacent blocks, terrain and the festival lantern are omitted.',15,400,grey,'end');
a.push('</g></svg>');
writeFileSync(join(out,'lantern-kit-fronts.svg'),a.join('\n'));
