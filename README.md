# Soccer Commentator

This folder contains two local websites, separated by date.

## Websites

- `websites/2026-02-commentator-academy/` - the original commentator practice website.
- `websites/2026-07-football-readers/` - the kids' football reader website with printable readers, 4-page PDFs, answer files, and recordings.

## Shared Files

- `websites/2026-07-football-readers/server.js` runs both websites.
- `websites/2026-07-football-readers/data/` stores saved app data.
- `websites/2026-07-football-readers/uploads/` stores recordings.
- `websites/2026-07-football-readers/package.json` and `package-lock.json` define the server dependencies.

## Open The Sites

Start the server with `websites/2026-07-football-readers/start.bat`, then open:

- `http://localhost:3001/index.html`
- `http://localhost:3001/readers.html`

## Run Batch Files

There is one batch file in this project:

- `websites/2026-07-football-readers/start.bat`

What it does:

- starts the local website server
- opens the kids' football reader website
- keeps a black server window open while the website is running

### Option 1: Double-click

1. Open this folder:
   `D:\soccer_commentator\websites\2026-07-football-readers`
2. Double-click `start.bat`.
3. Keep the black server window open.
4. The reader website should open at:
   `http://localhost:3001/readers.html`

### Option 2: Run From PowerShell

Open PowerShell and run:

```powershell
cd D:\soccer_commentator\websites\2026-07-football-readers
.\start.bat
```

### Option 3: Run From Command Prompt

Open Command Prompt and run:

```bat
cd /d D:\soccer_commentator\websites\2026-07-football-readers
start.bat
```

### Stop The Website

Close the black server window. The website will stop running.

### If The Page Does Not Open

1. Close any old black server windows.
2. Run `start.bat` again.
3. Open this address manually:
   `http://localhost:3001/readers.html`

The original commentator website is also available after starting the same batch file:

`http://localhost:3001/index.html`
