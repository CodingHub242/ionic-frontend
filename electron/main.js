const { app, BrowserWindow, session, protocol } = require('electron');
const path = require('path');
const fs = require('fs');

// Configuration
const config = {
  apiBaseUrl: process.env.API_URL || 'http://localhost:8000',
  isDev: process.env.NODE_ENV !== 'production',
};

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    title: 'Construction Site Reporter',
    icon: path.join(__dirname, 'assets', 'appIcon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Configure session for CORS and API connectivity
  const filter = {
    urls: ['http://localhost:8000/*', 'https://*/*'],
  };

  // Handle CORS for Laravel backend
  session.defaultSession.webRequest.onBeforeSendHeaders(filter, (details, callback) => {
    details.requestHeaders['Origin'] = 'capacitor://localhost';
    callback({ requestHeaders: details.requestHeaders });
  });

  session.defaultSession.webRequest.onHeadersReceived(filter, (details, callback) => {
    if (details.responseHeaders) {
      details.responseHeaders['Access-Control-Allow-Origin'] = ['*'];
      details.responseHeaders['Access-Control-Allow-Methods'] = ['GET, POST, PUT, DELETE, OPTIONS'];
      details.responseHeaders['Access-Control-Allow-Headers'] = ['Content-Type, Authorization, Accept'];
    }
    callback({ responseHeaders: details.responseHeaders });
  });

  // Register protocol for loading local images
  protocol.registerFileProtocol('local-file', (request, callback) => {
    const url = request.url.replace('local-file://', '');
    try {
      return callback(decodeURIComponent(url));
    } catch (error) {
      console.error('Failed to load local file:', error);
    }
  });

  // Load the app
  if (config.isDev && process.env.LIVE_RELOAD_URL) {
    // Development: connect to live reload server
    mainWindow.loadURL(process.env.LIVE_RELOAD_URL);
    mainWindow.webContents.openDevTools();
  } else {
    // Production: load from built files
    mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));
  }

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    require('electron').shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Allow loading images from Laravel backend
app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors');

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle certificate errors for local development
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
  if (url.startsWith('https://localhost')) {
    event.preventDefault();
    callback(true);
  } else {
    callback(false);
  }
});
