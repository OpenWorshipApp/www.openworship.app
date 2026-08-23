import { app, BrowserWindow } from "electron";
import http from "node:http";
import path from "node:path";

const SERVER_ORIGIN = "http://localhost:3002";

const READY_TIMEOUT_MS = 60_000; // give up waiting for the dev server after this long
const POLL_INTERVAL_MS = 300; // delay between readiness checks

/**
 * Resolve once the dev server responds to a request, or reject on timeout.
 * Any HTTP response (even a 404) means the server is up and listening.
 */
function waitForServer(url, { timeoutMs = READY_TIMEOUT_MS, intervalMs = POLL_INTERVAL_MS } = {}) {
    const deadline = Date.now() + timeoutMs;

    return new Promise((resolve, reject) => {
        const attempt = () => {
            const request = http.get(url, (response) => {
                response.resume(); // drain the response so the socket is freed
                resolve();
            });

            request.on("error", () => {
                if (Date.now() >= deadline) {
                    reject(new Error(`Timed out waiting for ${url} after ${timeoutMs}ms`));
                    return;
                }
                setTimeout(attempt, intervalMs);
            });
        };

        attempt();
    });
}

/**
 * Skip Electron's native "Save As" dialog and save downloads straight to the
 * default Downloads folder using the suggested filename, overwriting on repeat
 * runs. Without this, every export (image, .md, etc.) blocks on a file picker,
 * which stalls unattended/robot test runs.
 */
function setupAutoDownloads(window) {
    window.webContents.session.on("will-download", (_event, item) => {
        const savePath = path.join(app.getPath("downloads"), item.getFilename());
        item.setSavePath(savePath);
    });
}

function createWindow() {
    const window = new BrowserWindow({
        width: 1280,
        height: 800,
        show: false
    });

    window.once("ready-to-show", () => {
        window.maximize();
        window.show();
    });
    window.webContents.openDevTools();
    setupAutoDownloads(window);
    window.loadURL(SERVER_ORIGIN);

    return window;
}

app.whenReady().then(async () => {
    try {
        await waitForServer(SERVER_ORIGIN);
    } catch (error) {
        console.error(error.message);
        app.quit();
        return;
    }

    createWindow();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
