const {contextBridge, ipcRenderer} = require('electron');

// 向渲染进程暴露安全的API
contextBridge.exposeInMainWorld('electronAPI', {
    // 发送消息到主进程
    changeTitle: (title) => ipcRenderer.send('change-title', title),
    resizeWindow: (width, height) => ipcRenderer.send('resize-window', width, height),

    // 接收主进程的消息
    onTitleChanged: (callback) => ipcRenderer.on('title-changed', (event, message) => callback(message)),
    onWindowResized: (callback) => ipcRenderer.on('window-resized', (event, message) => callback(message)),
    onFileOpened: (callback) => ipcRenderer.on('file-opened', (event, filePath) => callback(filePath))

});
