// تطبيق ويندوز (EXE) عبر Electron — يعرض ملفات www محلياً دون إنترنت
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let mainWindow = null;

function isExternal(url) {
  return /^(https?:|tel:|mailto:|sms:|whatsapp:)/i.test(url);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 380,
    minHeight: 600,
    title: 'نظام إدارة المقطورات',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    backgroundColor: '#f1f5f9',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize();
    mainWindow.show();
  });

  // الروابط الخارجية (اتصال، مواقع) تفتح خارج البرنامج
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternal(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file:')) {
      event.preventDefault();
      if (isExternal(url)) shell.openExternal(url);
    }
  });
}

// قائمة مبسطة بالعربية (تحديث، تكبير/تصغير، ملء الشاشة)
const menuTemplate = [
  {
    label: 'عرض',
    submenu: [
      { role: 'reload', label: 'تحديث' },
      { type: 'separator' },
      { role: 'zoomIn', label: 'تكبير' },
      { role: 'zoomOut', label: 'تصغير' },
      { role: 'resetZoom', label: 'الحجم الافتراضي' },
      { type: 'separator' },
      { role: 'togglefullscreen', label: 'ملء الشاشة' }
    ]
  },
  {
    label: 'تحرير',
    submenu: [
      { role: 'undo', label: 'تراجع' },
      { role: 'redo', label: 'إعادة' },
      { type: 'separator' },
      { role: 'cut', label: 'قص' },
      { role: 'copy', label: 'نسخ' },
      { role: 'paste', label: 'لصق' },
      { role: 'selectAll', label: 'تحديد الكل' }
    ]
  }
];

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
