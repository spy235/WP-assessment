# Mobile Calculator Automation (Appium + WebdriverIO)

This project automates native Calculator validation on Android with Appium and WebdriverIO.

## Covered scenario

1. Launch Calculator app.
2. Execute and validate:
   - `(25 + 15) × 3 − 10 = 110`
   - `125 ÷ 5 + 18 = 43`
   - `99 × 2 − 45 = 153`
3. Clear calculation state/history at the end.
4. Generate execution report (JUnit XML).

Add new expressions to the `calculations` table in the [calculator spec](./tests/specs/calculator.e2e.js).
Keep platform selectors and device interactions in the reusable [calculator page object](./tests/pageobjects/calculator.page.js).

## Setup

```bash
npm install
```

## Capability configuration

### Android defaults

- `platformName`: `Android`
- `automationName`: `UiAutomator2`
- `deviceName`: `Android Emulator`
- `appPackage`: `com.ulsumobile.calculator`
- `appActivity`: `com.ulsumobile.calculator.activity.LoadingActivity`

Override with env vars:

- `ANDROID_DEVICE_NAME`
- `ANDROID_PLATFORM_VERSION`
- `ANDROID_APP_PACKAGE`
- `ANDROID_APP_ACTIVITY`
- `ANDROID_EXTRA_CAPS_JSON` (JSON string merged into capabilities)
- `APPIUM_HOST`, `APPIUM_PORT`, `APPIUM_PATH`

## Execution

Run on emulator (local Appium server):

```bash
npm run test:android
```

For cloud device farms (BrowserStack/Sauce/LambdaTest), keep the same spec and update WDIO capabilities/host according to provider credentials.

- Set `USE_LOCAL_APPIUM=false` to disable local Appium service startup.
- Provide cloud-specific caps via `ANDROID_EXTRA_CAPS_JSON`.

## Report output

JUnit report is generated at:

- `reports/junit/result-<cid>.xml`

HTML report is generated automatically when running `npm run test:android` at:

- `reports/html/android-test-report.html`
