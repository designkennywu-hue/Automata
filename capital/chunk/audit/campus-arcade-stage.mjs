// A fan of timber reeds and a terraced stage canopy close the approach.
// The west wall belongs to the rehearsal studio. The ticket booth turns
// its north corner into the first stop from the arcade.
import {facade} from './campus-arcade-forms.mjs';
import {title} from './campus-arcade-fronts.mjs';
import {segment} from './campus-west-mesh.mjs';
import {old} from './campus-join-model.mjs';

function stage(K,p){
  const frame=facade([p[0],p[3],p[2],p[1]]),b=K.station('07 house',frame);
  const D=frame.width*.87,L=frame.length,m=L/2;
  // Back wall through to the occupied front apron. Do not cross the
  // stage turn point, which sits 57% of the way into the house.
  b(m-3,m+3,D-.25,D,.141,5.43,'ink','resonator');
  for(let i=-11;i<=11;i++){
    const x=Math.sqrt(2.36**2-(i*.202)**2);
    const y=2.80+i*.202;
    b(m-x,m+x,D-.341,D-.25,y,y+.168,i===0||Math.abs(i)===11?'lamp':'rice','moon');
  }
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      const r=m+side*(3.35+.494*i),z=D-.41-.122*i;
      b(r-.15,r+.15,z,D,.14,4.2+.226*i,i%3===0?'bronze':'oak','resonant screen');
      b(r-.12,r+.12,z-.028,z,.37,2.4+.45*i,i%3===1?'red':'brick','reed');
    }
    const x=side<0?L*.085:L*.915-.72;
    b(x,x+.72,.22,.86,.14,5.38,'red','jamb');
    for(let i=0;i<4;i++){
      const u=x+.06+.164*i;
      b(u,u+.092,.116,.22,.44,4.98,'bronze','flute');
    }
    const v=side<0?.195:L-1.23;
    b(v,v+1.034,-.53,0,.14,5.02,'tin','post');
    b(v-.08,v+1.114,-.776,0,5.02,6.04,'oak','corbel');
    const lamp=side<0?3.19:L-3.19;
    b(lamp-.658,lamp+.658,1.64,2.04,5.75,6.04,'ink','track');
    b(lamp-.53,lamp+.53,1.679,2.001,5.67,5.75,'lamp','wash lamp');
    b.lamp(lamp,1.868,5.63,10,24.5,side>0);
    const wing=side<0?m-5.24:m+3.88;
    b(wing,wing+1.36,2.51,3.86,.14,.792,'ink','drum stand');
    b(wing+.16,wing+1.2,2.67,3.70,.792,1.56,'red','drum');
    for(const h of [.88,1.38])b(wing+.05,wing+1.31,2.608,2.67,h,h+.071,'bronze','rim');
    b(wing+.092,wing+1.268,2.616,3.754,1.56,1.65,'rice','skin');
  }
  b(.071,L-.071,-1.04,0,6.04,6.39,'red','overhang');
  b(.038,L-.038,-1.21,0,6.39,6.61,'ink','flashing');
  b(.23,L-.23,-1.11,-1.04,6.079,6.163,'lamp','frieze');
  for(let i=0;i<24;i++){
    const x=1.71+i*.561;
    b(x,x+.191,-.921,-.091,5.85,6.04,i%2===0?'tin':'oak','rafter');
  }
  for(let i=0;i<3;i++){
    const x=m-4.3+4.3*i;
    b(x-.27,x+.27,4.67,5.29,5.67,6.04,'bronze','rig');
    b(x-.21,x+.21,4.72,5.24,5.56,5.67,'lamp','spot');
    b.lamp(x,4.987,5.52,8.3,19.4,i===0);
  }
  b(m-3.36,m+3.36,.316,1.62,6.6,7.79,'ink','crest');
  title(b,'LUNA',m,.316,6.721,.178,true,'lamp');
  b(m-3.52,m+3.52,.129,1.82,7.79,7.99,'bronze','cap');
  for(const side of [-1,1]){
    const x=side===1?m+3.36:m-6.31;
    for(let i=0;i<3;i++){
      const a=x+i*.98;
      b(a,a+.93,.618,1.84,6.6,6.75+.231*(side===1?2-i:i),'red','crest wing');
    }
  }
}

