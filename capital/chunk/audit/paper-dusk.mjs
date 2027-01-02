// Private generation only. The bank is already present and contiguous.
// Preserve the existing active-room uploads and avoid writes on a steady sky.
export function duskBank(w,first,count){
 const power=w.lights.subarray(first*12,(first+count)*12);
 if(first<0||power.length!==count*12||!count)throw Error('Missing lamps');
 const full=power.slice(),live=power.slice();
 const air=w.air,lamps=w.lamps;
 let strength=0,last=0;
 for(let i=0;i<power.length;i+=12)power.fill(0,i+4,i+7);
 w.air=(settings,...args)=>{
  air?.(settings,...args);
  strength=Math.min(1,Math.max(0,(1.75-settings.sky)/1.20));
 };
 w.lamps=(eye,write)=>{
  lamps?.(eye,write);
  if(last===strength)return;
  for(let i=0;i<full.length;i+=12)for(let j=4;j<=6;j++)live[i+j]=full[i+j]*strength;
  write(first*48,live);last=strength;
 };
}
// A pole over the traffic lane can cast through the deck edge. Aim back
// towards the pavement and keep the cone clear of the underside.
export function paperAim(l){
 const length=Math.hypot(l[8],l[10]),t=Math.hypot(8.2,8.1);
 // Shift the source 42.5 cm towards the pavement, still 2.5 cm
 // inside the end of the existing 90 cm lens.
 l[0]+=.425*l[8]/length;l[2]+=.425*l[10]/length;
 const scale=8.2/(length*t);
 l[8]*=scale;l[9]=-8.1/t;l[10]*=scale;l[11]=.74;
}

// No change to contact volumes. A sign's local +Z face takes a horizontal
// atlas row. Turn the frame and exchange width for depth in the same box.
export function paperShops(w){
 const base=w.paperStreet.source,D=w.data,lamps=w.lights;
 if(base!==218||lamps.length!==(base+3)*12)throw Error('Paper light bank');
 const bank=new Float32Array(lamps.length+24);
 bank.set(lamps);
 for(let i=0;i<3;i++)paperAim(bank.subarray(12*(base+i),12*(base+i+1)));
 const add=(index,fixture,dx,dz,power)=>{
  const o=fixture*12;
  if(D[o+7]!==7||Math.abs(D[o+1]-12.365)>.002)throw Error('Suspended light '+fixture);
  const a=D[o+3],c=Math.cos(a),s=Math.sin(a),n=Math.hypot(dx,1.34,dz);
  // Move along the existing suspended fitting towards the sales point.
  const slide=Math.min(1.57,dx);
  bank.set([D[o]+c*slide,12.31,D[o+2]-s*slide,7.85,power,power*.71,power*.43,2.9,
   (c*dx+s*dz)/n,-1.34/n,(-s*dx+c*dz)/n,-.20],12*(base+index));
 };
 add(3,103504,2.06,1.15,35);
 add(4,103546,4.48,.75,76);
 for(const [i,label,tint] of [[105574,21,[.25,.068,.017]],[105576,20,[.046,.115,.108]],[105578,13,[.108,.050,.028]]]){
  const o=12*i;
  if(D[o+7]!==8195||Math.abs(D[o+4]-.024)>.001||Math.abs(D[o+6]-.74)>.01)throw Error('Menu '+i);
  D[o+3]-=Math.PI/2;
  const thin=D[o+4];D[o+4]=D[o+6];D[o+6]=thin;
  D.set([71,...tint,32+label],o+7);
 }
 // Only these two established crowns enter the top of the lens at 20/30 m.
 for(const id of [102102,102103]){
  if(!w.paperStreet.trees.includes(id))throw Error('Missing crown '+id);
  const off=12*id;
  D.set([.167,.383,.118],off+8);
 }
 w.lights=bank;duskBank(w,base,5);
}
