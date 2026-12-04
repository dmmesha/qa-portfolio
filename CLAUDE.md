# Project guide for Claude Code

Playwright + TypeScript UI tests for https://www.saucedemo.com.

## Structure
- `pages/` — page objects. One class per page, locators as `readonly` fields, actions as methods.
- `fixtures/test.ts` — exports `test` and `expect`. Page objects are fixtures: tests ask for `loginPage`, `inventoryPage`, etc. Always import `test` from here, never from `@playwright/test`.
- `data/` — users, products, customer builder. No hard-coded test data inside specs.
- `tests/` — specs grouped by feature. `auth.setup.ts` saves a signed-in session that other projects reuse.
- `docs/test-cases/` — test cases in Markdown, written before automating.

## Conventions
- Locators: `getByTestId()` (the config maps it to `data-test`), then `getByRole()`. No CSS or XPath unless nothing else works, and say why in a comment.
- No `waitForTimeout`. Use web-first assertions (`await expect(locator).toHaveText(...)`).
- Assertions check behaviour, not implementation: compare a sort against the data the page shows, compute totals from prices instead of hard-coding them.
- Tag critical-path tests with `@smoke` in the title.
- Parametrize repeated flows with a data array and a `for` loop rather than copy-pasted tests.
- Tests that need a signed-out browser use `test.use({ storageState: { cookies: [], origins: [] } })`.
- A deliberate, known bug is documented as a test with `test.fail(true, reason)` and a `defect` annotation in `tests/known-defects.spec.ts`.

## Before you finish
1. `npm run typecheck` passes.
2. `npx playwright test --project=chromium <spec>` passes for the files you touched.
3. Explain what each new test covers and what you left manual on purpose.
