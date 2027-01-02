// T-090. Gate 1 only. Single static kit with no changes to lanes or piers.
// u goes out along the north road, v goes east, h above the island.
export function printStall(w,fit){
 if(!w.listen||w.printStall||w.data.length!==w.copies*12)throw Error('Print stall needs the joined City');
 const {cos,sin,atan2,hypot}=Math;
 const [A,B]=fit.corners;
 const a=atan2(A[1]-B[1],B[0]-A[0]),c=cos(a),s=sin(a);
 const point=(u,v,h)=>[A[0]+c*(u-35)+s*(v+3.86),10.30+h,A[1]-s*(u-35)+c*(v+3.86)];
 const rows=[],lamps=[],tags=[],sources=[];
 const ink=[.023,.048,.067],enamel=[.027,.181,.18],cream=[.802,.655,.418],
  vermilion=[.62,.077,.028],paper=[1,.685,.305],steel=[.25,.286,.30];
 const metal=8201,plaster=8393,glow=7;
 function block(name,u,U,v,V,h,H,col,m=metal,t=.27){
  if(!(35<=u&&u<U&&U<=37.7&&-3.86<=v&&v<V&&V<=2.56&&0<=h&&h<H&&H<=3.10))
   throw Error('Stall outside surveyed volume '+name);
  tags.push(name);
  rows.push(...point((u+U)/2,(v+V)/2,h),a,U-u,H-h,V-v,m,...col,t);
 }
 // Broad sheet towards the hub. Counter and collection slot face the refuge.
 block('press case',35.22,35.72,-3.64,2.34,0,2.78,enamel);
 block('base',35.10,35.22,-3.64,2.34,0,.46,ink);
 block('mount',35.09,35.22,-3.64,2.34,.46,2.78,ink);
 block('proof',35.065,35.09,-3.41,.58,.69,2.58,paper,glow,1.25);
 block('seal',35.035,35.065,-3.14,-2.25,1.42,2.31,vermilion,plaster);
 block('masthead',35.034,35.065,-2.05,.30,2.00,2.30,ink);
 block('rule',35.034,35.065,-2.05,.30,1.72,1.82,ink);
 block('column',35.034,35.065,-2.05,-1.44,.92,1.55,ink);
 block('column',35.034,35.065,-1.32,.30,.92,1.55,enamel);
 block('delivery shutter',35.042,35.09,.78,2.15,.72,2.53,steel);
 block('transfer slot',35.012,35.042,.88,2.05,1.13,1.40,ink);
 block('lip',35,35.042,.82,2.11,1.04,1.13,vermilion);
 block('counter',36.86,37.52,-3.64,.72,0,.93,enamel);
 block('counter top',36.78,37.61,-3.74,.85,.93,1.01,cream,plaster);
 block('return bin',36.86,37.52,1.26,2.34,0,1.38,vermilion);
 for(const v of [-3.64,2.17])block('post',36.90,37.07,v,v+.17,v<0?1.01:1.38,2.78,ink);
 block('hood',35,37.7,-3.86,2.56,2.78,2.96,enamel);
 block('raised rim',35.04,37.66,-3.82,2.52,2.96,3.10,ink);
 block('task lamp',36.36,36.55,-3.36,1.62,2.74,2.78,paper,glow,1.92);
 function light(name,from,to,radius,col,power,soft,cut){
  const d=to.map((x,i)=>x-from[i]),n=hypot(...d);
  if(!n||radius<n)throw Error('Unlit target '+name);
  sources.push({name,from,to,radius});
  lamps.push(...from,radius,...col.map(x=>x*power),soft,...d.map(x=>x/n),cut);
 }
 // Warm paper and work apron against cool reflected deck light. Keep sources
 // local and use the existing light records without new per-frame updates.
 light('counter',point(36.46,-.87,2.67),point(38.6,-1.8,0),7,paper,18,1.5,-.32);
 light('forecourt',point(34.91,-1.42,2.49),point(29,-1.42,0),17,[1,.55,.22],105,5,-.2);
 light('soffit',point(35.3,-.6,3.14),point(31,-.6,22.9),35,[.45,.73,1],620,28,.26);
 light('north pier',point(37.46,1.93,3.15),[61.3,15,6799.15],20,[1,.61,.25],148,7,.24);
 light('east pier',[105.22,15.15,6835.4],[99.4,10.19,6820.5],28,[.42,.79,1],245,16,-.05);
 light('approach',[104.95,15.22,6844.7],[103.69,10.19,6868.13],35,[.47,.76,1],385,20,-.19);
 const first=w.copies,count=rows.length/12;
 const [x,y,z]=point(36.35,-.65,1.55),r=hypot(1.35,3.21,1.55)+.025;
 const add=(old,extra)=>{const out=new Float32Array(old.length+extra.length);out.set(old);out.set(extra,old.length);return out};
 w.data=add(w.data,rows);w.lights=add(w.lights,lamps);
 w.draws.push({mesh:'box',first,count,x,y,z,r});
 for(let i=first;i<first+count;i++)w.solids.push(['box',...w.data.slice(12*i,12*i+7),'plain']);
 w.copies+=count;
 w.printStall={first,count,tags,sources,x,y,z,r};
}
