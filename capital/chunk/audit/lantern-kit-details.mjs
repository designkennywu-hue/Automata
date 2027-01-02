// Small fittings at walking height. The original masonry carries each
// group. Nothing stands on the through pavement or hangs across a bay.
import {pipe} from './lantern-kit-parts.mjs';
export function cornerPiers(H){
 const {sign,face}=H,red=sign<0,F=face(true,19),S=face(false,6);
 const length=red?9.2:9.1,t=red?'wine':'slate',e=red?'cedar':'forest';
 F('tile skirt',6,length,-.072,0,.51,1.14,t,'tile');
 F('skirt cap',6,length,-.107,0,1.14,1.22,'cement','rough');
 S('skirt return',19,19.7,-.072,0,.51,1.14,t,'tile');
 S('cap return',19,19.7,-.107,0,1.14,1.22,'cement','rough');
 const q=red?8.49:8.44;
 F('pipe shoe',q-.14,q+.28,-.28,0,1.26,1.48,e,'paint');
 pipe(F,q,1.48,4.50,t);
 F('hopper throat',q-.089,q+.226,-.267,0,4.50,4.65,e,'metal');
 F('hopper',q-.21,q+.347,-.323,0,4.65,4.93,e,'metal');
 F('hopper bead',q-.24,q+.377,-.373,0,4.93,4.99,'steel','metal');
 F('hopper inlet',q-.15,q+.28,-.29,0,4.99,5.18,t,'paint');
 if(!red){
   // Public service pump. A pressure dial and coiled hose are modelled
   // with the brake wheels. Both backs sit on the blue mounting plate.
   F('pump cabinet',6.49,7.81,-.16,0,1.34,2.85,'forest','paint');
   F('pump mounting plate',6.54,7.76,-.182,-.16,1.40,2.77,'mint','paint');
   F('pump hood',6.41,7.89,-.41,0,2.85,2.94,'jade','metal');
   F('chuck rest',7.36,7.67,-.314,-.182,1.74,1.838,'ink','metal');
   F('air line',7.455,7.575,-.302,-.182,1.838,2.448,'red','paint');
   F('air valve',7.39,7.64,-.305,-.182,2.448,2.547,'slate','metal');
   F('chuck',7.482,7.548,-.27,-.182,2.547,2.684,'brass','brass');
   F('hose hook',6.876,6.974,-.239,-.182,1.792,1.90,'ink','metal');
   return;
 }
 F('meter jamb',6.56,7.64,-.142,0,1.51,2.63,e,'paint');
 F('service door',6.61,7.59,-.175,-.142,1.60,2.58,'oxide','paint');
 for(let i=0;i<5;i++)F('vent',6.69,7.53,-.21,-.175,1.68+i*.066,1.71+i*.066,'ink','metal');
 F('meter pane',6.72,7.31,-.189,-.175,2.19,2.46,'ink','glass');
 F('serial plate',6.79,7.23,-.203,-.189,2.25,2.36,'bone','tile');
 F('service key',7.445,7.49,-.241,-.175,2.11,2.22,'ink','metal');
}
export function lampCounter(H){
 const {face,cyl,put}=H,F=face(false,21.9);
 F('letter tray',19.52,21.39,-.259,0,1.09,2.32,'wine','metal');
 for(let i=0;i<2;i++)for(let j=0;j<4;j++){
   const x=19.58+.91*i,h=1.14+.287*j;
   F('letter box',x,x+.838,-.287,-.259,h,h+.257,j===2?'terra':'oxide','paint');
   F('mail slot',x+.093,x+.691,-.301,-.287,h+.161,h+.208,'ink','metal');
   F('name strip',x+.102,x+.337,-.305,-.287,h+.056,h+.105,'bone','tile');
   F('lock',x+.718,x+.762,-.316,-.287,h+.083,h+.127,'brass','brass');
 }
 // Portable samples rest on turned wood bases in front of the pickup.
 for(const [q,h,c] of [[10.49,.41,'paper'],[10.91,.32,'red']]){
   cyl('sample base',21.52,q,1.36,1.412,.164,'cedar','wood');
   cyl('lower binding',21.52,q,1.412,1.434,.127,'wine','paint');
   cyl('sample paper',21.52,q,1.434,1.434+h,.156,c,'tile');
   cyl('sample cap',21.52,q,1.434+h,1.476+h,.131,'wine','paint');
 }
 // Sliding parcel drawers on the street side of the B1 end pier.
 const bay=face(true,31.3);
 bay('rack',6.42,8.82,-.274,0,.88,2.67,'wine','paint');
 bay('rain lip',6.36,8.88,-.424,0,2.67,2.751,'cedar','wood');
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const q=6.48+i*.77,y=.94+j*.556;
   bay('shade box',q,q+.729,-.319,-.274,y,y+.519,i===1?'rust':'oxide','paint');
   bay('address',q+.08,q+.34,-.336,-.319,y+.302,y+.405,'rice','tile');
   bay('drop handle',q+.438,q+.621,-.372,-.319,y+.162,y+.206,'brass','brass');
 }
}
export function cycleBench(H){
 const {cyl,put,face}=H,F=face(true,22);
 for(const q of [10.3,12.7])for(let i=0;i<3;i++){
   const h=.41+.263*i;
   F('drawer front',q+.024,q+.536,-.653,-.628,h,h+.241,'forest','paint');
   F('drawer pull',q+.16,q+.4,-.697,-.653,h+.142,h+.178,'ash','metal');
 }
 // A workshop track pump fixed to the bench. Its deep handle overhangs
 // the brass body, clear of the two returning wheels.
 const x=21.57,q=10.531;
 put('pump foot',x-.165,x+.165,q-.227,q+.227,1.33,1.38,'ink','metal');
 cyl('pump barrel',x,q,1.38,1.92,.089,'copper','paint');
 cyl('pump collar',x,q,1.92,2,.094,'ink','paint');
 cyl('pump piston',x,q,2,2.19,.028,'ash','metal');
 put('pump handle',x-.052,x+.052,q-.21,q+.21,2.19,2.25,'coal','paint');
 const U=21.62;
 for(const [v,y,t] of [[12.79,.267,'brass'],[13.06,.362,'mint']]){
   cyl('oil can',U,v,1.33,1.33+y,.089,t,'paint');
   cyl('oil cap',U,v,1.33+y,1.372+y,.063,'ink','paint');
   cyl('oil nozzle',U,v,1.372+y,1.465+y,.016,'copper','metal');
 }
}
