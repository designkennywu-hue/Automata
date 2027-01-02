// Automata.app: opens the live biome library (capital/chunk) in Electron, so it always shows the latest build.
// It finds the pages from its own place in the project folder, so keep Automata.app at the top of that folder.
const { app, BrowserWindow, protocol, net, Menu, dialog } = require('electron');
const { join, normalize, sep } = require('path'), { pathToFileURL } = require('url'), fs = require('fs');
app.commandLine.appendSwitch('force_high_performance_gpu');
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const pages = join(__dirname, '..', '..', '..', '..', 'capital', 'chunk'), START = 'game://city/city.html';
app.whenReady().then(async () => {
  if (!fs.existsSync(join(pages, 'city.html'))) { dialog.showErrorBox('Automata', 'I can’t find the game pages. Keep Automata.app inside the Automata project folder, and allow it to read the Desktop if macOS asks.'); app.quit(); return; }
  protocol.handle('game', q => { const f = normalize(join(pages, decodeURIComponent(new URL(q.url).pathname))); return f.startsWith(pages + sep) && fs.existsSync(f) ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 404 }); });
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }] }]));
  const w = new BrowserWindow({ width: 1600, height: 900, useContentSize: true, show: false, backgroundColor: '#0b1116', title: 'Automata', webPreferences: { contextIsolation: true, sandbox: true } });
  w.maximize(); w.show();
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('game://city/')) e.preventDefault(); });
  w.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11') w.setFullScreen(!w.isFullScreen()); if (i.key === 'F10') app.quit(); });
  w.loadURL(START);
  // --check=FILE: visits a few biomes, writes what it saw to FILE and quits
  const out = process.argv.find(a => a.startsWith('--check='))?.slice(8); if (!out) return;
  const zz = ms => new Promise(r => setTimeout(r, ms)), js = c => w.webContents.executeJavaScript(c, true).catch(() => null), log = [];
  for (const id of ['city', 'towers', 'town', 'suburb']) {
    if (id !== 'city') { await js(`[...document.querySelectorAll('a')].find(a=>a.getAttribute('href')===(window.__BIOMES__.find(b=>b[0]==='${id}')||[])[1]).click();0`); await zz(1000); }
    let r; for (let i = 0; i < 80 && !(r = await js(`window.__cap&&window.__BIOME__==='${id}'&&JSON.stringify({page:document.title,frame:__cap.E.inner,errors:__cap.E.errs.length,high:!![...document.querySelectorAll('button[role=switch]')].find(b=>b.textContent==='High quality')})`)); i++) await zz(150);
    await zz(700); log.push(id + ' ' + (r || 'DID NOT LOAD')); if (id === 'city') fs.writeFileSync(out + '.png', (await w.webContents.capturePage()).toPNG());
  }
  fs.writeFileSync(out, log.join('\n') + '\n'); app.quit();
});
app.on('window-all-closed', () => app.quit());
