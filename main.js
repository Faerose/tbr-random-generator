const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

let win;
let manualCheck = false;

function createWindow() {
  win = new BrowserWindow({
    width: 900,
    height: 800,
    title: 'TBR Random Generator',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, spellcheck: true }
  });
  win.webContents.on('context-menu', (_e, params) => {
    const items = [];
    if (params.misspelledWord) {
      params.dictionarySuggestions.slice(0, 6).forEach(sug =>
        items.push({ label: sug, click: () => win.webContents.replaceMisspelling(sug) }));
      if (!params.dictionarySuggestions.length) items.push({ label: 'No suggestions', enabled: false });
      items.push({ type: 'separator' });
      items.push({ label: 'Add to dictionary', click: () => win.webContents.session.addWordToSpellCheckerDictionary(params.misspelledWord) });
      items.push({ type: 'separator' });
    }
    if (params.isEditable) {
      items.push({ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' });
    } else if (params.selectionText) {
      items.push({ role: 'copy' });
    }
    if (items.length) Menu.buildFromTemplate(items).popup({ window: win });
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
}

function checkForUpdates(manual) {
  manualCheck = manual;
  if (!app.isPackaged) {
    if (manual) dialog.showMessageBox(win, { message: 'Updates only work in the installed app.' });
    return;
  }
  autoUpdater.checkForUpdates().catch(err => {
    if (manual) dialog.showMessageBox(win, { type: 'error', message: 'Could not check for updates.', detail: String(err && err.message || err) });
  });
}

function setupUpdater() {
  autoUpdater.autoDownload = true;
  autoUpdater.on('update-available', info => {
    if (manualCheck) dialog.showMessageBox(win, { message: 'Version ' + info.version + ' found. Downloading it now…' });
  });
  autoUpdater.on('update-not-available', () => {
    if (manualCheck) dialog.showMessageBox(win, { message: 'You have the latest version (' + app.getVersion() + ').' });
  });
  autoUpdater.on('update-downloaded', info => {
    dialog.showMessageBox(win, {
      type: 'info',
      buttons: ['Restart now', 'Later'],
      defaultId: 0,
      message: 'Version ' + info.version + ' is ready to install.',
      detail: 'Your categories and prompts will be kept.'
    }).then(r => { if (r.response === 0) autoUpdater.quitAndInstall(); });
  });
  autoUpdater.on('error', err => {
    if (manualCheck) dialog.showMessageBox(win, { type: 'error', message: 'Update error.', detail: String(err && err.message || err) });
  });
}

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'File', submenu: [{ role: 'quit' }] },
    { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'Help', submenu: [
      { label: 'Check for updates…', click: () => checkForUpdates(true) },
      { label: 'Version ' + app.getVersion(), enabled: false }
    ] }
  ]));
}

app.whenReady().then(() => {
  try { const l = app.getLocale() || 'en-US'; const avail = require('electron').session.defaultSession.availableSpellCheckerLanguages; require('electron').session.defaultSession.setSpellCheckerLanguages(avail.includes(l) ? [l] : (avail.includes('en-US') ? ['en-US'] : [])); } catch (e) {}
  createWindow();
  buildMenu();
  setupUpdater();
  checkForUpdates(false);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
