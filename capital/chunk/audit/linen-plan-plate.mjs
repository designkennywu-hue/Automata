// All dimensions on the plan use the same metre scale. The two photographs
// are the unchanged exterior B18 survey, under angular cut masks.
import {readFileSync} from 'node:fs';
export function plate(d,photo){
const {shell,lease,frame:f,survey,objects,desk,eyeU,eyeV}=d.survey;
const paper='#FCFAF5',ink='#17354A',mid='#526a78',pale='#c1ccca',teal='#006957',soft='#E1F0E8',blue='#42749C',light='#D9E9F0',rust='#B34324',warm='#F3E1CB',orange='#e67237',tile='#E4EBEC',white='#fff';
const N=(x,n=1)=>x.toFixed(n),R=x=>Number(x.toFixed(3)),D=71,X=u=>R(119+D*u),Y=v=>R(244+D*v),U=shell.width,E=U-.20;
let s=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1730" viewBox="0 0 1920 1730"><title>Linen 8A • floor plan and east window study</title><desc>Top floor of City plot 540. A shared stair returns to the public lane. The apartment opens beside a sheltered Prowl berth. The right column compares the existing and proposed timber frame against the exterior survey.</desc>
<defs>
<pattern id="tiles" width="19" height="19" patternUnits="userSpaceOnUse"><rect width="19" height="19" fill="#e6edef"/><path d="M0 0H19V19" fill="none" stroke="#afc4c8" stroke-width="1.2"/></pattern>
<pattern id="stripe" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="10" height="10" fill="#f8eee2"/><rect width="3.5" height="10" fill="#edc799"/></pattern>
<image id="survey" width="426" height="239.625" xlink:href="data:image/jpeg;base64,${readFileSync(photo).toString('base64')}"/>
</defs><rect width="1920" height="1730" fill="${paper}"/><g font-family="Helvetica Neue,Helvetica,Arial,sans-serif" fill="${ink}">`;
const text=(x,y,v,b=21,w=450,c=ink,a='start',ex='')=>s+='<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+b+'" font-weight="'+w+'" fill="'+c+'" '+ex+'>'+v+'</text>';
const cap=(x,y,v,c=mid,b=17,a='start')=>text(x,y,v,b,700,c,a,'letter-spacing="1.65"');
const path=(p,c=mid,t=1.6,dash='',fill='none')=>s+='<path d="'+p+'" stroke="'+c+'" stroke-width="'+t+'" stroke-linejoin="round" fill="'+fill+'" stroke-dasharray="'+(dash||'none')+'"/>';
const line=(x,y,x1,y1,c=mid,t=1.4,dash='')=>path('M'+x+' '+y+' L'+x1+' '+y1,c,t,dash);
const box=(x,y,w,h,c,b='none',t=1.4,r=0)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+t+'" rx="'+r+'"/>';
const dot=(x,y,r,c,b='none',w=1.6)=>s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
const room=([u,v,x,z],c=ink,b='none',t=1.4,r=0)=>box(X(u),Y(v),R((x-u)*D),R((z-v)*D),c,b,t,r);
const seg=(x,y,x1,y1,c=mid,t=1.6,dash='')=>line(X(x),Y(y),X(x1),Y(y1),c,t,dash);
const label=(u,v,str,b=18,c=ink,w=650)=>text(X(u),Y(v),str,b,w,c,'middle');
const pad=(u,v,w,h,c=warm,b=mid,r=3)=>room([u,v,u+w,v+h],c,b,1.25,r);
const turn=(x,y,angle,v,b=17,c=mid)=>text(x,y,v,b,620,c,'middle','transform="rotate('+angle+' '+x+' '+y+')"');
const tag=(x,y,n,c=teal,r=18)=>{dot(x,y,r,c,white,1.8);text(x,y+6.5,n,18,730,white,'middle');};
const arrow=(u,v,a,c=rust)=>s+='<path transform="translate('+X(u)+' '+Y(v)+') rotate('+a+')" d="M0 -10L8 7H-8Z" fill="'+c+'"/>';
const dim=(u,v,x,z,value)=>{
 const a=X(u),b=Y(v),k=X(x),j=Y(z),w=a===k?7:0,h=w?0:7,m=(a+k)/2,n=(b+j)/2;
 path('M'+(a-w)+' '+(b-h)+'l'+2*w+' '+2*h+'M'+a+' '+b+'L'+k+' '+j+'M'+(k-w)+' '+(j-h)+'l'+2*w+' '+2*h,mid);
 box(m-(w?14:49),n-(w?49:14),w?28:98,w?98:28,paper);
 turn(m+(w?6:0),n+(w?0:6),w?-90:0,value,19);
};
const bar=(x,y,t)=>line(x,y,x+t,y,pale,1.7);
const para=(x,y,lines,b=22,c=mid,lh=30)=>lines.forEach((l,i)=>text(x,y+i*lh,l,b,480,c));
cap(65,51,'CITY   /   08       •       HOUSING STUDY     04',teal);
cap(1852,51,'T-053     /     PLAN FOR REVIEW',mid,17,'end');
text(61,127,'Linen 8A',65,740);
text(490,118,'A three-bedroom home facing the highway',33,540,teal);
text(1850,125,N(d.privateArea)+' m²',51,690,ink,'end');
line(65,157,1855,157,ink,2.7);line(935,191,935,1628,pale,1.8);
cap(65,196,'EIGHTH FLOOR',teal);
cap(877,196,'TIER 4    /    PLOT 540    /    +34.68 m',mid,16,'end');
dim(0,-.30,U,-.30,N(U,2)+' m');dim(-.46,0,-.46,15,'15.00 m');
// All private space is inside the existing shell line. The dashed ground
// entrance is below the top landing, at the same plan coordinates.
room([0,0,U,15],ink);room(d.inside,'#F6EDDE');
room([.2,.2,E,3.8],'#f8f3e9');room([.2,3.92,3.9,6.84],'#f8f3e9');
room([4.10,6.84,6.65,9.95],'url(#tiles)');
for(const p of d.core)room(p,soft);
for(const [k,p] of Object.entries(d.walls)){
 if(['bathroom','cook','table','shoes','bench'].includes(k))continue;
 room(p);
}
room([5.33,.20,5.45,3.80]);
for(const q of [[.20,3.80,3.90,3.92],[5.33,3.80,5.45,3.92],[6.75,3.80,E,3.92],[3.90,3.92,4.02,5.08],[3.90,6.36,4.02,6.84],
 [4.10,6.84,6.65,6.98],[6.51,6.98,6.65,7.26],[6.51,8.56,6.65,9.95]])room(q);
for(const [x,z,t,u] of [[2.75,3.72,4.06,3.72],[6.72,3.72,8.02,3.72],[3.81,3.93,3.81,5.12],[6.42,8.54,6.42,9.87]])seg(x,z,t,u,blue,4.2);
// Glazing at upper level. The raised middle opening is called out separately.
function windowSide(u,v,b,side=false,hero=false){
 const c=hero?rust:blue;
 if(side){room([u,v,u+.2,v+b],light,c);seg(u+.10,v,u+.1,v+b,c,3);seg(u,v+b/2,u+.20,v+b/2,c,4);}
 else{room([u,v,u+b,v+.2],light,c);seg(u,v+.10,u+b,v+.10,c,3);seg(u+b/2,v,u+b/2,v+.20,c,4);}
}
for(const u of [3.238,7.175])windowSide(u-1.09,0,2.18);
windowSide(0,4.46,1.98,true);
for(const v of [2.54,7.5,11.438])windowSide(E,v-f.clear/2,f.clear,true,v===7.5);
// The front ground entrance is indicated beneath the top landing.
function bed(u,v,b,h,two){
 pad(u,v,b,h,'#dae6e3',mid,5);pad(u+.025,v+.045,b-.05,.50,white,mid,5);
 if(two)seg(u+b/2,v+.045,u+b/2,v+.545,mid);
 seg(u,v+.80,u+b,v+.80,mid);seg(u,v+.93,u+b,v+.93,white,3.5);
}
bed(.53,.53,1.65,2.08,true);bed(8.41,.53,1.14,2.02);
bed(.55,4.28,1.10,2.0);pad(2.82,.50,1.65,.54);
pad(5.61,.49,1.32,.54);pad(2.26,4.15,1.38,.52);
for(const [u,v,name,dim] of [[3.52,1.93,'Main bedroom','5.13 × 3.60'],[6.70,1.93,'Bedroom 2','4.76 × 3.60'],[2.78,5.43,'Bedroom 3','3.70 × 2.92']]){
 label(u,v,name,19);label(u,v+.38,dim+' m',16,mid,460);
}
pad(4.34,7.12,1.03,.96,white,mid,4);seg(4.34,7.12,5.37,8.08,pale);
pad(4.34,9.07,.75,.69,white,mid,6);dot(X(4.72),Y(9.43),14,light,mid);
pad(5.36,9.12,.83,.56,white,mid,6);pad(5.81,7.11,.56,.75,white,mid,15);
label(5.28,8.51,'Bath',19);label(5.28,8.82,'+ laundry',16,mid);
pad(7.01,4.28,2.52,.88,'#94c4bb',mid,7);
for(const x of [7.15,7.91,8.67])pad(x,4.41,.70,.61,soft,teal,5);
label(7.89,5.75,'Living room',21);
label(5.02,4.78,'Hall',17,mid);
room([4.23,6.29,5.88,6.84],warm,mid);
label(5.06,6.64,'Storage',15,mid);
const fov=[[eyeU,eyeV],[E,6.41],[E,8.59]];
path(fov.map(([u,v],i)=>(i?'L':'M')+X(u)+' '+Y(v)).join(' ')+'Z',orange,1.4,'','#f9d6ab');
room([desk[0],6.39,desk[1],8.68],warm,mid,1.8,3);
room([desk[0]+.13,6.57,desk[0]+.31,6.99],ink);
pad(eyeU-.30,eyeV-.30,.60,.60,white,teal,13);
dot(X(eyeU),Y(eyeV),6.4,rust);seg(eyeU,eyeV,U+.3,eyeV,rust,2.1,'6 4');arrow(U+.34,eyeV,90);
label(7.63,7.32,'Desk',21);label(7.63,7.74,'East view',17,rust);
label(9.18,9.02,'1.45 m to face',15,mid);

for(const k of ['cook','table','shoes','bench'])room(d.walls[k],warm,mid,1.5,4);
for(const z of [10.26,10.68])dot(X(6.96),Y(z),8,paper,mid);
pad(6.74,11.36,.45,.66,white,mid,6);
for(const z of [9.67,11.93])pad(9.10,z,.53,.40,white,mid,5);
turn(X(7.65),Y(11.12),-90,'Kitchen',18,ink);
turn(X(9.39),Y(10.99),-90,'Dining',17,ink);
turn(X(10.76),Y(11.38),-90,'Flyer port',16,teal);
// Lift and stairs. Only the stair is counted in the measured route.
room([4.24,10.30,6.31,12.02],tile,mid);seg(4.24,10.3,6.31,12.02,pale);seg(6.31,10.3,4.24,12.02,pale);
room([4.61,12.16,5.93,12.40],light,blue);
label(5.27,11.26,'Lift',20);label(5.27,11.64,'Residents',15,mid);
for(const [l,r] of [[.29,1.89],[2.21,3.81]]){
 room([l,9.32,r,12.44],'#c9e4db',teal);
 for(let j=1;j<11;j++)seg(l,9.32+j*3.12/11,r,9.32+j*3.12/11,teal,1.2);
}
for(const u of [1.09,3.01])turn(X(u+.47),Y(10.88),-90,'1.60 m',16,teal);
label(2.05,7.57,'Half landing',17,teal);
label(2.05,8.86,'11 + 11 steps',16,teal);
label(5.24,13,'Lobby',18,teal);
label(5.24,14.30,'Shared',16,mid);
label(7.25,12.54,'8A entry',17,teal);

room(d.parking.bay,'url(#stripe)',rust,2,4);
dot(X(8.52),Y(13.6),1.02*D,'none',orange,1.2);
box(X(7.69),Y(12.49),119,30,'#F6EDDE');label(8.53,12.79,'Prowl dock',19,rust);
box(X(7.81),Y(14.21),101,23,'#F6EDDE');label(8.52,14.46,'2.40 × 1.05 m',16,rust);
label(7.16,14.71,'Shoes',14,mid);
room([.31,14.79,1.72,15.01],paper);
seg(.31,14.9,1.72,14.9,rust,3.2,'6 4');
// Street strip. Existing low obstacles are measured at the ground floor.
room([-.76,15,U+.24,19.4],tile);
for(const i of [5799,5800,14470,15031,40569,40570,40571,40572])room(d.obstacles[i],mid,ink,1.4,2);
seg(-.76,19.40,7.126,19.40,ink,5);
label(2.45,16.99,'Posts',16,mid);
label(6.66,15.76,'Ground approach',19,mid);
label(6.66,16.21,'1.41 m entrance at left',17,mid,470);
label(7.45,17.04,'4.40 m lane',20);
label(7.46,17.50,'to shop threshold',17,mid,470);

const a=lease.local;
dot(X(a[0]),Y(a[1]),9.2,teal,white,2.4);
seg(a[0],18.15,a[0],19.27,teal,3);
label(7.66,18.67,'Linen shop',19,teal);
label(7.66,19.06,'Keep entrance',16,teal);
dim(U+.55,15,U+.55,19.40,'4.40 m');
const coords=(x,z)=>X(x)+' '+Y(z);
const route='M'+coords(-.75,17.07)+'H'+X(.14)+' A67.45 67.45 0 0 0 '+coords(1.09,16.12)+'V'+Y(9.15)
 +'A68.16 68.16 0 0 1 '+coords(3.01,9.15)+'V'+Y(12.64);
const entry='M'+coords(3.01,12.64)+'A68.16 68.16 0 0 0 '+coords(3.97,13.60)+'H'+X(8.52);
const repeat='M'+coords(3.01,12.64)+'A68.16 68.16 0 0 1 '+coords(1.09,12.64);
for(const p of [route,repeat,entry]){path(p,white,9);path(p,rust,5,p===repeat?'10 7':'');}
for(const [u,v,a] of [[.00,17.07,90],[1.09,15.31,0],[1.09,10.80,0],[2.05,8.19,90],[3.01,10.8,180],[2.05,13.60,270],[5.44,13.60,90],[7.70,13.60,90]])arrow(u,v,a);
dot(X(8.52),Y(13.60),10.3,rust,white,2);dot(X(8.52),Y(13.60),3.8,white);
for(const [x,z,t] of [[.15,16.4,'1'],[2.05,11.74,'2'],[6.48,13.60,'3']])tag(X(x),Y(z),t,rust,15);
// Scale and routing key.
for(let i=0;i<3;i++)box(65+i*D,1652,D,11,i===1?white:ink,ink,1);
for(const [j,t] of [[0,'0'],[1,'1'],[3,'3 m']])text(65+j*D,1686,t,16,550,mid,'middle');
line(363,1656,406,1656,rust,4.5);
text(422,1662,'Prowl route',19,670);
line(609,1656,660,1656,rust,4.5,'8 5');
text(676,1662,'Repeat to floor 8',19,670);
text(363,1696,'The dock circle allows a 180° turn for the return.',19,480,mid);
// Right-hand study. Existing trim intersects the proposed floor.
const left=984;
cap(left,197,'01    /    THE EAST WINDOW',teal);
text(left,243,'Raise the timber frame '+N(f.lift,2)+' m',35,700);
const bx=1019,by=498,bw=201,m=bw/f.width,wy=h=>R(by-m*h);
const oldTop=wy(f.bottom+f.height),base=wy(f.newBottom),top=wy(f.newBottom+f.height);
box(bx,top,bw,base-top,warm,ink,1.8);
box(bx+bw*.095,wy(f.head),bw*.81,(f.head-f.sill)*m,'#cfe3ed',teal,1.4);
box(bx+bw*.488,wy(f.head),bw*.024,(f.head-f.sill)*m,ink);
box(bx-5,base-3,bw+10,8,ink);
for(const [j,h] of [['1.65',1.65],['1.34',1.34]]){
 line(bx-13,wy(h),bx+bw+5,wy(h),teal,1.9,'5 4');
 const at=bx+bw*(h>1.5?.30:.70);
 box(at-25,wy(h)-11,50,22,'#cfe3ed');text(at,wy(h)+5,j,16,730,teal,'middle');
}
path('M'+bx+' '+wy(f.bottom)+' V'+oldTop+'h'+bw+' V'+wy(f.bottom)+'Z',rust,2.3,'9 6');
line(bx-21,by,bx+bw+20,by,ink,3.5);
text(bx+bw/2,top-10,'2.68 m',17,650,mid,'middle');
text(bx+bw/2,by-9,'8A floor',17,680,ink,'middle');
text(bx+bw/2,by+38,'Existing trim',17,670,rust,'middle');
text(bx+bw/2,by+61,'starts 1.00 m below',16,520,rust,'middle');
const x2=1280;
para(x2,295,['The wall is solid. At its current height the frame','would cap the opening at 1.34 m, level with a','seated eye and below a standing eye.'],22,ink,30);
para(x2,405,['Keep both shutters and the 64 mm centre post.','Cut through the 200 mm reveal. Clear glass','runs from '+N(f.sill,2)+' to '+N(f.head,2)+' m above the floor.'],22,ink,30);
text(x2,510,'OPEN SHARE OF THE 16:9 VIEW',16,700,mid,'start','letter-spacing="1.2"');
for(const [i,row] of survey.entries()){
 const xx=x2+302*i,p=t=>Math.round(100*t/row.n)+'%';
 text(xx,548,i?'Stand':'Seat',21,650,ink);
 text(xx+91,548,p(row.old)+' → '+p(row.open),24,700,teal);
}
bar(left,600,866);
cap(left,637,'02    /    WHERE THE FRAME CUTS THE SEATED VIEW',teal);
function cutMask(bit,x,y,title){
 s+='<g transform="translate('+x+' '+y+')"><use xlink:href="#survey"/>';
 let z='';
 for(let j=0;j<90;j++)for(let i=0;i<160;){
  if(Number(d.mask[160*j+i])&bit){i++;continue;}
  let k=i+1;while(k<160&&!(Number(d.mask[160*j+k])&bit))k++;
  z+='M'+i+' '+j+'H'+k+'v1H'+i+'Z';i=k;
 }
 s+='<path transform="scale(2.6625)" stroke="none" fill="#f1c684" opacity=".74" d="'+z+'"/></g>';
 text(x,y+268,title,19,660);
}
cutMask(1,left,660,'Current height if the wall were opened');
cutMask(2,1425,660,'Raised frame, same seated eye');
para(left,966,['Amber marks blocked angles on the B18 exterior photo. The masks use an eye','1.45 m inside. Parallax changes the nearer roof. No interior has been built.'],21,mid,29);
bar(left,1022,866);
cap(left,1060,'03    /    NIGHT SHIFT AT THE LINEN SHOP',teal);
const note=(n,y,heading,body,c=teal)=>{
 tag(1003,y-7,n,c);text(1036,y,heading,22,700,ink);
 text(1036,y+30,body,20,460,mid);
};
note('A',1107,'Shed · open a window onto a lit mending bench','Warm task light puts the evening repair job in the closest dark wall.');
note('B',1188,'Flat roof · run a drying rail beside the workshop','Low warm lamps catch moving sheets below the traffic and clear of the tank.');
note('C',1269,'KONTOR · light the letters across the highway','Keep the backing dark. Aim the existing street lamps down at passing cars.');
bar(left,1329,866);
cap(left,1367,'04    /    A SEPARATE STREET DOOR',teal);
note('1',1411,'Enter beside the existing posts. Keep the linen lease.','The registered bay '+lease.id+' is across the lane on plot '+lease.host+'.',rust);
note('2',1491,'Take 14 flights, each 3.12 m long and 1.75 m up.','Seven pairs of eleven-step flights rise 24.50 m. Switch back on the landings.',rust);
note('3',1571,'Enter through 1.52 m. Park facing east, turn and retrace.','Closest sampled gap is '+Math.floor(1000*minGap(d))+' mm at a post. Driving and charging still need testing.',rust);
bar(left,1627,866);
text(left,1663,'Areas include partitions and exclude shared space. Thread Lane has 79.3 m².',20,560,mid);
text(left,1694,'Compare both night views from inside with Thread Lane before fitting.',20,680,teal);
return s+'</g></svg>\n';
}
function minGap(d){return Math.min(d.journey.inbound.tight.clear,d.journey.outbound.tight.clear,d.parking.turnGap);}
