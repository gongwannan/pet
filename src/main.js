const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, shell, screen } = require('electron');
const fs = require('fs');
const path = require('path');

let petWindow;
let tray;
let hiddenByMenu = false;
let isQuitting = false;

const DEFAULT_SETTINGS = {
  scale: 0.48,
  opacity: 0.96,
  moveSpeed: 1.25,
  actionSpeed: 1,
  eventChance: 0.55,
  clickThrough: false,
  quoteEnabled: true,
  quoteSymbol: 'SPY.US',
  quoteRefresh: 60
};

const START_WINDOW_SIZE = 144;
const CRYPTO_SYMBOL_ALIASES = new Map([
  ['BTC', 'BTCUSD'],
  ['BTCUSD', 'BTCUSD'],
  ['BTC/USD', 'BTCUSD'],
  ['XBTUSD', 'BTCUSD'],
  ['ETH', 'ETH.V'],
  ['ETHUSD', 'ETH.V'],
  ['ETH/USD', 'ETH.V']
]);
let settingsPath;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getWindowDisplay() {
  if (!petWindow || petWindow.isDestroyed()) return screen.getPrimaryDisplay();
  const cursor = screen.getCursorScreenPoint();
  return screen.getDisplayNearestPoint(cursor);
}

function clampToWorkArea(bounds) {
  const workArea = getWindowDisplay().workArea;
  const maxX = workArea.x + workArea.width - bounds.width;
  const maxY = workArea.y + workArea.height - bounds.height;

  return {
    ...bounds,
    x: Math.round(clamp(bounds.x, workArea.x, maxX)),
    y: Math.round(clamp(bounds.y, workArea.y, maxY))
  };
}

function createPetWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  petWindow = new BrowserWindow({
    width: START_WINDOW_SIZE,
    height: START_WINDOW_SIZE,
    x: Math.max(20, width - START_WINDOW_SIZE - 24),
    y: Math.max(20, height - START_WINDOW_SIZE - 24),
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    show: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  petWindow.setAlwaysOnTop(true, 'floating');
  petWindow.loadFile(path.join(__dirname, 'index.html'));
  petWindow.once('ready-to-show', () => petWindow.showInactive());
  petWindow.on('minimize', (event) => {
    event.preventDefault();
    hidePet();
  });
  petWindow.on('close', (event) => {
    if (isQuitting) return;
    event.preventDefault();
    hidePet();
  });
}

app.whenReady().then(() => {
  settingsPath = path.join(app.getPath('userData'), 'settings.json');
  createPetWindow();
  createTray();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createPetWindow();
});

function send(command, payload = {}) {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.webContents.send(command, payload);
  }
}

function showPet() {
  if (!petWindow || petWindow.isDestroyed()) return;
  hiddenByMenu = false;
  petWindow.showInactive();
  petWindow.setAlwaysOnTop(true, 'floating');
  updateTrayMenu();
}

function hidePet() {
  if (!petWindow || petWindow.isDestroyed()) return;
  hiddenByMenu = true;
  petWindow.hide();
  updateTrayMenu();
}

function togglePet() {
  if (!petWindow || petWindow.isDestroyed()) return;
  if (petWindow.isVisible() && !hiddenByMenu) hidePet();
  else showPet();
}

function openSettings() {
  if (!petWindow || petWindow.isDestroyed()) return;
  hiddenByMenu = false;
  petWindow.setIgnoreMouseEvents(false, { forward: true });
  petWindow.showInactive();
  petWindow.setAlwaysOnTop(true, 'floating');
  send('pet:open-settings');
  updateTrayMenu();
}

