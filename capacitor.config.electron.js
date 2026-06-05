const config = {
  // Electron-specific Capacitor config
  appId: 'com.construction.sitereporting',
  appName: 'Construction Site Reporter',
  webDir: 'www',
  
  electron: {
    // Enable dev tools in development
    devTools: true,
    
    // Window configuration
    windowOptions: {
      width: 1400,
      height: 900,
      minWidth: 1024,
      minHeight: 768,
      title: 'Construction Site Reporter',
      autoHideMenuBar: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: true,
        allowRunningInsecureContent: false,
      }
    },
    
    // Tray icon (optional)
    trayIconAndMenuEnabled: false,
    
    // Splash screen
    splashScreenEnabled: false,
    
    // Deep linking
    deepLinkingEnabled: false,
    deepLinkingCustomProtocol: 'construction-reporter',
  },
  
  server: {
    // For development: connect to live Angular dev server
    // Comment this out for production builds
    // url: 'http://localhost:4200',
    
    cleartext: true,
    allowNavigation: ['*'],
  },
  
  plugins: {
    Camera: {
      permissionType: 'photos'
    },
    Geolocation: {
      requestPermissionsOnFirstCall: true
    }
  }
};

module.exports = config;
