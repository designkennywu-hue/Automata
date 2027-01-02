// Minimap for the test page. Small: turns with you; click it or press N for the large one, north up.
// Drag to move, scroll or + and - to zoom, the round target button goes back to you.
(async()=>{
const side=location.pathname.startsWith('/before')?'before':'new',get=async n=>{const d=await(await fetch('/minimap-'+n+'.json',{cache:'no-store'})).json(),im=new Image();im.src=d.src;await im.decode();return{...d,im}};
const css=document.createElement('style');css.textContent='#mini{position:fixed;left:16px;bottom:16px;z-index:5;width:232px;height:232px;border-radius:24px;overflow:hidden;border:1px solid #ffffffb0;box-shadow:0 8px 26px #0006;background:#f5f4f6;cursor:pointer;display:none}#mini.big{left:auto;right:16px;width:min(78vmin,900px);height:min(78vmin,900px)}#mini,#mini button{touch-action:none;user-select:none;-webkit-user-select:none}#mini.drag{cursor:grabbing}#mini.big{cursor:grab}#mini.big.drag{cursor:grabbing}#mini button{position:absolute;right:14px;width:40px;height:40px;padding:0;border:0;border-radius:12px;background:#fff;color:#4c5a64;box-shadow:0 2px 8px #0004;cursor:pointer;display:none;place-items:center}#mini button:hover{background:#eef2f5}#mini.big button{display:grid}#mini .back{border-radius:50%;color:#1a73e8}#mini.big .back:not(.away){color:#9aa7b0}#mini:not(.big) .back.away{display:grid;right:8px;bottom:8px;width:32px;height:32px}#mini.big .close{top:14px}#mini.big .in{bottom:58px;border-radius:12px 12px 0 0}#mini.big .out{bottom:17px;border-radius:0 0 12px 12px}#mini.big .back{bottom:112px}#mini canvas{position:static;width:100%;height:100%;background:none}';
document.head.append(css);const box=document.createElement('div');box.id='mini';const cv=document.createElement('canvas');box.append(cv);document.body.append(box);const g=cv.getContext('2d');
const [wide,near,names]=await Promise.all([get('wide'),get(side),fetch('/minimap-names.json').then(r=>r.json())]);
const PIN={work:['#5f7d8c','M-3.5 4V-4H3.5V4M-1.2-1.8h.1M1.2-1.8h.1M-1.2.6h.1M1.2.6h.1'],food:['#f57c1f','M-2-4V-.5M-2-.5V4M-3.4-4V-1.6Q-2-.2-.6-1.6V-4M2.6 4V-4Q.6-2 1.2.6H2.6'],park:['#1e9e63','M0-4.2 3.2 1.6H-3.2ZM0 1.6V4.2'],place:['#5f7d8c','M0-1.6A1.6 1.6 0 1 0 .01-1.6']};
// street names: a spot every few hundred metres, turned along the street
for(const s of names.streets){const p=s.line,d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=d.at(-1),at=u=>{let i=1;while(i<p.length-1&&d[i]<u)i++;const t=(u-d[i-1])/(d[i]-d[i-1]||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*t,-(p[i-1][1]+(p[i][1]-p[i-1][1])*t)]},n=Math.max(1,Math.round(L/300));s.len=L;s.spots=[];for(let i=0;i<n;i++){s.spots.push([.5,.25,.75].map(k=>{const u=L*(i+k)/n,a=at(Math.max(0,u-18)),b=at(Math.min(L,u+18));return[...at(u),Math.atan2(b[1]-a[1],b[0]-a[0])]}))}}
names.streets.sort((a,b)=>b.w-a.w||b.len-a.len);
const before=side==='before';let big=false,zoom=2600,span=480,last=null,then=0,speed=0;
let hold=null,shown=null,spot=null,timer=0; // hold: the place the map was dragged to; null follows you
const focus=()=>document.querySelector('#c').focus(),free=p=>{hold=p;back.classList.toggle('away',!!p)};
const key=(cls,label,icon,f)=>{const b=document.createElement('button');b.className=cls;b.title=label;b.setAttribute('aria-label',label);b.innerHTML='<svg width="20" height="20" viewBox="-10 -10 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="'+icon+'"/></svg>';b.onpointerdown=e=>e.stopPropagation();b.onclick=e=>{e.stopPropagation();f();focus()};box.append(b);return b};
const flip=()=>{clearTimeout(timer);free(null);spot=shown=null;big=!big;box.classList.toggle('big',big);box.classList.remove('drag');focus()};
const scale=(k,px,py)=>{ // the point under the pointer stays where it is
 const old=zoom;zoom=Math.min(16000,Math.max(300,zoom*k));if(px===undefined||!shown||!hold&&Math.hypot(px,py)<.08)return;
 const d=old-zoom;free({x:shown.x+px*d,z:shown.z+py*d})};
const back=key('back','Back to me','M0-9V-5M0 5V9M-9 0H-5M5 0H9M0-5A5 5 0 1 1-.01-5M0-1A1 1 0 1 1-.01-1',()=>free(null));
key('in','Zoom in','M-6 0H6M0-6V6',()=>scale(1/1.6));key('out','Zoom out','M-6 0H6',()=>scale(1.6));key('close','Close map','M-5-5 5 5M5-5-5 5',flip);
box.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();clearTimeout(timer);box.setPointerCapture(e.pointerId);spot={x:e.clientX,y:e.clientY,moved:false}});
box.addEventListener('pointermove',e=>{
 if(!spot||!shown)return;let dx=e.clientX-spot.x,dy=e.clientY-spot.y;if(!spot.moved&&Math.hypot(dx,dy)<5)return;
 spot.moved=true;box.classList.add('drag');spot.x=e.clientX;spot.y=e.clientY;
 const k=(big?zoom:span)/box.clientWidth,co=Math.cos(shown.turn),si=Math.sin(shown.turn),lim=v=>Math.min(8000,Math.max(-8000,v)),o=hold||shown;
 free({x:lim(o.x-(dx*co+dy*si)*k),z:lim(o.z-(dy*co-dx*si)*k)})});
