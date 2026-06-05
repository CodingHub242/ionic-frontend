const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Platform detection
  platform: process.platform,
  isElectron: true,
  
  // File system operations for images
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
  
  // Image handling helpers
  convertImagePath: (serverPath) => {
    // Convert Laravel storage paths to accessible URLs
    if (serverPath && serverPath.startsWith('/storage/')) {
      const apiUrl = process.env.API_URL || 'http://localhost:8000';
      return `${apiUrl}${serverPath}`;
    }
    return serverPath;
  },
  
  // API configuration
  getApiUrl: () => process.env.API_URL || 'http://localhost:8000',
  
  // Native file dialogs
  showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  
  // Notifications
  showNotification: (title, body) => {
    new Notification(title, { body });
  },
});

// Expose environment info
contextBridge.exposeInMainWorld('electronEnv', {
  apiUrl: process.env.API_URL || 'http://localhost:8000',
  isDev: process.env.NODE_ENV !== 'production',
});
