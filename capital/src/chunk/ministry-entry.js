// Ministry Walk. Rome's Municipio VIII burgundy plaque, the bracketed
// registry sign at Piazza Grecia, Vienna's stacked glazed ministry plaques.
// https://wips.plug.it/cips/notizie.virgilio.it/cms/2025/12/notte-bianca-carta-identita-elettronica-roma-1.jpg
// https://www.comune.roma.it/web/it/notizia/municipio-riapre-ufficio-anagrafico-piazza-grecia.page
// https://www.bmi.gv.at/news.aspx?id=4C4C43464E387A616A7A303D
// Fictional district, hours, seals and typography. Detail sizes estimated.
// All datums relative to the adjacent post office. Door face v -32.13,
// paving -.1, canopy lip -30.68, bronze guides at u -24 ± 2.8.
import {lay,MESH} from '../meshes.js';
import {quad,box} from './under-base.js';
import {metal,stone,brass,wood,linen,china,bronze,steel,ink,paper,walnut} from './room-kit.js';

const wine=[.216,.018,.027],ivory=[.881,.822,.666],gold=[.711,.433,.151],
  deep=[.074,.009,.013],turquoise=[.087,.225,.205],brushed=[.403,.44,.436],
  basalt=[.105,.109,.101],rubber=[.014,.018,.019];
// Numbered points on a 5 by 7 signwriter's grid, measured up from baseline.
const alphabet={
 A:'00 16 36 40|14 34',B:'00 06 36 45 44 33 03|33 42 41 30 00',
 C:'45 36 16 05 01 10 30 41',D:'00 06 36 45 41 30 00',
 E:'46 06 00 40|03 33',F:'46 06 00|03 33',G:'45 36 16 05 01 10 30 41 43 23',
 I:'10 30|20 26|16 36',L:'06 00 40',M:'00 06 22 46 40',N:'00 06 40 46',
 O:'10 01 05 16 36 45 41 30 10',P:'00 06 36 45 44 33 03',
 R:'00 06 36 45 44 33 03|23 40',S:'45 36 16 05 04 13 33 42 41 30 10 01',
 T:'06 46|26 20',U:'06 01 10 30 41 46',V:'06 20 46',
 0:'10 01 05 16 36 45 41 30 10',1:'15 26 20|10 30',
 2:'05 16 36 45 44 00 40',4:'30 36 02 42',6:'45 36 16 05 01 10 30 41 42 33 13 02',
 8:'10 01 02 13 33 44 45 36 16 05 04 13|33 42 41 30 10',
 '.':'20 21','-':'13 33'
};
function art(){
  if(MESH.inMinistryEnamel)return;
  const enamel=[],gilt=[],notices=[],grate=[];
  function sign(F,msg,x,y,z,h){
    const unit=h/6,step=unit*6.55;
    x-=.5*step*(msg.length-1)+unit*2;
    for(const letter of msg){
      for(const stroke of alphabet[letter]?.split('|')??[]){
        const path=stroke.split(' ').map(s=>[x+unit*s[0],y+unit*s[1]]);
        for(let i=1;i<path.length;i++){
          const [a,b]=path[i-1],[c,d]=path[i],l=Math.hypot(c-a,d-b);
          const dx=.414*unit*(c-a)/l,dy=.414*unit*(d-b)/l;
          quad(F,[[a-dy-dx*.16,b+dx-dy*.16,z],[a+dy-dx*.16,b-dx-dy*.16,z],
             [c+dy+dx*.16,d-dx+dy*.16,z],[c-dy+dx*.16,d+dx+dy*.16,z]],[0,0,1]);
        }
      }
      x+=step;
    }
  }
  sign(enamel,'REGISTRO CIVICO',0,3.701,-30.739,.266);
  sign(gilt,'AVVISI',-4.965,2.044,-31.345,.119);
  sign(gilt,'IV',2.213,2.241,-32.143,.146);
  sign(enamel,'IV',-2.215,2.243,-32.142,.147);
  sign(enamel,'ANAGRAFE',4.68,2.145,-31.707,.108);
  sign(enamel,'ORARIO',4.68,1.84,-31.706,.085);
  sign(gilt,'08.00 - 16.00',4.68,1.63,-31.705,.071);
  sign(gilt,'LUN - VEN',4.68,1.386,-31.705,.073);
  const tip=[4.302,.765,-31.799],lower=[4.493,.641,-31.799],upper=[4.493,.889,-31.799];
  quad(enamel,[tip,lower,upper,upper],[0,0,1]);
  // Minute black type blocks. Classifieds include double-column forms.
  for(let j=0;j<5;j++)for(let k=0;k<2;k++){
    if((j===3&&k===1)||(j===1&&k===0)||(j===0&&k===1)||(j===4&&k===0))continue;
    const u=-4.965+(j-2)*.393,y=.962+.47*k;
    for(let i=0;i<14;i++){
      const h=y+.035+i*.018,w=.113+.104*Math.abs(Math.cos(i*4+j+k));
      box(notices,u-.118,h,-31.484,u+w-.118,h+.005,-31.48);
    }
  }
  for(let i=0;i<61;i++){
    const u=(i-30)*.055;
    box(grate,u-.011,-.082,-32.041,u+.011,-.078,-30.906);
  }
  // Shared envelope keeps the text in the same camera sector as its doors.
  for(const [key,F] of [['Enamel',enamel],['Gilt',gilt],['Forms',notices],['Ribs',grate]]){
    for(const q of F){
      const points=new Map();
      q.P=q.P.map(p=>{
        if(!points.has(p))points.set(p,[p[0]/12,(p[1]+.1)/4.4,(p[2]+31.48)/3]);
        return points.get(p);
      });
    }
    lay('inMinistry'+key,F);
  }
}

