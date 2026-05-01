const { app, BrowserWindow } = require('electron')
const path = require('path')

// In development, ELECTRON_DEV is set by the npm script
const isDev = process.env.ELECTRON_DEV === 'true'

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: 'Shipping Label Editor',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  // Remove the default menu bar
  win.setMenuBarVisibility(false)

  if (isDev) {
    // Load the Vite dev server
    win.loadURL('http://localhost:5173')
  } else {
    // Load the built static files
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    // macOS: re-create window when dock icon is clicked and no windows are open
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  // On macOS, keep the app running until the user quits explicitly
  if (process.platform !== 'darwin') app.quit()
})
