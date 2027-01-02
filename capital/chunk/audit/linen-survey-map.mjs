// T-048 plan. Dimensions in local metres from walkup.js, walkup-flats.js.
// Diagram x = -u. +v points out of the gallery. No change to apartment assets.
import {capital,dir,json} from './linen-survey-stage.mjs';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const r=json(dir+'/report.json'),base=capital+'research/linen-survey.';
const D=88,X=x=>312+D*x,Y=v=>517-D*v,ink='#173748',tide='#006660',green='#378579',mint='#d7e9e2',copper='#bd481f',sand='#e7dbbf',line='#8ea6a5',paper='#fcfaf4',slate='#536b72',white='#ffffff',blue='#42639c';
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1690" viewBox="0 0 1400 1690">
<title>Linen Court 5A • City 8</title><desc>Measured fifth floor plan above the laundry, with the shared stairs and proposed Prowl parking at the foot of the bed. The view table compares matched camera pairs with Thread Lane.</desc>
<defs><pattern id="stripe" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="9" height="9" fill="#f8ede4"/><rect width="2.2" height="9" fill="#e6b59a"/></pattern>
<pattern id="tile" width="27" height="27" patternUnits="userSpaceOnUse"><rect width="27" height="27" fill="#e6efeb"/><path d="M 0 27 L 0 0 H 27" stroke="#b6cecb" stroke-width="2" fill="none"/></pattern></defs>
<rect width="100%" height="100%" fill="${paper}"/><g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="${ink}">`;
function text(x,y,val,size=20,w=450,col=ink,anchor='start',extra=''){s+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+w+'" fill="'+col+'" text-anchor="'+anchor+'" '+extra+'>'+val+'</text>';}
function label(x,y,val,size=16,col=slate,anchor='start'){text(x,y,val,size,700,col,anchor,'letter-spacing="1.8"');}
function path(d,c,t=1,dash='',fill='none'){s+='<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+t+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+(dash||'none')+'"/>';}
function rule(x,y,w,c=line,t=1.2){path('M'+x+' '+y+' h'+w,c,t);}
function rect(x,y,w,h,c,b='none',t=1,k=0){s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" fill="${c}" stroke="${b}" stroke-width="${t}"/>`;}
function dot(x,y,h,c,b='none',w=1){s+=`<circle cx="${x}" cy="${y}" r="${h}" fill="${c}" stroke="${b}" stroke-width="${w}"/>`;}
function box(x1,x2,v1,v2,c=ink,b='none',k=0){rect(X(x1),Y(v2),D*(x2-x1),D*(v2-v1),c,b,1.45,k);}
function part(x,v,w,d,c=sand,b=slate,k=1){box(x-w/2,x+w/2,v-d/2,v+d/2,c,b,k);}
function poly(points,c,t,dash='',fill='none'){path(points.map(([x,v],i)=>(i?'L':'M')+X(x)+' '+Y(v)).join(' '),c,t,dash,fill);}
function tip(x,v,rot,c=copper){s+=`<path d="M0 -11 L8 6 H-8 Z" fill="${c}" transform="translate(${X(x)} ${Y(v)}) rotate(${rot})"/>`;}
function vert(x,y,str,col=slate,size=17){text(x,y,str,size,650,col,'middle',`transform="rotate(-90 ${x} ${y})"`);}
function leg(x,y1,y2,title){
 path('M'+(x-5)+' '+y1+' h10 m-5 0 V'+y2+' m-5 0 h10',line,1.6);
 const mid=(y1+y2)/2;rect(x-12,mid-42,24,84,paper);vert(x+5,mid,title);
}
label(64,55,'CITY    /    SEED 08                         HOUSING STUDY     03',16,tide);
text(60,127,'Linen Court 5A',60,740);
text(1336,53,'T-048     /     SURVEY ONLY',17,680,slate,'end','letter-spacing="1.6"');
text(1336,121,'A roof study above the laundry',32,500,tide,'end');
rule(64,157,1272,ink,2);
label(66,190,'FIFTH FLOOR',15);
label(X(2.46),190,'FRONT LANE',16,tide,'middle');
// Stair and balcony, the adjoining unit is cropped.
box(-1.87,5.277,1.526,3.60,'url(#tile)',ink);
box(-1.87,1.87,-3.883,1.526,ink);
box(-1.73,1.73,-3.74,1.526,'#e6edec');
box(-1.73,1.73,-3.74,-1.594,'url(#tile)');
for(const j of [-1,1]){
 const l=j*.867-.854,h=j*.867+.854;
 box(l,h,-1.594,1.526,j>0?'#d7e8e6':'#e7eded',slate);
 for(let i=1;i<11;i++)poly([[l,1.526-i*3.12/11],[h,1.526-i*3.12/11]],line,1.45);
 box(j*1.73-.0955,j*1.73+.0955,3.372,3.578);
}
box(-.03,.03,-1.594,1.526,slate);
box(-1.73,-.04,1.48,1.56,slate);
box(-1.73,1.73,3.439,3.55,slate);
box(1.8615,5.0885,3.4475,3.5505,slate);
for(let j=0;j<17;j++)box(1.89+j*.197,1.92+j*.197,3.38,3.56,slate);
box(3.485,5.079,3.4735,3.5385,tide);
part(4.833,2.453,.424,1.266);
dot(X(4.824),Y(2.785),15,green,white,2);
for(let k=0;k<5;k++)dot(X(4.824)+13*Math.sin(k*1.257),Y(2.785)+10*Math.cos(k*1.257),6,'#28685b');
// Inner edge of the block. Structural walls, rear opening and bedroom.
box(1.87,5.059,-3.883,1.526,'#f5efdf');
box(.071,5.059,-11.1135,-3.883,'#f5efdf');
box(5.059,5.277,-11.4,3.6);
box(-.071,.071,-11.4,-3.883);
box(.071,.897,-11.4,-11.1135);box(4.21,5.059,-11.4,-11.1135);
box(.897,4.21,-11.38,-11.17,mint,slate);
for(let j=0;j<5;j++)box(.88+j*.822,.93+j*.822,-11.38,-11.17,slate);
box(1.872,2.416,1.379,1.523,tide);box(4.26,5.059,1.379,1.523,tide);
for(const a of [2.423,4.249])part(a,1.528,.049,.073,ink,ink);
box(.073,2.3835,-7.294,-7.132);box(4.245,5.059,-7.296,-7.13,tide);
box(.413,2.315,-7.3315,-7.2945,tide);
// Furniture footprints
part(.144,-9.233,.133,3.612);
part(1.257,-9.203,2.123,1.873,sand,slate,3);
part(1.251,-9.203,2.081,1.791,white,slate,8);
part(1.525,-9.203,1.505,1.855,'#cddfdd',slate,5);
part(1.903,-9.203,.419,1.87,'#7ca9a5',tide,2);
for(const v of [-8.791,-9.615])part(.504,v,.444,.733,white,line,8);
part(.626,-7.887,.724,.629);dot(X(.655),Y(-7.891),13,white,slate,1.5);
part(4.728,-8.561,.643,2.373);
for(let k=0;k<4;k++)part(4.392,-8.56+(k-1.5)*.59,.036,.57,sand);
part(4.683,-10.414,.718,1.287);dot(X(4.693),Y(-10.694),12,green);
vert(X(4.728)+6,Y(-8.561),'Wardrobe',ink,16);
text(X(1.33),Y(-10.59),'Bedroom',20,670,ink,'middle');
text(X(3.693),Y(-7.29),'1.86 m',17,620,slate,'middle');
// Wet room and galley
part(.934,-5.333,1.714,2.875,'url(#tile)',line);
part(1.819,-4.496,.126,1.231,ink,ink);part(.946,-6.858,1.751,.126,ink,ink);
part(.503,-5.076,.638,1.161,white);
part(.515,-5.081,.43,.75,mint,line,8);
part(1.235,-4.198,.418,.557,white,slate,13);
dot(X(.5),Y(-6.551),8,white,slate,2);
text(X(.95),Y(-6.14),'Bath',18,640,ink,'middle');
part(2.128,-4.396,.512,.891);
part(4.659,-5.404,.651,2.512);
part(4.662,-4.399,.586,.509,mint);
part(4.664,-5.038,.451,.486,white,slate,5);
for(const z of [-5.777,-6.22])dot(X(4.659),Y(z),14,'#efe8db',ink,2);
vert(X(2.546)+2,Y(-5.52),'Kitchen',ink,19);
// Day room
part(3.435,-1.562,2.72,3.899,'#ebd7bc','none');
part(2.051,-2.421,.347,1.87);part(2.023,.619,.302,1.247);
part(4.656,.117,.746,1.936);part(4.844,.114,.071,.923,ink,ink);
part(4.432,.109,.153,.474,white,slate,3);
part(4.111,.274,.476,.555,'#7898aa',slate,8);
part(3.924,.274,.103,.543,blue,slate,5);
part(4.618,-2.328,.768,2.024,green,slate,5);
for(const z of [-2.834,-1.842])part(4.567,z,.714,.972,'#98bdb5',tide,10);
part(4.929,-2.334,.189,2.103,green,slate,8);
vert(X(2.544)+4,Y(-1.99),'Living room',ink,18);
text(X(4.54),Y(-1.105),'Study',18,620,ink,'middle');
// Path overlay. The dashed half-flight is visible in section below level 5.
part(-r.bay[0],r.bay[1],1.05,2.4,'url(#stripe)',copper);
poly([[-.867,3.79],[-.867,-2.647],[.867,-2.647],[.867,-1.59]],copper,4.5,'10 9');
const walk=[[.867,-1.59],[.867,2.464],...r.path.slice(18,23).map(([u,v])=>[-u,v])];
poly(walk,white,10);poly(walk,copper,5.3);
tip(-.867,-.41,180);tip(.867,.004,0);tip(1.95,2.464,90);tip(3.218,-.87,183);tip(3.047,-5.4,180);tip(3.06,-8.102,180);
dot(X(3.06),Y(-9.565),12,copper,white,3);
text(X(3.06),Y(-10.26),'Dock',18,720,copper,'middle');
text(X(.01),Y(-3.274),'Half landing',18,620,ink,'middle');
vert(X(-1.272),Y(-.018),'From 4',slate,17);
vert(X(1.32),Y(-.018),'Up to 5',slate,17);
text(X(1.37),Y(2.866),'Shared balcony',19,660,tide,'middle');
text(X(.35),Y(1.869),'to 5B',17,550,slate,'middle');
poly([[-.045,1.935],[-.615,1.935]],slate,2);
tip(-.59,1.935,-90,slate);
text(X(2.768),Y(1.773),'5A',18,750,tide,'middle');
text(X(3.877),Y(1.801),'1.78 m',16,600,slate,'middle');
// Seated, standing and threshold eye marks.
for(const [n,x,v,yaw] of [['1',4.155,-2.34,19],['2',3.532,.16,23],['3',3.334,1.335,25]]){
 const a=yaw*Math.PI/180;
 poly([[x,v],[x-.464*Math.sin(a),v+.464*Math.cos(a)]],blue,3.5);
 dot(X(x),Y(v),14.8,blue,white,2.3);text(X(x),Y(v)+6,n,17,700,white,'middle');
}
leg(102,Y(3.6),Y(-11.4),'15.00 m');
leg(813,Y(-3.883),Y(1.379),'5.26 m');
leg(813,Y(-11.1135),Y(-3.883),'7.23 m');
const rearX=X(.071),rearZ=Y(-11.68);
path('M'+rearX+' '+rearZ+' h'+(4.988*D),line,1.4);
for(const x of [.071,5.059])poly([[x,-11.595],[x,-11.765]],line,1.5);
rect(X(2.57)-51,rearZ-13,102,24,paper);
text(X(2.57),rearZ+5,'4.99 m',17,650,slate,'middle');
label(X(2.565),1590,'SERVICE LANE',15,tide,'middle');
// North arrow and key
s+='<g transform="translate(186 941) rotate(3.768)">';
path('M0 -33 L-11 21 L0 12 L11 21 Z',ink,1.6,'',ink);
path('M0 -23 L0 10 L8 17 Z',paper,.7,'',paper);
text(0,-44,'N',17,700,ink,'middle');s+='</g>';
label(160,1025,'KEY',15);
rule(160,1056,42,copper,5);text(160,1089,'Prowl',18,570);
path('M160 1128 h42',copper,4.5,'10 9');text(160,1161,'Below',18,570);
dot(175,1206,14,blue);text(175,1212,'1',16,700,white,'middle');text(160,1242,'View',18,570);
rect(161,1285,40,26,'url(#stripe)',copper);text(160,1344,'Dock',18,570);
for(let i=0;i<2;i++)rect(112+i*D,1482,D,9,i?paper:ink,ink);
for(let i=0;i<=2;i++)text(112+i*D,1517,i===2?'2 m':i,16,610,slate,'middle');
// Reading column
const x=851,W=483;
function notes(y,lines,col=ink,size=21.5){lines.forEach((t,i)=>text(x,y+i*31,t,size,440,col));}
function section(y,tag,title){
 rule(x,y-35,W,'#98b0b1',1.4);label(x,y,tag,16,tide);text(x,y+47,title,31,690);
}
label(x,211,'01   /   THE APARTMENT',16,tide);
text(x,261,'52.8 m²',42,680);
text(x+187,258,'1 bed   /   Tier 3',24,590,slate);
notes(305,['At 24.18 m, the floor is 9.80 m higher','than Thread Lane. The front study and','the bedroom face different lanes.','The flat loses 26.5 m² and trades a','private stair for a shared landing.']);
section(508,'02   /   STREET TO DOCK','Eight flights, 88 steps');
notes(599,['Enter beside the laundry mailboxes.','The first flight rises away from the lane.','Return along the other side and repeat','to floor 5. Turn right on this plan, then','pass the desk and galley into the bedroom.']);
section(799,'03   /   PARKING STUDY','1.05 × 2.40 m at the bed');
notes(891,['Prowl parks facing the rear window and','turns toward the wardrobe to leave.','It finished both return trips. The turn','needed up to 19 mm of wall correction.','The striped area reserves floor only.']);
section(1094,'04   /   MATCHED VIEWS','Median sight distance');
const col1=x+328,col2=x+481;
label(col1,1191,'5A',16,tide,'end');label(col2,1191,'THREAD',16,slate,'end');
for(const [i,name] of ['Seat','Stand','Out'].entries()){
 const y=1239+i*49;
 dot(x+15,y-8,15,blue);text(x+15,y-2,i+1,17,700,white,'middle');
 text(x+44,y,['Seated','Standing','Doorway'][i],22,520);
 text(col1,y,r.poses['ln'+name].median.toFixed(2)+' m',22,680,tide,'end');
 text(col2,y,r.poses['tl'+name].median.toFixed(2)+' m',22,520,slate,'end');
}
notes(1394,['The doorway looks past the shared rail.','The seated view stops sooner than at','Thread Lane. Check night activity from','the same three positions in each flat.'],slate,21);
rule(64,1627,1272,ink,1.5);
text(64,1663,'Existing floor and furniture   /   Camera study only   /   Distances in metres',18,490,slate);
text(1336,1663,'CITY      05    /    A',18,700,tide,'end','letter-spacing="1.4"');
s+='</g></svg>\n';
writeFileSync(base+'svg',s);
execFileSync('rsvg-convert',['-w','2100',base+'svg','-o',base+'png']);
execFileSync('rsvg-convert',['-w','920',base+'svg','-o',dir+'/plan-preview.png']);
