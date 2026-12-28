# AI-Assisted QA Automation — Demo Framework

A small, real, runnable example of how I build automated tests for clients:
**Playwright + TypeScript**, covering both the screens your customers use and
the APIs behind them, with failure reports written in plain language that a
non-technical stakeholder can act on.

It runs against two public demo targets, so you can execute every test
yourself with zero setup and zero risk:

- **UI tests** — [Sauce Demo](https://www.saucedemo.com), a practice web store
- **API tests** — [JSONPlaceholder](https://jsonplaceholder.typicode.com), a free fake REST API

No client systems, credentials, or data are involved.

## What this demo proves

| Business risk | Automated check in this demo |
|---|---|
| Customers can't sign in | Valid login succeeds; wrong password and locked accounts are rejected with clear errors |
| Customers can't find or order products | Price sorting (low→high and high→low), add-to-cart badge count |
| Checkout breaks and revenue stops | Full end-to-end purchase: add to cart → cart → customer details → order summary → confirmation |
| Sessions don't end safely | Logout returns to the login screen |
| Backend contract changes break the app silently | API list/single/create calls verified for status code and response shape; missing resource returns 404 |

In a client engagement, the same structure is pointed at your critical
journeys first — the flows that make or lose you money — not at every button
on every page.

## How it's built (and why it stays maintainable)

- **Page objects** (`src/pages/`) — each screen's locators and actions live in
  one place. When your UI changes, we update one file, not fifty tests.
  Locators use stable `data-test` attributes instead of fragile text/CSS paths.
- **Fixtures** (`src/fixtures/base.ts`) — tests receive ready-made page
  objects and a logged-in session, so test files read as business steps.
- **Central test data** (`src/fixtures/test-data.ts`) — users, products, and
  API payloads in one place, ready to swap per environment.
- **Evidence on failure** — trace, screenshot, and video are captured
  automatically when a test fails, so a failure comes with proof, not opinions.
- **CI-ready** — a GitHub Actions workflow (`.github/workflows/playwright.yml`)
  runs the suite on every push/PR and uploads the reports. The same pattern
  works with Jenkins, GitLab CI, or Azure DevOps.

## Plain-language failure diagnostics

Raw test output is written for engineers. Stakeholders need: *what broke,
why, and what happens next.* That's what `scripts/diagnose.mjs` produces:

```bash
npm run diagnose          # report from the latest real run
npm run diagnose:sample   # demo report from labelled sample failure data
```

Each failure is classified (locator/UI change, assertion/behaviour change,
network/backend, authentication, timeout, navigation), given a likely cause
and a concrete next action, and bundled with a structured prompt you can
paste into your approved AI assistant for a second-opinion root-cause
analysis.

**Honest framing:** the classification is rule-based triage that runs locally
with no API key, and the AI step is a prompt template — no live AI model runs
inside this script and no data leaves your machine. In a client engagement,
that AI step can be wired into your approved tooling (for example via MCP
integrations with your issue tracker) under your data policies. AI speeds up
the analysis; a senior engineer still verifies the conclusion.

Sample output: [`reports/sample-failure-report.md`](reports/sample-failure-report.md)
· Latest real run: [`reports/latest-test-report.md`](reports/latest-test-report.md)

## Run it yourself

Requirements: Node.js 18+.

```bash
npm install
npx playwright install chromium
npm test              # full suite: UI + API
npm run test:ui       # browser tests only
npm run test:api      # API tests only
npm run test:headed   # watch the browser tests run
npm run report        # open the HTML report
npm run diagnose      # plain-language summary of the last run
```

To point the suite at another environment, copy `.env.example` to `.env`
and change the base URLs.

## Project structure

```
demo-framework/
├── playwright.config.ts        # reporters (HTML + JSON), trace/screenshot on failure
├── src/
│   ├── pages/                  # page objects (login, inventory, cart, checkout)
│   └── fixtures/               # shared fixtures + central test data
├── tests/
│   ├── ui/                     # login, product listing, checkout
│   └── api/                    # REST API contract checks
├── scripts/
│   ├── diagnose.mjs            # plain-language failure diagnostics
│   └── sample-failure-results.json  # labelled sample data for the demo report
├── reports/                    # generated plain-language reports
└── .github/workflows/          # CI pipeline (runs only if pushed to GitHub)
```

## About the engineer

AI Test Automation Engineer with 10+ years across retail and banking,
including leading a QA automation team of 7 and building AI-assisted
Playwright/TypeScript suites for regulated mortgage/loan journeys.
ISTQB certified. Core stack: Playwright, TypeScript/JavaScript,
Selenium (C#/Java), REST API testing, GitHub Actions/Jenkins,
AI-assisted testing (MCP, prompt engineering, modern AI coding tools).
