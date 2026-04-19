import { app, BrowserWindow, screen, ipcMain, shell, dialog, protocol } from 'electron';
import fs from 'fs';
import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.env.NODE_ENV === 'development';

// Media papkasini yaratish
const mediaDir = path.join(app.getPath('userData'), 'media');
if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true });

// Maxsus 'media' protokolini ro'yxatdan o'tkazish (Xavfsiz rasmlar uchun)
protocol.registerSchemesAsPrivileged([
    { scheme: 'media', privileges: { bypassCSP: true, standard: true, secure: true, supportFetchAPI: true } }
]);

async function createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;

    const mainWindow = new BrowserWindow({
        width: width,
        height: height,
        fullscreen: true,
        frame: false,
        backgroundColor: '#050608',
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false,
            autoplayPolicy: 'no-user-gesture-required',
            webSecurity: false // Local file loading uchun
        }
    });

    if (isDev) {
        mainWindow.loadURL(`http://localhost:5173`);
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    // --- MEDIA STORAGE HANDLERS ---
    ipcMain.handle('media:save', async (event, { base64, category }) => {
        try {
            const ext = base64.split(';')[0].split('/')[1] || 'png';
            const fileName = `${category}_${Date.now()}.${ext}`;
            const filePath = path.join(mediaDir, fileName);
            const buffer = Buffer.from(base64.split(',')[1], 'base64');
            fs.writeFileSync(filePath, buffer);
            return `media://${fileName}`;
        } catch (err) {
            console.error('Media save error:', err);
            return null;
        }
    });

    // --- IPC Handlers ---
    ipcMain.handle('dialog:open', async (event, type) => {
        const properties = type === 'folder' ? ['openDirectory'] : ['openFile'];
        const filters = type === 'file' ? [{ name: 'Executables', extensions: ['exe', 'lnk', 'url'] }] : [];

        const result = await dialog.showOpenDialog(mainWindow, {
            title: type === 'folder' ? 'Papkani tanlang' : 'O\'yin faylini tanlang (.exe)',
            properties: properties,
            filters: filters
        });

        if (result.canceled) return null;
        return result.filePaths[0];
    });

    ipcMain.on('app:quit', () => {
        app.quit();
    });

    ipcMain.on('game:launch', (event, gamePath) => {
        if (!fs.existsSync(gamePath) && !gamePath.includes('://')) {
            event.reply('game:error', 'O\'yin fayli topilmadi yoki yo\'l noto\'g\'ri!');
            return;
        }
        if (gamePath.startsWith('http') || gamePath.startsWith('steam://')) {
            shell.openExternal(gamePath);
        } else {
            spawn(gamePath, { detached: true, stdio: 'ignore' }).unref();
        }
    });

    ipcMain.handle('system:info', async () => {
        const cpus = os.cpus();
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        const usedMem = totalMem - freeMem;

        let totalIdle = 0, totalTick = 0;
        cpus.forEach(cpu => {
            for (const type in cpu.times) {
                totalTick += cpu.times[type];
            }
            totalIdle += cpu.times.idle;
        });
        const cpuUsage = Math.round(100 - (totalIdle / totalTick * 100));

        const cpuModel = (cpus[0]?.model || 'Unknown CPU')
            .replace(/\(R\)/g, '').replace(/\(TM\)/g, '')
            .replace(/CPU\s+/g, '').trim();

        return {
            cpuModel,
            cpuUsage,
            totalRam: +(totalMem / (1024 ** 3)).toFixed(1),
            usedRam: +(usedMem / (1024 ** 3)).toFixed(1),
            freeRam: +(freeMem / (1024 ** 3)).toFixed(1),
            uptime: os.uptime(),
            gpu: 'NVIDIA GeForce RTX' // GPU detection usually needs native libs, but common for gaming PCs
        };
    });
}

app.whenReady().then(() => {
    // Custom protocol handler
    protocol.registerFileProtocol('media', (request, callback) => {
        const url = request.url.replace('media://', '');
        try {
            return callback(path.join(mediaDir, url));
        } catch (error) {
            console.error(error);
        }
    });
    createWindow();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
