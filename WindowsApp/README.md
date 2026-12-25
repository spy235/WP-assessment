# Windows Desktop Automation (JavaScript)

This project automates the following desktop scenario using **Appium + WinAppDriver-compatible Windows automation**:

1. Launch Calculator and perform three calculations.
2. Dynamically capture each result.
3. Open Notepad and write a formatted summary with:
   - Calculation performed
   - Result obtained
   - Expected value
   - Execution timestamp
4. Save the file with a timestamp-based name.
5. Reopen the saved file and validate all contents.
6. Generate execution reports.

## Prerequisites

- Windows machine
- Node.js 18+ (tested with Node 22)
- Appium server with Windows support **or** WinAppDriver-compatible endpoint
- Calculator and Notepad available on system

## Install

```powershell
npm install
```

## Run

```powershell
npm test
```

By default, the test connects to `http://127.0.0.1:4723/wd/hub`.

Optional environment variables:

- `APPIUM_HOST` (default: `127.0.0.1`)
- `APPIUM_PORT` (default: `4723`)
- `APPIUM_PATH` (default: `/wd/hub`)

Example:

```powershell
$env:APPIUM_HOST="127.0.0.1"
$env:APPIUM_PORT="4723"
$env:APPIUM_PATH="/wd/hub"
npm test
```

## Output

- JUnit test report: `reports/junit/results.xml`
- Generated summary file: `reports/artifacts/calculation-summary-<timestamp>.txt`
- Execution report: `reports/artifacts/execution-report-<timestamp>.json`
