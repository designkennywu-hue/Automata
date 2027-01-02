// Places, vehicles and a New/Today switch for the preview.
(()=>{
const isNew=location.pathname.startsWith('/new'),q=new URLSearchParams(location.search);
const at=(a,b,pitch=0)=>({x:a[0],z:-a[1],yaw:Math.atan2(-(b[0]-a[0]),b[1]-a[1])*180/Math.PI,pitch,fov:68,dist:0});
const Q=PLACES,P={'Hill: bottom':at(...Q['North Steps'][0]),'Hill: climb':at(...Q['North Steps'][1]),'Hill: steep lane':at(...Q['Steep lane'][0]),'Hill: top':at(...Q['North Steps'][3]),
 'Market: bottom':at(...Q['Lantern Market'][0]),'Market: climb':at(...Q['Lantern Market'][1]),
 'Hill from above':{...at([1560,1960],[1270,2330],17),up:85},'Market from above':{...at([1010,-1390],[1075,-1000],21),up:120},'Whole ridge':{...at([2050,1750],[1230,2600],9),up:130}};
const css=document.createElement('style');css.textContent='#p79{position:fixed;left:16px;top:16px;display:none;gap:8px;flex-direction:column;font:14px system-ui;color:#f2f6f2;max-width:min(720px,92vw)}#p79 div{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#p79 button{font:inherit;color:#f2f6f2;background:#12191ecc;border:1px solid #ffffff40;border-radius:10px;padding:7px 11px;cursor:pointer}#p79 button:hover{background:#2a3a42}#p79 button.on{background:#f2f6f2;color:#12191e}#p79 span{background:#12191ecc;border-radius:10px;padding:7px 11px}';
document.head.append(css);const box=document.createElement('div');box.id='p79';document.body.append(box);
let place=q.get('place')in P?q.get('place'):'Hill: bottom',kind=q.get('kind');
const row=()=>{const d=document.createElement('div');box.append(d);return d},btn=(d,t,f,on)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();document.querySelector('#c').focus()};if(on)b.className='on';d.append(b);return b};
const mark=(d,t)=>d.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent.toLowerCase()===String(t).toLowerCase()));
const wait=setInterval(()=>{
 if(!window.maia.ready||!window.__cap)return;clearInterval(wait);const c=window.__cap,S=c.world.shots;
 for(const [k,v]of Object.entries(P)){const f=c.W.floor(v.x,v.z,600);S[k]={...v,y:f+(v.up||2.2)}}
 const A=row(),B=row(),V=row();
 const sw=n=>{location.href=(n?'/new/':'/before/')+'?'+new URLSearchParams({place,...(c.me.on?{kind:c.pilot.kind}:{})})};
 btn(A,'New hills',()=>isNew||sw(1),isNew);btn(A,'Before',()=>isNew&&sw(0),!isNew);
 const go=k=>{place=k;c.go(k);mark(B,k);mark(V,'Look around')};for(const k in P)btn(B,k,()=>go(k));
 const drive=k=>{if(P[place].up)c.go(place='Hill: bottom'),mark(B,place);window.maia.pick(k);mark(V,k)};
 btn(V,'Look around',()=>go(place));for(const b of document.querySelectorAll('#drones button'))btn(V,b.value[0].toUpperCase()+b.value.slice(1),()=>drive(b.value));
 const H=row(),s=document.createElement('span');s.textContent='W A S D to move, drag to look, R to restart';H.append(s);
 box.style.display='flex';go(place);if(kind)drive(kind);window.__p80=Q;
},200);
})();
