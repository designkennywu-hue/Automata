import {mapPoint} from './layers.js';
import {minimap} from './minimap.js';
// Finding places: live coordinates (click to copy), one box that takes a name or coordinates, a list, and a small map.
export function finder({ cam, goal, world, land, onJump = ()=>{}, live = () => false }) {
  const el = (t, css, p, txt) => { const e = document.createElement(t); e.style.cssText = css; if (txt) e.textContent = txt; p?.append(e); return e; }, W = el('div', 'position:fixed;right:14px;top:14px;width:212px;font:500 12px/1.4 "Avenir Next",Helvetica,sans-serif;color:#efe9dc;z-index:9', document.body), dark = 'background:rgba(14,18,20,.62);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);border:1px solid rgba(240,232,214,.16);border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.35);';
  W.id = 'finder'; for (const n of ['pointerdown', 'pointerup', 'wheel', 'dblclick', 'keydown', 'keyup', 'mousedown']) W.addEventListener(n, e => e.stopPropagation());
  const dial = el('canvas', 'display:none;width:132px;height:150px;margin:0 auto 6px', W); dial.width = 264; dial.height = 300; const k = dial.getContext('2d');
  const places = world.places || world.plan?.named || [], c = el('canvas', dark + 'width:212px;height:212px;display:block;cursor:crosshair', W); c.width = c.height = 424;
  const read = el('button', dark + 'width:100%;margin-top:6px;padding:6px 8px;color:inherit;font:inherit;font-variant-numeric:tabular-nums;text-align:left;cursor:pointer', W); read.title = 'Click to copy';
  const box = el('input', dark + 'width:100%;box-sizing:border-box;margin-top:6px;padding:6px 8px;color:inherit;font:inherit', W); box.placeholder = 'Place name, or x, z'; box.setAttribute('aria-label', 'Go to a place or coordinates'); const list = el('div', dark + 'margin-top:6px;max-height:230px;overflow:auto', W);
  const jump = (x, z, more = {}, name='') => { mini.center(); onJump(); return Object.assign(goal, {dist: Math.min(goal.dist || 260, 260), pitch: Math.max(goal.pitch,18), ...mapPoint(x,z,[cam.x,cam.y,cam.z],land,name), ...more }); }, nums = t => (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const text = () => `${Math.round(cam.x)}, ${Math.round(cam.z)}, ${Math.round(cam.dist)}, ${Math.round(((cam.yaw % 360) + 360) % 360)}, ${Math.round(cam.pitch)}${!live() && !cam.dist ? ", "+cam.y.toFixed(2) : ""}`;
  read.onclick = async () => { const t = text(); try { await navigator.clipboard.writeText(t); read.textContent = 'Copied  ' + t; } catch { box.value = t; box.select(); } hold = performance.now() + 1200; read.blur(); }; let hold = 0;
  const show = () => { const q = box.value.trim().toLowerCase(), l = /^[-\d]/.test(q) ? [] : places.filter(p => p[0].toLowerCase().includes(q)); list.textContent = ''; list.style.display = l.length ? '' : 'none'; for (const [n, x, z] of l) { const b = el('button', 'display:block;width:100%;padding:5px 8px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer', list, n); b.onclick = () => { jump(x,z,{},n); b.blur(); }; } return l; };
  box.oninput = show; box.onkeydown = e => { if (e.key !== 'Enter') return; const n = nums(box.value); if (n.length > 1 && /^[-\d]/.test(box.value.trim())) jump(n[0], n[1], n.length > 4 ? { dist: Math.max(0,n[2]), yaw: n[3], pitch: n[4], ...(n[2]===0 && n.length>5 ? {y:n[5]} : {}) } : {}); else { const l = show(); if (l[0]) jump(l[0][1],l[0][2],{},l[0][0]); } box.blur(); }; show();
  const mini=minimap(c,world.plan,cam,jump,places);
  const ring = hd => { k.clearRect(0, 0, 264, 300); const cx = 132, cy = 168, R = 118; k.fillStyle = 'rgba(14,18,20,.62)'; k.beginPath(); k.arc(cx, cy, R + 10, 0, 7); k.fill(); k.strokeStyle = 'rgba(240,232,214,.25)'; k.lineWidth = 2; k.stroke(); k.save(); k.translate(cx, cy); k.rotate(-hd * Math.PI / 180); k.textAlign = 'center'; k.textBaseline = 'middle';
    for (let a = 0; a < 360; a += 5) { const big = a % 30 === 0; k.save(); k.rotate(a * Math.PI / 180); k.strokeStyle = big ? '#efe9dc' : 'rgba(239,233,220,.45)'; k.lineWidth = big ? 3 : 1.5; k.beginPath(); k.moveTo(0, -R + 4); k.lineTo(0, -R + (big ? 20 : 11)); k.stroke(); const L = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a]; if (L) { k.fillStyle = a ? '#efe9dc' : '#ff6a4a'; k.font = '700 30px "Avenir Next",Helvetica'; k.fillText(L, 0, -R + 44); } else if (big) { k.fillStyle = 'rgba(239,233,220,.7)'; k.font = '500 17px "Avenir Next",Helvetica'; k.fillText(a, 0, -R + 38); } k.restore(); }
    k.restore(); k.fillStyle = '#fff'; k.beginPath(); k.moveTo(cx, cy - 26); k.lineTo(cx + 14, cy + 16); k.lineTo(cx, cy + 8); k.lineTo(cx - 14, cy + 16); k.closePath(); k.fill(); k.fillStyle = '#ff6a4a'; k.beginPath(); k.moveTo(cx, cy - R - 2); k.lineTo(cx - 9, cy - R - 16); k.lineTo(cx + 9, cy - R - 16); k.fill();
    k.fillStyle = 'rgba(120,180,230,.9)'; k.beginPath(); k.roundRect(cx - 44, 0, 88, 34, 10); k.fill(); k.fillStyle = '#fff'; k.font = '700 24px "Avenir Next",Helvetica'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(Math.round(hd) % 360 + '°', cx, 18); };
  let was,lastInfo=0,lastHeading;
  function tick(t){
    requestAnimationFrame(tick);
    W.hidden=document.body.classList.contains('bare');
    if(W.hidden)return;
    const on=live();
    if(on!==was){dial.style.display=on?'block':'none';was=on;lastHeading=null}
    const state=mini.draw(t);
    const hd=Math.round(((-cam.yaw%360)+360)%360);
    if(on&&hd!==lastHeading){ring(hd);lastHeading=hd}
    if(t>hold&&t-lastInfo>100){
      lastInfo=t;
      const floor=state.deck?.h??state.layer.floor;
      read.textContent='x '+Math.round(cam.x)+'   z '+Math.round(cam.z)+'   '+
        (on?'alt '+Math.round(cam.y-floor):'y '+cam.y.toFixed(1))+' m';
    }
  }
  requestAnimationFrame(tick);
}
