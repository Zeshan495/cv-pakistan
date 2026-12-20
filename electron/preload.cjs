const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cvDesktop', {
  platform: process.platform,
  saveFile: (filename, data) => ipcRenderer.invoke('save-file', { filename, data }),
  printToPdf: (html, filename) => ipcRenderer.invoke('print-to-pdf', { html, filename }),
});
