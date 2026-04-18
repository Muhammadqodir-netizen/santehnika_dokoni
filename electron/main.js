const { app, BrowserWindow, dialog } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http");

let mainWindow;
let backendProcess;

function getBackendExe() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "backend", "server.exe");
  }
  return null; // dev modeda tashqaridan ishga tushiriladi
}

function getFrontendUrl() {
  if (app.isPackaged) {
    return `file://${path.join(process.resourcesPath, "frontend", "index.html")}`;
  }
  return "http://localhost:3000";
}

function startBackend() {
  const exePath = getBackendExe();
  if (!exePath) return; // dev modeda skip

  backendProcess = spawn(exePath, [], {
    windowsHide: true,
    detached: false,
  });

  backendProcess.on("error", (err) => {
    dialog.showErrorBox("Backend xatolik", err.message);
  });
}

function waitForBackend(retries, cb) {
  http.get("http://127.0.0.1:8000/", () => {
    cb();
  }).on("error", () => {
    if (retries > 0) {
      setTimeout(() => waitForBackend(retries - 1, cb), 1000);
    } else {
      dialog.showErrorBox(
        "Xatolik",
        "Backend ishga tushmadi.\nPostgreSQL o'rnatilgan va ishga tushganligini tekshiring."
      );
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1024,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: "Santexnika Do'kon",
    autoHideMenuBar: true,
  });

  mainWindow.loadURL(getFrontendUrl());
  mainWindow.on("closed", () => { mainWindow = null; });
}

app.whenReady().then(() => {
  startBackend();
  // packaged bo'lsa backend tayyor bo'lishini kutamiz
  if (app.isPackaged) {
    waitForBackend(30, createWindow);
  } else {
    createWindow();
  }
});

app.on("window-all-closed", () => {
  if (backendProcess) {
    backendProcess.kill();
  }
  app.quit();
});
