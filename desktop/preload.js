const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('fusionDesktop', {
  platform: process.platform,
  isElectron: true,
});
