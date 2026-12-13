# TodoMVC Playwright Sanity Suite

Automated sanity tests for the React TodoMVC demo app at https://demo.playwright.dev/todomvc/#/

## Prerequisites

- Node.js 18 or newer (check with `node -v`)
- npm (bundled with Node.js)
- Windows, macOS, or Linux
- Optional: Google Chrome installed locally if you want to skip the bundled Chromium download

## Project Structure

```
playwrigthToDo/
├── .github/
│   └── workflows/
│       └── playwright.yml                  # GitHub Actions CI workflow
├── playwright.config.js                    # Playwright configuration
├── package.json
├── node_modules/
├── src/
│   └── test/
│       └── home_screen/
│           └── todomvc-sanity.spec.js      # Sanity test suite
├── playwright-report/                      # HTML report (generated after a run)
└── test-results/                           # Videos, screenshots, traces (generated on failure)
```

## Installation

Run these commands from the project root, e.g. `E:\workspace\playwrigthToDo`:

```powershell
# 1. Create package.json if it does not exist
npm init -y

# 2. Install the Playwright test runner as a dev dependency
npm i -D @playwright/test

# 3. Install the Chromium browser binary
npx playwright install chromium
```

### Optional: skip the Chromium download

If you already have Google Chrome installed and want to avoid the extra download, use the `chrome` channel in the config instead of installing Chromium. Playwright will drive your installed Chrome.

## Configuration

Create `playwright.config.js` in the project root. Point `testDir` at the new location of your spec files:

```js
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './src/test/home_screen',
  timeout: 30000,
  fullyParallel: true,
  reporter: [['html'], ['list']],
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env.CI ? undefined : 'chrome',
    headless: false,
    video: 'on',              // or 'retain-on-failure'
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
```

Important notes:

- `testDir` is resolved relative to the config file, so `./src/test/home_screen` works from the project root.
- If you plan to add more suites later under `src/test`, set `testDir: './src/test'` instead and Playwright will search subfolders recursively.
- Always import `defineConfig` at the top; omitting it causes `ReferenceError: defineConfig is not defined`.
- Use `require` syntax for `.js` configs in CommonJS projects. Use `import` only for TypeScript or ESM setups.
- Test runner options such as `testDir`, `reporter`, and `timeout` are top-level, not inside `use`.
- `channel: process.env.CI ? undefined : 'chrome'` uses your local Chrome on Windows and the bundled Chromium in GitHub Actions.

## Running the Tests

```powershell
# Run the sanity suite by its new path
npx playwright test src/test/home_screen/todomvc-sanity.spec.js --headed

# Run all tests discovered under testDir
npx playwright test

# Run all tests in the home_screen folder
npx playwright test src/test/home_screen

# Run a single test by title
npx playwright test -g "can add a todo"

# Run in debug mode (step through with Inspector)
npx playwright test --debug

# Run in UI mode (interactive watch mode)
npx playwright test --ui

# Run only failed tests from the last run
npx playwright test --last-failed

# Show verbose API logs
$env:DEBUG="pw:api"; npx playwright test
```

## Generating and Opening the HTML Report

The HTML report is written to `playwright-report/index.html` only after a run that executes tests. Generate it explicitly with:

```powershell
# Force HTML report generation
npx playwright test src/test/home_screen --reporter=html

# Or rely on the config reporter
npx playwright test src/test/home_screen

# Serve and open the report in your browser
npx playwright show-report
```

The report location defaults to the `playwright-report` folder next to `package.json`. You can override it with the `PLAYWRIGHT_HTML_OUTPUT_DIR` environment variable or the reporter's `outputFolder` option.

If `index.html` is missing, check for these causes:

- No tests ran (config error, wrong `testDir`, or "No tests found").
- The reporter was overridden with `--reporter=line` or a config that omits `html`.
- You are looking inside `src/test/home_screen` instead of the project root.
- The report exists only as a GitHub Actions artifact and has not been downloaded yet.
- `.gitignore` excludes `playwright-report/`, so a fresh clone contains no report.

## GitHub Actions Workflow

The file `.github/workflows/playwright.yml` runs the suite on every push to `main` or `master` and on manual dispatch.

