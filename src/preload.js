const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('grassCow', {
  getBounds: () => ipcRenderer.invoke('window:get-bounds'),
  setPosition: (position) => ipcRenderer.invoke('window:set-position', position),
  fixPositionAfterDrag: () => ipcRenderer.invoke('window:fix-pos-after-drag'),
  setSize: (size) => ipcRenderer.invoke('window:set-size', size),
  setOpacity: (opacity) => ipcRenderer.invoke('window:set-opacity', opacity),
  setClickThrough: (enabled) => ipcRenderer.invoke('window:set-click-through', enabled),
  contextMenu: () => ipcRenderer.invoke('window:context-menu'),
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  getQuote: (symbol) => ipcRenderer.invoke('market:quote', symbol),
  onOpenSettings: (callback) => ipcRenderer.on('pet:open-settings', callback)
});
