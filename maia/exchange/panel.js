// Places, vehicles and a Redraw/Before switch for the test page.
(()=>{
const isNew=location.pathname.startsWith('/new'),q=new URLSearchParams(location.search);
const at=(a,b,pitch=0)=>({x:a[0],z:-a[1],yaw:Math.atan2(-(b[0]-a[0]),b[1]-a[1])*180/Math.PI,pitch,fov:68,dist:0});
const Q=PLACES,P={};for(const [k,v]of Object.entries(Q.views))P[k]=at(...v);
P['Court from above']={...at([1722,-940],[1766,-700],36),up:170};P['Whole piece']={...at([1560,-1250],[1770,-650],24),up:260};P['North half from above']={...at([1800,-130],[1775,-470],33),up:150};P['Station from above']={...at([1040,-960],[850,-1300],30),up:150};P['All of it']={...at([1500,-2500],[1450,-900],27),up:520};P['River side']={...at([2150,420],[1790,-250],19),up:130};P['Skyline']={...at([1250,-1500],[1770,-660],3),up:60};
const css=document.createElement('style');css.textContent='#p79{position:fixed;left:16px;top:16px;display:none;gap:8px;flex-direction:column;font:14px system-ui;color:#f2f6f2;max-width:min(720px,92vw)}#p79 div{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#p79 button{font:inherit;color:#f2f6f2;background:#12191ecc;border:1px solid #ffffff40;border-radius:10px;padding:7px 11px;cursor:pointer}#p79 button:hover{background:#2a3a42}#p79 button.on{background:#f2f6f2;color:#12191e}#p79 span{background:#12191ecc;border-radius:10px;padding:7px 11px}#p79 span b{font-weight:600;font-size:12px;background:#ffffff1f;border:1px solid #ffffff38;border-radius:5px;padding:1px 6px;margin-right:5px}#p79 span{display:flex;flex-wrap:wrap;gap:5px 13px}#p79 span i{font-style:normal;white-space:nowrap}body.bare #p79,body.bare #mini{display:none!important}';
document.head.append(css);const box=document.createElement('div');box.id='p79';document.body.append(box);
let place=q.get('place')in P?q.get('place'):'Climb Street',kind=q.get('kind');
const row=()=>{const d=document.createElement('div');box.append(d);return d},btn=(d,t,f,on)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();document.querySelector('#c').focus()};if(on)b.className='on';d.append(b);return b};
const mark=(d,t)=>d.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent.toLowerCase()===String(t).toLowerCase()));
const wait=setInterval(async()=>{
 if(!window.maia.ready||!window.__cap)return;clearInterval(wait);const c=window.__cap,S=c.world.shots;
 for(const [k,v]of Object.entries(P)){const f=c.W.floor(v.x,v.z,600);S[k]={...v,y:f+(v.up||2.2)}}
 const A=row(),B=row(),V=row();
 const sw=n=>{location.href=(n?'/new/':'/before/')+'?'+new URLSearchParams({place,...(c.me.on?{kind:c.pilot.kind}:{})})};
 btn(A,'Redraw',()=>isNew||sw(1),isNew);btn(A,'Before',()=>isNew&&sw(0),!isNew);
 let look=null;const go=k=>{place=k;c.go(k);look?.still();mark(B,k);mark(V,'Look around')};for(const k in P)btn(B,k,()=>go(k));
 const low=()=>c.me.on||look?.moved&&c.cam.y-c.W.ground(c.cam.x,c.cam.z)<15;
 const drive=k=>{if(!low()&&(P[place].up||look?.moved))go(P[place].up?'Climb Street':place);window.maia.pick(k);mark(V,k)};
 btn(V,'Look around',()=>{if(c.me.on)look.leave()});for(const b of document.querySelectorAll('#drones button'))btn(V,b.value[0].toUpperCase()+b.value.slice(1),()=>drive(b.value));
 const H=row(),s=document.createElement('span');H.append(s);
 const K=a=>a.map(([k,t])=>'<i><b>'+k+'</b>'+t+'</i>').join(''),MOVE=[['W A S D','fly'],['Space','up'],['Shift','down'],['Ctrl','faster'],['Alt','slow']];
 const TEXT={drive:K([['W A S D','move'],['Drag','look'],['R','restart'],['Esc','step out']]),free:K([...MOVE,['Mouse','look'],['Scroll','zoom'],['H','hide']]),look:K([...MOVE,['Mouse','look'],['Scroll','zoom'],['Esc','free the mouse'],['H','hide']]),paused:K([['Click','look again'],...MOVE,['Drag','move view'],['Scroll','zoom'],['H','hide']])};
 const {freeLook}=await import('/look.js');look=freeLook(c,m=>{s.innerHTML=TEXT[m];mark(V,m==='drive'?c.pilot.kind:'Look around')});window.__look=look;
 box.style.display='flex';go(place);if(kind)drive(kind);window.__ex=Q;
},200);
})();
