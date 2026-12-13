const {app, BrowserWindow} = require('electron');

app.disableHardwareAcceleration();
const path = require('path');

const BOOK_WIDTH = 380;
const SHEET_ASPECT = 146 / 180;
const MARGIN = 32;

function createWindow() {
  const win = new BrowserWindow({
    width: Math.round(BOOK_WIDTH + MARGIN),
    height: Math.round(BOOK_WIDTH / SHEET_ASPECT + MARGIN),
    useContentSize: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    backgroundColor: '#00000000',
    transparent: true,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, '..', 'dist-web', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  app.quit();
});
