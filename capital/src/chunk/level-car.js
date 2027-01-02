// Built references for the lift. United Vertical's 80 Broad Street cabs
// for the inlaid back and bronze frieze; Kronos for the recessed surround,
// steel reveals, handrail returns and separated luminaires.
// https://www.unitedverticalgroup.com/blog/80-broad-street
// https://www.hitachi.com/businesses/elevator/gallery/kronos_office_building/index.html
// Dimensions follow this shaft. The sunrise and valley relief is original.
// A stationary, fully open cab. Local +z points out into the lobby.
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {metal,brass,glow,stone,china,shade} from './room-kit.js';

const {PI,cos,sin}=Math;
const steel=[.353,.415,.423],silver=[.574,.634,.638],shadow=[.033,.057,.061],
  jade=[.034,.139,.124],reed=[.072,.22,.188],moss=[.109,.293,.217],
  marineJade=[.048,.153,.141],graphite=[.044,.053,.057],alumGrey=[.534,.542,.515],
  nearBlack=[.008,.018,.023],gold=[.624,.398,.152],bronze=[.369,.209,.086],
  amber=[1,.618,.207],warm=[1,.806,.539],ivory=[.694,.647,.519];

function fittings(){
  if(MESH.inLevelRails)return;
  let F=[];
  const store=name=>{lay('inLevel'+name,F);F=[];};
  // Cross-section is circular throughout the bent return, rather than
  // clipping straight bars together in the middle of the elbow.
  function rail(x,z,q,length){
    const p=(u,v)=>q?[x+q*v,.924,z+u]:[x+u,.924,z-v];
    const elbow=s=>Array.from({length:6},(_,i)=>{
      const a=i*PI/10;
      return p(s*(length/2+.046*sin(a)),.046*(1-cos(a)));
    });
    tube(F,[p(-length/2-.046,.104),...elbow(-1).reverse(),...elbow(1),p(length/2+.046,.104)],.021,12);
    tube(F,[p(0,.004),p(0,.101)],.012,9);
  }
  rail(0,-2.664,0,1.862);
  rail(1.095,-1.723,1,1.423);
  rail(-1.095,-1.481,-1,1.91);
  store('Rails');

  // A shallow spun button bezel; +z face can be turned onto the side wall.
  function bezel(profile){
    for(let i=0;i<20;i++){
      const ring=(j,[r,z])=>[r*cos(j*PI/10),r*sin(j*PI/10),z];
      for(let k=1;k<profile.length;k++){
        const a=profile[k-1],b=profile[k],t=(i+.5)*PI/10;
        quad(F,[ring(i,a),ring(i+1,a),ring(i+1,b),ring(i,b)],
          [(b[1]-a[1])*cos(t),(b[1]-a[1])*sin(t),a[0]-b[0]]);
      }
    }
  }
  bezel([[.499,0],[.5,.53],[.455,.926],[.369,1],[.346,.831]]);
  store('Bezel');
  bezel([[.5,0],[.5,.888],[.432,1],[.004,1]]);
  store('Push');

  // Same-shaped indicator read from the lobby and below the car transom.
  const front=(P,d=0)=>quad(F,P.map(([u,v])=>[u,v,d]),[0,0,1]);
  function line(u,v,x,y,width,d=0){
    const t=width*.5/Math.hypot(x-u,y-v),a=(v-y)*t,b=(x-u)*t;
    front([[u+a,v+b],[x+a,y+b],[x-a,y-b],[u-a,v-b]],d);
  }
  for(const q of [-1,1]){
    const x=.438*q;
    for(const y of q<0?[0,.5,1]:[0,1])line(x-.218,y,x+.218,y,.093);
    for(const s of [-1,1])for(const y of [0,.5]){
      const X=x+s*.275;
      line(X,y+.063,X,y+.439,.09);
    }
  }
  for(const y of [.39,.675])for(const q of [-1,1])line(1.385+q*.25,y+.109,1.385,y-.11,.109,q*.001);
  store('Arrival');

  // Stamped brass ray fields on three different planes catch the ceiling
  // light. The rays terminate at the same continuous frame as the inlay.
  const azimuth=(a,r)=>[r*cos(a),1.485+r*sin(a)];
  for(let j=0;j<28;j++){
    const a=(j+.5)*PI/28,r=Math.min(.776/sin(a),.782/Math.abs(cos(a)));
    front([azimuth(a-.016,.231),azimuth(a-.002,r-.036),
      azimuth(a+.002,r-.036),azimuth(a+.016,.231)]);
  }
  for(const r of [.215,.194,.743]){
    const n=48;
    for(let j=0;j<n;j++){
      const a=PI*j/n,b=PI*(j+1)/n;
      front([azimuth(a,r),azimuth(a,r+.009),azimuth(b,r+.009),azimuth(b,r)],.0017);
    }
  }
  for(const s of [-1,1])for(let k=0;k<6;k++){
    const y=1.452-.057*k,h=1.232-.027*k;
    const wave=(i)=>[s*(.121*k+i*(.778-.121*k)/16),y-(y-h)*sin(i*PI/16)];
    for(let i=0;i<16;i++)line(...wave(i),...wave(i+1),.008,.002+(i%2)*.0004);
  }
  store('Delta');
  for(let j=0;j<32;j++){
    const a=j*PI/32,b=(j+1)*PI/32;
    front([azimuth(a,.002),azimuth(a,.174),azimuth(b,.174),azimuth(b,.002)]);
  }
  store('Dawn');
  // Backlit open / close symbols and a tactile emergency key below them.
  for(const s of [-1,1])for(const q of [-1,1]){
    const x=s*.051+q*.0087;
    for(const k of [-1,1])line(x+s*q*.0048,1.156+k*.008,x-s*q*.0048,1.156,.0033,.0003*k);
    if(q>0)line(s*.051,1.145,s*.051,1.166,.0026);
  }
  for(let i=0;i<12;i++){
    const a=i*PI/12,b=(i+1)*PI/12;
    line(.009*cos(a),1.04+.009*sin(a),.009*cos(b),1.04+.009*sin(b),.003);
  }
  line(-.011,1.037,.011,1.037,.004);
  line(-.002,1.032,.002,1.032,.004);
  store('Icons');
}

