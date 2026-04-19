const { contextBridge, ipcRenderer } = require('electron');

// Havfsiz "darvoza" yaratamiz
contextBridge.exposeInMainWorld('electronAPI', {
    quitApp: () => ipcRenderer.send('app:quit'),
    launchGame: (path) => ipcRenderer.send('game:launch', path),
    getSystemInfo: () => ipcRenderer.invoke('system:info'),
    browseFile: (type) => ipcRenderer.invoke('dialog:open', type),
    saveMedia: (base64, category) => ipcRenderer.invoke('media:save', { base64, category }),
    onGameError: (callback) => ipcRenderer.on('game:error', (_, msg) => callback(msg))
});