export function ministryEntry(K,f){
  art();
  const b=(u,...args)=>K.b(u-24,...args);
  const disk=(u,y,v,d,c,m=brass,depth=.013)=>
    K.emit('disc',u-24,y-d/2,v,d,d,depth,c,m);
  for(const [id,col,mat] of [['Enamel',ivory,china],['Gilt',gold,brass],
      ['Forms',ink,linen],['Ribs',steel,metal]])
    K.emit('inMinistry'+id,-24,-.1,-31.48,12,4.4,3,col,mat,0,.673,120);
  // Maroon enamel tray on the original basalt hood. It sits above the
  // existing warm underside light, fixed back to the original canopy.
  b(0,3.514,-30.893,5.747,.635,.228,deep,metal);
  b(0,3.563,-30.76,5.601,.538,.036,wine,metal);
  for(const y of [3.562,4.089])b(0,y,-30.735,5.621,.019,.021,gold,brass);
  for(const d of [-1,1]){
    b(2.823*d,3.55,-30.75,.025,.566,.046,gold,brass);
    b(2.535*d,3.51,-31.432,.115,.327,.931,bronze,brass);
    for(const y of [3.647,4.001])disk(2.709*d,y,-30.736,.035,gold);
    // The original light panel starts at v=-33.725. Keep the entrance
    // recessed between stone returns and screen the lighting behind fins.
    b(d*5.056,-.096,-33.477,5.073,.811,.382,basalt,stone);
    b(d*5.056,.715,-33.419,5.089,.109,.541,brushed,metal);
    b(d*5.056,3.689,-33.481,5.082,.253,.391,basalt,stone);
    for(const x of [2.664,7.378]){
      b(d*x,-.099,-33.181,.311,5.267,1.073,basalt,stone);
      b(d*x,.112,-32.622,.183,4.875,.064,steel,metal);
      b(d*x,.108,-32.577,.057,4.741,.038,bronze,brass);
    }
    for(let i=0;i<8;i++){
      const x=d*(3.124+i*.552);
      b(x,.828,-33.48,.051,2.857,.359,steel,metal);
      b(x,.829,-33.272,.054,2.849,.071,bronze,brass);
    }
    for(const y of [1.22,2.49,3.53])b(d*5.034,y,-33.196,4.488,.036,.055,brushed,metal);
    // Retain the existing tall rectangular pulls and add escutcheons,
    // bronze glazing bars, kick plates and opening edges to both leaves.
    const x=d*.969;
    b(x,-.059,-32.11,1.849,.347,.053,bronze,brass);
    b(x,.288,-32.086,1.859,.024,.027,gold,brass);
    b(x,2.683,-32.105,1.847,.058,.054,bronze,brass);
    b(x,3.102,-32.102,1.848,.04,.056,bronze,brass);
    for(const k of [-1,1]){
      b(x+k*.893,.312,-32.111,.038,2.794,.047,bronze,brass);
      b(x+k*.513,2.741,-32.114,.024,.358,.051,gold,brass);
    }
    for(const y of [.869,2.224])disk(d*.21,y,-32.116,.149,bronze,brass,.041);
    b(x,1.117,-32.115,1.112,.039,.041,ivory,china);
    b(x,1.188,-32.122,1.109,.013,.025,ivory,china);
    for(const k of [-1,0,1])b(x+k*.651,1.391,-32.116,.046,.057,.031,ivory,china);
    // The registration desk has two plate colours for street orientation.
    const q=d*2.214;
    b(q,2.157,-32.215,.43,.329,.083,bronze,brass);
    b(q,2.173,-32.16,.397,.296,.027,d<0?wine:turquoise,metal);
    b(q,1.353,-32.21,.38,.706,.084,steel,metal);
    b(q,1.364,-32.157,.35,.675,.029,d<0?turquoise:wine,metal);
    disk(q,1.834,-32.126,.225,gold);
    disk(q,1.834,-32.117,.189,deep);
    for(let k=-1;k<=1;k++)b(q+.04*k,1.78,-32.105,.016,.1,.019,gold,brass);
    b(q,1.887,-32.096,.135,.02,.012,ivory,china);
    for(let k=0;k<4;k++)b(q,1.452+k*.045,-32.138,.229-.015*k,.011,.014,ivory,china);
    b(q,.86,-32.206,.213,.352,.096,brushed,metal);
    disk(q,1.119,-32.148,.079,rubber);
    disk(q,.945,-32.144,.084,gold);
    for(let i=0;i<4;i++)b(q,1.003+.016*i,-32.155,.127,.006,.011,ink,metal);
  }
  b(0,-.099,-31.474,3.41,.017,1.192,rubber,metal);
  for(const z of [-32.084,-30.862])b(0,-.1,z,3.465,.022,.037,steel,metal);
  // Separate notice cabinet with metal sheet backing and twin hinged
  // surrounds. The large register sheets are pinned in two ranks.
  const A=-4.965;
  for(const d of [-1,1]){
    const x=A+d*.897;
    b(x,-.1,-31.565,.335,.079,.502,basalt,stone);
    b(x,-.021,-31.563,.204,.092,.228,bronze,brass);
    b(x,.071,-31.561,.128,.754,.136,steel,metal);
    b(x,.669,-31.561,.185,.118,.184,bronze,brass);
    b(A+d*1.108,.791,-31.489,.061,1.487,.272,bronze,brass);
    b(A+d*1.074,.844,-31.394,.038,1.102,.049,gold,brass);
    for(const y of [1.013,1.664])K.cyl(A+d*1.103-24,y,-31.35,.038,.131,gold,brass);
  }
  b(A,.764,-31.569,2.172,1.479,.138,walnut,wood);
  b(A,.846,-31.496,2.116,1.044,.011,basalt,linen);
  b(A,.785,-31.476,2.198,.076,.253,bronze,brass);
  b(A,1.913,-31.476,2.178,.053,.247,bronze,brass);
  b(A,1.966,-31.438,2.159,.281,.176,wine,metal);
  b(A,2.259,-31.539,2.346,.046,.387,bronze,brass);
  b(A,2.246,-31.376,2.281,.028,.075,gold,brass);
  for(let j=0;j<5;j++)for(let k=0;k<2;k++){
    const x=A+(j-2)*.393,y=.962+.47*k;
    if((j===1&&k===0)||(j===0&&k===1)||(j===4&&k===0)){
      // A short circular, a closure order and a coloured permit.
      const h=j===0?.23:j===1?.314:.372;
      b(x,y+.404-h,-31.487,.342,h,.01,j===4?wine:paper,linen);
      b(x,y+.329,-31.474,.274,.031,.009,j===4?gold:turquoise,metal);
      for(let n=0;n<(j===0?3:6);n++)
        b(x-.032*(n%2),y+.278-n*.034,-31.47,.261-.063*(n%2),.011,.007,j===4?ivory:ink,linen);
    }else if(j===3&&k===1){
      b(x,y,-31.487,.318,.423,.01,turquoise,linen);
      disk(x,y+.236,-31.469,.152,ivory,china);
      disk(x,y+.236,-31.457,.112,turquoise,china);
      for(let i=0;i<3;i++)b(x,y+.036+i*.027,-31.478,.217-.031*i,.015,.012,ivory,linen);
    }else{
      b(x,y,-31.487,.306,.409,.009,(j+k)%3?ivory:paper,linen);
      b(x,y+.313,-31.479,.232,.017,.009,wine,linen);
      b(x-.049,y+.346,-31.479,.137,.017,.009,ink,linen);
      disk(x+.089,y+.362,-31.476,.038,wine,linen);
    }
    disk(x,y+.399,-31.471,.019,gold);
  }
  for(const z of [A-1.075,A+1.075])disk(z,1.404,-31.369,.031,bronze);
  // Narrow arrival directory on a pierced bronze stand at the opposite
  // side. The clamped lower tablet carries the hours of the civic office.
  const B=4.68;
  b(B,-.1,-31.864,1.425,.151,.531,basalt,stone);
  b(B,.051,-31.869,1.351,.064,.446,bronze,brass);
  for(const d of [-1,1]){
    const x=B+.559*d;
    b(x,.117,-31.863,.095,2.333,.153,bronze,brass);
    b(x,.124,-31.783,.042,2.306,.015,gold,brass);
    b(x,.115,-31.857,.167,.121,.21,steel,metal);
    for(const y of [1.258,1.988,2.326])disk(x,y,-31.678,.036,gold);
  }
  b(B,1.189,-31.795,1.203,.857,.17,turquoise,metal);
  b(B,2.061,-31.799,1.235,.315,.176,wine,metal);
  for(const y of [1.166,2.042,2.376])b(B,y,-31.79,1.267,.024,.198,gold,brass);
  // Cast arrow toward the entrance in the lower panel.
  b(B,.578,-31.86,1.162,.359,.09,deep,metal);
  b(B,.743,-31.807,.575,.044,.025,ivory,china);

  f.mark('ministry entrance',-24,-32.039,1.664);
  f.mark('public notices',A-24,-31.469,1.522);
}
