const { sharedConfig } = require("./wdio.shared.conf");

function parseExtraCaps(varName) {
  const raw = process.env[varName];
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(varName + " must be valid JSON. " + error.message);
  }
}

const extraCaps = parseExtraCaps("ANDROID_EXTRA_CAPS_JSON");

exports.config = {
  ...sharedConfig,
  hostname: process.env.APPIUM_HOST || "127.0.0.1",
  port: Number(process.env.APPIUM_PORT || 4723),
  path: process.env.APPIUM_PATH || "/",
  capabilities: [
    {
      platformName: "Android",
      "appium:automationName": process.env.ANDROID_AUTOMATION_NAME || "UiAutomator2",
      "appium:deviceName": process.env.ANDROID_DEVICE_NAME || "Android Emulator",
      "appium:platformVersion": process.env.ANDROID_PLATFORM_VERSION,
      "appium:appPackage": process.env.ANDROID_APP_PACKAGE || "com.ulsumobile.calculator",
      "appium:appActivity": process.env.ANDROID_APP_ACTIVITY || "com.ulsumobile.calculator.activity.LoadingActivity",
      "appium:noReset": true,
      "appium:newCommandTimeout": 180,
      ...extraCaps
    }
  ]
};
