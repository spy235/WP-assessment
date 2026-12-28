# OrangeHRM Playwright Framework

## What this includes
- Reusable Page Object Model:
  - `src/pages/LoginPage.ts`
  - `src/pages/PimPage.ts`
- Dynamic test data factory:
  - `src/utils/employeeFactory.ts`
- AI data generation and validation:
  - `src/ai/generateAiTestData.ts`
  - `src/ai/validateAiData.ts`
- Reusable assertions:
  - `src/assertions/employeeAssertions.ts`
- End-to-end lifecycle test:
  - `tests/orangehrm.employee-lifecycle.spec.ts`
  - Replaces OrangeHRM's suggested Employee Id with a fresh random ID for each employee and uses the submitted ID for later lookups.
  - Waits for the employee list to load before clicking Search, verifies the response for the assigned Employee Id, and checks the result rows.
- Reporting:
  - HTML report (`playwright-report/`)
  - JUnit XML (`test-results/junit-results.xml`)
  - AI artifacts attached per run (raw response, validated payload, rejected scenarios, prompt)

## Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Install browser:
   ```bash
   npx playwright install chromium
   ```
3. Execute tests:
   ```bash
   npm test
   ```
4. Open HTML report:
   ```bash
   npm run report
   ```

## Environment file
1. Copy `.env.example` to `.env`.
2. Set values in `.env`:
   - `ORANGEHRM_USERNAME`
   - `ORANGEHRM_PASSWORD`
   - `OPENAI_API_KEY` (optional for live AI generation)
   - `OPENAI_MODEL` (optional)

`playwright.config.ts` loads `.env` automatically.

## Credentials
Defaults are already set in test code:
- Username: `Admin`
- Password: `admin123`

You can configure credentials in `.env` or override with environment variables:
- `ORANGEHRM_USERNAME`
- `ORANGEHRM_PASSWORD`

## AI-assisted automation workflow

### How AI is utilized
- The test calls `generateAiTestData()` before execution.
- If `OPENAI_API_KEY` is set, test data is generated from OpenAI chat completions.
- If `OPENAI_API_KEY` is not set, an embedded AI-seeded JSON payload is used so the workflow remains executable offline.

### Validation strategy for AI-generated output
- Raw AI output is validated in `validateAiData()` before any UI action.
- Validation gate enforces:
  - Strict JSON parsing, accepting plain JSON or a single Markdown code block labeled `json` or left unlabeled. Surrounding commentary is rejected.
  - Exactly usable positive employee records (alphabetic names, 1-30 chars)
    - A dotted middle initial such as `A.` is normalized to `A`; other punctuation is rejected.
  - Deterministic negative scenarios (`expectedError = "Required"` with missing first/last name)
- Invalid negative scenarios are rejected and logged. If no valid negative scenario remains, execution fails fast.

### Framework design
- Test orchestration: Playwright test in `tests/`
- UI interaction layer: Page Objects in `src/pages/`
- Assertion layer: shared assertion helper in `src/assertions/`
- Test-data layer:
  - AI generation (`src/ai/generateAiTestData.ts`)
  - AI output validation (`src/ai/validateAiData.ts`)
- Artifact layer: AI prompt and payload artifacts persisted under each test output folder.

### Reporting approach
- Standard Playwright list + HTML + JUnit reporters.
- The lifecycle test prints the data source and raw generated test data to the terminal before validation, even if validation subsequently fails.
- AI-specific execution artifacts are attached to the Playwright result:
  - `ai-raw-response.json`
  - `ai-validated-data.json`
  - `ai-rejected-items.json`
  - `ai-prompt.txt`

## Optional live AI configuration
- `OPENAI_API_KEY`: enables live AI data generation.
- `OPENAI_MODEL` (optional): defaults to `gpt-4o-mini`.
