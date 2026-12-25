const fs = require("node:fs");
const path = require("node:path");
const { expect } = require("chai");
const { remote } = require("webdriverio");

const REPORTS_DIR = path.resolve(process.cwd(), "reports");
const ARTIFACTS_DIR = path.join(REPORTS_DIR, "artifacts");
const EXECUTION_TIMESTAMP = new Date();
const EXECUTION_TIMESTAMP_ISO = EXECUTION_TIMESTAMP.toISOString();
const FILE_TIMESTAMP = EXECUTION_TIMESTAMP_ISO.replace(/[:.]/g, "-");
const SUMMARY_FILE_NAME = `calculation-summary-${FILE_TIMESTAMP}.txt`;
const SUMMARY_FILE_PATH = path.join(ARTIFACTS_DIR, SUMMARY_FILE_NAME);

function ensureDirectories() {
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  fs.mkdirSync(path.join(REPORTS_DIR, "junit"), { recursive: true });
}

function getServerConfig() {
  return {
    hostname: process.env.APPIUM_HOST || "127.0.0.1",
    port: Number(process.env.APPIUM_PORT || 4723),
    path: process.env.APPIUM_PATH || "/wd/hub",
    logLevel: "error"
  };
}

async function createWindowsSession(appIdOrPath, appArguments) {
  const capabilities = {
    platformName: "Windows",
    "appium:automationName": "windows",
    "appium:app": appIdOrPath
  };

  if (appArguments) {
    capabilities["appium:appArguments"] = appArguments;
  }

  return remote({
    ...getServerConfig(),
    capabilities
  });
}

function normalizeCalculatorResult(rawText) {
  const cleaned = rawText.replace(/^Display is\s+/i, "").trim();
  return cleaned.replace(/\s+/g, "");
}

async function tapByAccessibilityId(driver, accessibilityId) {
  const element = await driver.$(`~${accessibilityId}`);
  await element.waitForExist({ timeout: 10000 });
  await element.click();
}

async function readCalculatorResult(driver) {
  const resultElement = await driver.$("~CalculatorResults");
  await resultElement.waitForExist({ timeout: 10000 });
  const raw = await resultElement.getText();
  return normalizeCalculatorResult(raw);
}

async function getNotepadEditor(notepad) {
  const richEditor = await notepad.$("//Edit | //Document");
  await richEditor.waitForExist({ timeout: 10000 });
  return richEditor;
}

async function runCalculation(calc, flow) {
  for (const id of flow.buttonIds) {
    await tapByAccessibilityId(calc, id);
  }
  const value = await readCalculatorResult(calc);
  return {
    expression: flow.expression,
    result: value,
    expected: flow.expected
  };
}

function buildSummary(calculations) {
  const lines = [
    "Windows Desktop Automation Summary",
    "=================================",
    `Execution timestamp: ${EXECUTION_TIMESTAMP_ISO}`,
    ""
  ];

  calculations.forEach((entry, index) => {
    lines.push(`Calculation ${index + 1}`);
    lines.push(`- Calculation performed: ${entry.expression}`);
    lines.push(`- Result obtained: ${entry.result}`);
    lines.push(`- Expected: ${entry.expected}`);
    lines.push("");
  });

  return lines.join("\r\n");
}

async function saveInNotepad(notepad, filePath) {
  await notepad.keys(["Control", "s"]);

  const fileNameInput = await notepad.$("//Edit[@AutomationId='1001'] | //Edit[@Name='File name:']");
  await fileNameInput.waitForExist({ timeout: 10000 });
  await fileNameInput.click();
  await fileNameInput.clearValue();
  await fileNameInput.setValue(filePath);

  const saveButton = await notepad.$("//Button[@AutomationId='1' or @Name='Save']");
  await saveButton.waitForExist({ timeout: 10000 });
  await saveButton.click();

  const replaceConfirm = await notepad.$("//Button[@Name='Yes' or @Name='Replace']");
  if (await replaceConfirm.isExisting()) {
    await replaceConfirm.click();
  }
}

async function closeNotepad(notepad) {
  await notepad.deleteSession();
}

describe("Calculator + Notepad desktop workflow", function () {
  this.timeout(180000);

  before(() => {
    ensureDirectories();
  });

  it("performs calculations, writes a timestamped summary, and validates reopened content", async () => {
    const calculationFlows = [
      {
        expression: "12 + 8",
        expected: "20",
        buttonIds: ["num1Button", "num2Button", "plusButton", "num8Button", "equalButton"]
      },
      {
        expression: "9 × 7",
        expected: "63",
        buttonIds: ["num9Button", "multiplyButton", "num7Button", "equalButton"]
      },
      {
        expression: "56 ÷ 8",
        expected: "7",
        buttonIds: ["num5Button", "num6Button", "divideButton", "num8Button", "equalButton"]
      }
    ];

    const calculator = await createWindowsSession("Microsoft.WindowsCalculator_8wekyb3d8bbwe!App");
    const results = [];

    try {
      for (const flow of calculationFlows) {
        const entry = await runCalculation(calculator, flow);
        expect(entry.result).to.equal(entry.expected);
        results.push(entry);
      }
    } finally {
      await calculator.deleteSession();
    }

    const summaryText = buildSummary(results);

    const notepad = await createWindowsSession("C:\\Windows\\System32\\notepad.exe");
    try {
      const editor = await getNotepadEditor(notepad);
      await editor.setValue(summaryText);
      await saveInNotepad(notepad, SUMMARY_FILE_PATH);
      await closeNotepad(notepad);
    } catch (error) {
      await notepad.deleteSession();
      throw error;
    }

    const reopenedNotepad = await createWindowsSession("C:\\Windows\\System32\\notepad.exe", `"${SUMMARY_FILE_PATH}"`);
    try {
      const reopenedEditor = await getNotepadEditor(reopenedNotepad);
      const reopenedContent = await reopenedEditor.getText();
      expect(reopenedContent).to.contain("Windows Desktop Automation Summary");
      expect(reopenedContent).to.contain(`Execution timestamp: ${EXECUTION_TIMESTAMP_ISO}`);

      results.forEach((entry, idx) => {
        expect(reopenedContent).to.contain(`Calculation ${idx + 1}`);
        expect(reopenedContent).to.contain(`- Calculation performed: ${entry.expression}`);
        expect(reopenedContent).to.contain(`- Result obtained: ${entry.result}`);
        expect(reopenedContent).to.contain(`- Expected: ${entry.expected}`);
      });

      const executionReport = {
        executionTimestamp: EXECUTION_TIMESTAMP_ISO,
        savedFileName: SUMMARY_FILE_NAME,
        savedFilePath: SUMMARY_FILE_PATH,
        calculations: results
      };

      fs.writeFileSync(
        path.join(ARTIFACTS_DIR, `execution-report-${FILE_TIMESTAMP}.json`),
        JSON.stringify(executionReport, null, 2),
        "utf8"
      );
    } finally {
      await reopenedNotepad.deleteSession();
    }
  });
});
