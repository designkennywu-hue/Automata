// The library pages' own finder and small map. The Capital's newer map needs the whole Capital's plan, which these pages do not have.
const WORLD = ''; // no picture of the whole Capital here
// Finding places: live coordinates (click to copy), one box that takes a name or coordinates, a list, and a small map.
export function finder({ cam, goal, world, land, visit, live = () => false }) {
  const el = (t, css, p, txt) => { const e = document.createElement(t); e.style.cssText = css; if (txt) e.textContent = txt; p?.append(e); return e; }, W = el('div', 'position:fixed;right:14px;top:14px;width:212px;font:500 12px/1.4 "Avenir Next",Helvetica,sans-serif;color:#efe9dc;z-index:9', document.body), dark = 'background:rgba(14,18,20,.62);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);border:1px solid rgba(240,232,214,.16);border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.35);';
  W.id = 'finder'; for (const n of ['pointerdown', 'pointerup', 'wheel', 'dblclick', 'keydown', 'keyup', 'mousedown']) W.addEventListener(n, e => e.stopPropagation());
  const dial = el('canvas', 'display:none;width:132px;height:150px;margin:0 auto 6px', W); dial.width = 264; dial.height = 300; const k = dial.getContext('2d'); const pic = new Image(); pic.src = WORLD; let span = 900;
  const map = world.map || world.plan?.map, places = world.places || world.plan?.named || [], c = el('canvas', dark + 'width:212px;height:212px;display:block;cursor:crosshair', W); c.width = c.height = 424; const g = c.getContext('2d');
  if(map?.credit) el('div','text-align:right;font:11px/16px system-ui;color:#efe9dc;background:#202526db;padding:0 4px',W,map.credit);
  const read = el('button', dark + 'width:100%;margin-top:6px;padding:6px 8px;color:inherit;font:inherit;font-variant-numeric:tabular-nums;text-align:left;cursor:pointer', W); read.title = 'Click to copy';
  const box = el('input', dark + 'width:100%;box-sizing:border-box;margin-top:6px;padding:6px 8px;color:inherit;font:inherit', W); box.placeholder = 'Place name, or x, z'; box.setAttribute('aria-label', 'Go to a place or coordinates'); const list = el('div', dark + 'margin-top:6px;max-height:230px;overflow:auto', W);
  const jump = (x, z, more = {}) => Object.assign(goal, { x, z, y: land(x, z) + 4, dist: Math.min(goal.dist, 260), pitch: Math.max(goal.pitch, 18), ...more }), nums = t => (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);
  const text = () => `${Math.round(cam.x)}, ${Math.round(cam.z)}, ${Math.round(cam.dist)}, ${Math.round(((cam.yaw % 360) + 360) % 360)}, ${Math.round(cam.pitch)}`;
  read.onclick = async () => { const t = text(); try { await navigator.clipboard.writeText(t); read.textContent = 'Copied  ' + t; } catch { box.value = t; box.select(); } hold = performance.now() + 1200; read.blur(); }; let hold = 0;
  const locate = ([n,x,z,k]) => visit && k && world.shotsExtra?.[k] ? visit(k) : jump(x,z);
  const show = () => { const q = box.value.trim().toLowerCase(), l = /^[-\d]/.test(q) ? [] : places.filter(p => p[0].toLowerCase().includes(q)); list.textContent = ''; list.style.display = l.length ? '' : 'none'; for (const entry of l) { const [n] = entry; const b = el('button', 'display:block;width:100%;padding:5px 8px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer', list, n); b.onclick = () => { locate(entry); b.blur(); }; } return l; };
  box.oninput = show; box.onkeydown = e => { if (e.key !== 'Enter') return; const n = nums(box.value); if (n.length > 1 && /^[-\d]/.test(box.value.trim())) jump(n[0], n[1], n.length > 4 ? { dist: n[2], yaw: n[3], pitch: n[4] } : {}); else { const l = show(); if (l[0]) locate(l[0]); } box.blur(); }; show();
  const S = map && 424 / map.size, X = x => (x - map.x0) * S, Z = z => (z - map.z0) * S, TINT = { market: '#c9b083', church: '#a99a7c', park: '#6c8a4e', old: '#a5684a', homes: '#b88a67', slabs: '#8f979c', villas: '#8c9a63', works: '#7a5648' };
  const pins=map?(world.interiors||[]).map(room=>{
    const [x,z]=room.at(0,4);
    return {x:X(x),z:Z(z),label:room.title,key:room.keys[0]};
  }):[];
  const hit=e=>{
    const r=c.getBoundingClientRect();
    const x=424*(e.clientX-r.left)/r.width,y=424*(e.clientY-r.top)/r.height;
    let best=15,pin;
    for(const p of pins){
      const d=Math.hypot(p.x-x,p.z-y);
      if(d<best){best=d;pin=p;}
    }
    return pin;
  };
  if(pins.length)c.onpointermove=e=>{
    const pin=!live()&&hit(e);
    c.style.cursor=pin?'pointer':'crosshair';
    c.title=pin?pin.label:'Gold markers lead to furnished rooms';
  };
  function entrances(){
    for(const {x,z} of pins){
      g.beginPath();g.arc(x,z,7,0,Math.PI*2);
      g.fillStyle='#f0c36a';g.fill();
      g.strokeStyle='#231d15';g.lineWidth=2;g.stroke();
      g.fillStyle='#231d15';g.fillRect(x-2,z-3,4,7);
    }
  }
  c.onwheel = e => { if (live()) span = Math.min(14000, Math.max(250, span * Math.exp(e.deltaY * .0015))); }; c.onclick = e => { const b = c.getBoundingClientRect(); if (live()) return jump(cam.x + ((e.clientX - b.left) / b.width - .5) * span, cam.z + ((e.clientY - b.top) / b.height - .5) * span); const pin=hit(e); if(pin&&visit)return visit(pin.key); if (map) jump(map.x0 + (e.clientX - b.left) / b.width * map.size, map.z0 + (e.clientY - b.top) / b.height * map.size); };
  const ring = hd => { k.clearRect(0, 0, 264, 300); const cx = 132, cy = 168, R = 118; k.fillStyle = 'rgba(14,18,20,.62)'; k.beginPath(); k.arc(cx, cy, R + 10, 0, 7); k.fill(); k.strokeStyle = 'rgba(240,232,214,.25)'; k.lineWidth = 2; k.stroke(); k.save(); k.translate(cx, cy); k.rotate(-hd * Math.PI / 180); k.textAlign = 'center'; k.textBaseline = 'middle';
    for (let a = 0; a < 360; a += 5) { const big = a % 30 === 0; k.save(); k.rotate(a * Math.PI / 180); k.strokeStyle = big ? '#efe9dc' : 'rgba(239,233,220,.45)'; k.lineWidth = big ? 3 : 1.5; k.beginPath(); k.moveTo(0, -R + 4); k.lineTo(0, -R + (big ? 20 : 11)); k.stroke(); const L = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a]; if (L) { k.fillStyle = a ? '#efe9dc' : '#ff6a4a'; k.font = '700 30px "Avenir Next",Helvetica'; k.fillText(L, 0, -R + 44); } else if (big) { k.fillStyle = 'rgba(239,233,220,.7)'; k.font = '500 17px "Avenir Next",Helvetica'; k.fillText(a, 0, -R + 38); } k.restore(); }
    k.restore(); k.fillStyle = '#fff'; k.beginPath(); k.moveTo(cx, cy - 26); k.lineTo(cx + 14, cy + 16); k.lineTo(cx, cy + 8); k.lineTo(cx - 14, cy + 16); k.closePath(); k.fill(); k.fillStyle = '#ff6a4a'; k.beginPath(); k.moveTo(cx, cy - R - 2); k.lineTo(cx - 9, cy - R - 16); k.lineTo(cx + 9, cy - R - 16); k.fill();
    k.fillStyle = 'rgba(120,180,230,.9)'; k.beginPath(); k.roundRect(cx - 44, 0, 88, 34, 10); k.fill(); k.fillStyle = '#fff'; k.font = '700 24px "Avenir Next",Helvetica'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(Math.round(hd) % 360 + '°', cx, 18); };
  const real = () => { const hd = ((-cam.yaw % 360) + 360) % 360; ring(hd); g.clearRect(0, 0, 424, 424); if (pic.complete && pic.naturalWidth) { const pw = pic.naturalWidth / 15200, ph = pic.naturalHeight / 14300, u = (cam.x + 7600) * pw, v = (cam.z + 3750) * ph; g.fillStyle = '#d9d4c6'; g.fillRect(0, 0, 424, 424); g.drawImage(pic, u - span * pw / 2, v - span * ph / 2, span * pw, span * ph, 0, 0, 424, 424); } else if (map) { const p = plan(), q = p.width / 424, w = span * S * q; g.drawImage(p, X(cam.x) * q - w / 2, Z(cam.z) * q - w / 2, w, w, 0, 0, 424, 424); }
    const a = cam.yaw * Math.PI / 180; g.save(); g.translate(212, 212); g.rotate(Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI / 2); g.fillStyle = '#ff6a4a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -18); g.lineTo(12, 13); g.lineTo(0, 6); g.lineTo(-12, 13); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.fillStyle = 'rgba(14,18,20,.7)'; g.fillRect(8, 396, 120, 20); g.fillStyle = '#efe9dc'; g.font = '500 15px "Avenir Next",Helvetica'; g.fillText(Math.round(span) + ' m across', 14, 411); };
  function drawGardens(ctx){
    const trace=points=>{
      ctx.beginPath();
      points.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo'](X(x),Z(z)));
    };
    ctx.save();
    ctx.lineCap=ctx.lineJoin='round';
    for(const garden of map.gardens){
      for(const outline of garden.water){
        trace(outline);
        ctx.fillStyle='#315f70';
        ctx.fill();
      }
      for(const island of garden.islands){
        trace(island);
        ctx.fillStyle=TINT.park;
        ctx.fill();
      }
      ctx.strokeStyle='#ddd5ae';
      for(const {points,width} of garden.paths){
        trace(points);
        ctx.lineWidth=Math.max(.46,width*S);
        ctx.stroke();
      }
      if(garden.pier){
        trace(garden.pier);
        ctx.lineWidth=.69;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  let sheet = null; const plan = () => { if (sheet) return sheet; sheet = document.createElement('canvas'); sheet.width = sheet.height = 1696; const g = sheet.getContext('2d'); g.scale(4, 4); for (const w of map.water || []) { g.beginPath(); w.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.closePath(); g.fillStyle = '#3f6f86'; g.fill(); } for (const l of map.lines || []) { g.beginPath(); l.p.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.strokeStyle = l.rail ? '#8d4a44' : '#9aa0a4'; g.lineWidth = Math.max(2, l.w * S); g.stroke(); } for (const q of map.cells) { g.beginPath(); q.lot.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.closePath(); g.fillStyle = TINT[q.use] || '#888'; g.fill(); } if(map.gardens)drawGardens(g); return sheet; };
  let was = null; const draw = () => { const on = live(); if (on !== was) { was = on; dial.style.display = on ? 'block' : 'none'; c.style.display = on || map ? 'block' : 'none'; c.style.height = '212px'; } if (performance.now() > hold) read.textContent = on ? `x ${Math.round(cam.x)}   z ${Math.round(cam.z)}   alt ${Math.round(cam.y - land(cam.x, cam.z))} m` : `x ${Math.round(cam.x)}   z ${Math.round(cam.z)}   height ${Math.round(land(cam.x, cam.z))} m`; if (on) return real(); if (!map) return; g.clearRect(0, 0, 424, 424); g.drawImage(plan(), 0, 0, 424, 424); entrances(); const a = cam.yaw * Math.PI / 180, x = X(cam.x), z = Z(cam.z); g.fillStyle = 'rgba(255,255,255,.22)'; const d = Math.min(150, cam.dist * S), ex = x + Math.sin(a) * d, ez = z + Math.cos(a) * d; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, ez); g.lineTo(x, z); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, z, 7, 0, 7); g.fill(); }; let t0 = 0; const tick = t => { requestAnimationFrame(tick); if (t - t0 > (live() ? 33 : 120)) { t0 = t; draw(); } }; requestAnimationFrame(tick); }
