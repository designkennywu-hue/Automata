// Working galleries face the rim. The shorter return faces the festival
// street. Storeys align to the shop lintel and the B17 split at 8.08.
import {sash,balustrade,louvres,exhaust,pipe} from './lantern-kit-parts.mjs';
export function homes(H){
 const {zone,sign,put,cyl,face,revise}=H;
 const north=sign===-1,id=north?'B1':'C1',N=north?4:3,bay=north?32:34;
 const q=north?7.6:7.8,Q=north?34:26,h=5.18,top=h+2.9*N;
 const front=north?'terra':'blue',edge=north?'cream':'chalk',reveal=north?'cedar':'slate';
 zone(id);
 if(north){
   revise(id,3,'corner flat',20.65,bay,6,17.5,h,8.08,'terra');
   put('first landing door wall',29.10,bay,17.5,21.9,h,8.08,'cement');
   put('rear flat',20.65,bay,21.9,Q,h,8.08,'oxide');
   revise(id,4,'lantern flats',20.65,bay,q,Q,8.08,top,'terra');
 }else{
   revise(id,4,'repair flat',20.65,bay,6,Q,h,8.08,'blue');
   revise(id,5,'cycle flats',20.65,bay,q,Q,8.08,top,'blue');
 }
 const end=face(true,19),balcony=face(true,20.65),street=face(false,q);
 const p=north?15.45:14.48;
 for(let k=0;k<N;k++){
   const y=h+k*2.9,Y=y+2.9,t=k===0?6:q;
   // Shelter is carried by the original terracotta/blue pier at the
   // corner. Each bay has a side room and an inset sliding glazed door.
   put('balcony slab',18.78,20.65,t,p,y,y+.21,k===0?front:edge,'rough');
   put('corner return',19,20.65,t,t+.62,y+.21,Y,front);
   put('living room',19,20.65,p,north?17.5:17.33,y,Y,front);
   const left=t+.62;
   sash(balcony,left+.28,left+3.14,y+.21,y+2.53,3,{door:true,border:reveal,light:k%2===+north?[1,2]:[]});
   const start=left+3.63;
   if(p-start>1.12)sash(balcony,start,p-.23,y+.97,y+2.42,2,{border:reveal,shade:k===2});
   const to=p-.12;
   balustrade(balcony,left,to,-1.701,y+.21,north?'cedar':'slate',north?k===0:k===1);
   if((north&&k===2)||(!north&&k!==1)){
     const endX=to-.05;
     louvres(balcony,endX-(north?1.8:1.95),endX,-1.48,y+.21,Y,10,north?'oak':'mint');
   }
   if(k===0){
     // Street windows and undercroft are at different depths.
     const F=face(false,6);
     sash(F,21.04,north?24.59:25.28,y+.74,y+2.54,north?3:4,{light:north?[0,1]:[],border:reveal});
     sash(F,north?26.21:27.32,bay-.93,y+.74,y+2.54,4,{light:north?[]:[2],border:reveal,shade:true});
   }else{
     // The street projection at level one remains open to the sky
     // between two higher balconies.
     const a=20.65,b=north?25.38:27;
     put('return deck',a,b,6,q,y,y+.18,edge,'rough');
     put('balcony cheek',a,a+.22,6,q,y+.18,Y,front);
     put('balcony party wall',b-.23,b,6,q,y+.18,Y,front);
     balustrade(street,a+.22,b-.23,6.06-q,y+.18,north?'ink':'forest',!north&&k===2);
     sash(street,a+.53,b-.58,y+.18,y+2.46,3,{door:true,border:reveal,light:k===1?[0,1]:[]});
     const a2=b+.66,b2=bay-.79;
     sash(street,a2,b2,y+.93,y+2.41,4,{border:reveal,shade:!north});
   }
 }
 if(!north){
   // Close the end of the exposed maintenance terrace at the C2 party
   // line. Carry the fire wall to the coping above. The horizontal edge
   // keeps a full-width guard beside the private corner balcony.
   put('party upstand',33.36,34,6,q,8.08,top+.24,'blue');
   put('upstand coping',33.36,34,6,q,top+.24,top+.78,'chalk','rough');
   balustrade(street,27,33.36,6.06-q,8.08,'slate',true);
 }
 // Main road elevations. North has a narrow raised stair bay between
 // two groups of flats. South has a broader blue services stack.
 const edgeU=north?21.9:21.12;
 put('stair gable',19,20.65,north?17.5:17.33,edgeU,north?8.08:5.18,top,front);
 put('rear room wall',19,20.65,edgeU,Q,5.18,top,north?'terra':'cement');
 if(north){
   pipe(end,16.75,5.18,top,'wine');
   for(let k=1;k<N;k++)sash(end,18.71,20.42,h+2.9*k+.51,h+2.9*k+2.39,2,{border:'oxide',light:k===1?[0]:[]});
   for(let k=0;k<N;k++){
     const y=h+k*2.9;
     sash(end,23.25,26.48,y+.83,y+2.38,3,{border:'wine',shade:k===2,light:k===0?[1]:[]});
     sash(end,29.42,32.9,y+.72,y+2.31,k===1?2:3,{border:'wine',light:k===2?[1,2]:[]});
     if(k!==1)exhaust(end,27.11,y+.83,1.17);
   }
   pipe(end,28.63,5.18,top);
 }else{
   pipe(end,20.75,5.18,top);
   for(let k=0;k<N;k++){
     const y=h+k*2.9;
     sash(end,15.16,16.48,y+.85,y+2.43,2,{border:'slate',light:k===1?[1]:[]});
     exhaust(end,17.95,y+.66,1.36);
     louvres(end,17.86,20.05,-.744,y+.17,y+2.62,9,'mint');
     end('rack foot',17.83,20.08,-.79,0,y+.062,y+.17,'slate','metal');
     end('rack head',17.83,20.08,-.79,0,y+2.62,y+2.74,'slate','metal');
     sash(end,22.19,25.17,y+.76,y+2.28,3,{border:'slate',light:k===1?[1,2]:[]});
   }
 }
 // Finish the stepped roof and corner fascia. A compact water store
 // above the stair is visible from the railway and streetAir.
 put('roof cap',18.78,bay,q,Q,top,top+.24,edge,'rough');
 put('roof rim west',18.92,19.13,q,Q,top+.24,top+.78,front);
 put('roof rim front',19.13,bay,q,q+.22,top+.24,top+.78,front);
 put('roof rim rear',19.13,bay,Q-.22,Q,top+.24,top+.78,front);
 put('roof rim side',bay-.22,bay,q+.22,Q-.22,top+.24,top+.78,front);
 const x=north?25:24,v=north?20.1:18.44;
 put('roof stair',x-2.3,x+2.3,v-2.58,v+2.58,top+.24,top+2.75,front);
 put('stair roof',x-2.4,x+2.4,v-2.68,v+2.68,top+2.75,top+2.95,edge);
 if(north){
   cyl('water store',x,v,top+2.95,top+4.46,1.38,'ash','metal');
   cyl('tank top',x,v,top+4.46,top+4.63,1.41,'steel','metal');
 }else{
   for(const a of [x-1.11,x+1.11])cyl('tank',a,v,top+2.95,top+4.47,.88,'mirror','metal');
 }
}