const drop=e=>{if(!spot)return;const tap=!spot.moved&&e.type==='pointerup';spot=null;box.classList.remove('drag');if(tap&&!big)return flip();if(!big&&hold)timer=setTimeout(()=>free(null),5000);focus()};
box.addEventListener('pointerup',drop);box.addEventListener('pointercancel',drop);
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat)flip()});
box.addEventListener('wheel',e=>{e.preventDefault();if(!big)return;const b=box.getBoundingClientRect();scale(Math.exp(e.deltaY*.0015),(e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5)},{passive:false});
function where(c){
 if(!c.me.on)return{x:c.cam.x,z:c.cam.z,a:c.cam.yaw*Math.PI/180};
 const d=c.pilot.d,p=d.p||[d.x,d.y,d.z];return{x:p[0],z:p[2],a:c.pilot.look};
}
function draw(now){
 requestAnimationFrame(draw);const c=window.__cap;box.style.display=c&&window.maia.ready?'block':'none';if(!c||!window.maia.ready||now-then<30)return;
 const dt=(now-then)/1000;then=now;const w=where(c);if(!Number.isFinite(w.x+w.z+w.a))return;
 if(last){const v=Math.hypot(w.x-last.x,w.z-last.z)/dt;if(v<400)speed+=(v-speed)*Math.min(1,dt*1.5)}last=w;
 span+=(Math.min(1500,440+speed*14)-span)*Math.min(1,dt*2);
 const r=devicePixelRatio||1,W=Math.round(box.clientWidth*r);if(cv.width!==W)cv.width=cv.height=W;
 const s=W/(big?zoom:span),turn=big?0:w.a,v=hold||w;shown={x:v.x,z:v.z,turn};
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#e6f6ea';g.fillRect(0,0,W,W);
 g.translate(W/2,W*(big?.5:.62));g.rotate(turn);g.scale(s,s);g.translate(-v.x,-v.z);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 for(const m of[wide,near])g.drawImage(m.im,m.x,-m.n,m.w,m.h);
 const cx=W/2,cy=W*(big?.5:.62),co=Math.cos(turn),si=Math.sin(turn),put=(x,z)=>{const a=(x-v.x)*s,b=(z-v.z)*s;return[(cx+a*co-b*si)/r,(cy+a*si+b*co)/r]},V=W/r,m=s/r,used=[];
 const room=(x,y,a,b)=>{if(x-a<-20||x+a>V+20||y-b<-8||y+b>V+8||used.some(q=>Math.abs(q[0]-x)<q[2]+a&&Math.abs(q[1]-y)<q[3]+b))return false;used.push([x,y,a,b]);return true};
 const write=(t,x,y,fill)=>{g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle='#fffffff0';g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y)};
 g.textBaseline='middle';
 if(!before){
  if(m>.16)for(const p of names.places){
   const [x,y]=put(p.at[0],-p.at[1]),[col,icon]=PIN[p.kind];g.font='500 12px Roboto,system-ui';const full=big,tw=full?g.measureText(p.name).width:0;
   if(!room(x+tw/2,y,tw/2+13,11))continue;
   g.setTransform(r,0,0,r,x*r,y*r);g.beginPath();g.arc(0,0,9.5,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(0,0,8.2,0,7);g.fillStyle=col;g.fill();g.strokeStyle='#fff';g.lineWidth=1.3;g.lineCap='round';g.stroke(new Path2D(icon));
   if(full){g.textAlign='left';write(p.name,13,.5,p.kind==='food'?'#c5570c':p.kind==='park'?'#12774a':'#4c626e')}
  }
  const size=big?12:10.5;g.font='500 '+size+'px Roboto,system-ui';g.textAlign='center';
  if(m>.3)for(const q of names.streets){const tw=g.measureText(q.name).width;if(q.len*m<tw*.8||(!big&&q.w<15))continue;
   for(const tries of q.spots)for(const [X,Z,a0]of tries){const [x,y]=put(X,Z);let a=Math.atan2(Math.sin(a0+turn),Math.cos(a0+turn));if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;
    if(!room(x,y,(Math.abs(Math.cos(a))*tw+size)/2,(Math.abs(Math.sin(a))*tw+size)/2))continue;g.setTransform(r,0,0,r,x*r,y*r);g.rotate(a);write(q.name,0,.5,'#3c4a55');break}}
 }
 if(m<=.3||big&&m<.45)for(const q of names.areas){const [x,y]=put(q.at[0],-q.at[1]);g.font='600 13px Roboto,system-ui';g.textAlign='center';const tw=g.measureText(q.name).width;if(room(x,y,tw/2,9)){g.setTransform(r,0,0,r,x*r,y*r);write(q.name,0,0,'#39464f')}}
 // you: a blue dot with a beam the way you look
 const[mx,my]=put(w.x,w.z);g.setTransform(r,0,0,r,mx*r,my*r);g.rotate(big?-w.a:0);const f=g.createRadialGradient(0,0,6,0,0,44);f.addColorStop(0,'#1a73e890');f.addColorStop(1,'#1a73e800');g.beginPath();g.moveTo(0,0);g.arc(0,0,44,-Math.PI/2-.48,-Math.PI/2+.48);g.closePath();g.fillStyle=f;g.fill();
 g.shadowColor='#0005';g.shadowBlur=5*r;g.beginPath();g.arc(0,0,9,0,7);g.fillStyle='#fff';g.fill();g.shadowBlur=0;g.shadowColor='transparent';g.beginPath();g.arc(0,0,6.4,0,7);g.fillStyle='#1a73e8';g.fill();
 // north, on the rim
 const n=W/r/2-17,ux=Math.sin(turn),uy=-Math.cos(turn),k=n/Math.max(Math.abs(ux),Math.abs(uy));
 g.setTransform(r,0,0,r,W/2+ux*k*r,W/2+uy*k*r);g.beginPath();g.arc(0,0,10,0,7);g.fillStyle='#fff';g.shadowColor='#0004';g.shadowBlur=4*r;g.fill();g.shadowBlur=0;g.shadowColor='transparent';g.fillStyle='#d93025';g.font='600 11px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('N',0,.5);
}
requestAnimationFrame(draw);
})().catch(e=>console.warn('Minimap not shown:',e));
