// CV Pakistan — desktop shell (macOS, Windows, Linux)
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');

const DIST = path.join(__dirname, '..', 'dist');
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 900, minHeight: 600,
    title: 'CV Pakistan', backgroundColor: '#01411C',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 16, y: 18 },
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.loadFile(path.join(DIST, 'index.html'));
  // open external links (job portals) in the system browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
}

ipcMain.handle('save-file', async (_e, { filename, data }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), filename) });
  if (canceled || !filePath) return { canceled: true };
  await fs.writeFile(filePath, Buffer.from(data));
  shell.showItemInFolder(filePath);
  return { path: filePath };
});

// Vector, text-selectable PDF using Chromium's print engine.
ipcMain.handle('print-to-pdf', async (_e, { html, filename }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), filename), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
  if (canceled || !filePath) return { canceled: true };
  const off = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false } });
  const tmp = path.join(app.getPath('temp'), `cvpk-${Date.now()}.html`);
  // write next to nothing; resolve ./fonts against dist
  await fs.writeFile(tmp, html.replace('./fonts/fonts.css', pathToFileURL(path.join(DIST, 'fonts', 'fonts.css')).href));
  await off.loadFile(tmp);
  await new Promise((r) => setTimeout(r, 350)); // let fonts settle
  const pdf = await off.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { marginType: 'none' }, preferCSSPageSize: true });
  off.destroy();
  fs.unlink(tmp).catch(() => {});
  await fs.writeFile(filePath, pdf);
  shell.showItemInFolder(filePath);
  return { path: filePath };
});

const template = [
  ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
  { role: 'fileMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' },
  { role: 'help', submenu: [{ label: 'CV Pakistan on GitHub', click: () => shell.openExternal('https://github.com/Zeshan495/cv-pakistan') }] },
];

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
