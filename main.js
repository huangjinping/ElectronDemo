const {app, BrowserWindow, Menu, ipcMain, dialog} = require('electron');
const path = require('path');

// 保持对窗口对象的全局引用，如果不这样做，当JavaScript对象被垃圾回收时，窗口将自动关闭
let mainWindow;

function createWindow() {
    // 创建浏览器窗口
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        },
        title: 'Electron Demo App'
    });

    console.log("=====11");

    // 加载index.html文件
    mainWindow.loadFile('index.html');

    // 打开开发者工具
    mainWindow.webContents.openDevTools();

    // 窗口关闭时触发
    mainWindow.on('closed', () => {
        // 取消引用窗口对象，如果你的应用支持多窗口，通常会把多个窗口存储在一个数组里
        // 与此同时，你应该删除相应的元素
        mainWindow = null;
    });

    // 创建应用菜单
    createMenu();
}

// 创建菜单
function createMenu() {
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'Open File',
                    click: async () => {
                        const result = await dialog.showOpenDialog(mainWindow, {
                            properties: ['openFile']
                        });
                        if (!result.canceled && result.filePaths.length > 0) {
                            mainWindow.webContents.send('file-opened', result.filePaths[0]);
                        }
                    }
                },
                {type: 'separator'},
                {
                    label: 'Exit',
                    click: () => app.quit()
                }
            ]
        },
        {
            label: 'View',
            submenu: [
                {
                    label: 'Reload',
                    click: () => mainWindow.reload()
                },
                {
                    label: 'Toggle Developer Tools',
                    click: () => mainWindow.webContents.toggleDevTools()
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// Electron完成初始化并准备创建浏览器窗口时调用这个方法
app.on('ready', createWindow);

// 当所有窗口都关闭时退出
app.on('window-all-closed', () => {
    // 在macOS上，除非用户用Cmd + Q确定退出，否则绝大部分应用及其菜单栏会保持激活
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    // 在macOS上，当点击dock图标并且没有其他窗口打开时，通常在应用中重新创建一个窗口
    if (mainWindow === null) {
        createWindow();
    }
});

// 监听来自渲染进程的消息
ipcMain.on('change-title', (event, title) => {
    mainWindow.setTitle(title);
    event.reply('title-changed', `Title updated to: ${title}`);
});

ipcMain.on('resize-window', (event, width, height) => {
    mainWindow.setSize(width, height);
    event.reply('window-resized', `Window resized to ${width}x${height}`);
});
