const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const dataPath = () => path.join(app.getPath("userData"), "bumblz-data.json");

function readData() {
  try {
    return JSON.parse(fs.readFileSync(dataPath(), "utf8"));
  } catch {
    return null;
  }
}
function writeData(data) {
  fs.writeFileSync(dataPath(), JSON.stringify(data, null, 2), "utf8");
  return true;
}

ipcMain.handle("data:load", () => readData());
ipcMain.handle("data:save", (_event, data) => writeData(data));

function createWindow() {
  const win = new BrowserWindow({
    width: 1120,
    height: 780,
    minWidth: 820,
    minHeight: 620,
    backgroundColor: "#10131b",
    title: "Bumblz AI",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile(path.join(__dirname, "index.html"));
}
app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});