function sideScreen(b,x,w,y,h,t,count){
  b(x,x+w,-.17,0,y,y+h,'ink','cassette');
  for(let i=0;i<count;i++){
    const u=x+.081+i*(w-.19)/count;
    b(u,u+.11,-.32,-.17,y+.06,y+h-.06,i%4===2?'tin':t,'louver');
  }
  b(x-.09,x+w+.09,-.411,0,y-.119,y,'stone','lintel');
}
function studio(K,studio,homes){
  const p=studio.p,west=facade(p),s=K.station('07 studio',west);
  // Tall terracotta corner spine, paired timber screens and a rain channel.
  s(.44,1.74,-.285,0,0,11.72,'brick','corner tower');
  s(.26,1.92,-.397,0,11.72,12.01,'bronze','tower cap');
  s(.574,1.606,-.329,-.285,1.03,10.42,'ink','blade');
  for(let i=0;i<6;i++){
    const x=.67+i*.151;s(x,x+.075,-.423,-.329,1.33,3.34+(i%3)*.68,'lamp','sound bar');
  }
  for(const [x,l,y,h,n] of [[2.36,4.72,1.2,2.55,10],[2.27,4.29,7.12,3.36,6],[9.3,5.8,4.36,4.64,12]])
    sideScreen(s,x,l,y,h,n===10?'oak':'bronze',n);
  s(2.26,7.21,-.55,0,3.81,4.1,'tin','hood');
  s(2.75,6.52,-.46,-.196,3.749,3.81,'lamp','shield');
  s.lamp(4.48,-.50,3.694,7.8,13.5);
  s(7.88,8.06,-.164,0,0,12.194,'tin','rain stack');
  s(.17,west.length-.17,-.36,0,12.194,12.54,'tin','gutter');
  const front=facade([p[0],p[3],p[2],p[1]]),shift=5.773,b=K.station('07 box office',{at:(x,d)=>front.at(x+shift,d)});
  b(2.06,8.18,-.164,0,0,3.729,'jade','facing');
  b(2.19,8.04,-2.22,-.164,0,.92,'brick','ticket case');
  b(2.11,8.12,-2.34,-.164,.92,1.077,'oak','counter');
  for(let i=0;i<4;i++){
    const x=2.27+1.844*i;
    b(x,x+.16,-2.14,-1.97,1.077,3.234,'tin','window frame');
  }
  b(2.11,8.12,-2.29,-.164,3.234,3.729,'red','hood');
  b(1.89,8.34,-2.49,0,3.729,3.967,'ink','lid');
  b(2.52,7.74,-2.318,-2.29,3.37,3.46,'lamp','strip');
  b(2.493,7.799,-1.43,-.865,3.967,4.927,'ink','notice');
  title(b,'TICKETS',5.113,-1.43,4.109,.129,true,'rice');
  for(let i=0;i<3;i++){
    const x=3.245+1.844*i;
    b(x-.23,x+.23,-1.98,-1.73,1.077,1.175,'bronze','till');
    b(x-.171,x+.171,-1.83,-1.75,1.175,1.45,'ink','register');
    b(x-.27,x+.27,-1.89,-1.21,3.156,3.234,'lamp','ticket lamp');
    b.lamp(x,-1.66,3.11,5.43,6.5,i===1);
  }
  sideScreen(b,1.34-shift,5.41,2.61,2.71,'oak',8);
  sideScreen(b,8.18-shift,8.49,8.07,3.63,'tin',13);
  const q=homes.p,h=K.station('07 opposite',facade([q[1],q[0],q[3],q[2]]));
  for(const [a,w,H] of [[.24,4.26,4.01],[6.57,3.89,1.27],[2.84,5.24,8.17]])sideScreen(h,a,w,H,2.836,'tin',9);
  h(.2,10.86,-.47,0,7.16,7.54,'jade','hood');
  h(.32,10.78,-.44,-.109,7.059,7.16,'lamp','light');
  h.lamp(4.32,-.35,7.01,11.4,17.1,true);
  // The illuminated programme case turns the corner under the tall
  // screen. The arrow points west when read from the school walk.
  const sign=K.station('07 programme',front);
  sign(.44,6.88,-.153,0,.34,2.345,'jade','board');
  sign(.34,6.99,-.247,0,.24,.34,'slate','step');
  sign(.37,6.95,-.428,0,2.345,2.437,'ink','cap');
  sign(.63,6.68,-.34,-.211,2.292,2.345,'lamp','strip');
  sign.lamp(3.51,-.314,2.26,4.8,5.7);
  sign(.887,3.084,-.218,-.153,.584,2.118,'ink','notice');
  for(let k=-4;k<=4;k++){
    const span=Math.sqrt(.622**2-(k*.145)**2),y=1.284+k*.145;
    sign(1.997-span,1.997+span,-.241,-.218,y,y+.112,'rice','moon');
  }
  title(sign,'LUNA',5.036,-.153,1.32,.149,true,'rice');
  sign(3.481,6.43,-.197,-.153,.851,.96,'bronze','bar');
  for(let i=1;i<4;i++){
    const x=3.481+.164*i;
    sign(x,x+.148,-.197,-.153,.96+(i-1)*.091,.96+i*.091,'bronze','pointer');
    sign(x,x+.148,-.197,-.153,.851-i*.091,.851-(i-1)*.091,'bronze','pointer');
  }
  // Handoff from the school walk to a real stop at the ticket counter.
  return front.at(5.124+shift,-3.36);
}

