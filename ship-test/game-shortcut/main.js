// Automata.app: the main game. Opens the live screens (ui) with Maia behind Deploy, so it always shows the latest build.
// It finds the pages from its own place in the project folder, so keep Automata.app at the top of that folder.
const { app, BrowserWindow, protocol, net, Menu, dialog } = require('electron');
const { join } = require('path'), { pathToFileURL } = require('url'), fs = require('fs');
app.commandLine.appendSwitch('force_high_performance_gpu');
if (!app.requestSingleInstanceLock()) app.quit();
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const top = join(__dirname, '..', '..', '..', '..'), HOME = 'game://automata/', HTML = 'text/html; charset=utf-8';
// the same pages as ui/serve.mjs, and nothing else
const pages = { '/': ['ui/index.html', HTML], '/drone/': ['drone/index.html', HTML], '/room/': ['ui/src/room.html', HTML], '/room/city.html': ['capital/chunk/city.html', HTML], '/maia/': ['maia/live/maia.html', HTML], '/maia/world.bin.gz': ['maia/live/world.bin.gz', 'application/octet-stream'] };
const PART = /^\/maia\/(kit\/kit\.(?:json|bin)|tiles\/index\.json|tiles\/(?:far|-?\d+_-?\d+)\.bin\.gz)$/; // Maia's kit of pieces and tiles
const find = p => pages[p] || (PART.test(p) ? ['maia/live/' + PART.exec(p)[1], p.endsWith('.json') ? 'application/json' : 'application/octet-stream'] : null);
let w;
app.on('second-instance', () => { if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(async () => {
  const gone = Object.values(pages).filter(([f]) => !fs.existsSync(join(top, f)));
  if (gone.length) { dialog.showErrorBox('Automata', `I can’t find ${gone.map(g => g[0]).join(', ')}. Keep Automata.app inside the Automata project folder, and allow it to read the Desktop if macOS asks.`); app.quit(); return; }
  protocol.handle('game', async q => { const p = find(new URL(q.url).pathname); if (!p) return new Response('', { status: 404 }); const r = await net.fetch(pathToFileURL(join(top, p[0])).href); return new Response(r.body, { headers: { 'content-type': p[1], 'cache-control': 'no-store' } }); });
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }] }]));
  w = new BrowserWindow({ width: 1600, height: 900, useContentSize: true, show: false, backgroundColor: '#dde4e7', title: 'Automata', webPreferences: { contextIsolation: true, sandbox: true } });
  w.maximize(); w.show();
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(HOME)) e.preventDefault(); });
  // --check=FILE: goes Home, Maia, Home in a throwaway window memory, writes what it saw to FILE and quits
  const out = process.argv.find(a => a.startsWith('--check='))?.slice(8), log = [], errs = [];
  if (out) w.webContents.on('console-message', e => { if (e.level === 'error') errs.push(e.message.slice(0, 200)); });
  w.loadURL(HOME); if (!out) return;
  const js = c => w.webContents.executeJavaScript(c, true).catch(e => 'x ' + e), zz = ms => new Promise(r => setTimeout(r, ms)), shot = async n => fs.writeFileSync(`${out}.${n}.png`, (await w.webContents.capturePage()).toPNG());
  const until = async (name, c) => { const t = Date.now(); while (Date.now() - t < 80000) { if (await js(c) === true) { log.push(`${name} ${Date.now() - t} ms`); return; } await zz(200); } log.push(name + ' DID NOT LOAD'); };
  await until('home', '!!window.__ui?.loaded'); await zz(1500); await shot('home'); await js('document.querySelector("#deploy").click();0');
  await until('maia', '__ui.ui.sent===true'); await zz(2500); await shot('maia'); await js('__ui.home();0'); await until('back', '!__ui.ui.away');
  log.push('errors ' + JSON.stringify(errs)); fs.writeFileSync(out, log.join('\n') + '\n'); app.quit();
});
