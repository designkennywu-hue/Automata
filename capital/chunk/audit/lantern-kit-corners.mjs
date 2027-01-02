// Uses and elevations are set out in research/lantern-kit.md. q is always
// positive here, measured from the new street towards the rear court.
import {balustrade,sash,roll,pipe,service,shade,lightBar,hanging} from './lantern-kit-parts.mjs';
import {cornerPiers,lampCounter,cycleBench} from './lantern-kit-details.mjs';
function rear(H,q,x,X,t){
 const wall=H.face(false,q);
 roll((tag,u,U,d,D,...rest)=>wall(tag,u,U,-D,-d,...rest),x,X,.38,3.54,t);
}
function stairs(H){
 const {put,face}=H,step=.32,rise=4.8/28;
 for(let i=0;i<14;i++){
   const a=22+step*i;
   put('up tread',a,a+step,17.5,19.42,.38,.38+(i+1)*rise,'ash','rough');
   put('return tread',a,a+step,19.98,21.9,.38,5.18-i*rise,'ash','rough');
 }
 put('stair spine',22,26.48,19.42,19.98,.38,5.18,'cement');
 put('turning landing',26.48,29.10,17.5,21.9,.38,2.78,'cement','rough');
 put('first landing',19,22,17.5,21.9,4.98,5.18,'ash','rough');
 balustrade(face(true,22),17.50,19.81,-.17,5.18,'cedar');
 put('stair head',19,20.65,17.50,21.9,7.84,8.08,'terra');
 put('hall parapet',19,19.23,17.5,21.61,5.18,6.29,'oxide','tile');
 put('hall end',19,20.65,17.5,17.72,6.29,7.84,'terra');
 put('guard return',19.23,20.65,17.5,17.72,5.18,6.29,'terra');
 put('landing pier',19,19.23,21.61,21.9,5.18,7.84,'terra');
 // Interior side of the solid service bay, opening on to the real landing.
 sash(face(false,21.9),19.54,21.45,5.18,7.46,2,{border:'cedar',door:true,light:[0]});
 lightBar(H,20.43,19.74,7.84,1.54,3);
 lightBar(H,27.79,19.6,8.08,.98,5);
}
export function lanternShop(H){
 const {put,face,zone,revise,lamp}=H;
 zone('B1');
 revise('B1',0,'workroom',22,32,9.2,17.5,-.01,5.18,'oxide');
 put('stair backing',29.10,32,17.5,21.9,-.01,5.18,'ink');
 put('store',19,32,21.9,34,-.01,5.18,'terra');
 put('colonnade soffit',19,22,9.2,17.5,4.98,5.18,'cement','rough');
 put('shop corner',19,19.49,16.98,17.5,.38,4.98,'terra');
 put('turn pier',19,19.48,12.86,13.34,.38,4.63,'oxide','tile');
 put('eaves',19,19.34,9.2,16.98,4.63,4.98,'terra');
 // The storefront turns inwards. Collection counter at the side,
 // shutters and walk-in entrance in separate bays under the street.
 const counter=face(true,22);
 service(counter,10.22,12.53,.38,true,'wine');
 sash(counter,14.43,16.43,.38,3.35,2,{light:[1],door:true,border:'cedar'});
 shade(counter,9.79,16.61,-.77,3.97,'wine');
 hanging(H,19.66,10.22,4.98,.324,'red');
 hanging(H,19.66,11.16,4.98,.353,'milk');
 hanging(H,19.66,12.1,4.98,.324,'red');
 lightBar(H,20.46,14.68,4.98,1.42,5);
 const shop=face(false,9.2);
 sash(shop,22.39,24.55,.38,3.48,2,{door:true,border:'jade',light:[1]});
 service(shop,25.1,28.11,.38,false,'oxide');
 roll(shop,28.67,31.16,.38,3.6,'cedar');
 shade(shop,22.22,28.35,-.87,3.98,'oxide');
 lightBar(H,24.06,7.49,5.18,3.3,5.6);
 lightBar(H,29,7.49,5.18,2.21,4);
 stairs(H);cornerPiers(H);lampCounter(H);
 const far=face(true,19);
 rear(H,34,23.1,28.12,'terra');
 sash(far,22.77,26.91,1.32,3.61,4,{border:'wine'});
 sash(far,28.11,32.42,1.47,3.61,4,{border:'wine',light:[1]});
 pipe(far,27.44,.59,5.18);
 // Keep a clear passage under a square steel bracket and a short sample.
 put('hook',19.15,19.39,4.28,6,5.51,5.77,'ink','metal');
 put('hanger',19.18,19.36,4.28,4.47,5.77,6.22,'ink','metal');
 hanging(H,19.27,4.48,5.51,.54,'red');
}
function wheelset(H){
 const {panel}=H;
 const point=(u,q,y,r,t)=>[u,q+r*Math.cos(t),y+r*Math.sin(t)];
 const rim=(quad,u,U,q,y,r,R,n=24)=>{
   for(let i=0;i<n;i++){
     const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;
     const p=(x,w,t)=>point(x,q,y,w,t);
     quad(p(u,r,a),p(u,R,a),p(u,R,b),p(u,r,b));
     quad(p(U,r,b),p(U,R,b),p(U,R,a),p(U,r,a));
     quad(p(u,R,a),p(U,R,a),p(U,R,b),p(u,R,b));
     quad(p(u,r,b),p(U,r,b),p(U,r,a),p(u,r,a));
   }
 };
 // Two service wheels on the repair wall. The third is the hanging
 // trade mark, a ring caught on the rail above the return desk.
 const wheels=[[21.81,11.43,2.09,.46],[21.81,12.56,2.09,.46],[19.33,4.99,4.55,.746]];
 panel('tyres','ink','metal',.54,quad=>{
   for(const [u,q,y,r] of wheels)rim(quad,u,u+.119,q,y,r-.078,r);
   rim(quad,18.729,18.818,6.925,1.745,.233,.293);
   rim(quad,18.733,18.818,6.925,2.393,.203,.258);
   // Needle on the face of the brass pressure gauge.
   const front=[[6.903,2.399],[6.928,2.379],[7.047,2.494],[7.024,2.517]].map(p=>[18.721,...p]);
   const rear=front.map(p=>[18.733,p[1],p[2]]);
   quad(...front);quad(...rear.slice().reverse());
   for(let i=0;i<4;i++)quad(front[i],front.at(i-1),rear.at(i-1),rear[i]);
 });
 panel('hubs','gold','brass',.58,quad=>{
   for(let i=0;i<24;i++){
     const c=[18.733,6.925,2.393],a=i*Math.PI/12;
     const p=t=>point(...c,.203,t);
     quad(c,p(a),p(a+Math.PI/24),p(a+Math.PI/12));
   }
   for(const [u,q,y,r] of wheels){
     const n=24,spokes=r>.6?8:12,W=r>.6?.013:.008;
     rim(quad,u+.002,u+.116,q,y,.031,.11,n);
     // Spokes bear on polygon flats, using the apothem at both ends.
     for(let i=0;i<spokes;i++){
       const a=2*Math.PI*(i/spokes+.5/n),c=Math.cos(a),s=Math.sin(a);
       const p=(x,k,t)=>[x,q+c*k-s*t,y+s*k+c*t];
       const l=u+.023,h=u+.101,C=Math.cos(Math.PI/n),R=(r-.078)*C,B=.11*C;
       for(const [x,j] of [[l,1],[h,-1]])
         quad(p(x,B,-W*j),p(x,R,-W*j),p(x,R,W*j),p(x,B,W*j));
       for(const [t,x,X] of [[W,l,h],[-W,h,l]])
         quad(p(x,B,t),p(x,R,t),p(X,R,t),p(X,B,t));
     }
   }
 });
}
export function cycleShop(H){
 const {put,face,zone,revise,lamp}=H;
 zone('C1');
 revise('C1',0,'cycle repairs',22,34,9.1,18.22,-.01,5.18,'slate');
 put('stair tower',20.84,34,18.22,21.36,-.01,5.18,'blue');
 put('rear bay',19,34,21.36,26,-.01,5.18,'blue');
 put('intake soffit',19,22,9.1,18.22,4.94,5.18,'cement','rough');
 put('entry head',19,20.84,18.22,21.36,4.94,5.18,'cement','rough');
 put('walk edge',19,19.54,9.1,18.22,4.42,4.94,'blue');
 put('entry fascia',19,19.54,18.22,21.36,4.42,4.94,'rice');
 for(const a of [13.48,17.84])put('market pier',19,19.54,a,a+.38,.38,4.42,'blue','tile');
 const door=face(true,20.84);
 sash(door,18.54,21.04,.38,3.25,2,{border:'ink',door:true,light:[1]});
 lightBar(H,20.12,19.92,4.94,.84,3.5);
 const west=face(true,22);
 west('repair wall',10.39,13.22,-.071,0,1.33,3.08,'bone','rough');
 west('bench',10.18,13.37,-.70,0,1.23,1.33,'oak','wood');
 for(const a of [10.3,12.7])west('repair drawers',a,a+.56,-.628,0,.38,1.23,'jade','metal');
 for(const a of [11.43,12.56]){
   west('axle support',a-.018,a+.018,-.188,-.071,2.072,2.108,'ink','metal');
   west('wheel nut',a-.062,a+.062,-.245,-.188,2.028,2.152,'brass','brass');
 }
 roll(west,14.43,17.56,.38,3.48,'mint');
 shade(west,10,13.42,-.95,3.59,'jade');
 lightBar(H,20.52,11.98,4.94,1.56,5,'opal');
 lightBar(H,20.52,15.66,4.94,1.56,3.8);
 rear(H,26,21.7,25.88,'steel');
 sash(face(true,19),21.76,25.44,1.25,3.62,4,{border:'slate',light:[1]});
 const shop=face(false,9.1);
 sash(shop,22.38,25.88,.38,3.44,3,{light:[0,1],border:'jade',door:true});
 service(shop,27.24,29.88,.38,true,'jade');
 roll(shop,30.66,33.04,.38,3.52,'slate');
 shade(shop,22.2,26.13,-1.17,3.84,'jade');
 lightBar(H,23.44,7.32,5.18,2.85,5.1);
 lightBar(H,29.77,7.32,5.18,3.59,4.7);
 put('wheel bracket',19.23,19.55,4.58,6,5.4,5.68,'slate','metal');
 put('wheel strap',19.476,19.55,4.929,5.051,4.49,5.4,'brass','brass');
 put('wheel axle',19.332,19.476,4.972,5.008,4.532,4.568,'ink','metal');
 put('wheel nut',19.28,19.332,4.928,5.052,4.488,4.612,'brass','brass');
 wheelset(H);cornerPiers(H);cycleBench(H);
}