function seats(K){
  for(const [i,[a,b,z]] of [[-695.52,-690.67,5911.10],[-686.46,-682.02,5911.10],[-694.42,-690.37,5915.17],
    [-686.23,-682.05,5915.17],[-693.64,-689.93,5919.20],[-686.05,-681.94,5919.20]].entries()){
    const f=segment([a,z],[b,z]),row=K.station('07 seating '+i,f),y=(3-Math.floor(i/2))*.15+.44;
    for(let j=0;j<5;j++)row(.042,f.d-.042,.035+j*.134,.154+j*.134,y,y+.045,'oak','plank');
    for(const x of [.29,f.d-.42])row(x,x+.117,.087,.196,y+.045,y+.495,'ink','support');
    for(const h of [y+.159,y+.333])row(.19,f.d-.19,.196,.265,h,h+.15,'oak','back');
  }
}
export function performanceCourt(K,b){
  const [,homes,body,,theatre]=b.buildings;
  stage(K,theatre.p);seats(K);gallery(K,b.buildings[0].p,homes.p);
  const booth=studio(K,body,homes),axis=segment(...old.paths.school);
  const entry=axis.at(axis.along(booth));
  return {ticket:[old.paths.pass10[0],entry,booth],connector:[old.paths.pass10[0],entry,...old.paths.stage07]};
}

function gallery(K,p,homes){
  const f=facade([p[1],p[0],p[3],p[2]]),b=K.station('07 gallery',f);
  b(.24,.55,-.26,0,0,9.43,'tin','corner');
  b(.24,f.length-.33,-.429,0,9.43,9.71,'brick','eaves');
  sideScreen(b,1.27,5.51,5.36,2.46,'bronze',8);
  sideScreen(b,9.52,4.19,5.36,2.46,'oak',6);
  b(2.78,12.84,-.185,0,0,3.37,'ink','print wall');
  b(2.38,13.22,-1.09,0,3.37,3.67,'jade','shade');
  b(2.29,13.31,-1.175,0,3.67,3.759,'tin','trim');
  for(let i=0;i<4;i++){
    const x=3.25+2.38*i;
    b(x,x+1.825,-.255,-.185,.73,2.86,'oak','print frame');
    b(x+.08,x+1.745,-.275,-.255,.816,2.77,i%2===0?'rice':'red','print');
    for(let j=0;j<4;j++){
      const s=x+.26+j*.344;
      b(s,s+.267,-.296,-.275,1.11,1.477+.269*((i+j)%4),i%2?'rice':'jade','print motif');
    }
    b(x+.24,x+1.564,-.92,-.548,3.29,3.37,'lamp','lit track');
    b.lamp(x+.93,-.88,3.25,6.19,8.32,i===1);
  }
  const south=facade([homes[0],homes[3],homes[2],homes[1]]),h=K.station('07 return',south);
  sideScreen(h,18.79,5.086,4.37,3.459,'tin',6);
  h(18.04,27.37,-.68,0,3.218,3.43,'red','hood');
  h(18.37,27.01,-.513,-.245,3.131,3.218,'lamp','lamp');
  h.lamp(23.66,-.49,3.08,6.8,13.5);
  h(19.13,25.01,-.184,0,.43,2.86,'brick','board');
  for(let i=0;i<11;i++){
    const x=19.452+.479*i;h(x,x+.283,-.241,-.184,.625,1.21+(i%4)*.442,'oak','absorber');
  }
}
