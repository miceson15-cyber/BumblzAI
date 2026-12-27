# Bumblz AI Desktop

A personal desktop app prototype for Windows. It includes:
- A dashboard with an editable main goal
- Custom habits: add, rename, change XP reward, delete, and check off
- XP earned from completed habits
- Three coach personalities (Atlas, Blaze, Ace)
- A simulated bot leaderboard
- Local JSON storage on this computer

## Important notes
- The app does not require an account or subscription.
- Your app data is stored locally in Electron's user-data folder on your computer.
- The coaches use built-in feedback logic. They are not connected to a live AI model.
- The bot competitors are fictional and their scores are illustrative.
- This ZIP contains the app source project, not a precompiled installer.

## Run it on Windows

1. Install **Node.js LTS** from https://nodejs.org/
2. Extract this ZIP to a folder, for example `Desktop\\BumblzAI-Desktop`.
3. Open that folder in File Explorer.
4. Click the address bar, type `cmd`, and press Enter.
5. Run:

   ```bash
   npm install
   npm start
   ```

The Bumblz AI desktop window should open.

## Build a Windows installer

In the same command window, run:

```bash
npm run dist
```

When it finishes, look inside the `dist` folder for the Windows installer (`.exe`). Run that installer to install Bumblz AI.

## Privacy
The app has no analytics, login, online account, or external AI API. It saves the goal, habits, XP, and completion status to a JSON file in Electron's local app data folder. Anyone with access to your Windows account may be able to access local files, so use a private Windows account if needed.