function buildContextMenu() {
  return Menu.buildFromTemplate([
    { label: '草地牛设置', click: openSettings },
    { label: '最小化到托盘', click: hidePet },
    {
      label: hiddenByMenu ? '显示草地牛' : '隐藏草地牛',
      click: togglePet
    },
    { type: 'separator' },
    {
      label: '打开素材目录',
      click: () => shell.openPath(path.join(__dirname, '..', 'assets', 'grass_cow_pet'))
    },
    {
      label: '退出',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
}

function createTray() {
  const iconPath = path.join(__dirname, '..', 'assets', 'grass_cow_pet', 'idle_stand_daze.png');
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('草地牛桌宠');
  tray.on('click', togglePet);
  updateTrayMenu();
}

function updateTrayMenu() {
  if (!tray) return;
  tray.setContextMenu(buildContextMenu());
}

ipcMain.handle('window:get-bounds', () => ({
  window: petWindow.getBounds(),
  workArea: getWindowDisplay().workArea
}));

ipcMain.handle('window:set-position', (_event, position) => {
  if (!petWindow || petWindow.isDestroyed()) return;
  const bounds = petWindow.getBounds();
  petWindow.setBounds({
    ...bounds,
    x: Math.round(position.x),
    y: Math.round(position.y)
  }, false);
});

ipcMain.handle('window:fix-pos-after-drag', () => {
  if (!petWindow || petWindow.isDestroyed()) return null;
  const fixed = clampToWorkArea(petWindow.getBounds());
  petWindow.setBounds(fixed, false);
  return fixed;
});

ipcMain.handle('window:set-size', (_event, size) => {
  if (!petWindow || petWindow.isDestroyed()) return;
  const bounds = petWindow.getBounds();
  bounds.width = Math.max(64, Math.round(size.width));
  bounds.height = Math.max(64, Math.round(size.height));
  petWindow.setBounds(clampToWorkArea(bounds), false);
});

ipcMain.handle('window:set-opacity', (_event, opacity) => {
  if (!petWindow || petWindow.isDestroyed()) return;
  petWindow.setOpacity(Math.max(0.35, Math.min(1, Number(opacity) || DEFAULT_SETTINGS.opacity)));
});

ipcMain.handle('window:set-click-through', (_event, enabled) => {
  if (!petWindow || petWindow.isDestroyed()) return;
  petWindow.setIgnoreMouseEvents(Boolean(enabled), { forward: true });
});

ipcMain.handle('window:context-menu', () => {
  if (!petWindow || petWindow.isDestroyed()) return;
  buildContextMenu().popup({ window: petWindow });
});

function loadSavedSettings() {
  if (!settingsPath) return {};
  try {
    return JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
  } catch {
    return {};
  }
}

function saveSettings(settings) {
  if (!settingsPath) return;
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(
    settingsPath,
    JSON.stringify({ ...DEFAULT_SETTINGS, ...settings }, null, 2)
  );
}

function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let quoted = false;

  for (const char of line) {
    if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  cells.push(current);
  return cells;
}

function normalizeQuoteSymbol(symbol) {
  const clean = String(symbol || '').trim().toUpperCase();
  if (!clean) return DEFAULT_SETTINGS.quoteSymbol;
  if (CRYPTO_SYMBOL_ALIASES.has(clean)) return CRYPTO_SYMBOL_ALIASES.get(clean);
  return clean.includes('.') ? clean : `${clean}.US`;
}

ipcMain.handle('settings:load', () => ({
  ...DEFAULT_SETTINGS,
  ...loadSavedSettings()
}));

ipcMain.handle('settings:save', (_event, settings) => {
  saveSettings(settings);
  return true;
});

ipcMain.handle('market:quote', async (_event, rawSymbol) => {
  const symbol = normalizeQuoteSymbol(rawSymbol);
  const url = `https://stooq.com/q/l/?s=${encodeURIComponent(symbol.toLowerCase())}&f=sd2t2ohlcv&h&e=csv`;
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`行情源返回 ${response.status}`);
  }

  const text = await response.text();
  const [headerLine, valueLine] = text.trim().split(/\r?\n/);
  if (!headerLine || !valueLine) {
    throw new Error('行情源没有返回有效数据');
  }

  const headers = parseCsvLine(headerLine);
  const values = parseCsvLine(valueLine);
  const quote = Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  const price = Number(quote.Close);

  if (!Number.isFinite(price)) {
    throw new Error(`没有找到 ${symbol} 的行情`);
  }

  return {
    symbol,
    price,
    date: quote.Date,
    time: quote.Time,
    source: 'Stooq'
  };
});