```yaml
name: Playwright Sanity Tests

on:
  push:
    branches: [main, master]
  workflow_dispatch:

jobs:
  sanity:
    name: TodoMVC sanity suite
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install dependencies
        run: npm ci || npm install

      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium

      - name: Run sanity tests
        run: npx playwright test src/test/home_screen

      - name: Upload HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
          if-no-files-found: ignore

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-results
          path: test-results/
          retention-days: 14
          if-no-files-found: ignore
```

Workflow details:

- Manual runs: open the **Actions** tab, select **Playwright Sanity Tests**, then click **Run workflow**.
- Push runs: any commit pushed to `main` or `master` triggers a run.
- Artifacts: the `playwright-report` and `test-results` bundles are uploaded even when tests fail, because both steps use `if: always()`.
- Downloading results: open the completed run, scroll to **Artifacts**, download `playwright-report.zip`, extract it, and open `index.html`.
- If your default branch is neither `main` nor `master`, update the `branches` list.

## Test Coverage

| # | Scenario | Expected Result |
|---|----------|-----------------|
| 1 | Page load | Input visible, no todos, footer hidden |
| 2 | Add todo | Item appears with entered text |
| 3 | Items-left counter | Count updates correctly |
| 4 | Mark complete | Item gets `completed` class, counter drops |
| 5 | Filters | Active and Completed show only matching items |
| 6 | Edit todo | Double-click, edit text, Enter saves |
| 7 | Delete todo | Hover, click destroy, item removed |
| 8 | Toggle all | All items marked complete |
| 9 | Clear completed | Completed items removed |

## Viewing Reports and Logs

| Artifact | Location | Command |
|----------|----------|---------|
| HTML report | `playwright-report/index.html` | `npx playwright show-report` |
| Videos / screenshots / traces | `test-results/<test-name>/` | Open folder directly |
| Trace viewer | `test-results/.../trace.zip` | `npx playwright show-trace test-results/<test>/trace.zip` |
| Console logs | Terminal output | Printed by the `list` reporter |

Videos are saved as `.webm` files. With `video: 'on'` every test is recorded; with `retain-on-failure` only failures are kept.

## Chromium Install Location

Playwright installs its own browser builds separately from your system Chrome:

- Windows: `%USERPROFILE%\AppData\Local\ms-playwright`
- macOS: `~/Library/Caches/ms-playwright`
- Linux: `~/.cache/ms-playwright`

Override with the `PLAYWRIGHT_BROWSERS_PATH` environment variable if needed.

## Troubleshooting

### No tests found after moving files

Your `testDir` still points at the old location. Update it to `./src/test/home_screen` (or `./src/test`) and confirm the spec still ends in `.spec.js`.

### Cannot find module '@playwright/test'

The runner was not installed in the project, or the spec was moved outside the project root. Run:

```powershell
npm i -D @playwright/test
```

### ReferenceError: defineConfig is not defined

Add `const { defineConfig } = require('@playwright/test');` at the top of `playwright.config.js`.

### index.html not found in playwright-report

Run the tests first, then use `npx playwright show-report`. See the report section above for the full checklist.

### Browser not found

```powershell
npx playwright install chromium
```

### Verify the setup

```powershell
npx playwright --version
npm ls @playwright/test
npx playwright test --list
```

`--list` prints every test Playwright discovers, which is the quickest way to confirm the new `src/test/home_screen` path is being picked up.

## Useful npm Scripts

Add these to `package.json` to shorten commands:

```json
{
  "scripts": {
    "test": "playwright test",
    "test:home": "playwright test src/test/home_screen",
    "test:headed": "playwright test --headed",
    "test:ui": "playwright test --ui",
    "report": "playwright show-report"
  }
}
```

Then run `npm test`, `npm run test:home`, `npm run test:headed`, `npm run test:ui`, or `npm run report`.

## Notes

- The suite uses role- and placeholder-based selectors, making it resilient to minor UI changes.
- Tests run against the public demo site, so network connectivity is required.
- Use `channel: 'chrome'` for your local Chrome, or remove it to use Playwright's pinned Chromium for consistent CI results.
- The `.gitignore` excludes `node_modules/`, `test-results/`, and `playwright-report/`, so generated artifacts stay out of version control.