export function passenger(K,f){
  fittings();
  // One shared range for static car parts lets the kit batch both the
  // panels and the millimetre-wide trims, without distant control hardware.
  const part=(mesh,x,y,z,w,h,d,c,m=metal,a=0,p=.67,r=65)=>
    K.emit(mesh,x,y,z,w,h,d,c,m,a,p,r);
  const b=(...args)=>part('box',...args);
  const model=(name,...args)=>part('inLevel'+name,...args);
  const light=(x,y,z,w,h,d,p=1.38,c=warm)=>b(x,y,z,w,h,d,c,glow,0,p);
  const confirm=(x,y,z,d,c,a=0)=>{
    const sn=sin(a),cs=cos(a);
    model('Bezel',x,y,z,d,d,.01,silver,metal,a);
    model('Push',x+.006*sn,y,z+.006*cs,d*.684,d*.684,.008,c,metal,a);
  };

  // Twin centre-opening doors on the landing and car side with two
  // leaves each. The pockets sit outside the clear 1.640 by 2.410 portal.
  b(0,2.416,-.092,4.011,.862,.274,shadow);
  b(0,2.514,.052,3.996,.762,.066,jade,stone);
  b(0,2.41,.047,1.949,.101,.114,bronze,brass);
  b(0,2.479,.114,2.017,.037,.045,gold,brass);
  for(const s of [-1,1]){
    b(s*1.464,.001,-.113,1.085,2.409,.192,shadow);
    b(s*1.477,.002,.01,1.054,2.51,.146,jade,stone);
    b(s*1.907,.036,.086,.105,3.207,.041,reed,stone);
    for(const u of [1.133,1.829,1.975])b(s*u,.054,.092,.011,3.141,.018,gold,brass);
    b(s*1.474,.003,.092,1.046,.121,.022,steel);
    b(s*.92,.006,.031,.094,2.399,.143,bronze,brass);
    b(s*.964,.007,.105,.035,2.461,.032,gold,brass);
    b(s*.887,.013,.108,.012,2.385,.023,silver);
    // Exposed stile edges, seam brush and shadow gaps read from both sides.
    for(const [u,v,w,h,c] of [[.83,.034,.02,.057,steel],[.852,-.026,.021,.048,silver],
      [.844,-.092,.021,.049,steel],[.826,-.155,.012,.047,silver]]){
      b(s*u,.016,v,w,2.388,h,c);
      b(s*(u+w*.5+.096),.014,v,.193,2.386,h-.004,steel);
    }
    b(s*.867,.022,-.185,.054,2.372,.009,nearBlack);
    b(s*.856,.048,-.173,.011,2.262,.011,shadow);
    b(s*1.011,.003,-.205,.365,2.404,.028,steel);
    b(s*.875,.006,-.223,.045,2.398,.017,bronze,brass);
    b(s*1.032,.091,-.221,.006,2.223,.01,silver);
    b(s*1.043,.119,.095,.036,2.258,.017,shadow);
    light(s*1.043,.132,.11,.014,2.222,.009,1.57);
    for(let j=0;j<13;j++)b(s*1.044,.235+.167*j,.119,.031,.007,.012,bronze,brass);
  }
  // The bronze joint is flush over a continuous host floor. The two
  // track gaps are shallower than a wheel and cannot swallow its contact.
  b(0,.0004,-.053,1.724,.004,.311,shadow);
  for(const [v,d] of [[.053,.073],[-.029,.066],[-.112,.068],[-.178,.043]])
    b(0,.0044,v,1.717,.003,d,steel);
  for(let i=0;i<4;i++)b(0,.0074,.021+i*.018,1.676,.0013,.004,silver);
  b(0,.0005,-1.492,2.376,.005,2.533,jade,stone);
  b(0,.0055,-1.483,2.043,.0027,2.192,ivory,stone);
  for(const s of [-1,1]){
    b(s*1.047,.0055,-1.483,.012,.002,2.241,gold,brass);
    b(0,.0055,-1.483+s*1.118,2.081,.002,.012,gold,brass);
  }
  // Cab return −.219 to back panel −2.759. Narrow polished stiles split
  // warm matte stone insets from stainless steel flood strips.
  b(0,.002,-2.827,2.488,2.756,.093,shadow);
  b(0,.014,-2.77,2.358,2.725,.022,marineJade,stone);
  b(0,.041,-2.737,2.335,.124,.031,steel);
  b(0,.18,-2.752,2.327,.008,.023,gold,brass);
  for(const s of [-1,1]){
    b(s*1.237,.003,-1.49,.062,2.754,2.543,shadow);
    for(let i=0;i<3;i++){
      const z=-.657-.836*i;
      b(s*1.199,.015,z,.018,2.726,.826,i===0?steel:shade(bronze,1+.096*i),metal);
      b(s*1.188,.199,z-.372,.011,2.422,.01,gold,brass);
    }
    b(s*1.178,.039,-1.482,.028,.129,2.514,steel);
    b(s*1.183,.179,-1.482,.021,.008,2.468,silver);
    b(s*1.126,.073,-2.743,.063,2.576,.033,bronze,brass);
    light(s*1.068,.215,-2.746,.028,2.378,.021,1.66);
    for(const u of [.79,.842,.981])b(s*u,1.042,-2.753,.014,1.286,.027,gold,brass);
    for(let i=0;i<3;i++)b(s*(.873+i*.032),1.058,-2.744,.006,1.253,.019,reed,metal);
    for(const z of s<0?[-2.482,-1.481,-.48]:[-2.48,-1.723,-.966])b(s*1.176,.886,z,.026,.075,.064,bronze,brass);
  }
  b(0,1.041,-2.736,1.983,.017,.025,gold,brass);
  b(0,2.325,-2.735,1.981,.014,.024,gold,brass);
  b(0,1.309,-2.754,1.563,.006,.014,bronze,brass);
  model('Delta',0,0,-2.727,1,1,1,gold,brass);
  model('Dawn',0,0,-2.729,1,1,1,amber,glow,0,1.32);
  model('Rails',0,0,0,1,1,1,silver);
  // Pocket soffit, return-air slits and a shallow luminous coffer.
  b(0,2.412,-.222,2.38,.336,.032,steel);
  b(0,2.76,-1.484,2.406,.062,2.557,graphite);
  for(const q of [-1,1]){
    b(.524*q,2.729,-1.486,1.036,.036,2.302,bronze,brass);
    light(.533*q,2.72,-1.49,.92,.012,2.151,1.13,[1,.84,.637]);
    for(let i=0;i<4;i++)b(q*1.12,2.748,-.666-.562*i,.089,.016,.537,steel);
    for(let i=-2;i<=2;i++)b(q*1.12+i*.017,2.743,-1.509,.007,.008,2.187,nearBlack);
    for(const r of [-1,1])b(q*.533,2.712,-1.489+r*.728,.921,.011,.018,gold,brass);
  }

  // Outside indicator, cab repeater, and the floor's single down call.
  for(const [z,q,w] of [[.091,1,.153],[-.241,-1,.102]]){
    const y=q>0?2.637:2.516;
    b(0,y-w*.287,z,w*4.71,w*1.589,.061,gold,brass);
    b(0,y-w*.224,z+.036*q,w*4.58,w*1.458,.016,nearBlack);
    model('Arrival',-.046*q,y,z+.05*q,w,w,.02,amber,glow,q===1?0:PI,1.68);
  }
  b(1.452,.916,.099,.23,.513,.029,bronze,brass);
  b(1.452,.927,.119,.211,.489,.013,nearBlack);
  b(1.452,.965,.132,.181,.273,.014,steel);
  confirm(1.452,1.166,.138,.076,marineJade);
  for(let i=-4;i<=4;i++)light(1.452+i*.004,1.159+Math.abs(i)*.003,.156,.005,.003,.004,1.25);
  for(let j=0;j<4;j++)b(1.452,1.294+.013*j,.127,.105,.004,.007,alumGrey);
  // Waist-high accessible car controls. The down direction is known
  // from the lobby call. Door keys, alarm, voice grille and access reader.
  b(1.174,.727,-.628,.039,1.419,.362,shadow);
  b(1.146,.743,-.628,.022,1.387,.334,steel);
  b(1.13,1.533,-.628,.016,.313,.275,nearBlack);
  model('Arrival',1.12,1.671,-.648,.057,.057,.01,amber,glow,-PI/2,1.39);
  for(let j=0;j<8;j++)b(1.128,1.358+j*.013,-.628,.016,.005,.166,nearBlack);
  for(const q of [-1,1])confirm(1.134,1.156,-.628+q*.051,.056,graphite,-PI/2);
  confirm(1.134,1.04,-.628,.061,[.504,.069,.028],-PI/2);
  model('Icons',1.118,0,-.628,1,1,1,warm,glow,-PI/2,1.36);
  b(1.13,.841,-.628,.022,.107,.196,marineJade);
  light(1.117,.862,-.628,.009,.006,.088,1.32,[.12,.886,.663]);
  for(const [role,x,z,h] of [['passenger lift sill',0,0,.007],['lift call panel',1.452,.153,1.166],
    ['level 80 indicator',0,.141,2.711],['lift controls',1.12,-.628,1.241]])f.mark(role,x,z,h);
}
