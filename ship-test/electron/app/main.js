// The City biome exactly as it is in the library, inside a desktop window.
const { app, BrowserWindow, protocol, net, Menu, screen, globalShortcut } = require('electron');
const { join, normalize } = require('path'), { pathToFileURL } = require('url'), fs = require('fs');
const arg = n => process.argv.find(a => a.startsWith('--' + n + '='))?.slice(n.length + 3), bench = arg('bench'), grab = arg('grab') || arg('fly');
app.commandLine.appendSwitch('force_high_performance_gpu');
if (bench) app.commandLine.appendSwitch('disable-renderer-backgrounding');
const nosync = process.argv.includes('--nosync'); if (nosync) { app.commandLine.appendSwitch('disable-frame-rate-limit'); app.commandLine.appendSwitch('disable-gpu-vsync'); }
// A fixed address of our own, so saved settings stay put wherever the game is installed.
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const pages = join(__dirname, 'pages');
app.whenReady().then(async () => {
  protocol.handle('game', q => { const f = normalize(join(pages, decodeURIComponent(new URL(q.url).pathname))); return f.startsWith(pages) && fs.existsSync(f) ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 404 }); });
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }]) : null);
  const k = screen.getPrimaryDisplay().scaleFactor, W = Math.round(1920 / k), H = Math.round(1080 / k);
  const w = new BrowserWindow({ width: bench || grab ? W : 1600, height: bench || grab ? H : 900, useContentSize: true, fullscreen: !(bench || grab), backgroundColor: '#0b1116', title: 'Automata City Test (Electron)', webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('game://city/city.html')) e.preventDefault(); });
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') w.setFullScreen(!w.isFullScreen()); if (i.type === 'keyDown' && i.key === 'F10') app.quit(); });
  w.webContents.on('render-process-gone', (e, d) => { console.error('GONE', d.reason); if (bench || grab) app.exit(2); });
  if (bench || grab) w.webContents.on('console-message', e => { if (e.level === 'error') console.log('PAGE', e.message.slice(0, 300)); });
  await w.loadURL('game://city/city.html');
  if (bench || grab) { const out = await require('./bench.js')(w, { bench, grab, nosync }); console.log('DONE ' + JSON.stringify(out)); app.exit(0); }
});
app.on('window-all-closed', () => app.quit());
