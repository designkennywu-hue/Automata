// Opens the finished City page and writes everything it is made of to files that Godot can load.
// Electron tools/export  (env: PAGE, OUT)
const { app, BrowserWindow } = require('electron'), { join } = require('path'), fs = require('fs'), os = require('os');
app.setPath('userData', fs.mkdtempSync(join(os.tmpdir(), 'city-export-')));
app.whenReady().then(async () => {
  // a copy of the page with two private lists opened up: the shapes, and the city cut into blocks
  let t = fs.readFileSync(process.env.PAGE, 'utf8'); const m = t.match(/drawOf:\w+=>(\w+)\.find/), k = t.match(/=\w+\[G2\]\?\?=(\w+)\[G2\]/) || t.match(/let \w+=\w+\[\w+\]\?\?=(\w+)\[\w+\];/); if (!m || !k) throw Error('page changed: lists not found');
  t = t.replace(/let (\w+)=\{skin\(/, (a, n) => `let ${n}={MESHES:${k[1]},DRAWS:${m[1]},skin(`); const f = join(app.getPath('userData'), 'city.html'); fs.writeFileSync(f, t);
  const w = new BrowserWindow({ width: 960, height: 540, webPreferences: { backgroundThrottling: false, contextIsolation: false, sandbox: false, nodeIntegration: true, preload: join(__dirname, 'grab.js') } });
  w.webContents.on('console-message', e => { if (!/Canvas2D|Security/.test(e.message)) console.log(e.message.slice(0, 600)); }); await w.loadFile(f);
});
