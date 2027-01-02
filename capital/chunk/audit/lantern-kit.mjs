// T-055. The lantern and cycle corners and the first run of arcades.
import assert from 'node:assert/strict';
import {workshop,base} from './lantern-kit-base.mjs';
import {lanternShop,cycleShop} from './lantern-kit-corners.mjs';
import {homes} from './lantern-kit-flats.mjs';
import {sash,roll,service,shade,pipe,exhaust,lightBar,hanging,balustrade} from './lantern-kit-parts.mjs';
function arcade(H,id,b,bays){
 const p=base.plots.find(t=>t.key===id),l=p.u,r=Math.min(65.9,p.U);
 const {face,zone,put}=H;zone(id);
 const F=face(false,b),front=face(false,6);
 const [tongue,casing,tint]=bays;
 const high=p.h+.38;
 if(id==='B2'){
   sash(F,33.02,36.86,.38,3.45,3,{border:'ink',door:true,light:[1]});
   roll(F,37.47,41.97,.38,3.49,'slate');
   shade(F,32.83,42.07,-.83,3.91,tongue);
   lightBar(H,36.82,6.95,5.18,4.67,6.2);
 }else if(id==='C2'){
   sash(F,35.17,38.08,.38,3.23,2,{door:true,light:[1]});
   sash(F,39.06,44.44,1.12,3.49,5,{light:[0,1,2],border:'cedar'});
   shade(F,38.7,44.8,-1.05,3.85,'wine');
   lightBar(H,39.81,7.13,5.18,3.96,5.8);
 }else if(id==='B4'){
   service(F,50.12,53.8,.38,true,tongue);
   sash(F,54.33,56.25,.38,3.12,2,{door:true});
   roll(F,57.84,63.91,.38,3.59,'jade');
   shade(F,50.07,56.06,-1.03,3.8,tongue);
   lightBar(H,53.08,7.17,5.18,3.56,5.2);
   lightBar(H,60.82,7.25,5.18,2.7,4.9);
 }else if(id==='C3'){
   sash(F,47.15,50.12,.38,3.27,3,{door:true,border:'forest',light:[0]});
   service(F,50.71,56.47,.38,true,'jade');
   shade(F,47.25,57,-.85,3.82,tongue);
   for(let i=0;i<6;i++)F('extract grille',56.96,57.91,-.14,0,2.48+i*.19,2.56+i*.19,'steel','metal');
   for(const a of [48.6,54.84])lightBar(H,a,7.26,5.18,2.92,5.5);
   hanging(H,51.12,6.61,5.18,.34,'red');
   hanging(H,52.07,6.61,5.18,.34,'red');
 }else if(id==='C4'){
   roll(F,60.66,65.43,.38,4.04,'steel');
   lightBar(H,63.21,8.35,5.18,2.2,4.51);
 }
 // The lower lintel datum continues at each front. The upper masses
 // keep the different setbacks of the block plan.
 front('arcade edge',l+.14,r-.14,-.23,0,5.18,5.46,tongue,'metal');
 front('stone string',l+.12,r-.12,-.32,0,7.91,8.08,casing,'rough');
 const a=l+.96,bay=r-a-.88;
 const span=id==='C4'?1:id==='B4'?3:2;
 for(let i=0;i<span;i++){
   const d=bay/span,z=a+i*d;
   sash(front,z,z+d-.68,5.99,7.58,id==='B4'?3:4,{border:tint,light:i===0?[0,1]:[],shade:id==='C2'});
 }
 const pos=id==='C3'?11:id==='B4'?10.4:6;
 const upstairs=face(false,pos);
 if(pos>6){
   balustrade(upstairs,l+.3,r-.25,6.11-pos,8.08,tint,true);
   for(const x of [l+.46,r-1.95])exhaust(upstairs,x,8.78);
 }
 for(let k=0;8.08+k*2.9<high-.5;k++){
   const y=8.08+k*2.9,left=pos===6?1.08:2.13;
   for(const [a,b] of [[l+left,(l+r)*.5-.75],[(l+r)*.5+.75,r-left]]){
     sash(upstairs,a,b,y+.86,y+2.44,b-a>4?4:2,{shade:k===0,border:tint,light:(a+l)%2>.9?[1]:[]});
   }
 }
 put('parapet cap',l+.07,r-.07,pos-.084,pos+.32,high,high+.39,casing);
 pipe(front,l+.35,5.46,7.91,tint);
}
function bridge(H){
 H.zone('B3');
 const f=H.face(false,6);
 f('bridge beam',43,49,-.17,0,5.18,5.65,'ink','metal');
 sash(f,43.45,48.55,5.92,7.79,6,{border:'forest',light:[0,1,4],shade:true});
 for(const a of [44,48])lightBar(H,a,7.85,5.18,1.42,3.8);
}
export function build(){
 const w=workshop(),A=w.house(-1),B=w.house(1);
 lanternShop(A);cycleShop(B);
 homes(A);homes(B);
 arcade(A,'B2',8,['jade','ash','forest']);
 arcade(A,'B4',8.7,['forest','rice','steel']);
 bridge(A);
 arcade(B,'C2',8.4,['wine','cream','cedar']);
 arcade(B,'C3',8.8,['teal','mint','ink']);
 arcade(B,'C4',10,['ochre','bone','ink']);
 return w.finish();
}
