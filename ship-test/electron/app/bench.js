// Flies the same fixed cameras in both versions and writes down how long every frame took.
const fs = require('fs'), { join } = require('path');
module.exports = async (w, { bench, grab, nosync }) => {
  const js = c => w.webContents.executeJavaScript(c, true), zz = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 600 && !await js('!!window.__cap'); i++) await zz(200);
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7).split(','), quick = process.argv.includes('--quick'), N = quick ? 100 : 600, shots = JSON.parse(fs.readFileSync(join(__dirname, 'shots.json'))).filter(s => !only || only.includes(s.name)), dir = bench || grab; fs.mkdirSync(dir, { recursive: true });
  await js("document.body.classList.add('bare');0"); const gpu = await js("(async()=>{const a=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});return [a.info.vendor,a.info.architecture,a.info.description].join(' ')})()"), out = { engine: 'electron', gpu, views: {} };
  if (process.argv.some(a => a.startsWith('--fly='))) { // flies the Scout with real key presses
    const key = (type, keyCode) => w.webContents.sendInputEvent({ type, keyCode }), say = () => js("(()=>{const d=__cap.pilot.d||__cap.pilot.scout?.d;return JSON.stringify({kind:__cap.pilot.kind,on:__cap.me.on,x:d?.x,y:d?.y,z:d?.z,speed:d&&Math.hypot(d.vx,d.vy,d.vz),errs:__cap.E.errs.length,saved:localStorage.length})})()");
    await js("__cap.go('poster',true);__cap.walk(true);0"); await zz(1500); w.focus(); console.log('rest', await say());
    for (const [k, ms] of [['Space', 2000], ['W', 3000], ['D', 1500]]) { key('keyDown', k); await zz(ms); console.log(k, await say()); key('keyUp', k); }
    fs.writeFileSync(join(dir, 'electron-fly.png'), (await w.webContents.capturePage()).toPNG()); return { flown: true }; }
  for (const s of shots) {
    await js(`__cap.go('poster',true);Object.assign(__cap.cam,${JSON.stringify(s)});Object.assign(__cap.goal,${JSON.stringify(s)});0`);
    await js(`[...document.querySelectorAll('#hour')].forEach(b=>{for(let i=0;i<3&&b.textContent.toLowerCase()!=='${s.mood}';i++)b.click()});__cap.E.profileFixed=true;__cap.E.cut();0`);
    await zz(quick ? 2500 : 5000);
    const r = await js(`new Promise(done=>{const t=[];let p=0;const f=n=>{if(p)t.push(n-p);p=n;t.length<${N}?requestAnimationFrame(f):done({t,gpu:__cap.E.ms,inner:__cap.E.inner,out:[__cap.E.w,__cap.E.h],tris:__cap.E.tris,calls:__cap.E.batches,errs:__cap.E.errs.slice(0,3)})};requestAnimationFrame(f)})`);
    const t = r.t.sort((a, b) => a - b); out.views[s.name] = { fps: +(1000 / (t.reduce((a, b) => a + b) / t.length)).toFixed(1), median: +t[N >> 1].toFixed(2), p95: +t[Math.floor(N * .95)].toFixed(2), gpuMs: +r.gpu.toFixed(2), inner: r.inner, out: r.out, tris: r.tris, calls: r.calls, errs: r.errs };
    fs.writeFileSync(join(dir, 'electron-' + s.name + '.png'), (await w.webContents.capturePage()).toPNG()); console.log(s.name, JSON.stringify(out.views[s.name]));
  }
  fs.writeFileSync(join(dir, 'electron.json'), JSON.stringify(out, null, 1)); return out;
};
