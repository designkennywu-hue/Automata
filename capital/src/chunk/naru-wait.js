// Hangang ferry embarkation, metal turnstile spacing and river-facing bays.
// https://mediahub.seoul.go.kr/archives/2018407
// https://www.korearailroad.kr/news/articleView.html?idxno=6716
// Two readers on a single accessible lane. Model dimensions are estimates.
import {lay,MESH} from '../meshes.js';
import {tube,quad} from './under-base.js';
import {metal,china,brass,linen,wood,glow,bronze,steel,paper,ink,shade} from './room-kit.js';

const {sin,cos,PI}=Math,graphite=[.024,.034,.042],ocean=[.019,.069,.129],tin=[.453,.485,.488],
  mint=[.078,.868,.579],ivory=[.814,.793,.711],sage=[.075,.201,.141],saddle=[.383,.118,.051],
  ash=[.565,.354,.178],tan=[.641,.491,.285],jade=[.022,.312,.262],saffron=[.812,.331,.052];

// Encode each profile once, retaining the installation pivot in metres.
const fixtures=new Map();
function part(id,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((x,i)=>Math.max(.0001,x-lo[i])),o=lo.map((x,i)=>i===1?x:x+d[i]*.5);
  for(const f of F){
    const cache=new Map();
    f.P=f.P.map(p=>{
      if(!cache.has(p))cache.set(p,p.map((x,i)=>(x-o[i])/d[i]));
      return cache.get(p);
    });
    f.N=f.N.map(n=>{
      const v=n.map((x,i)=>x*d[i]),l=Math.hypot(...v)||1;
      return v.map(x=>x/l);
    });
  }
  lay('inNaruWait'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('inNaruWait'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,m===glow?1.75:.698,range);
}
const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function shapes(){
  if(MESH.inNaruWaitArrow)return;
  const arrow=[],tap=[],grip=[],arm=[],back=[],pipe=[],stem=[],caseGrip=[];
  // Raised arrow on the approach face, radiating contactless symbol on top.
  const V=[[0,.074],[.067,.004],[.029,.004],[.029,-.066],[-.029,-.066],[-.029,.004],[-.067,.004]];
  for(const face of [[0,1,6],[2,3,4,5]]){
    const p=face.map(i=>[...V[i],0]);if(p.length===3)p.push(p[2]);
    quad(arrow,p,[0,0,1]);
  }
  for(const r of [.024,.041,.058,.075]){
    tube(tap,arc(9,t=>[r*cos((t-.5)*1.34)-.038,0,r*sin((t-.5)*1.34)]),.0032,6);
  }
  // Solid bent arm rails with an ash pad. The seat has a bowed lumbar shell,
  // an outward lean at the shoulders, and piping around its exposed face.
  tube(arm,[[0,.305,.102],[0,.491,.102],[0,.552,.094],[0,.576,.058],
    [0,.582,-.157],[0,.574,-.201],[0,.555,-.227]],.017,8);
  const face=(t,q,r)=>{
    const a=1.82*(t-.5),y=.405+.511*q+.032*cos(a*2)*q;
    return [.307*sin(a),y,-.143-.119*q-.106*(1-cos(a))+.035*sin(q*PI)+r];
  };
  for(let i=0;i<12;i++)for(let j=0;j<5;j++){
    const patch=r=>[face(i/12,j/5,r),face((i+1)/12,j/5,r),face((i+1)/12,(j+1)/5,r),face(i/12,(j+1)/5,r)];
    const A=patch(0),B=patch(-.082);
    quad(back,A,[0,0,1]);quad(back,B,[0,0,-1]);
    const edge=(p,q,n)=>quad(back,[A[p],A[q],B[q],B[p]],n);
    if(i===0)edge(0,3,[-1,0,0]);
    if(i===11)edge(1,2,[1,0,0]);
    if(j===0)edge(0,1,[0,-1,0]);
    if(j===4)edge(3,2,[0,1,0]);
  }
  tube(pipe,[...arc(6,q=>face(.029,.05+.92*q,.003)),...arc(13,t=>face(.045+.91*t,.978,.003)),
    ...arc(6,q=>face(.971,.97-.92*q,.003))],.0043,5);
  tube(grip,[[-.139,0,0],[-.139,.068,0],[-.119,.086,0],[.119,.086,0],[.139,.068,0],[.139,0,0]],.013,7);
  tube(caseGrip,arc(14,t=>[.121*cos(PI*t),.11*sin(t*PI),0]),.014,7);
  for(let i=0;i<5;i++){
    const a=i*2.4;
    tube(stem,[[0,.34,0],[.047*sin(a),.486,.047*cos(a)],[.108*sin(a),.653+.077*i,.108*cos(a)]],.006,5);
  }
  for(const [k,v] of Object.entries({Arrow:arrow,Tap:tap,Arm:arm,Grip:grip,Back:back,Pipe:pipe,Stem:stem,Bag:caseGrip}))part(k,v);
}

function gate(K,x,z,side){
  const {b,emit,lit}=K;
  b(x,0,z,.358,.076,1.738,graphite,metal);
  b(x,.076,z,.403,.812,1.827,tin,metal);
  // Dark rubber shoulders, access panel on the public side, optical cells
  // facing into the lane and a slim continuous direction indicator.
  b(x,.888,z,.409,.024,1.844,steel,metal);
  b(x,.912,z,.417,.098,1.853,graphite,metal);
  b(x,1.01,z,.381,.009,1.804,ink,metal);
  b(x,.122,z+.918,.343,.71,.019,steel,metal);
  b(x,.132,z+.932,.322,.686,.013,tin,metal);
  b(x,.553,z+.946,.238,.222,.023,ocean,metal);
  put(K,'Arrow',x,.657,z+.96,mint,glow);
  b(x,.308,z+.943,.205,.026,.011,graphite,metal);
  b(x,.205,z+.944,.065,.065,.012,graphite,metal);
  b(x,.219,z+.951,.037,.036,.006,bronze,brass);
  for(const i of [-1,1]){
    b(x+i*.205,.739,z,.008,.082,1.656,graphite,metal);
    b(x+i*.206,.179,z,.013,.228,1.415,steel,metal);
    for(let j=0;j<10;j++)b(x+i*.215,.199,z+(j-4.5)*.131,.007,.183,.017,ink,metal);
    lit(x+i*.211,.96,z,.012,.015,1.718,mint,1.75);
  }
  for(const v of [-.701,0,.701]){
    b(x-side*.213,.752,z+v,.012,.051,.083,ocean,china);
    b(x-side*.221,.769,z+v,.007,.019,.043,jade,china);
  }
  lit(x,.959,z+.93,.341,.017,.011,mint,1.8);
  const t=z+.605;
  b(x,1.019,t,.288,.048,.418,tin,metal);
  b(x,1.067,t,.265,.011,.392,graphite,china);
  b(x,1.078,t+.062,.199,.005,.191,ocean,china);
  put(K,'Tap',x,1.087,t+.062,ivory,china);
  for(const i of [-1,1]){
    b(x+i*.111,1.078,t+.062,.009,.006,.189,jade,china);
    lit(x+i*.087,1.078,t-.122,.039,.009,.016,mint,1.55);
  }
  b(x,1.078,t-.122,.098,.008,.066,jade,china);
  for(const i of [-1,1])b(x+i*.027,1.086,t-.122,.011,.004,.039,paper,china);
  // Two-tone inlay, inset seam and raised stop at the far end.
  b(x,1.019,z-.072,.326,.009,.777,ocean,metal);
  b(x,1.028,z-.081,.019,.006,.693,tin,metal);
  b(x,1.019,z-.774,.294,.032,.166,tin,metal);
  lit(x,1.019,z-.603,.281,.009,.028,mint,1.45);
}

function bench(K,x,z,c,side){
  const {b,emit}=K;
  // Seats face the river. A common beam carries two pans and a cantilever
  // table, leaving enough toe clearance underneath for a maintenance drone.
  b(x+.066*side,.266,z,1.819,.091,.106,graphite,metal);
  for(const u of [x-.57,x+.57]){
    b(u,0,z,.128,.034,.547,steel,metal);
    b(u,.034,z,.081,.232,.137,graphite,metal);
    for(const v of [-.219,.219])K.cyl(u,.034,z+v,.032,.011,tin);
  }
  for(const u of [x,x+side*.628]){
    emit('inSeat',u,.357,z,.528,.058,.537,ocean,metal,PI);
    emit('inPillow',u,.408,z-.021,.526,.078,.496,c,linen,PI);
    put(K,'Back',u,0,z,c,linen,PI,1,148);
    put(K,'Pipe',u,0,z,shade(c,1.47),linen,PI);
    b(u,.621,z+.249,.194,.044,.043,graphite,metal);
    b(u,.627,z+.274,.089,.024,.012,tin,metal);
    b(u,.634,z+.282,.041,.009,.006,ink,metal);
  }
  for(const dx of [-.314,.314,.942]){
    const u=x+side*dx;
    b(u,.283,z,.051,.072,.363,graphite,metal);
    put(K,'Arm',u,0,z,tin,metal,PI,1,148);
    b(u,.594,z+.037,.061,.027,.298,ash,wood);
  }
  const u=x-side*.613;
  b(u,.357,z,.1,.112,.133,steel,metal);
  b(u,.469,z,.488,.037,.566,ash,wood);
  b(u,.506,z+.242,.45,.02,.019,bronze,brass);
  b(u+.111,.506,z,.147,.008,.212,side<0?ocean:sage,linen,.08);
  b(u+.111,.514,z,.141,.006,.209,paper,linen,.08);
  b(u+.113,.52,z-.033,.089,.006,.021,jade,linen,.08);
  emit('inCup',u-.111,.506,z-.094,.083,.119,.083,ivory,china);
  K.cyl(u-.111,.624,z-.094,.091,.018,ink);
}

function luggage(K,x,z){
  const {b,emit}=K;
  for(const u of [-.168,.168])for(const v of [-.083,.083]){
    emit('disc',x+u,0,z+v,.059,.059,.036,graphite,metal);
    b(x+u,.037,z+v,.038,.042,.042,steel,metal);
  }
  emit('inSeat',x,.077,z,.46,.602,.322,ocean,metal);
  for(const v of [-.161,.161]){
    for(let i=-2;i<=2;i++)b(x+.071*i,.156,z+v,.024,.441,.015,shade(ocean,1.38),metal);
    b(x,.483,z+v*1.063,.183,.038,.012,tin,metal);
  }
  for(const dx of [-.136,.136])b(x+dx,.679,z+.055,.02,.295,.02,tin,metal);
  put(K,'Grip',x,.973,z+.055,graphite,metal);
  b(x+.126,.838,z+.042,.079,.105,.014,saffron,linen);
  b(x+.126,.855,z+.032,.044,.046,.009,paper,linen);
}
function fern(K,x,z){
  K.emit('inPot',x,0,z,.428,.389,.428,ivory,china);
  K.cyl(x,.369,z,.369,.013,ink);
  put(K,'Stem',x,0,z,sage,linen,0,1,148);
  for(let i=0;i<5;i++){
    const a=i*2.4;
    for(const s of [-1,1]){
      const t=a+.94*s;
      K.emit('inBlade',x+.108*sin(a)+.136*sin(t),.645+.077*i,z+.108*cos(a)+.136*cos(t),.153,.212,.293,shade(sage,.63+.14*i),linen,t);
    }
  }
}
export function naruWait(K,f){
  shapes();
  for(const s of [-1,1]){
    const u=-6.44+s*1.176;
    gate(K,u,-2.44,s);
    f.mark(s<0?'west boarding reader':'east boarding reader',u,-1.773,1.087);
  }
  bench(K,-9.94,-1.6,sage,1);
  bench(K,-9.94,3.66,saddle,-1);
  luggage(K,-9.168,2.933);
  K.emit('inSeat',-9.317,.486,-1.604,.373,.236,.261,tan,linen);
  put(K,'Bag',-9.317,.712,-1.551,bronze,linen);
  put(K,'Bag',-9.317,.712,-1.657,bronze,linen);
  K.b(-9.317,.544,-1.737,.221,.101,.016,saddle,linen);
  K.b(-9.317,.618,-1.751,.056,.037,.017,bronze,brass);
  fern(K,-10.98,-3.643);
  fern(K,-10.96,1.914);
  f.mark('river departure seats',-9.94,-1.6,.486);
  f.mark('overnight case',-9.168,2.933,1.059);
}
