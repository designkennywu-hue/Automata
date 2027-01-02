// Everything that stands in Maia's streets as the vehicles feel it: props, parked and moving cars, and small things that can be knocked over.
// Only what is near is ever looked at. Lists are made per 4 m square the first time something comes close and kept until a tile comes or goes.
import {shell,stand,levels,within} from '../../drone/src/skin.js';
import {stepProps,yawed,turn} from '../../drone/src/props.js';
import {cardboard,MASS} from '../../capital/src/cardboard.js';
const S=4,EDGE=3.5,TRI=36,BIG=32;
// open shapes you can go under or through: felt exactly as drawn
const OPEN=/^(arcade-bay|central-(busShell|deck|foodTent|kiosk|gate|laneRoof|teaHouse|treeColumn|board|recordWall|backBar|goal|hoop)|exchange-(subway|el-.*|turret-.*|tall-sign|boat|quote-board|trading-post)|garden-(walk-.|bars|arch-.|hedgewall|turret-.*|bandstand|palm-bay|palm-end|glasshouse|shelf|climb|readtable|chairs|lockgate|boat|scarecrow|clocktower)|shelter.*|south-(table|altar|beam|drum-.|median-.*|stand-.)|stall.*|suburbs-(p-.*|rail|paddock|rocker|porchSwing|arbour|swingSet|treehouse|deckFloor|wheel|goal|hoop|greenhouse|pool.*|bleacher|rowboat|trolleys|booth)|play(Set|Swing)|laundryLine|cartFood|statueBronze|bikeA|between-(cab|car|loco|wagon-.*|walkbay|linkbay|escalator|platroof|heli|girder|seats)|works-(gantry|weigh|trestle|pipeframe|boat|crane|fork|dock)|old-(stand|gate|showers|notices|flues)|news.*|fountain.*|parasol.*|sandPit|trampoline|skip)$/;
// what a knock sends flying, and what it weighs in kg
const LOOSE=[[/^aBoard$/,9],[/^binWheelie$/,16],[/^bin(Iron|Square)$/,38],[/^cafe/,24],[/^gardenChair$|^old-chair$|^central-stool$/,5],[/^gardenLounger$/,11],[/^gardenTable$/,18],[/^crate/,12],[/^planterTerracotta$/,16],[/^planterTrough$/,22],[/^planterBowl$/,55],[/^scooter$/,95],[/^scooterRow$/,260],[/^bikeA$/,14],[/^parasol/,28],[/^barbecue$/,30],[/^old-jars?$/,20],[/^old-(rubbish|stools|seats|handcart)$/,22],[/^(fruitDisplay|flowerStand|tableBooks)$/,35],[/^central-cones$/,8],[/^central-(luggage|handcart|speaker)$/,24],[/^suburbs-(adirondack|deckChairs)$/,13],[/^suburbs-flamingos$/,2],[/^suburbs-(gnomeBath|yardLamp|sapling)$/,14],[/^suburbs-mail(Post|Bird)$/,18],[/^sign(Give|Limit|NoEntry|OneWay|Parking|Stop|Walk|Warn)$/,21],[/^pallet$/,18],[/^palletStack$/,90],[/^suburbs-(doghouse|cart|trough)$/,38],[/^playSpring$/,30]];
const AWAKE=20,KEEP=90,REACH={scout:.5,crawl:.5,prowl:.6,rover:1.6,dash:2.1,car:2.5,strike:2,valkyrie:5,vacuum:.33,delivery:.5,palm:.15,taxi:2.4}/* middle to nose */;
const TAU=Math.PI*2,step15=a=>((Math.round(a/TAU*32768)%32768)+32768)%32768,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// turn and lean packed in one number for the vertex shader (stream.js, pose)
const angles=([x,y,z,w])=>[Math.atan2(2*(x*z+w*y),1-2*(x*x+y*y)),Math.asin(clamp(-2*(y*z-w*x),-1,1)),Math.atan2(2*(x*y+w*z),1-2*(x*x+z*z))];
const lean=(p,r)=>(0x40000000|step15(r)<<15|step15(p))>>>0;
export function createThings(kit,names){
 const J=kit.json,P=J.pieces,V=new Float32Array(kit.bin,0,J.vertices*TRI/4),N=new Uint32Array(kit.bin,J.vertices*TRI,J.indices),info=[];
 const shape=p=>{const l=p.lods[0],map=new Map(),v=[],ix=new Uint32Array(l.count);for(let i=0;i<l.count;i++){const a=N[l.first+i];let b=map.get(a);if(b===undefined){map.set(a,b=map.size);v.push(V[a*9],V[a*9+1],V[a*9+2],0,0,0)}ix[i]=b}return shell(new Float32Array(v),ix,0,l.count)};
 for(const n in P){const p=P[n],b=p.box,tree=/^between-grove-/.test(n),open=OPEN.test(n),heavy=LOOSE.find(([r])=>r.test(n))?.[1]||0;if(!tree&&!open&&!p.solid&&!heavy)continue;
  const k={name:n,heavy,box:b,mid:[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2],half:[(b[3]-b[0])/2,(b[4]-b[1])/2,(b[5]-b[2])/2]};
  if(tree){let r=[];const l=p.lods[0];for(let i=0;i<l.count;i++){const a=N[l.first+i]*9;if(V[a+1]>.5&&V[a+1]<2)r.push(Math.hypot(V[a],V[a+2]))}r.sort((x,y)=>x-y);const d=clamp(r[r.length>>1]||.25,.15,.5);k.solid=[d,d,4];k.round=true}
  else if(open){k.skin=()=>{const s=shape(p);k.skin=()=>s;return s}}
  else k.solid=p.solid||[k.half[0]*.9,k.half[2]*.9,b[4]];
  k.reach=open||heavy?Math.max(-b[0],b[3],-b[2],b[5]):Math.hypot(k.solid[0],k.solid[1]);info[p.id]=k}
 const tiles=new Map(),squares=new Map(),cards=[],heap=[];let edit=()=>{},cars=null;
 const key=(i,j)=>i*100003+j;
 // a tile's pieces sorted into 32 m squares, once
 function add(k,t){const m=new Map(),F=t.F,I=t.I;for(let i=0;i<t.n;i++){const q=info[I[i*12+9]];if(!q)continue;const o=i*12,r=q.reach*Math.max(F[o+4],F[o+6]),a0=Math.floor((F[o]-r)/BIG),a1=Math.floor((F[o]+r)/BIG),b0=Math.floor((F[o+2]-r)/BIG),b1=Math.floor((F[o+2]+r)/BIG);for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const c=key(a,b);(m.get(c)||m.set(c,[]).get(c)).push(i)}}
  tiles.set(k,{t,m,made:new Map()});squares.clear()}
 function drop(k){tiles.delete(k);squares.clear();for(const L of[cards,heap])for(let i=L.length-1;i>=0;i--)if(L[i].tile===k)L.splice(i,1)}
 function body(e,i,tile){let b=e.made.get(i);if(b!==undefined)return b;const o=i*12,F=e.t.F,q=info[e.t.I[o+9]];if(!q)return null;const[x,y,z,a,w,h,d]=F.subarray(o,o+7);
  if(q.skin){const s=q.skin();b=s?.root?stand(s,x,y,z,a,w,h,d):null}
  else{const c=Math.cos(a),s=Math.sin(a),hw=q.solid[0]*w,hd=q.solid[1]*d,ex=Math.abs(hw*c)+Math.abs(hd*s),ez=Math.abs(hw*s)+Math.abs(hd*c);b={x0:x-ex,x1:x+ex,z0:z-ez,z1:z+ez,y0:y-.2,y1:y+q.solid[2]*h,cx:x,cz:z,c,s,hw,hd,round:!!q.round}}
  if(b){b.q=q;b.e=e;b.i=i;b.tile=tile}e.made.set(i,b);return b}
 const none=[];
 function still(x,z){const i=Math.floor(x/S),j=Math.floor(z/S),k=key(i,j);let l=squares.get(k);if(l)return l;if(squares.size>6000)squares.clear();const x0=i*S-EDGE,x1=(i+1)*S+EDGE,z0=j*S-EDGE,z1=(j+1)*S+EDGE,got=new Set();
  for(const[n,e]of tiles)for(let a=Math.floor(x0/BIG);a<=Math.floor(x1/BIG);a++)for(let b=Math.floor(z0/BIG);b<=Math.floor(z1/BIG);b++){const L=e.m.get(key(a,b));if(L)for(const p of L){const o=p*12,F=e.t.F,q=info[e.t.I[o+9]];if(!q)continue;const r=q.reach*Math.max(F[o+4],F[o+6]);if(F[o]+r<x0||F[o]-r>x1||F[o+2]+r<z0||F[o+2]-r>z1)continue;const t=body(e,p,n);if(t&&!t.gone&&t.x1>=x0&&t.x0<=x1&&t.z1>=z0&&t.z0<=z1)got.add(t)}}
  squares.set(k,l=got.size?[...got]:none);return l}
 const box=(b,x,z)=>{const dx=x-b.cx,dz=z-b.cz,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;return b.round?Math.hypot(u,v)<b.hw:Math.abs(u)<=b.hw&&Math.abs(v)<=b.hd};
 const joined=new WeakMap();
 const T={touch:within,cards,heap,info,add,drop,still,set edit(f){edit=f},set cars(c){cars=c},
  // what the ground lists of the vehicles get on top of the buildings
  extra(l,x,z){const s=still(x,z);let all=l;if(s.length){const was=joined.get(l);if(was&&was[0]===s)all=was[1];else{all=l.concat(s);joined.set(l,[s,all])}}const m=cars?.bodies;if(m?.length){let near=null;for(const b of m)if(x>b.x0-EDGE&&x<b.x1+EDGE&&z>b.z0-EDGE&&z<b.z1+EDGE)(near||=[]).push(b);if(near)return all.concat(near)}return all},
  floor(x,z,top){let best=-9999;for(const b of T.extra(none,x,z)){if(b.gone||x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;if(b.skin)levels(b,x,z,-1e9,top,h=>{if(h<=top&&h>best)best=h});else if(b.y1<=top&&b.y1>best&&box(b,x,z))best=b.y1}return best},
  solid(x,z,y0,y1){for(const b of T.extra(none,x,z)){if(b.gone||x<b.x0-.2||x>b.x1+.2||z<b.z0-.2||z>b.z1+.2||b.y1<=y0||b.y0>=y1)continue;if(b.skin?within(b,x,z,.2,y0,y1):box(b,x,z))return true}return false},
  // put these on top of the city's own floor and walls
  join(W){const f=W.floor.bind(W),s=W.solid.bind(W);W.bare=f;W.hard=s;W.floor=(x,z,y,up=.45)=>Math.max(f(x,z,y,up),T.floor(x,z,y+up));W.solid=(x,z,y0,y1)=>s(x,z,y0,y1)||T.solid(x,z,y0,y1);W.extra=T.extra;return T}};
 // ---- things knocked loose
 function loosen(b){if(cards.length>=AWAKE)return null;const{e,i,q}=b,o=i*12,row=e.t.F.slice(o,o+12),s=[row[4],row[5],row[6]],h=q.half.map((v,k)=>Math.max(.04,v*s[k])),off=q.mid.map((v,k)=>v*s[k]),Q=yawed(row[3]),c=turn(Q,off),m=q.heavy*s[0]*s[1]*s[2];
  b.gone=true;e.made.set(i,null);e.t.I[o+9]|=0;squares.clear();
  const k={kind:'card',q0:q,tile:b.tile,e,i,size:h,m,r:(h[0]+h[1]+h[2])/3,I:m*(h[0]**2+h[1]**2+h[2]**2)*.4,p:[row[0]+c[0],row[1]+c[1],row[2]+c[2]],v:[0,0,0],w:[0,0,0],q:Q,off,held:false,rest:0,hit:0,age:0};cards.push(k);return k}
 function blow(k,v,M,y,events){const rel=v.map((a,i)=>a-k.v[i]),s=Math.hypot(...rel);if(s<.3)return;const n=rel.map(a=>a/s),J=1.25*M*k.m/(M+k.m)*s;k.v=k.v.map((a,i)=>a+n[i]*J/k.m);k.v[1]+=Math.min(3.5,J/k.m*.16);{const h=Math.hypot(k.v[0],k.v[2]),top=9+30/Math.sqrt(k.m);if(h>top){k.v[0]*=top/h;k.v[2]*=top/h}}const arm=clamp(y-k.p[1],-k.size[1],k.size[1])||-.1;k.w=k.w.map((a,i)=>clamp(a+[arm*n[2],0,-arm*n[0]][i]*J/k.I*.5+(Math.random()-.5)*Math.min(6,s*.4),-14,14));k.rest=0;events.push({k:k.m>60||/^sign|bike|scooter/.test(k.q0.name)?'clang':'thud',p:k.p,e:Math.min(400,.5*k.m*s*s)})}
 function draw(k){const o=k.i*12,t=k.e.t,F=t.F,c=turn(k.q,k.off),[yaw,pitch,roll]=angles(k.q);F[o]=k.p[0]-c[0];F[o+1]=k.p[1]-c[1];F[o+2]=k.p[2]-c[2];F[o+3]=yaw;t.I[o+11]=lean(pitch,roll);edit(t,k.i)}
 // how far a point is outside a thing's box
 const gap=(b,p)=>{const dx=p[0]-b.cx,dz=p[2]-b.cz,u=Math.max(0,Math.abs(dx*b.c-dz*b.s)-b.hw),v=Math.max(0,Math.abs(dx*b.s+dz*b.c)-b.hd),h=Math.max(0,b.y0-p[1],p[1]-b.y1);return Math.hypot(u,v,h)};
 // gap needs a turned box; exact shapes lend theirs
 const plain=b=>b.cx!==undefined?b:{cx:(b.x0+b.x1)/2,cz:(b.z0+b.z1)/2,c:1,s:0,hw:(b.x1-b.x0)/2,hd:(b.z1-b.z0)/2,y0:b.y0,y1:b.y1};
 T.junk=(E,W,world)=>{const base=cardboard(E,W,world),both=[];let was=null,wasV=[0,0,0],kind0;
  return{get cards(){both.length=0;both.push(...base.cards,...cards);return both},get groups(){return base.groups},get count(){return base.count+cards.length},
   step(dt,p,kind,B,push=true){const events=base.step(dt,p,kind,B,push);if(!dt)return events;const jump=!was||kind0!==kind||Math.hypot(p[0]-was[0],p[1]-was[1],p[2]-was[2])>Math.min(20,dt*400);kind0=kind;const now=jump?[0,0,0]:p.map((a,i)=>(a-was[i])/dt);was=[...p];
    // the city stops a vehicle in the same moment it is struck, so a sudden stop uses the speed from just before
    const v=Math.hypot(...now)>=Math.hypot(...wasV)*.5?now:wasV;wasV=now;const sp=Math.hypot(...v),M=MASS[kind]??50,r=REACH[kind]??.8;
    if(sp>.5&&sp<400){const far=r+.3+sp*dt*1.5,seen=new Set();
     for(const[a,c]of[[0,0],[far,0],[-far,0],[0,far],[0,-far]])for(const b of still(p[0]+a,p[2]+c)){if(!b.q?.heavy||b.gone||seen.has(b))continue;seen.add(b);const m=b.q.heavy;if(M*sp<m*1.1)continue;const g=plain(b);if(gap(g,p)>far)continue;if((g.cx-p[0])*v[0]+(g.cz-p[2])*v[2]<-.2*sp)continue;const k=loosen(b);if(k)blow(k,v,M,p[1],events)}
     if(push)for(const L of[cards,heap])for(let i=L.length-1;i>=0;i--){const k=L[i];if(k.held)continue;const d=[k.p[0]-p[0],k.p[1]-p[1],k.p[2]-p[2]],l=Math.hypot(...d),R=r+k.r+.1;if(l>R||l<1e-4||M*sp<k.m*.4)continue;if((d[0]*(v[0]-k.v[0])+d[1]*(v[1]-k.v[1])+d[2]*(v[2]-k.v[2]))/l>.4){if(L===heap){if(cards.length>=AWAKE)continue;heap.splice(i,1);cards.push(k)}blow(k,v,M,p[1],events)}}
     cars?.bump(p,v,M,r,events)}
    if(cards.length){const n=Math.min(4,Math.max(1,Math.ceil(dt*120))),go=cards.filter(k=>!k.held&&k.rest<=.4);for(let i=0;i<n&&go.length;i++)stepProps(go,B,dt/n);
     for(let i=cards.length-1;i>=0;i--){const k=cards[i];draw(k);k.age+=dt;if(k.hit>3)events.push({k:'thud',p:k.p,e:Math.min(120,k.m*k.hit)});
      // lies still, or has rattled on for long enough: it stays where it is and costs nothing
      if(!k.held&&(k.rest>.4||k.age>9)){cards.splice(i,1);k.v=[0,0,0];k.w=[0,0,0];k.rest=1;k.age=0;heap.push(k);if(heap.length>KEEP)heap.shift()}}}
    return events}}};
 return T;
}
