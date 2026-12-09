/* ==========================================================================
   Electron Native Desktop Shell (macOS, Windows & Linux)
   Serves local ES Modules securely over fusion://app/ with persistent storage
   ========================================================================== */

const { app, BrowserWindow, Menu, protocol, shell, net } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT_DIR = path.resolve(__dirname, '..');

// Register permanent secure origin so ES modules & localStorage work identically across restarts
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'fusion',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

function createWindow() {
  const isMac = process.platform === 'darwin';

  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 390,
    minHeight: 680,
    title: 'Fusion — Sales CRM & Admin Dashboard',
    icon: path.join(ROOT_DIR, 'icons', process.platform === 'win32' ? 'icon.ico' : 'icon-512.png'),
    backgroundColor: '#e5e7e9',
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    trafficLightPosition: isMac ? { x: 16, y: 16 } : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.loadURL('fusion://app/index.html#/dashboard');

  // Open external URLs (Google Meet, docs, etc.) in the user's system browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  return win;
}

function setupMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { role: 'fileMenu' },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    { role: 'windowMenu' },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  protocol.handle('fusion', (request) => {
    const reqUrl = new URL(request.url);
    let relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
    if (!relPath || relPath.endsWith('/')) relPath = 'index.html';
    const fullPath = path.normalize(path.join(ROOT_DIR, relPath));
    // Guard against path traversal outside app root
    if (!fullPath.startsWith(ROOT_DIR)) {
      return new Response('Forbidden', { status: 403 });
    }
    return net.fetch(pathToFileURL(fullPath).toString());
  });

  setupMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
